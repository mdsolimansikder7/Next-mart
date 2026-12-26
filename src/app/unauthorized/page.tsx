import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="account-state">
      <span className="auth-mark"><ShieldAlert size={20} /></span>
      <div className="eyebrow"><span className="eyebrow-dot" /> THIS CORNER ISN&apos;T YOURS YET</div>
      <h1>You don’t have access.</h1>
      <p>You may need to sign in with a different account or ask the shop owner for permission.</p>
      <Link className="button button-primary" href="/login">Log in <ArrowUpRight size={15} /></Link>
      <Link className="quiet-back-link" href="/"><ArrowLeft size={13} /> Back to Nextmart</Link>
    </div>
  );
}
