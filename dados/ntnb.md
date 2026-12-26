# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-26T00:14:37.011Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 6.92% | 4104.6 | 2.361 a | 2.208 | -2.17% | 2.24% | 23/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.08% | 4759.08 | 3.223 a | 3.01 | -2.95% | 3.07% | 23/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.33% | 4635.61 | 4.713 a | 4.391 | -4.26% | 4.52% | 23/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.39% | 3223.08 | 5.603 a | 5.218 | -5.06% | 5.38% | 23/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.33% | 4468.24 | 6.559 a | 6.111 | -5.87% | 6.36% | 23/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.37% | 2658.6 | 8.329 a | 7.758 | -7.42% | 8.09% | 23/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.31% | 4413.6 | 7.662 a | 7.14 | -6.8% | 7.48% | 23/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.23% | 4430.38 | 9.032 a | 8.423 | -7.93% | 8.92% | 23/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.22% | 1867.41 | 13.563 a | 12.65 | -11.79% | 13.51% | 23/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.19% | 4293.33 | 10.838 a | 10.111 | -9.36% | 10.86% | 23/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.16% | 1358.54 | 18.274 a | 17.053 | -15.52% | 18.59% | 23/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.19% | 4298.67 | 11.911 a | 11.112 | -10.14% | 12.09% | 23/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.16% | 947.01 | 23.492 a | 21.922 | -19.42% | 24.43% | 23/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.15% | 4207.27 | 12.923 a | 12.06 | -10.88% | 13.25% | 23/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.18% | 4229.59 | 13.263 a | 12.375 | -11.04% | 13.71% | 23/12/2026 |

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
