# Design Specification Document
## Web Application Firewall (WAF) with MERN Dashboard - Extended Edition

**Project:** Implementation and Configuration of a Web Application Firewall (WAF) with Advanced User Management
**Author:** Hempushp Chauhan
**Institution:** NIT Hamirpur
**Program:** CDAC CyberGyan Virtual Internship
**Date:** October 2025
**Version:** 2.0 (Extended)

---

## 1. Executive Summary

This project implements a comprehensive Web Application Firewall (WAF) solution using Apache2 with ModSecurity and OWASP Core Rule Set (CRS) to protect a full-stack MERN application. The system has been extended with enterprise-grade features including JWT-based authentication, role-based access control (RBAC), real-time threat monitoring dashboard, dark mode support, and advanced user management capabilities. The application provides multi-tier security with admin, moderator, and user roles, complete attack analytics, and a modern, responsive user interface.

---

## 2. Functional Requirements

### 2.1 Security Requirements

#### Authentication & Authorization
- **FR-1.1:** System shall implement JWT-based authentication with bcrypt password hashing
- **FR-1.2:** System shall support user registration and login with email validation
- **FR-1.3:** System shall maintain user sessions for 7 days with secure token storage
- **FR-1.4:** System shall implement role-based access control (Admin, Moderator, User)
- **FR-1.5:** System shall enforce password minimum length of 6 characters

#### WAF Protection
- **FR-1.6:** WAF shall detect and block Cross-Site Scripting (XSS) attacks
- **FR-1.7:** WAF shall detect and block SQL Injection (SQLi) attempts
- **FR-1.8:** WAF shall detect and block Remote Code Execution (RCE) attempts
- **FR-1.9:** WAF shall detect and block Local/Remote File Inclusion (LFI/RFI)
- **FR-1.10:** System shall log all security events in audit logs (`modsec_audit.log`)
- **FR-1.11:** WAF shall return HTTP 403 responses for blocked malicious requests
- **FR-1.12:** Apache2 reverse proxy shall route traffic from port 80 to backend on port 3000

### 2.2 User Management Requirements

#### User Operations
- **FR-2.1:** System shall support Create, Read, Update, and Delete (CRUD) operations for users
- **FR-2.2:** Users shall have attributes: name, username, email, password, role, status, avatar, timestamps
- **FR-2.3:** System shall support three user roles: admin, moderator, and user
- **FR-2.4:** System shall support three user statuses: active, inactive, banned
- **FR-2.5:** System shall provide advanced search and filtering by name, username, email
- **FR-2.6:** System shall validate unique username and email addresses

#### Role-Based Permissions
- **FR-2.7:** Admin shall have full access to all system features
- **FR-2.8:** Moderator shall view/manage users but cannot delete admins/moderators
- **FR-2.9:** Moderator shall view attack logs but cannot parse logs or modify rules
- **FR-2.10:** Regular users shall only access their profile information
- **FR-2.11:** System shall prevent users from deleting their own accounts
- **FR-2.12:** Only admins shall change user roles and statuses

### 2.3 Attack Monitoring Requirements

- **FR-3.1:** System shall store attack logs in MongoDB with full details
- **FR-3.2:** System shall categorize attacks by type (XSS, SQLi, RCE, LFI, RFI, XXE, CSRF, Other)
- **FR-3.3:** System shall assign severity levels (CRITICAL, HIGH, MEDIUM, LOW)
- **FR-3.4:** System shall track source IP, target endpoint, payload, rule ID, user agent
- **FR-3.5:** System shall provide attack statistics and analytics dashboard
- **FR-3.6:** System shall support filtering attacks by type and severity
- **FR-3.7:** Admin shall parse ModSecurity logs and import to database
- **FR-3.8:** System shall display top attacked endpoints and attacker IPs
- **FR-3.9:** System shall show attack trends (last 24 hours, total, blocked)

### 2.4 Dashboard Requirements

- **FR-4.1:** Dashboard shall display real-time user statistics by role and status
- **FR-4.2:** Dashboard shall visualize user role distribution via pie chart
- **FR-4.3:** Dashboard shall show attack statistics with charts and graphs
- **FR-4.4:** Users page shall list all users with role and status badges
- **FR-4.5:** Interface shall be fully responsive across devices (mobile, tablet, desktop)
- **FR-4.6:** System shall support dark mode with user preference persistence

### 2.5 Non-Functional Requirements

