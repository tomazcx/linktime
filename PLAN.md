# Linktime — Plano de Desenvolvimento

Página estilo Linktree para uma professora de yoga divulgar **horários das aulas** (em vários estúdios) e **links especiais**. Uma única professora usa hoje, mas tudo é modelado para virar multiusuário sem reescrita.

---

## 1. Escopo

### Dentro
- Página pública mobile-first em `/leminski_yoga` (rota `/[slug]`, endereço fixo enquanto for uma professora só) com cabeçalho, ícones sociais, grade dos próximos 7 dias, links em destaque e demais links.
- Painel num caminho secreto (`/<ADMIN_PATH>`, definido no `.env`) para a professora editar tudo sozinha (pelo celular).
- Grade semanal recorrente com exceções (cancelar, alterar, aula extra) e bloqueio de períodos (férias).
- Agendamento **externo**: botão "Agendar" redireciona para a página do estúdio.
- Customização livre do visual (com presets como ponto de partida e preview ao vivo).
- Métricas próprias de cliques em links e aulas.

### Fora (por enquanto)
- Imagem de fundo (a foto de perfil já tem upload).
- Cadastro aberto/multiusuário (estrutura pronta, funcionalidade não).
- Domínio customizado (middleware preparado, inativo).
- Aulas online, inscrições ou pagamentos.
- Analytics de visitas de página (Umami/Plausible depois, se pedirem).

---

## 2. Stack e infraestrutura

| Camada | Escolha |
|---|---|
| Framework | Next.js (App Router), TypeScript strict |
| UI | Tailwind CSS, shadcn/ui (admin), dnd-kit (ordenação) |
| Ícones | Lucide (gerais) + Simple Icons (marcas), coleção curada de ~60–80 |
| Forms/validação | Server Actions + `useActionState` + Zod (funciona sem JS; react-hook-form só se algum form exigir) |
| ORM / DB | Drizzle ORM + PostgreSQL |
| Auth | Better Auth. **Agora:** e-mail + senha (só para teste, cadastro desabilitado, usuário criado via seed). **Fase 5:** Google OAuth + allowlist via `ADMIN_EMAILS` |
| Desenvolvimento | Local: Postgres via Docker Compose, `next dev` |
| Hospedagem (Fase 4) | Railway: serviço Next (`output: "standalone"`) + Postgres + Bucket (foto de perfil) |
| URL | Local: `localhost:3000/leminski_yoga`. Produção: `linktime.up.railway.app/leminski_yoga`. Painel em `/<ADMIN_PATH>` |
| Testes | Vitest (TDD na lógica de agenda) |
| CI | GitHub Actions: typecheck, lint, test. Deploy automático da `main` pelo Railway (Fase 4) |

**Notas de infraestrutura** (aplicam-se a partir da Fase 4)
- Railway Hobby custa cerca de US$ 5/mês.
- O cache de ISR fica no disco do container. Com **uma réplica** funciona. Para escalar horizontalmente, é preciso um cache handler compartilhado (Redis).
- Fontes via `next/font` de uma lista fixa (~10 Google Fonts).
- Foto de perfil: o bucket do Railway é privado; a rota `/media/[...key]` serve o arquivo com cache `immutable` (cada upload gera chave nova). O upload é reduzido no navegador e normalizado com `sharp` (512×512 WebP, sem EXIF).

---

## 3. Modelo de dados

Toda entidade de conteúdo tem `profileId`, para estar pronta para multiusuário.

