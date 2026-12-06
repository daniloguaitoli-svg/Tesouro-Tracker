// server/providers/b3.js — DI futuro e cupom cambial, do arquivo público da B3.
//
// DUAS CURVAS, DUAS CONVENÇÕES, E ELAS NÃO SE MISTURAM:
//
//   DI1  curva pré-fixada em BRL.  Dias úteis/252, EXPONENCIAL.
//        PU = 100.000 / (1 + i)^(du/252)
//
//   FRC  curva de cupom cambial em USD.  Dias corridos/360, LINEAR.
//        PU do DDI = 100.000 / (1 + c · n/360)
//
// Medido no arquivo da B3 em 23/10/2026: o DI1F27 a 13,468% com 47 dias úteis
// dá 97.671,4 contra 97.671,01 publicado, e o DDIF27 a 9,216% com 73 dias
// corridos dá 98.165,46 contra 98.165,48. As duas fecham no centavo, cada uma
// na sua convenção. Trocá-las produz número plausível e errado — é o mesmo
// risco que fez o repositório inteiro migrar para dias úteis em 10/2026.
//
// POR QUE O FRC E NÃO O DDI, para a curva em USD
//
// O DDI dá o "cupom sujo": o PU é denominado contra a PTAX do dia útil
// ANTERIOR, então a taxa carrega a variação cambial que já aconteceu desde
// aquela PTAX. No vértice curto isso é devastador — medido em 23/10/2026, o
// DDIX26 (11 dias) marcava 29,032% enquanto o FRC do mesmo período marcava
// 5,38%. Vinte e três pontos percentuais de sujeira.
//
// O FRC é a taxa a termo entre o próximo DDI em aberto e cada vencimento, o
// que o mercado local chama de "cupom limpo". Ele NÃO é um ativo: é a forma de
// negociar o DDI — compra-se o curto e vende-se o longo —, e por isso não tem
// preço de ajuste, só taxa. Conferido na identidade do bootstrap, com erro de
// 0,0001% em seis vencimentos:
//
//   (1 + c_longo·n_longo/360) = (1 + c_curto·n_curto/360) · (1 + f·Δn/360)
//
// CONSEQUÊNCIA QUE A TELA TEM DE DIZER: como o FRC é a taxa a partir do
// vértice curto, a curva em USD começa no PRÓXIMO VENCIMENTO EM ABERTO, não
// em D0. Ancorar em hoje exigiria limpar o stub, o que exige a taxa spot, que
// sai de `spot = DOL − casado` — e o casado não está em fonte pública
// gratuita: não aparece no arquivo da B3 (é operação estruturada CSD2, sem
// posição em aberto) e a página de Taxas de Referência está atrás de desafio
// Cloudflare. Melhor uma curva que começa onde começa do que um primeiro
// ponto inventado.
//
// O VÉRTICE CURTO FICA FORA DO GRÁFICO pelo mesmo motivo: 29% ao lado de 5,4%
// não é ponto de curva, é artefato da PTAX de ontem.
//
// POR QUE ISTO É DO COLETOR, NÃO DO REQUEST
//
// São 5 MB de negócios e 19 MB de cadastro. Uma função da Vercel não pode
// baixar isso a cada requisição — é a mesma divisão de trabalho que já vale
// para o CSV do Tesouro: o job agendado lê o arquivo grande e destila, e a
// tela lê o destilado.

import { createInflateRaw, inflateRawSync } from "node:zlib";
import { diasUteis, ehDiaUtil } from "../feriados.js";

const MS_DIA = 86400000;
const BASE = "https://arquivos.b3.com.br/api/download";

// Convenções, nomeadas para o resto do código não as escrever à mão.
export const DIAS_UTEIS_ANO = 252;
export const DIAS_CORRIDOS_ANO = 360;
export const NOCIONAL = 100000;

// Letra do mês no código do contrato. O vencimento vem do cadastro, então
// isto serve só para CONFERIR o casamento entre os dois arquivos: letra que
// não bate com o mês do XprtnDt é junção errada, e junção errada desloca a
// curva inteira sem erro nenhum na tela.
const MES_DA_LETRA = { F: 1, G: 2, H: 3, J: 4, K: 5, M: 6, N: 7, Q: 8, U: 9, V: 10, X: 11, Z: 12 };

const ARQ_NEGOCIOS = "TradeInformationConsolidatedFile";
const ATIVOS_DE_CURVA = new Set(["DI1", "DDI", "FRC", "DAP"]);
const ARQ_CADASTRO = "InstrumentsConsolidatedFile";

// ---------- leitura dos arquivos ----------

// Número em pt-BR: "97.671,01" -> 97671.01. Devolve null em vazio e em lixo,
// nunca 0 — zero é preço, ausência não é.
export function numeroB3(txt) {
  const s = String(txt ?? "").trim();
  if (!s) return null;
  const n = Number(s.replace(/\./g, "").replace(",", "."));
  return Number.isFinite(n) ? n : null;
}

// O arquivo abre com uma linha solta "Status do Arquivo: Final" ANTES do
// cabeçalho. Quem tomar a linha 0 como cabeçalho lê tudo deslocado, e o
// deslocamento não levanta erro — só números errados. Por isso o cabeçalho é
// PROCURADO pela coluna RptDt, do mesmo jeito que o parser do Tesouro acha as
// colunas dele por nome e não por posição.
export function lerCsvB3(texto) {
  const linhas = String(texto).split(/\r?\n/);
  const iCab = linhas.findIndex((l) => /(^|;)RptDt(;|$)/.test(l));
  if (iCab < 0) {
    throw new Error(`cabeçalho não encontrado (sem coluna RptDt). Começo do arquivo: ${linhas.slice(0, 2).join(" | ").slice(0, 200)}`);
  }
  const colunas = linhas[iCab].split(";").map((c) => c.trim());
  const indice = (nome) => {
    const i = colunas.indexOf(nome);
    if (i < 0) throw new Error(`coluna "${nome}" sumiu do arquivo da B3. Cabeçalho recebido: ${colunas.join(";")}`);
    return i;
  };
  return { colunas, indice, linhas: linhas.slice(iCab + 1).filter(Boolean) };
}

