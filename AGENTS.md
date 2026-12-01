# AGENTS.md — OSINT Engine (`osint-db-v2-dev`)

Comprehensive architectural reference, codebase map, conventions, and known work-in-progress areas for AI coding agents working in this repository.

---

## 1. Project Overview

**OSINT Engine** is a full-stack **Open-Source Intelligence (OSINT) investigation management, digital reconnaissance, and cybersecurity research publishing platform** built on **Next.js 16 (App Router)**, **React 19**, **MongoDB**, **Better Auth**, and **Cloudflare R2**.

Primary capabilities:
1. **Investigation Workspace (`/dashboard`)**: Manage investigation cases, persons of interest, and digital evidence (with Cloudflare R2 file attachments).
2. **Research Knowledge Hub (`/blogs`, `/dashboard/blogs`)**: Author, draft, and publish OSINT/cybersecurity articles with Tiptap rich text, sanitized HTML rendering, SEO metadata, JSON-LD, and dynamic sitemaps.
3. **Website Reconnaissance (`/website-recon`)**: Client-side DNS, HTML metadata, technology fingerprinting, and `robots.txt` scanner.
4. **Entity & Relationship Graph (WIP)**: Type definitions (`lib/types/`) and UI scaffolding (`components/entity/EntityMap.tsx`, `app/dashboard/cases/[id]/graph/page.tsx`) for mapping entities and relationships within cases.

---

## 2. Tech Stack & Tooling

From `package.json`, `next.config.ts`, `biome.json`, `tsconfig.json`, and `components.json`:

- **Framework**: Next.js `16.4.6` (App Router, `reactCompiler: true` via `babel-plugin-react-compiler`, Turbopack CSS loader `@tailwindcss/turbopack`)
- **UI & Runtime**: React `19.3.0`, TypeScript `^5` (`strict: true`, path alias `@/*` -> `./*`)
- **Styling**: Tailwind CSS `4.3.3`, `@tailwindcss/typography`, `tw-animate-css`, `shadcn` (`4.23.0`, style `base-vega`, olive base color, `@base-ui/react` primitives), `lucide-react`, `sonner`, `class-variance-authority`, `cn`
- **Forms & Client State**: `@tanstack/react-form`, `@tanstack/react-query`, `zod` (`^4.6.7`)
- **Database**: `mongodb` (`^7.9.0`), `@better-auth/mongo-adapter`
- **Authentication**: `better-auth` (`^1.7.25`)
- **Object Storage**: Cloudflare R2 via `@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`, MIME sniffing via `file-type`
- **Rich Text & Content**: `@tiptap/*` (`^3.35.0`), `lowlight`, `react-markdown`, `remark-gfm`, `sanitize-html`
- **Email**: `resend` (active), `nodemailer` (configured in `lib/config/mail.ts`, unused)
- **Observability**: `@sentry/nextjs` (`^11.16.0`)
- **Package Manager & Linter**: `pnpm@12.23.0`, `@biomejs/biome` (`2.4.2` — 2-space indent, import organization enabled, Next/React domains enabled)

### Common Commands
```bash
pnpm dev                # Start Next.js dev server
pnpm build              # Production build
pnpm start              # Start production server
pnpm lint               # Run Biome check
pnpm format             # Format with Biome (--write)
pnpm exec tsc --noEmit  # TypeScript type check
```

---

## 3. Environment Variables Reference

Variables referenced in code (never commit secrets):

| Variable | Used In | Purpose |
| :--- | :--- | :--- |
| `MONGO_URI` | `lib/config/db.ts`, `lib/db.ts`, `lib/config/env.config.ts` | MongoDB connection string |
| `BETTER_AUTH_URL` | `lib/mail/templates/password-reset.ts` | Base URL used in password-reset email links |
| `RESEND_API_KEY` | `lib/config/env.config.ts`, `app/api/send/route.ts` | Resend transactional email API key |
| `RESEND_VERIFY_EMAIL_FROM` | `lib/config/env.config.ts`, `lib/auth.ts` | Sender address for verification emails |
| `RESEND_PASSWORD_RESET_EMAIL_FROM` | `lib/config/env.config.ts`, `lib/auth.ts` | Sender address for password reset emails |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USERNAME`, `EMAIL_PASSWORD` | `lib/config/env.config.ts`, `lib/config/mail.ts` | Unused Nodemailer SMTP transporter config |
| `CLOUDFLARE_ACCOUNT_ID` or `R2_ACCOUNT_ID` | `lib/server/r2.server.ts` | Cloudflare account ID for R2 client (supports either name) |
| `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | `lib/server/r2.server.ts` | Cloudflare R2 S3 credentials |
| `R2_BUCKET_NAME` | `lib/server/r2.server.ts` | Target R2 bucket name |
| `R2_PUBLIC_URL` | `app/api/blog-images/route.ts` | Public CDN base URL for uploaded blog images |
| `NEXT_PUBLIC_SITE_URL` | `lib/seo.ts` | Canonical site URL (falls back to `https://osintengine.space`) |

