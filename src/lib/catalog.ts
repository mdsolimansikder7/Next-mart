export type ProductKind = "UI kit" | "Template" | "E-book" | "Illustration" | "Source code";

export type Product = {
  id: string;
  slug: string;
  name: string;
  creator: string;
  creatorInitials: string;
  kind: ProductKind;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  sales: number;
  updated: string;
  description: string;
  shortDescription?: string;
  thumbnail?: string;
  previewImages?: string[];
  fileType?: string;
  fileSize?: number;
  tags?: string[];
  cover: "dashboard" | "paper" | "flora" | "studio" | "code" | "orbit";
  featured?: boolean;
  verified?: boolean;
};

export const products: Product[] = [
  {
    id: "p-1",
    slug: "horizon-ui-kit",
    name: "Horizon — SaaS UI Kit",
    creator: "Maya Chen",
    creatorInitials: "MC",
    kind: "UI kit",
    category: "UI Kits",
    price: 42,
    originalPrice: 56,
    rating: 4.9,
    reviews: 128,
    sales: 1800,
    updated: "Dec 12, 2026",
    description: "A thoughtful, production-ready interface system for the next generation of SaaS products. Includes polished dashboards, responsive components, and a flexible design token library.",
    cover: "dashboard",
    featured: true,
    verified: true,
  },
  {
    id: "p-2",
    slug: "folio-studio-template",
    name: "Folio Studio — Portfolio",
    creator: "Studio North",
    creatorInitials: "SN",
    kind: "Template",
    category: "Website Templates",
    price: 36,
    rating: 4.8,
    reviews: 84,
    sales: 920,
    updated: "Dec 8, 2026",
    description: "An expressive portfolio template for independent designers and creative studios. Built around a simple grid, playful typography, and confident color.",
    cover: "studio",
    featured: true,
    verified: true,
  },
  {
    id: "p-3",
    slug: "the-quiet-brand",
    name: "The Quiet Brand — Workbook",
    creator: "Iris Nakamura",
    creatorInitials: "IN",
    kind: "E-book",
    category: "E-books",
    price: 24,
    rating: 5.0,
    reviews: 216,
    sales: 2400,
    updated: "Nov 29, 2026",
    description: "A practical, beautifully typeset workbook for building a brand with clarity. Learn to find your point of view and turn it into a visual language that lasts.",
    cover: "paper",
    featured: true,
    verified: true,
  },
  {
    id: "p-4",
    slug: "wild-bloom-illustrations",
    name: "Wild Bloom — Illustration Set",
    creator: "Fern & Form",
    creatorInitials: "FF",
    kind: "Illustration",
    category: "Graphics",
    price: 18,
    rating: 4.9,
    reviews: 73,
    sales: 750,
    updated: "Dec 16, 2026",
    description: "A hand-drawn collection of botanical shapes, flowers, and organic textures. Perfect for packaging, editorial, and the little details that make a brand feel human.",
    cover: "flora",
    featured: true,
    verified: true,
  },
  {
    id: "p-5",
    slug: "launchpad-starter",
    name: "Launchpad — Next.js Starter",
    creator: "Dev Mode",
    creatorInitials: "DM",
    kind: "Source code",
    category: "Source Code",
    price: 59,
    rating: 4.9,
    reviews: 94,
    sales: 1100,
    updated: "Dec 18, 2026",
    description: "Everything you need to ship a real product, not another boilerplate. Auth-ready foundations, billing patterns, accessible UI, and a clean, scalable architecture.",
    cover: "code",
    featured: true,
    verified: true,
  },
  {
    id: "p-6",
    slug: "orbit-pitch-deck",
    name: "Orbit — Pitch Deck",
    creator: "Good Things Co.",
    creatorInitials: "GT",
    kind: "Template",
    category: "Presentation Templates",
    price: 29,
    originalPrice: 39,
    rating: 4.7,
    reviews: 56,
    sales: 640,
    updated: "Dec 2, 2026",
    description: "A flexible 24-slide presentation system for teams ready to tell their next big story. Includes layouts for strategy, traction, product, and the ask.",
    cover: "orbit",
    featured: true,
    verified: true,
  },
  {
    id: "p-7",
    slug: "canvas-commerce",
    name: "Canvas Commerce — UI Kit",
    creator: "Maya Chen",
    creatorInitials: "MC",
    kind: "UI kit",
    category: "UI Kits",
    price: 48,
    rating: 4.8,
    reviews: 62,
    sales: 520,
    updated: "Nov 20, 2026",
    description: "A warm, flexible commerce kit for brands with something to say. Includes storefront, product, cart, and account screens.",
    cover: "dashboard",
    verified: true,
  },
  {
    id: "p-8",
    slug: "notes-on-making",
    name: "Notes on Making — E-book",
    creator: "Iris Nakamura",
    creatorInitials: "IN",
    kind: "E-book",
    category: "E-books",
    price: 16,
    rating: 4.9,
    reviews: 42,
    sales: 360,
    updated: "Oct 17, 2026",
    description: "Small prompts and generous reminders for finding your way back to the work. A pocket-sized guide for people who make things.",
    cover: "paper",
    verified: true,
  },
];

export const categories = [
  { name: "All assets", icon: "✳", count: "2,400+" },
  { name: "UI Kits", icon: "▦", count: "480+" },
  { name: "Website Templates", icon: "⌘", count: "360+" },
  { name: "Source Code", icon: "{ }", count: "290+" },
  { name: "Graphics", icon: "✿", count: "520+" },
  { name: "E-books", icon: "▤", count: "180+" },
  { name: "Presentation Templates", icon: "▧", count: "210+" },
];

export const creators = [
  { name: "Maya Chen", initials: "MC", role: "Product designer", color: "lavender", sales: "2.4k" },
  { name: "Iris Nakamura", initials: "IN", role: "Writer & art director", color: "peach", sales: "1.8k" },
  { name: "Studio North", initials: "SN", role: "Independent studio", color: "mint", sales: "1.2k" },
  { name: "Fern & Form", initials: "FF", role: "Illustration duo", color: "yellow", sales: "980" },
];
