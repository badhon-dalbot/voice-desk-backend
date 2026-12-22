# VoiceDesk BD — Backend

Backend API for **VoiceDesk BD**, a voice-first citizen complaint management system designed to make public service complaint submission and management easier for citizens.

The backend handles authentication, complaint submission, image uploads, complaint tracking, department assignment, status management, and communication between citizens, operators, and officers.

---

## 1. Project Overview

VoiceDesk BD aims to simplify the process of reporting public service problems.

Citizens can submit complaints through text or voice. The system is designed to use AI-powered analysis to identify complaint categories, estimate severity, and recommend the appropriate department.

Operators can assist citizens and review complaints that require human intervention. Officers manage complaints assigned to their respective departments.

### Main Objectives

- Provide a simple citizen complaint submission system.
- Support text-based and voice-based complaints.
- Integrate AI-powered complaint classification.
- Automatically route complaints to relevant departments.
- Allow operators to review uncertain AI classifications.
- Allow officers to process assigned complaints.
- Maintain a complete complaint status history.
- Allow citizens to track their complaints.

> **Project scope:** This is an academic prototype. It is not currently integrated with any real government complaint management infrastructure.

---

## 2. Technology Stack

| Technology        | Purpose                               |
| ----------------- | ------------------------------------- |
| Node.js           | JavaScript runtime                    |
| Express.js        | REST API framework                    |
| PostgreSQL        | Relational database                   |
| Prisma ORM 7      | Database access and schema management |
| Prisma Postgres   | Hosted PostgreSQL database            |
| JWT               | Authentication                        |
| HTTP-only Cookies | Secure token storage                  |
| bcryptjs          | Password hashing                      |
| Cloudinary        | Complaint image storage               |
| Multer            | Image upload handling                 |
| Nodemon           | Development server                    |

### Development Environment

- Node.js: v22.14.0
- Prisma: v7.10.1
- PostgreSQL: Prisma Postgres

---

## 3. System Architecture

The backend follows a layered architecture.

```text
Frontend (React)
       |
       | HTTP Requests
       v
Express.js API
       |
       v
Routes
       |
       v
Middleware
       |
       v
Controllers
       |
       v
Services
       |
       +-----------> Cloudinary
       |
       v
Prisma ORM
       |
       v
PostgreSQL Database
```

### Layer Responsibilities

**Routes**

- Define API endpoints.
- Connect endpoints with middleware and controllers.
- Apply authentication and role-based authorization.

**Middlewares**

- Authenticate users.
- Verify user roles.
- Restrict officers to their assigned departments.
- Validate and process uploaded images.
- Handle errors.

**Controllers**

- Handle incoming requests.
- Validate request data.
- Execute business logic.
- Return JSON responses.

**Services**

- Handle reusable operations.
- Integrate with external services such as Cloudinary.
- Keep external service logic separate from controllers.

**Prisma**

- Communicates with PostgreSQL.
- Performs database queries and transactions.
- Manages relations between database models.

---

## 4. Project Structure

```text
voice-desk-backend/
│
├── prisma/
│   ├── migrations/
│   └── schema.prisma
│
├── src/
│   ├── config/
│   │   ├── cloudinary.js
│   │   ├── env.js
│   │   └── prisma.js
│   │
│   ├── constants/
│   │   └── complaint-status-transitions.js
│   │
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── admin.controller.js
│   │   └── complaint.controller.js
│   │
│   ├── middlewares/
│   │   ├── auth.middleware.js
│   │   ├── authorize.middleware.js
│   │   ├── authorize-department.middleware.js
│   │   ├── error.middleware.js
│   │   └── upload.middleware.js
│   │
│   ├── routes/
│   │   ├── auth.route.js
│   │   ├── admin.route.js
│   │   └── complaint.route.js
│   │
│   ├── services/
│   │   └── cloudinary.service.js
│   │
│   ├── generated/
│   │   └── prisma/
│   │
│   ├── app.js
│   └── server.js
│
├── .env
├── .env.example
├── .gitignore
├── package.json
├── prisma7.config.ts
└── README.md
```

The structure may evolve as additional features are implemented.

---

## 5. Installation and Setup

### Prerequisites

Install the following:

- Node.js
- npm
- Git

You also need access to the project's PostgreSQL database and Cloudinary credentials.

### Step 1: Clone the Repository

```bash
git clone https://github.com/badhon-dalbot/voice-desk-backend.git

cd voice-desk-backend
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the project root.

Example:

```env
NODE_ENV=development
PORT=5000
DATABASE_URL="your_database_url"
DIRECT_URL="your_database_direct_url"

