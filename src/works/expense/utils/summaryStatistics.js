const monthIndex = (year, month) => Number(year) * 12 + month - 1;
const currentMonthIndex = (now) => monthIndex(now.getFullYear(), now.getMonth() + 1);

export const isClosedByDate = (year, month, now = new Date()) =>
  monthIndex(year, month) < currentMonthIndex(now) - 1;

export const isMonthInProgress = (year, month, now = new Date()) => {
  const difference = currentMonthIndex(now) - monthIndex(year, month);
  return difference === 0 || difference === 1;
};

export const formatVariation = (value) => {
  if (value == null || !Number.isFinite(value)) return '-';
  const rounded = Math.round(Math.abs(value) * 10) / 10;
  if (rounded === 0) return '0.0%';
  return `${value > 0 ? '▲' : '▼'} ${rounded.toFixed(1)}%`;
};

export const applySummaryPercentages = (workStats, summary) =>
  Object.fromEntries(
    Object.entries(workStats).map(([month, stats]) => {
      const percentage = (variation) =>
        variation == null ? null : `${(100 + variation).toFixed(1)}%`;
      return [
        month,
        {
          ...stats,
          expensePercentage: percentage(summary.expenseVariations[month]),
          mealPercentage: percentage(summary.mealVariations[month]),
        },
      ];
    }),
  );

export const calculateSummaryStatistics = ({
  year,
  monthlyGrandTotal,
  monthlyMealTotal,
  monthlyWorkStats,
  monthsWithData,
  now = new Date(),
}) => {
  const closedRates = { expense: [], meal: [] };
  const workdays = [];

  for (let month = 1; month <= 12; month++) {
    const days = Number(monthlyWorkStats[month]?.totalWorkdays) || 0;
    if (days > 0 && monthIndex(year, month) < currentMonthIndex(now)) {
      workdays.push(days);
    }
    if (days > 0 && monthsWithData.has(month) && isClosedByDate(year, month, now)) {
      closedRates.expense.push(Number(monthlyGrandTotal[month] || 0) / days);
      closedRates.meal.push(Number(monthlyMealTotal[month] || 0) / days);
    }
  }

  const average = (values) =>
    values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : null;
  const expenseBase = average(closedRates.expense);
  const mealBase = average(closedRates.meal);
  const variations = (totals, base) =>
    Array.from({ length: 13 }, (_, month) => {
      const days = Number(monthlyWorkStats[month]?.totalWorkdays) || 0;
      if (!month || !isClosedByDate(year, month, now) || !monthsWithData.has(month) || days <= 0 || !(base > 0)) {
        return null;
      }
      return (Number(totals[month] || 0) / days / base - 1) * 100;
    });

  return {
    expenseBase,
    mealBase,
    expenseVariations: variations(monthlyGrandTotal, expenseBase),
    mealVariations: variations(monthlyMealTotal, mealBase),
    workdaysAverage: workdays.length ? Math.round(average(workdays)) : null,
  };
};
