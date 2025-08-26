# TriBot - AI Companion Application

## Overview

TriBot is a mobile-first web application that provides users with three specialized AI "brains" to help with different aspects of their daily life. The application features a Study Companion for document analysis and learning tools, a Career Coach for resume optimization and job search assistance, and a Focus Planner for task management and productivity. Built as a full-stack TypeScript application, TriBot leverages modern web technologies to deliver a seamless, responsive experience across devices.

## User Preferences

Preferred communication style: Simple, everyday language.

### Critical Design Requirements (August 26, 2025)
- **NO CARDS anywhere in the application** - User emphasized this repeatedly as critical requirement
- **Career Coach must look EXACTLY like Study Companion** - All styling, colors, backgrounds, logos, text, buttons must be identical
- **Recent resumes section should show only uploaded resumes, not resume builds**
- **After uploading resume, user should stay in Analyze section** - No automatic redirect to Builder section
- **Glass morphism styling with cyan-purple gradients and flowing wave backgrounds** must be consistent between pages

## System Architecture

### Frontend Architecture
The client-side application is built using React with TypeScript, implementing a component-based architecture with a focus on mobile-first responsive design. The application uses Wouter for lightweight client-side routing and TanStack Query for efficient server state management and caching. The UI follows a design system approach using shadcn/ui components built on top of Radix UI primitives, styled with Tailwind CSS for consistent theming and responsive layouts.

The frontend implements a context-based theme system supporting light and dark modes, with state management handled through React Query for server state and local React state for UI interactions. The application structure separates concerns with dedicated pages for each AI brain (Study, Career, Focus), shared components for common UI elements, and utility functions for API communication.

### Backend Architecture
The server-side application is built on Express.js with TypeScript, following a RESTful API design pattern. The architecture implements a layered approach with clear separation between routing, business logic, and data access layers. Authentication is handled through Replit's OpenID Connect integration with session-based authentication using PostgreSQL session storage.

The backend uses a service-oriented architecture where each AI brain (Study Companion, Career Coach, Focus Planner) has dedicated service modules that handle the specific business logic and external API integrations. File upload functionality is implemented using Multer with support for PDF, DOC, DOCX, and TXT files.

### Data Storage Solutions
The application uses PostgreSQL as the primary database, accessed through Drizzle ORM for type-safe database operations. The database schema is designed with separate tables for each feature domain: users, study sets, flashcards, quizzes, resumes, job descriptions, tasks, and conversations. Session data is stored in PostgreSQL using connect-pg-simple for session persistence.

The database uses UUID primary keys for security and uses Drizzle's schema-first approach with TypeScript types generated from the database schema. Relationships are defined using Drizzle's relations system to maintain referential integrity between related entities.

### Authentication and Authorization
Authentication is implemented using Replit's OpenID Connect (OIDC) integration through Passport.js strategies. The system uses session-based authentication with secure HTTP-only cookies and CSRF protection. Session data is persisted in PostgreSQL with configurable TTL settings.

User authentication state is managed on the frontend through React Query, providing automatic retry logic and error handling for authentication failures. The application implements route guards to protect authenticated endpoints and provides automatic redirection to login when authentication is required.

## External Dependencies

### AI Services
- OpenAI GPT-4o API for content generation, document summarization, flashcard creation, quiz generation, resume analysis, and natural language task parsing
- Integration configured through environment variables with error handling and retry logic

### Database and Infrastructure
- Neon PostgreSQL for primary data storage with connection pooling
- Drizzle ORM for type-safe database operations and schema management
- Express session management with PostgreSQL session store

### Authentication
- Replit OpenID Connect for user authentication and identity management
- Passport.js for authentication strategy implementation
- Session-based authentication with secure cookie configuration

### File Processing
- Multer for multipart file upload handling with size and type restrictions
- Support for PDF, DOC, DOCX, and TXT file formats for document processing

### Development and Build Tools
- Vite for frontend build tooling and development server with HMR
- ESBuild for backend bundling and optimization
- TypeScript for type safety across the entire application stack
- Tailwind CSS for utility-first styling and responsive design

### UI and Styling
- Radix UI for accessible, unstyled component primitives
- shadcn/ui for pre-built component library with consistent design tokens
- Framer Motion for optional animations and transitions
- CSS custom properties for theme system implementation

## Current Status & Priority Tasks

### ✅ Fully Working Components (Do Not Touch)
1. **Study Companion** - Complete and working
   - Document analysis & summary
   - Key ideas extraction
   - Flashcard generation
   - Quiz creation
   - **Delete functionality with trash buttons working perfectly**

2. **Career Coach** - Core features working (August 26, 2025 - Latest Updates)
   - Analyze: Resume analysis fully working with **consistent scoring system**
   - Skills: Skills assessment fully working
   - Jobs: Real-time job search with improved query handling
   - Builder: Manual resume building from scratch working
   - **Delete functionality with trash buttons working perfectly**
   - **Recent Fixes Applied:**
     - Visual styling now matches Study Companion exactly (background, colors, animations)
     - Upload behavior fixed: stays in Analyze section after resume upload (no auto-switch to Builder)
     - Recent resumes section updates automatically after upload with cache invalidation
     - Job search algorithm improved to preserve compound terms like "full stack developer"
     - **Resume analyzer now gives consistent scores for the same resume content**
     - **Fixed database foreign key constraints for proper document/resume deletion**

3. **Focus Planner** - Basic functionality working
   - Add new task: Working correctly
   - Today's tasks: Working correctly

4. **Profile Section** - Complete and working
   - Account Settings: Personal information editing, profile picture, security settings
   - Notification Settings: Email/push preferences, frequency, quiet hours
   - Connected Apps: Third-party integration management (Gmail, Calendar, Drive)
   - Data & Privacy: Privacy controls, data export, account management
   - Authentication: Forgot password flow with OTP verification
   - Navigation: Proper back navigation between profile pages

5. **Authentication System** - Fully resolved (August 26, 2025)
   - Login flow: Works smoothly, redirects to home page correctly
   - Profile updates: Data saves and persists properly in database
   - Logout flow: Clean signout to landing page without errors
   - Password reset: Complete OTP verification flow working
   - Session management: Proper token handling and cache management

6. **Landing Page** - Fully enhanced and complete (August 26, 2025)
   - Flowing silk-like wave background with purple accents
   - Interactive flip cards for Study Companion, Career Coach, Focus Planner
   - Perfect color scheme: Blue/Cyan, Emerald/Teal, Purple/Violet
   - Enhanced animations and smooth transitions
   - Compact hero section with optimal proportions
   - Clean trust indicators without card styling
   - Purple touches throughout: title gradient, buttons, wave background



### ✅ Recently Completed (August 26, 2025 - Latest Updates)

**DEPLOYMENT & GITHUB PUSH - COMPLETED (August 26, 2025)**
1. **Production Deployment** - Successfully deployed to Replit
   - Live URL: https://tri-bot-companion-pjyotsna2603.replit.app
   - Autoscale deployment (4 vCPU / 8 GiB RAM / 3 Max)
   - Production PostgreSQL database connected
   - All features tested and working in production

2. **GitHub Repository Setup** - Prepared for code push
   - Created comprehensive README.md with live demo link
   - Updated .env.example with all required variables
   - Enhanced .gitignore for security and best practices
   - Repository: https://github.com/Jyo2603/TriBot
   - Ready for git push to share complete codebase
1. **Profile Picture Upload Functionality** - FULLY IMPLEMENTED (August 26, 2025)
   - Fixed "Change Picture" button with complete file upload functionality
   - Added hidden file input with proper image validation (JPEG, PNG, GIF, WebP up to 5MB)
   - Created avatar upload API endpoint with multer configuration
   - Updated auth service to support profile image URL storage
   - Fixed FormData upload issues and authentication token handling
   - Successfully tested with actual image upload and database storage

2. **OTP Verification UI Enhancements** - COMPLETED (August 26, 2025)
   - Fixed layout cutoff issues with proper vertical padding
   - Reduced card padding and icon sizes for better mobile fit
   - Beautiful blue-cyan-purple gradient OTP input numbers
   - Optimized spacing throughout verification forms
   - Proper redirect to home page after verification

3. **Hard Account Deletion Implementation** - FULLY RESOLVED (August 26, 2025)
   - Fixed SQL syntax errors and foreign key constraint violations
   - Implemented proper deletion order: tasks → projects → categories
   - ATS analyses and skill analyses correctly deleted through resume/job description references
   - Complete user data removal with email re-registration capability tested and working
   - User properly logged out after deletion with authentication state cleared

4. **AI Chat Flashcard Integration** - Enhanced Study Companion with full flashcard access
   - AI chat can now access exact flashcard questions, answers, and hints
   - Automatic flashcard context injection when users ask about specific flashcards
   - Enhanced system prompts to better handle flashcard explanations
   - Works for both initial conversations and follow-up messages
   - Supports queries like "explain flashcard 3 in more detail"

### 🎯 Priority Tasks for Next Session

#### UI Enhancement (TOP PRIORITY)
1. **Mobile Responsiveness** - Enhance mobile-first design and touch interactions
2. **Animation & Transitions** - Add smooth transitions and micro-interactions throughout app
3. **Visual Polish** - Improve color consistency, spacing, and visual hierarchy
4. **Performance Optimization** - Optimize loading states and reduce bundle size

#### Focus Planner Enhancements
1. **Gmail Integration** - Real access to real Gmail for email management
2. **Calendar Auto-Save** - Tasks automatically saved to calendar when added
3. **Focus Session** - Needs improvement

#### Career Coach Future Improvements
1. **Templates** - Show actual resume templates (2-3 for each type) from various websites
2. **Builder Enhancements**:
   - Select template from template section
   - Build according to selected template
   - Use existing resume and enhance it