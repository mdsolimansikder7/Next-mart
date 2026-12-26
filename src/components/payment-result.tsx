"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpRight,
  Check,
  CircleCheck,
  CircleX,
  Clock3,
  Copy,
  FileText,
  LoaderCircle,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest, formatApiError, isRecord } from "@/lib/api";

type ReceiptItem = {
  productId: string;
  name: string;
  price: number;
  fileType: string;
};

type ReceiptOrder = {
  id: string;
  orderNumber: string;
  status: string;
  buyerEmail?: string;
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  totalAmount: number;
  currency: string;
  paidAt?: string;
  createdAt?: string;
  items: ReceiptItem[];
};

const outcomes = {
  success: {
    icon: CircleCheck,
    title: "Confirming your purchase.",
    description: "We’re checking with Stripe to confirm your payment and unlock your downloads.",
    action: "View your purchases",
    href: "/dashboard/purchases",
  },
  failed: {
    icon: CircleX,
    title: "That didn’t quite work.",
    description: "Your payment could not be completed. Please try again or reach out if you need a hand.",
    action: "Explore products",
    href: "/explore",
  },
  cancelled: {
    icon: Clock3,
    title: "No rush at all.",
    description: "Checkout was cancelled. Your product will be here if you want to come back.",
    action: "Back to exploring",
    href: "/explore",
  },
};

function formatCurrency(amount: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amount);
}