---

## 4. Infrastructure, Auth & Storage Details

### Request Protection (`proxy.ts` & Layouts)
- **`proxy.ts`**: Next.js 16 request proxy matching `["/dashboard", "/dashboard/:path*"]`. Verifies `auth.api.getSession({ headers: await headers() })` and redirects unauthenticated requests to `/login`.
- **`app/dashboard/layout.tsx`**: Calls `await getSession()` (from `lib/server/user.server.ts`, which redirects to `/` on error) and renders `DashboardHeader`.
- **Blog Routes Auth Gate**: `app/dashboard/blogs/**` and `lib/actions/blog.actions.ts` additionally require `session.user.emailVerified === true`.

### Better Auth (`lib/auth.ts` & `lib/auth-client.ts`)
- Configured with `appName: "osint-db"` and `mongodbAdapter(db, { client })`.
- `trustedOrigins`: `["http://localhost:3000", "https://osintengine.space"]`.
- `baseURL.allowedHosts`: `["localhost:3000", "*.vercel.app", "osintengine.space"]`.
- `emailAndPassword`: enabled, password length `8–24`, `requireEmailVerification: true`, `resetPasswordTokenExpiresIn: 3600`, `revokeSessionsOnPasswordReset: true`.
- `emailVerification`: `sendOnSignUp: true`.
- Client helper: `authClient` in `lib/auth-client.ts` (`basePath: "/api/auth"`).
- API handler: `app/api/auth/[...all]/route.ts` (`toNextJsHandler(auth)`).

### Database Connection (`lib/config/db.ts`)
- `lib/config/db.ts` caches `global._mongoClientPromise` in dev and selects `clientInstance.db("osint-db")`.
- Used by `lib/auth.ts`, `lib/server/cases.server.ts`, `lib/server/persons.server.ts`, `lib/server/evidences.server.ts`, `lib/server/blog.server.ts`, and `app/sitemap.ts`.
- Note: `lib/db.ts` (`client.db()`) remains in the repo unused; always import `{ db }` from `lib/config/db.ts` for new server modules.

### Ownership & Authorization Scoping
- **Cases (`cases.server.ts`)**: All reads and deletes filter by `creatorId: session.user.id`. `deleteCaseById` cascades to `persons` (`caseId: { $in: [caseId, id] }`) and `evidences` (`caseId: { $in: [caseId, id] }`), and deletes attached R2 objects.
- **Persons (`persons.server.ts`)**: `addPersonWithCaseId` verifies ownership of the parent case (`creatorId: session.user.id`); `getPersonsByCaseId`, `getPersonWithId`, `getUserPersons`, `deletePersonById`, and `updatePersonById` filter by `createdBy: session.user.id`. `deletePersonById` cleans up associated R2 objects and awaits `evidencesCollection.deleteMany(...)`.
- **Evidence (`evidences.server.ts`)**: `createEvidenceUploadUrl` and `addEvidenceWithCaseId` verify ownership of the parent case (`creatorId: session.user.id`); `getEvidenceByPersonId`, `getEvidencebyCaseId`, `getEvidenceById`, `createEvidenceDownloadUrl`, `deleteEvidenceById`, and `getUserEvidences` filter by `createdBy: session.user.id`.

