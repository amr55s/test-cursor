# MyClass - Online Classroom Platform

MyClass is a modern online classroom web application built with Next.js, React, and AI-powered features. It allows instructors to create classes, students to join via QR codes, and includes real-time collaboration, file sharing, AI-powered summaries, and video meetings.

## ✨ Features

### Core Features
- **Instant QR Joining**: Students join classes instantly with QR codes, join codes, or invite links
- **File Drop & Share**: Drag and drop files with secure S3 cloud storage
- **Real-time Collaboration**: Live chat, presence indicators, and instant notifications
- **AI Assistant**: Get class summaries, generate quizzes, and create meeting agendas
- **Video Meetings**: Built-in WebRTC meetings with AI-powered notes
- **Smart Assessments**: AI-generated quizzes with automatic grading

### Tech Stack
- **Framework**: Next.js 14 (App Router, TypeScript)
- **UI**: React + TailwindCSS + shadcn/ui
- **Auth**: NextAuth.js (Email Magic Link + OAuth)
- **Database**: PostgreSQL + Prisma
- **Storage**: S3-compatible (AWS S3/MinIO)
- **Realtime**: Pusher for presence and chat
- **AI**: OpenAI API for summaries and assessments
- **Meetings**: WebRTC with STUN/TURN support

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and pnpm
- PostgreSQL database
- S3-compatible storage (AWS S3 or MinIO)
- OpenAI API key (optional, for AI features)
- Pusher account (optional, for realtime features)

### Installation

1. **Clone and install dependencies**:
```bash
git clone <repository-url>
cd myclass
pnpm install
```

2. **Set up environment variables**:
```bash
cp .env.example .env
```

Fill in your environment variables:
```env
# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/myclass"

# NextAuth
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# OAuth (optional)
GITHUB_ID=""
GITHUB_SECRET=""

# OpenAI (optional)
OPENAI_API_KEY=""

# S3 Storage
S3_ENDPOINT=""
S3_REGION="us-east-1"
S3_BUCKET=""
S3_ACCESS_KEY_ID=""
S3_SECRET_ACCESS_KEY=""

# Pusher (optional)
PUSHER_APP_ID=""
PUSHER_KEY=""
PUSHER_SECRET=""
PUSHER_CLUSTER=""
NEXT_PUBLIC_PUSHER_KEY=""
NEXT_PUBLIC_PUSHER_CLUSTER=""

# WebRTC (optional)
WEBRTC_TURN_URL=""
WEBRTC_TURN_USER=""
WEBRTC_TURN_CRED=""

# Internal service token
INTERNAL_SERVICE_TOKEN="your-internal-token"
```

3. **Set up the database**:
```bash
pnpm db:push
pnpm db:seed
```

4. **Start the development server**:
```bash
pnpm dev
```

5. **Optional: Start the file-drop microservice**:
```bash
cd packages/file-drop-service
cp .env.example .env
# Fill in environment variables
pnpm install
pnpm dev
```

### Test Accounts
After seeding, you can use these test accounts:
- **Instructor**: `instructor@example.com`
- **Student 1**: `student1@example.com`
- **Student 2**: `student2@example.com`

## 📁 Project Structure

```
myclass/
├── app/                          # Next.js App Router
│   ├── (marketing)/              # Marketing pages
│   ├── dashboard/                # Dashboard and class management
│   ├── join/[token]/             # Join via invite link
│   └── api/                      # API routes
├── components/                   # Reusable UI components
│   ├── ui/                       # shadcn/ui components
│   ├── ClassCard.tsx             # Class display card
│   ├── FileDropZone.tsx          # File upload component
│   ├── ChatPanel.tsx             # AI chat interface
│   ├── MeetingRoom.tsx           # WebRTC meeting room
│   └── AssessmentBuilder.tsx     # Quiz creation tool
├── lib/                          # Utility libraries
│   ├── auth.ts                   # NextAuth configuration
│   ├── prisma.ts                 # Database client
│   ├── s3.ts                     # S3 integration
│   ├── openai.ts                 # AI integration
│   └── pusher.ts                 # Realtime features
├── packages/
│   └── file-drop-service/        # Microservice for file uploads
└── prisma/                       # Database schema and migrations
```

