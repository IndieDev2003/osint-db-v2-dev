# AGENTS.md — OSINT Engine

> MASTER DEVELOPMENT SPECIFICATION
>
> Project: OSINT Engine  
> Website: https://osintengine.space  
> Architecture: Modular Monolithic Application  
> Frontend: Next.js App Router  
> Backend: Next.js  
> Database: MongoDB Atlas  
> Authentication: Better Auth  
> Email: Resend  
> UI: shadcn/ui  
> AI: Vercel AI SDK  
> Storage: Cloudflare R2  
> Graph: React Flow + ELK.js  
> Editor: Tiptap  
>
> This document defines the product vision, architecture, features, development rules, security requirements, and implementation expectations for all AI coding agents working on this repository.

# 1. PRODUCT VISION

OSINT Engine is a comprehensive Open Source Intelligence (OSINT), cybersecurity research, digital investigation, threat intelligence, and knowledge publishing platform.

It combines:

1. OSINT reconnaissance tools.
2. Digital investigation management.
3. Evidence collection and analysis.
4. Entity and relationship intelligence.
5. Threat intelligence.
6. AI-powered research assistance.
7. Digital forensics support.
8. Investigation collaboration.
9. Intelligence visualization.
10. Professional report generation.
11. Cybersecurity research publishing.
12. SEO-friendly public knowledge platform.

The platform should bring multiple independent OSINT workflows into one centralized environment.

The objective is to reduce the need to switch between dozens of disconnected tools.

Users should be able to:

- Run individual OSINT tools.
- Collect reconnaissance results.
- Save results as evidence.
- Connect findings to entities.
- Associate entities with investigations.
- Discover relationships.
- Analyze evidence with AI.
- Visualize investigation networks.
- Generate intelligence reports.
- Share findings with authorized team members.
- Publish research articles publicly.

OSINT Engine must support individual researchers and collaborative investigation organizations.

# 2. TECHNOLOGY STACK — MANDATORY

Use the following stack.

| Component | Technology |
|---|---|
| Frontend | Next.js App Router |
| Backend | Next.js Route Handlers and Server Actions |
| Language | TypeScript |
| UI | shadcn/ui |
| CSS | Tailwind CSS |
| Icons | Lucide React |
| Database | MongoDB Atlas |
| Database driver | MongoDB Node.js Driver |
| Authentication | Better Auth |
| Organization management | Better Auth Organizations |
| Email | Resend |
| AI SDK | Vercel AI SDK |
| AI providers | Cloudflare Workers AI and Groq |
| File storage | Cloudflare R2 |
| Entity graph | React Flow (@xyflow/react) |
| Graph layout | ELK.js |
| Rich text editor | Tiptap |
| Forms | TanStack Form |
| Validation | Zod |
| Client state | Zustand where necessary |
| Server state | TanStack Query where necessary |
| Notifications | Sonner |
| Tables | TanStack Table |
| Charts | Recharts |
| PDF generation | Appropriate server-side PDF library |
| Testing | Vitest and Playwright |
| Deployment | Vercel-compatible Next.js deployment |

Do not introduce Express, NestJS, PostgreSQL, Prisma, or another primary database framework.

MongoDB must remain the primary database.

Use modular architecture and avoid unnecessary microservices.

# 3. APPLICATION ARCHITECTURE

Use a modular monolithic architecture.

Recommended directory structure:

```text
src/
├── app/
│   ├── (marketing)/
│   │   ├── page.tsx
│   │   ├── features/
│   │   ├── tools/
│   │   ├── pricing/
│   │   ├── about/
│   │   ├── resources/
│   │   ├── blogs/
│   │   └── [public-pages]/
│   │
│   ├── (auth)/
│   │   ├── login/
│   │   ├── register/
│   │   ├── verify-email/
│   │   ├── forgot-password/
│   │   └── reset-password/
│   │
│   ├── dashboard/
│   │   ├── overview/
│   │   ├── cases/
│   │   ├── evidence/
│   │   ├── entities/
│   │   ├── relationships/
│   │   ├── graph/
│   │   ├── reconnaissance/
│   │   ├── tools/
│   │   ├── threat-intelligence/
│   │   ├── iocs/
│   │   ├── timeline/
│   │   ├── reports/
│   │   ├── sources/
│   │   ├── tasks/
│   │   ├── ai/
│   │   ├── blogs/
│   │   ├── media/
│   │   ├── team/
│   │   └── settings/
│   │
│   └── api/
│
├── components/
│   ├── ui/
│   ├── layout/
│   ├── dashboard/
│   ├── cases/
│   ├── evidence/
│   ├── entities/
│   ├── graph/
│   ├── tools/
│   ├── editor/
│   ├── seo/
│   └── shared/
│
├── modules/
│   ├── auth/
│   ├── organizations/
│   ├── users/
│   ├── cases/
│   ├── evidence/
│   ├── entities/
│   ├── relationships/
│   ├── graph/
│   ├── reconnaissance/
│   ├── osint-tools/
│   ├── intelligence/
│   ├── threat-intelligence/
│   ├── iocs/
│   ├── timeline/
│   ├── reports/
│   ├── ai/
│   ├── sources/
│   ├── tasks/
│   ├── notifications/
│   ├── blogs/
│   ├── media/
│   └── seo/
│
├── lib/
│   ├── auth/
│   ├── mongodb/
│   ├── r2/
│   ├── email/
│   ├── ai/
│   ├── security/
│   ├── cache/
│   ├── seo/
│   ├── validation/
│   └── utils/
│
├── hooks/
├── config/
├── types/
└── scripts/
```

This is the logical target structure. Inspect the existing repository before moving or creating files. Preserve working implementations.

