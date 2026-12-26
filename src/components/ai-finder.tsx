"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, ArrowUpRight, LoaderCircle, RefreshCw, Sparkles } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/catalog";
import { apiRequest, isRecord } from "@/lib/api";
import { mapBackendProduct } from "@/lib/catalog-api";

type AiRecommendationItem = {
  product: Product;
  reason: string;
};

const QUICK_PROMPTS = [
  "Next.js SaaS starter with Stripe",
  "Figma design system with dark mode",
  "Notion workspace for creators",
  "Icons and illustrations for landing pages",
];

export function AiFinder() {
  const [need, setNeed] = useState("");
  const [lastQuery, setLastQuery] = useState("");
  const [recommended, setRecommended] = useState<AiRecommendationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function runRecommendation(rawPrompt: string) {
    const prompt = rawPrompt.trim();
    if (prompt.length < 3) {
      setError("Please describe what you are trying to make (at least 3 characters).");
      return;
    }
    if (loading) return;

    setLoading(true);
    setError("");
    setLastQuery(prompt);
    setRecommended([]);

    try {
      const response: unknown = await apiRequest<unknown>("/api/ai/recommend", {
        method: "POST",
        body: JSON.stringify({ query: prompt }),
      });

      const payload = isRecord(response) && "data" in response ? response.data : response;
      const rawList =
        isRecord(payload) && Array.isArray(payload.recommendations)
          ? payload.recommendations
          : Array.isArray(payload)
            ? payload
            : [];

      const mapped: AiRecommendationItem[] = [];
      for (const entry of rawList) {
        if (!isRecord(entry)) continue;
        const candidate = "product" in entry ? entry.product : entry;
        const product = mapBackendProduct(candidate);
        if (!product) continue;
        const reason =
          typeof entry.reason === "string" && entry.reason.trim()
            ? entry.reason.trim()
            : "Matched to your project requirements from the Nextmart catalog.";
        mapped.push({ product, reason });
      }

      setRecommended(mapped);
      if (mapped.length === 0) {
        setError("No close matches yet. Try describing your project a different way.");
      }
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "The AI recommendation service is temporarily unavailable. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runRecommendation(need);
  }

  function pickQuickPrompt(prompt: string) {
    setNeed(prompt);
    void runRecommendation(prompt);
  }

  return (
    <section className="ai-section" id="ai-finder">
      <div className="page-container">
        <div className="ai-panel">
          <div className="ai-copy">
            <span className="ai-badge"><Sparkles size={14} /> AI PRODUCT FINDER</span>
            <h2>Tell us what you’re<br /><span className="heading-serif">trying to make.</span></h2>
            <p>Describe your project in a sentence — our AI searches the live marketplace and explains why each tool fits.</p>
            <form className="ai-form" onSubmit={submit}>
              <input
                aria-label="Describe what you are trying to make"
                value={need}
                onChange={(event) => setNeed(event.target.value)}
                placeholder="“A SaaS dashboard with Next.js and a Figma UI kit...”"
                disabled={loading}
              />
              <button className="button button-primary" type="submit" disabled={loading || !need.trim()}>
                {loading ? (
                  <>
                    <LoaderCircle className="ai-spinner" size={16} />
                    <span>Thinking…</span>
                  </>
                ) : (
                  <>
                    <span>Find my tools</span>
                    <ArrowUpRight size={15} />
                  </>
                )}
              </button>
            </form>

            <div className="ai-prompt-chips" aria-label="Example prompts">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  className="ai-chip"
                  disabled={loading}
                  onClick={() => pickQuickPrompt(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>

            {loading && (
              <div className="ai-loading-state" role="status" aria-live="polite">
                <LoaderCircle className="ai-spinner" size={16} />
                <span>Analyzing marketplace products for “{lastQuery}”…</span>
              </div>
            )}

            {error && !loading && (
              <div className="ai-error-box" role="alert">
                <AlertCircle size={16} />
                <span>{error}</span>
                {lastQuery && (
                  <button type="button" onClick={() => void runRecommendation(lastQuery)}>
                    <RefreshCw size={13} /> Retry
                  </button>
                )}
              </div>
            )}
          </div>
          <div className="ai-art" aria-hidden="true">
            <div className="ai-orbit ai-orbit-one" />
            <div className="ai-orbit ai-orbit-two" />
            <span className="ai-sun">✳</span>
            <div className="ai-note ai-note-top">small idea<br />big energy <span>↗</span></div>
            <div className="ai-idea"><Sparkles size={26} /><b>something<br />good starts<br /><i>here.</i></b></div>
            <div className="ai-note ai-note-bottom">AI curated <span>✦</span></div>
          </div>
        </div>

        {recommended.length > 0 && !loading && (
          <div className="ai-results">
            <div className="section-heading-row">
              <div>
                <div className="eyebrow"><span className="eyebrow-dot" /> AI RECOMMENDATIONS</div>
                <h2>Picked for <span className="heading-serif">your idea.</span></h2>
              </div>
            </div>
            <div className="product-grid">
              {recommended.slice(0, 6).map(({ product, reason }, index) => (
                <div className="ai-result-card" key={product.id}>
                  <ProductCard product={product} index={index} />
                  <p className="ai-result-reason">
                    <Sparkles size={13} />
                    <span>{reason}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
