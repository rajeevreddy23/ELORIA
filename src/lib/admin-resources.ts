/** One description per admin screen, shared by the form in the browser and the checks on the server. */
export type Field = { key: string; label: string; type?: 'text' | 'long' | 'number' | 'bool' | 'list' | 'select' | 'date' | 'datetime' | 'image' | 'staff'; options?: string[]; required?: boolean; onCreate?: boolean; hideInTable?: boolean };
export type Resource = { title: string; table: string; pk: string; order: string; fields: Field[]; create?: boolean; remove?: boolean; readonly?: string[]; note?: string; blank?: string; staffCan?: boolean };
const active: Field = { key: 'active', label: 'Shown on site', type: 'bool' }, sort: Field = { key: 'sort', label: 'Order', type: 'number', hideInTable: true };
const id: Field = { key: 'id', label: 'Web address name', required: true, onCreate: true, hideInTable: true };
const name: Field = { key: 'name', label: 'Name', required: true };
const price: Field = { key: 'price', label: 'Price (₹)', type: 'number', required: true };
const img = (key: string, label: string, required = false): Field => ({ key, label, type: 'image', required, hideInTable: key !== 'src' });
const list = (key: string, label: string): Field => ({ key, label: label + ', one per line', type: 'list', hideInTable: true });
const long = (key: string, label: string): Field => ({ key, label, type: 'long', hideInTable: true });
const quiet = (key: string, label: string): Field => ({ key, label, hideInTable: true });
const pick = (key: string, label: string, options: string[]): Field => ({ key, label, type: 'select', options, required: true });

