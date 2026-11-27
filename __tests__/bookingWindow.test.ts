import { availableSlots, bookingWindow, slots } from '../src/utils/booking';

test('four calendar months include the final day and exclude the next day', () => {
  const now = new Date(2026, 10, 27, 9).getTime();
  expect(bookingWindow(now)).toEqual({
    start: '2026-11-27',
    end: '2027-03-27',
  });
  expect(availableSlots('2027-03-27', now)).toEqual(slots);
  expect(availableSlots('2027-03-28', now)).toEqual([]);
});

test('month-end dates clamp to the last day, including leap February', () => {
  expect(bookingWindow(new Date(2026, 9, 31).getTime()).end).toBe('2027-02-28');
  expect(bookingWindow(new Date(2027, 9, 31).getTime()).end).toBe('2028-02-29');
});

test('the daily schedule repeats across all four months', () => {
  const now = new Date(2026, 10, 27, 9).getTime();
  for (const date of [
    '2026-11-28',
    '2026-12-27',
    '2027-01-27',
    '2027-02-27',
    '2027-03-27',
  ]) {
    expect(availableSlots(date, now)).toEqual(slots);
  }
  expect(availableSlots('2027-02-30', now)).toEqual([]);
});
