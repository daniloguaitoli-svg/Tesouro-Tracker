# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-12T04:20:00.722Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 7.15% | 4056.79 | 2.397 a | 2.237 | -2.2% | 2.27% | 10/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.34% | 4690.45 | 3.257 a | 3.034 | -2.97% | 3.1% | 10/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.48% | 4574.14 | 4.745 a | 4.415 | -4.28% | 4.54% | 10/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.53% | 3177.98 | 5.639 a | 5.244 | -5.08% | 5.41% | 10/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.45% | 4405.76 | 6.587 a | 6.13 | -5.88% | 6.38% | 10/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.48% | 2618.24 | 8.365 a | 7.783 | -7.44% | 8.12% | 10/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.35% | 4371.53 | 7.694 a | 7.167 | -6.82% | 7.51% | 10/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.26% | 4389.74 | 9.061 a | 8.448 | -7.95% | 8.95% | 10/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.21% | 1857.34 | 13.599 a | 12.685 | -11.82% | 13.55% | 10/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.21% | 4256.17 | 10.866 a | 10.135 | -9.39% | 10.88% | 10/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.15% | 1351.84 | 18.31 a | 17.088 | -15.55% | 18.63% | 10/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.23% | 4251.14 | 11.92 a | 11.117 | -10.14% | 12.09% | 10/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.19% | 934.55 | 23.528 a | 21.95 | -19.44% | 24.46% | 10/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.2% | 4154.23 | 12.915 a | 12.048 | -10.87% | 13.23% | 10/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.22% | 4180.74 | 13.256 a | 12.363 | -11.03% | 13.69% | 10/12/2026 |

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
