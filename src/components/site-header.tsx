"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  ShoppingBag,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { authClient } from "@/lib/auth-client";
import toast from "react-hot-toast";

const links = [
  { label: "Explore", href: "/explore" },
  { label: "Become a seller", href: "/become-a-seller" },
];

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    const storedTheme = window.localStorage.getItem("nextmart-theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const enabled = storedTheme === "dark" || (!storedTheme && prefersDark);
    document.documentElement.classList.toggle("dark", enabled);
  }, []);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    }
    if (profileMenuOpen) {
      document.addEventListener("mousedown", handleOutsideClick);
      return () => document.removeEventListener("mousedown", handleOutsideClick);
    }
  }, [profileMenuOpen]);

  function toggleTheme() {
    const nextDark = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", nextDark);
    window.localStorage.setItem("nextmart-theme", nextDark ? "dark" : "light");
  }

  async function logout() {
    const result = await authClient.signOut();
    if (result.error) {
      toast.error(result.error.message || "We couldn't log you out.");
      return;
    }
    toast.success("You’re safely signed out.");
    setProfileMenuOpen(false);
    setMenuOpen(false);
  }

  const userRole = session?.user.role === "admin" ? "admin" : session?.user.role === "seller" ? "seller" : "buyer";
  const roleDashboardHref = `/dashboard/${userRole}`;
  const initials = session?.user.name
    ? session.user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || "")
        .join("")
    : "U";

  return (
    <header className="site-header">
      <div className="header-inner">
        <Logo />
        <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`} aria-label="Main navigation">
          <Link className="nav-link" href="/" onClick={() => setMenuOpen(false)}>Home</Link>
          {links.map((link) => (
            <Link className="nav-link" href={link.href} key={link.href} onClick={() => setMenuOpen(false)}>
              {link.label}
            </Link>
          ))}
          <div className="mobile-nav-actions">
            {!isPending && session ? (
              <>
                <Link className="button button-outline" href="/profile" onClick={() => setMenuOpen(false)}>Profile</Link>
                <Link className="button button-outline" href={roleDashboardHref} onClick={() => setMenuOpen(false)}>Dashboard</Link>
                <button className="button button-primary" onClick={logout} type="button">Log out <ArrowUpRight size={15} /></button>
              </>
            ) : !isPending ? (
              <>
                <Link className="button button-outline" href="/login" onClick={() => setMenuOpen(false)}>Log in</Link>
                <Link className="button button-primary" href="/register" onClick={() => setMenuOpen(false)}>Get started <ArrowUpRight size={15} /></Link>
              </>
            ) : null}
          </div>
        </nav>
        <div className="header-actions">
          <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label="Toggle dark mode">
            <Moon className="theme-moon" size={18} />
            <Sun className="theme-sun" size={18} />
          </button>
          {!isPending && session ? (
            <div className="header-profile-wrap" ref={profileMenuRef}>
              <button
                type="button"
                className="header-profile-trigger"
                onClick={() => setProfileMenuOpen((open) => !open)}
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
              >
                <span className="header-profile-avatar">
                  {session.user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={session.user.image} alt={session.user.name} />
                  ) : (
                    initials
                  )}
                </span>
                <span className="header-profile-name">{session.user.name.split(" ")[0]}</span>
                <ChevronDown size={15} className={profileMenuOpen ? "chevron-open" : undefined} />
              </button>

              {profileMenuOpen && (
                <div className="header-profile-menu" role="menu">
                  <div className="header-profile-summary">
                    <span className="header-profile-avatar header-profile-avatar-lg">
                      {session.user.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={session.user.image} alt={session.user.name} />
                      ) : (
                        initials
                      )}
                    </span>
                    <div className="header-profile-meta">
                      <strong>{session.user.name}</strong>
                      <span>{session.user.email}</span>
                      <span className="header-role-pill">{session.user.role || "buyer"}</span>
                    </div>
                  </div>
                  <div className="header-profile-links">
                    <Link href="/profile" role="menuitem" onClick={() => setProfileMenuOpen(false)}>
                      <UserRound size={15} /> My Profile
                    </Link>
                    <Link href={roleDashboardHref} role="menuitem" onClick={() => setProfileMenuOpen(false)}>
                      <LayoutDashboard size={15} /> Dashboard
                    </Link>
                    <Link
                      href={userRole === "admin" ? "/dashboard/admin/sellers" : userRole === "seller" ? "/dashboard/seller/products" : "/dashboard/buyer/purchases"}
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                    >
                      <ShoppingBag size={15} /> {userRole === "admin" ? "Applications" : userRole === "seller" ? "My Products" : "My Purchases"}
                    </Link>
                  </div>
                  <div className="header-profile-footer">
                    <button type="button" role="menuitem" onClick={logout}>
                      <LogOut size={15} /> Log out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : !isPending ? (
            <>
              <Link className="nav-login" href="/login">Log in</Link>
              <Link className="button button-primary header-cta" href="/register">Get started <ArrowUpRight size={15} /></Link>
            </>
          ) : null}
          <button
            className="menu-toggle"
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>
    </header>
  );
}
