import "./style.css";

const progressEl = document.getElementById("scroll-progress");
const revealEls = document.querySelectorAll<HTMLElement>(".reveal");
const parallaxEls = document.querySelectorAll<HTMLElement>("[data-parallax]");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const heroVideoBottom = document.querySelector<HTMLElement>(".hero.hero--video-bottom");
const evolvedSection = document.querySelector<HTMLElement>("#evolved");

function updateScrollBridge(): void {
  if (prefersReducedMotion) {
    heroVideoBottom?.style.setProperty("--hero-bridge", "0");
    evolvedSection?.style.setProperty("--evolved-bridge", "1");
    return;
  }
  if (!evolvedSection) return;
  const vh = window.innerHeight || 1;
  const top = evolvedSection.getBoundingClientRect().top;
  const span = vh * 0.92;
  const bridge = Math.min(1, Math.max(0, 1 - top / span));
  heroVideoBottom?.style.setProperty("--hero-bridge", String(bridge));
  evolvedSection.style.setProperty("--evolved-bridge", String(bridge));
}

function updateScrollProgress(): void {
  if (!progressEl) return;
  const doc = document.documentElement;
  const scrollTop = doc.scrollTop || document.body.scrollTop;
  const max = doc.scrollHeight - doc.clientHeight;
  const p = max > 0 ? (scrollTop / max) * 100 : 0;
  progressEl.style.width = `${p}%`;
}

function applyParallax(): void {
  if (prefersReducedMotion) return;
  const y = window.scrollY;
  parallaxEls.forEach((el) => {
    const speed = Number(el.dataset.parallax) || 0.1;
    const offset = y * speed;
    el.style.transform = `translate3d(0, ${offset}px, 0)`;
  });
}

let ticking = false;
function onScroll(): void {
  if (!ticking) {
    requestAnimationFrame(() => {
      updateScrollProgress();
      updateScrollBridge();
      applyParallax();
      ticking = false;
    });
    ticking = true;
  }
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add("is-visible");
      }
    }
  },
  { root: null, rootMargin: "0px 0px 12% 0px", threshold: 0.04 },
);

function revealInView(el: Element): boolean {
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight || 0;
  return r.top < vh * 1.02 && r.bottom > -vh * 0.02;
}

for (const el of revealEls) {
  revealObserver.observe(el);
  if (revealInView(el)) {
    el.classList.add("is-visible");
  }
}

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll, { passive: true });
updateScrollProgress();
updateScrollBridge();
applyParallax();

const heroBandVideo = document.querySelector<HTMLVideoElement>(".hero__video--band");
const evolvedVideo = document.querySelector<HTMLVideoElement>(".evolved-show__video");

function tryPlayHeroBandVideo(): void {
  if (!heroBandVideo || prefersReducedMotion) return;
  heroBandVideo.muted = true;
  void heroBandVideo.play().catch(() => {
    /* 部分浏览器需用户交互后才允许自动播放 */
  });
}

function tryPlayEvolvedVideo(): void {
  if (!evolvedVideo || prefersReducedMotion) return;
  evolvedVideo.muted = true;
  void evolvedVideo.play().catch(() => {
    /* 部分浏览器需用户交互后才允许自动播放 */
  });
}

tryPlayHeroBandVideo();
tryPlayEvolvedVideo();

window.addEventListener(
  "pointerdown",
  () => {
    tryPlayHeroBandVideo();
    tryPlayEvolvedVideo();
  },
  { once: true, passive: true },
);

const navMobile = document.querySelector<HTMLDetailsElement>(".nav-mobile");
navMobile?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navMobile.open = false;
  });
});

