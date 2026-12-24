/**
 * Every Webflow interaction on the site, ported to plain GSAP.
 *
 * Values come from the Webflow project (IX3 timelines and the older IX2 marquee, FAQ
 * and button actions). Creation order matters: several timelines touch the same
 * element (.hero-image, .speaker-card), so keep the sections in this order.
 */
import { gsap } from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);

const all = (selector: string, root: ParentNode = document) =>
  gsap.utils.toArray<HTMLElement>(root.querySelectorAll(selector));

/** Same split Webflow does for a "chars" animation. */
const splitChars = (el: HTMLElement, mask?: "chars") =>
  new SplitText([el], {
    type: "words, chars",
    wordsClass: "gsap_split_word++",
    charsClass: "gsap_split_letter++",
    ...(mask && { mask }),
  }).chars;

const timeline = () => gsap.timeline({ paused: true });

function scrub(animation: gsap.core.Timeline, trigger: Element, start: string, end: string) {
  ScrollTrigger.create({ trigger, animation, scrub: 0.8, start: `clamp(${start})`, end: `clamp(${end})` });
}

/** Plays on every downward entry; never pauses or reverses. */
function playOnEnter(animation: gsap.core.Timeline, trigger: Element) {
  ScrollTrigger.create({
    trigger,
    start: "clamp(top 80%)",
    end: "clamp(bottom top)",
    onEnter: () => void animation.play(),
  });
}

function playOnHover(animation: gsap.core.Timeline, trigger: Element) {
  trigger.addEventListener("mouseenter", () => animation.restart());
  trigger.addEventListener("mouseleave", () => animation.reverse());
}

/** IX2 "Marquee" */
function marquee() {
  gsap.fromTo(".marquee-wrapper", { xPercent: 0 }, { xPercent: -100, duration: 5, ease: "none", repeat: -1 });
}

/** IX3 "Hero Scroll" */
function heroScroll() {
  const tl = timeline().fromTo(
    ".hero-image",
    { y: "0px", scale: 0.8 },
    { y: "200px", scale: 1, ease: "none", force3D: true },
    0,
  );
  all(".hero-section").forEach((section) => scrub(tl, section, "top bottom", "bottom top"));
}

/** IX3 "Page load interaction". Returned so it can start once everything is set up. */
function pageLoad() {
  const heading = all(".hero-heading").flatMap((el) => splitChars(el));
  const date = all(".hero-date").flatMap((el) => splitChars(el));

  return timeline()
    .fromTo(
      heading,
      { opacity: 0, y: "100%" },
      { opacity: 1, y: "0%", ease: "power1.out", force3D: true, stagger: { amount: 0.3, from: "random" } },
      0,
    )
    .fromTo(
      ".hero-image",
      { opacity: 0, scale: 0.2 },
      { opacity: 0.8, scale: 0.8, duration: 1, ease: "power2.out", force3D: true },
      0,
    )
    .fromTo(
      date,
      { opacity: 0, y: "-100%" },
      { opacity: 1, y: "0%", ease: "power2.out", force3D: true, stagger: { amount: 0.2, from: "random" } },
      0.3,
    );
}

/** IX3 "Two Column animation" */
function twoColumns() {
  all(".two-col").forEach((el) => {
    const tl = timeline().fromTo(
      splitChars(el, "chars"),
      { opacity: 0, y: "100%" },
      { opacity: 1, y: "0%", ease: "power1.inOut", force3D: true, stagger: { amount: 0.2 } },
      0,
    );
    playOnEnter(tl, el);
  });
}

/** IX3 "For Image". One timeline shared by both images, as in Webflow. */
function forImages() {
  const tl = timeline().fromTo(".for-image", { scale: 0.8 }, { scale: 1, ease: "power1.inOut", force3D: true }, 0);
  all(".for-image").forEach((image) => scrub(tl, image, "top bottom", "bottom 80%"));
}

/** IX3 "Speakers Cards" */
function speakerCards() {
  all(".speakers-container").forEach((container) => {
    const tl = timeline().fromTo(
      all(".speaker-card", container),
      { opacity: 0, xPercent: -100 },
      { opacity: 1, xPercent: 0, ease: "power1.inOut", force3D: true, stagger: { amount: 0.3, from: "start" } },
      0,
    );
    playOnEnter(tl, container);
  });
}

