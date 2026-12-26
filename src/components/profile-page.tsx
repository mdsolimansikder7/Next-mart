"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { apiRequest, isRecord } from "@/lib/api";
import { ProfileEditor } from "@/components/profile-editor";
import {
  ArrowUpRight,
  Calendar,
  CircleUserRound,
  Globe,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Mail,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import toast from "react-hot-toast";

type ProfileDetailsData = {
  bio: string;
  website: string;
  role: string;
  createdAt?: string;
  emailVerified: boolean;
};

export function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();
  const [details, setDetails] = useState<ProfileDetailsData | null>(null);

  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (!session) return;
    let active = true;
    void apiRequest<unknown>("/api/users/profile")
      .then((res) => {
        if (!active) return;
        const raw = isRecord(res) && isRecord(res.data) ? res.data : res;
        if (!isRecord(raw)) return;
        const verification = isRecord(raw.verification) ? raw.verification : null;
        setDetails({
          bio: typeof raw.bio === "string" ? raw.bio : "",
          website: typeof raw.website === "string" ? raw.website : "",
          role: typeof raw.role === "string" ? raw.role : "buyer",
          createdAt: typeof raw.createdAt === "string" ? raw.createdAt : undefined,
          emailVerified: Boolean(verification?.emailVerified),
        });
      })
      .catch(() => {
        // Keep session fallback if profile fetch fails
      });
    return () => { active = false; };
  }, [session, reloadTick]);

  async function signOut() {
    const result = await authClient.signOut();
    if (result.error) {
      toast.error(result.error.message || "We couldn't log you out.");
      return;
    }
    toast.success("You’re safely signed out.");
  }

  if (isPending) {
    return (
      <div className="account-state">
        <LoaderCircle className="ai-spinner" size={23} />
        <p>Checking your account…</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="account-state">
        <span className="auth-mark"><CircleUserRound size={20} /></span>
        <div className="eyebrow"><span className="eyebrow-dot" /> YOUR NEXTMART ACCOUNT</div>
        <h1>Your corner starts here.</h1>
        <p>Log in to see your profile, purchases, and creator tools.</p>
        <Link className="button button-primary" href="/login?redirect=/profile">
          Log in <ArrowUpRight size={15} />
        </Link>
      </div>
    );
  }

  const role = details?.role || session.user.role || "buyer";
  const joinedLabel = details?.createdAt
    ? new Date(details.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "Recently joined";
  const initials = session.user.name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "U";

  return (
    <div className="page-container profile-page">
      <div className="profile-header">
        <span className="profile-avatar">
          {session.user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={session.user.image} alt={session.user.name} />
          ) : (
            initials
          )}
        </span>
        <div>
          <div className="profile-eyebrow-row">
            <div className="eyebrow"><span className="eyebrow-dot" /> YOUR PROFILE</div>
            <span className="header-role-pill">{role}</span>
          </div>
          <h1>{session.user.name}</h1>
          <p className="profile-meta-line">
            <span><Mail size={14} /> {session.user.email}</span>
            <span><Calendar size={14} /> Member since {joinedLabel}</span>
            {details?.website && (
              <a href={details.website} target="_blank" rel="noreferrer">
                <Globe size={14} /> {details.website.replace(/^https?:\/\//, "")}
              </a>
            )}
          </p>
        </div>
        <div className="profile-header-actions">
          <Link className="button button-primary" href="/dashboard">
            <LayoutDashboard size={15} /> Dashboard
          </Link>
          <button className="button button-outline" onClick={signOut} type="button">
            <LogOut size={15} /> Log out
          </button>
        </div>
      </div>

      <div className="profile-grid">
        <section className="profile-card">
          <div className="profile-card-head">
            <ShieldCheck size={18} />
            <div>
              <b>Profile information</b>
              <p>Update how your name, avatar, and bio appear across Nextmart.</p>
            </div>
          </div>
          <ProfileEditor
            key={`${session.user.name}-${session.user.image ?? ""}-${details?.bio ?? ""}-${details?.website ?? ""}`}
            name={session.user.name}
            image={session.user.image}
            bio={details?.bio ?? ""}
            website={details?.website ?? ""}
            onSaved={() => setReloadTick((value) => value + 1)}
          />
        </section>

        <aside className="profile-side-links">
          <Link className="profile-quick-card" href="/dashboard">
            <LayoutDashboard size={18} />
            <div>
              <b>Open Dashboard</b>
              <span>View your analytics, activity, and workspace.</span>
            </div>
            <ArrowUpRight size={16} />
          </Link>
          <Link className="profile-quick-card" href={role === "seller" ? "/dashboard/products" : "/dashboard/purchases"}>
            <ShoppingBag size={18} />
            <div>
              <b>{role === "seller" ? "My Products" : "My Purchases"}</b>
              <span>{role === "seller" ? "Manage your digital goods and sales." : "Access your orders and downloads."}</span>
            </div>
            <ArrowUpRight size={16} />
          </Link>
        </aside>
      </div>
    </div>
  );
}
