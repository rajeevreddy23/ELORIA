/** Everything the salon will want to change lives here. Set SAMPLE to false once the details are real. */
export const SAMPLE = true;

export const salon = {
  name: "ÉLORIA Beauty Lounge",
  phone: null as string | null,
  email: null as string | null,
  address: null as string | null,
  timezone: "Asia/Kolkata",
  /** Minutes from midnight, by weekday (0 = Sunday). null = closed. */
  hours: [[600, 1140], null, [600, 1200], [600, 1200], [600, 1200], [600, 1200], [540, 1200]] as ([number, number] | null)[],
};
export const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export type BloomSpec = { petals: number; inner: string; outer: string; length: number; width: number; curl: number; open: number };
export type Category = { id: string; name: string; flower: string; line: string; bloom: BloomSpec };

export const categories: Category[] = [
  { id: "hair", name: "Hair", flower: "Dahlia", line: "Cuts, colour and blow-dries, planned around how you wear your hair on an ordinary day.", bloom: { petals: 48, inner: "#7A1240", outer: "#E0567F", length: 0.85, width: 0.3, curl: 0.5, open: 0.85 } },
  { id: "makeup", name: "Makeup", flower: "Peony", line: "From a ten-minute polish to a full evening face, matched to your skin in daylight.", bloom: { petals: 40, inner: "#F6B8C9", outer: "#D6246E", length: 0.8, width: 0.62, curl: 0.95, open: 0.7 } },
  { id: "skin", name: "Skin", flower: "Lotus", line: "Unhurried facials that cleanse, massage and hydrate. We ask about sensitivities first.", bloom: { petals: 22, inner: "#FFF3E2", outer: "#EFA5BC", length: 1.0, width: 0.42, curl: 0.55, open: 0.62 } },
  { id: "nails", name: "Nails", flower: "Marigold", line: "Neat shaping, careful cuticles and a colour you choose by hand.", bloom: { petals: 70, inner: "#C75B12", outer: "#F3B23E", length: 0.55, width: 0.34, curl: 0.8, open: 0.95 } },
  { id: "brows", name: "Brows and lashes", flower: "Iris", line: "Threading, tinting and lifts that keep the shape you already have.", bloom: { petals: 9, inner: "#F3C95B", outer: "#6A4AA0", length: 1.05, width: 0.55, curl: 0.9, open: 0.75 } },
  { id: "bridal", name: "Bridal", flower: "Jasmine", line: "Trials, timings and a calm room on the morning itself.", bloom: { petals: 13, inner: "#FCEFC7", outer: "#FFF9F4", length: 0.95, width: 0.36, curl: 0.35, open: 0.95 } },
];

