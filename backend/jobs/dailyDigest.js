const cron = require('node-cron');
const Enrollment = require('../models/Enrollment');
const Lesson = require('../models/Lesson');
const User = require('../models/User');
const emailService = require('../services/email.service');

/**
 * Daily Digest — runs every day at 8:00 AM (server time).
 *
 * For each active student, finds lessons published in the last 24 hours
 * across their enrolled courses and sends a single digest email.
 */
cron.schedule('0 8 * * *', async () => {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

    // Find all lessons created in the last 24 hours
    const newLessons = await Lesson.find({
      isPublished: true,
      createdAt: { $gte: since },
    }).select('course title').lean();

    if (!newLessons.length) return;

    // Group lessons by course
    const courseMap = {};
    for (const lesson of newLessons) {
      const cid = lesson.course.toString();
      if (!courseMap[cid]) courseMap[cid] = { courseId: cid, lessons: [] };
      courseMap[cid].lessons.push(lesson.title);
    }

    const courseIds = Object.keys(courseMap);

    // Find all enrollments in those courses
    const enrollments = await Enrollment.find({ course: { $in: courseIds } })
      .select('student course')
      .populate('course', 'title slug')
      .lean();

    // Group by student
    const studentDigests = {};
    for (const enr of enrollments) {
      const sid = enr.student.toString();
      if (!studentDigests[sid]) studentDigests[sid] = [];
      const entry = courseMap[enr.course._id.toString()];
      if (entry) {
        studentDigests[sid].push({
          courseTitle: enr.course.title,
          newLessons: entry.lessons.length,
        });
      }
    }

    const studentIds = Object.keys(studentDigests);
    if (!studentIds.length) return;

    const users = await User.find({ _id: { $in: studentIds }, isActive: true })
      .select('_id name email')
      .lean();

    let sent = 0;
    for (const user of users) {
      const courses = studentDigests[user._id.toString()];
      if (!courses || !courses.length) continue;
      try {
        await emailService.sendDailyDigest(user, courses);
        sent++;
      } catch {
        // logged inside emailService
      }
    }

    if (sent > 0) {
      console.log(`[Cron] Daily digest sent to ${sent} student(s)`);
    }
  } catch (err) {
    console.error('[Cron] Daily digest error:', err.message);
  }
});

console.log('[Cron] Daily digest scheduled (every day at 8:00 AM)');
