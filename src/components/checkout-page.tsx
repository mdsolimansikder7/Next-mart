"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { products, type Product } from "@/lib/catalog";
import { mapBackendProduct } from "@/lib/catalog-api";
import { ArrowLeft, ArrowUpRight, LoaderCircle, LockKeyhole, ShieldCheck, Tag } from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest, formatApiError, isRecord } from "@/lib/api";

function extractCheckoutUrl(value: unknown): string | null {
  if (!isRecord(value)) return null;
  const inner = isRecord(value.data) ? value.data : value;
  const url = inner.checkoutUrl ?? inner.url;
  return typeof url === "string" && url.trim() ? url.trim() : null;
}

export function CheckoutPage({ slug }: { slug: string }) {
  const { data: session, isPending } = authClient.useSession();
  const [product, setProduct] = useState<Product | null>(null);
  const [loadingProduct, setLoadingProduct] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProduct() {
      if (!slug) {
        if (active) setLoadingProduct(false);
        return;
      }
      if (!process.env.NEXT_PUBLIC_API_URL) {
        if (active) {
          setProduct(products.find((item) => item.slug === slug) ?? null);
          setLoadingProduct(false);
        }
        return;
      }
      try {
        const res = await apiRequest<unknown>(`/api/products/${encodeURIComponent(slug)}`);
        const candidate = isRecord(res) && "data" in res ? res.data : res;
        if (active) setProduct(mapBackendProduct(candidate));
      } catch {
        if (active) setProduct(null);
      } finally {
        if (active) setLoadingProduct(false);
      }
    }
    void loadProduct();
    return () => {
      active = false;
    };
  }, [slug]);

  async function applyCoupon() {
    if (!product || !couponInput.trim() || applyingCoupon) return;
    setApplyingCoupon(true);
    setError("");
    try {
      const res = await apiRequest<unknown>("/api/payments/cart-preview", {
        method: "POST",
        body: JSON.stringify({
          items: [{ productId: product.id }],
          couponCode: couponInput.trim(),
        }),
      });
      const payload = isRecord(res) && isRecord(res.data) ? res.data : res;
      const discount = isRecord(payload) && typeof payload.discountAmount === "number" ? payload.discountAmount : 0;
      const code =
        isRecord(payload) && typeof payload.couponCode === "string" ? payload.couponCode : couponInput.trim().toUpperCase();
      setDiscountAmount(discount);
      setAppliedCoupon(code);
      toast.success(`Coupon ${code} applied!`);
    } catch (reason) {
      setDiscountAmount(0);
      setAppliedCoupon("");
      toast.error(formatApiError(reason));
    } finally {
      setApplyingCoupon(false);
    }
  }

  async function startCheckout() {
    if (!product || loading) return;
    setLoading(true);
    setError("");

    try {
      const data: unknown = await apiRequest<unknown>("/api/payments/create-checkout-session", {
        method: "POST",
        body: JSON.stringify({
          items: [{ productId: product.id }],
          ...(appliedCoupon ? { couponCode: appliedCoupon } : {}),
        }),
      });
      const rawUrl = extractCheckoutUrl(data);
      if (!rawUrl) throw new Error("The payment service returned an unexpected response.");

      const checkoutUrl = new URL(rawUrl, window.location.origin);
      if (checkoutUrl.protocol !== "https:" && !(checkoutUrl.protocol === "http:" && checkoutUrl.hostname === "localhost")) {
        throw new Error("The payment service returned an unsupported checkout URL.");
      }
      window.location.assign(checkoutUrl.toString());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  if (loadingProduct || isPending) {
    return (
      <div className="account-state">
        <LoaderCircle className="ai-spinner" size={23} />
        <p>Preparing checkout…</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="account-state">
        <h1>We can’t find that product.</h1>
        <p>It may have moved or been removed.</p>
        <Link className="button button-primary" href="/explore">
          Explore products <ArrowUpRight size={15} />
        </Link>
      </div>
    );
  }

  if (!session) {
    const checkoutPath = `/checkout?product=${encodeURIComponent(product.slug)}`;
    return (
      <div className="account-state">
        <span className="auth-mark"><LockKeyhole size={18} /></span>
        <div className="eyebrow"><span className="eyebrow-dot" /> A SECURE LITTLE DETOUR</div>
        <h1>Log in to keep going.</h1>
        <p>We’ll keep <b>{product.name}</b> ready while you sign in.</p>
        <Link className="button button-primary" href={`/login?redirect=${encodeURIComponent(checkoutPath)}`}>
          Continue to log in <ArrowUpRight size={15} />
        </Link>
        <Link className="quiet-back-link" href={`/product/${product.slug}`}>
          <ArrowLeft size={13} /> Back to product
        </Link>
      </div>
    );
  }

  const subtotal = product.price;
  const finalAmount = Math.max(0.5, Math.round((subtotal - discountAmount) * 100) / 100);

  return (
    <div className="checkout-page page-container">
      <div className="checkout-heading">
        <div className="eyebrow"><span className="eyebrow-dot" /> ONE LAST STEP</div>
        <h1>Ready when <span className="heading-serif">you are.</span></h1>
        <p>Review your digital good and continue to secure checkout.</p>
      </div>
      <section className="checkout-card">
        <div className={`checkout-cover cover-${product.cover}`}>
          {product.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.thumbnail}
              alt={product.name}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <span className={`cover-art art-${product.cover}`}><b>{product.kind}</b></span>
          )}
        </div>
        <div className="checkout-summary">
          <span className="detail-kind">{product.kind} <span>·</span> {product.category}</span>
          <h2>{product.name}</h2>
          <p>Made by {product.creator}</p>

          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <input
              type="text"
              value={couponInput}
              onChange={(e) => setCouponInput(e.target.value)}
              placeholder="Coupon code (optional)"
              aria-label="Coupon code"
              style={{
                flex: 1,
                minHeight: 36,
                padding: "0 11px",
                borderRadius: 9,
                border: "1px solid var(--line)",
                background: "var(--paper)",
                color: "var(--ink)",
                fontSize: 13,
              }}
            />
            <button
              type="button"
              className="button button-outline"
              style={{ minHeight: 36, paddingInline: 12, fontSize: 12.5 }}
              disabled={applyingCoupon || !couponInput.trim()}
              onClick={() => void applyCoupon()}
            >
              {applyingCoupon ? <LoaderCircle className="ai-spinner" size={14} /> : <><Tag size={13} /> Apply</>}
            </button>
          </div>

          <div className="checkout-total" style={{ flexDirection: "column", alignItems: "stretch", gap: 6 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "var(--muted)" }}>
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: discountAmount > 0 ? "var(--emerald)" : "var(--muted)" }}>
              <span>Applicable discount{appliedCoupon ? ` (${appliedCoupon})` : ""}</span>
              <span>{discountAmount > 0 ? `-$${discountAmount.toFixed(2)}` : "$0.00"}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", paddingTop: 8, borderTop: "1px solid var(--line)" }}>
              <span>Final amount</span>
              <strong>${finalAmount.toFixed(2)}</strong>
            </div>
          </div>

          <button className="button button-primary" type="button" onClick={() => void startCheckout()} disabled={loading}>
            {loading ? (
              <><LoaderCircle className="ai-spinner" size={16} /> Connecting to Stripe…</>
            ) : (
              <>Continue to secure checkout <ArrowUpRight size={16} /></>
            )}
          </button>
          {error && <p className="checkout-error" role="alert">{error}</p>}
          <div className="checkout-security">
            <ShieldCheck size={15} /> Payment details are handled securely by Stripe.
          </div>
        </div>
      </section>
    </div>
  );
}
