# Agendamento Backoffice

Backoffice administrativo global separado do sistema principal, construído com `Next.js App Router`, `TypeScript`, `Tailwind`, `shadcn/ui style primitives` e `Supabase`.

O objetivo deste projeto é dar ao dono da plataforma e à equipe interna uma visão operacional global sobre empresas, billing, clientes, profissionais, serviços, agendamentos, sessões, anamnese, webhooks e auditoria, sem reutilizar a autenticação do produto principal.

## Stack

- `Next.js 16` com `App Router`
- `TypeScript`
- `Tailwind CSS`
- `shadcn/ui` + componentes visuais proprios em `Tailwind`
- `lucide-react`
- `TanStack Table`
- `React Hook Form` + `Zod`
- `Recharts`
- `Supabase Auth`
- `@supabase/supabase-js`
- pronto para deploy na `Vercel`

## Arquitetura

### Autenticação administrativa separada

O backoffice não usa `public.users`.

Ele usa:

- `auth.users` para autenticação
- `public.admin_profiles` para perfil administrativo e role
- `public.admin_audit_logs` para rastreabilidade
- `public.admin_internal_notes` para observações internas
- `public.admin_feature_flags` para chaves operacionais internas

### Regras principais

- `service_role` só existe em arquivos `server-only`
- consultas críticas usam server-side Supabase client
- páginas privadas são protegidas por `proxy.ts`
- permissões são validadas no servidor
- ações sensíveis são auditadas
- login e forgot password têm rate limit

## Layout e UX

O backoffice usa uma base visual propria em `Tailwind + shadcn/ui` para uma interface mais corporativa:

- sidebar recolhível
- topbar
- busca global
- dark mode
- breadcrumbs
- cards executivos
- tabelas com paginação/ordenação/filtros server-side
- gráficos executivos com `Recharts`
- páginas de erro `401`, `403` e `404`

## Estrutura

```text
app/
components/
features/
lib/
lib/auth/
lib/rbac/
lib/supabase/
lib/utils/
schemas/
server/
server/actions/
server/queries/
server/services/
supabase/migrations/
types/
```

## Módulos já entregues

- `dashboard`
- `businesses`
- `plans`
- `payments`
- `subscriptions`
- `customers`
- `professionals`
- `services`
- `appointments`
- `recurring-appointments`
- `sessions`
- `anamnese`
- `billing-email-events`
- `webhook-events`
- `admins`
- `audit-logs`
- `settings`
- `login`
- `forgot-password`
- `reset-password`

## SQL entregue

As migrations ficam em [`supabase/migrations`](/Users/cayo5/OneDrive/Documents/New%20project/agendamento-backoffice/supabase/migrations).

### Migration 1

`202604060001_admin_backoffice_core.sql`

- cria tabelas administrativas
- ativa RLS
- cria policies
- cria triggers de `updated_at`
- cria trigger de sincronização de email entre `auth.users` e `admin_profiles`
- cria helpers de role/permissão

### Migration 2

`202604060002_admin_backoffice_analytics.sql`

- cria índices recomendados
- cria views administrativas
- cria RPCs do dashboard e de análise operacional
- cria visão de risco de churn

## Views criadas

- `admin_business_summary_v`
- `admin_business_usage_v`
- `admin_payments_summary_v`
- `admin_subscriptions_summary_v`
- `admin_customer_summary_v`
- `admin_professional_summary_v`
- `admin_service_summary_v`
- `admin_appointments_summary_v`
- `admin_sessions_summary_v`
- `admin_churn_risk_v`

## RPCs criadas

- `admin_dashboard_overview()`
- `admin_revenue_by_month(p_start date, p_end date)`
- `admin_business_growth(p_start date, p_end date)`
- `admin_top_businesses_by_usage(p_limit int)`
- `admin_top_businesses_by_revenue(p_limit int)`
- `admin_companies_at_risk()`
- `admin_plan_usage(p_business_id uuid)`
- `admin_business_detail_metrics(p_business_id uuid)`

## Variáveis de ambiente

Copie `.env.example` para `.env.local`.

```bash
cp .env.example .env.local
```

Campos:

- `NEXT_PUBLIC_APP_URL`: URL pública do backoffice, ex. `https://admin.seudominio.com`
- `NEXT_PUBLIC_SUPABASE_URL`: URL do projeto Supabase
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: chave pública
- `SUPABASE_SERVICE_ROLE_KEY`: chave privada, somente servidor
- `UPSTASH_REDIS_REST_URL`: opcional para rate limit distribuído
- `UPSTASH_REDIS_REST_TOKEN`: opcional para rate limit distribuído

