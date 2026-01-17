# MONXTER MODS - APK Download Platform

## Overview

MONXTER MODS is a full-stack web application for browsing, downloading, and managing Android APK files. The platform features a public-facing storefront for users to discover and download APKs, along with an admin dashboard for content management. Built with React on the frontend and Express on the backend, it uses PostgreSQL for data persistence and integrates with Google Cloud Storage for file hosting.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state caching and synchronization
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **UI Components**: shadcn/ui component library (Radix UI primitives with custom styling)
- **Animations**: Framer Motion for page transitions and micro-interactions
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ESM modules)
- **API Design**: RESTful endpoints defined in `shared/routes.ts` with Zod schema validation
- **Database ORM**: Drizzle ORM with PostgreSQL dialect
- **Authentication**: Replit Auth (OpenID Connect) with Passport.js, session storage in PostgreSQL
- **File Uploads**: Presigned URL pattern using Google Cloud Storage and Uppy on the client

### Data Storage
- **Primary Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts` for main entities, `shared/models/auth.ts` for auth tables
- **Key Tables**:
  - `users`: User accounts with role-based access (admin/user)
  - `sessions`: Session storage for authentication
  - `apks`: APK metadata including title, description, version, category, file URLs, download counts

### Authentication & Authorization
- Replit Auth integration via OpenID Connect
- Session-based authentication with PostgreSQL session store
- Role-based access control: `admin` role required for APK management operations
- Protected routes handled at both API level (middleware) and client level (route guards)

### File Storage Pattern
- Object Storage integration with Google Cloud Storage
- Presigned URL upload flow:
  1. Client requests upload URL from `/api/uploads/request-url`
  2. Server generates presigned URL
  3. Client uploads directly to cloud storage
- Uppy library used for file upload UI and progress tracking

### Project Structure
```
├── client/           # React frontend
│   └── src/
│       ├── components/  # UI components
│       ├── hooks/       # React hooks (auth, data fetching)
│       ├── pages/       # Route components
│       └── lib/         # Utilities
├── server/           # Express backend
│   ├── replit_integrations/  # Auth and object storage modules
│   └── routes.ts     # API route definitions
├── shared/           # Shared code between client/server
│   ├── schema.ts     # Database schema
│   ├── routes.ts     # API route contracts
│   └── models/       # Data models
└── migrations/       # Drizzle database migrations
```

## External Dependencies

### Database
- **PostgreSQL**: Primary database, connection via `DATABASE_URL` environment variable
- **Drizzle Kit**: Database migrations with `db:push` command

### Cloud Services
- **Google Cloud Storage**: File hosting for APK files and icons via `@google-cloud/storage`
- **Replit Sidecar**: Local credential provider for cloud storage authentication

### Authentication
- **Replit Auth**: OpenID Connect provider (issuer URL: `https://replit.com/oidc`)
- Required environment variables: `ISSUER_URL`, `REPL_ID`, `SESSION_SECRET`

### Third-Party Libraries
- **Uppy**: File upload handling with AWS S3-compatible presigned URLs
- **Passport.js**: Authentication middleware with OpenID Connect strategy
- **connect-pg-simple**: PostgreSQL session store for Express sessions

### Development Tools
- **Vite**: Development server with HMR
- **esbuild**: Production bundling for server code
- **TypeScript**: Type checking across the entire codebase