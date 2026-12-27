// server/providers/inflacao.js — inflação por região, de fontes públicas e sem
// chave.
//
// Três caminhos, todos já trilhados neste repositório:
//   Brasil          SGS do Banco Central (o mesmo de IPCA/Selic/CDI/PTAX)
//   Estados Unidos  fredgraph.csv (o mesmo do Fed em globais.js)
//   Europa          csvdata do ECB Data Portal (o mesmo do BCE em globais.js)
//
// A escolha de cada índice está comentada em catalogo.js, em INFLACAO — é lá
// que mora a decisão, aqui mora só a leitura.
//
// DUAS FORMAS DE SÉRIE. O SGS publica a variação de cada mês em %; FRED e BCE
// publicam o nível do índice. Isso não é detalhe de formato, muda a conta: de
// um lado se compõem variações, do outro se dividem níveis. `forma` no
// catálogo diz qual é qual, e util.js tem uma função para cada.
//
// QUEM LÊ O QUÊ, E QUANDO. O SGS é lido na hora do request, como o resto do
// Banco Central. FRED e BCE são lidos pelo COLETOR (lerInflacaoExterna) e
// chegam aqui por dados/inflacao.json. Até 27/12/2026 o FRED também era lido
// no request, e as quatro linhas de fora do Brasil sumiam da tela: a função da
// Vercel não conseguia lê-lo enquanto o runner do GitHub, no mesmo dia, lia as
// quatro séries. E o próprio runner passa dias sem resposta dele (20/12/2026:
// ETIMEDOUT em tudo). Um índice que sai uma vez por mês não tem por que
// depender de a fonte responder no segundo em que alguém abre a aba.
//
// Melhor esforço, como todo provider de contexto: cada região é lida em
// separado sob allSettled, e uma fonte fora do ar não apaga as outras cinco.
import { INFLACAO } from "../catalogo.js";
import * as cacheDados from "../cache.js";
import { janelasDeIndiceMensal, janelasDeVariacaoMensal } from "../util.js";
import { parseCsvFred, parseCsvBce } from "./globais.js";
import * as bcb from "./bcb.js";

// Três anos: 12 meses precisam do mesmo mês do ano passado, e "no ano" precisa
// de dezembro anterior. Dois anos bastariam na maioria dos dias; três dão folga
// para uma série que atrase a publicação sem a janela longa sumir da tela.
const ANOS = 3;
const desdeISO = () => `${new Date().getUTCFullYear() - ANOS}-01-01`;

// As séries que o coletor lê e versiona; as demais (SGS) são lidas no request.
export const ehColetada = (meta) => !!(meta.fred || meta.ecb);

// O prazo é porque o FRED, quando falha, não recusa: ele aceita a conexão e
// fica mudo, e sem prazo o job esperaria o do sistema operacional.
async function baixarTexto(url) {
  const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.text();
}

// Leitura na FONTE — só o coletor chama.
async function baixarSerie(meta) {
  let r;
  if (meta.fred) {
    r = parseCsvFred(await baixarTexto(`https://fred.stlouisfed.org/graph/fredgraph.csv?id=${meta.fred}&cosd=${desdeISO()}`));
  } else {
    // Nenhuma entrada do catálogo usa este caminho hoje: o HICP saiu do ECB
    // Data Portal para o espelho do Eurostat no FRED, que está sete meses à
    // frente (ver o comentário em INFLACAO). Fica aqui porque é uma rota
    // legítima e barata de manter, e porque a decisão foi por FRESCOR do dado,
    // não por defeito do BCE — se um dia a publicação de lá voltar a andar,
    // basta trocar o campo no catálogo.
    r = parseCsvBce(
      await baixarTexto(`https://data-api.ecb.europa.eu/service/data/ICP/${meta.ecb}?format=csvdata&startPeriod=${desdeISO()}`)
    );
  }
  if (!r.ok) throw new Error(`${meta.fred || meta.ecb}: ${r.motivo}${r.amostra ? ` (${r.amostra.slice(0, 60)})` : ""}`);
  return r.pontos;
}

// Lê todas as séries de fora do Brasil. Nunca lança: o que falhar entra em
// `erros`, e fundirInflacao mantém o valor anterior.
export async function lerInflacaoExterna() {
  const metas = INFLACAO.filter(ehColetada);
  const r = await Promise.allSettled(metas.map(baixarSerie));
  const saida = { series: {}, erros: [] };
  r.forEach((x, i) => {
    if (x.status === "fulfilled") saida.series[metas[i].id] = x.value;
    else {
      const e = x.reason;
      saida.erros.push(`${metas[i].id}: ${e?.message || e}${e?.cause?.code ? ` (${e.cause.code})` : ""}`);
    }
  });
  return saida;
}

const ultimoMes = (serie) => Object.keys(serie || {}).sort().pop() || "";

// Funde a leitura no conteúdo do arquivo: { id: { "2026-11": nível } }.
//
// Série que não veio mantém a anterior, e série que veio terminando ANTES da
// que já temos também: a fonte servindo cópia velha não pode fazer a tela
// andar para trás. Nível de índice é sempre positivo — zero é campo vazio (o
// CPI de outubro de 2025 não existe, por exemplo), não um ponto.
export function fundirInflacao(anterior, lidas) {
  const series = {};
  for (const meta of INFLACAO.filter(ehColetada)) {
    const antes = anterior?.[meta.id];
    const nova = Object.fromEntries(
      (lidas?.[meta.id] || []).filter((p) => p.close > 0).map((p) => [p.date.slice(0, 7), p.close])
    );
    const fica = ultimoMes(nova) && ultimoMes(nova) >= ultimoMes(antes) ? nova : antes;
    if (fica) series[meta.id] = fica;
  }
  return series;
}

async function pontosDe(meta, arquivo) {
  let pontos;
  if (meta.serie) {
    pontos = await bcb.serie(meta.serie, { dias: ANOS * 366 });
  } else if (ehColetada(meta)) {
    pontos = Object.entries(arquivo?.series?.[meta.id] || {})
      .map(([mes, close]) => ({ date: `${mes}-01`, close }))
      .sort((a, b) => (a.date < b.date ? -1 : 1));
  } else {
    throw new Error(`${meta.id}: sem fonte declarada no catálogo`);
  }
  if (!pontos.length) throw new Error(`${meta.id}: série vazia`);
  return pontos;
}

export async function inflacaoDe(meta, arquivo = cacheDados.inflacao()) {
  const pontos = await pontosDe(meta, arquivo);
  const janelas = meta.forma === "indice" ? janelasDeIndiceMensal(pontos) : janelasDeVariacaoMensal(pontos);
  const ult = pontos[pontos.length - 1];
  return {
    id: meta.id,
    regiao: meta.regiao,
    nome: meta.nome,
    nota: meta.nota,
    fonte: meta.fonte,
    forma: meta.forma,
    // O mês de referência do dado, que NÃO é o mês corrente: o IPCA de agosto
    // sai em setembro, e as fontes divergem em quantas semanas atrasam. Cada
    // linha carrega o seu — comparar Holanda de agosto com Brasil de julho sem
    // dizer isso seria o tipo de erro silencioso que esta tela evita.
    mesReferencia: String(ult.date).slice(0, 7),
    ...janelas,
  };
}

export async function todasInflacoes() {
  const r = await Promise.allSettled(INFLACAO.map((m) => inflacaoDe(m)));
  return r.map((x, i) =>
    x.status === "fulfilled" ? x.value : { id: INFLACAO[i].id, regiao: INFLACAO[i].regiao, nome: INFLACAO[i].nome, erro: String(x.reason?.message || x.reason) }
  );
}
