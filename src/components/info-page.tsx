import Link from "next/link";
import { ArrowUpRight, HeartHandshake, Sparkles } from "lucide-react";

type InfoPageProps = {
  kicker: string;
  title: string;
  accent: string;
  description: string;
  sections: { title: string; body: string }[];
  action?: { label: string; href: string };
};

export function InfoPage({ kicker, title, accent, description, sections, action }: InfoPageProps) {
  return (
    <div className="info-page">
      <section className="info-hero">
        <div className="page-container">
          <div className="catalog-breadcrumb"><Link href="/">Home</Link><span> / </span><span>{title}</span></div>
          <div className="eyebrow"><span className="eyebrow-dot" /> {kicker}</div>
          <h1>{title}<br /><span className="heading-serif">{accent}</span></h1>
          <p>{description}</p>
          {action && <Link className="button button-primary" href={action.href}>{action.label} <ArrowUpRight size={16} /></Link>}
        </div>
      </section>
      <section className="page-container info-body">
        {sections.map((section, index) => <article className="info-section" key={section.title}><span>{String(index + 1).padStart(2, "0")}</span><div><h2>{section.title}</h2><p>{section.body}</p></div></article>)}
      </section>
      <section className="info-note page-container"><div><span className="info-note-icon"><HeartHandshake size={20} /></span><div><b>A note from our little corner</b><p>We’re building a thoughtful marketplace alongside the people who use it. If you have a question or an idea, we’d love to hear it.</p></div></div><Link href="/contact">Say hello <ArrowUpRight size={15} /></Link><Sparkles className="info-note-sparkle" size={53} /></section>
    </div>
  );
}
