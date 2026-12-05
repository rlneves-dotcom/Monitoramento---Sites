# Prospecção comercial interna — uso local

**Estado:** requisito aprovado para o planejamento; implementação pendente. **Produto:** projeto de monitoramento independente, nome comercial a definir.

## Objetivo

Apoiar a atividade comercial do responsável pelo projeto, convertendo observações legítimas de qualidade de websites em oportunidades de consultoria e oferecendo posteriormente o SaaS de monitoramento recorrente. O módulo não será comercializado nem integrará os planos oferecidos aos assinantes.

## Jornada comercial

1. O responsável identifica potenciais clientes por seus canais comerciais habituais e registra manualmente as observações feitas durante navegação pública normal (por exemplo, página indisponível ou link público quebrado).
2. Organiza evidências não sensíveis e confirma a observação por revisão humana, sem contornar restrições nem investigar falhas de segurança de terceiros.
3. Aborda o proprietário de forma transparente, explica o problema observado e oferece consultoria de desenvolvimento.
4. Após contratação e autorização expressa, realiza diagnóstico técnico e manutenção no escopo acordado com o cliente.
5. Apresenta o SaaS de monitoramento e recomenda um plano adequado; o cadastramento no produto requer autorização específica do cliente.

## Separação de ambientes

| Aspecto | Produto comercial | Uso interno |
|---|---|---|
| Execução | Hetzner e Cloudflare | Laptop do responsável |
| Banco de dados | Banco de produção segregado por cliente | Banco local independente |
| Credenciais | Exclusivas do ambiente de produção | Exclusivas do ambiente local |
| Assinaturas e cobrança | Incluídas | Não aplicáveis |
| Registros comerciais | Não integram o produto | Cadastro, histórico e evidências autorizadas |
| Monitoramento automatizado | Sites cadastrados e autorizados | Apenas ativos próprios ou autorizados; para prospects não autorizados, registro de observações de navegação pública normal |
| Diagnóstico de código, logs e integrações | Mediante autorização | Apenas após autorização explícita; fora da etapa de identificação comercial |

Reaproveitar componentes neutros como modelos de dados, apresentação de evidências, exportação, classificação manual e visualização de relatórios. Componentes de monitoramento automatizado somente podem ser reutilizados em ativos próprios ou expressamente autorizados. Não criar mecanismo autônomo de descoberta de falhas de segurança, varredura de terceiros, reprodução de vulnerabilidades ou contorno de acesso.

## Dados do funil

- Empresa, URL pública e segmento.
- Data e descrição objetiva da observação; estado confirmado por revisão humana ou inconclusivo.
- Evidência não sensível e contexto comercial.
- Status do contato e data de abordagem.
- Proposta de consultoria, situação da negociação e plano SaaS sugerido.
- Autorização concedida, quando aplicável, com escopo e registro da data.
- Conversão em consultoria e/ou assinatura.

## Requisitos de implementação

- Executar localmente, sem enviar trabalhos, registros ou credenciais ao servidor de produção.
- Separar configurações, banco de dados e permissões; impedir lançamento acidental de funções internas no produto vendável.
- Minimizar dados pessoais e manter evidências somente pelo tempo necessário à atividade comercial.
- Possibilitar exportação em CSV para organização dos prospects e acompanhamento do funil; integração futura com ferramentas comerciais mediante autorização.
- Medir o custo local e eventuais serviços externos separadamente; o orçamento de produção não inclui prospecção.

## Critérios de aceite

- Cadastro, revisão, exportação e histórico comercial disponíveis localmente.
- Nenhum registro de prospect inserido no banco de produção automaticamente.
- Nenhuma análise automatizada de ativos de terceiros sem autorização; nenhuma tentativa de contornar proteção ou coletar dados sensíveis.
- Migração para cliente pagante somente mediante contratação e autorização de monitoramento.

## Indicadores comerciais

Prospects registrados, abordagens, respostas, propostas de consultoria, contratos fechados, conversão de consultoria em assinatura, receita de consultoria e receita recorrente. Não confundir volume de observações com oportunidades efetivamente qualificadas.
