import type { ProductKind } from "@/lib/content";
export function ProductArt({ kind, hex, className }: { kind: ProductKind; hex: string; className?: string }) {
  const gold = "#d9a24a", dark = "#3a1530", glass = "#fbf7fa";
  return (
    <svg viewBox="0 0 200 240" className={className} aria-hidden="true">
      <ellipse cx="100" cy="218" rx="62" ry="8" fill="#2a1022" opacity=".14" />
      {kind === "lipstick" && <><path d="M80 130V66c0-20 40-34 40-34v98z" fill={hex} /><path d="M80 66c0-20 40-34 40-34v6c-22 10-30 20-30 34v58H80z" fill="#fff" opacity=".22" /><rect x="76" y="118" width="48" height="34" fill={gold} /><rect x="68" y="148" width="64" height="70" rx="4" fill={dark} /><rect x="76" y="148" width="7" height="70" fill="#fff" opacity=".18" /></>}
      {kind === "compact" && <><circle cx="100" cy="82" r="56" fill={dark} /><circle cx="100" cy="82" r="48" fill="#dfe3ea" /><path d="M64 112 128 44l12 12-64 64z" fill="#fff" opacity=".5" /><rect x="84" y="134" width="32" height="8" fill={gold} /><ellipse cx="100" cy="176" rx="66" ry="40" fill={dark} /><ellipse cx="100" cy="170" rx="58" ry="33" fill={gold} /><ellipse cx="100" cy="170" rx="53" ry="29" fill={hex} /><path d="M100 188c-14-10-14-24 0-34 14 10 14 24 0 34z" fill="#fff" opacity=".25" /></>}
      {kind === "serum" && <><rect x="88" y="22" width="24" height="34" rx="11" fill={dark} /><rect x="82" y="54" width="36" height="24" rx="3" fill={gold} /><path d="M66 100c0-14 16-10 16-22h36c0 12 16 8 16 22v106c0 7-5 12-12 12H78c-7 0-12-5-12-12z" fill={glass} /><path d="M66 120h68v86c0 7-5 12-12 12H78c-7 0-12-5-12-12z" fill={hex} opacity=".75" /><rect x="97" y="78" width="6" height="110" rx="3" fill="#fff" opacity=".8" /><rect x="74" y="104" width="6" height="100" rx="3" fill="#fff" opacity=".6" /></>}
      {kind === "lacquer" && <><path d="M86 26h28l5 82H81z" fill={dark} /><rect x="84" y="106" width="32" height="10" fill={gold} /><path d="M62 146c0-22 14-30 38-30s38 8 38 30v52c0 14-8 20-20 20H82c-12 0-20-6-20-20z" fill={hex} /><path d="M72 146c0-12 6-18 14-20v84c-10 0-14-4-14-14z" fill="#fff" opacity=".28" /></>}
      {kind === "oil" && <><rect x="84" y="24" width="32" height="34" rx="4" fill={dark} /><path d="M88 58h24v22c0 12 28 18 28 46v80c0 7-5 12-12 12H72c-7 0-12-5-12-12v-80c0-28 28-34 28-46z" fill={hex} /><rect x="60" y="138" width="80" height="50" fill={glass} /><path d="M100 178c-14-10-14-20 0-30 14 10 14 20 0 30z" fill="#8a1550" /><path d="M70 126c2-12 12-20 20-26v34H70z" fill="#fff" opacity=".3" /></>}
    </svg>
  );
}
