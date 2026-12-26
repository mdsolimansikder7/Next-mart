import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="account-state">
      <span className="not-found-number">404</span>
      <div className="eyebrow"><span className="eyebrow-dot" /> LOOKS LIKE A WRONG TURN</div>
      <h1>Nothing to see here.</h1>
      <p>The page you’re looking for may have moved on to its next big idea.</p>
      <Link className="button button-primary" href="/explore">Find something good <ArrowUpRight size={15} /></Link>
      <Link className="quiet-back-link" href="/"><ArrowLeft size={13} /> Back home</Link>
    </div>
  );
}
