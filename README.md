```md
# 🕒 Foco Total — Módulo de Agendamento e Gestão de Tarefas

Este projeto faz parte do **Módulo de Agendamento e Gestão de Tarefas**, desenvolvido em uma estrutura **monorepositório (monorepo)** que integra o **backend (Express.js)** e o **frontend (Next.js)** dentro de um único repositório.

---

## 📂 Estrutura do Projeto

```

foco-total/
└── src/
├── backend/   → API com Express.js
└── frontend/  → Interface com Next.js

````

### 🧠 O que é um monorepo?
Um **monorepo** é um único repositório que contém múltiplos projetos relacionados.  
No nosso caso:
- O **backend** fornece a API e a lógica de negócios.  
- O **frontend** consome a API e exibe a interface ao usuário.  

Ambos compartilham configurações, dependências e scripts comuns, o que facilita o desenvolvimento e a manutenção.

---

## ⚙️ Configuração e Execução

### 🔧 Pré-requisitos
- Node.js (versão 18 ou superior)
- npm (versão 8 ou superior)

---

### 🚀 Como executar o projeto

```bash
# Clone este repositório
git clone https://github.com/<seu-usuario>/<nome-do-repositorio>.git

# Acesse a pasta do projeto
cd foco-total

# Instale as dependências de todos os módulos (frontend + backend)
npm install

# Execute frontend e backend juntos
npm run dev
````

Se quiser rodar separadamente:

```bash
npm run dev:back   # Inicia o backend
npm run dev:front  # Inicia o frontend
```

---

## 🧩 Instalação de novas dependências

Dentro do **monorepo**, cada módulo tem seu próprio `package.json`.

* Para instalar dependências **no backend**:

  ```bash
  npm install <pacote> --workspace src/backend
  ```

* Para instalar dependências **no frontend**:

  ```bash
  npm install <pacote> --workspace src/frontend
  ```

Isso garante que cada pacote fique isolado no local certo, sem bagunçar o projeto todo.

---

## 🔐 Variáveis de Ambiente

As variáveis de ambiente devem ficar em **um arquivo `.env` na raiz do projeto**.
Para referência, existe um modelo chamado `.env.example`.

Exemplo:

```
# Backend
PORT=3000
DB_URL=postgres://user:senha@localhost:5432/focototal

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3000
```

---

## 🧾 Scripts principais

| Comando             | Descrição                                     |
| ------------------- | --------------------------------------------- |
| `npm run dev:back`  | Inicia o backend com Nodemon                  |
| `npm run dev:front` | Inicia o frontend com Next.js                 |
| `npm run dev`       | Inicia ambos simultaneamente (logs coloridos) |

---

## 🧱 Tecnologias Utilizadas

* **Node.js + Express.js** → API e rotas do backend
* **Next.js + React** → Interface moderna do frontend
* **Nodemon** → Atualização automática durante o desenvolvimento
* **Concurrently** → Execução paralela do front e do back

---

> 💡 **Dica:**
> Caso ocorra algum erro de porta em uso, verifique se nenhuma outra aplicação está rodando em `localhost:3000`.
> O backend e o frontend podem usar portas diferentes conforme configurado no `.env`.

---

📄 **Licença**
Este projeto é de uso interno e faz parte do módulo de desenvolvimento do sistema **Foco Total**.

```

---

Quer que eu adicione uma seção no final explicando **como contribuir (branches, commits, PRs etc.)**, caso o time vá trabalhar colaborativamente no mesmo repo? Isso ajuda a padronizar o fluxo de commits logo de início.
```
