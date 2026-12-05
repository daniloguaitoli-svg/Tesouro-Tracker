// scripts/sonda-b3-cadastro.mjs — por que o cadastro da B3 passou a dar HTTP 400.
//
// POR QUE EXISTE: desde a coleta de 13/11/2026 todo pedido de token do
// InstrumentsConsolidatedFile volta HTTP 400, e dados/futuros.json parou em
// 12/11. O que os logs do coletor JÁ mostram, para não ser medido de novo:
//
//   14 a 16/11  pediu 13/11, falhou, recuou um dia útil e LEU 12/11 normal
//   17/11 →     pediu 16/11 e recuou para 13/11: as duas falham
//
// Ou seja: 12/11 ainda era servido no dia 16, e TODA data a partir de 13/11 é
// recusada. Não parece janela de retenção; parece mudança na B3. O 400 no
// passo do token já foi como a B3 respondeu a nome de arquivo que não existe
// (os sete nomes de posição em aberto da rodada 5), então a primeira hipótese
// é o arquivo ter mudado de nome; a segunda, formato de data ou parâmetro.
//
// O log do coletor também NÃO responde se o arquivo de negócios ainda sai:
// os dois downloads correm em Promise.all, e só a primeira recusa aparece.
//
// O que esta sonda faz, em ordem:
//   1. os dois arquivos em três datas — 12/11 (CONTROLE: a última que
//      funcionou), 13/11 (a primeira recusada) e o último dia útil — com o
//      CORPO da resposta de erro, que o coletor joga fora;
//   2. o cadastro em outros formatos de data, no último dia útil;
//   3. o cabeçalho completo do arquivo de negócios: se o vencimento (XprtnDt)
//      tiver migrado para ele, o cadastro deixa de ser necessário;
//   4. os nomes de arquivo que o PRÓPRIO site da B3 conhece, lidos do
//      JavaScript da página — em vez de adivinhar nome;
//   5. cada nome candidato encontrado, pedido de verdade, com o cabeçalho.
//
//   6 a 15. as rodadas 8b a 8j, acrescentadas conforme as respostas vinham.
//
// O QUE FOI MEDIDO — 04/12/2026. NÃO PRECISA SER REFEITO (CLAUDE.md, seção
// "B3 stopped publishing the registry"):
//   - só o cadastro mudou; o arquivo de negócios aceita AAAA-MM-DD normal;
//   - DD/MM/AAAA "funciona" lendo 03/12/2026 como 12 DE MARÇO (RptDt de
//     dentro do arquivo: 2026-03-12). Não é a correção;
//   - o catálogo do UP2DATA (Web › Consolidated) publica 5 arquivos até 12/11
//     e 4 a partir de 13/11: a B3 PAROU de publicar o cadastro, sem nome novo;
//   - DerivativesOpenPositionFile segue diário, mas só traz XprtnCd, não
//     XprtnDt — não serve de cadastro;
//   - o cadastro de 12/11 cobre todos os DI1/DDI/FRC/DAP com taxa em 03/12.
// Daí a correção em providers/b3.js: cadastroMaisRecente.
//
// RODA NO RUNNER: arquivos.b3.com.br recusa conexão do ambiente de
// desenvolvimento (medido de novo em 04/12/2026: código 000).
//
// NÃO GRAVA NADA e não faz commit. É reconhecimento.
import { ehDiaUtil } from "../server/feriados.js";

const MS_DIA = 86400000;
const SITE = "https://arquivos.b3.com.br";
const BASE = `${SITE}/api/download`;
const LIMITE_MS = 60000;
const UA = { "User-Agent": "tesouro-tracker (sonda de reconhecimento)" };

const NEGOCIOS = "TradeInformationConsolidatedFile";
const CADASTRO = "InstrumentsConsolidatedFile";

function ultimoDiaUtil() {
  let d = new Date(Date.now() - MS_DIA);
  while (!ehDiaUtil(d)) d = new Date(d.getTime() - MS_DIA);
  return d.toISOString().slice(0, 10);
}

const CONTROLE = "2026-11-12";
const PRIMEIRA = "2026-11-13";
const RECENTE = ultimoDiaUtil();

const curto = (s, n = 500) => String(s).replace(/\s+/g, " ").slice(0, n);

// Passo 1 cru: devolve status, tipo e corpo, sem interpretar. É o corpo que
// diz se o 400 é "arquivo não existe", "data inválida" ou outra coisa.
async function pedirToken(nome, dataParam, extra = "&recaptchaToken=") {
  const url = `${BASE}/requestname?fileName=${encodeURIComponent(nome)}&date=${encodeURIComponent(dataParam)}${extra}`;
  try {
    const r = await fetch(url, { headers: { Accept: "application/json", ...UA }, signal: AbortSignal.timeout(LIMITE_MS) });
    const corpo = await r.text();
    let token = null;
    try {
      token = JSON.parse(corpo)?.token ?? null;
    } catch {}
    return { status: r.status, tipo: r.headers.get("content-type"), corpo, token };
  } catch (e) {
    return { status: "ERRO", tipo: null, corpo: e.message, token: null };
  }
}

