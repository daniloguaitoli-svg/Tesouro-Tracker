# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-21T20:19:35.897Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 7.02% | 4083.98 | 2.373 a | 2.217 | -2.18% | 2.25% | 18/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.23% | 4724.14 | 3.234 a | 3.016 | -2.95% | 3.08% | 18/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.42% | 4604.02 | 4.723 a | 4.396 | -4.27% | 4.53% | 18/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.47% | 3200.37 | 5.615 a | 5.225 | -5.06% | 5.39% | 18/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.39% | 4439.08 | 6.567 a | 6.115 | -5.87% | 6.36% | 18/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.42% | 2640.67 | 8.341 a | 7.765 | -7.43% | 8.1% | 18/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.29% | 4407.24 | 7.676 a | 7.155 | -6.81% | 7.5% | 18/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.15% | 4447.66 | 9.062 a | 8.457 | -7.96% | 8.96% | 18/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.09% | 1893 | 13.575 a | 12.677 | -11.81% | 13.54% | 18/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.15% | 4298.48 | 10.866 a | 10.141 | -9.39% | 10.89% | 18/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.1% | 1368.62 | 18.286 a | 17.073 | -15.54% | 18.61% | 18/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.15% | 4305.55 | 11.949 a | 11.151 | -10.17% | 12.13% | 18/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.11% | 954.72 | 23.504 a | 21.944 | -19.43% | 24.45% | 18/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.13% | 4205.44 | 12.952 a | 12.09 | -10.9% | 13.28% | 18/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.15% | 4233.25 | 13.308 a | 12.42 | -11.08% | 13.76% | 18/12/2026 |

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
