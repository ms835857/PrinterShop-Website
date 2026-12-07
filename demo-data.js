"use strict";

const Demo = (() => {
  const key = "ehsan-printers-demo-v2";
  const languageKey = "ehsan-printers-language";
  // Set these only after the shop has confirmed the public business details.
  const shop = {
    name: "Ehsan Printers",
    whatsapp: "",
    phone: "",
    address: "",
    landmark: "",
    hours: "",
    friday: "",
    sunday: "",
    map: "",
    payments: "",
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
    return { name, phone: `0300-000000${index}`, demoPhone: true };
  }

  function seed() {
    const t = today();
    const shift = (offset) => isoShift(t, offset);
    const machines = Array.from({ length: 12 }, (_, index) => {
      const type = [2, 3, 4, 6, 8, 10, 11].includes(index) ? "copier" : "laser";
      return {
        code: `EP-${String(index + 1).padStart(3, "0")}`, serial: `DEMO-${1101 + index}`, type,
        model: type === "copier" ? "Canon imageRUNNER 2520" : "HP LaserJet Enterprise M506",
        purpose: index % 3 === 0 ? "Both" : "Rent", status: index === 11 ? "In maintenance" : "Available",
        meter: 12400 + index * 2300, cost: null,
      };
    });
    function rental(id, customer, start, end, type, indices, rent, extra, included, deposit, paid, observed = []) {
      const delivery = id === "R3" ? 0 : 1000;
      const chargeDate = id === "R3" ? shift(-3) : start;
      return {
        id, client: customer, use: id === "R3" ? "Office (monthly)" : "Exhibition", event: customer.name, venue: "Sample venue",
        start, end, type, quantity: indices.length, status: "Out",
        terms: { rent, included, extra: rates[type].extra, delivery, deposit, toner: "Included", paper: "Customer", late: 0, damage: 0, discount: 0 },
        items: indices.map((index, i) => ({
          code: machines[index].code, out: { date: start, meter: machines[index].meter - (observed[i] || 0), toner: "Full", cables: "All present", trays: "All present", signed: customer.name },
        })),
        deposits: [{ action: "Held", amount: deposit, date: start }],
        ledger: [
          entry("charge", rent + delivery, { date: chargeDate, note: id === "R3" ? "Last month’s rental" : "Rent and delivery" }),
          ...(extra ? [entry("charge", extra, { date: chargeDate, note: "Last month’s meter overage" })] : []),
          entry("payment", paid, { date: chargeDate, mode: "Cash", note: "Advance" }),
        ],
      };
    }
    return {
      version: 2,
      seedDate: t,
      machines,
      rentals: [
        rental("R1", client("City Exhibition", 1), shift(-2), t, "laser", [0, 1], 9000, 0, 1500, 10000, 4000),
        rental("R2", client("Atlas Training", 2), shift(-9), shift(-2), "copier", [2], 6000, 0, 2500, 15000, 3000),
        rental("R3", client("Northside Academy", 3), shift(-10), shift(20), "copier", [3, 4], 24000, 1200, 5000, 24000, 15000, [5600, 4100]),
      ],
      repairs: [
        { id: "RP-101", client: client("Demo Customer A", 4), model: "HP LaserJet P2055", status: "Diagnosing", estimate: 2500, advance: 0, problem: "Paper jam", ledger: [] },
        { id: "RP-102", client: client("Demo Customer B", 5), model: "Canon LBP2900", status: "Waiting for parts", estimate: 4500, advance: 1500, problem: "Print quality", ledger: [] },
        { id: "RP-103", client: client("Demo Customer C", 6), model: "Epson L3150", status: "Ready", estimate: 3000, advance: 1000, problem: "Not connecting", ledger: [] },
      ],
      taps: 0,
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
    const number = normalize(phone);
    return number ? `tel:+${number}` : "";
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

  return { shop, rates, modes, repairStatuses, money, escape, uid, today, date, isoShift, daysBetween, quote, entry, seed, load, save, change, countTap, normalize, whatsapp, callLink, lang, setLang, signed, balance, held, openItems, maintenance, onRent, conflict, searchKey, rentBalance, setSettlementStatus, rentalMessage, reminder, key };
})();
