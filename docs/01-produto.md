# Produto e escopo funcional

## Objetivo

Criar um SaaS de baixo custo que identifique problemas técnicos e funcionais em sites cadastrados por clientes autorizados, explique sua relevância e, quando existirem informações suficientes, proponha manutenção corretiva para revisão do desenvolvedor.

**Proposta comercial:** seu site pode estar no ar e mesmo assim não funcionar para seus clientes. Detectamos problemas, ajudamos a entender sua causa e acompanhamos a recuperação.

Públicos: pequenas e médias empresas, freelancers, agências digitais, software houses e equipes de desenvolvimento sem estrutura dedicada de observabilidade. O responsável pelo projeto pode validar a solução inicialmente em sites próprios ou autorizados.

## Entrega ao cliente

| Capacidade | Entrega |
|---|---|
| Disponibilidade | Verificação de DNS, conexão, timeout, HTTP e TLS |
| Integridade técnica | Identificação de páginas e links internos quebrados, erros visíveis e recursos essenciais indisponíveis |
| Integridade visual | Identificação de páginas em branco e problemas objetivos de renderização, com evidências quando disponíveis |
| Integridade funcional | Verificação de presença e funcionamento de elementos críticos, respeitando o escopo autorizado; testes de fluxos com efeitos externos exigem ambiente e autorização específicos |
| Incidentes | Histórico, classificação, gravidade, horário, URL afetada e evidência |
| Diagnóstico | Correlação entre sintomas, logs autorizados, versão em produção e código-fonte; distinção entre causas confirmadas e hipóteses |
| Manutenção | Proposta de correção de defeitos de funcionamento para revisão humana, sem alteração automática em produção |
| Recuperação | Nova verificação depois da implantação pelo cliente; confirmação de que o sintoma desapareceu |
| Gestão | Alertas, painel de clientes e relatórios, conforme o plano |

## Critérios de classificação

### Fluxos comerciais — escopo aprovado

Monitoramento funcional de jornadas críticas autorizadas: contato, agendamento, navegação de catálogo, carrinho e checkout de teste. O cliente define o comportamento esperado; o produto informa etapas com falha, evidências e duração. Empregar ambientes ou contas de teste dedicados quando houver autenticação ou efeitos externos, sem transações reais. Frequências, franquias e planos elegíveis serão definidos após medir custo de execução.

### Performance versus observabilidade completa

Separar performance externa (tempo de resposta, carregamento, métricas de experiência sintética e duração de jornadas) de performance interna (APM, métricas de infraestrutura e traces). A performance externa está aprovada no escopo; métricas específicas, cadência e limites por plano serão definidos após validação de custo. A segunda poderá ser consultada via integrações autorizadas. Observabilidade completa própria permanece fora do MVP.

| Estado | Critério |
|---|---|
| Saudável | As verificações aplicáveis não detectaram falha, sem garantia de ausência de todos os defeitos |
| Falha confirmada | DNS, conexão, timeout, TLS, HTTP 4xx/5xx inesperado ou erro visível que se reproduz em verificações autorizadas e independentes quando disponíveis |
| Inconclusivo | Falha não reproduzida, bloqueio antirobô, CAPTCHA, login, restrição de acesso, ou ausência de evidência suficiente |
| Recuperado | Incidente previamente confirmado deixou de ocorrer em novas verificações |
| Fora de escopo | Estética antiga, preferência visual, redirecionamento funcional, páginas intencionalmente privadas ou indisponibilidades esperadas |

Não confundir HTTP 200 com saúde do site. Também não considerar todo HTTP 4xx uma falha. Respeitar controles de acesso, limites de requisições e políticas do cliente; não contornar proteções.

## Jornada do cliente

1. Cadastro e confirmação da autorização para monitorar o domínio.
2. Seleção de plano, URLs e páginas críticas; configuração de alertas.
3. Monitoramento periódico e registro de incidentes confirmados.
4. Opcionalmente, conectar GitHub e fonte de logs com permissões mínimas.
5. Receber explicação, evidência, impacto provável e nível de confiança.
6. Revisar a proposta de manutenção e implementar a alteração pelo próprio processo de desenvolvimento.
7. Acompanhar recuperação e histórico.

## Diferenciação

- Configuração progressiva: URL primeiro, integrações opcionais posteriormente.
- Combinação de disponibilidade, integridade e diagnóstico técnico.
- Priorização por impacto comercial provável (contato, agendamento, catálogo, checkout), sem inventar perdas financeiras.
- Baixa incidência de falsos positivos e comunicação acessível ao empresário.
- Preço por sites e franquias de investigação, não por desenvolvedor.
- Relatórios white-label e gestão de carteira para agências, na evolução do produto.
