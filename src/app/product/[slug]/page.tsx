import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetails } from "@/components/product-details";
import { ApiError, apiRequest, formatApiError, isRecord } from "@/lib/api";
import { mapBackendProduct } from "@/lib/catalog-api";
import { products, type Product } from "@/lib/catalog";

type ProductPageProps = {
  params: Promise<{ slug: string }>;
};

async function fetchProductBySlug(slug: string): Promise<Product | undefined> {
  if (!process.env.NEXT_PUBLIC_API_URL) {
    return products.find((item) => item.slug === slug);
  }
  const response = await apiRequest<unknown>(`/api/products/${encodeURIComponent(slug)}`);
  const candidate =
    isRecord(response) && "data" in response
      ? response.data
      : isRecord(response) && "product" in response
        ? response.product
        : response;
  return mapBackendProduct(candidate) ?? undefined;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const product = await fetchProductBySlug(slug);
    return {
      title: product?.name ?? "Product",
      description: product?.description,
    };
  } catch {
    return { title: "Product" };
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  let product: Product | undefined;
  let loadError: string | undefined;

  if (process.env.NEXT_PUBLIC_API_URL) {
    try {
      product = await fetchProductBySlug(slug);
      if (!product) loadError = "The product service returned incomplete product details.";
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) notFound();
      loadError = formatApiError(error);
    }
  } else {
    product = products.find((item) => item.slug === slug);
  }

  if (loadError) return <ProductLoadError message={loadError} />;
  if (!product) notFound();

  return <ProductDetails product={product} />;
}

function ProductLoadError({ message }: { message: string }) {
  return (
    <section className="page-container product-load-error">
      <div className="catalog-api-error">
        <span>!</span>
        <div>
          <b>We couldn’t load this product.</b>
          <span>{message}</span>
        </div>
      </div>
    </section>
  );
}
