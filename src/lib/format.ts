export const inr = (n: number) => '₹' + n.toLocaleString('en-IN');
export const TZ = 'Asia/Kolkata';
/** The salon runs on one clock with no daylight saving, so a fixed offset is exact. */
export const OFFSET = '+05:30';
export const at = (date: string, time: string) => new Date(`${date}T${time}:00${OFFSET}`);
export const dayOf = (d: Date | string) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(d));
export const timeOf = (d: Date | string) => new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }).format(new Date(d));
export const clock = (t: string) => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}`; };
export const longDate = (d: Date | string) => new Intl.DateTimeFormat('en-IN', { timeZone: TZ, weekday: 'long', day: 'numeric', month: 'long' }).format(new Date(d));
export const shortDate = (d: Date | string) => new Intl.DateTimeFormat('en-IN', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(d));
export const when = (d: Date | string) => `${longDate(d)} at ${clock(timeOf(d))}`;
export const mins = (m: number) => m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ''}`;
export const photo = (p: string) => !p ? '/photos/tulips.jpg' : p.includes('/') ? p : `/photos/${p}.jpg`;
export const CATEGORIES = { skincare: 'Skincare', makeup: 'Makeup', hair: 'Hair', nails: 'Nails', grooming: 'Waxing and grooming' } as const;
export type Category = keyof typeof CATEGORIES;
