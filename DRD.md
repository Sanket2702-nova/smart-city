# DATABASE REQUIREMENT DOCUMENT (DRD)
## Smart City Dashboard: AI-Powered Urban Management System

**Version:** 1.0  
**Prepared By:** Sanket Gala  
**Project:** M.Sc. IT Final Year Project  

---

### 1. Database Overview
The **Smart City Dashboard** stores its primary application state in **MongoDB**, a document-based NoSQL database. Documents are modeled inside collections using **Mongoose** (ODM) for object mapping, validation rules, and schema structure.

---

### 2. Database Architecture
The application database design uses hybrid modeling techniques:
* **References:** Relational records (such as linking a `Complaint` to its submitter or department) use MongoDB's standard `ObjectId` mapping.
* **Embedding:** Muted, static datasets (such as location sub-documents containing latitude, longitude, and text address details) are embedded directly inside the parent schema document.

---

### 3. Collection List
The database is structured into four primary collections:
1. `users`: Stores login profiles, credentials, passwords, and authorization roles.
2. `complaints`: Stores submitted grievances, tracking states, media urls, assignments, and resolution notes.
3. `departments`: Represents specialized municipal teams (e.g. Sanitation, Sanitation Head details).
4. `emergencies`: Tracks SOS emergency flags, active locations, and citizen submitters.

---

### 4. Collection Schemas & Field Definitions

#### 4.1 Users Collection (`users`)
```json
{
  "_id": "ObjectId",
  "name": "String (Required)",
  "email": "String (Required, Unique)",
  "password": "String (Required, Encrypted)",
  "role": "String (Enum: ['citizen', 'officer', 'admin', 'superadmin'], Default: 'citizen')",
  "phone": "String (Optional)",
  "createdAt": "Date (Default: Date.now)"
}
```

#### 4.2 Complaints Collection (`complaints`)
```json
{
  "_id": "ObjectId",
  "title": "String (Required)",
  "description": "String (Required)",
  "category": "String (Required, Enum: ['garbage', 'water', 'road', 'light', 'traffic', 'parking', 'toilet', 'sewage', 'pollution', 'others'])",
  "priority": "String (Enum: ['critical', 'high', 'medium', 'low'], Default: 'medium')",
  "status": "String (Enum: ['pending', 'assigned', 'in-progress', 'resolved'], Default: 'pending')",
  "location": {
    "address": "String (Required)",
    "latitude": "Number (Required)",
    "longitude": "Number (Required)"
  },
  "imageUrl": "String (Optional)",
  "citizenId": "ObjectId (Ref: 'User', Required)",
  "officerId": "ObjectId (Ref: 'User', Optional)",
  "departmentId": "ObjectId (Ref: 'Department', Optional)",
  "resolutionDetails": {
    "completionNotes": "String (Optional)",
    "completionImageUrl": "String (Optional)",
    "resolvedAt": "Date (Optional)"
  },
  "createdAt": "Date (Default: Date.now)"
}
```

#### 4.3 Departments Collection (`departments`)
```json
{
  "_id": "ObjectId",
  "name": "String (Required, Unique)",
  "headEmail": "String (Required)",
  "phone": "String (Required)",
  "createdAt": "Date (Default: Date.now)"
}
```

#### 4.4 Emergencies Collection (`emergencies`)
```json
{
  "_id": "ObjectId",
  "citizenId": "ObjectId (Ref: 'User', Required)",
  "emergencyType": "String (Enum: ['ambulance', 'police', 'fire', 'disaster'], Required)",
  "latitude": "Number (Required)",
  "longitude": "Number (Required)",
  "status": "String (Enum: ['active', 'resolved'], Default: 'active')",
  "createdAt": "Date (Default: Date.now)"
}
```

---

### 5. Index Strategy
To optimize search queries and maintain database speeds:
* **Unique Indexes:** Defined on `users.email` and `departments.name`.
* **Compound/Filter Indexes:** Indexing `complaints.status` and `complaints.category` to speed up dashboard filtering.
* **Geospatial Indexes:** (Optional) 2dsphere index on `complaints.location` to query complaints by distance.

---

### 6. Sample JSON Documents

#### 6.1 Sample Citizen Document
```json
{
  "_id": "60a4f56f1234567890abcdef",
  "name": "Rahul Patel",
  "email": "rahul@gmail.com",
  "password": "$2b$10$hashedpasswordhere...",
  "role": "citizen",
  "phone": "+919876543210",
  "createdAt": "2026-06-25T10:30:00Z"
}
```

#### 6.2 Sample Complaint Document
```json
{
  "_id": "60b5f56f9876543210fedcba",
  "title": "Large pothole in middle of street corner",
  "description": "Deep pothole causing vehicle swerving on SV Road, Santacruz West.",
  "category": "road",
  "priority": "high",
  "status": "assigned",
  "location": {
    "address": "SV Road, Santacruz West, Mumbai",
    "latitude": 19.0821,
    "longitude": 72.8361
  },
  "imageUrl": "https://res.cloudinary.com/smartcity/image/upload/v123456/pothole.jpg",
  "citizenId": "60a4f56f1234567890abcdef",
  "departmentId": "60a4f56f1234567890aaaaaa",
  "createdAt": "2026-06-26T12:00:00Z"
}
```

---

### 7. CRUD Operations & Logic
* **Create (Register):** Encrypts password with bcrypt inside model presave middleware, saving records to `users`.
* **Read (Dashboard Logs):** Employs `.populate('citizenId officerId departmentId')` to resolve references into details.
* **Update (Resolution):** Modifies `complaints` query matching `_id` to edit status and resolution objects.
* **Delete (Clear Logs):** Triggers `findByIdAndDelete` on complaints collections.

---

### 8. Database Security & Performance
* **Query Selects:** Muted fields like passwords (`select: false` inside the Mongoose model schema) are excluded from user query payloads.
* **Payload Validation:** Schemas enforce standard email regex and string boundary checks to reject malicious database inputs.
* **Resource Optimization:** Utilizing indexing avoids expensive collection scanning, ensuring fast server-to-db responses.

---

### 9. Conclusion
This Database Requirement Document maps out a practical, secure, and clean MongoDB architecture. Implementing these Mongoose models guarantees reliable references, optimized indexing, and robust validation routines for all smart city entities.
