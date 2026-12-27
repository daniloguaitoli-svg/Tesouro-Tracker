// .github/scripts/coletar-tesouro.mjs — o coletor. É ele que constrói a ponte.
//
// POR QUE ISTO EXISTE (três motivos que se somam):
//
// 1. O CSV oficial do Tesouro Direto tem dezenas de MB e o histórico inteiro
//    desde 2002. Isso não se varre dentro de uma função serverless a cada
//    request; se varre uma vez por dia, num runner do GitHub, e se destila.
//
// 2. O resultado destilado fica VERSIONADO no repositório. Como o /tmp da
//    Vercel morre a cada cold start, o arquivo versionado é o único histórico
//    que sobrevive — e o commit ainda dispara um deploy novo, que é como o dado
//    chega ao ar.
//
// 3. E, porque o repositório é público, dados/ntnb.json e dados/ntnb.md ficam
//    legíveis por raw.githubusercontent.com SEM TOKEN. Esse é o ponto todo: um
//    assistente que não alcança tesourotransparente.gov.br (arquivo grande
//    demais, ou bloqueio de rede) alcança um JSON pequeno no raw do GitHub.
//
// Saídas:
//   dados/historico.json  série diária por vencimento — o que o app lê
//   dados/ntnb.json       NTN-B do dia, com duration — a ponte (máquina)
//   dados/ntnb.md         o mesmo retrato em tabela — a ponte (leitura humana)
//   dados/prefixado.json  LTN + NTN-F (taxas NOMINAIS)
//   dados/selic.json      LFT (ágio/deságio sobre a Selic, sem duration)
//   dados/global.json     Fed e BCE: taxa vigente e última decisão
//   dados/focus.json      pesquisa Focus do BCB: Selic por reunião e IPCA por ano
//   dados/inflacao.json   CPI americano e HICP europeu, nível mensal do índice
//   dados/episodios.json  os piores dia, semana e mês do histórico, para a Carteira
//   dados/painel.json     o retrato da aba Painel: destaques + moldura macro
//   dados/painel.md       o mesmo, em tabela
//
// Uso:
//   node .github/scripts/coletar-tesouro.mjs             # coleta e grava
//   node .github/scripts/coletar-tesouro.mjs --dry-run   # coleta e só relata
//   TESOURO_DESDE=2015-01-01 node ... --dry-run             # janela maior