FRONTEND_URL="http://localhost:5173"

JWT_SECRET="your_jwt_secret"
JWT_EXPIRES_IN=15m

CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET="your_secret"

```

**Important:**

- Never commit `.env` to GitHub.
- Never share database credentials or JWT secrets.
- Ask the project administrator for the required environment configuration.

### Step 4: Generate Prisma Client

```bash
npx prisma generate --config=prisma7.config.ts
```

### Step 5: Validate Prisma Schema

```bash
npx prisma validate --config=prisma7.config.ts
```

### Step 6: Start Development Server

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:5000
```

Health endpoint:

```text
GET http://localhost:5000/api/health
```

---

## 6. Database Design

The backend uses PostgreSQL with Prisma ORM.

### Main Models

| Model                  | Responsibility                                             |
| ---------------------- | ---------------------------------------------------------- |
| User                   | Stores citizen, operator, officer, and admin accounts      |
| Role                   | Defines user roles                                         |
| Department             | Stores public service departments                          |
| Category               | Defines complaint categories and their department mappings |
| Complaint              | Stores complaint information                               |
| ComplaintImage         | Stores complaint image metadata and Cloudinary URLs        |
| ComplaintStatusHistory | Maintains complaint status change history                  |

### User Roles

The system supports four roles:

| Role     | Responsibility                                     |
| -------- | -------------------------------------------------- |
| CITIZEN  | Submit and track complaints                        |
| OPERATOR | Assist citizens and review complaints              |
| OFFICER  | Process complaints assigned to their department    |
| ADMIN    | Manage staff accounts and administrative resources |

### Departments

Initial departments:

1. Roads Department
2. Water Supply Department
3. Drainage Department
4. Electricity Department
5. Waste Management Department

### Complaint Categories

| Category         | Assigned Department         |
| ---------------- | --------------------------- |
| ROAD_DAMAGE      | Roads Department            |
| WATER_SUPPLY     | Water Supply Department     |
| DRAINAGE         | Drainage Department         |
| ELECTRICITY      | Electricity Department      |
| WASTE_MANAGEMENT | Waste Management Department |
| OTHER            | No automatic department     |

The `OTHER` category has no default department because it requires further review.

### Important Database Relationships

- A user has one role.
- An officer belongs to one department.
- A department can have multiple officers.
- A department can have multiple categories.
- A category can belong to one department.
- A complaint belongs to a citizen.
- A complaint can have multiple images.
- A complaint can have multiple status history records.

---

## 7. Authentication and Authorization

Authentication uses JWT stored in an HTTP-only cookie.

### Authentication Workflow

```text
User Login
    |
    v
Validate Credentials
    |
    v
Compare Password with bcrypt Hash
    |
    v
Generate JWT
    |
    v
Set HTTP-only Cookie
    |
    v
Authenticated Requests
```

### Authentication Features

- User registration.
- User login.
- User logout.
- Current user information.
- Password hashing using bcryptjs.
- JWT verification.
- HTTP-only cookie authentication.

### Authentication Endpoints

| Method | Endpoint             | Description                    |
| ------ | -------------------- | ------------------------------ |
| POST   | `/api/auth/register` | Register a citizen             |
| POST   | `/api/auth/login`    | Login                          |
| POST   | `/api/auth/logout`   | Logout                         |
| GET    | `/api/auth/me`       | Get current authenticated user |

### Role-Based Authorization

The backend uses middleware to restrict access.

For example:

```js
router.get(
  "/protected-route",
  authenticate,
  authorize("ADMIN"),
  controllerFunction,
);
```

Only authenticated administrators can access this example route.

### Department Authorization

Officers are restricted to their assigned departments.

The department authorization middleware retrieves the officer's department from the database and attaches it to the authenticated request.

Controllers must use this department ID when querying or updating complaints.

This prevents officers from accessing complaints belonging to other departments.

---

## 10. API Endpoints

Base URL:

```text
http://localhost:5000/api
```

### Authentication

| Method | Endpoint         | Access        |
| ------ | ---------------- | ------------- |
| POST   | `/auth/register` | Public        |
| POST   | `/auth/login`    | Public        |
| POST   | `/auth/logout`   | Authenticated |
| GET    | `/auth/me`       | Authenticated |

### Admin

| Method | Endpoint       | Access |
| ------ | -------------- | ------ |
| POST   | `/admin/users` | ADMIN  |

The admin endpoint supports creating staff accounts such as operators and officers.

Officer accounts must be associated with a valid department.

### Complaints

