import { HomePage, type HomeData } from "@/components/home-page";
import { apiRequest, isRecord } from "@/lib/api";
import { mapBackendProductList } from "@/lib/catalog-api";
import { creators as fallbackCreators } from "@/lib/catalog";

const creatorColors = ["lavender", "peach", "mint", "yellow"];

const communityReviews: HomeData["reviews"] = [
  {
    quote: "I found a UI kit that made a two-week project feel like a two-day project. And it still feels completely mine.",
    name: "Alex Morgan",
    title: "Founder, Form & Function",
    initials: "AM",
    tint: "lavender",
    rating: "5.0",
  },
  {
    quote: "This is the first marketplace where the work feels considered. You can tell these aren't just files — they're someone's craft.",
    name: "Sam Rivera",
    title: "Independent designer",
    initials: "SR",
    tint: "peach",
    rating: "5.0",
  },
  {
    quote: "I made my first sale while I was still finishing my portfolio. Nextmart made getting started feel genuinely simple.",
    name: "Nina Park",
    title: "Illustrator & creator",
    initials: "NP",
    tint: "mint",
    rating: "5.0",
  },
  {
    quote: "Everything is easy to find, easy to trust, and — most importantly — actually useful. It's become part of my process.",
    name: "Jordan Lee",
    title: "Product lead, Moonshot",
    initials: "JL",
    tint: "yellow",
    rating: "5.0",
  },
];

function mapCreators(raw: unknown): HomeData["creators"] {
  const list = isRecord(raw) && Array.isArray(raw.data) ? raw.data : Array.isArray(raw) ? raw : [];
  const mapped = list
    .filter(isRecord)
    .slice(0, 4)
    .map((item, idx) => {
      const name = typeof item.name === "string" && item.name.trim() ? item.name.trim() : "Nextmart Creator";
      const parts = name.split(/\s+/).filter(Boolean);
      const initials =
        parts.length >= 2
          ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
          : name.slice(0, 2).toUpperCase();
      const salesCount = typeof item.totalSales === "number" ? item.totalSales : 0;
      const role =
        (isRecord(item.sellerApplication) && typeof item.sellerApplication.storeName === "string" && item.sellerApplication.storeName) ||
        (typeof item.bio === "string" && item.bio.slice(0, 34)) ||
        "Independent creator";
      return {
        name,
        initials,
        role,
        color: creatorColors[idx % creatorColors.length],
        sales: salesCount > 0 ? `${salesCount.toLocaleString()}` : "New",
      };
    });

  return mapped.length > 0 ? mapped : fallbackCreators;
}

export default async function Home() {
  if (!process.env.NEXT_PUBLIC_API_URL) return <HomePage apiConfigured={false} />;

  let data: HomeData | undefined;
  let apiError: string | undefined;

  try {
    const [featuredRes, trendingRes, creatorsRes] = await Promise.all([
      apiRequest<unknown>("/api/products/featured"),
      apiRequest<unknown>("/api/products/trending?limit=6"),
      apiRequest<unknown>("/api/creators/featured").catch(() => null),
    ]);

    data = {
      featured: mapBackendProductList(featuredRes),
      trending: mapBackendProductList(trendingRes),
      creators: mapCreators(creatorsRes),
      reviews: communityReviews,
    };
  } catch (error) {
    apiError = error instanceof Error ? error.message : "Could not load home page data.";
  }

  return <HomePage apiConfigured data={data} apiError={apiError} />;
}