# 4. AUTHENTICATION AND ORGANIZATIONS

Use Better Auth.

Requirements:

- Email/password registration.
- Login/logout.
- Mandatory email verification.
- Password reset.
- Session management.
- Secure cookies.
- Account settings.
- User profiles.
- Organization creation.
- Organization switching.
- Invitations.
- Member management.
- Organization roles.
- Role-based permissions.

Suggested organization roles:

| Role | Permissions |
|---|---|
| Owner | Complete organization control |
| Admin | Manage members, settings and investigations |
| Analyst | Manage investigations and findings |
| Researcher | Reconnaissance and evidence collection |
| Viewer | Read-only access |

Enforce every permission on the server.

A verified account may publish public blog articles without joining an organization.

# 5. EMAIL SYSTEM

Use Resend.

Implement reusable transactional email templates:

- Email verification.
- Password reset.
- Welcome email.
- Organization invitation.
- Invitation acceptance.
- Investigation assignment.
- Team notifications.
- Security alerts.
- Account notifications.

Maintain centralized email configuration and delivery error handling.

# 6. OSINT TOOLKIT — CORE PRODUCT MODULE

This is one of the most important modules.

Build an integrated OSINT toolkit containing independently usable tools.

Every tool must have:

- Dedicated interface.
- Input validation.
- Processing service.
- Result visualization.
- Copy/export functionality.
- Source attribution.
- Collection timestamp.
- Error handling.
- Rate limiting where applicable.
- Optional save-to-investigation functionality.

Create a centralized tool registry.

Each tool must declare:

```ts
interface OSINTTool {
  id: string;
  name: string;
  description: string;
  category: string;
  inputSchema: unknown;
  requiresAuthentication: boolean;
  requiresApiKey: boolean;
  executionMode: "client" | "server" | "provider";
  permissions: string[];
  enabled: boolean;
}
```

The registry should control tool discovery, navigation, permissions and execution.

## 6.1 Domain Intelligence

Implement:

- Domain lookup.
- WHOIS/RDAP lookup.
- Domain registration information.
- Registrar information.
- Domain creation and expiration dates.
- Nameserver discovery.
- DNS records.
- MX lookup.
- TXT records.
- A and AAAA records.
- CNAME records.
- NS records.
- SOA records.
- PTR lookup.
- DNSSEC information.
- Reverse DNS.
- Subdomain discovery using passive sources.
- Certificate Transparency lookup.
- Related domain discovery where supported.

## 6.2 IP Intelligence

Implement:

- IPv4 lookup.
- IPv6 lookup.
- IP geolocation estimates.
- ASN lookup.
- ISP identification.
- Organization ownership.
- Network range information.
- Reverse DNS.
- Public reputation checks.
- Public abuse reports.
- Hosting provider identification.
- IP-to-domain associations where available.

Clearly distinguish approximate geolocation from verified physical location.

## 6.3 DNS Intelligence

Implement:

- DNS record lookup.
- DNS propagation checks.
- Nameserver checks.
- DNS configuration inspection.
- MX configuration.
- SPF records.
- DMARC records.
- DNSSEC validation information.
- Reverse DNS.

## 6.4 SSL/TLS Intelligence

Implement:

- SSL certificate lookup.
- Certificate issuer.
- Subject.
- SAN entries.
- Expiration.
- Certificate chain.
- TLS protocol information.
- Certificate Transparency search.
- Certificate fingerprint.
- Public certificate history where available.

## 6.5 Website Intelligence

Implement:

- Website metadata.
- HTTP headers.
- HTTP status.
- Redirect chain.
- Response information.
- Server information when disclosed.
- Technology fingerprinting.
- HTML metadata.
- Meta tags.
- Open Graph tags.
- Twitter Cards.
- Canonical URL.
- Robots.txt.
- Sitemap.xml.
- Security headers.
- Cookie metadata.
- Favicon information.
- Page title.
- Website screenshots through an isolated, controlled rendering service if implemented.
- Publicly accessible linked resources.

## 6.6 Technology Detection

Implement passive website technology identification.

Detect publicly observable technologies such as:

- Frameworks.
- CMS platforms.
- JavaScript libraries.
- Analytics services.
- Advertising systems.
- Hosting providers.
- CDNs.
- Web servers.
- Security services.
- E-commerce platforms.
- Tag managers.

Use fingerprints based on public response characteristics.

Do not perform invasive exploitation or unauthorized scanning.

## 6.7 Email Intelligence

Implement:

- Email format validation.
- Domain validation.
- MX lookup.
- SPF lookup.
- DMARC lookup.
- Disposable email domain detection.
- Public email exposure checks through authorized providers.
- Email domain reputation.
- Publicly available associated-domain information.

Do not attempt unauthorized mailbox access or credential verification.

## 6.8 Username Intelligence

Implement:

- Username search.
- Public profile discovery.
- Username availability checks where permitted.
- Platform profile URL generation.
- Search engine query generation.
- Result collection.
- Result verification.
- Confidence indicators.

Use approved APIs and public sources. Do not bypass platform access restrictions.

## 6.9 Social Media Intelligence

Support authorized and publicly available intelligence collection for:

- Public profile URLs.
- Public profile metadata.
- Public usernames.
- Public website links.
- Publicly available organization information.
- Publicly available profile relationships.

Use official APIs where available.

Do not bypass authentication, scrape private content, or circumvent platform restrictions.

## 6.10 URL Intelligence

Implement:

- URL parsing.
- URL expansion through safe redirect inspection.
- Redirect chain analysis.
- Domain extraction.
- Query parameter extraction.
- URL reputation lookup.
- Public phishing intelligence.
- Public malware reputation.
- URL normalization.
- Defanged URL support.
- QR code URL extraction where appropriate.

