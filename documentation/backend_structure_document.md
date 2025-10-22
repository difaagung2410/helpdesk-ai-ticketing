# Backend Structure Document

## 1. Backend Architecture

We built the backend using Next.js API Routes, keeping serverless functions and business logic close together. Here’s how it’s organized and why it works:

•  **Framework & Design Pattern**  
   - Next.js API Routes handle incoming HTTP requests in a folder-based routing system.  
   - Code is split into small, focused files: each API route does one job (CRUD for tickets, user auth, AI queries).  
   - We follow a simple MVC-like approach:  
     •  **Models** live in the `db/schema` folder (Drizzle ORM definitions).  
     •  **Controllers** are the API route handlers in `app/api`.  
     •  **Services/Repositories** sit between controllers and the database for clean queries.

•  **Scalability**  
   - Serverless functions on Vercel scale automatically with traffic.  
   - Database connections are pooled by the Postgres driver.  
   - Easy to add more API routes (for example, analytics, reporting).

•  **Maintainability**  
   - TypeScript everywhere ensures that data shapes match expectations.  
   - Small, focused files make it easy to find and update logic.  
   - Drizzle ORM keeps schema definitions and TypeScript types in sync.

•  **Performance**  
   - Lightweight API handlers load only what they need.  
   - Vercel’s edge network and built-in caching speed up responses for static or semi-static data.  
   - Database queries are optimized through indexed columns and enum types for ticket status.

---

## 2. Database Management

We use a single relational database powered by PostgreSQL. Here’s how we handle data:

•  **Type**: SQL (relational)  
•  **System**: PostgreSQL  
•  **ORM**: Drizzle ORM (TypeScript-first)  

**Data Flow**

1.  API route receives a request (for example, `POST /api/tickets`).  
2.  Input is validated (using Drizzle types or a validation library like Zod).  
3.  Drizzle ORM builds and runs a SQL query against PostgreSQL.  
4.  The database returns results, which are transformed into TypeScript objects.  
5.  The API route sends a JSON response to the client.

**Management Practices**

- **Migrations & Version Control**: Schema files live in source control. We can add migration scripts or use Drizzle’s migration tool.  
- **Backups & Snapshots**: We schedule daily backups on the managed database provider.  
- **Connection Pooling**: Handled by the Postgres client, or optionally PgBouncer for heavy loads.

---

## 3. Database Schema

### Human-Readable Overview

**Users Table**  
Holds user profiles and login credentials.

•  id (unique identifier)  
•  email (unique)  
•  passwordHash  
•  createdAt, updatedAt timestamps  

**Sessions Table**  
Managed by the authentication library to track active sessions.

•  id  
•  userId (foreign key to Users)  
•  expiresAt  
•  sessionToken  

**Tickets Table**  
Stores helpdesk tickets and their statuses.

•  id  
•  title  
•  description  
•  status (enum: open, on-progress, resolved, done)  
•  userId (foreign key to Users)  
•  createdAt, updatedAt timestamps  

### SQL Schema (PostgreSQL)

