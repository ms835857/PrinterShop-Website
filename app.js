"use strict";

const { shop, rates, money, escape: esc } = Demo;
const app = document.querySelector("#app");
const { page, root } = document.body.dataset;
const t = (english, urdu) => Demo.lang() === "ur" ? urdu : english;
const path = (route = "") => `${root}${route ? `${route}/` : ""}`;
const navItems = [
  ["", "Home", "Home"], ["printers", "Printers", "Printers"], ["rent", "Rent", "Kiraya"],
  ["repair", "Repair", "Repair"], ["contact", "Contact", "Rabta"],
];
const products = [
  { id: "p2055", brand: "HP", model: "LaserJet P2055dn", image: "laser", type: "laser", uses: ["buy"], price: 23000, grade: "B", count: 42710, warranty: 30, ppm: 33, toner: "05A", tonerPrice: 2200, yield: 2300, network: "USB / LAN", duplex: "Auto", size: "A4" },
  { id: "m402", brand: "HP", model: "LaserJet Pro M402dne", image: "laser", type: "laser", uses: ["buy"], price: 31000, grade: "A", count: 25620, warranty: 30, ppm: 38, toner: "26A", tonerPrice: 3200, yield: 3100, network: "USB / LAN", duplex: "Auto", size: "A4" },
  { id: "m404", brand: "HP", model: "LaserJet Pro M404dn", image: "laser", type: "laser", uses: ["buy"], price: 39000, grade: "A", count: 19850, warranty: 45, ppm: 38, toner: "59A", tonerPrice: 5200, yield: 3000, network: "USB / LAN", duplex: "Auto", size: "A4" },
  { id: "m506", brand: "HP", model: "LaserJet Enterprise M506", image: "laser", type: "laser", uses: ["rent"], price: 1500, grade: "B", count: 34110, warranty: null, ppm: 43, toner: "87A", tonerPrice: 5500, yield: 9000, network: "USB / LAN", duplex: "Varies", size: "A4" },
  { id: "2520", brand: "Canon", model: "imageRUNNER 2520", image: "copier", type: "copier", uses: ["rent"], price: 2000, grade: "B", count: 65200, warranty: null, ppm: 20, toner: "C-EXV 33", tonerPrice: 4800, yield: 14600, network: "USB / LAN", duplex: "Auto", size: "A3 / A4" },
];
const useOptions = [
  ["Wedding/event", "Shaadi / event"], ["Exam", "Imtihan"], ["Exhibition", "Numayish"],
  ["Office (monthly)", "Office (mahana)"], ["Other", "Doosra"],
];
const needsOptions = [
  ["Delivery", "Delivery"], ["Setup", "Setup"], ["On-site technician", "Mauqay par technician"],
  ["Paper", "Kaghaz"], ["Extra toner", "Mazeed toner"],
];
const problemOptions = [
  ["Paper jam", "Kaghaz phansna"], ["Print quality/toner", "Print quality / toner"],
  ["No power", "Power nahi aa rahi"], ["Not connecting", "Connect nahi ho raha"], ["Other", "Doosra"],
];

const icons = {
  sun: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
  moon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
  printer: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
  calendar: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  wrench: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>',
  pin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
  phone: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  clock: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  card: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>',
  fb: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>',
  ig: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>',
  yt: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg>',
  x: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
  wa: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
  menu: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>',
  close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
};