## Rodando localmente

```bash
npm install
npm run dev
```

App:

- `http://localhost:3001` se você ajustar a porta
- por padrão o Next sobe em `http://localhost:3000`

## Como conectar no Supabase

1. Crie um projeto no Supabase ou use o projeto existente do produto.
2. Aponte `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Configure `SUPABASE_SERVICE_ROLE_KEY` apenas no ambiente do servidor.
4. Aplique as migrations do diretório `supabase/migrations`.

## Como subir migrations

Via Supabase CLI:

```bash
supabase login
supabase link --project-ref <project-ref>
supabase db push
```

Ou aplique os SQLs manualmente no SQL Editor do Supabase, na ordem:

1. `202604060001_admin_backoffice_core.sql`
2. `202604060002_admin_backoffice_analytics.sql`

## Como aplicar RLS

As policies já estão nas migrations.

Depois do `db push`, valide:

```sql
select schemaname, tablename, rowsecurity
from pg_tables
where tablename in (
  'admin_profiles',
  'admin_audit_logs',
  'admin_internal_notes',
  'admin_feature_flags'
);
```

## Como gerar types do Supabase

Se quiser regenerar a tipagem local:

```bash
supabase gen types typescript --linked --schema public > types/database.generated.ts
```

Neste projeto a tipagem principal usada pela aplicação está em [`types/database.ts`](/Users/cayo5/OneDrive/Documents/New%20project/agendamento-backoffice/types/database.ts).

## Como criar o primeiro SUPER_ADMIN

### Opção 1: pelo dashboard do Supabase

1. Vá em `Authentication > Users`.
2. Crie o usuário administrativo com e-mail e senha.
3. Pegue o `id` do usuário criado.
4. Execute:

```sql
insert into public.admin_profiles (
  id,
  name,
  email,
  role,
  is_active
) values (
  '<AUTH_USER_ID>',
  'Owner',
  'owner@seudominio.com',
  'SUPER_ADMIN',
  true
);
```

### Opção 2: pela API administrativa

Você também pode criar o usuário via `auth.admin.createUser()` em um script server-side e em seguida inserir o `admin_profiles`.

## Roles administrativas

- `SUPER_ADMIN`: acesso total e gestão de admins
- `FINANCE`: billing, pagamentos, assinaturas, auditoria financeira
- `SUPPORT`: suporte operacional, consulta ampla, notas internas
- `VIEWER`: acesso somente leitura

## Fluxo de autenticação

- `/login`
- `/forgot-password`
- `/reset-password`
- refresh de sessão via `proxy.ts`
- `logout` via route handler
- atualização de `last_login_at` no login
- bloqueio para admins inativos

## Busca global

A busca global consulta preview server-side de:

- empresas
- clientes
- profissionais
- serviços
- pagamentos
- assinaturas

## Exportação CSV

Há rotas administrativas de exportação em `/api/export/[module]` para:

- businesses
- payments
- subscriptions
- customers
- professionals
- services
- appointments
- sessions
- admins
- audit-logs

## Segurança

- `service_role` nunca deve ser exposta no browser
- use `NEXT_PUBLIC_*` apenas para chaves públicas
- sempre valide role no servidor para ações sensíveis
- mantenha `UPSTASH` em produção para rate limit distribuído
- publique este app em subdomínio separado, ex. `admin.seudominio.com`

## Deploy na Vercel

1. Suba este repositório separado.
2. Crie um projeto na Vercel apontando para este diretório.
3. Configure as variáveis de ambiente.
4. Defina o domínio administrativo dedicado.

Recomendado:

- `admin.seudominio.com`
- autenticação e cookies isolados do app principal

## Scripts úteis

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
npm run check
```

## Observações de implementação

- a UI foi estruturada com `Tailwind + shadcn/ui` para um visual corporativo
- os módulos de dados ficam em `server/queries`
- o acesso ao Supabase fica centralizado em `lib/supabase`
- autenticação, RBAC e auditoria ficam isolados da UI
- os dashboards usam views e RPCs para evitar N+1 e agregações pesadas no client

## Melhorias futuras

- ações mutáveis completas para planos, admins, billing e observações internas via server actions
- filtros salvos por usuário
- observabilidade com Sentry
- filas para jobs administrativos
- testes E2E com Playwright
- geração automática de types a partir do schema real em pipeline CI

