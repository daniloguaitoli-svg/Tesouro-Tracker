// server/feriados.js — o calendário de dias úteis do mercado brasileiro.
//
// POR QUE EXISTE: o Tesouro e a ANBIMA precificam em DIAS ÚTEIS/252, não em
// dias corridos/365. Até 10/2026 este repositório descontava fluxo em
// corridos/365 e documentava a diferença como desprezível. É desprezível para
// a duration (uma razão ponderada, onde a convenção quase toda se cancela) e
// NÃO é para o valor final da Calculadora: medido contra o PU oficial das LTN,
// corridos/365 erra de −0,09% no vencimento mais curto a −0,50% no de 2032, e
// o erro cresce com o prazo porque a convenção de contagem está errada, não
// porque o arredondamento falhou. Em R$ 10.000 levados ao IPCA+ 2050, −1,08% (R$ 513).
//
// POR QUE REGRA E NÃO LISTA: feriado nacional brasileiro é calculável. Oito
// datas fixas mais quatro móveis que derivam todas da Páscoa — carnaval
// (segunda e terça), sexta-feira santa e Corpus Christi. Uma lista teria de
// ser estendida à mão todo ano, e o vencimento mais longo em tela é 2060: ela
// venceria décadas antes dos títulos. O computus não vence nunca.
//
// O QUE A REGRA NÃO COBRE: feriado criado por lei nova (20/11, Consciência
// Negra, virou nacional só em 2024 pela Lei 14.759/2023) e feriado estadual ou
// municipal, que não entram no calendário da ANBIMA. Se vier um novo, é uma
// linha em FIXOS — e o teste do PU em scripts/verificar.mjs avisa: um feriado
// faltando desloca o preço reconstruído em ~0,05%, dez vezes a tolerância.

const MS_DIA = 86400000;

const dataUTC = (ano, mes, dia) => new Date(Date.UTC(ano, mes - 1, dia));
const iso = (d) => d.toISOString().slice(0, 10);

// Domingo de Páscoa pelo computus de Meeus/Jones/Butcher (calendário
// gregoriano). É aritmética fechada: não depende de tabela nem de fuso.
function domingoDePascoa(ano) {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return dataUTC(ano, mes, dia);
}

// Feriados nacionais de data fixa, como [mês, dia].
const FIXOS = [
  [1, 1],   // Confraternização Universal
  [4, 21],  // Tiradentes
  [5, 1],   // Dia do Trabalho
  [9, 7],   // Independência
  [10, 12], // Nossa Senhora Aparecida
  [11, 2],  // Finados
  [11, 15], // Proclamação da República
  [11, 20], // Consciência Negra (nacional desde 2024)
  [12, 25], // Natal
];

// Deslocamentos a partir do domingo de Páscoa, em dias.
const MOVEIS = [-48, -47, -2, 60]; // carnaval (seg, ter), sexta santa, Corpus Christi

// Um Set por ano, calculado uma vez. Um fluxo de NTN-B 2060 atravessa 35 anos
// e a duration é recalculada por título e por data de curva, então sem cache
// o mesmo ano seria reconstruído milhares de vezes.
const porAno = new Map();

export function feriadosDoAno(ano) {
  const guardado = porAno.get(ano);
  if (guardado) return guardado;

  const pascoa = domingoDePascoa(ano);
  const datas = new Set(FIXOS.map(([m, d]) => iso(dataUTC(ano, m, d))));
  for (const desloc of MOVEIS) datas.add(iso(new Date(pascoa.getTime() + desloc * MS_DIA)));

  porAno.set(ano, datas);
  return datas;
}

export function ehDiaUtil(data) {
  const diaDaSemana = data.getUTCDay();
  if (diaDaSemana === 0 || diaDaSemana === 6) return false;
  return !feriadosDoAno(data.getUTCFullYear()).has(iso(data));
}

// Dia de liquidação: dia útil, menos 24/12 e 31/12. As duas datas são úteis
// no calendário de feriados (a ANBIMA não as tem como feriado, e a B3 conta as
// duas no DI1 — o ajuste do DI1F27 fecha em du/252 com elas dentro), mas o
// Tesouro Direto não liquida nelas, e em todo o histórico (2019 em diante) não
// há um único preço publicado nesses dias.
export function ehDiaDeLiquidacao(data) {
  if (!ehDiaUtil(data)) return false;
  return !(data.getUTCMonth() === 11 && (data.getUTCDate() === 24 || data.getUTCDate() === 31));
}

// De onde a contagem do PREÇO parte: a data do preço, a menos que o dia útil
// seguinte seja um em que o Tesouro não liquida — aí a contagem parte dele,
// e ele não entra.
//
// POR QUE: o Tesouro conta o prazo a partir da liquidação, que é o próximo
// dia de liquidação depois da data do preço. Num dia comum isso dá o mesmo
// que (data, vencimento]. Na véspera de 24/12 ou de 31/12, não: a liquidação
// pula para 26/12 (ou 02/01) e o prazo do Tesouro tem UM dia útil a menos que
// o nosso. Medido contra o PU oficial das LTN em todo o histórico: desde
// meados de 2024, as ÚNICAS datas de preço em que o PU reconstruído se afastava
// além de 0,01% eram 23/12 e 30/12 — de 2024, 2025 e 2026 —, todas em ~0,05%,
// que é exatamente um dia útil, (1+i)^(1/252). Com esta regra, fecham.
//
// Só a ponta de PARTIDA muda. Os 24/12 e 31/12 do futuro continuam contando
// como úteis no meio do prazo: se não contassem, toda LTN longa erraria em
// vários dias, todo dia, e o teste do PU mostra que não erra.
const partidas = new Map(); // data ISO -> data ISO de onde a contagem parte