function waLink(label, message, small = false) {
  return `<a class="button wa${small ? " compact" : ""}" data-wa href="${esc(Demo.whatsapp(message))}" target="_blank" rel="noopener">${label}</a>`;
}
function callButton(extraClass = "") {
  const url = Demo.callLink(shop.phone);
  return `<a class="button ${extraClass}" href="${url || `${path("contact")}#phone`}">${t("Call", "Call karein")}</a>`;
}
function publicStatus(product) {
  if (product.uses.includes("buy")) return t("In stock · ready", "Dastiyab · tayyar");
  const state = Demo.load();
  const available = state.machines.filter((machine) => machine.type === product.type &&
    machine.status === "Available" && machine.purpose !== "Sale" && !Demo.onRent(state, machine.code) &&
    !Demo.conflict(state, machine.code, Demo.today(), Demo.today())).length;
  return available ? t(`${available} units ready`, `${available} units dastiyab`) : t("Check dates", "Tareekhein check karein");
}
function card(product) {
  const mode = product.uses[0];
  return `<article class="product card">
    <a class="product-photo" href="${path("printers/detail")}?model=${product.id}"><img src="${root}assets/${product.image}.webp" alt="${esc(product.brand)} ${esc(product.model)}" loading="lazy" width="170" height="139"><span class="pill green">${publicStatus(product)}</span></a>
    <div class="product-content"><h3>${product.brand} ${product.model}</h3>
    <p>${product.size} · ${t("Mono", "Black-and-white")} · ${product.ppm} ppm</p>
    <div class="spread"><strong>${money(product.price)}${mode === "rent" ? ` <small>/ ${t("day", "din")}</small>` : ""}</strong><a class="button compact" href="${path("printers/detail")}?model=${product.id}">${t("Details", "Tafseel")}</a></div></div>
  </article>`;
}
function detailsList() {
  return `<dl class="facts">
    <div><dt>${icons.pin} ${t("Address", "Pata")}</dt><dd>${esc(shop.address)}<br><small class="muted">${esc(shop.landmark)}</small></dd></div>
    <div id="phone"><dt>${icons.phone} ${t("Phone & WhatsApp", "Phone aur WhatsApp")}</dt><dd>${esc(shop.phone)} · ${esc(shop.whatsapp)}</dd></div>
    <div><dt>${icons.clock} ${t("Shop hours", "Dukaan ke auqaat")}</dt><dd>${esc(shop.hours)}</dd></div>
    <div><dt>${icons.clock} ${t("Friday break", "Jumay ka waqfa")}</dt><dd>${esc(shop.friday)}</dd></div>
    <div><dt>${icons.clock} ${t("Sunday", "Itwaar")}</dt><dd>${esc(shop.sunday)}</dd></div>
    <div><dt>${icons.card} ${t("Payments", "Adaigi ke tareeqay")}</dt><dd>${esc(shop.payments)}</dd></div>
  </dl>`;
}
function mapLink() {
  return `<a class="button primary" href="${esc(shop.map)}" target="_blank" rel="noopener">${icons.pin} ${t("Open in Google Maps", "Google Maps par kholein")}</a>
    <p class="muted">${t("Saddar, Rawalpindi · Serving twin cities (Rawalpindi & Islamabad).", "Saddar, Rawalpindi · Rawalpindi aur Islamabad mein delivery dastiyab.")}</p>`;
}
function home() {
  const slides = [
    {
      img: `${root}assets/slide-rental.jpg`,
      pos: "center",
      badge: t("Rawalpindi & Islamabad · Same-Day Delivery", "Rawalpindi aur Islamabad · Same-Day Delivery"),
      title: t("Printer rental, sales and repair", "Printer kiraye par, sale aur repair"),
      desc: t("Reliable A4 laser printers and heavy-duty copiers for weddings, exams, exhibitions, and monthly office contracts.", "Shaadi, imtihan, numayish aur office ke mahana contracts ke liye bharosay mand laser printers aur copiers."),
      cta: `<a class="button primary" href="${path("rent")}">${t("Rent a printer", "Printer kiraye par lein")}</a><a class="button" href="${path("printers")}">${t("Browse catalog", "Printers dekhein")}</a>`,
    },
    {
      img: `${root}assets/hero.webp`,
      pos: "center",
      badge: t("Tested Fleet · HP & Canon", "Tested Fleet · HP aur Canon"),
      title: t("Tested used printers with warranty", "Warranty ke sath tested used printers"),
      desc: t("Every machine is inspected with real page counts, fresh toner options, and transparent PKR pricing.", "Har machine asal page count, toner aur saaf qeematon ke sath check shuda hai."),
      cta: `<a class="button primary" href="${path("printers")}">${t("View printer catalog", "Printers dekhein")}</a><a class="button" href="${path("rent")}">${t("Get rental quote", "Kiraya check karein")}</a>`,
    },
    {
      img: `${root}assets/slide-rental.jpg`,
      pos: "right center",
      badge: t("Workshop & On-Site Technician", "Workshop aur On-Site Technician"),
      title: t("Fast printer & copier repair", "Printer aur copier ki fori repair"),
      desc: t("Paper jams, fuser replacement, drum units, and network setup — drop-off at Saddar or book an on-site visit.", "Paper jam, fuser, drum ya network masla — Saddar dukaan par layein ya technician bulayein."),
      cta: `<a class="button primary" href="${path("repair")}">${t("Book a repair", "Repair request bhejein")}</a><a class="button" href="${path("contact")}">${t("Visit Saddar shop", "Dukaan ka pata")}</a>`,
    },
  ];
  return `<section class="hero-carousel" aria-label="${t("Featured services", "Khaas khidmaat")}">
    <div class="carousel-track">
      ${slides.map((s, i) => `<article class="carousel-slide${i === 0 ? " is-active" : ""}" data-slide="${i}">
        <img class="carousel-bg" src="${s.img}" style="object-position:${s.pos}" alt="${esc(s.title)}">
        <div class="carousel-scrim"></div>
        <div class="carousel-content">
          <span class="carousel-badge">${s.badge}</span>
          <h1>${s.title}</h1>
          <p>${s.desc}</p>
          <div class="actions">${s.cta}</div>
        </div>
      </article>`).join("")}
    </div>
    <div class="carousel-dots" role="tablist" aria-label="Slide controls">
      ${slides.map((_, i) => `<button type="button" class="carousel-dot${i === 0 ? " is-active" : ""}" data-dot="${i}" aria-label="Slide ${i + 1}"></button>`).join("")}
    </div>
    <div class="carousel-nav">
      <button type="button" class="carousel-arrow" id="carousel-prev" aria-label="Previous slide">‹</button>
      <button type="button" class="carousel-arrow" id="carousel-next" aria-label="Next slide">›</button>
    </div>
  </section>
  <section class="wrap section">
    <h2>${t("What we do", "Hamari khidmaat")}</h2>
    <p class="muted">${t("Choose a service below to browse machines, calculate rental estimates, or request a technician.", "Machine dekhne, kiraye ka andaza lagane ya repair ke liye neeche se service chunein.")}</p>
    <div class="services-grid">
      <a class="service-card" href="${path("rent")}">
        <div class="service-icon">${icons.calendar}</div>
        <h3>${t("Event & Office Rentals", "Event aur Office Kiraya")}</h3>
        <p class="muted">${t("Daily, weekly and monthly packages with toner, delivery and backup support.", "Rozana, hafta-war aur mahana packages toner aur delivery ke sath.")}</p>
        <span class="text-link">${t("Open rental estimator →", "Kiraya check karein →")}</span>
      </a>
      <a class="service-card" href="${path("printers")}">
        <div class="service-icon">${icons.printer}</div>
        <h3>${t("Tested Used Printers", "Tested Used Printers")}</h3>
        <p class="muted">${t("Imported HP & Canon printers with real page counts and shop warranty.", "Asal page count aur dukaan ki warranty ke sath imported printers.")}</p>
        <span class="text-link">${t("View full catalog →", "Sab printers dekhein →")}</span>
      </a>
      <a class="service-card" href="${path("repair")}">
        <div class="service-icon">${icons.wrench}</div>
        <h3>${t("Printer & Copier Repair", "Printer aur Copier Repair")}</h3>
        <p class="muted">${t("Drop-off, pickup, or on-site technician for paper jams, fusers, and boards.", "Dukaan par, pickup ya mauqay par technician ki sahulat.")}</p>
        <span class="text-link">${t("Request a repair →", "Repair request bhejein →")}</span>
      </a>
    </div>
  </section>
  <section class="surface section"><div class="wrap"><h2>${t("How renting works", "Kiraya kaise kaam karta hai")}</h2>
    <ol class="steps"><li><strong>${t("Request", "Request bhejein")}</strong><span>${t("Pick a machine and dates.", "Machine aur tareekhein chunein.")}</span></li>
    <li><strong>${t("Confirm and deposit", "Tasdeeq aur deposit")}</strong><span>${t("Agree on the quote and deposit with the shop.", "Dukaan se qeemat aur deposit tay karein.")}</span></li>
    <li><strong>${t("Delivery", "Delivery")}</strong><span>${t("Arrange delivery or collection.", "Delivery ya pickup tay karein.")}</span></li>
    <li><strong>${t("Return", "Wapsi")}</strong><span>${t("Check the machine and settle the final bill.", "Machine check karwa kar aakhri bill ada karein.")}</span></li></ol></div></section>
  <section class="wrap section split">
    <div class="card visit-card stack">
      <div class="spread"><h2>${t("Visit or contact the shop", "Dukaan par tashreef layein")}</h2><span class="pill green">${t("Open Today", "Aaj Khuli Hai")}</span></div>
      ${detailsList()}
    </div>
    <div class="card contact-map">
      <h3>${t("Location & Directions", "Maqaam aur Rasta")}</h3>
      ${mapLink()}
      ${waLink(t("Chat on WhatsApp", "WhatsApp par baat karein"), "Assalam o Alaikum, I’d like to ask Ehsan Printers about your services.")}
    </div>
  </section>`;
}
function options(values) {
  return values.map((value) => Array.isArray(value) ? `<option value="${esc(value[0])}">${esc((value[2] ? t(value[1], value[2]) : t(value[0], value[1])))}</option>` : `<option>${esc(value)}</option>`).join("");
}
function select(name, label, values, blank = false) {
  return `<label>${label}<select name="${name}">${blank ? `<option value="">${t("Any", "Sab")}</option>` : ""}${options(values)}</select></label>`;
}
function listing() {
  return `<section class="wrap section">
    <h1>${t("Printers for sale and rent", "Sale aur kiraye ke printers")}</h1>
    <p class="muted">${t("Tested stock with transparent pricing, page counts, and specs.", "Tested stock saaf qeematon, page count aur specs ke sath.")}</p>
    <div class="catalog-tools"><label class="grow">${t("Search by model", "Model talash karein")}<input id="catalog-search" type="search" placeholder="HP, Canon…"></label><button class="button" type="button" id="show-filters">${t("Filters", "Filters")}</button></div>
    <p id="results-count" class="muted" role="status"></p><div id="results" class="products"></div>
    <dialog id="filters" class="sheet"><div class="spread"><h2>${t("Filters", "Filters")}</h2><button class="button compact" data-close type="button">${t("Close", "Band karein")}</button></div>
      <form id="filters-form" class="stack"><div class="form-grid">
      ${select("use", t("Buy / rent", "Kharid / kiraya"), [["buy", "Buy", "Kharid"], ["rent", "Rent", "Kiraya"]], true)}
      ${select("type", t("Type", "Qisam"), Object.entries(rates).map(([key, rate]) => [key, rate.name, rate.ur]), true)}
      ${select("brand", t("Brand", "Brand"), ["HP", "Canon"], true)}
      ${select("size", t("Paper size", "Kaghaz ka size"), ["A4", "A3"], true)}
      <label>${t("Print", "Print")}<select name="colour"><option value="">${t("Any", "Sab")}</option><option value="mono">${t("Monochrome", "Black-and-white")}</option><option value="colour">${t("Colour", "Rang")}</option></select></label>
      ${select("condition", t("Condition grade", "Haalat ka grade"), ["A", "B", "C"], true)}
      <label>${t("Minimum price (Rs)", "Kam az kam qeemat (Rs)")}<input type="number" min="0" name="min"></label>
      <label>${t("Maximum price (Rs)", "Zyada se zyada qeemat (Rs)")}<input type="number" min="0" name="max"></label>
      </div><div class="actions"><button class="button primary">${t("Apply filters", "Filters lagayein")}</button><button class="button" type="reset">${t("Clear", "Saaf karein")}</button></div></form>
    </dialog>
  </section>`;
}
function productDetails() {
  const product = products.find((item) => item.id === new URLSearchParams(location.search).get("model"));
  if (!product) return `<section class="wrap section"><h1>${t("Printer unavailable", "Printer dastiyab nahi")}</h1><a class="button" href="${path("printers")}">${t("Browse printers", "Printers dekhein")}</a></section>`;
  const gradeText = { A: t("Light cosmetic wear", "Halkay istemal ke nishan"), B: t("Visible wear, fully functional", "Istemal ke nishan, mukammal kaam karne wali"), C: t("Heavy cosmetic wear", "Zyada istemal ke nishan") };
  return `<section class="wrap section"><a class="text-link" href="${path("printers")}">← ${t("All printers", "Sab printers")}</a>
    <div class="split detail"><div class="product-photo large"><img src="${root}assets/${product.image}.webp" alt="${esc(product.brand)} ${esc(product.model)}"><span class="pill green">${publicStatus(product)}</span></div>
    <div class="stack"><h1>${product.brand} ${product.model}</h1><p class="muted">${t("Ready at Saddar shop", "Saddar dukaan par dastiyab")}</p><h2>${money(product.price)}${product.uses.includes("rent") ? ` / ${t("day", "din")}` : ""}</h2>
    <dl class="facts"><div><dt>${t("Speed", "Raftar")}</dt><dd>${product.ppm} ppm</dd></div><div><dt>${t("Print", "Print")}</dt><dd>${t("Monochrome", "Black-and-white")} · ${product.size}</dd></div>
    <div><dt>${t("Duplex", "Dono taraf print")}</dt><dd>${product.duplex === "Varies" ? t("Depends on unit", "Unit par munhasir") : t("Automatic", "Khudkar")}</dd></div><div><dt>${t("Connectivity", "Connection")}</dt><dd>${product.network}</dd></div>
    <div><dt>${t("Toner", "Toner")}</dt><dd>${product.toner} · ${money(product.tonerPrice)} · ~Rs ${(product.tonerPrice / product.yield).toFixed(2)} / ${t("page", "safha")}</dd></div>
    <div><dt>${t("Best for", "Behtar istemal")}</dt><dd>${product.type === "copier" ? t("Office copying and scanning", "Office copy aur scan") : t("Office documents and handouts", "Office documents aur handouts")}</dd></div></dl>
    <div class="actions">${waLink(t("Ask on WhatsApp", "WhatsApp par poochein"), `Assalam o Alaikum, I’m interested in the ${product.brand} ${product.model} (${money(product.price)}). Please confirm availability and details.`)}
    ${product.uses.includes("rent") ? `<a class="button primary" href="${path("rent")}?type=${product.type}">${t("Choose rental dates", "Kiraye ki tareekhein chunein")}</a>` : ""}</div></div></div>
    <article class="card pad"><h2>${t("Used machine condition", "Istemaal shuda machine ki haalat")}</h2><p class="muted">${t("Tested and verified by our technician before listing.", "Listing se pehle technician se check shuda.")}</p>
    <dl class="facts"><div><dt>${t("Page count", "Safhon ki tadaad")}</dt><dd>${product.count.toLocaleString("en-PK")}</dd></div><div><dt>${t("Grade", "Grade")}</dt><dd>${product.grade} · ${gradeText[product.grade]}</dd></div>
    <div><dt>${t("Warranty", "Warranty")}</dt><dd>${product.warranty ? `${product.warranty} ${t("days", "din")}` : t("Covered during rental", "Kiraye ke dauran cover")}</dd></div>
    <div><dt>${t("In the box", "Box mein")}</dt><dd>${t("Printer, power cable & test print page", "Printer, power cable aur test print")}</dd></div></dl></article>
  </section>`;
}
function checks(name, values) {
  return values.map(([en, ur]) => `<label class="check"><input type="checkbox" name="${name}" value="${esc(en)}"> ${t(en, ur)}</label>`).join("");
}
function rent() {
  return `<section class="wrap section"><h1>${t("Rent a printer", "Printer kiraye par lein")}</h1>
    <p class="muted">${t("Change dates, machine type, or quantity to see a live rental estimate.", "Tareekhein, machine ya tadaad badal kar fori kiraye ka andaza dekhein.")}</p>
    <div class="split rental-layout"><form id="rental-form" class="card form-section stack">
    <p id="rent-progress" class="step-label" role="status">${t("Step 1 of 2", "Marhala 1 az 2")}</p>
    <fieldset class="stack" id="rent-step-one"><legend>${t("What do you need?", "Aap ko kya chahiye?")}</legend>
    ${select("use", t("Use", "Istemal"), useOptions)}
    <div class="form-grid"><label>${t("Machine type", "Machine ki qisam")}<select name="type">${options(Object.entries(rates).map(([type, rate]) => [type, rate.name, rate.ur]))}</select></label>
      <label>${t("Quantity", "Tadaad")}<input type="number" name="quantity" min="1" max="12" value="1" required></label></div>
    <label>${t("Expected pages, if known", "Mutawaqqa safhay, agar maloom hon")}<input type="number" min="0" max="1000000" name="pages" placeholder="${t("e.g. 1200", "maslan 1200")}"></label>
    <div class="form-grid"><label>${t("Start date", "Shuru ki tareekh")}<input name="start" type="date" required></label><label>${t("Return date", "Wapsi ki tareekh")}<input name="end" type="date" required></label></div>
    <button type="button" class="button primary" id="rent-next">${t("Continue to contact details →", "Rabta ki tafseel par jayein →")}</button></fieldset>
    <fieldset class="stack" id="rent-step-two" hidden disabled><legend>${t("Where and who?", "Kahan aur kis ke liye?")}</legend>
    <div class="form-grid"><label>${t("Name", "Naam")}<input name="name" required maxlength="80" autocomplete="name" placeholder="${t("Your name", "Aap ka naam")}"></label>
    <label>${t("Mobile", "Mobile number")}<input name="phone" type="tel" required maxlength="20" placeholder="0300-0000000"></label></div>
    <label class="check"><input type="checkbox" name="different"> ${t("WhatsApp is different", "WhatsApp number alag hai")}</label>
    <label id="alt-phone" hidden>${t("WhatsApp number", "WhatsApp number")}<input name="alt" type="tel" maxlength="20" disabled placeholder="0300-0000000"></label>
    <label>${t("Area and venue address", "Ilaqa aur venue ka pata")}<textarea name="venue" rows="2" required maxlength="180" placeholder="${t("e.g. F-8 Markaz, Islamabad", "maslan F-8 Markaz, Islamabad")}"></textarea></label>
    <fieldset class="chips"><legend>${t("Needs", "Zarooriyat")}</legend>${checks("needs", needsOptions)}</fieldset>
    <div class="actions"><button class="button wa" type="submit">${icons.wa} ${t("Send on WhatsApp", "WhatsApp par bhejein")}</button><button class="button" type="button" id="rent-back">← ${t("Back", "Wapas")}</button></div></fieldset>
    <p id="rent-feedback" class="form-feedback" role="status"></p></form>
    <aside class="card pad stack estimate-box"><h2>${t("Live rental estimate", "Kiraye ka fori andaza")}</h2><div id="estimate"></div>
    <p><strong>${t("Final amount confirmed by the shop.", "Aakhri raqam dukaan tasdeeq karegi.")}</strong></p>
    <p class="muted">${t("To confirm a rental, the shop asks for CNIC, advance and refundable security deposit.", "Kiraye ki tasdeeq ke liye dukaan CNIC, advance aur wapas milne wala deposit mangti hai.")}</p>
    <p class="muted">${t("Demo note: Submitted requests also appear in the Admin Demo in this browser.", "Demo note: Bheji gayi requests isi browser mein Admin Demo mein bhi dikhengi.")}</p></aside></div></section>`;
}
function repair() {
  return `<section class="wrap section narrow"><h1>${t("Request a repair", "Repair ki request bhejein")}</h1>
    <p class="muted">${t("Fill in the printer details below to send a structured repair ticket on WhatsApp.", "Neeche printer ki tafseel bharein aur WhatsApp par repair ticket bhejein.")}</p>
    <form id="repair-form" class="card form-section stack">
      <div class="form-grid"><label>${t("Brand", "Brand")}<input name="brand" required maxlength="60" placeholder="HP, Canon, Epson…"></label><label>${t("Model", "Model")}<input name="model" required maxlength="60" placeholder="LaserJet P2055dn"></label></div>
      <fieldset class="chips"><legend>${t("Problem", "Masla")}</legend>${problemOptions.map(([en, ur], i) => `<label class="check"><input type="radio" name="problem" value="${esc(en)}" ${i === 0 ? "checked required" : ""}> ${t(en, ur)}</label>`).join("")}</fieldset>
      ${select("service", t("Service type", "Service ki qisam"), [["Drop-off at shop", "Dukaan par dein"], ["Pickup & return", "Pickup aur wapsi"], ["On-site technician", "Mauqay par technician"]])}
      <label>${t("Notes (optional)", "Mazeed tafseel (ikhtiyari)")}<textarea name="notes" maxlength="350" rows="3" placeholder="${t("Describe any error code, sound, or paper jam location…", "Error code, aawaz ya kaghaz phansne ki jagah likhein…")}"></textarea></label>
      <p class="muted">${t("Diagnosis or visit charges will be confirmed by the shop.", "Check ya visit ki fees dukaan tasdeeq karegi.")}</p>
      <button type="submit" class="button wa">${icons.wa} ${t("Send on WhatsApp", "WhatsApp par bhejein")}</button>
      <p id="repair-feedback" class="form-feedback" role="status"></p>
    </form></section>`;
}
function contact() {
  return `<section class="wrap section"><h1>${t("Contact Ehsan Printers", "Ehsan Printers se rabta")}</h1>
    <div class="split detail"><div class="card visit-card stack">${detailsList()}<div class="actions">${callButton("primary")}${waLink(t("Chat on WhatsApp", "WhatsApp par baat karein"), "Assalam o Alaikum, I’d like to ask Ehsan Printers about your services.")}</div></div>
    <div class="card contact-map"><h2>${t("Location & Directions", "Maqaam aur Rasta")}</h2>${mapLink()}<p class="muted">${t("Walk-in customers welcome during shop hours. Call ahead for urgent event backups.", "Auqaat-e-kaar mein dukaan par tashreef layein. Event backup ke liye pehle call karein.")}</p></div></div></section>`;
}

