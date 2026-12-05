# Política permanente de eficiência no uso de IA

**Vigência:** 05/12/2026. Aplica-se ao trabalho GPT e Cursor, em todas as próximas atividades do projeto. Preservar a qualidade, a segurança e os gates de aprovação.

## Alocação de inteligência

| Tipo de tarefa | Recurso preferencial |
|---|---|
| Estado, formatos, contagens, hashes, testes e verificações determinísticas | Script ou ferramenta convencional, sem IA |
| Resumos, classificação administrativa, manutenção de registros | Modelo leve, quando disponível |
| Especificações, revisões comuns e implementação | Modelo econômico ou intermediário adequado à complexidade |
| Estratégia, design, arquitetura complexa e decisões com alta incerteza | Modelo avançado sob demanda |

Não fixar nomes de modelos sem confirmar disponibilidade e compatibilidade com a assinatura/configuração. Se a ferramenta não permitir seleção, usar o modelo disponível com contexto reduzido. Não contratar API paga, ampliar permissões ou alterar assinaturas sem autorização.

## Contexto e agentes

- Começar pelo estado do handoff, controle de sprints e memória operacional (`13-memoria-operacional.md`). Ler documentos específicos por referência, somente quando necessários à decisão. Consultar critérios e evidências obrigatórios no aceite.
- Agrupar perguntas, dependências e decisões compatíveis em uma mensagem; responder com decisão, impacto, pendências e próxima ação. Evitar repetições e anexar referências em vez de copiar documentos.
- GPT aciona especialistas intelectuais somente se a tarefa exigir. Cursor mantém a manifestação de todos os especialistas técnicos em cada sprint, podendo consolidar as declarações breves de ausência de ação. QA e SegInfo continuam independentes, obrigatórios e vinculados à mesma versão.
- Atualizar a memória operacional somente após decisões, mudanças de sprint ou bloqueios relevantes; não registrar conversas rotineiras. Os documentos canônicos prevalecem sobre o resumo.
- Scripts validam estados, formato e disponibilidade, impedem acionamentos duplicados e registram falhas. Não substituem avaliação humana/IA necessária nem inventam pareceres.
- Usar contexto e esforço proporcionais ao risco. Não reduzir testes, segurança, acessibilidade, qualidade visual ou evidências para economizar.

## Medição e controle

Cursor registra, por sprint, quantidade de acionamentos GPT/Cursor, duplicatas evitadas, falhas e reprocessamentos, rotas/modelos efetivamente utilizados quando observáveis, e consumo de tokens quando a ferramenta o disponibilizar. Se não houver telemetria de tokens, indicar indisponibilidade; não estimar economia percentual sem base. Comparar com a linha de base da Sprint 002, buscando reduzir acionamentos e contexto sem regressão de qualidade.
