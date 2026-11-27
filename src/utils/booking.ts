export const localDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
    2,
    '0',
  )}-${String(date.getDate()).padStart(2, '0')}`;
export const reference = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
export const slots = [
  '10:00',
  '11:30',
  '12:30',
  '14:00',
  '15:30',
  '17:00',
  '18:30',
  '20:00',
];
export function bookingWindow(now = Date.now()) {
  const today = new Date(now);
  const lastDay = new Date(
    today.getFullYear(),
    today.getMonth() + 5,
    0,
  ).getDate();
  const end = new Date(
    today.getFullYear(),
    today.getMonth() + 4,
    Math.min(today.getDate(), lastDay),
  );
  return { start: localDate(today), end: localDate(end) };
}
export function availableSlots(date: string, now = Date.now()) {
  const window = bookingWindow(now);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    localDate(new Date(`${date}T12:00:00`)) !== date ||
    date < window.start ||
    date > window.end
  ) {
    return [];
  }
  return slots.filter(
    time => new Date(`${date}T${time}:00`).getTime() > now + 10 * 60 * 1000,
  );
}
export const optionPrice = (option: string) =>
  option.startsWith('Extra') ? (option.includes('Sauce') ? 1 : 2) : 0;
export const cartPrice = (price: number, options: string[], quantity: number) =>
  (price + options.reduce((sum, option) => sum + optionPrice(option), 0)) *
  quantity;
