import type { Category } from './format';
export type Service = { id: string; category: Category; name: string; summary: string; description: string; duration_min: number; price: number; benefits: string[]; photo: string; active: boolean };
export type Staff = { id: string; name: string; title: string; discipline: string; bio: string; years: number; photo: string; portfolio: string[]; is_sample: boolean };
export type Product = { id: string; kind: 'perfume' | 'jar' | 'serum' | 'lipstick' | 'brush' | 'palette' | 'haircare'; name: string; tagline: string; description: string; price: number; stock: number; ingredients: string[]; benefits: string[]; colour: string; size: string };
export type User = { id: string; email: string; name: string; phone: string; role: 'customer' | 'staff' | 'admin'; staff_id: string | null };
export type Appointment = { id: string; ref: string; service_id: string; service_name: string; staff_id: string; staff_name: string; customer_name: string; starts_at: string; ends_at: string; status: string; price: number; discount: number; manage_token: string };
export type GalleryItem = { id: string; src: string; alt: string; caption: string; category: string };
