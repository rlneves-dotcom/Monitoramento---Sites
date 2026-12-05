# Planos e modelo financeiro

## Precificação de lançamento aprovada

| Plano | R$/mês | Sites | Investigações e propostas/mês | Escopo |
|---|---:|---:|---:|---|
| Free | 0,00 | 1 | 0 | Monitoramento técnico; renderização e evidências limitadas (limites pendentes) |
| Essential | 9,90 | 1 | 0 | Integridade técnica e visual |
| Uptime | 19,90 | 50 | 0 | Disponibilidade, sem análise visual |
| Integrity | 29,90 | 5 | 0 | Integridade técnica e visual |
| Developer Lite | 24,90 | 1 | 3 | Integridade + GitHub, logs e propostas |
| Developer | 69,90 | 3 | 10 | Integridade + GitHub, logs e propostas |
| Professional | 149,90 | 10 | 30 | Idem, gestão de clientes e usuários planejada |
| Agency | 349,90 | 30 | 60 | Idem, relatórios white-label planejados |
| Enterprise | Sob consulta | Personalizado | Personalizado | Contrato específico |

Os limites de páginas por domínio, retenção, alertas e recursos por plano deverão ser explicitados antes da venda. O Uptime utiliza verificações de cinco em cinco minutos na modelagem, não de um em um minuto. O modelo comercial aprovado favorece aquisição por preço e não exige margem de 60% em todos os planos individualmente.

Decisão posterior: manter a frequência padrão de disponibilidade de 5 minutos no lançamento, sem alternativa de 1 minuto. A cadência de performance e fluxos comerciais será definida separadamente. Não confundir frequência de verificação com tempo garantido de detecção e confirmação.

## Infraestrutura fixa mensal planejada

| Recurso | R$/mês | Observação |
|---|---:|---|
| Hetzner CX23 + IPv4 | 39,50 | 2 vCPU, 4 GB RAM; estimativa incluindo IPv4 |
| Cloudflare Workers | 27,50 | US$ 5; confirmação independente |
| Backup | 27,50 | Provisão |
| Cloudflare R2 | 5,50 | Provisão inicial; consumo variável além do orçamento |
| Resend | 0,00 | Franquia gratuita, sujeita a limites |
| Domínio | 5,00 | Provisão mensal |
| **Total** | **105,00** | Não inclui mão de obra, suporte, marketing e expansão |

Câmbio orçamentário: USD = R$ 5,50; EUR = R$ 6,30. Arquitetura anterior AWS Lightsail: R$ 263,50/mês; redução de aproximadamente 60,2%. DigitalOcean opcional futuro: +R$ 22/mês (512 MB; preço indicativo), não incluído.

## Custos variáveis de referência

| Operação | R$/unidade | R$/1.000 |
|---|---:|---:|
| Verificação técnica | 0,00002 | 0,02 |
| Renderização em navegador | 0,0025 | 2,50 |
| Análise visual por IA | 0,0300 | 30,00 |

Cloudflare Browser Run: US$ 0,09/h adicional, com franquia do plano pago; uma renderização de 15 s custa aproximadamente R$ 0,0021 antes de outros custos. O custo de verificação técnica é uma hipótese de custo incremental e precisa ser validado por teste de capacidade. Evitar dupla contagem da infraestrutura incluída em franquias.

Premissas mensais por site: 8.640 verificações técnicas (30 dias, a cada 5 min), 300 renderizações (10 páginas/dia), 5 análises visuais seletivas com IA. Uptime: R$ 0,17/site/mês. Integridade: R$ 1,07/site/mês. Uma investigação adicional: R$ 2,00, em média.

| Etapa da investigação | R$ médio |
|---|---:|
| Classificação | 0,05 |
| Consulta e interpretação dos logs | 0,15 |
| Análise do código | 0,60 |
| Proposta de manutenção corretiva | 0,75 |
| Validação e testes autorizados | 0,45 |
| **Total** | **2,00** |

Faixa preliminar por investigação: simples R$ 0,70; média R$ 2; complexa R$ 5; excepcional R$ 15 ou mais. Não são limites máximos nem custos medidos.

## Unit economics

Provisão hipotética de 10% da receita para tributos e meios de pagamento (validar com contador). Margem de contribuição = (receita - provisão - monitoramento - investigações)/receita.

| Plano | Custo com 100% uso | Contribuição R$ com 100% | Margem 50% uso IA | Margem 100% | Clientes para equilíbrio com 100% |
|---|---:|---:|---:|---:|---:|
| Essential | 1,07 | 7,84 | 79,2% | 79,2% | 14 |
| Uptime | 8,50 | 9,41 | 47,3% | 47,3% | 12 |
| Integrity | 5,35 | 21,56 | 72,1% | 72,1% | 5 |
| Developer Lite | 7,07 | 15,34 | 73,7% | 61,6% | 7 |
| Developer | 23,21 | 39,70 | 71,1% | 56,8% | 3 |
| Professional | 70,70 | 64,21 | 62,8% | 42,8% | 2 |
| Agency | 152,10 | 162,81 | 63,7% | 46,5% | 1 |

Custos da tabela excluem provisão e infraestrutura fixa; contribuição inclui provisão. Equilíbrio utiliza R$ 105 fixos e arredondamento para cima. Free não gera receita: controlar aquisição e capacidade separadamente. Não prometer ausência de prejuízo quando custos reais excederem as premissas.

### Cenário pessimista de referência (100 pagantes)

Mix ilustrativo: 40 Essential, 35 Developer, 20 Professional, 5 Agency. Todos usam integralmente a franquia; todos os sites cadastrados.

| Indicador | R$ |
|---|---:|
| Receita recorrente | 7.590,00 |
| Monitoramento e investigações | 3.029,65 |
| Provisão de 10% | 759,00 |
| Infraestrutura fixa | 105,00 |
| Resultado operacional estimado | 3.696,35 |
| Margem operacional estimada | 48,7% |

Não é lucro líquido contábil; faltam despesas administrativas, suporte, pró-labore, aquisição, ampliação e tributos efetivos. Em cenário de 50% de uso de IA, o mesmo mix consome R$ 1.779,65 em custos variáveis e gera R$ 4.946,35 de resultado estimado (65,2%), mantendo as demais premissas. Mix futuro é desconhecido; não extrapolar sem medir capacidade.

### Limites de custo de investigação

No consumo integral e antes dos custos fixos, custo médio máximo para contribuição não negativa: Developer Lite R$ 7,11; Developer R$ 5,97; Professional R$ 4,14; Agency R$ 4,71.

### Meta de margem líquida

Usar a fórmula: receita necessária = despesas fixas totais / (margem de contribuição - 0,60), quando a margem de contribuição for superior a 60%. Caso contrário, atingir 60% exige ajustar mix, custo ou preço. Decisão: preservar a oferta agressiva aprovada e medir o consumo real, em vez de reduzir franquias apenas por causa do cenário extremo.

## Referências de tarifas

- Hetzner: https://docs.hetzner.com/general/infrastructure-and-availability/price-adjustment/
- Cloudflare Workers: https://developers.cloudflare.com/workers/platform/pricing/
- Cloudflare Browser Run: https://developers.cloudflare.com/browser-run/pricing/
- Cloudflare R2: https://developers.cloudflare.com/r2/pricing/
- Resend: https://resend.com/pricing
- OpenAI API: https://developers.openai.com/api/docs/pricing
- GitHub Actions: https://docs.github.com/en/billing/reference/actions-runner-pricing