import { writeFile, readFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { varrerSerie, URL_CSV } from "../../server/providers/tesouro.js";
import { getSecundario } from "../../server/providers/anbima.js";
import { porSlug, DESTAQUES, INFLACAO } from "../../server/catalogo.js";
import { hojeISO } from "../../server/util.js";
import {
  montarTitulos,
  montarPonte,
  montarHistorico,
  markdownDaPonte,
  montarPainel,
  markdownDoPainel,
  filtrarFamilias,
  montarFuturos,
  arred,
} from "../../server/ponte.js";
import { lerGlobais } from "../../server/providers/globais.js";
import { lerFocus, lerRespostaFocus, selicPorReuniao, ipcaPorAno } from "../../server/providers/focus.js";
import { ehColetada, fundirInflacao, inflacaoDe, lerInflacaoExterna } from "../../server/providers/inflacao.js";
import { lerFuturos, diasParaPreencher, pregoesAtrasados } from "../../server/providers/b3.js";
import { REGIOES, baixarFeed, extrairItens, descartadosDoFeed } from "../../server/providers/noticias.js";
import { ibovespa } from "../../server/providers/yahoo.js";
import { getMacro, PRAZO_MINIMO_CURVA } from "../../server/datalayer.js";
import { montarArquivoDeEpisodios } from "../../server/episodios.js";
import { variacaoPeriodo } from "../../server/util.js";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const DIR = join(RAIZ, "dados");

// Data inicial FIXA (não uma janela deslizante): assim o arquivo só cresce no
// fim e o diff diário é de umas poucas linhas, em vez de reescrever tudo.
const DESDE = process.env.TESOURO_DESDE || "2019-01-01";
const seco = process.argv.includes("--dry-run");

// Quantos dias o dado versionado pode ficar sem renovar antes de a fonte fora
// do ar virar defeito de verdade. Mesmo número e mesma ideia do
// LIMITE_DIAS_BLOQUEIO do coletor do CEPEA nos repositórios irmãos: manter os
// quatro iguais vale mais que afinar cada um.
//
// DECLARADO AQUI EM CIMA, ANTES DO PRIMEIRO USO, e isso é a correção de um
// defeito: ele morava na seção do Tesouro, mais abaixo, e a checagem dos
// futuros parados (seção 0) o lia antes da declaração. Uma `const` lida antes
// da linha dela lança ReferenceError — e aquela leitura estava dentro de um
// try/catch que engolia o erro como "antes da primeira coleta". Resultado: o
// alarme de futuros parados NUNCA podia disparar. O verificar.mjs confere a
// ordem.
const LIMITE_DIAS_FONTE_FORA = 3;

console.log(`Coletando do Tesouro Transparente desde ${DESDE}${seco ? " (dry-run: nada será gravado)" : ""}`);

// ---------- 0. Futuros da B3 (dados/futuros.json) ----------
//
// DI1 e cupom cambial, acumulados dia a dia. O arquivo público da B3 só serve
// os últimos meses: o histórico profundo não existe para baixar de uma vez,
// nasce daqui.
//
// VEM ANTES DO TESOURO, E ESSA ORDEM É A CORREÇÃO DE UM ACOPLAMENTO. Quando
// o Tesouro não responde, o coletor sai cedo e com sucesso — tolerância certa
// para a fonte dele. Mas com os futuros lá embaixo, uma queda do Tesouro
// levava junto um dia de histórico da B3, que é fonte independente e estava
// no ar. São duas fontes, dois destinos, duas falhas separadas: a B3 lê e
// grava aqui, antes de qualquer saída antecipada.
//
// UMA FALHA DA B3 TAMBÉM NÃO DERRUBA A COLETA DO TESOURO. Os futuros são
// acréscimo; os títulos são o produto. Se a B3 não responder, o arquivo
// anterior fica como está e o job segue — mesma tolerância, mão inversa.
//
// MAS A IDENTIDADE DO BOOTSTRAP REPROVA A GRAVAÇÃO. Se (DDI curto + FRC) parar
// de reproduzir o DDI longo, alguma convenção mudou do lado da B3, e aí o dado
// chegou e NÃO foi entendido — gravar por cima do bom seria pior do que não
// gravar. É a mesma fronteira que o coletor aplica ao CSV do Tesouro.
const ARQ_FUTUROS = join(DIR, "futuros.json");
const LIMITE_BOOTSTRAP = 1e-4; // medido 1e-6 em 23/10/2026; folga de 100x
// O portão equivalente para a DAP. A identidade do bootstrap prova que o FRC
// foi entendido; a face implícita constante prova o mesmo da DAP. Medido
// 1e-6 em 30/10/2026 (dispersão 0,0001% em 21 vencimentos), mesma folga de
// 100x e mesmo número, porque manter os dois iguais vale mais que afinar cada
// um.
const LIMITE_FACE = 1e-4;
// UMA LEITURA DE UM DIA: confere, avisa e funde em `anterior`. Devolve o
// arquivo novo, ou null quando nada deste dia pode entrar. É uma função porque
// o mesmo caminho serve à coleta do dia e ao preenchimento de lacuna — os
// portões e o alarme de vencimento desconhecido valem igual para os dois.
function fundirLeitura(leitura, anterior) {
  let novo = null;
  const { pior, comparados } = leitura.bootstrap;
  const face = leitura.face || { dispersao: null, comparados: 0 };
  console.log(
    `\nB3 ${leitura.data}: ${leitura.di.length} vértices de DI1, ${leitura.cupom.pontos.length} de FRC, ${(leitura.dap || []).length} de DAP` +
      (leitura.cupom.vertice ? `, vértice curto ${leitura.cupom.vertice.ticker} (cupom sujo ${leitura.cupom.vertice.taxaSuja}%)` : "")
  );
  if (leitura.incoerentes.length) {
    console.warn(`B3 ATENÇÃO: ${leitura.incoerentes.length} contratos com letra do mês fora do vencimento: ${leitura.incoerentes.slice(0, 5).join(", ")}`);
  }
  // DE ONDE VEIO O VENCIMENTO. Desde 13/11/2026 a B3 não publica o cadastro
  // no UP2DATA; o provider tenta o cadastro do dia, depois o BVBG.028 do dia
  // (Pesquisa por Pregão) e só por último o cadastro mais recente do UP2DATA
  // (ver cadastroDoDia em providers/b3.js). A fonte não muda o número — as
  // duas concordaram 150/150 —, mas o log diz qual foi, e cada queda de uma
  // para a seguinte é avisada.
  if (leitura.cadastro) {
    const c = leitura.cadastro;
    console.log(`B3: vencimentos de ${c.fonte} de ${c.data}` + (c.recuo ? ` (${c.recuo} dia(s) útil(eis) antes do pregão)` : ""));
    for (const a of c.avisos || []) console.warn(`B3 ATENÇÃO: ${a}`);
  }
  // Contrato negociado SEM vencimento em nenhuma das fontes — na prática, só
  // acontece se as duas fontes do dia falharem e o cadastro velho não
  // conhecer um contrato listado depois dele. Fica fora da curva — sem
  // vencimento não há ponto, e a data não se deduz da letra.
  //
  // E ISSO REPROVA O JOB. Decisão do dono do repositório em 05/12/2026: um
  // contrato negociado sem vencimento conhecido é evento importante e não
  // pode passar despercebido — um aviso no log de um job verde é exatamente o
  // que ninguém lê. O e-mail de falha do GitHub é o alarme deste repositório.
  //
  // Por exitCode, e NÃO por process.exit(1) aqui: sair agora derrubaria a
  // coleta do Tesouro logo abaixo, que é o erro de uma fonte levar a outra.
  // O resto (DI1, FRC e DAP com vencimento) é gravado normalmente; o job só
  // termina vermelho. Vale também no --dry-run: é nele que código novo é
  // conferido contra o arquivo real, e um vértice sumindo ali é o sinal.
  // Para isso, a saída tolerante do Tesouro mais abaixo usa process.exit()
  // sem argumento, que respeita este código em vez de forçar 0.
  if (leitura.semVencimento?.length) {
    console.error(
      `\nB3 VENCIMENTO DESCONHECIDO: ${leitura.semVencimento.length} contrato(s) negociado(s) com taxa e SEM vencimento ` +
        `em ${leitura.cadastro?.fonte ?? "?"} de ${leitura.cadastro?.data ?? "?"}: ${leitura.semVencimento.join(", ")}. ` +
        "Ficam FORA da curva. Ver os avisos de fonte acima e o CLAUDE.md, \"B3 stopped publishing the registry\"."
    );
    process.exitCode = 1;
  }
  if (pior == null || comparados < 2) {
    console.warn("B3 ATENÇÃO: não deu para conferir o bootstrap — nada gravado em futuros.json");
  } else {
    // UM PORTÃO POR CURVA, e não um portão para o arquivo inteiro.
    //
    // A identidade do bootstrap valida o CUPOM CAMBIAL e nada mais; a face
    // implícita valida a DAP e nada mais; o DI1 não depende de nenhuma das
    // duas. Reprovar o arquivo inteiro porque uma delas abriu joga fora 44
    // vértices de DI1 e 21 de DAP que estão perfeitos -- a queda de uma fonte
    // custando o dado das outras, que é o mesmo defeito que a ordem "B3 antes
    // do Tesouro" já corrigiu num outro lugar.
    //
    // Entre 29 e 31/10/2026 isso congelou o histórico inteiro por três dias,
    // enquanto o DI1 e a DAP chegavam intactos todo dia.
    const cupomOk = !(pior > LIMITE_BOOTSTRAP);
    const dapOk = !(face.dispersao != null && face.dispersao > LIMITE_FACE);
    if (!cupomOk) {
      console.warn(
        `B3 ATENÇÃO: bootstrap abriu ${(pior * 100).toFixed(4)}% em ${comparados} vencimentos (limite ${(LIMITE_BOOTSTRAP * 100).toFixed(4)}%). ` +
          "O cupom cambial deste dia NÃO entra; DI1 e DAP entram normalmente."
      );
    }
    if (!dapOk) {
      console.warn(
        `B3 ATENÇÃO: face implícita da DAP abriu ${(face.dispersao * 100).toFixed(4)}% em ${face.comparados} vencimentos ` +
          `(limite ${(LIMITE_FACE * 100).toFixed(4)}%). A DAP deste dia NÃO entra; DI1 e cupom entram normalmente.`
      );
    }
    const leituraAprovada = {
      ...leitura,
      cupom: cupomOk ? leitura.cupom : { pontos: [], vertice: null },
      dap: dapOk ? leitura.dap : [],
    };
    novo = montarFuturos({ anterior, leitura: leituraAprovada, agora: new Date().toISOString() });
    const dias = new Set();
    for (const c of Object.values(novo.contratos)) for (const d of Object.keys(c.serie)) dias.add(d);
    console.log(
      `B3: bootstrap fecha em ${(pior * 100).toFixed(5)}%` +
        (face.dispersao != null ? ` · face da DAP em ${(face.dispersao * 100).toFixed(5)}% (${Math.round(face.face).toLocaleString("pt-BR")})` : " · DAP sem face conferível") +
        ` · ${Object.keys(novo.contratos).length} contratos, ${dias.size} dia(s) acumulado(s)`
    );
  }
  return novo;
}

let futurosNovo = null;
let futurosBase = { contratos: {} };
try {
  futurosBase = JSON.parse(await readFile(ARQ_FUTUROS, "utf-8"));
} catch {
  /* primeira execução */
}

// PREENCHIMENTO DE LACUNA, só quando pedido: PREENCHER_FUTUROS no botão
// "rodar agora" do workflow (input preencher_futuros), ex.
// "2026-11-13:2026-12-03". Criado para os pregões de 13/11 a 03/12/2026, que
// ficaram de fora enquanto o cadastro da B3 estava sumido; serve para a
// próxima vez. Cada dia passa pelos MESMOS portões da coleta normal, um dia
// que falha não derruba os outros, e qualquer falha deixa o job vermelho —
// quem pediu precisa saber que ficou buraco. Roda ANTES da coleta do dia,
// para que a leitura mais nova seja a última fundida.
const pedidoPreencher = (process.env.PREENCHER_FUTUROS || "").trim();
if (pedidoPreencher) {
  const falhas = [];
  let dias = [];
  try {
    dias = diasParaPreencher(pedidoPreencher);
  } catch (e) {
    falhas.push(e.message);
  }
  console.log(`\nB3 PREENCHIMENTO: ${dias.length} pregão(ões) pedidos em "${pedidoPreencher}"`);
  for (const dia of dias) {
    try {
      // Uma tentativa só: o recuo de um dia útil da coleta normal aqui leria
      // o pregão ANTERIOR no lugar do pedido.
      const leitura = await lerFuturos({ dataISO: dia, tentativas: 1 });
      if (leitura.data !== dia) throw new Error(`a B3 devolveu o pregão de ${leitura.data}`);
      const novo = fundirLeitura(leitura, futurosBase);
      if (novo) {
        futurosBase = novo;
        futurosNovo = novo;
      } else {
        falhas.push(`${dia}: reprovado na conferência`);
      }
    } catch (e) {
      falhas.push(`${dia}: ${e.message}`);
      console.warn(`B3 PREENCHIMENTO ${dia} FALHA: ${e.message}`);
    }
  }
  if (falhas.length) {
    console.error(`\nB3 PREENCHIMENTO INCOMPLETO: ${falhas.length} falha(s): ${falhas.join(" | ")}`);
    process.exitCode = 1;
  } else {
    console.log(`B3 PREENCHIMENTO: ${dias.length} pregão(ões) conferidos e fundidos`);
  }
}

try {
  const leitura = await lerFuturos();
  const novo = fundirLeitura(leitura, futurosBase);
  if (novo) futurosNovo = novo;
} catch (e) {
  console.warn(`B3 FALHA: ${e.message} — futuros.json mantido como estava`);
}

// Grava aqui, e não no bloco de gravação lá embaixo: lá já é tarde, o
// coletor pode ter saído antes por causa do Tesouro.
if (futurosNovo) {
  if (seco) {
    console.log(`--dry-run: futuros.json teria ${Object.keys(futurosNovo.contratos).length} contratos`);
  } else {
    await mkdir(DIR, { recursive: true });
    await writeFile(ARQ_FUTUROS, JSON.stringify(futurosNovo, null, 1) + "\n", "utf-8");
    console.log("gravado dados/futuros.json");
  }
}

// UM HISTÓRICO CONGELADO NÃO PODE FICAR VERDE PARA SEMPRE.
//
// Todos os desfechos acima avisam e saem bem: um dia sem gravar é tempo, não
// defeito, e falhar por isso seria o alarme que grita lobo. Mas o silêncio tem
// prazo. Entre 29 e 31/10/2026 o portão recusou a gravação três dias seguidos
// por causa da âncora errada, o job ficou verde as três vezes, e o defeito só
// apareceu porque alguém foi olhar o arquivo à mão.
//
// Mesmo limite e mesma lógica da tolerância do Tesouro logo abaixo — manter os
// dois iguais vale mais que afinar cada um. A diferença é que este só é
// cobrado no FIM do processo: cobrar aqui abortaria a coleta do Tesouro, que
// é justamente o erro de uma fonte derrubar a outra.
let futurosParado = null;
try {
  const arq = JSON.parse(await readFile(ARQ_FUTUROS, "utf-8"));
  const datas = new Set();
  for (const c of Object.values(arq.contratos || {})) for (const d of Object.keys(c.serie || {})) datas.add(d);
  const ultima = [...datas].sort().pop();
  if (ultima) {
    // Em PREGÕES atrás do último publicável, não em dias corridos: em dias
    // corridos a segunda-feira (com o dado de sexta, o mais novo que existe)
    // passava do limite toda semana. Ver pregoesAtrasados em providers/b3.js.
    const pregoes = pregoesAtrasados(ultima);
    if (pregoes > LIMITE_DIAS_FONTE_FORA) futurosParado = { ultima, pregoes };
  }
} catch {
  /* antes da primeira coleta não há o que estar parado */
}

// ---------- 0b. Pesquisa Focus (dados/focus.json) ----------
//
// O que os economistas esperam para a Selic (reunião a reunião) e para o IPCA
// (ano a ano), para a tela pôr ao lado do que os preços embutem. A pesquisa
// sai uma vez por semana; ler a cada coleta é sobra, e é o que garante que a
// semana nova entre no mesmo dia.
//
// AQUI EM CIMA PELO MESMO MOTIVO DA B3: é fonte independente, e lá embaixo
// uma queda do Tesouro (que sai cedo e verde) a levaria junto. E com o mesmo
// contrato do Fed e do BCE: o que falhar mantém o valor anterior do arquivo,
// e nenhuma falha daqui derruba a coleta.
//
// SÓ GRAVA QUANDO MUDA. `atualizadoEm` é de quando o CONTEÚDO mudou, não de
// quando o job rodou — senão cada coleta geraria um commit e um deploy por
// causa de um carimbo de hora.
const ARQ_FOCUS = join(DIR, "focus.json");
try {
  let focusAnterior = { atualizadoEm: null, selic: null, ipca: null };
  try {
    focusAnterior = JSON.parse(await readFile(ARQ_FOCUS, "utf-8"));
  } catch {
    /* primeira execução */
  }
  const lido = await lerFocus();
  if (lido.selic) {
    console.log(
      `\nFocus Selic (pesquisa de ${lido.selic.data}): ${lido.selic.reunioes.length} reuniões — ` +
        lido.selic.reunioes.slice(0, 6).map((r) => `${r.reuniao} ${r.mediana}%`).join(" · ")
    );
  }
  if (lido.ipca) {
    console.log(`Focus IPCA (pesquisa de ${lido.ipca.data}): ` + lido.ipca.anos.map((a) => `${a.ano} ${a.mediana}%`).join(" · "));
  }
  for (const e of lido.erros) console.warn(`Focus FALHA ${e} — mantido o valor anterior`);

  // A OUTRA BASE DE CÁLCULO, só no log. A documentação alcançada não diz qual
  // das duas (0 ou 1) é a janela de 30 dias e qual é a de 5; o app usa a 0.
  // Com as duas lado a lado no log dá para ver o tamanho da diferença — e
  // trocar, se um dia ficar claro que a outra é a que o relatório publica.
  try {
    const s1 = lerRespostaFocus(lido.bruto.selic, { baseCalculo: 1 });
    const i1 = lerRespostaFocus(lido.bruto.ipca, { baseCalculo: 1 });
    if (s1.ok) console.log("Focus Selic, base de cálculo 1: " + selicPorReuniao(s1.linhas).slice(0, 6).map((r) => `${r.reuniao} ${r.mediana}%`).join(" · "));
    if (i1.ok) console.log("Focus IPCA, base de cálculo 1: " + ipcaPorAno(i1.linhas).map((a) => `${a.ano} ${a.mediana}%`).join(" · "));
  } catch {
    /* é só log */
  }

  const selic = lido.selic ?? focusAnterior.selic ?? null;
  const ipca = lido.ipca ?? focusAnterior.ipca ?? null;
  const mudou = JSON.stringify({ selic, ipca }) !== JSON.stringify({ selic: focusAnterior.selic ?? null, ipca: focusAnterior.ipca ?? null });
  if (!mudou) {
    console.log("Focus: sem mudança — focus.json mantido como estava");
  } else if (seco) {
    console.log("--dry-run: focus.json teria sido atualizado");
  } else {
    const focusNovo = {
      atualizadoEm: new Date().toISOString(),
      fonte: "Banco Central do Brasil — Expectativas de Mercado (Focus)",
      nota: "Mediana das expectativas. `selic` é por reunião do Copom (R1 é a primeira reunião ordinária do ano); `ipca` é por ano-calendário, em % no ano.",
      selic,
      ipca,
    };
    await mkdir(DIR, { recursive: true });
    await writeFile(ARQ_FOCUS, JSON.stringify(focusNovo, null, 1) + "\n", "utf-8");
    console.log("gravado dados/focus.json");
  }
} catch (e) {
  console.warn(`Focus FALHA: ${e.message} — focus.json mantido como estava`);
}

// UMA PESQUISA CONGELADA NÃO PODE FICAR VERDE PARA SEMPRE — a mesma regra dos
// futuros parados, logo acima. Manter o valor anterior quando a fonte falha é
// o certo para um dia; para sempre, é a tela mostrando a pesquisa de semanas
// atrás ao lado dos preços de hoje, sem ninguém saber. A pesquisa sai uma vez
// por semana (a data dela é a da sexta), então o limite é de duas semanas:
// uma publicação perdida passa, duas não. Cobrado no FIM, como o dos futuros,
// para não derrubar a coleta do Tesouro.
const LIMITE_DIAS_FOCUS = 14;
let focusParado = null;
try {
  const arq = JSON.parse(await readFile(ARQ_FOCUS, "utf-8"));
  const ultima = [arq.selic?.data, arq.ipca?.data].filter(Boolean).sort().pop();
  if (ultima) {
    const dias = (Date.now() - Date.parse(`${ultima.slice(0, 10)}T00:00:00Z`)) / 86400000;
    if (dias > LIMITE_DIAS_FOCUS) focusParado = { ultima, dias };
  }
} catch {
  /* antes da primeira coleta não há o que estar parado */
}

// ---------- 0c. Inflação de fora do Brasil (dados/inflacao.json) ----------
//
// CPI dos EUA e HICP europeu, do FRED. Eram lidos na hora do request e sumiam
// da aba Mercado, porque o FRED não responde de forma confiável à Vercel (ver
// server/providers/inflacao.js). Aqui em cima, com valor anterior mantido e
// gravação só quando muda, pelos mesmos três motivos do Focus.
//
// SEM ALARME PRÓPRIO: a sonda diária do Mercado já reprova quando o FRED não
// responde ou quando um mês de referência passa de três meses de atraso, e a
// tela diz o atraso na própria linha.
const ARQ_INFLACAO = join(DIR, "inflacao.json");
try {
  let anterior = { series: {} };
  try {
    anterior = JSON.parse(await readFile(ARQ_INFLACAO, "utf-8"));
  } catch {
    /* primeira execução */
  }
  const lida = await lerInflacaoExterna();
  for (const e of lida.erros) console.warn(`Inflação FALHA ${e} — mantido o valor anterior`);
  const series = fundirInflacao(anterior.series, lida.series);
  console.log(
    "\nInflação: " +
      (Object.entries(series)
        .map(([id, s]) => `${id} ${Object.keys(s).length} meses até ${Object.keys(s).sort().pop()}`)
        .join(" · ") || "(nenhuma série)")
  );
  // As linhas como a tela vai mostrar: é aqui, com a fonte de verdade, que se
  // confere a conta.
  for (const meta of INFLACAO.filter((m) => ehColetada(m) && series[m.id])) {
    const l = await inflacaoDe(meta, { series });
    const p = (j) => (j ? `${j.pct.toFixed(2)}%` : "—");
    console.log(`  ${meta.nome} ${meta.regiao} (${l.mesReferencia}): mês ${p(l.mes)} · ano ${p(l.ano)} · 12 meses ${p(l.doze)}`);
  }
  if (JSON.stringify(series) === JSON.stringify(anterior.series ?? {})) {
    console.log("Inflação: sem mudança — inflacao.json mantido como estava");
  } else if (seco) {
    console.log("--dry-run: inflacao.json teria sido atualizado");
  } else {
    const novo = {
      atualizadoEm: new Date().toISOString(),
      fonte: "FRED / St. Louis Fed (CPIAUCNS; Eurostat CP0000EZ19M086NEST, CP0000NLM086NEST, CP0000ITM086NEST)",
      nota: "NÍVEL mensal do índice de preços, não a variação: a inflação de 12 meses é a razão entre dois meses, menos 1.",
      series,
    };
    await mkdir(DIR, { recursive: true });
    await writeFile(ARQ_INFLACAO, JSON.stringify(novo, null, 1) + "\n", "utf-8");
    console.log("gravado dados/inflacao.json");
  }
} catch (e) {
  console.warn(`Inflação FALHA: ${e.message} — inflacao.json mantido como estava`);
}

console.log(URL_CSV);

// ---------- 1. Varredura do CSV ----------

const series = new Map(); // slug -> { tipo, vencimento, comCupom, serie, ultimo }

// Há quantos dias a última coleta BEM-SUCEDIDA gravou o arquivo. Ausência de
// arquivo (primeira execução) conta como infinito: aí uma fonte fora do ar é
// sim um problema que precisa aparecer.
async function diasDesdeUltimaColeta() {
  try {
    const h = JSON.parse(await readFile(join(DIR, "historico.json"), "utf-8"));
    const t = Date.parse(h.atualizadoEm);
    return Number.isFinite(t) ? (Date.now() - t) / 86400000 : Infinity;
  } catch {
    return Infinity;
  }
}

// A FONTE FORA DO AR NÃO É DEFEITO — até certo ponto.
//
// tesourotransparente.gov.br recusa conexão de vez em quando (aconteceu quase
// todo dia entre 29/08 e 02/09/2026, e em 13/09 às 22:28). varrerSerie já tenta
// quatro vezes com espera crescente; quando nem assim vai, o que restava era
// sair com erro — e isso mandava email sobre um soluço de rede que se conserta
// sozinho na janela seguinte, três horas depois. Email que sempre mente deixa
// de ser lido, e aí o dia em que ele disser a verdade passa batido.
//
// Então: enquanto o dado versionado estiver fresco, avisa alto e sai em paz,
// SEM GRAVAR NADA (sem diff, sem commit, sem deploy à toa). Passou do limite,
// aí sim é defeito e o email tem de chegar.
//
// Isto vale só para a fonte INALCANÇÁVEL. Arquivo que chega e não se entende é
// outra coisa — continua fatal logo abaixo, porque formato que mudou não se
// conserta esperando.
let resumo;
try {
  resumo = await varrerSerie({
    desdeISO: DESDE,
    aoLer(p) {
      let alvo = series.get(p.slug);
      if (!alvo) {
        alvo = { tipo: p.tipo, vencimento: p.vencimento, comCupom: p.comCupom, cupomAnual: p.cupomAnual, serie: {}, ultimo: null };
        series.set(p.slug, alvo);
      }
      // Referência do app: a taxa/PU de COMPRA (recompra do Tesouro), que é a que
      // continua sendo publicada mesmo depois que o título sai de oferta. Cai
      // para a de venda quando a de compra falta.
      const taxa = p.taxaCompra ?? p.taxaVenda;
      const pu = p.puCompra ?? p.puVenda ?? p.puBase;
      if (taxa == null && pu == null) return;
      alvo.serie[p.data] = [arred(taxa, 4), arred(pu, 2)];
      if (!alvo.ultimo || p.data > alvo.ultimo.data) alvo.ultimo = p;
    },
  });
} catch (erro) {
  const dias = await diasDesdeUltimaColeta();
  const desde = Number.isFinite(dias) ? `${dias.toFixed(1)} dia(s) atrás` : "nunca";
  console.error(`\nTesouro Transparente inalcançável: ${erro.message}`);
  console.error(`Última coleta bem-sucedida: ${desde}.`);
  if (dias > LIMITE_DIAS_FONTE_FORA) {
    console.error(
      `Passou de ${LIMITE_DIAS_FONTE_FORA} dias sem coleta — isso já não é soluço de rede. ` +
        `Confira se a URL do CSV mudou (${URL_CSV}).`
    );
    process.exit(1);
  }
  console.warn(
    `AVISO: nada gravado nesta execução. Dentro do limite de ${LIMITE_DIAS_FONTE_FORA} dias, ` +
      `então saindo com sucesso — a próxima janela tenta de novo em ~3 horas.`
  );
  // SEM ARGUMENTO, de propósito: sai com process.exitCode, que é 0 a não ser
  // que a seção da B3 lá em cima tenha marcado contrato sem vencimento. Um
  // exit(0) explícito apagaria esse alarme justo no dia em que o Tesouro cai.
  process.exit();
}

console.log(
  `\nlidas ${resumo.linhas.toLocaleString("pt-BR")} linhas (${(resumo.bytes / 1048576).toFixed(1)} MB), ` +
    `${resumo.pontos.toLocaleString("pt-BR")} pontos (todas as famílias) desde ${DESDE}`
);
console.log(`separador ${JSON.stringify(resumo.separador)} · colunas ${JSON.stringify(resumo.colunas)}`);

// Fatal de propósito, e sem tolerância nenhuma: o arquivo CHEGOU e não foi
// entendido. Isso não passa esperando, e gravar por cima do dado bom com um
// resultado vazio seria pior que falhar.
if (series.size === 0) {
  console.error("\nNenhum título reconhecido — o formato do arquivo pode ter mudado.");
  process.exit(1);
}

// ---------- 2. ANBIMA (enriquecimento, nunca requisito) ----------

let secundario = { ok: false, titulos: [] };
try {
  secundario = await getSecundario();
} catch (e) {
  secundario = { ok: false, erros: [`${e.name}: ${e.message}`], titulos: [] };
}
if (secundario.ok) {
  console.log(`\nANBIMA: ${secundario.titulos.length} NTN-B lidas de ${secundario.url}`);
} else {
  console.log(
    `\nANBIMA sem dados (esperado: o arquivo diário migrou para o ANBIMA Data; ` +
      `defina ANBIMA_MS_URL quando souber o endereço novo). O app funciona sem.`
  );
  console.log(`  ${(secundario.erros || []).slice(0, 3).join("\n  ")}`);
  // A amostra é o que permite confirmar o formato do arquivo numa execução só.
  if (secundario.amostra) console.log(`amostra do arquivo:\n${secundario.amostra}`);
}
const secPorSlug = Object.fromEntries((secundario.titulos || []).map((t) => [t.slug, t]));

// ---------- 3. Retrato do dia, com duration ----------
//
// A montagem em si mora em server/ponte.js — funções puras, exercitadas por
// scripts/verificar.mjs. Aqui só se junta o que veio da rede.

const hoje = hojeISO();
const ordenados = [...series.entries()].sort(([, a], [, b]) => (a.vencimento < b.vencimento ? -1 : 1));
const titulos = montarTitulos({ ordenados, secPorSlug, hoje });

const foraDoCatalogo = titulos.filter((t) => !porSlug[t.slug]);
const semDados = DESTAQUES.filter((d) => !series.has(d.slug));

console.log(`\n${titulos.length} vencimentos vivos no arquivo (todas as famílias):`);
for (const t of titulos) {
  const marca = t.destaque ? "*" : " ";
  console.log(
    `  ${marca} ${t.slug.padEnd(24)} ${String(t.taxa ?? "—").padStart(8)}%  PU ${String(t.pu ?? "—").padStart(10)}  ` +
      `dur ${String(t.duration.macaulayAnos ?? "—").padStart(6)}a  ±1pp ${String(t.duration.variacaoPrecoMais1pp ?? "—").padStart(6)}%  (${t.data})`
  );
}
if (foraDoCatalogo.length) {
  console.log(`\nfora do catálogo (aparecem com rótulo genérico — vale adicionar em server/catalogo.js):`);
  for (const t of foraDoCatalogo) console.log(`  ${t.slug}`);
}
if (semDados.length) {
  console.log(`\nem destaque no catálogo mas AUSENTES do arquivo (aparecerão como "—"):`);
  for (const d of semDados) console.log(`  ${d.slug}`);
}

// ---------- 3b. Fed e BCE (dados/global.json) ----------
//
// Política monetária muda ~8 vezes por ano; duas leituras diárias sobram. O
// resultado fica versionado, e cada fonte que falhar mantém o valor anterior
// do arquivo — o mesmo contrato do cache do CEPEA no Cana-Tracker.

const ARQ_GLOBAL = join(DIR, "global.json");
let globalAnterior = { atualizadoEm: null, fed: null, bce: null };
try {
  globalAnterior = JSON.parse(await readFile(ARQ_GLOBAL, "utf-8"));
} catch {
  /* primeira execução */
}
const lidos = await lerGlobais();
const globalNovo = {
  atualizadoEm: new Date().toISOString(),
  fontes: {
    fed: "FRED / St. Louis Fed (fredgraph.csv, DFEDTARU + DFEDTARL)",
    bce: "ECB Data Portal (FM.B.U2.EUR.4F.KR.DFR/MRR_FR.LEV)",
  },
  nota: "vigenteDesde é a data em que a taxa nova passou a valer (derivada da série), não a data da reunião.",
  fed: lidos.fed ?? globalAnterior.fed ?? null,
  bce: lidos.bce ?? globalAnterior.bce ?? null,
};
if (lidos.fed) console.log(`\nFed: ${lidos.fed.limiteInferior}–${lidos.fed.limiteSuperior}% (vigente desde ${lidos.fed.vigenteDesde}, ${lidos.fed.variacaoPP > 0 ? "+" : ""}${lidos.fed.variacaoPP} p.p.)`);
if (lidos.bce) console.log(`BCE: depósito ${lidos.bce.deposito}% · refi ${lidos.bce.refi}% (vigente desde ${lidos.bce.vigenteDesde})`);
for (const e of lidos.erros) console.log(`globais FALHA ${e} — mantido o valor anterior`);

// ---------- 3b2. Sonda do Ibovespa (só log) ----------
//
// O Ibovespa é lido na hora do request (moldura do Painel), não aqui. Mas o
// runner é o único lugar com rede aberta onde dá para conferir que o endpoint
// de gráficos do Yahoo ainda responde no formato esperado — então a coleta
// sonda e loga. Falhar aqui não falha o job: a bolsa é contexto.
try {
  const ib = await ibovespa();
  console.log(`\nIbovespa: ${ib.valor.toLocaleString("pt-BR")} pts em ${ib.data} (${ib.changePct >= 0 ? "+" : ""}${ib.changePct.toFixed(2)}%)`);
  // O que de fato precisa ser conferido aqui: se a série alcança 12 meses. É a
  // única parte que não dá para verificar sem rede — e é o número em destaque
  // do cartão. Se sair "—", o range do Yahoo encolheu.
  const v12 = variacaoPeriodo(ib.pontos, 365);
  const v1s = variacaoPeriodo(ib.pontos, 7);
  console.log(`  série: ${ib.pontos.length} pontos, de ${ib.pontos[0].date} a ${ib.pontos.at(-1).date}`);
  console.log(
    `  12 meses: ${v12 ? `${v12.pct.toFixed(2)}% (desde ${v12.de})` : "— (SÉRIE CURTA: confira o range do Yahoo)"}` +
      ` · 1 semana: ${v1s ? `${v1s.pct.toFixed(2)}% (desde ${v1s.de})` : "—"}`
  );
} catch (e) {
  console.log(`\nIbovespa: FALHA ${e.message} — o cartão da moldura mostrará "—"`);
}

// ---------- 3c. Sonda das notícias (só log) ----------
//
// As manchetes são lidas na hora do request, não aqui — envelhecem rápido
// demais para versionar. Mas o runner é o único lugar com rede aberta onde dá
// para conferir que o parser de RSS ainda casa com o feed real, então a coleta
// SONDA e loga. Falha aqui não falha o job: manchete é contexto, não dado.

console.log("");
for (const regiao of REGIOES) {
  try {
    const xml = await baixarFeed(regiao);
    const itens = extrairItens(xml);
    if (!itens.length) throw new Error("nenhum item reconhecido");
    console.log(`notícias ${regiao.id}: ${itens.length} manchetes (ex.: "${itens[0].titulo.slice(0, 70)}")`);
    // O QUE O FILTRO TIROU, com o motivo. É aqui, no feed de verdade, que se
    // vê se uma regra de noticias.js está descartando manchete legítima.
    for (const d of descartadosDoFeed(xml).slice(0, 6)) {
      console.log(`  fora (${d.motivo}): "${d.titulo.slice(0, 70)}"`);
    }
  } catch (e) {
    console.log(`notícias ${regiao.id}: FALHA ${e.message} — a tela mostrará a região vazia`);
  }
}

// ---------- 3d. Moldura macro (para dados/painel.json) ----------
//
// A moldura (IPCA, Ibovespa, câmbio, CDI, Selic) era lida SÓ na hora do request
// e por isso não existia em arquivo nenhum — quem consome as pontes pelo raw do
// GitHub via os títulos e não via a moldura. Aqui ela é coletada e versionada.
//
// Reusa getMacro() do datalayer de propósito: garante que o arquivo-ponte
// mostre exatamente os mesmos números que a aba Painel, em vez de duas contas
// que podem divergir.

let macro = { indicadores: {} };
try {
  macro = await getMacro();
  const ind = macro.indicadores || {};
  console.log(`\nmoldura macro: ${Object.keys(ind).join(", ") || "(nenhum indicador)"}`);
  if (ind.ipca) console.log(`  IPCA 12m ${ind.ipca.acumulado12m?.toFixed(2)}% · CDI ${ind.cdi?.valor}% · Selic ${ind.selic?.valor}%`);
  if (ind.usdbrl) console.log(`  USD/BRL ${ind.usdbrl.valor} · EUR/BRL ${ind.eurbrl?.valor}`);
} catch (e) {
  console.log(`\nmoldura macro: FALHA ${e.message} — painel.json sai sem ela`);
}

// ---------- 4. Gravação ----------

const agora = new Date().toISOString();
const historico = montarHistorico({ ordenados, agora, urlCsv: URL_CSV, desde: DESDE });

// Um arquivo-ponte POR FAMÍLIA, e o formato do ntnb.json intocado: quem já
// consome a URL antiga não pode quebrar por causa de uma ampliação.
const soIpca = filtrarFamilias(titulos, ["ipca", "ipca-juros"]);
const soPrefixado = filtrarFamilias(titulos, ["prefixado", "prefixado-juros"]);
const soSelic = filtrarFamilias(titulos, ["selic"]);
const ponte = montarPonte({ titulos: soIpca, agora, urlCsv: URL_CSV, urlAnbima: secundario.ok ? secundario.url : null });
const pontePrefixado = montarPonte({
  titulos: soPrefixado,
  agora,
  urlCsv: URL_CSV,
  nota: "Taxas NOMINAIS (a.a., sem correção pela inflação) — não compare diretamente com as taxas reais do ntnb.json.",
});
const ponteSelic = montarPonte({
  titulos: soSelic,
  agora,
  urlCsv: URL_CSV,
  nota: "LFT é pós-fixada: `taxa` aqui é o ágio/deságio sobre a Selic (pode ser negativo), não uma taxa cheia; `duration` é null por construção.",
});
const md = markdownDaPonte({ titulos: soIpca, agora, comAnbima: secundario.ok });

// O retrato da aba Painel: destaques + moldura, num arquivo só.
const painel = montarPainel({
  titulos,
  macro,
  agora,
  urlRepo: "https://github.com/daniloguaitoli-svg/Tesouro-Tracker",
});
const painelMd = markdownDoPainel(painel);

// Os piores momentos do histórico, achados aqui e não na função da Vercel: a
// busca varre o histórico inteiro e só muda quando ele muda. `base` amarra o
// arquivo a ESTE historico.json — o servidor ignora um arquivo de outra base.
const episodios = montarArquivoDeEpisodios({
  titulos: Object.values(historico.titulos),
  hojeISO: hojeISO(),
  prazoMinimo: PRAZO_MINIMO_CURVA,
  base: historico.atualizadoEm,
  agora,
});

if (seco) {
  console.log(`\n--dry-run: nada gravado.`);
  console.log(`historico.json teria ${Object.keys(historico.titulos).length} vencimentos`);
  console.log(`ntnb.json teria ${soIpca.length} · prefixado.json ${soPrefixado.length} · selic.json ${soSelic.length}`);
  console.log(`episodios.json teria ${episodios.episodios.length} janelas: ${episodios.episodios.map((e) => e.id).join(", ")}`);
  console.log(`painel.json teria ${painel.acompanhados.length} acompanhados e moldura: ${Object.entries(painel.moldura).filter(([, v]) => v).map(([k]) => k).join(", ") || "(vazia)"}`);
  console.log(`\n----- prévia de dados/ntnb.md -----\n${md.split("\n").slice(0, 14).join("\n")}`);
} else {
  await mkdir(DIR, { recursive: true });
  await writeFile(join(DIR, "historico.json"), JSON.stringify(historico, null, 1) + "\n", "utf-8");
  await writeFile(join(DIR, "ntnb.json"), JSON.stringify(ponte, null, 1) + "\n", "utf-8");
  await writeFile(join(DIR, "prefixado.json"), JSON.stringify(pontePrefixado, null, 1) + "\n", "utf-8");
  await writeFile(join(DIR, "selic.json"), JSON.stringify(ponteSelic, null, 1) + "\n", "utf-8");
  await writeFile(ARQ_GLOBAL, JSON.stringify(globalNovo, null, 1) + "\n", "utf-8");
  await writeFile(join(DIR, "ntnb.md"), md, "utf-8");
  await writeFile(join(DIR, "painel.json"), JSON.stringify(painel, null, 1) + "\n", "utf-8");
  await writeFile(join(DIR, "painel.md"), painelMd, "utf-8");
  await writeFile(join(DIR, "episodios.json"), JSON.stringify(episodios, null, 1) + "\n", "utf-8");
  console.log(`\ngravados dados/: historico, ntnb(.json/.md), prefixado, selic, global, painel(.json/.md), episodios`);
}

// A cobrança das bandeiras acima, depois de tudo gravado. Sai 1 e manda
// e-mail: a esta altura já não é tempo, é defeito. As duas são avaliadas
// antes de sair, para um e-mail dizer tudo o que está parado.
if (futurosParado && !seco) {
  console.error(
    `\nFUTUROS PARADOS: a última data em dados/futuros.json é ${futurosParado.ultima}, ` +
      `${futurosParado.pregoes} pregão(ões) atrás do último já publicável (limite ${LIMITE_DIAS_FONTE_FORA}). ` +
      "A coleta do Tesouro acima seguiu normalmente — isto é só a metade da B3."
  );
}
if (focusParado && !seco) {
  console.error(
    `\nFOCUS PARADO: a pesquisa mais recente em dados/focus.json é de ${focusParado.ultima}, ` +
      `${focusParado.dias.toFixed(1)} dia(s) atrás (limite ${LIMITE_DIAS_FOCUS}). ` +
      "Confira no log da seção 0b o que a API de Expectativas devolveu."
  );
}
if ((futurosParado || focusParado) && !seco) process.exit(1);
