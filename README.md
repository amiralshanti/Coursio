Coursio — Full-Stack E-Learning Platform

Coursio is a modern e-learning platform that enables students to discover, purchase, and complete online courses while providing instructors with powerful tools to create content, host live sessions, and manage earnings.

Built with Next.js, Node.js, Express, and MongoDB.

Features
Student Experience
Browse and search courses by category, level, and keyword
Enroll in free and premium courses
Secure payments via PayPal and Stripe
Watch video lessons with progress tracking
Complete quizzes and assessments
Earn downloadable certificates with QR verification
Leave ratings and reviews
Manage wishlist, cart, and learning dashboard
Book live sessions with instructors
Instructor Tools
Create and manage courses
Upload lessons and quizzes
Schedule live sessions
Track revenue and enrollments
Request payouts through PayPal
Access student and course analytics
Administration
Manage users and roles
Review and approve instructor applications
Moderate and publish courses
Monitor platform revenue and instructor earnings
Process instructor payouts
Security & Content Protection
Enrollment-based lesson access
Protected video delivery
Dynamic video watermarking
Optional signed media URLs
Tech Stack
Category	Technology
Frontend	Next.js, React, TypeScript, Tailwind CSS, Framer Motion
Backend	Node.js, Express.js
Database	MongoDB, Mongoose
Authentication	JWT, HttpOnly Cookies, bcrypt
Payments	PayPal, Stripe
Storage	Cloudflare R2
Certificates	PDFKit, QR Code
Charts & Analytics	Recharts
Project Structure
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
Installation
Backend
cd backend
npm install
npm run dev
Frontend
cd frontend
npm install
npm run dev
Deployment
Frontend deployed on Vercel
Backend deployed on Render
MongoDB Atlas for database hosting
Highlights
Full role-based authentication system
Course creation and management workflow
Secure payment processing
Certificate generation and verification
Instructor revenue management
Responsive and modern user interface
License

This project was developed for educational and portfolio purposes.