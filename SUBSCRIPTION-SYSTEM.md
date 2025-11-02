# Sistema de Assinatura - Terminal Pricing

## ✅ Implementado

### 1. Schema do Banco de Dados

**Novos Enums:**
- `SubscriptionTier`: STARTER, PRO, BUSINESS
- `SubscriptionStatus`: ACTIVE, CANCELLED, PAST_DUE, EXPIRED, TRIAL
- `PaymentStatus`: PENDING, COMPLETED, FAILED, REFUNDED

**Novas Tabelas:**
- `subscriptions` - Histórico de assinaturas
- `payments` - Registros de pagamento
- `plan_features` - Configuração de recursos por plano

**Campos Adicionados em User:**
- `subscriptionTier` - Plano atual do usuário
- `subscriptionStatus` - Status da assinatura

**Arquivo:** `/backend/prisma/migrations/migration_subscription_system.sql`

### 2. Planos de Preço

**STARTER (Grátis):**
- Preço: $0/mês
- 3 watchlists
- 3 layouts salvos
- 5 alertas de preço
- Indicadores básicos
- Feed de notícias
- Dados de mercado em tempo real

**PRO ($24/mês ou $240/ano):**
- Tudo do Starter +
- 10 watchlists
- 10 layouts salvos
- 25 alertas de preço
- 26+ indicadores técnicos avançados
- Detecção de padrões com IA
- Notificações por email
- Suporte prioritário
- Acesso à API
- Ferramentas avançadas de gráfico

**BUSINESS ($112/mês ou $1120/ano):**
- Tudo do Pro +
- Watchlists ilimitadas
- Layouts ilimitados
- Alertas ilimitados
- Roles customizadas & SSO
- Relatórios avançados
- Logs de auditoria
- Gerente dedicado
- SLA de uptime
- Limites de API premium

### 3. Componentes de Badge Criados

**Arquivo:** `/frontend-app/src/components/subscription/SubscriptionBadge.tsx`

**Componentes:**
- `SubscriptionBadge` - Badge completo com ícone e label
- `SubscriptionIcon` - Apenas ícone
- `FloatingSubscriptionBadge` - Badge posicionado flutuante

**Features:**
- 3 designs únicos (Starter, Pro, Business)
- Animações suaves
- Tamanhos: xs, sm, md, lg, xl
- Modo dark/light
- Efeitos hover
- Gradientes animados (Business tier)

---

## ⏳ Próximos Passos (Não Implementado)

### Backend

1. **Módulo de Assinatura** (`/backend/src/modules/subscription/`)
   - `subscription.service.ts` - Lógica de negócio
   - `subscription.controller.ts` - Endpoints REST
   - `subscription.module.ts` - Módulo NestJS

**Endpoints necessários:**
```typescript
GET    /subscription/plans          // Listar planos
GET    /subscription/current         // Assinatura atual do usuário
POST   /subscription/upgrade         // Upgrade de plano
POST   /subscription/downgrade       // Downgrade de plano
POST   /subscription/cancel          // Cancelar assinatura
GET    /subscription/payment-history // Histórico de pagamentos
POST   /subscription/webhook         // Webhook do Stripe
```

2. **Feature Gating Service**
   - Verificar limites por plano
   - Decorator `@RequiresPlan('PRO')`
   - Guard para proteger endpoints

3. **Integração com Stripe**
   - Criar sessões de checkout
   - Processar webhooks
   - Gerenciar assinaturas
   - Emitir faturas

### Frontend - App do Usuário

1. **Página de Preços** (`/frontend-app/src/app/pricing/page.tsx`)
   - Design animado baseado no código fornecido
   - 3 cards de planos
   - Botões de "Get Started"
   - Comparação de recursos
   - Animações de entrada
   - Toggle mensal/anual

2. **Página de Gerenciamento de Assinatura** (`/frontend-app/src/app/subscription/page.tsx`)
   - Plano atual
   - Badge de verificação
   - Botões de upgrade/downgrade
   - Histórico de pagamentos
   - Método de pagamento
   - Cancelar assinatura

3. **Modal de Upgrade**
   - Comparação de planos
   - Checkout Stripe
   - Confirmação de pagamento

### Frontend - Admin Panel

1. **Dashboard de Assinaturas** (`/frontend-admin/src/app/dashboard/subscriptions/page.tsx`)
   - Lista de todos os usuários e seus planos
   - Filtros por tier/status
   - Revenue total
   - MRR (Monthly Recurring Revenue)
   - Churn rate
   - Upgrade manual de usuários
   - Cancelamento de assinaturas

2. **Gerenciamento de Planos** (`/frontend-admin/src/app/dashboard/plan-features/page.tsx`)
   - Editar recursos de cada plano
   - Ajustar preços
   - Ativar/desativar planos
   - Configurar limites

