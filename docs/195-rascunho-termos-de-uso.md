# Rascunho — Termos de uso e limites de responsabilidade

**Status:** RASCUNHO LOCAL — **não publicar**. SPRINT-089 / HANDOFF-PROD-155.

## 1. Escopo do serviço (MVP)

O serviço “Monitoramento - Sites”, no estado atual do repositório, oferece em ambiente local autenticado:

- cadastro de organizações e sites;
- observações de disponibilidade/integridade em coletas locais controladas;
- caixa de avisos, relatórios CSV, jornada MVP e diagnósticos assistidos com evidências locais;
- planos e franquias internos simulados (sem cobrança real).

**Fora do escopo atual:** monitoramento de produção com rede externa não autorizada, cobrança, publicação, white-label Agency completo, garantia de uptime comercial.

## 2. Condições de uso

1. Conta individual com e-mail verdadeiro do usuário; senha de responsabilidade do titular.
2. Sites cadastrados devem ser de titularidade ou autorização do cliente (SPRINT-003).
3. Uso destinado a operação e validação do produto; abusos (ex.: saturar probes locais) podem ser restringidos.
4. Planos Free e pagos descritos em `docs/02` são **premissas**; valores e limites comerciais só valem após decisão e publicação.

## 3. Disponibilidade e resultados

Monitoramento e diagnósticos são **assistidos e probabilísticos**. Alertas podem ser inconclusivos ou falso positivo (há marcação local). O serviço não substitui SRE humano nem garante detecção em SLA comercial até Renato definir metas (R8/R9 da matriz 191).

## 4. Limites de responsabilidade (sujeitos a Renato)

| Tema | Texto-base (rascunho) | Status |
|---|---|---|
| Danos indiretos / lucros cessantes | Exclusão ampla sugerida, na medida da lei aplicável | **Pendente Renato / jurídico** |
| Cap de indenização | Ex.: 12 meses de mensalidade paga — **valor a definir** | Pendente |
| Dados de terceiros no site monitorado | Responsabilidade do cliente pela legalidade do monitoramento | Pendente confirmação |
| Conteúdo gerado por diagnóstico/IA | Sem garantia de correção; revisão humana obrigatória antes de ação em produção | Alinhado à política de IA (`docs/12`) |
| Interrupções locais / perda de dados de teste | Sem compromisso de RPO/RTO comercial neste estágio | Pendente infra (R2/R9) |

## 5. Rescisão e dados

Encerramento de conta e exclusão: procedimento e prazos **a definir** antes de publicar. Retenção operacional permanece a da SPRINT-031 até nova política.
