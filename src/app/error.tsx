"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw } from "lucide-react";

export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="account-state">
      <div className="eyebrow"><span className="eyebrow-dot" /> A SMALL DETOUR</div>
      <h1>We hit a little snag.</h1>
      <p>Something unexpected happened. Your work is still safe — give it another try.</p>
      <button className="button button-primary" type="button" onClick={() => retry()}><RefreshCw size={15} /> Try again</button>
      <Link className="quiet-back-link" href="/">Back to Nextmart</Link>
    </div>
  );
}
