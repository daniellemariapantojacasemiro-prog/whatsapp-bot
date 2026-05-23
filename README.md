# WhatsApp + Claude Bot

Bot de WhatsApp integrado com Claude AI (Anthropic).

## Como subir no Railway

### 1. Suba para o GitHub

- Crie um repositório novo no GitHub
- Faça upload de todos os arquivos desta pasta

### 2. Deploy no Railway

- Acesse railway.app
- Clique em “New Project” → “Deploy from GitHub repo”
- Selecione o repositório criado

### 3. Configure as variáveis de ambiente

No Railway, vá em “Variables” e adicione:

- `ANTHROPIC_API_KEY` → sua chave da Anthropic
- `WHATSAPP_TOKEN` → seu token do WhatsApp
- `PHONE_NUMBER_ID` → seu Phone Number ID da Meta
- `VERIFY_TOKEN` → minhasenha2026

### 4. Pegue a URL do Railway

Após o deploy, o Railway gera uma URL como:
`https://seu-projeto.up.railway.app`

### 5. Configure o Webhook na Meta

No painel de developers.facebook.com:

- URL de Callback: `https://seu-projeto.up.railway.app/webhook`
- Token de Verificação: `minhasenha2026`
- Clique em “Verificar e Salvar”
- Ative o campo `messages` nos campos do webhook