### Cloudflare R2 Storage (`lib/server/r2.server.ts`)
- Singleton `S3Client` (`region: "auto"`, `forcePathStyle: true`, `requestChecksumCalculation: "WHEN_REQUIRED"`), reading `CLOUDFLARE_ACCOUNT_ID || R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and `R2_BUCKET_NAME`.
- **Evidence files (`lib/server/evidences.server.ts`)**:
  - Object key format: `cases/${caseId}/evidence/${randomUUID()}-${sanitizedFileName}`.
  - Max file size: `100 MB` (`100 * 1024 * 1024`).
  - Upload flow (`components/forms/AddEvidenceForm.tsx`):
    1. Browser calls `createEvidenceUploadUrl` -> receives 5-min presigned `PUT` URL.
    2. Browser `PUT`s directly to R2.
    3. Browser calls `addEvidenceWithCaseId`, which validates the `cases/${caseId}/evidence/` prefix, verifies `ContentLength` and `ContentType` via `HeadObjectCommand`, inserts into MongoDB, and rolls back (deletes R2 object) if DB insertion fails.
  - Download flow: `createEvidenceDownloadUrl` generates a 1-hour presigned `GetObjectCommand` with `ResponseContentDisposition: "inline"`.
  - Server proxy alternative: `POST /api/upload` (`app/api/upload/route.ts`, `maxDuration = 60`).
- **Blog images (`app/api/blog-images/route.ts`)**:
  - Requires authenticated + email-verified session.
  - Validates buffer magic bytes via `fileTypeFromBuffer` (`image/jpeg`, `image/png`, `image/webp`, `image/gif`, max `5 MB`).
  - Uploads via `getR2Client()` / `getR2BucketName()` to `blogs/${session.user.id}/${randomUUID()}.${detected.ext}` and returns `R2_PUBLIC_URL`-prefixed URL.

---

## 5. Complete Route Map

### Public Routes (`app/(app)/layout.tsx` -> `Header` + `Footer`)
- `/` (`app/(app)/page.tsx`): Editorial landing page (`#f7f7f2` / `#171914` / `#c8fa65` theme) with `Hero`, `Platform`, `Features`, `Intelligence`, `Workflow`, `Research`, `FAQ`, and `FinalCTA`. *(Note: `app/(app)/_components/Hero.tsx`, `app/(app)/_components/Features.tsx`, and `components/common/BlogHeader.tsx` are older unused dark-emerald versions.)*
- `/blogs` (`app/(app)/blogs/page.tsx`): `force-dynamic` Knowledge Hub listing published blogs (`getPublishedBlogs`).
- `/blogs/[slug]` (`app/(app)/blogs/[slug]/page.tsx`): Article reader (`getBlogBySlug`). Emits OpenGraph/Twitter metadata and `BlogPosting` JSON-LD when published; allows authors to preview their own drafts (`noindex` + amber banner). HTML content is sanitized in `components/blog/BlogArticle.tsx` with `sanitize-html`.
- `/website-recon` (`app/(app)/website-recon/page.tsx`): Public client-side recon scanner (`ReconScanner`).
- `app/(app)/not-found.tsx`: 404 page linking to `/blogs`.

### Auth Routes (`app/(auth)/layout.tsx`)
- `/login` -> `LoginForm`
- `/register` -> `RegisterForm`
- `/verify` -> `VerifyEmailForm` (resend verification email)
- `/reset-password` -> `ReqPasswordReset`
- `/reset-password/[token]` -> `ResetPasswordForm`

### Decoy / Restricted Routes (`app/(dumb)/`)
- `/sito` (`app/(dumb)/sito/page.tsx`) and `/wp-admin` (`app/(dumb)/wp-admin/page.tsx`): Static "Access Restricted" pages.

### Protected Dashboard Routes (`app/dashboard/`)
- `/dashboard` (`app/dashboard/page.tsx`): Workspace overview, quick actions, module cards, 4-step workflow.
- `/dashboard/cases` (`app/dashboard/cases/page.tsx`): Case list (`CaseTable`) + `AddCaseDrawer`.
- `/dashboard/cases/[id]` (`app/dashboard/cases/[id]/page.tsx`): Case details with `AddPersonDrawer`, `AddEvidenceDrawer`, `PersonTable`, `EvidenceTable`, and `EntityMap` (links to `/dashboard/cases/[id]/graph`).
- `/dashboard/cases/[id]/graph` (`app/dashboard/cases/[id]/graph/page.tsx`): WIP placeholder `CaseGraphPage`.
- `/dashboard/evidence` (`app/dashboard/evidence/page.tsx`): User's Evidence Library with KPI cards (Total, Verified, Under Review, Attachments) and table.
- `/dashboard/evidence/[id]` (`app/dashboard/evidence/[id]/page.tsx`): Two-panel evidence viewer with presigned R2 previews (image, video, audio, PDF `<iframe>`, or generic file card) + metadata, case/person links, source URL, tags, timestamps.
- `/dashboard/person` (`app/dashboard/person/page.tsx`): User's persons list + status counts (`active`, `inactive`, `unknown`) + associated case links.
- `/dashboard/person/[id]` (`app/dashboard/person/[id]/page.tsx`): Person profile + `AddEvidenceDrawer` (bound to `caseId` + `personId`), `PersonCaseInfo` modal, and `EvidenceTable`.
- `/dashboard/blogs` (`app/dashboard/blogs/page.tsx`): Author's blog list (`getAuthorBlogs`).
- `/dashboard/blogs/create` (`app/dashboard/blogs/create/page.tsx`): Create blog page (`AddBlogForm`).
- `/dashboard/blogs/edit/[id]` (`app/dashboard/blogs/edit/[id]/page.tsx`): Edit blog page (`AddBlogForm` with `blogId` + `initialValues`).
- `/dashboard/profile` (`app/dashboard/profile/page.tsx`): User profile, verification status (`UserAvatar`), and workspace links.

