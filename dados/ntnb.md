# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-11-30T02:00:10.302Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 6.92% | 4062.95 | 2.433 a | 2.275 | -2.24% | 2.31% | 27/11/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.05% | 4714.61 | 3.295 a | 3.078 | -3.01% | 3.14% | 27/11/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.18% | 4618.08 | 4.788 a | 4.467 | -4.34% | 4.6% | 27/11/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.22% | 3218.14 | 5.675 a | 5.292 | -5.13% | 5.46% | 27/11/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.19% | 4460.09 | 6.64 a | 6.194 | -5.94% | 6.45% | 27/11/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.22% | 2661.87 | 8.401 a | 7.835 | -7.49% | 8.18% | 27/11/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.12% | 4427.98 | 7.755 a | 7.239 | -6.89% | 7.59% | 27/11/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.02% | 4463.62 | 9.15 a | 8.55 | -8.04% | 9.06% | 27/11/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 6.98% | 1905.41 | 13.635 a | 12.745 | -11.87% | 13.62% | 27/11/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.01% | 4327.86 | 10.982 a | 10.263 | -9.5% | 11.03% | 27/11/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 6.97% | 1389.02 | 18.345 a | 17.15 | -15.6% | 18.7% | 27/11/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.01% | 4341.22 | 12.1 a | 11.307 | -10.31% | 12.31% | 27/11/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 6.98% | 975.11 | 23.563 a | 22.026 | -19.5% | 24.55% | 27/11/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 6.99% | 4246 | 13.132 a | 12.274 | -11.06% | 13.49% | 27/11/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 6.99% | 4286.92 | 13.543 a | 12.659 | -11.28% | 14.04% | 27/11/2026 |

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
