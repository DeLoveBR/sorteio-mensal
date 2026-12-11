# Sorteio Mensal por Ciclo

Aplicação web para realizar sorteios mensais de funcionários, com controle de ciclos, histórico, contagem de sorteios por pessoa e exportação dos resultados em CSV.

## Tecnologias
- HTML5
- CSS3
- JavaScript

## Como executar
1. Baixe ou clone este repositório.
2. Abra a pasta `sorteio-mensal` no Visual Studio Code.
3. Abra o arquivo `index.html` no navegador. Se preferir, utilize a extensão **Live Server** do VS Code.

## Estrutura do projeto

```text
sorteio-mensal/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── README.md
└── .gitignore
```

## Observações
- O histórico e os dados do sorteio ficam salvos no `localStorage` do navegador.
- Os dados permanecem no navegador e dispositivo utilizados; não são sincronizados automaticamente entre computadores.
- A opção **Resetar Tudo** apaga os dados locais do sistema.
- A opção **Exportar CSV** gera um arquivo com o histórico dos sorteios.

## Autor
Projeto desenvolvido para prática e portfólio de desenvolvimento web.
