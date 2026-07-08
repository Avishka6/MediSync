# MediSync Frontend — React Web Application

> A modern, responsive healthcare management UI built with React 19, Vite, and Tailwind CSS.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Pages & Routes](#pages--routes)
- [Features](#features)
- [Components](#components)
- [Services & API Layer](#services--api-layer)
- [Route Guards](#route-guards)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Environment & Configuration](#environment--configuration)
- [Build for Production](#build-for-production)

---

## Overview

MediSync Frontend is a single-page React application that provides a clean, professional UI for patients and doctors to manage appointments, consultations, and medical profiles. It communicates with the MediSync Spring Boot backend via a centralized Axios API service and implements role-based route protection.

---

## Tech Stack

| Category | Technology |
|---|---|
| Framework | React 19 |
| Build Tool | Vite 5 |
| Routing | React Router DOM 7 |
| Styling | Tailwind CSS 3 |
| UI Components | Material UI (MUI) 9 |
| HTTP Client | Axios 1 |
| Icons | MUI Icons Material |
| Testing | React Testing Library + Vitest |

---

## Project Structure

```
MediSync-react/
├── index.html                        # HTML entry point
├── vite.config.js                    # Vite configuration
├── tailwind.config.js                # Tailwind CSS configuration
├── postcss.config.js                 # PostCSS configuration
├── package.json
│
└── src/
    ├── App.jsx                       # Root component with routing
    ├── index.jsx                     # React DOM entry point
    ├── index.css                     # Global styles
    │
    ├── components/                   # Reusable UI components
    │   ├── Navbar.jsx                # Top navigation bar
    │   ├── Footer.jsx                # Page footer
    │   ├── Toast.jsx                 # Toast notification system (Context + Provider)
    │   └── ConfirmModal.jsx          # Reusable confirmation dialog
    │
    ├── pages/                        # Page-level components
    │   │
    │   ├── Home.jsx                  # Public landing page
    │   ├── Login.jsx                 # User login
    │   ├── Register.jsx              # Patient registration
    │   ├── DoctorRegister.jsx        # Doctor-specific registration
    │   ├── ForgotPassword.jsx        # Password reset request
    │   ├── ResetPassword.jsx         # Password reset (with code)
    │   │
    │   ├── Profile.jsx               # Patient profile view
    │   ├── UpdateProfile.jsx         # Patient profile edit
    │   ├── UpdatePassword.jsx        # Change password (patients & doctors)
    │   │
    │   ├── BookAppointment.jsx       # Book appointment with a doctor
    │   ├── MyAppointments.jsx        # Patient's appointment list & management
    │   ├── ConsultationHistory.jsx   # Patient's consultation records
    │   │
    │   └── doctors/                  # Doctor-specific pages
    │       ├── DoctorProfile.jsx     # Doctor profile view
    │       ├── UpdateDoctorProfile.jsx # Doctor profile edit
    │       ├── DoctorAppointments.jsx  # Doctor's appointment management
    │       ├── CreateConsultation.jsx  # Create consultation record
    │       └── PatientConsultationHistory.jsx # View a patient's history
    │
    └── services/
        ├── api.jsx                   # Axios instance & all API call functions
        └── Guard.jsx                 # Role-based route guard components
```

---

## Pages & Routes

### Public Routes

| Route | Component | Description |
|---|---|---|
| `/` | `Home` | Landing page — hero, doctor listings, features |
| `/home` | `Home` | Same as above |
| `/register` | `Register` | Patient account registration |
| `/register-doctor` | `DoctorRegister` | Doctor account registration |
| `/login` | `Login` | User login |
| `/forgot-password` | `ForgotPassword` | Request password reset email |
| `/reset-password` | `ResetPassword` | Reset password with email code |

### Patient-Only Routes (🔒 `PatientsOnlyRoute`)

| Route | Component | Description |
|---|---|---|
| `/profile` | `Profile` | View patient profile & medical details |
| `/update-profile` | `UpdateProfile` | Edit patient profile |
| `/book-appointment` | `BookAppointment` | Search doctors & book appointment |
| `/my-appointments` | `MyAppointments` | View & cancel appointments |
| `/consultation-history` | `ConsultationHistory` | View past consultation records |

### Doctor-Only Routes (🔒 `DoctorsOnlyRoute`)

| Route | Component | Description |
|---|---|---|
| `/doctor/profile` | `DoctorProfile` | View doctor profile with specialization |
| `/doctor/update-profile` | `UpdateDoctorProfile` | Edit doctor profile & specialization |
| `/doctor/appointments` | `DoctorAppointments` | Manage incoming appointments |
| `/doctor/create-consultation` | `CreateConsultation` | Write consultation notes for a patient |
| `/doctor/patient-consultation-history` | `PatientConsultationHistory` | Review a patient's full history |

### Shared Authenticated Routes (🔒 `DoctorsAndPatientRoute`)

| Route | Component | Description |
|---|---|---|
| `/update-password` | `UpdatePassword` | Change account password |

> Any unmatched route (`*`) redirects to `Home`.

---

## Features

### 🏠 Home / Landing Page
- Hero section with call-to-action
- Live doctor listing with specialization badges
- Doctor search/filter by specialization
- Feature highlights section
- Fully responsive layout

### 🔐 Authentication
- Patient and Doctor separate registration flows
- JWT stored and managed in `localStorage`
- Automatic token attachment on all API requests
- Login redirect based on user role
- Forgot password → email → reset code flow

### 👤 Patient Features
- View and edit personal profile (name, DOB, phone, address)
- Medical info: blood group, genotype
- Profile picture upload
- Book appointments with any listed doctor
- View all appointments with status indicators
- Cancel pending appointments
- View complete consultation history

### 🩺 Doctor Features
- Doctor profile with specialization, qualifications, experience
- Profile picture upload
- View incoming appointments from patients
- Mark appointments as complete
- Create detailed consultation notes per appointment
- View a specific patient's consultation history

### 🔔 Toast Notifications
- Global toast notification system via React Context
- Success, error, info, and warning variants
- Auto-dismiss with smooth animations

### ✅ Confirm Modal
- Reusable confirmation dialog for destructive actions
- Used before cancelling appointments and other irreversible actions

---

## Components

### `Navbar.jsx`
- Responsive navigation bar
- Role-aware menu items (different links for PATIENT vs DOCTOR)
- Active route highlighting
- Login/logout button with JWT state awareness

### `Footer.jsx`
- Site-wide footer with links and branding

### `Toast.jsx`
- `ToastProvider` wraps the entire app in `App.jsx`
- Exposes a `useToast()` hook used throughout all pages
- Supports: `success`, `error`, `warning`, `info` types

### `ConfirmModal.jsx`
- Modal dialog with confirm/cancel actions
- Used for appointment cancellation and similar flows

---

## Services & API Layer

All API communication is centralised in [`src/services/api.jsx`](file:///d:/New%20folder/MediSync/MediSync-react/src/services/api.jsx).

### Axios Instance
- **Base URL**: `http://localhost:8080`
- **Auth Interceptor**: Reads JWT from `localStorage` and automatically appends the `Authorization: Bearer <token>` header to every request.

### API Functions Exported

| Category | Functions |
|---|---|
| **Auth** | `login`, `register`, `registerDoctor`, `forgotPassword`, `resetPassword` |
| **User** | `getMyUserDetails`, `getUserById`, `updatePassword`, `uploadProfilePicture` |
| **Doctor** | `getDoctorProfile`, `updateDoctorProfile`, `getAllDoctors`, `getDoctorById`, `searchDoctorsBySpecialization`, `getAllSpecializations` |
| **Patient** | `getPatientProfile`, `updatePatientProfile`, `getAllBloodGroups`, `getAllGenotypes` |
| **Appointments** | `bookAppointment`, `getMyAppointments`, `cancelAppointment`, `completeAppointment` |
| **Consultations** | `createConsultation`, `getConsultationByAppointmentId`, `getConsultationHistory` |

---

## Route Guards

Defined in [`src/services/Guard.jsx`](file:///d:/New%20folder/MediSync/MediSync-react/src/services/Guard.jsx):

| Guard Component | Behaviour |
|---|---|
| `PatientsOnlyRoute` | Allows access only if JWT role is `PATIENT`; otherwise redirects to `/login` |
| `DoctorsOnlyRoute` | Allows access only if JWT role is `DOCTOR`; otherwise redirects to `/login` |
| `DoctorsAndPatientRoute` | Allows access for either `DOCTOR` or `PATIENT`; otherwise redirects to `/login` |

---

## Prerequisites

- **Node.js** 18+ (LTS recommended)
- **npm** 9+
- MediSync Backend running on `http://localhost:8080`

---

## Getting Started

### 1. Navigate to the frontend directory

```bash
cd MediSync-react
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the development server

```bash
npm run dev
```

The app will be available at **http://localhost:5173**

> Make sure the backend is running at `http://localhost:8080` before starting the frontend.

---

## Environment & Configuration

The backend base URL is set directly in `src/services/api.jsx`:

```js
const API = axios.create({
  baseURL: "http://localhost:8080",
});
```

To change the backend URL (e.g., for production or staging), update `baseURL` in `api.jsx`.

The backend also expects the following frontend URLs:
- Login page: `http://localhost:5173/login`
- Password reset: `http://localhost:5173/reset-password?code=`

These are configured in the backend's `application.properties`.

---

## Build for Production

```bash
npm run build
```

Output is placed in the `dist/` directory. Serve it with any static file server or deploy to platforms like Vercel, Netlify, or an Nginx server.

```bash
# Preview the production build locally
npm run preview
```

---

## Related

- ⚙️ **Backend**: See `../MediSync/README.md` for the Spring Boot API documentation.
