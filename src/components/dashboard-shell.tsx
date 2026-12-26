"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgeDollarSign,
  BarChart3,
  Boxes,
  CreditCard,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  PackagePlus,
  ShoppingBag,
  UserCircle2,
  Users,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { Logo } from "@/components/logo";
import { authClient } from "@/lib/auth-client";

type Role = "buyer" | "seller" | "admin";

const navigation: Record<Role, { label: string; href: string; icon: typeof LayoutDashboard }[]> = {
  buyer: [
    { label: "Overview", href: "/dashboard/buyer", icon: LayoutDashboard },
    { label: "My purchases", href: "/dashboard/buyer/purchases", icon: ShoppingBag },
    { label: "My reviews", href: "/dashboard/buyer/reviews", icon: MessageSquareText },
    { label: "Profile", href: "/dashboard/buyer/profile", icon: UserCircle2 },
  ],
  seller: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
    { label: "My products", href: "/dashboard/seller/products", icon: Boxes },
    { label: "Add a product", href: "/dashboard/seller/products/add", icon: PackagePlus },
    { label: "Sales", href: "/dashboard/seller/sales", icon: BarChart3 },
    { label: "Earnings", href: "/dashboard/seller/earnings", icon: BadgeDollarSign },
    { label: "Reviews", href: "/dashboard/seller/reviews", icon: MessageSquareText },
    { label: "Profile", href: "/dashboard/seller/profile", icon: UserCircle2 },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Seller applications", href: "/dashboard/admin/sellers", icon: FileCheck2 },
    { label: "Products", href: "/dashboard/admin/products", icon: Boxes },
    { label: "Orders", href: "/dashboard/admin/orders", icon: ShoppingBag },
    { label: "Payments", href: "/dashboard/admin/payments", icon: CreditCard },
    { label: "Reviews", href: "/dashboard/admin/reviews", icon: MessageSquareText },
    { label: "Profile", href: "/dashboard/admin/profile", icon: UserCircle2 },
  ],
};

function getRole(user: object): Role {
  if (!("role" in user)) return "buyer";
  const role = user.role;
  return role === "seller" || role === "admin" ? role : "buyer";
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isPending && !session) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isPending, pathname, router, session]);

  async function logout() {
    const result = await authClient.signOut();
    if (result.error) {
      toast.error(result.error.message || "We couldn't log you out.");
      return;
    }
    router.replace("/");
  }

  if (isPending || !session) {
    return (
      <div className="dashboard-loading">
        <span className="dashboard-spinner" />
        <p>{isPending ? "Checking your account…" : "Taking you to sign in…"}</p>
      </div>
    );
  }

  const role = getRole(session.user);
  const menu = navigation[role];
  const currentItem = menu
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
  const pageTitle =
    currentItem?.label ||
    pathname.split("/").filter(Boolean).at(-1)?.replaceAll("-", " ") ||
    "Overview";
  const initial = session.user.name.slice(0, 1).toUpperCase();

  return (
    <div className="dashboard-shell">
      {sidebarOpen && (
        <button
          className="dashboard-scrim"
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close dashboard menu"
        />
      )}
      <aside className={`dashboard-sidebar ${sidebarOpen ? "dashboard-sidebar-open" : ""}`}>
        <div className="dashboard-brand">
          <Logo />
          <button type="button" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <Link
          href="/dashboard/profile"
          className="dashboard-workspace"
          onClick={() => setSidebarOpen(false)}
        >
          <span className="workspace-avatar">
            {session.user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={session.user.image} alt={session.user.name} />
            ) : (
              initial
            )}
          </span>
          <div>
            <b>{session.user.name}</b>
            <small>{session.user.email}</small>
          </div>
          <span className={`workspace-role-pill role-${role}`}>{role}</span>
        </Link>

        <div className="dashboard-nav-label">WORKSPACE</div>
        <nav className="dashboard-nav" aria-label="Dashboard navigation">
          {menu.map((item) => {
            const Icon = item.icon;
            const isCurrent = currentItem?.href === item.href;
            return (
              <Link
                className={isCurrent ? "dashboard-nav-link active" : "dashboard-nav-link"}
                href={item.href}
                key={item.href}
                onClick={() => setSidebarOpen(false)}
              >
                <Icon size={17} />
                <span>{item.label}</span>
                {isCurrent && <i />}
              </Link>
            );
          })}
        </nav>

        <div className="dashboard-sidebar-bottom">
          <Link className="dashboard-nav-link" href="/">
            <ArrowBackIcon />
            <span>Back to marketplace</span>
          </Link>
          <button className="dashboard-nav-link dashboard-logout" type="button" onClick={logout}>
            <LogOut size={17} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <button
            className="dashboard-menu-toggle"
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open dashboard menu"
          >
            <Menu size={19} />
          </button>
          <div className="dashboard-top-title">
            <span>YOUR WORKSPACE</span>
            <b>{pageTitle}</b>
          </div>
          <Link href="/dashboard/profile" className="dashboard-top-profile" aria-label="Manage profile">
            <span className="workspace-avatar">
              {session.user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={session.user.image} alt={session.user.name} />
              ) : (
                initial
              )}
            </span>
            <div>
              <b>{session.user.name}</b>
              <small>{role} account</small>
            </div>
          </Link>
        </header>
        <div className="dashboard-content">{children}</div>
      </div>
    </div>
  );
}

function ArrowBackIcon() {
  return (
    <svg
      aria-hidden="true"
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  );
}
