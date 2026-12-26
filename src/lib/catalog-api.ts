import { isRecord } from "@/lib/api";
import type { Product } from "@/lib/catalog";

const VALID_KINDS: Product["kind"][] = [
  "UI kit",
  "Template",
  "E-book",
  "Illustration",
  "Source code",
];

const VALID_COVERS: Product["cover"][] = [
  "dashboard",
  "paper",
  "flora",
  "studio",
  "code",
  "orbit",
];

export function isCatalogProduct(value: unknown): value is Product {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.slug === "string" &&
    typeof value.name === "string" &&
    typeof value.creator === "string" &&
    typeof value.creatorInitials === "string" &&
    VALID_KINDS.includes(value.kind as Product["kind"]) &&
    typeof value.category === "string" &&
    typeof value.price === "number" &&
    typeof value.rating === "number" &&
    typeof value.reviews === "number" &&
    typeof value.sales === "number" &&
    typeof value.updated === "string" &&
    typeof value.description === "string" &&
    VALID_COVERS.includes(value.cover as Product["cover"])
  );
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "NM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function inferKind(categorySlug: string, fileType: string): Product["kind"] {
  const cat = categorySlug.toLowerCase();
  const ext = fileType.toLowerCase();
  if (cat.includes("ui") || ext === "fig") return "UI kit";
  if (cat.includes("ebook") || cat.includes("book")) return "E-book";
  if (cat.includes("icon") || cat.includes("illustration") || ext === "svg") return "Illustration";
  if (cat.includes("web") || cat.includes("code")) return "Source code";
  return "Template";
}

function inferCover(categorySlug: string, fileType: string, slug: string): Product["cover"] {
  const cat = categorySlug.toLowerCase();
  const ext = fileType.toLowerCase();
  if (cat.includes("ui") || ext === "fig") return "dashboard";
  if (cat.includes("ebook") || cat.includes("book")) return "paper";
  if (cat.includes("icon") || cat.includes("illustration") || ext === "svg") return "flora";
  if (cat.includes("web") || cat.includes("code")) return "code";
  if (cat.includes("audio") || cat.includes("motion")) return "orbit";
  if (slug.includes("studio") || slug.includes("folio")) return "studio";
  return "orbit";
}

export function mapBackendProduct(raw: unknown): Product | null {
  if (isCatalogProduct(raw)) return raw;
  if (!isRecord(raw)) return null;

  const id = String(raw._id ?? raw.id ?? "");
  const slug = typeof raw.slug === "string" ? raw.slug : id;
  const name = typeof raw.name === "string" ? raw.name : "";
  if (!id || !name) return null;

  const sellerRecord = isRecord(raw.sellerId) ? raw.sellerId : null;
  const creator =
    (sellerRecord && typeof sellerRecord.name === "string" && sellerRecord.name.trim()) ||
    (typeof raw.creator === "string" && raw.creator.trim()) ||
    "Nextmart Creator";

  const categoryRecord = isRecord(raw.category) ? raw.category : null;
  const categoryName =
    (categoryRecord && typeof categoryRecord.name === "string" && categoryRecord.name.trim()) ||
    (typeof raw.category === "string" && raw.category.trim()) ||
    "Digital Goods";
  const categorySlug =
    (categoryRecord && typeof categoryRecord.slug === "string" && categoryRecord.slug) ||
    categoryName;

  const fileType = typeof raw.fileType === "string" ? raw.fileType : "";
  const kind = VALID_KINDS.includes(raw.kind as Product["kind"])
    ? (raw.kind as Product["kind"])
    : inferKind(categorySlug, fileType);
  const cover = VALID_COVERS.includes(raw.cover as Product["cover"])
    ? (raw.cover as Product["cover"])
    : inferCover(categorySlug, fileType, slug);

  const price = typeof raw.price === "number" ? raw.price : Number(raw.price) || 0;
  const rating =
    typeof raw.averageRating === "number"
      ? raw.averageRating
      : typeof raw.rating === "number"
        ? raw.rating
        : 4.8;
  const reviews =
    typeof raw.reviewCount === "number"
      ? raw.reviewCount
      : typeof raw.reviews === "number"
        ? raw.reviews
        : 0;
  const sales =
    typeof raw.totalSales === "number"
      ? raw.totalSales
      : typeof raw.sales === "number"
        ? raw.sales
        : 0;

  const updatedRaw = raw.updatedAt ?? raw.createdAt ?? raw.updated;
  const updated =
    typeof updatedRaw === "string" && updatedRaw
      ? new Date(updatedRaw).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        })
      : "Recently updated";

  const description =
    (typeof raw.description === "string" && raw.description.trim()) ||
    (typeof raw.shortDescription === "string" && raw.shortDescription.trim()) ||
    "Crafted by an independent creator on Nextmart.";
  const shortDescription =
    typeof raw.shortDescription === "string" && raw.shortDescription.trim()
      ? raw.shortDescription.trim()
      : undefined;
  const previewImages = Array.isArray(raw.previewImages)
    ? raw.previewImages.filter((url): url is string => typeof url === "string" && url.trim().length > 0)
    : [];
  const thumbnail = previewImages[0];
  const fileSize = typeof raw.fileSize === "number" && raw.fileSize > 0 ? raw.fileSize : undefined;
  const tags = Array.isArray(raw.tags)
    ? raw.tags.filter((t): t is string => typeof t === "string" && t.trim().length > 0)
    : [];

  return {
    id,
    slug,
    name,
    creator,
    creatorInitials: getInitials(creator),
    kind,
    category: categoryName,
    price,
    rating: rating || 4.8,
    reviews,
    sales,
    updated,
    description,
    shortDescription,
    thumbnail,
    previewImages,
    fileType: fileType || undefined,
    fileSize,
    tags,
    cover,
    featured: Boolean(raw.isFeatured ?? raw.featured),
  };
}

export function mapBackendProductList(raw: unknown): Product[] {
  const list = Array.isArray(raw)
    ? raw
    : isRecord(raw) && Array.isArray(raw.data)
      ? raw.data
      : isRecord(raw) && Array.isArray(raw.items)
        ? raw.items
        : isRecord(raw) && Array.isArray(raw.products)
          ? raw.products
          : [];

  return list.map(mapBackendProduct).filter((item): item is Product => item !== null);
}