```ts
Profile {
  id, slug (unique), displayName, bio? (~160 chars),
  avatarUrl?            // /media/avatars/<profileId>/<id>.webp (bucket)
  theme: Theme (jsonb)
  customDomain?         // preparado, inativo
  timezone              // "America/Sao_Paulo"
}

// Better Auth: User, Session, Account, Verification
ProfileMember { profileId, userId, role: OWNER | ADMIN }

Studio {
  id, profileId, name, address?, mapsUrl?,
  bookingUrl, instagram?, color, notes?
}

ClassSlot {               // recorrência semanal
  id, profileId, studioId,
  weekday (0–6), startTime ("HH:mm"), durationMin,
  title, level?, notes?, bookingUrlOverride?, active
}

ClassException {          // ocorrência pontual
  id, profileId, classSlotId?, date,
  type: CANCELED | CHANGED | EXTRA,
  // CHANGED/EXTRA: campos da aula naquela data
  startTime?, durationMin?, title?, studioId?, notes?, bookingUrlOverride?,
  reason?
}

Blackout {                // férias / períodos sem aula
  id, profileId, startDate, endDate, reason?,
  studioId?               // null = todos os estúdios
}

Link {
  id, profileId, kind: SOCIAL | BUTTON,
  label, url, icon? (chave da coleção curada),
  position, highlighted, startsAt?, endsAt?, active
}

ClickEvent {
  id, profileId, targetType: LINK | CLASS, targetId,
  occurredAt, referer?
}
```

### Theme (jsonb, validado com Zod)

```ts
Theme {
  background: { type: "solid", color } | { type: "gradient", from, to, angle }
  textColor
  button: {
    bg, text,
    style: "filled" | "outline" | "soft-shadow",
    radius: "square" | "rounded" | "pill"
  }
  accentColor
  fontHeading, fontBody   // de lista curada
}
```

Presets (Areia, Sálvia, Terracota, Lavanda, Oceano, Noite) são apenas valores iniciais deste objeto, e todos passam no contraste AA (há teste). Fontes: 11 do Google Fonts (`src/lib/font-options.ts`); só as do tema padrão são pré-carregadas. O tema é aplicado como variáveis CSS (`--bg`, `--fg`, `--accent`, `--button-bg`…).

---

## 4. Regras de negócio

### Resolução da agenda: `resolveSchedule`

Função **pura**, sem Next e sem banco, em módulo próprio:

```ts
resolveSchedule(slots, exceptions, blackouts, { from, days, timezone }): DaySchedule[]
```

Regras:
1. Gera ocorrências das `ClassSlot` com `active = true` para cada dia em `[from, from + days)`, no fuso do perfil.
2. `CANCELED` marca a ocorrência como cancelada (continua visível, riscada, com motivo).
3. `CHANGED` substitui os campos da ocorrência naquela data (pode mudar horário, estúdio, título).
4. `EXTRA` adiciona uma ocorrência avulsa.
5. `Blackout` cancela **apenas ocorrências recorrentes** no período (filtrando por `studioId` se definido).
6. **`EXTRA` sempre aparece, mesmo dentro de um `Blackout`.** O mesmo vale para `CHANGED`: as duas são intenção explícita da professora. O bloqueio por estúdio considera o estúdio efetivo da aula.
7. Link de agendamento: `exception.bookingUrlOverride ?? slot.bookingUrlOverride ?? studio.bookingUrl`.
8. Ordenação por data e horário. Dias sem nenhuma ocorrência são omitidos.
9. `CHANGED` guarda só os campos que diferem da aula fixa. Alteração sem diferença volta ao normal, exceto dentro de um bloqueio: aí vira uma alteração vazia, que faz a aula aparecer ("dar esta aula mesmo assim") e é exibida como aula normal.
10. Visão do admin (`includeBlackedOut`): aulas escondidas por bloqueio aparecem com status `BLACKED_OUT`; cancelamento explícito prevalece.

Casos de teste obrigatórios: virada de dia no fuso, CHANGED que muda de estúdio, blackout parcial por estúdio, EXTRA dentro de blackout, slot inativo, exceção de slot inexistente/inativo, intervalo cruzando mês/ano.

### Links
- Visíveis se `active` e `now` estiver dentro de `[startsAt, endsAt]` (quando definidos).
- `SOCIAL` aparece como fileira de ícones. `BUTTON` aparece como botão, e os `highlighted` vêm antes dos demais.

### Cliques
- Links e botões "Agendar" passam por `/r/l/<link>`, `/r/s/<aula fixa>?d=<data>` ou `/r/x/<aula extra>`, que registram um `ClickEvent` e devolvem um 302. O destino é sempre calculado no servidor a partir do banco (nunca vem da URL), então não há redirecionamento aberto.
- Ignora bots/prévias por user-agent (WhatsApp, Facebook, Telegram, crawlers, curl). O navegador interno do Instagram conta, porque é gente de verdade.
- Sem cookies nem dados pessoais.

