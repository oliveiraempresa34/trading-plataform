# 🚀 Guia de Deploy em Produção - terminalpricing.com.br

## ✅ PRÉ-REQUISITOS CONCLUÍDOS

- ✓ Domínios DNS configurados e apontando para o servidor
- ✓ Subdomínios prontos:
  - `app.terminalpricing.com.br`
  - `admin.terminalpricing.com.br`
  - `api.terminalpricing.com.br`

---

## 🎯 DEPLOY AUTOMÁTICO (RECOMENDADO)

### Passo 1: Configurar Senhas de Produção

```bash
cd /root/trading-platform

# Editar arquivo de produção
nano .env.production
```

**⚠️ IMPORTANTE:** Altere TODAS as senhas no arquivo `.env.production`:

```env
# Database Password
POSTGRES_PASSWORD=MUDE_PARA_SENHA_FORTE_123!@#

# Redis Password
REDIS_PASSWORD=MUDE_PARA_SENHA_REDIS_456!@#

# JWT Secret (gere com: openssl rand -base64 64)
JWT_SECRET=GERE_UM_STRING_ALEATORIO_DE_64_CARACTERES
```

### Passo 2: Executar Deploy Automatizado

```bash
sudo ./deploy-production.sh
```

O script irá automaticamente:
1. ✅ Verificar dependências (Docker, Docker Compose)
2. ✅ Configurar certificados SSL (Let's Encrypt)
3. ✅ Build das imagens Docker
4. ✅ Iniciar todos os serviços
5. ✅ Executar migrations do banco de dados
6. ✅ Seed de dados iniciais
7. ✅ Configurar renovação automática de SSL
8. ✅ Configurar backups automáticos diários
9. ✅ Configurar firewall
10. ✅ Health check de todos os serviços

**Tempo estimado:** 15-20 minutos

---

## 📊 NOVA FUNCIONALIDADE: CATEGORIZAÇÃO DE PADRÕES GRÁFICOS

### O Que Foi Implementado

Sistema completo de categorização de padrões de análise técnica com **36 padrões diferentes**:

#### Categorias Disponíveis:

1. **Cunhas**
   - Cunha Ascendente (Bearish)
   - Cunha Descendente (Bullish)

2. **Tendências**
   - Tendência de Alta
   - Tendência de Baixa
   - Lateral

3. **Triângulos**
   - Triângulo Simétrico
   - Triângulo Ascendente
   - Triângulo Descendente

4. **Reversão**
   - Ombro-Cabeça-Ombro
   - OCO Invertido
   - Topo Duplo
   - Fundo Duplo
   - Topo Triplo
   - Fundo Triplo

5. **Continuação**
   - Bandeira
   - Flâmula
   - Retângulo

6. **Canais**
   - Canal Ascendente
   - Canal Descendente
   - Canal Horizontal

7. **Harmônicos**
   - Gartley
   - Borboleta
   - Morcego
   - Caranguejo

8. **Candlestick**
   - Doji
   - Martelo
   - Estrela Cadente
   - Engolfo

9. **Suporte/Resistência**
   - Nível de Suporte
   - Nível de Resistência
   - Rompimento
   - Quebra

10. **Outros**
    - Xícara com Alça
    - Fundo Arredondado
    - Retração de Fibonacci
    - Ondas de Elliott
    - Personalizado

### Como Usar no Admin

1. **Acessar:** https://admin.terminalpricing.com.br
2. **Login** com credenciais de admin
3. **Ir para "Published Charts"**
4. **Criar novo gráfico:**
   - Desenhar no gráfico
   - **Selecionar padrão principal** no dropdown
   - **Adicionar tags adicionais** (múltiplos padrões)
   - Definir se mostra no login
   - Definir prioridade
5. **Publicar**

### Como Usar no App (Usuários)

1. **Acessar:** https://app.terminalpricing.com.br
2. **Clicar em "Filtrar por Padrão"**
3. **Expandir categoria desejada**
4. **Selecionar padrão**
5. **Ver apenas gráficos com aquele padrão**

### API Endpoints Novos

```bash
# Obter gráficos por padrão
GET https://api.terminalpricing.com.br/charts/pattern/RISING_WEDGE

# Obter todos os padrões únicos
GET https://api.terminalpricing.com.br/charts/patterns/all

# Buscar por tags múltiplas
GET https://api.terminalpricing.com.br/charts/tags?tags=UPTREND,BREAKOUT
```

---

## 🔐 SEGURANÇA IMPLEMENTADA

### SSL/HTTPS
- ✅ Certificados Let's Encrypt configurados
- ✅ Renovação automática
- ✅ Redirect HTTP → HTTPS
- ✅ TLS 1.2 e 1.3
- ✅ HSTS headers

### Rate Limiting
- API: 100 requisições/segundo
- Login: 5 tentativas/minuto
- Burst handling configurado

### Headers de Segurança
- `Strict-Transport-Security`
- `X-Frame-Options: SAMEORIGIN`
- `X-Content-Type-Options: nosniff`
- `X-XSS-Protection`

### Firewall
- Porta 22 (SSH) - aberta
- Porta 80 (HTTP) - redirect para HTTPS
- Porta 443 (HTTPS) - aberta
- Todas as outras - bloqueadas

### Backups Automáticos
- Diariamente às 2h da manhã
- Retenção: 7 dias
- Localização: `/root/trading-platform/backups/`
- Compressão: gzip

---

## 📱 ACESSOS PÓS-DEPLOY

### URLs de Produção

| Serviço | URL | Descrição |
|---------|-----|-----------|
| **App Usuário** | https://app.terminalpricing.com.br | Interface de trading |
| **Painel Admin** | https://admin.terminalpricing.com.br | Gestão e publicação |
| **API Docs** | https://api.terminalpricing.com.br/api/docs | Swagger API |

### Credenciais Padrão

**⚠️ MUDE IMEDIATAMENTE APÓS PRIMEIRO LOGIN!**

**Admin:**
- Email: `admin@trading.com`
- Senha: `admin123456`

**Demo:**
- Email: `demo@trading.com`
- Senha: `demo123456`

---

## 🔧 COMANDOS ÚTEIS DE PRODUÇÃO

### Ver Logs
```bash
# Todos os serviços
docker-compose -f docker-compose.prod.yml logs -f

# Serviço específico
docker-compose -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.prod.yml logs -f frontend-app
docker-compose -f docker-compose.prod.yml logs -f nginx
```

### Reiniciar Serviços
```bash
# Todos
docker-compose -f docker-compose.prod.yml restart

# Específico
docker-compose -f docker-compose.prod.yml restart backend
```

### Parar/Iniciar
```bash
# Parar todos
docker-compose -f docker-compose.prod.yml down

# Iniciar todos
docker-compose -f docker-compose.prod.yml up -d
```

### Backup Manual
```bash
./backup.sh
```

### Ver Status
```bash
docker-compose -f docker-compose.prod.yml ps
```

### Acessar Banco de Dados
```bash
docker-compose -f docker-compose.prod.yml exec postgres psql -U trading_user trading_platform
```

### Executar Migrations
```bash
docker-compose -f docker-compose.prod.yml exec backend npx prisma migrate deploy
```

### Ver Estatísticas
```bash
docker stats
```

---

## 🐛 TROUBLESHOOTING

### Certificado SSL Falhou

```bash
# Verificar se portas estão livres
sudo lsof -i :80
sudo lsof -i :443

# Parar nginx temporariamente
docker-compose -f docker-compose.prod.yml stop nginx

# Tentar novamente
sudo certbot certonly --standalone \
  -d app.terminalpricing.com.br \
  -d admin.terminalpricing.com.br \
  -d api.terminalpricing.com.br

# Reiniciar nginx
docker-compose -f docker-compose.prod.yml start nginx
```

### Serviço Não Responde

```bash
# Ver logs do serviço
docker-compose -f docker-compose.prod.yml logs [service-name]

# Reiniciar serviço específico
docker-compose -f docker-compose.prod.yml restart [service-name]

# Rebuild e restart
docker-compose -f docker-compose.prod.yml up -d --build [service-name]
```

### Banco de Dados com Problemas

```bash
# Verificar conexão
docker-compose -f docker-compose.prod.yml exec postgres pg_isready -U trading_user

# Ver logs
docker-compose -f docker-compose.prod.yml logs postgres

# Acessar e verificar
docker-compose -f docker-compose.prod.yml exec postgres psql -U trading_user trading_platform
\dt  -- listar tabelas
\q   -- sair
```

### Rollback para Backup

```bash
# Listar backups
ls -lh backups/

# Restaurar backup
gunzip -c backups/db_backup_YYYYMMDD_HHMMSS.sql.gz | \
  docker-compose -f docker-compose.prod.yml exec -T postgres psql -U trading_user trading_platform
```

---

## 📊 MONITORAMENTO

### Logs do Sistema
```bash
# Nginx access log
tail -f nginx/logs/access.log

# Nginx error log
tail -f nginx/logs/error.log

# Backup log
tail -f /var/log/trading-backup.log
```

### Métricas
```bash
# CPU e Memória
docker stats

# Espaço em disco
df -h

# Conexões ativas
docker-compose -f docker-compose.prod.yml exec postgres psql -U trading_user trading_platform -c "SELECT count(*) FROM pg_stat_activity;"
```

---

## 🔄 ATUALIZAÇÕES

### Atualizar Código

```bash
cd /root/trading-platform

# Pull latest code
git pull origin main

# Rebuild e restart
docker-compose -f docker-compose.prod.yml up -d --build

# Run migrations
docker-compose -f docker-compose.prod.yml exec backend npx prisma migrate deploy
```

### Renovar SSL (Manual)

```bash
sudo certbot renew
docker-compose -f docker-compose.prod.yml restart nginx
```

---

## 📧 CONFIGURAÇÕES OPCIONAIS

### Email Notifications

Adicione ao `.env.production`:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

### Monitoramento Externo

Adicione ao `.env.production`:

```env
SENTRY_DSN=your-sentry-dsn
LOGTAIL_TOKEN=your-logtail-token
```

---

## ✅ CHECKLIST PÓS-DEPLOY

- [ ] Todos os serviços estão rodando
- [ ] SSL funcionando (cadeado verde no navegador)
- [ ] Senhas padrão foram alteradas
- [ ] Backup automático está configurado
- [ ] Firewall está ativo
- [ ] Logs estão sendo gerados corretamente
- [ ] API Swagger acessível
- [ ] Frontend app carregando
- [ ] Frontend admin carregando
- [ ] Login funcionando
- [ ] Filtros de padrões funcionando
- [ ] Publicação de gráficos funcionando
- [ ] WebSocket conectado (dados em tempo real)

---

## 🎉 SUCESSO!

Sua plataforma de trading está no ar em **terminalpricing.com.br** com sistema completo de categorização de padrões gráficos!

**Recursos Implementados:**
- ✅ 36 padrões de análise técnica
- ✅ Sistema de filtragem por padrão
- ✅ Tags múltiplas por gráfico
- ✅ Indicador bullish/bearish
- ✅ Ícones visuais para cada padrão
- ✅ API completa de busca
- ✅ HTTPS com SSL
- ✅ Backups automáticos
- ✅ Rate limiting
- ✅ Segurança reforçada

**Happy Trading! 📈📊**