export type Service = { id: string; category: string; name: string; minutes: number; price: number; about: string };
export const services: Service[] = [
  { id: "cut-finish", category: "hair", name: "Cut and finish", minutes: 60, price: 1400, about: "Consultation, wash, cut and blow-dry." },
  { id: "root-colour", category: "hair", name: "Root colour", minutes: 90, price: 2600, about: "Regrowth matched to your existing colour. Patch test needed 48 hours before." },
  { id: "balayage", category: "hair", name: "Balayage", minutes: 180, price: 7200, about: "Hand-painted lightness, toned and finished. Patch test needed 48 hours before." },
  { id: "blow-dry", category: "hair", name: "Blow-dry", minutes: 45, price: 900, about: "Smooth, full or waved." },
  { id: "day-makeup", category: "makeup", name: "Day makeup", minutes: 45, price: 2200, about: "Light base, soft eyes and a lip you can reapply yourself." },
  { id: "evening-makeup", category: "makeup", name: "Evening makeup", minutes: 75, price: 3800, about: "A longer-wearing face with lashes if you want them." },
  { id: "makeup-lesson", category: "makeup", name: "One-to-one lesson", minutes: 90, price: 3200, about: "Bring your own bag. Leave knowing how to use what is in it." },
  { id: "signature-facial", category: "skin", name: "Signature facial", minutes: 60, price: 2400, about: "Cleanse, gentle exfoliation, massage and mask." },
  { id: "hydration-facial", category: "skin", name: "Hydration facial", minutes: 75, price: 3100, about: "Layers of humectants under a cool compress." },
  { id: "gel-manicure", category: "nails", name: "Gel manicure", minutes: 60, price: 1300, about: "Shape, cuticle care and two coats of gel colour." },
  { id: "pedicure", category: "nails", name: "Spa pedicure", minutes: 60, price: 1500, about: "Soak, smooth, massage and polish." },
  { id: "threading", category: "brows", name: "Brow threading", minutes: 15, price: 150, about: "Tidy or reshape." },
  { id: "lash-lift", category: "brows", name: "Lash lift and tint", minutes: 60, price: 2000, about: "Your own lashes, curled and darkened. Patch test needed 48 hours before." },
  { id: "bridal-trial", category: "bridal", name: "Bridal trial", minutes: 120, price: 6000, about: "Hair and makeup trial with notes and photographs for you to keep." },
  { id: "bridal-day", category: "bridal", name: "Wedding day hair and makeup", minutes: 180, price: 18000, about: "In the salon. For a venue booking, send a bridal enquiry instead." },
];

export type Artist = { id: string; name: string; role: string; does: string[]; about: string; bloom: string };
export const artists: Artist[] = [
  { id: "artist-hair", name: "Hair artist", role: "Cutting and colour", does: ["hair", "bridal"], about: "Handles cuts, colour and bridal hair. Best for a change you have been thinking about for a while.", bloom: "hair" },
  { id: "artist-makeup", name: "Makeup artist", role: "Makeup and bridal", does: ["makeup", "bridal", "brows"], about: "Handles day, evening and bridal faces, and teaches the one-to-one lesson.", bloom: "makeup" },
  { id: "artist-skin", name: "Skin therapist", role: "Facials and brows", does: ["skin", "brows"], about: "Handles facials, threading and lash work. Starts every visit with a few questions.", bloom: "skin" },
  { id: "artist-nails", name: "Nail artist", role: "Hands and feet", does: ["nails"], about: "Handles manicures, pedicures and lacquer matching.", bloom: "nails" },
];

export type ProductKind = "lipstick" | "compact" | "serum" | "lacquer" | "oil";
export type Product = { id: string; name: string; kind: ProductKind; price: number; stock: number; size: string; shades: { name: string; hex: string }[]; about: string; use: string };
export const products: Product[] = [
  { id: "velvet-lip", name: "Velvet lip colour", kind: "lipstick", price: 1150, stock: 24, size: "3.5 g", shades: [{ name: "Rani", hex: "#C81E63" }, { name: "Mulberry", hex: "#7A1240" }, { name: "Brick", hex: "#9E3A2C" }, { name: "Bare rose", hex: "#B86A6C" }], about: "Matte colour with enough slip to reapply without a mirror.", use: "Start at the centre and press outwards with a fingertip." },
  { id: "satin-lip", name: "Satin lip colour", kind: "lipstick", price: 1050, stock: 18, size: "3.5 g", shades: [{ name: "Marigold coral", hex: "#E0633C" }, { name: "Petal", hex: "#D9748F" }], about: "Sheerer than Velvet, with a soft shine.", use: "One layer for a stain, two for full colour." },
  { id: "petal-blush", name: "Petal blush", kind: "compact", price: 1350, stock: 16, size: "6 g", shades: [{ name: "Peony", hex: "#E0567F" }, { name: "Apricot", hex: "#EE9468" }], about: "Finely milled powder blush in a mirrored compact.", use: "Sweep from the apple of the cheek towards the temple." },
  { id: "dew-serum", name: "Dew serum", kind: "serum", price: 1850, stock: 20, size: "30 ml", shades: [{ name: "Clear", hex: "#EFA5BC" }], about: "A light, fragrance-free serum with glycerin and hyaluronic acid.", use: "Two or three drops on damp skin, before moisturiser." },
  { id: "gel-lacquer", name: "Mirror lacquer", kind: "lacquer", price: 550, stock: 40, size: "10 ml", shades: [{ name: "Aubergine", hex: "#3A1230" }, { name: "Rani", hex: "#D6246E" }, { name: "Marigold", hex: "#E9A23B" }, { name: "Leaf", hex: "#4C5B3F" }], about: "High-shine nail lacquer that needs no lamp.", use: "Base coat, two thin coats, top coat." },
  { id: "jasmine-oil", name: "Jasmine hair oil", kind: "oil", price: 950, stock: 22, size: "100 ml", shades: [{ name: "Gold", hex: "#D9982F" }], about: "Coconut and sesame oils scented with jasmine.", use: "Warm a little in your palms and work through the lengths before washing." },
];