// ativo + letra do mês + dois dígitos de ano. "DI1F27" -> { ativo, letra, ano }.
export function partesDoTicker(ticker) {
  const m = String(ticker || "").match(/^([A-Z0-9]{3})([FGHJKMNQUVXZ])(\d{2})$/);
  if (!m) return null;
  return { ativo: m[1], letra: m[2], ano: 2000 + Number(m[3]) };
}

// ---------- extração, pura e conferível ----------

// Junta negócios (taxa e ajuste) com cadastro (vencimento) num contrato só.
// É PURA de propósito: recebe texto, devolve dados, e por isso o verificar
// consegue exercitá-la com amostra fixa sem tocar na rede — mesma razão pela
// qual os parsers do Tesouro e do FRED são exportados.
// O cadastro chega de DUAS formas: o CSV do UP2DATA (texto) ou um Map
// ticker -> vencimento ISO, que é o que sai do BVBG.028 (ver
// vencimentosDoBVBG). As duas dão o mesmo vencimento — medido 150/150 em
// 12/11/2026 —, e o resto da extração não precisa saber de qual veio.
export function extrairContratos(textoNegocios, textoCadastro, ativos = ["DI1", "DDI", "FRC", "DOL", "DAP"]) {
  const alvo = new Set(ativos);
  const porTicker = new Map();

  const neg = lerCsvB3(textoNegocios);
  const nTicker = neg.indice("TckrSymb");
  const nTaxa = neg.indice("AdjstdQtTax");
  const nAjuste = neg.indice("AdjstdQt");
  const nQtd = neg.indice("TradQty");
  const nData = neg.indice("RptDt");

  let dataRef = null;
  for (const linha of neg.linhas) {
    const c = linha.split(";");
    const p = partesDoTicker(c[nTicker]);
    if (!p || !alvo.has(p.ativo)) continue;
    dataRef = dataRef || c[nData] || null;
    porTicker.set(c[nTicker], {
      ticker: c[nTicker],
      ativo: p.ativo,
      letra: p.letra,
      taxa: numeroB3(c[nTaxa]),
      ajuste: numeroB3(c[nAjuste]),
      negocios: numeroB3(c[nQtd]) ?? 0,
      vencimento: null,
    });
  }

  if (textoCadastro instanceof Map) {
    for (const [ticker, venc] of textoCadastro) {
      const item = porTicker.get(ticker);
      if (item && venc) item.vencimento = venc;
    }
  } else {
    const cad = lerCsvB3(textoCadastro);
    const cTicker = cad.indice("TckrSymb");
    const cVenc = cad.indice("XprtnDt");
    for (const linha of cad.linhas) {
      const c = linha.split(";");
      const item = porTicker.get(c[cTicker]);
      if (item && c[cVenc]) item.vencimento = c[cVenc];
    }
  }

  // Contrato sem vencimento não entra: sem prazo não há ponto de curva, e
  // adivinhar a data pela letra seria inventar o eixo x.
  const contratos = [...porTicker.values()].filter((c) => c.vencimento);
  // Mas ele não some CALADO. Com o cadastro de um dia anterior (ver
  // cadastroMaisRecente), um contrato listado depois dele chega com taxa e sem
  // vencimento — e a curva perderia o vértice sem ninguém saber. A lista volta
  // para o coletor gritar.
  // Só os ativos que viram curva: o DOL é lido mas não desenhado, e um aviso
  // sobre ele seria ruído.
  const semVencimento = [...porTicker.values()]
    .filter((c) => !c.vencimento && c.taxa != null && ATIVOS_DE_CURVA.has(c.ativo))
    .map((c) => c.ticker);

  // A conferência do casamento entre os dois arquivos. Barata, e o defeito que
  // ela pega — junção trocada — é invisível no gráfico.
  const incoerentes = contratos.filter((c) => {
    const mes = Number(c.vencimento.slice(5, 7));
    return MES_DA_LETRA[c.letra] !== mes;
  });

  return { dataRef, contratos, incoerentes, semVencimento };
}

// ---------- as curvas ----------

// Curva pré em BRL. O prazo é em DIAS ÚTEIS porque é assim que o DI1 é
// precificado, e o PU recalculado vai junto: comparar com o ajuste publicado
// é o que prova que a convenção está certa, e é o que o verificar confere.
export function curvaDI(contratos, dataRefISO) {
  return contratos
    .filter((c) => c.ativo === "DI1" && c.taxa != null && c.vencimento > dataRefISO)
    .map((c) => {
      const du = diasUteis(dataRefISO, c.vencimento);
      const puRecalculado = du > 0 ? NOCIONAL / Math.pow(1 + c.taxa / 100, du / DIAS_UTEIS_ANO) : null;
      return {
        ticker: c.ticker,
        vencimento: c.vencimento,
        diasUteis: du,
        anos: du / DIAS_UTEIS_ANO,
        taxa: c.taxa,
        pu: c.ajuste,
        puRecalculado,
        negociado: c.negocios > 0,
      };
    })
    .sort((a, b) => a.vencimento.localeCompare(b.vencimento));
}

