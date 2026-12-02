import {
  calculateSummaryStatistics,
  formatVariation,
  isClosedByDate,
  applySummaryPercentages,
} from './summaryStatistics';

const amounts = [1100, 900, 900, 900, 900, 900, 900, 900, 900, 900, 10, 0];
const meals = [800, 1200, 1200, 1200, 1200, 1200, 1200, 1200, 1200, 1200, 10, 0];
const days = [10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 20, 1];
const byMonth = (values) =>
  Object.fromEntries(values.map((value, index) => [index + 1, value]));
const data = (expenseAmounts = amounts) => ({
  year: 2026,
  now: new Date(2026, 11, 2),
  monthlyGrandTotal: byMonth(expenseAmounts),
  monthlyMealTotal: byMonth(meals),
  monthlyWorkStats: Object.fromEntries(
    days.map((value, index) => [index + 1, { totalWorkdays: value }]),
  ),
  monthsWithData: new Set(Array.from({ length: 11 }, (_, i) => i + 1)),
});

test('excludes incomplete expense months and current-month workdays', () => {
  const result = calculateSummaryStatistics(data());
  expect(result.expenseBase).toBe(92);
  expect(result.mealBase).toBe(116);
  expect(result.workdaysAverage).toBe(11);
  expect(result.expenseVariations.slice(1, 11).map(formatVariation)).toEqual([
    '▲ 19.6%', ...Array(9).fill('▼ 2.2%'),
  ]);
  expect(result.mealVariations.slice(1, 11).map(formatVariation)).toEqual([
    '▼ 31.0%', ...Array(9).fill('▲ 3.4%'),
  ]);
  expect(result.expenseVariations[11]).toBeNull();
  const updated = applySummaryPercentages(data().monthlyWorkStats, result);
  expect(updated[3].expensePercentage).toBe('97.8%');
  expect(updated[11].expensePercentage).toBeNull();
  const changed = [...amounts];
  changed[10] = 9000;
  expect(
    calculateSummaryStatistics(data(changed)).expenseVariations.slice(1, 11),
  ).toEqual(result.expenseVariations.slice(1, 11));
});

test('handles previous month across years and future months', () => {
  const now = new Date(2027, 0, 2);
  expect(isClosedByDate(2026, 11, now)).toBe(true);
  expect(isClosedByDate(2026, 12, now)).toBe(false);
  expect(isClosedByDate(2027, 1, now)).toBe(false);
  expect(isClosedByDate(2028, 1, now)).toBe(false);
});

test('handles empty baseline and zero values without dividing by zero', () => {
  const result = calculateSummaryStatistics({ ...data(), monthsWithData: new Set() });
  expect(result.expenseBase).toBeNull();
  expect(result.expenseVariations[1]).toBeNull();
  expect(formatVariation(null)).toBe('-');
  expect(formatVariation(0)).toBe('0.0%');
});

test('includes a completed month with a zero amount in the baseline', () => {
  const result = calculateSummaryStatistics({
    year: 2026,
    now: new Date(2026, 11, 2),
    monthlyGrandTotal: { 1: 0, 2: 100 },
    monthlyMealTotal: { 1: 0, 2: 100 },
    monthlyWorkStats: { 1: { totalWorkdays: 10 }, 2: { totalWorkdays: 10 } },
    monthsWithData: new Set([1, 2]),
  });
  expect(result.expenseBase).toBe(5);
  expect(formatVariation(result.expenseVariations[1])).toBe('▼ 100.0%');
  expect(formatVariation(result.expenseVariations[2])).toBe('▲ 100.0%');
});
