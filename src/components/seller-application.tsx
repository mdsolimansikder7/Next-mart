"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { ArrowUpRight, BadgeCheck, Clock3, LoaderCircle, LockKeyhole, XCircle } from "lucide-react";
import toast from "react-hot-toast";
import { authClient } from "@/lib/auth-client";
import { apiRequest, formatApiError, isRecord } from "@/lib/api";

type AppStatusState = {
  status: "none" | "pending" | "approved" | "rejected";
  storeName?: string;
  rejectionReason?: string;
};

export function SellerApplication() {
  const { data: session, isPending } = authClient.useSession();
  const [appState, setAppState] = useState<AppStatusState>({ status: "none" });
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [reapplying, setReapplying] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!session) return;
    let active = true;
    setCheckingStatus(true);
    void apiRequest<unknown>("/api/buyer/seller-application")
      .then((res) => {
        if (!active) return;
        const payload = isRecord(res) && isRecord(res.data) ? res.data : res;
        const app = isRecord(payload) && isRecord(payload.application) ? payload.application : payload;
        const role = isRecord(payload) && typeof payload.role === "string" ? payload.role : session.user.role;
        if (role === "seller") {
          setAppState({
            status: "approved",
            storeName: isRecord(app) && typeof app.storeName === "string" ? app.storeName : undefined,
          });
          return;
        }
        const status =
          isRecord(app) && (app.status === "pending" || app.status === "approved" || app.status === "rejected")
            ? app.status
            : "none";
        setAppState({
          status,
          storeName: isRecord(app) && typeof app.storeName === "string" ? app.storeName : undefined,
          rejectionReason:
            isRecord(app) && typeof app.rejectionReason === "string" ? app.rejectionReason : undefined,
        });
      })
      .catch(() => {})
      .finally(() => {
        if (active) setCheckingStatus(false);
      });
    return () => {
      active = false;
    };
  }, [session]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setError("");
    const form = new FormData(event.currentTarget);
    if (form.getAll("productTypes").length === 0) {
      setError("Choose at least one type of product you make.");
      return;
    }
    const storeName = String(form.get("displayName") || "").trim();
    setSaving(true);
    try {
      await apiRequest<unknown>("/api/buyer/seller-application", {
        method: "POST",
        body: JSON.stringify({
          storeName,
          portfolioUrl: String(form.get("portfolioUrl") || "").trim(),
          skills: form.getAll("productTypes").map(String),
          bio: String(form.get("about") || "").trim(),
        }),
      });
      setAppState({ status: "pending", storeName });
      setReapplying(false);
      toast.success("Your seller application is on its way.");
    } catch (reason) {
      setError(formatApiError(reason));
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="page-container seller-application-section" id="apply">
      <div className="seller-application-heading">
        <div className="eyebrow">
          <span className="eyebrow-dot" /> YOUR NEXT LITTLE STEP
        </div>
        <h2>
          Make room for <span className="heading-serif">your work.</span>
        </h2>
        <p>Tell us a little about what you make. Applications are reviewed by the Nextmart team.</p>
      </div>
      {isPending || checkingStatus ? (
        <div className="seller-application-state">
          <LoaderCircle className="ai-spinner" size={19} /> Checking your account…
        </div>
      ) : !session ? (
        <div className="seller-application-state">
          <span className="auth-mark">
            <LockKeyhole size={18} />
          </span>
          <div>
            <b>Sign in to apply.</b>
            <p>Your application will be connected to your creator account.</p>
          </div>
          <Link className="button button-primary" href="/login?redirect=%2Fbecome-a-seller">
            Sign in to continue <ArrowUpRight size={14} />
          </Link>
        </div>
      ) : session.user.role === "admin" ? (
        <div className="seller-application-state">
          <span className="auth-mark">
            <BadgeCheck size={19} />
          </span>
          <div>
            <b>Admin account active.</b>
            <p>Review creator applications from your Admin Dashboard.</p>
          </div>
          <Link className="button button-primary" href="/dashboard/admin/sellers">
            Review applications <ArrowUpRight size={14} />
          </Link>
        </div>
      ) : appState.status === "approved" || session.user.role === "seller" ? (
        <div className="seller-application-state application-success">
          <span className="auth-mark">
            <BadgeCheck size={19} />
          </span>
          <div>
            <b>Application Status: Approved</b>
            <p>
              Your creator shop{appState.storeName ? ` (${appState.storeName})` : ""} is active. You can publish and
              manage products from your Seller Dashboard.
            </p>
          </div>
          <Link className="button button-primary" href="/dashboard/seller">
            Open seller dashboard <ArrowUpRight size={14} />
          </Link>
        </div>
      ) : appState.status === "pending" ? (
        <div className="seller-application-state application-success">
          <span className="auth-mark">
            <Clock3 size={19} />
          </span>
          <div>
            <b>Application Status: Pending Review</b>
            <p>
              We’re reviewing your shop application{appState.storeName ? ` for "${appState.storeName}"` : ""}. We’ll
              update your account at {session.user.email} once approved.
            </p>
          </div>
        </div>
      ) : appState.status === "rejected" && !reapplying ? (
        <div className="seller-application-state">
          <span className="auth-mark">
            <XCircle size={19} />
          </span>
          <div>
            <b>Application Status: Rejected</b>
            <p>
              {appState.rejectionReason
                ? `Reason: ${appState.rejectionReason}`
                : "Your previous application was not approved. You can update your details and apply again."}
            </p>
          </div>
          <button className="button button-primary" type="button" onClick={() => setReapplying(true)}>
            Submit new application <ArrowUpRight size={14} />
          </button>
        </div>
      ) : (
        <form className="seller-application-form" onSubmit={submit}>
          <label>
            Shop name
            <input name="displayName" required maxLength={70} placeholder="What should your shop be called?" />
          </label>
          <label>
            Portfolio or website
            <input name="portfolioUrl" type="url" required placeholder="https://your-work.com" />
          </label>
          <fieldset>
            <legend>What do you make?</legend>
            <div className="seller-type-options">
              {["UI Kits", "Website Templates", "Source Code", "Graphics", "E-books", "Presentation Templates"].map(
                (item) => (
                  <label key={item}>
                    <input type="checkbox" name="productTypes" value={item} /> {item}
                  </label>
                ),
              )}
            </div>
          </fieldset>
          <label className="seller-application-full">
            A little about your work
            <textarea
              name="about"
              required
              minLength={40}
              maxLength={1000}
              placeholder="What do you make, and who is it for?"
            />
          </label>
          {error && (
            <p className="editor-error seller-application-full" role="alert">
              {error}
            </p>
          )}
          <div className="seller-application-footer">
            <span>Your information is only used to review your application.</span>
            <button className="button button-primary" type="submit" disabled={saving}>
              {saving ? (
                <LoaderCircle className="ai-spinner" size={15} />
              ) : (
                <>
                  Send application <ArrowUpRight size={15} />
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
