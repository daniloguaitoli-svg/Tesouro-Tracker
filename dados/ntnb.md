# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-08T00:35:48.324Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 7.32% | 4035.05 | 2.409 a | 2.244 | -2.21% | 2.28% | 04/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.42% | 4671.66 | 3.268 a | 3.042 | -2.98% | 3.11% | 04/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.51% | 4560.77 | 4.756 a | 4.424 | -4.29% | 4.55% | 04/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.55% | 3169.55 | 5.651 a | 5.254 | -5.09% | 5.42% | 04/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.5% | 4385.26 | 6.596 a | 6.136 | -5.89% | 6.38% | 04/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.53% | 2603.89 | 8.377 a | 7.79 | -7.45% | 8.13% | 04/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.37% | 4358.37 | 7.703 a | 7.174 | -6.83% | 7.52% | 04/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.3% | 4368.07 | 9.064 a | 8.447 | -7.95% | 8.95% | 04/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.25% | 1845.06 | 13.611 a | 12.691 | -11.83% | 13.56% | 04/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.28% | 4219.5 | 10.849 a | 10.113 | -9.37% | 10.86% | 04/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.23% | 1331.41 | 18.321 a | 17.086 | -15.55% | 18.63% | 04/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.28% | 4221 | 11.9 a | 11.092 | -10.12% | 12.06% | 04/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.24% | 922.91 | 23.54 a | 21.95 | -19.44% | 24.46% | 04/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.26% | 4117.92 | 12.876 a | 12.004 | -10.83% | 13.18% | 04/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.29% | 4138.33 | 13.192 a | 12.295 | -10.98% | 13.61% | 04/12/2026 |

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
