# CLAUDE.md — Tesouro Tracker

Guidance for AI assistants working in this repository.

## What this is

A React + Vite PWA that tracks Brazilian government bonds (Tesouro Direto).

**Scope: the three classic Tesouro Direto families** — IPCA+ (NTN-B, both
kinds), Prefixado (LTN/NTN-F) and Selic (LFT) — plus monetary-policy decisions
(Copom, Fed, ECB), PTAX FX, CDI × Selic and market headlines by region.
RendA+/Educa+ are excluded on purpose (monthly amortisation needs a different
scale). See **Family semantics** below — the three families do NOT share rate
semantics, and mixing them up is the main way to break this app.

It mirrors the architecture of the sibling ETF / Cana / Soja / Café trackers.
Deployed on Vercel; pushes to `main` auto-deploy.

**The whole app is in Portuguese (pt-BR)** — UI copy, code comments,
identifiers, commit messages. Keep writing in Portuguese here. (This file is in
English only because it's assistant-facing.)

**Design voice:** "caderneta do Tesouro" — deep ink-navy with a cornflower-blue
accent, every number in tabular monospace. There is a light theme too (paper,
navy ink, the same blue darkened); see **Light theme** below.

## The point of this repo: the bridge

Beyond being an app, this repo is a **data bridge**. A scheduled Action reads
the Tesouro Direto CSV (tens of MB) and commits three small files:

```
dados/ntnb.json       NTN-B snapshot with duration — machine-readable (frozen shape)
dados/ntnb.md         the same as a table — human-readable
dados/prefixado.json  LTN + NTN-F snapshot — NOMINAL rates
dados/selic.json      LFT snapshot — spread over Selic, duration null
dados/global.json     Fed + ECB policy rates, last decision (collector-written)
dados/inflacao.json   US CPI + European HICP, monthly index LEVELS (collector-written)
dados/painel.json     the Painel tab as one object: highlights + macro frame (the file
                      external consumers read — see INSTRUCOES-ASSISTENTE.md)
dados/painel.md       the same, as tables
dados/historico.json  the daily series per maturity, all families — what the app reads
dados/futuros.json    B3 futures: DI1, the clean FX coupon and the IPCA coupon, accumulated daily
dados/episodios.json  the worst day/week/month windows in the history, as rate shocks by family and term
dados/focus.json      the BCB's Focus survey: expected Selic per Copom meeting, expected IPCA per year (median)
dados/resumo.json     the day's brief, written by an AI model from the numbers above — prose, not data
```

`ntnb.json` keeps its original shape forever; each family got a **sibling**
file. Never widen an existing bridge file's meaning — add a sibling.

Because the repo is **public**, these are readable via
`raw.githubusercontent.com` with no token. That is deliberate and load-bearing:
tools that cannot reach `tesourotransparente.gov.br` can reach the raw file.
**Do not make this repo private** without also telling the user the bridge stops
working anonymously.

The collector writes on the repository's **default branch**, whatever it is
called — the workflow compares `github.ref` against
`github.event.repository.default_branch` rather than hardcoding `main`. Do not
"simplify" that back to `refs/heads/main`: this repo's default branch has not
always been named `main`, and a hardcoded name makes the job run, succeed, and
silently never commit. The raw URLs in the README do assume `main`, so keep the
two in step if the default branch is ever renamed.

`dados/painel.json` exists because the Painel's macro frame (IPCA, Ibovespa, FX,
CDI, Selic) used to be **request-time only** — it lived in no committed file, so
anything reading the bridge saw the bonds and none of the frame. The collector
now calls `getMacro()` and versions the result. It reuses `getMacro()` on purpose
so the bridge shows exactly the numbers the app shows, rather than a second
calculation that can drift.

Its `acompanhados` list is the **catalogue** `destaque` set, not the user's
stars — those live in `localStorage` and the server cannot know them. The file
says so in `sobreAcompanhados`; keep that honest if you change the shape.

The catalogue's `destaque` flags are therefore a **hand-kept copy** of what the
owner actually stars on their phone, last reconciled on 2026-08-22 against a
screenshot of the Painel: IPCA+ 2032 and IPCA+ 2035 (both zero-coupon),
Prefixado 2029 (LTN) and Selic 2031. If the user says their selection changed,
update `ENTRADAS` — otherwise the bridge quietly tells the assistant a different
story from the one on screen. Don't pin a check to a specific starred slug;
`verificar.mjs` asserts the relationship, not the membership, for this reason.

Never hand-edit `dados/` — the bot owns it. Expect frequent
`github-actions[bot]` commits titled "Dados: coleta automatica das NTN-B".

## Stack and constraints

| | |
|---|---|
| Language | **Plain JavaScript (ESM)** + JSX. **No TypeScript** — do not add it. |
| UI | React 18, function components + hooks only. |
| Build | Vite 5 (`"type": "module"`) |
| Dependencies | **react + react-dom only** at runtime (a second devDependency, `@anthropic-ai/sdk`, is used only by `.github/scripts/gerar-resumo.mjs` — see **The daily brief** — and nothing in `src/`, `server/` or `api/` may import it; `verificar.mjs` checks). No UI kit, no chart library, no CSV parser, no state manager. Charts are hand-rolled SVG (`Sparkline`, `GraficoTaxa`, `CurvaChart`); CSV parsing is hand-rolled and streaming. Keep it that way unless asked. In devDependencies there is one addition beyond vite: **jsdom**, used only by `scripts/fumaca.mjs` — nothing in `src/` or `server/` may import it. It is **pinned to `^26`, and that pin is load-bearing**: jsdom 27+ requires Node ≥20.19 and jsdom 30 requires Node ≥22.22, while this project (and the CI runner) is on Node 18+/20. Upgrading it makes `npm run fumaca` die on the runner with `webidl.util.markAsUncloneable is not a function` — from the bundled `undici`, not from any code here. jsdom 26 declares `engines.node: ">=18"` and does not depend on undici at all. |
| Styling | One global stylesheet, `src/styles.css`. No CSS modules, no Tailwind. |
| Tests / lint | **No test runner, no ESLint, no Prettier** — don't invent an `npm test`. What exists is three plain scripts: `npm run build`, `npm run verificar` (`scripts/verificar.mjs`, dependency-free) and `npm run fumaca` (`scripts/fumaca.mjs`, mounts the app in jsdom). CI runs all three on every PR. |
| Node | 18+ |
| Secrets | **None required.** Every data source is free and key-less. There is exactly one **optional** secret, added with the owner's go-ahead in 11/2026: `ANTHROPIC_API_KEY`, a GitHub Actions secret read only by the daily-brief step of the collector. Without it that step is skipped and the app is whole. Don't add another without asking, and never put a key in Vercel env, in `src/` or in a workflow file. |

`.npmrc` sets `legacy-peer-deps=true` so Vercel's strict install doesn't fail on
peer-dependency drift. Don't remove it.

## Commands

```bash
npm install
npm run dev        # Vite + the dev /api middleware; host exposed on the LAN
npm run build      # production build
npm run verificar  # loads server/ + asserts the invariants this file declares
npm run fumaca     # mounts the app in a DOM and opens every tab
npm run preview

node .github/scripts/coletar-tesouro.mjs --dry-run   # collect and report only
TESOURO_DESDE=2015-01-01 node .github/scripts/coletar-tesouro.mjs --dry-run
node .github/scripts/gerar-resumo.mjs --dry-run      # the brief's facts and request; never calls the API
```

**Run all three — no two of them overlap.** `vite build` only bundles `src/`,
so it never parses `server/`: a broken import, a column regex that stopped
matching, a catalogue slug inconsistent with its tipo+vencimento, or a
duplicated constant that drifted all pass the build and fail at request time.
`scripts/verificar.mjs` covers that half.

Neither of those **renders a component**. The build packages code that throws
the moment it runs, and `verificar` never looks at `src/components/`. That gap
shipped a real bug: on 22/08/2026 the `useState("real")` declaration of
`familiaId` vanished from `Curva.jsx` while the JSX kept using it, so the Curva
tab died with a `ReferenceError` as soon as anyone opened it — build green,
verificar green, production broken.

`scripts/fumaca.mjs` closes that third gap. It mounts the real `App` in a jsdom
DOM, serves `/api` from the real `server/datalayer.js`, and clicks through every
tab. **Mounting with data is the load-bearing part**: that bug sat *after* the
`if (!dados) return <Skeletons/>` guard, so rendering without data stops short
of it, and server-side rendering never runs `useEffect` at all — the state would
stay `null` either way. Only a real DOM with populated responses executes the
body of the component.

**The smoke test fails when `<main>` is missing — it used to pass.** `textoDaAba`
read `container.querySelector("main") || container`, and that fallback was a
hole the size of the test: when the data did not load, `App` never mounted
`<main>`, the measured text became the frame's (brand, tabs, footer — about 320
characters), and **every tab passed with the app blank**. It happened on
2026-11-10: a change in `src/api.js` read the response with `.text()`, which
the test's fake `fetch` does not offer, and the run stayed green with seven
tabs "rendered" at 318 characters each. Only the identical number gave it away.
Now a missing `<main>` is a failure that quotes the error on screen. If you
change how `src/api.js` reads a response, remember the fake `fetch` in
`fumaca.mjs` only implements `ok`, `status` and `json()`.

If you add a tab to `TABS` in `App.jsx`, add its label to `ABAS_ESPERADAS` in
`scripts/fumaca.mjs` — otherwise the new screen has no coverage at all.

`.github/workflows/ci.yml` runs all three on every PR.

## Architecture

```
index.html            entry, fonts, PWA tags (lang="pt-BR")
src/
  main.jsx            mounts React + service worker (PROD only, auto-reload on update)
  App.jsx             frame: topbar (brand + selo de data), 8 abas, full-screen Detalhe
  api.js              the only data import for the UI — fetch wrappers over /api, plus
                      the last-good-answer store used when the network fails
  format.js           pt-BR formatting (num, taxa, pct, pp, anos, reais, dataBR, …)
  destaques.js        which maturities the user follows (localStorage, per device)
  alertas.js          rate alerts: storage and the trigger rule (pure, no imports)
  impostos.js         income tax at maturity: the sourced table and the sum (pure, no imports)
  posicoes.js         the purchases the user recorded and what they are worth — plus the
                      portfolio's risk, calendar, CDI comparison and backup (pure; device only)
  planilha.js         reads purchases pasted from a broker/B3 spreadsheet (pure, no imports)
  ordem.js            the bond list's columns and sort rule (pure, no imports)
  tema.js             light / dark / follow the device (pure, no imports)
  rota.js             where you are, written in the URL hash (pure, no imports)
  useRota.js          the hook that ties rota.js to the browser history
  larguraMedida.js    the measured width charts draw at
  components/         Painel, Titulos, Curva, Calculadora, Alertas, Detalhe + widgets
  styles.css          design tokens at the top, then components
server/
  catalogo.js         labels/highlights for known maturities + the macro series
  util.js             pt-BR parsing, dates, and THE BOND MATH (cashflows, duration)
  datalayer.js        facade — combines cache + BCB, builds the /api payloads
  cache.js            reads the versioned dados/*.json (this is the request-time source)
  ponte.js            builds dados/ntnb.json + ntnb.md — pure functions, so verificar can test them
  selic.js            the Copom calendar and the Selic path the DI futures embed (pure)
  episodios.js        the worst day/week/month in the history, as a rate shock by family and term (pure)
  futuro.js           a bond read against the futures curve: premium, carry and roll-down (pure)
  resumo.js           the daily brief: facts, request and the validator (pure; no network)
  providers/
    tesouro.js        Tesouro Transparente CSV — streaming, header-driven (collector only)
    anbima.js         free secondary-market file — enrichment, defensive
    bcb.js            IPCA, Selic, CDI, PTAX via SGS
    globais.js        Fed (FRED csv) + ECB (Data Portal csv) — collector only
    noticias.js       Google News RSS per region — request-time, best-effort
    yahoo.js          Ibovespa (^BVSP) chart API — request-time, best-effort
    b3.js             DI1 + cupom cambial + DAP from B3's public file (collector only)
    focus.js          the BCB's Focus survey via the Olinda OData API (collector only) + the period average
api/                  Vercel functions: titulos, detalhe, curva, futuros, macro, mercado, noticias, cdi
dados/                the committed data (bot-owned) — see "the bridge" above
.github/
  workflows/coletar-tesouro.yml   scheduled collection + dry-run on claude/** push
  workflows/ci.yml                build + verificar + fumaça on PRs
  workflows/sonda-b3.yml          B3 reconnaissance, manual + on futuros/** push
  scripts/coletar-tesouro.mjs     the collector itself
  scripts/gerar-resumo.mjs        the daily brief — the one script that calls a paid API
scripts/verificar.mjs           invariantes do server/ (sem dependência)
scripts/fumaca.mjs              monta o app num DOM e abre cada aba (jsdom)
scripts/sonda-b3.mjs            reconhecimento das fontes da B3 (runner, sob demanda)
```

The Painel opens with a **four-cell macro strip** — IPCA 12m · Selic ·
IBOV 12m · EUR/BRL — above the followed maturities. It replaced six cards in
three rows (IPCA | Ibovespa, EUR/BRL | USD/BRL, CDI | Selic) in the 2026-10
redesign; four is what fits one row at 390px, and the choice of which four is
the owner's. **CDI and USD/BRL left the strip, not the app**: the Mercado tab
carries both on the same five windows — CDI beside Selic, USD/BRL beside
EUR/BRL — and on the Painel all six were competing for height with what that
screen exists to show. `dados/painel.json` is untouched — its `moldura` object
still carries all six, because the bridge file's shape is frozen and external
consumers read it.

**Three cells show a level and the Ibovespa one shows a 12-month change**,
signed and carrying the up/down colour, with the index level in its `title`.
That asymmetry is the point: a level in points (139.512) is the one number on
the strip that says nothing without a scale, while 1 day of Ibovespa says
nothing about the year the bonds are being held into. Its label is the B3
ticker — `IBOV 12m` and not `Ibovespa 12m`, which needs 71px in a cell that
offers 64px at 390px and 57px at 360px, and overflowed onto its neighbour.

Each cell renders **unconditionally**, showing "—" when a source is down. The
reason survived the redesign: a cell that disappears reflows the strip and
moves the others, and position is how you find a number without reading its
label. What does not fit in ~90px — the reference date, the month's IPCA —
goes in the cell's `title`, rather than being dropped.

The 12-month and 1-week windows still exist on the payload and still come from
`variacaoPeriodo()` in `server/util.js`, computed **before** the `slice(-120)`
that trims it — 120 daily points is ~6 months, so computing them after the trim
silently yields `null` for the 12-month figure. They return `null` (rendered
`—`) when the series doesn't reach back far enough, rather than comparing
against the oldest point available and calling that a year. Yahoo therefore
fetches `range=2y`, not `1y`. The Mercado grid is what reads them now.

**Above 960px the Painel grows a side column** (`PainelLateral.jsx`): the
followed maturities become a grid of 280px cards on the left, and the width
that frees up on the right takes the shape of the IPCA+ curve and the macro
frame as a six-row list — CDI and USD/BRL included, since what keeps them off
the phone is width, not relevance. The four-cell strip hides there, because
repeating IPCA/Selic/IBOV/EUR two hand-widths away is noise. The list shows the
Ibovespa's **level**, not its 12-month change: five rows of level and one of
variation would break the column's reading, which is the mirror of why the
strip does the opposite.

Two details are load-bearing:

- **The breakpoint lives twice, on purpose, and must stay in step**:
  `LARGURA_LATERAL` in `src/telaLarga.js` and the `@media (min-width: 960px)`
  block in `styles.css`. The hook is not duplicating the CSS — it decides
  whether the column **mounts**, and the column fetches `getCurva()`. Hiding
  it with `display: none` would make every phone pay for a request whose
  result it never shows.
- **`useTelaLarga` guards `window.matchMedia`** because jsdom does not
  implement it, and the smoke test is precisely the thing that catches a
  component dying on mount.

The whole frame widens to 1200px there as well, not just the Painel: keeping
`--maxw` at 620 with a column beside it would leave the header and every other
tab in a narrow strip in the middle of the screen.

A followed maturity is one `.cartao-titulo`: name and term on the left, **rate
on the right** (stacked, every rate lands in the same column, so two of them
compare at a glance), the moves over the chosen period as chips (see **Three
windows, and the coupon in the middle** below), and duration on a **fixed 0–20
year rule**. Fixed is the point — a bar normalised to the screen's largest
value changes meaning with each selection, where 100% is the 2035 one day and
the 2060 the next. Above 20 years it saturates, which is honest: it is "long"
either way. The LFT has no duration by construction (see **Family semantics**),
so it gets a sentence in place of the rule — an empty bar read as missing data
rather than as a quantity that does not exist.

The eight tabs in `App.jsx` are `Painel · Títulos · Curva · Mercado ·
Carteira · Calculadora · Notícias · Alertas`, and `Detalhe` replaces the whole
frame when a slug is selected. On a phone the bottom bar takes the first four
and "Mais" the rest, so **the order of `TABS` is a layout decision**: Carteira
is first in "Mais", and it did not displace one of the four because the Painel
shows its summary at the top, one tap away.
`App.jsx` loads `getTitulos()` **once** and passes `dados` down to Painel /
Títulos / Carteira / Calculadora / Alertas; `Curva` and `Detalhe` fetch their
own endpoints. So a new field on the `getTitulos` payload reaches five screens
for free.

### The one data path

The UI never fetches a source directly. `src/api.js` exposes these calls:

```
getTitulos()         -> { categorias, destaques, macro, desatualizados, pendente, aviso }
getDetalhe(slug, tf) -> { item, pontos, estatisticas, fluxos, notaHistorico }
getCurva()           -> { curvas: [real, prefixada], implicita, ... }  (LFT fica fora)
getMacro()           -> IPCA / Selic / CDI / PTAX do BCB (+ decisão do Copom)
getMercado()         -> decisões Copom/Fed/BCE + câmbio + CDI × Selic
getNoticias()        -> manchetes por região (best-effort)
getCdi()             -> o CDI acumulado dia a dia, como índice — SEM parâmetros, de propósito
```

