# Edumerge Admission Management System

A web-based Admission Management & CRM system built for colleges to manage
programs, applicants, seat allocation with quota validation, and admission confirmation.

## Live Demo
> Run locally using the setup instructions below.
> Default login: admin@edumerge.com / password

---

## Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React 18, Vite, Tailwind CSS      |
| Backend   | Node.js, Express.js               |
| Database  | MySQL                             |
| Auth      | JWT (JSON Web Tokens)             |

---

## Features

- **Master Setup** — Institution → Campus → Department → Program → Quota configuration
- **Seat Matrix** — Quota-wise seat limits (KCET / COMEDK / Management) with real-time validation
- **Applicant Management** — Create applicants with 15-field form, document checklist tracking
- **Seat Allocation** — Quota availability check before allocation, blocks if quota full
- **Admission Confirmation** — Auto-generates unique admission number only after fee is marked paid
- **Fee Tracking** — Mark fee as Pending or Paid per applicant
- **Dashboard** — Quota-wise seat filling, program-wise stats, pending docs and fee counts
- **Role-Based Access** — Admin / Admission Officer / Management (view-only) roles

---

## Project Structure
```
edumerge-admission/
├── backend/
│   ├── routes/
│   │   ├── auth.js
│   │   ├── masters.js
│   │   ├── applicants.js
│   │   ├── allocations.js
│   │   └── dashboard.js
│   ├── middleware/
│   │   └── auth.js
│   ├── db.js
│   ├── server.js
│   └── .env
└── frontend/
    └── src/
        ├── pages/
        │   ├── Login.jsx
        │   ├── Dashboard.jsx
        │   ├── Masters.jsx
        │   ├── Applicants.jsx
        │   └── ApplicantDetail.jsx
        ├── components/
        │   └── Layout.jsx
        ├── context/
        │   └── AuthContext.jsx
        ├── api.js
        └── App.jsx
```

---

## Prerequisites

Make sure you have these installed:
- [Node.js](https://nodejs.org/) v18 or above
- [MySQL](https://www.mysql.com/) v8 or above
- npm (comes with Node.js)

---

## Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/your-username/edumerge-admission.git
cd edumerge-admission
```

### 2. Database Setup

Open MySQL (via DBeaver, MySQL Workbench, or terminal) and run:
```sql
CREATE DATABASE IF NOT EXISTS edumerge_db;
USE edumerge_db;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin','admission_officer','management') NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE institutions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  code VARCHAR(50) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE campuses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  institution_id INT NOT NULL,
  name VARCHAR(200) NOT NULL,
  FOREIGN KEY (institution_id) REFERENCES institutions(id)
);

CREATE TABLE departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  campus_id INT NOT NULL,
  name VARCHAR(200) NOT NULL,
  FOREIGN KEY (campus_id) REFERENCES campuses(id)
);

CREATE TABLE programs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  department_id INT NOT NULL,
  name VARCHAR(200) NOT NULL,
  code VARCHAR(50) NOT NULL,
  course_type ENUM('UG','PG') NOT NULL,
  entry_type ENUM('Regular','Lateral') NOT NULL,
  total_intake INT NOT NULL,
  academic_year VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (department_id) REFERENCES departments(id)
);

CREATE TABLE quotas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  program_id INT NOT NULL,
  quota_name ENUM('KCET','COMEDK','Management') NOT NULL,
  total_seats INT NOT NULL,
  filled_seats INT DEFAULT 0,
  FOREIGN KEY (program_id) REFERENCES programs(id)
);

CREATE TABLE applicants (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL,
  phone VARCHAR(15) NOT NULL,
  dob DATE NOT NULL,
  gender ENUM('Male','Female','Other') NOT NULL,
  category ENUM('GM','SC','ST','OBC','EWS') NOT NULL,
  entry_type ENUM('Regular','Lateral') NOT NULL,
  quota_type ENUM('KCET','COMEDK','Management') NOT NULL,
  program_id INT,
  marks DECIMAL(5,2),
  qualifying_exam VARCHAR(100),
  allotment_number VARCHAR(100),
  address TEXT,
  status ENUM('Applied','Allocated','Confirmed','Rejected') DEFAULT 'Applied',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (program_id) REFERENCES programs(id)
);