// A ÂNCORA DO CUPOM LIMPO: a REGRA DA B3, não um palpite de liquidez.
//
// O FRC rola de vértice todo mês. A metodologia publicada da B3 (Manual de
// Apreçamento de Futuros, seção do FRC) diz: "a partir do PENÚLTIMO DIA DE
// NEGOCIAÇÃO do primeiro vencimento de DDI, a primeira operação (ponta curta)
// será gerada no SEGUNDO vencimento de DDI".
//
// Como o DDI vence no primeiro dia útil do mês e negocia até o dia útil
// anterior, o penúltimo dia de negociação é o 2º dia útil antes do
// vencimento. Daí a conta abaixo: faltando 2 dias úteis ou menos, a âncora já
// é o segundo vértice.
//
// CONFERIDO contra o arquivo real, com o DDIX26 vencendo em 03/11/2026:
//
//   data    du até o venc.  âncora pela regra   identidade fecha em
//   23/10         6         DDIX26 (1º)         0,0025%
//   30/10         1         DDIZ26 (2º)         0,0029%
//
// e com a âncora errada em 30/10 ela abre 0,7215%. Foi isso que congelou o
// histórico de futuros entre 29 e 31/10/2026: 29/10 era o penúltimo dia de
// negociação, o código continuou no primeiro vértice, o portão recusou a
// gravação e o job ficou verde.
//
// POR QUE NÃO PELA LIQUIDEZ. A sonda mediu que "primeiro DDI que negociou"
// acerta nas duas datas, e é tentador porque dispensa calendário. Mas é um
// PROXY: num pregão fraco um vértice vivo aparece com zero negócios e a
// âncora pula sem que o contrato tenha rolado. A regra publicada é
// determinística e não depende de volume.
//
// E UMA TAXA EXTREMA NO VÉRTICE CURTO É NORMAL, não defeito. O DDI é cupom
// SUJO: o PU é denominado contra a PTAX do dia útil anterior, então toda a
// variação cambial do dia cai sobre o prazo que resta. Com prazo curto e
// câmbio mexendo forte, a taxa explode — em 30/10/2026 o DDIX26 marcou
// -73,164% com o dólar saindo de 5,04 para 5,42 em poucos dias. Nada aqui
// deve tratar isso como erro.
const DIAS_UTEIS_DO_ROLL = 2;

export function ancoraDoCupom(contratos, dataRefISO) {
  const ddi = contratos
    .filter((c) => c.ativo === "DDI" && c.taxa != null && c.vencimento > dataRefISO)
    .sort((a, b) => a.vencimento.localeCompare(b.vencimento));
  if (!ddi.length) return null;
  const rolou = diasUteis(dataRefISO, ddi[0].vencimento) <= DIAS_UTEIS_DO_ROLL;
  // O recuo para o primeiro existe para o arquivo que traz um vértice só:
  // melhor uma âncora imperfeita que curva nenhuma.
  return rolou ? ddi[1] || ddi[0] : ddi[0];
}

// Curva de juro REAL em BRL, a partir da DAP (cupom de IPCA).
//
// MESMA CONVENÇÃO DO DI1, não a do FRC — e isso foi medido, não presumido:
// dias úteis/252, exponencial, face 100.000. Em 30/10/2026, a face implícita
// fechou em 100.000,00 nos 21 vencimentos (dispersão 0,0001%), contra 1,65%
// na exponencial corrida/365 e mais de 200% nas lineares. O teste está em
// scripts/sonda-b3-dap.mjs e o resultado no CLAUDE.md.
//
// A DAP é a contraparte de mercado da NTN-B: negocia nos meses K e Q (maio e
// agosto), que são os meses em que a NTN-B vence, e o vencimento mais longo é
// 2060-08-16 — o primeiro dia útil depois do 15/08/2060 da NTN-B 2060, que
// cai num domingo.
//
// NENHUM PONTO É DESCARTADO AQUI. A ponta curta é distorcida (ver o piso em
// datalayer.js), mas o descarte é de APRESENTAÇÃO e acontece lá: o histórico
// guarda tudo, porque jogar dado fora na coleta é irreversível e a fronteira
// da distorção ainda não está medida.
export function curvaDAP(contratos, dataRefISO) {
  return contratos
    .filter((c) => c.ativo === "DAP" && c.taxa != null && c.vencimento > dataRefISO)
    .map((c) => {
      const du = diasUteis(dataRefISO, c.vencimento);
      const puRecalculado = du > 0 ? NOCIONAL / Math.pow(1 + c.taxa / 100, du / DIAS_UTEIS_ANO) : null;
      return {
        ticker: c.ticker,
        vencimento: c.vencimento,
        diasUteis: du,
        anos: du / DIAS_UTEIS_ANO,
        taxa: c.taxa,
        pu: c.ajuste,
        puRecalculado,
        negociado: c.negocios > 0,
      };
    })
    .sort((a, b) => a.vencimento.localeCompare(b.vencimento));
}

// A FACE IMPLÍCITA, e por que ela é o portão de gravação da DAP.
//
// O FRC tem a identidade do bootstrap para provar que foi entendido; a DAP
// precisa do equivalente, e é este. Para cada vencimento calcula-se a face que
// a convenção devolve (ajuste × fator de desconto) e mede-se a DISPERSÃO entre
// os vencimentos. A face é constante do contrato: se a convenção estiver
// certa, todos devolvem o mesmo número; se a B3 mudar a convenção, ela abre.
//
// Vale mais que comparar com 100.000 fixo, porque não depende de a face ser a
// que achamos que é — detecta tanto convenção trocada quanto face mudada.
export function erroDaFace(pontos) {
  const faces = pontos
    .filter((p) => p.pu != null && p.taxa != null && p.diasUteis > 0)
    .map((p) => p.pu * Math.pow(1 + p.taxa / 100, p.diasUteis / DIAS_UTEIS_ANO));
  if (faces.length < 2) return { dispersao: null, comparados: faces.length, face: faces[0] ?? null };
  const min = Math.min(...faces);
  const max = Math.max(...faces);
  return { dispersao: max / min - 1, comparados: faces.length, face: (min + max) / 2 };
}