export const lipShades = [["Bare rose", "#B86A6C"], ["Rani", "#C81E63"], ["Mulberry", "#7A1240"], ["Brick", "#9E3A2C"], ["Coral", "#E0633C"], ["Plum", "#5A1F4A"]] as const;
export const eyeShades = [["Copper", "#A8582C"], ["Rosewood", "#8E4456"], ["Gold", "#C8952F"], ["Violet", "#6A4AA0"], ["Emerald", "#2F6B52"], ["Smoke", "#45404A"]] as const;
export const cheekShades = [["Peony", "#E0567F"], ["Apricot", "#EE9468"], ["Berry", "#A8325A"]] as const;
export const hairShades = [["Black", "#1E1418"], ["Espresso", "#3B2219"], ["Chestnut", "#6E3A22"], ["Copper", "#A44E23"], ["Burgundy", "#651A33"], ["Honey", "#B27B3C"]] as const;
export const skinTones = [["Deep", "#6B4130"], ["Rich", "#8F5A3E"], ["Warm", "#B67A55"], ["Golden", "#D3A078"], ["Fair", "#EBC4A6"]] as const;

export type Look = { skin: string; hair: string; hairStyle: "waves" | "bun" | "bob" | "braid"; lip: string; eye: string; cheek: string; lipAmount: number; eyeAmount: number; cheekAmount: number; liner: boolean; bindi: boolean; jewels: boolean };
export const defaultLook: Look = { skin: "#B67A55", hair: "#1E1418", hairStyle: "waves", lip: "#C81E63", eye: "#A8582C", cheek: "#E0567F", lipAmount: 0.8, eyeAmount: 0.6, cheekAmount: 0.45, liner: true, bindi: false, jewels: false };

export type GalleryLook = { id: string; name: string; mood: "Day" | "Evening" | "Bridal"; note: string; service: string; look: Look };
const L = (p: Partial<Look>): Look => ({ ...defaultLook, ...p });
export const gallery: GalleryLook[] = [
  { id: "first-light", name: "First light", mood: "Day", note: "Bare rose lips, copper wash, hair left loose.", service: "day-makeup", look: L({ lip: "#B86A6C", eyeAmount: 0.3, cheekAmount: 0.35, skin: "#8F5A3E", hair: "#3B2219" }) },
  { id: "mandap", name: "Mandap", mood: "Bridal", note: "Rani lips, gold lids and a high bun wrapped in jasmine.", service: "bridal-trial", look: L({ hairStyle: "bun", eye: "#C8952F", eyeAmount: 0.85, lipAmount: 1, bindi: true, jewels: true }) },
  { id: "blue-hour", name: "Blue hour", mood: "Evening", note: "Violet lid, quiet mouth, sharp bob.", service: "evening-makeup", look: L({ hairStyle: "bob", eye: "#6A4AA0", eyeAmount: 0.9, lip: "#B86A6C", skin: "#D3A078" }) },
  { id: "monsoon", name: "Monsoon", mood: "Day", note: "A braid that survives humidity and a stain of coral.", service: "day-makeup", look: L({ hairStyle: "braid", lip: "#E0633C", lipAmount: 0.6, eye: "#2F6B52", eyeAmount: 0.45, skin: "#6B4130" }) },
  { id: "velvet-rope", name: "Velvet rope", mood: "Evening", note: "Plum mouth, smoke lid, burgundy waves.", service: "evening-makeup", look: L({ hair: "#651A33", lip: "#5A1F4A", lipAmount: 0.95, eye: "#45404A", eyeAmount: 0.8, skin: "#EBC4A6", cheekAmount: 0.3 }) },
  { id: "sangeet", name: "Sangeet", mood: "Bridal", note: "Emerald eyes and a braid made for dancing.", service: "bridal-trial", look: L({ hairStyle: "braid", eye: "#2F6B52", eyeAmount: 0.85, lip: "#9E3A2C", bindi: true, jewels: true, skin: "#8F5A3E" }) },
];

