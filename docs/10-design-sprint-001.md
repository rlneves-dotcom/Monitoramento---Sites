# Direção de UX — SPRINT-001

**Estado:** especificação de produto validada pelo GPT para revisão técnica. Nome de trabalho: Monitoramento - Sites. O objetivo é permitir cadastro e organização de sites, sem sugerir que monitoramento já esteja ativo.

## Direção visual

Interface clara, sóbria e moderna, orientada à leitura de dados: fundo `#F5F7FA`, superfície branca, texto principal `#172B4D`, secundário `#52647A`, ação primária `#2754C5`. Tipografia sans-serif do sistema. Espaçamento em múltiplos de 4/8 px, bordas discretas e raios de 8 px. Foco visível, texto e ícone acompanhando cada estado (nunca depender apenas de cor). Não apresentar indicadores de uptime fictícios, gráficos vazios decorativos ou selo de domínio verificado.

## Fluxo

Cadastro ou login → criar/selecionar organização → lista de sites → adicionar/editar → confirmação e retorno à lista. Desativação exige confirmação; reativação respeita o limite vigente. Logout no menu da conta. A organização ativa deve estar visível em todas as telas protegidas.

## Wireframes funcionais (baixa fidelidade)

| Tela | Estrutura e hierarquia | Ações / estados |
|---|---|---|
| Login | Marca de trabalho, título “Acesse sua conta”, campos e-mail e senha, CTA principal; link para cadastro | Entrar, criar conta, erro genérico de credenciais, carregando |
| Cadastro | Título “Crie sua conta”, e-mail e senha, orientações claras, CTA | Criar conta, voltar ao login; validação e erro sem exposição de dados |
| Organização | Título “Sua organização”, nome, lista de organizações acessíveis se houver mais de uma | Criar organização ou selecionar existente; vazio, erro e carregamento |
| Lista de sites | Cabeçalho com organização ativa e menu de conta; navegação “Sites”; título “Seus sites”; contador `N de L sites ativos`; CTA “Adicionar site”; lista com nome, endereço, situação e ações | Vazio, lista preenchida, carregando, erro, limite, editar, desativar e reativar |
| Formulário | Título “Adicionar site”/“Editar site”; nome; endereço; declaração de autorização e escopo; explicação do estado não verificado; “Salvar” e “Cancelar” | Validar campos, indicar duplicata, confirmação/desativação, sucesso, erro, limite |
| Limite | Aviso contextual na lista e no formulário, sem fluxo de compra | Informar limite e oferecer voltar à lista; não oferecer plano pago nesta sprint |

Desktop: conteúdo centrado com largura máxima aproximada de 1120 px, navegação simples lateral ou no cabeçalho; formulário de largura confortável (~560 px). Mobile: navegação no cabeçalho, lista vira cartões, campos/CTAs empilhados; nenhuma rolagem horizontal obrigatória. Ordem de foco acompanha a ordem visual.

## Microcopy obrigatória

- Vazio: “Você ainda não tem sites cadastrados. Adicione um site que você tem autorização para gerenciar.”
- Declaração: “Declaro que sou responsável por este site ou tenho autorização para cadastrá-lo.” Campo obrigatório no cadastro; registrar escopo e responsável.
- Situação: “Autorização declarada — ainda não verificada”. Complemento: “O monitoramento não foi iniciado.” Não usar 'saudável', 'em monitoramento' ou 'verificado' nesta sprint.
- Duplicata: “Este endereço já está cadastrado nesta organização.” Se desativado, oferecer reativação conforme limite.
- Limite: “Você atingiu o limite de sites ativos desta organização.”
- Sucesso: “Site cadastrado.” / “Alterações salvas.” / “Site desativado.”
- Erro de autenticação: “Não foi possível entrar. Confira os dados e tente novamente.”
- Erro inesperado: “Não foi possível concluir a ação. Tente novamente.” Não divulgar detalhes internos.
- Confirmação de desativação: “Desativar este site? Ele deixará de contar como ativo. Você poderá reativá-lo se houver espaço no limite.”

## Aceite de experiência

Labels persistentes, navegação por teclado, foco visível, mensagens associadas aos campos, contraste verificável, suporte a zoom e telas pequenas, feedback de carregamento, estados vazios/erro/limite; sem informação fictícia de monitoramento. QA verifica fluxo completo e compreensão dos estados, SegInfo revisa mensagens e autorização. A implementação não muda as regras de negócio.
