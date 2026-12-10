# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-10T01:34:09.588Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 7.35% | 4035.51 | 2.401 a | 2.236 | -2.2% | 2.27% | 08/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.46% | 4669.69 | 3.26 a | 3.034 | -2.97% | 3.1% | 08/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.59% | 4548.31 | 4.746 a | 4.411 | -4.28% | 4.54% | 08/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.63% | 3158.8 | 5.643 a | 5.243 | -5.08% | 5.4% | 08/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.59% | 4364.63 | 6.582 a | 6.118 | -5.87% | 6.36% | 08/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.62% | 2587.79 | 8.369 a | 7.776 | -7.44% | 8.11% | 08/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.42% | 4346.22 | 7.69 a | 7.158 | -6.82% | 7.5% | 08/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.35% | 4353.1 | 9.045 a | 8.426 | -7.93% | 8.92% | 08/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.3% | 1834.83 | 13.603 a | 12.678 | -11.82% | 13.54% | 08/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.3% | 4214.29 | 10.833 a | 10.096 | -9.35% | 10.84% | 08/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.23% | 1332.45 | 18.313 a | 17.079 | -15.54% | 18.62% | 08/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.31% | 4210.29 | 11.872 a | 11.063 | -10.1% | 12.03% | 08/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.26% | 919.59 | 23.532 a | 21.939 | -19.43% | 24.45% | 08/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.29% | 4106.34 | 12.842 a | 11.97 | -10.8% | 13.14% | 08/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.31% | 4131.42 | 13.162 a | 12.266 | -10.95% | 13.58% | 08/12/2026 |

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