export const RESOURCES: Record<string, Resource> = {
  services: { title: 'Services and prices', table: 'services', pk: 'id', order: 'category, sort', create: true, remove: true, note: 'Services with bookings cannot be deleted. Turn off "Shown on site" instead.',
    fields: [id, name, pick('category', 'Category', ['skincare', 'makeup', 'hair', 'nails', 'grooming']), price, { key: 'duration_min', label: 'Minutes', type: 'number', required: true }, quiet('summary', 'Short line'), long('description', 'Description'), list('benefits', 'Benefits'), img('photo', 'Photo'), active, sort] },
  staff: { title: 'Staff', table: 'staff', pk: 'id', order: 'sort', create: true, note: 'Working hours and services are set under "Hours and services".',
    fields: [id, name, { key: 'title', label: 'Job title', required: true }, pick('discipline', 'Discipline', ['bridal', 'makeup', 'hair', 'nails', 'skincare', 'grooming']), { key: 'years', label: 'Years of experience', type: 'number' }, long('bio', 'About'), img('photo', 'Portrait'), list('portfolio', 'Portfolio photos'), { key: 'is_sample', label: 'Sample profile', type: 'bool' }, active, sort] },
  timeoff: { title: 'Time off', table: 'staff_time_off', pk: 'id', order: 'starts_at desc', create: true, remove: true, staffCan: true, blank: 'No time off is planned.', note: 'Guests cannot book during these times. Existing appointments are not moved.',
    fields: [{ key: 'staff_id', label: 'Expert', type: 'staff', required: true }, { key: 'starts_at', label: 'From', type: 'datetime', required: true }, { key: 'ends_at', label: 'Until', type: 'datetime', required: true }, { key: 'reason', label: 'Reason' }] },
  packages: { title: 'Bridal packages', table: 'bridal_packages', pk: 'id', order: 'sort', create: true, remove: true,
    fields: [id, name, price, { key: 'description', label: 'Short line' }, list('includes', 'Includes'), img('photo', 'Photo'), active, sort] },
  options: { title: 'Bridal builder options', table: 'bridal_options', pk: 'id', order: 'kind, sort', create: true, remove: true,
    fields: [id, name, pick('kind', 'Kind', ['makeup', 'hair', 'skin', 'extra']), price, { key: 'per_event', label: 'Charged per event', type: 'bool' }, quiet('detail', 'Detail'), active, sort] },
  gallery: { title: 'Gallery', table: 'gallery', pk: 'id', order: 'sort', create: true, remove: true, note: 'Publish client photos, including before and after pictures, only with their written permission.',
    fields: [img('src', 'Image', true), { key: 'caption', label: 'Caption' }, { key: 'alt', label: 'Description for screen readers', required: true, hideInTable: true }, pick('category', 'Category', ['bridal', 'party', 'natural', 'hair', 'nails', 'skincare', 'interiors']), { key: 'client_permission', label: 'Client permission on file', type: 'bool' }, { key: 'published', label: 'Published', type: 'bool' }, sort] },
  products: { title: 'Products and stock', table: 'products', pk: 'id', order: 'sort', create: true,
    fields: [id, name, pick('kind', '3D model', ['perfume', 'jar', 'serum', 'lipstick', 'brush', 'palette', 'haircare']), price, { key: 'stock', label: 'In stock', type: 'number', required: true }, quiet('size', 'Size'), quiet('colour', 'Colour, like #d9a7a0'), quiet('tagline', 'Short line'), long('description', 'Description'), list('ingredients', 'Ingredients'), list('benefits', 'Benefits'), active, sort] },
  orders: { title: 'Orders', table: 'orders', pk: 'id', order: 'created_at desc', readonly: ['ref', 'name', 'total', 'method', 'created_at'], blank: 'No orders yet.', note: 'Cancelling a reserved order puts its stock back.',
    fields: [pick('status', 'Status', ['awaiting_payment', 'reserved', 'paid', 'collected', 'cancelled'])] },
  enquiries: { title: 'Enquiries', table: 'enquiries', pk: 'id', order: 'created_at desc', readonly: ['ref', 'kind', 'name', 'email', 'phone', 'message', 'event_date', 'selection', 'estimate'], blank: 'No enquiries yet.',
    fields: [pick('status', 'Status', ['new', 'contacted', 'closed'])] },
  customers: { title: 'Customers', table: 'profiles', pk: 'id', order: 'created_at desc', readonly: ['email', 'created_at'], blank: 'No accounts yet.', note: 'Changing a role changes what this person can open.',
    fields: [name, { key: 'phone', label: 'Phone' }, pick('role', 'Role', ['customer', 'staff', 'admin'])] },
  offers: { title: 'Offers', table: 'offers', pk: 'code', order: 'code', create: true, remove: true, note: 'Fill in either a percentage or an amount, not both.',
    fields: [{ key: 'code', label: 'Code', required: true, onCreate: true }, { key: 'title', label: 'Title', required: true }, quiet('description', 'Description'), { key: 'percent', label: 'Percent off', type: 'number' }, { key: 'amount', label: '₹ off', type: 'number' }, pick('applies_to', 'Applies to', ['all', 'appointments', 'products']), { key: 'min_total', label: 'Minimum total (₹)', type: 'number', hideInTable: true }, { key: 'ends_on', label: 'Ends on', type: 'date' }, { key: 'max_uses', label: 'Maximum uses', type: 'number', hideInTable: true }, active] },
  reviews: { title: 'Reviews', table: 'reviews', pk: 'id', order: 'created_at desc', readonly: ['author', 'rating', 'body', 'staff_id', 'created_at'], blank: 'No reviews yet. Guests can write one after a completed appointment.', remove: true,
    fields: [pick('status', 'Status', ['pending', 'approved', 'hidden'])] },
  settings: { title: 'Business details', table: 'settings', pk: 'key', order: 'key', create: true, note: 'Write whatsapp as digits with the country code. Social links are full web addresses. Set sample_content to "no" to hide the sample notice.',
    fields: [{ key: 'key', label: 'Detail', required: true, onCreate: true }, { key: 'value', label: 'Value', type: 'long' }] },
};
