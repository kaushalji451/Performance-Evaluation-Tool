# Performance Evaluation Tool

A multi-tenant employee performance evaluation platform. Multiple companies use the same application, each with its own employees, managers, and HR staff. Managers submit monthly feedback for direct reports across five standardized parameters.

## Tech Stack

### Backend
- Node.js + Express.js
- TypeScript (strict mode)
- MongoDB + Mongoose
- JWT Authentication + bcrypt
- Zod validation
- Helmet, CORS, Morgan, Rate Limiting

### Frontend
- React 18 + TypeScript
- Vite (build tool)
- TailwindCSS
- React Router v6
- TanStack Query (data fetching/caching)
- React Hook Form + Zod

## Architecture

The project follows **Clean Architecture** with clear separation of concerns:

```
Request → Route → Middleware (Auth, Role, Validation) → Controller → Service → Repository → Model → MongoDB
```

Each layer has a single responsibility and depends only on the layer below it.

## Folder Structure

```
performance-evaluation-tool/
├── backend/
│   └── src/
│       ├── config/          # Environment config, database connection
│       ├── controllers/     # HTTP request/response handling
│       ├── routes/          # Express route definitions
│       ├── middlewares/     # Auth, authorization, error handling
│       ├── services/        # Business logic
│       ├── repositories/    # Data access layer
│       ├── models/          # Mongoose schemas
│       ├── validators/      # Zod validation schemas
│       ├── interfaces/      # TypeScript interfaces
│       ├── types/           # Enums and type definitions
│       ├── utils/           # AppError, response helpers, logger
│       ├── seed/            # Database seed script
│       ├── docs/            # Project documentation
│       ├── app.ts           # Express app configuration
│       └── server.ts        # Server entry point
├── frontend/
│   └── src/
│       ├── pages/           # Page components
│       ├── components/      # Reusable UI components
│       ├── layouts/         # Layout wrappers
│       ├── hooks/           # Custom React hooks
│       ├── services/        # API service layer (Axios)
│       ├── contexts/        # React Context providers
│       ├── types/           # TypeScript type definitions
│       └── utils/           # Utility functions
├── docs/                    # Documentation
└── README.md
```

## Installation

### Prerequisites
- Node.js (v18+)
- MongoDB (running locally or MongoDB Atlas)

### Backend Setup
```bash
cd backend
npm install
```

### Frontend Setup
```bash
cd frontend
npm install
```

## Environment Variables

### Backend `.env`
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/performance_evaluation
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

## Run Project

### Start MongoDB
Ensure MongoDB is running on `mongodb://localhost:27017`

### Seed the Database
```bash
cd backend
npm run seed
```

### Start Backend (port 5000)
```bash
cd backend
npm run dev
```

### Start Frontend (port 5173)
```bash
cd frontend
npm run dev
```

Open http://localhost:5173 in your browser.

## Seed Data

### Company 1: Ashoka Textiles
| Role    | Email                        | Password     |
|---------|------------------------------|--------------|
| HR (COO)| coo@ashokatextiles.com       | password123  |
| Manager | rohan@ashokatextiles.com     | password123  |
| Manager | priya@ashokatextiles.com     | password123  |
| Employee| employee1@ashokatextiles.com | password123  |

**Hierarchy:** COO → Rohan → Priya → Employee1-6

- Rohan gives feedback to Priya
- Priya gives feedback to Employee1-6

### Company 2: Bright Path Consulting
| Role    | Email                      | Password     |
|---------|----------------------------|--------------|
| HR      | founder@brightpath.com     | password123  |
| Employee| employee1@brightpath.com   | password123  |

**Hierarchy:** Founder → Employee1-8 (flat)

- Founder gives feedback directly to all 8 employees

## API Endpoints

### Authentication
| Method | Endpoint      | Description       | Auth Required |
|--------|---------------|-------------------|---------------|
| POST   | /api/auth/login | Login           | No            |
| GET    | /api/auth/me    | Get profile     | Yes           |

### Users
| Method | Endpoint           | Description         | Role  |
|--------|--------------------|---------------------|-------|
| GET    | /api/employees     | Get all employees   | HR    |
| GET    | /api/employees/managers | Get all managers | HR   |
| GET    | /api/manager/team  | Get team members    | Manager |

### Feedback
| Method | Endpoint              | Description              | Role    |
|--------|-----------------------|--------------------------|---------|
| POST   | /api/feedback         | Create feedback          | Manager |
| PUT    | /api/feedback/:id     | Update feedback          | Manager |
| PATCH  | /api/feedback/:id/submit | Submit feedback       | Manager |
| GET    | /api/feedback/my-history | Get employee history  | Employee|
| GET    | /api/feedback/team    | Get manager's feedbacks  | Manager |

### Feedback Cycles
| Method | Endpoint                          | Description              | Role  |
|--------|-----------------------------------|--------------------------|-------|
| GET    | /api/feedback-cycle               | Get all cycles           | All   |
| GET    | /api/feedback-cycle/latest-open   | Get latest open cycle    | All   |
| POST   | /api/feedback-cycle               | Create cycle             | HR    |
| PUT    | /api/feedback-cycle/:id/status    | Update cycle status      | HR    |
| GET    | /api/feedback-cycle/:cycleId/completion | Get completion status | HR  |

### Response Format
```json
{
  "success": true,
  "message": "Description",
  "data": {}
}
```

```json
{
  "success": false,
  "message": "Error description",
  "errors": ["Detail 1", "Detail 2"]
}
```

## Assumptions

1. Each user belongs to exactly one company (multi-tenant via `companyId`).
2. Managers can only give feedback to their direct reports.
3. Each feedback cycle is identified by a month/year pair per company.
4. Exactly 5 parameters are required per feedback submission.
5. Once feedback is submitted, it cannot be edited.
6. Passwords are hashed with bcrypt before storage.
7. JWT tokens expire after 7 days.
8. Rate limiting is applied at 100 requests per 15 minutes per IP.
