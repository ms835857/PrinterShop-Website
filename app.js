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

function waLink(label, message, small = false) {
  return `<a class="button wa${small ? " compact" : ""}" data-wa href="${esc(Demo.whatsapp(message))}" target="_blank" rel="noopener">${label}</a>`;
}
function callButton() {
  const url = Demo.callLink(shop.phone);
  return url ? `<a class="button" href="${url}">${t("Call", "Call karein")}</a>` :
    `<a class="button" href="${path("contact")}#phone">${t("Call", "Call karein")}</a>`;
}
function publicStatus(product) {
  if (product.uses.includes("buy")) return t("In stock · sample", "Dastiyab · demo");
  const state = Demo.load();
  const available = state.machines.filter((machine) => machine.type === product.type &&
    machine.status === "Available" && machine.purpose !== "Sale" && !Demo.onRent(state, machine.code) &&
    !Demo.conflict(state, machine.code, Demo.today(), Demo.today())).length;
  return available ? t("Available in demo", "Demo mein dastiyab") : t("Check dates", "Tareekhein check karein");
}
function card(product) {
  const mode = product.uses[0];
  return `<article class="product card">
    <a class="product-photo" href="${path("printers/detail")}?model=${product.id}"><img src="${root}assets/${product.image}.webp" alt="${t("Illustration of the printer class", "Printer ki qisam ki namoonay ki tasveer")}" loading="lazy" width="170" height="139"><span class="pill">${publicStatus(product)}</span></a>
    <div class="product-content"><h3>${product.brand} ${product.model}</h3>
    <p>${product.size} · ${t("Mono", "Black-and-white")} · ${product.ppm} ppm</p>
    <div class="spread"><strong>${money(product.price)}${mode === "rent" ? ` <small>/ ${t("day", "din")}</small>` : ""}</strong><a class="button compact" href="${path("printers/detail")}?model=${product.id}">${t("Details", "Tafseel")}</a></div></div>
  </article>`;
}
function detailsList() {
  return `<dl class="facts">
    <div><dt>${t("Address and landmark", "Pata aur nishani")}</dt><dd>${esc([shop.address, shop.landmark].filter(Boolean).join(" · ") || t("Shop address to be confirmed", "Dukaan ka pata tasdeeq ke baad"))}</dd></div>
    <div id="phone"><dt>${t("Phone and WhatsApp", "Phone aur WhatsApp")}</dt><dd>${esc(shop.phone || t("Shop number to be confirmed", "Dukaan ka number tasdeeq ke baad"))}</dd></div>
    <div><dt>${t("Hours", "Auqaat")}</dt><dd>${esc(shop.hours || t("Opening hours to be confirmed", "Dukaan ke auqaat tasdeeq ke baad"))}</dd></div>
    <div><dt>${t("Friday prayer break", "Jumay ki namaz ka waqfa")}</dt><dd>${esc(shop.friday || t("To be confirmed", "Tasdeeq baqi hai"))}</dd></div>
    <div><dt>${t("Sunday", "Itwaar")}</dt><dd>${esc(shop.sunday || t("To be confirmed", "Tasdeeq baqi hai"))}</dd></div>
    <div><dt>${t("Accepted payments", "Adaigi ke tareeqay")}</dt><dd>${esc(shop.payments || t("To be confirmed", "Tasdeeq baqi hai"))}</dd></div>
  </dl>`;
}
function mapLink() {
  return shop.map ? `<a class="button" href="${esc(shop.map)}" target="_blank" rel="noopener">${t("Shop map", "Dukaan ka naqsha")}</a>` :
    `<a class="button" href="https://www.google.com/maps/search/?api=1&amp;query=Rawalpindi+Islamabad" target="_blank" rel="noopener">${t("View region on Maps", "Ilaqay ka naqsha dekhein")}</a><p class="muted">${t("Regional reference. Shop pin is pending confirmation.", "Yeh ilaqay ka naqsha hai. Dukaan ka pin tasdeeq ke baad.")}</p>`;
}
function home() {
  return `<section class="home-hero">
    <div class="wrap hero-layout">
      <div><p class="muted">Ehsan Printers · Rawalpindi / Islamabad <small>${t("(demo area)", "(demo ilaqa)")}</small></p>
      <h1>${t("Printer rental, sales and repair", "Printer kiraye par, sale aur repair")}</h1>
      <p>${t("Rent equipment for an event or office, shop for a printer, or ask about a repair.", "Event ya office ke liye printer kiraye par lein, printer khareedein ya repair ki maloomat lein.")}</p>
      <div class="actions"><a class="button primary" href="${path("rent")}">${t("Rent", "Kiraya")}</a><a class="button" href="${path("printers")}?use=buy">${t("Buy", "Kharid")}</a><a class="button" href="${path("repair")}">${t("Repair", "Repair")}</a></div></div>
      <figure class="hero-photo"><img src="${root}assets/copier.webp" width="103" height="167" alt=""><img src="${root}assets/laser.webp" width="170" height="139" alt=""><figcaption>${t("Illustrative equipment", "Namoonay ki machines")}</figcaption></figure>
    </div>
  </section>
  <section class="wrap section"><h2>${t("Featured printers", "Khaas printers")}</h2><p class="muted">${t("Demo prices and illustrative photos.", "Demo qeematein aur namoonay ki tasveerein.")}</p><div class="products">${products.map(card).join("")}</div></section>
  <section class="surface section"><div class="wrap"><h2>${t("How renting works", "Kiraya kaise kaam karta hai")}</h2>
    <ol class="steps"><li><strong>${t("Request", "Request bhejein")}</strong><span>${t("Pick a machine and dates.", "Machine aur tareekhein chunein.")}</span></li>
    <li><strong>${t("Confirm and deposit", "Tasdeeq aur deposit")}</strong><span>${t("Agree on the quote and deposit with the shop.", "Dukaan se qeemat aur deposit tay karein.")}</span></li>
    <li><strong>${t("Delivery", "Delivery")}</strong><span>${t("Arrange delivery or collection.", "Delivery ya pickup tay karein.")}</span></li>
    <li><strong>${t("Return", "Wapsi")}</strong><span>${t("Check the machine and settle the final bill.", "Machine check karwa kar aakhri bill ada karein.")}</span></li></ol></div></section>
  <section class="wrap section split"><div><h2>${t("Visit or contact the shop", "Dukaan se rabta karein")}</h2>${detailsList()}</div><div class="card contact-map"><h3>${t("Location", "Maqaam")}</h3>${mapLink()}</div></section>`;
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
    <p class="muted">${t("Sample stock, prices and photos.", "Namoonay ka stock, qeematein aur tasveerein.")}</p>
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
  const gradeText = { A: t("Light cosmetic wear", "Halkay istemal ke nishan"), B: t("Visible wear, fully functional in this sample listing", "Istemal ke nishan, demo mein kaam karne wali machine"), C: t("Heavy cosmetic wear", "Zyada istemal ke nishan") };
  return `<section class="wrap section"><a class="text-link" href="${path("printers")}">${t("All printers", "Sab printers")}</a>
    <div class="split detail"><div class="product-photo large"><img src="${root}assets/${product.image}.webp" alt="${t("Illustrative printer photo", "Printer ki namoonay ki tasveer")}"><span class="pill">${t("Illustrative photo", "Namoonay ki tasveer")}</span></div>
    <div class="stack"><h1>${product.brand} ${product.model}</h1><p class="muted">${publicStatus(product)} · ${t("Demo pricing", "Demo qeemat")}</p><h2>${money(product.price)}${product.uses.includes("rent") ? ` / ${t("day", "din")}` : ""}</h2>
    <dl class="facts"><div><dt>${t("Speed", "Raftar")}</dt><dd>${product.ppm} ppm</dd></div><div><dt>${t("Print", "Print")}</dt><dd>${t("Monochrome", "Black-and-white")} · ${product.size}</dd></div>
    <div><dt>${t("Duplex", "Dono taraf print")}</dt><dd>${product.duplex === "Varies" ? t("Depends on unit", "Unit par munhasir") : t("Automatic", "Khudkar")}</dd></div><div><dt>${t("Connectivity", "Connection")}</dt><dd>${product.network}</dd></div>
    <div><dt>${t("Toner", "Toner")}</dt><dd>${product.toner} · ${money(product.tonerPrice)} · ~Rs ${(product.tonerPrice / product.yield).toFixed(2)} / ${t("page", "safha")}</dd></div>
    <div><dt>${t("Best for", "Behtar istemal")}</dt><dd>${product.type === "copier" ? t("Office copying and scanning", "Office copy aur scan") : t("Office documents and handouts", "Office documents aur handouts")}</dd></div></dl>
    <div class="actions">${waLink(t("Ask on WhatsApp", "WhatsApp par poochein"), `Assalam o Alaikum, I’m interested in the ${product.brand} ${product.model} (${money(product.price)} demo price). Please confirm availability and details.`)}
    ${product.uses.includes("rent") ? `<a class="button" href="${path("rent")}?type=${product.type}">${t("Choose rental dates", "Kiraye ki tareekhein chunein")}</a>` : ""}</div></div></div>
    <article class="card pad"><h2>${t("Used machine condition", "Istemaal shuda machine ki haalat")}</h2><p class="muted">${t("Illustrative condition record. Confirm the exact unit with the shop.", "Yeh namoonay ka record hai. Asal unit dukaan se tasdeeq karein.")}</p>
    <dl class="facts"><div><dt>${t("Page count", "Safhon ki tadaad")}</dt><dd>${product.count.toLocaleString("en-PK")}</dd></div><div><dt>${t("Grade", "Grade")}</dt><dd>${product.grade} · ${gradeText[product.grade]}</dd></div>
    <div><dt>${t("Warranty", "Warranty")}</dt><dd>${product.warranty ? `${product.warranty} ${t("sample days", "demo din")}` : t("Confirm with shop", "Dukaan se tasdeeq karein")}</dd></div>
    <div><dt>${t("Test print photo", "Test print ki tasveer")}</dt><dd>${t("Pending photo of the exact unit", "Asal unit ki tasveer baqi hai")}</dd></div>
    <div><dt>${t("In the box", "Box mein")}</dt><dd>${t("Printer and power cable (sample)", "Printer aur power cable (demo)")}</dd></div></dl></article>
  </section>`;
}
function checks(name, values) {
  return values.map(([en, ur]) => `<label class="check"><input type="checkbox" name="${name}" value="${esc(en)}"> ${t(en, ur)}</label>`).join("");
}
function rent() {
  return `<section class="wrap section"><h1>${t("Rent a printer", "Printer kiraye par lein")}</h1>
    <p class="muted">${t("Choose the equipment and dates to get a demo estimate.", "Demo andazay ke liye machine aur tareekhein chunein.")}</p>
    <div class="split rental-layout"><form id="rental-form" class="card pad stack">
    <p id="rent-progress" class="step-label" role="status">${t("Step 1 of 2", "Marhala 1 az 2")}</p>
    <fieldset class="stack" id="rent-step-one"><legend>${t("What do you need?", "Aap ko kya chahiye?")}</legend>
    ${select("use", t("Use", "Istemal"), useOptions)}
    <div class="form-grid"><label>${t("Machine type", "Machine ki qisam")}<select name="type">${options(Object.entries(rates).map(([type, rate]) => [type, rate.name, rate.ur]))}</select></label>
      <label>${t("Quantity", "Tadaad")}<input type="number" name="quantity" min="1" max="12" value="1" required></label></div>
    <label>${t("Expected pages, if known", "Mutawaqqa safhay, agar maloom hon")}<input type="number" min="0" max="1000000" name="pages" placeholder="${t("Not sure", "Maloom nahi")}"></label>
    <div class="form-grid"><label>${t("Start date", "Shuru ki tareekh")}<input name="start" type="date" required></label><label>${t("Return date", "Wapsi ki tareekh")}<input name="end" type="date" required></label></div>
    <button type="button" class="button primary" id="rent-next">${t("Continue", "Agay barhein")}</button></fieldset>
    <fieldset class="stack" id="rent-step-two" hidden disabled><legend>${t("Where and who?", "Kahan aur kis ke liye?")}</legend>
    <div class="form-grid"><label>${t("Name", "Naam")}<input name="name" required maxlength="80" autocomplete="name"></label>
    <label>${t("Mobile", "Mobile number")}<input name="phone" type="tel" required maxlength="20" placeholder="0300-0000000"></label></div>
    <label class="check"><input type="checkbox" name="different"> ${t("WhatsApp is different", "WhatsApp number alag hai")}</label>
    <label id="alt-phone" hidden>${t("WhatsApp number", "WhatsApp number")}<input name="alt" type="tel" maxlength="20" disabled></label>
    <label>${t("Area and venue address", "Ilaqa aur venue ka pata")}<textarea name="venue" rows="2" required maxlength="180"></textarea></label>
    <fieldset class="chips"><legend>${t("Needs", "Zarooriyat")}</legend>${checks("needs", needsOptions)}</fieldset>
    <div class="actions"><button class="button wa" type="submit">${t("Send on WhatsApp", "WhatsApp par bhejein")}</button><button class="button" type="button" id="rent-back">${t("Back", "Wapas")}</button></div></fieldset>
    <p id="rent-feedback" class="muted" role="status"></p></form>
    <aside class="card pad stack"><h2>${t("Rental estimate", "Kiraye ka andaza")}</h2><div id="estimate"><p>${t("Choose dates to see an estimate.", "Andazay ke liye tareekhein chunein.")}</p></div>
    <p><strong>${t("Final amount confirmed by the shop.", "Aakhri raqam dukaan tasdeeq karegi.")}</strong></p>
    <p>${t("To confirm a rental, the shop asks for CNIC, advance and security deposit.", "Kiraye ki tasdeeq ke liye dukaan CNIC, advance aur security deposit mangti hai.")}</p>
    <p class="muted">${t("Use fictional details. Demo requests appear in the owner view in this browser.", "Farzi maloomat dein. Demo requests isi browser mein dukaan walay ke view mein dikhengi.")}</p></aside></div></section>`;
}
function repair() {
  return `<section class="wrap section narrow"><h1>${t("Request a repair", "Repair ki request bhejein")}</h1>
    <p class="muted">${t("Attach a photo or video after WhatsApp opens.", "WhatsApp khulne ke baad tasveer ya video attach karein.")}</p>
    <form id="repair-form" class="card pad stack">
      <div class="form-grid"><label>${t("Brand", "Brand")}<input name="brand" required maxlength="60"></label><label>${t("Model", "Model")}<input name="model" required maxlength="60"></label></div>
      <fieldset class="chips"><legend>${t("Problem", "Masla")}</legend>${problemOptions.map(([en, ur], i) => `<label class="check"><input type="radio" name="problem" value="${esc(en)}" ${i === 0 ? "required" : ""}> ${t(en, ur)}</label>`).join("")}</fieldset>
      ${select("service", t("Service", "Service"), [["Drop-off", "Dukaan par dein"], ["Pickup", "Pickup"], ["On-site", "Mauqay par"]])}
      <label>${t("Notes (optional)", "Mazeed tafseel (ikhtiyari)")}<textarea name="notes" maxlength="350" rows="3"></textarea></label>
      <p class="muted">${t("Diagnosis or visit charges will be confirmed by the shop.", "Check ya visit ki fees dukaan tasdeeq karegi.")}</p>
      <button type="submit" class="button wa">${t("Send on WhatsApp", "WhatsApp par bhejein")}</button>
    </form></section>`;
}
function contact() {
  return `<section class="wrap section"><h1>${t("Contact Ehsan Printers", "Ehsan Printers se rabta")}</h1>
    <div class="split detail"><div class="card pad stack">${detailsList()}<div class="actions">${shop.phone ? callButton() : ""}${waLink(t("Chat on WhatsApp", "WhatsApp par baat karein"), "Assalam o Alaikum, I’d like to ask Ehsan Printers about your services.")}</div></div>
    <div class="card contact-map"><h2>${t("Location", "Maqaam")}</h2>${mapLink()}<p>${t("Shop photo and reviews will be added when supplied.", "Asal dukaan ki tasveer aur reviews milne par shamil honge.")}</p></div></div></section>`;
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
  fields.start.min = Demo.today();
  function update() {
    fields.end.min = fields.start.value || Demo.today();
    fields.end.max = fields.start.value ? Demo.isoShift(fields.start.value, 364) : "";
    const quote = Demo.quote(fields.type.value, fields.start.value, fields.end.value, Number(fields.quantity.value));
    if (!quote || !fields.quantity.validity.valid) {
      estimate.innerHTML = `<p>${t("Choose valid dates and quantity.", "Durust tareekhein aur tadaad chunein.")}</p>`;
      return;
    }
    const requestedPages = Number(fields.pages.value);
    const extra = Math.max(0, requestedPages - quote.included * Number(fields.quantity.value)) * quote.extra;
    estimate.innerHTML = `<dl class="facts">
      <div><dt>${t("Rent", "Kiraya")}</dt><dd>${money(quote.rent)}</dd></div>
      <div><dt>${t("Delivery / setup", "Delivery / setup")}</dt><dd>${t("On quote", "Quote par")}</dd></div>
      <div><dt>${t("Security deposit", "Security deposit")}</dt><dd>${money(quote.deposit)}</dd></div>
      <div><dt>${t("Included pages / machine", "Har machine mein shamil safhay")}</dt><dd>${quote.included.toLocaleString("en-PK")}</dd></div>
      <div><dt>${t("Extra page rate", "Mazeed safhay ka rate")}</dt><dd>${money(quote.extra)}</dd></div>
      ${extra ? `<div><dt>${t("Estimated extra pages charge", "Mazeed safhon ka andazay ka kharcha")}</dt><dd>${money(extra)}</dd></div>` : ""}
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
    feedback.replaceChildren(document.createTextNode(t(`Demo request ${request.id} saved. `, `Demo request ${request.id} save ho gayi. `)), link);
    form.querySelector("[type=submit]").disabled = true;
  });
  update();
}
function initializeRepair() {
  document.querySelector("#repair-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    launchWhatsApp([
      t("Assalam o Alaikum, I’d like to request a printer repair.", "Assalam o Alaikum, mujhe printer repair karwana hai."),
      `Printer: ${fields.brand.trim()} ${fields.model.trim()}`, `${t("Problem", "Masla")}: ${fields.problem}`, `Service: ${fields.service}`,
      ...(fields.notes.trim() ? [`${t("Notes", "Tafseel")}: ${fields.notes.trim()}`] : []),
    ].join("\n"));
  });
}
function render() {
  document.documentElement.lang = Demo.lang() === "ur" ? "ur-Latn" : "en";
  const views = { home, printers: listing, detail: productDetails, rent, repair, contact };
  const chat = t("WhatsApp", "WhatsApp");
  const hello = t("Assalam o Alaikum, I’d like to ask Ehsan Printers about your services.", "Assalam o Alaikum, mujhe Ehsan Printers ki services ki maloomat chahiye.");
  app.innerHTML = `<a class="skip" href="#main">${t("Skip to content", "Asal matn par jayein")}</a>
    <header class="public-header"><div class="wrap navbar"><a class="brand" href="${path()}"><img src="${root}assets/mark.svg" width="36" height="36" alt="">Ehsan Printers</a>
    <div class="header-actions"><div class="language" aria-label="${t("Language", "Zabaan")}"><button type="button" data-lang="en" aria-pressed="${Demo.lang() === "en"}">EN</button><button type="button" data-lang="ur" aria-pressed="${Demo.lang() === "ur"}">Roman Urdu</button></div>${callButton()}</div>
    <nav aria-label="${t("Main navigation", "Bunyadi menu")}">${navItems.map(([route, en, ur]) => `<a href="${path(route)}" ${page === (route || "home") || (page === "detail" && route === "printers") ? 'aria-current="page"' : ""}>${t(en, ur)}</a>`).join("")}</nav></div></header>
    <main id="main">${views[page]()}</main>
    <footer><div class="wrap footer-layout"><strong>Ehsan Printers</strong><span>${esc(shop.address || t("Rawalpindi / Islamabad · Demo area", "Rawalpindi / Islamabad · Demo ilaqa"))}</span><a class="text-link" href="${path("contact")}">${t("Address, hours and contact", "Pata, auqaat aur rabta")}</a><span>${t("Client preview", "Client demo")}</span></div></footer>
    <div class="mobile-contact">${waLink(chat, hello)}${callButton()}</div>`;
  app.querySelectorAll("[data-lang]").forEach((button) => button.addEventListener("click", () => {
    if (Demo.lang() === button.dataset.lang) return;
    Demo.setLang(button.dataset.lang);
    render();
    app.querySelector(`[data-lang="${button.dataset.lang}"]`).focus();
  }));
  app.querySelectorAll("[data-wa]").forEach((link) => link.addEventListener("click", () => Demo.countTap()));
  if (page === "printers") initializeListing();
  if (page === "rent") initializeRental();
  if (page === "repair") initializeRepair();
}

render();
