# NexHealth Backend

API REST em Express.js para gerenciar dados de saúde, agendamentos médicos, saúde emocional e integração com IA (Gemini).

## 🚀 Início Rápido

### Pré-requisitos

- **Node.js** v18+ 
- **npm** ou **yarn**

### Instalação

1. **Clone o repositório**
   ```bash
   cd nexhealth-back
   ```

2. **Instale as dependências**
   ```bash
   npm install
   ```

3. **Configure as variáveis de ambiente**
   ```bash
   cp .env.example .env
   ```
   
   Edite `.env` com suas configurações:
   ```env
   NODE_ENV=development
   PORT=3333
   JWT_SECRET=seu_secreto_jwt_muito_seguro
   GEMINI_API_KEY=sua_chave_api_gemini
   ```

4. **Inicialize o banco de dados**
   ```bash
   npm run db:migrate
   ```

5. **Inicie o servidor**
   ```bash
   npm run dev
   ```

   O servidor estará disponível em: `http://localhost:3333`

## 📋 Scripts Disponíveis

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Inicia o servidor em modo desenvolvimento com nodemon |
| `npm start` | Inicia o servidor em produção |
| `npm test` | Executa os testes com Jest |
| `npm run db:migrate` | Executa migrações do banco de dados |

## 📚 Documentação da API

### Base URL
```
http://localhost:3333/api
```

### Autenticação

A API usa **JWT (JSON Web Tokens)** para autenticação. 

Para acessar rotas protegidas, inclua o token no header:
```
Authorization: Bearer {seu_token_jwt}
```

---

## 🔐 Autenticação

### POST `/auth/register`
Registra um novo usuário.

