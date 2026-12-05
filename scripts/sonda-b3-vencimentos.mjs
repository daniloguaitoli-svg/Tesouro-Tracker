// scripts/sonda-b3-vencimentos.mjs — onde mais a B3 publica o VENCIMENTO dos
// contratos futuros, agora que o InstrumentsConsolidatedFile parou.
//
// POR QUE EXISTE: a rodada 8 (sonda-b3-cadastro.mjs) mediu que a B3 não
// publica o cadastro no UP2DATA desde 13/11/2026, e o provider passou a usar o
// mais recente que ela serve (12/11). Isso cobre todo contrato que já existia;
// um contrato listado depois chega sem vencimento e reprova o job. A pergunta
// desta rodada é se existe FONTE OFICIAL DIÁRIA do vencimento em outro lugar,
// para não depender de um cadastro congelado.
//
// Candidatos, em ordem:
//   1. o catálogo do UP2DATA de novo — o cadastro voltou? e o que os OUTROS
//      subcanais (Bacen, HistoricoRF) publicam;
//   2. o cabeçalho de cada arquivo ainda publicado: algum tem data de
//      vencimento (XprtnDt ou parecido)?;
//   3. a "Pesquisa por Pregão" de b3.com.br, que lista o "Cadastro de
//      instrumentos BVBG.028.02". É outro canal da B3, em XML. Se ele trouxer
//      o vencimento, a regra que decide é a mesma da rodada 8: concordar com o
//      cadastro de verdade de 12/11 contrato a contrato, e cobrir os contratos
//      negociados hoje.
//
// NADA DE PALPITE: o nome do arquivo e o endereço de download são lidos da
// página da B3 quando possível; o que for tentado sem ter sido lido aparece
// marcado como palpite no log.
//
// O QUE FOI MEDIDO — 05/12/2026. NÃO PRECISA SER REFEITO (CLAUDE.md, seção
// "B3 stopped publishing the registry"):
//   - UP2DATA: nenhum outro arquivo traz data de vencimento (Bacen são
//     câmbios; HistoricoRF, séries de renda fixa de balcão);
//   - o BVBG.028 da Pesquisa por Pregão é publicado todo dia e traz o
//     XprtnDt de cada instrumento — DI1/DDI/DAP em <FutrCtrctsInf>, FRC em
//     <StrtgyInf>, sempre dentro do <InstrmInf>. O endereço IN<AAMMDD>.zip,
//     marcado abaixo como palpite, ficou CONFIRMADO pelo conteúdo (data de
//     dentro = data pedida);
//   - o lerBVBG do provider: 150/150 iguais ao cadastro do UP2DATA em 12/11,
//     145/145 negociados cobertos em 04/12;
//   - as tags novas do CE 035/2026 (B3 diz 30/10/2026) não aparecem em
//     nenhum BVBG.028 de 10/11 a 04/12; schema urn:bvmf.052.01.xsd o tempo
//     todo. Nada visível mudou ali em 13/11.
//
// RODA NO RUNNER (o ambiente de desenvolvimento não resolve b3.com.br).
// NÃO GRAVA NADA no repositório e não faz commit.
import { inflateRawSync } from "node:zlib";
import { ehDiaUtil } from "../server/feriados.js";

const MS_DIA = 86400000;
const SITE = "https://arquivos.b3.com.br";
const BASE = `${SITE}/api/download`;
const LIMITE_MS = 90000;
const UA = { "User-Agent": "Mozilla/5.0 (tesouro-tracker; sonda de reconhecimento)" };
const LANG = "lang=pt-BR";
const CONTROLE = "2026-11-12"; // último dia com cadastro no UP2DATA
const ALVO = /^(DI1|DDI|FRC|DAP)[FGHJKMNQUVXZ]\d{2}$/;

