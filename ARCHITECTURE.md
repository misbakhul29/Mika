# Mika Chatbot - Architecture & Diagrams

## System Architecture

```mermaid
graph TB
    subgraph "User's Website"
        A[Chat Widget<br/>JavaScript]
    end
    
    subgraph "Admin Interface"
        B[Backoffice<br/>React Dashboard]
    end
    
    subgraph "Backend Services"
        C[API Server<br/>Express.js]
        D[(MongoDB<br/>Database)]
        E[Gemini AI<br/>API]
    end
    
    A -->|API Key Auth| C
    B -->|JWT Auth| C
    C --> D
    C --> E
    
    style A fill:#60a5fa
    style B fill:#34d399
    style C fill:#f59e0b
    style D fill:#8b5cf6
    style E fill:#ec4899
```

## Data Flow - Chat Request

```mermaid
sequenceDiagram
    participant U as User
    participant W as Widget
    participant API as API Server
    participant DB as MongoDB
    participant AI as Gemini AI
    
    U->>W: Types message
    W->>API: POST /api/chat/message<br/>(+ API Key)
    API->>API: Verify API Key
    API->>DB: Get/Create Conversation
    API->>DB: Get Bot Settings
    API->>AI: Generate Response<br/>(with context)
    AI-->>API: AI Response
    API->>DB: Save Messages
    API-->>W: Return Response
    W-->>U: Display Message
```

## Component Structure

### Backend Server

```
┌─────────────────────────────────┐
│       Express Server            │
├─────────────────────────────────┤
│  Middleware Layer               │
│  - CORS                         │
│  - Helmet (Security)            │
│  - Rate Limiting                │
│  - Body Parser                  │
├─────────────────────────────────┤
│  Authentication                 │
│  - JWT for Backoffice           │
│  - API Key for Widget           │
├─────────────────────────────────┤
│  Routes                         │
│  - /auth (Login/Register)       │
│  - /bots (CRUD)                 │
│  - /chat (Messages)             │
│  - /settings (Config)           │
│  - /analytics (Stats)           │
├─────────────────────────────────┤
│  Services                       │
│  - Gemini AI Service            │
│  - Database Service             │
├─────────────────────────────────┤
│  Models (MongoDB)               │
│  - User                         │
│  - Bot                          │
│  - Conversation                 │
└─────────────────────────────────┘
```

### Backoffice Dashboard

```
┌─────────────────────────────────┐
│      React Application          │
├─────────────────────────────────┤
│  Routing (React Router)         │
│  - /login                       │
│  - /register                    │
│  - /dashboard                   │
│  - /bots                        │
│  - /bots/:id                    │
│  - /bots/:id/settings           │
│  - /bots/:id/analytics          │
├─────────────────────────────────┤
│  State Management (Zustand)     │
│  - authStore                    │
│  - botStore                     │
├─────────────────────────────────┤
│  Components                     │
│  - Layout (Sidebar + Header)    │
│  - Pages (Dashboard, Bots, etc) │
│  - Forms (Create/Edit)          │
├─────────────────────────────────┤
│  Services                       │
│  - API Client (Axios)           │
│  - Interceptors (Auth)          │
└─────────────────────────────────┘
```

### Chat Widget

```
┌─────────────────────────────────┐
│     MikaChat Widget             │
├─────────────────────────────────┤
│  Initialization                 │
│  - Load Config                  │
│  - Generate Session ID          │
│  - Apply Custom Styles          │
├─────────────────────────────────┤
│  UI Components                  │
│  - Chat Button                  │
│  - Chat Window                  │
│  - Message List                 │
│  - Input Box                    │
├─────────────────────────────────┤
│  Event Handlers                 │
│  - Click Events                 │
│  - Input Events                 │
│  - Keyboard Events              │
├─────────────────────────────────┤
│  API Communication              │
│  - Send Message                 │
│  - Receive Response             │
│  - Session Management           │
└─────────────────────────────────┘
```

## Database Schema

