const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('./models/User');
const Course = require('./models/Course');
const Category = require('./models/Category');
const Lesson = require('./models/Lesson');
const Review = require('./models/Review');

const categories = [
  { name: 'Web Development', slug: 'web-development', description: 'Full-stack, frontend, backend', icon: '💻', order: 1 },
  { name: 'Mobile Development', slug: 'mobile-development', description: 'iOS, Android, React Native', icon: '📱', order: 2 },
  { name: 'Data Science', slug: 'data-science', description: 'ML, AI, Analytics', icon: '📊', order: 3 },
  { name: 'Design', slug: 'design', description: 'UI/UX, Graphic Design', icon: '🎨', order: 4 },
  { name: 'Business', slug: 'business', description: 'Entrepreneurship, Marketing', icon: '💼', order: 5 },
  { name: 'Photography', slug: 'photography', description: 'Digital photography, editing', icon: '📷', order: 6 },
];

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB');

    // Clear existing data
    await Promise.all([
      User.deleteMany(),
      Course.deleteMany(),
      Category.deleteMany(),
      Lesson.deleteMany(),
      Review.deleteMany(),
    ]);
    console.log('Cleared existing data');

    // Create categories
    const createdCategories = await Category.create(categories);
    console.log(`Created ${createdCategories.length} categories`);

    // Create admin user
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@coursio.com',
      password: 'password123',
      role: 'admin',
      isVerified: true
    });

    // Create instructor
    const instructor = await User.create({
      name: 'John Smith',
      email: 'instructor@coursio.com',
      password: 'password123',
      role: 'instructor',
      bio: 'Full-stack developer with 10+ years of experience',
      expertise: ['JavaScript', 'React', 'Node.js'],
      isVerified: true
    });

    // Create students
    const students = await User.create([
      { name: 'Alice Johnson', email: 'alice@example.com', password: 'password123', role: 'student', isVerified: true },
      { name: 'Bob Williams', email: 'bob@example.com', password: 'password123', role: 'student', isVerified: true },
      { name: 'Carol Davis', email: 'carol@example.com', password: 'password123', role: 'student', isVerified: true },
    ]);

    // Create courses
    const webDevCategory = createdCategories.find(c => c.slug === 'web-development');
    const dataCategory = createdCategories.find(c => c.slug === 'data-science');

    const course1 = await Course.create({
      title: 'Complete React & Node.js Bootcamp 2024',
      description: 'Learn full-stack web development with React, Node.js, Express, and MongoDB. Build real-world projects and master modern JavaScript.',
      shortDescription: 'Master full-stack development with React and Node.js',
      thumbnail: 'https://via.placeholder.com/800x450/3B82F6/FFFFFF?text=React+%26+Node.js',
      instructor: instructor._id,
      category: webDevCategory._id,
      price: 99.99,
      discountPrice: 49.99,
      level: 'beginner',
      language: 'English',
      tags: ['react', 'nodejs', 'javascript', 'mongodb', 'fullstack'],
      requirements: ['Basic HTML/CSS knowledge', 'Basic JavaScript', 'Computer with internet access'],
      whatYouWillLearn: [
        'Build full-stack apps with React and Node.js',
        'Create RESTful APIs with Express',
        'Work with MongoDB and Mongoose',
        'Implement authentication with JWT',
        'Deploy to production'
      ],
      targetAudience: ['Beginner developers', 'Frontend developers wanting to learn backend'],
      isPublished: true,
      publishedAt: new Date(),
      hasCertificate: true,
      hasQuiz: true,
      totalStudents: 1250,
      averageRating: 4.8,
      totalReviews: 324
    });

    const course2 = await Course.create({
      title: 'Python for Data Science & Machine Learning',
      description: 'Comprehensive guide to Python programming for data science, machine learning, and AI. Work with pandas, NumPy, scikit-learn, and TensorFlow.',
      shortDescription: 'Master Python for data science and machine learning',
      thumbnail: 'https://via.placeholder.com/800x450/10B981/FFFFFF?text=Python+Data+Science',
      instructor: instructor._id,
      category: dataCategory._id,
      price: 129.99,
      discountPrice: 64.99,
      level: 'intermediate',
      language: 'English',
      tags: ['python', 'data-science', 'machine-learning', 'tensorflow'],
      requirements: ['Basic Python knowledge', 'High school mathematics'],
      whatYouWillLearn: ['Data analysis with pandas', 'Machine learning with scikit-learn', 'Deep learning with TensorFlow'],
      isPublished: true,
      publishedAt: new Date(),
      hasCertificate: true,
      totalStudents: 890,
      averageRating: 4.7,
      totalReviews: 215
    });

    const course3 = await Course.create({
      title: 'Complete Web Design: HTML, CSS & JavaScript',
      description: 'Learn web design from scratch. Build beautiful, responsive websites using HTML5, CSS3, and modern JavaScript.',
      shortDescription: 'Build beautiful websites from scratch',
      thumbnail: 'https://via.placeholder.com/800x450/8B5CF6/FFFFFF?text=Web+Design',
      instructor: instructor._id,
      category: webDevCategory._id,
      price: 0,
      isFree: true,
      accessType: 'free',
      level: 'beginner',
      language: 'English',
      tags: ['html', 'css', 'javascript', 'web-design'],
      requirements: ['No prerequisites'],
      whatYouWillLearn: ['HTML5 fundamentals', 'CSS3 & Flexbox & Grid', 'Responsive design'],
      isPublished: true,
      publishedAt: new Date(),
      hasCertificate: true,
      totalStudents: 3200,
      averageRating: 4.9,
      totalReviews: 780
    });

    // Create lessons for course1
    const lessons = await Lesson.create([
      { title: 'Welcome & Course Overview', course: course1._id, section: 'Getting Started', order: 1, type: 'video', videoDuration: 600, isFreePreview: true, isPublished: true },
      { title: 'Setting Up Development Environment', course: course1._id, section: 'Getting Started', order: 2, type: 'video', videoDuration: 900, isFreePreview: true, isPublished: true },
      { title: 'JavaScript Refresher', course: course1._id, section: 'JavaScript Basics', order: 3, type: 'video', videoDuration: 1800, isPublished: true },
      { title: 'React Fundamentals', course: course1._id, section: 'React', order: 4, type: 'video', videoDuration: 2400, isPublished: true },
      { title: 'Components & Props', course: course1._id, section: 'React', order: 5, type: 'video', videoDuration: 1800, isPublished: true },
      { title: 'State & Hooks', course: course1._id, section: 'React', order: 6, type: 'video', videoDuration: 2100, isPublished: true },
      { title: 'Node.js & Express', course: course1._id, section: 'Backend', order: 7, type: 'video', videoDuration: 2700, isPublished: true },
      { title: 'MongoDB & Mongoose', course: course1._id, section: 'Backend', order: 8, type: 'video', videoDuration: 2400, isPublished: true },
    ]);

    await Course.findByIdAndUpdate(course1._id, {
      totalLessons: lessons.length,
      totalDuration: Math.round(lessons.reduce((sum, l) => sum + l.videoDuration, 0) / 60)
    });

    await Review.create([
      { student: students[0]._id, course: course1._id, rating: 5, comment: 'Excellent course! Very comprehensive and well-structured.' },
      { student: students[1]._id, course: course1._id, rating: 5, comment: 'Best React course I have taken. Highly recommended!' },
      { student: students[2]._id, course: course1._id, rating: 4, comment: 'Great content, learned a lot. Could use more exercises.' },
    ]);

    console.log('Seed data created successfully!');
    console.log('\nTest accounts:');
    console.log('Admin: admin@coursio.com / password123');
    console.log('Instructor: instructor@coursio.com / password123');
    console.log('Student: alice@example.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDB();
