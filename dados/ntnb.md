# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-05T19:23:10.571Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 7.32% | 4035.05 | 2.417 a | 2.252 | -2.22% | 2.29% | 04/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.42% | 4671.66 | 3.276 a | 3.05 | -2.99% | 3.11% | 04/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.51% | 4560.77 | 4.764 a | 4.431 | -4.3% | 4.56% | 04/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.55% | 3169.55 | 5.659 a | 5.261 | -5.1% | 5.42% | 04/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.5% | 4385.26 | 6.604 a | 6.143 | -5.9% | 6.39% | 04/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.53% | 2603.89 | 8.385 a | 7.798 | -7.46% | 8.14% | 04/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.37% | 4358.37 | 7.711 a | 7.182 | -6.84% | 7.53% | 04/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.3% | 4368.07 | 9.072 a | 8.455 | -7.95% | 8.96% | 04/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.25% | 1845.06 | 13.619 a | 12.698 | -11.83% | 13.56% | 04/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.28% | 4219.5 | 10.857 a | 10.121 | -9.37% | 10.87% | 04/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.23% | 1331.41 | 18.329 a | 17.094 | -15.55% | 18.63% | 04/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.28% | 4221 | 11.907 a | 11.099 | -10.13% | 12.07% | 04/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.24% | 922.91 | 23.548 a | 21.958 | -19.44% | 24.47% | 04/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.26% | 4117.92 | 12.884 a | 12.012 | -10.84% | 13.19% | 04/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.29% | 4138.33 | 13.2 a | 12.303 | -10.99% | 13.62% | 04/12/2026 |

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
