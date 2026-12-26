import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Logo inverse />
          <p>A little more room for good ideas.<br />Made for makers, by makers.</p>
          <div className="social-links">
            <a href="https://x.com/" target="_blank" rel="noreferrer" aria-label="X (formerly Twitter)">
              <svg aria-hidden="true" width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">ig</a>
            <a href="https://www.linkedin.com/" target="_blank" rel="noreferrer" aria-label="LinkedIn">in</a>
            <a href="https://dribbble.com/" target="_blank" rel="noreferrer" aria-label="Dribbble">dr</a>
          </div>
        </div>
        <div className="footer-column">
          <h3>Discover</h3>
          <Link href="/explore">Explore products</Link>
          <Link href="/explore?category=UI+Kits">UI kits</Link>
          <Link href="/explore?category=Website+Templates">Website templates</Link>
          <Link href="/explore?category=Graphics">Graphics</Link>
        </div>
        <div className="footer-column">
          <h3>Nextmart</h3>
          <Link href="/about">Our story</Link>
          <Link href="/become-a-seller">Become a seller</Link>
          <Link href="/contact">Contact us</Link>
          <Link href="/#reviews">Community</Link>
        </div>
        <div className="footer-column footer-contact">
          <h3>Say hello</h3>
          <a href="mailto:hello@nextmart.studio">hello@nextmart.studio <ArrowUpRight size={14} /></a>
          <span>Independent by nature.<br />Together by design.</span>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Nextmart Studio. Made for the makers.</span>
        <div>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </div>
      </div>
    </footer>
  );
}
