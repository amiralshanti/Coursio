const Availability = require('../models/Availability');
const AvailabilityException = require('../models/AvailabilityException');
const SessionBooking = require('../models/SessionBooking');
const GroupSession = require('../models/GroupSession');

/**
 * Convert HH:MM string + a reference date into a UTC Date.
 * The time is interpreted in the given IANA timezone.
 */
function timeToUTC(dateStr, timeStr, timezone) {
  // Build an ISO string in the target timezone, then convert to UTC
  const [year, month, day] = [dateStr.getUTCFullYear(), dateStr.getUTCMonth(), dateStr.getUTCDate()];
  const [hours, minutes] = timeStr.split(':').map(Number);

  // Create date in the instructor's timezone
  const localDate = new Date(Date.UTC(year, month, day, hours, minutes, 0));

  if (timezone === 'UTC') return localDate;

  // Use Intl to find the offset for this timezone on this date
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
    });
    // Find offset by comparing the formatted local time to UTC
    const utcDate = new Date(Date.UTC(year, month, day, hours, minutes, 0));
    const parts = formatter.formatToParts(utcDate);
    const get = (type) => parseInt(parts.find(p => p.type === type)?.value || '0', 10);
    const tzHour = get('hour');
    const tzDay = get('day');

    // If the timezone hour differs from UTC hour, calculate offset
    // Simplified: use the difference between what UTC shows in that TZ vs what we want
    // For accurate conversion, we need to work backwards
    const target = new Date(Date.UTC(year, month, day, hours, minutes, 0));
    // Find what time it is in the timezone when UTC is at our target
    const inTz = new Date(target.toLocaleString('en-US', { timeZone: timezone }));
    const offset = inTz.getTime() - target.getTime();
    // Subtract offset to get UTC time that corresponds to local time
    return new Date(target.getTime() - offset);
  } catch {
    return localDate; // fallback to UTC interpretation
  }
}

/**
 * Get the day of week for a date in a specific timezone.
 */
function getDayOfWeekInTimezone(date, timezone) {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      weekday: 'short',
    });
    const dayName = formatter.format(date);
    const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
    return days[dayName] ?? date.getUTCDay();
  } catch {
    return date.getUTCDay();
  }
}

/**
 * Get available slots for a specific instructor on a given date.
 * @param {string} instructorId
 * @param {Date} date - the target date
 * @param {Object} sessionType - sessionType document (for duration)
 * @returns {Array<{start: Date, end: Date}>} available slots in UTC
 */
async function getAvailableSlots(instructorId, date, sessionType) {
  const duration = sessionType.durationMinutes;

  // Normalize date to start of day UTC
  const dayStart = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);

  // Check for exceptions on this date
  const exception = await AvailabilityException.findOne({
    instructor: instructorId,
    date: { $gte: dayStart, $lt: dayEnd },
  });

  if (exception && !exception.isAvailable) return []; // Day blocked off

  let windows = [];

  if (exception && exception.isAvailable && exception.startTime && exception.endTime) {
    // Use exception's custom times
    const tz = 'UTC'; // exceptions stored in instructor's perception, treat as UTC for simplicity
    windows.push({
      start: timeToUTC(dayStart, exception.startTime, tz),
      end: timeToUTC(dayStart, exception.endTime, tz),
    });
  } else {
    // Get weekly availability
    const availabilities = await Availability.find({ instructor: instructorId });

    if (availabilities.length === 0) return [];

    // Use first availability's timezone for day-of-week calculation
    const tz = availabilities[0]?.timezone || 'UTC';
    const dayOfWeek = getDayOfWeekInTimezone(dayStart, tz);

    const dayAvail = availabilities.filter(a => a.dayOfWeek === dayOfWeek);
    if (dayAvail.length === 0) return [];

    for (const a of dayAvail) {
      windows.push({
        start: timeToUTC(dayStart, a.startTime, a.timezone || 'UTC'),
        end: timeToUTC(dayStart, a.endTime, a.timezone || 'UTC'),
      });
    }
  }

  // Get existing bookings on this day
  const existingBookings = await SessionBooking.find({
    instructor: instructorId,
    scheduledAt: { $gte: dayStart, $lt: dayEnd },
    status: { $in: ['pending_payment', 'confirmed'] },
    bookingType: 'one_on_one',
  }).select('scheduledAt durationMinutes');

  // Generate slots
  const now = new Date();
  const minBookingTime = new Date(now.getTime() + 60 * 60 * 1000); // 1 hour from now
  const slots = [];

  for (const window of windows) {
    let slotStart = new Date(window.start);

    while (slotStart.getTime() + duration * 60000 <= window.end.getTime()) {
      const slotEnd = new Date(slotStart.getTime() + duration * 60000);

      // Check: not too soon
      if (slotStart >= minBookingTime) {
        // Check: no overlap with existing bookings
        const hasConflict = existingBookings.some(b => {
          const bStart = b.scheduledAt.getTime();
          const bEnd = bStart + b.durationMinutes * 60000;
          return slotStart.getTime() < bEnd && slotEnd.getTime() > bStart;
        });

        if (!hasConflict) {
          slots.push({ start: slotStart, end: slotEnd });
        }
      }

      // Move to next 30-minute increment
      slotStart = new Date(slotStart.getTime() + 30 * 60000);
    }
  }

  return slots;
}

/**
 * Check if a specific slot is still available (for race-condition protection).
 */
async function isSlotStillAvailable(instructorId, scheduledAt, durationMinutes) {
  const slotEnd = new Date(scheduledAt.getTime() + durationMinutes * 60000);

  const conflicting = await SessionBooking.findOne({
    instructor: instructorId,
    bookingType: 'one_on_one',
    status: { $in: ['pending_payment', 'confirmed'] },
    $expr: {
      $and: [
        { $lt: ['$scheduledAt', slotEnd] },
        { $gt: [{ $add: ['$scheduledAt', { $multiply: ['$durationMinutes', 60000] }] }, scheduledAt] },
      ],
    },
  });

  return !conflicting;
}

/**
 * Get available group sessions for an instructor.
 */
async function getAvailableGroupSessions(instructorId) {
  const now = new Date();
  return GroupSession.find({
    instructor: instructorId,
    status: 'scheduled',
    scheduledAt: { $gt: now },
    $expr: { $lt: ['$currentParticipants', '$maxParticipants'] },
  })
    .populate('sessionType', 'title description price currency durationMinutes')
    .sort('scheduledAt');
}

module.exports = {
  getAvailableSlots,
  isSlotStillAvailable,
  getAvailableGroupSessions,
};
