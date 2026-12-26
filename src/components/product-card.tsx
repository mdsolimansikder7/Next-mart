"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Heart, Star } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";
import type { Product } from "@/lib/catalog";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { data: session } = authClient.useSession();
  const [saved, setSaved] = useState(false);

  async function toggleSaved() {
    const next = !saved;
    setSaved(next);
    if (session && /^[0-9a-fA-F]{24}$/.test(product.id)) {
      try {
        await apiRequest(`/api/users/wishlist/${encodeURIComponent(product.id)}`, {
          method: next ? "POST" : "DELETE",
        });
      } catch {
        // Fallback silently to local state
      }
    }
    toast(next ? "Saved to your wishlist" : "Removed from your wishlist");
  }

  return (
    <article className="product-card" style={{ animationDelay: `${index * 65}ms` }}>
      <div className={`product-cover cover-${product.cover}`}>
        <Link aria-label={`View ${product.name}`} href={`/product/${product.slug}`} className="cover-link">
          {product.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.thumbnail}
              alt={product.name}
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : (
            <div className={`cover-art art-${product.cover}`} aria-hidden="true">
              {product.cover === "dashboard" && (
                <div className="mock-dashboard">
                  <div className="mock-sidebar"><i /><i /><i /><i /></div>
                  <div className="mock-content"><b /><span /><div className="mock-stats"><i /><i /><i /></div><div className="mock-chart"><i /><i /><i /><i /><i /><i /><i /></div></div>
                </div>
              )}
              {product.cover === "studio" && (
                <div className="mock-studio"><span>FOLIO<br />STUDIO</span><i>Selected work<br />2026 — 2027</i><b>↗</b></div>
              )}
              {product.cover === "paper" && (
                <div className="mock-paper"><small>A FIELD GUIDE TO</small><span>THE QUIET<br />BRAND</span><i>finding the signal in a noisy world</i><b>✳</b></div>
              )}
              {product.cover === "flora" && (
                <div className="mock-flora"><span className="flower flower-one">✿</span><span className="flower flower-two">✿</span><span className="flower flower-three">✿</span><i>WILD<br />BLOOM</i></div>
              )}
              {product.cover === "code" && (
                <div className="mock-code"><span className="code-dots"><i /><i /><i /></span><code><b>const</b> future =<br />&nbsp;&nbsp;await <em>launch</em>();<br /><br /><b>return</b> &lt;success /&gt;</code></div>
              )}
              {product.cover === "orbit" && (
                <div className="mock-orbit"><span>Ideas<br />in motion.</span><i /><b>O</b><small>ORBIT<br />PITCH DECK</small></div>
              )}
            </div>
          )}
          {product.featured && <span className="cover-badge">Bestseller</span>}
        </Link>
        <button
          type="button"
          className={`save-button ${saved ? "is-saved" : ""}`}
          onClick={() => void toggleSaved()}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={saved}
        >
          <Heart size={16} fill={saved ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="product-info">
        <div className="product-meta">
          <span>{product.category || product.kind}</span>
          <span className="rating"><Star size={13} fill="currentColor" /> {product.rating.toFixed(1)} <small>({product.reviews})</small></span>
        </div>
        <Link className="product-name" href={`/product/${product.slug}`}>{product.name}<ArrowUpRight size={15} /></Link>
        <div className="product-byline">
          <span className="creator-avatar">{product.creatorInitials}</span>
          <span>{product.creator}</span>
          <strong>
            {product.originalPrice && product.originalPrice > product.price && (
              <del style={{ marginRight: 6, fontWeight: 400, opacity: 0.55 }}>${product.originalPrice}</del>
            )}
            ${product.price}
          </strong>
        </div>
      </div>
    </article>
  );
}
