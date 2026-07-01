# TECHNOLOGY STACK (TECHSTACK)
## Smart City Dashboard: AI-Powered Urban Management System

This document outlines the complete technology stack used to build the **Smart City Dashboard - AI-Powered Urban Management System**, defining the roles, libraries, frameworks, platforms, and API dependencies.

---

### 1. Core Platform & Frameworks

#### 1.1 Backend: Node.js & Express.js
* **Role:** Server-side application logic and API endpoints provider.
* **Key Packages:**
  * `express`: Minimally structures the REST API routing controllers and query parsing.
  * `cors`: Enables Cross-Origin Resource Sharing for secure requests from the frontend client.
  * `dotenv`: Loads configuration settings and API keys from local environment variables.
  * `jsonwebtoken` (JWT): Signs and verifies user identity tokens during page transitions and API checks.
  * `bcryptjs`: Securely hashes user passwords using salt rounds prior to saving to the database.
  * `multer`: Node middleware extracting multi-part/form-data payloads (used for uploading images).

#### 1.2 Database: MongoDB & Mongoose
* **Role:** System database storage and object-document schema validation.
* **Key Packages:**
  * `mongoose`: Models MongoDB collections with JavaScript schemas, enforces validation rules, and manages schema relationships.

#### 1.3 Frontend: React.js (via Vite)
* **Role:** Single Page Application client-side view layer.
* **Key Packages:**
  * `react` & `react-dom`: Component creation, DOM management, and virtual-DOM updates.
  * `react-router-dom`: Handles client routes (routing, protected pages for Admin/Officer views).
  * `lucide-react`: Outlines dashboard menus, buttons, status indicators, and tabs.
  * `recharts`: D3-based canvas components rendering responsive analytical charts.

---

### 2. Styling: Tailwind CSS
* **Role:** Core styling system.
* **Description:** Operates on utility class compositions to create a modern, responsive, and responsive dashboard.
* **Configuration:** Extends colors matching our specific government palette (#2563EB primary, #10B981 secondary, etc.) with custom hover states and shadow definitions.

---

### 3. Integrated APIs & Cloud Platforms

#### 3.1 Gemini AI API
* **Role:** Deep NLP categorization, severity prediction, and chat assistance.
* **Description:** Automates triage classification. Evaluates complaint text description inputs to:
  * Recommend the optimal department category.
  * Determine hazard index priorities (Critical, High, Medium, Low).
  * Chat with citizens regarding municipal rules.
* **Local Fallback:** Built with heuristic keyword routines if API credentials are empty.

#### 3.2 Google Maps API (or Leaflet Map fallback)
* **Role:** Geospatial maps display and complaint localization coordinates pin-dropping.
* **Description:** Translates addresses to coordinate properties (geocoding) and displays maps marked with active complaints.

#### 3.3 Cloudinary CDN
* **Role:** Storage provider for file uploads.
* **Description:** Receives citizen complaint photographs and department work completion images. Generates HTTPS URLs to host on high-speed CDN servers, eliminating file storage weight inside MongoDB databases.

---

### 4. Setup Requirements & Versioning
* **Node.js:** Version `18.x` or higher.
* **MongoDB:** Version `6.x` or higher (Cloud Atlas or Local installation).
* **NPM Package Manager:** Version `9.x` or higher.