export const ingredients = [
  { id: "hyaluronic", name: "Hyaluronic acid", feels: "Weightless, slightly slippery", does: "Holds water at the surface so skin feels supple.", when: "Morning or evening, on damp skin.", care: "Follow with a moisturiser, or it can leave skin feeling tight in dry air.", suits: ["dry", "combination", "oily"], hue: "#EFA5BC" },
  { id: "niacinamide", name: "Niacinamide", feels: "Thin and watery", does: "Helps skin look more even and less shiny.", when: "Morning or evening.", care: "Start with a low strength if your skin flushes easily.", suits: ["oily", "combination"], hue: "#E9A23B" },
  { id: "ceramides", name: "Ceramides", feels: "Creamy", does: "Supports skin that feels dry or stripped.", when: "Last step before bed.", care: "Works well alongside most other ingredients.", suits: ["dry", "sensitive"], hue: "#B98BB6" },
  { id: "vitamin-c", name: "Vitamin C", feels: "Light, sometimes tacky", does: "Helps dull skin look brighter.", when: "Morning, under sunscreen.", care: "Can tingle. Try it on your inner arm first.", suits: ["oily", "combination", "dry"], hue: "#F0813C" },
  { id: "oat", name: "Colloidal oat", feels: "Milky and soft", does: "Comforts skin that feels tight.", when: "Any time.", care: "Avoid it if you have an oat allergy.", suits: ["sensitive", "dry"], hue: "#8FA06C" },
  { id: "spf", name: "Sunscreen", feels: "Depends on the formula", does: "Shields skin from UV light. The step that matters most in a morning routine.", when: "Every morning. Reapply outdoors.", care: "Use about two finger-lengths for face and neck.", suits: ["dry", "oily", "combination", "sensitive"], hue: "#F3C95B" },
];

export const stations = [
  { id: "entrance", name: "Entrance", text: "Soft light, a round rug and a moment to put your bag down before anyone asks what you are here for.", category: null },
  { id: "hair", name: "Hair stations", text: "Three arched mirrors with light from both sides, so colour looks the same here as it does outside.", category: "hair" },
  { id: "nails", name: "Nail table", text: "One long table and a rack of lacquer you can pick from by hand.", category: "nails" },
  { id: "skin", name: "Skin room", text: "A warm bed behind a curtain, with the lights turned down.", category: "skin" },
  { id: "bridal", name: "Bridal suite", text: "A round mirror and a raised step, with room for the people you bring.", category: "bridal" },
] as const;

export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");
export const clock = (m: number) => { const h = Math.floor(m / 60); return `${h % 12 || 12}${m % 60 ? ":" + String(m % 60).padStart(2, "0") : ""} ${h < 12 ? "am" : "pm"}`; };
export const duration = (m: number) => m < 60 ? `${m} min` : `${Math.floor(m / 60)} hr${m % 60 ? ` ${m % 60} min` : ""}`;
export const niceDate = (d: string) => new Date(d + "T12:00:00Z").toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });
