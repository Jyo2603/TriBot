# TriBot - AI Companion Application

## 🚀 Live Demo
**Deployed on Replit**: [https://tri-bot-companion-pjyotsna2603.replit.app](https://tri-bot-companion-pjyotsna2603.replit.app)

**GitHub Repository**: [https://github.com/Jyo2603/TriBot](https://github.com/Jyo2603/TriBot)

## 📋 Overview

TriBot is a mobile-first AI companion web application that provides users with three specialized AI "brains" to help with different aspects of their daily life:

- **🎓 Study Companion**: Document analysis, flashcard generation, and quiz creation
- **💼 Career Coach**: Resume analysis, job search, and career guidance  
- **🎯 Focus Planner**: Task management and productivity tools

## ✨ Features

### Study Companion
- Upload and analyze documents (PDF, DOC, DOCX, TXT)
- AI-powered document summarization
- Automatic flashcard generation
- Interactive quiz creation
- AI chat for detailed explanations

### Career Coach
- Resume analysis with scoring system
- Real-time job search using Adzuna API
- Skills assessment and recommendations
- Resume builder with templates
- ATS optimization suggestions

### Focus Planner
- Task management and organization
- Daily task tracking
- Focus session timers
- Priority-based task sorting

### User Features
- Secure authentication with Replit OpenID
- Profile management with picture upload
- Responsive mobile-first design
- Dark/light theme support
- Real-time notifications

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Wouter** for routing
- **TanStack Query** for state management
- **shadcn/ui** + **Radix UI** components
- **Tailwind CSS** for styling
- **Framer Motion** for animations

### Backend
- **Express.js** with TypeScript
- **Drizzle ORM** for database operations
- **PostgreSQL** for data storage
- **Multer** for file uploads
- **Passport.js** for authentication
- **OpenAI API** for AI features

### Infrastructure
- **Vite** for build tooling
- **Replit** for hosting and deployment
- **Neon PostgreSQL** for production database

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- OpenAI API key
- Adzuna API credentials

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Jyo2603/TriBot.git
cd TriBot
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your actual values
```

4. Set up the database:
```bash
npm run db:push
```

5. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

## 📁 Project Structure

```
tribot-ai-companion/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Application pages
│   │   ├── hooks/         # Custom React hooks
│   │   └── lib/           # Utilities and helpers
├── server/                # Express backend
│   ├── routes/           # API routes
│   ├── services/         # Business logic
│   ├── middleware/       # Express middleware
│   └── storage.ts        # Database operations
├── shared/               # Shared types and schemas
│   └── schema.ts         # Drizzle database schema
└── attached_assets/      # User uploads and assets
```

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run db:push` - Push database schema changes
- `npm run db:studio` - Open Drizzle Studio

## 🌐 Environment Variables

See `.env.example` for required environment variables:

- `DATABASE_URL` - PostgreSQL connection string
- `OPENAI_API_KEY` - OpenAI API key for AI features
- `ADZUNA_APP_ID` & `ADZUNA_API_KEY` - Job search API
- `JWT_SECRET` - JWT signing secret
- `SESSION_SECRET` - Session encryption secret

## 🎨 Design System

TriBot uses a modern design system with:
- Glass morphism effects
- Cyan-purple gradients
- Flowing wave backgrounds
- Mobile-first responsive design
- Consistent component styling

## 📱 Mobile Support

Fully responsive design optimized for:
- iOS Safari
- Android Chrome
- Progressive Web App capabilities
- Touch-friendly interfaces

## 🔒 Security

- JWT-based authentication
- Secure session management
- File upload validation
- SQL injection prevention
- XSS protection

## 🚀 Deployment

The application is deployed on Replit with:
- Autoscale deployment type
- Production PostgreSQL database
- Automatic SSL certificates
- Global CDN distribution

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👤 Author

**Pjyotsna**
- GitHub: [@Jyo2603](https://github.com/Jyo2603)
- Email: pjyotsna0326@gmail.com

## 🙏 Acknowledgments

- OpenAI for GPT-4 API
- Adzuna for job search API
- Replit for hosting platform
- shadcn/ui for component library