| Method | Endpoint                           | Access  |
| ------ | ---------------------------------- | ------- |
| POST   | `/complaints`                      | CITIZEN |
| GET    | `/complaints/my-complaints`        | CITIZEN |
| GET    | `/complaints/:complaintId`         | CITIZEN |
| GET    | `/complaints/:complaintId/history` | CITIZEN |
| PATCH  | `/complaints/:complaintId/status`  | OFFICER |

The complaint status endpoint also requires department authorization.

**Note:** This table describes the current implemented API surface. Additional operator, admin, department management, and AI endpoints will be documented when implemented.

### Health Check

| Method | Endpoint  | Access |
| ------ | --------- | ------ |
| GET    | `/health` | Public |

---

## 12. File Upload Configuration

Complaint images are handled using Multer and Cloudinary.

Current restrictions:

| Configuration          | Limit                  |
| ---------------------- | ---------------------- |
| Maximum images         | 5                      |
| Maximum size per image | 5 MB                   |
| Allowed formats        | JPEG, PNG, WebP        |
| Storage                | Cloudinary             |
| Database storage       | Image metadata and URL |

The backend uses memory storage for incoming image buffers before uploading them to Cloudinary.

---

## 13. API Request and Response Format

The API uses JSON responses.

### Successful Response

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

### Error Response

```json
{
  "success": false,
  "message": "Something went wrong"
}
```

### Common HTTP Status Codes

| Code | Meaning               |
| ---- | --------------------- |
| 200  | Request successful    |
| 201  | Resource created      |
| 400  | Invalid request       |
| 401  | Unauthorized          |
| 403  | Forbidden             |
| 404  | Resource not found    |
| 500  | Internal server error |

Individual endpoints may return additional fields depending on the operation.

---

## 14. Development Guidelines

All contributors should follow these conventions.

### Naming Conventions

| Type             | Convention       | Example                    |
| ---------------- | ---------------- | -------------------------- |
| Variables        | camelCase        | `complaintId`              |
| Functions        | camelCase        | `createComplaint`          |
| Prisma Models    | PascalCase       | `Complaint`                |
| Database Tables  | snake_case       | `complaint_status_history` |
| Database Columns | snake_case       | `department_id`            |
| Constants        | UPPER_SNAKE_CASE | `JWT_SECRET`               |

### Backend Code Organization

- Keep routes separate from controllers.
- Keep reusable external service logic inside services.
- Use middleware for authentication and authorization.
- Validate all incoming request data.
- Use Prisma transactions when multiple related database writes must succeed together.
- Never expose password hashes or secret credentials in API responses.
- Handle BigInt values before returning JSON.
- Restrict officer queries by department ID.
- Avoid unnecessary database schema changes.

### Database Safety

The project already contains database records, migrations, and additional database constraints.

Before making schema changes:

1. Inspect the current Prisma schema.
2. Inspect the actual database structure.
3. Plan the SQL/schema changes.
4. Preserve existing constraints and indexes.
5. Validate the Prisma schema.
6. Generate Prisma Client.

**Do not run `prisma db push` or destructive migrations without coordinating with the backend owner.**

---

### Backend Deployment

Build/install command:

```bash
npm install
```

Start command:

```bash
npm start
```

Production environment variables must be configured in Render.

The production frontend URL must be configured as `FRONTEND_URL`.

Production cookies require HTTPS and appropriate cross-site cookie settings. Coordinate frontend and backend deployment domains and CORS configuration.

---

## 18. Project Collaboration

This repository is the backend codebase for VoiceDesk BD.

Before contributing:

1. Pull the latest changes from the main branch.
2. Create a separate feature branch.
3. Follow the existing folder structure and naming conventions.
4. Coordinate API request and response formats with frontend developers.
5. Test your endpoints before creating a pull request.
6. Do not commit `.env`, database credentials, or generated secrets.
7. Coordinate database schema changes with the backend owner.

### Suggested Branch Naming

```text
feature/ai-analysis
feature/complaint-assignment
feature/operator-review
feature/department-management
fix/authentication
fix/complaint-workflow
```

### Commit Message Examples

```text
feat: add complaint submission API
feat: implement complaint status history
feat: add officer status update endpoint
fix: restrict officer access by department
docs: update backend API documentation
```

---

## 19. Contributors

**VoiceDesk BD Development Team**

Backend ownership: Badhon Dalbot

All contributors should coordinate API contracts and database changes before implementing dependent frontend features.

---

## 20. License

This project is licensed under the MIT License. You are free to use, copy, modify, merge, publish, distribute, sublicense, and sell copies of the software, subject to the terms and conditions of the MIT License.

See the [LICENSE](./LICENSE) file for the full license text.
