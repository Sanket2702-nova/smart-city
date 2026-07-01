# TECHNICAL REQUIREMENT DOCUMENT (TRD)
## Smart City Dashboard: AI-Powered Urban Management System

**Version:** 1.0  
**Prepared By:** Sanket Gala  
**Project:** M.Sc. IT Final Year Project  

---

### 1. Introduction
This document describes the technical architecture, design patterns, folder structure, API endpoints, database designs, and deployment strategies of the **Smart City Dashboard - AI-Powered Urban Management System**. 

---

### 2. System Architecture Overview
The system follows a classic **3-Tier Architecture**:
1. **Presentation Layer (Frontend):** React.js single page application (SPA), styled with Tailwind CSS, using Lucide Icons and Recharts for interactive visual charts.
2. **Application Layer (Backend):** Node.js runtime environment running an Express.js API server.
3. **Data Layer (Database):** MongoDB database configured through Mongoose schemas, supplemented by Cloudinary object storage for media attachments.

```mermaid
graph TD
    subgraph Client Layer
        A[React Frontend / Browser]
    end
    subgraph Application Layer
        B[Express.js API Server]
        C[AI Router & Local Heuristics / Gemini AI API]
        D[JWT Authentication Provider]
    end
    subgraph Data & Storage Layer
        E[(MongoDB Database)]
        F[Cloudinary Object Storage]
    end
    
    A <-->|HTTPS / JSON / JWT| B
    B <-->|Mongoose Queries| E
    B <-->|API Calls / SDK| F
    B <-->|NLP Classification / Prompting| C
    B <-->|Cryptographic Sign/Verify| D
```

---

### 3. Detailed Component Architecture

#### 3.1 Frontend Architecture (React.js + Tailwind)
* **Single Page Router:** React Router DOM manages path routing. JWT tokens are verified in route protection components.
* **State Management:** React Context API manages global states (Active User session, Active System Notifications, UI Themes).
* **Styling System:** Responsive utility classes dynamically build components for multiple device viewports.
* **Visual Components:** Recharts delivers SVG-based charts, and standard maps or Leaflet render maps with complaint coordinate pins.

#### 3.2 Backend Architecture (Node.js + Express.js)
* **Controller/Router Pattern:** Separation of concerns dividing endpoints, controller logic, and database interactions.
* **REST API Design:** Consistent JSON response payloads, using HTTP response status codes.
* **File Upload Middleware:** Multer intercepting image files and uploading them to Cloudinary CDN endpoints.

#### 3.3 Database Architecture (MongoDB + Mongoose)
* **Schema Validation:** Strict database constraints (types, validation regex, default values) defined inside Mongoose schemas.
* **Relationships:** Referenced schemas linking Complaint submissions to User roles and assigned Department groups.

#### 3.4 AI Module Architecture
* **Triage Engine:** Analyzes natural language strings. Pre-defined regex-based local classifiers sort categories immediately. If active API key credentials are found, the engine queries the Gemini API with structured prompts to perform advanced categorization and priority level sorting.
* **Chatbot Counsel:** Multi-turn chat history context processed by AI models to reply with relevant city guidelines.

---

### 4. Database Design & Relationships
The system models relational structures within MongoDB's document architecture using reference IDs.

```mermaid
erDiagram
    USER {
        ObjectId id PK
        string name
        string email
        string password
        string role
        date createdAt
    }
    COMPLAINT {
        ObjectId id PK
        string title
        string description
        string category
        string priority
        string status
        string location_address
        double location_lat
        double location_lng
        string imageUrl
        ObjectId citizenId FK
        ObjectId officerId FK
        ObjectId departmentId FK
        date createdAt
    }
    DEPARTMENT {
        ObjectId id PK
        string name
        string headEmail
        string phone
    }
    
    USER ||--o{ COMPLAINT : "submits / resolves"
    DEPARTMENT ||--o{ COMPLAINT : "assigned_to"
```

---

### 5. API Endpoint Specifications

#### 5.1 Authentication Routes (`/api/auth`)
* `POST /register`: Registers new Citizens.
* `POST /login`: Validates credentials, returns signed JWT.
* `GET /me`: Returns profile details of the authorized user. (Requires Auth Header).

#### 5.2 Complaint Routes (`/api/complaints`)
* `POST /`: Creates a new complaint. (Requires Citizen Role).
* `GET /`: Lists complaints. (Citizen gets own, Admin gets all, Officer gets assigned).
* `GET /:id`: Retrieves detailed complaint logs.
* `PATCH /:id/status`: Updates resolution state. (Requires Officer or Admin Role).
* `PATCH /:id/assign`: Assigns a complaint to a department and officer. (Requires Admin Role).
* `DELETE /:id`: Deletes a complaint. (Requires Admin Role).

#### 5.3 Statistics & Reports (`/api/stats`)
* `GET /dashboard-kpis`: Returns high-level metrics.
* `GET /charts`: Returns monthly rates and category distributions.
* `GET /export`: Returns downloadable CSV format containing complaint records.

#### 5.4 AI Assistant Router (`/api/ai`)
* `POST /chatbot`: Interactive chat endpoint.
* `POST /suggest-category`: Returns automated classification suggestions for a given description.

---

### 6. Folder Structure

The project root is structured to isolate frontend client modules and backend service modules:

```
smart-city/
├── backend/
│   ├── config/
│   │   └── db.js            # MongoDB Connection configuration
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── complaintController.js
│   │   └── aiController.js
│   ├── middleware/
│   │   ├── authMiddleware.js # JWT payload verification
│   │   └── upload.js         # Multer configuration for file buffers
│   ├── models/
│   │   ├── User.js
│   │   ├── Complaint.js
│   │   └── Department.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── complaintRoutes.js
│   │   └── aiRoutes.js
│   ├── package.json
│   └── server.js            # Entry Point
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/      # Shared components (Sidebar, Navbar, Card)
│   │   ├── context/         # AuthContext, NotificationContext
│   │   ├── pages/           # Citizen, Admin, Officer view dashboards
│   │   ├── App.jsx
│   │   ├── index.css        # Tailwind core base layers
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── PRD.md
├── UI_UX_Design.md
├── TRD.md
├── DRD.md
└── TECHSTACK.md
```

---

### 7. Core Coding Standards & Best Practices
* **Consistent Variables naming:** CamelCase for frontend, snake_case or CamelCase for database variables, PascalCase for Mongoose models and component declarations.
* **Environment Separation:** Secrets (JWT Key, Cloudinary tokens, MongoDB connection strings) are read from `.env` files and never committed to source trees.
* **Robust Error Handling:** Async endpoints are protected with Try/Catch blocks forwarding stack-traces to central handlers to prevent server crashes.

---

### 8. Non-Functional Specifications & Operations
* **Rate Limiting:** Protect APIs against abuse by restricting callers to `100` queries per `15` minutes for regular routes.
* **Data Sanitization:** Validate string lengths and sanitize characters in forms to prevent SQL/NoSQL injections.
* **Backup Strategies:** Configure cron jobs to run `mongodump` weekly to secure backups stored on external drives.
* **Testing Strategy:** Automated unit verification covering controller functions, alongside manual validation scripts confirming responsive layouts.

---

### 9. Conclusion
This Technical Requirement Document establishes a comprehensive framework for engineering the Smart City Dashboard. By decoupling presentation components from routing controllers and incorporating strict database definitions, the architecture ensures modular expansion, robust security compliance, and dependable operational speeds.