## 🎯 User Flows

### Instructor Flow
1. Sign up/Sign in → Dashboard
2. Create new class → Get QR code, join code, invite link
3. Share access methods with students
4. Upload files via drag & drop
5. Use AI to generate summaries and quizzes
6. Schedule and host video meetings

### Student Flow
1. Receive QR code/join code/invite link from instructor
2. Scan QR or enter code → Join class
3. Access class materials and chat
4. Participate in meetings and assessments
5. Interact with AI assistant for help

## 🔧 API Endpoints

### Classes
- `POST /api/classes` - Create class
- `GET /api/classes` - List user's classes
- `GET /api/classes/[id]` - Get class details
- `POST /api/classes/join` - Join class via code/token
- `GET /api/classes/[id]/qr` - Generate QR code

### Files
- `POST /api/files/sign` - Get signed upload URL
- `GET /api/files/[id]/download` - Get download URL

### AI
- `POST /api/ai/chat` - Chat with AI assistant
- `POST /api/ai/summary` - Generate class summary
- `POST /api/ai/assess` - Generate assessment

### Meetings
- `POST /api/meetings` - Create meeting
- `POST /api/meetings/token` - Get WebRTC config

## 🤖 AI Features

### AI Assistant
The AI assistant can help with:
- **Summarization**: "Summarize this class" - Gets recent files and messages
- **Assessment**: "Create 5 MCQs" - Generates quiz questions from class content
- **Meeting**: "Create meeting agenda" - Plans structured meeting content

### System Prompts
- **Summarization**: Focuses on learning objectives and key takeaways
- **Assessment**: Creates educational MCQs with explanations
- **Meeting**: Generates agendas and action items

## 🔒 Security Features

- **Authentication**: NextAuth.js with multiple providers
- **Authorization**: Role-based access control (Instructor/Student)
- **File Security**: Signed URLs for S3 uploads/downloads
- **Rate Limiting**: Built into file-drop microservice
- **Validation**: Zod schemas for all API endpoints

## 🚢 Deployment

### Environment Setup
1. Set up PostgreSQL database
2. Configure S3-compatible storage
3. Set up Pusher for realtime features
4. Add OpenAI API key for AI features
5. Configure TURN servers for WebRTC (optional)

### Deploy to Vercel
```bash
# Deploy main application
vercel --prod

# Deploy file-drop service separately or use Vercel functions
```

### Docker (Optional)
```bash
# Build and run with Docker Compose
docker-compose up --build
```

## 🧪 Testing

### Manual Testing Checklist
- [ ] Instructor can create class and get QR/code/link
- [ ] Student can join via any method
- [ ] File upload and download works
- [ ] Real-time chat updates
- [ ] AI assistant responds to queries
- [ ] Meeting room connects and shows video
- [ ] Assessment creation and taking
- [ ] Role-based access control

### Test Data
Use the seeded data for testing:
- Sample class with join code
- Test files and messages
- Sample assessment and meeting

## 🔧 Development

### Available Scripts
```bash
pnpm dev          # Start development server
pnpm build        # Build for production
pnpm start        # Start production server
pnpm lint         # Run ESLint
pnpm db:push      # Push schema to database
pnpm db:migrate   # Run migrations
pnpm db:seed      # Seed test data
```

### Adding Features
1. Create API route in `app/api/`
2. Add Zod validation in `lib/validators.ts`
3. Create UI components in `components/`
4. Update database schema in `prisma/schema.prisma`
5. Add real-time events via Pusher if needed

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **shadcn/ui** for beautiful UI components
- **Next.js** team for the amazing framework
- **Prisma** for the excellent ORM
- **OpenAI** for AI capabilities
- **Pusher** for real-time features

---

Built with ❤️ using Next.js, React, and AI