### API & Metadata Routes
- `GET/POST /api/auth/[...all]` (`app/api/auth/[...all]/route.ts`)
- `POST /api/upload` (`app/api/upload/route.ts`)
- `POST /api/blog-images` (`app/api/blog-images/route.ts`)
- `GET /api/send` (`app/api/send/route.ts` — authenticated test Resend endpoint sending to `session.user.email`)
- `/robots.txt` (`app/robots.ts`) — allows `/`, `/blogs`, `/blogs/`; disallows `/dashboard/`, `/api/`
- `/sitemap.xml` (`app/sitemap.ts`) — `force-dynamic` sitemap of published blogs

---

## 6. MongoDB Collections & Schemas

| Collection | Server Module | Key Fields |
| :--- | :--- | :--- |
| `cases` | `lib/server/cases.server.ts` | `title` (≤200), `status` (`open \| in_progress \| closed`), `priority` (`low \| medium \| high \| critical`), `tags` (≤30, ≤50 chars each), `purpose` (≤1000), `description` (≤10000), `creatorId` (string), `createdAt`, `updatedAt` |
| `persons` | `lib/server/persons.server.ts` | `caseId` (`ObjectId`), `name`, `role`, `status` (`active \| inactive \| unknown`), `description`, `tags`, `createdBy` (string), `createdAt`, `updatedAt` |
| `evidences` | `lib/server/evidences.server.ts` | `caseId` (string), `personId` (optional `string \| string[]`), `title` (≤200), `description` (≤10000), `type` (`document \| image \| video \| url \| other`), `source` (≤300), `sourceUrl` (HTTP/HTTPS ≤2048), `status` (`verified \| unverified \| under_review`), `tags` (≤30), `attachment` (`{ key, fileName, contentType, size } \| null`), `createdBy` (string), `createdAt`, `updatedAt` |
| `blogs` | `lib/server/blog.server.ts`, `lib/schema/blog.schemas.ts` | `title` (5–180), `slug` (unique, permanent once published), `seoTitle` (≤70), `seoDescription` (≤170), `blogDescription` (20–500), `contentHtml`, `tags` (1–10, ≤40 chars each), `coverImage` (≤2048), `authorId`, `authorName`, `status` (`draft \| published`), `publishedAt?`, `createdAt`, `updatedAt` |

### Planned Graph Type Definitions (`lib/types/`)
Not yet backed by server modules or collections:
- `entity.types.ts`: `EntityDocument` with 14 `EntityType` values (`person`, `organization`, `company`, `email`, `phone`, `domain`, `ip_address`, `url`, `username`, `social_account`, `location`, `file`, `device`, `other`), `attributes`, `tags`.
- `relationship.types.ts`: `RelationshipDocument` with 11 `RelationshipType` values (`OWNS`, `USES`, `WORKS_FOR`, `REGISTERED`, `HOSTED_ON`, `RESOLVES_TO`, `CONNECTED_TO`, `ASSOCIATED_WITH`, `LOCATED_AT`, `COMMUNICATED_WITH`, `CUSTOM`), `evidenceIds`, `confidence`.
- `caseEntities.types.ts`: `CaseEntityDocument` linking `caseId` and `entityId`.
- `graphLayouts.types.ts`: `GraphLayoutDocument` storing node positions and viewport state per case & user.