// Passo 2: baixa e mostra o começo, o tamanho e o cabeçalho (achado por RptDt,
// como no provider — o arquivo abre com "Status do Arquivo").
async function baixarToken(token) {
  try {
    const r = await fetch(`${BASE}/?token=${encodeURIComponent(token)}`, { headers: UA, signal: AbortSignal.timeout(LIMITE_MS) });
    const bytes = new Uint8Array(await r.arrayBuffer());
    const texto = new TextDecoder("latin1").decode(bytes);
    const linhas = texto.split(/\r?\n/);
    const iCab = linhas.findIndex((l) => /(^|;)RptDt(;|$)/.test(l));
    return {
      status: r.status,
      tipo: r.headers.get("content-type"),
      bytes: bytes.length,
      inicioHex: [...bytes.slice(0, 8)].map((b) => b.toString(16).padStart(2, "0")).join(" "),
      primeiras: linhas.slice(0, 2).map((l) => curto(l, 200)),
      colunas: iCab >= 0 ? linhas[iCab].split(";").map((c) => c.trim()) : null,
      linhas,
      iCab,
    };
  } catch (e) {
    return { status: "ERRO", corpo: e.message };
  }
}

function relatarToken(rot, t) {
  console.log(`  ${rot}: passo 1 → ${t.status} (${t.tipo ?? "-"})${t.token ? " · token OK" : ""}`);
  if (!t.token) console.log(`      corpo: ${curto(t.corpo) || "(vazio)"}`);
}

function relatarArquivo(a) {
  if (a.status === "ERRO") return console.log(`      passo 2 → ERRO ${a.corpo}`);
  console.log(`      passo 2 → ${a.status} (${a.tipo ?? "-"}) · ${a.bytes} bytes · início ${a.inicioHex}`);
  for (const l of a.primeiras) console.log(`      | ${l}`);
  if (a.colunas) {
    const tem = (c) => (a.colunas.includes(c) ? "sim" : "NÃO");
    console.log(`      ${a.colunas.length} colunas · TckrSymb ${tem("TckrSymb")} · XprtnDt ${tem("XprtnDt")} · AdjstdQtTax ${tem("AdjstdQtTax")}`);
  } else {
    console.log("      sem linha de cabeçalho com RptDt");
  }
}

// Conta contratos de juros com vencimento preenchido, para saber se um
// candidato serve de cadastro de verdade e não só tem a coluna certa.
function contarVencimentos(a) {
  if (!a.colunas) return null;
  const iT = a.colunas.indexOf("TckrSymb");
  const iV = a.colunas.indexOf("XprtnDt");
  if (iT < 0 || iV < 0) return null;
  const conta = {};
  const exemplo = {};
  for (const l of a.linhas.slice(a.iCab + 1)) {
    const c = l.split(";");
    const m = (c[iT] || "").match(/^(DI1|DDI|FRC|DAP)[FGHJKMNQUVXZ]\d{2}$/);
    if (!m || !c[iV]) continue;
    conta[m[1]] = (conta[m[1]] || 0) + 1;
    exemplo[m[1]] = exemplo[m[1]] || `${c[iT]}=${c[iV]}`;
  }
  return { conta, exemplo };
}

console.log(`sonda B3 — cadastro em HTTP 400 · controle ${CONTROLE}, primeira recusa ${PRIMEIRA}, recente ${RECENTE}\n`);

// ---------- 1. os dois arquivos, três datas ----------
console.log("=== 1. os dois arquivos em três datas ===");
let negociosRecente = null;
for (const data of [CONTROLE, PRIMEIRA, RECENTE]) {
  for (const nome of [NEGOCIOS, CADASTRO]) {
    const t = await pedirToken(nome, data);
    relatarToken(`${data} ${nome}`, t);
    if (!t.token) continue;
    // Baixar o cadastro de 19 MB três vezes não ensina nada novo: o que
    // importa no controle é se o passo 1 ainda responde. Baixa-se o de
    // negócios do dia recente (pergunta 3) e o cadastro só onde ele vier.
    if (nome === NEGOCIOS && data !== RECENTE) continue;
    const a = await baixarToken(t.token);
    relatarArquivo(a);
    if (nome === NEGOCIOS && data === RECENTE) negociosRecente = a;
    if (nome === CADASTRO) {
      const v = contarVencimentos(a);
      if (v) console.log(`      vencimentos: ${JSON.stringify(v.conta)} · ${Object.values(v.exemplo).join(" ")}`);
    }
  }
}

// ---------- 2. formatos de data ----------
console.log("\n=== 2. o cadastro em outros formatos de data (recente) ===");
const [a, m, d] = RECENTE.split("-");
for (const [rot, dataParam, extra] of [
  ["AAAA-MM-DD sem recaptchaToken", RECENTE, ""],
  ["AAAAMMDD", `${a}${m}${d}`, "&recaptchaToken="],
  ["DD/MM/AAAA", `${d}/${m}/${a}`, "&recaptchaToken="],
  ["AAAA-MM-DDT00:00:00", `${RECENTE}T00:00:00`, "&recaptchaToken="],
]) {
  relatarToken(rot, await pedirToken(CADASTRO, dataParam, extra));
}

