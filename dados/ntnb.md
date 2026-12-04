# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-04T08:39:37.327Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 7.23% | 4039.16 | 2.417 a | 2.254 | -2.22% | 2.29% | 02/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.33% | 4679.74 | 3.277 a | 3.053 | -2.99% | 3.12% | 02/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.4% | 4578.4 | 4.767 a | 4.438 | -4.31% | 4.57% | 02/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.44% | 3184.69 | 5.659 a | 5.267 | -5.1% | 5.43% | 02/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.38% | 4413.23 | 6.611 a | 6.157 | -5.91% | 6.41% | 02/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.4% | 2627.75 | 8.385 a | 7.807 | -7.47% | 8.15% | 02/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.27% | 4385.39 | 7.722 a | 7.199 | -6.85% | 7.54% | 02/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.18% | 4408.26 | 9.099 a | 8.489 | -7.99% | 8.99% | 02/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.13% | 1871.52 | 13.619 a | 12.713 | -11.85% | 13.58% | 02/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.15% | 4271.27 | 10.91 a | 10.182 | -9.43% | 10.94% | 02/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.09% | 1362.31 | 18.329 a | 17.116 | -15.57% | 18.66% | 02/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.15% | 4278.3 | 11.992 a | 11.192 | -10.21% | 12.18% | 02/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.1% | 950.79 | 23.548 a | 21.987 | -19.47% | 24.51% | 02/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.12% | 4183.94 | 13.004 a | 12.14 | -10.94% | 13.34% | 02/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.15% | 4206.46 | 13.352 a | 12.461 | -11.12% | 13.8% | 02/12/2026 |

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