/** IX3 "Experience Images" */
function experienceImages() {
  all(".experience-images").forEach((container) => {
    const tl = timeline()
      .fromTo(all(".experience-img", container), { y: "30%" }, { y: "0%", ease: "none", force3D: true }, 0)
      .fromTo(all(".experience-img-2", container), { y: "30%" }, { y: "0%", ease: "none", force3D: true }, 0.5);
    scrub(tl, container, "top 80%", "bottom 80%");
  });
}

/** IX3 "Speakers scroll". Desktop only. */
function speakersScroll() {
  gsap.matchMedia().add("(min-width: 992px)", () => {
    all(".speakers-section").forEach((section) => {
      const tl = timeline();
      all("[data-parallax]", section).forEach((card) => {
        tl.fromTo(
          card,
          { yPercent: 0 },
          { yPercent: Number(card.dataset.parallax), ease: "power1.inOut", force3D: true },
          0,
        );
      });
      scrub(tl, section, "top 70%", "bottom top");
    });
  });
}

/** IX3 "Footer Link Hover" */
function footerLinks() {
  all(".tag").forEach((tag) => {
    const chars = all(".footer-link", tag).flatMap((el) => splitChars(el));
    const tl = timeline().fromTo(
      chars,
      { yPercent: 0 },
      { yPercent: -100, duration: 0.3, ease: "power3.inOut", force3D: true, stagger: { amount: 0.2 } },
      0,
    );
    playOnHover(tl, tag);
  });
}

/** IX3 "Hover interaction" plus IX2 "Buton Hide" / "Button primary hover out" */
function primaryButton() {
  all(".button-primary").forEach((button) => {
    const first = all(".button-arrow-first", button);
    const tl = timeline()
      .fromTo(all(".button-arrow", button), { scale: 1 }, { scale: 0, ease: "back.inOut", force3D: true }, 0)
      .fromTo(all(".primary-cta", button), { x: "0px" }, { x: "40px", ease: "power3.inOut", force3D: true }, 0.05)
      .fromTo(first, { scale: 0, x: "100%" }, { scale: 1, x: "100%", ease: "back.inOut", force3D: true }, 0.2);
    playOnHover(tl, button);

    const hide = gsap.delayedCall(0.4, () => gsap.set(first, { display: "none" })).pause();
    button.addEventListener("mouseenter", () => {
      hide.pause();
      gsap.set(first, { display: "flex" });
    });
    button.addEventListener("mouseleave", () => hide.restart(true));
  });
}

/** IX2 "FAQ" / "FAQ Out" */
function faqs() {
  const easeIn = CustomEase.create("easeIn", "0.42,0,1,1");

  all(".link-block").forEach((item) => {
    const answer = all("._16r._600-width", item);
    const square = all(".faq-square", item);
    let open = false;

    item.addEventListener("click", () => {
      open = !open;
      gsap.set(answer, { display: open ? "block" : "none" });
      gsap.to(answer, {
        opacity: open ? 1 : 0,
        duration: 0.5,
        ease: open ? easeIn : "power1.out",
        overwrite: true,
      });
      gsap.to(square, { rotation: open ? 0 : 45, duration: 0.4, ease: "power1.out", overwrite: true });
    });
  });
}

/** Opening an FAQ changes the page height, so trigger positions need recalculating. */
function refreshOnBodyResize() {
  const refresh = gsap.delayedCall(0.21, () => ScrollTrigger.getAll().forEach((st) => st.refresh())).pause();
  new ResizeObserver(() => refresh.restart(true)).observe(document.body);
}

function init() {
  // Webflow stops placeholder "#" links from jumping to the top.
  document.addEventListener("click", (event) => {
    if ((event.target as Element).closest('a[href="#"]')) event.preventDefault();
  });

  marquee();
  faqs();

  heroScroll();
  const load = pageLoad();
  twoColumns();
  forImages();
  speakerCards();
  experienceImages();
  speakersScroll();
  footerLinks();
  primaryButton();
  load.restart();
  refreshOnBodyResize();

  document.documentElement.classList.add("w-mod-ix3");
}

if (document.readyState === "complete") init();
else window.addEventListener("load", init);
