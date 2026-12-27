# Raysteeds Energy API Backend

**Centralized REST API powering the Raysteeds Energy digital ecosystem.**

A modular backend application developed for Raysteeds Energy Private Limited, providing structured APIs, database management, authentication, content management, customer inquiry handling, and integrations for the public website and administration panel.

---

## Overview

Raysteeds Energy API is the central backend service connecting the company's digital platforms through a unified REST API architecture.

The backend manages website content, business information, solar product catalogs, government schemes, customer inquiries, media assets, and administrative operations.

### Application Ecosystem

| Application | Technology | Purpose |
|---|---|---|
| Public Website | Next.js, React.js | Customer-facing website and dynamic content |
| Admin Panel | React.js | Content management and business operations |
| Backend API | Node.js, Express.js | REST API and business logic |
| Database | PostgreSQL (pg, connection pool) | Data storage and management |
| Authentication | JWT, RBAC | Secure authentication and authorization |
| File Storage | Cloudflare R2 (S3 compatible) | Media and document management |

### System Architecture

```text
                 RAYSTEEDS ENERGY ECOSYSTEM
                            |
             +--------------+--------------+
             |                             |
       NEXT.JS WEBSITE                REACT ADMIN PANEL
       Public Platform                Management Platform
             |                             |
             |          REST API           |
             +--------------+--------------+
                            |
                   NODE.JS / EXPRESS
                      BACKEND API
                            |
             +--------------+--------------+
             |              |              |
         Controllers     Middleware     Services
             |              |              |
             +--------------+--------------+
                            |
                      POSTGRESQL DATABASE
                       PG CONNECTION POOL
```

---

## Technology Stack

| Category | Technology |
|---|---|
| Runtime | Node.js |
| Backend Framework | Express.js |
| Database | PostgreSQL |
| Driver | pg (node-postgres) |
| Authentication | JSON Web Tokens (JWT) |
| Authorization | Role-Based Access Control (RBAC) |
| Password Security | bcrypt |
| File Upload | Multer |
| Cloud Storage | AWS S3 / Cloudflare R2 Integration |
| Environment Management | dotenv |
| API Architecture | RESTful APIs |
| Package Manager | npm / Yarn |

---

## Core Features & Modules

### 1. Public Website APIs

APIs consumed by the Next.js public website.

- Dynamic homepage content and section management.
- About Us and Contact Us page information.
- Solar products and product detail management.
- Government solar schemes and subsidy information.
- Portfolio and completed project showcases.
- Blogs and educational content.
- Customer testimonials and reviews.
- Capturing Moments image and video galleries.
- Global website settings and SEO metadata.
- Customer inquiries and lead submissions.

### 2. Admin CMS APIs

Protected APIs consumed by the React administration panel.

- Dashboard and content management operations.
- Dynamic homepage section management.
- Homepage section visibility and content controls.
- About Us and Contact Us page editors.
- Blog management and publishing operations.
- Solar product management.
- Government scheme management.
- Portfolio and project management.
- Testimonials management.
- Capturing Moments media management.
- Global website settings and SEO configuration.
- Media and document uploads.

### 3. Lead Management System

- Public customer inquiry submission.
- Solar calculator inquiry capture.
- Contact form and website CTA lead capture.
- Administrative lead listing and management.
- Lead status updates and tracking.
- Customer inquiry management.

### 4. Authentication & Authorization

- Secure administrator login.
- JWT-based authentication.
- Token verification middleware.
- Password hashing and verification.
- Role-based access management.
- Permission-based API authorization.
- Protected administrative routes.

### 5. Database Management

- PostgreSQL integration through node-postgres.
- SQL migrations (database/migrations) and model definitions (models).
- Structured data management.
- Schema validation.
- Database query management through providers.
- Centralized database connection configuration.

### 6. Media Management

- Image and document upload handling.
- File validation and processing.
- Cloud storage integration.
- Media asset management for website content.

---

## Project Structure

