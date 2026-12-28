// Small enhancements: staying up to date, the countdown, the mobile menu, the photo lightbox, the RSVP thank-you, the photo reel. The RSVP form lives in rsvp.js.

// Staying up to date. A site saved to an iPhone Home Screen runs as its own app, with no reload button, and can keep
// showing an old copy. So when the page opens or comes back to the foreground, it asks for the latest build id
// (never from cache), and if a newer version is live, loads it. A new ?v= address gets past any cached copy of the
// page; the ?v= is removed from the address bar afterwards. Never while someone is typing in a form.
{
  const current = document.querySelector('meta[name="build"]')?.content;
  const buildUrlBase = document.currentScript.src; // .../js/site.js, so ../build.json is at the site root
  const url = new URL(location.href);
  const tried = url.searchParams.get("v");
  if (tried) { url.searchParams.delete("v"); history.replaceState(null, "", url); }
  let typing = false;
  document.addEventListener("input", () => { typing = true; });
  const check = async () => {
    if (!current || typing) return;
    try {
      const res = await fetch(new URL("../build.json?t=" + Date.now(), buildUrlBase), { cache: "no-store" });
      const { id } = await res.json();
      if (id && id !== current && id !== tried) {
        const next = new URL(location.href);
        next.searchParams.set("v", id);
        location.replace(next);
      }
    } catch { /* offline or not deployed yet: keep the page as it is */ }
  };
  check();
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
}

// Countdown: whole days until midnight Eastern on the wedding day.
for (const el of document.querySelectorAll("[data-countdown]")) {
  const target = Date.parse(el.dataset.date + "T00:00:00-04:00");
  const days = Math.ceil((target - Date.now()) / 864e5);
  const num = el.querySelector("[data-countdown-num]");
  const label = el.querySelector("[data-countdown-label]");
  if (days > 1) { num.textContent = days; label.textContent = "days to go"; }
  else if (days === 1) { num.textContent = "1"; label.textContent = "day to go"; }
  else if (days > -1) { num.textContent = "Today"; label.textContent = "is the day"; }
  else { num.textContent = "Married"; label.textContent = "May 2, 2027"; }
}

// Mobile menu: a button opens the page list; choosing a page, Escape, or a click outside closes it.
const menuBtn = document.querySelector("[data-menu-btn]");
if (menuBtn) {
  const nav = document.getElementById(menuBtn.getAttribute("aria-controls"));
  const setOpen = (open) => {
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "Close" : "Menu";
    nav.classList.toggle("open", open);
  };
  menuBtn.hidden = false;
  menuBtn.addEventListener("click", () => setOpen(menuBtn.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) { setOpen(false); menuBtn.focus(); }
  });
  document.addEventListener("click", (e) => {
    if (nav.classList.contains("open") && !nav.contains(e.target) && e.target !== menuBtn) setOpen(false);
  });
}

// Lightbox: shows the clicked photo large, with previous/next and Escape to close.
const box = document.querySelector("[data-lightbox]");
if (box) {
  const items = [...document.querySelectorAll("[data-gallery-item]")];
  const stage = box.querySelector("[data-lightbox-stage]");
  let at = 0;
  const show = (i) => {
    at = (i + items.length) % items.length;
    const pic = items[at].querySelector("picture, img").cloneNode(true);
    pic.querySelectorAll("source, img").forEach((el) => el.setAttribute("sizes", "96vw"));
    (pic.querySelector("img") ?? pic).loading = "eager";
    stage.replaceChildren(pic);
  };
  items.forEach((btn, i) => btn.addEventListener("click", () => { show(i); box.showModal(); }));
  box.querySelector("[data-lightbox-prev]").addEventListener("click", () => show(at - 1));
  box.querySelector("[data-lightbox-next]").addEventListener("click", () => show(at + 1));
  box.querySelector("[data-lightbox-close]").addEventListener("click", () => box.close());
  box.addEventListener("click", (e) => { if (e.target === box) box.close(); });
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(at - 1);
    if (e.key === "ArrowRight") show(at + 1);
  });
  // Arriving from the photo reel with a photo's id in the address (#p-the-bean): open that photo.
  const linked = items.findIndex((btn) => location.hash && "#" + btn.closest("li").id === location.hash);
  if (linked >= 0) { show(linked); box.showModal(); }
}

