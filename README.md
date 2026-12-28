# Tesouro Tracker

**App no ar:** [tesouro-tracker.vercel.app](https://tesouro-tracker.vercel.app)

Acompanha títulos do **Tesouro Direto** a partir de fontes públicas e gratuitas.
PWA em React + Vite, instalável no celular, usável em qualquer navegador.

**Escopo: as três famílias clássicas do Tesouro Direto** — Tesouro IPCA+
(NTN-B, com e sem cupom), Tesouro Prefixado (LTN e NTN-F) e Tesouro Selic
(LFT) — com taxa, preço unitário e **duration** por vencimento, as curvas de
juros (real e nominal), as decisões de política monetária do Copom, do Fed e do
BCE, câmbio PTAX, CDI × Selic e manchetes de mercado por região.
(Tesouro RendA+ e Educa+ ficam fora: amortização mensal pede outra escala.)

Irmão do ETF Tracker, do Cana & Etanol Tracker, do Soja Tracker e do Café
Tracker — mesma arquitetura, mesma disciplina de fontes.

**Voz do design:** "caderneta do Tesouro" — azul-tinta profundo, um acento
azul-centáurea, todo número em monoespaçada tabular.

---

## A ponte: dados legíveis por máquina

A **ponte** (*bridge*) é o motivo principal do repositório existir. O arquivo
oficial do Tesouro tem dezenas de MB e cresce todo dia — grande demais para
muitas ferramentas baixarem, e atrás de um domínio que nem sempre é
alcançável. Um job agendado lê esse arquivo uma vez por dia e destila o
resultado em **dois arquivos pequenos, versionados neste repositório**:

| Arquivo | Para quê |
|---|---|
| [`dados/painel.json`](dados/painel.json) | **o retrato da aba Painel**: destaques + moldura macro — comece por aqui |
| [`dados/painel.md`](dados/painel.md) | o mesmo, em tabela |
| [`dados/ntnb.json`](dados/ntnb.json) | NTN-B: retrato do dia com duration — consumo por máquina |
| [`dados/ntnb.md`](dados/ntnb.md) | o mesmo retrato em tabela — leitura humana |
| [`dados/prefixado.json`](dados/prefixado.json) | LTN e NTN-F: taxas **nominais**, com duration |
| [`dados/selic.json`](dados/selic.json) | LFT: ágio/deságio sobre a Selic (sem duration, por construção) |
| [`dados/global.json`](dados/global.json) | Fed e BCE: taxa vigente e última decisão |
| [`dados/inflacao.json`](dados/inflacao.json) | CPI dos EUA e HICP da Zona do Euro, Holanda e Itália: **nível** mensal do índice, não a variação |
| [`dados/historico.json`](dados/historico.json) | a série diária por vencimento, todas as famílias — o que o app usa |
| [`dados/episodios.json`](dados/episodios.json) | os piores dia, semana e mês do histórico: a alta de taxa por família e por prazo em cada janela candidata |
| [`dados/focus.json`](dados/focus.json) | pesquisa Focus do Banco Central: Selic esperada por reunião do Copom e IPCA esperado por ano (mediana) |
| [`dados/resumo.json`](dados/resumo.json) | o resumo do dia, **escrito por um modelo de IA** a partir dos números acima — texto, não dado (ver abaixo) |

O `ntnb.json` mantém o formato de sempre: cada família nova ganhou um arquivo
**irmão**, nunca uma mudança no que já era consumido.

Como o repositório é público, eles ficam legíveis **sem token nenhum**:

```
https://raw.githubusercontent.com/daniloguaitoli-svg/Tesouro-Tracker/main/dados/ntnb.json
https://raw.githubusercontent.com/daniloguaitoli-svg/Tesouro-Tracker/main/dados/ntnb.md
https://raw.githubusercontent.com/daniloguaitoli-svg/Tesouro-Tracker/main/dados/historico.json
```

> O trecho depois do nome do repositório é a **branch padrão**. As URLs acima
> supõem que ela se chame `main`. Se a padrão tiver outro nome, troque `main`
> por ele — ou renomeie a branch padrão para `main` (página *Branches* do
> repositório, ícone de lápis) e as URLs acima passam a valer como estão. O
> coletor não depende disso: ele grava na branch padrão, qualquer que seja o
> nome dela.

Formato de `ntnb.json` (um objeto por vencimento, dentro de `titulos`):

```json
{
  "slug": "ipca-juros-2032-08-15",
  "nome": "Tesouro IPCA+ 2032 (juros semestrais)",
  "vencimento": "2032-08-15",
  "comCupom": true,
  "destaque": true,
  "data": "2026-08-20",
  "taxa": 7.05, "taxaCompra": 7.05, "taxaVenda": 7.11,
  "pu": 4312.45, "puCompra": 4312.45, "puVenda": 4298.10,
  "duration": {
    "macaulayAnos": 5.128, "modificada": 4.841, "convexidade": 30.364,
    "variacaoPrecoMais1pp": -4.69, "variacaoPrecoMenos1pp": 4.99
  }
}
```

Números com **ponto decimal** e datas em **ISO** — é um arquivo de intercâmbio,
não uma tela. As taxas são **reais** (ao ano, acima do IPCA).

---

## Fontes

| Fonte | O que dá | Como |
|---|---|---|
| **Tesouro Transparente** | preço e taxa de compra e venda, por título e por dia, desde 2002 | CSV público, sem chave — lido pelo job agendado |
| **Banco Central (SGS)** | IPCA, Selic meta, CDI, PTAX USD e EUR — e a última decisão do Copom, derivada da série da meta | API pública, sem chave |
| **FRED (St. Louis Fed)** | meta dos Fed Funds (teto e piso) e a data de vigência da última decisão; CPI dos EUA e HICP europeu | CSV público `fredgraph.csv`, sem chave — lido pelo job agendado |
| **ECB Data Portal** | taxas de depósito e de refinanciamento do BCE | API pública em CSV, sem chave — lido pelo job agendado |
| **Google News (RSS)** | manchetes de mercado (Brasil, EUA, Europa), com link para a fonte original | RSS público, sem chave — melhor esforço |
| **Yahoo Finance** | Ibovespa (`^BVSP`), fechamento diário | endpoint público de gráficos, sem chave — melhor esforço |
| **Banco Central (Expectativas de Mercado)** | pesquisa Focus: mediana da Selic por reunião do Copom e do IPCA por ano | API pública (Olinda/OData), sem chave — lida pelo job agendado |
| **ANBIMA** (mercado secundário) | taxa indicativa e bid/ask do secundário | **fora do ar hoje**: o caminho público responde 404 (ver abaixo). Sempre foi enriquecimento, nunca requisito — o app funciona inteiro sem ela, e por isso a ANBIMA não é creditada no rodapé |

**Nenhuma chave de API é necessária.** Todas as fontes são gratuitas e abertas.
A única chave que o repositório conhece é **opcional** e não é de fonte de
dados: `ANTHROPIC_API_KEY`, um segredo do GitHub Actions que liga o resumo do
dia (ver **O resumo do dia** abaixo). Sem ela o app funciona inteiro, só sem
aquele cartão.

Duas variáveis opcionais, nenhuma delas segredo:

| Variável | Onde | Efeito |
|---|---|---|
| `TESOURO_DESDE` | coletor | data inicial da série (padrão `2019-01-01`) |
| `ANBIMA_MS_URL` | coletor | molde da URL do arquivo do secundário, com `{ddmmyy}` |

### Sobre a API do ANBIMA Feed

O `mercado-secundario-TPF` com OAuth2 (`client_credentials`) **não** é usado
aqui, e é uma decisão consciente: o ANBIMA Feed é um produto **contratado**,
gratuito apenas para associados da ANBIMA — não há `client_id`/`client_secret`
self-service para pessoa física. Este repositório é sem segredos por princípio,
como os irmãos. A via pública entrega o essencial (taxa indicativa, compra e
venda por título). Se um dia houver credencial, o lugar de plugar é
`server/providers/anbima.js` — a interface para o datalayer não muda.

> **Estado real da fonte ANBIMA (conferido em 21/08/2026):** o caminho histórico
> `/informacoes/merc-sec/arqs/ms{ddmmyy}.txt` responde **404**. As ferramentas de
> títulos públicos da ANBIMA migraram para a plataforma **ANBIMA Data**
> (`data.anbima.com.br`), e o arquivo diário antigo saiu do ar nesse formato.
>
> **Nenhuma URL nova foi chutada no lugar.** Em vez disso, o endereço é
> configurável: defina `ANBIMA_MS_URL` (com o marcador `{ddmmyy}`) no workflow
> quando souber o caminho certo, e o provider passa a funcionar sem mudança de
> código. O parser é tolerante — detecta separador, acha colunas por regex no
> cabeçalho e **devolve uma amostra do arquivo em vez de inventar número** —
> então uma execução basta para confirmar o formato de qualquer URL nova.
>
> **O app funciona inteiro sem essa fonte:** ela é enriquecimento (a taxa
> indicativa do secundário), nunca requisito.

---

## Consumindo estes dados de fora

Se outra ferramenta (um assistente, um script) precisa destes números todo dia,
o arquivo por onde começar é **`dados/painel.json`** — pequeno, sem chave, com
os títulos em destaque e a moldura macro num objeto só.

As instruções prontas para colar no projeto que vai consumir estão em
[`INSTRUCOES-ASSISTENTE.md`](INSTRUCOES-ASSISTENTE.md): o que cada campo
significa, quando o arquivo muda, e o que **não** concluir dele.

## Escolhendo o que aparece no Painel

A seção **Acompanhados de perto** mostra os vencimentos que *você* escolher: na
aba **Títulos**, toque na estrela (☆) de cada um. A escolha fica guardada só
naquele aparelho (`localStorage`) — nada disso sobe para o repositório, que é
público. Numa instalação nova, o Painel nasce com os vencimentos marcados no
catálogo, para não abrir vazio; a partir da primeira estrela, quem manda é você.

O aviso de "cotações desatualizadas" e o ⭐ da aba Curva seguem a mesma escolha.
Já o ⭐ do arquivo `dados/ntnb.json` continua vindo do catálogo — aquele arquivo
é público e não carrega preferência pessoal.

## Registrando o que você tem (aba Carteira)

Na aba **Carteira** você registra cada compra com os quatro números do extrato
do Tesouro Direto — título, data, quantidade e valor investido — e o app mostra,
por título e no total:

- **quanto vale hoje**, pelo preço de recompra do Tesouro, e o resultado sobre o
  que você investiu (contando os cupons já recebidos);
- **quanto sobra se vender hoje**, depois do imposto de renda (títulos sem
  cupom);
- **quanto você recebe se levar ao vencimento**: em reais nominais num
  prefixado, a preços de hoje num IPCA+.

E, para a carteira inteira:

- **contra o CDI** — quanto o mesmo dinheiro, nas mesmas datas, teria rendido
  no CDI, e que fração disso a carteira fez;
- **risco de juros** — a duration da carteira, o que 1 ponto percentual a mais
  ou a menos em todas as taxas faz com o valor de hoje, e a repartição por
  indexador e por ano de vencimento;
- **o que ainda entra, ano a ano** — cupons e vencimentos se nada for vendido.

**Fica só no aparelho.** As compras são guardadas no `localStorage` e as contas
são feitas no navegador: nenhuma quantidade, valor ou data de compra é enviada
a servidor nenhum — o app não tem conta, e o código é público. Para comparar
com o CDI o app baixa a série inteira do CDI, igual para todo mundo, e faz a
conta no aparelho; o pedido não leva nada seu.

**Cópia e importação.** "Exportar cópia" gera um arquivo com as compras, e
"Restaurar de arquivo" acrescenta as de um arquivo desses às que já existem
(nunca apaga). É a única cópia fora do aparelho: trocar de aparelho ou limpar
os dados do navegador sem ela apaga a lista. "Importar de planilha" lê linhas
copiadas do extrato da B3 (Área do Investidor) ou da corretora — acha as
colunas pelo nome, fica só com as compras e mostra uma prévia, com o que ficou
de fora e por quê, antes de gravar. O extrato da corretora continua sendo o
registro oficial.

## O que o mercado embute para a Selic (aba Mercado)

A partir dos contratos de DI futuro que o coletor já lê da B3, a aba Mercado
mostra quanto de alta ou de corte os preços põem em cada uma das próximas
quatro reuniões do Copom, e a meta que isso implica. É a leitura de preços, não
uma previsão — ver as ressalvas.

**Ao lado, o que os economistas esperam.** A pesquisa Focus do Banco Central dá
a mediana da Selic para cada reunião, e a tabela a mostra na coluna vizinha à
dos preços. Preço carrega prêmio de risco; pesquisa, não — a distância entre as
duas colunas é a leitura. O mesmo vale para a inflação, na aba Curva: sob a
inflação implícita aparece o IPCA que a pesquisa espera para cada ano e, no
período em que as duas coisas se comparam, a média dele ao lado da implícita.

## O título contra o mercado futuro (abas Curva e Detalhe)

Duas leituras de cada título do Tesouro contra a curva de juros futuros da B3
(DI futuro para o Prefixado, cupom de IPCA — DAP — para o IPCA+):

- **o prêmio**: quanto o título paga acima do futuro no mesmo prazo, com os
  preços da **mesma data** nas duas pontas, e a média disso nos pregões que o
  app já coletou;
- **parado, em 12 meses**: o que o título rende em um ano se a curva de futuros
  ficar exatamente onde está — o *carrego* (a taxa correndo) mais a *rolagem*
  (com um ano a menos de prazo, o título passa a valer a taxa de um ponto mais
  curto da curva).

Na aba Curva as duas vêm numa tabela, título a título; no Detalhe, para o
título aberto.

## Os piores momentos, repetidos na sua carteira (aba Carteira)

O cenário de "1 ponto em todas as taxas" é uma régua, não um dia que existiu.
No cartão de risco, logo abaixo dele, o app mostra o que o **pior dia, a pior
semana e o pior mês do histórico** fariam com o que você tem hoje: a alta de
taxa daquele período — diferente no IPCA+ e no Prefixado, diferente no curto e
no longo — aplicada a cada título seu, que é recalculado pelo fluxo de caixa.
As janelas candidatas são as maiores altas médias do IPCA+ e do Prefixado e,
para cada título que existe hoje, a maior alta no prazo dele. A escolha do
"pior" entre elas é feita no aparelho, para a sua carteira: o pior mês de
quem só tem IPCA+ não é o de quem só tem Prefixado, nem o de quem tem o curto
o de quem tem o longo.

## O resumo do dia (IA, opcional)

Quando há preço novo, o job de coleta pode enviar a um modelo de linguagem
(Claude, pela API da Anthropic) os números que o app já calcula — o que cada
título fez no dia, quem mais mexeu por família, o que o DI embute para o Copom
— e as manchetes do Brasil, e versionar o parágrafo que volta em
`dados/resumo.json`. O Painel o mostra marcado como **gerado por IA**.

- **Só dado público vai no pedido.** Carteira, alertas e estrelas ficam no
  aparelho e o servidor nem os conhece; o resumo é o mesmo para todo mundo.
- **O texto é conferido antes de publicar**: um número que não esteja entre os
  enviados, linguagem de recomendação ou formatação derrubam o resumo inteiro,
  e o dia fica sem ele.
- **É opcional e desligado por padrão.** Só roda se o repositório tiver o
  segredo `ANTHROPIC_API_KEY` (Settings → Secrets and variables → Actions). A
  chave nunca entra no código, no app nem nas funções da Vercel — só no job. É
  uma chamada por dia de preço novo; a coleta nunca falha por causa dela.

Para ver o que seria enviado, sem chamar a API:
`node .github/scripts/gerar-resumo.mjs --dry-run`.

## Tela larga e tema

Num computador (ou tablet deitado), a aba **Títulos** vira uma tabela por
família, e clicar no nome de uma coluna ordena por ela; Calculadora, Alertas e
Carteira passam a ter o formulário ao lado do resultado.

O app tem tema **claro** e **escuro**. Por padrão segue o do aparelho; o seletor
"Tema", no rodapé, fixa um dos dois naquele aparelho.

## Duration: por que ela está aqui

Duas NTN-B com a mesma taxa não são o mesmo investimento. A **duration** é o
prazo médio ponderado dos fluxos — e a escala de sensibilidade a juros:

- **Tesouro IPCA+** (sem cupom) — pagamento único no vencimento, então a
  duration **é igual ao prazo**. É o formato mais sensível a juros.
- **Tesouro IPCA+ com Juros Semestrais** — cupom de 6% a.a. em duas parcelas
  (15/02 e 15/08, ou 15/05 e 15/11, conforme o vencimento). Parte do dinheiro
  volta antes, então a duration é **bem menor que o prazo**.

O app mostra a duration de Macaulay (anos), a modificada (variação % do preço
por ponto percentual de taxa) e o efeito concreto de ±1 p.p., já com o termo de
convexidade — que é o que torna a subida e a descida assimétricas.

A tela **Calculadora** aplica isso a um valor: quanto uma mudança de taxa tira
(ou põe) na posição hoje, e o que ela entrega até o vencimento — bruto e, para
os títulos sem cupom, depois do imposto de renda.

No **Painel**, um seletor escolhe o período das variações de cada cartão
(1 dia, 1 semana ou 1 mês). Na tela de um título, uma linha diz onde a taxa de
hoje está dentro do período do gráfico: acima da de quantos % dos dias.

---

## Comandos

```bash
npm install
npm run dev         # Vite + a API de desenvolvimento; host exposto na LAN
npm run build       # build de produção
npm run verificar   # carrega server/ e confere os invariantes
npm run preview

node .github/scripts/coletar-tesouro.mjs --dry-run   # coleta e só relata
node .github/scripts/coletar-tesouro.mjs             # coleta e grava dados/
```

**Rode `build` e `verificar` — um não cobre o outro.** O `vite build` empacota
só o `src/`; o `verificar.mjs` carrega o `server/` de verdade e confere as
identidades da matemática do título, o parser do CSV contra o cabeçalho
documentado, a regra dos três lugares e as constantes duplicadas. A CI roda os
dois em todo pull request.

---

## Como os dados chegam ao ar

1. `.github/workflows/coletar-tesouro.yml` roda cinco vezes por dia, todo dia:
   11:23, 14:23, 17:23, 20:23 e 23:23 UTC (8h, 11h, 14h, 17h e 20h de Brasília).
   O minuto quebrado é de propósito — o GitHub descarta execuções agendadas na
   virada da hora quando está sob carga, e foi o que aconteceu aqui.
2. O coletor lê o CSV do Tesouro em streaming, destila e grava `dados/`.
3. O bot faz o commit das mudanças — e esse commit dispara um deploy novo na
   Vercel.

Espere commits frequentes de `github-actions[bot]` com a mensagem
"Dados: coleta automatica das NTN-B". Não edite `dados/` à mão.

> O GitHub **suspende workflows agendados após 60 dias sem atividade** no
> repositório. Se a coleta parar sozinha, reative na aba Actions.

Numa branch `claude/**`, o mesmo workflow roda em **dry-run**: baixa, lê e
relata, sem gravar nem fazer commit. É como se confere que os parsers ainda batem
com o formato real das fontes antes de o código chegar ao `main`.

---

## Ampliando o escopo

A ampliação para Prefixado e Selic seguiu os seams descritos desde o primeiro
commit — `classificarTitulo()` em `server/util.js` é o único lugar que conhece
os nomes das famílias, os slugs são prefixados por tipo, o catálogo só rotula e
os arquivos-ponte crescem por irmãos. Se um dia entrar outra família:

1. ensine `classificarTitulo()` a reconhecê-la (e decida se ela tem duration);
2. acrescente a categoria em `server/catalogo.js`;
3. dê a ela um arquivo-ponte irmão no coletor — nunca mude o formato de um
   arquivo que alguém já consome.

RendA+ e Educa+ continuam fora **de propósito**: são títulos com amortização
mensal, e mostrá-los na escala de duration destes seria a escala errada com
cara de análise.

## Ressalvas honestas

Este app é deliberadamente explícito sobre o que **não** sabe:

- **Defasagem.** O arquivo do Tesouro é de fechamento e sai com pelo menos um
  dia útil de atraso — às vezes mais, e em lote: já ficou parado três dias e
  depois publicou três datas de uma vez. Nada aqui é tempo real. Todo item
  carrega a data do preço, e os desatualizados são marcados.
- **Convenção de tempo.** Prazo, duration, sensibilidade e valor final usam
  **dias úteis/252**, a convenção do Tesouro e da ANBIMA, contados a partir da
  liquidação (na véspera de 24/12 e de 31/12, quando o Tesouro Direto não
  liquida, isso dá um dia útil a menos). O calendário é o dos
  feriados nacionais, calculado por regra (datas fixas + as móveis derivadas da
  Páscoa), então não cobre feriado estadual ou municipal — que também não entram
  no calendário da ANBIMA. Até 10/2026 a conta era em dias corridos/365: ficava
  dentro de 0,12 p.p. na duration, mas inflava o valor final em até 1,08% no
  vencimento mais longo. `npm run verificar` confere a convenção reconstruindo
  o PU oficial das LTN a partir da taxa publicada.
- **Sensibilidade é aproximação.** Duration + convexidade é uma expansão de
  segunda ordem, não uma reprecificação exata.
- **"Compra" e "venda" são do ponto de vista do Tesouro.** *Venda* é o Tesouro
  vendendo ao investidor; *compra* é a recompra antecipada. Títulos fora de
  oferta deixam de publicar os campos de venda e seguem publicando os de compra
  — por isso a taxa de referência do app é a de compra. Os dois vêm preservados
  no JSON, com o nome de origem, para quem consumir decidir.
- **Bruto de custos, com uma exceção.** Nada aqui desconta imposto de renda nem
  taxa de custódia, salvo o cartão "Depois do imposto de renda" da Calculadora.
  Ele vale para título **sem cupom**, comprado hoje e levado ao vencimento, pela
  tabela regressiva da Lei 11.033/2004 (22,5% até 180 dias corridos, 20% até
  360, 17,5% até 720, 15% acima), conferida em 10/11/2026. Não desconta a taxa
  de custódia da B3 (0,20% ao ano), não cobre IOF (resgate em menos de 30 dias)
  e não é calculado para títulos com juros semestrais, em que o imposto é
  cobrado a cada cupom. Num IPCA+ o imposto incide também sobre a correção pela
  inflação, então o líquido depende de uma **inflação suposta**, que é um campo
  da tela. Regra de imposto muda por lei: confira antes de decidir por ela.
- **A variação do preço some quando há cupom no período.** No pregão anterior à
  data de um cupom o preço do título cai o valor do pagamento, sem perda para
  quem o tem. O app não mostra essa queda como variação: o chip traz
  "— cupom". A variação da taxa continua valendo.
- **O percentil da taxa não é previsão.** Ele compara a taxa de hoje com a do
  próprio título no período escolhido — e o título fica mais curto a cada dia,
  então parte da diferença para o passado é o prazo encolhendo.
- **Valor no vencimento em poder de compra de hoje.** A correção pelo IPCA vem
  por cima; projetar em reais nominais exigiria adivinhar a inflação futura.
- **A Carteira é uma estimativa, não um extrato.** O valor de hoje usa o preço
  de recompra com ao menos um dia útil de atraso. O resultado é bruto; o "se
  vender hoje" desconta só o imposto de renda, não a taxa de custódia, e não
  existe para títulos com cupom nem para compras com menos de 30 dias (IOF). O
  valor de face de um IPCA+ (o VNA) não é publicado no arquivo do Tesouro: o
  app o tira do preço e da taxa do dia — a conta fecha com 0,03% de diferença
  entre todos os vencimentos. Os cupons já recebidos de uma NTN-B saem desse
  mesmo valor, e são aproximados; os de uma compra anterior a 2019 o app não
  conhece, e avisa. O valor no vencimento de títulos diferentes **não é
  somado**: reais nominais e reais de hoje não são a mesma moeda.
- **A comparação com o CDI é bruta contra bruta.** Nem o resultado da carteira
  nem o CDI têm imposto descontado, e o CDI é uma régua, não um produto: um CDB
  ou um fundo rende uma parte dele. Ficar abaixo do CDI por um tempo não diz que
  a compra foi ruim — o preço de um título longo cai quando o juro sobe, e
  levado ao vencimento ele paga a taxa contratada do mesmo jeito.
- **O risco da carteira é um cenário.** "Todas as taxas, 1 ponto, ao mesmo
  tempo" não é como o mercado se move: o juro real e o nominal não andam juntos
  nem do mesmo tamanho. É a mesma aproximação de duration + convexidade do
  resto do app, somada título a título.
- **A importação de planilha foi escrita sem um extrato real da B3 em mãos**, a
  partir dos nomes de coluna usuais (produto, data, movimentação, quantidade,
  valor da operação). Por isso nada é gravado sem a prévia: confira as linhas
  antes de confirmar. Vendas e resgates não são lidos.
- **Os piores momentos não são o pior possível.** São os piores que o
  histórico do app contém (ele começa em 2019), e não são previsão. O que se
  repete é a alta de taxa por família e por prazo, interpolada entre os
  vencimentos que existiam na época; fora desse intervalo vale a alta da ponta
  mais próxima. Para um título só, é exatamente o pior que o histórico tem; com
  vários, o pior é uma soma, e pode haver uma janela fora das candidatas que
  tire um pouco mais. O Tesouro Selic entra como se não mexesse — numa crise de
  verdade ele também pode cair um pouco, e a conta não vê isso.
- **O prêmio sobre o futuro não é "barato ou caro".** Parte dele é permanente:
  o futuro é taxa entre bancos e o título é dívida do Tesouro, a taxa do Tesouro
  Direto aqui é a de recompra, e as duas fontes não fecham no mesmo instante do
  dia. De um dia para o outro ele oscila por um valor do tamanho dele mesmo
  (medido nos primeiros 12 pregões: 0,03 a 0,15 p.p.). O histórico de futuros do
  app começou em outubro de 2026 e cresce um pregão por dia: a média só ganha
  sentido com o tempo.
- **"Parado, em 12 meses" é uma hipótese.** Supõe que a curva de futuros não
  se mexa em um ano e que o título mantenha o prêmio de hoje sobre ela — o que
  quase nunca acontece. Serve para comparar títulos entre si. É bruto de
  imposto, é rendimento acima da inflação no IPCA+, e conta os cupons do
  período reaplicados à taxa do próprio título.
- **A pesquisa Focus é opinião, não resultado**, e também erra. O app usa a
  mediana. Para comparar com a inflação implícita, tira a média composta das
  medianas anuais entre hoje e o vencimento, usando no ano corrente a mediana do
  ano inteiro como ritmo dos meses que faltam; além do alcance da pesquisa (uns
  quatro anos) não há comparação, em vez de uma expectativa de longo prazo
  inventada.
- **A Selic implícita no DI não é previsão.** A taxa a termo carrega prêmio de
  risco, então a curva costuma embutir mais alta (ou menos corte) do que o que
  acontece. A conta supõe que o juro só muda em reunião do Copom e para em
  quatro reuniões: adiante os vencimentos mensais quase não negociam. As datas
  das reuniões vêm do calendário divulgado pelo Banco Central, que pode mudar.
- **O resumo do dia é texto de um modelo de IA.** Os números são conferidos
  contra os do app, a leitura não: ele pode ligar um movimento a uma notícia
  que não o causou. Descreve, não recomenda.
- **Alertas são por dispositivo** (`localStorage`), conferidos quando o app
  abre: um alerta atingido aparece no Painel e na navegação. Não há
  notificação em segundo plano.
- **Sem rede, o app mostra o último dado que este aparelho viu**, e diz isso
  numa faixa em todas as telas, com a hora em que guardou. O que o aparelho
  nunca abriu (um título, um período) continua indisponível sem rede.
- **Vencimentos são descobertos do arquivo**, não de uma lista chutada. Um
  vencimento que não esteja no catálogo aparece com rótulo genérico — nunca com
  dado inventado.
- **Títulos já vencidos ficam fora das telas e do arquivo-ponte.** Eles
  continuam no arquivo do Tesouro e no histórico, mas cotar um título vencido
  não significa nada: a taxa é calculada sobre um prazo que tende a zero, o que
  produz números absurdos (a coleta real trouxe uma NTN-B 2026 a 13,32% e uma
  2019 a −0,94%). Num arquivo que outra ferramenta lê como verdade, isso é pior
  do que ausência.

- **Prefixado é nominal.** As taxas de LTN/NTN-F são cheias, sem correção pela
  inflação — não compare com as taxas reais das NTN-B; a diferença entre as
  duas curvas é a inflação implícita.
- **LFT não tem duration** por construção: é pós-fixada e a "taxa" cotada é
  ágio/deságio sobre a Selic (pode ser negativa).
- **EUR/USD é cruzamento, não cotação negociada.** O SGS não publica o par: a
  linha sai das duas pernas em real da PTAX (R$ por € ÷ R$ por US$), o que a faz
  fechar com as duas linhas acima dela na tela — e a torna o euro-dólar
  *implícito* no fixing do Banco Central, por volta das 13h, não o par negociado
  naquele instante. As três linhas se leem igual: XXX/YYY é o preço de XXX em
  YYY, ou seja reais por dólar, reais por euro e dólares por euro (~1,15).

- **"Vigente desde", não "decidido em".** As datas de Copom/Fed/BCE são o dia
  em que a taxa nova passou a valer, derivado das séries — não a data da
  reunião.
- **Manchetes são contexto, não dado.** Vêm por RSS (Google News), a seleção é
  do agregador, cada link leva à fonte original, e uma região fora do ar
  simplesmente aparece vazia.

**Uso informativo. Não é recomendação de investimento.**