## 6.11 File Intelligence

Implement:

- SHA-256 hashing.
- SHA-1 hashing.
- MD5 hashing for legacy identification.
- File metadata extraction.
- MIME identification.
- EXIF extraction.
- PDF metadata.
- Image metadata.
- Public hash reputation lookup.
- File signature identification.
- Duplicate file detection.

Hashing must be performed without modifying original files.

## 6.12 Image Intelligence

Implement:

- EXIF metadata viewer.
- Image dimensions.
- Image format identification.
- Perceptual hash.
- Duplicate image detection.
- Reverse image search link generation.
- OCR integration.
- Image metadata extraction.

Do not claim reverse-image-search results unless an actual supported provider returns them.

## 6.13 Metadata Intelligence

Implement:

- PDF metadata extraction.
- Document metadata.
- Image EXIF.
- Office document metadata.
- File creation/modification metadata where available.
- Embedded author metadata.
- Embedded URL extraction where appropriate.

## 6.14 Public Breach Intelligence

Integrate authorized breach-notification services.

Features:

- Public exposure lookup.
- Domain exposure lookup where authorized.
- Breach metadata.
- Exposure date.
- Source information.
- Severity or risk categorization where supported.

Never expose breached passwords, authentication tokens or other leaked credentials.

## 6.15 Search Engine Intelligence

Provide search operators and query builders.

Categories:

- Domain research.
- Public document discovery.
- Public profile discovery.
- Publicly indexed directories.
- Publicly accessible technical files.
- Public company information.
- Public security research.

Generate search queries for external search engines.

Do not automatically access restricted or private content.

## 6.16 Cryptocurrency Intelligence

Implement public blockchain intelligence:

- Wallet address validation.
- Blockchain identification.
- Public transaction history through approved APIs.
- Public balance information.
- Transaction relationship visualization.
- Transaction hash lookup.
- Token and contract information.
- Public attribution information when available.

Do not present wallet ownership as verified without reliable evidence.

## 6.17 Phone Intelligence

Implement lawful, public-data phone number analysis:

- Number format validation.
- Country code.
- Numbering region.
- Carrier information when available.
- Line type where supported.
- International formatting.

Do not claim real-time location or private subscriber identity.

## 6.18 Organization Intelligence

Implement:

- Public company information.
- Official website discovery.
- Public domain associations.
- Public DNS infrastructure.
- Public certificates.
- Public technology stack.
- Public business registry lookup through available sources.
- Public organizational identifiers.

## 6.19 Threat Intelligence Tools

Implement:

- IOC lookup.
- IP reputation.
- Domain reputation.
- URL reputation.
- File hash reputation.
- Malware intelligence.
- Phishing intelligence.
- Threat feed search.
- CVE lookup.
- MITRE ATT&CK mapping.
- YARA rule management and safe offline analysis.
- STIX/TAXII integration.
- MISP-compatible import/export.

## 6.20 Additional Research Utilities

Implement:

- Base64 encoder/decoder.
- URL encoder/decoder.
- JWT decoder without server-side token validation claims.
- Hash generator.
- JSON formatter.
- Regex tester.
- Timestamp converter.
- WHOIS/RDAP formatter.
- IP subnet calculator.
- DNS query formatter.
- User-agent parser.
- HTTP header analyzer.
- ASN and CIDR lookup.

Never execute arbitrary user-supplied code on the server.

# 7. OSINT TOOL EXPERIENCE

Create a unified OSINT Tools section.

Suggested navigation:

```text
Tools
├── Domain Intelligence
├── IP Intelligence
├── DNS Intelligence
├── SSL/TLS
├── Website Intelligence
├── Technology Detection
├── Email Intelligence
├── Username Intelligence
├── Social Intelligence
├── URL Intelligence
├── File Analysis
├── Image Intelligence
├── Metadata Extraction
├── Breach Intelligence
├── Search Intelligence
├── Cryptocurrency
├── Phone Intelligence
├── Organization Intelligence
├── Threat Intelligence
└── Research Utilities
```

Provide:

- Tool search.
- Category filtering.
- Favorites.
- Recent tools.
- Recently executed queries.
- Tool descriptions.
- API provider status.
- Usage limits.
- Saved results.

Allow users to save tool results as:

- Evidence.
- Entity attributes.
- Reconnaissance records.
- Intelligence indicators.
- Investigation notes.

Provide a universal action:

**Save to Investigation**

This should allow a researcher to attach results to an existing case, create a new case, or save the result to an organization's intelligence repository.

# 8. RECONNAISSANCE ENGINE

Create a provider-based reconnaissance execution architecture.

```text
User Input
    |
    v
Validation
    |
    v
Permission Check
    |
    v
Recon Orchestrator
    |
    v
Provider Registry
    |
    +--- DNS
    +--- RDAP
    +--- IP Intelligence
    +--- SSL/TLS
    +--- HTTP
    +--- Technology Detection
    +--- Threat Intelligence
    +--- External APIs
    |
    v
Normalization
    |
    v
Result Validation
    |
    v
MongoDB
    |
    v
Dashboard / Investigation / Evidence
```

Requirements:

- Independent provider adapters.
- Timeouts.
- Retry policies.
- Rate limits.
- Result caching.
- Provider health monitoring.
- API quota tracking.
- Request deduplication.
- Error isolation.
- Collection provenance.
- Execution history.

Use browser-side execution only where it is technically safe and appropriate. Keep API keys and privileged requests server-side.

## SSRF and Network Security