**Request:**
```json
{
  "name": "João Silva",
  "email": "joao@example.com",
  "password": "senha123"
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "name": "João Silva",
  "email": "joao@example.com",
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Validações:**
- `name`: Obrigatório
- `email`: Email válido, obrigatório
- `password`: Mínimo 6 caracteres

---

### POST `/auth/login`
Autentica um usuário existente.

**Request:**
```json
{
  "email": "joao@example.com",
  "password": "senha123"
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "name": "João Silva",
  "email": "joao@example.com",
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

---

### GET `/auth/me`
Retorna dados do usuário autenticado.

**Headers:** `Authorization: Bearer {token}`

**Response:** `200 OK`
```json
{
  "id": 1,
  "name": "João Silva",
  "email": "joao@example.com"
}
```

---

## 💪 Saúde Física

### GET `/fisica`
Lista todos os registros de saúde física do usuário.

**Query Params:**
- `data_inicio`: Data mínima (formato: AAAA-MM-DD)
- `data_fim`: Data máxima (formato: AAAA-MM-DD)
- `limit`: Número máximo de resultados (padrão: 100)

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "usuario_id": 1,
    "data": "2024-01-15",
    "sono_horas": 8,
    "agua_litros": 2.5,
    "passos": 10500,
    "peso_kg": 75.5,
    "exercicio_tipo": "Corrida",
    "exercicio_min": 30,
    "observacoes": "Dia produtivo",
    "criado_em": "2024-01-15T10:30:00Z",
    "atualizado_em": "2024-01-15T10:30:00Z"
  }
]
```

---

### POST `/fisica`
Cria um novo registro de saúde física.

**Request:**
```json
{
  "data": "2024-01-15",
  "sono_horas": 8,
  "agua_litros": 2.5,
  "passos": 10500,
  "peso_kg": 75.5,
  "exercicio_tipo": "Corrida",
  "exercicio_min": 30,
  "observacoes": "Dia produtivo"
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "usuario_id": 1,
  "data": "2024-01-15",
  "sono_horas": 8,
  "agua_litros": 2.5,
  "passos": 10500,
  "peso_kg": 75.5,
  "exercicio_tipo": "Corrida",
  "exercicio_min": 30,
  "observacoes": "Dia produtivo",
  "criado_em": "2024-01-15T10:30:00Z"
}
```

**Validações:**
- `data`: Formato ISO8601 (AAAA-MM-DD), obrigatório
- `sono_horas`: 0 a 24
- `agua_litros`: 0 a 20
- `passos`: Inteiro positivo
- `peso_kg`: 0 a 400
- `exercicio_tipo`: Máximo 60 caracteres
- `exercicio_min`: 0 a 1440 minutos
- `observacoes`: Máximo 500 caracteres

---

### PATCH `/fisica/:id`
Atualiza um registro de saúde física.

**Request:** (campos opcionais)
```json
{
  "sono_horas": 9,
  "agua_litros": 3
}
```

**Response:** `200 OK`

---

### DELETE `/fisica/:id`
Deleta um registro de saúde física.

**Response:** `204 No Content`

---

## 🏥 Agenda Médica

⚠️ **Módulo em desenvolvimento** - Endpoints ainda não implementados.

Será possível agendar consultas, gerenciar especialistas e receber notificações.

---

## 😌 Saúde Emocional

⚠️ **Módulo em desenvolvimento** - Endpoints ainda não implementados.

Será possível registrar emoções, acompanhar histórico e receber sugestões de bem-estar.

---

## 🤖 Assistente IA

⚠️ **Módulo em desenvolvimento** - Endpoints ainda não implementados.

Integração com Google Gemini para:
- Análise de dados de saúde
- Sugestões personalizadas
- Orientações gerais (sem diagnóstico)

---

## 📊 Códigos de Status

| Código | Significado |
|--------|------------|
| `200` | Sucesso |
| `201` | Criado com sucesso |
| `204` | Sucesso sem conteúdo |
| `400` | Requisição inválida |
| `401` | Não autorizado |
| `404` | Não encontrado |
| `500` | Erro do servidor |

---

## 🛡️ Segurança

- **Rate Limiting**: Limite de requisições por IP (ative em produção)
- **CORS**: Configurável via variável `CORS_ORIGIN`
- **Helmet**: Headers de segurança HTTP
- **JWT**: Tokens com expiração configurável
- **Validação**: Todos os inputs são validados com express-validator

---

## 🗄️ Banco de Dados

- **Tipo**: SQLite
- **Arquivo**: `./data/nexhealth.db`
- **Migrações**: Execute com `npm run db:migrate`

---

## 🧪 Testes

```bash
npm test
```

Testes incluem:
- Autenticação (login, registro)
- Validação de inputs
- Fluxos de saúde física

---

## 📦 Estrutura do Projeto

```
src/
├── config/
│   └── env.js              # Carregamento de variáveis de ambiente
├── controllers/            # Lógica de negócio
│   ├── auth.controller.js
│   ├── fisica.controller.js
│   ├── agenda.controller.js (em breve)
│   ├── emocional.controller.js (em breve)
│   └── ia.controller.js (em breve)
├── db/
│   ├── connection.js        # Conexão SQLite
│   └── migrate.js           # Migrações do banco
├── middleware/
│   ├── auth.js              # Autenticação JWT
│   ├── errorHandler.js      # Tratamento de erros
│   └── validate.js          # Validação de inputs
├── routes/
│   ├── auth.routes.js
│   ├── fisica.routes.js
│   ├── agenda.routes.js (em breve)
│   ├── emocional.routes.js (em breve)
│   └── ia.routes.js (em breve)
├── services/
│   ├── gemini.service.js    # Integração com IA
│   └── token.service.js     # Geração de tokens
├── utils/
│   └── asyncHandler.js      # Wrapper para async/await
├── app.js                   # Configuração do Express
└── index.js                 # Entrada da aplicação
```

---

## 🚧 Plano de Migração para PostgreSQL

O projeto será migrado de SQLite para PostgreSQL em breve. Prepare-se para:
- Nova string de conexão
- Ferramentas de migração (Knex.js / Prisma)
- Variáveis de ambiente atualizadas

---

## 📞 Suporte

Para dúvidas ou reportar problemas, abra uma issue no repositório.

---

## 📄 Licença

ISC

---

**Última atualização**: Setembro 2024
