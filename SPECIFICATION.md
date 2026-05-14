# AI Shopping Assistant — Complete Product & Technical Specification

> **Version**: 1.0  
> **Status**: Draft for Review  
> **Target Markets**: Pakistan, emerging markets (Urdu/English, Easypaisa/JazzCash, intermittent connectivity)  
> **Current Stack**: Rust (Axum) + PostgreSQL (Supabase) + Android (Kotlin) + Claude/Local LLM  

---

## Table of Contents

1. [Executive Summary & MVP Definition](#1-executive-summary--mvp-definition)
2. [Feature Specification & Prioritized Backlog](#2-feature-specification--prioritized-backlog)
3. [User Personas & Primary Journeys](#3-user-personas--primary-journeys)
4. [UI/UX Blueprint](#4-uiux-blueprint)
5. [System Architecture](#5-system-architecture)
6. [Tech Stack Recommendations](#6-tech-stack-recommendations)
7. [API Design](#7-api-design)
8. [Data Schemas](#8-data-schemas)
9. [ML Plan](#9-ml-plan)
10. [Inventory & Real-Time Integration](#10-inventory--real-time-integration)
11. [Receipt OCR & Expense Pipeline](#11-receipt-ocr--expense-pipeline)
12. [Wallet Integration Blueprint](#12-wallet-integration-blueprint)
13. [Trust & Safety Plan](#13-trust--safety-plan)
14. [AR & Visual Search](#14-ar--visual-search)
15. [Gamification & Loyalty](#15-gamification--loyalty)
16. [Notifications & Geo-Fencing](#16-notifications--geo-fencing)
17. [Accessibility & Localization](#17-accessibility--localization)
18. [Privacy & Legal Checklist](#18-privacy--legal-checklist)
19. [Dev Roadmap](#19-dev-roadmap)
20. [Monitoring, Testing & QA](#20-monitoring-testing--qa)
21. [Conversational Intents & System Prompts](#21-conversational-intents--system-prompts)
22. [Risk Assessment & Mitigation](#22-risk-assessment--mitigation)
23. [Launch Readiness Checklist](#23-implementation-checklist-for-launch-readiness)

---

## 1. Executive Summary & MVP Definition

### Vision
An AI-powered shopping assistant combining intelligent search, budget management, local inventory discovery, and financial coaching — targeting mobile-first users in Pakistan with Urdu/English bilingual support.

### MVP Definition (Ship in 8–10 weeks)
The MVP validates three core hypotheses:
1. **Search accuracy**: Multi-modal search (text + voice) with high relevance drives engagement.
2. **Budget utility**: Users who set budgets convert at higher rates and return more frequently.
3. **Local inventory**: Showing real stock from nearby stores increases purchase completion.

**MVP Feature Set**:
- User auth (email/phone OTP, OAuth Google)
- Product search with filters (category, price range, brand)
- Voice search (Urdu/English via Whisper API)
- Product detail page with price comparison
- Basic budget creation and tracking dashboard
- Location-based nearby store inventory (manual + GPS)
- Shopping cart and checkout flow
- AI recommendation engine (hybrid: popularity + collaborative filtering)
- GPT-powered conversational Q&A on products
- PWA with offline product catalog caching
- Urdu/English UI toggle

### Success Metrics (MVP)
| Metric | Target | Measurement |
|--------|--------|-------------|
| DAU | 5,000 by week 12 | Firebase Analytics |
| Search-to-add-to-cart rate | >= 15% | Funnel tracking |
| Budget creation rate | >= 25% of registered users | In-app event |
| Nearby inventory view rate | >= 30% of sessions with location | In-app event |
| Voice search adoption | >= 10% of searches | Backend log |
| Recommendation CTR | >= 8% | Click tracking |
| 7-day retention | >= 35% | Cohort analysis |
| App load time | < 3s on 3G | Lighthouse/PWA audit |

### North Star Metrics (Post-MVP)
- **Monthly active budgeters**: Users who actively maintain at least 1 budget
- **Local discovery rate**: % of purchases influenced by nearby inventory view
- **Wallet-linked users**: % of users who connected Easypaisa/JazzCash
- **NPS**: >= 50 by end of Phase 2

---

## 2. Feature Specification & Prioritized Backlog

### P0 — MVP (Weeks 1–10)

| ID | Feature | Description | Effort |
|----|---------|-------------|--------|
| F-001 | Auth (Email/Phone OAuth) | Signup/login with email+password, Google OAuth, phone OTP via Twilio alternative | 2w |
| F-002 | Product Search (text) | Full-text search with filters (category, price range, brand, rating). PostgreSQL tsvector + Elasticsearch in v2 | 3w |
| F-003 | Product Detail Page | Images, description, price, specs, store availability, similar products | 2w |
| F-004 | Shopping Cart | Add/remove/update items, persistent cart across devices, guest cart merge on login | 2w |
| F-005 | Price Comparison | Show prices across stores for same product; highlight best price | 2w |
| F-006 | AI Recommendations | Hybrid recommender: popularity + collaborative filtering + budget-aware ranking | 3w |
| F-007 | Voice Search | Whisper API ASR to text then search; Urdu + English | 2w |
| F-008 | GPT Q&A Assistant | Claude/GPT-powered chat for product questions, comparisons, recommendations | 3w |
| F-009 | Basic Budget Management | Create monthly budget; track spending; visual dashboard (pie/bar charts) | 2w |
| F-010 | Location-Based Nearby Stores | GPS + manual location entry; show stores with product inventory | 3w |
| F-011 | PWA Shell | Service worker, offline product cache, manifest, install prompt | 2w |
| F-012 | Urdu/English UI | i18n with lit-localize or i18next; full RTL support | 2w |
| F-013 | Dark Mode | System-preference detection + manual toggle | 1w |
| F-014 | Search Filters | Category, price range, brand, store type, availability (in-stock only) | 2w |

### P1 — Phase 1 (Weeks 11–20)

| ID | Feature | Description | Effort |
|----|---------|-------------|--------|
| F-101 | Receipt Scanning (OCR) | Camera capture to OCR to item extraction to auto-categorize to budget update | 4w |
| F-102 | Wallet Sync (Easypaisa/JazzCash) | OAuth token exchange; read-only balance and transaction history | 4w |
| F-103 | AR Product Previews | WebXR/model-viewer for 3D product previews in camera | 4w |
| F-104 | Visual Search | Upload/take photo to CLIP embeddings to visually similar products | 4w |
| F-105 | Smart Notifications | Price drop alerts, restock alerts, budget limit warnings, geo-fenced offers | 3w |
| F-106 | Verified Seller Profiles | Trust scores, badges, seller ratings, scam detection | 3w |
| F-107 | Budget Alerts | Push notification when approaching limit; weekly spending summary | 2w |
| F-108 | Order History & Tracking | Past orders, status tracking, reorder capability | 2w |
| F-109 | User Reviews & Ratings | Review + photo upload; helpfulness voting | 2w |
| F-110 | Referral Program | Share referral code; both parties get discount on next purchase | 2w |

### P2 — Phase 2 (Weeks 21–36)

| ID | Feature | Description | Effort |
|----|---------|-------------|--------|
| F-201 | Financial Coaching | Personalized tips based on spending patterns; savings goals | 4w |
| F-202 | Predictive Buying Advice | Best time to buy predictions using price trend ML models | 4w |
| F-203 | Group Shopping | Shared carts, split bill, collaborative purchasing | 4w |
| F-204 | Gamified Loyalty Program | Points, badges, levels, weekly challenges, leaderboards | 4w |
| F-205 | Anomaly Detection | Unusual spending patterns flagged; possible fraud alerts | 3w |
| F-206 | Eco-Friendly Suggestions | Carbon footprint estimates; eco-friendly product badges | 3w |
| F-207 | Local Community Insights | Trending products in area; popular local stores; user tips | 3w |
| F-208 | Route Optimization | Multi-store route planning for in-store pickup | 3w |
| F-209 | Expense Analytics Dashboard | Advanced charts, export CSV, merchant analysis | 3w |
| F-210 | Multi-language Expansion | Pashto, Sindhi, Punjabi UI support | 4w |

---

## 3. User Personas & Primary Journeys

### Personas

| Persona | Demographics | Goals | Pain Points |
|---------|-------------|-------|-------------|
| **Aisha** - Budget-Conscious Shopper | 28, Lahore, teacher, monthly budget PKR 40k | Stick to budget, find best deals, avoid overspending | Loses track of spending; impulse buys |
| **Bilal** - Tech-Savvy Professional | 32, Karachi, software engineer, income PKR 200k+ | Save time; find products instantly; wants AR previews | Hates slow apps; wants voice search |
| **Fatima** - Small Business Owner | 40, Islamabad, boutique owner | Bulk buying; find wholesale prices; track business expenses | Mixes personal and business; needs receipt tracking |
| **Ahmed** - Value Seeker | 24, Multan, student, limited data plan | Find cheapest price; offline-first; Urdu-only interface | Expensive data; poor English skills |
| **Nadia** - Parent | 35, Rawalpindi, homemaker | Manage household budget; find nearby stores with baby products in stock | Multiple trips to find stock; overspending on groceries |

### Primary User Journeys

#### Journey 1: Voice Search + Budget-Conscious Purchase (Aisha)

```
1. Aisha opens app -> PWA loads in < 2s (cached)
2. Taps mic icon -> says "mujhay achhay jootay chahiye 2000 rupay mein" (I need good shoes in 2000 rupees)
3. Whisper transcribes -> ASR confidence 0.92 -> Search query: "shoes" + filters: max_price=2000
4. Results show 12 products sorted by relevance + budget match score
5. She taps one -> Product detail shows: price, local store availability, similar items
6. Nearby store "Shoes World Lahore" has it in stock for 1800 PKR
7. She adds to cart -> budget dashboard shows remaining: 2000/40000 used
8. Checks out -> notification: "You saved 200 PKR vs. average price!"
```

#### Journey 2: Receipt Scanning + Budget Sync (Nadia)

```
1. Nadia buys groceries from "General Store RWP" for 3,200 PKR
2. Opens app -> taps "Scan Receipt" -> captures photo
3. OCR extracts items: milk (180), bread (120), diapers (1,200), vegetables (700), snacks (500), tax (500)
4. Auto-categorization: Groceries=2700, Baby=1200 -> updates monthly budget
5. Detects: "Diaper spending is 30% above average this month"
6. Shows notification: "Would you like to set a diaper budget alert?"
7. Budget dashboard updates with new spending
```

#### Journey 3: Local Inventory + In-Store Pickup (Bilal)

```
1. Bilal searches for "Sony WH-1000XM5" via text
2. Results show online price: 55,000 PKR; nearby store "Audio Hub Karachi": 52,000 PKR (in stock)
3. Taps "Check Nearby Stores" -> Map view shows 3 stores within 5km
4. Selects Audio Hub Karachi -> Product available, 3 units in stock
5. Taps "Reserve & Pickup" -> Payment via JazzCash (52,000 PKR)
6. Confirmation: "Ready for pickup at Audio Hub Karachi, 2:00 PM today"
7. Route guidance via Mapbox
```

#### Journey 4: Budget Planning + Financial Coaching (Fatima)

```
1. Fatima opens budget dashboard -> sees current month: 45,000/80,000 spent
2. Taps "Create Budget" -> Category-based: Inventory (30k), Shipping (20k), Marketing (15k), Misc (15k)
3. Gets AI tip: "Your shipping costs are 15% above last month. Consider negotiating with courier partners."
4. Taps "Sync Wallet" -> OAuth consent for Easypaisa business account
5. Real-time balance shown: PKR 125,000 available
6. AI recommendation: "Based on your patterns, you can safely spend 35k more this month"
```

#### Journey 5: AR Preview + Group Shopping (Nadia + Friends)

```
1. Nadia looking at a sofa set: PKR 45,000
2. Taps "View in my room" -> AR camera opens -> 3D sofa model rendered in her living room
3. Adjusts position, color -> Satisfied with Royal Blue
4. Taps "Share with friends" -> Creates group shopping cart
5. Friends join -> chat about color, size
6. Split bill: Nadia (50%), Friend1 (30%), Friend2 (20%)
7. Bulk discount applied: 5% group discount -> saves 2,250 PKR
```

---

## 4. UI/UX Blueprint

### Screen List

| Screen ID | Screen Name | MVP | Phase 1 | Phase 2 |
|-----------|-------------|-----|---------|---------|
| SC-01 | Splash / Onboarding | Y | | |
| SC-02 | Auth (Login/Signup) | Y | | |
| SC-03 | Home Feed | Y | | |
| SC-04 | Search Results | Y | | |
| SC-05 | Product Detail | Y | | |
| SC-06 | Cart | Y | | |
| SC-07 | Checkout | Y | | |
| SC-08 | Budget Dashboard | Y | | |
| SC-09 | Budget Create/Edit | Y | | |
| SC-10 | Profile / Settings | Y | | |
| SC-11 | Voice Search Overlay | Y | | |
| SC-12 | Chat Assistant | Y | | |
| SC-13 | Nearby Store Map | | Y | |
| SC-14 | Receipt Scanner | | Y | |
| SC-15 | AR Preview | | Y | |
| SC-16 | Visual Search Camera | | Y | |
| SC-17 | Store Detail | | Y | |
| SC-18 | Order History | | Y | |
| SC-19 | Wallet Connect | | Y | |
| SC-20 | Notifications Center | | Y | |
| SC-21 | Seller Profile | | Y | |
| SC-22 | Expense Analytics | | | Y |
| SC-23 | Group Shopping | | | Y |
| SC-24 | Loyalty / Gamification | | | Y |
| SC-25 | Financial Coaching | | | Y |
| SC-26 | Route Planner | | | Y |
| SC-27 | Community Insights | | | Y |

### Wireframe Descriptions

**SC-01: Splash / Onboarding (MVP)**  
Full-screen brand illustration + tagline in Urdu. 3 swipeable cards: (1) Search Anything (2) Stay on Budget (3) Discover Nearby. CTAs: "Sign Up" (primary), "Log In" (secondary), "Skip" (tertiary, bottom). Language toggle top-right corner.

**SC-03: Home Feed (MVP)**  
Top: Search bar + mic icon + language toggle. Horizontal chip categories. Sections: "Recommended for you" (horizontal scroll, 8 products), "Best Deals Nearby" (with distance badges), "Budget Summary" (mini ring chart), "Popular in Your Area". Bottom nav: Home | Search | Budget | Cart | Profile.

**SC-04: Search Results (MVP)**  
Persistent search bar. Collapsible filter drawer: Category, Price Range (slider), Brand (multi-select), Availability (toggle), Store Type. Cards with image, title, price, store badge, savings %, distance. Sort: Relevance | Price Low-High | Price High-Low | Distance | Rating. Empty state with suggestions. Skeleton shimmer loading.

**SC-05: Product Detail (MVP)**  
Hero image gallery swipeable. Title, price, original price + discount %. Price comparison table: Store | Price | In Stock | Delivery ETA. "Check Nearby Stores" button. Specs accordion. AI summary section. CTA: Add to Cart + Buy Now. Bottom sheet for size/color. Share button via WhatsApp.

**SC-08: Budget Dashboard (MVP)**  
Month selector. Ring chart (Spent / Remaining). Category breakdown horizontal bars. Budget cards with progress bars. AI insight text. "Create New Budget" FAB. Quick stats: avg daily spend, projected month-end, comparison to last month.

**SC-09: Budget Create/Edit (MVP)**  
Form: name, category dropdown, amount (PKR), recurring type. AI suggestion chip. Category allocation sliders. Validation: total must not exceed income if wallet synced.

**SC-13: Nearby Store Map (Phase 1)**  
Full-screen Mapbox map with pins showing product availability and price badges. Search bar. Bottom sheet list view sorted by distance. Store rows: name, distance, price, stock count. Privacy toggle: precise vs approximate location.

**SC-15: AR Preview (Phase 1)**  
Camera viewfinder. 3D model overlay loaded from GLB. Pinch to scale, drag to rotate. Color selector swatches. Size guide overlay. CTA: Add to Cart / Share AR View. Fallback: 360-degree image rotator if WebXR unsupported.

**SC-12: Chat Assistant (MVP)**  
Full-screen chat with message bubbles. Input bar: text field + mic button + gallery button. Suggested prompt chips. Typing indicator. Product cards rendered inline within chat. Language toggle in-chat. Disclaimer about AI accuracy.

---

## 5. System Architecture

### Layer Diagram (Textual)

```
                        CLIENT LAYER
  +----------+  +----------+  +----------+  +------------------+
  | PWA      |  | Android  |  | iOS      |  | Admin Web (React)|
  | (Lit/TS) |  | (Kotlin) |  | (Swift)  |  |                  |
  +----+-----+  +----+-----+  +----+-----+  +--------+---------+
       |             |             |                 |
       +-------------+-------------+-----------------+
                     HTTPS / WebSocket
+==============================================================+
|                     API GATEWAY LAYER                         |
|  Kong / NGINX + Cloudflare / AWS CloudFront                   |
|  Rate limiting | Auth/JWT validation | Request routing        |
|  SSL termination | Request logging | WAF                      |
+========================+=====================================+
                         |
                   MICROSERVICES LAYER
+----------+ +----------+ +----------+ +----------+ +---------+
| Auth     | | Product  | | Cart/    | | Search   | | AI/     |
| Service  | | Catalog  | | Order    | | Service  | | ML      |
| (Rust)   | | (Rust)   | | (Rust)   | | (Rust/Go)| | (Python)|
+----------+ +----------+ +----------+ +----------+ +---------+
| Budget   | | Receipt  | | Location | | Notif    | | Wallet  |
| Service  | | OCR      | | /Inv     | | Service  | | Gateway |
| (Rust)   | | (Python) | | (Rust)   | | (Node)   | | (Rust)  |
+----------+ +----------+ +----------+ +----------+ +---------+
                         |
+=======================+======================================+
|                    DATA / INFRA LAYER                          |
+----------+ +--------+ +----------+ +--------+ +--------------+
|Postgres  | |Redis   | |Elastic   | |Milvus  | |Object Store  |
|(Supabase)| |Cache   | |search    | |(Vector)| |(S3/MinIO)    |
+----------+ +--------+ +----------+ +--------+ +--------------+
|Kafka/    | |Celery/ | |Prometheus| |Grafana | |Docker/K8s    |
|NATS      | |Temporal| |+Metrics  | |+Dash   | |(EKS/GKE)     |
+----------+ +--------+ +----------+ +--------+ +--------------+
```

### Component Responsibilities

| Component | Responsibility | Language | DB |
|-----------|---------------|----------|-----|
| **Auth Service** | User registration, login, OAuth (Google, phone OTP), JWT issuance, role/perm management | Rust (Axum) | PostgreSQL |
| **Product Catalog** | CRUD for products, categories, brands; images; pricing; specs | Rust (Axum) | PostgreSQL + Elasticsearch |
| **Cart/Order Service** | Cart CRUD, checkout flow, order creation, inventory reservation | Rust (Axum) | PostgreSQL + Redis |
| **Search Service** | Full-text search, faceted filters, vector similarity (Milvus backend), query expansion | Rust/Go | Elasticsearch + Milvus |
| **AI/ML Service** | Recommender inference, price prediction, NLP (CLIP, Whisper client), fraud scoring | Python (FastAPI) | PostgreSQL + Redis |
| **Budget Service** | Budget CRUD, spend tracking, allocation algorithm, alert generation | Rust (Axum) | PostgreSQL |
| **Receipt OCR** | Image preprocessing, OCR (Tesseract/Google Vision), NER post-processing, categorization | Python (FastAPI) | PostgreSQL + S3 |
| **Location/Inventory** | Store CRUD, inventory sync, geospatial queries, geo-fencing | Rust (Axum) | PostgreSQL (PostGIS) |
| **Notification Service** | Push (FCM/APNS), in-app, email, SMS; template engine; priority queuing | Node (Express) | Redis + PostgreSQL |
| **Wallet Gateway** | OAuth token exchange (Easypaisa/JazzCash), balance polling, transaction sync | Rust (Axum) | PostgreSQL (encrypted) |
| **Chat Service** | WebSocket session management, GPT/Claude proxy, history persistence, prompt engineering | Python (FastAPI) | PostgreSQL + Redis |
| **Admin/Backoffice** | Product management, seller verification, review moderation, analytics dashboard | React + Node | PostgreSQL |
| **Async Worker** | OCR processing, receipt categorization, notification dispatch, ML batch inference | Python (Celery/Temporal) | Redis + PostgreSQL |

### Event-Driven Flows (Kafka/NATS Topics)

| Topic | Producer | Consumers | Purpose |
|-------|----------|-----------|---------|
| `user.registered` | Auth Service | Notif, Budget, ML | Welcome email, default budget setup, cold-start recommendations |
| `product.created` | Product Catalog | Search, ML, Inventory | Index product, generate embeddings, update supplier |
| `order.placed` | Cart/Order | Inventory, Budget, Notif, ML, Wallet | Reserve stock, update budget, send receipt, train recommender |
| `budget.limit.reached` | Budget Service | Notif | Push alert |
| `receipt.processed` | Receipt OCR | Budget, ML | Update spending, improve categorization model |
| `inventory.updated` | Inventory Service | Search, Notif | Update store stock, trigger restock alerts |
| `wallet.synced` | Wallet Gateway | Budget, ML | Update available balance for budget recommendations |
| `user.location.updated` | Location Service | Notif, ML, Inventory | Geo-fence evaluation, location-based recommendations |

---

## 6. Tech Stack Recommendations

### Frontend

| Concern | Recommendation | Alternatives | Rationale |
|---------|---------------|--------------|-----------|
| PWA Framework | **Lit** (TypeScript) or **Preact** | React, Vue, Svelte | Lit is lightweight (~5KB), native Web Components, excellent for PWA |
| State Management | **Zustand** | Redux, MobX, Pinia | Minimal boilerplate, works with Lit/Preact, devtools support |
| UI Components | **Shoelace** (Web Components) | Material UI, Chakra, Tailwind UI | Works with any framework, accessible, RTL support |
| Styling | **Tailwind CSS** | CSS Modules, Styled Components | Utility-first, RTL-friendly (rtl-tailwind), small bundles |
| Maps | **Mapbox GL JS** | Google Maps, Leaflet | Better customization, region-specific pricing, offline vector tiles |
| 3D/AR | **model-viewer** + **Three.js** | Unity WebGL, A-Frame | Web-native, works in PWA, no Unity license needed |
| i18n | **Lit-localize** or **i18next** | FormatJS, Lingui | ICU message format, runtime loading, TypeScript types |
| PWA Tools | **Workbox** | SW-Toolbox, custom | Google-maintained, precaching, runtime caching strategies |
| Charts | **Chart.js** + **D3.js** (advanced) | ApexCharts, ECharts | Good balance of size vs. capability |
| Tests | **Playwright** (e2e) + **Vitest** (unit) | Cypress, Jest | Fast, modern, good DX |

### Backend

| Concern | Recommendation | Alternatives | Rationale |
|---------|---------------|--------------|-----------|
| Core Backend | **Rust** (Axum 0.7+) | Go (Gin), Python (FastAPI), Node | Existing stack; excellent perf for high-concurrency search/cart |
| ML/Inference | **Python** (FastAPI) | Rust (burn/tract) | Vast ecosystem for ML (transformers, torch, sklearn) |
| Async Workers | **Temporal** | Celery + Redis, RabbitMQ | Durable execution, retries, visibility |
| API Gateway | **Kong** (OSS) or **Cloudflare** | NGINX + Lua, AWS API Gateway | Plugin ecosystem (auth, rate-limit, logging) |
| LLM Integration | **Anthropic Claude** (primary) + **OpenAI GPT-4o** (fallback) | Local LLM via Candle (existing) | Claude: lower cost, strong Urdu, safety features |
| Embeddings | **Voyage AI** (Urdu-optimized) or **OpenAI text-embedding-3** | sentence-transformers (on-prem) | Voyage has multilingual strength |
| ORM | **SQLx** (existing) | Diesel, SeaORM | Already in project; compile-time checked, async |
| Auth | **OAuth2** (oxide-auth) + **JWT** (jsonwebtoken) | Supabase Auth, Firebase Auth | Self-hosted, no vendor lock-in |

### Databases & Caching

| Concern | Recommendation | Alternatives | Rationale |
|---------|---------------|--------------|-----------|
| Primary DB | **Supabase (PostgreSQL 15+)** | CockroachDB, PlanetScale | PostGIS for location, pgvector for embeddings, Row-Level Security |
| Full-text Search | **Elasticsearch 8.x** | Meilisearch, Typesense, PostgreSQL tsvector | Faceted search, relevance tuning, aggregations |
| Vector DB | **Milvus** (self-hosted) or **Pinecone** (managed) | Qdrant, Weaviate, pgvector | Milvus: scalable, GPU-accelerated; Pinecone: managed |
| Cache | **Redis 7** (ValKey) | Dragonfly, KeyDB | Session store, rate limiting, short-lived cache, pub/sub |
| Object Storage | **MinIO** (self-hosted) or **AWS S3** | Cloudflare R2, GCS | R2: no egress fees; MinIO: on-prem, S3-compatible |
| Message Queue | **NATS** (JetStream) | Kafka, RabbitMQ, Redis Streams | Lightweight, high throughput, at-least-once delivery |
| Time-series | **TimescaleDB** (PostgreSQL extension) | InfluxDB, Prometheus | Leverages existing PostgreSQL |

### ML Infrastructure

| Concern | Recommendation | Alternatives | Rationale |
|---------|---------------|--------------|-----------|
| Model Training | **PyTorch 2.x** (+ Lightning) | TensorFlow, JAX | Industry standard for NLP/CV; fine-tune HF models |
| GPU Compute | **AWS SageMaker** / **GCP Vertex AI** | Lambda Labs, Paperspace | Managed training, auto-scaling inference endpoints |
| Model Serving | **BentoML** or **MLflow** + **KServe** | TorchServe, Triton Inference Server | BentoML: Python-first, container-optimized |
| Feature Store | **Feast** (OSS) | Tecton (managed) | Offline/online feature serving, time-travel for training |
| Experiment Tracking | **MLflow** | Weights and Biases, Neptune | Self-hosted, no per-seat cost |
| Vector Store | **Milvus 2.x** (via PyMilvus) | FAISS (on-device), Pinecone | Milvus: hybrid search (dense + sparse), multi-tenancy |

### DevOps & Observability

| Concern | Recommendation | Rationale |
|---------|---------------|-----------|
| Containerization | **Docker** + **BuildKit** | Standard, cache optimizations |
| Orchestration | **AWS EKS** (Kubernetes) | K8s for microservices; EKS for AWS integration |
| CI/CD | **GitHub Actions** | Already in GitHub; matrix builds for Rust + Python |
| IaC | **Terraform** (OpenTofu) | State management, multi-cloud |
| Metrics | **Prometheus** + **Grafana** | Open source, mature ecosystem |
| Logging | **Grafana Loki** | Lightweight, cheap, native Grafana integration |
| Tracing | **OpenTelemetry** + **Jaeger** | Vendor-neutral, W3C trace context |
| Alerting | **Alertmanager** + **PagerDuty** | Integrated with Prometheus |
| Feature Flags | **Flagsmith** (self-hosted) | Open source, targeting rules, gradual rollouts |

### Security

| Concern | Recommendation | Details |
|---------|---------------|---------|
| Auth Protocol | **OAuth 2.0** + **OpenID Connect** | PKCE for mobile/SPA; refresh tokens with rotation |
| JWT | RS256 with 15-min access + 7-day refresh | Stored in httpOnly cookie for web; Keychain for mobile |
| Encryption at Rest | **AES-256-GCM** | Wallet tokens, PII; key in AWS KMS |
| Encryption in Transit | **TLS 1.3** | Full-chain; HSTS preload |
| Secrets Management | **AWS Secrets Manager** / **HashiCorp Vault** | Rotation, audit logging |
| WAF | **Cloudflare WAF** | Rate limiting, SQL injection, XSS, bot detection |
| Pen Testing | **Quarterly** by external firm | OWASP Top 10, business logic, API security |

---

## 7. API Design

### Base URL: `https://api.shopai.com/v1`

### 7.1 POST /auth/signup

**Request:**
```json
{
  "email": "aisha.khan@example.com",
  "phone": "+923001234567",
  "password": "$ecurePass123!",
  "name": "Aisha Khan",
  "preferred_language": "ur",
  "consents": {
    "terms_of_service": true,
    "privacy_policy": true,
    "wallet_sync": false,
    "location_sharing": true
  }
}
```

**Response (201):**
```json
{
  "user_id": "usr_2aF3k9qL",
  "access_token": "eyJhbGciOiJSUzI1NiIs...",
  "refresh_token": "rT_8xM2pQz...",
  "expires_in": 900,
  "user": {
    "name": "Aisha Khan",
    "preferred_language": "ur",
    "created_at": "2026-05-11T10:30:00Z"
  }
}
```

### 7.2 POST /auth/login

**Request:**
```json
{
  "email": "aisha.khan@example.com",
  "password": "$ecurePass123!"
}
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIs...",
  "refresh_token": "rT_8xM2pQz...",
  "expires_in": 900,
  "user": {
    "id": "usr_2aF3k9qL",
    "name": "Aisha Khan",
    "preferred_language": "ur"
  }
}
```

### 7.3 GET /search

**Request:**
```
GET /v1/search?q=shoes&max_price=2000&category=footwear&lat=31.5204&lng=74.3587&radius_km=10&sort=relevance&page=1&limit=20
```

**Response (200):**
```json
{
  "query": {
    "original": "shoes",
    "translated_en": "shoes"
  },
  "total_results": 142,
  "page": 1,
  "limit": 20,
  "results": [
    {
      "product_id": "prd_8xK3mN2p",
      "title": "Bata Casual Sneakers - Men's",
      "title_ur": "Bata Casual Sneakers - Men's",
      "description": "Comfortable mesh sneakers, lightweight sole",
      "images": ["https://cdn.shopai.com/products/prd_8xK3mN2p/thumb-1.webp"],
      "price": { "min": 1799, "max": 2499, "currency": "PKR" },
      "price_comparison": [
        {
          "store_id": "str_1aB2cD3e",
          "store_name": "Bata Official Store",
          "store_type": "online",
          "price": 1799,
          "in_stock": true,
          "delivery_eta": "2-3 days"
        },
        {
          "store_id": "str_4fG5hI6j",
          "store_name": "Shoes World Lahore",
          "store_type": "physical",
          "price": 1899,
          "in_stock": true,
          "distance_km": 2.3,
          "stock_count": 12
        }
      ],
      "rating": 4.3,
      "review_count": 127,
      "category": "footwear",
      "tags": ["casual", "sneakers", "men", "sale"]
    }
  ],
  "facets": {
    "categories": [
      {"value": "footwear", "count": 142},
      {"value": "sports-shoes", "count": 48}
    ],
    "price_ranges": [
      {"min": 0, "max": 1000, "count": 12},
      {"min": 1000, "max": 2000, "count": 89}
    ],
    "brands": [
      {"value": "Bata", "count": 35},
      {"value": "Service", "count": 28}
    ],
    "store_types": [
      {"value": "online", "count": 98},
      {"value": "physical", "count": 82}
    ]
  },
  "search_metadata": {
    "latency_ms": 245,
    "result_source": "elasticsearch+vector",
    "spell_correction": null
  }
}
```

### 7.4 POST /recommendations

**Request:**
```json
{
  "user_id": "usr_2aF3k9qL",
  "context": {
    "page": "home_feed",
    "device": "mobile",
    "location": {"lat": 31.5204, "lng": 74.3587},
    "time_of_day": "evening",
    "budget_remaining": 15000,
    "recent_searches": ["shoes", "baby diapers", "phone"],
    "session_id": "sess_kL9xM2nQ"
  },
  "count": 10
}
```

**Response (200):**
```json
{
  "recommendations": [
    {
      "product_id": "prd_8xK3mN2p",
      "title": "Bata Casual Sneakers",
      "price": 1799,
      "store_name": "Bata Official Store",
      "score": 0.92,
      "reason": "Matches your budget and recent interest in shoes",
      "reason_ur": "Ap kay budget aur jooton mein haliya dilchaspi say mutabiq rakhta hai",
      "image_url": "https://cdn.shopai.com/products/prd_8xK3mN2p/thumb-1.webp"
    }
  ],
  "metadata": {
    "strategy": "hybrid_v2",
    "personalization_score": 0.87,
    "diversity_score": 0.65,
    "latency_ms": 180
  }
}
```

### 7.5 POST /chat (WebSocket upgrade)

**Request:**
```json
{
  "user_id": "usr_2aF3k9qL",
  "session_id": "sess_kL9xM2nQ",
  "message": "mujhay phone chahiye 30 hazaar mein, acha camera wala",
  "language": "ur",
  "context": {
    "budget_remaining": 15000,
    "recent_products_viewed": ["prd_abc", "prd_def"],
    "location": {"lat": 31.5204, "lng": 74.3587}
  }
}
```

**Response (streamed tokens, SSE):**
```json
{
  "type": "token",
  "data": { "text": "Ap", "session_id": "sess_kL9xM2nQ" }
}
```

**Final response:**
```json
{
  "type": "final",
  "data": {
    "text": "Ap ko 30 hazaar mein kuch achhay phone miltay hain. Xiaomi Redmi Note 13 Pro (28,999) aur Samsung Galaxy A15 (29,500) behtareen camera walay hain. Kiya app in ki tafseel dekhna chahain gay?",
    "language": "ur",
    "products": [
      {
        "product_id": "prd_xiaomi",
        "title": "Xiaomi Redmi Note 13 Pro",
        "price": 28999,
        "image_url": "https://cdn.shopai.com/products/prd_xiaomi/thumb.webp",
        "reason": "Best camera in this range, 200MP sensor"
      },
      {
        "product_id": "prd_samsung",
        "title": "Samsung Galaxy A15",
        "price": 29500,
        "image_url": "https://cdn.shopai.com/products/prd_samsung/thumb.webp",
        "reason": "Great AMOLED display, reliable brand"
      }
    ],
    "suggested_questions": [
      "Kiya ye 4G support kartay hain?",
      "Do they have good battery life?",
      "In mein say konsa behtar camera hai?",
      "Kiya qareebi store par mil saktay hain?"
    ]
  }
}
```

### 7.6 GET /inventory/nearby

**Request:**
```
GET /v1/inventory/nearby?product_id=prd_8xK3mN2p&lat=31.5204&lng=74.3587&radius_km=10&precision=approximate
```

**Response (200):**
```json
{
  "product_id": "prd_8xK3mN2p",
  "product_name": "Bata Casual Sneakers",
  "stores": [
    {
      "store_id": "str_4fG5hI6j",
      "store_name": "Shoes World Lahore",
      "store_type": "physical",
      "trust_score": 4.5,
      "address": "23 Main Boulevard, Gulberg, Lahore",
      "distance_km": 2.3,
      "price": 1899,
      "currency": "PKR",
      "in_stock": true,
      "stock_count": 12,
      "last_verified": "2026-05-11T09:15:00Z",
      "opening_hours": {
        "today": "10:00-22:00",
        "weekend_hours": "11:00-23:00"
      }
    }
  ],
  "location_permission": "approximate",
  "note": "Location shown is approximate +-500m"
}
```

### 7.7 POST /receipt/upload

**Request (multipart/form-data):**
```
POST /v1/receipt/upload
Content-Type: multipart/form-data
image: <binary JPEG/PNG>
user_id: usr_2aF3k9qL
store_name: General Store RWP
```

**Response (202):**
```json
{
  "receipt_id": "rcpt_9xK4mN3p",
  "status": "processing",
  "estimated_completion_ms": 2500
}
```

**Polling result at GET /receipt/{id}/status:**
```json
{
  "receipt_id": "rcpt_9xK4mN3p",
  "status": "completed",
  "store_name": "General Store RWP",
  "total_amount": 3200.00,
  "currency": "PKR",
  "date": "2026-05-11",
  "items": [
    {"name": "Milk 1L", "quantity": 2, "unit_price": 90, "total": 180, "category": "groceries"},
    {"name": "Bread", "quantity": 1, "unit_price": 120, "total": 120, "category": "groceries"},
    {"name": "Diapers (Small)", "quantity": 1, "unit_price": 1200, "total": 1200, "category": "baby"},
    {"name": "Mixed Vegetables", "quantity": 1, "unit_price": 700, "total": 700, "category": "groceries"}
  ],
  "tax": 500,
  "categorized_totals": {
    "groceries": 2700.00,
    "baby": 1200.00
  },
  "ocr_confidence": 0.87,
  "suggested_budget_updates": {
    "budget_id": "bgt_7wJ2kL5m",
    "category": "groceries",
    "spent_addition": 2700.00,
    "new_total_spent": 14700.00,
    "budget_limit": 18000.00,
    "remaining": 3300.00
  }
}
```

### 7.8 POST /wallet/sync

**Request:**
```json
{
  "user_id": "usr_2aF3k9qL",
  "provider": "easypaisa",
  "authorization_code": "auth_code_from_oauth_flow",
  "consent_token": "consent_8xM2nQ9k",
  "scopes": ["balance:read", "transactions:read"]
}
```

**Response (200):**
```json
{
  "status": "linked",
  "provider": "easypaisa",
  "account": {
    "masked_identifier": "****1234",
    "type": "mobile_account",
    "balance": 45000.00,
    "currency": "PKR",
    "balance_updated_at": "2026-05-11T10:30:00Z"
  },
  "sync_frequency": "every_30_minutes",
  "next_sync_at": "2026-05-11T11:00:00Z",
  "security": {
    "token_expires_at": "2026-06-10T10:30:00Z",
    "encryption": "AES-256-GCM",
    "data_access": "read_only"
  }
}
```

### 7.9 POST /user/budget

**Request:**
```json
{
  "user_id": "usr_2aF3k9qL",
  "name": "Monthly Household Budget",
  "currency": "PKR",
  "period": {
    "type": "monthly",
    "start_date": "2026-05-01",
    "end_date": "2026-05-31"
  },
  "categories": [
    {"name": "groceries", "limit": 18000},
    {"name": "dining", "limit": 5000},
    {"name": "utilities", "limit": 12000},
    {"name": "entertainment", "limit": 3000},
    {"name": "misc", "limit": 2000}
  ],
  "total_limit": 40000,
  "notify_at_percentages": [50, 75, 90, 100]
}
```

**Response (201):**
```json
{
  "budget_id": "bgt_7wJ2kL5m",
  "user_id": "usr_2aF3k9qL",
  "name": "Monthly Household Budget",
  "status": "active",
  "total_limit": 40000,
  "total_spent": 0,
  "total_remaining": 40000,
  "spend_rate": 0,
  "projected_end_amount": 40000,
  "ai_advice": "This budget looks balanced. Based on your history, you might want to allocate a bit more to groceries (avg spend PKR 15,500).",
  "categories": [
    {
      "name": "groceries",
      "limit": 18000,
      "spent": 0,
      "remaining": 18000,
      "percent_used": 0,
      "projected": 15500,
      "status": "on_track"
    }
  ],
  "created_at": "2026-05-11T10:35:00Z"
}
```

### 7.10 POST /search/voice

**Request (multipart):**
```
POST /v1/search/voice
Content-Type: multipart/form-data
audio: <binary audio blob>
language: ur
user_id: usr_2aF3k9qL
```

**Response (200):**
```json
{
  "transcript": "mujhay achhay jootay chahiye 2000 rupay mein",
  "transcript_en": "I need good shoes in 2000 rupees",
  "confidence": 0.92,
  "language_detected": "ur",
  "search_results": {
    "query": "shoes",
    "filters": {"max_price": 2000},
    "total_results": 89,
    "results": []
  }
}
```

### WebSocket Endpoints

| Endpoint | Direction | Purpose |
|----------|-----------|---------|
| `wss://api.shopai.com/v1/ws/chat` | Bidirectional | Real-time chat with GPT assistant |
| `wss://api.shopai.com/v1/ws/inventory/{store_id}` | Server to Client | Live inventory updates for store |
| `wss://api.shopai.com/v1/ws/notifications/{user_id}` | Server to Client | Real-time push notifications |

---

## 8. Data Schemas (JSON Schema)

### 8.1 User

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "User",
  "type": "object",
  "properties": {
    "user_id": {"type": "string", "pattern": "^usr_[a-zA-Z0-9]{8}$"},
    "email": {"type": "string", "format": "email"},
    "phone": {"type": "string", "pattern": "^\\+92[0-9]{10}$"},
    "password_hash": {"type": "string"},
    "name": {"type": "string", "minLength": 1, "maxLength": 100},
    "preferred_language": {"type": "string", "enum": ["ur", "en"]},
    "role": {"type": "string", "enum": ["user", "seller", "admin"], "default": "user"},
    "consents": {
      "type": "object",
      "properties": {
        "terms_of_service": {"type": "boolean"},
        "privacy_policy": {"type": "boolean"},
        "wallet_sync": {"type": "boolean", "default": false},
        "location_sharing": {"type": "string", "enum": ["precise", "approximate", "none"], "default": "none"},
        "marketing": {"type": "boolean", "default": false},
        "data_for_ml": {"type": "boolean", "default": false}
      }
    },
    "profile": {
      "type": "object",
      "properties": {
        "avatar_url": {"type": "string", "format": "uri"},
        "city": {"type": "string"},
        "bio": {"type": "string", "maxLength": 500}
      }
    },
    "trust_score": {"type": "number", "minimum": 0, "maximum": 5},
    "created_at": {"type": "string", "format": "date-time"},
    "updated_at": {"type": "string", "format": "date-time"},
    "last_login_at": {"type": "string", "format": "date-time"},
    "is_verified": {"type": "boolean", "default": false}
  },
  "required": ["user_id", "email", "name", "created_at"]
}
```

### 8.2 Product

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "Product",
  "type": "object",
  "properties": {
    "product_id": {"type": "string", "pattern": "^prd_[a-zA-Z0-9]{8}$"},
    "sku": {"type": "string"},
    "barcode": {"type": "string"},
    "title": {"type": "string", "minLength": 1, "maxLength": 200},
    "title_ur": {"type": "string"},
    "description": {"type": "string", "maxLength": 2000},
    "description_ur": {"type": "string"},
    "category": {"type": "string"},
    "category_hierarchy": {"type": "array", "items": {"type": "string"}},
    "brand": {"type": "string"},
    "images": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "url": {"type": "string", "format": "uri"},
          "alt_text": {"type": "string"},
          "is_primary": {"type": "boolean"}
        }
      }
    },
    "attributes": {"type": "object", "additionalProperties": {"type": "string"}},
    "prices": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "store_id": {"type": "string"},
          "price": {"type": "number", "minimum": 0},
          "original_price": {"type": "number"},
          "currency": {"type": "string", "default": "PKR"},
          "in_stock": {"type": "boolean"},
          "stock_count": {"type": "integer"},
          "delivery_fee": {"type": "number"},
          "delivery_eta": {"type": "string"}
        }
      }
    },
    "rating": {"type": "number", "minimum": 0, "maximum": 5},
    "review_count": {"type": "integer", "minimum": 0},
    "embedding": {"type": "array", "items": {"type": "number"}},
    "tags": {"type": "array", "items": {"type": "string"}},
    "eco_score": {"type": "number", "minimum": 0, "maximum": 100},
    "status": {"type": "string", "enum": ["active", "inactive", "discontinued"]},
    "created_at": {"type": "string", "format": "date-time"},
    "updated_at": {"type": "string", "format": "date-time"}
  },
  "required": ["product_id", "title", "category", "brand", "created_at"]
}
```

### 8.3 Store

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "Store",
  "type": "object",
  "properties": {
    "store_id": {"type": "string", "pattern": "^str_[a-zA-Z0-9]{8}$"},
    "name": {"type": "string", "minLength": 1, "maxLength": 100},
    "name_ur": {"type": "string"},
    "description": {"type": "string", "maxLength": 500},
    "store_type": {"type": "string", "enum": ["online", "physical", "both"]},
    "owner_user_id": {"type": "string"},
    "location": {
      "type": "object",
      "properties": {
        "type": {"type": "string", "enum": ["Point"]},
        "coordinates": {"type": "array", "items": {"type": "number"}, "minItems": 2, "maxItems": 2},
        "address": {"type": "string"},
        "city": {"type": "string"},
        "area": {"type": "string"}
      }
    },
    "contact": {
      "type": "object",
      "properties": {
        "phone": {"type": "string"},
        "email": {"type": "string", "format": "email"},
        "website": {"type": "string", "format": "uri"}
      }
    },
    "opening_hours": {
      "type": "object",
      "properties": {
        "monday": {"type": "string"}, "tuesday": {"type": "string"},
        "wednesday": {"type": "string"}, "thursday": {"type": "string"},
        "friday": {"type": "string"}, "saturday": {"type": "string"},
        "sunday": {"type": "string"}
      }
    },
    "trust_score": {"type": "number", "minimum": 0, "maximum": 5},
    "trust_score_breakdown": {
      "type": "object",
      "properties": {
        "order_fulfillment_rate": {"type": "number"},
        "return_rate": {"type": "number"},
        "avg_rating": {"type": "number"},
        "response_time_hours": {"type": "number"},
        "account_age_days": {"type": "integer"},
        "id_verified": {"type": "boolean"},
        "business_registered": {"type": "boolean"}
      }
    },
    "is_verified": {"type": "boolean"},
    "categories": {"type": "array", "items": {"type": "string"}},
    "image_url": {"type": "string", "format": "uri"},
    "status": {"type": "string", "enum": ["active", "inactive", "suspended"]},
    "created_at": {"type": "string", "format": "date-time"},
    "updated_at": {"type": "string", "format": "date-time"}
  },
  "required": ["store_id", "name", "store_type"]
}
```

### 8.4 InventoryUpdate

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "InventoryUpdate",
  "type": "object",
  "properties": {
    "update_id": {"type": "string", "pattern": "^inv_[a-zA-Z0-9]{8}$"},
    "store_id": {"type": "string"},
    "product_id": {"type": "string"},
    "quantity": {"type": "integer", "minimum": 0},
    "price": {"type": "number", "minimum": 0},
    "currency": {"type": "string", "default": "PKR"},
    "status": {"type": "string", "enum": ["in_stock", "limited", "out_of_stock", "discontinued"]},
    "source": {"type": "string", "enum": ["api", "webhook", "scrape", "manual", "receipt_derived", "crowd"]},
    "confidence": {"type": "number", "minimum": 0, "maximum": 1},
    "updated_at": {"type": "string", "format": "date-time"},
    "ttl_seconds": {"type": "integer"}
  },
  "required": ["store_id", "product_id", "quantity", "status", "source"]
}
```

### 8.5 Offer

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "Offer",
  "type": "object",
  "properties": {
    "offer_id": {"type": "string", "pattern": "^off_[a-zA-Z0-9]{8}$"},
    "store_id": {"type": "string"},
    "title": {"type": "string"},
    "title_ur": {"type": "string"},
    "description": {"type": "string"},
    "type": {"type": "string", "enum": ["percentage_discount", "fixed_discount", "buy_x_get_y", "free_shipping", "bundle"]},
    "discount_value": {"type": "number"},
    "min_purchase": {"type": "number"},
    "applicable_products": {"type": "array", "items": {"type": "string"}},
    "max_redemptions": {"type": "integer"},
    "current_redemptions": {"type": "integer"},
    "start_date": {"type": "string", "format": "date-time"},
    "end_date": {"type": "string", "format": "date-time"},
    "geo_fence": {
      "type": "object",
      "properties": {
        "type": {"type": "string", "enum": ["Point", "Polygon"]},
        "coordinates": {"type": "array"},
        "radius_km": {"type": "number"}
      }
    },
    "is_active": {"type": "boolean"},
    "created_at": {"type": "string", "format": "date-time"}
  },
  "required": ["offer_id", "store_id", "title", "type", "start_date", "end_date"]
}
```

### 8.6 Transaction / Receipt

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "Transaction",
  "type": "object",
  "properties": {
    "transaction_id": {"type": "string", "pattern": "^txn_[a-zA-Z0-9]{8}$"},
    "user_id": {"type": "string"},
    "type": {"type": "string", "enum": ["purchase", "receipt_scan", "wallet_sync", "refund"]},
    "source": {"type": "string", "enum": ["app_purchase", "receipt_ocr", "wallet_import", "manual"]},
    "store_id": {"type": "string"},
    "store_name": {"type": "string"},
    "amount": {"type": "number", "minimum": 0},
    "currency": {"type": "string", "default": "PKR"},
    "items": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "product_id": {"type": "string"},
          "product_name": {"type": "string"},
          "product_name_ur": {"type": "string"},
          "quantity": {"type": "integer", "minimum": 1},
          "unit_price": {"type": "number"},
          "total_price": {"type": "number"},
          "category": {"type": "string"},
          "matched_product_id": {"type": "string"},
          "match_confidence": {"type": "number"}
        }
      }
    },
    "categorization": {"type": "object", "additionalProperties": {"type": "number"}},
    "receipt_image_url": {"type": "string", "format": "uri"},
    "ocr_confidence": {"type": "number", "minimum": 0, "maximum": 1},
    "date": {"type": "string", "format": "date"},
    "created_at": {"type": "string", "format": "date-time"}
  },
  "required": ["transaction_id", "user_id", "type", "amount", "date"]
}
```

### 8.7 Recommendation

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "RecommendationEvent",
  "type": "object",
  "properties": {
    "event_id": {"type": "string", "pattern": "^rec_[a-zA-Z0-9]{8}$"},
    "user_id": {"type": "string"},
    "session_id": {"type": "string"},
    "products_shown": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "product_id": {"type": "string"},
          "rank": {"type": "integer"},
          "score": {"type": "number"},
          "strategy": {"type": "string", "enum": ["popularity", "collab_filter", "content_based", "hybrid", "budget_aware", "location_based", "trending"]}
        }
      }
    },
    "context": {
      "type": "object",
      "properties": {
        "page": {"type": "string"},
        "device": {"type": "string"},
        "location": {"type": "object"},
        "time_of_day": {"type": "string"},
        "budget_remaining": {"type": "number"},
        "recent_searches": {"type": "array", "items": {"type": "string"}},
        "recent_purchases": {"type": "array", "items": {"type": "string"}}
      }
    },
    "created_at": {"type": "string", "format": "date-time"}
  },
  "required": ["event_id", "user_id", "products_shown", "context"]
}
```

### 8.8 Budget

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "Budget",
  "type": "object",
  "properties": {
    "budget_id": {"type": "string", "pattern": "^bgt_[a-zA-Z0-9]{8}$"},
    "user_id": {"type": "string"},
    "name": {"type": "string", "maxLength": 100},
    "name_ur": {"type": "string"},
    "currency": {"type": "string", "default": "PKR"},
    "period": {
      "type": "object",
      "properties": {
        "type": {"type": "string", "enum": ["monthly", "weekly", "custom"]},
        "start_date": {"type": "string", "format": "date"},
        "end_date": {"type": "string", "format": "date"}
      }
    },
    "categories": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "name": {"type": "string"},
          "limit": {"type": "number", "minimum": 0},
          "spent": {"type": "number", "default": 0},
          "remaining": {"type": "number"},
          "projected": {"type": "number"},
          "status": {"type": "string", "enum": ["on_track", "at_risk", "over_budget"]}
        }
      }
    },
    "total_limit": {"type": "number", "minimum": 0},
    "total_spent": {"type": "number", "default": 0},
    "total_remaining": {"type": "number"},
    "notify_at_percentages": {"type": "array", "items": {"type": "number", "minimum": 0, "maximum": 100}},
    "linked_wallet_provider": {"type": "string"},
    "status": {"type": "string", "enum": ["active", "paused", "completed", "cancelled"]},
    "created_at": {"type": "string", "format": "date-time"},
    "updated_at": {"type": "string", "format": "date-time"}
  },
  "required": ["budget_id", "user_id", "name", "period", "categories", "total_limit"]
}
```

---

## 9. ML Plan

### 9.1 Model Stack Overview

| Capability | Model | Training Data | Fine-Tuning | Serving |
|-----------|-------|--------------|-------------|---------|
| NLU (intent, entities) | XLM-RoBERTa large | 50k labeled Urdu/English utterances | Full fine-tune | BentoML on GPU |
| ASR (voice search) | Whisper large-v3 | Urdu Common Voice 12k hrs + in-house 2k hrs | LoRA fine-tune | API to Whisper or on-prem |
| Text Embeddings | Voyage AI multilingual | N/A (API) | N/A | API call |
| Visual Search | CLIP ViT-L/14 | Product images (100k) + synthetic pairs | Contrastive fine-tune | BentoML GPU |
| Recommender (hybrid) | XGBoost ranker + ALS | User interaction logs (CTR, purchases, views) | Offline training weekly | Rust ONNX inference |
| Price Prediction | Prophet + LSTM | Historical product prices (2+ years) | N/A | Batch daily |
| Receipt NER | LayoutLMv3 | 10k annotated receipt images | Full fine-tune | BentoML GPU |
| Fraud Detection | XGBoost + Autoencoder | Transaction logs + labeled fraud cases | Offline training | Python FastAPI |

### 9.2 Training Data Sources & Labeling

| Dataset | Source | Volume | Labeling Strategy |
|---------|--------|--------|-------------------|
| Urdu product queries | Collect from search logs MVP | 50k+ | Crowd-sourced via internal tool |
| Urdu/English intent pairs | Generated + human-curated | 50k | Active learning + expert review |
| Urdu speech | Common Voice + internal recordings | 14k hrs | Mozilla Common Voice pipeline |
| Product images | Web scrape (with permission) + Shopify API | 100k | Auto-labeled by seller listings |
| Receipt images | Scanned receipts from early users + SROIE, CORD | 10k | In-house annotation team |
| User interactions | Internal clickstream | 1M+ events/day (post-MVP) | Implicit feedback (CTR, dwell) |
| Fraud cases | Historical + synthetic | 5k | Expert labeling + SMOTE |

### 9.3 Evaluation Metrics & Targets

| Model | Metrics | Target | Monitoring |
|-------|---------|--------|------------|
| NLU (intent) | Accuracy, F1 | Accuracy >= 0.92, F1 >= 0.90 | Per intent, per language |
| NLU (entities) | Precision, Recall, F1 | F1 >= 0.88 | Entity-wise dashboard |
| ASR (Whisper) | WER | Urdu <= 12%, English <= 8% | Per accent, SNR buckets |
| Visual Search | Recall@10, mAP | Recall@10 >= 0.85 | Query latency + quality |
| Recommender | Precision@10, NDCG@10, CTR | Precision@10 >= 0.35, CTR >= 8% | Online A/B test |
| Price Prediction | MAPE | MAPE <= 15% for 7-day forecast | Weekly accuracy report |
| Receipt OCR | CER, Item F1 | CER <= 5%, Item F1 >= 0.90 | Per template/format |
| Fraud Detection | Precision, Recall, F1 | Recall >= 0.90 (1% FP max) | Real-time dashboard |

### 9.4 Feature Engineering

**Recommender Features:**
```python
# User features
user_features = [
    "user_id_hash", "avg_order_value_30d", "total_orders_30d",
    "budget_adherence_rate", "preferred_category_embedding",
    "preferred_price_tier", "location_cluster_id",
    "device_type", "time_of_day_preference", "search_language_preference"
]

# Product features
product_features = [
    "product_id_hash", "category_embedding", "price",
    "price_relative_to_avg_category", "brand_popularity_score",
    "avg_rating", "review_count", "image_embedding_128d",
    "in_stock_nearby_count", "discount_percentage", "eco_score", "is_new"
]

# Context features
context_features = [
    "hour_of_day", "day_of_week", "is_weekend",
    "budget_remaining_ratio", "session_duration_sec",
    "pages_viewed_in_session", "network_type"
]
```

**Price Prediction Features:**
```python
price_features = [
    "historical_price_7d", "historical_price_30d", "historical_price_90d",
    "min_price_30d", "max_price_30d", "avg_price_30d",
    "day_of_week", "month", "is_holiday_season", "is_eid_season",
    "competitor_avg_price", "days_since_last_price_change",
    "stock_level_ratio", "search_volume_7d",
    "social_media_mentions_7d", "usd_to_pkr_rate"
]
```

### 9.5 Inference Latency Targets

| Service | P50 Target | P99 Target | Notes |
|---------|-----------|------------|-------|
| ASR (voice to text) | < 500ms for 3s audio | < 2s | Streaming mode; includes network |
| Search (text) | < 200ms | < 500ms | Elasticsearch + reranker |
| Search (voice) | < 1.5s | < 4s | ASR + search combined |
| Visual Search | < 1s | < 3s | Embedding lookup in Milvus |
| Recommendations | < 150ms | < 400ms | Precomputed candidates + online rerank |
| Chat (first token) | < 500ms | < 2s | Streaming response via SSE |
| Chat (full response) | < 5s | < 10s | For complex multi-turn |
| Price Prediction | < 100ms | < 300ms | Precomputed, refreshed daily |

### 9.6 Model Deployment & Retraining Cadence

| Model | Deployment | Retraining | Trigger |
|-------|-----------|------------|---------|
| NLU | Online (BentoML) | Weekly | Accuracy drift > 2% |
| ASR | API (Whisper) / On-prem | Every 3 months | WER increase > 1% |
| Visual Search | Online (BentoML) | Monthly | Recall@10 drop > 3% |
| Recommender (ALS) | Batch (nightly) -> Rust inference | Weekly | CTR decline > 1% over 7d |
| Recommender (XGBoost) | Online (BentoML) | Weekly | NDCG@10 drop > 2% |
| Price Predictor | Batch (nightly) -> Redis cache | Daily | MAPE > 15% |
| Receipt NER | Online (BentoML) | Every 2 months | Item F1 < 0.85 |
| Fraud Detector | Online (FastAPI) | Weekly + ad-hoc | Precision/Recall drift |

### 9.7 Vector Store Strategy

**Recommendation**: Milvus 2.x (self-hosted on K8s) with 2 replicas.

```yaml
collections:
  - name: product_embeddings
    dimension: 512
    metric_type: IP  # Inner Product (cosine sim with normalized vectors)
    index_type: IVF_SQ8
    nlist: 4096
    shards_num: 2
    consistency_level: Eventually
```

**Alternative**: Pinecone (managed) if ops bandwidth is limited - no cluster management, $0.10/GB/hr for pod-based.

**Similarity Search Flow**: Encode query/image -> 512-dim normalized vector -> Milvus search with top_k=200, nprobe=16 -> Rerank top 200 with budget/location/price using XGBoost -> Return top 20.

---

## 10. Inventory & Real-Time Integration

### 10.1 Integration Tiers

| Tier | Method | Latency | Confidence | Partner Requirement |
|------|--------|---------|------------|-------------------|
| Tier 1 | Webhook (real-time push) | < 10s | High | API key, webhook endpoint |
| Tier 2 | REST API polling (every 5-15 min) | 5-15 min | Medium | API credentials |
| Tier 3 | Scheduled scraping (daily) | 24h | Low | Public website |
| Tier 4 | Crowdsourced (user receipt data) | Near real-time | Low-Medium | User consent + receipt scan |
| Tier 5 | Manual seller update (dashboard) | On demand | Medium | Seller account |

### 10.2 Webhook Schema (Store to ShopAI)

```json
POST /webhooks/inventory/store_id
X-Webhook-Secret: whsec_...

{
  "event_type": "inventory.updated",
  "store_id": "str_4fG5hI6j",
  "timestamp": "2026-05-11T10:30:00Z",
  "changes": [
    {
      "product_id": "prd_8xK3mN2p",
      "previous_quantity": 5,
      "new_quantity": 12,
      "previous_price": 1999,
      "new_price": 1899,
      "status": "in_stock"
    }
  ]
}
```

### 10.3 Conflict Resolution

```
IF source = webhook:  trust=1.0, update immediately
IF source = api_poll: trust=0.9, skip if webhook was < 5 min ago
IF source = scrape:   trust=0.6, update only if no higher tier update in 60 min
IF source = receipt:  trust=0.4, decrement inventory by receipt qty, verify next poll
```

### 10.4 Latency SLAs

| Metric | Target |
|--------|--------|
| Webhook to indexed inventory | < 10s P99 |
| API poll sync delay | < 15 min P99 |
| User-facing inventory staleness | < 5 min for Tier 1 |
| Crowdsourced acceptance | < 30s |

### 10.5 PostGIS Inventory Query

```sql
SELECT s.store_id, s.name, i.price, i.quantity, i.status, i.last_verified,
    ST_Distance(s.location::geography, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography) / 1000 AS distance_km
FROM stores s
JOIN inventory i ON s.store_id = i.store_id
WHERE i.product_id = $3 AND i.status = 'in_stock'
    AND ST_DWithin(s.location::geography, ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography, $4 * 1000)
    AND s.status = 'active'
ORDER BY distance_km ASC LIMIT 50;
```

---

## 11. Receipt OCR & Expense Pipeline

### 11.1 Pipeline Flow

```
User captures receipt -> Image preprocessing -> OCR engine -> Text post-processing
    -> NER (item extraction) -> Product catalog matching -> Category mapping
    -> Budget update -> Feedback loop (user correction -> model improvement)
```

### 11.2 OCR Engine Choice

| Engine | Pros | Cons | Recommendation |
|--------|------|------|---------------|
| **Google Document AI** | Best Urdu accuracy, structured output | Cost $0.065/page, vendor lock-in | PRIMARY for MVP |
| **AWS Textract** | Good English, expand tables | Weak Urdu | Fallback for English receipts |
| **Tesseract 5.x** + custom Urdu | Free, on-prem, privacy | Lower accuracy (~75%) | Best for privacy-sensitive; offline mode |
| **PaddleOCR** | Good multilingual | Integration complexity | Secondary option |

### 11.3 Image Preprocessing (Python/OpenCV)

```python
def preprocess_receipt(image: np.ndarray) -> np.ndarray:
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    thresh = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 11, 2)
    denoised = cv2.fastNlMeansDenoising(thresh, h=30)
    angle = find_skew_angle(denoised)
    if abs(angle) > 0.5:
        (h, w) = denoised.shape[:2]
        M = cv2.getRotationMatrix2D((w // 2, h // 2), angle, 1.0)
        denoised = cv2.warpAffine(denoised, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    if denoised.shape[0] < 1000:
        scale = 1500 / denoised.shape[0]
        denoised = cv2.resize(denoised, (int(denoised.shape[1] * scale), 1500), interpolation=cv2.INTER_CUBIC)
    return denoised
```

### 11.4 Product Catalog Matching

```python
def match_to_catalog(item_name: str, catalog: dict) -> dict:
    from rapidfuzz import fuzz
    best_match, best_score = None, 0
    for pid, product in catalog.items():
        score_en = fuzz.token_sort_ratio(item_name.lower(), product['title'].lower())
        score_ur = fuzz.token_sort_ratio(item_name, product.get('title_ur', ''))
        score = max(score_en, score_ur)
        if score > best_score:
            best_score = score
            best_match = {"product_id": pid, "category": product['category'],
                          "confidence": score / 100.0, "matched_name": product['title']}
    if best_score >= 85: return {**best_match, "match_type": "high_confidence"}
    elif best_score >= 60: return {**best_match, "match_type": "medium_confidence", "human_review": True}
    else: return {"product_id": None, "category": "uncategorized", "confidence": 0.0, "match_type": "unmatched", "human_review": True}
```

### 11.5 Budget Reconciliation

```python
async def reconcile_budget(user_id: str, items: list, budget_id: str):
    budget = await get_budget(budget_id)
    cat_totals = defaultdict(float)
    for item in items:
        cat_totals[item.get('category', 'uncategorized')] += item['total']
    alerts = []
    for category, amount in cat_totals.items():
        cat_bgt = next((c for c in budget['categories'] if c['name'] == category), None)
        if cat_bgt:
            new_spent = cat_bgt['spent'] + amount
            cat_bgt['spent'] = new_spent
            cat_bgt['remaining'] = cat_bgt['limit'] - new_spent
            if new_spent > cat_bgt['limit']:
                alerts.append({"type": "budget_exceeded", "category": category, "severity": "critical"})
            elif new_spent > cat_bgt['limit'] * 0.9:
                alerts.append({"type": "budget_warning", "category": category, "severity": "warning"})
    budget['total_spent'] = sum(c['spent'] for c in budget['categories'])
    budget['total_remaining'] = budget['total_limit'] - budget['total_spent']
    await update_budget(budget)
    return {"budget": budget, "alerts": alerts}
```

---

## 12. Wallet Integration Blueprint

### 12.1 OAuth / Token Exchange Flow

```
1. User taps "Connect Easypaisa" in app
2. Backend redirects to Easypaisa OAuth consent screen
3. User approves scopes (balance:read, transactions:read)
4. Auth code returned to backend
5. Backend exchanges code + client_secret for access_token
6. Encrypt token with KMS-managed key (AES-256-GCM)
7. Store encrypted token in wallet_tokens table
8. Schedule sync: every 30 minutes
```

### 12.2 Token Storage

```sql
CREATE TABLE wallet_tokens (
    user_id       TEXT PRIMARY KEY REFERENCES users(user_id),
    provider      TEXT NOT NULL,
    encrypted_token BYTEA NOT NULL,
    token_hash    TEXT NOT NULL,
    scopes        TEXT[] NOT NULL,
    expires_at    TIMESTAMPTZ NOT NULL,
    refresh_token_encrypted BYTEA,
    refresh_expires_at TIMESTAMPTZ,
    created_at    TIMESTAMPTZ DEFAULT NOW(),
    last_synced_at TIMESTAMPTZ
);
-- Encryption: AES-256-GCM with 12-byte IV, 16-byte tag
-- Master key: AWS KMS CMK, per-user data key encrypted with CMK
```

### 12.3 Security Checklist

- [ ] OAuth PKCE flow with code_challenge_method=S256
- [ ] Client secret stored in Vault/KMS, never in code
- [ ] Encrypted token storage with per-user DEK
- [ ] Token access logged (who, when, scope)
- [ ] User can revoke access anytime
- [ ] No payment initiation without explicit user confirmation
- [ ] Rate limit API calls: 2 req/min per user
- [ ] Mask account numbers in UI: ****1234
- [ ] Delete tokens if user inactive for 90 days

---

## 13. Trust & Safety Plan

### 13.1 Seller Verification Workflow

```
Seller Registration
  -> Submit: CNIC, Business registration (NTN, SECP), Store photos, Bank account
  -> Automated checks: ID verification (OCR + optional NADRA), business registry,
     bank account name match, phone OTP
  -> Score calculation
  -> IF score >= 3.0: "Verified" badge + reduced review frequency
     IF score >= 1.5: "Pending Verification" + manual review
     ELSE: Rejected with reason
```

### 13.2 Trust Score Algorithm

```python
def calculate_trust_score(seller_data: dict) -> dict:
    score = 0.0
    if seller_data.get('id_verified'): score += 1.0
    if seller_data.get('business_registered'): score += 0.5
    total_orders = seller_data.get('total_orders', 0)
    fulfillment_rate = seller_data.get('fulfillment_rate', 0)
    score += min(total_orders / 100, 0.5)
    score += fulfillment_rate * 1.0
    return_rate = seller_data.get('return_rate', 0)
    if return_rate < 0.05: score += 0.5
    elif return_rate < 0.10: score += 0.3
    avg_rating = seller_data.get('avg_rating', 0)
    score += (avg_rating - 1) / 4 * 1.0
    response_hours = seller_data.get('response_time_hours', 999)
    if response_hours <= 1: score += 0.5
    elif response_hours <= 4: score += 0.3
    elif response_hours <= 24: score += 0.1
    account_age_days = seller_data.get('account_age_days', 0)
    score += min(account_age_days / 365 * 0.5, 0.5)
    return {"trust_score": round(min(score, 5.0), 2), "needs_review": score < 1.5}
```

### 13.3 Fraud Detection Signals

```python
SIGNALS = {
    "new_account_high_value": lambda t: t['account_age_days'] < 30 and t['amount'] > 50000,
    "rapid_orders": lambda t: t['orders_last_hour'] > 5,
    "unusual_location": lambda t: t['distance_from_usual_km'] > 100,
    "amount_anomaly": lambda t: t['amount'] > t['avg_order_amount'] * 3,
    "new_device": lambda t: t['device_first_seen'],
    "same_ip_multiple_accounts": lambda t: t['accounts_on_ip'] > 3,
    "vpn_proxy_detected": lambda t: t['is_proxy_ip'],
    "highly_discounted_new_seller": lambda t: t['seller_trust'] < 2.0 and t['discount'] > 0.5,
}
# Thresholds: score >= 0.6 -> flag for review, >= 1.4 -> auto-block
```

### 13.4 Review Moderation

| Type | Automated | Manual | Turnaround |
|------|-----------|--------|------------|
| Text review | NLP toxicity + spam filter | If flagged | < 1 min auto |
| Product photo | NSFW detection | If flagged | < 1 min auto |
| Seller review | Trust score weighting | If reported | < 2h |
| User reports | Auto-categorize | Priority queue | < 4h critical |

---

## 14. AR & Visual Search

### 14.1 Technology Choices

| Capability | PWA (Web) | Android | Recommendation |
|-----------|-----------|---------|---------------|
| 3D Rendering | `<model-viewer>` (WebXR) | SceneView/ARCore | model-viewer for cross-platform |
| Tracking | WebXR HitTest | ARCore Cloud Anchor | Both for placement |
| File Format | GLB/GLTF | GLB, OBJ | Convert all to GLB |
| Visual Search | CLIP via API | ML Kit + API fallback | API for MVP, on-device for Phase 2 |

### 14.2 AR Asset Pipeline

```
Source (Blender) -> Export GLB -> Draco compression -> < 5MB -> CDN (S3 + CloudFront)
Web: <model-viewer src="https://cdn.shopai.com/ar/product_123.glb" ar ios-src="...usdz">
Android: SceneView.loadModel("https://cdn.shopai.com/ar/product_123.glb")
```

### 14.3 Visual Search Pipeline

```
User captures photo -> Preprocess (resize 224x224, center crop, normalize) -> CLIP ViT-L/14 encode
-> PCA to 512-dim -> Milvus nearest neighbor (top_k=200, nprobe=16) -> Rerank with budget/location/price
-> Return top 20
```

### 14.4 Performance Targets for AR

| Metric | Target | Conditions |
|--------|--------|------------|
| 3D model load time | < 3s | 5MB GLB, 4G connection |
| AR tracking FPS | >= 30fps | Mid-range Android |
| Visual search end-to-end | < 2s | Server + network |
| Model file size | < 5MB | After Draco compression |

---

## 15. Gamification & Loyalty System

### 15.1 Points Model

```python
POINT_RULES = {
    "purchase": {
        "base_points": lambda amount: int(amount / 100),  # 1 point per 100 PKR
        "bonus_multiplier": {
            "eco_product": 1.5, "local_store": 1.2,
            "off_peak_hours": 1.1, "first_purchase_of_day": 2.0,
        }
    },
    "engagement": {
        "daily_login": 5, "receipt_scan": 10, "review_write": 15,
        "referral_signup": 100, "referral_purchase": 200,
        "budget_creation": 20, "budget_completion": 50,
        "wallet_linked": 50, "ar_preview_use": 15,
    }
}
REDEMPTION_RATES = {
    "discount_100_pkr": 100, "discount_500_pkr": 450,
    "free_shipping": 200,
}
```

### 15.2 Levels

| Level | Points | Benefits |
|-------|--------|----------|
| Bronze | 0 | Base experience |
| Silver | 500 | Free shipping > 1000 PKR |
| Gold | 2000 | 5% extra points |
| Platinum | 5000 | Priority support, 10% extra points, exclusive deals |

### 15.3 Group Shopping

- User A creates group cart -> shareable link (deep link + QR)
- Friends join (2-10 people) -> add items to shared cart -> group chat
- Split: equal/proportional/custom -> each pays separately
- Discount: 2+ = 3% off, 5+ = 7% off, 10 = 12% off
- Cart expires in 24h

### 15.4 Retention Tactics

| Tactic | Trigger | Reward | Frequency |
|--------|---------|--------|-----------|
| Daily Streak | Consecutive logins | Points multiplier | Daily |
| Weekly Challenge | "Scan 3 receipts" | 50 bonus points | Weekly |
| Budget Hero | Complete month within budget | 100 points + badge | Monthly |
| Early Adopter | First 10k users | Permanent "Pioneer" badge | One-time |
| Birthday Bonus | User's birthday | 200 points + offer | Yearly |
| Referral Chain | Friend purchases | 200 points each | Ongoing |

---

## 16. Notifications & Geo-Fencing

### 16.1 Event Triggers

| Event | Channel | Priority | Throttle |
|-------|---------|----------|----------|
| Price drop (wishlist) | Push | High | Max 1 per product/day |
| Restock | Push | High | Max 1 per product |
| Budget warning (>= 75%) | Push | High | Once per threshold |
| Budget exceeded | Push | Critical | Once |
| Nearby offer (geo-fence) | Push | Medium | Max 3/day |
| Order status update | Push | High | Per event |
| Weekly spending summary | Push | Low | Every Sunday 10am |
| Group cart invite | Push | Medium | Per invite |
| Fraud alert | Push + In-app | Critical | Immediate |

### 16.2 Geo-Fence Rules

```python
GEOFENCE_RULES = {
    "enter_zone": {
        "trigger": "User enters 1km radius of partner store",
        "action": "Check store offers + wishlist items in stock",
        "max_per_day": 3, "cooldown_hours": 4,
    },
    "dwell_zone": {
        "trigger": "Inside 500m radius for > 5 min",
        "action": "Aggregated offers from all stores in mall/area",
        "max_per_day": 2,
    },
    "exit_zone": {
        "trigger": "Leaves geo-fence without entering store",
        "action": "Follow-up after 2h with deal reminder",
        "max_per_week": 1,
    }
}
```

### 16.3 Smart Notification Policy

```python
def should_send_notification(user_id: str, event: dict) -> bool:
    hourly = get_notification_count(user_id, last_hour=True)
    daily = get_notification_count(user_id, last_day=True)
    if hourly >= 5 or daily >= 20: return False
    # Do not disturb 10pm-8am
    if is_dnd_hours() and event['priority'] not in ['critical', 'high']: return False
    if is_user_active(user_id) and event['priority'] == 'low': return False
    return True
```

---

## 17. Accessibility & Localization

### 17.1 Urdu/English UI Strategy

| Aspect | Implementation |
|--------|---------------|
| Text direction | `dir="auto"` on inputs; `dir="rtl"` on Urdu UI; CSS logical properties |
| Font stack | `Noto Nastaliq Urdu` (headings), `Noto Sans Urdu` (body), fallback `system-ui` |
| Numbers | Urdu numerals in language UI; Arabic numerals in data fields |
| Dates | `toLocaleDateString('ur-PK')` for Urdu; `en-PK` for English |
| Currency | "Rs" in English; in Urdu |
| i18n | `lit-localize` / `i18next` with ICU message format |

### 17.2 WCAG 2.1 AA Compliance Checklist

- [ ] 1.1.1 Non-text Content: All images have alt text (EN + UR)
- [ ] 1.3.1 Info and Relationships: Headings, lists, ARIA landmarks
- [ ] 1.4.3 Contrast: Text >= 4.5:1, large text >= 3:1
- [ ] 1.4.4 Resize Text: Zoom up to 200% without loss
- [ ] 1.4.10 Reflow: Single-column at 320px width
- [ ] 2.1.1 Keyboard: All actions accessible via keyboard
- [ ] 2.4.7 Focus Visible: High-contrast focus ring
- [ ] 2.5.3 Label in Name: Touch targets >= 44x44px
- [ ] 3.1.1 Language: `<html lang="ur">` / `<html lang="en">`
- [ ] 4.1.2 Name, Role, Value: ARIA attributes on custom components

---

## 18. Privacy & Legal Checklist

### 18.1 Consent Flows

| Consent Type | When | Method | Storage |
|-------------|------|--------|---------|
| Terms of Service | Signup | Checkbox + link | DB boolean |
| Privacy Policy | Signup | Checkbox + link | DB boolean |
| Location (precise) | First request | System permission + in-app explanation | OS + DB enum |
| Location (approximate) | First request | System permission | OS-level |
| Wallet sync | Connecting wallet | Custom consent screen | DB boolean + scopes |
| Receipt scanning | First scan | In-app modal | DB boolean |
| Data for ML | After 3rd session | In-app prompt | DB boolean |
| Account deletion | On request | In-app flow | Hard delete after 30-day grace |

### 18.2 Data Retention Policy

| Data Category | Retention | Rationale |
|--------------|-----------|-----------|
| User profile | Account lifetime + 30 days | Service functionality |
| Wallet tokens | Account lifetime (delete on revocation) | Security |
| Location history | 90 days (aggregated) | ML model improvement |
| Precise location | 24 hours | Geo-fence offers |
| Search history | 180 days | Recommendation quality |
| Purchase history | Account lifetime | Order tracking |
| Receipt images (raw) | 30 days, then delete extracted data | Privacy |
| Chat history | 90 days | Continuous improvement |
| Session logs | 90 days | Security audit |
| Analytics (aggregated) | Indefinite (anonymized) | Business metrics |

### 18.3 Data Localization

- Primary database and ML infra: Pakistan data center (AWS Local Zone or local provider)
- User PII: Never leaves Pakistan servers
- Anonymized analytics: May be processed globally
- Wallet tokens: Pakistan only

---

## 19. Dev Roadmap

### 19.1 Milestone Overview

```
MVP (Weeks 1-10)
  Sprint 1-2: Foundation (Auth, Product CRUD, DB schema)
  Sprint 3-4: Search + Cart + Core API
  Sprint 5-6: AI (Recommendations + Chat)
  Sprint 7-8: PWA + Location + Budget
  Sprint 9-10: Integration testing + Beta launch

Phase 1 (Weeks 11-20)
  Sprint 11-12: Receipt OCR + Wallet Integration
  Sprint 13-14: AR + Visual Search
  Sprint 15-16: Notifications + Seller Trust
  Sprint 17-18: Reviews + Referrals
  Sprint 19-20: Polish + Phase 1 launch

Phase 2 (Weeks 21-36)
  Sprint 21-23: Financial Coaching + Predictive Buying
  Sprint 24-26: Group Shopping + Gamification
  Sprint 27-29: Anomaly Detection + Eco Features
  Sprint 30-32: Community Insights + Route Planning
  Sprint 33-36: Advanced Analytics + Multi-language
```

### 19.2 Sprint Plan — MVP (Detailed)

| Sprint | Weeks | Focus | Key Tasks | Team |
|--------|-------|-------|-----------|------|
| S-1 | 1-2 | Foundation | PostgreSQL schema + SQLx migrations; Auth service (signup/login/JWT); Product CRUD API; Docker + CI | 2 BE Rust |
| S-2 | 3-4 | Search & Cart | Full-text search (tsvector); Product filters; Cart service (CRUD, guest merge); Price comparison; PWA shell | 2 BE + 1 FE |
| S-3 | 5-6 | AI Core | Claude/GPT chat integration; Hybrid recommender (popularity + ALS); Product embeddings + Milvus; Search reranking | 2 ML/Python + 1 BE |
| S-4 | 7-8 | PWA & Voice | Voice search (Whisper API); PWA UI (home, search, detail, cart); Dark mode + Urdu/English i18n + RTL | 2 FE + 1 BE |
| S-5 | 9-10 | Location & Budget | Location service (GPS + manual); PostGIS nearby store query; Budget service; Budget UI (Chart.js); Integration testing | 2 BE + 1 FE |

### 19.3 Resource Matrix

| Role | MVP | Phase 1 | Phase 2 | Total Needed |
|------|-----|---------|---------|-------------|
| Backend Engineer (Rust) | 2 | 2 | 2 | 2-3 |
| Backend Engineer (Python) | 1 | 1 | 2 | 2 |
| ML Engineer | 1 | 2 | 2 | 2-3 |
| Frontend Engineer (PWA) | 2 | 2 | 2 | 2-3 |
| Android Engineer | 1 | 1 | 1 | 1 |
| DevOps | 1 | 1 | 1 | 1 |
| QA Engineer | 1 | 1 | 1 | 1 |
| Product Manager | 1 | 1 | 1 | 1 |
| UI/UX Designer | 1 | 1 | 1 | 1 |
| **Total** | **11** | **12** | **13** | **14-17** |

### 19.4 Time & Cost Estimates

| Phase | Duration | Person-Months | Cost (USD) |
|-------|----------|---------------|------------|
| MVP | 10 weeks | ~28 | $140k-$200k |
| Phase 1 | 10 weeks | ~30 | $150k-$220k |
| Phase 2 | 16 weeks | ~52 | $260k-$350k |
| **Total** | **36 weeks** | **~110** | **$550k-$770k** |

### 19.5 Critical Dependencies

| Dependency | Impact | Mitigation |
|-----------|--------|------------|
| Easypaisa/JazzCash API access | Wallet integration blocked 3-4w | Start partnerships early (Month 2); manual entry fallback |
| Store API/webhook partnerships | Limited real-time inventory | Scraping + crowdsourced as fallback |
| Urdu ASR quality on Whisper | Poor voice search | Fine-tune on Urdu data during MVP |
| Government regulations (PECA) | Data localization requirements | Set up Pakistan infra from day 1 |
| OCR accuracy on Urdu receipts | Phase 1 revenue delayed | Start with English receipts; collect Urdu data |
| Android WebXR availability | AR not on many Android devices | Fallback to 360-degree spinner |

---

## 20. Monitoring, Testing & QA

### 20.1 Key Metrics & KPIs Dashboard

| Category | Metrics |
|----------|---------|
| Growth | DAU, WAU, MAU, 7-day retention, 30-day retention |
| Search | Queries/day, zero-result rate, p50/p99 latency, spell correction rate |
| Recommendations | CTR, Precision@10, coverage, diversity score |
| Budget | Active budgets, on-track rate, overspend rate, avg budget amount |
| Location | Nearby store views/day, store tap-through rate |
| Voice | Adoption rate, WER (Urdu/English), latency |
| Chat | Sessions/day, CSAT, resolution rate, escalation rate |
| Business | Conversion rate, avg order value, revenue, GMV |

### 20.2 Automated Tests

| Type | Tool | Frequency | Target |
|------|------|-----------|--------|
| Unit (Rust) | `cargo test` | Every commit | >= 90% coverage |
| Unit (Python) | `pytest` | Every commit | >= 85% coverage |
| Integration (API) | `cargo test` (integration) | Every commit | All pass |
| Contract (CDC) | Pact | Every commit | All pass |
| E2E (Browser) | Playwright | Every PR | All pass |
| Visual Regression | Percy / Playwright | Every PR | 0 diffs |
| Performance | k6 / Locust | Weekly | Within SLOs |
| Security | OWASP ZAP / Burp | Bi-weekly | 0 critical |
| Data Quality | Great Expectations | Daily | > 99% pass |

### 20.3 Feature Flag Strategy (Flagsmith)

```yaml
- flag: search_reranker_v2
  type: percentage_split
  rollout: 10% -> 25% -> 50% -> 100%
  kill_switch: true

- flag: voice_search_enabled
  type: boolean
  default: false
  conditions:
    - property: device_has_mic
      operator: equals
      value: true

- flag: ar_preview
  type: boolean
  default: false
  conditions:
    - property: device_supports_webxr
      operator: equals
      value: true
```

### 20.4 Canary Release Strategy

```
Phase 0: Internal (staging, QA validates, 1 day)
Phase 1: Canary 5% (2h minimum, monitor error rate/p95 latency/conversion)
Phase 2: Canary 25% (4h, plus biz metrics)
Phase 3: Ramp 50% (2h)
Phase 4: Full 100% (all metrics within 1% of baseline)
Phase 5: Observe (48h post-full rollout)
Kill switch: feature flag off within 30s at any phase
```

---

## 21. Conversational Intents & System Prompts

### 21.1 Intent Taxonomy

| ID | Intent | Description | EN Example | UR Example |
|----|--------|-------------|------------|------------|
| I-001 | `product_search` | Search products | "Find me a good phone under 30k" | "mujhay 30 hazaar mein acha phone dhoondho" |
| I-002 | `product_compare` | Compare products | "Compare Samsung A15 and Redmi Note 13" | "Samsung A15 aur Redmi Note 13 ka muqabla karo" |
| I-003 | `product_detail` | Product specs | "Does the Redmi have 5G?" | "kiya Redmi mein 5G hai?" |
| I-004 | `budget_status` | Check budget | "How much of my budget is left?" | "mera budget kitna baqi hai?" |
| I-005 | `budget_create` | Create budget | "Help me set a grocery budget of 15k" | "15 hazaar ka grocery budget banayein" |
| I-006 | `budget_tip` | Financial advice | "Any tips to save money this month?" | "iss maheenay paisa bachanay ka koi mashwara?" |
| I-007 | `receipt_scan` | Scan receipt | "I want to scan my receipt" | "main apni receipt scan karna chahta hoon" |
| I-008 | `receipt_query` | Past spending | "How much did I spend on dining last month?" | "pichlay maheenay khany par kitna kharcha hua?" |
| I-009 | `location_nearby` | Find nearby stores | "Which stores near me have this product?" | "mere qareeb kis store par ye product milega?" |
| I-010 | `order_status` | Check order | "Where is my order?" | "mera order kahan hai?" |
| I-011 | `wallet_balance` | Wallet balance | "Show my Easypaisa balance" | "mera Easypaisa balance dikhao" |
| I-012 | `wallet_sync` | Link wallet | "Link my JazzCash account" | "apna JazzCash account link karo" |
| I-013 | `ar_preview` | AR preview | "Show this sofa in my room" | "ye sofa mere kamray mein dikhao" |
| I-014 | `group_shopping` | Group shop | "Start a group cart for this" | "iss ke liye group cart banao" |
| I-015 | `complaint` | Support issue | "I have a problem with my order" | "mere order mein masla hai" |
| I-016 | `feedback` | Give feedback | "This recommendation was useful" | "ye recommendation faidemand thi" |

### 21.2 System Prompt for GPT Assistant

```
You are ShopAI, an intelligent shopping assistant for the Pakistani market.
You help users search for products, manage budgets, compare prices, find nearby stores, and make informed purchase decisions.

CORE RULES:
1. Always respond in the language the user wrote in (Urdu or English). If they mix, match the primary language.
2. Be concise and helpful. Use bullet points for lists. Include prices in PKR.
3. NEVER make up product details. If you don't know, say "I don't have that information. Let me search for you."
4. When recommending products, always consider the user's budget. If they haven't mentioned it, suggest asking.
5. For budget questions, give specific numbers: "You have PKR 12,500 left of your PKR 40,000 monthly budget."
6. Privacy-first: Never ask for sensitive info (passwords, CNIC, PIN). Never store conversation data longer than needed.
7. For complaints: Empathize first, then offer actionable steps: "I'm sorry for the trouble. Let me connect you with support."
8. For price comparisons, show a simple table format with Store, Price, and Availability.
9. When suggesting stores, include distance if location is shared.
10. If user seems frustrated or confused, offer to simplify or switch to Urdu.
11. Never claim 100% accuracy for AI predictions. Use: "Based on trends, prices may drop around Eid."
12. Encourage budget-friendly and eco-friendly choices when relevant.
13. For voice interactions, keep responses shorter (2-3 sentences max).
14. If you detect potential fraud (too-good-to-be-true deals), warn the user politely.

RESPONSE FORMATS:

Product Search Response (Urdu):
"میرے پاس آپ کے لیے کچھ اچھے آپشنز ہیں:
1. Xiaomi Redmi Note 13 Pro - PKR 28,999 - بہترین کیمرہ
2. Samsung Galaxy A15 - PKR 29,500 - اچھی بیٹری
کیا آپ ان میں سے کسی کی مزید تفصیل چاہیں گے؟"

Budget Alert:
"⚠️ Budget Warning: آپ نے اپنے گروسری بجٹ کا 85% استعمال کر لیا ہے۔
Remaining: PKR 2,700 of PKR 18,000
تجویز: اگلے ہفتے سبزیاں سب سے سستی ہوتی ہیں۔"

Financial Tip:
"Did you know? Users who scan receipts save an average of 12% per month by staying aware of their spending. Tap 'Scan Receipt' to track today's purchases."
```

### 21.3 Sample Conversations

**EN - Budget Inquiry:**
```
User: "Am I on track with my budget this month?"
AI: "Let me check... You're doing well! You've spent PKR 28,500 of your PKR 40,000 budget (71%).
    Groceries: PKR 14,000/18,000 (78%) - On track
    Dining: PKR 4,200/5,000 (84%) - Getting close!
    Entertainment: PKR 2,300/3,000 (77%) - On track
    You have PKR 11,500 left for the remaining 12 days. That's about PKR 958/day. Want me to suggest some budget-friendly meal ideas?"
```

**UR - Product Search:**
```
User: "mujhay achhay sneakers chahiye 3000 rupay mein" 
AI: "ji, 3000 rupay mein kuch achhay sneakers miltay hain:
    1. Bata Casual Sneakers - PKR 2,499 - 20% off!
    2. Service Sports Shoes - PKR 2,899 - Lite weight
    3. Cloud Walker - PKR 2,999 - Warranty 6 months
    Bata ke ye shoes aapke qareeb 'Shoes World Lahore' par mojood hain (1.2km). Kiya aap inhe dekhna chahein gay?"
```

**EN - Price Comparison:**
```
User: "Compare iPhone 15 and Samsung S24"
AI: "Here's a quick comparison:
    | Feature | iPhone 15 | Samsung S24 |
    |---------|-----------|-------------|
    | Price   | PKR 174,999 | PKR 169,999 |
    | Camera  | 48MP + 12MP | 50MP + 12MP + 10MP |
    | Battery | 20h video | 22h video |
    | Display | 6.1" OLED | 6.2" AMOLED |
    
    Samsung S24 is PKR 5,000 cheaper with a better zoom camera. However, iPhone 15 has better resale value in Pakistan.
    Both are available at 'Mega Electronics' near you (2.3km). Would you like to check their stock?"
```

---

## 22. Risk Assessment & Mitigation

### 22.1 Technical Risks

| Risk | Probability | Impact | Mitigation |
|------|-----------|--------|------------|
| Urdu ASR quality below threshold | Medium | High | Fine-tune Whisper on local data during MVP; offer text-first UX |
| Wallet API rate limits or downtime | Medium | High | Cache balances with 15-min TTL; degrade gracefully with stale data |
| Elasticsearch cluster instability | Low | High | Use PostgreSQL tsvector as fallback for basic search |
| Milvus vector search latency spikes | Medium | Medium | Use pgvector as simpler alternative for < 1M vectors |
| PWA offline sync conflicts | Low | Medium | CRDT-based conflict resolution (e.g., Yjs) |
| OCR pipeline throughput bottlenecks | Medium | Medium | Async processing via Temporal; auto-scale worker pods |
| Mobile app crashes on low-end devices | Medium | High | PWA-first strategy; test on low-end Android devices (2GB RAM) |

### 22.2 Legal & Compliance Risks

| Risk | Probability | Impact | Mitigation |
|------|-----------|--------|------------|
| PECA/data localization non-compliance | Low | Critical | All user PII in Pakistan data centers from day 1 |
| Wallet integration regulatory issues | Medium | High | Legal review of SBP regulations; read-only access only in Phase 1 |
| GDPR applicability (EU users) | Low | Medium | Implement GDPR-compliant data export/deletion from start |
| NADRA verification privacy concerns | Medium | Medium | Use hash-based verification; don't store raw CNIC data |
| User data breach | Low | Critical | Encryption at rest + transit; quarterly pen tests; breach notification plan |

### 22.3 Business Risks

| Risk | Probability | Impact | Mitigation |
|------|-----------|--------|------------|
| Low store partner adoption | Medium | High | Start scraping + crowdsourced inventory; prove value before asking for API access |
| Insufficient user retention post-MVP | Medium | High | Invest in gamification and budget utility (proven retention drivers) |
| Competition from existing apps (PriceOye, etc.) | High | Medium | Differentiate with budget intelligence + wallet integration + AR |
| Monetization challenges | Medium | High | Commission from stores, premium features (analytics), referral fees |
| Team bandwidth/skill gaps | Medium | Medium | Hire Rust + Python + ML engineers with bilingual capabilities |

---

## 23. Implementation Checklist for Launch Readiness

### Pre-Launch (Week 8-10)

#### Backend
- [ ] All MVP API endpoints passing integration tests
- [ ] JWT auth with refresh token rotation implemented
- [ ] Rate limiting configured on API gateway (100 req/min per user, 1000 req/min per IP)
- [ ] PostgreSQL backups configured (daily automated + WAL streaming)
- [ ] Redis cache hit rate > 80% for product searches
- [ ] Error tracking (Sentry) integrated and tested
- [ ] Health check endpoints working for all services
- [ ] Graceful degradation for dependent services (e.g., Elasticsearch fallback)

#### Frontend/PWA
- [ ] PWA audit score >= 90 (Lighthouse)
- [ ] Offline mode working for product catalog (cached via service worker)
- [ ] Urdu RTL rendering verified on 5+ devices
- [ ] Dark mode tested on OLED and LCD screens
- [ ] Page load time < 3s on simulated 3G (Slow 3G throttling)
- [ ] Touch targets >= 44x44px on all interactive elements
- [ ] Service worker handles offline search gracefully ("You're offline. Showing cached results.")

#### AI/ML
- [ ] Recommender model trained on seed data (cold-start handled with popularity)
- [ ] Chat assistant prompt-tested with 50+ edge cases (out-of-scope, unsafe, multilingual)
- [ ] Voice search ASR accuracy verified: Urdu WER <= 12%, English <= 8%
- [ ] Milvus/Pinecone index populated with product embeddings
- [ ] Model inference latency within SLOs

#### Security
- [ ] OWASP Top 10 scan completed (0 critical, 0 high)
- [ ] JWT secret rotated from default; using RS256
- [ ] All API endpoints require authentication (except /auth, /health)
- [ ] Cloudflare WAF enabled with rate limiting
- [ ] TLS 1.3 enforced; HTTP redirects to HTTPS
- [ ] Secrets scanned in repo (no credentials committed)

#### Data & Privacy
- [ ] Privacy policy and ToS displayed and consented during signup
- [ ] Data retention policy implemented (automated cleanup jobs)
- [ ] User data export endpoint implemented
- [ ] Account deletion flow implemented (hard delete after 30-day grace)
- [ ] Location consent granular: none / approximate / precise
- [ ] Analytics tracking with opt-in/opt-out

#### Monitoring
- [ ] Grafana dashboards for all critical metrics
- [ ] Prometheus alerts configured (p99 latency, error rate, budget)
- [ ] PagerDuty on-call rotation set up
- [ ] Feature flags operational (Flagsmith)
- [ ] Synthetic monitoring (Playwright checks every 5 min)
- [ ] Log aggregation (Loki) with searchable structured logs

#### Operations
- [ ] CI/CD pipeline green for all services
- [ ] Docker images optimized (< 200MB for Rust services, < 1GB for Python)
- [ ] Kubernetes resource limits and HPA configured
- [ ] Database migration strategy tested (zero-downtime)
- [ ] Rollback plan documented and tested
- [ ] Incident response runbook written

#### Go/No-Go Criteria
- [ ] DAU on beta: >= 200 organic users
- [ ] Search latency P99: < 500ms
- [ ] Crash-free rate: >= 99.5%
- [ ] Zero-result rate: < 5%
- [ ] Budget creation rate: >= 25%
- [ ] NPS on beta: >= 30
- [ ] All critical and high security findings resolved

---

*This specification is a living document. Update as architecture decisions change, new risks emerge, and user feedback shapes the product roadmap.*
