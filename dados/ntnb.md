# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-11T04:30:14.816Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 7.19% | 4051.59 | 2.397 a | 2.236 | -2.2% | 2.27% | 09/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.31% | 4692.88 | 3.257 a | 3.035 | -2.97% | 3.1% | 09/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.44% | 4580.4 | 4.746 a | 4.417 | -4.29% | 4.55% | 09/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.48% | 3185.06 | 5.639 a | 5.246 | -5.08% | 5.41% | 09/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.45% | 4404 | 6.587 a | 6.13 | -5.88% | 6.38% | 09/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.48% | 2617.2 | 8.365 a | 7.783 | -7.44% | 8.12% | 09/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.31% | 4382.37 | 7.698 a | 7.174 | -6.83% | 7.52% | 09/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.23% | 4399.17 | 9.068 a | 8.456 | -7.96% | 8.96% | 09/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.18% | 1863.7 | 13.599 a | 12.688 | -11.82% | 13.55% | 09/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.19% | 4263.16 | 10.874 a | 10.144 | -9.39% | 10.89% | 09/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.13% | 1355.94 | 18.31 a | 17.091 | -15.55% | 18.63% | 09/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.21% | 4258.95 | 11.933 a | 11.131 | -10.15% | 12.11% | 09/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.18% | 936.24 | 23.528 a | 21.952 | -19.44% | 24.46% | 09/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.19% | 4157.62 | 12.924 a | 12.057 | -10.87% | 13.24% | 09/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.21% | 4184.29 | 13.266 a | 12.374 | -11.04% | 13.7% | 09/12/2026 |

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
