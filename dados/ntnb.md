# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-30T01:23:05.501Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 6.89% | 4108.32 | 2.345 a | 2.194 | -2.16% | 2.23% | 28/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.05% | 4764.57 | 3.208 a | 2.996 | -2.93% | 3.06% | 28/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.3% | 4642.94 | 4.698 a | 4.378 | -4.25% | 4.51% | 28/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.36% | 3228.98 | 5.587 a | 5.204 | -5.04% | 5.36% | 28/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.33% | 4469.42 | 6.543 a | 6.096 | -5.85% | 6.34% | 28/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.38% | 2657.24 | 8.313 a | 7.742 | -7.41% | 8.08% | 28/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.34% | 4405.32 | 7.643 a | 7.12 | -6.78% | 7.46% | 28/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.26% | 4420.35 | 9.01 a | 8.4 | -7.9% | 8.9% | 28/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.26% | 1858.47 | 13.548 a | 12.631 | -11.77% | 13.49% | 28/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.23% | 4277.13 | 10.806 a | 10.077 | -9.33% | 10.82% | 28/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.21% | 1347.36 | 18.258 a | 17.03 | -15.5% | 18.56% | 28/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.23% | 4280.74 | 11.869 a | 11.068 | -10.1% | 12.04% | 28/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.21% | 936.93 | 23.476 a | 21.897 | -19.4% | 24.4% | 28/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.2% | 4183.1 | 12.864 a | 12 | -10.82% | 13.18% | 28/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.22% | 4209.83 | 13.204 a | 12.315 | -10.99% | 13.64% | 28/12/2026 |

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
