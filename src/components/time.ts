// Forecast times are UK local wall-clock strings ('YYYY-MM-DDTHH:mm'), so they are
// formatted by reading the string rather than through the browser's own time zone.

export const hourLabel = (time: string) => time.slice(11, 16);

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Short weekday name for 'YYYY-MM-DD' or a time on that date. */
export const dayName = (dateOrTime: string) => DAYS[new Date(`${dateOrTime.slice(0, 10)}T12:00Z`).getUTCDay()]!;
