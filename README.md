# EduNexus - CampusCore 🎓

A modern educational portal designed for students and admins to manage and share academic resources.

## 🚀 Features
- **Admin Dashboard**: Manage user accounts and resources efficiently.
- **Resource Management**: Seamlessly share study materials, documents, and other academic assets.
- **Firebase Integration**: Secure authentication and storage powered by Firebase.
- **Modern UI**: Built with Next.js for a responsive and delightful user experience.
- **Spring Boot Backend**: Robust and scalable backend for handling core logic and data.

## 📁 Repository Structure
- **`/frontend`**: Next.js application with Tailwind CSS.
- **`/backend`**: Spring Boot (Java) application using MySQL.

## 🛠️ Setup Instructions

### Backend (Spring Boot)
1. Ensure Java 17+ and Maven are installed.
2. Set up a MySQL database named `scholardb`.
3. Obtain your **Firebase Service Account JSON** and place it in `backend/firebase-service-account.json`.
4. Configure your `.env` or Environment Variables:
   - `DB_USERNAME`: Your MySQL username.
   - `DB_PASSWORD`: Your MySQL password.
   - `FIREBASE_CREDENTIALS`: Path to your service account JSON.
5. Run the application: `mvn spring-boot:run`.

### Frontend (Next.js)
1. Navigate to the `/frontend` directory.
2. Install dependencies: `npm install`.
3. Configure your `.env.local`:
   - Add your Firebase configuration keys.
4. Run the application: `npm run dev`.

## ✅ Safe Deployment & Contributions
This repository is configured to exclude sensitive configuration files (`.env`, `*-service-account.json`). Ensure you never commit these files to Git!

---
Developed with ❤️ by [HariOm-Coder-Ambadnya](https://github.com/HariOm-Coder-Ambadnya)
