# PRODUCT REQUIREMENT DOCUMENT (PRD)
## Smart City Dashboard: AI-Powered Urban Management System

**Version:** 1.0  
**Prepared By:** Sanket Gala  
**Project Type:** M.Sc. IT Final Year Project  

---

### 1. Executive Summary
The **Smart City Dashboard** is an AI-powered, centralized web platform designed to bridge the communication gap between citizens and municipal authorities. It enables citizens to report civic grievances easily while providing municipal administrators and department officers with robust, data-driven tools to monitor, prioritize, and resolve urban problems efficiently. By integrating real-time dashboards, spatial mapping, automated AI triage, and emergency services, this system transforms traditional reactive city administration into a proactive, transparent, and intelligent workflow.

### 2. Vision Statement
To build a state-of-the-art, modern digital governance platform that makes urban environments smarter, safer, cleaner, and more responsive through the strategic application of Artificial Intelligence, spatial analysis, real-time data visualization, and active citizen participation.

### 3. Mission
Develop an intuitive, highly accessible web application that empowers citizens to report local issues, provides city administrators with analytical decision support tools, automates department routing using AI classification, and tracks issue resolutions transparently.

### 4. Business Problem
Modern municipal organizations in growing urban areas face significant operational bottlenecks:
* **Manual Grievance Triage:** Traditional complaint processing relies on manual dispatch, leading to delays, misrouting, and human error.
* **Slow Issue Resolution:** Lack of visibility and accountability in department workflows slows down repairs and maintenance.
* **Siloed City Data:** Information regarding traffic, weather, air quality, and municipal works is scattered across disparate applications.
* **Lack of Analytics:** City leaders cannot easily identify geographic clusters of recurring issues to allocate resources effectively.
* **Limited Transparency:** Citizens lack trust because they cannot track the real-time status of reported complaints.
* **No AI Assistance:** Processing high volumes of complaints during monsoons or natural emergencies overwhelms municipal staff.

### 5. Proposed Solution
A centralized, responsive, full-stack web application featuring:
1. **Citizen Portal:** A user-friendly screen to submit complaints with coordinates, upload photographic evidence, track status, chat with an AI counselor, and access emergency services.
2. **Department Dispatch System:** Automates assignment of reported issues to specific departments (e.g., Road Works, Sanitation, Water, Traffic) using AI NLP analysis.
3. **Interactive Spatial Map:** Visualizes active issues, heatmaps of high-density complaints, and public service locations (Hospitals, Police/Fire stations).
4. **Administrative Analytics Panel:** Generates real-time charts illustrating resolution times, category distributions, and department performance metrics for administrators.

---

### 6. Objectives
#### Primary Objectives
* **Digitize Complaint Management:** Transition 100% of municipal grievance handling from paper or simple phone logs to an auditable digital lifecycle.
* **Minimize Triage Delay:** Utilize AI Classification to analyze and route complaints automatically, reducing routing time from days to under one minute.
* **Improve Resolution Workflows:** Grant department officers direct task lists to upload resolution evidence (before/after photos) and mark tasks complete.
* **Enhancement of Transparency:** Give citizens a real-time tracking interface showing status updates (Pending, Assigned, In Progress, Resolved).

#### Secondary Objectives
* Provide real-time public updates on AQI, weather patterns, and local emergency alerts.
* Implement custom charts and reports export (PDF, CSV, Excel) for municipal audits.
* Ensure responsive, WCAG-compliant design layout for desktop, tablet, and mobile accessibility.

---

### 7. Target Users & Responsibilities
#### Citizen
* **Profile:** Urban residents (Age 18+).
* **Responsibilities:**
  * Register and authenticate securely.
  * Report civic issues (garbage, potholes, illegal parking) with detailed descriptions, location coordinate pins, and photos.
  * Monitor real-time status of their reports.
  * Check local weather, AQI, and emergency updates.
  * Connect with the AI Chatbot for instant FAQs and guidance.
  * Trigger SOS distress calls sending coordinates to dispatch units.

#### Department Officers
* **Profile:** Operational leads in specialized city departments (e.g., Sanitation Department head).
* **Responsibilities:**
  * View localized dashboards displaying complaints assigned to their specific department.
  * Transition complaint states (Assigned -> In Progress -> Resolved).
  * Upload work-completion images as verified evidence.
  * Write notes explaining resolutions.

#### Administrators (City Managers)
* **Profile:** Central municipal administrators overseeing general operations.
* **Responsibilities:**
  * Review, verify, and override AI assignments for reported complaints.
  * Monitor active officers, departments, and general city resolution statistics.
  * Announce emergency advisories and critical city alerts.
  * Export compliance and resolution reports for audit reviews.

