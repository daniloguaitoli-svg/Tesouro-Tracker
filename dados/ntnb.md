# NTN-B — Tesouro IPCA+

Retrato gerado automaticamente em 2026-12-17T21:20:21.192Z.
Fonte: Tesouro Nacional (Tesouro Transparente).

| Vencimento | Título | Taxa real | PU (R$) | Duration | Dur. mod. | +1 p.p. | −1 p.p. | Data |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| 15/05/2029 | Tesouro IPCA+ 2029 | 7.08% | 4072.26 | 2.381 a | 2.224 | -2.19% | 2.26% | 16/12/2026 |
| 15/08/2030 | Tesouro IPCA+ 2030 (juros semestrais) | 7.3% | 4706.82 | 3.241 a | 3.021 | -2.96% | 3.08% | 16/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 (juros semestrais) | 7.5% | 4580.62 | 4.728 a | 4.399 | -4.27% | 4.53% | 16/12/2026 |
| 15/08/2032 | Tesouro IPCA+ 2032 ⭐ | 7.56% | 3180.32 | 5.623 a | 5.228 | -5.07% | 5.39% | 16/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 (juros semestrais) | 7.48% | 4407.78 | 6.569 a | 6.112 | -5.87% | 6.36% | 16/12/2026 |
| 15/05/2035 | Tesouro IPCA+ 2035 ⭐ | 7.52% | 2616.12 | 8.349 a | 7.765 | -7.43% | 8.1% | 16/12/2026 |
| 15/05/2037 | Tesouro IPCA+ 2037 (juros semestrais) | 7.39% | 4368.99 | 7.673 a | 7.145 | -6.8% | 7.49% | 16/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 (juros semestrais) | 7.25% | 4403.4 | 9.048 a | 8.436 | -7.94% | 8.93% | 16/12/2026 |
| 15/08/2040 | Tesouro IPCA+ 2040 | 7.19% | 1866.26 | 13.583 a | 12.672 | -11.81% | 13.53% | 16/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 (juros semestrais) | 7.2% | 4270.11 | 10.854 a | 10.125 | -9.38% | 10.87% | 16/12/2026 |
| 15/05/2045 | Tesouro IPCA+ 2045 | 7.13% | 1359.52 | 18.294 a | 17.076 | -15.54% | 18.61% | 16/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 (juros semestrais) | 7.24% | 4256.04 | 11.898 a | 11.095 | -10.12% | 12.07% | 16/12/2026 |
| 15/08/2050 | Tesouro IPCA+ 2050 | 7.22% | 930.52 | 23.512 a | 21.929 | -19.42% | 24.44% | 16/12/2026 |
| 15/05/2055 | Tesouro IPCA+ 2055 (juros semestrais) | 7.2% | 4163.61 | 12.9 a | 12.033 | -10.85% | 13.21% | 16/12/2026 |
| 15/08/2060 | Tesouro IPCA+ 2060 (juros semestrais) | 7.23% | 4185.03 | 13.229 a | 12.337 | -11.01% | 13.66% | 16/12/2026 |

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