Any server-side URL fetching or reconnaissance service must implement:

- Private IP blocking.
- Loopback blocking.
- Link-local blocking.
- Internal network blocking.
- IPv4 and IPv6 validation.
- DNS rebinding protection.
- Redirect validation.
- Protocol restrictions.
- Response-size limits.
- Connection timeouts.
- Restricted ports.
- Safe DNS resolution.

Do not create an unrestricted URL fetch proxy.

# 9. INVESTIGATION CASE MANAGEMENT

Cases are the central investigation unit.

Features:

- Create and edit cases.
- Delete and archive cases.
- Priorities.
- Status.
- Tags.
- Investigation objectives.
- Descriptions.
- Assigned researchers.
- Entities.
- Evidence.
- Relationships.
- Timeline.
- Reconnaissance history.
- Tasks.
- Comments.
- AI analysis.
- Reports.

Support investigation templates for:

- Phishing.
- Domain investigations.
- Threat actor research.
- Digital footprint analysis.
- Brand impersonation.
- Incident response.
- Fraud research.
- Malware analysis.
- Cryptocurrency investigations.

# 10. EVIDENCE MANAGEMENT

Use Cloudflare R2.

Object structure:

```text
organizations/{organizationId}/cases/{caseId}/evidence/{uuid}-{filename}
```

Support:

- Images.
- PDFs.
- Documents.
- Audio.
- Video.
- URLs.
- Text evidence.
- Other files.

Features:

- Presigned uploads.
- Upload verification.
- Inline preview.
- Secure downloads.
- File hashing.
- Metadata extraction.
- Duplicate detection.
- Source attribution.
- Evidence versions.
- Verification status.
- Evidence notes.

Maximum initial upload size: 100 MB, configurable.

## Evidence Integrity

Every uploaded file should have:

- SHA-256 hash.
- Original filename.
- MIME type.
- File size.
- Upload date.
- Uploader.
- Source information.
- Verification history.

Never modify original evidence silently.

# 11. CHAIN OF CUSTODY

Create a dedicated evidence chain-of-custody module.

Track:

- Evidence creation.
- Upload.
- Access.
- Download.
- Verification.
- Modification of metadata.
- Transfer.
- Export.
- Deletion.

Store:

- Actor.
- Action.
- Timestamp.
- Related evidence.
- Previous hash when applicable.
- New hash when applicable.
- Relevant metadata.

Use append-only application-level audit records and restrictive database permissions.

For stronger tamper evidence, introduce hash-chained audit records and periodic signed integrity checkpoints.

Do not claim legal admissibility or absolute immutability merely because records are append-only.

# 12. ENTITY INTELLIGENCE

Support entity types:

- Person.
- Organization.
- Company.
- Domain.
- IP address.
- Email address.
- Phone number.
- Username.
- Website.
- Social account.
- Location.
- Cryptocurrency wallet.
- File hash.
- Threat actor.
- Malware.
- Custom entity.

Features:

- Entity profiles.
- Identifiers.
- Attributes.
- Tags.
- Related entities.
- Associated cases.
- Associated evidence.
- Source history.
- Confidence.
- Verification status.
- Activity timeline.

Entities can be shared across investigations within the same organization.

# 13. RELATIONSHIP INTELLIGENCE AND GRAPH

Use React Flow and ELK.js.

Features:

- Automatic graph generation.
- Manual relationship creation.
- Entity nodes.
- Evidence nodes where useful.
- Case nodes where useful.
- Relationship labels.
- Relationship confidence.
- Evidence references.
- Graph filters.
- Node search.
- Multi-hop exploration.
- Shortest-path analysis.
- Cluster detection.
- Graph expansion.
- Graph persistence.
- Graph exports.
- Saved layouts.

Support:

- Case graph.
- Organization graph.
- Entity graph.
- Threat intelligence graph.

Do not infer relationships solely because two entities appear in the same case.

Clearly distinguish observed, analyst-confirmed and AI-suggested relationships.

# 14. THREAT INTELLIGENCE PLATFORM

Build an integrated threat intelligence module.

Features:

- IOC database.
- IP indicators.
- Domain indicators.
- URL indicators.
- File hashes.
- Email indicators.
- Malware information.
- Threat actor profiles.
- Campaign tracking.
- Vulnerability intelligence.
- CVE search.
- MITRE ATT&CK mapping.
- Threat feed subscriptions.
- STIX/TAXII support.
- MISP import/export.
- Indicator relationships.
- Indicator confidence.
- Indicator expiration.
- Indicator source attribution.

Allow researchers to connect threat intelligence with investigations and evidence.

# 15. AI INTELLIGENCE SYSTEM

Use Vercel AI SDK.

Initial providers:

- Cloudflare Workers AI.
- Groq.

Build a unified AI provider abstraction.

## AI Features

### Evidence Summarization

- Short summary.
- Detailed summary.
- Key findings.
- Important dates.
- Extracted entities.
- Indicators.
- Relationships.
- Contradictions.
- Investigative leads.

### Entity Extraction

Extract potential:

- People.
- Companies.
- Domains.
- IP addresses.
- Email addresses.
- Phone numbers.
- URLs.
- Usernames.
- Locations.
- Technical indicators.

### AI Investigation Assistant

Build a case-aware assistant.

It must answer questions using authorized case information and provide references to the underlying evidence.

### AI Graph Suggestions

Suggest possible relationships based on evidence.

### AI Timeline Extraction

Extract possible dates and events.

### AI Report Generation

Create structured report drafts.

### AI Research Assistance

Help researchers organize information and develop investigative questions.

## AI Reliability

