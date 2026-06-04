const mongoose = require('mongoose');

const quizAttemptSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
  answers: [{ questionIndex: Number, selectedOption: Number, isCorrect: Boolean }],
  score: { type: Number, required: true },
  percentage: { type: Number, required: true },
  passed: { type: Boolean, required: true },
  completedAt: { type: Date, default: Date.now },
  timeTaken: { type: Number },
}, { timestamps: true });

module.exports = mongoose.model('QuizAttempt', quizAttemptSchema);
