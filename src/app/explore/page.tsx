import type { Metadata } from "next";
import { ExploreCatalog } from "@/components/explore-catalog";

export const metadata: Metadata = {
  title: "Explore digital goods",
  description: "Find the digital tools, templates, and inspiration for your next good idea.",
};

type ExplorePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const params = await searchParams;
  const read = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] ?? "" : value ?? "";
  };

  return (
    <ExploreCatalog
      initialSearch={read("search")}
      initialCategory={read("category")}
      initialCreator={read("creator")}
      initialKind={read("fileType") || read("type")}
      initialSort={read("sort")}
      initialMinPrice={read("minPrice")}
      initialMaxPrice={read("maxPrice")}
      initialRating={read("rating")}
      initialPage={read("page")}
    />
  );
}