// Curva de cupom limpo em USD, a partir do FRC.
//
// O vértice curto é o PRIMEIRO DDI EM ABERTO — derivado da ordenação por data,
// nunca escrito à mão, porque ele muda de mês em mês. Ele sai da lista de
// pontos (é cupom sujo) mas volta no resultado como `vertice`, porque é o que
// a tela precisa dizer para explicar onde a curva começa.
export function curvaCupom(contratos, dataRefISO) {
  const curto = ancoraDoCupom(contratos, dataRefISO);

  const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / MS_DIA);

  const pontos = contratos
    .filter((c) => c.ativo === "FRC" && c.taxa != null && c.vencimento > dataRefISO)
    .map((c) => ({
      ticker: c.ticker,
      vencimento: c.vencimento,
      dias: dias(dataRefISO, c.vencimento),
      // Prazo A PARTIR DO VÉRTICE CURTO, que é o intervalo a que a taxa do FRC
      // se refere. Usar o prazo desde hoje colocaria a taxa no x errado.
      diasDoVertice: curto ? dias(curto.vencimento, c.vencimento) : null,
      taxa: c.taxa,
      negociado: c.negocios > 0,
    }))
    .filter((p) => p.diasDoVertice == null || p.diasDoVertice > 0)
    .sort((a, b) => a.vencimento.localeCompare(b.vencimento));

  return {
    pontos,
    vertice: curto
      ? {
          ticker: curto.ticker,
          vencimento: curto.vencimento,
          dias: dias(dataRefISO, curto.vencimento),
          // A taxa suja vai junto, marcada como tal. Ela NÃO é ponto de curva;
          // existe para a tela poder mostrar o quanto a PTAX de ontem
          // contamina o curto, que é a razão de a curva não começar em D0.
          taxaSuja: curto.taxa,
        }
      : null,
  };
}

// Confere a identidade que define o FRC. Devolve o pior erro relativo entre o
// DDI observado e o DDI implícito por (vértice curto + FRC). Exportada porque
// é ela que o verificar transforma em invariante — e porque ela é a prova de
// que a curva limpa está montada certa.
export function erroDoBootstrap(contratos, dataRefISO) {
  const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / MS_DIA);
  const porVenc = new Map();
  for (const c of contratos) {
    if (!c.vencimento || c.taxa == null) continue;
    if (!porVenc.has(c.vencimento)) porVenc.set(c.vencimento, {});
    porVenc.get(c.vencimento)[c.ativo] = c.taxa;
  }

  const vencs = [...porVenc.keys()].filter((v) => v > dataRefISO).sort();
  // A MESMA âncora que curvaCupom usa, pela mesma função. Derivar uma âncora
  // própria aqui faria a conferência validar uma curva diferente da desenhada
  // — e uma identidade que confere outra coisa é pior que identidade nenhuma.
  const ancora = ancoraDoCupom(contratos, dataRefISO);
  const curtoVenc = ancora?.vencimento;
  if (!curtoVenc || porVenc.get(curtoVenc)?.DDI == null) return { pior: null, comparados: 0 };

  const cCurto = porVenc.get(curtoVenc).DDI;
  const nCurto = dias(dataRefISO, curtoVenc);
  let pior = 0;
  let comparados = 0;

  for (const v of vencs) {
    if (v <= curtoVenc) continue;
    const { DDI, FRC } = porVenc.get(v);
    if (DDI == null || FRC == null) continue;
    const n = dias(dataRefISO, v);
    const implicito =
      (1 + (cCurto / 100) * (nCurto / DIAS_CORRIDOS_ANO)) *
      (1 + (FRC / 100) * ((n - nCurto) / DIAS_CORRIDOS_ANO));
    const observado = 1 + (DDI / 100) * (n / DIAS_CORRIDOS_ANO);
    pior = Math.max(pior, Math.abs(implicito / observado - 1));
    comparados++;
  }
  return { pior, comparados };
}

// ---------- rede ----------

// Download em dois passos: o nome do arquivo devolve um token, e só o token
// baixa o conteúdo. Um primeiro passo que responde 200 não prova nada.
async function baixar(nomeArquivo, dataISO, limiteMs) {
  const r1 = await fetch(`${BASE}/requestname?fileName=${encodeURIComponent(nomeArquivo)}&date=${dataISO}&recaptchaToken=`, {
    headers: { Accept: "application/json", "User-Agent": "tesouro-tracker" },
    signal: AbortSignal.timeout(limiteMs),
  });
  if (!r1.ok) {
    const e = new Error(`${nomeArquivo}: HTTP ${r1.status} ao pedir o token`);
    e.status = r1.status;
    throw e;
  }
  const { token } = await r1.json();
  if (!token) throw new Error(`${nomeArquivo}: resposta sem token`);

  const r2 = await fetch(`${BASE}/?token=${encodeURIComponent(token)}`, {
    headers: { "User-Agent": "tesouro-tracker" },
    signal: AbortSignal.timeout(limiteMs),
  });
  if (!r2.ok) throw new Error(`${nomeArquivo}: HTTP ${r2.status} ao baixar`);
  return new TextDecoder("utf-8", { fatal: false }).decode(new Uint8Array(await r2.arrayBuffer()));
}

