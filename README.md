# Portal de Estudos

Portal acadêmico de Engenharia de Computação da UFERSA. Integra anotações, exercícios e projetos de diferentes disciplinas em uma interface única.

[Acessar o portal de estudos](https://enthonyaraujo.github.io/eng-comp/)

## Repositórios de conteúdo

- [Algoritmos e Estruturas de Dados](https://github.com/enthonyaraujo/algorithms-and-data-structures)
- [Sistemas de Controle](https://github.com/enthonyaraujo/control_systems)
- [Sistemas de Transmissão de Dados](https://github.com/enthonyaraujo/data_transmission_systems)

Os materiais são mantidos nos repositórios originais, inclusive as fontes do Obsidian. Nenhuma cópia das anotações é versionada neste repositório.

## Desenvolvimento

Node.js 24 e Git.

```bash
npm ci
npm run sync
npm run dev
```

Para compilar e consultar o site completo, incluindo a busca:

```bash
npm run build
npm run check
npm run preview
```

A lista de fontes, categorias e rotas fica em `config/subjects.json`; os rótulos do menu lateral ficam em `config/navigation.json`. A sincronização lê o último commit da branch configurada, copia apenas arquivos de mídia necessários e gera o catálogo local ignorado pelo Git. O portal preserva a revisão de origem em cada documento.

A identidade visual e os critérios de interface estão em [DESIGN.md](DESIGN.md); o contexto do produto, em [PRODUCT.md](PRODUCT.md).

## Publicação

GitHub Pages com **Source: GitHub Actions**. O workflow sincroniza os repositórios na publicação da `main`, a cada hora e quando acionado manualmente. A atualização depende do início e da conclusão do workflow; não é instantânea.

## Endereços anteriores

O endereço oficial é https://enthonyaraujo.github.io/eng-comp/. Os endereços anteriores do portal e os sites individuais das disciplinas foram desativados. Os repositórios de conteúdo e as fontes do Obsidian continuam independentes.

Astro, TypeScript, KaTeX, Mermaid, Shiki e Pagefind.
