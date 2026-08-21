# Central Nxuslab

Central operacional interna com três módulos:

- Valores de produtos e serviços.
- Estoque de peças e histórico de movimentações.
- Cofre criptografado de dados de acesso.

## Configuração

Requer Node.js 22.5 ou superior. Configure as variáveis de ambiente antes de iniciar:

```ini
CENTRAL_USER=Nxuslab
CENTRAL_PASSWORD=defina-uma-senha-forte
CENTRAL_DATA_DIR=/var/lib/nxuslab-central
CREDENTIALS_ENCRYPTION_KEY=chave-base64-de-32-bytes
HOST=0.0.0.0
PORT=3000
```

Gere a chave do cofre uma única vez com `openssl rand -base64 32`. Guarde a chave separadamente do banco e nunca a envie ao Git.

O banco da aplicação se chama `nxuslab-central.db`. A Central Nxuslab não compartilha dados com a Central Assistant.

## Executar

```bash
npm start
```

O acesso é protegido por sessão, limitação de tentativas no login, cookies `HttpOnly` e cofre AES-256-GCM com segunda autenticação.
