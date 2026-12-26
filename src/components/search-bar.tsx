"use client";

import { Search, Sparkles } from "lucide-react";

export function SearchBar({ compact = false }: { compact?: boolean }) {
  return (
    <form action="/explore" className={`search-bar ${compact ? "search-compact" : ""}`}>
      <Search className="search-icon" size={19} aria-hidden="true" />
      <input
        aria-label="Search digital products"
        name="search"
        placeholder={compact ? "Search assets..." : "Try “a beautiful portfolio template”"}
        autoComplete="off"
      />
      {!compact && <span className="search-hint"><Sparkles size={14} /> Curated for you</span>}
      <button className="button button-primary search-submit" type="submit">
        <span>{compact ? "Search" : "Find your next idea"}</span>
        <Search size={16} />
      </button>
    </form>
  );
}
