# 🎓 Coursio

### Full-Stack E-Learning Platform

Coursio is a modern e-learning platform that enables students to discover, purchase, and complete online courses while providing instructors with powerful tools to create content, host live sessions, and manage earnings.

**Built with Next.js, Node.js, Express, and MongoDB.**

---

## ✨ Features

### 👨‍🎓 Student Experience

| Feature          | Description                                               |
| ---------------- | --------------------------------------------------------- |
| Course Discovery | Browse and search courses by category, level, and keyword |
| Enrollment       | Enroll in free and premium courses                        |
| Payments         | Secure payments via PayPal and Stripe                     |
| Learning         | Watch video lessons with progress tracking                |
| Quizzes          | Complete quizzes and assessments                          |
| Certificates     | Earn downloadable certificates with QR verification       |
| Reviews          | Leave ratings and reviews                                 |
| Dashboard        | Manage wishlist, cart, and learning dashboard             |
| Live Sessions    | Book live sessions with instructors                       |

---

### 👨‍🏫 Instructor Tools

| Feature           | Description                         |
| ----------------- | ----------------------------------- |
| Course Management | Create and manage courses           |
| Content Upload    | Upload lessons and quizzes          |
| Scheduling        | Schedule live sessions              |
| Analytics         | Track revenue and enrollments       |
| Payouts           | Request payouts through PayPal      |
| Insights          | Access student and course analytics |

---

### 🛠 Administration

| Feature             | Description                                      |
| ------------------- | ------------------------------------------------ |
| User Management     | Manage users and roles                           |
| Instructor Approval | Review and approve instructor applications       |
| Course Moderation   | Moderate and publish courses                     |
| Revenue Tracking    | Monitor platform revenue and instructor earnings |
| Payout Processing   | Process instructor payouts                       |

---

### 🔒 Security & Content Protection

| Feature          | Description                    |
| ---------------- | ------------------------------ |
| Access Control   | Enrollment-based lesson access |
| Video Protection | Protected video delivery       |
| Watermarking     | Dynamic video watermarking     |
| Signed URLs      | Optional signed media URLs     |

---

## 🧱 Tech Stack

| Category           | Technology                                              |
| ------------------ | ------------------------------------------------------- |
| Frontend           | Next.js, React, TypeScript, Tailwind CSS, Framer Motion |
| Backend            | Node.js, Express.js                                     |
| Database           | MongoDB, Mongoose                                       |
| Authentication     | JWT, HttpOnly Cookies, bcrypt                           |
| Payments           | PayPal, Stripe                                          |
| Storage            | Cloudflare R2                                           |
| Certificates       | PDFKit, QR Code                                         |
| Charts & Analytics | Recharts                                                |

---

## 📁 Project Structure

```text
Coursio
├── backend
│   ├── controllers
│   ├── models
│   ├── routes
│   ├── middleware
│   ├── services
│   └── server.js
│
└── frontend
    └── src
        ├── app
        ├── components
        ├── context
        ├── hooks
        └── lib
```

---

## 🚀 Installation

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## ☁️ Deployment

| Service  | Platform      |
| -------- | ------------- |
| Frontend | Vercel        |
| Backend  | Render        |
| Database | MongoDB Atlas |

---

## 🌟 Highlights

* Full role-based authentication system
* Course creation and management workflow
* Secure payment processing
* Certificate generation and verification
* Instructor revenue management
* Responsive and modern user interface

---

## 📄 License

This project was developed for educational and portfolio purposes.
