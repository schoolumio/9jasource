export const CATS = ["Footwear","Leather goods","Bags and luggage","Garments and fashion","Textiles","Furniture","Building materials","Industrial components","Plastics and packaging","Agricultural processing","Machinery and tools","Other"] as const;
export const STATES = ["Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT Abuja","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara"] as const;
export const BADGES = [
  { lvl: 0, name: "Listed", desc: "Self-declared profile. No checks completed by 9jaSource." },
  { lvl: 1, name: "Identity & Registration checked", desc: "Owner identity and business registration (e.g. CAC) reviewed by 9jaSource staff." },
  { lvl: 2, name: "Premises verified", desc: "Level 1 plus a physical visit or live video inspection of the factory/workshop." },
  { lvl: 3, name: "Quality documented", desc: "Level 2 plus product quality documentation or certification reviewed, and at least one trade reference contacted." },
] as const;
export const CHECKS = [
  ["identity", "Owner identity (government ID)"],
  ["registration", "Business registration (CAC) cross-checked"],
  ["premises", "Factory / workshop visited or live-inspected"],
  ["quality", "Quality documents / certification reviewed"],
  ["reference", "Trade reference contacted"],
] as const;
export type CheckKey = (typeof CHECKS)[number][0];
export const STAGES = ["Order confirmed", "In production", "Quality check", "Dispatched", "Delivered"] as const;
export const HUE: Record<string, number> = { "Footwear": 150, "Leather goods": 28, "Bags and luggage": 200, "Garments and fashion": 330, "Textiles": 265, "Furniture": 38, "Building materials": 15, "Industrial components": 215, "Plastics and packaging": 175, "Agricultural processing": 95, "Machinery and tools": 240, "Other": 160 };
export const ICO: Record<string, string> = {
  "Footwear": '<path d="M8 42V27q0-4 4-4h9l4 6 15 4q16 2 16 10v3H8z"/><path d="M8 46h48"/><path d="M24 30l3 5M31 32l3 5"/>',
  "Leather goods": '<rect x="9" y="17" width="46" height="31" rx="5"/><path d="M9 28h46"/><circle cx="44" cy="38" r="3"/>',
  "Bags and luggage": '<rect x="12" y="22" width="40" height="32" rx="6"/><path d="M22 22v-4a10 10 0 0120 0v4M12 36h40"/>',
  "Garments and fashion": '<path d="M20 10L7 18l7 10 6-3v29h24V25l6 3 7-10-13-8q-12 8-24 0z"/>',
  "Textiles": '<ellipse cx="32" cy="18" rx="20" ry="7"/><path d="M12 18v26c0 4 9 7 20 7s20-3 20-7V18M12 31c0 4 9 7 20 7s20-3 20-7"/>',
  "Furniture": '<path d="M18 8h28v22H18zM14 30h36v8H14zM18 38v18M46 38v18"/>',
  "Building materials": '<path d="M6 16h52v12H6zM6 28h52v12H6zM6 40h52v12H6zM20 16v12M36 28v12M20 40v12"/>',
  "Industrial components": '<circle cx="32" cy="32" r="9"/><circle cx="32" cy="32" r="20" stroke-dasharray="7 6" stroke-width="6"/><circle cx="32" cy="32" r="15"/>',
  "Plastics and packaging": '<path d="M32 8l22 11v26L32 56 10 45V19zM10 19l22 11 22-11M32 30v26"/>',
  "Agricultural processing": '<path d="M32 56V20M32 28c-8 0-12-4-12-12 8 0 12 4 12 12zM32 28c8 0 12-4 12-12-8 0-12 4-12 12zM32 42c-8 0-12-4-12-12 8 0 12 4 12 12zM32 42c8 0 12-4 12-12-8 0-12 4-12 12z"/>',
  "Machinery and tools": '<path d="M44 8a12 12 0 00-10 17L10 49a5 5 0 007 7l24-24a12 12 0 0017-10l-8 8-7-2-2-7z"/>',
  "Other": '<rect x="10" y="10" width="18" height="18" rx="3"/><rect x="36" y="10" width="18" height="18" rx="3"/><rect x="10" y="36" width="18" height="18" rx="3"/><rect x="36" y="36" width="18" height="18" rx="3"/>',
};
export const PHONE_RE = /^(\+234|0)[789][01]\d{8}$/;
export const normalisePhone = (p: string) => (p.startsWith("0") ? "+234" + p.slice(1) : p);
export const naira = (n: number) => "₦" + Number(n).toLocaleString("en-NG");
export const DEMO_MODE = process.env.NEXT_PUBLIC_DEMO_MODE === "true";
export const DEMO_DOMAIN = "@demo.9jasource.test";
