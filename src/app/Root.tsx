import { Outlet, useLocation } from "react-router";
import { useEffect } from "react";
import Nav from "../components/Nav";
import Footer from "../components/Footer";

const PAGE_META: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Past Forward Indy | VHS, Hi8, MiniDV & DVD to Digital in Indianapolis",
    description:
      "Past Forward Indy converts VHS, Hi8, MiniDV, camcorder tapes, and DVDs to digital files with free local pickup and return in the Indianapolis area.",
  },
  "/services": {
    title: "Services & Pricing | VHS, Hi8 & DVD to Digital | Past Forward Indy",
    description:
      "Simple, honest pricing for tape and DVD conversion. VHS from $18, DVDs from $13, delivered on a USB drive or DVD. Serving Indianapolis and nearby suburbs.",
  },
  "/process": {
    title: "How It Works | Free Pickup & Return | Past Forward Indy",
    description:
      "Five simple steps: place an order, free pickup, digitizing, delivery of your files, and return of every original tape. Personal local service in Indianapolis.",
  },
  "/faqs": {
    title: "FAQs | Home Video Digitizing Questions | Past Forward Indy",
    description:
      "Answers about turnaround time, accepted tape formats, pickup, file delivery, privacy, and payment for home video digitizing in Indianapolis.",
  },
  "/about": {
    title: "About Megan | Past Forward Indy",
    description:
      "Meet Megan, a Purdue student who started Past Forward Indy to help families around Indianapolis bring old home videos back to life.",
  },
  "/contact": {
    title: "Start Your Order | Contact Past Forward Indy",
    description:
      "Request free pickup for your VHS, Hi8, MiniDV, or DVD conversion. Serving Indianapolis, Carmel, Westfield, Zionsville, and Noblesville.",
  },
};

function getMeta(pathname: string) {
  let path = pathname;
  if (path.length > 1 && path.endsWith("/")) {
    path = path.slice(0, -1);
  }
  return PAGE_META[path];
}

export default function Root() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    document.body.scrollTop = 0; // body is the actual scroll container (html/body are height:100%)
  }, [pathname]);

  useEffect(() => {
    const meta = getMeta(pathname);
    if (!meta) return;
    document.title = meta.title;
    let tag = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute("name", "description");
      document.head.appendChild(tag);
    }
    tag.setAttribute("content", meta.description);
  }, [pathname]);

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      {/* Film-grain overlay */}
      <div
        className="fixed inset-0 pointer-events-none z-[300] opacity-[0.022]"
        aria-hidden="true"
        style={{ mixBlendMode: "overlay" }}
      >
        <svg className="w-full h-full">
          <filter id="pfgrain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.7"
              numOctaves="4"
              stitchTiles="stitch"
            />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#pfgrain)" />
        </svg>
      </div>
      <Nav />
      <main>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