// Último dia útil anterior a hoje. O arquivo do dia só fica pronto depois do
// fechamento, então pedir hoje devolve vazio na maior parte do horário.
export function ultimoDiaUtilISO(hoje = new Date()) {
  let d = new Date(hoje.getTime() - MS_DIA);
  while (!ehDiaUtil(d)) d = new Date(d.getTime() - MS_DIA);
  return d.toISOString().slice(0, 10);
}

// O CADASTRO MAIS RECENTE QUE A B3 AINDA SERVE — e por que não o do dia.
//
// Desde o pregão de 13/11/2026 a B3 NÃO PUBLICA o InstrumentsConsolidatedFile.
// Medido no runner em 04/12/2026 (scripts/sonda-b3-cadastro.mjs, rodada 8),
// pelo catálogo do próprio UP2DATA (subcanal Web › Consolidated): cinco
// arquivos por dia até 12/11, quatro a partir de 13/11 — o cadastro saiu e
// nenhum nome novo entrou no lugar. A tabela InstrumentsConsolidated da API de
// tabelas também está vazia (pageCount 0) para 03/12 e cheia para 12/11. O
// HTTP 400 no pedido do token é como o UP2DATA responde a "esse arquivo não
// existe nessa data"; o pedido em si não mudou (o site da B3 monta o mesmo).
//
// O VENCIMENTO É CLÁUSULA DO CONTRATO, não dado do dia: o DI1F27 vence em
// 2027-01-04 no cadastro de 12/11 e em qualquer outro. Então o cadastro de um
// dia anterior responde certo para todo contrato que já existia nele. Medido
// em 03/12: dos 42 DI1, 42 DDI, 41 FRC e 20 DAP com taxa no arquivo de
// negócios, TODOS têm vencimento no cadastro de 12/11.
//
// O que ele NÃO cobre é contrato listado depois. Esse chega sem vencimento,
// fica fora da curva (a regra de sempre) e vai em `semVencimento` para o
// coletor avisar — nunca com data deduzida da letra.
//
// Por que não o DerivativesOpenPositionFile, que segue saindo todo dia: ele
// traz só XprtnCd ("F27"), não XprtnDt. Tirar a data do código é o palpite
// que este arquivo proíbe.
//
// POR QUE ANDAR PARA TRÁS E NÃO FIXAR 12/11 NO CÓDIGO: se a B3 voltar a
// publicar, o primeiro pedido (o do próprio dia) já acerta e tudo volta ao
// normal sem mexer aqui. Só um 400 faz recuar — qualquer outro erro é falha de
// verdade e sobe, porque recuar por cima de uma queda de rede trocaria
// "B3 fora" por "cadastro velho" sem motivo. O pedido recusado custa pouco (é
// o passo do token, sem download).
export const RECUO_MAX_CADASTRO = 130; // dias úteis, ~6 meses

export async function cadastroMaisRecente(dataISO, { limiteMs = 60000, recuoMax = RECUO_MAX_CADASTRO, baixarArquivo = baixar } = {}) {
  let data = dataISO;
  for (let i = 0; i <= recuoMax; i++) {
    try {
      const texto = await baixarArquivo(ARQ_CADASTRO, data, limiteMs);
      return { texto, data, recuo: i };
    } catch (e) {
      if (e.status !== 400) throw e;
      data = ultimoDiaUtilISO(new Date(Date.parse(data)));
    }
  }
  throw new Error(`${ARQ_CADASTRO}: nenhum publicado nos ${recuoMax} dias úteis até ${dataISO}`);
}

// ---------- o mesmo vencimento por OUTRO CANAL da B3: o BVBG.028 ----------
//
// Medido no runner em 05/12/2026 (scripts/sonda-b3-vencimentos.mjs, rodada
// 9): o cadastro que sumiu do UP2DATA continua sendo publicado TODO DIA pela
// B3 na "Pesquisa por Pregão" de b3.com.br, como "Cadastro de instrumentos
// BVBG.028.02". É um zip (IN<AAMMDD>.zip) com outro zip dentro e, nele, dois
// XML de ~400 MB cada. Cada instrumento é um bloco <InstrmInf> com o
// <XprtnDt> e o <TckrSymb> lado a lado, dentro de um filho que muda com o
// tipo (FutrCtrctsInf para o DI1, outro para o FRC):
//
//   <InstrmInf> <FutrCtrctsInf> … <XprtnDt>2027-01-04</XprtnDt> <TckrSymb>DI1F27</TckrSymb> …
//
// Conferido contra o cadastro do UP2DATA: 150 de 150 contratos DI1/DDI/FRC/
// DAP com o MESMO vencimento em 12/11 (0 diferentes), e o de 04/12 cobriu os
// 145 negociados com taxa naquele dia. A leitura é POR BLOCO de propósito: a
// leitura posicional "a data que vem depois do ticker" errava 52 contratos,
// porque o XprtnDt vem ANTES do ticker no bloco.
//
// O endereço de download é o mecanismo `filelist` da própria página da
// Pesquisa por Pregão; a prova de que é o arquivo certo é o conteúdo, não o
// 200: cada instrumento traz <RptDtAndTm><Dt>, e um arquivo cuja data não é a
// pedida é RECUSADO (a armadilha do DD/MM do UP2DATA ensinou isso).
const PESQUISA_PREGAO = "https://www.b3.com.br/pesquisapregao/download";