```sql
-- Users
CREATE TABLE users (
  id             SERIAL PRIMARY KEY,
  email          VARCHAR(255) NOT NULL UNIQUE,
  password_hash  TEXT NOT NULL,
  created_at     TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at     TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Sessions
CREATE TABLE sessions (
  id             SERIAL PRIMARY KEY,
  user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_token  TEXT NOT NULL UNIQUE,
  expires_at     TIMESTAMP WITH TIME ZONE NOT NULL
);

-- Enum type for ticket status
DO $$ BEGIN
  CREATE TYPE ticket_status AS ENUM ('open', 'on-progress', 'resolved', 'done');
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- Tickets
CREATE TABLE tickets (
  id             SERIAL PRIMARY KEY,
  title          VARCHAR(255) NOT NULL,
  description    TEXT,
  status         ticket_status NOT NULL DEFAULT 'open',
  user_id        INTEGER NOT NULL REFERENCES users(id) ON DELETE SET NULL,
  created_at     TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at     TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 4. API Design and Endpoints

We follow a RESTful style with clean route organization under `/api`.

**Authentication** (via `better-auth`)

•  `POST /api/auth/register` – Create a new user.  
•  `POST /api/auth/login` – User logs in, returns a session token.  
•  `POST /api/auth/logout` – Invalidate the user’s session.

**Tickets**

•  `GET  /api/tickets` – List all tickets for the authenticated user.  
•  `POST /api/tickets` – Create a new ticket (title, description).  
•  `GET  /api/tickets/:id` – Get details of a single ticket.  
•  `PATCH /api/tickets/:id` – Update fields like status or description.  
•  `DELETE /api/tickets/:id` – Remove a ticket.

**AI Assistant**

•  `POST /api/ai/ask` – Send a user question to the AI service and return a response.

Each route:

- Validates inputs (Zod or custom checks).  
- Checks the user’s session/token.  
- Calls a repository function to interact with the database or external API.  
- Returns a structured JSON response with success/error fields.

---

## 5. Hosting Solutions

**Primary Platform**: Vercel (serverless functions + static asset hosting)

•  **Reliability**: 99.99% uptime SLA, automatic failover.  
•  **Scalability**: Functions scale to zero when idle and spin up on demand.  
•  **Cost**: Pay-as-you-go for function invocations and bandwidth.

**Database Hosting**: Managed PostgreSQL (e.g., Supabase, ElephantSQL)

•  Automated backups and point-in-time recovery.  
•  Built-in monitoring dashboards.  
•  SSL/TLS encryption in transit and at rest.

**Development Environment**: Local Docker setup

•  Runs PostgreSQL in a container for parity with production.  
•  Ensures consistent schema and seed data across machines.

---

## 6. Infrastructure Components

•  **Load Balancer & Edge Network**  
   - Vercel’s global edge network routes users to the nearest serverless endpoint.  
   - Static files served from CDN edge caches.

•  **Caching**  
   - HTTP caching headers (`Cache-Control`, `ETag`) on static assets.  
   - SWR or React Query on the frontend to cache API responses briefly.

•  **Database Connection Pooling**  
   - Managed by the Node Postgres driver or a pooled proxy like PgBouncer.

•  **Content Delivery**  
   - Assets (CSS, JS, images) delivered via Vercel’s CDN.  
   - API responses benefit from edge caching when appropriate.

---

## 7. Security Measures

•  **Authentication & Authorization**  
   - `better-auth` handles password hashing (bcrypt) and session tokens.  
   - API routes check the session token before processing requests.  
   - Role-based checks can be layered in (user vs. agent).

•  **Data Encryption**  
   - TLS for all client-server and server-database connections.  
   - Database encrypted at rest by the managed provider.

•  **Input Validation**  
   - Zod or custom checks ensure incoming requests match expected shapes and types.  
   - Invalid data is rejected with 4xx errors before hitting the database.

•  **CSRF & XSS Protection**  
   - Next.js API Routes only accept JSON.  
   - Use of safe cookies (`HttpOnly`, `SameSite=Strict`, `Secure`).

•  **Environment Variables**  
   - Secrets (DB URLs, API keys) stored in Vercel’s environment settings, not in source code.

---

## 8. Monitoring and Maintenance

•  **Error Tracking**  
   - Integrate a service like Sentry for catching runtime errors in serverless functions.  
   - Slack or email alerts on critical issues.

•  **Performance Monitoring**  
   - Vercel Insights for function latency and cold-start times.  
   - Postgres performance metrics (CPU, query times) via the managed provider dashboard.

•  **Logging**  
   - Structured logs (JSON) from API routes piped to Vercel logs or an external log aggregator.  
   - Access logs for auditing.

•  **CI/CD & Testing**  
   - GitHub Actions run linting, type checks, unit tests on every PR.  
   - Automated integration tests for key endpoints.

•  **Backup & Recovery**  
   - Daily database snapshots.  
   - Test restore procedures quarterly.

---

## 9. Conclusion and Overall Backend Summary

This backend is built to be:

•  **Secure** (strong auth, encrypted transport, input validation)  
•  **Scalable** (serverless functions, managed database)  
•  **Maintainable** (TypeScript, Drizzle ORM, clear folder structure)  
•  **Performant** (edge network, caching, optimized queries)

Key features align perfectly with the project goals:

•  **User Authentication & Authorization** – ready to extend with roles  
•  **Ticket Management** – status-driven workflow stored in Postgres  
•  **AI Assistant** – dedicated API route for conversational support  

Uniquely, we combine the simplicity of serverless Next.js Routes with the type safety of Drizzle ORM and a global CDN edge, delivering a helpdesk system that’s easy to maintain and quick to roll out updates. This robust foundation ensures you can focus on building new features—like real-time updates or advanced analytics—without worrying about core infrastructure.