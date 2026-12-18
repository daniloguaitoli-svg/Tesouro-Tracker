# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-18T02:29:52.862Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 7.08% | 4072.26 | 2.377 a | 2.22 | -2.18% | 2.25% | 16/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.3% | 4706.82 | 3.237 a | 3.017 | -2.95% | 3.08% | 16/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.5% | 4580.62 | 4.725 a | 4.395 | -4.27% | 4.52% | 16/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.56% | 3180.32 | 5.619 a | 5.224 | -5.06% | 5.38% | 16/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.48% | 4407.78 | 6.565 a | 6.108 | -5.86% | 6.35% | 16/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.52% | 2616.12 | 8.345 a | 7.762 | -7.42% | 8.1% | 16/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.39% | 4368.99 | 7.669 a | 7.141 | -6.8% | 7.48% | 16/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.25% | 4403.4 | 9.044 a | 8.432 | -7.93% | 8.93% | 16/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.19% | 1866.26 | 13.579 a | 12.668 | -11.81% | 13.53% | 16/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.2% | 4270.11 | 10.85 a | 10.121 | -9.37% | 10.87% | 16/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.13% | 1359.52 | 18.29 a | 17.072 | -15.54% | 18.61% | 16/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.24% | 4256.04 | 11.894 a | 11.091 | -10.12% | 12.06% | 16/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.22% | 930.52 | 23.508 a | 21.925 | -19.42% | 24.43% | 16/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.2% | 4163.61 | 12.896 a | 12.03 | -10.85% | 13.21% | 16/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.23% | 4185.03 | 13.225 a | 12.333 | -11.01% | 13.66% | 16/12/2026 |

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