- Treat uploaded documents as untrusted.
- Defend against prompt injection.
- Validate output using Zod.
- Keep AI access within user permissions.
- Record provider and model.
- Preserve evidence references.
- Distinguish findings from assumptions.
- Require analyst review before verification.

# 16. SEMANTIC SEARCH AND KNOWLEDGE BASE

Add an intelligence search engine.

Use MongoDB Atlas Search and Atlas Vector Search where available.

Features:

- Full-text search.
- Semantic search.
- Evidence search.
- Entity search.
- Investigation search.
- Source search.
- Cross-case organization search.
- Similarity search.
- Search by extracted entities.
- Search by indicators.
- Search by date.
- Search by source.

Create embeddings for appropriate evidence content.

Do not embed sensitive files without the relevant organization permissions and configured data-processing policies.

Use access-controlled retrieval.

# 17. INVESTIGATION TIMELINE

Features:

- Manual events.
- AI-suggested events.
- Evidence-linked events.
- Entity-linked events.
- Date filters.
- Chronological sorting.
- Confidence indicators.
- Source attribution.
- Event notes.

# 18. COLLABORATION

Build team collaboration features.

- Investigation assignments.
- Internal comments.
- Mentions.
- Notifications.
- Tasks.
- Activity history.
- Shared notes.
- Investigation status tracking.
- Team activity.
- Permission-aware sharing.

Consider real-time collaboration as a later enhancement rather than introducing unnecessary infrastructure initially.

# 19. REPORT GENERATION

Generate professional investigation reports.

Sections:

- Cover page.
- Executive summary.
- Scope.
- Objectives.
- Methodology.
- Findings.
- Entities.
- Relationships.
- Evidence.
- Timeline.
- Reconnaissance.
- Threat intelligence.
- Conclusions.
- Limitations.
- Sources.
- Appendices.

Features:

- Editable reports.
- PDF export.
- Report templates.
- Version history.
- Evidence citations.
- Source references.
- AI-generated section indicators.
- Approval workflow.

# 20. WORDPRESS-LIKE BLOGGING AND PUBLISHING PLATFORM

The public blogging platform must be a first-class product module, not a basic article form.

The publishing experience should be inspired by WordPress.

Use Tiptap as the rich-text editor.

Use MongoDB for content storage.

Use Cloudflare R2 for media storage.

Any registered and email-verified user can create blog posts. Organization membership must not be mandatory.

## 20.1 WordPress-Style Editor

Build a distraction-free, professional writing environment.

Features:

- Visual rich-text editing.
- Block-based editing experience.
- Heading blocks.
- Paragraph blocks.
- Image blocks.
- Gallery blocks.
- Video embeds.
- Code blocks.
- Quote blocks.
- Callout blocks.
- Tables.
- Lists.
- Separators.
- Links.
- Buttons.
- Custom HTML blocks with strict sanitization.
- Drag-and-drop block reordering.
- Slash commands.
- Keyboard shortcuts.
- Undo and redo.
- Copy and paste formatting.
- Inline formatting.
- Image resizing.
- Image alignment.
- Captions.
- Code syntax highlighting.

The editor should support a WordPress/Gutenberg-inspired block workflow.

Do not use Markdown as the primary content storage format.

Store structured Tiptap JSON.

Render sanitized HTML for public pages.

## 20.2 Publishing Dashboard

Create a publishing dashboard.

Sections:

- All Posts.
- Published.
- Drafts.
- Scheduled.
- Pending Review.
- Trash.
- Categories.
- Tags.
- Media Library.
- Authors.
- SEO Overview.

Features:

- Create post.
- Edit post.
- Duplicate post.
- Preview post.
- Save draft.
- Autosave.
- Publish immediately.
- Schedule publication.
- Unpublish.
- Move to trash.
- Restore.
- Permanently delete.
- Search posts.
- Filter by category.
- Filter by author.
- Bulk actions.

## 20.3 Article Fields

Each article should support:

```ts
{
  title: string;
  slug: string;
  excerpt: string;
  content: JSONContent;
  renderedHtml?: string;

  featuredImage?: {
    url: string;
    alt: string;
    caption?: string;
  };

  authorId: string;

  categories: string[];
  tags: string[];

  status:
    | "draft"
    | "pending_review"
    | "scheduled"
    | "published"
    | "trash";

  visibility: "public" | "private";

  publishedAt?: Date;
  scheduledAt?: Date;

  seo: {
    title?: string;
    description?: string;
    canonicalUrl?: string;
    focusKeyword?: string;
    noIndex?: boolean;
    ogImage?: string;
    schemaType?: string;
  };

  createdAt: Date;
  updatedAt: Date;
}
```

## 20.4 Categories and Tags

Implement:

- Hierarchical categories.
- Category descriptions.
- Category slugs.
- Category SEO metadata.
- Tags.
- Tag descriptions.
- Tag slugs.
- Tag archive pages.
- Category archive pages.

## 20.5 Media Library

Create a WordPress-inspired media library.

Features:

- Upload images.
- Upload documents.
- Search media.
- Filter by file type.
- Image previews.
- Image alt text.
- Captions.
- Descriptions.
- Media metadata.
- Copy media URL.
- Insert into articles.
- Replace media where appropriate.
- Delete media safely.

Use Cloudflare R2.

Generate image variants and responsive image sizes using an appropriate image processing pipeline.

Preserve original uploads.

## 20.6 Revision History

Implement:

- Autosaved revisions.
- Manual revisions.
- Revision timestamps.
- Revision author.
- Compare revisions.
- Restore previous revision.

Never overwrite published content without preserving appropriate revision history.

## 20.7 Editorial Workflow

Support:

