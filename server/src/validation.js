export const SLOTS = {
  morning: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

/** An error whose message is safe to show to the user. */
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const asText = (input) => String(input ?? '').trim();

export function today() {
  // The en-CA locale formats dates as YYYY-MM-DD.
  return new Date().toLocaleDateString('en-CA', {
    timeZone: process.env.APP_TIMEZONE || 'Asia/Kolkata',
  });
}

export function parseDate(input) {
  const date = asText(input);
  const parsed = new Date(`${date}T00:00:00Z`);
  // The round trip rejects impossible dates such as 2026-02-30.
  const isReal =
    /^(19|20)\d\d-\d\d-\d\d$/.test(date) &&
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().startsWith(date);
  if (!isReal) throw new HttpError(400, 'Please choose a valid date.');
  return date;
}

export function parseReading(body) {
  const date = parseDate(body?.date);
  if (date > today()) throw new HttpError(400, 'Date cannot be in the future.');

  const slot = asText(body?.slot);
  if (!Object.hasOwn(SLOTS, slot)) throw new HttpError(400, 'Please choose a time slot.');

  const text = asText(body?.value);
  if (!text) throw new HttpError(400, 'Please enter a glucose value.');
  const value = Number(text);
  if (value < 40 || value > 600) {
    throw new HttpError(400, 'Value must be between 40 and 600 mg/dl.');
  }
  if (!/^\d+$/.test(text)) throw new HttpError(400, 'Value must be a whole number.');

  return { date, slot, value };
}

export function parseSignup(body) {
  const name = asText(body?.name);
  const email = asText(body?.email).toLowerCase();
  const password = String(body?.password ?? '');

  if (!name) throw new HttpError(400, 'Please enter your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, 'Please enter a valid email address.');
  }
  if (password.length < 8) {
    throw new HttpError(400, 'Password must be at least 8 characters.');
  }
  // bcrypt silently ignores everything after 72 bytes.
  if (Buffer.byteLength(password) > 72) throw new HttpError(400, 'Password is too long.');

  return { name, email, password };
}