// Entradas de um zip, sem dependência. Desce em zip dentro de zip (os
// internos são pequenos e vão para a memória); os XML NÃO são
// descomprimidos aqui — chegam como bytes comprimidos para serem lidos em
// fluxo por textoDaEntrada, porque 400 MB de texto não cabem com folga numa
// string do V8.
export function entradasDoZip(buf, prefixo = "", saida = []) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70000); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("não é um arquivo zip");
  const n = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  for (let k = 0; k < n; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error("zip com diretório central inválido");
    const metodo = dv.getUint16(p + 10, true);
    const tamC = dv.getUint32(p + 20, true);
    const lNome = dv.getUint16(p + 28, true);
    const lExtra = dv.getUint16(p + 30, true);
    const lCom = dv.getUint16(p + 32, true);
    const off = dv.getUint32(p + 42, true);
    const nome = new TextDecoder().decode(buf.subarray(p + 46, p + 46 + lNome));
    const ini = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
    const comp = buf.subarray(ini, ini + tamC);
    if (metodo !== 0 && metodo !== 8) throw new Error(`zip: método de compressão ${metodo} não suportado (${nome})`);
    if (/\.zip$/i.test(nome)) {
      entradasDoZip(new Uint8Array(metodo === 8 ? inflateRawSync(comp) : comp), `${prefixo}${nome}/`, saida);
    } else {
      saida.push({ nome: prefixo + nome, metodo, comp });
    }
    p += 46 + lNome + lExtra + lCom;
  }
  return saida;
}

// O QUE VEIO DENTRO de um zip, para o log — e não só "zip sem XML". Na coleta
// de 06/12/2026 às 01:45 UTC o BVBG.028 de 04/12 chegou como zip SEM XML duas
// vezes (o mesmo arquivo tinha vindo inteiro às 19:22 do dia anterior), e o
// log não dizia o que havia no lugar. Lista cada entrada, descendo nos zips
// internos, com o tamanho; de uma entrada pequena que não é XML, cita o
// começo — é ali que um servidor costuma pôr a mensagem de erro. Nunca lança:
// é diagnóstico, e um diagnóstico que estoura esconde o erro que veio contar.
export function descreverZip(buf, nivel = 0) {
  try {
    const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
    let eocd = -1;
    for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70000); i--) {
      if (dv.getUint32(i, true) === 0x06054b50) {
        eocd = i;
        break;
      }
    }
    if (eocd < 0) return `não é zip (${buf.length} bytes): ${JSON.stringify(new TextDecoder("latin1").decode(buf.subarray(0, 160)))}`;
    const n = dv.getUint16(eocd + 10, true);
    const partes = [];
    let p = dv.getUint32(eocd + 16, true);
    for (let k = 0; k < n && k < 20; k++) {
      const metodo = dv.getUint16(p + 10, true);
      const tamC = dv.getUint32(p + 20, true);
      const tamU = dv.getUint32(p + 24, true);
      const lNome = dv.getUint16(p + 28, true);
      const lExtra = dv.getUint16(p + 30, true);
      const lCom = dv.getUint16(p + 32, true);
      const off = dv.getUint32(p + 42, true);
      const nome = new TextDecoder().decode(buf.subarray(p + 46, p + 46 + lNome));
      let item = `${nome} (${tamU} bytes)`;
      const ini = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true);
      const comp = buf.subarray(ini, ini + tamC);
      if ((metodo === 0 || metodo === 8) && (/\.zip$/i.test(nome) ? nivel < 2 : !/\.xml$/i.test(nome) && tamU <= 4096)) {
        const dados = new Uint8Array(metodo === 8 ? inflateRawSync(comp) : comp);
        item += /\.zip$/i.test(nome)
          ? ` → [${descreverZip(dados, nivel + 1)}]`
          : `: ${JSON.stringify(new TextDecoder("latin1").decode(dados.subarray(0, 200)))}`;
      }
      partes.push(item);
      p += 46 + lNome + lExtra + lCom;
    }
    return `zip de ${buf.length} bytes, ${n} entrada(s)${partes.length ? ": " + partes.join("; ") : ""}`;
  } catch (e) {
    return `zip ilegível (${buf.length} bytes): ${e.message}`;
  }
}

// O texto de uma entrada, em pedaços.
export async function* textoDaEntrada({ metodo, comp }) {
  const dec = new TextDecoder("utf-8");
  if (metodo === 0) {
    yield dec.decode(comp);
    return;
  }
  const fluxo = createInflateRaw();
  fluxo.end(Buffer.from(comp.buffer, comp.byteOffset, comp.byteLength));
  for await (const pedaco of fluxo) yield dec.decode(pedaco, { stream: true });
  const fim = dec.decode();
  if (fim) yield fim;
}

// Os vencimentos de um BVBG.028, lido em pedaços. PURA quanto à rede: recebe
// qualquer iterável de strings, e por isso o verificar a exercita cortando o
// XML no meio das tags. Devolve também as DATAS DE REFERÊNCIA vistas (para o
// chamador recusar arquivo de outro dia) e os conflitos — o mesmo ticker com
// dois vencimentos, que não pode acontecer num cadastro são.
export async function vencimentosDoBVBG(pedacos) {
  const vencimentos = new Map();
  const conflitos = [];
  const datasRef = new Set();
  // O BLOCO É O <InstrmInf>, não o <FutrCtrctsInf>. Cada instrumento tem um
  // <InstrmInf> com UM filho cujo nome depende do tipo — e o FRC não é
  // FutrCtrctsInf: a primeira versão, que lia só esse, deixou os 41 FRC sem
  // vencimento no primeiro dry-run (05/12/2026), e o alarme de vencimento
  // desconhecido reprovou o job, que é para isso que ele existe.
  const ABRE = "<InstrmInf>";
  const FECHA = "</InstrmInf>";
  let resto = "";
  let blocos = 0;
  for await (const pedaco of pedacos) {
    resto += pedaco;
    for (const m of resto.matchAll(/<RptDtAndTm>\s*<Dt>(\d{4}-\d{2}-\d{2})<\/Dt>/g)) datasRef.add(m[1]);
    for (;;) {
      const i = resto.indexOf(ABRE);
      if (i < 0) {
        // Guarda o rabo: a tag de abertura (ou a data de referência) pode
        // ter sido cortada entre dois pedaços.
        resto = resto.slice(-64);
        break;
      }
      const j = resto.indexOf(FECHA, i);
      if (j < 0) {
        resto = resto.slice(i);
        break;
      }
      const bloco = resto.slice(i, j);
      resto = resto.slice(j + FECHA.length);
      blocos++;
      const tk = bloco.match(/<TckrSymb>([^<]+)<\/TckrSymb>/)?.[1];
      const venc = bloco.match(/<XprtnDt>(\d{4}-\d{2}-\d{2})<\/XprtnDt>/)?.[1];
      if (!tk || !venc) continue;
      const antes = vencimentos.get(tk);
      if (antes && antes !== venc) conflitos.push(`${tk}: ${antes} e ${venc}`);
      else vencimentos.set(tk, venc);
    }
  }
  return { vencimentos, conflitos, datasRef, blocos };
}