- Authors.
- Editors.
- Administrators.
- Drafts.
- Pending review.
- Editorial approval.
- Scheduled publication.

The public blog system must remain independent of investigation organizations.

## 20.8 Author Profiles

Create public author pages.

Include:

- Display name.
- Biography.
- Profile picture.
- Website.
- Social links.
- Published articles.

Do not expose private account information.

## 20.9 Public Blog URLs

Use clean, stable URLs:

```text
/blogs
/blogs/[slug]
/categories/[slug]
/tags/[slug]
/authors/[username]
```

Support pagination and canonical URLs.

## 20.10 Blog Search

Implement:

- Full-text search.
- Category filtering.
- Tag filtering.
- Author filtering.
- Date filtering.
- Pagination.

Public content must be accessible to search engines.

# 21. ADVANCED SEO — PLATFORM-WIDE REQUIREMENT

SEO must be a foundational architectural requirement.

The public website should be designed to maximize technical SEO, crawlability, indexability, content discoverability and search performance.

Do not treat SEO as merely adding metadata to pages.

## 21.1 SEO-Friendly Next.js Architecture

Use:

- Next.js Metadata API.
- Server-side rendering.
- Static generation for suitable public content.
- Incremental Static Regeneration where appropriate.
- Dynamic metadata.
- Canonical URLs.
- XML sitemaps.
- Robots.txt.
- Structured data.
- Open Graph.
- Twitter Cards.

Avoid rendering important public content exclusively through client-side JavaScript.

## 21.2 Technical SEO

Implement:

- Clean URLs.
- HTTPS.
- Consistent domain canonicalization.
- Canonical tags.
- XML sitemap index.
- Dynamic article sitemap.
- Dynamic category sitemap.
- Dynamic tag sitemap.
- Dynamic tool sitemap.
- Image sitemap where useful.
- Robots.txt.
- Correct HTTP status codes.
- Redirect management.
- 404 pages.
- 410 responses for permanently removed content where appropriate.
- Breadcrumb navigation.
- Pagination.
- Crawlable internal links.
- Proper heading hierarchy.
- Descriptive image alt text.
- Mobile-friendly layout.

Do not index:

- Dashboard pages.
- Authentication pages.
- Private investigations.
- Private evidence.
- Internal search result pages.
- User-specific application pages.
- API endpoints.

Use robots directives and access controls appropriately. Robots.txt alone is not access control.

## 21.3 Dynamic Metadata

Every public page must generate relevant metadata.

Blog metadata:

- SEO title.
- SEO description.
- Canonical URL.
- Open Graph title.
- Open Graph description.
- Open Graph image.
- Twitter metadata.
- Article publication date.
- Article modification date.
- Author metadata.

Tool pages must have unique titles and descriptions.

Never duplicate the same generic metadata across every tool page.

## 21.4 Structured Data

Implement appropriate JSON-LD structured data.

Supported schema types:

- Organization.
- WebSite.
- WebPage.
- Article.
- BlogPosting.
- Person.
- BreadcrumbList.
- SoftwareApplication where appropriate.
- HowTo where the content genuinely qualifies.
- FAQPage only when content and applicable search guidelines justify its use.

Validate JSON-LD and avoid fabricated ratings, reviews or authorship.

## 21.5 Programmatic SEO for OSINT Tools

Every public OSINT tool should have a dedicated, useful landing page.

Examples:

```text
/tools/domain-lookup
/tools/ip-lookup
/tools/dns-lookup
/tools/whois-lookup
/tools/ssl-certificate-checker
/tools/email-validator
/tools/username-search
/tools/url-analyzer
/tools/hash-generator
/tools/metadata-extractor
/tools/website-technology-checker
/tools/http-header-checker
```

Each tool landing page should contain:

- Unique page title.
- Unique meta description.
- Tool explanation.
- What the tool does.
- How it works.
- How to use it.
- Supported inputs.
- Example results using clearly labeled sample data.
- Relevant limitations.
- Frequently asked questions where genuinely useful.
- Related tools.
- Relevant educational articles.
- Internal links.

The tool should be usable directly from its public page when the functionality and security model permit it.

Avoid generating thousands of thin pages with no independent value.

## 21.6 Content SEO

Implement:

- Keyword targeting.
- Search intent analysis fields.
- Article outlines.
- SEO recommendations.
- Readability indicators.
- Heading analysis.
- Internal linking suggestions.
- Image alt-text reminders.
- Duplicate title detection.
- Duplicate description detection.
- Canonical URL validation.
- Content freshness indicators.
- Broken link checking.
- Article schema validation.

Provide an SEO panel inside the WordPress-style editor.

Suggested SEO panel tabs:

1. General.
2. Social.
3. Schema.
4. Advanced.
5. Readability.

SEO suggestions must be recommendations, not automatic guarantees of rankings.

## 21.7 Internal Linking

Build a related-content engine.

Suggest relevant links between:

- Blog articles.
- OSINT tools.
- Documentation.
- Categories.
- Related research topics.

Allow authors to insert internal links directly from the editor.

Implement breadcrumbs.

## 21.8 Performance SEO

Target strong Core Web Vitals.

Optimize:

- Largest Contentful Paint.
- Interaction to Next Paint.
- Cumulative Layout Shift.
- Image delivery.
- Font loading.
- JavaScript bundles.
- Third-party scripts.
- Server response times.
- Caching.
- Lazy loading.

Use Next.js Image where appropriate.

Avoid loading the entire application bundle on public blog pages.

## 21.9 Search Engine Integrations

Provide configuration and verification guidance for:

- Google Search Console.
- Bing Webmaster Tools.
- Google Analytics.
- Privacy-conscious analytics alternatives.

