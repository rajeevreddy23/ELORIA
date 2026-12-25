import { z } from 'zod';
export const email = z.string().trim().toLowerCase().pipe(z.email('Enter an email address like name@example.com.'));
export const phone = z.string().trim().regex(/^\+?[\d\s()-]{8,18}$/, 'Enter a phone number with at least 8 digits.');
export const name = z.string().trim().min(2, 'Enter your name.').max(80);
export const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date.');
export const time = z.string().regex(/^\d{2}:\d{2}$/, 'Choose a time.');
export const text = (max = 1000) => z.string().trim().max(max, `Keep this under ${max} characters.`);
