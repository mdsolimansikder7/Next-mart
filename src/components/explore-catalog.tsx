"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ChevronDown, ChevronLeft, ChevronRight, LoaderCircle, Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { categories, creators, products, type Product } from "@/lib/catalog";
import { mapBackendProductList } from "@/lib/catalog-api";
import { apiRequest, formatApiError, isRecord } from "@/lib/api";

const pageSize = 6;

type ExploreCatalogProps = {
  initialSearch: string;
  initialCategory: string;
  initialCreator: string;
  initialKind: string;
  initialSort: string;
  initialMinPrice: string;
  initialMaxPrice: string;
  initialRating: string;
  initialPage: string;
};

export function ExploreCatalog(props: ExploreCatalogProps) {
  const router = useRouter();
  const [search, setSearch] = useState(props.initialSearch);
  const [submittedSearch, setSubmittedSearch] = useState(props.initialSearch);
  const [category, setCategory] = useState(props.initialCategory);
  const [creator, setCreator] = useState(props.initialCreator);
  const [kind, setKind] = useState(props.initialKind);
  const [sort, setSort] = useState(props.initialSort || "newest");
  const [minPrice, setMinPrice] = useState(props.initialMinPrice);
  const [maxPrice, setMaxPrice] = useState(props.initialMaxPrice);
  const [rating, setRating] = useState(props.initialRating);
  const [page, setPage] = useState(Math.max(1, Number(props.initialPage) || 1));
  const [showFilters, setShowFilters] = useState(false);
  const [apiProducts, setApiProducts] = useState<Product[] | null>(null);
  const [apiTotal, setApiTotal] = useState(0);
  const [apiCategories, setApiCategories] = useState<{ name: string; slug: string }[]>([]);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const apiConnected = Boolean(process.env.NEXT_PUBLIC_API_URL);

  useEffect(() => {
    if (!apiConnected) return;
    let active = true;
    void apiRequest<unknown>("/api/categories")
      .then((res) => {
        if (!active) return;
        const list = isRecord(res) && Array.isArray(res.data) ? res.data : Array.isArray(res) ? res : [];
        const mapped = list
          .filter(isRecord)
          .filter((item) => typeof item.name === "string" && typeof item.slug === "string")
          .map((item) => ({ name: String(item.name), slug: String(item.slug) }));
        if (mapped.length > 0) setApiCategories(mapped);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [apiConnected]);

  function syncUrl(next: Partial<Record<string, string>>) {
    const params = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(next)) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    const query = params.toString();
    router.replace(query ? `/explore?${query}` : "/explore", { scroll: false });
  }

  function updateFilter(key: string, value: string) {
    if (key === "category") setCategory(value);
    if (key === "creator") setCreator(value);
    if (key === "fileType" || key === "type") setKind(value);
    if (key === "sort") setSort(value);
    if (key === "minPrice") setMinPrice(value);
    if (key === "maxPrice") setMaxPrice(value);
    if (key === "rating") setRating(value);
    setPage(1);
    if (key === "fileType" || key === "type") {
      syncUrl({ fileType: value, type: "", page: "" });
    } else {
      syncUrl({ [key]: value, page: "" });
    }
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = search.trim();
    setSearch(value);
    setSubmittedSearch(value);
    setPage(1);
    syncUrl({ search: value, page: "" });
  }

  function clearFilters() {
    setSearch("");
    setSubmittedSearch("");
    setCategory("");
    setCreator("");
    setKind("");
    setMinPrice("");
    setMaxPrice("");
    setRating("");
    setSort("newest");
    setPage(1);
    router.replace("/explore", { scroll: false });
  }

  const previewProducts = useMemo(() => {
    const query = submittedSearch.trim().toLowerCase();
    const result = products.filter((product) => {
      const matchesSearch = !query || `${product.name} ${product.description} ${product.kind} ${product.category} ${product.creator}`.toLowerCase().includes(query);
      const matchesCategory = !category || product.category === category;
      const matchesCreator = !creator || product.creator === creator;
      const matchesKind = !kind || product.kind === kind;
      const matchesMin = !minPrice || product.price >= Number(minPrice);
      const matchesMax = !maxPrice || product.price <= Number(maxPrice);
      const matchesRating = !rating || product.rating >= Number(rating);
      return matchesSearch && matchesCategory && matchesCreator && matchesKind && matchesMin && matchesMax && matchesRating;
    });

    return result.sort((a, b) => sortProducts(a, b, sort));
  }, [category, creator, kind, maxPrice, minPrice, rating, submittedSearch, sort]);

  useEffect(() => {
    if (!apiConnected) return;
    const controller = new AbortController();
    const backendSort =
      sort === "price-low"
        ? "price_asc"
        : sort === "price-high"
          ? "price_desc"
          : sort === "sales"
            ? "best_selling"
            : sort === "popular"
              ? "popular"
              : "newest";

    const params = new URLSearchParams({
      page: String(page),
      limit: String(pageSize),
      sort: backendSort,
    });
    if (submittedSearch) params.set("search", submittedSearch);
    if (category) params.set("category", category);
    if (creator) params.set("creator", creator);
    if (kind) params.set("fileType", kind);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (rating) params.set("rating", rating);

    async function loadCatalog() {
      setApiLoading(true);
      setApiError("");
      try {
        const response = await apiRequest<unknown>(`/api/products?${params}`, { signal: controller.signal });
        const mapped = mapBackendProductList(response);
        const rawTotal =
          isRecord(response) && isRecord(response.meta) && typeof response.meta.total === "number"
            ? response.meta.total
            : isRecord(response) && typeof response.total === "number"
              ? response.total
              : mapped.length;

        setApiProducts(mapped);
        setApiTotal(rawTotal);
      } catch (reason) {
        if (!controller.signal.aborted) {
          setApiProducts([]);
          setApiTotal(0);
          setApiError(formatApiError(reason));
        }
      } finally {
        if (!controller.signal.aborted) setApiLoading(false);
      }
    }

    void loadCatalog();
    return () => controller.abort();
  }, [apiConnected, category, creator, kind, maxPrice, minPrice, page, rating, sort, submittedSearch]);

  const shownProducts = apiConnected ? apiProducts ?? [] : previewProducts.slice((page - 1) * pageSize, page * pageSize);
  const resultCount = apiConnected ? apiTotal : previewProducts.length;
  const totalPages = Math.max(1, Math.ceil(resultCount / pageSize));
  const safePage = Math.min(page, totalPages);
  const activeFilters = [category, creator, kind, minPrice || maxPrice ? "Price" : "", rating ? `${rating}+ stars` : ""].filter(Boolean);

  function changePage(nextPage: number) {
    const validPage = Math.min(Math.max(1, nextPage), totalPages);
    setPage(validPage);
    syncUrl({ page: validPage > 1 ? String(validPage) : "" });
    document.getElementById("catalog-results")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="catalog-page">
      <section className="catalog-banner">
        <div className="page-container">
          <div className="catalog-breadcrumb"><Link href="/">Home</Link><ChevronRight size={13} /><span>Explore</span></div>
          <div className="eyebrow"><span className="eyebrow-dot" /> A MARKETPLACE FOR MAKERS</div>
          <h1>Find the thing that<br /><span className="heading-serif">gets you going.</span></h1>
          <p>Thoughtful digital goods for the work you want to make.</p>
          <form className="catalog-search search-bar search-compact" onSubmit={submitSearch}>
            <Search className="search-icon" size={18} aria-hidden="true" />
            <input aria-label="Search digital products" name="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search templates, UI kits, and more..." autoComplete="off" />
            <button className="button button-primary search-submit" type="submit"><span>Search</span><Search size={16} /></button>
          </form>
        </div>
      </section>

      <section className="page-container catalog-layout" id="catalog-results">
        <aside className={`filter-panel ${showFilters ? "filters-visible" : ""}`}>
          <div className="filter-heading"><h2>Filters</h2><button type="button" onClick={clearFilters}>Clear all</button><button type="button" className="filter-close" onClick={() => setShowFilters(false)} aria-label="Close filters"><X size={17} /></button></div>
          <div className="filter-group">
            <label htmlFor="category-filter">Category</label>
            <select id="category-filter" value={category} onChange={(event) => updateFilter("category", event.target.value)}>
              <option value="">All categories</option>
              {(apiCategories.length > 0 ? apiCategories : categories.slice(1).map((c) => ({ name: c.name, slug: c.name }))).map((item) => (
                <option value={item.slug} key={item.slug}>{item.name}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label htmlFor="type-filter">File type</label>
            <select id="type-filter" value={kind} onChange={(event) => updateFilter("fileType", event.target.value)}>
              <option value="">All file types</option>
              {["Figma", "ZIP", "PDF", "SVG", "PSD", "EPUB", "PPTX", "HTML"].map((item) => (
                <option value={item.toLowerCase()} key={item}>{item}</option>
              ))}
            </select>
          </div>
          <div className="filter-group">
            <label htmlFor="creator-filter">Creator</label>
            <select id="creator-filter" value={creator} onChange={(event) => updateFilter("creator", event.target.value)}>
              <option value="">All creators</option>
              {creators.map((item) => <option value={item.name} key={item.name}>{item.name}</option>)}
            </select>
          </div>
          <div className="filter-group">
            <label>Price range</label>
            <div className="price-inputs">
              <label><span>$</span><input aria-label="Minimum price" inputMode="numeric" placeholder="Min" value={minPrice} onChange={(event) => updateFilter("minPrice", event.target.value.replace(/\D/g, ""))} /></label>
              <span className="price-dash">—</span>
              <label><span>$</span><input aria-label="Maximum price" inputMode="numeric" placeholder="Max" value={maxPrice} onChange={(event) => updateFilter("maxPrice", event.target.value.replace(/\D/g, ""))} /></label>
            </div>
          </div>
          <div className="filter-group">
            <label htmlFor="rating-filter">Minimum rating</label>
            <select id="rating-filter" value={rating} onChange={(event) => updateFilter("rating", event.target.value)}>
              <option value="">Any rating</option>
              <option value="4.5">4.5 stars & up</option>
              <option value="4.8">4.8 stars & up</option>
              <option value="5">5 stars</option>
            </select>
          </div>
          <div className="filter-trust"><span>✳</span><div><b>Made with care</b><small>Every creator is a real human.</small></div></div>
        </aside>

        <div className="catalog-results">
          <div className="catalog-toolbar">
            <div><button className="filter-mobile-trigger" type="button" onClick={() => setShowFilters(true)}><SlidersHorizontal size={15} /> Filters</button><span className="results-count"><b>{apiLoading ? "…" : resultCount}</b> thoughtful finds</span></div>
            <label className="sort-control" htmlFor="sort-filter"><span>Sort by</span><select id="sort-filter" value={sort} onChange={(event) => updateFilter("sort", event.target.value)}><option value="newest">Recently Added</option><option value="sales">Best Selling</option><option value="price-low">Price: Low to High</option><option value="price-high">Price: High to Low</option><option value="popular">Most Loved</option></select><ChevronDown size={14} /></label>
          </div>
          {!apiConnected && <div className="catalog-preview-note"><AlertCircle size={13} /> Showing a small frontend preview catalog. Set <code>NEXT_PUBLIC_API_URL</code> to load marketplace listings.</div>}
          {activeFilters.length > 0 && <div className="active-filters">{activeFilters.map((filter) => <span key={filter}>{filter}</span>)}<button type="button" onClick={clearFilters}>Clear filters</button></div>}
          {apiError && <div className="catalog-api-error"><AlertCircle size={17} /><div><b>Couldn’t load marketplace products.</b><span>{apiError}</span></div></div>}
          {apiLoading && <div className="catalog-loading"><LoaderCircle className="ai-spinner" size={20} /> Finding thoughtful things…</div>}
          {!apiLoading && !apiError && shownProducts.length > 0 ? (
            <div className="catalog-grid">{shownProducts.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
          ) : !apiLoading && !apiError && (
            <div className="catalog-empty"><span>✳</span><h2>No matches just yet.</h2><p>Try a different search, or clear a filter to see what else is out there.</p><button className="button button-outline" onClick={clearFilters} type="button">Clear filters</button></div>
          )}
          {totalPages > 1 && <nav className="pagination" aria-label="Catalog pagination"><button className="page-arrow" type="button" aria-label="Previous page" disabled={safePage === 1} onClick={() => changePage(safePage - 1)}><ChevronLeft size={17} /></button>{Array.from({ length: totalPages }, (_, index) => <button key={index + 1} type="button" className={safePage === index + 1 ? "page-number page-current" : "page-number"} aria-current={safePage === index + 1 ? "page" : undefined} onClick={() => changePage(index + 1)}>{index + 1}</button>)}<button className="page-arrow" type="button" aria-label="Next page" disabled={safePage === totalPages} onClick={() => changePage(safePage + 1)}><ChevronRight size={17} /></button></nav>}
        </div>
      </section>
    </div>
  );
}

function sortProducts(a: Product, b: Product, sort: string) {
  if (sort === "price-low") return a.price - b.price;
  if (sort === "price-high") return b.price - a.price;
  if (sort === "newest") return new Date(b.updated).getTime() - new Date(a.updated).getTime();
  if (sort === "sales") return b.sales - a.sales;
  return b.rating - a.rating || b.sales - a.sales;
}
