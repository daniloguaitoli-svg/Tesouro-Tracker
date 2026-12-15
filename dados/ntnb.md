# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-15T08:45:27.901Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 7.15% | 4060.06 | 2.389 a | 2.229 | -2.19% | 2.26% | 11/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.33% | 4695.69 | 3.249 a | 3.027 | -2.96% | 3.09% | 11/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.48% | 4577.88 | 4.737 a | 4.407 | -4.28% | 4.54% | 11/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.53% | 3180.59 | 5.631 a | 5.237 | -5.08% | 5.4% | 11/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.44% | 4412.06 | 6.58 a | 6.124 | -5.88% | 6.37% | 11/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.46% | 2624.47 | 8.357 a | 7.777 | -7.44% | 8.12% | 11/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.34% | 4378.22 | 7.687 a | 7.161 | -6.82% | 7.5% | 11/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.22% | 4408.17 | 9.062 a | 8.452 | -7.95% | 8.95% | 11/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.16% | 1870.67 | 13.591 a | 12.683 | -11.82% | 13.55% | 11/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.18% | 4272.59 | 10.87 a | 10.142 | -9.39% | 10.89% | 11/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.11% | 1362.21 | 18.302 a | 17.087 | -15.55% | 18.63% | 11/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.19% | 4273.57 | 11.938 a | 11.138 | -10.16% | 12.11% | 11/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.14% | 945.63 | 23.52 a | 21.952 | -19.44% | 24.46% | 11/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.17% | 4172.65 | 12.933 a | 12.068 | -10.88% | 13.25% | 11/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.19% | 4199.69 | 13.28 a | 12.389 | -11.06% | 13.72% | 11/12/2026 |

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