function ultimoDiaUtil() {
  let d = new Date(Date.now() - MS_DIA);
  while (!ehDiaUtil(d)) d = new Date(d.getTime() - MS_DIA);
  return d.toISOString().slice(0, 10);
}
const RECENTE = ultimoDiaUtil();
const curto = (s, n = 400) => String(s).replace(/\s+/g, " ").slice(0, n);

async function buscar(url, opcoes = {}) {
  const r = await fetch(url, { headers: { ...UA, ...(opcoes.headers || {}) }, signal: AbortSignal.timeout(LIMITE_MS), redirect: "follow" });
  const bytes = new Uint8Array(await r.arrayBuffer());
  return { status: r.status, tipo: r.headers.get("content-type"), bytes, url: r.url };
}
const comoTexto = (b) => new TextDecoder("latin1").decode(b);

async function json(url) {
  const r = await buscar(url, { headers: { Accept: "application/json" } });
  const t = comoTexto(r.bytes);
  let j = null;
  try {
    j = JSON.parse(t);
  } catch {}
  return { ...r, j, t };
}

// UP2DATA em dois passos, como no provider.
async function baixarUp2data(nome, data) {
  const t = await json(`${BASE}/requestname?fileName=${encodeURIComponent(nome)}&date=${data}&recaptchaToken=`);
  if (!t.j?.token) return { erro: `${t.status} ${curto(t.t, 200)}` };
  const a = await buscar(`${BASE}/?token=${encodeURIComponent(t.j.token)}`);
  return { texto: comoTexto(a.bytes), bytes: a.bytes.length };
}

function csv(texto) {
  const linhas = texto.split(/\r?\n/);
  const iCab = linhas.findIndex((l) => /(^|;)RptDt(;|$)/.test(l));
  if (iCab < 0) return null;
  return { colunas: linhas[iCab].split(";").map((c) => c.trim()), corpo: linhas.slice(iCab + 1).filter(Boolean) };
}

