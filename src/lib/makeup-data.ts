/** Shades and ready-made looks. Safe to import on the server. */
export type Look = { lip?: string | null; lipA?: number; eye?: string | null; eyeA?: number; liner?: number; brow?: 'soft' | 'arched' | 'bold' | null; browA?: number; blush?: string | null; blushA?: number; base?: string | null; baseA?: number; hair?: string | null; hairA?: number };
export const SHADES = {
  lip: [['#c07d6f', 'Nude petal'], ['#cf6f86', 'Soft pink'], ['#b5525c', 'Dusty rose'], ['#d8553f', 'Coral'], ['#a3162c', 'Classic red'], ['#a4503a', 'Terracotta'], ['#8c2350', 'Berry'], ['#5d1f3f', 'Plum']],
  eye: [['#c9a06f', 'Champagne'], ['#b8862f', 'Old gold'], ['#8a5533', 'Bronze'], ['#b26a72', 'Rose'], ['#8d6576', 'Mauve'], ['#5e3058', 'Plum'], ['#3c3038', 'Smoke'], ['#59704f', 'Olive leaf']],
  blush: [['#e26f7d', 'Petal'], ['#ea8660', 'Peach'], ['#e3915c', 'Apricot'], ['#c4506a', 'Rose'], ['#a03a5a', 'Berry']],
  base: [['#f1d2bd', 'Porcelain'], ['#e6bd9f', 'Ivory'], ['#d3a27d', 'Sand'], ['#bd8660', 'Honey'], ['#9d6747', 'Almond'], ['#7b4a33', 'Chestnut'], ['#553224', 'Espresso']],
  hair: [['#2b1810', 'Espresso'], ['#6b351d', 'Chestnut'], ['#b0482a', 'Copper'], ['#c08a42', 'Honey'], ['#741530', 'Burgundy'], ['#b8647a', 'Rose'], ['#8d76b5', 'Lavender'], ['#857a78', 'Ash']],
} as const;
export const LIGHTS = [['day', 'Daylight', ''], ['evening', 'Warm evening', 'linear-gradient(160deg,#ffb56b,#7a2f4b)'], ['candle', 'Candlelight', 'radial-gradient(circle at 30% 40%,#ffc476,#3a1422 85%)'], ['studio', 'Studio white', 'radial-gradient(circle at 50% 25%,#ffffff,#9aa4b4)'], ['stage', 'Stage lights', 'linear-gradient(115deg,#8e6bd6,#f2a0b8 55%,#ffd9a0)']] as const;
export const COLLECTIONS: { group: string; looks: { name: string; look: Look }[] }[] = [
  { group: 'Natural', looks: [
    { name: 'Skin first', look: { lip: '#c07d6f', lipA: 0.45, blush: '#ea8660', blushA: 0.3, brow: 'soft', browA: 0.35 } },
    { name: 'Everyday rose', look: { lip: '#cf6f86', lipA: 0.55, eye: '#b26a72', eyeA: 0.3, blush: '#e26f7d', blushA: 0.35, brow: 'soft', browA: 0.4 } }] },
  { group: 'Party', looks: [
    { name: 'Bronze evening', look: { lip: '#a4503a', lipA: 0.7, eye: '#8a5533', eyeA: 0.65, liner: 0.6, blush: '#e3915c', blushA: 0.45, brow: 'arched', browA: 0.45 } },
    { name: 'Red lip', look: { lip: '#a3162c', lipA: 0.85, eye: '#c9a06f', eyeA: 0.45, liner: 0.9, blush: '#c4506a', blushA: 0.3, brow: 'arched', browA: 0.45 } }] },
  { group: 'Glamorous', looks: [
    { name: 'Velvet plum', look: { lip: '#5d1f3f', lipA: 0.8, eye: '#5e3058', eyeA: 0.7, liner: 0.85, blush: '#a03a5a', blushA: 0.4, brow: 'bold', browA: 0.5, hair: '#741530', hairA: 0.55 } },
    { name: 'Golden smoke', look: { lip: '#b5525c', lipA: 0.65, eye: '#3c3038', eyeA: 0.75, liner: 1, blush: '#ea8660', blushA: 0.35, brow: 'bold', browA: 0.45, hair: '#c08a42', hairA: 0.5 } }] },
  { group: 'Bridal', looks: [
    { name: 'Classic bride', look: { lip: '#a3162c', lipA: 0.8, eye: '#b8862f', eyeA: 0.65, liner: 0.9, blush: '#c4506a', blushA: 0.45, brow: 'arched', browA: 0.5 } },
    { name: 'Rose bride', look: { lip: '#b5525c', lipA: 0.7, eye: '#b26a72', eyeA: 0.55, liner: 0.55, blush: '#e26f7d', blushA: 0.5, brow: 'soft', browA: 0.45 } },
    { name: 'Champagne reception', look: { lip: '#8c2350', lipA: 0.65, eye: '#c9a06f', eyeA: 0.7, liner: 0.75, blush: '#e3915c', blushA: 0.45, brow: 'arched', browA: 0.45, hair: '#6b351d', hairA: 0.4 } }] },
];

export const MODELS = [['ivory', 'Noor'], ['honey', 'Lena'], ['deep', 'Amara'], ['olive', 'Sana']] as const;