- **NFR-1:** System shall provide sub-second response time for user operations
- **NFR-2:** UI shall follow modern design principles using TailwindCSS with dark mode
- **NFR-3:** Backend shall handle errors gracefully with appropriate HTTP status codes
- **NFR-4:** Application shall support concurrent user access with rate limiting (100 req/15min)
- **NFR-5:** Code shall follow modular architecture for maintainability
- **NFR-6:** System shall implement CORS protection for API security
- **NFR-7:** All passwords shall be hashed using bcrypt (salt rounds: 10)
- **NFR-8:** System shall provide toast notifications for user feedback

---

## 3. Technology Stack

### 3.1 Security Layer
| Component | Technology | Version | Purpose |
|-----------|------------|---------|---------|
| Web Server | Apache2 | 2.4.41 | HTTP server and reverse proxy |
| WAF Engine | ModSecurity | 2.9.3 | Web application firewall module |
| Rule Set | OWASP CRS | v4.20.0-dev | Attack detection rules |
| OS | Ubuntu | 22.04 LTS | Server operating system |
| Container | Docker | 28.1.1 | MongoDB containerization |

### 3.2 Frontend Stack
| Component | Technology | Version | Purpose |
|-----------|------------|---------|---------|
| Framework | React | ^19.1.0 | UI component library |
| Build Tool | Vite | ^7.0.0 | Fast development server & bundler |
| Styling | TailwindCSS | ^4.1.11 | Utility-first CSS framework |
| Routing | React Router DOM | ^7.6.3 | Client-side routing |
| HTTP Client | Axios | Latest | API communication with interceptors |
| Icons | React Icons | ^5.5.0 | Icon component library |
| Charts | React Minimal Pie Chart | ^9.1.1 | Data visualization |
| Notifications | React Toastify | ^11.0.5 | Toast notifications |
| State Management | Context API | Built-in | Global state (Auth, Theme) |

### 3.3 Backend Stack
| Component | Technology | Version | Purpose |
|-----------|------------|---------|---------|
| Runtime | Node.js | Latest | JavaScript runtime |
| Framework | Express.js | ^4.21.2 | Web application framework |
| Database | MongoDB | 7.0 | NoSQL document database |
| ODM | Mongoose | ^8.16.1 | MongoDB object modeling |
| Authentication | JWT | jsonwebtoken | Token-based authentication |
| Password Hashing | Bcrypt.js | bcryptjs | Secure password hashing |
| Validation | Express Validator | Latest | Input validation middleware |
| Rate Limiting | Express Rate Limit | Latest | API rate limiting |
| CORS | CORS | Latest | Cross-origin resource sharing |
| Cookie Parser | Cookie Parser | Latest | Parse cookies from requests |
| File Upload | Multer | Latest | Multipart/form-data handling |
| Dev Server | Nodemon | ^3.1.10 | Auto-restart development server |
| Config | Dotenv | ^17.0.1 | Environment variable management |

### 3.4 Development Tools
- **Version Control:** Git
- **Package Manager:** npm
- **Linting:** ESLint ^9.29.0
- **API Testing:** cURL, Postman
- **Database GUI:** MongoDB Compass
- **Container Management:** Docker CLI

---

## 4. Core Modules

### 4.1 WAF Module (Security Layer)
**Location:** Apache2 + ModSecurity Configuration

**Responsibilities:**
- Intercept all incoming HTTP/HTTPS requests
- Apply OWASP CRS rules for threat detection
- Block malicious payloads (XSS, SQLi, RCE, LFI, RFI, path traversal, etc.)
- Generate detailed audit logs for security analysis
- Forward legitimate traffic to backend via reverse proxy

**Key Configuration:**
- **Reverse Proxy:** `localhost:80` → `localhost:3000`
- **Log Path:** `/var/log/apache2/modsec_audit.log`
- **Detection Mode:** Blocking (SecRuleEngine On)
- **Rule Set:** OWASP CRS v4.20.0-dev

**Attack Detection Rules:**
- **941xxx:** XSS Attack Detection
- **942xxx:** SQL Injection Detection
- **930xxx:** Local File Inclusion
- **931xxx:** Remote File Inclusion
- **932xxx:** Remote Code Execution
- **920xxx:** Protocol Enforcement

### 4.2 Authentication Module
**Location:** `/backend/middleware/auth.js`, `/backend/routes/auth.js`

**Responsibilities:**
- User registration with validation
- User login with credential verification
- JWT token generation and verification
- Session management with 7-day expiry
- Password hashing with bcrypt
- Protected route middleware
- Role-based authorization middleware

**API Endpoints:**
| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login user |
| GET | `/api/auth/me` | Private | Get current user |

**Security Features:**
- Passwords hashed with bcrypt (10 salt rounds)
- JWT tokens signed with secret key
- Token validation on protected routes
- Account status verification (active/inactive/banned)
- Email and username uniqueness validation

