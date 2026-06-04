const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const Payment = require('../models/Payment');
const Payout = require('../models/Payout');
const User = require('../models/User');

const MIN_WITHDRAWAL = 1; // minimum withdrawable balance in USD

// Compute an instructor's earnings + balance.
// available = lifetime earnings − (pending + paid payouts); rejected payouts free the balance.
async function computeBalance(instructorId) {
  const [earnAgg, payoutAgg] = await Promise.all([
    Payment.aggregate([
      { $match: { instructor: instructorId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$instructorShare' } } }
    ]),
    Payout.aggregate([
      { $match: { instructor: instructorId, status: { $in: ['pending', 'paid'] } } },
      { $group: { _id: '$status', total: { $sum: '$amount' } } }
    ])
  ]);

  const totalEarnings = earnAgg[0]?.total || 0;
  const byStatus = Object.fromEntries(payoutAgg.map(p => [p._id, p.total]));
  const withdrawn = byStatus.paid || 0;      // already paid out
  const requested = byStatus.pending || 0;   // awaiting admin processing
  const available = +(totalEarnings - withdrawn - requested).toFixed(2);

  return { totalEarnings, withdrawn, requested, available };
}

// @desc   Instructor: earnings summary + payout history
// @route  GET /api/payouts/me
exports.getMyPayouts = asyncHandler(async (req, res) => {
  const balance = await computeBalance(req.user._id);
  const payouts = await Payout.find({ instructor: req.user._id }).sort('-createdAt');
  res.json({
    success: true,
    data: { ...balance, paypalEmail: req.user.paypalEmail || '', payouts }
  });
});

// @desc   Instructor: request a withdrawal of available balance
// @route  POST /api/payouts
exports.requestPayout = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user.paypalEmail) {
    throw new ApiError('Link your PayPal email before requesting a withdrawal', 400);
  }

  const { available } = await computeBalance(user._id);
  if (available < MIN_WITHDRAWAL) {
    throw new ApiError(`Minimum withdrawal is $${MIN_WITHDRAWAL.toFixed(2)}`, 400);
  }

  // Optional partial amount; default to the full available balance
  let amount = req.body.amount != null ? Number(req.body.amount) : available;
  if (!Number.isFinite(amount) || amount <= 0) throw new ApiError('Invalid amount', 400);
  if (amount > available) throw new ApiError('Amount exceeds available balance', 400);
  amount = +amount.toFixed(2);

  const payout = await Payout.create({
    instructor: user._id,
    amount,
    paypalEmail: user.paypalEmail,
    status: 'pending',
  });

  res.status(201).json({ success: true, data: payout });
});

// @desc   Admin: list all payout requests
// @route  GET /api/payouts
exports.getAllPayouts = asyncHandler(async (req, res) => {
  const { status } = req.query;
  const filter = status ? { status } : {};
  const payouts = await Payout.find(filter)
    .populate('instructor', 'name email avatar paypalEmail')
    .sort('-createdAt');
  res.json({ success: true, data: payouts });
});

// @desc   Admin: approve (mark paid) or reject a payout
// @route  PUT /api/payouts/:id
exports.processPayout = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  if (!['paid', 'rejected'].includes(status)) throw new ApiError('Invalid status', 400);

  const payout = await Payout.findById(req.params.id);
  if (!payout) throw new ApiError('Payout not found', 404);
  if (payout.status !== 'pending') throw new ApiError('Payout already processed', 400);

  payout.status = status;
  payout.note = note || '';
  payout.processedAt = new Date();
  payout.processedBy = req.user._id;
  await payout.save();

  res.json({ success: true, data: payout });
});