// ---------- 3. o vencimento migrou para o arquivo de negócios? ----------
console.log("\n=== 3. cabeçalho completo do arquivo de negócios (recente) ===");
if (negociosRecente?.colunas) {
  console.log(`  ${negociosRecente.colunas.join(";")}`);
  const datas = negociosRecente.colunas.filter((c) => /Dt$|Date|Xprtn|Mtrty|Venc/i.test(c));
  console.log(`  colunas com cara de data: ${datas.join(", ") || "(nenhuma)"}`);
} else {
  console.log("  arquivo de negócios recente não baixou — ver seção 1");
}

// ---------- 4. os nomes que o site da B3 conhece ----------
console.log("\n=== 4. nomes de arquivo no JavaScript do site ===");
const nomesDoSite = new Set();
const caminhosApi = new Set();
async function texto(url) {
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(LIMITE_MS) });
  return { status: r.status, corpo: await r.text() };
}
try {
  const paginas = [`${SITE}/`, `${SITE}/tabelas/`];
  const scripts = new Set();
  for (const p of paginas) {
    try {
      const { status, corpo } = await texto(p);
      console.log(`  ${p} → ${status} · ${corpo.length} chars`);
      for (const mm of corpo.matchAll(/<script[^>]+src="([^"]+)"/g)) scripts.add(new URL(mm[1], p).href);
      for (const mm of corpo.matchAll(/\b([A-Z][A-Za-z0-9]{3,60}File)\b/g)) nomesDoSite.add(mm[1]);
    } catch (e) {
      console.log(`  ${p} → ERRO ${e.message}`);
    }
  }
  console.log(`  ${scripts.size} script(s): ${[...scripts].slice(0, 12).join(" ")}`);
  for (const s of [...scripts].slice(0, 12)) {
    try {
      const { status, corpo } = await texto(s);
      let n = 0;
      for (const mm of corpo.matchAll(/\b([A-Z][A-Za-z0-9]{3,60}File)\b/g)) {
        if (!nomesDoSite.has(mm[1])) n++;
        nomesDoSite.add(mm[1]);
      }
      for (const mm of corpo.matchAll(/["'`](\/?api\/[A-Za-z0-9_\-/{}$.]+)["'`]/g)) caminhosApi.add(mm[1]);
      // Contexto em volta de "Instrument", para ver como o site monta o pedido.
      const i = corpo.search(/Instrument/);
      console.log(`  ${s.split("/").pop()} → ${status} · ${corpo.length} chars · ${n} nome(s) novo(s)`);
      if (i >= 0) console.log(`      contexto: ${curto(corpo.slice(Math.max(0, i - 200), i + 300), 500)}`);
    } catch (e) {
      console.log(`  ${s} → ERRO ${e.message}`);
    }
  }
} catch (e) {
  console.log(`  falhou: ${e.message}`);
}
console.log(`  nomes *File encontrados (${nomesDoSite.size}): ${[...nomesDoSite].sort().join(", ") || "(nenhum)"}`);
console.log(`  caminhos de API encontrados (${caminhosApi.size}): ${[...caminhosApi].sort().join(", ") || "(nenhum)"}`);

// ---------- 5. cada candidato, pedido de verdade ----------
console.log("\n=== 5. candidatos a cadastro, no dia recente ===");
// Os nomes do site primeiro; depois uns poucos palpites óbvios, marcados como
// palpite. Um 400 aqui só diz que AQUELE nome não serve.
const palpites = ["InstrumentsFile", "InstrumentsConsolidatedFileV2", "DerivativesInstrumentsFile", "InstrumentsDerivativesFile"];
const candidatos = [
  ...[...nomesDoSite].filter((n) => /Instrument|Cadastr|Register|Derivativ|Futur/i.test(n) && n !== CADASTRO).map((n) => [n, "site"]),
  ...palpites.filter((n) => !nomesDoSite.has(n)).map((n) => [n, "palpite"]),
];
for (const [nome, origem] of candidatos) {
  const t = await pedirToken(nome, RECENTE);
  relatarToken(`${nome} (${origem})`, t);
  if (!t.token) continue;
  const arq = await baixarToken(t.token);
  relatarArquivo(arq);
  const v = contarVencimentos(arq);
  if (v) console.log(`      vencimentos: ${JSON.stringify(v.conta)} · ${Object.values(v.exemplo).join(" ")}`);
}

// ---------- 6. a API de tabelas (JSON paginado), se existir ----------
console.log("\n=== 6. API de tabelas ===");
for (const url of [
  `${SITE}/tabelas/table/InstrumentsConsolidated/${RECENTE}/1`,
  `${SITE}/tabelas/table/InstrumentsConsolidated/${CONTROLE}/1`,
]) {
  try {
    const { status, corpo } = await texto(url);
    console.log(`  ${url} → ${status} · ${curto(corpo, 400)}`);
  } catch (e) {
    console.log(`  ${url} → ERRO ${e.message}`);
  }
}

// ---------- 7. rodada 8b: DD/MM/AAAA devolve o dia CERTO? ----------
// A rodada 8 achou que o cadastro aceita date=DD/MM/AAAA (03/12/2026 → 200)
// e recusa AAAA-MM-DD desde 13/11. Mas o servidor é ASP.NET, e na cultura
// invariante "03/12/2026" é 12 DE MARÇO: um 200 pode ser o arquivo de outro
// dia. Só o RptDt DENTRO do arquivo responde. Por isso datas com dia > 12,
// que não têm leitura americana, e as duas ordens lado a lado.
console.log("\n=== 7. qual dia vem em cada formato (RptDt de dentro do arquivo) ===");
const dmY = (iso) => iso.split("-").reverse().join("/");
const mdY = (iso) => {
  const [y, mo, da] = iso.split("-");
  return `${mo}/${da}/${y}`;
};
const ANTERIOR = "2026-11-27"; // sexta, dia > 12: não tem leitura MM/DD
for (const [nome, datas] of [
  [CADASTRO, [RECENTE, ANTERIOR, CONTROLE]],
  [NEGOCIOS, [ANTERIOR]],
]) {
  for (const data of datas) {
    for (const [rot, fmt] of [["DD/MM/AAAA", dmY], ["MM/DD/AAAA", mdY]]) {
      const param = fmt(data);
      const t = await pedirToken(nome, param);
      relatarToken(`${nome} ${data} como ${rot} (${param})`, t);
      if (!t.token) continue;
      const arq = await baixarToken(t.token);
      const iR = arq.colunas ? arq.colunas.indexOf("RptDt") : -1;
      const datasDentro = new Set();
      if (iR >= 0) for (const l of arq.linhas.slice(arq.iCab + 1, arq.iCab + 2000)) if (l) datasDentro.add(l.split(";")[iR]);
      console.log(`      passo 2 → ${arq.status} · ${arq.bytes} bytes · ${arq.primeiras?.[0] ?? ""} · RptDt dentro: ${[...datasDentro].join(", ") || "?"} · ${datasDentro.has(data) ? "DIA CERTO" : "DIA ERRADO"}`);
      if (nome === CADASTRO) {
        const v = contarVencimentos(arq);
        if (v) console.log(`      vencimentos: ${JSON.stringify(v.conta)} · ${Object.values(v.exemplo).join(" ")}`);
      }
    }
  }
}

// ---------- 8. rodada 8c: a API de tabelas tem o cadastro do dia? ----------
// A 8b mostrou que o download do cadastro não serve data >= 13/11 em formato
// nenhum (DD/MM só "funcionou" lendo 03/12 como 12 de março). A seção 6 viu
// que /tabelas/table/InstrumentsConsolidated/<data>/1 responde 200 para o
// dia recente. Pergunta: com LINHAS daquele dia? E como o site monta os
// endereços de tabela e de download — lido do JavaScript dele.
console.log("\n=== 8. API de tabelas: o que vem dentro ===");
for (const s of ["src/config.js", "tabelas/config.js"]) {
  try {
    const { status, corpo } = await texto(`${SITE}/${s}`);
    console.log(`  ${s} → ${status}: ${curto(corpo, 800)}`);
  } catch (e) {
    console.log(`  ${s} → ERRO ${e.message}`);
  }
}
try {
  const { corpo: html } = await texto(`${SITE}/tabelas/`);
  for (const mm of html.matchAll(/<script[^>]+src="([^"]+chunk\.js)"/g)) {
    const url = new URL(mm[1], `${SITE}/tabelas/`).href;
    const { corpo } = await texto(url);
    const achados = new Set();
    for (const m2 of corpo.matchAll(/(table\/|download|requestname|fileName|\/api\/|token)/gi)) {
      const i = m2.index;
      achados.add(curto(corpo.slice(Math.max(0, i - 120), i + 160), 280));
      if (achados.size >= 8) break;
    }
    console.log(`  ${url.split("/").pop()}: ${achados.size} trecho(s)`);
    for (const a of achados) console.log(`      … ${a}`);
  }
} catch (e) {
  console.log(`  leitura dos chunks falhou: ${e.message}`);
}
for (const data of [RECENTE, CONTROLE]) {
  const url = `${SITE}/tabelas/table/InstrumentsConsolidated/${data}/1`;
  try {
    const { status, corpo } = await texto(url);
    const j = JSON.parse(corpo);
    const chaves = Object.keys(j);
    const valores = Array.isArray(j.values) ? j.values : null;
    console.log(`  ${data} → ${status} · chaves: ${chaves.join(", ")}`);
    for (const k of chaves) if (k !== "columns" && k !== "values") console.log(`      ${k}: ${curto(JSON.stringify(j[k]), 200)}`);
    console.log(`      colunas: ${(j.columns || []).map((c) => c.name).join(";")}`);
    console.log(`      linhas nesta página: ${valores ? valores.length : "?"} · primeira: ${valores?.[0] ? curto(JSON.stringify(valores[0]), 300) : "(nenhuma)"}`);
  } catch (e) {
    console.log(`  ${data} → ERRO ${e.message}`);
  }
}

// ---------- 9. rodada 8d: o cadastro foi publicado com OUTRO nome? ----------
// A 8c mostrou que a própria tabela InstrumentsConsolidated está VAZIA para
// 03/12 (pageCount 0) e cheia para 12/11 (4499 páginas): não é o nosso
// pedido, é a B3 que deixou de publicar o conjunto. Resta saber se ele
// reapareceu com outro nome. O catálogo do site está no Globals.js (4 MB);
// todo nome de conjunto lá é perguntado à API de tabelas no dia recente.
console.log("\n=== 9. catálogo do site: algum conjunto com vencimento no dia recente? ===");
const conjuntos = new Map(); // nome -> contexto
for (const s of ["src/Globals.js", "src/menu.js"]) {
  try {
    const { corpo } = await texto(`${SITE}/${s}`);
    for (const mm of corpo.matchAll(/["'`]([A-Z][A-Za-z0-9]{5,60})["'`]/g)) {
      const n = mm[1];
      if (!/Consolidated|Instrument|Cadastr|Derivativ|Futur|Register|Listed|Product|Contract/i.test(n)) continue;
      if (!conjuntos.has(n)) conjuntos.set(n, curto(corpo.slice(Math.max(0, mm.index - 80), mm.index + 160), 240));
    }
  } catch (e) {
    console.log(`  ${s} → ERRO ${e.message}`);
  }
}
console.log(`  ${conjuntos.size} nome(s) no catálogo`);
for (const [n, ctx] of conjuntos) console.log(`    ${n} … ${ctx}`);
for (const n of [...conjuntos.keys()].map((n) => n.replace(/File$/, "")).filter((n, i, a) => a.indexOf(n) === i).slice(0, 40)) {
  try {
    const { status, corpo } = await texto(`${SITE}/tabelas/table/${n}/${RECENTE}/1`);
    let j = null;
    try {
      j = JSON.parse(corpo);
    } catch {}
    const cols = (j?.columns || []).map((c) => c.name);
    console.log(`  tabela ${n} ${RECENTE} → ${status} · páginas ${j?.pageCount ?? "?"} · XprtnDt ${cols.includes("XprtnDt") ? "SIM" : "não"} · ${cols.slice(0, 12).join(";")}`);
  } catch (e) {
    console.log(`  tabela ${n} → ERRO ${e.message}`);
  }
}

// ---------- 10. rodada 8e: de onde o site tira a lista de arquivos ----------
// O Globals.js não traz nome de conjunto nenhum; a lista vem de uma chamada.
// Despeja a página inicial, o menu.js e cada ponto de chamada de rede do
// Globals.js, para achar o endereço da listagem em vez de adivinhá-lo.
console.log("\n=== 10. de onde vem a lista de arquivos ===");
for (const s of ["", "src/menu.js"]) {
  try {
    const { status, corpo } = await texto(`${SITE}/${s}`);
    console.log(`  /${s} → ${status}:`);
    console.log(`      ${curto(corpo, 3200)}`);
  } catch (e) {
    console.log(`  /${s} → ERRO ${e.message}`);
  }
}
try {
  const { corpo } = await texto(`${SITE}/src/Globals.js`);
  const vistos = new Set();
  for (const mm of corpo.matchAll(/(serverUrl|cloudApi|fetch\(|\$\.ajax|\$\.get|XMLHttpRequest|axios)/g)) {
    const t = curto(corpo.slice(Math.max(0, mm.index - 100), mm.index + 220), 320);
    if ([...vistos].some((v) => v.includes(t.slice(40, 120)))) continue;
    vistos.add(t);
    if (vistos.size > 25) break;
  }
  console.log(`  Globals.js: ${vistos.size} ponto(s) de rede`);
  for (const v of vistos) console.log(`      … ${v}`);
} catch (e) {
  console.log(`  Globals.js → ERRO ${e.message}`);
}

// ---------- 11. rodada 8f: os pedidos do PRÓPRIO site (config.serverUrl) ----------
console.log("\n=== 11. usos de serverUrl no código do site ===");
const chamadas = new Set();
try {
  const { corpo } = await texto(`${SITE}/src/Globals.js`);
  for (const mm of corpo.matchAll(/serverUrl|channels|instrument|cadastro/gi)) {
    if (/node_modules/.test(corpo.slice(Math.max(0, mm.index - 3000), mm.index)) && !/serverUrl/.test(mm[0])) continue;
    chamadas.add(curto(corpo.slice(Math.max(0, mm.index - 160), mm.index + 260), 420));
    if (chamadas.size >= 20) break;
  }
} catch (e) {
  console.log(`  ERRO ${e.message}`);
}
for (const c of chamadas) console.log(`  … ${c}`);

// ---------- 12. rodada 8g: o catálogo por canais (api/channels) ----------
// A 8f achou no código do site: baseURL = config.serverUrl (…/api/) e
// Channel.Get(name) → GET channels/<name>?lang=…, mais um GetSubcanal. É a
// listagem que a página usa. Mostra o bloco inteiro e percorre a árvore atrás
// de qualquer arquivo de instrumentos / cadastro.
console.log("\n=== 12. catálogo por canais ===");
let blocoCanal = "";
try {
  const { corpo } = await texto(`${SITE}/src/Globals.js`);
  const i = corpo.indexOf("var Channel = {");
  blocoCanal = i >= 0 ? corpo.slice(i, i + 2500) : "";
  console.log(`  bloco Channel: ${curto(blocoCanal, 2500) || "(não achado)"}`);
} catch (e) {
  console.log(`  Globals.js → ERRO ${e.message}`);
}
async function json(url) {
  const r = await fetch(url, { headers: { Accept: "application/json", ...UA }, signal: AbortSignal.timeout(LIMITE_MS) });
  const t = await r.text();
  let j = null;
  try {
    j = JSON.parse(t);
  } catch {}
  return { status: r.status, j, t };
}
// Procura em qualquer JSON os objetos que mencionam instrumento/cadastro.
function achar(j, rota = "", saida = []) {
  if (j && typeof j === "object") {
    const plano = JSON.stringify(j);
    if (!Array.isArray(j) && /Instrument|Cadastro|InstrumentsConsolidated/i.test(Object.values(j).filter((v) => typeof v !== "object").join(" "))) {
      saida.push(`${rota}: ${curto(plano, 400)}`);
    }
    for (const [k, v] of Object.entries(j)) achar(v, `${rota}/${k}`, saida);
  }
  return saida;
}
const raiz = [`${SITE}/api/channels`, `${SITE}/api/channels?lang=pt-BR`, `${SITE}/api/channels/?lang=pt-BR`];
const idsCanais = new Set();
for (const url of raiz) {
  try {
    const { status, j, t } = await json(url);
    console.log(`  ${url} → ${status} · ${curto(t, 600)}`);
    if (j) {
      for (const a of achar(j)) console.log(`      ACHADO ${a}`);
      const lista = Array.isArray(j) ? j : j.channels || j.items || [];
      for (const c of lista) if (c && (c.id || c.name)) idsCanais.add(c.id || c.name);
    }
  } catch (e) {
    console.log(`  ${url} → ERRO ${e.message}`);
  }
}
console.log(`  ${idsCanais.size} canal(is): ${[...idsCanais].slice(0, 30).join(", ")}`);
for (const id of [...idsCanais].slice(0, 30)) {
  try {
    const { status, j, t } = await json(`${SITE}/api/channels/${encodeURIComponent(id)}?lang=pt-BR`);
    const achados = j ? achar(j) : [];
    console.log(`  canal ${id} → ${status} · ${t.length} chars · ${achados.length} achado(s)${achados.length ? "" : " · " + curto(t, 200)}`);
    for (const a of achados.slice(0, 8)) console.log(`      ACHADO ${a}`);
  } catch (e) {
    console.log(`  canal ${id} → ERRO ${e.message}`);
  }
}

// ---------- 13. rodada 8h: status por data e publicações do canal ----------
// O código do site (rodada 8g) expõe: channels?page=&size= (listagem),
// channels/<c>/subchannels/<s>/publications?from=&to=, status?dt=<data> e
// download/request?fileId=&subChannelId= (download por id, não por nome).
console.log("\n=== 13. status por data e publicações ===");
const LANG = "lang=pt-BR";
for (const dt of [CONTROLE, PRIMEIRA, RECENTE]) {
  try {
    const { status, j, t } = await json(`${SITE}/api/status?${LANG}&dt=${dt}`);
    const achados = j ? achar(j) : [];
    console.log(`  status ${dt} → ${status} · ${t.length} chars · ${achados.length} achado(s)${achados.length ? "" : " · " + curto(t, 500)}`);
    for (const a of achados.slice(0, 6)) console.log(`      ACHADO ${a}`);
  } catch (e) {
    console.log(`  status ${dt} → ERRO ${e.message}`);
  }
}
const subcanais = []; // [canal, subcanal, rótulo]
for (let page = 1; page <= 5; page++) {
  try {
    const { status, j, t } = await json(`${SITE}/api/channels?page=${page}&size=50&${LANG}`);
    if (page === 1) console.log(`  channels p1 → ${status} · ${curto(t, 700)}`);
    if (!j) break;
    const lista = Array.isArray(j) ? j : j.channels || j.items || j.data || j.content || [];
    if (!lista.length) break;
    for (const c of lista) {
      const cid = c.id ?? c.channelId ?? c.name;
      for (const sc of c.subChannels || c.subchannels || []) {
        const rot = `${c.name ?? c.title ?? cid} › ${sc.name ?? sc.title ?? sc.id}`;
        if (/Instrument|Cadastr|Listad|Derivativ/i.test(JSON.stringify(sc) + rot)) subcanais.push([cid, sc.id ?? sc.subChannelId, rot, curto(JSON.stringify(sc), 300)]);
      }
      if (!(c.subChannels || c.subchannels) && /Instrument|Cadastr/i.test(JSON.stringify(c))) console.log(`      canal sem subcanais na listagem: ${curto(JSON.stringify(c), 300)}`);
    }
  } catch (e) {
    console.log(`  channels p${page} → ERRO ${e.message}`);
    break;
  }
}
console.log(`  ${subcanais.length} subcanal(is) candidato(s)`);
for (const [c, sc, rot, cru] of subcanais.slice(0, 10)) {
  console.log(`  ${rot} (${c} / ${sc}) · ${cru}`);
  try {
    const { status, t } = await json(`${SITE}/api/channels/${c}/subchannels/${sc}/publications?from=2026-11-10&to=${RECENTE}&${LANG}`);
    console.log(`      publicações 10/11…${RECENTE} → ${status} · ${curto(t, 1500)}`);
  } catch (e) {
    console.log(`      publicações → ERRO ${e.message}`);
  }
}

// ---------- 14. rodada 8i: o que o subcanal Web › Consolidated publicou ----------
// A 8h achou um canal só, Web, e o subcanal Consolidated é o dos nossos dois
// arquivos. A lista de publicações por dia responde de vez: o cadastro mudou
// de NOME (aparece outro nome em 13/11) ou SAIU (some e nada entra no lugar)?
console.log("\n=== 14. publicações de Web › Consolidated ===");
const CANAL = "34dcaaeb-0306-4f45-a83e-4f66a23b42fa";
const SUB = "cc188e40-03be-408e-aa86-501926b97a76";
// Tira de um JSON qualquer os pares (nome, data) dos arquivos publicados,
// sem presumir o formato: todo objeto com algo parecido com nome de arquivo.
function arquivosDe(j, saida = []) {
  if (Array.isArray(j)) for (const x of j) arquivosDe(x, saida);
  else if (j && typeof j === "object") {
    const nome = j.fileName ?? j.name ?? j.fileNameStandard ?? null;
    const data = j.dateRef ?? j.date ?? j.referenceDate ?? j.dataRef ?? j.publicationDate ?? j.fileDate ?? null;
    if (typeof nome === "string" && /File|Consolidated|\./.test(nome)) saida.push({ nome, data, id: j.id ?? j.fileId ?? null, cru: j });
    for (const v of Object.values(j)) if (v && typeof v === "object") arquivosDe(v, saida);
  }
  return saida;
}
const porDia = new Map();
for (const [rot, url] of [
  ["últimas", `${SITE}/api/channels/${CANAL}/subchannels/${SUB}/publications?${LANG}`],
  ["12/11", `${SITE}/api/channels/${CANAL}/subchannels/${SUB}/publications?from=${CONTROLE}&to=${CONTROLE}&${LANG}`],
  ["13/11", `${SITE}/api/channels/${CANAL}/subchannels/${SUB}/publications?from=${PRIMEIRA}&to=${PRIMEIRA}&${LANG}`],
  ["recente", `${SITE}/api/channels/${CANAL}/subchannels/${SUB}/publications?from=${RECENTE}&to=${RECENTE}&${LANG}`],
]) {
  try {
    const { status, j, t } = await json(url);
    const arqs = j ? arquivosDe(j) : [];
    porDia.set(rot, new Set(arqs.map((a) => a.nome)));
    console.log(`  ${rot} → ${status} · ${t.length} chars · ${arqs.length} arquivo(s)`);
    if (!arqs.length) console.log(`      cru: ${curto(t, 800)}`);
    else console.log(`      exemplo cru: ${curto(JSON.stringify(arqs[0].cru), 500)}`);
    const nomes = [...new Set(arqs.map((a) => a.nome))].sort();
    console.log(`      nomes (${nomes.length}): ${nomes.join(", ")}`);
    const inst = arqs.filter((a) => /Instrument|Cadastr/i.test(a.nome + JSON.stringify(a.cru)));
    for (const a of inst.slice(0, 6)) console.log(`      INSTRUMENTOS: ${curto(JSON.stringify(a.cru), 400)}`);
  } catch (e) {
    console.log(`  ${rot} → ERRO ${e.message}`);
  }
}
const a12 = porDia.get("12/11") || new Set();
for (const rot of ["13/11", "recente"]) {
  const b = porDia.get(rot) || new Set();
  console.log(`  ${rot} vs 12/11: saíram [${[...a12].filter((n) => !b.has(n)).join(", ")}] · entraram [${[...b].filter((n) => !a12.has(n)).join(", ")}]`);
}

// ---------- 15. rodada 8j: o arquivo de posições substitui o cadastro? ----------
// A 8i fechou a causa: desde 13/11 a B3 NÃO PUBLICA o cadastro, e nada entrou
// no lugar. Os outros quatro arquivos seguem diários, entre eles
// DerivativesOpenPositionFile. Se ele trouxer XprtnDt, é cadastro diário de
// derivativos. Mede-se, não se presume: (a) cabeçalho; (b) em 12/11, a única
// data com os dois, os vencimentos batem com o cadastro de verdade?;
// (c) cobertura dos contratos do arquivo de negócios de hoje; (d) o FRC, que
// não deixa posição, tem no cadastro o mesmo vencimento do DDI de mesmo código?
console.log("\n=== 15. DerivativesOpenPositionFile como cadastro ===");
const POSICOES = "DerivativesOpenPositionFile";
const ALVO = /^(DI1|DDI|FRC|DAP)[FGHJKMNQUVXZ]\d{2}$/;
function mapaVenc(arq) {
  const m = new Map();
  if (!arq?.colunas) return m;
  const iT = arq.colunas.indexOf("TckrSymb");
  const iV = arq.colunas.indexOf("XprtnDt");
  if (iT < 0 || iV < 0) return m;
  for (const l of arq.linhas.slice(arq.iCab + 1)) {
    const c = l.split(";");
    if (ALVO.test(c[iT] || "") && c[iV]) {
      if (m.has(c[iT]) && m.get(c[iT]) !== c[iV]) m.set(c[iT], `CONFLITO ${m.get(c[iT])}/${c[iV]}`);
      else m.set(c[iT], c[iV]);
    }
  }
  return m;
}
async function baixarNomeado(nome, data) {
  const t = await pedirToken(nome, data);
  if (!t.token) {
    relatarToken(`${nome} ${data}`, t);
    return null;
  }
  return baixarToken(t.token);
}
const posRec = await baixarNomeado(POSICOES, RECENTE);
const posCtl = await baixarNomeado(POSICOES, CONTROLE);
for (const [rot, a] of [[`posições ${RECENTE}`, posRec], [`posições ${CONTROLE}`, posCtl]]) {
  if (!a) continue;
  console.log(`  ${rot}: ${a.status} · ${a.bytes} bytes`);
  for (const l of a.primeiras) console.log(`      | ${l}`);
  if (a.colunas) {
    console.log(`      colunas: ${a.colunas.join(";")}`);
    const iT = a.colunas.indexOf("TckrSymb");
    const ex = a.linhas.slice(a.iCab + 1).filter((l) => /^[^;]*;(DI1|DAP)/.test(l.split(";").slice(iT).join(";")) || /;DI1F27;/.test(";" + l + ";")).slice(0, 2);
    for (const l of ex) console.log(`      ex: ${curto(l, 300)}`);
  }
}
const cadCtl = mapaVenc(await baixarNomeado(CADASTRO, CONTROLE));
const vPosCtl = mapaVenc(posCtl);
const vPosRec = mapaVenc(posRec);
console.log(`  cadastro ${CONTROLE}: ${cadCtl.size} contratos-alvo · posições ${CONTROLE}: ${vPosCtl.size} · posições ${RECENTE}: ${vPosRec.size}`);
// (b) concordância no mesmo dia
const porAtivo = (f) => ["DI1", "DDI", "FRC", "DAP"].map((x) => `${x} ${f(x)}`).join(" · ");
let iguais = 0;
const difs = [];
for (const [t, v] of vPosCtl) {
  if (!cadCtl.has(t)) continue;
  if (cadCtl.get(t) === v) iguais++;
  else difs.push(`${t} cad=${cadCtl.get(t)} pos=${v}`);
}
console.log(`  (b) ${CONTROLE}, posições × cadastro: ${iguais} iguais, ${difs.length} diferentes ${difs.slice(0, 5).join(" ")}`);
console.log(`      no cadastro e fora das posições: ${porAtivo((x) => [...cadCtl.keys()].filter((t) => t.startsWith(x) && !vPosCtl.has(t)).length)}`);
// (c) cobertura do arquivo de negócios recente
if (negociosRecente?.colunas) {
  const iT = negociosRecente.colunas.indexOf("TckrSymb");
  const iX = negociosRecente.colunas.indexOf("AdjstdQtTax");
  const comTaxa = new Set();
  for (const l of negociosRecente.linhas.slice(negociosRecente.iCab + 1)) {
    const c = l.split(";");
    if (ALVO.test(c[iT] || "") && (c[iX] || "").trim()) comTaxa.add(c[iT]);
  }
  console.log(`  (c) negócios ${RECENTE} com taxa: ${porAtivo((x) => [...comTaxa].filter((t) => t.startsWith(x)).length)}`);
  console.log(`      cobertos pelas posições de ${RECENTE}: ${porAtivo((x) => [...comTaxa].filter((t) => t.startsWith(x) && vPosRec.has(t)).length)}`);
  console.log(`      cobertos pelo cadastro de ${CONTROLE}: ${porAtivo((x) => [...comTaxa].filter((t) => t.startsWith(x) && cadCtl.has(t)).length)}`);
  const faltam = [...comTaxa].filter((t) => !vPosRec.has(t) && !cadCtl.has(t));
  console.log(`      sem vencimento em nenhum dos dois: ${faltam.join(", ") || "(nenhum)"}`);
  const soPos = [...comTaxa].filter((t) => vPosRec.has(t) && !cadCtl.has(t));
  console.log(`      só nas posições (listados depois de ${CONTROLE}): ${soPos.map((t) => `${t}=${vPosRec.get(t)}`).join(" ") || "(nenhum)"}`);
}
// (d) FRC × DDI de mesmo código, no cadastro de verdade
let frcIgual = 0;
const frcDif = [];
for (const [t, v] of cadCtl) {
  if (!t.startsWith("FRC")) continue;
  const ddi = cadCtl.get("DDI" + t.slice(3));
  if (ddi === v) frcIgual++;
  else frcDif.push(`${t}=${v} DDI=${ddi ?? "ausente"}`);
}
console.log(`  (d) cadastro ${CONTROLE}: FRC com o vencimento do DDI de mesmo código: ${frcIgual} · diferentes ${frcDif.length} ${frcDif.slice(0, 5).join(" ")}`);

console.log("\nfim da sonda.");
