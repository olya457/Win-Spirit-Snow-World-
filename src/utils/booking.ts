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
export const availableSlots = (date: string, now = Date.now()) =>
  slots.filter(
    time => new Date(`${date}T${time}:00`).getTime() > now + 10 * 60 * 1000,
  );
export const optionPrice = (option: string) =>
  option.startsWith('Extra') ? (option.includes('Sauce') ? 1 : 2) : 0;
export const cartPrice = (price: number, options: string[], quantity: number) =>
  (price + options.reduce((sum, option) => sum + optionPrice(option), 0)) *
  quantity;
