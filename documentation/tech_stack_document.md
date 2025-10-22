# Tech Stack Document

This document explains, in everyday terms, the technology choices behind the **Helpdesk AI Ticketing System**. Each section shows what we picked, why we picked it, and how it helps users and developers.

## 1. Frontend Technologies

We chose a set of tools that let us build a fast, clear, and attractive user interface for submitting and tracking helpdesk tickets.

- **Next.js (App Router)**
  • Provides page routing, server-side rendering, and API endpoints in one framework.  
  • Lets us load pages quickly (good for user experience) and handle data securely on the server.

- **React**
  • The core library for building reusable UI components (buttons, tables, forms).  
  • Makes it easy to update parts of the page without reloading everything.

- **shadcn/ui**
  • A ready-made collection of React-based UI components (cards, tables, badges, dialogs).  
  • Speeds up development and ensures a consistent look and feel for ticket lists and status labels.

- **Tailwind CSS**
  • A utility-first styling framework that lets us write CSS quickly and uniformly.  
  • Simplifies theming (light/dark mode) and responsive layouts for mobile and desktop.

- **Lucide React**
  • A library of simple, customizable icons (e.g., status symbols for open or closed tickets).  
  • Helps convey meaning at a glance.

- **Recharts**
  • A charting library for React.  
  • Enables ticket statistics and visual reports (e.g., number of resolved tickets over time).

- **Sonner**
  • A lightweight notifications library.  
  • Displays success or error messages ("Ticket created!", "Update failed.") without page reloads.

- **TypeScript**
  • Adds type safety to JavaScript, catching mistakes early in development.  
  • Ensures components and data structures (like ticket objects) are used correctly.

## 2. Backend Technologies

Our backend choices power data storage, authentication, and the “brains” behind AI features.

- **Next.js API Routes**
  • Allows us to build RESTful endpoints (`/api/tickets`, `/api/ai/ask`) alongside our pages.  
  • Keeps frontend and backend code in one project, simplifying development.

- **better-auth**
  • A secure user authentication and authorization library.  
  • Manages user sign-up, login, logout, and session handling out of the box.

- **PostgreSQL**
  • A robust, open-source relational database.  
  • Stores user accounts, tickets, comments, and relationships between them.

- **Drizzle ORM**
  • A TypeScript-first ORM (Object-Relational Mapper).  
  • Lets us define database schemas in code (e.g., `tickets` table with `status` enum) and run safe migrations.

- **Zod** (optional but recommended)
  • A schema validation library.  
  • Ensures incoming data (like new ticket details) meets expected formats before saving to the database.

## 3. Infrastructure and Deployment

We set up a modern development environment and a reliable hosting pipeline.

- **Docker**
  • Containerizes the application and database (PostgreSQL) so your local setup matches production.  
  • One command brings up the entire environment, avoiding “works on my machine” issues.

- **Vercel**
  • A cloud platform tailored for Next.js.  
  • Handles building, deploying, and serving our app with minimal configuration.

- **Git & GitHub**
  • Version control via Git for tracking changes and collaborating.  
  • GitHub for code hosting, pull requests, and issue tracking.

- **GitHub Actions**
  • Automates testing and builds on every push or pull request.  
  • Ensures code quality checks (linting, type checks) before merging.

## 4. Third-Party Integrations

These services extend core functionality without heavy in-house development.

- **AI Service (e.g., OpenAI or Anthropic)**
  • Powers the AI chat assistant for answering user questions or guiding ticket resolution.  
  • Integrated via a secure API endpoint (`/api/ai/ask`).

- **Email Sending (Resend or Nodemailer)**
  • Sends notifications when tickets are created or status changes.  
  • Runs in the background, so users get timely updates without slowing down the main app.

- **WebSockets or Server-Sent Events** (optional)
  • Enables real-time pushes (e.g., ticket status updates) to the user’s dashboard.  
  • Improves the interactive feel, so users don’t need to refresh manually.

## 5. Security and Performance Considerations

We built in safeguards and optimizations to keep data safe and the experience smooth.

- **Authentication & Authorization**
  • `better-auth` handles secure password hashing and session tokens.  
  • Role-based access can be added (regular users vs. helpdesk agents).

- **Data Validation**
  • Using Zod on every API route prevents invalid or malicious payloads.  
  • Protects database integrity and helps prevent runtime errors.

- **Environment Variables**
  • Secrets (API keys, database URLs) are stored outside of code in secure environment variables.  
  • Prevents accidental exposure in public repositories.

- **HTTPS & CDN**
  • Vercel automatically provides HTTPS and global content delivery, speeding up load times worldwide.  
  • Static assets (CSS, images) are served from edge servers.

- **Code Splitting & Caching**
  • Next.js breaks code into small bundles, loading only what’s needed per page.  
  • Built-in caching and incremental static regeneration reduce server load and improve response times.

## 6. Conclusion and Overall Tech Stack Summary

Our choices align tightly with the project’s goal: a secure, scalable, and user-friendly AI-powered helpdesk ticketing system.

- We use **Next.js** and **React** for a unified frontend/backend codebase, enhanced by **shadcn/ui** and **Tailwind CSS** for rapid, consistent interface design.
- User management is covered securely via **better-auth**, with **PostgreSQL** and **Drizzle ORM** ensuring reliable data storage and type safety.
- **Docker** and **Vercel** guarantee smooth development-to-production workflows, backed by **GitHub Actions** for continuous quality checks.
- Third-party services like an **AI provider** and **email API** accelerate key features without reinventing the wheel.
- Security measures (data validation, HTTPS, role-based sessions) and performance optimizations (code splitting, CDN, edge caching) deliver a safe, responsive experience.

Together, these technologies form a modern, maintainable foundation that meets user needs today and can grow with new features tomorrow.