export function inicioDaContagem(inicioISO) {
  const inicio = String(inicioISO).slice(0, 10);
  const guardado = partidas.get(inicio);
  if (guardado) return guardado;
  const [a, m, d] = inicio.split("-").map(Number);
  let atual = dataUTC(a, m, d);
  for (;;) {
    let proximo = new Date(atual.getTime() + MS_DIA);
    while (!ehDiaUtil(proximo)) proximo = new Date(proximo.getTime() + MS_DIA);
    if (ehDiaDeLiquidacao(proximo)) break;
    atual = proximo; // o dia útil seguinte não liquida: a contagem parte dele
  }
  const partida = iso(atual);
  partidas.set(inicio, partida);
  return partida;
}

// Dias úteis no intervalo (início, fim] — exclui o dia de partida e inclui o
// de chegada. É a contagem da precificação: um título que vence amanhã, com
// hoje e amanhã úteis, tem 1 dia útil pela frente, não 0 nem 2. Foi essa
// fronteira que fez o PU reconstruído bater com o oficial no centavo; contar
// de D+1 deixava um erro constante de +0,048%, que é exatamente (1+i)^(1/252).
export function diasUteis(inicioISO, fimISO) {
  const inicio = String(inicioISO).slice(0, 10);
  const fim = String(fimISO).slice(0, 10);
  if (!(inicio < fim)) return 0;
  if (Number(inicio.slice(0, 4)) < ANO_BASE) return caminhando(inicio, fim);
  return acumuladoAte(fim) - acumuladoAte(inicio);
}

// A CONTAGEM É ACUMULADA, não caminhada — e essa é a diferença entre o app
// abrir em um segundo ou em oito.
//
// Caminhar dia a dia parece barato e não é, porque quem chama não chama uma
// vez: a duration de um título com cupom conta UMA VEZ POR FLUXO, e uma NTN-B
// 2060 tem 68 semestres, cada um contando até ~12 mil dias. Medido em
// 26/10/2026: 329 ms só na duration da 2060, 1,1 s numa passada pelos títulos
// vivos, e getCurva faz essa passada para 4 famílias em 3 datas — 7,6 s de CPU
// para devolver 17 KB. O Painel pede a curva ao abrir, então era isso que o
// telefone esperava.
//
// Agora cada ano é contado uma vez, e a contagem até uma data qualquer é
// (dias úteis dos anos anteriores) + (do 1º de janeiro até a data). A
// diferença entre duas dessas contagens é exatamente o intervalo (início, fim]
// — a mesma fronteira de antes, pela mesma razão: as duas pontas incluem o
// próprio dia, então a de partida se cancela e a de chegada fica.
//
// O calendário é IMUTÁVEL — feriado de 2031 não muda — então os três caches
// vivem o processo inteiro e nunca invalidam. O custo total é limitado pelo
// ano mais distante em tela (2060), não pelo número de chamadas.
const ANO_BASE = 1990; // antes de qualquer série que este app conte (o Tesouro começa em 2002)

const uteisNoAno = new Map(); // ano -> dias úteis do ano inteiro
const uteisAntesDoAno = new Map(); // ano -> dias úteis de ANO_BASE até 31/dez do ano anterior
const uteisAteAData = new Map(); // "AAAA-MM-DD" -> dias úteis de ANO_BASE até a data, inclusive

function uteisDoAno(ano) {
  const guardado = uteisNoAno.get(ano);
  if (guardado !== undefined) return guardado;
  let n = 0;
  const d = dataUTC(ano, 1, 1);
  while (d.getUTCFullYear() === ano) {
    if (ehDiaUtil(d)) n++;
    d.setUTCDate(d.getUTCDate() + 1);
  }
  uteisNoAno.set(ano, n);
  return n;
}

function antesDoAno(ano) {
  const guardado = uteisAntesDoAno.get(ano);
  if (guardado !== undefined) return guardado;
  // Iterativo, não recursivo: de 1990 a 2060 são 70 quadros de pilha, e esta
  // função é chamada de dentro do laço mais quente do app.
  let acumulado = 0;
  let a = ANO_BASE;
  for (; a <= ano; a++) {
    const jaTenho = uteisAntesDoAno.get(a);
    if (jaTenho !== undefined) acumulado = jaTenho;
    else uteisAntesDoAno.set(a, acumulado);
    if (a < ano) acumulado += uteisDoAno(a);
  }
  return acumulado;
}

function acumuladoAte(iso) {
  const guardado = uteisAteAData.get(iso);
  if (guardado !== undefined) return guardado;
  const ano = Number(iso.slice(0, 4));
  const fim = Date.parse(`${iso}T00:00:00Z`);
  let n = antesDoAno(ano);
  const d = dataUTC(ano, 1, 1);
  while (d.getTime() <= fim) {
    if (ehDiaUtil(d)) n++;
    d.setUTCDate(d.getUTCDate() + 1);
  }
  uteisAteAData.set(iso, n);
  return n;
}

// A caminhada original, preservada para datas anteriores a ANO_BASE. Não
// acontece com dado real — é aqui para a função continuar total em vez de
// devolver número errado calado se alguém passar uma data de 1970.
function caminhando(inicioISO, fimISO) {
  const fim = new Date(Date.parse(`${fimISO}T00:00:00Z`));
  let d = new Date(Date.parse(`${inicioISO}T00:00:00Z`));
  let n = 0;
  while (d < fim) {
    d = new Date(d.getTime() + MS_DIA);
    if (ehDiaUtil(d)) n++;
  }
  return n;
}