const aammdd = (iso) => iso.slice(2).replace(/-/g, "");

// Baixa e lê o BVBG.028 de uma data. Recusa (lança) se não vier zip, se a
// data de dentro não for a pedida, se houver conflito ou se não houver
// futuro nenhum — em qualquer desses casos o chamador cai para o próximo.
export async function lerBVBG(dataISO, limiteMs = 120000) {
  const r = await fetch(`${PESQUISA_PREGAO}?filelist=IN${aammdd(dataISO)}.zip,`, {
    headers: { "User-Agent": "Mozilla/5.0 (tesouro-tracker)" },
    signal: AbortSignal.timeout(limiteMs),
  });
  const tipo = r.headers.get("content-type") || "sem content-type";
  if (!r.ok) throw new Error(`BVBG.028 de ${dataISO}: HTTP ${r.status} (${tipo})`);
  const buf = new Uint8Array(await r.arrayBuffer());
  // Os dois erros abaixo dizem O QUE CHEGOU (descreverZip), não só que não
  // serviu: é o que permite saber, pelo log, se a B3 mandou um zip vazio, um
  // zip com um aviso dentro ou uma página de erro.
  if (buf[0] !== 0x50 || buf[1] !== 0x4b) throw new Error(`BVBG.028 de ${dataISO}: a resposta não é zip (${tipo}) — ${descreverZip(buf)}`);
  const xmls = entradasDoZip(buf).filter((e) => /\.xml$/i.test(e.nome));
  if (!xmls.length) throw new Error(`BVBG.028 de ${dataISO}: zip sem XML (${tipo}) — ${descreverZip(buf)}`);
  // Os dois XML do dia são lidos como um fluxo só: um ticker repetido entre
  // eles tem de trazer o mesmo vencimento, e isso é conferido.
  async function* todos() {
    for (const e of xmls) yield* textoDaEntrada(e);
  }
  const lido = await vencimentosDoBVBG(todos());
  const datas = [...lido.datasRef];
  if (datas.length !== 1 || datas[0] !== dataISO) {
    throw new Error(`BVBG.028 pedido para ${dataISO} veio com data(s) ${datas.join(", ") || "nenhuma"} — recusado`);
  }
  if (lido.conflitos.length) throw new Error(`BVBG.028 de ${dataISO}: vencimentos conflitantes (${lido.conflitos.slice(0, 3).join("; ")})`);
  if (!lido.vencimentos.size) throw new Error(`BVBG.028 de ${dataISO}: nenhum futuro com vencimento`);
  return lido.vencimentos;
}

// DE ONDE VEM O VENCIMENTO, em ordem — a primeira fonte que responder:
//
//   1. o cadastro do UP2DATA do PRÓPRIO dia. Foi a fonte até 12/11/2026; se a
//      B3 voltar a publicá-lo, tudo volta ao caminho original sem mexer aqui.
//   2. o BVBG.028 do PRÓPRIO dia (Pesquisa por Pregão). Mesmo vencimento,
//      outro canal, ainda diário — cobre contrato listado ontem.
//   3. o cadastro mais recente do UP2DATA (cadastroMaisRecente, recuando só
//      diante de 400). Último recurso: certo para todo contrato que já
//      existia nele, cego para o que foi listado depois — e esse caso
//      reprova o job no coletor (semVencimento).
//
// Cada queda de uma fonte para a seguinte vira um aviso em `avisos`, que o
// coletor imprime: a fonte usada não muda o número, mas precisa ser sabida.
export async function cadastroDoDia(
  dataISO,
  { limiteMs = 60000, baixarArquivo = baixar, baixarBVBG = lerBVBG, recuoMax = RECUO_MAX_CADASTRO, tentativasBVBG = 2 } = {}
) {
  const avisos = [];
  try {
    const texto = await baixarArquivo(ARQ_CADASTRO, dataISO, limiteMs);
    return { cadastro: texto, data: dataISO, recuo: 0, fonte: "UP2DATA InstrumentsConsolidatedFile", avisos };
  } catch (e) {
    if (e.status !== 400) avisos.push(`cadastro do UP2DATA de ${dataISO} falhou (${e.message})`);
  }
  // DUAS tentativas no BVBG.028: o b3.com.br às vezes demora — no dry-run de
  // 05/12/2026 o mesmo arquivo que tinha vindo em 6 a 29 s estourou os 120 s
  // —, e uma lentidão passageira não deve mandar a coleta para o cadastro
  // velho.
  let erroBVBG = null;
  for (let t = 1; t <= tentativasBVBG; t++) {
    try {
      const mapa = await baixarBVBG(dataISO);
      if (erroBVBG) avisos.push(`BVBG.028 de ${dataISO} veio na tentativa ${t} (antes: ${erroBVBG.message})`);
      return { cadastro: mapa, data: dataISO, recuo: 0, fonte: "BVBG.028 (Pesquisa por Pregão)", avisos };
    } catch (e) {
      erroBVBG = e;
    }
  }
  avisos.push(`BVBG.028 de ${dataISO} indisponível em ${tentativasBVBG} tentativa(s) (${erroBVBG.message}) — usando o cadastro mais recente do UP2DATA`);
  const c = await cadastroMaisRecente(dataISO, { limiteMs, recuoMax, baixarArquivo });
  return { cadastro: c.texto, data: c.data, recuo: c.recuo, fonte: "UP2DATA InstrumentsConsolidatedFile", avisos };
}

