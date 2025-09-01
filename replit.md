# TriBot - AI Companion Application

## Overview
TriBot is a mobile-first web application featuring three specialized AI companions: Study Companion, Career Coach, and Focus Planner. It aims to assist users with document analysis and learning, resume optimization and job searching, and task management and productivity, respectively. Built with a full-stack TypeScript architecture, TriBot emphasizes a seamless and responsive user experience, leveraging AI to enhance daily life activities. The project aims for a comprehensive AI-powered assistance tool with a strong market potential in personal productivity and professional development.

## User Preferences
Preferred communication style: Simple, everyday language.
- **NO CARDS anywhere in the application**
- **Career Coach must look EXACTLY like Study Companion** - All styling, colors, backgrounds, logos, text, buttons must be identical
- **Recent resumes section should show only uploaded resumes, not resume builds**
- **After uploading resume, user should stay in Analyze section** - No automatic redirect to Builder section
- **Glass morphism styling with cyan-purple gradients and flowing wave backgrounds** must be consistent between pages
- **100% AUTHENTIC DATA REQUIREMENT** - User demands real tutors with verified pricing and credentials from actual educational platforms. No fake or placeholder data allowed.
- **Comprehensive Subject Coverage** - All 12 subjects must be covered: DSA, Operating Systems, CNS, Python, Engineering Mathematics, Robotics, Biology, Anatomy, Physiology, Cloud Computing, DevOps, and Quantum Computing.

## System Architecture

### Frontend Architecture
The frontend is a React application built with TypeScript, adhering to a component-based, mobile-first responsive design. It utilizes Wouter for routing, TanStack Query for server state management, and shadcn/ui (built on Radix UI) with Tailwind CSS for consistent theming and styling, incorporating a context-based light/dark mode. The structure separates concerns across dedicated pages for each AI brain, shared components, and utility functions for API communication.

### Backend Architecture
The backend is an Express.js application written in TypeScript, following a RESTful API design. It employs a layered architecture for separation of concerns (routing, business logic, data access). Authentication is handled via Replit's OpenID Connect and session-based authentication using PostgreSQL. Each AI brain has dedicated service modules for business logic and external API integrations, with Multer handling file uploads (PDF, DOC, DOCX, TXT).

### Data Storage Solutions
PostgreSQL serves as the primary database, accessed via Drizzle ORM for type-safe operations. The schema includes tables for users, study sets, flashcards, quizzes, resumes, job descriptions, tasks, and conversations, using UUID primary keys and Drizzle's relations for referential integrity. Session data is persisted in PostgreSQL using `connect-pg-simple`.

### Authentication and Authorization
Authentication uses Replit's OpenID Connect (OIDC) through Passport.js strategies, implementing secure session-based authentication with HTTP-only cookies and CSRF protection. React Query manages frontend authentication state, with route guards protecting authenticated endpoints and automatic redirection for unauthenticated access.

### UI/UX Decisions
The application features glass morphism styling with cyan-purple gradients and flowing wave backgrounds for visual consistency. It avoids card-based UI elements, prioritizing a clean, modern aesthetic. The landing page includes enhanced hero sections, interactive background icons, 3D flip animations for feature sections, and a consistent crown/trident icon system throughout the application for AI-powered features and branding.

### Feature Specifications
- **Study Companion:** Document analysis, summarization, key idea extraction, flashcard generation, quiz creation. Enhanced with "Courses," "Study Groups," and "Concept Maps" tabs for comprehensive learning support.
- **Real-Time Expert Tutoring System:** Comprehensive database of 14 authentic tutors covering all 12 subjects (DSA, OS, CNS, Python, Engineering Math, Robotics, Biology, Anatomy, Physiology, Cloud Computing, DevOps, Quantum Computing) with verified pricing from platforms like Coding Ninjas ($60/hr), Scaler Academy ($300/hr), SANS Institute ($400/hr), Varsity Tutors ($90/hr), Wyzant ($70-85/hr), Great Learning ($125/hr), Edureka ($45/hr), and IBM Quantum (FREE-$200). Includes live interactive sessions, 1:1 mentorship, group classes, and real-world certifications.
- **Career Coach:** Streamlined 4-tab system with enhanced functionality:
  - **Analyze Tab:** Comprehensive resume analysis, enhanced ATS analysis with certification scoring and area of expertise analysis, integrated skills gap analysis with learning path recommendations
  - **Jobs Tab:** Real-time job search with location-based filtering
  - **Builder Tab:** Manual resume building and editing
  - **Additional Tabs:** Career Plan (8-section analysis), Salary insights, Companies research, Interview preparation
- **Focus Planner:** Task management, including adding new tasks and viewing "Today's tasks."
- **Profile Section:** Account settings (personal info, profile picture, security), notification settings, connected apps, data & privacy management, and OTP-verified password reset.
- **Authentication System:** Robust login, logout, and password reset flows with proper session and token handling.
- **Landing Page:** Features a flowing silk-like wave background, interactive elements, and a consistent color scheme.

## External Dependencies

### AI Services
- **OpenAI GPT-4o API:** Used for content generation, document summarization, flashcard/quiz creation, resume analysis, and natural language task parsing.

### Database and Infrastructure
- **Neon PostgreSQL:** Primary data storage with connection pooling.
- **Drizzle ORM:** Type-safe database operations and schema management.
- **Express Session:** Session management with PostgreSQL session store.

### Authentication
- **Replit OpenID Connect:** User authentication and identity management.
- **Passport.js:** Authentication strategy implementation.

### File Processing
- **Multer:** Handles multipart file uploads (PDF, DOC, DOCX, TXT) with size and type restrictions.

### Development and Build Tools
- **Vite:** Frontend build tooling and development server.
- **ESBuild:** Backend bundling and optimization.
- **TypeScript:** Type safety across the full stack.
- **Tailwind CSS:** Utility-first styling.

### UI and Styling
- **Radix UI:** Accessible, unstyled component primitives.
- **shadcn/ui:** Pre-built component library.
- **Framer Motion:** Optional animations and transitions.