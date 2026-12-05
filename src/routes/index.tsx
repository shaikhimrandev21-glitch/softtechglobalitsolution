import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from '@tanstack/react-query';
import { publicBlogsQuery } from '@/lib/blog/queries';
import { BlogCard } from '@/components/blog/article';
import { Button } from '@/components/ui/button';
import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight, ArrowUpRight, Award, ChevronDown, Clock, Image as ImageIcon, Mail, MapPin, Menu, Moon, Pause,
  Phone, Play, Quote, Sparkles, Sun, Video, X, CheckCircle2,
} from "lucide-react";
import { CONTACT, IMG, QUOTE_SERVICES, SERVICES, STATS, TESTIMONIALS, WHY } from "@/lib/site-data";
import { applyTheme, isDarkMode } from "@/lib/theme";

const SITE_URL = import.meta.env['VITE_SITE_URL'] || "https://drkapilkhandelwal.com";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(publicBlogsQuery('', '', 0, 3)),
  head: () => ({
    meta: [
      { title: "SoftTech Global IT Solutions — Web Design & Digital Marketing, Mumbra" },
      { name: "description", content: "Creative web design, SEO, social media and PPC agency in Mumbra, Thane with 16+ years of experience." },
      { property: "og:title", content: "SoftTech Global IT Solutions | Web Design & Digital Marketing" },
      { property: "og:description", content: "Creative web design, SEO, social media and PPC solutions for businesses in Mumbra, Thane and beyond." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: `${SITE_URL}/` },
      { property: "og:site_name", content: "SoftTech Global IT Solutions" },
      { property: "og:image", content: `${SITE_URL}/img/carousel-1.jpg` },
      { property: "og:image:alt", content: "Creative digital solutions for business growth by SoftTech Global IT Solutions" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "SoftTech Global IT Solutions | Web Design & Digital Marketing" },
      { name: "twitter:description", content: "Creative web design, SEO, social media and PPC solutions for businesses in Mumbra, Thane and beyond." },
      { name: "twitter:image", content: `${SITE_URL}/img/carousel-1.jpg` },
      { name: "twitter:image:alt", content: "Creative digital solutions for business growth by SoftTech Global IT Solutions" },
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}/` }],
  }),
  component: Index,
});

const NAV = [
  ["About", "#about"], ["Services", "#services"], ["Why Us", "#why"], ["Clients", "#testimonials"], ["Blog", "#blog"], ["Contact", "#contact"],
] as const;

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(".reveal");
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function Counter({ to, suffix }: { to: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const p = Math.min(1, (t - start) / 1600);
        setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{n}{suffix}</span>;
}

function SectionHead({ eyebrow, title, center = true }: { eyebrow: string; title: string; center?: boolean }) {
  return (
    <div className={`reveal mb-14 max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-primary">
        <Sparkles className="h-3.5 w-3.5" /> {eyebrow}
      </span>
      <h2 className="mt-5 text-4xl font-bold leading-tight md:text-5xl">{title}</h2>
    </div>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(isDarkMode());
  }, []);
  const toggle = () => {
    const next = !isDarkMode();
    applyTheme(next ? "dark" : "light");
    setDark(next);
  };
  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="relative rounded-full border border-border bg-card/60 p-2.5 text-foreground transition-colors hover:border-primary/50 hover:text-primary"
    >
      <Sun className="h-5 w-5 transition-all duration-300 dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute inset-0 m-auto h-5 w-5 rotate-90 scale-0 transition-all duration-300 dark:rotate-0 dark:scale-100" />
    </button>
  );
}