`getTitulos()` also carries `resumo` (the day's AI brief, or `null`) and
`episodios` (plus `choques` on each bond); `getMercado()` carries
`selicImplicita`, with the Focus median per meeting when collected;
`getCurva()` carries `contraFuturo` and `focus`; `getDetalhe()` carries the
open bond's `contraFuturo`.

Each maps to same-origin `/api/*`, served **twice from the same module**:

- **dev** — the `devApi()` middleware in `vite.config.js`
- **prod** — the Vercel functions in `api/*.js`

Both import `server/datalayer.js`. Change the payload shape there and both
follow. Adding a *new* endpoint means wiring **three** places: a `datalayer.js`
export, the `devApi()` middleware, and a new `api/<name>.js`. Forgetting the
last one means it works in dev and 404s in production — **`verificar.mjs`
enforces all three**, so a missing Vercel function fails CI rather than shipping.

### Division of labour (the load-bearing decision)

| | Reads | Why |
|---|---|---|
| **request time** | `dados/` + BCB | instant; a serverless function must never touch the big CSV |
| **scheduled job** | Tesouro CSV + ANBIMA | tens of MB, once a day, on a runner with no time limit |

The consequence: the rate is only as fresh as the last collection. That is why
every item carries its price date and a `desatualizado` flag — the app states
its lag rather than pretending to be live.

`server/cache.js` reads the data files **once, at module load**. That is right
for production — every collection is followed by a deploy, so a fresh process
always has fresh data. In dev it means: if you run the collector while
`npm run dev` is up, **restart the dev server** or you will keep seeing the old
snapshot (and, with the seed files, a permanent "aguardando coleta").

### The catalogue does NOT close the list

Unlike the sibling repos, `server/catalogo.js` is **not** the fixed list of what
appears on screen. The collector **discovers** every Tesouro IPCA+ maturity in
the official file and stores all of them. The catalogue only:

1. gives name and display order to known maturities;
2. marks `destaque: true` on the ones followed closely — those drive the bridge
   file's ⭐ and the panel's stale warning.

Why: the set of offered bonds changes with every auction. A hard-coded list
would go stale and hide real maturities. A maturity outside the catalogue shows
with a generic label — **never with invented data**.

The `ENTRADAS` list is **sourced, not guessed**: it is exactly the live IPCA+
maturities present in the official file on `CATALOGO_EM` (2026-08-21). Do not
invent entries. When the collector logs a maturity as "fora do catálogo", that
is the signal to add one. `verificar.mjs` fails if a `destaque` has matured and
warns if any other entry has.

### The curve has two rules of its own

**`PRAZO_MINIMO_CURVA = 1.5` years.** A bond near maturity has an exploding
annualised rate — small PU noise becomes percentage points as the term goes to
zero. Measured across the whole history, as each point's absolute deviation from
its own curve's belly (3–6y) **on the same date**: IPCA+ deviates 1.88pp at 1.00y,
1.11pp at 1.25y, then **0.38pp at 1.50y** and stays there; Prefixado's p90 falls
from 3.43pp at 0.75y to ~1.8pp from 1.00y on. Below the floor the point describes
the maturity arriving, not the curve. Real readings that were being plotted: a
−3.12% "real rate" and a 12.99% one, both from bonds days from maturity.

**A past curve is built from the bonds alive THEN, not the ones alive today.**
`curvaEm(dataISO)` filters `vencimento > dataISO` over the full history, matured
bonds included. Building it from today's survivors deletes exactly the maturities
that have since expired, so the short end silently shifts right by the lookback
window — the one-year-ago real curve started at 3.67y against today's 2.67y, and
a reader comparing the two was reading the crop, not the market. `verificar.mjs`
asserts both rules.

(The real curve's short end still sits at 3.67y a year ago, and that one is
honest: the only shorter IPCA+ then were the 2026s at 0.92y, below the floor.
There was a genuine gap in the NTN-B offering.)

### The duration axis

Each curve point carries `duration` (Macaulay, years) and `comCupom`, and the
Curva screen toggles the x-axis between term and duration. Two things make it
honest, and `verificar.mjs` asserts both:

- **Duration is computed at that curve's own date, with that day's rate** — not
  today's. Duration shortens as time passes and moves with the rate level;
  reusing today's value would shift the whole historical line along the axis,
  which is the very thing being compared.
- **`CurvaChart` re-sorts by whichever field it plots.** Switching axes reorders
  the bonds — an NTN-B 2060 with coupons (d≈13.4y) sits *left* of a 2040
  zero-coupon (d≈13.9y) — and drawing the polyline in the old order makes the
  line double back on itself.

Why it earns its place: on the term axis, every coupon bond from 2030 to 2060
spreads across 34 years; on the duration axis they all fall between ~3.5y and
~13.4y. Buying term is not buying interest-rate risk in the same proportion, and
the term axis hides that completely.

### Four curves: each indexation split by coupon

`FAMILIAS_CURVA` has four entries — IPCA+ sem/com cupom, Prefixado sem/com
cupom — because zero-coupon and coupon bonds do not lie on one curve in either
indexation. Five NTN-B maturities and two LTN/NTN-F maturities exist in **both**
forms, same date, different rates; `verificar.mjs` asserts that overlap still
exists for each pair, since it is the whole justification for splitting.

Separate frames (rather than two polylines in one) also give each family its own
Y axis, which is what makes a thin curve legible instead of squashed by the
other's amplitude. The prefixado curves are thin — three and five points — and
that is the accepted cost of not mixing two things the market prices apart.

**`TIPOS_REAL` and `TIPOS_PREFIXADA` are why the implied inflation survived
this.** `implicita` never reads `curvas`; it builds both combined curves itself.
The prefixado split would otherwise have been a silent kill: the old code did
`curvas.find(c => c.id === "prefixada")`, which stopped existing when that id
became two, and `undefined` would have emptied the whole implied-inflation
curve without an error. `verificar.mjs` now asserts the implícita spans more
terms than either prefixado curve alone, which can only be true if both fed it.

### One polyline per family

Within a frame that still mixes families, `separarFamilias()` splits every
series into two polylines before drawing. After the four-way split above no
frame does — but the mechanism stays, and the legend's shape entries appear only
when a frame actually holds both, because the check is made against the data
rather than the curve id.

The old single line was not merely imprecise, it was drawing an artefact. Five
NTN-B maturities (2032, 2035, 2040, 2045, 2050) exist in **both** forms — same
date, different rates — so at those terms the polyline jumped vertically at a
constant x and came back. That zigzag was the line stitching two curves
together, not the shape of the market. Seven such terms exist across the two
families today; `verificar.mjs` asserts at least one still does, because if that
ever stops being true the reason for the split has gone with it.

Split, both lines are smooth and the **gap between them** becomes the readable
quantity: on the long end the coupon bond yields a consistent ~0.07 p.p. more
(13.9y: 7.45% vs 7.37%; 18.7y: 7.44% vs 7.37%; 23.9y: 7.43% vs 7.36%).

Two details are load-bearing, both checked:

- **Markers come from the full point list, not from the groups.** A family with
  a single point draws no line — but its marker must still appear, or the bond
  vanishes from the chart entirely.
- **Every curve point carries `comCupom` as a boolean.** Without it the splitter
  silently lumps everything into one group and the stitching comes back with no
  visible failure.

Point shape encodes the family (filled = zero-coupon, ring = coupon) and size
encodes ⭐. The filled dot's radius is 2.6 against a 2px line: at the old
radius 2 the disc disappeared into the line it sat on. The implied-inflation
chart has no families — its points are derived from both sides and carry no
`comCupom` — so `separarFamilias` returns it untouched and the legend drops the
shape entries.

### The Curva tab folds its tables

The tab grew by accretion — four Treasury curves, implied inflation, then three
B3 futures curves — and reached **5,868px of scroll, seven iPhone screens**,
with three near-identical charts, nine chips and three tables, one of them 44
rows. Two changes took it to **2,198px**:

- **Each table sits directly under its own chart.** "Pontos da curva" used to
  render *after* the implied-inflation section, which has a chart and a table of
  its own — so the reader met a table 800px below a chart that was not its own.
  The B3 block stays last: it is another source with its own date and caveat,
  and must not read as covered by the explanations above it. (The long aviso
  that used to sit between them is gone — see **Explanatory text** below.)
- **The tables are `<details class="dobra">`, closed by default.** The chart is
  the reading; the table is the check. The summary **replaces** the section
  title rather than sitting beside it — a heading that does not click next to
  one that does teaches the wrong thing — and carries the row count, so the
  reader knows the size of what they are opening. Native `details`, like the
  Detalhe screen's "Fontes e método": keyboard-accessible, no JS. The marker is
  drawn in CSS because the native one is shaped differently per browser and sits
  misaligned against a small-caps line in Safari.

Two more followed, and one of them uncovered a defect well beyond the tab:

- **The axis selector is not a chip.** The chips pick *which curve*; the axis
  picks *with which ruler*, and as an identical chip it left two buttons lit at
  once in what looked like one block. It is a two-position segment with a
  label, **inside the chart card**, because it is a property of that drawing
  and not of the section. Since 11/2026 the family filters above it use the
  same segment design (see **Selectors and chips** below), so what separates
  the two is placement, not shape: the axis is the compact one inside the card.
- **Duration only exists as a distinct quantity when there is a coupon.** In a
  zero-coupon frame duration *is* the term, so the table printed `2,5 a | 2,5 a`
  on every row and "Por duration" drew the same chart as "Por prazo". Both the
  column and the axis selector now appear only where they say something: with
  coupons the same row reads `3,8 a | 3,4 a`. The chosen axis is kept in state
  but a `eixoEfetivo` decides what is drawn, so switching from a coupon family
  to a zero-coupon one cannot strand the reader on an axis they can no longer
  change.

**`.chip` was two classes wearing one name, and the collision was silent.** The
selection *button* (`.chip`, line ~170) and the Painel's variation *pill*
(`Chip.jsx`, line ~236) both claimed it, and the pill's rule — coming later —
overrode the button's radius, padding and height. Measured on the Curva tab:
`border-radius` 6px instead of 999px, and a **25px touch target against the 44px
minimum**, on the main controls of the screen. Only the lit state survived,
because `[aria-pressed="true"]` outranks a bare `.chip`. The pill is now
`.pilula`; it is a `span` that informs, never a control anyone taps, so the two
were never the same thing. Measured after: 44px and 999px.

### Selectors and chips: two questions are not six options

The family filters were flat chip lists — six on Títulos (todas, IPCA+, IPCA+
juros, Prefixado, Prefixado juros, Selic), four on Curva — wrapping onto two
lines, each a 44px bordered capsule around 12px text, the active one a solid
blue block. Those options answer **two questions**: which indexation, and
coupon or not. They are now two `Seletor` segments, "Índice" and "Cupom"
(`components/Seletor.jsx`), and the Curva axis uses the same component in its
`compacto` form. The B3 block's three curves use it too, as a single "Curva"
question — with short labels (`Pré (DI)`, `Dólar (FRC)`, `IPCA (DAP)`) that
travel on the payload as `curto`, because "Cupom de IPCA (juro real)" does not
fit a third of a segment at 360px. The full `nome` stays on the chart and in
the ⓘ.

- **The answers are read from the ids**, not from a parallel table:
  `ipca`/`ipca-juros`/… on Títulos, `ipca-sem-cupom`/`pre-com-cupom`/… on
  Curva. Rename a category or curve id and the filter follows — or breaks
  visibly.
- **The LFT counts as "sem cupom"**, which is what it is. So on Títulos "Com"
  is *disabled* when Selic is chosen (no LFT pays a coupon), and choosing Selic
  while "Com" is set resets the coupon to "Todos" instead of showing an empty
  list for a combination that does not exist. On Curva an option is disabled
  when its combination has no points, and a change that lands on an empty one
  falls back to the other coupon form of the same indexation.
- **Disabled, never hidden.** The piece keeps its width and order — position is
  how an option is found without reading it.
- **`aria-pressed` buttons, not a radiogroup.** A radiogroup promises arrow-key
  navigation; this does not implement it, and promising it would be worse.

**Chips stay for the list that does not fit one segment**: the Calculadora's
six rate moves. They were restyled at the same time — 32px
visible, borderless on `--surface-2`, the active one a blue tint
(`color-mix` of `--accent`) instead of a solid block, which also removed a
hard-coded text hex. Same font weight in both states, so tapping does not
change a chip's width and shove its neighbours.

**The 44px touch target is kept invisibly**, and that is the part easy to
break: a `::after` extends each chip and each segment button above and
below — the chip's inset is −7px, not −6: an inset is measured from the
*padding* box and the chip has a 1px border, so −6 gave 42px, which a test
tapping 4px outside the edge could not see. Two more things defeat it
silently, both hit during the build:
`overflow: hidden` on the button clips its own `::after` (the ellipsis for
narrow screens therefore lives on an inner `.seletor-texto` span), and rows
closer than 12px make two targets overlap — hence `.chips`' 12px row gap and
the 12px between stacked segments. Measured at 390 and 360px: every button
hit-tests 4px outside its visible edge, and no label is cut ("Prefixado" did
not fit at 360px until the label column went from 56px to 48px).

### Explanatory text: one line on screen, the rest behind an ⓘ

The app's explanations are important and were crowding the screens. Measured
by height at 390px: Curva 40%, Alertas 40%, Mercado 36% (one 2,067-character
note at the bottom explaining four tables, far from all of them), Calculadora
33%. The rule now, applied to Mercado, the footer, Curva, Calculadora and Alertas:

- **Stays on screen, in one line:** a caveat that changes how a number is read
  ("Não é previsão de inflação" on the implied inflation; "retorno acumulado,
  não a variação da taxa" on the rates row), a status line (dates, "começa em
  01/12, não hoje"), and the legal notice. Two more by the same test: the
  Calculadora's "brutos de imposto de renda e de taxa de custódia" (income tax
  takes 15–22.5% of the gain the card shows) and the Alertas' "sem
  notificação" (someone creating an alert expects to be told, and learning
  otherwise inside an ⓘ is too late).