```text
raysteeds-energy-api/
│
├── config/
│   └── db.js
│
├── controllers/
│   ├── Authentication Controllers
│   ├── Homepage Controllers
│   ├── Content Page Controllers
│   ├── Products Controllers
│   ├── Schemes Controllers
│   ├── Blogs Controllers
│   ├── Portfolio Controllers
│   ├── Testimonials Controllers
│   ├── Leads Controllers
│   ├── Users Controllers
│   └── Settings Controllers
│
├── middlewares/
│   ├── auth.js
│   └── permission.js
│
├── models/
│   ├── User Models
│   ├── Homepage Models
│   ├── Content Models
│   ├── Product Models
│   ├── Scheme Models
│   ├── Lead Models
│   └── Settings Models
│
├── providers/
│   └── Database Providers
│
├── routes/
│   └── routes.js
│
├── services/
│   ├── const.js
│   ├── jwt.js
│   ├── common.js
│   └── file-uploader.js
│
├── .env.example
├── .gitignore
├── app.js
├── package.json
└── README.md
```

*Note: The structure above represents the major application layers and modules. Refer to the actual source files for the complete directory structure.*

---

## Getting Started

### Prerequisites

Ensure the following tools are installed:

- Node.js (LTS version)
- npm or Yarn
- PostgreSQL 14+
- Git

### 1. Clone Repository

```bash
git clone https://gitlab.com/raysteeds/raysteeds-energy-api.git

cd raysteeds-energy-api
```

### 2. Install Dependencies

Using npm:

```bash
npm install
```

Using Yarn:

```bash
yarn install
```

### 3. Environment Configuration

Create a `.env` file in the project root using `.env.example` as a reference.

```bash
cp .env.example .env
```

Configure the required environment variables according to your application setup.

Example:

```env
NODE_ENV=development
PORT=5000
API_PREFIX=/api

# PostgreSQL
PG_HOST=your_postgres_host
PG_PORT=5432
PG_DATABASE=raysteeds_energy
PG_USER=your_db_user
PG_PASSWORD=your_db_password
PG_POOL_MAX=10
PG_SSL=false

# Cloudflare R2
S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
S3_ACCESS_KEY=your_r2_access_key_id
S3_SECRET_KEY=your_r2_secret_access_key
S3_BUCKET_NAME=your_bucket
S3_REGION=auto
S3_FORCE_PATH_STYLE=true

JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d
```

**Important:** Never commit `.env` files, database credentials, API keys, or production secrets to Git.

### 4. Start Development Server

```bash
npm run dev
```

### 5. Start Production Server

```bash
npm start
```

The API server will run using the configured port.

Example:

```text
http://localhost:5000/api
```

*The actual port, scripts, and API prefix depend on the project configuration.*

---

## API Modules Overview

### Public API Modules

| Module | Description |
|---|---|
| Authentication | User authentication endpoints |
| Homepage | Dynamic homepage content |
| About | Company information |
| Contact | Contact information and inquiries |
| Products | Solar product listings and details |
| Schemes | Government schemes and subsidies |
| Blogs | Blog listings and details |
| Portfolio | Completed projects and case studies |
| Testimonials | Customer feedback |
| Capturing Moments | Project images and videos |
| Leads | Customer inquiries |
| Settings | Website configuration and SEO |

### Admin API Modules

| Module | Description |
|---|---|
| Dashboard | Administrative data management |
| Homepage Management | Homepage sections and visibility |
| Page Management | Dynamic page content editing |
| Product Management | Product CRUD operations |
| Scheme Management | Government scheme management |
| Blog Management | Blog CRUD and publishing |
| Portfolio Management | Project and case study management |
| Testimonial Management | Customer review management |
| Moments Management | Media gallery management |
| Lead Management | Customer inquiry tracking |
| User Management | Administrative user management |
| Settings Management | Global website configuration |
| File Management | Media and document uploads |

---

## Security & Best Practices

