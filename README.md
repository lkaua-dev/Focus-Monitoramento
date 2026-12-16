# Focus Monitoramento

## Projeto acadêmico — Trabalho de Conclusão de Curso

O **Focus Monitoramento** é um protótipo de interface para demonstrar o acompanhamento de sensores, áreas operacionais e registros de prevenção e resposta a incêndios. O projeto reúne um painel de telemetria simulada, mapa tático, ficha de ocorrência, relatórios e um assistente local com perguntas predefinidas.

> Preencha os campos abaixo com os dados oficiais do trabalho antes de entregar a versão acadêmica.

- **Instituição:** [nome da instituição]
- **Curso:** [nome do curso]
- **Estudante:** [nome do(a) estudante]
- **Orientador(a):** [nome do(a) orientador(a)]
- **Ano:** [ano de entrega]

## Objetivo

Apresentar, em um único protótipo web, formas de visualizar leituras simuladas, consultar orientações operacionais e registrar informações de ocorrências. O conteúdo e os dados de demonstração servem para fins acadêmicos e não representam integração com equipamentos reais.

## Funcionalidades

- Painel com níveis de alerta, indicadores, histórico térmico e cartões de sensores.
- Mapa oficial com filtros de área, seleção de sensores, camadas táticas e zoom.
- Cadastro de ocorrências com classificação, relato, anexos e assinatura desenhada.
- Histórico de registros com busca, filtros e atualização de status.
- Relatórios com checklist, inventário, impressão e exportação CSV.
- Tema claro e escuro, layout adaptável a telas menores e alertas sonoros sintetizados pelo navegador.
- Assistente tático com perguntas prontas sobre risco térmico, sensores, áreas de preservação, agentes recomendados e passagem de turno.

## Assistente tático

O assistente atual utiliza regras locais em JavaScript para montar respostas a partir dos dados de demonstração. Ele não está conectado a uma API de inteligência artificial nem a um serviço externo. A interface oferece perguntas predefinidas para manter o fluxo simples e evitar entrada de texto livre.

## Tecnologias

- HTML5 e CSS3.
- JavaScript sem framework para estado, navegação e renderização das telas.
- Tailwind CSS carregado por CDN e fonte Inter carregada pelo Google Fonts.
- SVG para gráficos, ícones e camadas do mapa; Canvas para assinatura.
- Web Audio API para os sons de alerta.
- `localStorage` para dados operacionais de demonstração, preferências de tema e checklist.

## Estrutura do projeto

```text
Mane gomes/
├── Focus Monitoramento.html
├── style.css
├── script.js
├── README.md
└── assets/
    ├── logo.jpeg
    └── mapa.jpeg
```

Mantenha os arquivos HTML, CSS e JavaScript na mesma pasta. As imagens oficiais são carregadas pelos caminhos relativos `assets/logo.jpeg` e `assets/mapa.jpeg`.

## Como executar

1. Mantenha a estrutura de pastas indicada acima.
2. Abra `Focus Monitoramento.html` em um navegador atualizado.
3. Para carregar Tailwind CSS e a fonte Inter, o navegador precisa de acesso à internet.
4. Escolha um dos perfis demonstrativos disponíveis na tela de acesso.

O projeto não exige instalação de dependências, compilação ou servidor de aplicação. Os dados gravados ficam no armazenamento local do navegador em que a página foi aberta.

## Limitações e escopo

- Leituras, alertas, usuários, respostas do assistente e registros são demonstrativos; não há sensores conectados, backend, autenticação real ou API de IA.
- Os dados locais pertencem ao navegador e dispositivo usados na demonstração; não são sincronizados entre usuários.
- O alerta sonoro depende da permissão e do suporte do navegador à Web Audio API. É necessário ativá-lo pela interface.
- O protótipo não substitui procedimentos, equipamentos, sistemas de alarme ou avaliação profissional de segurança contra incêndio.

## Possíveis etapas futuras

- Conectar sensores e fontes de dados reais por meio de uma API autenticada.
- Implementar backend, perfis de acesso e armazenamento compartilhado.
- Integrar um serviço de IA documentado, com tratamento de erros e proteção de dados.
- Validar requisitos, protocolos e conteúdo com a instituição e profissionais responsáveis.
