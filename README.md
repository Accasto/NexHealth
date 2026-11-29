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
│   │   ├── sockets/               # autenticação e rooms por usuário no Socket.io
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

O backend já implementa autenticação, saúde física, alimentação, saúde emocional, agenda médica, conta e assistente de IA. As principais integrações restantes são envio de e-mail e mudanças de segurança reservadas para a próxima etapa.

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
| `DB_PORT` | `5432` (`5433` no exemplo do Docker) | porta do PostgreSQL |
| `DB_NAME` | `nexhealth` | banco da aplicação |
| `DB_NAME_TEST` | `nexhealth_test` | banco usado pelos testes |
| `DB_USER` | `postgres` | usuário do PostgreSQL |
| `DB_PASSWORD` | — | senha do PostgreSQL |
| `JWT_SECRET` | *(obrigatório em produção)* | segredo usado para assinar/verificar o JWT |
| `JWT_EXPIRES_IN` | `30m` | validade do token |
| `CORS_ORIGIN` | `http://localhost:5173,http://localhost:4173` | origens permitidas pelo CORS; inclua a origem do preview hospedado |
| `FRONTEND_URL` | `http://localhost:5173` | origem de fallback para links de redefinição de senha |
| `SMTP_USER` | — | conta Gmail usada para enviar links de recuperação |
| `SMTP_PASS` | — | senha de app do Gmail |
| `OLLAMA_URL` | `http://localhost:11434` | endereço do Ollama |
| `OLLAMA_MODEL` | `llama3.2:3b` | modelo usado pelo assistente |
| `OLLAMA_NUM_CTX` | `4096` | tamanho do contexto |
| `OLLAMA_KEEP_ALIVE` | `30m` | tempo para manter o modelo carregado |
| `OLLAMA_TIMEOUT_MS` | `120000` | timeout das chamadas ao Ollama, inclusive estimativas nutricionais |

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
| `npm run test:e2e` | roda os testes Playwright |

## Modelo de dados

Schema PostgreSQL (criado por `src/db/migrate.js`, executado automaticamente no boot):

- **`users`** — `id`, `name`, `email` (único), `password_hash`, `created_at`
- **`agenda`** — consultas médicas: `titulo`, `especialidade`, `data_hora`, `local`, `observacoes`, `status`, vinculada a `user_id`
- **`saude_fisica`** — registros diários: `data`, `sono_horas`, `agua_litros`, `peso_kg`, `exercicio_tipo`, `exercicio_min`, `observacoes`
- **`saude_emocional`** — `data`, `humor`, `estresse`, `nota`
- **`alimentacao`** — refeições descritas pelo usuário e campo `estimativa_nutricional` (JSONB), preenchido sob demanda pelo Ollama
- **`ia_mensagens`** — histórico de chat com a IA: `role` (`user`/`assistant`), `conteudo`
- **`notificacoes`** — relatórios diários gerados pela IA e persistidos por usuário e data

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

Domínios adicionais também possuem endpoints autenticados:

- `/api/alimentacao`: registros de refeições.
- `POST /api/alimentacao/:id/estimativa`: estima calorias, proteínas, carboidratos, gorduras e fibras com o Ollama local. O resultado é guardado junto ao registro e invalidado se a refeição ou descrição mudar.
- `/api/agenda`: consultas e compromissos médicos.
- `/api/emocional`: registros de humor e estresse.
- `/api/conta`: dados exportáveis, alteração de e-mail/senha e exclusão da conta.
- `/api/ia/mensagem` e `/api/ia/mensagens`: conversa e histórico com o Ollama local.
- `/api/notificacoes`: lista os relatórios diários persistidos; `POST /api/notificacoes/relatorio-diario` gera ou atualiza manualmente o relatório da data informada usando os registros de saúde física, alimentação, saúde emocional e agenda médica do usuário.

## Autenticação

- Senhas são armazenadas com hash `bcrypt` (10 rounds); nunca em texto plano.
- Login/registro emitem um JWT assinado (`JWT_SECRET`) contendo `sub`, `name`, `email`.
- `authGuard` (middleware) exige header `Authorization: Bearer <token>` e injeta `req.user`.
- No frontend, o token é guardado em `localStorage` (`nexhealth:token`) e anexado automaticamente pelo interceptor do Axios.

> **Nota de segurança:** por enquanto essa é uma implementação adequada ao estágio atual do TCC, mas ainda não representa uma versão final de produção. O access token continua em `localStorage` (exposto a XSS, diferente de um cookie `httpOnly`), e o fluxo de senha/conta pode receber reforços adicionais antes de uso com dados sensíveis reais.

## Tempo real (Socket.io)

O projeto possui suporte base ao Socket.io no backend e no frontend:

- - O backend cria uma instância do `Server` em `src/index.js` e registra o handler `registerSockets`.
- O frontend utiliza o hook `src/hooks/useSocket.js` no layout autenticado e envia o access token em `socket.handshake.auth.token`.
- O handler valida o JWT, associa o usuário ao socket e o coloca na room `user:<id>`.
- Após criar, atualizar ou remover registros, a API envia o evento `dados:atualizados` apenas para os sockets do usuário.
- O layout recebe esse evento e atualiza as páginas abertas, além de alimentar a sino de notificações.

## Testes

Backend (Jest + Supertest): cobre autenticação e rotação de tokens, isolamento entre usuários, validação, limites de requisição, ferramentas do assistente e relatórios diários. Os testes de integração precisam de um PostgreSQL de teste configurado (`DB_NAME_TEST`).

```bash
cd nexhealth-back
npm test
```

Frontend (Vitest + Testing Library) cobre componentes, páginas e hooks. Playwright valida os fluxos do navegador, as páginas e gráficos em viewport de 360 px, axe e navegação por teclado em Chromium, Firefox e WebKit:

```bash
cd nexhealth-front
npm test
npx playwright install chromium firefox webkit
npm run test:e2e
```

O E2E com backend real inicia uma API e um PostgreSQL reais, além de um stub determinístico do Ollama. Inclui um fluxo de gravação do assistente e uma carga curta e limitada de 2 requisições/s; não mede o desempenho do modelo real nem de produção:

```bash
npm run test:e2e:real
```

Para gerar relatórios Lighthouse móveis em HTML para as páginas principais:

```bash
npm run test:lighthouse
```

Os relatórios Playwright, axe e Lighthouse ficam em `nexhealth-front/test-results/`.

## CI/CD

`.github/workflows/ci.yml` roda em push/PR para `main`, com dois jobs independentes:

- **backend**: instala dependências e executa a suíte Jest contra PostgreSQL (Node 24).
- **frontend**: lint, Vitest, build, Playwright nos três navegadores, E2E com backend/PostgreSQL e stub do Ollama, e geração dos relatórios Lighthouse móveis.
- Os relatórios de browser, acessibilidade e Lighthouse são publicados como artefato do workflow.

Como os steps de uma job do GitHub Actions rodam em sequência e param no primeiro erro, uma falha de lint no frontend impede que os testes e o build cheguem a rodar — vale checar sempre o lint localmente antes de dar push.

## Limitações conhecidas / dívida técnica

- O envio de e-mail para recuperação de senha ainda não está implementado; o backend registra o link no console.
- O access token continua armazenado em `localStorage`; migrar para cookies `HttpOnly` está planejado para uma etapa posterior.
- `MetricCard.jsx` não é usado por nenhuma página hoje — `SonoCard`, `AguaCard` e `ExercicioCard` implementam sua própria UI em vez de compor esse componente genérico.