---

## 5. Página pública (`/[slug]`)

Ordem, de cima para baixo:
1. **Cabeçalho:** foto, nome, bio.
2. **Ícones sociais** (`Link.kind = SOCIAL`).
3. **Horários:** próximos 7 dias.
   - Agrupado por dia ("Hoje · Qua 29/10").
   - Cada aula mostra horário, título, duração, etiqueta colorida do estúdio e botão "Agendar →".
   - Cancelada: riscada, com o motivo.
   - Aula extra: destacada.
   - Aviso de blackout no topo ("🌴 Em férias de 20/12 a 05/01").
   - Filtro por estúdio (chips).
   - Toque no estúdio abre endereço/Maps.
4. **Links em destaque.**
5. **Demais links.**

**Renderização:** estática, com `revalidateTag` ao salvar no admin e revalidação por tempo (≈1h), para "Hoje" e "próximos 7 dias" não envelhecerem.

**Proxy (`src/proxy.ts`):** `/` redireciona para `/leminski_yoga` (constante `PROFILE_SLUG`). `/<ADMIN_PATH>/...` reescreve para as rotas internas `/admin/...` e `/login`; acesso direto a `/admin` e `/login` dá 404. Domínio próprio via env `CUSTOM_DOMAINS=dominio.com.br=slug` (inativo enquanto vazio). Quando virar multiusuário, troca a env por lookup em `Profile.customDomain`.

---

## 6. Admin (`/admin`)

Mobile-first, Server Actions, com revalidação da página pública a cada save. A professora nunca vê a palavra "exceção".

| Aba | Funções |
|---|---|
| **Próximos dias** (tela inicial do painel) | Próximos 14 dias, inclusive aulas escondidas por férias. Por aula: Cancelar (motivo opcional), Alterar esta aula, Desfazer / Voltar ao normal; durante férias, "Dar esta aula mesmo assim". "+ Aula extra" geral e por dia |
| **Grade fixa** | CRUD de `ClassSlot`, toggle ativo/inativo |
| **Férias** | CRUD de `Blackout` (período, motivo, estúdio opcional) |
| **Estúdios** | CRUD de `Studio` |
| **Links** | CRUD, arrastar para reordenar, seletor de ícones com busca, destaque, janela de exibição |
| **Aparência** | Editor de tema livre: presets, cores, gradiente, estilo/raio do botão, fontes. Aviso de contraste (WCAG) que não bloqueia o save. **Preview ao vivo** |
| **Perfil** | Nome, bio, slug |
| **Métricas** | Cliques por link e por aula, últimos 7 e 30 dias |

**Acesso:**
- **Agora (teste):** login com usuário e senha via Better Auth (`emailAndPassword`, `disableSignUp: true`). As credenciais vêm de `ADMIN_EMAIL`/`ADMIN_PASSWORD`: ao subir, o servidor (`instrumentation.ts`) cria ou atualiza o admin, vincula ao `Profile` via `ProfileMember` e derruba sessões antigas se algo mudou. Painel protegido por sessão e escondido em `/<ADMIN_PATH>`.
- **Proteções do login:**
  - Sem rota HTTP do Better Auth (`/api/auth` removida). Login, sessão e logout rodam só no servidor, pela server action, atrás do caminho secreto. A Fase 5 reabre só o callback do Google.
  - Limite de tentativas (`login_attempt` no Postgres, IP guardado como HMAC):
    - 5 falhas por IP em 15 min;
    - 20 falhas por IP em 24 h;
    - 20 falhas na conta em 1 h, vindas de qualquer IP.
  - Bloqueado, a tela diz quanto tempo falta, inclusive para a senha certa.
  - Toda falha espera 0,6–1,2 s, e a mensagem de erro é sempre genérica.
  - Sessão de 7 dias, renovada a cada dia de uso. Cookie `Secure` em produção, `httpOnly` e `SameSite=Lax`.
  - O painel responde com `no-store`, sem iframe (`frame-ancestors 'none'`), `Referrer-Policy: no-referrer` (o caminho secreto não vaza para sites externos) e `noindex`.
