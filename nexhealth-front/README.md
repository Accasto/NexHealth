# NexHealth Frontend

Interface web moderna em React + Vite para gerenciar dados de saúde, agendamentos médicos, saúde emocional e assistente de IA.

## 🚀 Início Rápido

### Pré-requisitos

- **Node.js** v18+
- **npm** ou **yarn**

### Instalação

1. **Clone o repositório**
   ```bash
   cd nexhealth-front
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
   VITE_API_URL=http://localhost:3333/api
   VITE_SOCKET_URL=http://localhost:3333
   ```

4. **Inicie o servidor de desenvolvimento**
   ```bash
   npm run dev
   ```

   A aplicação estará disponível em: `http://localhost:5173`

## 📋 Scripts Disponíveis

| Script | Descrição |
|--------|-----------|
| `npm run dev` | Inicia servidor de desenvolvimento com Vite |
| `npm run build` | Compila o projeto para produção |
| `npm run preview` | Visualiza build de produção localmente |
| `npm run lint` | Valida código com ESLint |
| `npm test` | Executa testes com Vitest |

## 🏗️ Estrutura do Projeto

```
src/
├── components/           # Componentes reutilizáveis
│   ├── AguaCard.jsx
│   ├── AuthLayout.jsx    # Layout para login/registro
│   ├── ExercicioCard.jsx
│   ├── Layout.jsx        # Layout principal autenticado
│   ├── Navbar.jsx
│   ├── Sidebar.jsx
│   ├── SonoCard.jsx
│   ├── VitalsCard.jsx
│   ├── WaveFooter.jsx
│   ├── NotificationsBell.jsx
│   ├── MetricCard.jsx
│   ├── Reveal.jsx        # Animação de reveal
│   ├── ScrollProgress.jsx
│   └── __tests__/        # Testes de componentes
├── context/
│   └── AuthContext.jsx   # Contexto de autenticação
├── hooks/
│   ├── useAuth.js        # Hook de autenticação
│   ├── useMetaPersistida.js  # Hook de persistência
│   ├── useSocket.js      # Hook de WebSocket
│   └── __tests__/        # Testes de hooks
├── lib/
│   └── api.js            # Cliente Axios para API
├── pages/                # Páginas principais
│   ├── Home.jsx          # Página inicial
│   ├── Login.jsx         # Login
│   ├── Register.jsx      # Registro
│   ├── SaudeFisica.jsx   # Dados de saúde física
│   ├── AgendaMedica.jsx  # Agendamentos médicos
│   ├── SaudeEmocional.jsx # Saúde emocional
│   └── AssistenteIA.jsx  # Assistente de IA
├── test/
│   └── setup.js          # Configuração de testes
├── App.jsx               # Componente raiz
├── index.css             # Estilos globais
└── main.jsx              # Entrada da aplicação
```

## 🎨 Tecnologias

| Tecnologia | Versão | Uso |
|------------|--------|-----|
| **React** | ^19 | Framework UI |
| **React Router** | ^7 | Roteamento |
| **Vite** | ^8 | Build tool |
| **Tailwind CSS** | ^4 | Estilização |
| **Axios** | ^1 | Cliente HTTP |
| **Lucide React** | ^1 | Ícones |
| **Recharts** | ^3 | Gráficos |
| **Motion** | ^13 | Animações |
| **Vitest** | ^5 | Framework de testes |

## 📱 Páginas Principais

### 🏠 Home (`/`)
- Página inicial com informações sobre o NexHealth
- Acesso rápido a login/registro
- Seção de destaques

### 🔐 Login (`/login`)
- Autenticação com email e senha
- Redirecionamento automático após sucesso
- Link para registro

### 📝 Registro (`/register`)
- Criação de nova conta
- Validação de email
- Redireciona para dashboard após sucesso

### 💪 Saúde Física (`/saude-fisica`)
- Acompanhamento de:
  - 😴 Horas de sono
  - 💧 Consumo de água
  - 🚶 Passos diários
  - ⚖️ Peso
  - 🏃 Exercícios
- Visualização em gráficos
- Histórico de registros

### 📅 Agenda Médica (`/agenda`)
- ⚠️ **Em desenvolvimento**
- Agendar consultas
- Gerenciar especialistas

### 😌 Saúde Emocional (`/saude-emocional`)
- ⚠️ **Em desenvolvimento**
- Registrar emoções
- Histórico de sentimentos
- Sugestões de bem-estar

### 🤖 Assistente IA (`/assistente-ia`)
- ⚠️ **Em desenvolvimento**
- Chat com IA
- Análise de dados de saúde
- Recomendações personalizadas

## 🔐 Autenticação

A autenticação é gerenciada via **AuthContext** e tokens JWT.

### Como funciona:
1. Usuário faz login/registro
2. Token JWT é armazenado no `localStorage`
3. Token é enviado em cada requisição via header `Authorization`
4. Rotas protegidas verificam o token

### Usando o hook de autenticação:
```jsx
import { useAuth } from '@/hooks/useAuth';

function MeuComponente() {
  const { user, login, logout, isAuthenticated } = useAuth();

  return (
    <>
      {isAuthenticated && <p>Bem-vindo, {user.name}!</p>}
      <button onClick={logout}>Logout</button>
    </>
  );
}
```

## 🔗 Integração com API

O cliente HTTP está configurado em `src/lib/api.js`:

```javascript
import api from '@/lib/api';

// GET
const response = await api.get('/fisica');

// POST
const response = await api.post('/fisica', {
  data: '2024-01-15',
  sono_horas: 8
});

// PATCH
const response = await api.patch('/fisica/1', {
  sono_horas: 9
});

// DELETE
await api.delete('/fisica/1');
```

A URL base é configurada via `VITE_API_URL` no `.env`.

## 🧪 Testes

```bash
npm test
```

Testes incluem:
- Componentes React
- Hooks customizados
- Persistência de dados

### Executar um arquivo específico:
```bash
npm test -- useMetaPersistida.test.js
```

### Modo watch:
```bash
npm test -- --watch
```

## 🎯 Variáveis de Ambiente

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `VITE_API_URL` | URL base da API | `http://localhost:3333/api` |
| `VITE_SOCKET_URL` | URL do Socket.io (opcional) | `http://localhost:3333` |

## 🎨 Customização de Estilos

O projeto usa **Tailwind CSS** com configuração em `tailwind.config.js`.

### Classes customizadas disponíveis:
- `font-display`: Fonte para títulos
- `animate-fade-up`: Animação de entrada
- `animate-live-pulse`: Pulso em tempo real

## 🚀 Build e Deploy

### Compilar para produção:
```bash
npm run build
```

A pasta `dist/` contém os arquivos prontos para deploy.

### Servir localmente:
```bash
npm run preview
```

## 📋 Checklist de Configuração

- [ ] Node.js v18+ instalado
- [ ] `.env` configurado com `VITE_API_URL`
- [ ] API backend rodando em `http://localhost:3333`
- [ ] `npm install` executado
- [ ] `npm run dev` iniciando sem erros

## 🐛 Troubleshooting

### "Connection refused" na API
- Verifique se o backend está rodando
- Confirme `VITE_API_URL` no `.env`

### "Module not found"
- Rode `npm install` novamente
- Limpe cache: `rm -rf node_modules && npm install`

### Testes falhando
- Execute `npm test -- --watch` para debug
- Verifique se jsdom está instalado

## 📞 Suporte

Para dúvidas ou reportar problemas, abra uma issue no repositório.

---

## 📄 Licença

ISC

---

**Última atualização**: Setembro 2024
