const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');

// Course owner (instructor) or admin can preview quizzes without enrolling
async function hasReviewAccess(userId, role, courseId) {
  if (role === 'admin') return true;
  const course = await Course.findById(courseId).select('instructor');
  return !!(course && course.instructor.toString() === userId.toString());
}

exports.getCourseQuizzes = asyncHandler(async (req, res) => {
  const quizzes = await Quiz.find({ course: req.params.courseId })
    .select('-questions.correctAnswer -questions.explanation')
    .lean();

  // Attach this user's attempt status — each quiz can be answered once, then it's "done"
  const attempts = await QuizAttempt.find({
    student: req.user._id,
    quiz: { $in: quizzes.map(q => q._id) }
  }).select('quiz percentage passed').lean();
  const map = Object.fromEntries(attempts.map(a => [a.quiz.toString(), a]));

  const data = quizzes.map(q => {
    const a = map[q._id.toString()];
    return { ...q, attempted: !!a, percentage: a?.percentage ?? null, passed: a?.passed ?? null };
  });
  res.json({ success: true, data });
});

exports.getQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) throw new ApiError('Quiz not found', 404);

  const reviewer = await hasReviewAccess(req.user._id, req.user.role, quiz.course);

  if (!reviewer) {
    const enrollment = await Enrollment.findOne({ student: req.user._id, course: quiz.course });
    if (!enrollment) throw new ApiError('Not enrolled', 403);

    // One attempt only — once answered, the quiz is done (reviewers can preview freely)
    const attempts = await QuizAttempt.countDocuments({ student: req.user._id, quiz: quiz._id });
    if (attempts >= 1) throw new ApiError('You have already completed this quiz', 400);
  }

  const quizData = quiz.toObject();
  quizData.questions = quizData.questions.map(q => {
    const { correctAnswer, explanation, ...rest } = q;
    return rest;
  });

  res.json({ success: true, data: quizData, attemptsLeft: reviewer ? null : 1, reviewer });
});

exports.submitQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findById(req.params.id);
  if (!quiz) throw new ApiError('Quiz not found', 404);

  const reviewer = await hasReviewAccess(req.user._id, req.user.role, quiz.course);

  // Students get a single attempt; reviewers (owner/admin) can preview repeatedly
  if (!reviewer) {
    const already = await QuizAttempt.findOne({ student: req.user._id, quiz: quiz._id });
    if (already) throw new ApiError('You have already completed this quiz', 400);
  }

  const { answers, timeTaken } = req.body;
  let score = 0;
  const totalPoints = quiz.questions.reduce((sum, q) => sum + q.points, 0);

  const processedAnswers = answers.map((answer, index) => {
    const question = quiz.questions[index];
    const isCorrect = answer.selectedOption === question.correctAnswer;
    if (isCorrect) score += question.points;
    return { questionIndex: index, selectedOption: answer.selectedOption, isCorrect };
  });

  const percentage = Math.round((score / totalPoints) * 100);
  const passed = percentage >= quiz.passingScore;

  // Reviewers' previews are not persisted (no QuizAttempt, no "done" state)
  const attempt = reviewer
    ? { score, percentage, passed, timeTaken, preview: true }
    : await QuizAttempt.create({
        student: req.user._id,
        quiz: quiz._id,
        answers: processedAnswers,
        score, percentage, passed, timeTaken
      });

  const questionsWithExplanations = quiz.questions.map((q, i) => ({
    question: q.question,
    options: q.options,
    correctAnswer: q.correctAnswer,
    explanation: q.explanation,
    yourAnswer: answers[i]?.selectedOption,
    isCorrect: processedAnswers[i].isCorrect
  }));

  res.json({ success: true, data: { attempt, questions: questionsWithExplanations } });
});

exports.createQuiz = asyncHandler(async (req, res) => {
  req.body.course = req.params.courseId;
  const quiz = await Quiz.create(req.body);
  res.status(201).json({ success: true, data: quiz });
});

exports.updateQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!quiz) throw new ApiError('Quiz not found', 404);
  res.json({ success: true, data: quiz });
});

exports.deleteQuiz = asyncHandler(async (req, res) => {
  const quiz = await Quiz.findByIdAndDelete(req.params.id);
  if (!quiz) throw new ApiError('Quiz not found', 404);
  res.json({ success: true, message: 'Quiz deleted' });
});
