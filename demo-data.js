"use strict";

const Demo = (() => {
  const key = "ehsan-printers-demo-v3";
  const languageKey = "ehsan-printers-language";
  const themeKey = "ehsan-printers-theme";
  const paletteKey = "ehsan-printers-palette";
  const palettes = [
    { id: "artisan", label: "Artisan Press" },
    { id: "toner", label: "Toner & Brass" },
    { id: "cmyk", label: "CMYK Studio" },
  ];

  const shop = {
    name: "Ehsan Printers",
    whatsapp: "0300-5551234",
    phone: "051-5551234",
    email: "info@ehsanprinters.pk",
    address: "Shop 14, Ground Floor, Al-Rehman Plaza, Bank Road, Saddar, Rawalpindi",
    landmark: "Opposite GPO · Near Saddar Metro Station",
    hours: "Mon – Sat · 10:00 AM – 8:30 PM",
    friday: "1:00 PM – 2:30 PM (Jummah Break)",
    sunday: "Closed (On-call for event rentals)",
    map: "https://www.google.com/maps/search/?api=1&query=Bank+Road+Saddar+Rawalpindi",
    payments: "Cash, Bank Transfer, Raast, JazzCash, Easypaisa, Cheque",
  };

  const rates = {
    laser: { name: "A4 mono laser", ur: "A4 black-and-white laser", prices: [1500, 4500, 8000], pages: [500, 1500, 3000], extra: 3, deposit: [5000, 5000] },
    copier: { name: "Copier (print, copy, scan)", ur: "Copier (print, copy, scan)", prices: [2000, 6000, 12000], pages: [700, 2500, 5000], extra: 2, deposit: [15000, 12000] },
  };

  const modes = ["Cash", "Bank transfer", "Raast", "JazzCash", "Easypaisa", "Cheque"];
  const repairStatuses = ["Received", "Diagnosing", "Waiting for approval", "Waiting for parts", "Ready", "Delivered", "Not repairable / Returned"];
  const money = (amount) => `Rs ${Number(amount).toLocaleString("en-PK")}`;
  const escape = (value = "") => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
  const uid = (prefix) => `${prefix}-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const localDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "numeric", month: "2-digit", day: "2-digit" });
  const dayLabel = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
  const today = () => localDate.format(new Date());
  const date = (value) => value ? dayLabel.format(new Date(`${value}T00:00:00Z`)) : "—";
  const isoShift = (value, days) => new Date(Date.parse(`${value}T00:00:00Z`) + days * 86400000).toISOString().slice(0, 10);
  const daysBetween = (start, end) => Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86400000) + 1;

  function theme() {
    const stored = localStorage.getItem(themeKey);
    if (stored === "dark" || stored === "light") return stored;
    return "light";
  }

  function palette() {
    const stored = localStorage.getItem(paletteKey);
    return palettes.some((p) => p.id === stored) ? stored : "artisan";
  }

  function applyTheme(value = theme(), pal = palette()) {
    const next = value === "dark" ? "dark" : "light";
    const nextPal = palettes.some((p) => p.id === pal) ? pal : "artisan";
    document.documentElement.dataset.theme = next;
    document.documentElement.dataset.palette = nextPal;
    const meta = document.querySelector('meta[name="theme-color"]');
    const bgMap = {
      artisan: { light: "#f6f2ea", dark: "#141210" },
      toner: { light: "#f3f4ef", dark: "#0d1310" },
      cmyk: { light: "#f2f0f4", dark: "#110e16" },
    };
    if (meta) meta.setAttribute("content", bgMap[nextPal][next]);
    return next;
  }

  function setTheme(value) {
    localStorage.setItem(themeKey, value);
    return applyTheme(value, palette());
  }

  function setPalette(value) {
    localStorage.setItem(paletteKey, value);
    applyTheme(theme(), value);
    return palette();
  }

  applyTheme();

  function quote(type, start, end, quantity = 1) {
    const rate = rates[type];
    const duration = daysBetween(start, end);
    if (!rate || !Number.isInteger(duration) || duration < 1 || duration > 365) return null;
    const plans = [1, 7, 30];
    const results = [{ rent: 0, included: 0, periods: [0, 0, 0] }];
    for (let day = 1; day <= duration; day++) {
      results[day] = plans.map((period, index) => {
        const previous = results[Math.max(0, day - period)];
        const periods = [...previous.periods];
        periods[index]++;
        return { rent: previous.rent + rate.prices[index], included: previous.included + rate.pages[index], periods };
      }).sort((a, b) => a.rent - b.rent || b.included - a.included)[0];
    }
    const { rent, included, periods } = results[duration];
    return {
      duration, unitRent: rent, rent: rent * quantity, included, extra: rate.extra, periods,
      deposit: rate.deposit[Number(periods[2] > 0)] * quantity,
    };
  }

  function entry(kind, amount, meta = {}) {
    return { id: uid(kind === "payment" ? "PAY" : "LED"), kind, amount, date: today(), ...meta };
  }

  function client(name, index) {
    return { name, phone: `0300-00000${String(index).padStart(2, "0")}`, demoPhone: true };
  }

  function seed() {
    const t = today();
    const shift = (offset) => isoShift(t, offset);
    const catalogModels = [
      { type: "laser", model: "HP LaserJet Enterprise M506", purpose: "Rent" },
      { type: "laser", model: "HP LaserJet Pro M404dn", purpose: "Both" },
      { type: "copier", model: "Canon imageRUNNER 2520", purpose: "Rent" },
      { type: "copier", model: "Canon imageRUNNER 2625i", purpose: "Rent" },
      { type: "laser", model: "HP LaserJet Pro M402dne", purpose: "Sale" },
      { type: "laser", model: "HP LaserJet P2055dn", purpose: "Both" },
      { type: "copier", model: "Canon imageRUNNER 2520", purpose: "Rent" },
      { type: "laser", model: "Brother MFC-L2710DW", purpose: "Both" },
    ];
    const machines = Array.from({ length: 16 }, (_, index) => {
      const spec = catalogModels[index % catalogModels.length];
      let status = "Available";
      if (index === 11 || index === 14) status = "In maintenance";
      if (index === 15) status = "Sold";
      return {
        code: `EP-${String(index + 1).padStart(3, "0")}`,
        serial: `SN-${2401 + index}`,
        type: spec.type,
        model: spec.model,
        purpose: spec.purpose,
        status,
        meter: 12400 + index * 2450,
        cost: index % 2 === 0 ? 45000 + index * 3000 : null,
      };
    });

    function activeRental(id, customer, use, venue, start, end, type, indices, rent, extra, included, deposit, paid, mode = "Cash", observed = []) {
      const delivery = id === "R3" ? 0 : 1000;
      const chargeDate = id === "R3" ? shift(-5) : start;
      return {
        id, client: customer, use, event: customer.name, venue,
        start, end, type, quantity: indices.length, status: "Out",
        terms: { rent, included, extra: rates[type].extra, delivery, deposit, toner: "Included", paper: "Customer", late: 0, damage: 0, discount: 0 },
        items: indices.map((index, i) => ({
          code: machines[index].code,
          out: { date: start, meter: machines[index].meter - (observed[i] || 0), toner: "Full", cables: "All present", trays: "All present", signed: customer.name, receiver: customer.name },
        })),
        deposits: [{ action: "Held", amount: deposit, date: start }],
        ledger: [
          entry("charge", rent + delivery, { date: chargeDate, note: id === "R3" ? "Monthly office rental" : "Rent and delivery" }),
          ...(extra ? [entry("charge", extra, { date: chargeDate, note: "Meter overage" })] : []),
          entry("payment", paid, { date: chargeDate, mode, checked: mode !== "Cash", note: "Advance payment" }),
        ],
      };
    }

    const r1 = activeRental("R1", client("City Exhibition", 1), "Exhibition", "Pak-China Friendship Centre, Islamabad", shift(-2), t, "laser", [0, 1], 9000, 0, 1500, 10000, 4000, "JazzCash");
    const r2 = activeRental("R2", client("Atlas Training", 2), "Exam", "F-8 Markaz, Islamabad", shift(-9), shift(-2), "copier", [2], 6000, 0, 2500, 15000, 3000, "Cash");
    const r3 = activeRental("R3", client("Northside Academy", 3), "Office (monthly)", "Satellite Town, Rawalpindi", shift(-10), shift(20), "copier", [3, 6], 24000, 1200, 5000, 24000, 15000, "Bank transfer", [5600, 4100]);

    const r4 = {
      id: "R4", client: client("Pearl Continental Event", 4), use: "Wedding/event", event: "Annual Summit",
      venue: "The Mall Road, Rawalpindi", start: t, end: shift(3), type: "laser", quantity: 1, status: "Confirmed",
      terms: { rent: 6000, included: 1500, extra: 3, delivery: 1000, deposit: 5000, toner: "Included", paper: "Customer", late: 0, damage: 0, discount: 0 },
      items: [{ code: machines[5].code }],
      deposits: [{ action: "Held", amount: 5000, date: t }],
      ledger: [
        entry("charge", 7000, { date: t, note: "Confirmed rent and delivery" }),
        entry("payment", 3500, { date: t, mode: "Raast", checked: true, note: "Booking advance" }),
      ],
    };

    const r5 = {
      id: "R5", client: client("Crescent Law Associates", 5), use: "Office (monthly)", event: "Tribunal Hearing",
      venue: "District Courts, Rawalpindi", start: shift(-14), end: shift(-7), type: "copier", quantity: 1, status: "Returned",
      terms: { rent: 6000, included: 2500, extra: 2, delivery: 1000, deposit: 15000, toner: "Included", paper: "Customer", late: 500, damage: 0, discount: 0 },
      items: [{
        code: machines[8].code,
        out: { date: shift(-14), meter: machines[8].meter - 3200, toner: "Full", cables: "All present", trays: "All present", signed: "Tariq", receiver: "Tariq" },
        in: { date: shift(-7), meter: machines[8].meter, toner: "Half", cables: "All present", trays: "All present", signed: "Tariq", receiver: "Tariq" },
      }],
      deposits: [{ action: "Held", amount: 15000, date: shift(-14) }, { action: "Refunded", amount: 15000, date: shift(-7), note: "Machine returned clean" }],
      ledger: [
        entry("charge", 7000, { date: shift(-14), note: "Rent and delivery" }),
        entry("charge", 1900, { date: shift(-7), note: "Return reconciliation · 700 extra pages + late" }),
        entry("payment", 5400, { date: shift(-7), mode: "Easypaisa", checked: true, note: "Partial settlement" }),
      ],
    };

    const r6 = {
      id: "R6", client: client("Metro Tech Expo", 6), use: "Exhibition", event: "Tech Expo 2026",
      venue: "Jinnah Convention Centre, Islamabad", start: shift(-20), end: shift(-18), type: "laser", quantity: 1, status: "Closed",
      terms: { rent: 4500, included: 1500, extra: 3, delivery: 1000, deposit: 5000, toner: "Included", paper: "Shop", late: 0, damage: 0, discount: 500 },
      items: [{
        code: machines[7].code,
        out: { date: shift(-20), meter: machines[7].meter - 900, toner: "Full", cables: "All present", trays: "All present", signed: "Saad", receiver: "Saad" },
        in: { date: shift(-18), meter: machines[7].meter, toner: "Full", cables: "All present", trays: "All present", signed: "Saad", receiver: "Saad" },
      }],
      deposits: [{ action: "Held", amount: 5000, date: shift(-20) }, { action: "Refunded", amount: 5000, date: shift(-18) }],
      ledger: [
        entry("charge", 5500, { date: shift(-20), note: "Rent and delivery" }),
        entry("discount", 500, { date: shift(-18), note: "Repeat client discount" }),
        entry("payment", 5000, { date: shift(-18), mode: "Cash", note: "Full settlement" }),
      ],
    };

    const req1 = {
      id: "REQ-2041", status: "Request", created: t, source: "Website",
      client: client("Al-Noor Marriage Hall", 7), use: "Wedding/event", event: "Walima Desk",
      type: "laser", quantity: 1, pages: "400", start: shift(1), end: shift(2),
      venue: "Murree Road, Rawalpindi", needs: ["Delivery", "Setup"], items: [], deposits: [], ledger: [],
    };

    const req2 = {
      id: "REQ-2042", status: "Request", created: t, source: "Website",
      client: client("Beaconhouse Exam Cell", 8), use: "Exam", event: "Mock Exams",
      type: "copier", quantity: 2, pages: "4500", start: shift(2), end: shift(8),
      venue: "G-11/3, Islamabad", needs: ["Delivery", "Setup", "Paper", "Extra toner"], items: [], deposits: [], ledger: [],
    };

    return {
      version: 3,
      seedDate: t,
      machines,
      rentals: [req1, req2, r4, r1, r2, r3, r5, r6],
      repairs: [
        { id: "RP-101", client: client("Zainab Graphics", 9), model: "HP LaserJet P2055dn", status: "Diagnosing", estimate: 2500, advance: 0, warranty: 30, accessories: "Power cable", problem: "Paper jam in fuser assembly", approved: false, ledger: [] },
        { id: "RP-102", client: client("Bilal Associates", 10), model: "Canon LBP2900", status: "Waiting for parts", estimate: 4500, advance: 1500, warranty: 30, accessories: "USB + Toner", problem: "Light print quality & roller slip", approved: true, ledger: [] },
        { id: "RP-103", client: client("Sanaullah Traders", 11), model: "Epson EcoTank L3150", status: "Ready", estimate: 3000, advance: 1000, warranty: 15, accessories: "Power adapter", problem: "Wi-Fi board & head cleaning", approved: true, ledger: [] },
        { id: "RP-104", client: client("Apex Coaching", 12), model: "HP LaserJet M402dne", status: "Ready", estimate: 4200, advance: 1500, warranty: 30, accessories: "None", problem: "Toner sensor & main gear noise", approved: true, ledger: [] },
        { id: "RP-105", client: client("Faisal Law Chamber", 13), model: "Canon imageRUNNER 2520", status: "Waiting for approval", estimate: 11500, advance: 0, warranty: 60, accessories: "On-site visit", problem: "Drum unit replacement needed", approved: false, ledger: [] },
        { id: "RP-106", client: client("Hamza Studio", 14), model: "Brother DCP-T520W", status: "Received", estimate: 2000, advance: 0, warranty: 0, accessories: "Power cord", problem: "No power after voltage surge", approved: false, ledger: [] },
        {
          id: "RP-107", client: client("Capital Builders", 15), model: "HP LaserJet M404dn", status: "Delivered", estimate: 3800, advance: 1000, warranty: 30, accessories: "Power + USB", problem: "Full service & pickup roller", approved: true,
          ledger: [
            entry("charge", 3800, { date: shift(-3), note: "Repair delivered" }),
            entry("payment", 1000, { date: shift(-3), mode: "Cash", note: "Repair advance" }),
            entry("payment", 2000, { date: shift(-1), mode: "Cheque", cheque: "Received", checked: false, note: "CHQ-8821" }),
          ],
        },
      ],
      taps: 14,
    };
  }

  function save(state) {
    localStorage.setItem(key, JSON.stringify(state));
    return state;
  }
  function load() {
    const raw = localStorage.getItem(key);
    if (!raw) return save(seed());
    const state = JSON.parse(raw);
    if (!state.edited && state.seedDate !== today()) return save({ ...seed(), taps: state.taps || 0 });
    return state;
  }
  function change(update) {
    const state = load();
    update(state);
    state.edited = true;
    return save(state);
  }
  function countTap() {
    const state = load();
    state.taps += 1;
    save(state);
  }
  function normalize(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    return /^03\d{9}$/.test(digits) ? `92${digits.slice(1)}` : /^923\d{9}$/.test(digits) ? digits : "";
  }
  function whatsapp(message = "", phone = shop.whatsapp) {
    const target = normalize(phone);
    return `https://wa.me/${target}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
  }
  function callLink(phone) {
    const digits = String(phone || "").replace(/\D/g, "");
    const normalized = normalize(phone);
    if (normalized) return `tel:+${normalized}`;
    return /^0\d{8,10}$/.test(digits) ? `tel:+92${digits.slice(1)}` : "";
  }
  function lang() { return localStorage.getItem(languageKey) === "ur" ? "ur" : "en"; }
  function setLang(value) { localStorage.setItem(languageKey, value); }
  function signed(item) {
    if (item.voided || (item.mode === "Cheque" && item.cheque !== "Cleared")) return 0;
    return item.kind === "charge" ? item.amount : -item.amount;
  }
  const balance = (record) => record.ledger.reduce((total, item) => total + signed(item), 0);
  const held = (rental) => rental.deposits.reduce((total, item) => total + (item.action === "Held" ? item.amount : -item.amount), 0);
  const openItems = (rental) => rental.items.filter((item) => item.out && !item.in);
  const maintenance = (machine) => machine.status === "In maintenance";
  const onRent = (state, code) => state.rentals.some((rental) => openItems(rental).some((item) => item.code === code));
  function conflict(state, code, start, end, exceptId) {
    return state.rentals.some((rental) => rental.id !== exceptId &&
      ["Confirmed", "Out", "Partially returned"].includes(rental.status) &&
      rental.items.some((item) => item.code === code && !item.in && (
        (rental.start <= end && start <= rental.end) ||
        (item.out && rental.end < today() && end >= today())
      )));
  }
  function searchKey(client) {
    return normalize(client.phone) || `${client.name.toLowerCase()}|${client.phone || ""}`;
  }
  function rentBalance(state) {
    const records = [...state.rentals, ...state.repairs];
    const grouped = new Map();
    for (const record of records) {
      const id = searchKey(record.client);
      grouped.set(id, (grouped.get(id) || 0) + balance(record));
    }
    return [...grouped.values()].reduce((sum, value) => sum + Math.max(0, value), 0);
  }
  function setSettlementStatus(rental) {
    if (["Returned", "Closed"].includes(rental.status)) rental.status = balance(rental) <= 0 ? "Closed" : "Returned";
  }
  const rentalMessage = (request, ur = false) => ur ? [
    "Assalam o Alaikum, mujhe printer kiraye par chahiye.", `Istemal: ${request.use}`,
    `Machine: ${rates[request.type].ur} x ${request.quantity}`, `Tareekhein: ${request.start} se ${request.end}`,
    `Venue: ${request.venue}`, `Naam: ${request.client.name}`, `Request no: ${request.id}`,
    `Rabta: ${request.client.whatsapp || request.client.phone}`, `Mutawaqqa safhay: ${request.pages || "Maloom nahi"}`,
    `Zarooriyat: ${request.needs?.join(", ") || "Koi nahi"}`,
  ].join("\n") : [
    "Assalam o Alaikum, I want to rent a printer.", `Use: ${request.use}`,
    `Machine: ${rates[request.type].name} x ${request.quantity}`, `Dates: ${request.start} to ${request.end}`,
    `Venue: ${request.venue}`, `Name: ${request.client.name}`, `Request no: ${request.id}`,
    `Contact: ${request.client.whatsapp || request.client.phone}`,
    `Expected pages: ${request.pages || "Not sure"}`, `Needs: ${request.needs?.join(", ") || "None selected"}`,
  ].join("\n");
  function reminder(rental, ur = false) {
    const name = rental.client.name;
    const count = openItems(rental).length;
    const end = date(rental.end);
    const due = money(Math.max(0, balance(rental)));
    return ur ? `Assalam o Alaikum ${name}, ${shop.name} ki taraf se yaad dehani.\n${count} machine(s) ki wapsi ${end} ko hai.\nBaqaya raqam: ${due}.\nPickup ka waqt bata dein. Shukriya.` :
      `Assalam o Alaikum ${name}, a reminder from ${shop.name}.\n${count} machine(s) are due back on ${end}.\nPending balance: ${due}.\nPlease confirm a pickup time. Thank you.`;
  }

  return { shop, rates, modes, repairStatuses, palettes, money, escape, uid, today, date, isoShift, daysBetween, quote, entry, seed, load, save, change, countTap, normalize, whatsapp, callLink, lang, setLang, theme, setTheme, palette, setPalette, applyTheme, signed, balance, held, openItems, maintenance, onRent, conflict, searchKey, rentBalance, setSettlementStatus, rentalMessage, reminder, key };
})();