- **Fase 5:** troca por login com Google. Só e-mails em `ADMIN_EMAILS` entram, e o login por senha é removido. Como a sessão e o `ProfileMember` são os mesmos, o resto do admin não muda.

---

## 7. Fases de entrega

Cada fase é deployável e útil sozinha.

### Fase 0: Fundação (local)
- [x] Repositório, Next.js + TS strict + Tailwind + shadcn/ui
- [x] Docker Compose com Postgres local + `.env.example`
- [x] Drizzle + schema completo + migrations
- [x] Better Auth com e-mail + senha (cadastro desabilitado), tela `/login`, proteção de `/admin/*`
- [x] Seed: `Profile` da professora + usuário admin de teste + `ProfileMember`
- [x] GitHub Actions: typecheck, lint, Vitest

### Fase 1: Página pública + admin de conteúdo
**Ela já consegue divulgar o link na bio.**
- [x] `resolveSchedule` com TDD (Vitest), cobrindo todas as regras da seção 4
- [x] Página `/[slug]`: cabeçalho, sociais, horários, links (tema com um preset fixo)
- [x] Admin: Estúdios, Grade fixa, Links (ícones + ordenação), Perfil
- [x] Revalidação sob demanda + por tempo
- [x] Middleware de domínio customizado (preparado, inativo)

### Fase 2: Operação do dia a dia
**Ela mantém tudo atualizado sozinha.**
- [x] Aba "Próximos dias": cancelar, alterar, aula extra, desfazer
- [x] Bloqueios de férias (admin + aviso na página pública)
- [x] Filtro por estúdio na página pública (adiantado na Fase 1)

### Fase 3: Personalização + métricas
**A página fica com a cara dela, e ela vê resultados.**
- [x] Editor de tema livre com presets, aviso de contraste e preview ao vivo
- [x] Redirect `/r/[type]/[id]` + `ClickEvent` + filtro de bots
- [x] Dashboard de métricas

### Fase 4: Produção
**A página vai ao ar.** No ar em `https://linktime-production-8eeb.up.railway.app/leminski_yoga`.
- [x] Railway: serviço `linktime` (Railpack, `next start`) + Postgres + Bucket, deploy automático da `main`
- [x] Migrations no pre-deploy (`npm run db:migrate:prod`, sem drizzle-kit); admin e perfil aplicados ao subir (instrumentation)
- [x] Login por e-mail + senha com `ADMIN_PASSWORD`, `ADMIN_PATH` e `BETTER_AUTH_SECRET` próprios de produção
- [x] Variáveis `S3_*` e `DATABASE_URL` por referência (`${{linktime-bucket.*}}`, `${{Postgres.DATABASE_URL}}`)
- [x] Healthcheck em `/leminski_yoga`, restart em caso de falha, uma réplica (cache do ISR no disco do container)

### Fase 5: Login com Google
**Ela entra com a conta Google, sem senha.**
- [ ] OAuth Client no Google Cloud Console (callback para a URL do Railway)
- [ ] Better Auth com Google + allowlist `ADMIN_EMAILS` (cadastro só para e-mails da lista, vinculando ao `Profile` via `ProfileMember`)
- [ ] Remover login por e-mail + senha e as variáveis `ADMIN_EMAIL`/`ADMIN_PASSWORD`

### Futuro (não planejado)
- Upload de imagem de fundo (mesmo bucket da foto de perfil)
- Domínio próprio (ativar middleware + domínio no Railway)
- Multiusuário (v2): cadastro aberto criando `Profile`, onboarding, cada um escolhe o próprio endereço (hoje fixo em `PROFILE_SLUG`)
- Analytics de visitas (Umami)
- Smoke tests E2E (Playwright)
- Cache handler compartilhado (Redis) se precisar de múltiplas réplicas

---

## 8. Variáveis de ambiente

```
# Desde a Fase 0
DATABASE_URL=postgres://linktime:linktime@localhost:5432/linktime
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=http://localhost:3000
ADMIN_PATH=
ADMIN_EMAIL=
ADMIN_PASSWORD=

# Fase 5
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
ADMIN_EMAILS=ela@gmail.com,voce@gmail.com
```
