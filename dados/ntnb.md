# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-24T00:29:53.697Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 6.97% | 4092.75 | 2.361 a | 2.207 | -2.17% | 2.24% | 22/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.13% | 4743.39 | 3.223 a | 3.008 | -2.95% | 3.07% | 22/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.37% | 4619.08 | 4.712 a | 4.388 | -4.26% | 4.52% | 22/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.43% | 3210.5 | 5.603 a | 5.216 | -5.06% | 5.38% | 22/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.38% | 4446.53 | 6.556 a | 6.105 | -5.86% | 6.35% | 22/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.43% | 2641.45 | 8.329 a | 7.753 | -7.42% | 8.09% | 22/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.32% | 4402.46 | 7.661 a | 7.139 | -6.8% | 7.48% | 22/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.24% | 4418.65 | 9.03 a | 8.42 | -7.92% | 8.92% | 22/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.22% | 1864.04 | 13.563 a | 12.65 | -11.79% | 13.51% | 22/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.2% | 4281.26 | 10.834 a | 10.106 | -9.36% | 10.85% | 22/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.16% | 1356.09 | 18.274 a | 17.053 | -15.52% | 18.59% | 22/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.2% | 4286.15 | 11.904 a | 11.105 | -10.13% | 12.08% | 22/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.17% | 943.23 | 23.492 a | 21.92 | -19.42% | 24.43% | 22/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.16% | 4194.63 | 12.914 a | 12.051 | -10.87% | 13.23% | 22/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.19% | 4216.75 | 13.252 a | 12.364 | -11.03% | 13.69% | 22/12/2026 |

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
