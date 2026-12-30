# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-30T23:25:56.508Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 6.94% | 4105.85 | 2.345 a | 2.193 | -2.16% | 2.23% | 29/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.1% | 4759.82 | 3.207 a | 2.995 | -2.93% | 3.06% | 29/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.36% | 4633.11 | 4.696 a | 4.374 | -4.25% | 4.5% | 29/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.42% | 3220.55 | 5.587 a | 5.201 | -5.04% | 5.36% | 29/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.39% | 4455.38 | 6.539 a | 6.089 | -5.85% | 6.33% | 29/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.44% | 2646.29 | 8.313 a | 7.738 | -7.4% | 8.07% | 29/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.4% | 4388.79 | 7.636 a | 7.11 | -6.77% | 7.45% | 29/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.35% | 4389.33 | 8.99 a | 8.374 | -7.88% | 8.87% | 29/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.36% | 1836.09 | 13.548 a | 12.619 | -11.76% | 13.47% | 29/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.29% | 4253.53 | 10.782 a | 10.049 | -9.31% | 10.79% | 29/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.27% | 1334.34 | 18.258 a | 17.021 | -15.49% | 18.55% | 29/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.28% | 4259.31 | 11.836 a | 11.033 | -10.07% | 12% | 29/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.25% | 929.23 | 23.476 a | 21.889 | -19.39% | 24.39% | 29/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.24% | 4165.2 | 12.83 a | 11.963 | -10.79% | 13.13% | 29/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.26% | 4191.31 | 13.161 a | 12.27 | -10.96% | 13.58% | 29/12/2026 |

## Como ler

- **Taxa real** — juros ao ano *acima* do IPCA. É a taxa de compra (recompra do
  Tesouro); títulos fora de oferta deixam de publicar a taxa de venda, mas seguem
  publicando esta.
- **PU** — preço unitário em reais, do mesmo lado da taxa.
- **Duration** — prazo médio ponderado dos fluxos, em anos (Macaulay). Para o
  Tesouro IPCA+ sem cupom, é igual ao prazo; com juros semestrais é bem menor,
  porque parte do dinheiro volta antes.
- **Dur. mod.** — duration modificada: a variação percentual aproximada do preço
  para cada 1 ponto percentual de variação da taxa.
- **+1 p.p. / −1 p.p.** — quanto o preço se move hoje se a taxa real subir ou cair
  1 ponto percentual, já com o termo de convexidade (por isso não são simétricos).
- ⭐ marca os vencimentos acompanhados de perto.
- Os números usam **ponto decimal** e as datas dos arquivos .json usam **ISO
  (aaaa-mm-dd)**. É um arquivo de intercâmbio: o ponto decimal evita a ambiguidade
  do formato brasileiro para quem lê por máquina. Na tabela acima as datas
  aparecem em dd/mm/aaaa por legibilidade.

## Ressalvas

- Os dados têm defasagem de pelo menos um dia útil: o arquivo do Tesouro é de
  fechamento e este retrato é gerado uma vez por dia.
- Prazo, duration e sensibilidade usam dias úteis/252, a convenção oficial do
  Tesouro e da ANBIMA. O calendário são os feriados nacionais.
- A sensibilidade é uma aproximação de segunda ordem (duration + convexidade), não
  uma reprecificação exata.
- Uso informativo. Não é recomendação de investimento.
