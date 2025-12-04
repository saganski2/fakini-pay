# 💳 Fakini Pay - Dashboard de Adquirência

Sistema completo de gestão de adquirência integrado com a API OWN, desenvolvido com Next.js 14, TypeScript e design premium em preto/branco com detalhes neon.

![Next.js](https://img.shields.io/badge/Next.js-14.2-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06B6D4)
![License](https://img.shields.io/badge/License-MIT-green)

## ✨ Features

### Dashboard Principal
- 📊 Métricas em tempo real (volume, transações, ticket médio, MDR)
- 📈 Gráficos interativos de vendas diárias
- 🥇 Top 10 clientes por volume
- 📉 Distribuição por status de transação
- 🔧 Volume por equipamento

### Gestão de Transações
- 🔍 Busca avançada com múltiplos filtros
- 📋 Listagem paginada com detalhes completos
- 📥 Exportação para CSV
- 📄 Modal de detalhes com parcelas

### Liquidações
- 💰 Consulta de pagamentos realizados
- ⚡ Identificação de antecipações
- 📊 Resumo com totais e métricas
- 📥 Exportação de dados

### Credenciamento
- 📝 Formulário completo em 3 etapas
- 🔍 Busca automática de CEP
- 📎 Upload de documentos
- ✅ Validação em tempo real

### Webhooks
- 🔔 Monitoramento em tempo real
- 🎛️ Filtros por tipo de evento
- 📋 Visualização de payloads
- 📋 Cópia de dados

## 🛠️ Stack Tecnológica

- **Framework**: Next.js 14 (App Router)
- **Linguagem**: TypeScript
- **Estilização**: Tailwind CSS
- **Estado**: Zustand
- **HTTP**: Axios
- **Validação**: Zod + React Hook Form
- **Gráficos**: Recharts
- **Ícones**: Lucide React
- **Notificações**: React Hot Toast

## 🚀 Quick Start

### Pré-requisitos

- Node.js 18+
- npm ou yarn
- Credenciais da API OWN (client_id, client_secret, scope)

### Instalação

```bash
# Clone o repositório
git clone <repository-url>
cd fakini-pay

# Instale as dependências
npm install

# Configure as variáveis de ambiente
cp .env.example .env.local

# Edite o .env.local com suas credenciais
```

### Variáveis de Ambiente

```env
# API OWN
OWN_API_BASE_URL=https://acquirer.own.financial
OWN_CLIENT_ID=seu_client_id
OWN_CLIENT_SECRET=seu_client_secret
OWN_SCOPE=seu_scope

# Autenticação
JWT_SECRET=sua_chave_secreta_32_caracteres_minimo

# Webhooks (opcional)
WEBHOOK_AUTH_TOKEN=token_para_validar_webhooks
```

### Executando

```bash
# Desenvolvimento
npm run dev

# Produção
npm run build
npm start
```

Acesse [http://localhost:3000](http://localhost:3000)

## 📁 Estrutura do Projeto

```
fakini-pay/
├── src/
│   ├── app/                    # Rotas Next.js (App Router)
│   │   ├── api/               # API Routes
│   │   │   ├── auth/          # Autenticação
│   │   │   ├── own/           # Integração OWN
│   │   │   └── webhooks/      # Recebimento de webhooks
│   │   ├── dashboard/         # Página principal
│   │   ├── transacoes/        # Gestão de transações
│   │   ├── liquidacoes/       # Consulta de liquidações
│   │   ├── credenciamento/    # Cadastro de lojistas
│   │   └── webhooks/          # Monitor de webhooks
│   │
│   ├── components/
│   │   ├── ui/                # Componentes base (Button, Card, etc)
│   │   ├── dashboard/         # Componentes do dashboard
│   │   └── layout/            # Layout (Sidebar, Header)
│   │
│   ├── services/              # Integração com API OWN
│   │   ├── ownAuth.ts         # Autenticação OAuth2
│   │   ├── transactions.ts    # Transações
│   │   ├── settlements.ts     # Liquidações
│   │   ├── merchants.ts       # Credenciamento
│   │   ├── equipment.ts       # Equipamentos
│   │   └── channels.ts        # Canais
│   │
│   ├── store/                 # Estado global (Zustand)
│   ├── types/                 # Tipos TypeScript
│   └── lib/                   # Utilitários
│
├── public/                    # Assets estáticos
└── tailwind.config.ts         # Configuração Tailwind
```

## 🎨 Design System

### Cores

```css
/* Tema Fakini */
--fakini-black: #0A0A0A;
--fakini-dark: #121212;
--fakini-darker: #1A1A1A;
--fakini-card: #1E1E1E;
--fakini-border: #2A2A2A;

/* Neon */
--neon-blue: #00D4FF;
--neon-green: #00FF88;
--neon-purple: #8B5CF6;
```

### Componentes UI

- `Button` - Botões com variantes (primary, secondary, ghost, danger)
- `Card` - Cards com efeito glassmorphism
- `Input` - Inputs estilizados com ícones
- `Select` - Selects customizados
- `Badge` - Badges para status
- `Table` - Tabelas responsivas
- `Spinner` - Loading states

## 🔌 Integração API OWN

### Autenticação

O sistema usa OAuth2 com `client_credentials` e faz cache automático do token:

```typescript
import { getOwnApiClient } from '@/services/ownAuth';

const client = await getOwnApiClient();
const response = await client.post('/endpoint', data);
```

### Endpoints Integrados

| Endpoint | Descrição |
|----------|-----------|
| `POST /agilli/v2/auth` | Autenticação OAuth2 |
| `POST /agilli/transacoes/v2/buscaTransacoesGerais` | Buscar transações |
| `GET /agilli/parceiro/v2/consultaLiquidacoes` | Consultar liquidações |
| `POST /agilli/parceiro/v2/cadastrarConveniada` | Credenciar lojista |
| `GET /agilli/parceiro/consultarProtocolos` | Consultar protocolos |
| `GET /agilli/parceiro/v2/consultarCesta` | Listar cestas de tarifas |
| `GET /agilli/parceiro/v2/consultarAtividades` | Listar atividades (CNAE/MCC) |
| `POST /agilli/parceiro/configuraEquipamento` | Configurar POS |
| `POST /agilli/canal/cadastrar` | Cadastrar canal |

### Webhooks

Configure a URL `/api/webhooks` no painel da OWN para receber notificações de:
- Transações
- Liquidações
- Cadastros

## 📦 Deploy

### Vercel (Recomendado)

```bash
npm i -g vercel
vercel
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

### Variáveis de Ambiente em Produção

Certifique-se de configurar todas as variáveis em sua plataforma de deploy:
- `OWN_API_BASE_URL`
- `OWN_CLIENT_ID`
- `OWN_CLIENT_SECRET`
- `OWN_SCOPE`
- `JWT_SECRET`

## 🤝 Contribuição

1. Fork o projeto
2. Crie sua branch (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 📞 Suporte

Para suporte, entre em contato através de:
- Email: suporte@fakinipay.com
- Issues: [GitHub Issues](https://github.com/seu-usuario/fakini-pay/issues)

---

Desenvolvido com ❤️ por Fakini Pay Team
