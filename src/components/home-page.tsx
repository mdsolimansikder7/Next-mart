import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronRight,
  CircleHelp,
  Compass,
  Download,
  HeartHandshake,
  Layers3,
  LockKeyhole,
  MessageCircle,
  Quote,
  Sparkles,
  Star,
  WandSparkles,
} from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { AiFinder } from "@/components/ai-finder";
import { Reveal } from "@/components/reveal";
import { SearchBar } from "@/components/search-bar";
import { categories, creators, products } from "@/lib/catalog";

export type HomeData = {
  featured: typeof products;
  trending: typeof products;
  creators: { name: string; initials: string; role: string; color: string; sales: string }[];
  reviews: { quote: string; name: string; title: string; initials: string; tint: string; rating: string }[];
};

const previewReviews = [
  { quote: "I found a UI kit that made a two-week project feel like a two-day project. And it still feels completely mine.", name: "Alex Morgan", title: "Founder, Form & Function", initials: "AM", tint: "lavender", rating: "5.0" },
  { quote: "This is the first marketplace where the work feels considered. You can tell these aren't just files — they're someone's craft.", name: "Sam Rivera", title: "Independent designer", initials: "SR", tint: "peach", rating: "5.0" },
  { quote: "I made my first sale while I was still finishing my portfolio. Nextmart made getting started feel genuinely simple.", name: "Nina Park", title: "Illustrator & creator", initials: "NP", tint: "mint", rating: "5.0" },
  { quote: "Everything is easy to find, easy to trust, and — most importantly — actually useful. It's become part of my process.", name: "Jordan Lee", title: "Product lead, Moonshot", initials: "JL", tint: "yellow", rating: "5.0" },
];