function Header() {
  const [open, setOpen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [mobileMediaOpen, setMobileMediaOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const mediaMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!mediaOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (mediaMenuRef.current && !mediaMenuRef.current.contains(event.target as Node)) {
        setMediaOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMediaOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mediaOpen]);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${scrolled ? "glass py-3" : "py-5"}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5">
        <a href="#top" className="flex items-center gap-3">
          <img src="/logo.png" alt="SoftTech Global IT Solutions logo" className="h-10 w-auto rounded-lg bg-card p-1 shadow-[var(--shadow-soft)]" />
        </a>
        <nav className="hidden items-center gap-8 lg:flex">
          {NAV.map(([l, h]) => (
            <div key={h} className="contents">
              <a href={h} className="group relative text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                {l}
                <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-brand transition-all duration-300 group-hover:w-full" />
              </a>
              {l === "Blog" && (
                <div ref={mediaMenuRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={mediaOpen}
                    aria-haspopup="menu"
                    onClick={() => setMediaOpen((prev) => !prev)}
                    className="group relative inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Media
                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${mediaOpen ? "rotate-180" : ""}`} />
                    <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-brand transition-all duration-300 group-hover:w-full" />
                  </button>
                  {mediaOpen && (
                    <div
                      role="menu"
                      className="glass absolute left-0 top-full mt-3 w-44 overflow-hidden rounded-2xl border border-border bg-card/95 p-1.5 shadow-glow backdrop-blur-xl"
                    >
                      <Link
                        to="/media/photos"
                        role="menuitem"
                        onClick={() => setMediaOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary hover:text-primary"
                      >
                        <ImageIcon className="h-4 w-4 text-primary" />
                        Photo
                      </Link>
                      <Link
                        to="/media/videos"
                        role="menuitem"
                        onClick={() => setMediaOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary hover:text-primary"
                      >
                        <Video className="h-4 w-4 text-primary" />
                        Video
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <button aria-label="Menu" onClick={() => setOpen(!open)} className="rounded-lg p-2 lg:hidden">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="glass mx-5 mt-3 flex flex-col rounded-2xl p-4 lg:hidden">
          {NAV.map(([l, h]) => (
            <div key={h} className="contents">
              <a href={h} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 font-medium hover:bg-secondary">{l}</a>
              {l === "Blog" && (
                <div>
                  <button
                    type="button"
                    aria-expanded={mobileMediaOpen}
                    onClick={() => setMobileMediaOpen((prev) => !prev)}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-left font-medium hover:bg-secondary"
                  >
                    <span>Media</span>
                    <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${mobileMediaOpen ? "rotate-180" : ""}`} />
                  </button>
                  {mobileMediaOpen && (
                    <div className="ml-3 flex flex-col border-l border-border pl-3">
                      <Link
                        to="/media/photos"
                        onClick={() => {
                          setMobileMediaOpen(false);
                          setOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
                      >
                        <ImageIcon className="h-4 w-4 text-primary" />
                        Photo
                      </Link>
                      <Link
                        to="/media/videos"
                        onClick={() => {
                          setMobileMediaOpen(false);
                          setOpen(false);
                        }}
                        className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
                      >
                        <Video className="h-4 w-4 text-primary" />
                        Video
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </nav>
      )}
    </header>
  );
}

function Hero() {
  return (
    <section id="top" className="relative overflow-hidden pb-24 pt-36 md:pt-44">
      <div className="grid-bg absolute inset-0" />
      <div className="animate-blob absolute -left-32 top-10 h-96 w-96 rounded-full bg-primary/25 blur-3xl" />
      <div className="animate-blob absolute -right-20 top-40 h-[28rem] w-[28rem] rounded-full bg-accent/25 blur-3xl [animation-delay:-5s]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <span className="reveal inline-flex items-center gap-2 rounded-full glass px-4 py-2 text-sm text-muted-foreground">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" /> Creative & Innovative · Mumbra, Thane
          </span>
          <h1 className="reveal mt-6 text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl">
            Creative & Innovative <span className="text-gradient">Digital Solutions</span> that grow your business
          </h1>
          <p className="reveal mt-6 max-w-xl text-lg text-muted-foreground">
            Web design & digital marketing agency with 16+ years of experience — websites, SEO, social media and paid ads built to drive real results.
          </p>
          <div className="reveal mt-9 flex flex-wrap gap-4">
            <a href="#quote" className="group inline-flex items-center gap-2 rounded-full bg-brand px-7 py-4 font-semibold text-primary-foreground shadow-glow transition-transform hover:scale-105">
              Contact Us <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </a>
            <a href={CONTACT.phoneHref} className="inline-flex items-center gap-2 rounded-full glass px-7 py-4 font-semibold transition-colors hover:border-primary/50">
              <Phone className="h-5 w-5 text-primary" /> {CONTACT.phone}
            </a>
          </div>
        </div>
        <div className="reveal relative">
          <div className="absolute -inset-4 animate-spin-slow rounded-[2.5rem] bg-brand opacity-40 blur-2xl" />
          <div className="relative overflow-hidden rounded-[2rem] border border-border">
            <img src={IMG("img/carousel-1.jpg")} alt="Digital solutions team at work" fetchPriority="high" className="aspect-[4/3] w-full object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-background/80 via-transparent" />
          </div>
          <div className="animate-float glass absolute -bottom-6 -left-6 flex items-center gap-3 rounded-2xl px-5 py-4 shadow-glow">
            <div className="rounded-xl bg-brand p-2.5 text-primary-foreground"><Award className="h-6 w-6" /></div>
            <div><p className="font-display text-xl font-bold">16+ Years</p><p className="text-xs text-muted-foreground">of experience</p></div>
          </div>
        </div>
      </div>
      <div className="relative mx-auto mt-24 grid max-w-7xl grid-cols-2 gap-4 px-5 md:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="reveal glass rounded-2xl p-6 text-center transition-transform hover:-translate-y-1">
            <p className="text-gradient font-display text-5xl font-bold"><Counter to={s.value} suffix={s.suffix} /></p>
            <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="py-24">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHead eyebrow="About Us" title="Meet the Founders" />
        <div className="space-y-16">
          <article className="reveal grid items-center gap-10 md:grid-cols-2 md:gap-16">
            <img src="/img/mazhar-shaikh.png" alt="Mazhar Shaikh, Founder of SoftTech Global IT Solutions" loading="lazy" className="founder-photo reveal mx-auto block h-auto w-full object-contain object-center" />
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-primary">Founder</p>
              <h3 className="mt-3 text-3xl font-bold md:text-4xl">Mazhar Shaikh</h3>
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground">With 20+ years of experience in the IT and digital industry, Mazhar leads SoftTech Global’s vision and business strategy. He works with clients across India and international markets, building strong business partnerships and guiding teams to deliver practical digital solutions. His focus is on understanding each company’s goals and creating lasting opportunities for growth.</p>
              <ul className="mt-6 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
                <li className="rounded-xl border border-border bg-card/60 p-4"><strong className="block text-foreground">20+ years</strong>Industry experience</li>
                <li className="rounded-xl border border-border bg-card/60 p-4"><strong className="block text-foreground">International reach</strong>Client and business partnerships</li>
                <li className="rounded-xl border border-border bg-card/60 p-4"><strong className="block text-foreground">Business strategy</strong>Digital planning built around client goals</li>
                <li className="rounded-xl border border-border bg-card/60 p-4"><strong className="block text-foreground">Long-term growth</strong>Focused on enduring client relationships</li>
              </ul>
            </div>
          </article>
          <article className="reveal grid items-center gap-10 md:grid-cols-2 md:gap-16">
            <div className="md:order-1">
              <p className="text-sm font-semibold uppercase tracking-widest text-primary">Co-Founder</p>
              <h3 className="mt-3 text-3xl font-bold md:text-4xl">Saniya Shaikh</h3>
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground">With 6+ years of experience in digital marketing, Saniya helps businesses grow through thoughtful strategy, consistent execution and close client collaboration. Her expertise includes SEO, social media, content and paid campaigns. She works to turn each client’s goals into clear digital plans, build trusted partnerships and support measurable business growth.</p>
              <ul className="mt-6 grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
                <li className="rounded-xl border border-border bg-card/60 p-4"><strong className="block text-foreground">6+ years</strong>Digital marketing experience</li>
                <li className="rounded-xl border border-border bg-card/60 p-4"><strong className="block text-foreground">Digital expertise</strong>SEO, social media and paid campaigns</li>
                <li className="rounded-xl border border-border bg-card/60 p-4"><strong className="block text-foreground">Business growth</strong>Marketing plans shaped around results</li>
                <li className="rounded-xl border border-border bg-card/60 p-4"><strong className="block text-foreground">Client partnerships</strong>Collaborative, lasting relationships</li>
              </ul>
            </div>
            <img src="/img/saniya-shaikh.jpeg" alt="Saniya Shaikh, Co-Founder of SoftTech Global IT Solutions" loading="lazy" className="founder-photo founder-photo--saniya reveal mx-auto block h-auto w-full object-contain object-center md:order-2" />
          </article>
        </div>
      </div>
    </section>
  );
}

function LocationMap() {
  return (
    <section aria-labelledby="location-heading" className="border-t border-border py-20">
      <div className="mx-auto max-w-7xl px-5">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <div><p className="text-sm font-semibold uppercase tracking-widest text-primary">Visit Us</p><h2 id="location-heading" className="mt-2 text-3xl font-bold md:text-4xl">Find SoftTech Global</h2><p className="mt-3 max-w-2xl text-muted-foreground">{CONTACT.address}</p></div>
        </div>
        <a href={CONTACT.map} target="_blank" rel="noopener noreferrer" aria-label="Open directions to SoftTech Global in Google Maps" className="block overflow-hidden rounded-3xl border border-border bg-card shadow-[var(--shadow-soft)]">
          <iframe title="Map showing SoftTech Global IT Solutions in Mumbra, Thane" src="https://www.google.com/maps?q=19.1618209%2C73.0264148&z=15&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="pointer-events-none h-[360px] w-full md:h-[460px]" />
        </a>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section id="services" className="relative py-24">
      <div className="absolute inset-x-0 top-0 h-px bg-brand opacity-40" />
      <div className="mx-auto max-w-7xl px-5">
        <SectionHead eyebrow="Our Services" title="Custom IT Solutions for Your Successful Business" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map(({ icon: Icon, title, text }, i) => (
            <article key={title} style={{ transitionDelay: `${(i % 3) * 90}ms` }}
              className="reveal group relative overflow-hidden rounded-2xl border border-border bg-card p-7 transition-all duration-500 hover:-translate-y-2 hover:border-primary/40 hover:shadow-glow">
              <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-brand opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-30" />
              <div className="relative inline-flex rounded-xl bg-secondary p-3 text-primary transition-colors duration-300 group-hover:bg-brand group-hover:text-primary-foreground">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="relative mt-5 text-xl font-bold">{title}</h3>
              <p className="relative mt-3 text-sm leading-relaxed text-muted-foreground">{text}</p>
            </article>
          ))}
        </div>
        <div className="reveal mt-14 flex flex-col items-center justify-between gap-6 rounded-3xl bg-brand p-10 text-primary-foreground md:flex-row">
          <div>
            <h3 className="text-3xl font-bold">Talk to Our Team</h3>
            <p className="mt-2 opacity-80">Get a customized solution tailored to your needs. Contact our team today.</p>
          </div>
          <a href={CONTACT.phoneHref} className="inline-flex shrink-0 items-center gap-3 rounded-full bg-background px-7 py-4 font-display text-xl font-bold text-foreground transition-transform hover:scale-105">
            <Phone className="h-5 w-5 text-primary" /> {CONTACT.phone}
          </a>
        </div>
      </div>
    </section>
  );
}

function Why() {
  const mid = Math.ceil(WHY.length / 2);
  return (
    <section id="why" className="py-24">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHead eyebrow="Why Choose Us" title="We Are Here to Grow Your Business Exponentially" />
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.1fr_1fr]">
          <div className="space-y-8">{WHY.slice(0, mid).map((w) => <WhyItem key={w.title} {...w} />)}</div>
          <div className="reveal relative">
            <div className="absolute inset-6 rounded-full bg-brand opacity-30 blur-3xl" />
            <img src={IMG("img/feature.jpg")} alt="Our team" loading="lazy" className="relative aspect-square w-full rounded-[2rem] object-cover" />
          </div>
          <div className="space-y-8">{WHY.slice(mid).map((w) => <WhyItem key={w.title} {...w} />)}</div>
        </div>
      </div>
    </section>
  );
}
function WhyItem({ title, text }: { title: string; text: string }) {
  return (
    <div className="reveal glass rounded-2xl p-6 transition-transform hover:-translate-y-1">
      <CheckCircle2 className="h-7 w-7 text-primary" />
      <h3 className="mt-4 text-xl font-bold">{title}</h3>
      <p className="mt-2 text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

function QuoteSection() {
  const [sent, setSent] = useState(false);
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const msg = `Hello SoftTech, I'm interested in your services.\nName: ${String(f.get("name") ?? "")}\nEmail: ${String(f.get("email") ?? "")}\nService: ${String(f.get("service") ?? "")}\n${String(f.get("message") ?? "")}`;
    window.open(`${CONTACT.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
    setSent(true);
  };
  const field = "w-full rounded-xl border border-input bg-background/60 px-4 py-3.5 outline-hidden transition focus:border-primary focus:ring-3 focus:ring-primary/20";
  return (
    <section id="quote" className="relative overflow-hidden py-24">
      <div className="animate-blob absolute left-1/3 top-0 h-96 w-96 rounded-full bg-accent/20 blur-3xl" />
      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 lg:grid-cols-2">
        <div>
          <SectionHead eyebrow="Contact Us" title="Tell Us About Your Project" center={false} />
          <div className="reveal flex flex-wrap gap-6">
            <span className="flex items-center gap-2 font-semibold"><Clock className="h-5 w-5 text-primary" /> Reply within 24 hours</span>
          </div>
          <p className="reveal mt-6 text-muted-foreground">Unlock creative and innovative digital solutions for your business. From website development and SEO to social media, PPC, and IT services, we provide tailored strategies that drive results. Contact us now for a customized quote and take your brand to the next level with expert-driven solutions.</p>
          <div className="reveal mt-8 flex items-center gap-4 rounded-2xl border border-border bg-card p-5">
            <div className="rounded-xl bg-brand p-3 text-primary-foreground"><Phone className="h-6 w-6" /></div>
            <div><p className="text-sm text-muted-foreground">Call to ask any question</p><a href={CONTACT.phoneHref} className="font-display text-2xl font-bold">{CONTACT.phone}</a></div>
          </div>
        </div>
        <form onSubmit={submit} className="reveal glass space-y-4 rounded-3xl p-8 shadow-glow">
          <input name="name" required placeholder="Your Name" aria-label="Your Name" className={field} />
          <input name="email" type="email" required placeholder="Your Email" aria-label="Your Email" className={field} />
          <select name="service" required defaultValue="" aria-label="Service" className={field}>
            <option value="" disabled>Select A Service</option>
            {QUOTE_SERVICES.map((s) => <option key={s}>{s}</option>)}
          </select>
          <textarea name="message" rows={4} placeholder="Tell us about your project" aria-label="Message" className={field} />
          <button className="group flex w-full items-center justify-center gap-2 rounded-xl bg-brand py-4 font-semibold text-primary-foreground transition-transform hover:scale-[1.02]">
            Submit <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </button>
          {sent && <p className="text-center text-sm text-primary">Thanks! Your request opened in WhatsApp — just hit send.</p>}
        </form>
      </div>
    </section>
  );
}

function Testimonials() {
  const [paused, setPaused] = useState(false);
  const rows = [TESTIMONIALS.slice(0, 10), TESTIMONIALS.slice(10)];
  return (
    <section id="testimonials" className="overflow-hidden py-24">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHead eyebrow="Testimonial" title="What Our Clients Say About Our Digital Services" />
        <div className="-mt-8 mb-8 flex justify-center">
          <button onClick={() => setPaused(!paused)} className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm text-muted-foreground hover:text-foreground">
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />} {paused ? "Play" : "Pause"} reviews
          </button>
        </div>
      </div>
      <div className="space-y-6 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        {rows.map((row, ri) => (
          <div key={ri} className="flex w-max animate-marquee gap-6"
            style={{ animationPlayState: paused ? "paused" : undefined, animationDirection: ri ? "reverse" : "normal" }}>
            {[...row, ...row].map(([name, text], i) => (
              <figure key={i} className="w-96 shrink-0 rounded-2xl border border-border bg-card p-6">
                <Quote className="h-7 w-7 text-accent" />
                <blockquote className="mt-3 text-sm leading-relaxed text-muted-foreground">{text}</blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand font-bold text-primary-foreground">{name.replace("Dr. ", "").charAt(0)}</span>
                  <span className="font-semibold">{name}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

function Blog() {
  const { data } = useSuspenseQuery(publicBlogsQuery('', '', 0, 3));
  return (
    <section id="blog" className="py-24">
      <div className="mx-auto max-w-7xl px-5">
        <SectionHead eyebrow="Latest Blog" title="Read The Latest Articles from Our Blog Post" />
        <div className="grid gap-6 md:grid-cols-3">
          {data.blogs.map(blog => <BlogCard key={blog.id} blog={blog} />)}
        </div>
        {!data.blogs.length && <p className="text-center text-muted-foreground">New articles are coming soon.</p>}
        <div className="mt-8 flex justify-center"><Button variant="outline" asChild><Link to="/articles">All articles<ArrowRight /></Link></Button></div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer id="contact" className="relative border-t border-border bg-card/50 pt-20">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 pb-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <img src="/logo.png" alt="SoftTech Global IT Solutions logo" loading="lazy" className="h-12 w-auto rounded-lg bg-card p-1 shadow-[var(--shadow-soft)]" />
          <p className="mt-5 text-sm text-muted-foreground">SoftTech Global IT Solutions offers a wide range of customized IT services, specializing in professional designs, digital solutions, and innovative strategies to help businesses succeed in the digital landscape.</p>
        </div>
        <div>
          <h4 className="text-lg font-bold">Get In Touch</h4>
          <ul className="mt-5 space-y-4 text-sm text-muted-foreground">
            <li><a href={CONTACT.map} target="_blank" rel="noopener" className="flex gap-3 hover:text-foreground"><MapPin className="h-5 w-5 shrink-0 text-primary" />{CONTACT.address}</a></li>
            <li><a href={CONTACT.phoneHref} className="flex gap-3 hover:text-foreground"><Phone className="h-5 w-5 shrink-0 text-primary" />{CONTACT.phone}</a></li>
            <li><a href={`mailto:${CONTACT.email}`} className="flex min-w-0 gap-3 hover:text-foreground"><Mail className="h-5 w-5 shrink-0 text-primary" /><span className="break-all">{CONTACT.email}</span></a></li>
          </ul>
        </div>
        <div>
          <h4 className="text-lg font-bold">Quick Links</h4>
          <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
            {NAV.map(([l, h]) => <li key={h}><a href={h} className="transition-colors hover:text-primary">{l}</a></li>)}
          </ul>
        </div>
        <div>
          <h4 className="text-lg font-bold">Services</h4>
          <ul className="mt-5 space-y-3 text-sm text-muted-foreground">
            {QUOTE_SERVICES.map((s) => <li key={s}><a href="#services" className="transition-colors hover:text-primary">{s}</a></li>)}
          </ul>
        </div>
      </div>
      <div className="border-t border-border py-6 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} SoftTech Global IT Solutions. All Rights Reserved.
      </div>
    </footer>
  );
}

function FloatingActions() {
  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-3">
      <a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="inline-flex size-16 items-center justify-center rounded-full transition-transform hover:scale-110"><img src="/img/whatsapp-logo.png" alt="WhatsApp" className="size-14 rounded-xl object-cover shadow-lg" /></a>
      <a href={CONTACT.phoneHref} aria-label="Call Us" className="rounded-full bg-brand p-4 text-primary-foreground shadow-glow transition-transform hover:scale-110"><Phone className="h-6 w-6" /></a>
    </div>
  );
}

function Index() {
  useReveal();
  return (
    <div className="overflow-x-hidden">
      <Header />
      <main>
        <Hero /><About /><Services /><Why /><QuoteSection /><Testimonials /><Blog /><LocationMap />
      </main>
      <Footer />
      <FloatingActions />
    </div>
  );
}
