# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-02T09:07:48.502Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 7.21% | 4037.84 | 2.425 a | 2.262 | -2.23% | 2.3% | 30/11/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.28% | 4683.23 | 3.285 a | 3.062 | -3% | 3.13% | 30/11/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.4% | 4574.77 | 4.775 a | 4.446 | -4.31% | 4.58% | 30/11/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.44% | 3182.16 | 5.667 a | 5.274 | -5.11% | 5.44% | 30/11/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.41% | 4401.59 | 6.617 a | 6.161 | -5.91% | 6.41% | 30/11/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.44% | 2617.47 | 8.393 a | 7.812 | -7.47% | 8.15% | 30/11/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.33% | 4363.05 | 7.724 a | 7.196 | -6.85% | 7.54% | 30/11/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.24% | 4382.45 | 9.093 a | 8.479 | -7.98% | 8.98% | 30/11/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.2% | 1853.5 | 13.627 a | 12.712 | -11.84% | 13.58% | 30/11/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.22% | 4237.66 | 10.889 a | 10.156 | -9.4% | 10.91% | 30/11/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.18% | 1340.45 | 18.337 a | 17.109 | -15.57% | 18.65% | 30/11/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.22% | 4241.67 | 11.955 a | 11.15 | -10.17% | 12.13% | 30/11/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.19% | 931.44 | 23.556 a | 21.976 | -19.46% | 24.49% | 30/11/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.21% | 4135.38 | 12.935 a | 12.065 | -10.88% | 13.25% | 30/11/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.22% | 4166.79 | 13.283 a | 12.389 | -11.06% | 13.72% | 30/11/2026 |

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
