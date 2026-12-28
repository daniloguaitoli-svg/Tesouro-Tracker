// server/cache.js — leitura dos arquivos versionados em dados/.
//
// É DAQUI que o app lê em produção. O CSV do Tesouro tem dezenas de MB e não
// pode ser varrido a cada request; quem faz isso é o job agendado, que destila
// tudo em dois arquivos versionados no próprio repositório:
//
//   dados/historico.json  série diária por vencimento (o app)
//   dados/ntnb.json       retrato do dia dos vencimentos em destaque (a ponte)
//   dados/futuros.json    curva de DI1 e cupom cambial, acumulada dia a dia
//
// Como eles vivem no repositório, o histórico SOBREVIVE a cold start — ao
// contrário do /tmp efêmero da Vercel. E, como o repositório é público, a ponte
// fica legível por raw.githubusercontent.com sem token nenhum.
//
// O `createRequire` é DE PROPÓSITO, não modernice para readFile: um require
// estático faz o rastreador de arquivos da Vercel enxergar o JSON e empacotá-lo
// junto da função. Com readFile + caminho montado em tempo de execução, o
// arquivo não é incluído no bundle e a função quebra em produção.

import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

// CADA require RECEBE O CAMINHO LITERAL, escrito na própria chamada. Não
// refatore isto para um helper `carregar(caminho)` — parece idêntico e não é.
//
// O rastreador de arquivos da Vercel (@vercel/nft) faz ANÁLISE ESTÁTICA: ele lê
// o código sem executar e só enxerga o arquivo quando a string está ali, na
// chamada. Com o caminho vindo por variável ele não resolve nada, os JSON ficam
// FORA do pacote da função, o require estoura em produção, o catch engole o
// erro em silêncio e o app sobe eternamente em "aguardando coleta" — com tudo
// verde no build e nos testes locais, porque local os arquivos estão no disco.
//
// Isso já aconteceu neste repositório, no primeiro deploy. O irmão
// Cana-Tracker sempre usou o literal e por isso nunca teve o problema.
//
// O try/catch continua necessário: antes da primeira coleta os arquivos podem
// não existir, e o app tem de subir mostrando "sem dados ainda" em vez de
// quebrar.
let HISTORICO;
try {
  HISTORICO = require("../dados/historico.json");
} catch {
  HISTORICO = { atualizadoEm: null, desde: null, titulos: {} };
}

let PONTE;
try {
  PONTE = require("../dados/ntnb.json");
} catch {
  PONTE = { atualizadoEm: null, titulos: [] };
}

let GLOBAL;
try {
  GLOBAL = require("../dados/global.json");
} catch {
  GLOBAL = { atualizadoEm: null, fed: null, bce: null };
}

// Futuros da B3 (DI1, DDI e FRC), acumulados pelo coletor. Mesmo require
// literal pelo mesmo motivo de sempre.
let FUTUROS;
try {
  FUTUROS = require("../dados/futuros.json");
} catch {
  FUTUROS = { atualizadoEm: null, contratos: {} };
}

// O resumo do dia, escrito pelo coletor com um modelo de IA (server/resumo.js).
// Nasce vazio: sem a chave da API configurada o coletor não o gera, e o app
// simplesmente não mostra o cartão.
let RESUMO;
try {
  RESUMO = require("../dados/resumo.json");
} catch {
  RESUMO = { geradoEm: null, dataDosPrecos: null, texto: null };
}

// A pesquisa Focus do Banco Central (server/providers/focus.js), lida pelo
// coletor. Nasce vazia; sem ela as comparações "preços × economistas"
// simplesmente não aparecem.
let FOCUS;
try {
  FOCUS = require("../dados/focus.json");
} catch {
  FOCUS = { atualizadoEm: null, selic: null, ipca: null };
}

export function focus() {
  return FOCUS;
}

// A inflação de fora do Brasil (server/providers/inflacao.js), lida pelo
// coletor: o FRED não responde de forma confiável à função da Vercel. Nasce
// vazia; sem ela as quatro linhas mostram "—" até a primeira coleta.
let INFLACAO;
try {
  INFLACAO = require("../dados/inflacao.json");
} catch {
  INFLACAO = { atualizadoEm: null, series: {} };
}

export function inflacao() {
  return INFLACAO;
}

// Os piores momentos do histórico (server/episodios.js), achados pelo coletor
// a cada coleta. Nasce vazio; o datalayer só usa o arquivo se ele for do
// mesmo histórico (`base`), e senão faz a busca na hora.
let EPISODIOS;
try {
  EPISODIOS = require("../dados/episodios.json");
} catch {
  EPISODIOS = { base: null, episodios: [] };
}

export function episodios() {
  return EPISODIOS;
}

export function resumo() {
  return RESUMO;
}

export function historico() {
  return HISTORICO;
}

export function futuros() {
  return FUTUROS;
}

export function ponte() {
  return PONTE;
}

// Fed e BCE, coletados duas vezes ao dia pelo job (dados/global.json).
export function globais() {
  return GLOBAL;
}

// Todos os vencimentos conhecidos, com metadados e o último ponto da série.
export function titulos() {
  const t = HISTORICO.titulos || {};
  return Object.entries(t).map(([slug, dados]) => {
    const datas = Object.keys(dados.serie || {}).sort();
    const ultima = datas[datas.length - 1] || null;
    const par = ultima ? dados.serie[ultima] : null;
    return {
      slug,
      tipo: dados.tipo,
      vencimento: dados.vencimento,
      comCupom: dados.comCupom === true,
      cupomAnual: dados.cupomAnual ?? null,
      data: ultima,
      // A série guarda [taxa, pu] por dia — taxa em % a.a., PU em reais.
      taxa: par ? par[0] : null,
      pu: par ? par[1] : null,
      pontos: datas.length,
    };
  });
}

// Série [{ date, taxa, pu }] de um vencimento, em ordem cronológica.
export function serieDe(slug) {
  const dados = (HISTORICO.titulos || {})[slug];
  if (!dados?.serie) return [];
  return Object.entries(dados.serie)
    .map(([date, par]) => ({ date, taxa: par[0], pu: par[1] }))
    .sort((a, b) => (a.date < b.date ? -1 : 1));
}

export function metaDe(slug) {
  return (HISTORICO.titulos || {})[slug] || null;
}
