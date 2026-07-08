# MediSync Backend — Spring Boot REST API

> A robust, secure RESTful API powering the MediSync healthcare management platform, built with Spring Boot 4.1 and Java 21.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Features](#features)
- [API Endpoints](#api-endpoints)
- [Security Architecture](#security-architecture)
- [Prerequisites](#prerequisites)
- [Environment Variables](#environment-variables)
- [Getting Started](#getting-started)
- [Database](#database)
- [Email Notifications](#email-notifications)
- [File Storage](#file-storage)

---

## Overview

MediSync Backend is a Spring Boot application that provides a secure, role-based REST API for a healthcare management system. It handles authentication, doctor/patient profile management, appointment booking, consultation records, and email notification delivery.

---

## Tech Stack

| Category | Technology |
|---|---|
| Language | Java 21 |
| Framework | Spring Boot 4.1.0 |
| Security | Spring Security + JWT (JJWT 0.13.0) |
| ORM | Spring Data JPA / Hibernate |
| Database | MySQL |
| Email | Spring Mail (Gmail SMTP) |
| Object Mapping | ModelMapper 3.2.5 |
| Boilerplate Reduction | Lombok |
| Build Tool | Maven |

---

## Project Structure

```
src/main/java/com/example/medisync/
├── MediSyncApplication.java          # Spring Boot entry point
│
├── appointment/                      # Appointment module
│   ├── controller/AppointmentController.java
│   ├── dto/
│   ├── entity/
│   ├── repo/
│   └── service/
│
├── consultation/                     # Consultation / medical notes module
│   ├── controller/ConsultationController.java
│   ├── dto/
│   ├── entity/
│   ├── repo/
│   └── service/
│
├── config/
│   ├── AppConfig.java                # Beans (ModelMapper, AWS S3, etc.)
│   └── RoleSeeder.java               # Seeds PATIENT, DOCTOR, ADMIN roles on startup
│
├── doctor/                           # Doctor profile module
│   ├── controller/DoctorController.java
│   ├── dto/
│   ├── entity/
│   ├── repo/
│   └── service/
│
├── enums/
│   ├── AppointmentStatus.java        # PENDING, CANCELLED, COMPLETED
│   ├── BloodGroup.java               # A+, A-, B+, B-, O+, O-, AB+, AB-
│   ├── Genotype.java                 # AA, AS, SS, AC, SC
│   ├── NotificationType.java         # EMAIL
│   └── Specialization.java           # Doctor specialization options
│
├── exceptions/                       # Global exception handlers
│
├── notification/                     # Email notification module
│   ├── dto/
│   ├── entity/
│   ├── repo/
│   └── service/NotificationServiceImpl.java
│
├── patient/                          # Patient profile module
│   ├── controller/PatientController.java
│   ├── dto/
│   ├── entity/
│   ├── repo/
│   └── service/
│
├── res/
│   └── Response.java                 # Generic API response wrapper
│
├── role/                             # Role entity
│
├── security/
│   ├── AuthFilter.java               # JWT extraction & validation filter
│   ├── AuthUser.java                 # Authenticated user principal
│   ├── CorsConfig.java               # CORS configuration
│   ├── CustomUserDetailsService.java
│   ├── JwtService.java               # JWT generation & parsing
│   └── SecurityFilter.java          # Spring Security filter chain config
│
└── users/                            # User account module
    ├── controller/
    │   ├── AuthController.java       # Registration, login, password reset
    │   └── UserController.java       # Profile, picture upload, password
    ├── dto/
    ├── entity/
    ├── repo/
    └── service/
```

```
src/main/resources/
├── application.properties            # App configuration
```

---

## Features

### 🔐 Authentication & Security
- JWT-based stateless authentication
- BCrypt password hashing
- Role-based access control (`PATIENT`, `DOCTOR`, `ADMIN`)
- Method-level security with `@PreAuthorize`
- Custom access denied and authentication entry point handlers
- CORS configured for React frontend

### 👤 User Management
- User registration and login
- Forgot password via email link
- Password reset with a time-limited code
- Profile picture upload to AWS S3
- Password change for authenticated users

### 🩺 Doctor Module
- Doctor profile creation and update
- Specialization filter search
- Public doctor listing (no auth required)
- View specialization enums

### 🧑‍⚕️ Patient Module
- Patient profile creation and update
- View blood group and genotype enum options

### 📅 Appointment Management
- Book, list, cancel, and complete appointments
- Role-restricted actions (only `DOCTOR` can mark complete)
- Appointment status tracking (`PENDING`, `CANCELLED`, `COMPLETED`)

### 📝 Consultation Records
- Doctors create consultation records linked to appointments
- Patients view their full consultation history
- Doctors view a specific patient's consultation history

### 📧 Email Notifications
- Async email dispatch using Spring `@Async`
- HTML emails built as **inline Java strings** — no external template engine needed
- Notification history stored in the database
- Triggers: registration, appointment confirmation, password reset

---

## API Endpoints

### Auth — `/api/auth` (Public)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Login and receive JWT |
| `POST` | `/api/auth/forgot-password` | Send password reset email |
| `POST` | `/api/auth/reset-password` | Reset password with code |

### Users — `/api/users` (Authenticated)

| Method | Endpoint | Description | Role |
|---|---|---|---|
| `GET` | `/api/users/me` | Get current user details | Any |
| `GET` | `/api/users/by-id/{userId}` | Get user by ID | Any |
| `GET` | `/api/users/all` | Get all users | ADMIN |
| `PUT` | `/api/users/update-password` | Update password | Any |
| `PUT` | `/api/users/profile-picture` | Upload profile picture | Any |

### Doctors — `/api/doctors`

| Method | Endpoint | Description | Role |
|---|---|---|---|
| `GET` | `/api/doctors` | List all doctors | Public |
| `GET` | `/api/doctors/{doctorId}` | Get doctor by ID | Public |
| `GET` | `/api/doctors/filter?specialization=` | Filter by specialization | Public |
| `GET` | `/api/doctors/specializations` | List all specializations | Public |
| `GET` | `/api/doctors/me` | Get own doctor profile | DOCTOR |
| `PUT` | `/api/doctors/me` | Update own doctor profile | DOCTOR |

### Patients — `/api/patients` (Authenticated)

| Method | Endpoint | Description | Role |
|---|---|---|---|
| `GET` | `/api/patients/me` | Get own patient profile | PATIENT |
| `PUT` | `/api/patients/me` | Update own patient profile | PATIENT |
| `GET` | `/api/patients/{patientId}` | Get patient by ID | Any |
| `GET` | `/api/patients/bloodgroup` | List blood group options | Any |
| `GET` | `/api/patients/genotype` | List genotype options | Any |

### Appointments — `/api/appointments` (Authenticated)

| Method | Endpoint | Description | Role |
|---|---|---|---|
| `POST` | `/api/appointments` | Book a new appointment | Any |
| `GET` | `/api/appointments` | Get my appointments | Any |
| `PUT` | `/api/appointments/cancel/{id}` | Cancel an appointment | Any |
| `PUT` | `/api/appointments/complete/{id}` | Mark appointment complete | DOCTOR |

### Consultations — `/api/consultations` (Authenticated)

| Method | Endpoint | Description | Role |
|---|---|---|---|
| `POST` | `/api/consultations` | Create consultation record | DOCTOR |
| `GET` | `/api/consultations/appointment/{id}` | Get consultation by appointment | Any |
| `GET` | `/api/consultations/history?patientId=` | Get consultation history | Any |

---

## Security Architecture

```
Request → AuthFilter (JWT Validation)
              ↓
         SecurityFilter (Route Authorization)
              ↓
         Controller → @PreAuthorize (Method Security)
              ↓
         Service Layer
```

- **Public routes**: `/api/auth/**`, `/api/doctors/**`
- **Authenticated routes**: All others require a valid `Bearer` JWT token
- **Role-restricted routes**: Enforced via `@PreAuthorize("hasAuthority('ROLE')")`
- **Session**: Stateless — no server-side sessions

---

## Prerequisites

- **Java 21** (JDK)
- **Maven 3.8+**
- **MySQL 8.0+**
- **Gmail account** (for SMTP email)
- **AWS S3 Bucket** (for profile picture storage)

---

## Environment Variables

Create a `.env` file in the project root (same level as `pom.xml`):

```env
# Database
LOCAL_DB_URL=jdbc:mysql://localhost:3306/medisync?createDatabaseIfNotExist=true
LOCAL_DB_USERNAME=your_mysql_username
LOCAL_DB_PASSWORD=your_mysql_password

# JWT
JWT_SECRET=your_256bit_hex_secret_key
JWT_EXPIRATION_TIME=86400000

# Gmail SMTP
MAIL_USER=your_email@gmail.com
MAIL_PASS=your_gmail_app_password
```

> ⚠️ **Important**: Use a Gmail **App Password** (not your regular Gmail password). Enable 2-Factor Authentication on your Gmail account, then generate an App Password under Google Account → Security → App Passwords.

---

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd MediSync
```

### 2. Set up environment variables

Copy and fill in your `.env` file as described above.

### 3. Run the application

```bash
# Using Maven Wrapper
./mvnw spring-boot:run

# Or on Windows
mvnw.cmd spring-boot:run
```

The API will start on **http://localhost:8080**

### 4. Verify startup

On first startup, the `RoleSeeder` automatically creates three roles in the database:
- `PATIENT`
- `DOCTOR`
- `ADMIN`

---

## Database

- **Engine**: MySQL 8.0+
- **Schema**: Auto-managed by Hibernate (`spring.jpa.hibernate.ddl-auto=update`)
- **Database name**: `medisync` (auto-created if it doesn't exist)

### Key Tables

| Table | Description |
|---|---|
| `users` | Core user accounts |
| `roles` | System roles (PATIENT, DOCTOR, ADMIN) |
| `doctors` | Doctor profile details |
| `patients` | Patient profile details |
| `appointments` | Appointment records |
| `consultations` | Medical consultation notes |
| `notifications` | Email notification history |

---

## Email Notifications

Emails are sent asynchronously via Gmail SMTP using:
- **Port**: 587 (STARTTLS)
- **Authentication**: Required
- **Templates**: Inline HTML built directly in service classes (no template engine)

Notification records (recipient, subject, type, user) are persisted to the `notifications` table after each successful send.

---

## File Storage

Profile pictures are stored in **AWS S3**:
- SDK: AWS SDK for Java v2 (`software.amazon.awssdk:s3:2.35.10`)
- Configuration: `AppConfig.java`
- Upload endpoint: `PUT /api/users/profile-picture`

> Configure your AWS credentials and S3 bucket name in `AppConfig.java` or via environment variables.

---

## Related

- 🖥️ **Frontend**: See `../MediSync-react/README.md` for the React frontend documentation.
