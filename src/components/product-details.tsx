"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronRight,
  Download,
  FileArchive,
  LoaderCircle,
  ShieldCheck,
  Star,
  Tag,
  Trash2,
} from "lucide-react";
import toast from "react-hot-toast";
import { ProductCard } from "@/components/product-card";
import { authClient } from "@/lib/auth-client";
import { apiRequest, formatApiError, isRecord, readItems } from "@/lib/api";
import type { Product } from "@/lib/catalog";
import { products } from "@/lib/catalog";

type LiveReview = {
  id: string;
  userId?: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

function formatFileSize(bytes?: number) {
  if (!bytes || bytes <= 0) return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ProductDetails({ product }: { product: Product }) {
  const { data: session } = authClient.useSession();
  const [inCart, setInCart] = useState(false);
  const [liveReviews, setLiveReviews] = useState<LiveReview[]>([]);
  const [canReview, setCanReview] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const checkoutHref = `/checkout?product=${encodeURIComponent(product.slug)}`;
  const buyHref = session ? checkoutHref : `/login?redirect=${encodeURIComponent(checkoutHref)}`;
  const isMongoId = /^[0-9a-fA-F]{24}$/.test(product.id);

  const loadReviews = useCallback(async () => {
    if (!isMongoId || !process.env.NEXT_PUBLIC_API_URL) return;
    try {
      const res = await apiRequest<unknown>(`/api/reviews/product/${encodeURIComponent(product.id)}`);
      const rows = readItems(res);
      setLiveReviews(
        rows.map((r) => {
          const userObj = isRecord(r.userId) ? r.userId : null;
          return {
            id: String(r._id ?? r.id ?? ""),
            userId: userObj ? String(userObj._id ?? userObj.id ?? "") : typeof r.userId === "string" ? r.userId : undefined,
            userName:
              (userObj && typeof userObj.name === "string" && userObj.name) ||
              (typeof r.buyerName === "string" && r.buyerName) ||
              "Verified Buyer",
            rating: typeof r.rating === "number" ? r.rating : Number(r.rating) || 5,
            comment: typeof r.comment === "string" ? r.comment : "",
            createdAt: typeof r.createdAt === "string" ? r.createdAt : "",
          };
        }),
      );
    } catch {
      // Ignore on preview items
    }
  }, [isMongoId, product.id]);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    if (!session || session.user.role !== "buyer" || !isMongoId || !process.env.NEXT_PUBLIC_API_URL) {
      setCanReview(false);
      return;
    }
    let active = true;
    void apiRequest<unknown>("/api/reviews/eligible-products")
      .then((res) => {
        if (!active) return;
        const items = readItems(res);
        setCanReview(items.some((item) => String(item.id ?? item._id) === product.id));
      })
      .catch(() => {
        if (active) setCanReview(false);
      });
    return () => {
      active = false;
    };
  }, [isMongoId, product.id, session, liveReviews.length]);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const formEl = event.currentTarget;
    setSubmittingReview(true);
    try {
      await apiRequest("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          productId: product.id,
          rating: Number(form.get("rating") || 5),
          comment: String(form.get("comment") || "").trim(),
        }),
      });
      toast.success("Your review was published.");
      formEl.reset();
      setCanReview(false);
      await loadReviews();
    } catch (err) {
      toast.error(formatApiError(err));
    } finally {
      setSubmittingReview(false);
    }
  }

  async function removeOwnReview(reviewId: string) {
    try {
      await apiRequest(`/api/reviews/${encodeURIComponent(reviewId)}`, { method: "DELETE" });
      toast.success("Review deleted.");
      await loadReviews();
    } catch (err) {
      toast.error(formatApiError(err));
    }
  }

  function addToCart() {
    const stored = JSON.parse(window.localStorage.getItem("nextmart-cart") || "[]") as string[];
    if (!stored.includes(product.id)) {
      window.localStorage.setItem("nextmart-cart", JSON.stringify([...stored, product.id]));
      setInCart(true);
      toast.success("Added to your cart");
    } else {
      setInCart(true);
      toast("Already in your cart");
    }
  }

  const related = products.filter((item) => item.id !== product.id && item.category === product.category).slice(0, 3);
  const sizeLabel = formatFileSize(product.fileSize);
  const fileInfoLabel = [product.fileType?.toUpperCase(), sizeLabel].filter(Boolean).join(" · ") || (product.kind === "E-book" ? "PDF, EPUB" : "Source files & documentation");
  const displayTags = product.tags && product.tags.length > 0 ? product.tags : [product.category, product.kind, "Creator-made"];

  return (
    <div className="product-detail-page">
      <div className="page-container detail-breadcrumb"><Link href="/explore"><ArrowLeft size={14} /> Back to explore</Link><ChevronRight size={13} /><span>{product.category}</span></div>
      <section className="page-container detail-layout">
        <div className="detail-main">
          <div className={`detail-preview cover-${product.cover}`} style={{ position: "relative", overflow: "hidden" }}>
            {product.thumbnail ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.thumbnail}
                alt={product.name}
                style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: "inherit" }}
              />
            ) : (
              <div className={`detail-art art-${product.cover}`}>
                {product.cover === "dashboard" && <div className="detail-dashboard"><aside><i /><i /><i /><i /><i /></aside><section><small>MONDAY, JUNE 16</small><h2>Your work,<br />in good shape.</h2><div className="detail-metrics"><i /><i /><i /></div><div className="detail-chart"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></section></div>}
                {product.cover === "studio" && <div className="detail-studio"><span>FOLIO<br />STUDIO</span><small>Selected work<br />2026 — 2027</small><b>↗</b></div>}
                {product.cover === "paper" && <div className="detail-paper"><small>A FIELD GUIDE TO</small><b>THE QUIET<br />BRAND</b><span>Make room for<br />the real thing.</span><i>✳</i></div>}
                {product.cover === "flora" && <div className="detail-flora"><span>✿</span><b>WILD<br />BLOOM</b><i>✿</i><small>Illustration set</small></div>}
                {product.cover === "code" && <div className="detail-code"><span>launch.tsx</span><code><b>const</b> future =<br />&nbsp;&nbsp;await <i>launch</i>();<br /><br /><b>return</b> &lt;success /&gt;</code></div>}
                {product.cover === "orbit" && <div className="detail-orbit"><span>Ideas<br />in motion.</span><b>O</b><small>ORBIT<br />PITCH DECK</small></div>}
              </div>
            )}
            <div className="preview-chip"><BadgeCheck size={14} /> Creator verified</div>
          </div>
          <div className="detail-mobile-summary">
            <span className="detail-kind">{product.kind} <span>·</span> {product.category}</span>
            <h1>{product.name}</h1>
            <div className="detail-rating"><span><Star size={15} fill="currentColor" /> {product.rating.toFixed(1)}</span><Link href="#reviews">{liveReviews.length || product.reviews} verified reviews</Link></div>
          </div>
          <div className="detail-description">
            <div className="detail-section-title"><div><span className="eyebrow"><span className="eyebrow-dot" /> MADE TO MOVE YOU FORWARD</span><h2>A little more room<br />for <span className="heading-serif">good ideas.</span></h2></div><div className="detail-update"><span>LAST UPDATED</span><b>{product.updated}</b></div></div>
            {product.shortDescription && <p><b>{product.shortDescription}</b></p>}
            <p>{product.description}</p>
            <p>Designed for real projects and real people. You’ll get immediate access to the files, clear documentation, and future updates from the creator.</p>
            <div className="detail-feature-grid"><span><Check size={14} /> Instant digital download</span><span><Check size={14} /> Commercial use license</span><span><Check size={14} /> Free updates included</span><span><Check size={14} /> {fileInfoLabel}</span></div>
          </div>
          <div className="detail-tags"><Tag size={15} /> {displayTags.map((tag) => <span key={tag}>{tag}</span>)}</div>
          <section className="detail-reviews" id="reviews">
            <div className="detail-reviews-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> VERIFIED BUYERS</div><h2>Notes from the <span className="heading-serif">community.</span></h2></div><div><strong><Star size={15} fill="currentColor" /> {product.rating.toFixed(1)}</strong><span>{liveReviews.length || product.reviews} ratings</span></div></div>
            {canReview && (
              <div className="dashboard-review-editor" style={{ marginBottom: 18 }}>
                <form onSubmit={submitReview}>
                  <label>Rating<select name="rating" defaultValue="5"><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select></label>
                  <label>Your verified review<textarea name="comment" required minLength={5} maxLength={1500} placeholder="Share your experience with this digital asset..." /></label>
                  <button className="button button-primary" type="submit" disabled={submittingReview}>{submittingReview ? <LoaderCircle className="ai-spinner" size={14} /> : "Publish review"}</button>
                </form>
              </div>
            )}
            {liveReviews.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {liveReviews.map((rev) => (
                  <div key={rev.id} className="detail-review-empty" style={{ alignItems: "flex-start", textAlign: "left", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                        <b>{rev.userName}</b>
                        <span style={{ color: "#f59e0b", fontSize: 13 }}>{"★".repeat(rev.rating)}</span>
                        {rev.createdAt && <small style={{ opacity: 0.65 }}>{new Date(rev.createdAt).toLocaleDateString("en-US", { dateStyle: "medium" })}</small>}
                      </div>
                      <p style={{ margin: 0 }}>{rev.comment}</p>
                    </div>
                    {session && rev.userId === session.user.id && (
                      <button type="button" className="button button-outline" style={{ minHeight: 30, padding: "0 10px" }} onClick={() => void removeOwnReview(rev.id)} aria-label="Delete your review">
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="detail-review-empty"><BadgeCheck size={17} /><p>No written reviews yet for this product. Verified buyers can share their feedback right after purchase.</p><Link href={session ? "/dashboard/buyer/reviews" : `/login?redirect=${encodeURIComponent(`/product/${product.slug}#reviews`)}`}>{session ? "Bought this? Leave a review in your dashboard" : "Bought this? Sign in to leave a review"} <ArrowUpRight size={14} /></Link></div>
            )}
          </section>
        </div>
        <aside className="detail-sidebar">
          <div className="detail-buy-card">
            <span className="detail-kind">{product.kind} <span>·</span> {product.category}</span>
            <h1>{product.name}</h1>
            <div className="detail-rating"><span><Star size={15} fill="currentColor" /> {product.rating.toFixed(1)}</span><a href="#reviews">{liveReviews.length || product.reviews} reviews</a></div>
            <div className="detail-price">{product.originalPrice && <del>${product.originalPrice}</del>}<strong>${product.price}</strong><span>one-time purchase</span></div>
            <div className="detail-actions"><Link className="button button-primary" href={buyHref}>Buy now <ArrowUpRight size={16} /></Link><button className="button button-outline" onClick={addToCart} type="button">{inCart ? <><Check size={16} /> In your cart</> : "Add to cart"}</button></div>
            <div className="detail-safe"><ShieldCheck size={15} /> Secure checkout, instant access</div>
            <div className="detail-includes"><b>What’s included</b><span><Download size={15} /> Instant download</span><span><FileArchive size={15} /> {fileInfoLabel}</span><span><Check size={15} /> Lifetime access to updates</span></div>
          </div>
          <div className="seller-mini-card"><div className="seller-mini-avatar">{product.creatorInitials}</div><div><span>MADE BY</span><b>{product.creator} <BadgeCheck size={14} /></b><small>Independent creator</small></div><Link href={`/explore?creator=${encodeURIComponent(product.creator)}`} aria-label={`More from ${product.creator}`}><ArrowUpRight size={16} /></Link></div>
        </aside>
      </section>
      {related.length > 0 && <section className="page-container related-products"><div className="section-heading-row"><div><div className="eyebrow"><span className="eyebrow-dot" /> YOU MIGHT ALSO LIKE</div><h2>More good <span className="heading-serif">things.</span></h2></div><Link className="text-link" href="/explore">Explore all <ArrowUpRight size={16} /></Link></div><div className="product-grid">{related.map((item, index) => <ProductCard key={item.id} product={item} index={index} />)}</div></section>}
    </div>
  );
}
