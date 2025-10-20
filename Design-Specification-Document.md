# Design Specification Document
## Web Application Firewall (WAF) with MERN Dashboard

**Project:** Implementation and Configuration of a Web Application Firewall (WAF)
**Author:** Hempushp Chauhan
**Institution:** NIT Hamirpur
**Program:** CDAC CyberGyan Virtual Internship
**Date:** June-July 2025
**Version:** 1.0

---

## 1. Executive Summary

This project implements a comprehensive Web Application Firewall (WAF) solution using Apache2 with ModSecurity and OWASP Core Rule Set (CRS) to protect a full-stack MERN application. The system provides real-time threat detection, blocking capabilities for common attack vectors (XSS, SQLi), and a user-friendly dashboard for monitoring and managing users.

---

## 2. Functional Requirements

### 2.1 Security Requirements
- **FR-1.1:** WAF shall detect and block Cross-Site Scripting (XSS) attacks
- **FR-1.2:** WAF shall detect and block SQL Injection (SQLi) attempts
- **FR-1.3:** System shall log all security events in audit logs (`modsec_audit.log`)
- **FR-1.4:** WAF shall return HTTP 403 responses for blocked malicious requests
- **FR-1.5:** Apache2 reverse proxy shall route traffic from port 80 to backend on port 4000

### 2.2 User Management Requirements
- **FR-2.1:** System shall support Create, Read, and Delete (CRD) operations for users
- **FR-2.2:** Users shall have attributes: name, username, email, and role
- **FR-2.3:** System shall support three user roles: admin, moderator, and user
- **FR-2.4:** Dashboard shall display total user count and role-based statistics
- **FR-2.5:** System shall provide database population functionality via external API

### 2.3 Dashboard Requirements
- **FR-3.1:** Dashboard shall display real-time user statistics
- **FR-3.2:** Dashboard shall visualize user role distribution via pie chart
- **FR-3.3:** Users page shall list all users with search functionality
- **FR-3.4:** Users page shall support individual user deletion
- **FR-3.5:** Interface shall be fully responsive across devices

### 2.4 Non-Functional Requirements
- **NFR-1:** System shall provide sub-second response time for user operations
- **NFR-2:** UI shall follow modern design principles using TailwindCSS
- **NFR-3:** Backend shall handle errors gracefully with appropriate HTTP status codes
- **NFR-4:** Application shall support concurrent user access
- **NFR-5:** Code shall follow modular architecture for maintainability

---

## 3. Technology Stack

### 3.1 Security Layer
| Component | Technology | Version | Purpose |
|-----------|------------|---------|---------|
| Web Server | Apache2 | Latest | HTTP server and reverse proxy |
| WAF Engine | ModSecurity | Latest | Web application firewall module |
| Rule Set | OWASP CRS | v3.3.7 | Attack detection rules |
| OS | Ubuntu | 22.04 | Server operating system |

### 3.2 Frontend Stack
| Component | Technology | Version | Purpose |
|-----------|------------|---------|---------|
| Framework | React | ^19.1.0 | UI component library |
| Build Tool | Vite | ^7.0.0 | Fast development server & bundler |
| Styling | TailwindCSS | ^4.1.11 | Utility-first CSS framework |
| Routing | React Router DOM | ^7.6.3 | Client-side routing |
| Icons | React Icons | ^5.5.0 | Icon component library |
| Charts | React Minimal Pie Chart | ^9.1.1 | Data visualization |
| Notifications | React Toastify | ^11.0.5 | Toast notifications |

### 3.3 Backend Stack
| Component | Technology | Version | Purpose |
|-----------|------------|---------|---------|
| Runtime | Node.js | Latest | JavaScript runtime |
| Framework | Express.js | ^4.21.2 | Web application framework |
| Database | MongoDB | Latest | NoSQL document database |
| ODM | Mongoose | ^8.16.1 | MongoDB object modeling |
| Dev Server | Nodemon | ^3.1.10 | Auto-restart development server |
| Config | Dotenv | ^17.0.1 | Environment variable management |

### 3.4 Development Tools
- **Version Control:** Git
- **Package Manager:** npm
- **Linting:** ESLint ^9.29.0
- **Type Checking:** TypeScript type definitions for React

---

## 4. Core Modules

### 4.1 WAF Module (Security Layer)
**Location:** Apache2 + ModSecurity Configuration
**Responsibilities:**
- Intercept all incoming HTTP/HTTPS requests
- Apply OWASP CRS rules for threat detection
- Block malicious payloads (XSS, SQLi, path traversal, etc.)
- Generate detailed audit logs for security analysis
- Forward legitimate traffic to backend via reverse proxy

**Key Configuration:**
- **Reverse Proxy:** `localhost:80` → `localhost:4000`
- **Log Path:** `/var/log/apache2/modsec_audit.log`
- **Detection Mode:** Blocking (SecRuleEngine On)

### 4.2 Backend API Module
**Location:** `/backend/server.js`
**Responsibilities:**
- Serve static React build files
- Provide RESTful API endpoints for user management
- Handle database operations via Mongoose ORM
- Manage environment configuration
- Error handling and logging

**API Endpoints:**
| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/users` | Retrieve all users |
| DELETE | `/api/users/:id` | Delete user by ID |
| GET | `/api/populate` | Populate database from DummyJSON API |
| GET | `/*` | Serve React SPA (catch-all route) |

**Database Schema:**
```javascript
{
  name: String (required),
  username: String (required),
  email: String (required),
  role: String (default: 'user')
}
```

### 4.3 Frontend Application Module
**Location:** `/frontend/src/`
**Responsibilities:**
- Render user interface components
- Handle client-side routing
- Fetch and display user data from API
- Manage application state
- Provide interactive user management features

**Component Architecture:**
```
App.jsx (Root)
├── Sidenav.jsx (Navigation)
├── Dashboard.jsx (Statistics & Overview)
│   └── UsersPiechart.jsx (Role Distribution Chart)
└── UsersPage.jsx (User Management)
    ├── SearchBar.jsx (User Search)
    └── UserBar.jsx (Individual User Display)
```

**Key Features:**
- **Dashboard:** Displays user statistics (total, admins, moderators, users) with pie chart visualization
- **Users Page:** Lists all users with search and delete functionality
- **Responsive Design:** Mobile-first approach using TailwindCSS
- **Toast Notifications:** User feedback for CRUD operations

### 4.4 Database Module
**Technology:** MongoDB + Mongoose
**Responsibilities:**
- Persist user data
- Validate data integrity through schema
- Support CRUD operations
- Handle database connections

**Collections:**
- **users:** Stores all user documents with schema validation

---

## 5. System Architecture

### 5.1 Request Flow
```
Client Browser
    ↓ (HTTP Request)
Apache2 Server (Port 80)
    ↓ (WAF Inspection)
ModSecurity + OWASP CRS
    ↓ (If Legitimate)
Express Backend (Port 4000)
    ↓ (Database Query)
MongoDB (Port 27017)
    ↓ (Response)
Client Browser
```

### 5.2 Deployment Architecture
- **Production:** Apache serves built React files, proxies API calls to Express
- **Development:** Vite dev server (frontend) + Nodemon (backend) running separately

---

## 6. Security Testing & Validation

### 6.1 Test Cases
- **XSS Test:** `curl -X POST -d "<script>alert('XSS')</script>" http://localhost`
  - **Expected Result:** HTTP 403 Forbidden
- **SQLi Test:** `curl "http://localhost/?id=1' OR '1'='1"`
  - **Expected Result:** HTTP 403 Forbidden

### 6.2 Logging
All blocked requests are logged with:
- Timestamp
- Request payload
- Triggered rule ID
- Client IP address
- HTTP headers

---

## 7. Installation & Configuration Summary

1. **Backend Setup:** Install dependencies, configure MongoDB URI in `.env`, start server
2. **Frontend Setup:** Install dependencies, run dev server or build for production
3. **WAF Setup:** Install Apache2 & ModSecurity, configure OWASP CRS, set up reverse proxy
4. **Testing:** Validate WAF blocking using malicious payloads, verify audit logs

---

## 8. Future Enhancements

- Real-time dashboard for WAF events visualization
- User authentication and authorization system
- Advanced search and filtering capabilities
- Export user data functionality
- WAF rule customization interface
- Integration with SIEM systems

---

**Document End**
