export const SLOTS = {
  morning: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Today in the browser's time zone, as YYYY-MM-DD (the format en-CA uses). */
export const today = () => new Date().toLocaleDateString('en-CA');

/** '2026-10-05' becomes '5 Oct 2026' */
export function formatDate(date) {
  const [year, month, day] = date.split('-').map(Number);
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

/** '1 Oct – 15 Oct 2026', or a single date when both ends match. Reports never cross a year. */
export function formatRange(from, to) {
  if (from === to) return formatDate(to);
  return `${formatDate(from).slice(0, -5)} – ${formatDate(to)}`;
}