#### Super Admins
* **Profile:** IT team and system configurations support.
* **Responsibilities:**
  * Manage system permissions, access controls, and user roles.
  * Maintain database configurations and API connections.
  * Inspect system logs and audit trails.

---

### 8. Product Scope
#### In-Scope (Included)
* **Secure JWT Authentication:** User signups, password resets, role-based page protection.
* **Complaint Triage & Lifecycle:** Comprehensive workflow management containing detailed comments and status updates.
* **Gemini AI Integration:** Automatic categorization, severity/priority level forecasting, and smart AI Chatbot assistance.
* **Spatial Interactive Map:** Map visualization using open maps or custom UI layouts plotting active/resolved markers and heatmaps.
* **Interactive Analytics:** Dashboard charts tracking complaint types, monthly volumes, and department response statistics.
* **Emergency Dispatch System:** Immediate quick-response triggers for Ambulance, Police, Fire, and Disaster crews.
* **Notifications & Reports:** In-app real-time activity feeds and downloadable CSV/Excel reports.

#### Out-of-Scope (Not Included)
* Physical IoT environmental sensor placement (simulated data is used for AQI and Weather feeds).
* Real-time automated CCTV surveillance image scanning.
* Drone dispatch orchestration.
* Smart parking sensor gate hardware integration.
* Payment gateway integrations (no municipal tax collection included in this phase).

---

### 9. Functional Requirements
#### 9.1 Authentication & Authorization
* Users must register with a valid name, email, phone number, and password.
* Secure token-based session management using JSON Web Tokens (JWT).
* Role-based Route Protection ensuring Citizens cannot view Admin tools and Department Officers only view assigned tasks.

#### 9.2 Complaint Management Module
* Form fields: Title, Category selector, Description, Location coordinate picker, and Photographic attachment upload.
* **Complaint Categories:**
  * Garbage / Sanitation
  * Water Leakage / Supply Issues
  * Road Damage / Potholes
  * Street Light Faults
  * Traffic Violations
  * Illegal Parking
  * Public Toilet Maintenance
  * Sewage Blockage
  * Pollution / Industrial Waste
  * Others

#### 9.3 Admin Analytics & Dashboard
* Real-time counter metrics: Total Complaints, Pending, Assigned, Resolved, Active Users.
* Recharts-based visualizations displaying complaint categories, response durations, and monthly submission rates.

#### 9.4 Map Module
* Display an interactive map using geographic markers for active complaints.
* Color-coded pins denoting urgency/priority (Red = High, Yellow = Medium, Green = Low).
* Filter pins based on Department, Category, or Status.

#### 9.5 AI Assistant Module
* Citizens can write natural language prompts (e.g., "There is a leaking pipe near my street corner").
* The AI engine processes the complaint to:
  * Extract and recommend the correct complaint category.
  * Predict priority levels (Critical, High, Medium, Low) based on public risk factors.
  * Provide helpful interactive FAQ solutions for common inquiries.

#### 9.6 Emergency Module
* Single-click SOS triggers representing Ambulance, Police, Fire Brigade, and Disaster Rescue.
* Automatically captures current coordinates and maps them onto the administrator's high-alert display queue.

---

### 10. Non-Functional Requirements
* **Performance:** Frontend page loads in `< 3` seconds; backend API endpoints respond within `< 500` ms.
* **Security:** Secure hashing of passwords (bcrypt), JWT authorization headers, cross-origin resource sharing (CORS) prevention, and thorough sanitization of inputs.
* **Scalability:** Horizontal scaling capabilities, clean MongoDB indexing, support for `100,000+` simulated users.
* **Availability:** Design architecture aiming for `99%` system availability/uptime.
* **Usability:** High-contrast colors conforming to WCAG 2.1 accessibility guidelines, responsive CSS layout, and clear semantic navigation.

### 11. Project Deliverables
* **React.js Frontend:** Single Page Application (SPA) dashboard styled with Tailwind CSS.
* **Node.js & Express Backend:** Secure API server integrating Mongoose models and controllers.
* **MongoDB Database:** Schemas supporting relations and data constraints.
* **AI Engine integration:** Simulated NLP and Gemini model scripts.
* **Documentation Suite:** PRD, UI/UX Design, TRD, DRD, and TECHSTACK files.

---

### 12. Conclusion
The Smart City Dashboard is a robust final year capstone project. By converting manual citizen complaints into an automated, AI-prioritized task schedule, it ensures rapid resolution of municipal issues, promotes transparency, and provides local governments with high-value analytical feedback to build better-planned, safer, and cleaner urban spaces.