Generate sitemap references and support indexing diagnostics.

Do not automatically submit URLs through unsupported or deprecated indexing APIs.

## 21.10 SEO Administration

Create an SEO settings section.

Allow administrators to manage:

- Site title.
- Site description.
- Default social image.
- Default metadata.
- Organization information.
- Sitemap settings.
- Robots directives.
- Analytics IDs.
- Verification codes.
- Redirects.
- Canonical domain.
- Social profile links.

# 22. PUBLIC WEBSITE AND MARKETING PAGES

Create a professional public website.

Required routes:

```text
/
 /features
 /tools
 /tools/[tool-slug]
 /blogs
 /blogs/[slug]
 /categories/[slug]
 /tags/[slug]
 /authors/[username]
 /resources
 /about
 /contact
 /privacy
 /terms
```

Homepage sections:

- Hero.
- Product introduction.
- OSINT tools overview.
- Investigation management.
- Evidence intelligence.
- Entity graph.
- AI capabilities.
- Threat intelligence.
- Blogging and research.
- Feature comparisons.
- Educational resources.
- Calls to action.

Build dedicated feature pages for major product modules.

Use server-rendered public content.

# 23. DASHBOARD EXPERIENCE

Build a professional cybersecurity research dashboard.

Widgets:

- Total investigations.
- Active cases.
- Critical cases.
- Total evidence.
- Total entities.
- Recent reconnaissance.
- Recent activities.
- Recent AI analyses.
- Threat intelligence alerts.
- Recent indicators.
- Assigned tasks.
- Investigation progress.

Support organization switching and permission-aware dashboards.

# 24. DATABASE COLLECTIONS

Use MongoDB Atlas.

Required collections:

```text
users
sessions
accounts
verifications
organizations
members
invitations

cases
caseEntities
evidences
entities
relationships
graphLayouts

sources
reconResults
toolExecutions

timelineEvents
tasks
comments
notifications
auditLogs

iocs
threatActors
threatCampaigns
threatFeeds
vulnerabilities

aiAnalyses
aiConversations
aiMessages
embeddings

reports
reportVersions

blogs
blogRevisions
blogCategories
blogTags
mediaAssets

seoSettings
redirects
```

Better Auth-managed collections must follow its adapter and plugin requirements.

Create indexes for:

- Organization isolation.
- Case lookups.
- Entity identifiers.
- Relationship endpoints.
- Evidence hashes.
- Tool execution history.
- Timeline queries.
- Blog slugs.
- Published article queries.
- Categories and tags.
- IOC values.
- Audit logs.

Add TTL indexes only for data that has a defined expiration policy.

Use MongoDB Atlas Search and Vector Search where appropriate.

# 25. FILE STORAGE

Use Cloudflare R2.

Separate storage prefixes for:

```text
organizations/
  {organizationId}/
    cases/
    evidence/
    reports/

blog/
  media/
  thumbnails/

users/
  avatars/
```

Use short-lived presigned URLs.

Validate uploads.

Restrict access.

Never expose R2 credentials.

Use secure content delivery.

Public blog images can be served through an appropriate public asset delivery configuration, while investigation evidence must remain private.

# 26. SECURITY

Implement:

- Server-side authorization.
- Organization isolation.
- Role-based permissions.
- Input validation.
- NoSQL injection prevention.
- XSS prevention.
- CSRF protections where applicable.
- Rate limiting.
- Secure session handling.
- Secure cookies.
- File upload validation.
- SSRF prevention.
- DNS rebinding protection.
- Audit logging.
- Secret management.
- Secure error responses.

Treat all OSINT results and uploaded content as untrusted data.

Never allow a reconnaissance tool to access internal infrastructure through arbitrary URL requests.

# 27. PRIVACY AND RESPONSIBLE OSINT

The platform is intended for lawful and authorized research.

Do not implement:

- Unauthorized account access.
- Credential theft.
- Authentication bypass.
- Private data exfiltration.
- Unauthorized exploitation.
- Private mailbox access.
- Circumvention of platform restrictions.
- Unrestricted surveillance.

Use public and authorized data sources.

Respect rate limits and API terms.

Preserve source attribution and uncertainty.

# 28. API AND SERVICE ARCHITECTURE

Follow this pattern:

```text
UI
 |
 v
Server Action / Route Handler
 |
 v
Authentication
 |
 v
Authorization
 |
 v
Zod Validation
 |
 v
Service Layer
 |
 v
Repository / Provider Adapter
 |
 v
MongoDB / R2 / External API
```

Keep business logic outside React components.

Use reusable services.

Maintain consistent response structures.

Implement pagination.

Validate every mutation.

Do not expose secrets or raw database errors.

# 29. ERROR HANDLING

Use consistent error categories:

- VALIDATION_ERROR
- AUTHENTICATION_ERROR
- AUTHORIZATION_ERROR
- NOT_FOUND
- CONFLICT
- RATE_LIMITED
- PROVIDER_ERROR
- STORAGE_ERROR
- DATABASE_ERROR
- INTERNAL_ERROR

Use structured server-side logging.

Never expose secrets in logs.

Provide meaningful error messages and recovery options.

# 30. TESTING

Use Vitest and Playwright.

Test:

- Authentication.
- Email verification.
- Organization isolation.
- RBAC.
- Case management.
- Evidence upload.
- Evidence viewer.
- Chain of custody.
- Entity relationships.
- Graph generation.
- Reconnaissance adapters.
- SSRF prevention.
- AI analysis.
- Blog editor.
- Publishing workflow.
- SEO metadata.
- Sitemap generation.
- Structured data.
- Canonical URLs.
- Public page accessibility.

