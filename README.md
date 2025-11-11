# 🕒 Foco Total — Módulo de Agendamento e Gestão de Tarefas

Este projeto faz parte do **Módulo de Agendamento e Gestão de Tarefas**, desenvolvido em uma estrutura **monorepositório (monorepo)** que integra o **backend (Express.js)** e o **frontend (Next.js)** dentro de um único repositório.

---

## 📂 Estrutura do Projeto

foco-total/

└── src/

├── backend/   → API com Express.js

└── frontend/  → Interface com Next.js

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


# Backend
PORT=3000
DB_URL=postgres://user:senha@localhost:5432/focototal

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3000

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

Observações importantes
## 📌 Guia de Contribuição

Este projeto segue um **padrão de branches e commits** para manter a organização e facilitar o trabalho em equipe.  
Antes de contribuir, leia atentamente as instruções abaixo.  

---

## 🌿 Padrão de Branches

Sempre crie uma branch nova a partir da `main`.  
O formato deve ser:


### Tipos de Branch
- **Nova funcionalidade** → `feat/nome-da-funcionalidade`  
  Exemplo: `feat/adicionar-tarefas`

- **Correção de bug** → `fix/nome-do-bug`  
  Exemplo: `fix/contador-incorreto`

- **Refatoração (melhoria sem mudar regra de negócio)** → `refactor/nome-da-refatoracao`  
  Exemplo: `refactor/estrutura-componentes`

- **Estilo/ajuste visual (CSS, Tailwind, layout)** → `style/nome-do-ajuste`  
  Exemplo: `style/responsividade-lista`

- **Configuração (dependências, vite, eslint, etc.)** → `chore/nome-da-config`  
  Exemplo: `chore/configurar-tailwind`

- **Documentação** → `docs/nome-do-doc`  
  Exemplo: `docs/atualizar-readme`

---

## 📝 Padrão de Commits (Conventional Commits)

Os commits devem seguir o padrão:


### Tipos de Commits
- `feat:` → nova funcionalidade  
  Ex: `feat: adicionar input de nova tarefa`

- `fix:` → correção de bug  
  Ex: `fix: corrigir erro ao remover tarefa`

- `refactor:` → refatoração de código (sem mudar regra de negócio)  
  Ex: `refactor: melhorar performance da lista`

- `style:` → mudanças visuais/estilo (não altera lógica)  
  Ex: `style: ajustar espaçamento no header`

- `chore:` → alterações de configuração, build, dependências  
  Ex: `chore: instalar react-icons`

- `docs:` → alterações na documentação  
  Ex: `docs: adicionar instruções de instalação no readme`

---

## ✅ Boas práticas

- **Nunca commitar diretamente na `main`.**  
- Use nomes de branch **curtos, descritivos e em inglês**.  
- Faça commits **pequenos e frequentes** (não deixe tudo em um único commit).  
- Ao abrir um Pull Request, escreva um **título claro** e uma **descrição objetiva**.  

---

📄 **Licença**
Este projeto é de uso interno e faz parte do módulo de desenvolvimento do sistema **Foco Total**.

---
