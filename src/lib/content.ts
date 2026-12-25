import 'server-only';
import { cache } from 'react';
import { q, one } from './db';
import type { GalleryItem, Product, Service, Staff } from './types';

export const getServices = cache(() => q<Service>(`select * from services where active order by array_position(array['skincare','makeup','hair','nails','grooming'], category), sort`));
export const getService = cache((id: string) => one<Service>(`select * from services where id = $1 and active`, [id]));
export const getStaff = cache(() => q<Staff>(`select id, name, title, discipline, bio, years, photo, portfolio, is_sample from staff where active order by sort`));
export const getProducts = cache(() => q<Product>(`select * from products where active order by sort`));
export const getGallery = cache(() => q<GalleryItem>(`select id, src, alt, caption, category from gallery where published order by sort`));
export const getSettings = cache(async () => Object.fromEntries((await q<{ key: string; value: string }>(`select key, value from settings`)).map(r => [r.key, r.value])) as Record<string, string>);
export type Settings = Record<string, string>;