- **Goes behind the ⓘ:** method, definitions and the reasons for each choice.
- **The ⓘ always sits next to what it explains** — on the section title's
  line, beside the control it is about (the duration ⓘ lives in the axis
  selector's row and disappears with it), or at the end of the status line it
  expands. Several per screen is fine; one far from its context is not, because
  it makes the reader study the explanation without seeing the thing explained.
  This placement rule is the owner's.

`components/Explica.jsx` is the one component: a drawn icon (not the "ⓘ"
character, which each platform draws differently) with a 44px target and
negative margins so a 19px title line does not grow, opening a
`role="dialog"` sheet. Focus moves to "Fechar" on open and back to the ⓘ on
close; Esc and a tap on the backdrop close it. **The sheet renders through a
portal on `<body>`**: rendered in place it inherited its container's style, and
inside a `.section-title` the whole body came out in spaced capitals. The
"Mais" sheet in `Tabs.jsx` was not reused because its CSS only exists below
719px and it does not manage focus.

**Numbers in an ⓘ come from the payload, not from copy.** The term floor is
`prazoMinimo` on `getCurva`, the futures conventions are each curve's
`convencao`, and the dirty DDI rate is the vertex's own `taxaSuja` — a figure
typed into a sentence keeps saying it after the code changes.

The footer is now one sentence of notice, "Fontes ⓘ" and the last collection.
The full server `AVISO` still travels on every payload and still feeds the
Detalhe screen's "Fontes e método"; what went is its second copy inline on
Mercado and Curva, which repeated the footer on the same screen. The business
days/252 sentence it carried now lives in the ⓘ next to term and duration.

### The legend draws the real line

`CurvaLegenda` (in `CurvaChart.jsx`) renders **from the same `series` array the
chart draws**, reusing the exported `TRACEJADO` constant, so a swatch cannot
drift from its line. It used to be three hand-written `<span><i>` swatches in
`Curva.jsx`: solid 14×3px rectangles differing only in colour, which meant the
one-year-ago line was **dashed in the chart and solid in the legend** — on a
phone, `--muted` versus `--accent-2` in a 14px bar is not a distinction anyone
can make. Each series therefore carries a `rotulo`; add a curve and its legend
entry comes with it.

The ⭐ marker is in the legend too (a bigger dot **on** today's line, which is
exactly how it renders), and only when a point on screen actually has it —
explaining an absent marker is noise.

**The dash pattern is NOT shared, and that is the point.** A round linecap
extends every dash by `strokeWidth/2` at each end, so it eats a whole
`strokeWidth` out of the declared gap. The chart draws at 1.4px, where `"4 3"`
leaves a 1.6px gap you can see; the legend draws thicker (2.4px) so it reads on
a phone, and the same `"4 3"` left **0.6px** — a solid bar to the naked eye, the
very defect the legend rewrite was meant to fix. So the legend uses a butt cap,
where the declared gap *is* the visible gap, and `TRACEJADO_LEGENDA = "6 5"`,
which divides the 28px swatch into exactly three full dashes.

`verificar.mjs` computes the **visible** gap on both sides
(`vão = gap − strokeWidth` for a round cap, `gap` for a butt cap) and requires
≥ 1.5px, plus a swatch wide enough for ≥ 2.5 dashes. Don't "unify" the two
constants — that is exactly the regression the check exists for. It also asserts
no `className="legenda"` is left in `Curva.jsx` and that every series entry
carries a `rotulo`.

### Implied inflation (`implicita`)

Derived from the two curves, never fetched: `(1+nominal)/(1+real) − 1`, the
Fisher relation and **not** the subtraction — at 14.33% nominal against 7.57%
real, subtracting gives 6.76% and the right answer is 6.29%, and that number is
the one deciding between IPCA+ and Prefixado.

LTN/NTN-F mature on 01/01 and NTN-B on 15/05 or 15/08, so no pair lines up: the
real curve is **interpolated** at each nominal point's term, and only inside the
observed range — `interporTaxa()` returns `null` rather than extrapolating.
Nominal points sharing a term are averaged first, so the derived curve doesn't
inherit the sawtooth of mixing two instruments.

It is **not an inflation forecast** — it carries an inflation risk premium and a
liquidity difference, so it sits above true expectations. The UI says so; keep
it saying so.

### The Detalhe screen reads, the others glance

`GraficoTaxa.jsx` is the detail chart and it is **not** `AreaChart`: that one
draws with `preserveAspectRatio="none"` and is `aria-hidden`, which makes it a
shape, not something you read — any text inside it stretches with the viewport.
The detail chart keeps its ratio, carries an `aria-label` with the figures, and
adds the three things the bare line could not answer: **rate labels** on the
left, **dates** below, and the period's **average** as a dashed line, which is
the reference that makes "expensive or cheap" mean something. Date labels
switch from `dd/mm` to `mm/aa` past ~180 days on screen, since three identical
months on a five-year chart say nothing. The dashed average uses a **butt**
linecap for the reason the Curva legend documents: a round cap eats the gap and
the dashes close into a solid line.

**Both charts are drawn in real pixels** (`src/larguraMedida.js`). They used to
draw into a fixed 366-unit frame that was stretched to the screen, and
everything inside stretched with it. Measured 2026-11-09 on this chart: at
1280px the axis labels came out at ~29px and the line 6px thick, in a 600px
tall frame; at 390px the same labels, declared as 9, rendered at ~8px. The
number in the code was the size of nothing. `useLarguraMedida` measures the
SVG's own width (ResizeObserver) and the viewBox takes that size, so one unit
is one pixel on any screen. The hook's default covers the first paint and
jsdom, which neither computes layout nor implements ResizeObserver — the same
kind of guard as `useTelaLarga`. `.curva` therefore has `height: auto`: with a
fixed CSS height, a chart requested at 170 was letterboxed inside 220.

The word "média" **looks for free space**: six positions along the dashed
line, above or below it, choosing where the series passes farthest (ties go to
the right). Always-right put it where the series ends, and today's rate is
usually near the average; left-or-right was not enough either, since on the
IPCA+ 2029 the series crosses the average at both ends. It is painted after
the line with a background-coloured outline, so a crossing passes underneath.

The screen now opens with the bond's **name** as its `<h1>`. It used to open
straight on the rate and never said which bond it was — only the maturity
date, three lines down.

**Under the three stat cells sits where today's rate falls in the window**:
"acima da de 76% dos dias do período", with a dot on a rail. Minimum, average
and maximum give the edges; this says whether today is an extreme or an
ordinary day — 7.87% against an average of 7.56% does not reveal that only a
quarter of the days paid more. Four decisions in it:

- **It is a rank, not a position between min and max** (`percentilDoUltimo` in
  `server/util.js`): one panic day stretches the range and would push every
  other day into a corner.
- **Today is out of the denominator and ties do not count as below**, so the
  period's maximum reads 100 and the sentence "above X% of the days" stays
  literally true.
- **Below `MIN_PONTOS_PERCENTIL` (15) it is `null` and the block is absent.**
  Fifteen, not twenty, because the 1M window holds about 18 points once the
  collection lag is taken off.
- **The ⓘ carries the two caveats that matter**: it says nothing about where
  the rate goes next, and the bond is not the same bond it was a year ago — it
  shortens every day, so part of the distance to the past is the term
  shrinking, not the market moving.

**`MAX` was showing one year, since the screen existed.** `TF_DIAS.MAX` is
`null` on purpose ("no cut"), and `TF_DIAS[tf] ?? TF_DIAS["1A"]` read that
`null` as an unknown period. Nobody noticed because a year of chart does not
look wrong — it surfaced only when the percentile printed the same figure for
1A and MAX on a bond with 1,957 points. The lookup is `tf in TF_DIAS` now, and
`verificar.mjs` asserts MAX returns the whole series.

The disclaimer there is folded into a `<details>` labelled "Fontes e método",
and `App.jsx` drops its own footer while a slug is open — otherwise the same
sentence appears twice on one screen, once folded and once in full right below.

### Three windows, and the coupon in the middle

Every bond carries `variacoes` — rate (p.p.) and price (%) over **1 day, 1 week
and 1 month** (`variacoesDoTitulo` in `server/util.js`). The Painel has one
"Período" selector for all cards, not one per card: the reading of that list
is comparing bonds with each other, which only holds with all of them on the
same window. The choice lives in `App` (the Painel unmounts on every tab
switch) and travels to Detalhe, so the chips there repeat the card's numbers
and say which period they are ("variação em 1 mês"). `ChipsDeVariacao` in
`Chip.jsx` is the one component for both.

- **1 day is the last point against the previous one**, never "24 hours ago" —
  the same rule as the Mercado grid, for the same Monday.
- **The base is the last price at or before the target date**, but no more than
  10 days before it. Without that ceiling a bond that spent months out of offer
  would have "1 week" measured against the last price before the gap.
- **A window the series cannot reach is `null`**, rendered "—".
- `taxaVarPP` / `puVarPct` are still on the item and are **the 1D window**,
  not a second formula (`verificar.mjs` checks they are equal).

**The price does not cross a coupon.** On the day a coupon leaves the price,
the PU drops by its value — 3% on an NTN-B, 5% on an NTN-F — with nobody having
lost anything. Until 11/2026 the app showed that in red: "preço −5,23%" on
30/06/2026 for the Prefixado com juros 2031. Adding the coupon back would need
that day's VNA, which the Treasury file does not carry; so in a window with a
coupon the price is `null`, the coupon date travels as `cupom`, and the chip
reads "— cupom". The rate crosses the coupon unharmed.

**The drop happens on the last price day BEFORE the coupon date, not on it**
(`dataExCupom`): 14/08 for the 15/08 coupon, 14/05 for 15/05 (a Friday, a
business day), 30/12 for 01/01. It is D+1 settlement — a buyer on the eve no
longer receives that coupon. "Price day" is a business day other than 24/12 and
31/12: both are business days in the holiday calendar, and in the whole history
(2019 on) neither has a single published price. `verificar.mjs` checks the rule
**against reality**, not against itself: for each of the ~200 coupon payments
the history reaches, the part of the PU move that the rate change does *not*
explain must sit exactly on the computed ex-date. That subtraction matters —
on 10/11/2022 the market fell more than a coupon, four days before one.

### The bond math lives in `server/util.js`

This is the part where a bug means the app lies about risk, so it is checked by
identities rather than fixtures:

- `CUPOM_SEMESTRAL_NTNB = (1.06)^(1/2) − 1` ≈ 2.9563% — the NTN-B pays 6% a.a.
  in two compounded instalments, **not** 3% linear.
- `fluxosNTNB()` walks back from maturity in 6-month steps, which is what
  produces the real coupon dates (15/02 & 15/08, or 15/05 & 15/11).
- `calcularDuration()` returns Macaulay, modified, convexity and the ±1 p.p.
  price effect (`−D_mod·Δy + ½·C·Δy²`), and the same expansion at **±2 p.p.**
  (`variacaoPor2pp` / `variacaoMenos2pp`), which the Detalhe screen shows as a
  four-cell scenario row. Two p.p. is deliberately **not** twice one p.p.:
  convexity enters squared, so the rise hurts less and the fall gains more than
  doubling would say. Never double the ±1 figure in a component —
  `verificar.mjs` asserts both inequalities, because the doubled number stays
  plausible (−10,5% against the true −10,2%) and would never look wrong.

  `getItem` in `datalayer.js` copies the duration object **field by field**
  (`fluxos` must not ride along on a payload carrying dozens of maturities), so
  a new scenario has to be listed there too. That omission is exactly how the
  ±2 p.p. cells first reached the screen as "—".

`verificar.mjs` asserts the invariants that must always hold: zero-coupon
duration **equals** the term; a coupon bond's is strictly shorter; modified =
Macaulay/(1+y); −1 p.p. gains more than +1 p.p. loses (convexity); a par bond
prices near 100; and missing rate → `null`, never 0.

**Convention: business days/252**, which is how the Treasury and ANBIMA price
all three families. `anosUteisEntre()` is the one count — cashflow
discounting, duration, the curve's term axis and the term shown on screen. It
is named for its convention on purpose: this was calendar days/365 until
10/2026 and nothing on screen said so.

Keeping one convention is a decision, not an oversight. Discounting in
business days while displaying a calendar term would leave Detalhe saying
"duration de 7,2 a contra um prazo de 8,5 a" with the two measured
differently — 0.8% apart in the one sentence that exists to compare them.

`server/feriados.js` holds the calendar: eight fixed national holidays plus the
four that derive from Easter (carnival Monday and Tuesday, Good Friday, Corpus
Christi) via the Meeus/Jones/Butcher computus. **A rule, not a list** — the
longest maturity on screen is 2060, and a hand-kept list would expire decades
before the bonds. A holiday created by new law (20/11 became national only in
2024) is one line in `FIXOS`; state and municipal holidays are out, as they are
for ANBIMA too. The counting boundary is `(início, fim]`: counting from D+1
leaves a constant +0.048% error, which is exactly `(1+i)^(1/252)`.

**The count starts at settlement, and that only differs around 24/12 and
31/12** (`inicioDaContagem` in `server/feriados.js`, used by
`anosUteisEntre`). Both days are business days in the calendar — ANBIMA does
not list them, and B3 counts them in the DI1 — but the Tesouro Direto does not
settle on them. So on the price date just before one (23/12, 30/12, or a
Friday before a Monday 24/12) settlement jumps past it and the Treasury's term
is **one business day shorter** than `(data, vencimento]`. Found on
25/12/2026, when the LTN check went red on the 23/12 prices: across the whole
history since 07/2024, the only price dates whose LTN PU missed by more than
0.01% were 23/12 and 30/12 of 2024, 2025 and 2026, all by ~0.05% — one
business day. Two rules came out of the measurement:

- **Only the starting end moves.** Future 24/12s and 31/12s still count in the
  middle of the term; if they did not, every long LTN would miss by several
  days on every date, and the check shows it does not.
- **The shift never takes a term to zero.** On 30/12 the LTN maturing on 01/01
  would have 0 business days from 31/12; the published PU says 1 (measured
  30/12/2024 and 30/12/2025). `anosUteisEntre` falls back to the unshifted
  count there.

`paradoEm12Meses` reinvests coupons up to the settlement at the end of the
year for the same reason, so carry is settlement to settlement on both legs.
`verificar.mjs` checks the rule on fixed dates and reconstructs every LTN PU in
the history since 07/2024 (3,311 on 25/12/2026, worst 0.0025%). Before 07/2024
many dates miss by a day or two in the *other* direction: the Treasury then
counted future 20/11s as business days, since that holiday only became national
in 2024. That era is left alone.

**`diasUteis` counts cumulatively, not day by day, and that is a performance
decision with a measured reason.** Walking the interval looks cheap until you
see who calls it: a coupon bond's duration counts **once per cash flow**, and an
NTN-B 2060 has 68 of them, each walking up to ~12,000 days. Measured 26/10/2026:
329 ms for that one bond's duration, 1.1 s for a pass over the live bonds, and
`getCurva` does that pass for 4 families × 3 dates — **7.6 s of CPU to return
17 KB**, on the endpoint the wide-screen Painel requests on open. Now each year
is counted once and the count to any date is (business days of prior years) +
(1 January to that date); the difference of two such counts is exactly
`(início, fim]`, the same boundary. The calendar is immutable, so the caches
live for the whole process and never invalidate. Result: `getCurva` 7.982 ms →
72 ms warm, `getTitulos` 2.563 ms → 36 ms, `npm run verificar` 39 s → 5 s.

The day-by-day walk is still the **definition** of what is being counted, so
`verificar.mjs` keeps it and compares the two over 600 seeded-random intervals
between 2002 and 2065 plus six hand-picked edges (year boundary, leap day,
carnival, and 20/11 on both sides of the year it became national). The seed is
fixed so a red CI reproduces.

**Why 365 lasted so long, and the check that now prevents it.** Every other
assertion in `verificar.mjs` is an internal identity — zero-coupon duration
equals the term, modified = Macaulay/(1+y) — and those stay green under *any*
convention, because both sides count the same way. Nothing compared the maths
to reality. The LTN is the clean test: no coupon, face of exactly R$ 1,000, so
the published PU must come back out of the published rate. Two measurements,
because they separate two faults: the calendar alone (`diasUteis`), then the
app's own `precoPor100`. Both open → a wrong holiday. Only the second → the
app's convention. Tolerance 0.01%; measured 0.0009% on 252 against 0.5044%
on 365.

The old approximation was honest about duration (≤ 0.12 p.p. in the worst live
case) and silent about where it actually cost: the Calculadora's terminal value
ran up to **1.08% high** on the IPCA+ 2050, always upward. If you touch the
convention, update this section, the README caveat and the `convencao`
strings in `ponte.js` — external consumers read those.

### The B3 futures curves (`providers/b3.js`)

Two curves from one free file, and **they do not share a convention**:

| | count | shape |
|---|---|---|
| DI1 — pre-fixed BRL curve | business days/252 | exponential, `PU = 100000/(1+i)^(du/252)` |
| DDI and FRC — FX coupon, USD | calendar days/360 | **linear**, `PU = 100000/(1+c·n/360)` |

Both verified against B3's own settlement prices on 2026-10-23: DI1F27 at
13.468% over 47 business days gives 97,671.4 against 97,671.01 published;
DDIF27 at 9.216% over 73 calendar days gives 98,165.46 against 98,165.48. Each
closes to the cent **in its own convention**. Swapping them produces a
plausible wrong number — the same failure mode that moved the whole repo to
business days in 10/2026.

**The USD curve is built from FRC, never from DDI.** The DDI gives the *dirty*
coupon: its PU is denominated against the **previous** business day's PTAX, so
the rate carries the FX move that already happened. At the short vertex this is
devastating — measured the same day, DDIX26 (11 days) printed **29.032%** while
the FRC for the same window printed **5.38%**. Twenty-three percentage points
of dirt.

The FRC is the forward rate between the first open DDI and each maturity — what
the local market calls *cupom limpo*. **It is not an instrument**: it is how the
DDI is traded (buy the short, sell the long), which is why it has a rate and no
settlement price. Confirmed by B3's own numbers, to 0.0001% across six
maturities:

```
(1 + c_long·n_long/360) = (1 + c_short·n_short/360) · (1 + f·Δn/360)
```

**The USD curve therefore starts at the first open maturity, not at D0**, and
the screen has to say so. Anchoring at today means cleaning the stub, which
needs the spot rate, which comes from `spot = DOL − casado` — and **the casado
is not in any free public source**. Measured, so it need not be re-derived: it
does not appear in B3's consolidated file (it is structured operation CSD2 with
spot leg USDP0002, and leaves no open position), and B3's Reference Rates page
sits behind a Cloudflare challenge. PTAX does not substitute: it is an average,
not the closing spot. The short vertex stays **out of the plotted curve** for
the same reason — 29% next to 5.4% is yesterday's PTAX, not the market — but
travels on the payload marked `cupomSujo`, because the screen needs it to
explain where the curve begins.

**The FRC rolls every month, and the anchor is a calendar rule, not a guess.**
B3's published methodology (Manual de Apreçamento de Futuros, FRC section):
*from the penultimate trading day of the first DDI maturity, the short leg is
generated on the second DDI maturity.* The DDI matures on the first business
day of the month and trades until the previous business day, so the penultimate
trading day is the second business day before maturity — which is the
`diasUteis(ref, venc) <= 2` in `ancoraDoCupom`, the one place both `curvaCupom`
and `erroDoBootstrap` get the anchor from.

Measured, with DDIX26 maturing 2026-11-03 (02/11 being Finados):

| date | business days to maturity | anchor | identity closes at |
|---|---|---|---|
| 23/10 | 6 | DDIX26 (first) | 0.0025% |
| 30/10 | 1 | DDIZ26 (second) | 0.0029% |

With the wrong anchor on 30/10 it opens **0.7215%**. That is what froze the
futures history between 29 and 31/10/2026: 29/10 was the penultimate trading
day, the code stayed on the dying vertex, the write gate refused, and the job
went green three days running.

A liquidity proxy ("the first DDI that actually traded") reproduces both dates
and was measured to do so — but it is a proxy: on a thin session a live vertex
shows zero trades and the anchor jumps without the contract having rolled. The
published rule is deterministic and does not depend on volume.

**An extreme rate on the short DDI is normal, not a defect.** It is the *dirty*
coupon: the PU is denominated against the previous business day's PTAX, so the
whole day's FX move lands on whatever term remains. Short term plus a big FX
move makes the rate explode — DDIX26 printed **−73.164%** on 30/10/2026 with
the dollar going from 5.04 to 5.42 in days. Nothing in this repo may treat that
as an error; the vertex is excluded from the plotted curve because it is dirty,
not because the number looks wrong.

**One gate per curve, never one for the file.** The bootstrap identity validates
the FX coupon and nothing else; the implied face validates DAP and nothing else;
DI1 depends on neither. The collector therefore drops only the curve that failed
and writes the rest — refusing the whole file threw away 44 good DI1 vertices
and 21 good DAP ones for three days. And a futures history that stops moving
stops being silent: when the newest date in `dados/futuros.json` falls more than
`LIMITE_DIAS_FONTE_FORA` **trading sessions** behind the newest session B3
can already have published (`pregoesAtrasados` in `providers/b3.js`), the
collector exits 1 **at the very end**,
after the Treasury half has been written — charging it earlier would be one
source knocking out the other, the exact defect being fixed.

**That alarm never fired until 11/2026, and the reason is worth knowing.**
`LIMITE_DIAS_FONTE_FORA` was declared in the Treasury section, *below* the
futures check that reads it. Reading a `const` before its line throws a
ReferenceError — and the read sat inside a `try/catch` that swallowed it as
"before the first collection". So `futurosParado` was always `null`. It was
found on 18/11/2026 with the futures history frozen on 12/11 (B3 answering
HTTP 400 for `InstrumentsConsolidatedFile`) and six green runs. The constant
now sits at the top of the collector, and `verificar.mjs` checks that every
`LIMITE_*` is declared before its first use.

**The legacy portal is dead; do not go back to it.** `TxRef1.asp` returns 404,
`lum-ajustes-do-pregao` redirects or returns an empty body, and
`SistemaPregao_excel1.asp` either hangs or lands on `Erro.asp`. The live path is
UP2DATA, in **two steps**: `requestname?fileName=X&date=AAAA-MM-DD` returns a
token, and only the token downloads the file. A first step answering 200 proves
nothing. `TradeInformationConsolidatedFile` (~5 MB) carries `AdjstdQt` (price)
and `AdjstdQtTax` (rate); `InstrumentsConsolidatedFile` (~19 MB) carries
`XprtnDt`, without which there is no x axis. Both open with a stray
`Status do Arquivo: Final` line **before** the header, so the header is found by
searching for `RptDt`, never by line number.

**This is collector work, not request-time.** 5 MB plus 19 MB cannot be
downloaded per request — the same division of labour as the Treasury CSV. And
**the B3 section runs before the Treasury one**: the collector exits early and
green when the Treasury is unreachable, which is right for that source, but
with B3 further down a Treasury outage silently cost a day of futures history
from a source that was up. Two sources, two destinations, two failures.
`verificar.mjs` pins that order.

Writing `dados/futuros.json` is **conditional on the bootstrap identity**: if it
opens beyond 1e-4 (measured 1e-6, a hundredfold margin), a convention changed at
B3 — the file arrived and was not understood, and writing over good data is
worse than not writing.

#### B3 stopped publishing the registry on 13/11/2026 (probe rounds 8 and 9)

From the session of **13/11/2026** every request for an
`InstrumentsConsolidatedFile` token answered **HTTP 400**, and
`dados/futuros.json` froze at 12/11 for three weeks. The collector logged only
`B3 FALHA` and stayed green (the "futures stopped" alarm was itself broken
then — see the review fixes). On 14–16/11 it still wrote 12/11, because the
one-day fallback in `lerFuturos` asked for 13/11, got the 400, and stepped
back. From 17/11 both the date asked and the fallback were ≥ 13/11.