function launchWhatsApp(message) {
  Demo.countTap();
  const anchor = document.createElement("a");
  anchor.href = Demo.whatsapp(message);
  anchor.target = "_blank";
  anchor.rel = "noopener";
  anchor.click();
}
function initializeListing() {
  const form = document.querySelector("#filters-form");
  const dialog = document.querySelector("#filters");
  const search = document.querySelector("#catalog-search");
  const use = new URLSearchParams(location.search).get("use");
  if (["buy", "rent"].includes(use)) form.elements.use.value = use;
  function update() {
    const { use, type, brand, size, colour, condition, min, max } = Object.fromEntries(new FormData(form));
    const term = search.value.trim().toLowerCase();
    const matches = products.filter((item) => (!use || item.uses.includes(use)) && (!type || item.type === type) &&
      (!brand || item.brand === brand) && (!size || item.size.includes(size)) && (!colour || colour === "mono") &&
      (!condition || item.grade === condition) && (!min || item.price >= Number(min)) && (!max || item.price <= Number(max)) &&
      `${item.brand} ${item.model}`.toLowerCase().includes(term));
    document.querySelector("#results-count").textContent = t(`${matches.length} results`, `${matches.length} nateeje`);
    document.querySelector("#results").innerHTML = matches.length ? matches.map(card).join("") :
      `<p>${t("No printers match these filters.", "In filters par koi printer nahi mila.")}</p>`;
  }
  search.addEventListener("input", update);
  form.addEventListener("reset", () => queueMicrotask(update));
  form.addEventListener("submit", (event) => { event.preventDefault(); update(); dialog.close(); });
  document.querySelector("#show-filters").onclick = () => dialog.showModal();
  dialog.querySelector("[data-close]").onclick = () => dialog.close();
  update();
}
function initializeRental() {
  const form = document.querySelector("#rental-form");
  const fields = form.elements;
  const estimate = document.querySelector("#estimate");
  const feedback = document.querySelector("#rent-feedback");
  const stepOne = document.querySelector("#rent-step-one");
  const stepTwo = document.querySelector("#rent-step-two");
  const requested = new URLSearchParams(location.search).get("type");
  if (Object.hasOwn(rates, requested)) fields.type.value = requested;
  const todayStr = Demo.today();
  fields.start.min = todayStr;
  fields.start.value = todayStr;
  fields.end.value = Demo.isoShift(todayStr, 2);

  function update() {
    fields.end.min = fields.start.value || todayStr;
    if (fields.end.value && fields.start.value && fields.end.value < fields.start.value) {
      fields.end.value = fields.start.value;
    }
    fields.end.max = fields.start.value ? Demo.isoShift(fields.start.value, 364) : "";
    const qty = Number(fields.quantity.value);
    const quote = Demo.quote(fields.type.value, fields.start.value, fields.end.value, qty);
    if (!quote || !fields.quantity.validity.valid) {
      estimate.innerHTML = `<p class="muted">${t("Choose valid dates and quantity.", "Durust tareekhein aur tadaad chunein.")}</p>`;
      return;
    }
    const requestedPages = Number(fields.pages.value);
    const totalIncluded = quote.included * qty;
    const extra = Math.max(0, requestedPages - totalIncluded) * quote.extra;
    const totalEst = quote.rent + extra;
    estimate.innerHTML = `<p class="estimate-total">${money(totalEst)}</p>
      <p class="muted">${quote.duration} ${t(quote.duration === 1 ? "day" : "days", "din")} · ${qty} ${t(qty === 1 ? "machine" : "machines", "machine")}</p>
      <dl class="facts">
      <div><dt>${t("Base rent", "Asal kiraya")}</dt><dd>${money(quote.rent)}</dd></div>
      <div><dt>${t("Delivery / setup", "Delivery / setup")}</dt><dd>${t("On quote", "Quote par")}</dd></div>
      <div><dt>${t("Security deposit", "Security deposit")}</dt><dd>${money(quote.deposit)}</dd></div>
      <div><dt>${t("Included pages", "Shamil safhay")}</dt><dd>${totalIncluded.toLocaleString("en-PK")}</dd></div>
      <div><dt>${t("Extra page rate", "Mazeed safhay ka rate")}</dt><dd>${money(quote.extra)} / ${t("pg", "safha")}</dd></div>
      ${extra ? `<div><dt>${t("Est. extra pages", "Mazeed safhon ka kharcha")}</dt><dd>${money(extra)}</dd></div>` : ""}
    </dl>`;
  }
  function showStep(second) {
    stepOne.hidden = second;
    stepTwo.hidden = !second;
    stepTwo.disabled = !second;
    document.querySelector("#rent-progress").textContent = second ? t("Step 2 of 2", "Marhala 2 az 2") : t("Step 1 of 2", "Marhala 1 az 2");
    (second ? fields.name : fields.use).focus();
  }
  form.addEventListener("input", update);
  fields.different.addEventListener("change", () => {
    const enabled = fields.different.checked;
    document.querySelector("#alt-phone").hidden = !enabled;
    fields.alt.disabled = !enabled;
    fields.alt.required = enabled;
  });
  document.querySelector("#rent-next").addEventListener("click", () => { if (form.reportValidity()) showStep(true); });
  document.querySelector("#rent-back").addEventListener("click", () => showStep(false));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (stepTwo.hidden) {
      if (form.reportValidity()) showStep(true);
      return;
    }
    const data = new FormData(form);
    const values = Object.fromEntries(data);
    if (!Demo.normalize(values.phone) || (values.different && !Demo.normalize(values.alt))) {
      feedback.textContent = t("Enter a Pakistani mobile number such as 0300-0000000.", "Pakistani mobile number dein, misal 0300-0000000.");
      return;
    }
    const request = {
      id: Demo.uid("REQ"), status: "Request", created: Demo.today(), source: "Website",
      client: { name: values.name.trim(), phone: values.phone.trim(), whatsapp: values.different ? values.alt.trim() : "", demoPhone: true },
      use: values.use, type: values.type, quantity: Number(values.quantity), pages: values.pages,
      start: values.start, end: values.end, venue: values.venue.trim(), needs: data.getAll("needs"),
      items: [], deposits: [], ledger: [],
    };
    if (!request.client.name || !request.venue) {
      feedback.textContent = t("Enter a name and venue.", "Naam aur venue ka pata dein.");
      return;
    }
    try {
      Demo.change((state) => state.rentals.unshift(request));
      launchWhatsApp(Demo.rentalMessage(request, Demo.lang() === "ur"));
    } catch {
      feedback.textContent = t("This browser could not save the request. Enable browser storage and try again.", "Browser request save nahi kar saka. Browser storage on karke phir koshish karein.");
      return;
    }
    const link = document.createElement("a");
    link.className = "text-link";
    link.href = Demo.whatsapp(Demo.rentalMessage(request, Demo.lang() === "ur"));
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = t("Reopen WhatsApp", "WhatsApp dobara kholein");
    feedback.replaceChildren(document.createTextNode(t(`Request ${request.id} saved to Admin Demo. `, `Request ${request.id} Admin Demo mein save ho gayi. `)), link);
    form.querySelector("[type=submit]").disabled = true;
  });
  update();
}
function initializeRepair() {
  const form = document.querySelector("#repair-form");
  const feedback = document.querySelector("#repair-feedback");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const message = [
      t("Assalam o Alaikum, I’d like to request a printer repair.", "Assalam o Alaikum, mujhe printer repair karwana hai."),
      `Printer: ${fields.brand.trim()} ${fields.model.trim()}`, `${t("Problem", "Masla")}: ${fields.problem}`, `Service: ${fields.service}`,
      ...(fields.notes.trim() ? [`${t("Notes", "Tafseel")}: ${fields.notes.trim()}`] : []),
    ].join("\n");
    launchWhatsApp(message);
    const link = document.createElement("a");
    link.className = "text-link";
    link.href = Demo.whatsapp(message);
    link.target = "_blank";
    link.rel = "noopener";
    link.textContent = t("Reopen WhatsApp", "WhatsApp dobara kholein");
    feedback.replaceChildren(document.createTextNode(t(`Repair request prepared for ${fields.brand.trim()} ${fields.model.trim()}. `, `${fields.brand.trim()} ${fields.model.trim()} ki repair request tayyar hai. `)), link);
  });
}
function initializeCarousel() {
  const rootEl = document.querySelector(".hero-carousel");
  if (!rootEl) return;
  const slides = [...rootEl.querySelectorAll(".carousel-slide")];
  const dots = [...rootEl.querySelectorAll(".carousel-dot")];
  let index = 0;
  let timer = null;

  function show(next) {
    index = (next + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("is-active", i === index));
    dots.forEach((d, i) => d.classList.toggle("is-active", i === index));
  }
  function start() {
    stop();
    timer = setInterval(() => show(index + 1), 5000);
  }
  function stop() {
    if (timer) clearInterval(timer);
    timer = null;
  }

  rootEl.querySelector("#carousel-prev")?.addEventListener("click", () => { show(index - 1); start(); });
  rootEl.querySelector("#carousel-next")?.addEventListener("click", () => { show(index + 1); start(); });
  dots.forEach((d) => d.addEventListener("click", () => { show(Number(d.dataset.dot)); start(); }));
  rootEl.addEventListener("mouseenter", stop);
  rootEl.addEventListener("mouseleave", start);
  start();
}
function renderFooter() {
  return `<footer class="site-footer"><div class="wrap">
    <div class="footer-grid">
      <div class="footer-col stack">
        <a class="brand" href="${path()}"><img src="${root}assets/mark.svg" width="32" height="32" alt="">${esc(shop.name)}</a>
        <p class="muted">${t("Commercial printer rentals, tested used laser printers, and fast repair services in Rawalpindi & Islamabad.", "Rawalpindi aur Islamabad mein printer kiraya, tested used printers aur repair services.")}</p>
        <div class="social-row" aria-label="Social media">
          <a class="social-link" href="${esc(Demo.whatsapp("Assalam o Alaikum"))}" target="_blank" rel="noopener" aria-label="WhatsApp">${icons.wa}</a>
          <a class="social-link" href="https://facebook.com" target="_blank" rel="noopener" aria-label="Facebook">${icons.fb}</a>
          <a class="social-link" href="https://instagram.com" target="_blank" rel="noopener" aria-label="Instagram">${icons.ig}</a>
          <a class="social-link" href="https://youtube.com" target="_blank" rel="noopener" aria-label="YouTube">${icons.yt}</a>
          <a class="social-link" href="https://x.com" target="_blank" rel="noopener" aria-label="X">${icons.x}</a>
        </div>
      </div>
      <div class="footer-col">
        <h3>${t("Pages", "Safhaat")}</h3>
        <ul class="footer-links">
          <li><a href="${path()}">${t("Home", "Home")}</a></li>
          <li><a href="${path("printers")}">${t("Printer Catalog", "Printers")}</a></li>
          <li><a href="${path("rent")}">${t("Rent a Printer", "Kiraya")}</a></li>
          <li><a href="${path("repair")}">${t("Repair Service", "Repair")}</a></li>
          <li><a href="${path("contact")}">${t("Contact & Location", "Rabta")}</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h3>${t("Demo Portal", "Demo Portal")}</h3>
        <ul class="footer-links">
          <li><a href="${path("admin")}">${t("Admin Khata Dashboard", "Admin Khata Dashboard")}</a></li>
          <li><a href="${path("admin")}#rentals">${t("Manage Rentals", "Rentals Manage Karein")}</a></li>
          <li><a href="${path("admin")}#khata">${t("Client Khata", "Client Khata")}</a></li>
          <li><a href="${path("admin")}#machines">${t("Machine Inventory", "Machine Inventory")}</a></li>
        </ul>
      </div>
      <div class="footer-col">
        <h3>${t("Shop Info", "Dukaan ki Maloomat")}</h3>
        <ul class="footer-links">
          <li><span class="muted">${esc(shop.address)}</span></li>
          <li><a href="${esc(Demo.callLink(shop.phone))}">${esc(shop.phone)}</a></li>
          <li><span class="muted">${esc(shop.hours)}</span></li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2026 ${esc(shop.name)} · ${t("Client & Admin Demo", "Client aur Admin Demo")}</span>
      <span>${t("Rawalpindi / Islamabad, Pakistan", "Rawalpindi / Islamabad, Pakistan")}</span>
    </div>
  </div></footer>`;
}
function render() {
  document.documentElement.lang = Demo.lang() === "ur" ? "ur-Latn" : "en";
  const isDark = Demo.theme() === "dark";
  const currentPal = Demo.palette();
  const views = { home, printers: listing, detail: productDetails, rent, repair, contact };
  const chat = t("WhatsApp", "WhatsApp");
  const hello = t("Assalam o Alaikum, I’d like to ask Ehsan Printers about your services.", "Assalam o Alaikum, mujhe Ehsan Printers ki services ki maloomat chahiye.");
  app.innerHTML = `<a class="skip" href="#main">${t("Skip to content", "Asal matn par jayein")}</a>
    <header class="public-header"><div class="navbar"><a class="brand" href="${path()}"><img src="${root}assets/mark.svg" width="28" height="28" alt="">Ehsan Printers</a>
    <nav aria-label="${t("Main navigation", "Bunyadi menu")}">${navItems.map(([route, en, ur]) => `<a href="${path(route)}" ${page === (route || "home") || (page === "detail" && route === "printers") ? 'aria-current="page"' : ""}>${t(en, ur)}</a>`).join("")}</nav>
    <div class="header-actions">
      <div class="language" aria-label="${t("Language", "Zabaan")}"><button type="button" data-lang="en" aria-pressed="${Demo.lang() === "en"}">EN</button><button type="button" data-lang="ur" aria-pressed="${Demo.lang() === "ur"}">UR</button></div>
      <select class="palette-select" data-palette-select aria-label="Color scheme" title="Switch color scheme">
        ${Demo.palettes.map((p) => `<option value="${p.id}"${p.id === currentPal ? " selected" : ""}>${p.label}</option>`).join("")}
      </select>
      <button type="button" class="icon-btn" data-theme-toggle aria-label="${isDark ? "Switch to light mode" : "Switch to dark mode"}" title="${isDark ? "Day mode" : "Night mode"}">${isDark ? icons.sun : icons.moon}</button>
      <a class="button compact primary" href="${path("admin")}">${t("Admin", "Admin")}</a>
      ${callButton("compact call-hide")}
      <button type="button" class="icon-btn menu-toggle" id="open-menu" aria-label="${t("Open menu", "Menu kholein")}" aria-expanded="false">${icons.menu}</button>
    </div>
    </div></header>
    <div class="drawer-backdrop" id="drawer-backdrop"></div>
    <aside class="mobile-drawer" id="mobile-drawer" aria-label="${t("Mobile navigation", "Mobile menu")}" aria-hidden="true">
      <div class="spread">
        <a class="brand" href="${path()}"><img src="${root}assets/mark.svg" width="28" height="28" alt="">Ehsan Printers</a>
        <button type="button" class="icon-btn" id="close-menu" aria-label="${t("Close menu", "Menu band karein")}">${icons.close}</button>
      </div>
      <div class="drawer-nav">
        ${navItems.map(([route, en, ur]) => `<a href="${path(route)}" ${page === (route || "home") || (page === "detail" && route === "printers") ? 'aria-current="page"' : ""}><span>${t(en, ur)}</span><span>→</span></a>`).join("")}
      </div>
      <div class="drawer-section">
        <label>${t("Color scheme", "Rang ki theme")}
          <select data-palette-select aria-label="Color scheme">
            ${Demo.palettes.map((p) => `<option value="${p.id}"${p.id === currentPal ? " selected" : ""}>${p.label}</option>`).join("")}
          </select>
        </label>
        <div class="spread">
          <span class="muted">${t("Display mode", "Mode")}</span>
          <button type="button" class="button compact" data-theme-toggle>${isDark ? icons.sun : icons.moon} ${isDark ? t("Day Mode", "Day Mode") : t("Night Mode", "Night Mode")}</button>
        </div>
        <div class="spread">
          <span class="muted">${t("Language", "Zabaan")}</span>
          <div class="language"><button type="button" data-lang="en" aria-pressed="${Demo.lang() === "en"}">English</button><button type="button" data-lang="ur" aria-pressed="${Demo.lang() === "ur"}">Urdu</button></div>
        </div>
      </div>
      <div class="drawer-section">
        <a class="button primary" href="${path("admin")}">${t("Open Admin Khata Demo", "Admin Khata Demo kholein")}</a>
        ${waLink(chat, hello)}
      </div>
    </aside>
    <main id="main">${views[page]()}</main>
    ${renderFooter()}
    <div class="mobile-contact">${waLink(chat, hello)}${callButton()}</div>`;
  app.querySelectorAll("[data-lang]").forEach((button) => button.addEventListener("click", () => {
    if (Demo.lang() === button.dataset.lang) return;
    Demo.setLang(button.dataset.lang);
    render();
    app.querySelector(`[data-lang="${button.dataset.lang}"]`)?.focus();
  }));
  app.querySelectorAll("[data-palette-select]").forEach((sel) => sel.addEventListener("change", (event) => {
    const val = Demo.setPalette(event.target.value);
    app.querySelectorAll("[data-palette-select]").forEach((other) => { other.value = val; });
  }));
  app.querySelectorAll("[data-theme-toggle]").forEach((btn) => btn.addEventListener("click", () => {
    Demo.setTheme(Demo.theme() === "dark" ? "light" : "dark");
    render();
  }));
  const drawer = document.querySelector("#mobile-drawer");
  const backdrop = document.querySelector("#drawer-backdrop");
  const openBtn = document.querySelector("#open-menu");
  const closeBtn = document.querySelector("#close-menu");
  function setDrawer(open) {
    drawer?.classList.toggle("is-open", open);
    backdrop?.classList.toggle("is-open", open);
    drawer?.setAttribute("aria-hidden", String(!open));
    openBtn?.setAttribute("aria-expanded", String(open));
    if (open) closeBtn?.focus();
  }
  openBtn?.addEventListener("click", () => setDrawer(true));
  closeBtn?.addEventListener("click", () => setDrawer(false));
  backdrop?.addEventListener("click", () => setDrawer(false));
  app.querySelectorAll("[data-wa]").forEach((link) => link.addEventListener("click", () => Demo.countTap()));
  if (page === "home") initializeCarousel();
  if (page === "printers") initializeListing();
  if (page === "rent") initializeRental();
  if (page === "repair") initializeRepair();
}

render();