---

## 7. Client-Side Website Reconnaissance (`lib/reconnaissance`)

Executed in the browser via `runClientScan(target)` (`lib/reconnaissance/client/scanner.ts`):
- **DNS (`dns.ts`)**: Queries `https://dns.google/resolve` for `A`, `AAAA`, `MX`, `NS`, `TXT`, `CNAME`, `CAA` (10s timeout).
- **Website HTML (`website.ts`)**: `fetch(url.href, { mode: "cors" })` (15s timeout), checking `text/html`.
- **Technology (`technology.ts`)**: Regex fingerprints against HTML for Next.js, React, WordPress, Shopify, Vue.js, Laravel, Bootstrap, Tailwind CSS.
- **Metadata (`metadata.ts`)**: `DOMParser` extraction of `title`, `meta[name="description"]`, `link[rel="canonical"]`, `lang`, `generator`, `favicon`, and `og:*` properties.
- **Robots (`robots.ts`)**: Fetches `/robots.txt` (10s timeout) and extracts `Sitemap`, `Disallow`, and `Allow` entries.

---

## 8. Patterns & Conventions for Agents

- **UI Primitives**: `components/ui/*` use `@base-ui/react` (`shadcn` `base-vega`), meaning trigger components (`DialogTrigger`, `DrawerTrigger`, `AlertDialogTrigger`) use the `render={<Button />}` prop rather than `asChild`.
- **React Query Keys**:
  - Cases: `["user-cases"]`, `["cases", caseId]`
  - Persons: `["persons", caseId]`, `["user-persons"]`, `["person", personId]`
  - Evidence: `["evidences", caseId, personId]` (invalidated with `["evidences", caseId]`, `["evidences"]`, `["person-evidences", personId]`)
  - `QueryClientProvider` is mounted in `app/dashboard/cases/layout.tsx`, `app/dashboard/person/layout.tsx` (both via `useState(() => new QueryClient())`), and `app/dashboard/profile/layout.tsx`.
- **Data Serialization**: Server functions under `lib/server/*.server.ts` convert MongoDB `ObjectId`s and `Date`s to strings/ISO strings before returning to Client Components.
- **Fonts & Theme**: `Oxanium` (`--font-sans`), `Geist`, and `Geist_Mono` (`--font-geist-mono`) configured in `app/layout.tsx` and `app/globals.css`.

---

## 9. Remaining Work-in-Progress & Architectural Notes

1. **Client-Side Recon CORS Limitation**:
   - `fetchWebsiteHTML` and `analyzeRobots` execute in the browser (`mode: "cors"`), so targets without CORS headers fail those checks while `dns.google` lookups succeed. Adding a server-side recon route (with SSRF protections) is a natural next enhancement.
2. **Rich Text Editor Extensions**:
   - `lib/blog/editor-extensions.ts`, `lib/blog/editor-extention.client.ts` (typo in filename), `/api/blog-images`, and `components/common/MarkdownContent.tsx` exist in the codebase, while `components/blog/BlogEditor.tsx` currently uses an inline extension list (`StarterKit`, `TaskList`, `TaskItem`, `TextAlign`) without Image, Table, or CodeBlockLowlight toolbar controls.
3. **Entity & Relationship Graph Feature**:
   - `components/entity/EntityMap.tsx` and `app/dashboard/cases/[id]/graph/page.tsx` are UI scaffolds ready to be connected to MongoDB collections matching the schemas in `lib/types/{entity,relationship,caseEntities,graphLayouts}.types.ts`.
4. **Unused Legacy / Helper Files**:
   - `lib/db.ts`, `lib/config/mail.ts` (Nodemailer), `emails/ResetPassword.tsx`, `updatePersonById` (`lib/server/persons.server.ts`), `AddBlogDialog`, `AddCaseDialog`, `app/(app)/_components/Hero.tsx`, `app/(app)/_components/Features.tsx`, and `components/common/BlogHeader.tsx` exist in the repo without active callers.
5. **Checks Status**:
   - `pnpm lint` (`biome check`): 0 errors (31 pre-existing warnings, primarily `noNonNullAssertion` in `env.config.ts`/`password-reset.ts`, `noArrayIndexKey`, `noDangerouslySetInnerHtml`, `noImgElement`, `useMediaCaption`, and `components/ui/*`).
   - `pnpm exec tsc --noEmit`: 0 errors.