// ---------- leitor de zip em memória (sem dependência) ----------
// O BVBG da Pesquisa por Pregão vem como zip DENTRO de zip. Lê o diretório
// central, descomprime cada entrada (store ou deflate) e desce nos zips
// internos. Devolve [{ nome, dados }].
function lerZip(buf, prefixo = "", saida = []) {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 70000); i--) {
    if (dv.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error("não é zip (sem EOCD)");
  const n = dv.getUint16(eocd + 10, true);
  let p = dv.getUint32(eocd + 16, true);
  for (let k = 0; k < n; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error("diretório central inválido");
    const metodo = dv.getUint16(p + 10, true);
    const tamC = dv.getUint32(p + 20, true);
    const lNome = dv.getUint16(p + 28, true);
    const lExtra = dv.getUint16(p + 30, true);
    const lCom = dv.getUint16(p + 32, true);
    const off = dv.getUint32(p + 42, true);
    const nome = new TextDecoder().decode(buf.subarray(p + 46, p + 46 + lNome));
    const lnLocal = dv.getUint16(off + 26, true);
    const lxLocal = dv.getUint16(off + 28, true);
    const ini = off + 30 + lnLocal + lxLocal;
    const comp = buf.subarray(ini, ini + tamC);
    const dados = metodo === 0 ? comp : metodo === 8 ? inflateRawSync(comp) : null;
    if (!dados) saida.push({ nome: prefixo + nome, dados: null, metodo });
    else if (/\.zip$/i.test(nome)) lerZip(new Uint8Array(dados), `${prefixo}${nome}/`, saida);
    else saida.push({ nome: prefixo + nome, dados: new Uint8Array(dados) });
    p += 46 + lNome + lExtra + lCom;
  }
  return saida;
}

console.log(`sonda B3 rodada 9 — onde mais está o vencimento · controle ${CONTROLE}, recente ${RECENTE}\n`);

// ---------- 1. catálogo do UP2DATA ----------
console.log("=== 1. catálogo do UP2DATA ===");
const catalogo = new Map(); // nome base -> { subcanal, exemplo }
try {
  const { j } = await json(`${SITE}/api/channels?page=1&size=50&${LANG}`);
  for (const c of j || []) {
    for (const sc of c.subChannels || []) {
      const { status, j: pubs, t } = await json(`${SITE}/api/channels/${c.id}/subchannels/${sc.id}/publications?${LANG}`);
      const lista = Array.isArray(pubs) ? pubs : [];
      const datas = new Map();
      for (const p of lista) {
        const base = String(p.fileName || "").replace(/_\d{8}.*$/, "");
        if (!catalogo.has(base)) catalogo.set(base, { subcanal: sc.name, exemplo: p });
        const d = String(p.dateTime || "").slice(0, 10);
        if (!datas.has(base)) datas.set(base, []);
        datas.get(base).push(d);
      }
      console.log(`  ${c.name} › ${sc.name} → ${status} · ${lista.length} publicação(ões)${lista.length ? "" : " · " + curto(t, 200)}`);
      for (const [base, ds] of datas) {
        ds.sort();
        console.log(`      ${base}: ${ds.length} dia(s), de ${ds[0]} a ${ds[ds.length - 1]} · "${catalogo.get(base)?.exemplo?.friendlyName ?? ""}"`);
      }
    }
  }
} catch (e) {
  console.log(`  falhou: ${e.message}`);
}
console.log(`  o cadastro voltou? ${[...catalogo.keys()].includes("InstrumentsConsolidatedFile") ? "aparece no catálogo — ver as datas acima" : "NÃO aparece no catálogo atual"}`);

// ---------- 2. cabeçalho de cada arquivo publicado ----------
console.log(`\n=== 2. algum arquivo publicado traz data de vencimento? (${RECENTE}) ===`);
for (const [base, { subcanal }] of catalogo) {
  if (base === "TradeInformationConsolidatedFile" || base === "InstrumentsConsolidatedFile") continue;
  // HistoricoRF são séries históricas de renda fixa de balcão, sem data de
  // pregão (dateTime 9999-12-31) — medido na primeira passagem, nenhum serve.
  if (subcanal === "HistoricoRF") continue;
  try {
    const a = await baixarUp2data(base, RECENTE);
    if (a.erro) {
      console.log(`  ${subcanal} › ${base}: pedido recusado (${a.erro})`);
      continue;
    }
    const c = csv(a.texto);
    if (!c) {
      console.log(`  ${subcanal} › ${base}: ${a.bytes} bytes, sem cabeçalho RptDt · início: ${curto(a.texto, 200)}`);
      continue;
    }
    const datas = c.colunas.filter((x) => /Dt$|Date|Xprtn|Mtrty|Venc/i.test(x));
    console.log(`  ${subcanal} › ${base}: ${a.bytes} bytes · colunas de data: ${datas.join(", ") || "(nenhuma)"}`);
    console.log(`      ${c.colunas.join(";")}`);
    const iT = c.colunas.indexOf("TckrSymb");
    const ex = iT >= 0 ? c.corpo.find((l) => l.split(";")[iT] === "DI1F27") : null;
    if (ex) console.log(`      DI1F27: ${curto(ex, 300)}`);
  } catch (e) {
    console.log(`  ${base}: ERRO ${e.message}`);
  }
}

// ---------- 3. Pesquisa por Pregão (BVBG.028) ----------
console.log("\n=== 3. Pesquisa por Pregão: Cadastro de instrumentos BVBG.028 ===");
// 3a. a página: de onde ela baixa e como nomeia o arquivo do cadastro.
const PAGINAS = [
  "https://www.b3.com.br/pt_br/market-data-e-indices/servicos-de-dados/market-data/historico/boletins-diarios/pesquisa-por-pregao/pesquisa-por-pregao/",
  "https://www.b3.com.br/pesquisapregao/",
];
const enderecos = new Set();
for (const url of PAGINAS) {
  try {
    const r = await buscar(url);
    const t = comoTexto(r.bytes);
    console.log(`  ${url} → ${r.status} · ${r.bytes.length} bytes · final ${r.url}${/cf-chl|challenge-platform|Just a moment/i.test(t) ? " · DESAFIO CLOUDFLARE" : ""}`);
    for (const m of t.matchAll(/(?:src|href|action)="([^"]*(?:pesquisapregao|download)[^"]*)"/gi)) enderecos.add(new URL(m[1].replace(/&amp;/g, "&"), url).href);
    for (const m of t.matchAll(/(BVBG\.028[^<]{0,80}|Cadastro de instrumentos[^<]{0,120}|filelist[^"'<]{0,120})/gi)) console.log(`      … ${curto(m[1], 200)}`);
  } catch (e) {
    console.log(`  ${url} → ERRO ${e.message}`);
  }
}
console.log(`  endereços achados na página: ${[...enderecos].slice(0, 15).join(" ") || "(nenhum)"}`);
// Se a página trouxe um iframe/endereço da pesquisapregao, lê o que ele lista.
for (const url of [...enderecos].filter((u) => /pesquisapregao/i.test(u)).slice(0, 3)) {
  try {
    const r = await buscar(url);
    const t = comoTexto(r.bytes);
    console.log(`  ${url} → ${r.status} · ${r.bytes.length} bytes`);
    for (const m of t.matchAll(/(value="[A-Z]{2,4}[^"]{0,30}"[^<]{0,120}|BVBG\.028[^<]{0,80}|filelist[^"'<]{0,160})/gi)) console.log(`      … ${curto(m[1], 220)}`);
  } catch (e) {
    console.log(`  ${url} → ERRO ${e.message}`);
  }
}

// 3b. o download. O formato "IN<AAMMDD>.zip" via pesquisapregao/download é o
// conhecido de quem já usou a página; é PALPITE até a 3a confirmar.
const aammdd = (iso) => iso.slice(2).replace(/-/g, "");
async function cadastroBVBG(dataISO) {
  const url = `https://www.b3.com.br/pesquisapregao/download?filelist=IN${aammdd(dataISO)}.zip,`;
  const r = await buscar(url);
  const ini = [...r.bytes.slice(0, 4)].map((b) => b.toString(16).padStart(2, "0")).join(" ");
  console.log(`  [palpite de endereço] ${url} → ${r.status} · ${r.tipo} · ${r.bytes.length} bytes · início ${ini}`);
  if (r.bytes[0] !== 0x50 || r.bytes[1] !== 0x4b) {
    console.log(`      não é zip: ${curto(comoTexto(r.bytes.slice(0, 600)), 400)}`);
    return null;
  }
  const entradas = lerZip(r.bytes);
  console.log(`      ${entradas.length} entrada(s): ${entradas.map((e) => `${e.nome} (${e.dados?.length ?? "?"} B)`).slice(0, 8).join(", ")}`);
  return entradas;
}

// Do XML, os vencimentos dos contratos-alvo. A estrutura não é presumida: o
// trecho em volta do DI1F27 é impresso, e duas leituras são testadas — a data
// DEPOIS do TckrSymb (até o próximo TckrSymb) e a ANTES dele (desde o
// anterior). A que concordar com o cadastro de verdade é a que vale.
function vencimentosDoXml(entradas, rotulo) {
  const depois = new Map();
  const antes = new Map();
  const tagsVistas = new Set();
  let amostra = null;
  for (const e of entradas || []) {
    if (!e.dados || !/\.xml$/i.test(e.nome)) continue;
    const t = new TextDecoder("utf-8").decode(e.dados);
    const marcas = [...t.matchAll(/<TckrSymb>([^<]+)<\/TckrSymb>/g)];
    for (let k = 0; k < marcas.length; k++) {
      const tk = marcas[k][1];
      if (!ALVO.test(tk)) continue;
      const fim = marcas[k].index + marcas[k][0].length;
      const prox = k + 1 < marcas.length ? marcas[k + 1].index : t.length;
      const ant = k > 0 ? marcas[k - 1].index + marcas[k - 1][0].length : 0;
      const trechoDepois = t.slice(fim, prox);
      const trechoAntes = t.slice(ant, marcas[k].index);
      for (const m of (trechoDepois + trechoAntes).matchAll(/<([A-Za-z]*(?:Xprtn|Mtrty|Xpry|Expir)[A-Za-z]*)>/g)) tagsVistas.add(m[1]);
      const dD = trechoDepois.match(/<(?:XprtnDt|[A-Za-z]*Xprtn[A-Za-z]*Dt|MtrtyDt)>(\d{4}-\d{2}-\d{2})</);
      const dA = [...trechoAntes.matchAll(/<(?:XprtnDt|[A-Za-z]*Xprtn[A-Za-z]*Dt|MtrtyDt)>(\d{4}-\d{2}-\d{2})</g)].pop();
      if (dD) depois.set(tk, dD[1]);
      if (dA) antes.set(tk, dA[1]);
      if (tk === "DI1F27" && !amostra) amostra = t.slice(Math.max(0, marcas[k].index - 1500), Math.min(t.length, fim + 1500));
    }
  }
  console.log(`  ${rotulo}: tags de vencimento vistas perto dos contratos-alvo: ${[...tagsVistas].join(", ") || "(nenhuma)"}`);
  console.log(`      contratos-alvo com data depois do ticker: ${depois.size} · antes do ticker: ${antes.size}`);
  if (amostra) console.log(`      trecho em volta do DI1F27: ${curto(amostra, 3000)}`);
  return { depois, antes };
}

// O cadastro de verdade (UP2DATA, 12/11) para a concordância.
const cadastroCtl = new Map();
{
  const a = await baixarUp2data("InstrumentsConsolidatedFile", CONTROLE);
  const c = a.texto ? csv(a.texto) : null;
  if (c) {
    const iT = c.colunas.indexOf("TckrSymb");
    const iV = c.colunas.indexOf("XprtnDt");
    for (const l of c.corpo) {
      const x = l.split(";");
      if (ALVO.test(x[iT] || "") && x[iV]) cadastroCtl.set(x[iT], x[iV]);
    }
  }
  console.log(`  cadastro UP2DATA ${CONTROLE} (referência): ${cadastroCtl.size} contratos-alvo${a.erro ? " · " + a.erro : ""}`);
}
// Os contratos negociados com taxa hoje, que é o que precisa de vencimento.
const negociadosHoje = new Set();
{
  const a = await baixarUp2data("TradeInformationConsolidatedFile", RECENTE);
  const c = a.texto ? csv(a.texto) : null;
  if (c) {
    const iT = c.colunas.indexOf("TckrSymb");
    const iX = c.colunas.indexOf("AdjstdQtTax");
    for (const l of c.corpo) {
      const x = l.split(";");
      if (ALVO.test(x[iT] || "") && (x[iX] || "").trim()) negociadosHoje.add(x[iT]);
    }
  }
  console.log(`  negociados com taxa em ${RECENTE}: ${negociadosHoje.size}`);
}

function concordancia(mapa, rotulo) {
  let iguais = 0;
  const difs = [];
  for (const [tk, v] of mapa) {
    if (!cadastroCtl.has(tk)) continue;
    if (cadastroCtl.get(tk) === v) iguais++;
    else difs.push(`${tk} cad=${cadastroCtl.get(tk)} bvbg=${v}`);
  }
  console.log(`      ${rotulo}: ${iguais} iguais ao cadastro UP2DATA, ${difs.length} diferentes ${difs.slice(0, 6).join(" ")}`);
  return difs.length === 0 && iguais > 0;
}

for (const [rotulo, data] of [["controle", CONTROLE], ["recente", RECENTE]]) {
  console.log(`\n  --- BVBG.028 de ${data} (${rotulo}) ---`);
  try {
    const entradas = await cadastroBVBG(data);
    if (!entradas) continue;
    const v = vencimentosDoXml(entradas, data);
    const okDepois = concordancia(v.depois, "leitura DEPOIS do ticker");
    const okAntes = concordancia(v.antes, "leitura ANTES do ticker");
    const valida = okDepois ? v.depois : okAntes ? v.antes : null;
    if (rotulo === "recente" && valida) {
      const faltam = [...negociadosHoje].filter((t) => !valida.has(t));
      console.log(`      cobertura dos negociados hoje: ${negociadosHoje.size - faltam.length}/${negociadosHoje.size}${faltam.length ? " · faltam " + faltam.join(", ") : ""}`);
      const novos = [...valida.keys()].filter((t) => !cadastroCtl.has(t));
      console.log(`      contratos no BVBG de hoje e fora do cadastro de ${CONTROLE}: ${novos.map((t) => `${t}=${valida.get(t)}`).join(" ") || "(nenhum)"}`);
    } else if (rotulo === "recente") {
      console.log("      nenhuma leitura concordou com o cadastro — não dá para usar sem entender a estrutura (ver o trecho acima)");
    }
  } catch (e) {
    console.log(`  ERRO ${e.message}`);
  }
}

// ---------- 4. rodada 9b: o CÓDIGO DO PROVIDER contra o cadastro de verdade ----------
// O primeiro dry-run com o BVBG.028 deixou os 41 FRC sem vencimento: o
// provider lia só blocos <FutrCtrctsInf>, e o FRC é outro tipo de bloco.
// Agora o provider lê o <InstrmInf> inteiro. Esta seção (a) mostra o bloco
// REAL de um FRC, e (b) roda o lerBVBG do provider — não uma cópia — contra o
// cadastro do UP2DATA de 12/11 e contra os negociados de hoje.
console.log("\n=== 4. o lerBVBG do provider contra o cadastro de verdade ===");
const b3 = await import("../server/providers/b3.js");
try {
  const r = await buscar(`https://www.b3.com.br/pesquisapregao/download?filelist=IN${aammdd(RECENTE)}.zip,`);
  const xmls = b3.entradasDoZip(r.bytes).filter((e) => /\.xml$/i.test(e.nome));
  let janela = "";
  let achou = null;
  for await (const p of b3.textoDaEntrada(xmls[0])) {
    janela = (janela + p).slice(-200000);
    const i = janela.indexOf("<TckrSymb>FRCF28</TckrSymb>");
    if (i >= 0) {
      achou = janela.slice(Math.max(0, i - 1800), i + 1200);
      break;
    }
  }
  console.log(`  bloco real do FRCF28: ${achou ? curto(achou, 3000) : "(não achado no primeiro XML)"}`);
} catch (e) {
  console.log(`  amostra do FRC falhou: ${e.message}`);
}
for (const [rotulo, data] of [["controle", CONTROLE], ["recente", RECENTE]]) {
  try {
    const t0 = Date.now();
    const mapa = await b3.lerBVBG(data);
    const alvo = new Map([...mapa].filter(([t]) => ALVO.test(t)));
    console.log(`  lerBVBG(${data}) [${rotulo}]: ${mapa.size} instrumentos com vencimento, ${alvo.size} DI1/DDI/FRC/DAP · ${((Date.now() - t0) / 1000).toFixed(1)} s`);
    concordancia(alvo, "contra o cadastro UP2DATA de " + CONTROLE);
    const porAtivo = (f) => ["DI1", "DDI", "FRC", "DAP"].map((x) => `${x} ${f(x)}`).join(" · ");
    console.log(`      por ativo: ${porAtivo((x) => [...alvo.keys()].filter((t) => t.startsWith(x)).length)}`);
    if (rotulo === "controle") {
      const faltam = [...cadastroCtl.keys()].filter((t) => !alvo.has(t));
      console.log(`      do cadastro UP2DATA e fora do lerBVBG: ${faltam.join(", ") || "(nenhum)"}`);
    } else {
      const faltam = [...negociadosHoje].filter((t) => !alvo.has(t));
      console.log(`      cobertura dos negociados hoje: ${negociadosHoje.size - faltam.length}/${negociadosHoje.size}${faltam.length ? " · faltam " + faltam.join(", ") : ""}`);
    }
  } catch (e) {
    console.log(`  lerBVBG(${data}) falhou: ${e.message}`);
  }
}

// ---------- 5. rodada 9c: o layout novo do BVBG.028 coincide com 13/11? ----------
// O CE 035/2026-VNC (23/06/2026, errata 052/2026 de 15/09) anuncia campos
// opcionais novos no BVBG.028 "a partir do terceiro trimestre de 2026", com
// data no site Clientes B3. Se as tags novas aparecem pela PRIMEIRA vez em
// 13/11 — o dia em que o cadastro sumiu do UP2DATA —, a coincidência fica
// medida (não provada como causa). Conta as tags em dias dos dois lados.
console.log("\n=== 5. tags novas do CE 035/2026 por dia ===");
const TAGS = ["CtdyStartDt", "CtdyEndDt", "StdLotQty", "NegtnLot", "DaysToRed", "RedemptionDaysToSttlm", "Artl3Ind"];
for (const data of ["2026-11-10", "2026-11-11", "2026-11-12", "2026-11-13", "2026-11-16", RECENTE]) {
  try {
    const r = await buscar(`https://www.b3.com.br/pesquisapregao/download?filelist=IN${aammdd(data)}.zip,`);
    if (r.bytes[0] !== 0x50) {
      console.log(`  ${data}: não veio zip (${r.status}, ${r.bytes.length} bytes)`);
      continue;
    }
    const xmls = b3.entradasDoZip(r.bytes).filter((e) => /\.xml$/i.test(e.nome));
    const conta = Object.fromEntries(TAGS.map((t) => [t, 0]));
    let resto = "";
    let versao = null;
    for await (const p of b3.textoDaEntrada(xmls[0])) {
      const t = resto + p;
      for (const tag of TAGS) conta[tag] += t.split(`<${tag}>`).length - 1 - (resto.split(`<${tag}>`).length - 1);
      versao = versao || t.match(/urn:bvmf\.\d+\.\d+\.xsd/)?.[0] || null;
      resto = t.slice(-40);
    }
    console.log(`  ${data}: ${xmls.length} XML · ${xmls.map((e) => e.nome.split("/").pop()).join(", ")} · schema ${versao}`);
    console.log(`      ${TAGS.map((t) => `${t}=${conta[t]}`).join(" · ")}`);
  } catch (e) {
    console.log(`  ${data}: ERRO ${e.message}`);
  }
}
// A página onde a B3 diz QUANDO entra (o comunicado não traz data).
for (const url of ["https://clientes.b3.com.br/w/proximas-entregas-para-o-mercado-negociacao"]) {
  try {
    const r = await buscar(url);
    const t = comoTexto(r.bytes);
    console.log(`  ${url} → ${r.status} · ${r.bytes.length} bytes · final ${r.url}`);
    const trechos = [...t.matchAll(/BVBG\.?028|Cadastro de Instrumentos|UP2DATA|InstrumentsConsolidated/gi)].slice(0, 8);
    for (const m of trechos) console.log(`      … ${curto(t.slice(Math.max(0, m.index - 300), m.index + 400).replace(/<[^>]+>/g, " "), 600)}`);
    if (!trechos.length) console.log(`      nenhuma menção ao BVBG.028/UP2DATA no HTML (página pode ser montada por JavaScript): ${curto(t.replace(/<[^>]+>/g, " "), 300)}`);
  } catch (e) {
    console.log(`  ${url} → ERRO ${e.message}`);
  }
}

console.log("\nfim da sonda.");
