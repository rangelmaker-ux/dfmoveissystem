// Seasonal decorations follow the store's calendar (Brasília), not each computer's clock.
const storeCalendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo', month: 'numeric', day: 'numeric',
});

function storeMonthDay(date: Date) {
  const values = Object.fromEntries(storeCalendar.formatToParts(date).map(p => [p.type, p.value]));
  return { month: Number(values.month), day: Number(values.day) };
}

// Christmas season: December 1st through Epiphany (January 6th), then it hides by itself.
export function isChristmasSeason(date: Date = new Date()): boolean {
  const { month, day } = storeMonthDay(date);
  return month === 12 || (month === 1 && day <= 6);
}
