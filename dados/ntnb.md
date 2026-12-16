# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-16T20:20:53.283Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 7.12% | 4066.51 | 2.385 a | 2.226 | -2.19% | 2.26% | 15/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.31% | 4702.91 | 3.245 a | 3.024 | -2.96% | 3.09% | 15/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.5% | 4578.16 | 4.732 a | 4.402 | -4.27% | 4.53% | 15/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.55% | 3180.27 | 5.627 a | 5.232 | -5.07% | 5.39% | 15/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.48% | 4405.42 | 6.573 a | 6.116 | -5.87% | 6.36% | 15/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.51% | 2616.75 | 8.353 a | 7.77 | -7.43% | 8.11% | 15/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.38% | 4369.78 | 7.678 a | 7.151 | -6.81% | 7.49% | 15/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.24% | 4404.79 | 9.054 a | 8.442 | -7.94% | 8.94% | 15/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.18% | 1867.65 | 13.587 a | 12.677 | -11.81% | 13.54% | 15/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.21% | 4263.54 | 10.854 a | 10.124 | -9.38% | 10.87% | 15/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.15% | 1354.17 | 18.298 a | 17.077 | -15.54% | 18.61% | 15/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.22% | 4263.25 | 11.915 a | 11.113 | -10.14% | 12.09% | 15/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.17% | 940.29 | 23.516 a | 21.943 | -19.43% | 24.45% | 15/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.21% | 4156.41 | 12.895 a | 12.028 | -10.85% | 13.21% | 15/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.23% | 4182.82 | 13.233 a | 12.341 | -11.02% | 13.67% | 15/12/2026 |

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
