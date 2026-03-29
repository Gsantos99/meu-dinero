# 💰 Gerenciador Financeiro Familiar

Um aplicativo web fullstack desenvolvido para facilitar a gestão financeira familiar. O sistema permite o controle consolidado de gastos, o upload e leitura automatizada de faturas de cartão de crédito em PDF, e a projeção inteligente de despesas recorrentes mensais.

## 🚀 Funcionalidades Principais

* **Leitura de Faturas (PDF Parsing):** Upload de faturas de cartão de crédito em formato PDF com extração automatizada de transações (data, descrição e valor).
* **Gestão de Gastos Recorrentes:** Criação de regras para despesas fixas (luz, internet, assinaturas) com projeção automática para os meses seguintes.
* **Dashboard Consolidado:** Visão clara do mês atual, somando as faturas de cartão e as despesas recorrentes em uma única interface.
* **Gestão Multi-usuário:** Separação e consolidação de gastos entre diferentes membros da família.

## 🛠️ Tecnologias e Arquitetura

Este projeto utiliza uma arquitetura de **Monorepo** (gerenciado via NPM/Yarn Workspaces), mantendo o código do Frontend e do Backend no mesmo repositório para facilitar o compartilhamento de tipos e a manutenção.

**Frontend:**
* React
* Vite (Bundler)
* TailwindCSS (Estilização)
* Axios (Comunicação com a API)

**Backend:**
* Node.js
* Express.js (API REST)
* Prisma ORM (Modelagem e Migrations)
* Multer (Upload de arquivos)
* `pdf-parse` (Extração de texto dos PDFs)

**Infraestrutura e Dados:**
* PostgreSQL (Banco de dados relacional)
* Docker & Docker Compose (Ambiente conteinerizado)

## 📁 Estrutura de Pastas

```text
/
├── backend/                # API em Node.js + Express + Prisma
├── frontend/               # Aplicação web em React + Vite
├── docker-compose.yml      # Configuração dos containers (Postgres + pgAdmin)
├── package.json            # Configuração do Monorepo (Workspaces)
└── README.md