function formatDate(iso?: string) {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function parseReceiptOrder(raw: unknown): ReceiptOrder | null {
  if (!isRecord(raw)) return null;
  const id = typeof raw.id === "string" ? raw.id : typeof raw._id === "string" ? raw._id : "";
  const orderNumber = typeof raw.orderNumber === "string" ? raw.orderNumber : "";
  if (!id || !orderNumber) return null;
  const rawItems = Array.isArray(raw.items) ? raw.items : [];
  const items: ReceiptItem[] = rawItems
    .filter(isRecord)
    .map((item) => ({
      productId: typeof item.productId === "string" ? item.productId : "",
      name: typeof item.name === "string" ? item.name : "Digital product",
      price: typeof item.price === "number" ? item.price : Number(item.price) || 0,
      fileType: typeof item.fileType === "string" ? item.fileType : "file",
    }))
    .filter((item) => Boolean(item.productId));

  return {
    id,
    orderNumber,
    status: typeof raw.status === "string" ? raw.status : "paid",
    buyerEmail: typeof raw.buyerEmail === "string" ? raw.buyerEmail : undefined,
    subtotal: typeof raw.subtotal === "number" ? raw.subtotal : 0,
    discountAmount: typeof raw.discountAmount === "number" ? raw.discountAmount : 0,
    couponCode: typeof raw.couponCode === "string" ? raw.couponCode : undefined,
    totalAmount: typeof raw.totalAmount === "number" ? raw.totalAmount : 0,
    currency: typeof raw.currency === "string" ? raw.currency : "usd",
    paidAt: typeof raw.paidAt === "string" ? raw.paidAt : undefined,
    createdAt: typeof raw.createdAt === "string" ? raw.createdAt : undefined,
    items,
  };
}

export function PaymentResult({ kind, sessionId }: { kind: keyof typeof outcomes; sessionId?: string }) {
  const [verifying, setVerifying] = useState(kind === "success" && Boolean(sessionId));
  const [verified, setVerified] = useState(false);
  const [verificationError, setVerificationError] = useState("");
  const [order, setOrder] = useState<ReceiptOrder | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const verifyPayment = useCallback(async () => {
    if (kind !== "success" || !sessionId) return;
    setVerifying(true);
    setVerificationError("");
    try {
      const response = await apiRequest<unknown>("/api/checkout/verify", {
        method: "POST",
        body: JSON.stringify({ sessionId }),
      });
      const payload = isRecord(response) && "data" in response && isRecord(response.data) ? response.data : response;
      const isPaid = isRecord(payload) && (payload.status === "paid" || payload.paid === true);
      if (!isPaid) {
        setVerificationError("Payment is still processing. Click retry in a moment or check My Purchases.");
        return;
      }
      setOrder(isRecord(payload) ? parseReceiptOrder(payload.order) : null);
      setVerified(true);
    } catch (error) {
      setVerificationError(formatApiError(error));
    } finally {
      setVerifying(false);
    }
  }, [kind, sessionId]);

  useEffect(() => {
    void verifyPayment();
  }, [verifyPayment]);

  async function copyOrderNumber() {
    if (!order?.orderNumber) return;
    try {
      await navigator.clipboard.writeText(order.orderNumber);
      setCopied(true);
      toast.success("Order number copied.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn’t copy order number.");
    }
  }

  async function downloadItem(item: ReceiptItem) {
    if (!order) return;
    setDownloadingId(item.productId);
    try {
      const response = await apiRequest<unknown>(
        `/api/orders/${encodeURIComponent(order.id)}/download/${encodeURIComponent(item.productId)}`
      );
      const payload = isRecord(response) && "data" in response && isRecord(response.data) ? response.data : response;
      const downloadUrl =
        isRecord(payload) && typeof payload.downloadUrl === "string"
          ? payload.downloadUrl
          : isRecord(payload) && typeof payload.url === "string"
            ? payload.url
            : "";
      if (!downloadUrl) {
        throw new Error("Download link could not be generated.");
      }
      const apiBase = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
      const resolvedUrl = downloadUrl.startsWith("http") ? downloadUrl : `${apiBase}${downloadUrl}`;
      window.location.assign(resolvedUrl);
      toast.success(`Starting download for ${item.name}`);
    } catch (error) {
      toast.error(formatApiError(error));
    } finally {
      setDownloadingId(null);
    }
  }

  // Rich Payment Success Experience
  if (kind === "success") {
    const missingSession = !sessionId;
    const displayError =
      verificationError ||
      (missingSession ? "No checkout session was found in the URL. If you completed payment, check your purchases." : "");

    return (
      <section className="payment-success-page">
        <div className="payment-success-glow" aria-hidden="true" />
        <div className="payment-success-container">
          <div className={`payment-hero-badge ${verified ? "is-confirmed" : displayError ? "is-warning" : "is-loading"}`}>
            {verified ? (
              <>
                <span className="payment-hero-ring" aria-hidden="true" />
                <CircleCheck size={34} strokeWidth={2.2} />
              </>
            ) : displayError ? (
              <Clock3 size={32} />
            ) : (
              <LoaderCircle className="ai-spinner" size={32} />
            )}
          </div>

          <div className="eyebrow">
            <span className="eyebrow-dot" />
            {verified ? "PAYMENT CONFIRMED" : displayError ? "VERIFICATION PENDING" : "VERIFYING PAYMENT"}
          </div>

          <h1 className="payment-success-title">
            {verified ? (
              <>
                Thank you — your order is <span className="heading-serif">confirmed.</span>
              </>
            ) : displayError ? (
              "We couldn’t confirm that payment yet."
            ) : (
              "Confirming your purchase…"
            )}
          </h1>

          <p className="payment-success-subtitle">
            {verified
              ? "Your digital products are unlocked and ready to download immediately. We’ve also saved everything in your account."
              : displayError
                ? displayError
                : "Hang tight for a second while we verify your Stripe receipt and unlock your files."}
          </p>

          {verified && order && (
            <div className="payment-receipt-card">
              <div className="payment-receipt-header">
                <div className="payment-receipt-meta">
                  <span className="payment-receipt-label">Order number</span>
                  <div className="payment-order-number-row">
                    <strong>{order.orderNumber}</strong>
                    <button
                      type="button"
                      className="payment-copy-btn"
                      onClick={() => void copyOrderNumber()}
                      aria-label="Copy order number"
                    >
                      {copied ? <Check size={13} /> : <Copy size={13} />}
                      <span>{copied ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                </div>
                <div className="payment-receipt-status">
                  <span className="payment-paid-pill">
                    <Sparkles size={12} /> Paid &amp; Unlocked
                  </span>
                  {(order.paidAt || order.createdAt) && (
                    <span className="payment-receipt-date">{formatDate(order.paidAt || order.createdAt)}</span>
                  )}
                </div>
              </div>

              {order.buyerEmail && (
                <div className="payment-receipt-email">
                  <Mail size={14} />
                  <span>
                    Receipt linked to <b>{order.buyerEmail}</b>
                  </span>
                </div>
              )}

              {order.items.length > 0 && (
                <div className="payment-receipt-items">
                  <div className="payment-receipt-section-title">
                    <FileText size={14} />
                    <span>Your digital downloads ({order.items.length})</span>
                  </div>
                  <ul>
                    {order.items.map((item) => (
                      <li key={item.productId} className="payment-receipt-item">
                        <div className="payment-item-info">
                          <span className="payment-item-name">{item.name}</span>
                          <span className="payment-item-badge">{item.fileType.toUpperCase()}</span>
                        </div>
                        <div className="payment-item-actions">
                          <span className="payment-item-price">{formatCurrency(item.price, order.currency)}</span>
                          <button
                            type="button"
                            className="payment-download-btn"
                            disabled={downloadingId === item.productId}
                            onClick={() => void downloadItem(item)}
                          >
                            {downloadingId === item.productId ? (
                              <LoaderCircle className="ai-spinner" size={14} />
                            ) : (
                              <ArrowDownToLine size={14} />
                            )}
                            <span>Download</span>
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="payment-receipt-totals">
                <div className="payment-total-row">
                  <span>Subtotal</span>
                  <span>{formatCurrency(order.subtotal, order.currency)}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="payment-total-row payment-discount-row">
                    <span>Discount {order.couponCode ? `(${order.couponCode})` : ""}</span>
                    <span>-{formatCurrency(order.discountAmount, order.currency)}</span>
                  </div>
                )}
                <div className="payment-total-row payment-grand-total">
                  <span>Total paid</span>
                  <span>{formatCurrency(order.totalAmount, order.currency)}</span>
                </div>
              </div>
            </div>
          )}

          <div className="payment-success-actions">
            {displayError && sessionId && (
              <button
                type="button"
                className="button button-outline"
                disabled={verifying}
                onClick={() => void verifyPayment()}
              >
                {verifying ? <LoaderCircle className="ai-spinner" size={15} /> : <RefreshCw size={15} />}
                Retry verification
              </button>
            )}
            <Link className="button button-primary" href="/dashboard/purchases">
              View my purchases <ArrowUpRight size={15} />
            </Link>
            <Link className="button button-outline" href="/explore">
              Explore more tools
            </Link>
          </div>

          <div className="payment-success-trust">
            <ShieldCheck size={15} />
            <span>Lifetime access in your dashboard · Secure signed downloads</span>
          </div>

          <Link href="/" className="quiet-back-link">
            <ArrowLeft size={13} /> Back to Nextmart
          </Link>
        </div>
      </section>
    );
  }

  // Failed / Cancelled outcomes
  const result = outcomes[kind];
  const Icon = result.icon;
  return (
    <div className={`payment-result payment-${kind}`}>
      <span className="payment-result-icon">
        <Icon size={28} />
      </span>
      <div className="eyebrow">
        <span className="eyebrow-dot" /> {kind === "failed" ? "PAYMENT NOT COMPLETE" : "CHECKOUT PAUSED"}
      </div>
      <h1>{result.title}</h1>
      <p>{result.description}</p>
      <Link className="button button-primary" href={result.href}>
        {result.action} <ArrowUpRight size={15} />
      </Link>
      <Link href="/" className="quiet-back-link">
        <ArrowLeft size={13} /> Back to Nextmart
      </Link>
    </div>
  );
}