**Root cause, measured on the runner on 04/12/2026, not inferred:**
`scripts/sonda-b3-cadastro.mjs` (rounds 8 to 8j; read-only, kept as the
record) read B3's own UP2DATA catalogue. The site's code exposes it:
`api/channels?page=&size=` lists one channel, `Web`, and the subchannel
`Consolidated` (`cc188e40-…`) is ours. Its publications are
`channels/<c>/subchannels/<s>/publications?from=&to=`.

| date | files published in Web › Consolidated |
|---|---|
| up to 12/11 | 5 — Trade, TradeAfterHours, **Instruments**, DerivativesOpenPosition, MarginScenarioLiquidAssets |
| 13/11 onwards | 4 — the same **minus Instruments**, with no new name in its place |

The table API agrees by a second route:
`tabelas/table/InstrumentsConsolidated/<date>/1` returns `pageCount 0` for
03/12 and 4,499 pages for 12/11. So the 400 is UP2DATA saying "no such file
for that date" — the same answer it gave for the seven open-interest names
in round 5. Our request did not change, and it is the request B3's own site
builds (`useRecaptcha: false`). The last registry published is stamped
12/11 08:38 and its first line reads `Status do Arquivo: Parcial`, not
`Final`. It still holds all 150 DI1/DDI/FRC/DAP contracts with a maturity.

**A trap the probe walked into first, so nobody repeats it:**
`date=03/12/2026` (DD/MM) gets a **200** where ISO gets a 400. It looks like
a date-format change, and it is not. The server is ASP.NET with the
invariant culture, so `03/12/2026` is **12 March**: the downloaded file's
`RptDt` was 2026-03-12. `27/11/2026` fails validation outright, and MM/DD
for any date from 13/11 gives the same 400. **Trust a 200 from UP2DATA only
after reading `RptDt` inside the file.** (Two more measured facts:
`TradeInformationConsolidatedFile` still accepts ISO and is unaffected, and
old files stay downloadable for months — the March registry still downloads.)

**A maturity is a term of the contract, not data of the day**: DI1F27
matures on 2027-01-04 in every registry that lists it. That is what lets a
maturity come from another source, or another day, without changing the
number. It is never derived from the ticker's month letter.

**B3 still publishes the same registry every day, through another channel
(probe round 9, 05/12/2026).** It is the "Cadastro de instrumentos
BVBG.028.02" in b3.com.br's *Pesquisa por Pregão*. It is a zip
(`pesquisapregao/download?filelist=IN<AAMMDD>.zip,`) holding another zip, and
inside that two XML files of about 400 MB each. Each instrument is an
`<InstrmInf>` block whose single child depends on its type: DI1, DDI and DAP
are `<FutrCtrctsInf>`, and **FRC is `<StrtgyInf>`**. That fits what FRC is:
a strategy (buy the short DDI, sell the long one), not an instrument. In both,
`<XprtnDt>` comes *before* `<TckrSymb>`. Measured with the provider's own
`lerBVBG`:

| BVBG.028 of | DI1/DDI/FRC/DAP read | against the UP2DATA registry of 12/11 | traded contracts covered |
|---|---|---|---|
| 12/11 | 150 | **150 equal, 0 different**, none missing | — |
| 04/12 | 146 | 146 equal, 0 different | **145/145** |

Two mistakes made on the way, so nobody repeats them:
- **Positional reading is wrong.** "The date after the ticker" got 52
  contracts wrong, because the date comes first.
- **Reading only `<FutrCtrctsInf>` misses FRC.** The first dry-run with BVBG
  left all 41 FRC contracts without a maturity. The red-job alarm below
  caught it, and the fix reads the whole `<InstrmInf>` block.

The download address is the page's own `filelist` mechanism. What proves the
file is the right one is its content, not the 200: every instrument carries
`<RptDtAndTm><Dt>`, and `lerBVBG` **rejects** a file whose date is not the one
requested. It also rejects a ticker that appears with two different
maturities. **A refusal says what arrived** (`descreverZip`): every entry,
nested zips included, with sizes, and the start of any small non-XML file.
On 06/12/2026 at 01:45 UTC the 04/12 file came back twice as a "zip sem XML"
with no further detail, while the same file had arrived whole at 19:22 the
day before. The fallback to the 12/11 registry kept the data right. The XML is streamed, block by block (`entradasDoZip`,
`textoDaEntrada`, `vencimentosDoBVBG`; zip read with `node:zlib`, no
dependency). 400 MB does not fit comfortably in one V8 string. On the runner
one day took 6 to 29 seconds.

**Where the maturity comes from, in order (`cadastroDoDia`):**

1. **UP2DATA registry for the trade date.** If B3 publishes it again,
   everything is back on the original path with no code change.
2. **BVBG.028 for the trade date**: same maturities, still daily, and it
   covers a contract listed yesterday. Tried **twice**: in the dry-run of
   05/12 b3.com.br took longer than 120 s on the same file that had arrived
   in 6 to 29 s an hour earlier.
3. **The newest UP2DATA registry** (`cadastroMaisRecente`). This is the last
   resort. It steps back one business day **only on a 400**, up to
   `RECUO_MAX_CADASTRO` (130 business days), and any other error propagates.
   It is correct for every contract that existed when that registry was
   published, and blind to anything listed later.

Each fall from one source to the next is a `B3 ATENÇÃO` line in the log, and
the log always states which source and date it used. The trades file is
always the trade date's own. The dry-run on 04/12, with the maturities from
that day's BVBG.028, logged 42 DI1, 41 FRC and 20 DAP vertices, bootstrap at
0.00230% and DAP face at 0.00002% (100,000).

**A traded contract with no known maturity turns the job red.** That was
the owner's decision on 05/12/2026: it is an important event and must not go
unnoticed, and a warning in a green job's log is exactly what nobody reads.
`extrairContratos` returns such contracts in `semVencimento`. That list covers
curve assets only, because DOL is read but never plotted. The contracts stay
off the curve (no maturity, no point). The collector prints
`B3 VENCIMENTO DESCONHECIDO: …` and sets `process.exitCode = 1` **without
exiting**, so the Treasury collection below still runs and writes. The rest
of the futures data is still written too. It applies in `--dry-run` as well,
because that is where new code meets the real file. For the same reason, the
Treasury-outage exit is `process.exit()` with no argument: an explicit
`exit(0)` would erase this alarm on exactly the day the Treasury is down.
`verificar.mjs` checks all of this.

**The "futures stopped" alarm counts sessions, not calendar days.** The
review fix of 18/11 made the alarm reachable for the first time, and that
exposed its unit. A session's file appears only after the close, so on a
Monday the newest possible data is Friday's. At the 11:23 UTC run that is
3.5 calendar days, and with a limit of 3 the job would have gone red every
Monday, and on the Tuesday after a Monday holiday. Measured in sessions
behind the last publishable one, Monday-with-Friday is 0. The 13/11 freeze
would have fired at the 4th missed session (15 by 05/12). `verificar.mjs`
covers Monday, the Friday holiday and the real freeze.

**Backfilling a gap: `preencher_futuros`.** The collector reads only the
latest session, so the sessions from 13/11 to 03/12/2026 would have stayed
missing for good. The collector workflow's run-now button now takes
`preencher_futuros` (`AAAA-MM-DD` or `AAAA-MM-DD:AAAA-MM-DD`). That becomes
`PREENCHER_FUTUROS`, and `diasParaPreencher` turns it into the business days
of the range, both ends included. A malformed request, a reversed range or
more than 60 sessions is refused, never reinterpreted. Each day goes through
`fundirLeitura`, the same checks as the daily read (bootstrap, DAP face,
unknown maturity), with a single attempt so a missing day is never silently
replaced by the day before. One failing day doesn't stop the others, and any
failure turns the job red. The backfill runs **before** the day's read, and
`montarFuturos` never moves `ultimaColeta` backwards. Writing several days
in one run also exposed a shallow copy in `montarFuturos` that changed the
previous file object in memory; it now copies each contract. A dry-run of
the 13/11–03/12 gap passed all 14 sessions (bootstrap 0.0016–0.0028%, DAP
face ≤ 0.00008%). **30/11 has no DAP**: B3's trades file for that day carries
no DAP rate. If it carried rates without maturities, the unknown-maturity
alarm would have fired. So that day has DI1 and FRC only.

**Rejected substitute: `DerivativesOpenPositionFile`.** It is still published
daily, but it carries only `XprtnCd` (`F27`), not `XprtnDt`. In the 12/11
registry every FRC has the same maturity as the DDI of the same code (43/43).
That is recorded here as a measurement and **not** used.

