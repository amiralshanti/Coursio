const { google } = require('googleapis');
const { v4: uuidv4 } = require('uuid');

let calendarClient = null;

function getCalendar() {
  if (calendarClient) return calendarClient;

  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN } = process.env;

  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET || !GOOGLE_REFRESH_TOKEN) {
    return null; // Google Calendar not configured
  }

  const oauth2Client = new google.auth.OAuth2(
    GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET
  );
  oauth2Client.setCredentials({ refresh_token: GOOGLE_REFRESH_TOKEN });

  calendarClient = google.calendar({ version: 'v3', auth: oauth2Client });
  return calendarClient;
}

/**
 * Create a Google Calendar event with an auto-generated Meet link.
 * @param {Object} params
 * @param {string} params.title
 * @param {string} params.description
 * @param {Date} params.startTime
 * @param {Date} params.endTime
 * @param {Array<{email:string, name:string}>} params.attendees
 * @returns {Promise<{eventId:string, meetLink:string, htmlLink:string}|null>}
 */
async function createMeetEvent({ title, description, startTime, endTime, attendees }) {
  const calendar = getCalendar();
  if (!calendar) {
    console.error('Google Calendar not configured — skipping Meet link creation');
    return null;
  }

  try {
    const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';

    const event = await calendar.events.insert({
      calendarId,
      conferenceDataVersion: 1,
      sendUpdates: 'all',
      requestBody: {
        summary: title,
        description,
        start: { dateTime: startTime.toISOString(), timeZone: 'UTC' },
        end: { dateTime: endTime.toISOString(), timeZone: 'UTC' },
        attendees: attendees.map(a => ({ email: a.email, displayName: a.name })),
        conferenceData: {
          createRequest: {
            requestId: uuidv4(),
            conferenceSolutionKey: { type: 'hangoutsMeet' },
          },
        },
      },
    });

    const meetLink = event.data.conferenceData?.entryPoints?.find(
      ep => ep.entryPointType === 'video'
    )?.uri;

    return {
      eventId: event.data.id,
      meetLink: meetLink || '',
      htmlLink: event.data.htmlLink,
    };
  } catch (err) {
    console.error('Failed to create Google Meet event:', err.message);
    return null;
  }
}

/**
 * Cancel (delete) a Google Calendar event.
 */
async function cancelMeetEvent(eventId) {
  const calendar = getCalendar();
  if (!calendar || !eventId) return;

  try {
    const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';
    await calendar.events.delete({ calendarId, eventId, sendUpdates: 'all' });
  } catch (err) {
    console.error('Failed to cancel Google Meet event:', err.message);
  }
}

/**
 * Update a Google Calendar event (e.g., add attendees).
 */
async function updateMeetEvent(eventId, updates) {
  const calendar = getCalendar();
  if (!calendar || !eventId) return null;

  try {
    const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';

    // Fetch current event first to merge attendees
    const existing = await calendar.events.get({ calendarId, eventId });

    const requestBody = {};
    if (updates.attendees) {
      const currentAttendees = existing.data.attendees || [];
      const newEmails = updates.attendees.map(a => a.email);
      const merged = [
        ...currentAttendees.filter(a => !newEmails.includes(a.email)),
        ...updates.attendees.map(a => ({ email: a.email, displayName: a.name })),
      ];
      requestBody.attendees = merged;
    }
    if (updates.title) requestBody.summary = updates.title;
    if (updates.description) requestBody.description = updates.description;

    const event = await calendar.events.patch({
      calendarId,
      eventId,
      sendUpdates: 'all',
      requestBody,
    });

    return {
      eventId: event.data.id,
      meetLink: event.data.conferenceData?.entryPoints?.find(
        ep => ep.entryPointType === 'video'
      )?.uri || '',
    };
  } catch (err) {
    console.error('Failed to update Google Meet event:', err.message);
    return null;
  }
}

/**
 * Remove a specific attendee from an event.
 */
async function removeAttendeeFromEvent(eventId, email) {
  const calendar = getCalendar();
  if (!calendar || !eventId) return;

  try {
    const calendarId = process.env.GOOGLE_CALENDAR_ID || 'primary';
    const existing = await calendar.events.get({ calendarId, eventId });
    const attendees = (existing.data.attendees || []).filter(a => a.email !== email);

    await calendar.events.patch({
      calendarId,
      eventId,
      sendUpdates: 'all',
      requestBody: { attendees },
    });
  } catch (err) {
    console.error('Failed to remove attendee from event:', err.message);
  }
}

module.exports = {
  createMeetEvent,
  cancelMeetEvent,
  updateMeetEvent,
  removeAttendeeFromEvent,
};
