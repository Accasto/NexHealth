# NexHealth

Sistema full-stack de monitoramento de saúde pessoal — sono, água, exercício, peso, agenda médica e saúde emocional, com um assistente de IA integrado. Projeto de TCC composto por uma API REST (`nexhealth-back`) e uma SPA em React (`nexhealth-front`).

## Sumário

- [Arquitetura](#arquitetura)
- [Stack técnica](#stack-técnica)
- [Estrutura do repositório](#estrutura-do-repositório)
- [Como rodar o projeto](#como-rodar-o-projeto)
- [Variáveis de ambiente](#variáveis-de-ambiente)
- [Scripts disponíveis](#scripts-disponíveis)
- [Modelo de dados](#modelo-de-dados)
- [API — endpoints](#api--endpoints)
- [Autenticação](#autenticação)
- [Tempo real (Socket.io)](#tempo-real-socketio)
- [Testes](#testes)
- [CI/CD](#cicd)
- [Limitações conhecidas / dívida técnica](#limitações-conhecidas--dívida-técnica)

## Arquitetura

```
┌─────────────────────┐        HTTP/REST         ┌──────────────────────┐
│   nexhealth-front    │ ───────────────────────▶ │    nexhealth-back     │
│  React 19 + Vite SPA │ ◀─────────────────────── │ Express 5 + PostgreSQL│
│  localhost:5173      │        Socket.io         │  localhost:3333       │
└─────────────────────┘                           └──────────────────────┘
```

O frontend é uma SPA que consome a API via Axios (`src/lib/api.js`) e possui preparação para uma conexão Socket.io em tempo real. O backend expõe rotas REST sob `/api`, persiste em PostgreSQL e roda migrações automaticamente na subida do servidor. O assistente de IA usa Ollama local.

## Stack técnica

**Backend** (`nexhealth-back`)
- Node.js + Express 5
- PostgreSQL (`pg`)
- Autenticação via JWT (`jsonwebtoken`) + hash de senha (`bcryptjs`)
- `express-validator` para validação de payloads
- `helmet`, `cors` e `express-rate-limit` para segurança básica de borda
- `socket.io` para eventos em tempo real
- Ollama para o assistente de IA local
- Jest + Supertest para testes

**Frontend** (`nexhealth-front`)
- React 19 + Vite 8
- React Router 7
- Tailwind CSS v4 (`@theme` / `@utility`, sem `tailwind.config.js`)
- Motion (sucessor do Framer Motion) para animações
- Recharts para gráficos, Lucide React para ícones
- Axios + Socket.io-client
- Vitest + Testing Library para testes
- ESLint

## Estrutura do repositório

```
NexHealth/
├── .github/workflows/ci.yml     # pipeline de CI (lint, testes, build)
├── nexhealth-back/
│   ├── src/
│   │   ├── app.js               # configuração do Express (middlewares, rotas)
│   │   ├── index.js             # bootstrap: migração + HTTP server + Socket.io
│   │   ├── config/env.js        # leitura e validação de variáveis de ambiente
│   │   ├── controllers/         # regra de negócio por domínio
│   │   ├── routes/               # definição de rotas + validação de entrada
│   │   ├── middleware/          # authGuard, validate, errorHandler
│   │   ├── services/             # token.service (JWT), Ollama e ferramentas da IA
│   │   ├── sockets/               # handler de Socket.io preparado, ainda não registrado
│   │   ├── db/                   # conexão PostgreSQL + migrações
│   │   └── utils/                # asyncHandler
└── nexhealth-front/
    └── src/
        ├── components/           # componentes de UI reutilizáveis
        │   └── icons/            # ícones SVG customizados (VitalIcons.jsx)
        ├── pages/                 # Home, Login, Register, AgendaMedica,
        │                          # SaudeFisica, SaudeEmocional, AssistenteIA
        ├── context/AuthContext.jsx
        ├── hooks/                 # useAuth, useMetaPersistida, useSocket
        └── lib/api.js             # instância do Axios com interceptors
```

Alguns módulos do backend (`agenda`, `emocional`, `ia`) têm rotas/controllers criados mas ainda vazios — são os próximos domínios a implementar; hoje só `auth` e `fisica` estão funcionais de ponta a ponta.

## Como rodar o projeto

Pré-requisitos: **Node.js 20+** (a CI usa Node 24) e npm.

```bash
# 1. Backend
cd nexhealth-back
npm install
cp .env.example .env        # ajuste JWT_SECRET em produção
npm run dev                  # roda migração automaticamente e sobe em :3333

# 2. Frontend (em outro terminal)
cd nexhealth-front
npm install
cp .env.example .env
npm run dev                  # sobe em :5173
```

O backend executa as migrações no PostgreSQL definido pelas variáveis `DB_*`; configure um banco acessível antes de iniciar a API.

## Variáveis de ambiente

**`nexhealth-back/.env`**

| Variável | Padrão | Descrição |
|---|---|---|
| `NODE_ENV` | `development` | ambiente de execução |
| `PORT` | `3333` | porta do servidor HTTP |
| `DB_HOST` | `localhost` | endereço do PostgreSQL |
| `DB_PORT` | `5432` (no `.env.example`, `5433`) | porta do PostgreSQL |
| `DB_NAME` | `nexhealth` | banco da aplicação |
| `DB_NAME_TEST` | `nexhealth_test` | banco usado pelos testes |
| `DB_USER` | `postgres` | usuário do PostgreSQL |
| `DB_PASSWORD` | — | senha do PostgreSQL |
| `JWT_SECRET` | *(obrigatório em produção)* | segredo usado para assinar/verificar o JWT |
| `JWT_EXPIRES_IN` | `7d` | validade do token |
| `CORS_ORIGIN` | `http://localhost:5173` | origem permitida pelo CORS |
| `OLLAMA_URL` | `http://localhost:11434` | endereço do Ollama |
| `OLLAMA_MODEL` | `llama3.2:3b` | modelo usado pelo assistente |
| `OLLAMA_NUM_CTX` | `4096` | tamanho do contexto |
| `OLLAMA_KEEP_ALIVE` | `30m` | tempo para manter o modelo carregado |
| `OLLAMA_TIMEOUT_MS` | `120000` | timeout das chamadas ao Ollama |

**`nexhealth-front/.env`**

| Variável | Padrão | Descrição |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3333/api` | base URL da API |
| `VITE_SOCKET_URL` | `http://localhost:3333` | URL do servidor Socket.io |

## Scripts disponíveis

**Backend**
| Script | Descrição |
|---|---|
| `npm run dev` | servidor com nodemon (hot reload) |
| `npm start` | servidor em modo produção |
| `npm test` | roda a suíte Jest |

**Frontend**
| Script | Descrição |
|---|---|
| `npm run dev` | servidor de desenvolvimento Vite |
| `npm run build` | build de produção (`dist/`) |
| `npm run preview` | serve o build de produção localmente |
| `npm run lint` | ESLint |
| `npm test` | roda a suíte Vitest |

## Modelo de dados

Schema PostgreSQL (criado por `src/db/migrate.js`, executado automaticamente no boot):

- **`users`** — `id`, `name`, `email` (único), `password_hash`, `created_at`
- **`agenda`** — consultas médicas: `titulo`, `especialidade`, `data_hora`, `local`, `observacoes`, `status`, vinculada a `user_id`
- **`saude_fisica`** — registros diários: `data`, `sono_horas`, `agua_litros`, `peso_kg`, `exercicio_tipo`, `exercicio_min`, `observacoes`
- **`saude_emocional`** — `data`, `humor`, `estresse`, `nota`
- **`ia_mensagens`** — histórico de chat com a IA: `role` (`user`/`assistant`), `conteudo`

Todas as tabelas de domínio têm `user_id` com `FOREIGN KEY ... ON DELETE CASCADE` e índice próprio.

## API — endpoints

Base URL: `http://localhost:3333/api`

### Auth (`/api/auth`)
| Método | Rota | Auth | Descrição |
|---|---|---|---|
| POST | `/auth/register` | não | cria usuário (`name`, `email`, `password` ≥ 6 chars) e retorna `{ user, token }` |
| POST | `/auth/login` | não | valida credenciais e retorna `{ user, token }` (rate-limited: 20 tentativas/15min) |
| GET | `/auth/me` | sim (Bearer) | retorna o usuário autenticado a partir do token |

### Saúde física (`/api/fisica`)
| Método | Rota | Descrição |
|---|---|---|
| GET | `/fisica` | lista registros do usuário, mais recentes primeiro |
| POST | `/fisica` | cria um registro do dia (`data` obrigatória, ISO 8601; demais campos opcionais e validados por faixa) |
| PATCH | `/fisica/:id` | atualiza campos de um registro existente |
| DELETE | `/fisica/:id` | remove um registro |

### Utilidade
| Método | Rota | Descrição |
|---|---|---|
| GET | `/health` | healthcheck simples (`{ status, ambiente }`) |

`agenda`, `emocional` e `ia` têm rotas registradas no roteador mas ainda sem implementação (controllers vazios).

## Autenticação

- Senhas são armazenadas com hash `bcrypt` (10 rounds); nunca em texto plano.
- Login/registro emitem um JWT assinado (`JWT_SECRET`) contendo `sub`, `name`, `email`.
- `authGuard` (middleware) exige header `Authorization: Bearer <token>` e injeta `req.user`.
- No frontend, o token é guardado em `localStorage` (`nexhealth:token`) e anexado automaticamente pelo interceptor do Axios.

> **Nota de segurança:** por enquanto essa é uma implementação simplificada e proposital, adequada ao estágio atual do TCC — não representa a versão final de produção. Entre os pontos que ainda não seguem uma lógica de autenticação robusta: o token fica em `localStorage` (exposto a XSS, diferente de um cookie `httpOnly`), as rotas de `saude_fisica` não passam por `authGuard` e usam um `DEMO_USER_ID` fixo em vez do usuário do token, e o `AuthContext` do frontend não expõe `token`/`isAuthenticated` diretamente. Esses pontos são conhecidos e devem ser endereçados antes de qualquer uso real com dados sensíveis.

## Tempo real (Socket.io)

O projeto possui suporte base ao Socket.io no backend e no frontend:

- O backend cria uma instância do `Server` em `src/index.js` e aceita conexões, registrando apenas os eventos de conexão e desconexão.
- O frontend possui o hook `src/hooks/useSocket.js`, que cria a conexão com `socket.io-client` e envia o token em `socket.handshake.auth.token`.
- Existe um handler em `src/sockets/index.js` (`registerSockets`) que valida o token, associa o usuário ao socket e o coloca na room `user:<id>`.
- **O handler `registerSockets` ainda não está conectado ao bootstrap do servidor**. Por isso, o servidor ativo não valida o token nem utiliza rooms por usuário.
- **O hook `useSocket` ainda não é utilizado por nenhum componente**, então não há atualmente eventos de aplicação enviados ou recebidos pelo frontend além da preparação técnica da conexão.

## Testes

Backend (Jest + Supertest): cobre rotas de `auth` e `fisica`, middlewares (`auth`, `validate`, `errorHandler`) e `token.service`.

```bash
cd nexhealth-back && npm test
```

Frontend (Vitest + Testing Library): cobre componentes de cartão (`SonoCard`, `AguaCard`, `ExercicioCard`, `MetricCard`) e os hooks `useAuth` e `useMetaPersistida`.

```bash
cd nexhealth-front && npm test
```

## CI/CD

`.github/workflows/ci.yml` roda em push/PR para `main`, com dois jobs independentes:

- **backend**: `npm install` → `npm test` (Node 24)
- **frontend**: `npm install` → `npm run lint` → `npm test` → `npm run build` (Node 24)

Como os steps de uma job do GitHub Actions rodam em sequência e param no primeiro erro, uma falha de lint no frontend impede que os testes e o build cheguem a rodar — vale checar sempre o lint localmente antes de dar push.

## Limitações conhecidas / dívida técnica

- `agenda`, `emocional` e `ia` (controllers e rotas) ainda não têm implementação.
- Rotas de `saude_fisica` não usam `authGuard`; todo registro é lido/escrito sob um `DEMO_USER_ID` fixo (= 1).
- `sockets/index.js` (autenticação de socket por usuário) existe mas não está conectado em `index.js`.
- `MetricCard.jsx` não é usado por nenhuma página hoje — `SonoCard`, `AguaCard` e `ExercicioCard` implementam sua própria UI em vez de compor esse componente genérico.
- Token JWT fica em `localStorage` no frontend (ver nota em [Autenticação](#autenticação)).