3. **Relatórios de Pagamento**
   - Transações recentes
   - Pagamentos falhados
   - Reembolsos
   - Export para CSV

### Integrações

1. **Stripe Integration**
```bash
npm install stripe @stripe/stripe-js
```

2. **Variáveis de Ambiente**
```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
STRIPE_PRICE_ID_STARTER=price_...
STRIPE_PRICE_ID_PRO=price_...
STRIPE_PRICE_ID_BUSINESS=price_...
```

---

## 📋 Checklist de Implementação

### Fase 1: Backend Core
- [x] Schema do banco de dados
- [x] Migrações SQL
- [x] Planos padrão inseridos
- [ ] Módulo de subscription
- [ ] Feature gating service
- [ ] Integração com Stripe
- [ ] Webhooks

### Fase 2: Frontend Usuário
- [x] Componentes de badge
- [ ] Página de pricing
- [ ] Página de subscription
- [ ] Modal de upgrade
- [ ] Checkout flow

### Fase 3: Admin Panel
- [ ] Dashboard de assinaturas
- [ ] Gerenciamento de planos
- [ ] Relatórios de pagamento
- [ ] Upgrade manual

### Fase 4: Feature Gating
- [ ] Limites de watchlists
- [ ] Limites de layouts
- [ ] Limites de alertas
- [ ] Bloqueio de features premium
- [ ] Mensagens de upgrade

---

## 💳 Fluxo de Pagamento (Stripe)

1. **Usuário clica "Get Started" no plano PRO**
2. Frontend chama `POST /subscription/create-checkout`
3. Backend cria sessão Stripe Checkout
4. Usuário é redirecionado para Stripe
5. Usuário paga com cartão
6. Stripe envia webhook `checkout.session.completed`
7. Backend processa webhook:
   - Atualiza `user.subscriptionTier = PRO`
   - Cria registro em `subscriptions`
   - Cria registro em `payments`
   - Envia email de boas-vindas
8. Usuário é redirecionado de volta com sucesso
9. Dashboard mostra novo plano

---

## 🎨 Design de Pricing Page

Baseado no código fornecido, a página terá:

**Header:**
- Tag animado "OVER 1,000,000 USERS"
- Título com gradiente
- Subtítulo descritivo
- Animações fade-in-down

**Cards de Plano:**
- 3 colunas em desktop
- Badge "Most popular" no PRO
- Ícone do plano
- Preço grande
- Descrição
- Lista de recursos com checkmarks
- Botão CTA
- Efeito hover (scale + shadow)
- Card PRO com destaque (escala 105%)

**Animações:**
- Fade-in sequencial
- Hover effects
- Smooth transitions
- Gradientes animados

---

## 🔒 Feature Gating

### Exemplo de Implementação

**Backend Guard:**
```typescript
@Get('watchlist')
@UseGuards(JwtAuthGuard, SubscriptionGuard)
@RequiresPlan('PRO')
async getWatchlists(@Request() req) {
  // Apenas usuários PRO ou BUSINESS
}
```

**Backend Limit Check:**
```typescript
async createWatchlist(userId: string, data: CreateWatchlistDto) {
  const user = await this.prisma.user.findUnique({ where: { id: userId } });
  const plan = await this.prisma.planFeature.findUnique({
    where: { tier: user.subscriptionTier }
  });

  const currentCount = await this.prisma.watchlist.count({ where: { userId } });

  if (plan.maxWatchlists !== -1 && currentCount >= plan.maxWatchlists) {
    throw new ForbiddenException(
      `Watchlist limit reached. Upgrade to PRO for more watchlists.`
    );
  }

  // Criar watchlist...
}
```

**Frontend Check:**
```typescript
const canCreateWatchlist = () => {
  if (user.subscriptionTier === 'STARTER' && watchlists.length >= 3) {
    showUpgradeModal();
    return false;
  }
  return true;
};
```

---

## 📊 Métricas de Sucesso

- **MRR** (Monthly Recurring Revenue)
- **ARR** (Annual Recurring Revenue)
- **Conversion Rate** (Free → Paid)
- **Churn Rate** (Cancelamentos)
- **LTV** (Lifetime Value)
- **CAC** (Customer Acquisition Cost)

---

## 🚀 Deploy

1. Executar migrações:
```bash
psql $DATABASE_URL < backend/prisma/migrations/migration_subscription_system.sql
```

2. Configurar Stripe:
- Criar conta Stripe
- Obter API keys
- Criar produtos e preços
- Configurar webhooks

3. Testar webhooks:
```bash
stripe listen --forward-to localhost:3001/subscription/webhook
```

---

**Status:** Schema criado, badges prontos. Falta implementar backend e frontends.
**Prioridade:** Alta - Sistema de monetização
**Estimativa:** 2-3 dias de desenvolvimento