// Home, right after someone sends their RSVP (rsvp.js leaves the reply in sessionStorage and comes here): thank them
// at the top of the page. It's kept for two minutes rather than read once, so the update check above can reload.
const sent = document.querySelector("[data-rsvp-sent]");
if (sent) {
  try {
    const reply = JSON.parse(sessionStorage.getItem("rsvp-sent"));
    if (reply && Date.now() - reply.at < 120000) {
      sent.querySelector("[data-rsvp-sent-text]").textContent = reply.text;
      sent.querySelector("[data-rsvp-sent-summary]").replaceChildren(...reply.summary.map((line) => {
        const li = document.createElement("li");
        li.textContent = line;
        return li;
      }));
      sent.querySelectorAll("[data-if-coming]").forEach((link) => { link.hidden = !reply.coming; });
      sent.hidden = false;
      sent.focus();
    } else sessionStorage.removeItem("rsvp-sent");
  } catch { /* no storage: the RSVP page showed the confirmation */ }
}

// Photo reel (home and Our story): a few photos at a time, picked at random from the Photos page, which it reads
// once. Every 10 seconds they fade to others, one frame after another. Photos from a featured group ("The two of
// us", marked data-featured on the Photos page) come up more: the first frame always shows one, and each other
// frame does half the time. Within each kind, every photo comes up before any repeats.
// The pause button stops it; it starts paused for people who ask for reduced motion, and waits while the page is hidden.
const reel = document.querySelector("[data-reel]");
if (reel) {
  const frames = [...reel.querySelectorAll(".reel-frames > li")];
  const source = reel.querySelector("[data-reel-source]");
  const pauseBtn = reel.querySelector("[data-reel-pause]");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const sizes = "(min-width: 40rem) 22rem, 46vw";
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const every = 10000;
  let pool = [], playing = !still, busy = false;
  const decks = { true: [], false: [] };

  const absolute = (srcset, base) => srcset.split(",").map((part) => {
    const [u, w] = part.trim().split(/\s+/);
    return new URL(u, base).href + (w ? " " + w : "");
  }).join(", ");
  const shuffled = (list) => list.map((p) => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  const drawFrom = (featured, taken) => {
    const kind = pool.filter((p) => p.featured === featured);
    for (let tries = 0; tries < kind.length * 2; tries++) {
      if (!decks[featured].length) decks[featured] = shuffled(kind);
      const next = decks[featured].pop();
      if (!taken.has(next.id)) return next;
    }
    return null;
  };
  const draw = (wantFeatured, taken) => drawFrom(wantFeatured, taken) ?? drawFrom(!wantFeatured, taken);
  const swap = async () => {
    if (busy || !pool.length) return;
    busy = true;
    const taken = new Set(frames.map((f) => f.dataset.id));
    for (const [i, frame] of frames.filter((f) => f.offsetParent !== null).entries()) {
      const next = draw(i === 0 || Math.random() < 0.5, taken);
      if (!next) break;
      taken.add(next.id);
      const link = frame.querySelector("a");
      const pic = next.pic.cloneNode(true);
      const img = pic.querySelector("img") ?? pic;
      img.loading = "eager";
      pic.classList.add("reel-next");
      link.append(pic);
      try { await img.decode(); } catch { /* shows when it arrives */ }
      link.href = source.href.split("#")[0] + "#" + next.id;
      frame.dataset.id = next.id;
      requestAnimationFrame(() => requestAnimationFrame(() => pic.classList.add("in")));
      setTimeout(() => {
        [...link.children].filter((c) => c !== pic).forEach((c) => c.remove());
        pic.classList.remove("reel-next", "in");
      }, still ? 50 : 1300);
      await wait(still ? 0 : 600);
    }
    busy = false;
  };
  const setPlaying = (on) => {
    playing = on;
    pauseBtn.setAttribute("aria-label", on ? "Pause the photos" : "Play the photos");
    pauseBtn.classList.toggle("paused", !on);
    if (on) swap();
  };
  pauseBtn.addEventListener("click", () => setPlaying(!playing));
  setInterval(() => { if (playing && !document.hidden) swap(); }, every);

  // Read the Photos page once the page itself has finished loading, so it never slows the first view.
  const load = async () => {
    try {
      const res = await fetch(source.href.split("#")[0]);
      const doc = new DOMParser().parseFromString(await res.text(), "text/html");
      pool = [...doc.querySelectorAll("[data-gallery-item]")].map((btn) => {
        const pic = btn.querySelector("picture, img");
        pic.querySelectorAll("source, img").forEach((el) => {
          if (el.hasAttribute("srcset")) el.setAttribute("srcset", absolute(el.getAttribute("srcset"), res.url));
          if (el.hasAttribute("src")) el.setAttribute("src", new URL(el.getAttribute("src"), res.url).href);
          el.setAttribute("sizes", sizes);
        });
        return { id: btn.closest("li").id, featured: btn.closest("ul").hasAttribute("data-featured"), pic: document.importNode(pic, true) };
      });
      if (pool.length > frames.length) { pauseBtn.hidden = false; setPlaying(playing); } // first change straight away
    } catch { /* the first few photos stay */ }
  };
  if (document.readyState === "complete") load(); else addEventListener("load", load);
}