### 4.3 User Management Module
**Location:** `/backend/routes/users.js`, `/frontend/src/components/UsersPage.jsx`

**Responsibilities:**
- CRUD operations for user accounts
- Role-based access control enforcement
- User search and filtering
- User statistics aggregation
- Status management (active/inactive/banned)
- Profile management

**API Endpoints:**
| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| GET | `/api/users` | Admin/Mod | Retrieve all users with filters |
| GET | `/api/users/stats` | Admin/Mod | Get user statistics |
| POST | `/api/users` | Admin/Mod | Create new user |
| PUT | `/api/users/:id` | Admin/Mod/Owner | Update user |
| DELETE | `/api/users/:id` | Admin/Mod | Delete user |

**Database Schema:**
```javascript
{
  name: String (required),
  username: String (required, unique),
  email: String (required, unique, lowercase),
  password: String (required, hashed, min: 6),
  role: String (enum: ['user', 'moderator', 'admin'], default: 'user'),
  status: String (enum: ['active', 'inactive', 'banned'], default: 'active'),
  avatar: String (nullable),
  lastLogin: Date,
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

### 4.4 Attack Monitoring Module
**Location:** `/backend/routes/attacks.js`, `/frontend/src/components/AttacksPage.jsx`

**Responsibilities:**
- Log and store attack attempts
- Provide attack analytics and statistics
- Parse ModSecurity audit logs
- Filter and search attacks
- Display attack trends and patterns
- Identify top attackers and targets

**API Endpoints:**
| Method | Endpoint | Access | Purpose |
|--------|----------|--------|---------|
| GET | `/api/attacks` | Admin/Mod | Get attack logs with filters |
| GET | `/api/attacks/stats` | Admin/Mod | Get attack statistics |
| POST | `/api/attacks` | Public | Log new attack (called by WAF) |
| GET | `/api/attacks/parse-logs` | Admin | Parse ModSecurity logs |

**Database Schema:**
```javascript
{
  timestamp: Date (default: now),
  attackType: String (enum: ['XSS', 'SQLi', 'RCE', 'LFI', 'RFI', 'XXE', 'CSRF', 'Other']),
  severity: String (enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  sourceIP: String (required),
  targetEndpoint: String (required),
  payload: String (required),
  ruleId: String,
  blocked: Boolean (default: true),
  userAgent: String
}
```

**Statistics Provided:**
- Total attacks count
- Blocked vs allowed ratio
- Attacks in last 24 hours
- Breakdown by type (XSS, SQLi, RCE, etc.)
- Breakdown by severity (Critical, High, Medium, Low)
- Top 5 attacked endpoints
- Top 5 attacker IP addresses

### 4.5 Dashboard Module
**Location:** `/frontend/src/components/Dashboard.jsx`

**Responsibilities:**
- Display real-time system statistics
- Visualize data with charts and graphs
- Show user distribution by role
- Show user distribution by status
- Provide quick overview of system health

**Features:**
- User statistics cards (Total, Admins, Moderators, Users)
- Role distribution pie chart
- Status breakdown (Active, Inactive, Banned)
- Responsive grid layout
- Dark mode support

### 4.6 Frontend Application Module
**Location:** `/frontend/src/`

**Component Architecture:**
```
App.jsx (Root + Providers)
├── ThemeProvider (Dark Mode)
├── AuthProvider (Authentication)
├── ProtectedRoute (Route Guards)
├── Login.jsx (Public)
├── Register.jsx (Public)
└── MainApp (Protected)
    ├── Sidenav.jsx (Navigation + User Info + Theme Toggle + Logout)
    ├── Dashboard.jsx (Statistics Overview)
    │   └── UsersPiechart.jsx (Role Distribution Chart)
    ├── UsersPage.jsx (User Management)
    │   ├── SearchBar.jsx (User Search)
    │   └── UserBar.jsx (User Display Card)
    ├── AttacksPage.jsx (Attack Monitoring)
    └── UserDashboard.jsx (Regular User Profile)
```

**Key Features:**
- **Authentication:** JWT-based with Context API
- **Theme:** Dark/Light mode with localStorage persistence
- **Navigation:** Active route highlighting, role-based visibility
- **Notifications:** Toast messages for all actions
- **Responsive:** Mobile-first design with Tailwind
- **Validation:** Client-side form validation
- **Loading States:** Skeleton loaders and spinners

### 4.7 Database Module
**Technology:** MongoDB + Mongoose

**Collections:**
- **users:** User accounts with authentication
- **attacks:** Attack logs and security events

**Indexes:**
- `users.username` (unique)
- `users.email` (unique)
- `attacks.timestamp` (for time-based queries)
- `attacks.attackType` (for filtering)

**Connection:**
- URI: `mongodb://localhost:27017/waf-dashboard`
- Container: Docker MongoDB 7.0
- Port: 27017

---

## 5. Extended Modules (New Features)

### 5.1 Authentication & Authorization System
**Added Components:**
- JWT token generation with 7-day expiry
- Password hashing with bcrypt
- Protected route middleware
- Role-based authorization
- Session management
- Login/Register pages
- User context provider

**Security Enhancements:**
- Secure token storage in localStorage
- Automatic token refresh
- Account status verification
- Rate limiting on auth endpoints

### 5.2 Role-Based Access Control (RBAC)
**Roles Implemented:**

**Admin:**
- Full system access
- Manage all users (create, edit, delete)
- Change user roles and statuses
- Parse WAF logs
- View all statistics

**Moderator:**
- View dashboard and statistics
- Manage regular users only
- View attack logs (read-only)
- Cannot modify admins/moderators
- Cannot parse logs or change rules

**User:**
- View personal profile
- Edit own information
- Change own password
- Limited dashboard access

**Permission Matrix:**
| Action | Admin | Moderator | User |
|--------|-------|-----------|------|
| View Dashboard | ✅ | ✅ | ❌ |
| Add User | ✅ | ✅ | ❌ |
| Delete Regular User | ✅ | ✅ | ❌ |
| Delete Admin/Mod | ✅ | ❌ | ❌ |
| Change Roles | ✅ | ❌ | ❌ |
| Change Status | ✅ | ❌ | ❌ |
| View Attacks | ✅ | ✅ | ❌ |
| Parse Logs | ✅ | ❌ | ❌ |
| Edit Own Profile | ✅ | ✅ | ✅ |

### 5.3 Dark Mode System
**Implementation:**
- Theme context provider with React Context API
- localStorage persistence
- CSS class-based theming (`dark` class on `<html>`)
- All components support dark mode
- Smooth transitions between themes
- Sun/Moon toggle icon in sidebar

**Supported Components:**
- All pages and modals
- Forms and inputs
- Cards and containers
- Tables and lists
- Buttons and badges
- Navigation and sidebar

### 5.4 Advanced User Management
**Features Added:**
- User status management (active/inactive/banned)
- Advanced search and filtering
- Role and status badges with colors
- Confirmation dialogs for destructive actions
- Password field in user creation
- Email validation
- Username uniqueness check
- Last login tracking

**UI Enhancements:**
- User cards with role/status badges
- Search bar with real-time filtering
- Add user modal with validation
- Delete confirmation dialog
- Toast notifications for all actions

### 5.5 Attack Analytics Dashboard
**Features:**
- Real-time attack statistics
- Pie chart for attack type distribution
- Severity level breakdown
- Last 24-hour attack count
- Top attacked endpoints list
- Top attacker IPs list
- Filter by attack type
- Filter by severity level
- Parse ModSecurity logs (admin only)
- Sample attack data for testing

**Visualizations:**
- Pie chart (attack types)
- Statistics cards
- Top lists with counts
- Filter dropdowns
- Attack table with pagination

### 5.6 User Profile Dashboard
**For Regular Users:**
- Dedicated profile page
- Account information display
- Role and status indicators
- Last login timestamp
- Access limitation explanation
- Dark mode support
- Logout functionality

---

## 6. System Architecture

### 6.1 Request Flow (Extended)
```
Client Browser
    ↓ (HTTP Request)
Apache2 Server (Port 80)
    ↓ (WAF Inspection)
ModSecurity + OWASP CRS
    ↓ (If Malicious → Block + Log)
    ↓ (If Legitimate)
Express Backend (Port 3000)
    ↓ (Rate Limiting Check)
    ↓ (JWT Validation)
    ↓ (Role-based Authorization)
    ↓ (Database Query)
MongoDB (Port 27017 - Docker)
    ↓ (Response)
Express Backend
    ↓ (JSON Response)
Client Browser (React)
```

### 6.2 Authentication Flow
```
1. User submits login credentials
2. Backend validates username/password
3. Password verified with bcrypt
4. Account status checked (active/banned)
5. JWT token generated with userId
6. Token sent to client
7. Client stores token in localStorage
8. Axios interceptor adds token to all requests
9. Backend middleware validates token
10. User data attached to request object
11. Route handler checks permissions
12. Response sent to client
```

### 6.3 Deployment Architecture
- **Production:** Apache serves built React files, proxies API calls to Express
- **Development:**
  - Vite dev server (port 5173) for frontend
  - Nodemon (port 3000) for backend
  - Docker MongoDB (port 27017)
  - Apache WAF (port 80) optional in dev

---

## 7. Security Testing & Validation

### 7.1 WAF Test Cases
- **XSS Test:** `curl -X POST -d "<script>alert('XSS')</script>" http://localhost`
  - **Expected:** HTTP 403 Forbidden, logged to modsec_audit.log
- **SQLi Test:** `curl "http://localhost/?id=1' OR '1'='1"`
  - **Expected:** HTTP 403 or 400, blocked by WAF
- **RCE Test:** `curl -d '{"cmd": "; ls -la"}' http://localhost/api/test`
  - **Expected:** HTTP 403 Forbidden
- **Path Traversal:** `curl "http://localhost/../../../etc/passwd"`
  - **Expected:** HTTP 403 Forbidden

### 7.2 Authentication Test Cases
- **Registration:** Valid/invalid email, password length, duplicate username
- **Login:** Correct/incorrect credentials, banned account, inactive account
- **Token:** Expiry, tampering, missing token
- **Authorization:** Access protected routes without token, wrong role

### 7.3 Logging & Monitoring
All security events logged with:
- Timestamp (ISO 8601 format)
- Event type (login, attack, authorization failure)
- User ID (if authenticated)
- Source IP address
- Request payload
- Triggered rule ID (WAF)
- Action taken (blocked/allowed)
- HTTP headers and user agent

---

## 8. Installation & Configuration Summary

### 8.1 Prerequisites
- Ubuntu 22.04 LTS or compatible Linux distribution
- Node.js (Latest LTS version)
- Docker for MongoDB
- Apache2 with mod_security2
- Git for version control
- npm package manager

### 8.2 Setup Steps
1. **MongoDB Setup:** Docker container on port 27017
2. **Backend Setup:** Install dependencies, configure `.env`, create initial users
3. **Frontend Setup:** Install dependencies, configure proxy, build for production
4. **WAF Setup:** Install Apache2 & ModSecurity, configure OWASP CRS, set up reverse proxy
5. **Testing:** Validate authentication, WAF blocking, user management, attack logging

### 8.3 Environment Variables
```env
MONGO_URI=mongodb://localhost:27017/waf-dashboard
JWT_SECRET=waf-dashboard-super-secret-key-change-in-production-2025
FRONTEND_URL=http://localhost:5173
NODE_ENV=development
PORT=3000
```

---

## 9. Future Enhancements

### 9.1 Planned Features
- Two-Factor Authentication (2FA)
- Email notifications for security events
- Advanced attack pattern analysis with AI/ML
- Real-time WebSocket updates for live attack monitoring
- User activity audit logs
- API key management for third-party integrations
- Custom WAF rule creation interface
- GeoIP-based blocking
- IP whitelisting/blacklisting
- Automated threat response system
- Report generation (PDF/CSV exports)
- Multi-language support (i18n)
- User avatar upload functionality
- Advanced search with Elasticsearch
- Integration with SIEM systems (Splunk, ELK Stack)
- Mobile application (React Native)
- Role hierarchy with custom permissions
- Database backup and restore functionality

### 9.2 Scalability Improvements
- Horizontal scaling with load balancers
- Database sharding for large-scale deployments
- Redis caching for session management
- CDN integration for static assets
- Microservices architecture migration
- Kubernetes orchestration
- CI/CD pipeline with automated testing

---

## 10. Conclusion

This extended WAF-MERN Dashboard project successfully implements a production-ready web application firewall with comprehensive user management and attack monitoring capabilities. The system combines security, usability, and modern development practices to create a robust platform for protecting web applications and managing security operations.

**Key Achievements:**
- ✅ Enterprise-grade authentication with JWT
- ✅ Role-based access control with 3 distinct roles
- ✅ Real-time attack monitoring and analytics
- ✅ Modern, responsive UI with dark mode
- ✅ Comprehensive logging and audit trails
- ✅ Modular, maintainable codebase
- ✅ Full CRUD operations for user management
- ✅ WAF integration with OWASP CRS
- ✅ Docker containerization for easy deployment
- ✅ Extensive documentation and testing

**Total Lines of Code:** ~5,000+ lines
**Total Files Created:** 25+ components and modules
**API Endpoints:** 15+ RESTful endpoints
**Security Rules:** 150+ OWASP CRS rules active

---

**Document Version:** 2.0 (Extended Edition)
**Last Updated:** October 2025
**Total Pages:** 2 (Condensed for specification)

---

**End of Design Specification Document**