CREATE TABLE documents (
  id INT AUTO_INCREMENT PRIMARY KEY,
  applicant_id INT NOT NULL,
  doc_name VARCHAR(200) NOT NULL,
  status ENUM('Pending','Submitted','Verified') DEFAULT 'Pending',
  FOREIGN KEY (applicant_id) REFERENCES applicants(id)
);

CREATE TABLE seat_allocations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  applicant_id INT NOT NULL UNIQUE,
  program_id INT NOT NULL,
  quota_id INT NOT NULL,
  allocated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (applicant_id) REFERENCES applicants(id),
  FOREIGN KEY (program_id) REFERENCES programs(id),
  FOREIGN KEY (quota_id) REFERENCES quotas(id)
);

CREATE TABLE admissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  applicant_id INT NOT NULL UNIQUE,
  admission_number VARCHAR(100) DEFAULT NULL,
  fee_status ENUM('Pending','Paid') DEFAULT 'Pending',
  confirmed_at TIMESTAMP NULL DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (applicant_id) REFERENCES applicants(id)
);

-- Default users (password for all: "password")
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@edumerge.com',
 '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
('Admission Officer', 'officer@edumerge.com',
 '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admission_officer'),
('Management User', 'mgmt@edumerge.com',
 '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'management');
```

### 3. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file inside the `backend/` folder:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=edumerge_db
JWT_SECRET=edumerge_secret_key_2026
PORT=5000
```

Start the backend:
```bash
node server.js
```

You should see: `Server running on port 5000`

### 4. Frontend Setup

Open a new terminal:
```bash
cd frontend
npm install
npm run dev
```

Open your browser at: **http://localhost:5173**

---

## Default Login Credentials

| Role             | Email                    | Password  |
|------------------|--------------------------|-----------|
| Admin            | admin@edumerge.com       | password  |
| Admission Officer| officer@edumerge.com     | password  |
| Management       | mgmt@edumerge.com        | password  |

---

## How to Use — Full Workflow

### As Admin
1. Login → go to **Master Setup**
2. Create: Institution → Campus → Department → Program
3. Under **Quotas** tab, add KCET / COMEDK / Management seats for each program
   - System blocks if total quota exceeds program intake

### As Admission Officer
1. Go to **Applicants** → click **+ Add Applicant**
2. Fill the form (15 fields) → Save
3. Click **View** on any applicant
4. Click **Allocate Seat** — system checks quota availability, blocks if full
5. Mark all documents as Verified
6. Click **Mark Fee as Paid**
7. Click **Confirm Admission & Generate Number**
   - Admission number format: `INST/2026/UG/CSE/KCET/0001`
   - Number is unique and immutable

### As Management
1. Login → **Dashboard**
2. View quota-wise seat filling, program stats, pending fees and documents

---

## Key System Rules Implemented

- Quota seats cannot exceed program intake (validated on backend)
- Seat allocation blocked if quota is full
- Admission number generated only once (immutable)
- Admission confirmed only after fee is marked Paid
- Seat counters update in real time on dashboard

---

## AI Disclosure

This project was built with AI assistance using **Claude (claude.ai)**.

**AI was used for:**
- Initial project structure and folder layout
- Database schema design (table definitions and relationships)
- Boilerplate code for Express routes and React components
- Debugging — quota validation bug (type coercion issue with mysql2 returning SUM as string)
- Debugging — admissions table schema issue (`admission_number NOT NULL` causing silent insert failure)

**Done manually :**
- Setting up the local environment (Node, MySQL, Vite, Tailwind)
- Connecting all parts together (API calls, routing, auth flow)
- Testing every user journey end to end
- Identifying bugs from actual error messages and screenshots
- All SQL fixes applied directly in DBeaver