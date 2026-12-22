# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-22T18:02:08.942Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 7.05% | 4083.4 | 2.369 a | 2.213 | -2.18% | 2.25% | 21/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.22% | 4728.06 | 3.23 a | 3.013 | -2.95% | 3.08% | 21/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.42% | 4606.48 | 4.719 a | 4.393 | -4.26% | 4.52% | 21/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.47% | 3202.08 | 5.611 a | 5.221 | -5.06% | 5.38% | 21/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.43% | 4430.6 | 6.561 a | 6.107 | -5.86% | 6.35% | 21/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.47% | 2631.85 | 8.337 a | 7.758 | -7.42% | 8.09% | 21/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.34% | 4393.84 | 7.667 a | 7.143 | -6.8% | 7.48% | 21/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.24% | 4416.32 | 9.038 a | 8.428 | -7.93% | 8.93% | 21/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.2% | 1867.78 | 13.571 a | 12.66 | -11.8% | 13.52% | 21/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.22% | 4270.36 | 10.834 a | 10.104 | -9.36% | 10.85% | 21/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.18% | 1350.77 | 18.282 a | 17.057 | -15.52% | 18.59% | 21/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.22% | 4274.39 | 11.899 a | 11.098 | -10.13% | 12.07% | 21/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.18% | 940.67 | 23.5 a | 21.926 | -19.42% | 24.43% | 21/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.18% | 4182.34 | 12.905 a | 12.04 | -10.86% | 13.22% | 21/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.22% | 4198.94 | 13.228 a | 12.337 | -11.01% | 13.66% | 21/12/2026 |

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
