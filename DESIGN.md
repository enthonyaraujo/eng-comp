# Sistema visual do Portal de Estudos

Direção: **biblioteca técnica**. Modo Read, com navegação operável. A página inicial é um índice de livro consultável, não uma vitrine. O conteúdo acadêmico deve ser o elemento de maior presença.

## Fundamentos

- Papel frio, não creme. Tema claro: fundo #f6f7f9, painel #ffffff, texto #151a22, texto secundário #5a6472 e filetes #d9dee6. Tema escuro (padrão para novos acessos): fundo #0e1218, painel #141922, texto #e4e8ee, texto secundário #a3acb9 e filetes #252c37. A escolha manual do tema é preservada. As cores dos materiais acadêmicos originais são preservadas.
- Uma cor por disciplina, definida em `config/subjects.json` e aplicada só em links, item ativo, contagens e marcas: AED azul, Controle violeta, STD verde-azulado (versões mais claras no tema escuro). Nenhuma cor é usada como decoração.
- Literata variável (OFL, hospedada localmente) no corpo e nos títulos dos materiais; Source Sans 3 na navegação, tabelas e controles; monoespaçada do sistema só no código, com realce de sintaxe gerado no build (Shiki). Texto de 18px/1,72, medida de até 68ch, H1 de 38px no desktop e 29–31px no celular. Labels em sentence case, não adornos.
- Escala de espaçamento 4, 8, 12, 16, 24, 32, 48 e 64px. Linhas horizontais organizam o catálogo; bordas em controles, sem cartões, sombras decorativas ou gradientes.
- AED, Controle e STD compartilham componentes; a diferença vem do conteúdo e da cor da disciplina, não de temas arbitrários.
- Links identificáveis, navegação com breadcrumb e seção ativa, foco visível, alvos principais de pelo menos 44px.
- Interações discretas em 120–180ms, apenas para feedback: busca, foco, cópia e abertura de navegação. Respeitar redução de movimento. Sem animação automática nem entradas de seção.

## Composição
```
Portal de Estudos                      [Buscar] [Tema] [GitHub]
Engenharia de Computação
Descrição breve
[Pesquisar em 35 documentos            Ctrl K]
Algoritmos e Estruturas de Dados ........... 16
  Lógica 1   Estruturas I 2   Estruturas II 12
Sistemas de Controle ....................... 11
Sistemas de Transmissão de Dados ............ 8
```

Disciplinas: índice de unidades e projetos na própria página; leitores: menu lateral, texto central, índice de seções. Em telas pequenas o menu é uma navegação expansível e o índice vira disclosure nativo.

## Referências de trabalho
Diretrizes consultadas: [Frontend Design](https://github.com/anthropics/skills/tree/main/skills/frontend-design), [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), [Taste Skill](https://github.com/Leonxlnx/taste-skill), [Impeccable](https://github.com/pbakaus/impeccable), [Web Design Guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines), [Emil Design Engineering](https://github.com/emilkowalski/skills), [Playwright](https://github.com/microsoft/playwright). Aplicadas ao contexto de leitura acadêmica; não são dependências de produção.
