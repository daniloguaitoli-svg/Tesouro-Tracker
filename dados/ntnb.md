# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2027-01-02T01:18:38.194Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 6.88% | 4118.2 | 2.345 a | 2.194 | -2.16% | 2.23% | 30/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7% | 4782.22 | 3.208 a | 2.998 | -2.94% | 3.06% | 30/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.29% | 4655.33 | 4.698 a | 4.379 | -4.25% | 4.51% | 30/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.35% | 3237.88 | 5.587 a | 5.205 | -5.05% | 5.36% | 30/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.35% | 4473.94 | 6.542 a | 6.094 | -5.85% | 6.34% | 30/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.41% | 2657.02 | 8.313 a | 7.74 | -7.4% | 8.08% | 30/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.35% | 4412.03 | 7.642 a | 7.119 | -6.78% | 7.46% | 30/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.29% | 4419.05 | 9.003 a | 8.391 | -7.9% | 8.89% | 30/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.3% | 1853.23 | 13.548 a | 12.626 | -11.77% | 13.48% | 30/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.24% | 4282.32 | 10.802 a | 10.073 | -9.33% | 10.82% | 30/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.22% | 1348.05 | 18.258 a | 17.028 | -15.5% | 18.56% | 30/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.21% | 4299.77 | 11.882 a | 11.083 | -10.11% | 12.05% | 30/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.16% | 949.35 | 23.476 a | 21.908 | -19.41% | 24.41% | 30/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.16% | 4212.58 | 12.898 a | 12.036 | -10.85% | 13.22% | 30/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.18% | 4240.05 | 13.248 a | 12.36 | -11.03% | 13.69% | 30/12/2026 |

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