### User Collection
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  company: String,
  role: String (admin/user),
  isActive: Boolean,
  apiKey: String (unique, optional),
  createdAt: Date,
  updatedAt: Date
}
```

### Bot Collection
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  name: String,
  description: String,
  isActive: Boolean,
  apiKey: String (unique),
  settings: {
    welcomeMessage: String,
    placeholder: String,
    theme: {
      primaryColor: String,
      fontFamily: String,
      position: String
    },
    ai: {
      model: String,
      temperature: Number,
      maxOutputTokens: Number,
      topK: Number,
      topP: Number
    },
    systemPrompt: String,
    maxHistoryLength: Number
  },
  allowedDomains: [String],
  totalConversations: Number,
  totalMessages: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Conversation Collection
```javascript
{
  _id: ObjectId,
  botId: ObjectId (ref: Bot),
  sessionId: String (indexed),
  userId: String,
  messages: [{
    role: String (user/assistant),
    content: String,
    timestamp: Date,
    tokens: Number
  }],
  metadata: {
    userAgent: String,
    ipAddress: String,
    referrer: String,
    domain: String
  },
  isActive: Boolean,
  lastActivity: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## Authentication Flow

### Backoffice Authentication (JWT)

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant API as API Server
    participant DB as Database
    
    U->>F: Enter credentials
    F->>API: POST /api/auth/login
    API->>DB: Find user
    DB-->>API: User data
    API->>API: Verify password
    API->>API: Generate JWT
    API-->>F: JWT token
    F->>F: Store token in localStorage
    F->>API: Subsequent requests<br/>(Bearer token)
    API->>API: Verify JWT
    API-->>F: Protected data
```

### Widget Authentication (API Key)

```mermaid
sequenceDiagram
    participant W as Widget
    participant API as API Server
    participant DB as Database
    
    W->>API: Request with API Key<br/>(X-API-Key header)
    API->>DB: Find bot by API key
    DB-->>API: Bot data
    API->>API: Verify bot is active
    API->>API: Check domain (if restricted)
    API-->>W: Allow/Deny access
```

## Deployment Architecture

```mermaid
graph TB
    subgraph "Client Side"
        A[User's Browser]
        B[Admin's Browser]
    end
    
    subgraph "CDN"
        C[Widget<br/>Cloudflare Pages]
    end
    
    subgraph "Frontend Hosting"
        D[Backoffice<br/>Vercel]
    end
    
    subgraph "Backend Hosting"
        E[API Server<br/>Railway/Heroku]
    end
    
    subgraph "Database"
        F[(MongoDB Atlas)]
    end
    
    subgraph "AI Service"
        G[Google Gemini AI]
    end
    
    A -->|Load Widget| C
    C -->|API Calls| E
    B -->|Access Dashboard| D
    D -->|API Calls| E
    E --> F
    E --> G
    
    style A fill:#e0e0e0
    style B fill:#e0e0e0
    style C fill:#60a5fa
    style D fill:#34d399
    style E fill:#f59e0b
    style F fill:#8b5cf6
    style G fill:#ec4899
```

## Widget Integration Flow

```mermaid
graph LR
    A[1. User embeds<br/>script tag] --> B[2. Widget loads<br/>on page]
    B --> C[3. Init with<br/>API key & config]
    C --> D[4. Render chat<br/>button]
    D --> E[5. User clicks<br/>button]
    E --> F[6. Show chat<br/>window]
    F --> G[7. User sends<br/>message]
    G --> H[8. API call to<br/>backend]
    H --> I[9. AI generates<br/>response]
    I --> J[10. Display<br/>response]
    
    style A fill:#e0f2fe
    style J fill:#dcfce7
```

## Security Layers

```mermaid
graph TB
    A[User Request] --> B{Request Type}
    B -->|Backoffice| C[JWT Verification]
    B -->|Widget| D[API Key Verification]
    
    C --> E{Token Valid?}
    E -->|Yes| F[Check User Status]
    E -->|No| G[401 Unauthorized]
    
    D --> H{API Key Valid?}
    H -->|Yes| I[Check Bot Active]
    H -->|No| G
    
    F --> J{User Active?}
    J -->|Yes| K[Rate Limiting]
    J -->|No| G
    
    I --> L{Bot Active?}
    L -->|Yes| M[Domain Check]
    L -->|No| G
    
    M --> N{Domain Allowed?}
    N -->|Yes| K
    N -->|No| O[403 Forbidden]
    
    K --> P{Rate Limit OK?}
    P -->|Yes| Q[Process Request]
    P -->|No| R[429 Too Many Requests]
    
    style Q fill:#dcfce7
    style G fill:#fecaca
    style O fill:#fecaca
    style R fill:#fecaca
```

## Development Workflow

```mermaid
graph LR
    A[1. Clone Repo] --> B[2. Install<br/>Dependencies]
    B --> C[3. Setup<br/>Environment]
    C --> D[4. Start<br/>MongoDB]
    D --> E[5. Run Server]
    E --> F[6. Run<br/>Backoffice]
    F --> G[7. Run Widget]
    G --> H[8. Register<br/>User]
    H --> I[9. Create Bot]
    I --> J[10. Test Widget]
    
    style A fill:#e0f2fe
    style J fill:#dcfce7
```

## Build & Deployment Workflow

```mermaid
graph TB
    A[Code Changes] --> B{Run Tests}
    B -->|Pass| C[Build Components]
    B -->|Fail| A
    
    C --> D[Build Backoffice]
    C --> E[Build Widget]
    
    D --> F[Deploy to Vercel]
    E --> G[Deploy to CDN]
    
    H[Server Code] --> I[Deploy to Railway]
    
    F --> J[Update Env Vars]
    G --> J
    I --> J
    
    J --> K[Verify Deployment]
    K --> L{All OK?}
    L -->|Yes| M[✅ Live]
    L -->|No| N[Rollback]
    
    style M fill:#dcfce7
    style N fill:#fecaca
```

---

## Performance Considerations

### Backend
- **Rate Limiting**: 100 requests per 15 minutes per IP
- **Connection Pooling**: MongoDB connection reuse
- **Response Caching**: Cache frequently accessed data
- **Compression**: gzip compression enabled

### Frontend (Backoffice)
- **Code Splitting**: Dynamic imports for routes
- **Lazy Loading**: Load components on demand
- **Bundle Size**: Optimized with Vite
- **Image Optimization**: Compressed assets

### Widget
- **Lightweight**: ~15KB gzipped
- **Lazy Loading**: Load only when needed
- **CSS Isolation**: No conflicts with host site
- **Efficient DOM**: Minimal DOM operations

---

Diagram ini menggambarkan arsitektur lengkap dari Mika Chatbot!