Run TypeScript checks, linting, relevant tests and production builds.

Never claim that a test passed unless it was actually executed.

# 31. PERFORMANCE

- Prefer React Server Components.
- Use client components only when required.
- Use dynamic imports for expensive tools.
- Optimize React Flow graphs.
- Use database indexes.
- Paginate large datasets.
- Cache appropriate public intelligence.
- Deduplicate provider requests.
- Optimize images.
- Use streaming for suitable AI responses.
- Avoid excessive JavaScript.
- Use background processing for long-running tasks.
- Avoid loading private dashboard dependencies on public pages.

# 32. ENVIRONMENT VARIABLES

Use `.env.example`.

```env
NEXT_PUBLIC_APP_URL=
NODE_ENV=

MONGODB_URI=
MONGODB_DB_NAME=osint-db

BETTER_AUTH_SECRET=
BETTER_AUTH_URL=

RESEND_API_KEY=
EMAIL_FROM=

R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_ENDPOINT=

CLOUDFLARE_ACCOUNT_ID=
CLOUDFLARE_API_TOKEN=

GROQ_API_KEY=

VIRUSTOTAL_API_KEY=
SHODAN_API_KEY=
ABUSEIPDB_API_KEY=
```

Optional provider keys must only be required when their integrations are enabled.

Never commit real credentials.

Validate environment variables.

# 33. DEVELOPMENT ROADMAP

## Phase 1: Foundation

- Application architecture.
- MongoDB.
- Better Auth.
- Email verification.
- Resend.
- Organizations.
- RBAC.
- Dashboard.
- Shared UI system.

## Phase 2: Investigation Management

- Cases.
- Evidence.
- R2.
- Evidence viewer.
- Entities.
- Sources.
- Chain of custody.

## Phase 3: OSINT Toolkit

- Tool registry.
- Domain intelligence.
- IP intelligence.
- DNS.
- RDAP/WHOIS.
- SSL/TLS.
- Website intelligence.
- Technology detection.
- Email intelligence.
- Username intelligence.
- URL intelligence.
- File and metadata analysis.
- Other tool categories.

## Phase 4: Intelligence Graph

- Relationships.
- React Flow.
- ELK.js.
- Graph layouts.
- Automatic graph generation.
- Multi-hop analysis.

## Phase 5: AI Intelligence

- Vercel AI SDK.
- Cloudflare Workers AI.
- Groq.
- Evidence summarization.
- Entity extraction.
- AI investigation assistant.
- AI relationship suggestions.
- Semantic search.

## Phase 6: Threat Intelligence

- IOCs.
- Threat feeds.
- MITRE ATT&CK.
- CVE intelligence.
- STIX/TAXII.
- MISP integration.

## Phase 7: Investigation Workflow

- Timeline.
- Tasks.
- Collaboration.
- Reports.
- PDF export.
- Audit history.

## Phase 8: WordPress-Style Publishing

- Blog database.
- Tiptap block editor.
- Media library.
- Categories.
- Tags.
- Authors.
- Drafts.
- Revisions.
- Scheduling.
- Publishing workflow.

## Phase 9: Advanced SEO

- Metadata engine.
- Dynamic sitemaps.
- Structured data.
- Tool landing pages.
- SEO editor panel.
- Internal linking.
- Redirect management.
- Search engine verification.
- Core Web Vitals.

## Phase 10: Production Hardening

- Security audit.
- Performance optimization.
- Automated testing.
- Monitoring.
- Backup and recovery.
- Deployment.
- Documentation.

# 34. AI CODING AGENT RULES

Before implementation:

1. Read this AGENTS.md.
2. Inspect the repository.
3. Inspect package.json and lockfile.
4. Understand existing architecture.
5. Inspect existing database and authentication implementations.
6. Reuse existing components.
7. Identify dependencies before modifying files.

During implementation:

- Use TypeScript.
- Use shadcn/ui.
- Use the established stack.
- Use MongoDB.
- Use Better Auth.
- Use Resend.
- Use Vercel AI SDK.
- Use modular services.
- Use Zod.
- Enforce authorization.
- Preserve existing functionality.
- Avoid unnecessary dependencies.
- Avoid fake implementations.
- Avoid hardcoded production data.
- Do not expose secrets.

After implementation:

- Run TypeScript checks.
- Run ESLint.
- Run relevant tests.
- Run production build where feasible.
- Document changed files.
- Document environment variables.
- Document incomplete functionality.
- Explain any infrastructure requirements.

# 35. DEFINITION OF DONE

A feature is complete only when:

- UI exists.
- Backend works.
- Database integration works.
- Validation exists.
- Authorization exists.
- Organization isolation works.
- Error handling exists.
- Loading states exist.
- Empty states exist.
- Tests are implemented where appropriate.
- Documentation is updated.
- No existing feature is broken.

A visually complete but nonfunctional interface is not a completed feature.

# 36. FINAL PRODUCT OBJECTIVE

OSINT Engine must become a unified OSINT research and investigation ecosystem.

It must combine:

- OSINT reconnaissance.
- Technical intelligence.
- Digital evidence.
- Entity intelligence.
- Relationship graphs.
- Threat intelligence.
- AI-assisted analysis.
- Collaborative investigations.
- Digital forensic support.
- Intelligence reporting.
- Knowledge publishing.
- Search-engine-optimized research resources.

The blogging platform must provide a genuine WordPress-inspired writing and publishing experience.

The public website must be technically optimized for search engines, with high-quality content architecture and excellent performance.

The investigation application must prioritize security, privacy, evidence integrity, source provenance and organizational isolation.

**Build a complete product, not a collection of disconnected pages.**