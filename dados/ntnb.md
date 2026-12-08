# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-08T22:28:31.910Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 7.24% | 4043.89 | 2.409 a | 2.246 | -2.21% | 2.28% | 07/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.36% | 4682.05 | 3.269 a | 3.045 | -2.98% | 3.11% | 07/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.49% | 4566.64 | 4.757 a | 4.425 | -4.29% | 4.56% | 07/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.53% | 3174.15 | 5.651 a | 5.255 | -5.09% | 5.42% | 07/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.49% | 4389.7 | 6.596 a | 6.137 | -5.89% | 6.38% | 07/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.52% | 2606.97 | 8.377 a | 7.791 | -7.45% | 8.13% | 07/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.36% | 4363.23 | 7.704 a | 7.176 | -6.83% | 7.52% | 07/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.28% | 4377.18 | 9.069 a | 8.453 | -7.95% | 8.95% | 07/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.23% | 1850.47 | 13.611 a | 12.693 | -11.83% | 13.56% | 07/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.25% | 4234 | 10.861 a | 10.127 | -9.38% | 10.88% | 07/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.2% | 1338.78 | 18.321 a | 17.091 | -15.55% | 18.63% | 07/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.25% | 4236.74 | 11.919 a | 11.113 | -10.14% | 12.09% | 07/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.2% | 931.41 | 23.54 a | 21.959 | -19.45% | 24.47% | 07/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.23% | 4134.41 | 12.902 a | 12.032 | -10.85% | 13.21% | 07/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.26% | 4155.28 | 13.224 a | 12.329 | -11.01% | 13.65% | 07/12/2026 |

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