export function HomePage({ apiConfigured, data, apiError }: { apiConfigured: boolean; data?: HomeData; apiError?: string }) {
  const featuredProducts = apiConfigured ? data?.featured ?? [] : products.slice(0, 6);
  const trendingProducts = apiConfigured ? data?.trending ?? [] : [...products].sort((a, b) => b.sales - a.sales).slice(0, 6);
  const homeCreators = apiConfigured ? data?.creators ?? [] : creators;
  const reviews = apiConfigured ? data?.reviews ?? [] : previewReviews;
  return (
    <>
      <section className="hero-section">
        <div className="hero-orb hero-orb-one" />
        <div className="hero-orb hero-orb-two" />
        <div className="hero-inner page-container">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow"><span className="eyebrow-dot" /> THE CREATIVE MARKETPLACE <span className="eyebrow-star">✳</span></div>
            <h1>Good ideas<br />deserve <span className="headline-accent">good tools.</span></h1>
            <p className="hero-description">The thoughtfully made digital goods that help you go from “what if” to “what’s next.” Made by people who get it.</p>
            <SearchBar />
            <div className="hero-bottom">
              <div className="hero-people" aria-label="Loved by independent creators">
                <span className="person person-a">M</span><span className="person person-b">J</span><span className="person person-c">A</span><span className="person person-d">S</span>
              </div>
              <div><div className="hero-stars"><Star size={13} fill="currentColor" /><Star size={13} fill="currentColor" /><Star size={13} fill="currentColor" /><Star size={13} fill="currentColor" /><Star size={13} fill="currentColor" /> <b>4.9/5</b></div><span className="hero-proof">from 2,400+ happy makers</span></div>
              <span className="hero-divider" />
              <span className="hero-proof"><strong>10k+</strong><br />ideas in motion</span>
            </div>
          </div>
          <div className="hero-visual" aria-label="A preview of creative digital products">
            <div className="hero-visual-backdrop" />
            <div className="hero-sticker sticker-sparkle">✳</div>
            <div className="floating-product float-dashboard">
              <div className="float-window-top"><span /><span /><span /><small>HORIZON UI KIT</small></div>
              <div className="float-dashboard-inner">
                <div className="float-sidebar"><b>h.</b><i /><i /><i /><i /></div>
                <div className="float-content">
                  <div className="float-welcome"><small>MONDAY, JUNE 16</small><b>Your work,<br />in good shape.</b></div>
                  <div className="float-metric-row"><i /><i /></div>
                  <div className="float-graph"><span /><span /><span /><span /><span /><span /><span /><span /></div>
                </div>
              </div>
            </div>
            <div className="floating-product float-book">
              <div className="float-book-content"><small>A FIELD GUIDE TO</small><b>THE QUIET<br />BRAND</b><span>Make room for<br />the real thing.</span><i>✳</i></div>
              <span className="book-shadow" />
            </div>
            <div className="floating-product float-code">
              <div className="code-top"><i /><i /><i /><span>launch.tsx</span></div>
              <div className="code-content"><b>01</b><code><em>export</em> default <strong>async</strong><br />function Launch() &#123;<br />&nbsp;&nbsp;<em>return</em> &lt;YourIdea /&gt;<br />&#125;</code></div>
              <div className="code-bottom"><span>● Ready to ship</span><b>↗</b></div>
            </div>
            <div className="floating-product float-flower">
              <span className="flower-graphic">✿</span><span className="flower-caption">Wild Bloom<br />Illustration Set</span>
            </div>
            <div className="hero-note"><span className="hero-note-icon"><HeartHandshake size={16} /></span><span><b>Made with care</b><small>By independent creators</small></span><BadgeCheck size={17} className="hero-verified" /></div>
            <div className="hero-handwritten">little things.<br />big possibilities <ArrowDownRight size={19} /></div>
          </div>
        </div>
        <div className="hero-bottom-rail page-container"><span>GOOD THINGS FOR</span><b>INDEPENDENT MAKERS</b><i /> <b>SMALL TEAMS</b><i /> <b>BIG THINKERS</b><i /> <b>FIRST-TIME FOUNDERS</b><span className="rail-doodle">↘</span></div>
      </section>

      {apiError && <div className="page-container"><div className="catalog-api-error"><span><BadgeCheck size={17} /></span><div><b>Home content needs a live API connection.</b><span>{apiError}</span></div></div></div>}
      {!apiConfigured && <div className="page-container"><div className="catalog-preview-note">Showing frontend preview content. Connect the marketplace API to load live products, creators, and verified reviews.</div></div>}

      <section className="categories-section section-pad">
        <div className="page-container">
          <Reveal className="section-heading-row">
            <div><div className="eyebrow"><span className="eyebrow-dot" /> A GOOD PLACE TO START</div><h2>Find your kind of <span className="heading-serif">good.</span></h2></div>
            <Link className="text-link" href="/explore">Explore everything <ArrowRight size={16} /></Link>
          </Reveal>
          <div className="category-grid">
            {categories.slice(1).map((category, index) => (
              <Reveal className={`category-card category-${index + 1}`} delay={index * 0.045} key={category.name}>
                <Link href={`/explore?category=${encodeURIComponent(category.name)}`}>
                  <span className="category-symbol">{category.icon}</span>
                  <span className="category-name">{category.name}</span>
                  <span className="category-count">{category.count} thoughtful things</span>
                  <ArrowUpRight size={16} className="category-arrow" />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="products-section section-pad">
        <div className="page-container">
          <Reveal className="section-heading-row">
            <div><div className="eyebrow"><span className="eyebrow-dot" /> THE GOOD STUFF</div><h2>Picked for your <span className="heading-serif">next thing.</span></h2><p className="section-subtitle">A few standouts from our independent creative community.</p></div>
            <Link className="text-link" href="/explore">See all products <ArrowRight size={16} /></Link>
          </Reveal>
          <div className="product-grid">
            {featuredProducts.slice(0, 6).map((product, index) => <Reveal delay={(index % 3) * 0.06} key={product.id}><ProductCard product={product} index={index} /></Reveal>)}
          </div>
          {apiConfigured && featuredProducts.length === 0 && !apiError && <p className="dashboard-chart-empty">No featured products are available yet.</p>}
          <Reveal className="center-link"><Link className="button button-outline" href="/explore">Explore the marketplace <ArrowUpRight size={16} /></Link></Reveal>
        </div>
      </section>

      <section className="products-section section-pad">
        <div className="page-container">
          <Reveal className="section-heading-row">
            <div><div className="eyebrow"><span className="eyebrow-dot" /> MOVING RIGHT NOW</div><h2>Find what’s <span className="heading-serif">trending.</span></h2><p className="section-subtitle">Popular picks from the creative community.</p></div>
            <Link className="text-link" href="/explore?sort=sales">See best sellers <ArrowRight size={16} /></Link>
          </Reveal>
          <div className="product-grid">
            {trendingProducts.slice(0, 6).map((product, index) => <Reveal delay={(index % 3) * 0.06} key={product.id}><ProductCard product={product} index={index} /></Reveal>)}
          </div>
          {apiConfigured && trendingProducts.length === 0 && !apiError && <p className="dashboard-chart-empty">No trending products are available yet.</p>}
        </div>
      </section>

      <AiFinder />

      <section className="creators-section section-pad">
        <div className="page-container">
          <Reveal className="section-heading-row">
            <div><div className="eyebrow eyebrow-light"><span className="eyebrow-dot" /> PEOPLE MAKING GOOD THINGS</div><h2>Meet your new<br /><span className="heading-serif">favorite people.</span></h2></div>
            <p className="creators-intro">Every download has a human behind it. Meet some of the independent makers bringing good ideas into the world.</p>
          </Reveal>
          <div className="creator-grid">
            {homeCreators.map((creator, index) => (
              <Reveal delay={index * 0.07} className={`creator-card creator-${creator.color}`} key={creator.name}>
                <div className="creator-art"><span>{creator.initials}</span><b>✳</b><i /><small>INDEPENDENT<br />SINCE ALWAYS</small></div>
                <div className="creator-info"><div><h3>{creator.name}</h3><span>{creator.role}</span></div><span className="creator-sales">{creator.sales}<small> sales</small></span></div>
                <Link href={`/explore?creator=${encodeURIComponent(creator.name)}`} aria-label={`View products by ${creator.name}`}><ArrowUpRight size={17} /></Link>
              </Reveal>
            ))}
          </div>
          <div className="creator-bottom"><span>Creativity is better when it’s shared.</span><Link href="/become-a-seller">Your work belongs here <ArrowRight size={15} /></Link></div>
        </div>
      </section>

      <section className="how-section section-pad">
        <div className="page-container how-layout">
          <Reveal className="how-intro">
            <div className="eyebrow"><span className="eyebrow-dot" /> A SMALL, GOOD LOOP</div>
            <h2>Make something<br />you <span className="heading-serif">believe in.</span></h2>
            <p>Less hunting, more making. Find exactly what helps you bring the next good thing to life.</p>
            <Link className="text-link" href="/explore">Find your starting point <ArrowRight size={16} /></Link>
            <div className="how-doodle">you’ve got this <span>↗</span></div>
          </Reveal>
          <div className="how-steps">
            <Reveal className="how-step" delay={0.05}><span className="step-number">01</span><span className="step-icon step-violet"><Compass size={21} /></span><div><h3>Find your starting point</h3><p>Browse a thoughtful collection, shaped by people who care about what they make.</p></div><ChevronRight size={18} /></Reveal>
            <Reveal className="how-step" delay={0.12}><span className="step-number">02</span><span className="step-icon step-mint"><Download size={21} /></span><div><h3>Make it your own</h3><p>Get instant access to the files, details, and updates you need to get moving.</p></div><ChevronRight size={18} /></Reveal>
            <Reveal className="how-step" delay={0.19}><span className="step-number">03</span><span className="step-icon step-peach"><WandSparkles size={21} /></span><div><h3>Bring your next idea to life</h3><p>Spend less time starting from scratch, and more time making something only you can.</p></div><ChevronRight size={18} /></Reveal>
          </div>
        </div>
      </section>

      <section className="values-section section-pad">
        <div className="page-container">
          <Reveal className="values-top"><div><div className="eyebrow"><span className="eyebrow-dot" /> WHAT WE BELIEVE</div><h2>Good work should<br />feel <span className="heading-serif">good, too.</span></h2></div><p>We think the internet could use a little more care. So we made a place where creative people can find each other, do their best work, and be paid fairly for it.</p></Reveal>
          <div className="value-grid">
            <Reveal className="value-card"><span className="value-icon value-purple"><Layers3 size={20} /></span><span className="value-index">01 / THOUGHTFUL BY DESIGN</span><h3>Good work,<br />from real people.</h3><p>Handmade digital goods from creators who care about the details as much as you do.</p><span className="value-mark">✳</span></Reveal>
            <Reveal className="value-card" delay={0.08}><span className="value-icon value-green"><LockKeyhole size={20} /></span><span className="value-index">02 / SAFE & SIMPLE</span><h3>Buy with<br />a good feeling.</h3><p>Secure checkout, instant delivery, and straightforward licenses. The boring stuff, handled.</p><span className="value-mark">↗</span></Reveal>
            <Reveal className="value-card" delay={0.16}><span className="value-icon value-orange"><HeartHandshake size={20} /></span><span className="value-index">03 / IN IT TOGETHER</span><h3>Independent<br />means supported.</h3><p>Every purchase goes directly to an independent creator, not an anonymous content farm.</p><span className="value-mark">♡</span></Reveal>
          </div>
        </div>
      </section>

      <section className="reviews-section section-pad" id="reviews">
        <div className="page-container">
          <Reveal className="review-header">
            <div><div className="eyebrow"><span className="eyebrow-dot" /> NOTES FROM THE COMMUNITY</div><h2>Nice things people <span className="heading-serif">said.</span></h2><p>Made with care. Used with love.</p></div>
            <div className="review-score"><div><strong>4.9</strong><span>/ 5</span></div><span className="review-stars"><Star /><Star /><Star /><Star /><Star /></span><small>Loved by 2,400+ makers</small></div>
          </Reveal>
          <div className="review-grid">
            {reviews.map((review, index) => (
              <Reveal className={`review-card review-${review.tint}`} delay={index * 0.065} key={review.name}>
                <div className="review-card-top"><Quote size={21} /><span><Star /><Star /><Star /><Star /><Star /></span></div>
                <blockquote>“{review.quote}”</blockquote>
                <div className="review-author"><span className={`review-avatar avatar-${review.tint}`}>{review.initials}</span><span><b>{review.name}</b><small>{review.title}</small></span><BadgeCheck size={16} /></div>
              </Reveal>
            ))}
          </div>
          <Reveal className="reviews-footnote"><Check size={15} /> Reviews come from verified buyers and real creators.</Reveal>
        </div>
      </section>

      <section className="seller-cta-section">
        <div className="page-container seller-cta">
          <div className="seller-cta-decoration seller-sun">✳</div><div className="seller-cta-decoration seller-star">✦</div><div className="seller-cta-decoration seller-line">〰</div>
          <Reveal className="seller-cta-content">
            <span className="seller-cta-label"><Sparkles size={14} /> FOR PEOPLE WHO MAKE THINGS</span>
            <h2>Your work has<br />a <span>place here.</span></h2>
            <p>Set up your shop in minutes. Share your craft with a community that cares, and earn on your own terms.</p>
            <Link className="button button-white" href="/become-a-seller">Open your shop <ArrowUpRight size={16} /></Link>
            <span className="seller-cta-fine">Free to join. No gatekeeping. Ever.</span>
          </Reveal>
          <div className="seller-art" aria-hidden="true"><div className="seller-art-circle circle-back" /><div className="seller-art-circle circle-mid" /><div className="seller-art-circle circle-front"><span>make<br />good<br /><i>things.</i></span><b>✳</b></div><div className="seller-art-note">your corner<br />of the internet <ArrowDownRight size={17} /></div></div>
        </div>
      </section>

      <section className="faq-strip">
        <div className="page-container faq-strip-inner"><span className="faq-icon"><CircleHelp size={20} /></span><div><b>Got a question? We&apos;ve got you.</b><span>Real humans, thoughtful answers. No bots, no runaround.</span></div><Link href="/contact">Talk to our team <ArrowRight size={16} /></Link><MessageCircle className="faq-watermark" size={94} /></div>
      </section>
    </>
  );
}