// QUANTOS PREGÕES O HISTÓRICO ESTÁ ATRÁS do último que a B3 já pode ter
// publicado. É a régua do alarme de futuros parados no coletor — e é em
// PREGÕES, não em dias corridos, de propósito: o arquivo do pregão D só sai
// depois do fechamento, então na segunda-feira o mais novo possível é o de
// sexta. Em dias corridos isso dá 3,5 dias na janela das 11:23 UTC, e o limite
// de 3 deixaria o job vermelho TODA segunda (e na terça depois de feriado) —
// alarme que grita lobo toda semana e por isso deixa de ser lido. Em pregões,
// segunda com o dado de sexta está 0 atrás; o congelamento de 13/11/2026
// teria disparado no quarto pregão perdido.
export function pregoesAtrasados(ultimaISO, agora = new Date()) {
  return diasUteis(String(ultimaISO).slice(0, 10), ultimoDiaUtilISO(agora));
}

// OS DIAS DE UM PREENCHIMENTO DE LACUNA. O coletor normal lê só o último
// pregão; quando a B3 falha por dias (de 13/11 a 03/12/2026 o cadastro sumiu
// e futuros.json parou), os pregões do meio ficam de fora para sempre, a não
// ser que alguém peça. O pedido é PREENCHER_FUTUROS="AAAA-MM-DD:AAAA-MM-DD"
// (ou uma data só) no botão "rodar agora" do workflow; isto o transforma nos
// dias úteis do intervalo, inclusive as pontas. Formato errado, intervalo
// invertido ou longo demais é RECUSADO com erro, nunca adivinhado: um
// preenchimento é um pedido explícito, e pedido mal escrito não vira outro.
export const MAX_DIAS_PREENCHIMENTO = 60;

export function diasParaPreencher(texto) {
  const t = String(texto ?? "").trim();
  if (!t) return [];
  const m = t.match(/^(\d{4}-\d{2}-\d{2})(?::(\d{4}-\d{2}-\d{2}))?$/);
  if (!m) throw new Error(`preenchimento: "${t}" não é AAAA-MM-DD nem AAAA-MM-DD:AAAA-MM-DD`);
  const [desde, ate = m[1]] = [m[1], m[2]];
  for (const d of [desde, ate]) {
    if (new Date(`${d}T00:00:00Z`).toISOString().slice(0, 10) !== d) throw new Error(`preenchimento: ${d} não é uma data válida`);
  }
  if (ate < desde) throw new Error(`preenchimento: o fim (${ate}) vem antes do início (${desde})`);
  const dias = [];
  for (let d = new Date(`${desde}T00:00:00Z`); d.toISOString().slice(0, 10) <= ate; d = new Date(d.getTime() + MS_DIA)) {
    if (ehDiaUtil(d)) dias.push(d.toISOString().slice(0, 10));
    if (dias.length > MAX_DIAS_PREENCHIMENTO) throw new Error(`preenchimento: mais de ${MAX_DIAS_PREENCHIMENTO} dias úteis — divida o pedido`);
  }
  return dias;
}

// A leitura completa, para o coletor. Tenta a data pedida e, não achando,
// recua um dia útil: feriado que o calendário nacional não cobre (greve,
// fechamento local) deixaria o job vermelho por nada.
//
// Os dois arquivos NÃO andam mais juntos. O de negócios é do dia (ou do recuo
// acima); o vencimento vem de cadastroDoDia, e a fonte e a data dele voltam
// em `cadastro` para o coletor dizer de onde veio.
export async function lerFuturos({ dataISO = ultimoDiaUtilISO(), tentativas = 2, limiteMs = 60000 } = {}) {
  let data = dataISO;
  let ultimoErro = null;

  for (let i = 0; i < tentativas; i++) {
    try {
      const [negocios, cad] = await Promise.all([baixar(ARQ_NEGOCIOS, data, limiteMs), cadastroDoDia(data, { limiteMs })]);
      const { dataRef, contratos, incoerentes, semVencimento } = extrairContratos(negocios, cad.cadastro);
      if (!contratos.length) throw new Error(`arquivo de ${data} chegou sem nenhum contrato DI1/DDI/FRC/DOL/DAP`);

      const ref = dataRef || data;
      return {
        data: ref,
        di: curvaDI(contratos, ref),
        cupom: curvaCupom(contratos, ref),
        dap: curvaDAP(contratos, ref),
        bootstrap: erroDoBootstrap(contratos, ref),
        face: erroDaFace(curvaDAP(contratos, ref)),
        incoerentes: incoerentes.map((c) => c.ticker),
        cadastro: { data: cad.data, recuo: cad.recuo, fonte: cad.fonte, avisos: cad.avisos },
        semVencimento,
        fonte: "B3 (UP2DATA, arquivo público)",
      };
    } catch (e) {
      ultimoErro = e;
      data = ultimoDiaUtilISO(new Date(Date.parse(data)));
    }
  }
  throw ultimoErro;
}
