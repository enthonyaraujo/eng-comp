# Sistema visual do Study Portal

Direção: **biblioteca técnica**. Modo Read, com navegação operável. A página inicial é um índice consultável, não uma vitrine. O conteúdo acadêmico deve ser o elemento de maior presença.

## Fundamentos

- Papel neutro esverdeado (#f6f8f6), painel branco (#ffffff), tinta (#202b27), texto secundário (#52625a), realce pinheiro (#285f4d) e filetes (#d9e2dc).
- Tema escuro com superfície #161e1b, texto #e6eee8 e realce #93c9b0. Mesmos significados em ambos os temas.
- Source Sans 3 variável, hospedada localmente (OFL), para navegação e leitura; monoespaçada apenas para código. Texto 17–18px, largura de leitura até 77ch. H1 36–44px no desktop / 32px no celular. Labels em sentence case, não adornos.
- Escala de espaçamento 4, 8, 12, 16, 24, 32, 48 e 64px. Linhas horizontais organizam o catálogo; bordas em controles, sem caixas decorativas.
- AED, Controle e STD compartilham componentes; a diferença vem do conteúdo e agrupamento real, não de temas arbitrários.
- Links identificáveis, navegação com breadcrumb e seção ativa, foco visível, alvos principais de pelo menos 44px.
- Interações discretas em 120–180ms, apenas para feedback: busca, foco, cópia e abertura de navegação. Respeitar redução de movimento. Sem animação automática.

## Composição
```
[Study Portal]                     [Buscar] [Tema] [GitHub]
Engenharia de Computação            Buscar nos materiais
Descrição breve                     [Assunto, unidade, exercício]
Disciplinas                         35 documentos
AED                                 Lógica / AED I / AED II
Controle                            Controle I / Controle II / MATLAB
STD                                 Unidades / Listas / Códigos
```

Disciplinas: índice de unidades e projetos na própria página; leitores: menu lateral, texto central, índice de seções. Em telas pequenas o menu é uma navegação expansível e o índice vira disclosure nativo.

## Referências de trabalho
Diretrizes consultadas: [Frontend Design](https://github.com/anthropics/skills/tree/main/skills/frontend-design), [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill), [Taste Skill](https://github.com/Leonxlnx/taste-skill), [Impeccable](https://github.com/pbakaus/impeccable), [Web Design Guidelines](https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines), [Emil Design Engineering](https://github.com/emilkowalski/skills), [Playwright](https://github.com/microsoft/playwright). Aplicadas ao contexto de leitura acadêmica; não são dependências de produção.
