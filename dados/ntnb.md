# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-18T16:50:40.588Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 7.04% | 4078 | 2.377 a | 2.221 | -2.19% | 2.26% | 17/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.23% | 4719.28 | 3.238 a | 3.02 | -2.96% | 3.08% | 17/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.44% | 4595.2 | 4.726 a | 4.399 | -4.27% | 4.53% | 17/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.5% | 3192.04 | 5.619 a | 5.227 | -5.07% | 5.39% | 17/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.42% | 4426.35 | 6.569 a | 6.115 | -5.87% | 6.36% | 17/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.46% | 2629.76 | 8.345 a | 7.766 | -7.43% | 8.1% | 17/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.3% | 4399.54 | 7.679 a | 7.157 | -6.82% | 7.5% | 17/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.15% | 4443.1 | 9.066 a | 8.461 | -7.96% | 8.96% | 17/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.08% | 1893.46 | 13.579 a | 12.682 | -11.82% | 13.54% | 17/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.14% | 4298.43 | 10.874 a | 10.149 | -9.4% | 10.9% | 17/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.08% | 1371.89 | 18.29 a | 17.08 | -15.54% | 18.62% | 17/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.14% | 4305.93 | 11.959 a | 11.162 | -10.18% | 12.14% | 17/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.09% | 957.94 | 23.508 a | 21.952 | -19.44% | 24.46% | 17/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.12% | 4206.22 | 12.964 a | 12.103 | -10.91% | 13.29% | 17/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.15% | 4228.91 | 13.312 a | 12.424 | -11.08% | 13.76% | 17/12/2026 |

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
