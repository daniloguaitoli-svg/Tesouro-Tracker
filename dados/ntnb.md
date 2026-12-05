# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-05T09:39:08.230Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 7.26% | 4038 | 2.417 a | 2.253 | -2.22% | 2.29% | 03/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.37% | 4675.87 | 3.277 a | 3.052 | -2.99% | 3.12% | 03/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.43% | 4574.11 | 4.766 a | 4.436 | -4.31% | 4.57% | 03/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.46% | 3182.61 | 5.659 a | 5.266 | -5.1% | 5.43% | 03/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.4% | 4409.54 | 6.61 a | 6.155 | -5.91% | 6.4% | 03/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.42% | 2624.69 | 8.385 a | 7.806 | -7.46% | 8.15% | 03/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.27% | 4387.1 | 7.722 a | 7.199 | -6.85% | 7.54% | 03/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.17% | 4413.72 | 9.101 a | 8.492 | -7.99% | 9% | 03/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.11% | 1877.02 | 13.619 a | 12.715 | -11.85% | 13.58% | 03/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.15% | 4272.92 | 10.91 a | 10.182 | -9.43% | 10.94% | 03/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.09% | 1362.84 | 18.329 a | 17.116 | -15.57% | 18.66% | 03/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.15% | 4279.96 | 11.992 a | 11.192 | -10.21% | 12.18% | 03/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.1% | 951.15 | 23.548 a | 21.987 | -19.47% | 24.51% | 03/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.14% | 4175.41 | 12.987 a | 12.121 | -10.93% | 13.31% | 03/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.16% | 4202.85 | 13.341 a | 12.449 | -11.11% | 13.79% | 03/12/2026 |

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