**Why B3 stopped: not found.** The only related notices are **CE 035/2026-VNC**
(23/06/2026: optional fields added to the BVBG.028, "a partir do terceiro
trimestre de 2026", "sem qualquer interrupção de serviço") and its errata
**CE 052/2026-VNC** (15/09/2026: two tag names corrected). Neither mentions
UP2DATA, `InstrumentsConsolidatedFile` or discontinuing anything. B3's
"Próximas entregas" page (clientes.b3.com.br) dates that change **30/Out/26**.
Yet none of the new tags (`CtdyStartDt`, `StdLotQty`, `DaysToRed`,
`Artl3Ind`, …) appears in any BVBG.028 from 10/11 to 04/12, and the schema
stays `urn:bvmf.052.01.xsd`. Nothing visible changed there around 13/11.
Whether the UP2DATA copy will return is unknown. The source order above
picks it up by itself if it does.

If the alarm fires, read the `B3 ATENÇÃO` lines above it to see which source
fell through. To investigate, re-run `scripts/sonda-b3-vencimentos.mjs`
(`.github/workflows/sonda-b3.yml`, on a `futuros/**` branch). Section 1 lists
what UP2DATA publishes, and section 4 runs `lerBVBG` against the registry.

#### What else is in B3's file (measured 30/10/2026, probe round 5)

`scripts/sonda-b3-inventario.mjs` and `scripts/sonda-b3-dap.mjs` are
reconnaissance: they run on the runner, write nothing and commit nothing. What
they found, so it need not be re-derived:

**The file is mostly not futures.** 79,340 rows, of which **1,010** are futures
contracts across **380 roots**; the other 78,330 are equities, funds and above
all options (35,916 calls + 35,916 puts). Descriptions come from the registry's
`AsstDesc`, never from guesswork.

The rate curves present: DI1 and **OC1** (the same curve measured on repo rather
than CDI), DDI and **DCO**, FRC and **FRO** (the OC1-side mirrors of the FX
coupon pair), **DAP**, plus US/EU/Mexican rate futures (SFR, EST, TIE) and T10.
Also DOL/WDO, IND/WIN/SML, a full FX zoo, and the agricultural contracts —
including ethanol, which belongs to the sibling Cana-Tracker, not here.

**Liquidity decides, not presence** (round 5c). Traded contracts on 30/10/2026:

| | vertices that traded | contracts | financial |
|---|---|---|---|
| DI1 | 44/44 | 5,458,659 | R$ 457.4 bn |
| **DAP** | 15/21 | 166,136 | **R$ 23.4 bn** |
| FRC | 29/42 | 247,039 | R$ 16.6 bn |
| DDI | 1/44 | 20 | R$ 5.4 m |
| **OC1** | **0/44** | **0** | **R$ 0** |

Two conclusions worth keeping. **DAP moves more money per day than FRC**, which
is already in production — so by the standard this repo has already accepted, it
qualifies. And **OC1 is dead**: 44 vertices, zero trades, with published rates
that are near-copies of DI1's (OC1F29 15.191% = DI1F30 15.191%). That kills the
idea of a forward CDI-vs-Selic spread from DI1 × OC1 — those rates are the
exchange's arbitration, not a market. The DDI row confirms by a second route why
the FX curve is built from FRC: nobody trades DDI directly.

**Three columns, three different quantities**, and confusing them produced a
plausible wrong number on the first pass: `TradQty` is the number of **trades**,
`FinInstrmQty` the number of **contracts**, `NtlFinVol` the financial volume.

**Open interest is not in these files.** `OpngFutrPosDay` in the registry is
empty in all 89,058 rows, and seven candidate UP2DATA file names
(`OpenInterestFile`, `OpenPositionFile`, …) all returned HTTP 400. That proves
none of those seven names is right, not that no such file exists. Traded volume
is what we have.

**Update, round 8 (04/12/2026): the file exists.** Its name is
`DerivativesOpenPositionFile`, found in the UP2DATA catalogue rather than by
guessing, and it is published daily (~3 MB). Columns: `RptDt;TckrSymb;ISIN;Asst;XprtnCd;SgmtNm;OpnIntrst;VartnOpnIntrst;…`,
e.g. DI1F27 with 9,047,235 contracts open on 03/12. Nothing reads it yet:
open interest is unused, and it cannot stand in for the registry (no
`XprtnDt`).

**The files are Latin-1, not UTF-8.** Descriptions come back as `Caf� Ar�bica`.
Harmless today — the provider reads only tickers and numbers — but it would bite
anyone displaying B3's own name for a contract.

#### DAP: the real-rate curve, convention measured (round 6)

**DAP is business days/252, exponential, face 100,000 — the same convention as
DI1, not FRC's.** Measured without assuming the face: for each candidate
convention the *implied* face is computed per vertex (`ajuste × fator`) and the
**dispersion across vertices** is the criterion, since the face is a contract
constant. Across 21 maturities from 10 to 8,463 business days:

| convention | implied face (min … max) | dispersion |
|---|---|---|
| **exp du/252** | 99,999.95 … 100,000.00 | **0.0001%** |
| exp cal/365 | 100,048.36 … 101,696.56 | 1.6474% |
| lin cal/360 | 32,211.90 … 100,154.25 | 210.9232% |
| lin du/252 | 31,736.56 … 100,029.37 | 215.1865% |

The same test runs on **DI1 as a control**, reproducing its known answer
(100,000.00 across 44 vertices, 0.0000%). Without that control a green result
would only say the apparatus agrees with itself. The registry agrees by a second
route: `ValTpNm = Rate`, `AsstQtnQty = 1`, `CtrctMltplr = 0.00025`.

DAP trades **where the NTN-B lives**: the liquid vertices are the K and Q months
(May and August), and its longest maturity is 2060-08-16 — the first business
day after the NTN-B 2060's 15/08, which is a Sunday. The vertices with no trades
are the off-cycle months plus the very long end.

**Its short end dips and that is not noise**: 8.26% at 10 business days, down to
4.82% in April 2027, back to 7.79% in 2028. The reading (not measured) is the
already-known IPCA for the coming months entering the calculation — the same
family of dirt the short DDI carries, by a different mechanism. Treat the short
vertices as suspect until that is measured.

**It is now a third curve on the Curva tab**, beside DI × pré and the clean FX
coupon. Three decisions in it are load-bearing:

- **The write gate is `erroDaFace`, the DAP's analogue of the bootstrap
  identity.** The FRC proves it was understood by closing the forward identity;
  the DAP proves it by the implied face being *constant* across maturities. That
  is stronger than comparing against a hard-coded 100,000, because it catches a
  changed face as well as a changed convention. Same limit as the bootstrap,
  `1e-4`, measured at 1e-6 — and `verificar.mjs` carries a **negative control**:
  prices rebuilt in calendar/365 open the face by 1.64%, so a green result is
  not the apparatus agreeing with itself.
- **The short end is cut at presentation, never at collection.** `curvaDAP`
  returns every maturity and the bridge stores every maturity; `curvasDeFuturos`
  applies `PRAZO_MINIMO_CURVA` (the same 1.5 years the Treasury curves use).
  Throwing data away at collection is irreversible, and the distortion's
  boundary is **not** located: the distorted vertices observed stop at 0.53y and
  the first clean one is at 1.20y, with no maturity in between. The floor is
  therefore deliberately conservative — it drops a probably-good vertex rather
  than plotting a possibly-bad one. What it drops travels on the payload as
  `curtos`, the same way the dirty DDI vertex does, so the screen can say what
  was cut and show the 4.9%-against-7.66% that justifies it.
- **The unit label is `% a.a. + IPCA`, not "real".** That is how the app labels
  a real rate everywhere else (`unidadeTaxa` in `format.js`, the Treasury
  curves' own `sufixo`). A reader comparing this curve with the NTN-B one above
  must see the same unit on both, or the comparison needs a translation the
  screen never gave them.

#### Comparing futures against Treasury: match the DATE first

A first comparison showed DAP a full 1 p.p. above the NTN-B and DI1 2.3 p.p.
above the LTN, which would have been a real finding if it were true. **It was a
date mismatch**: the B3 figures were from 30/10 and the Treasury ones from a
stale log, across 26/10 — the day the market repriced ~2.5 p.p. in one session
(prefixado 2029: 12.77% on 23/10, 15.40% on 26/10, 14.80% on 29/10).

Measured properly, the basis is small and well-behaved:

| | spread |
|---|---|
| DI1 × LTN/NTN-F, **same date** (23/10) | −0.21 to +0.09 p.p. |
| DAP × NTN-B, adjacent dates (30 and 29/10) | +0.08 to +0.29 p.p., widening with term |

Both sources crossed the 26/10 jump **together and by the same amount**, which
is the check that says the move is market and not a collection defect. Any screen
putting a futures curve beside a Treasury curve must therefore state both dates,
because the Treasury's lag is at least one business day and a single repricing
session is worth more than the entire basis being compared.

### The download retries; the parse does not

`varrerSerie()` retries the **connection** up to 4 times with backoff (2s, 4s,
8s) before giving up. Reason: `tesourotransparente.gov.br` intermittently
refuses connections, and without a retry one `UND_ERR_CONNECT_TIMEOUT` failed
the whole job with exit 1 — which emails the repo owner about a network hiccup
that fixes itself. It happened on most days between 29/08 and 02/09/2026, and
a later run in the same day always succeeded, so no data was ever lost — only
noise was produced.

Two boundaries are deliberate: a **4xx is not retried** (if the resource moved,
more attempts only delay the error that needs to surface), and the retry covers
only the connection — once the body starts streaming, a reopen would duplicate
points.

**And when all four attempts fail, that is still not a failure.** The collector
catches it and checks how long ago the last *successful* collection wrote
`dados/historico.json`:

| Outcome | Files | Exit |
|---|---|---|
| collected | written | 0 |
| unreachable, last collection ≤ `LIMITE_DIAS_FONTE_FORA` (3d) | **nothing written** | 0, loud `console.warn` |
| unreachable, older than that | nothing written | 1 — a real defect, email it |
| **file arrived but no bond parsed** | nothing written | **1, always — no tolerance** |

Same number and same reasoning as `LIMITE_DIAS_BLOQUEIO` in the CEPEA collectors
of the sibling repos; keeping the four identical is worth more than tuning each.
The last row is the important distinction: a refused connection is weather and
fixes itself in the next window three hours later, but a file that *arrives and
cannot be understood* never fixes itself by waiting, and writing empty results
over good data would be worse than failing. Before this, a one-minute outage
sent a failure email — and an alert that always cries wolf stops being read,
so the day it tells the truth goes unnoticed (13/09/2026 22:28 was one such
outage; the windows either side of it succeeded).

Nothing is written on a tolerated outage, so there is no diff, no commit and no
pointless deploy. The workflow also has `workflow_dispatch`, so a lost window
can be retried by hand instead of waiting three hours.

### When the screen stops moving: is it them or us? (`scripts/sonda-tesouro.mjs`)

A frozen price has two possible explanations that demand opposite actions — the
Treasury stopped publishing (wait), or we are reading a stale copy (fix it) —
and **the collector's log cannot tell them apart**: in both cases it downloads an
intact file, parses it correctly, writes, and goes green. That is exactly what
happened on 23/09/2026, with the screen stuck on 18/09 behind eleven consecutive
successful collections.

The probe answers it in three questions, and runs on a runner because the
sandbox cannot reach the source:

1. **What does the source say about itself** — `last_modified` on the CKAN
   resource, which is the publisher's own statement.
2. **Are we being served cache** — the same URL twice, the second with a
   parameter no cache knows. Different etag or length means the defect is ours
   and has a fix, and the probe fails.
3. **What is inside the file** — read through the collector's own
   `varrerSerie()`, never a parallel parser that could disagree with it.

It runs beside the dry-run on `claude/**` pushes (free), and on demand via the
collector's `somente_sonda` input, which collects nothing, writes nothing and
commits nothing.

**A source that does not answer is not a failure**, and the probe learned that
the hard way: it shipped strict and mailed a failure two hours later, when the
site refused the connection four times at 07:57 on 23/09/2026 — two minutes
after a clean run. Same weather the collector has tolerated since 29/08, same
lesson. The line is between *no answer* and *an answer*: connection refused,
timeout and 5xx pass with a loud "inconclusive" and exit 0; a 4xx is the server
**saying** something (the resource moved, or the runner is being blocked) and
fails, exactly as the collector does not retry a 4xx. What still fails is a
defect on this side: the cache-buster returning different content, or a file
that arrives and yields no date at all.

**Measured 23/09/2026, so it need not be re-derived:** CKAN reported
`last_modified: 2026-09-21T10:25:11` and the HTTP headers agreed
(`last-modified: Mon, 21 Sep 2026 10:25:12 GMT`, etag `"1789986312.03-14515714"`,
14.515.714 bytes, `cache-control: no-cache`). The cache-busted request returned
the identical etag and length — **we were not reading cache**. Inside that file
the newest date was 2026-09-18, complete at 30 points like every prior day. So
the Treasury rewrote the file on Monday **without adding a date**, and the prices
for Monday 21 and Tuesday 22 were simply never published. The precedent is
documented above: 24–26/08/2026, stuck on 21/08, then three dates at once.

The normal rhythm is **D+1** — day D's prices appear during D+1 — so the
steady state is one business day of distance, and `LIMITE_DIAS_UTEIS.diaria = 3`
tolerates two missed publications before the screen says anything.

### Parsing is tolerant, and fails loudly

`providers/tesouro.js` detects the separator and finds columns by **regex on the
header**, not by position — so a reordered or slightly renamed column keeps
working. If an essential column disappears it **throws with the header it got**,
rather than silently reading the wrong number. Keep that property.

The same principle governs `providers/anbima.js`. **Confirmed on 2026-08-21 by a
real collection run: the historic path `/informacoes/merc-sec/arqs/ms{ddmmyy}.txt`
returns 404** — ANBIMA's public-bond tooling moved to the ANBIMA Data platform
(`data.anbima.com.br`). No replacement URL was guessed. The URL is a template
overridable by `ANBIMA_MS_URL` (marker `{ddmmyy}`), so pointing it at the right
endpoint is a workflow env change, not a code change. The parser returns
`{ ok: false, amostra }` with the start of the file instead of guessing, and the
collector logs that sample — one run confirms the format of any new URL. **The
app works entirely without this source; it is enrichment, never a requirement.**

### Already-matured bonds are excluded

The Tesouro file keeps bonds long after they mature. Their last published rate is
computed over a term approaching zero, which yields nonsense — the first real
collection returned an NTN-B 2026 at **13.32%** and a 2019 at **−0.94%**, plus a
row with `PU 0,00`. So:

- `server/ponte.js` `montarTitulos()` drops `vencimento <= hoje` — nothing
  matured reaches `dados/ntnb.json`, which an external tool reads as truth.
- `datalayer.getTitulos()` filters them out of the screens.
- They stay in `dados/historico.json` (that is where they have value) and
  `/api/detalhe` still opens them by slug.
- `providers/tesouro.js` maps a PU of `0` or less to `null` — zero is an empty
  field, not a price.

`verificar.mjs` guards all of it.

### Constants duplicated on purpose

`server/` and `src/` never import from each other — the client only ever sees
JSON from `/api`. So a few values are hand-copied across that line and **must be
changed in both places**:

| Value | Server | Client |
|---|---|---|
| `CUPOM_SEMESTRAL_NTNB` | `server/util.js` | `src/components/Calculadora.jsx` |
| `CUPOM_SEMESTRAL_NTNF` | `server/util.js` | `src/components/Calculadora.jsx` |
| periodicity labels | `ROTULO_PERIODICIDADE` in `server/util.js` | `PERIODICIDADE` in `src/format.js` |
| variation window ids | `JANELAS_DO_TITULO` in `server/util.js` | `PERIODOS` in `src/components/Chip.jsx` |

Two more are duplicated between `src/tema.js` and `index.html` / `styles.css`
(the theme's storage key and each theme's `--bg`) — see **Light theme**.

`verificar.mjs` compares both sides.

### The Mercado grid: one scale for everything

The tab is monetary-policy cards (unchanged) plus a grid of indicators measured
on the **same five windows** — 1 day, 1 week, 1 month, year to date, 12 months —
in three groups: cambio (USD/BRL, EUR/BRL), juros (Selic, CDI) and bolsas (the
five indices). The single scale is the point: it is what lets "IPCA+ 2035 pays
7.6% real" sit next to "CDI returned 9.4% YTD, Ibovespa 12%".

**A price and a rate do not vary in the same sense, and each row says which it
is in `base`:**

| `base` | meaning |
|---|---|
| `"preco"` | change in the value itself (FX, indices) |
| `"retorno"` | **accumulated return** — what R$1 at that rate earned over the window, compounded daily (Selic, CDI) |

The rates row is deliberately *not* the change in the rate level. CDI going from
13.65% to 13.90% is +0.25 p.p., which does not compare with "Ibovespa +12%"; the
return does, and that is the number in the column. The level stays in the value
column, because that is how the rate is quoted. This is the one place the app
answers a "%" question about a rate with a percentage rather than p.p., and it
is only defensible because the quantity really is a return.

That needs the **daily** SGS series (11 Selic, 12 CDI) on top of the annualised
ones. They live in `JUROS_DIARIOS`, deliberately outside `MACRO`, because
`MACRO` feeds the Painel's Moldura and a "CDI 0.0494%" card next to IPCA would
be nothing but confusing.

**The Selic row mixes two series on purpose, and says so.** Its level is the
Copom **target** (SGS 432) while its returns compound the **effective** Selic
(SGS 11), which runs below the target — so the row read "13,75%" beside the
return of something yielding 13,65%, identical to the CDI row to the last
digit, with nothing explaining why. Each `JUROS_DIARIOS` entry now carries a
`subNivel` ("meta · % a.a." for Selic, "% a.a." for CDI) and the Juros ⓘ
explains it. `sonda-mercado.mjs` compares series 11 and 12 day by day over 252
days: if they are identical, equal returns on screen are data; if they differ,
identical returns would be a reading defect. It is informational and does not
fail the probe. A missing level renders "—", not "—%" — the unit only
accompanies a number.

Window rules, all in `server/util.js` and all checked:

- **YTD anchors on the last close of the *previous* year**, not the first day of
  the current one. 1 January is a holiday on every exchange, and anchoring on
  the year's first traded day throws away the turn-of-year move, which over a
  year-long window is the information.
- **Returns compound, never sum.** 252 daily rates of ~0.05% sum to 12.6% and
  compound to 13.9%. `retornoAcumulado` is a product of `(1 + v/100)`.
- **The 1-day window is the last point against the previous one**, not "24 hours
  ago". On a Monday the previous session is Friday; asking for one calendar day
  would return `null` every Monday.
- A window the series cannot reach returns `null`, rendered `—`. Never 0.

`janelasDePreco()` and `janelasDeRetorno()` are exported from `datalayer.js`
purely so `verificar.mjs` can exercise them with a fixture — the same reason the
parsers are. The check that earns its keep is a **cross-validation**: an index
rising 0.05% per trading day and a rate of 0.05% per day must agree over 12
months. Two independent code paths (a ratio of two prices; a product of 252
factors) that currently land 0.0001 p.p. apart. If either starts summing instead
of compounding, or slips a window edge, that check opens.

**EUR/USD is a cross, built from the other two rows**, not a third SGS series —
the BCB does not publish the pair. `cruzarSeries()` in `util.js` divides the two
BRL legs of the same PTAX fixing (BRL per EUR ÷ BRL per USD), which buys a
property worth having: dividing the two rows above it on screen gives exactly
the third. A EUR/USD quote from somewhere else, taken at another moment of the
day, would not close with them, and three numbers that don't reconcile in an FX
grid read as a bug. The honest caveat, stated in the note and the README, is
that this is the euro-dollar *implied by* the ~13:00 PTAX fixing, not the traded
pair. It joins **by date, never by position** — the two legs almost always share
their days, and "almost" is a holiday on one side dividing yesterday's quote by
today's, silently.

The direction is `EUR/USD` (~1.15), for two reasons pointing the same way: it is
how the market quotes the pair, and it is what keeps all three rows reading
identically — `XXX/YYY` is the price of XXX in YYY, so reais per dollar, reais
per euro, dollars per euro. `verificar.mjs` pins the direction, because 1.1464
and 0.8723 are both plausible-looking numbers and an inversion would survive a
refactor unnoticed; the probe additionally rejects a live value below 1.

**The FX rows print the quote that went into each percentage** underneath the
percentage itself — `-6,27%` over `5,5025`, with no label: the position (smaller,
under a percentage, in a grid of quotes) already says what it is, and a "de"
repeated ten times on screen is just clutter. "Down 6.27% this year" alone is
not checkable: the reader cannot tell whether the starting point was 5.50 or
5.05, and the order of magnitude is half the information. The pair travels on
the payload as `valorDe` / `valorAte` next to `de` / `ate`, so the number shown
is by construction the one the arithmetic used — `verificar.mjs` re-derives the
percentage from the pair and rejects a mismatch.

Two properties keep it honest. The **`retorno` windows carry no `valorDe` at
all**: their points are daily *rates*, so "de 0,05" under "+13,90%" would be one
day's rate posing as the starting point of an accumulated return — the cell
simply omits the second line instead. And the group flag is `mostrarBase`, set
on `cambio` only; every price row already carries the pair, so extending it to
the exchanges is flipping that one key. The base line inherits the cell's
up/down colour (dimmed, not `--muted`, or the row loses its signal) and stays
`nowrap`: while the label was still there, that space broke inside the 66px
column and the cell became three lines, stretching the whole row. Nothing can
break today, but the rule stays as the guard for any future prefix or unit.

The grid is a table, not cards: the reading is comparing the *same window across
different indicators*, and that is a column. Seven columns do not fit 390px, so
it scrolls inside `.rolagem` with the name column stuck to the left. That column
is capped with `max-width` and wraps to two lines on purpose — pinning a
`min-width` to force the subtitle onto one line covers the neighbouring column
when scrolled, and "fits on one line" depends on which font the device loaded.

### Inflation, and the European data that stops in December

`INFLACAO` in `catalogo.js` carries six indicators on three monthly windows —
month, YTD, 12 months. Why each one was chosen is commented there; the short
version: **IPCA** because it is the index that corrects the NTN-B (the other
half of "IPCA+ 7.6% real"), **IGP-M** beside it because it measures something
else (wholesale and FX, the rent index), **CPI-U NSA** for the US because it is
the index TIPS are indexed to — the exact analogue of IPCA/NTN-B — and **HICP**
for the euro area, Netherlands and Italy because it is harmonised: comparing the
Dutch national CPI (which includes owner-occupied housing) with the Italian one
would be comparing methodologies and calling the difference inflation.

**Two shapes of series, and it changes the arithmetic.** The SGS publishes each
month's *variation* in %; FRED and the ECB publish the *level* of an index. One
side compounds, the other divides. `forma` in the catalogue says which, and
`util.js` has a function per shape (`janelasDeVariacaoMensal`,
`janelasDeIndiceMensal`). Getting `forma` wrong does not throw — it produces a
plausible wrong number (an SGS series read as an index gives "0.32 → 0.41",
28% inflation), so `verificar.mjs` asserts it matches the source.

Window rules: the month is the last month against the previous one; **YTD is
against December of the previous year**; 12 months is the same month a year
earlier. Compounding, never summing — twelve months of 0.5% is 6.17%, not 6.00%.

**The European rows come from FRED, not the ECB, and that is deliberate — it
bought seven months of data.** Measured 13/09/2026, and worth not re-litigating:

- The obvious route was the ECB Data Portal, already used here for ECB policy
  rates. It **stops at 2025-12**, and not because of the key or an API limit:
  `INX` and `ANR`, for U2, NL and IT, all stop at the same month, and with no
  window parameter the series comes back whole (1996-01 → 2025-12) and ends
  there.
- **Eurostat, which produces HICP**, returns the identical last period from its
  own dissemination API.
- The **Eurostat mirror on FRED** (`CP0000<area>M086NEST`) is current to
  **2026-07** — seven months ahead of what Eurostat's own API serves.
- OECD-sourced alternatives (`NLDCPIALLMINMEI` and siblings) were tested and are
  discontinued, stopping in 2025. ISTAT's SDMX endpoint 404s on that dataflow.

So the indicator did not change — it is still HICP, still Eurostat's number —
only the distributor did, onto a path (`fredgraph.csv`) this repo already used
for the Fed and US CPI. The `ecb:` branch in `providers/inflacao.js` is kept and
currently unused: the decision was about freshness, not a defect at the ECB, so
if publication there catches up it is a one-field change in the catalogue.
`sonda-mercado.mjs` keeps a standing check that the FRED mirror is still ahead
of the ECB, so the screen cannot go quietly stale.

**The four foreign rows are read by the collector, never at request time**
(section 0c → `dados/inflacao.json`). They used to be fetched from FRED inside
the Vercel function, and on 27/12/2026 production served all four as `null`
while the probe, on a GitHub runner the same day, read every series. The exact
error Vercel got was not captured (the function swallowed it). The runner has
bad days too: on 20/12/2026 every FRED request there ended in `ETIMEDOUT`.
Hence keep-previous per series (`fundirInflacao`), which also refuses a series
ending earlier than the stored one, and a rewrite only when content changes.
IPCA and IGP-M still come from the SGS at request time. There is no separate
"stopped" alarm: the daily probe fails when FRED does not answer or when a
reference month is more than three months old.

Each inflation row still carries `desatualizado`/`mesesAtras`, and the screen
prints "· N meses atrás" in the down colour when a reference month falls more
than three months behind — no row triggers it today, but bond prices carry their
lag the same way and inflation should not be the exception.

Each row also carries its own **reference month**, which is not the current
month and is not the same across regions — institutes publish on their own
schedules, and comparing Dutch August with Brazilian July without saying so is
exactly the silent error this screen exists to avoid.

### Probing Yahoo and the BCB (`scripts/sonda-mercado.mjs`)

Neither `query1.finance.yahoo.com`, `api.bcb.gov.br` nor `fred.stlouisfed.org`
is reachable from the development sandbox — the egress proxy refuses them. A
wrong ticker is **invisible**: Yahoo 404s, FRED returns a one-line CSV,
`allSettled` swallows it, and the row silently leaves the screen. So the probe
runs on a **GitHub runner**, the one place with open network. It writes nothing.

It has earned its place: in three consecutive runs it found defects the screen
did not show — USD/BRL vanishing under SGS throttling, the FX windows being
computed from `getMacro`'s trimmed array, and series 4389 dying on
`bruto.map is not a function` while the CDI kept rendering from a different
series.

**It runs daily at 12:47 UTC**, plus `workflow_dispatch`. Both parts of that
time are deliberate and `verificar.mjs` defends them:

- **Minute 47, not 0** — GitHub delays or drops schedules at the top of the
  hour, the same reason the collector sits at minute 23.
- **Away from minute 23** — the collector hits the SGS at 11:23/14:23/17:23/
  20:23/23:23, and concurrent SGS requests are precisely the throttling this
  probe exists to detect. Probing on top of a collection would manufacture the
  failure it should be measuring.

**The scheduled run takes a second pass before failing** (manual runs fail on
the first, since someone is watching). Much of what the probe measures is other
people's network: the Fed series returned HTTP 404 on 14/09 and answered
normally minutes later. Strict, that becomes a daily email about a hiccup that
fixes itself — the same cry-wolf failure the collector's tolerance policy
addresses. A structural change (discontinued series, changed format, a source
going stale) survives a second pass a minute later; a blip does not.

Run it by hand after touching a symbol, a series number, or the window maths.

## Getting around: the URL, the back button and no network

### The route lives in the hash

Tab and open bond used to be React state only. The address never changed, so
Android's back button left the app instead of closing the open bond, a bond
could not be bookmarked or sent, and a reload returned to the Painel. Now the
route is `#/curva` or `#/titulo/<slug>` (`src/rota.js`, pure; `src/useRota.js`,
the hook).

**Hash, not path**, because a real path needs the server to answer
`index.html` for any address and the service worker to do the same offline. The
hash never reaches the server: it behaves identically in dev, on Vercel and
with no network, without touching any configuration.

**The history rule is a tabbed app's**, and `verificar.mjs` pins both halves:

- **Opening a bond pushes an entry.** Back closes it and returns to the list
  **at the scroll position it was left at** — Títulos is ~4,400px, and landing
  at the top after looking at the tenth bond meant scrolling it all again.
- **Switching tabs replaces the entry.** Back does not replay every tab
  visited; from a tab, back leaves the app, as in any app with a bottom bar.

"← voltar" calls `history.back()` when the entry was pushed from inside the app
(`history.state.interno`), so the on-screen button and the device's back button
do the **same** thing. On a direct link there is no app screen behind, and
`history.back()` would leave for wherever the person came from — there it
replaces the entry with the tab instead.

React state is updated immediately rather than waiting for a browser event:
`pushState`/`replaceState` fire no `popstate`. The listeners only cover what
comes from outside — the back button and a hand-edited address. An unknown or
malformed hash opens the default tab, never an error, and a "slug" that does
not look like one (`/^[a-z0-9-]+$/i`) never reaches `/api`.

`document.title` follows the screen ("Curva · Tesouro Tracker", or the bond's
name once its data arrives), so history entries say where they lead.

### With no network, the app shows the last data it saw — and says so

Opening the installed app without signal used to give an error screen, for data
that changes once a day. `src/api.js` now keeps each good answer on the device
(Cache Storage, `CACHE_DADOS`) and returns it when the network fails.

Three decisions in it are load-bearing:

- **Network first, always.** The stored answer only appears *after* `fetch`
  failed, never as a shortcut. `verificar.mjs` checks the order.
- **It never hides that it happened.** Stored data presented as current would be
  the app lying about its own lag, which is the one thing it exists to state.
  `estadoDaConexao()` feeds an amber strip on **every** screen, Detalhe
  included, with the time the data was stored — the **oldest** time when
  several requests fell back, since that is the worst case on screen. Amber like
  the stale-price badge: the same kind of news, not an error.
- **The state is one entry per URL, not one flag for the app.** It was a single
  variable until 11/2026 — the last answer decided — and the Curva tab makes
  **two** requests at once (`/api/curva`, `/api/futuros`). With one source down,
  the other arriving fine erased the warning: stored data on screen, no strip.
  Worse, `App` read the strip clearing as "the network is back" and remounted
  the screen, both requests went out again, and the cycle repeated for as long
  as the arrival order did. Measured against a dev server with `/api/curva`
  answering 502: **364 requests in 4 seconds, and no warning shown**; 2 after.
  Now a good answer only answers for itself. It also clears other URLs'
  *no-network* entries (the network evidently exists) and fires
  `assinarVolta`; *server-error* entries stay, because another URL answering
  says nothing about that one.
- **5xx falls back, 4xx does not.** A server or upstream outage is worth less
  than the stored answer (and the strip says "O servidor não respondeu"); a 4xx
  is a wrong request — a bond that does not exist — and stored data there would
  hide the real error. What the device never opened stays unavailable, with a
  message that says why.

**It lives in `api.js`, not in the service worker**, because the worker only
exists in production and cannot tell the screen that an answer came from the
device. The worker's only part is **not deleting it**: its `activate` removes
every cache it does not recognise, so `public/sw.js` names the data cache
(`DADOS`) and spares it. The name is duplicated across the two files, which
never import each other; if they drift nothing errors — the app just forgets,
on every update, everything it stored. `verificar.mjs` compares them.

When the network returns (the browser's `online` event, or `assinarVolta` — a
request succeeding while other screens still showed data stored for lack of
network), `App` reloads the bonds and bumps `geracao`, the `key` of the open
screen, so it remounts and fetches again. **The signal is not "the strip
cleared"**: it also clears when the person changes screen.

On a screen change `App` calls `soltarGuardados`: what the previous screen
showed from the device is no longer in view, and the strip must stop talking
about it. Two things are kept — the bonds, which stay on screen across every
tab, and **the lack of network while it lasts**: offline, the Títulos tab shows
what was loaded before the network dropped, and clearing the strip there would
say everything is current. In both cases each screen change retries the bonds —
one request per navigation, no loop — and that request is what discovers the
network is back. `verificar.mjs` exercises all of this with a fake `fetch` and
a fake cache, in both arrival orders. Detail answers are capped at
`MAX_DETALHES` (40), oldest first out.

### Sorting on Títulos stays inside each family

The rule lives in `src/ordem.js` (pure, exercised by `verificar.mjs`). On a
phone the "Ordem" selector (Vencimento · Taxa · Variação) reorders the rows
**within each family**, and the family groups stay. One flat list from highest rate to
lowest would put a 14% nominal Prefixado above a 7.8% real IPCA+ — the
comparison this whole app exists not to make. "Variação" sorts by the **size**
of the day's move, not its sign: the question is "what moved most", and a
−0.30 p.p. fall moved more than a +0.05 rise. Missing values go last — **in
both directions**: reversing a sort must not bring to the top the rows that
lack the number being sorted by.

### Wide screens: a table, and forms the width of a form

Above 960px (`useTelaLarga`, the same cut as the Painel's side column) three
things change, all for the same reason — in a 1,200px frame the phone layout
stretched everything from edge to edge.

- **Títulos is a table per family** (`Tabela` in `Titulos.jsx`), with a column
  per quantity: maturity, rate, the day's and the month's change, PU, duration,
  +1 p.p. and the sparkline. **Each header sorts by its column**; a second click
  reverses. The "Ordem" selector is not rendered there. Three decisions in it:
  - **One table per family, not one table.** A single "Taxa" column would line
    up a real rate, a nominal one and a spread as if they were one quantity.
    Column widths are fixed and identical (`table-layout: fixed`), so the
    tables align on screen as one — with automatic layout each picks its own.
  - **The table mounts only when wide**; it is not hidden with CSS. The phone
    keeps the card list, which is the layout ten columns do not fit.
  - **The whole row opens the bond with a pointer, but the name is a real
    button**: a `<tr onClick>` alone cannot be reached by Tab. Headers carry
    `aria-sort`.
- **The filter controls sit in one row**, each as wide as its content
  (`.titulos-controles`): stretched, three positions of a selector were a
  hand apart.
- **Calculadora, Alertas and Carteira are two columns** (`.duas-colunas`): the
  form at 360px, sticky, beside what it produces. Stacked, a 1,100px select
  chose one bond and a field of the same width took six digits. Carteira is
  the mirror image (`.form-a-direita`): what is read every day is the
  positions; recording a purchase is occasional. Below 960px the "columns" are
  plain blocks in JSX order.

Touch targets stay 44px there too (a wide screen can be a tablet on its side):
the header button fills its cell and the name's target is the row's height.

### A triggered alert shows where you land, not only in its tab

Alerts lived inside `Alertas.jsx`, so a triggered one was visible only to
someone who opened that tab — which on a phone sits behind "Mais". The list and
the trigger rule are now `src/alertas.js` (pure, exercised by `verificar.mjs`)
and the state is in `App`, like the stars: `Alertas` edits, and the Painel and
the navigation announce.

- **The Painel opens with the notice** when any alert is met: one names the bond
  and both rates, several are counted. It is a button to the Alertas tab, and it
  is **blue** — amber already means stale data and green/coral mean a price
  moved; this is a condition the person set themselves.
- **The navigation carries the count**, on the Alertas tab and, on the phone, on
  "Mais" itself — otherwise it would be hidden from exactly the people behind
  it. The number is drawn by CSS from `data-aviso`, **not** as a `<span>` in the
  button: the button's text must stay the tab's name, which is how the smoke
  test finds tabs ("Alertas2" is no tab), and the count goes in `aria-label`
  for screen readers. The badge sets `box-sizing` itself — the global
  `* { box-sizing: border-box }` does not reach pseudo-elements, and without it
  the badge came out 28px wide and covered the "Mais" icon.
- **The target itself counts as met**, in both directions; a missing rate never
  does. An alert on a bond that left the list (matured) simply does not fire.
- There is still no push notification, and the screen still says so: the alert
  is checked when the app opens.

## Carteira: what the person holds, kept on the device

The Carteira tab records purchases and answers the two questions the rest of
the app left to mental arithmetic: **what is it worth today, and what if I do
not sell?** They sit side by side on each bond because they are the decision —
today's price moves with the rate, what is received at maturity does not.

**Nothing about a position ever reaches the network.** The repo is public and
the app has no account: a purchase lives in `localStorage`
(`tesouro-tracker-posicoes`) and all the arithmetic runs in the browser
(`src/posicoes.js`, pure). The server sends what belongs to the **bond** —
price, face value, coupons paid per unit — and the multiplication by quantity
happens on the device. `verificar.mjs` checks that neither `posicoes.js` nor
`Carteira.jsx` imports `api.js` or calls `fetch`, and that `api.js` does not
know positions exist. Do not add an endpoint that takes a quantity, an amount
or a purchase date.

**A purchase is four numbers, all from the broker's statement**: bond, date,
quantity and amount paid. Quantity is asked for, not derived from the amount:
the purchase price carries a spread over the buyback price the app tracks, and
dividing one by the other gives a wrong quantity that looks right.

Three answers per bond, and they are not the same question:

| | How | When it is `null` |
|---|---|---|
| **Vale hoje** | quantity × PU — the Treasury's buyback price, which is exactly what the app tracks | no price |
| **Se vender hoje** | that, minus income tax on the gain at the rate for the days since each purchase (`impostos.js`) | coupon bonds; a purchase under 30 days old (IOF) |
| **Se levar ao vencimento** | what the bonds still pay: principal plus one coupon per remaining payment | LFT — it earns whatever the Selic turns out to be |

**"At maturity" needs the face value, and the IPCA+ face is not in the
Treasury file.** A prefixado's is R$ 1,000 by definition. An IPCA+'s is the
VNA, and `valorDeFace` derives it from the two numbers that *are* published:
`VNA = PU ÷ precoPor100 × 100`. What shows the derivation is right is not that
it closes with itself but that **every maturity gives the same VNA**: measured
2026-11-06, the 15 live IPCA+ bonds, with and without coupon, 2029 to 2060,
agree within 0.03% (4,774.39 to 4,775.83), and the same formula returns 1,000
on the prefixados within 0.01% — the control. `verificar.mjs` repeats both on
every run. Older dates are looser (0.3% in 2020–22), which only matters for
the coupons below.

**The unit travels with the number, always.** A prefixado's maturity value is
in reais *of the maturity date*; an IPCA+'s is in *today's* reais, with
inflation coming on top. The screen writes the unit beside each figure, and
**the total does not sum maturity values at all** — `resumirCarteira` returns
no such field, and `verificar.mjs` pins that. Invested, today's value and
result are all today's reais and are summed.

**Coupons already received count in the result**, or it would understate every
coupon bond. `cuponsPagos` lists each past payment per unit with its `ex`
date; a purchase receives a coupon if it was made **before** that date (see
`dataExCupom`). The amount is exact for an NTN-F (R$ 1,000 × the half-year
rate) and, for an NTN-B, comes from the VNA implied by the last price that
still carried the coupon. When that cannot be known — no price near the eve,
or a purchase older than the history (`historicoDesde`) — the coupons are
**unknown, not zero**: the card says the real gain is larger than shown.

Two more properties worth keeping:

- **A save that fails is announced.** `salvarPosicoes` returns `false` in
  private mode or with storage full, and the form says the purchase will
  vanish on closing — a record that silently disappears is worse than an
  error.
- **A corrupt record drops out alone.** `carregarPosicoes` filters item by
  item; one bad entry must not take the typed list with it.

The Painel shows the total as a neutral card linking to the tab (not blue like
the alert notice: nothing happened, it is just the number the person came for).
The smoke test seeds one purchase of each kind before mounting, because an
empty Carteira renders only the form and would pass without running the cards.

### The portfolio as a whole: risk, calendar, CDI

Three readings of the whole list, all in `src/posicoes.js` and all fixture-
tested in `verificar.mjs`:

- **`riscoDaCarteira`** — duration weighted by today's value, the ±1 p.p.
  effect summed bond by bond from each bond's own `variacaoPor1pp`, and the
  split by indexation and by maturity year. **The LFT counts, as zero**: it is
  part of the money and has no rate risk, so leaving it out would overstate
  the duration of what the person holds. A bond with duration but no scenario
  makes the whole shock `null` — never a sum with a piece missing. The bars
  are on a 0–100% scale of the portfolio, not normalised to the largest slice.
  The ⓘ says what the scenario is not: real and nominal rates do not move
  together or by the same amount.
- **`calendarioDeRecebimentos`** — what still comes in, year by year, in **two
  columns that are never added**: prefixados in nominal reais, IPCA+ in today's
  reais. Same rule as the total. The LFT is named outside the table.
- **`compararComCdi`** — what the same money on the same dates would have
  earned at the CDI, lot by lot. It is **gross against gross** and says so. One
  lot outside the series' reach makes the whole comparison `null`: comparing
  the portfolio with the CDI of part of it would be a wrong number that looks
  right.

**The CDI comparison is the one thing on that screen that needs the network,
and it was built so that nothing of the person's travels.** `/api/cdi` returns
the whole accumulated series (SGS 12 as an index starting at 1, ~3,000 days),
identical for everyone, and the device divides two points of it.
`getCdi()` **takes no parameters and must never grow one** — "send the dates
and compute it on the server" is exactly the endpoint this repo forbids.
`verificar.mjs` checks the function's arity, that `api/cdi.js` reads neither
query nor body, and that the client URL has no query string.

`App.jsx` makes the request, not `Carteira.jsx` (which still may not import
`api.js`), and **the trigger is opening the Carteira tab, not having a
purchase**. It was first written as "fetch when there are positions": recording
the first purchase then fired a request — empty, but the request itself told
the server "this device just recorded something". Now recording, deleting,
restoring and importing make no request at all. `verificar.mjs` pins the trigger (the effect depends on the tab, not on the list); the absence of requests itself was measured in a browser session, not by a test in this repo.

### Replaying the worst episodes (`server/episodios.js`)

Under the ±1 p.p. cells, the risk card shows what the **worst day, week and
month in the history** would do to today's portfolio. It exists because the
±1 p.p. scenario's own ⓘ admits it never happened: real and nominal rates do
not move together, and short does not move like long.

**What is replayed is the shape of the rate move, not that day's price.** The
bonds held today are not the bonds of 2020 — other terms, other rates, many
did not exist. So the server (1) finds the windows where rates rose most and
records, for each, Δ rate by term, one curve for IPCA+ and one for Prefixado;
(2) applies that Δ to each **live** bond at the term it has **now** and
reprices it by its cash flows. The device multiplies by what the person holds.

- **Windows come from the data, never from a list of named crises.**
  Naming them would be editorialising and remembering; the rule reproduces.
  Measured 13/11/2026: day 23→26/10/2026 (real +1.24, nominal +2.74), week
  05→12/03/2020 (+1.67, +2.37), month 17/02→19/03/2020 (+1.69, +2.58).
- **Candidates per horizon: three family rulers plus one per live bond, and
  the device picks.** The rulers are the largest mean rise of IPCA+, of
  Prefixado and of both; then, for each bond alive today (`alvosDe`), the
  window where the rise **at that bond's term** was largest. The second list
  exists because the family mean mixes short and long: the day the long end
  rose most — the worst for an IPCA+ 2050 holder — need not be the day of the
  largest mean, and with the rulers alone it was never a candidate, so "Pior
  dia" understated that holder's worst (review of 11/2026; `verificar.mjs`
  has a fixture where only the per-bond candidate catches it). For a single
  bond the largest rise at its term *is* its largest loss; for a portfolio the
  worst is a weighted sum and can still fall outside the candidates, and the
  ⓘ says so. Eight candidates travel today; `pioresMomentos` in `posicoes.js`
  keeps, per horizon, the one that takes most from *this* portfolio.
- **Each ruler only counts windows where its own value rose.** A ruler whose
  best window is a fall has no bad moment to show.
- **Exact repricing, not duration.** The shocks exceed 2 p.p., where the term
  the expansion drops already matters. `verificar.mjs` checks the loss is
  smaller than `D_mod × Δ` and matches `precoPor100` called from outside.
- **Outside the term range the nearest end's shock applies** — unlike the yield
  curve, which returns `null` rather than extrapolate. There it would be a rate
  *level*; here it is the size of a move, nearly flat at the ends (13 to 34
  years: under 0.1 p.p. of variation in the worst windows), and `null` would
  sink the whole portfolio sum over its least important bond.
- **`maxDiasCorridos` per horizon** keeps a publication gap from becoming a
  "one-day window" with two weeks of market inside. The term floor
  (`PRAZO_MINIMO_CURVA`) keeps near-maturity noise out of the averages.
- **A missing number drops the episode, never shrinks it**, and the LFT counts
  in the total and not in the shock — the same two rules as the risk card.
- **The collector runs the scan, not the request.** It writes
  `dados/episodios.json` in the same run as `historico.json`, tied to it by
  `base` (the history's `atualizadoEm`) and `prazoMinimo`; the server uses
  the file only when both match (`episodiosDoArquivo`) and otherwise runs the
  scan itself, once per process — the seed until the first collection, or dev
  with a newer history. Done at request time it cost ~150 ms on every cold
  start of `/api/titulos` and `/api/detalhe` (~470 ms with the per-bond
  candidates). Only each episode's header goes on the payload; the per-term
  shock curve stays on the server.
- **The repriced shocks are cached** per bond, price date and day
  (`choquesGuardados`), like the coupons paid: eight repricings per bond
  were being redone on every `/api/titulos`.

On screen: "Não é o pior possível, nem previsão", and the ⓘ says the LFT is
treated as immune though in a real crisis it can dip.

### Backup and spreadsheet import

- **Export** writes a JSON file (`exportarPosicoes`: `app`, `versao`, the
  purchases and nothing computed) through a Blob download. **Restore adds, never
  replaces** (`lerBackup`): an old backup must not erase newer purchases.
  Identical purchases are counted as repeated and skipped; a clashing id gets a
  new one, since two lots sharing an id would both vanish on "Apagar".
- **Import** (`src/planilha.js`) reads rows pasted from a spreadsheet. It is
  header-driven like the CSV parsers — separator detected over the first ten
  lines (exports open with a title line), columns found by name, pt-BR and
  Anglo numbers — keeps only purchase rows, maps the product name to a live
  bond, and returns everything it refused in `ignoradas` **with the reason**.

  **It was written without a real B3 export to test against** — the column
  names are the usual ones, not verified ones. That is why the screen shows a
  preview (recognised rows, the columns it read, the rows left out) and writes
  nothing until the person confirms; `verificar.mjs` fails if the preview step
  disappears. If the owner supplies a real file, turn it into a fixture and
  drop this caveat here and in the README. Sales and redemptions are not read:
  the Carteira has no notion of selling part of a lot.

Without a backup, changing device or clearing browser data still erases the
list, and the screen says so. The broker's statement stays the record.

## What the DI embeds for the Selic (`server/selic.js`)

The Mercado tab shows, for the next four Copom meetings, how much of a hike or
cut the DI futures price in, and the target that implies. It needs no new
source: the DI1 settlement rates are already in `dados/futuros.json`.

**The sum**: the CDI is modelled as a staircase — flat between meetings, one
step on the business day after each decision. For a segment between two DI
maturities containing one meeting, the segment's factor is
`(1+x)^(before/252) · (1+x')^(after/252)`; the factor comes from the two
settlement prices, the day counts from the calendar, `x` from the previous
segment, and `x'` is what is left. `verificar.mjs` checks it against a **known
path**: it builds, day by day, the curve a given staircase would produce and
requires the function to return that staircase to 1e-6.

Decisions that are easy to undo by accident:

- **The starting CDI comes from the curve itself** when the first maturity
  falls before the next decision takes effect — that stretch is pure CDI by the
  market's own account. The published CDI is the fallback, not the default.
- **Two meetings between two maturities stop the calculation.** They cannot be
  told apart, and splitting the move would be a guess.
- **A segment with fewer than five business days after the meeting is extended**
  to the next maturity: half a basis point of price noise becomes tens in the
  rate.
- **Four meetings on screen, and a 1.5 p.p. plausibility stop**
  (`REUNIOES_A_MOSTRAR`, `MAX_VARIACAO_PLAUSIVEL_PP` in `datalayer.js`).
  Measured on the 10/11/2026 data: the first four read +4, +13, +12, +29 bp and
  beyond that the results oscillate — the monthly vertices barely trade and
  their rates are the exchange's interpolation. More rows would be showing that
  interpolation as if it were the market.
- **The level shown is today's target plus the accumulated move**, not the
  implied CDI: the CDI runs ~0.10 p.p. under the target, and "13.69%" beside a
  13.75% target would read as a cut. Without today's target the third column
  becomes the accumulated move instead of a row of dashes. Three columns, not
  four: accumulated and implied target say the same thing, and four do not fit
  360px.
- **No up/down colour.** In this app green and coral mean gain and loss; a
  rate going up is neither.

**The meeting calendar is sourced, not remembered** (`REUNIOES_COPOM`): the
decision day of each ordinary meeting for 2026 and 2027, as announced by the
Banco Central, read on 2026-11-11 through search results quoting the
announcement (the BCB's own pages are outside this sandbox's allowlist).
`CALENDARIO_ATE` and `CALENDARIO_CONFERIDO_EM` travel on the payload and the ⓘ
prints both. **The list runs out**: the BCB publishes the next year's calendar
each June — add it then. `verificar.mjs` warns (does not fail) when fewer than
four meetings remain ahead, and pins that every date is a business Wednesday,
eight per year.

"Não é previsão" stays on screen, in the line under the title: a forward rate
carries a risk premium, so the curve usually embeds more hiking (or less
cutting) than what happens.

## The bond against the futures curve (`server/futuro.js`)

Two readings of each Treasury bond against B3's futures (DI1 for Prefixado, DAP
for IPCA+; the LFT has none), on the Curva tab as a table and on Detalhe for the
open bond (`components/TesouroFuturo.jsx` serves both).

**The premium** is the bond's rate minus the rate the futures curve would give
*that bond*. A coupon bond is not compared with the futures rate at its
maturity: each cash flow is discounted at the futures rate for its own term,
and the comparison is with the single rate that gives the same price
(`taxaPelaCurva`, bisection). For a zero-coupon bond that *is* the futures rate
at maturity — one function for both forms, and `verificar.mjs` checks the
identity. Interpolation is flat-forward in business days, the DI market's own.

- **Same date on both sides, always.** The curve used is the futures curve of
  the bond's own price date, never the newest one. Measured 13/11/2026 over 12
  sessions: same-date pairing keeps the premium's day-to-day deviation at
  0.03–0.15 p.p.; pairing with the previous session, one repricing day (26/10)
  opens 2.76 p.p. on a Prefixado 2029. No futures collected on that date → no
  reading (`null`), never the neighbouring date. `verificar.mjs` checks it by
  recomputing each row's futures rate from the curve of *that row's* price
  date — an identity, not a market size. (It used to require every live
  premium under 1 p.p.: a market fact, which one turbulent session would have
  broken, turning every PR's CI red for a reason unrelated to the diff.) The Treasury
  file's columns are named "Manhã", so its quote may not be the close; the
  same-date pairing was chosen by measurement, not by that name.
- **The header states one date only when there is one.** Each row is
  priced on its own last price date; when they differ (a bond out of offer, a
  partial publication) `contraFuturo.data` is `null`, the header says "a do
  último preço de cada título" and the odd row shows its date. A single date
  over rows of different days was the mismatched-date reading this section
  exists to prevent.
- **One reader of `dados/futuros.json`.** `datasColetadas` and
  `pontosDoFuturo` in `server/futuro.js` are used by the Curva's futures
  block (`curvasDeFuturos`) and by the premium alike, and the DAP floor is the
  same `PRAZO_MINIMO_CURVA` in years on both. Two hand-written loops with
  slightly different filters would draw one curve and price on another.
- **It is not "rich or cheap", and the screen says "não é sinal de compra".**
  Part of the premium is permanent (interbank rate vs sovereign debt; the
  Tesouro Direto buyback spread; the two sources do not close at the same
  instant), and its daily noise is the size of the premium itself. So the mean
  over the collected sessions travels with it (`PREGOES_DO_PREMIO = 60` cap,
  `MIN_PREGOES_DO_PREMIO = 5` floor). The futures history began on 22/10/2026:
  a percentile was deliberately not built on 14 points.
- **No up/down colour on the premium**: green and coral mean gain and loss.
- **The DAP floor applies** (`PRAZO_MINIMO_CURVA`, the distorted short end):
  a bond maturing before the first usable vertex has no reading. Coupons that
  fall before it are discounted flat at that vertex — a few basis points on a
  long bond's price.

**"Parado, 12 meses"** (`paradoEm12Meses`): what the bond returns in a year if
the futures curve stays exactly where it is and the bond keeps today's premium
over it. A year on it is a year shorter, so its rate becomes that of a shorter
point: `taxaRolada = taxa + (futuro a um ano dali − futuro hoje)`, both futures
rates computed flow by flow on the same curve. Carry is the return with the
rate unchanged; roll-down is the rest. Negative roll is real: the DAP curve is
inverted between 2035 and 2040 today.

- **Coupons paid in the year are reinvested at the bond's own rate.** The first
  version summed them without reinvesting, under a comment calling the
  difference "hundredths". It was a full point: a Prefixado com juros at 14.6%
  showed 13.6% of carry, making every coupon bond look worse than the
  zero-coupon of the same maturity because of the sum alone. The side-by-side
  table exposed it. With reinvestment, carry equals the bond's rate for any
  bond, and `verificar.mjs` pins that on a flat curve, with and without coupon.
- **`null` rather than a guess**: bond maturing within the horizon, or a curve
  that does not reach today's term or the term a year from now.
- "Hipótese, não previsão" stays on screen; for an IPCA+ the figures are real
  ("acima da inflação"); everything is gross of tax.

## The Focus survey: what economists expect, beside what prices embed

`dados/focus.json` holds the median of the BCB's Focus survey: expected Selic
per Copom meeting and expected IPCA per calendar year. It is a **collector**
source (`providers/focus.js`, section 0b of the collector — before the
Treasury, for the same reason as B3), with keep-previous-on-failure, and the
file is rewritten **only when its content changes**, so `atualizadoEm` does not
produce a commit and a deploy per run.

**Keep-previous has a deadline.** If the newest survey date in the file is more
than `LIMITE_DIAS_FOCUS` (14) days old, the collector exits 1 at the very end,
beside the futures alarm and after the Treasury has been written. The survey's
date is a Friday and it is published weekly, so one missed week passes and two
do not. Without it, a changed API would have frozen the file with every run
green and the screens showing a weeks-old survey beside today's prices.

- **Mercado**: with Focus collected, the implied-Selic table's third column
  becomes the survey's median for the same meeting, and the per-meeting move
  drops to a second, smaller line under the implied target. Still three
  columns. The meeting is matched by the name the survey gives it — "R8/2026",
  the 8th ordinary meeting of the year — derived from the position of the date
  in `REUNIOES_COPOM` (`rotuloFocus`).
- **Curva**: under the implied-inflation chart, a card with the yearly medians
  and, where the periods coincide, the survey's average inflation between today
  and the prefixado's maturity beside the implied figure (`focusNoPeriodo`:
  geometric mean, each year weighted by the fraction inside the period).
  **Beyond the survey's reach the field is `null`** — repeating the last median
  would be inventing the long-run expectation. In the current year the
  full-year median stands in for the remaining months; the ⓘ says so.
- Without the file (the seed, until the first collection) both screens are
  exactly as before. `verificar.mjs` exercises that path.

**The API shape was not seen from the development sandbox** (the proxy refuses
`olinda.bcb.gov.br`). Field names came from the BCB open-data page and public
client libraries, so the parser finds fields by name, case-insensitively, and
returns an error with a sample instead of a number; the collector logs what
came, in dry-run too.

**Confirmed on a runner on 2026-11-13** (the dry-run of the branch that added
it): both queries answered on the first try with the fields as written —
Selic for 16 meetings (`R8/2026` 13.75%, `R1/2027` 13.75%, `R2/2027` 13.5%…),
IPCA for 2026–2030 (5.2195%, 4.9005%, 4%, 4%, 3.935%), survey date 2026-11-06.
The medians come with four decimals; the screen shows two.

`baseCalculo` splits two response windows (0 and 1) and the documentation
reached does not say which is which. The app uses 0 and the collector logs
both. In that same run base 1 read `R2/2027` 13.75% against base 0's 13.5%,
and IPCA 2027 4.9879% against 4.9005% — consistent with 1 being a shorter,
more recent window, but that is a reading of one day, not a confirmation. Read
the runner log before trusting a change here.

## The daily brief: the one place prose is not computed

`dados/resumo.json` holds two or three short paragraphs describing the day,
written by a model and shown on the Painel under "gerado por IA". It is the
only text in the app that does not come out of a sum, and everything about it
is built around that.

**How it runs.** `.github/scripts/gerar-resumo.mjs` runs in the collection
workflow, **after** the collector and **in a separate process** — `cache.js`
loads `dados/` once at module load, so the collector's own process still sees
yesterday. It builds the facts, calls the API once, validates, and writes the
file, which the workflow's existing commit step versions. `server/resumo.js`
holds everything that is not the network call (facts, request, validator) so
`verificar.mjs` can exercise it.

- **Only public data goes in the request**: `getTitulos()`, the implied Selic
  and the Brazil headlines. The server never knew positions, alerts or stars,
  so they cannot leak — and the brief is the same for everyone.
- **The facts arrive as formatted text**, each rate with its unit ("a.a. acima
  do IPCA (taxa real)" / "a.a. nominal"), so the model never sees a real and a
  nominal rate as the same kind of number.
- **The validator is the guard, not the prompt** (`validarResumo`). A number
  in the text that is not among the facts rejects the whole brief — including a
  number the model *derived* (a sum, a rounding). So does advice wording
  ("oportunidade", "hora de comprar"), any formatting, and a text over 160
  words. One retry, telling the model what was refused; a second refusal means
  no brief that day. Never loop until it passes — that teaches the text to
  dodge the check.
- **The screen only shows a brief for the prices on screen**: `getTitulos`
  drops it when `dataDosPrecos` differs from the newest price date. Yesterday's
  brief under today's numbers would be the app contradicting itself.
- **One call per price date.** The collector runs five times a day and prices
  change once; the script exits early when the file already covers the date.
- **It can never fail the collection.** Both steps are `continue-on-error`,
  run only when the secret exists (`TEM_CHAVE`, at job level because a step's
  own `env` is not readable in its `if`) and only on the default branch. On
  work branches a dry-run prints the facts instead.

**The request** (`montarPedido`): the official SDK, model `claude-opus-5-5`,
adaptive thinking, `effort: "medium"`, and the server-side refusal fallback
(`client.beta.messages.create` with `betas: ["server-side-fallback-2026-07-01"]`,
`fallbacks: "default"`). No `temperature` and no `budget_tokens` — this model
rejects both. The script checks `stop_reason` (`refusal`, `max_tokens`) before
reading content. Changing the model is a one-line edit of `MODELO`; re-read
the current API documentation before touching the other parameters, since
these shapes change faster than this file.

**The key** is `ANTHROPIC_API_KEY`, a repository secret the owner adds in
GitHub (Settings → Secrets and variables → Actions). The SDK reads it from the
environment; it appears in no file. It must not be added to Vercel — nothing
at request time calls the model.

What the brief still cannot promise, and the ⓘ says: the numbers are checked,
the *reading* is not. It can tie a move to a headline that did not cause it.

## Light theme

Three positions — **Auto · Claro · Escuro** — on a selector in the footer
(`src/tema.js`). Auto is the default and follows the device.

- **The palette was rechosen, not inverted.** Tones that glow on ink vanish on
  paper: the dark theme's jade `#5fcf9e` gives 1.9:1 on white. Green, coral,
  amber and blue each have a light value picked for contrast, and
  `verificar.mjs` computes WCAG contrast for every text/background pair **in
  both themes** (≥ 4.5:1), including the derived tints (the number on its chip,
  the active chip). A colour that looks fine on the author's monitor is exactly
  what that check is for.
- **The light block exists twice in `styles.css` and must be identical**: once
  under `@media (prefers-color-scheme: light)` for Auto, once under
  `:root[data-tema="claro"]` for the explicit choice. Plain CSS cannot say
  "this block under either condition" without repeating it; `verificar.mjs`
  compares the two and fails if one changes alone, and also fails if a colour
  token of the dark theme has no light counterpart.
- **No literal colour outside the token blocks** — now enforced, not just
  asked. Three values that were written into rules became tokens for the light
  theme to override: `--bg-topo` (the glow at the top of the page),
  `--sombra` and `--veu` (shadow and backdrop of sheets).
- **`index.html` applies an explicit choice before first paint**, in a
  three-line inline script that reads the same `localStorage` key. Without it
  the app would open in the system theme and switch when the bundle ran:
  whoever chose light would see a dark flash on every open. The key is
  therefore duplicated (`CHAVE` in `tema.js`), as is each theme's `--bg` for
  the browser bar (`COR_DA_BARRA`, and the two `<meta name="theme-color">`);
  `verificar.mjs` compares all of them.
- **`color-scheme` is set per theme**, so what the browser draws itself — the
  select's arrow, the date field's calendar, scrollbars — matches.

The selector is in the footer because it is chosen once; in the header it would
compete with the brand and the date badge for 390px. `index.html` is precached,
so this change bumped `CACHE` in `public/sw.js` to `tesouro-tracker-v3`.

## After income tax: sourced, zero-coupon only

The Calculadora showed the value at maturity **gross**, with a sentence saying
so. Income tax takes 15–22.5% of the gain, and on an IPCA+ it falls on the
inflation correction too — so gross and what reaches the account can be far
apart, and the sentence never said how far. `src/impostos.js` (pure, exercised
by `verificar.mjs`) now computes the net figure, and a card shows it with the
tax in reais and the net annual rate beside the gross one.

**The rules are sourced, not remembered** — the repo's rule for facts.
Checked on 2026-11-10, and `CONFERIDO_EM` puts that date on screen:

- Regressive table by **calendar days** held — 22.5% up to 180, 20% to 360,
  17.5% to 720, 15% above: Lei 11.033/2004, art. 1º, repeated on the Receita
  Federal's "Tributação de 2026" page (updated 2026-04-27), in the row for
  fixed income in general.
- MP 1.303/2025, which would have replaced the table with a flat rate,
  **lapsed on 2025-10-08** without becoming law. If a flat rate is ever
  enacted, `FAIXAS_IR` is the one place to change — and re-check the source
  rather than trusting this paragraph.
- Custody fee: 0.20% a year on the bonds' value, charged by B3 each semester.

The official pages could not be opened from the session that wrote this (the
hosts are outside its network allowlist); the figures were read through search
results quoting those pages, and agree with each other. Open them before
changing a number.

What it deliberately does **not** compute, each stated on screen or in the ⓘ:

- **Coupon bonds.** Each coupon is taxed when paid, at the rate for the time
  since purchase, and on an NTN-B each coupon's amount depends on inflation up
  to its date. It can be approximated; it cannot be approximated and called
  net. Those bonds get one line saying so, with the table behind the ⓘ.
- **The custody fee.** It is charged on the bond's value along the way, and
  the path of the price to maturity is unknown today. The ⓘ gives the rate and
  its first-year size in reais.
- **Under 30 days to maturity** there is IOF as well, on a table the app does
  not carry: no figure rather than a figure without it.

**An IPCA+ needs an assumed inflation, and it is a field, not a constant.**
The tax is on the *nominal* gain, so the net in today's purchasing power
depends on how much inflation there is: more inflation, more tax on the same
real gain. The field starts at the 12-month IPCA — the one inflation number
the app already shows — and an empty or non-numeric field shows "informe a
inflação", never a net computed with zero. The card also prints the tax as a
share of the **real** gain (15% of the nominal gain was 21% of the real one on
the IPCA+ 2032 at 4.5% inflation), which is the number that says how big the
bite is.

Rates in the ⓘ are rendered from `FAIXAS_IR`, never typed into a sentence;
`verificar.mjs` fails if "22,5" or "17,5" appears in `Calculadora.jsx`, pins
the table and its boundaries (180/181, 360/361, 720/721), and re-derives the
IPCA+ figure by an independent formula.

## Who chooses the Painel's "Acompanhados de perto"

**The user does**, via the star on each row of the Títulos tab. The choice is
per-device (`localStorage`, see `src/destaques.js`) and never leaves the
browser.

The state lives in `App.jsx`, not in a screen: Títulos writes it and Painel
reads it, so it has to be common to both. `App` resolves it once and passes
`marcados` (a Set) plus the ready-made `itensDestaque` down.

Three states, and the last two are **not** the same thing:

| Stored | Meaning | Painel shows |
|---|---|---|
| absent (`null`) | never chose | the catalogue's `destaque` entries, so a fresh install isn't empty |
| `[...]` | chose these | those |
| `[]` | un-starred everything | the invitation to choose — **not** the defaults resurrected |

That last distinction matters: reviving defaults someone just removed would
read as the app ignoring them.

Two things deliberately follow the **user's** choice rather than the
catalogue's: the Painel's stale-price banner (warning about a bond nobody
tracks is noise; staying quiet about a tracked one is worse) and the ⭐ on the
Curva screen (otherwise the app would mark different bonds in two places).

The ⭐ in **`dados/ntnb.json` stays catalogue-driven** — that file is public and
a personal watchlist must not leak into it. Don't "unify" the two.

A Títulos row is a `<div>` with two buttons inside (open detail, toggle star),
not a single `<button>`: a button inside a button is invalid HTML and browsers
disagree on it — clicking the star would also open the detail.

## Family semantics (the thing that breaks if you're careless)

The same number means three different things across families:

| Family | `taxa` means | duration |
|---|---|---|
| ipca / ipca-juros | **real** % a.a. above IPCA | yes (coupon 6%) |
| prefixado / prefixado-juros | **nominal** % a.a., inflation not deducted | yes (coupon 10%) |
| selic | **spread** over Selic (ágio/deságio, can be negative) | **null by design** |

Everything downstream keys off this:

- `classificarTitulo()` in `server/util.js` is the single authority on family
  names (both long forms and ANBIMA acronyms) and carries `cupomAnual`.
  RendA+/Educa+ return `null` on purpose.
- `temDuration(tipo)` gates every duration computation. Do not "fix" the LFT by
  computing duration on its spread — a number with the look of analysis and the
  value of none.
- `unidadeTaxa(tipo)` in `src/format.js` is the display-side label. Never show
  a rate without it: an 8% real and a 13% nominal are not comparable, and the
  two yield curves are kept separate for the same reason (their gap is implied
  inflation).
- The Calculadora excludes LFT, and its terminal-value copy switches between
  "a preços de hoje" (IPCA+) and "reais nominais" (prefixado) — that switch is
  load-bearing honesty, not styling. Every mention of the rate itself comes from
  a single `rotuloTaxa` ("taxa real" / "taxa nominal") derived from `t.tipo`.
  Four separate places used to say "taxa real" unconditionally, so a Prefixado
  at 14% read as 14% *above* inflation — the numbers were right and the label
  was not. Never write either phrase by hand there; `verificar.mjs` fails if you
  do. The Alertas form had the same defect until 11/2026 — "taxa real" on a
  list that includes Prefixado and Selic — and now labels the target with
  `unidadeTaxa()` of the chosen maturity.

To add another family: teach `classificarTitulo()`, add the category in
`catalogo.js`, give it a sibling bridge file in the collector. Never reshape an
existing bridge file.

## Fed / ECB / news (the non-Tesouro sources)

- **Fed**: FRED's public `fredgraph.csv` (DFEDTARU/DFEDTARL) — key-less; the
  real FRED API needs a key, this endpoint doesn't. **ECB**: ECB Data Portal
  `csvdata` (DFR + MRR), key-less. Both are read by the **collector** (policy
  changes ~8×/year; twice daily is plenty) into `dados/global.json`, with
  keep-previous-on-failure per source — same contract as the CEPEA cache in
  Cana-Tracker. The Copom decision is derived live from SGS 432.
- "Decision dates" are **effective dates** derived from the series (the day the
  value changed), not meeting dates. The UI says "vigente desde" — keep it that
  way — **except when that date is still in the future**, where it says "a
  partir de". The ECB announces a change before it takes force (it starts with
  the next reserve maintenance period), so the ECB Data Portal series routinely
  carries a forward-dated row: on 13/09/2026 the screen read "vigente desde
  16/09/2026", which says nothing.

  The **rate shown is deliberately the new one**, not the one still in force.
  This screen is a market overview, and the announced rate is the one already
  priced in and the one anyone investing from here actually gets. Only the
  preposition changes. `vigencia()` in `src/format.js` owns the choice, compares
  in **America/Sao_Paulo** (past 21:00 a UTC comparison has already rolled the
  day and would call a rate that started today "future"), and `verificar.mjs`
  imports it and exercises all three branches — format.js has no imports of its
  own, so it loads in plain node. Never write either preposition by hand in
  `Mercado.jsx`; the check fails if you do.
- **Bolsas** (`INDICES` in `catalogo.js`): Yahoo Finance's public chart
  endpoint, request-time — Ibovespa `^BVSP`, S&P 500 `^GSPC`, Nasdaq Composite
  `^IXIC`, Dow Jones `^DJI`, AEX `^AEX`. They are **not** in `MACRO` — that list
  is "BCB SGS series", and the BCB does not publish equity indices among them.
  Guessing an SGS number would have labelled some unrelated series "IBOVESPA",
  so the Yahoo route was taken instead (the same one Cana-Tracker uses for NY
  contracts). `IBOVESPA` is derived from `INDICES`, not defined twice.
  `extrairSerie()` is pure and fixture-tested: the payload is deeply nested
  (`chart.result[0].indicators.quote[0].close`) and a careless refactor returns
  an empty array rather than throwing, which would show "—" with no clue why.
  Each index is a separate request under `allSettled`; a dead exchange lands in
  `indisponiveis` rather than vanishing from the screen.
- **News**: Google News RSS per region, regex-parsed (house rule: no deps),
  request-time with a 20-min in-process cache, best-effort via `allSettled` —
  one dead region never blanks the others. Headlines are context, not data: the
  screen links to original sources and says the selection is the aggregator's.
  The collector **probes** the feeds on every run and logs the result — that log
  is the only place with open network where the RSS parser can be checked
  against the real feed.

  **The feed is a search, and a search returns what matches the words, not
  what is news.** Measured on the live feed of 2026-11-09: two of the eight US
  headlines were "symbol__ Stock Quote Price and Forecast" (a CNN quote page
  with its template unfilled, twice), and the first Brazilian one was a
  university symposium notice that mentions "mercado financeiro".
  `extrairItens()` now works in four steps, **in this order**: read the whole
  feed (up to 100 items, not just the first eight — cutting before filtering
  returned fewer headlines than existed); drop non-headlines and duplicates;
  keep the first eight **in the aggregator's order**, which is its relevance
  ranking and the selection the screen says it shows; only then sort those by
  date, newest first.

  Only what has an **explainable rule** is dropped — judging relevance by regex
  would fake a curation the app does not do. `NAO_E_MANCHETE` has three rules,
  each describing a *kind of page*, never an outlet: unfilled template, quote
  page, event announcement. The event list is short on purpose: "congresso",
  "curso" and "conference" are excluded from it because "Congresso aprova…",
  "corte de juros em curso" and "press conference" are market headlines every
  day — `verificar.mjs` holds both sides. The collector logs what each rule
  discarded from the real feed (`descartadosDoFeed`), which is the only way to
  see a rule eating a real headline.

## Conventions

- **Portuguese everywhere** — identifiers (`carregar`, `pontos`,
  `desatualizado`, `vivo`), UI copy, and comments. Don't mix in English names.
  The one exception is `dados/*.json`, which is an interchange format: dot
  decimals and ISO dates, documented in the README.
- **No English verb with a Portuguese ending, anywhere that is written down.**
  "commitar", "setar", "parsear", "deployar" are spoken developer slang; they
  are not written Portuguese, and documentation is written Portuguese. An
  English **noun** is fine left alone — commit, deploy, parser, cache, branch,
  workflow, dry-run — so the fix is never to translate the noun, it is to drop
  the invented verb: "faz commit" not "commita", "definir" not "setar", "lê"
  not "parseia", "versionado" not "commitado". This applies to comments, the
  README, this file, commit messages, workflow step names and any UI copy.
- **Name a concept in Portuguese? Put the English in brackets once, where the
  concept is introduced** — "a ponte (*bridge*)", "teste de fumaça (smoke
  test)". Once, at the definition: the README section that explains it, or the
  header of the module that owns it. **Not** on every first occurrence per
  file — "fumaça" appears in five files and five brackets would be noise, not
  help. The bracket exists so a reader learns the correspondence one time,
  because the English is what they will meet in a GitHub button, a CLI flag or
  a log line. Italics for the English in Markdown; plain brackets in code
  comments, where italics do not render. This is the complement of the rule
  above, not a contradiction of it: when the English noun **is** the name of
  the thing (commit, branch, cache, parser, deploy, job, slug, payload,
  endpoint), it stays bare — never invent a Portuguese translation just to
  have something to put in brackets.
- **Comments explain *why*.** Every module opens with a header comment stating
  its job and the reasoning behind non-obvious choices (why the collector
  exists, why `createRequire` and not `readFile`, why parsing is tolerant).
  Match that density — it's the house style.
- **Numbers go through `src/format.js`** (`num`, `taxa`, `reais`, `pct`, `pp`,
  `anos`, `dataBR`, …) and render with the `mono` class. **`casas` is exact and
  honoured for any value**: `num()` builds one cached `Intl.NumberFormat` per
  decimal count with `minimumFractionDigits === maximumFractionDigits`, so the
  call site decides and a trailing zero is printed rather than dropped. That
  gives FX 4 decimals (`5,1500`), money 2 (`R$ 4.321,00`), duration 1
  (`2,7 a`) and index points 0 (`139.512`). Both halves matter: in a
  `tabular-nums` column a dropped zero misaligns the decimal separator and makes
  two quotes of the same precision look like they have different ones, and the
  old fixed ladder (0/2/3/4) silently routed every other request to the 2-decimal
  formatter — `num(v, 1)` rendered 2 decimals, so `anos()` showed `2,65 a` while
  the code asked for `2,7 a`. Nothing about that failed loudly; it was just noise
  on screen. Note `pct` vs `pp`:
  **prices** move in percent, **rates** move in percentage points. Mixing them
  is a real error, not a style nit.
- **Rate direction is inverted for colour.** Rate up = price down. `sinalTaxa()`
  exists for that; the sparkline takes `inverter`.
- **Design tokens only** — the custom properties at the top of `src/styles.css`.
  No hard-coded hexes or pixel gaps in components.
  - surfaces `--bg` `--surface` `--surface-2` `--line`
  - text `--text` `--muted`
  - semantics `--up` `--down` `--accent` `--accent-2`, and `--on-accent` for
    text on an accent fill (the wide-screen tab bar's active tab, `.btn-primary`)
  - `--bg-topo` `--sombra` `--veu` for the page glow, shadows and backdrops —
    every colour token has a value in each theme (see **Light theme**)
  - type `--display` and `--ui` (both **IBM Plex Sans**) `--mono` (IBM Plex
    Mono). One text family and its mono sibling, since the 2026-10 redesign:
    three unrelated faces on one screen (Space Grotesk heading, Inter body,
    Plex Mono figures) never looked like one thing. `--display` survives as a
    *role* even pointing at the same font — weight and size separate the two,
    and keeping the name leaves the distinction sayable.
  - **The mono is for numbers only.** Not for a sentence that happens to hold
    one: `.pricedate` was monospaced back when it was just a date, and by the
    time it carried "BCB / SGS (série 432)" it was a paragraph in a typewriter
    face. Tabular figures stay wherever digits need to line up.
  - layout `--s1`…`--s7` (4→48px) `--radius` `--maxw`
- **Text floor: 12px, everywhere** — axis labels, the source line, the unit
  under a rate, the bottom-bar labels. Until 11/2026 there were 10 and 11px in
  dozens of places (60 on Títulos alone) in grey on dark, the combination that
  reads worst on a phone. Text that does not fit at 12px needs another
  arrangement, not a smaller letter: the header tagline lost its capitals
  rather than its size. `verificar.mjs` fails on any `font-size` below 12 in
  `styles.css` or `fontSize` below 12 in a component.
- **Form fields are 16px, and that is not style.** Below 16px iOS Safari zooms
  the whole page when a field takes focus and does not zoom back; at 14px,
  tapping the search box on Títulos enlarged the screen.
- **Touch targets are 44px.** Controls that should look smaller keep the target
  with an invisible `::after` (chips, segments, the ⓘ, `.lat-link`); the star
  on Títulos, fields and buttons are simply 44px tall.
- **Real headings.** Each tab has an `<h1>` naming it, visually hidden
  (`.so-leitor`) because the lit tab already says it on screen; Detalhe's `<h1>`
  is the bond's name; section titles are `<h2 class="section-title">`. Before
  11/2026 the phone screens had no heading at all, so a screen reader could not
  move between sections.
- **Loading / error / empty states** come from `components/States.jsx`
  (`Loading`, `Skeletons`, `ErroBox`, `Vazio`, `AguardandoColeta`). Extend those
  rather than hand-rolling. `AguardandoColeta` is the pre-first-collection state
  — the repo ships with empty seed data files on purpose.
- **Server does the maths; components display.** Duration, convexity, coupon
  yield on price, staleness and statistics belong in `server/`. The one
  deliberate exception is the Calculadora's live client-side arithmetic, which
  only multiplies numbers the server already computed.
- **Missing data is `null`, rendered as `—`.** Never substitute 0 or a guess.
- Effects that set state use a local `vivo` flag to avoid updating an unmounted
  component.

### The icon is drawn, not an emoji

`MarcaIcone.jsx` (in the app, on tokens) and `public/icone.svg` (for the
favicon, the `apple-touch-icon` and the manifest, on literal hexes, since a
file served on its own cannot see custom properties) hold the **same** drawing.
Change one and change the other.

It replaced 🏛️ because an emoji is not our drawing: every platform ships its
own (colour on Apple, flat on Android, missing on some Linux), so the brand
changed face with the device — and on a home-screen shortcut that icon *is* the
app. `icone-192.png` and `icone-512.png` are rasterised from the same SVG for
the manifest; regenerate them if the drawing changes, and keep the artwork
inside ~68% of the canvas, because a maskable icon is cropped to a circle by
some launchers.

Changing anything precached (`/`, `/index.html`, `/manifest.webmanifest`) means
bumping `CACHE` in `public/sw.js` — it went to `tesouro-tracker-v2` with these
icons.

## Honest-caveats rule

The README lists real limitations: at least one business day of lag;
duration+convexity is a second-order approximation, not a repricing;
"compra"/"venda" are from the Treasury's point of view; everything is gross of
tax and custody fees except the Calculadora's one net-of-income-tax card (and
that one still leaves the custody fee out, and needs an assumed inflation for
an IPCA+) and the Carteira's "se vender hoje" line; terminal values are in
today's purchasing power; the Carteira's IPCA+ face value is derived, not
published, and its positions exist only on the device; the CDI comparison is
gross against gross; the portfolio's rate risk is a one-scenario
approximation; the spreadsheet import was written without a real B3 file; the
implied Selic is a reading of prices with a risk premium in it, not a
forecast; the daily brief is model-written prose whose numbers are checked and
whose reading is not; the replayed worst episodes are the worst the history
holds, not the worst possible, and treat the LFT as immune; the premium over
futures is partly structural and as noisy as it is large; "parado, 12 meses"
assumes a curve that does not move; the Focus survey is opinion. Every
screen carries the footer disclaimer: public sources, delayed, informational
only — **not investment advice**. If you add a feature with a similar caveat,
state it in the UI and the README instead of implying more precision than free
data supports.

## Deployment notes

- `api/*.js` are Vercel functions: `export default async function handler(req, res)`,
  params off `req.query`, 400 on a missing param, 404 when the slug is unknown,
  502 on upstream failure. Keep them thin. `titulos`, `detalhe` and `curva` use
  `s-maxage=1800, stale-while-revalidate=7200` (the base changes twice a day);
  `macro` and `cdi` use `s-maxage=3600, stale-while-revalidate=21600`.
- `server/cache.js` loads the JSON via `createRequire` **on purpose**, and every
  `require()` takes a **literal path written at the call site**. Both halves
  matter:
  - Don't "modernise" it to `readFile` — the tracer won't see the file.
  - Don't refactor the three requires into a `carregar(caminho)` helper. It
    looks identical and is not: `@vercel/nft` analyses statically, so a path
    arriving via a variable resolves to nothing, the JSON ships **outside** the
    function bundle, the `require` throws, the `try/catch` swallows it, and the
    deployed app sits in "aguardando coleta" forever — while the build, the
    local pre-flight and `verificar` all pass, because locally the files are
    just there on disk.

  This is not hypothetical: it broke the first Vercel deploy of this repo.
  `verificar.mjs` now fails if any `require()` in `cache.js` uses a non-literal
  path.
- **`vercel.json` belts what `cache.js` braces.** It declares
  `functions["api/*.js"].includeFiles = "dados/**"`, forcing the data files
  into every function bundle regardless of what the tracer concludes on its own.
  The literal-`require` rule above is still the primary mechanism and must stay
  — this is the second line of defence, because the failure it guards against
  is invisible everywhere except production: build, `verificar` and a local
  handler pre-flight all pass while the deployed app shows nothing. Two cheap
  guarantees are worth it for a fault with no local signal.

  Keep the pattern `api/*.js`, **not** `api/**/*.js`. The functions are all flat
  in `api/`, and Vercel **fails the build** when a `functions` pattern matches
  nothing — with `**` that hinges on the glob accepting zero segments, which is
  risk for no gain. A failed build is worse than the bug it guards: the previous
  deployment stays live and every later fix silently fails to ship. If a
  `api/sub/thing.js` ever appears, add an entry rather than switching to `**`.
- **`dados/` must never be added to `.gitignore` or a `.vercelignore`.** The
  data files are deliberately committed — that is the whole bridge — and
  ignoring them would empty the app in production while leaving dev perfect.
- The service worker (`public/sw.js`) is **network-first for navigation**,
  **cache-first for hashed `/assets/*`**, and never touches `/api/*` — the data
  store for offline use belongs to `src/api.js` (see **With no network** above),
  and the worker only spares that cache (`DADOS`) when it cleans up. `CACHE` is
  the version string to bump (`"tesouro-tracker-v1"`); `SHELL` is the precached
  list. (Same naming as Cana-Tracker, inverse of ETF Tracker.)
- `src/main.jsx` registers that worker in production, checks hourly, and reloads
  **once** when a new version installs over an existing controller.
- **Per-device user state lives in `localStorage`, never in the repo** — it is
  public, and what someone tracks reveals what they hold. Four keys, and they
  must stay distinct (`verificar.mjs` checks that):

  | Key | Written by | What |
  |---|---|---|
  | `tesouro-tracker-alertas` | `src/alertas.js` | rate alerts |
  | `tesouro-tracker-destaques` | `src/destaques.js` | which maturities show in the Painel |
  | `tesouro-tracker-posicoes` | `src/posicoes.js` | recorded purchases — the most sensitive of the four |
  | `tesouro-tracker-tema` | `src/tema.js` (and read by `index.html`) | light / dark choice |
- A broken change fails the Vercel build and the previous deploy stays live;
  `npm run build` locally is still the right pre-push check.

## Git

- Develop on the branch you were given; commit with clear pt-BR messages; push
  with `git push -u origin <branch>`.
- Don't open a PR unless the user asks.
- Expect automated `github-actions[bot]` commits touching `dados/` — rebase/pull
  before pushing rather than fighting them, and don't hand-edit those files.