- JWT-based authentication for protected resources.
- Role-based and permission-based authorization.
- Secure password hashing.
- Environment-based application configuration.
- Centralized request validation and error handling.
- Protected administrative endpoints.
- Secure file upload handling.
- Sensitive environment files excluded from version control.
- Separation of controllers, providers, models, and services.

---

## Development Guidelines

- Follow the existing project architecture.
- Keep controllers focused on HTTP request and response handling.
- Use providers for database operations and business logic separation.
- Maintain reusable middleware and service utilities.
- Follow consistent API response structures.
- Validate incoming request data.
- Keep environment-specific configuration outside source code.
- Avoid committing generated files and unnecessary dependencies.

---

## Environment & Deployment

The application supports environment-specific configuration for development and production deployments.

Deployment configuration should include:

- Node.js runtime environment.
- PostgreSQL connection pool (config/db.js).
- Environment variables and application secrets.
- Cloud storage credentials.
- CORS and allowed frontend origins.
- Production server configuration.
- Logging and error monitoring.

---

## Related Applications

The backend integrates with the following Raysteeds Energy applications:

- **Public Website:** Next.js-based customer-facing platform.
- **Admin Panel:** React.js-based content and operations management platform.
- **Backend API:** Node.js and Express.js REST API.
- **Database:** PostgreSQL with node-postgres (pg).

---

## License & Ownership

**Raysteeds Energy Private Limited**

Internal proprietary software developed for Raysteeds Energy's digital platforms and business operations.

Copyright © 2026 Raysteeds Energy Private Limited. All rights reserved.

---

## PostgreSQL Database (Sequelize + pg)

Code layout follows the Cosmify CRM API: `models/<table>.js` (Sequelize models, auto-loaded by `models/index.js`),
`migrations/<timestamp>-create-<table>.js`, `providers/provider.<table>.js`, `controllers/controller.<table>.js`,
a single `routes/routes.js`, `services/const.js` + `services/messages.js`, `utils/AppError.js` and
`middlewares/error-handler.js`. Connection details come from `.env` (`PG_*`) through `config/config.cjs`.

| Command | What it does |
|---|---|
| `npm run migrate` | Creates / updates all tables (`migrations`) |
| `npm run migrate:undo` | Reverts the last migration (`migrate:reset` reverts all and re-applies) |
| `npm run seed` | Seeds settings, pages and all collections; skips anything already present |
| `npm run db:setup` | migrate + seed |

Tables: `users`, `settings`, `pages` (home / about / contact sections as JSONB, plus the banner / header / CTA / SEO
sections of the listing pages), `blogs`, `products`, `schemes`, `portfolios`, `testimonials`, `capturing_moments`.
All tables use `created_at / updated_at / deleted_at` (soft delete) and `created_by / updated_by`.

### Routes (prefix `/api/v1`)

- Public: `GET /public/settings`, `/public/pages/:page_key`, `/public/blogs`, `/public/blogs/:slug`, `/public/products`,
  `/public/products/:slug`, `/public/schemes`, `/public/schemes/:slug`, `/public/portfolios`, `/public/testimonials`,
  `/public/capturing-moments?media_type=photo|video`.
- Auth: `POST /auth/login`, `GET|PUT /auth/profile`, `POST /auth/change-password`.
- Admin (JWT + permission): `/settings`, `/settings/:section`, `/pages/:page_key`, `/pages/:page_key/:section`, `/users`, and for
  each of `blogs, products, schemes, portfolios, testimonials, capturing-moments`:
  `GET|POST /<resource>`, `PUT /<resource>/bulk`, `GET|PUT|DELETE /<resource>/:id`
  (moments: `PUT /capturing-moments/bulk/:media_type`). `POST /file/upload` uploads to Cloudflare R2.

The home page (`GET /public/pages/home`) only returns light-weight card lists; the number of cards comes from the `count`
of each section configured in the admin panel (default: 3 blogs, 3 schemes, 6 products).
