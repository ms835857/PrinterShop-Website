"use strict";

const { shop, rates, money, escape: esc, date, today, balance, held, openItems } = Demo;
const app = document.querySelector("#app");
const root = document.body.dataset.root;
const navIcons = {
  today: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
  rentals: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
  khata: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>',
  machines: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>',
  more: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>',
  sun: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
  moon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
};
const tabs = [["today", "Today"], ["rentals", "Rentals"], ["khata", "Khata"], ["machines", "Machines"], ["more", "More"]];
const byId = (id) => document.getElementById(id);
const option = (value, label = value, current = "") => `<option value="${esc(value)}"${value === current ? " selected" : ""}>${esc(label)}</option>`;
const choices = (values, current = "") => values.map((value) => option(value, value, current)).join("");
const button = (label, action, id = "", style = "") => `<button type="button" class="button ${style}" data-action="${action}" data-id="${esc(id)}">${label}</button>`;
const input = (name, label, value = "", attrs = "") => `<label>${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`;
const currency = (name, label, value = 0) => input(name, label, value, 'type="number" min="0" max="10000000" step="1" required');
const select = (name, label, html) => `<label>${label}<select name="${name}">${html}</select></label>`;
const tick = (name, label, checked = false) => `<label class="check"><input type="checkbox" name="${name}"${checked ? " checked" : ""}> ${label}</label>`;
const note = (name, label, value = "", attrs = "") => `<label>${label}<textarea name="${name}" rows="2" maxlength="350" ${attrs}>${esc(value)}</textarea></label>`;
const paragraph = (text) => `<p class="muted">${text}</p>`;
const badge = (label, tone = "") => `<span class="pill ${tone}">${esc(label)}</span>`;
const table = (pairs) => `<dl class="facts">${pairs.map(([label, val]) => `<div><dt>${label}</dt><dd>${val}</dd></div>`).join("")}</dl>`;
const actions = (...items) => `<div class="actions">${items.filter(Boolean).join("")}</div>`;
const empty = (message) => `<p class="empty">${message}</p>`;
let statusMessage = "";
let rentalFilter = "Requests";
let clientQuery = "";

function getRoute() {
  const [candidate, id = ""] = location.hash.slice(1).split("/");
  return [tabs.some(([tab]) => tab === candidate) || candidate === "repairs" ? candidate : "today", id];
}
function navigate(view, id = "") {
  const next = `#${view}${id ? `/${encodeURIComponent(id)}` : ""}`;
  if (location.hash === next) render();
  else location.hash = next;
}
function rentalStatus(rental) {
  if (openItems(rental).length && rental.end < today()) return badge("Overdue", "red");
  if (openItems(rental).length && rental.end === today()) return badge("Due today", "amber");
  if (rental.status === "Confirmed") return badge("Confirmed", "green");
  if (rental.status === "Request") return badge("New request", "amber");
  return badge(rental.status);
}
function call(client) {
  const href = !client.demoPhone && Demo.callLink(client.phone);
  return href ? `<a class="button compact" href="${href}">Call</a>` :
    button("Call", "sample-call", "", "compact");
}
function recordOpen(record, kind) {
  return `<a class="button compact" href="#${kind}/${encodeURIComponent(record.id)}">Open</a>`;
}
function contactActions(record, kind) {
  return actions(call(record.client), button("WhatsApp", kind === "rentals" ? "remind" : "repair-message", record.id, "compact"), recordOpen(record, kind));
}
function listItem(record, kind, detail, tag) {
  return `<article class="record-row"><div><h3>${esc(record.client.name)}</h3><p>${esc(detail)}</p></div>${tag}${contactActions(record, kind)}</article>`;
}
function queue(title, records, renderItem, fallback) {
  return `<section class="card queue"><h2>${title} <span>${records.length}</span></h2>${records.length ? records.map(renderItem).join("") : empty(fallback)}</section>`;
}
function compactMoney(val) {
  if (val >= 1000) return `${(val / 1000).toFixed(val % 1000 === 0 ? 0 : 1)}k`;
  return String(val);
}
function todayView(state) {
  const active = state.rentals.filter((rental) => openItems(rental).length);
  const onRentCount = active.reduce((count, rental) => count + openItems(rental).length, 0);
  const repairReady = state.repairs.filter((repair) => repair.status === "Ready");
  const activeRepairs = state.repairs.filter((repair) => !["Delivered", "Not repairable / Returned"].includes(repair.status));
  const maintCount = state.machines.filter(Demo.maintenance).length;
  const available = state.machines.filter((machine) => machine.status === "Available" && !Demo.onRent(state, machine.code) &&
    !Demo.conflict(state, machine.code, today(), today())).length;
  const totalBaqaya = Demo.rentBalance(state);
  const totalDeposits = state.rentals.reduce((sum, rental) => sum + held(rental), 0);
  const totalBilled = records(state).reduce((sum, rec) => sum + rec.ledger.filter((e) => e.kind === "charge" && !e.voided).reduce((s, e) => s + e.amount, 0), 0);
  const totalCollected = records(state).reduce((sum, rec) => sum + rec.ledger.filter((e) => e.kind === "payment" && Demo.signed(e)).reduce((s, e) => s + e.amount, 0), 0);
  const repairEst = activeRepairs.reduce((sum, rep) => sum + rep.estimate, 0);

  const metrics = [
    { title: "Available", amount: available, sub: `of ${state.machines.length} total units`, tone: "green" },
    { title: "On rent", amount: onRentCount, sub: `${active.length} active contracts`, tone: "" },
    { title: "Under repair", amount: maintCount + activeRepairs.length, sub: `${maintCount} fleet · ${activeRepairs.length} jobs`, tone: "amber" },
    { title: "Total baqaya", amount: money(totalBaqaya), sub: `${groupByClient(state).filter((g) => g.due > 0).length} clients pending`, tone: "owed" },
    { title: "Deposits held", amount: money(totalDeposits), sub: "Refundable security", tone: "" },
  ];

  const fleetDenom = Math.max(1, available + onRentCount + maintCount);
  const rentPct = Math.round((onRentCount / fleetDenom) * 100);
  const availPct = Math.round((available / fleetDenom) * 100);
  const maintPct = Math.max(0, 100 - rentPct - availPct);

  const bars = [
    { label: "Billed", val: totalBilled, cls: "" },
    { label: "Collected", val: totalCollected, cls: "green" },
    { label: "Baqaya", val: totalBaqaya, cls: "owed" },
    { label: "Deposits", val: totalDeposits, cls: "" },
    { label: "Repairs", val: repairEst, cls: "green" },
  ];
  const maxBar = Math.max(1, ...bars.map((b) => b.val));

  const rentalRow = (rental) => listItem(rental, "rentals", `${rental.id} · ${rental.quantity} machine(s) · ${date(rental.end)}`, rentalStatus(rental));
  return `<div class="spread"><div><h1>Today</h1><p class="muted">Rental desk · ${date(today())} · ${state.machines.length} inventory units</p></div>${button("+ Quick actions", "quick", "", "primary")}</div>
    <div class="metrics">${metrics.map((m, idx) => `<article class="card kpi-card ${m.tone}" style="animation-delay:${idx * 45}ms"><div class="kpi-top"><span>${m.title}</span></div><strong>${m.amount}</strong><span class="kpi-sub">${m.sub}</span></article>`).join("")}</div>
    <div class="dash-charts">
      <section class="card chart-card">
        <div class="spread"><h3>Fleet utilization</h3><span class="pill">${rentPct}% deployed</span></div>
        <div class="util-bar" role="img" aria-label="Fleet utilization bar">
          <div class="util-seg rent" style="width:${rentPct}%"></div>
          <div class="util-seg avail" style="width:${availPct}%"></div>
          <div class="util-seg maint" style="width:${maintPct}%"></div>
        </div>
        <div class="legend-row">
          <span><i class="legend-dot" style="background:var(--accent)"></i>On rent (${onRentCount})</span>
          <span><i class="legend-dot" style="background:var(--green)"></i>Available (${available})</span>
          <span><i class="legend-dot" style="background:var(--amber)"></i>Maintenance (${maintCount})</span>
        </div>
      </section>
      <section class="card chart-card">
        <div class="spread"><h3>Financial snapshot</h3><span class="pill green">Live ledger</span></div>
        <div class="bar-chart">
          ${bars.map((b, i) => `<div class="bar-col"><span class="bar-val">${compactMoney(b.val)}</span><div class="bar-fill ${b.cls}" style="height:${Math.max(12, Math.round((b.val / maxBar) * 68))}px;animation-delay:${i * 70}ms"></div><span class="bar-label">${b.label}</span></div>`).join("")}
        </div>
      </section>
    </div>
    <div class="stack">
      ${queue("Overdue returns", active.filter((rental) => rental.end < today()), rentalRow, "No overdue returns.")}
      ${queue("Due today", active.filter((rental) => rental.end === today()), rentalRow, "No returns due today.")}
      ${queue("Booked deliveries", state.rentals.filter((rental) => rental.status === "Confirmed"), rentalRow, "No booked deliveries.")}
      ${queue("New website & desk requests", state.rentals.filter((rental) => rental.status === "Request"), rentalRow, "No new requests.")}
      ${queue("Repairs ready for pickup", repairReady, (repair) => listItem(repair, "repairs", `${repair.id} · ${repair.model}`, badge("Ready", "green")), "No repairs ready for collection.")}
    </div>`;
}
function rentalsView(state, id) {
  if (id) {
    const rental = state.rentals.find((item) => item.id === id);
    return rental ? rentalDetail(rental) : empty("Rental could not be found.");
  }
  const sections = {
    Requests: ["Request"], Booked: ["Confirmed"], Out: ["Out", "Partially returned"],
    Returned: ["Returned", "Closed", "Cancelled"],
  };
  const rows = state.rentals.filter((rental) => sections[rentalFilter].includes(rental.status));
  return `<div class="spread"><h1>Rentals</h1>${button("New rental", "new-rental", "", "primary")}</div>
    <div class="switch">${Object.keys(sections).map((section) => {
      const count = state.rentals.filter((r) => sections[section].includes(r.status)).length;
      return `<button class="button compact" type="button" data-action="filter-rent" data-id="${section}" aria-pressed="${section === rentalFilter}">${section} (${count})</button>`;
    }).join("")}</div>
    <div class="card queue">${rows.map((rental) => listItem(rental, "rentals", `${rental.id} · ${date(rental.start)} to ${date(rental.end)}`, rentalStatus(rental))).join("") || empty("No rentals in this view.")}</div>`;
}
function rentalDetail(rental) {
  const confirmed = rental.status === "Confirmed";
  const isRequest = rental.status === "Request";
  const out = openItems(rental);
  return `<a class="text-link" href="#rentals">← All rentals</a><div class="spread"><h1>${esc(rental.client.name)}</h1>${rentalStatus(rental)}</div>
    <p class="muted">${rental.id} · ${esc(rental.use)} · ${date(rental.start)} to ${date(rental.end)}</p>
    <div class="split detail"><article class="card pad stack"><h2>Booking</h2>${table([
      ["Event", esc(rental.event || rental.use)], ["Machine", `${esc(rates[rental.type].name)} × ${rental.quantity}`],
      ["Venue", esc(rental.venue)], ["Phone", esc(rental.client.phone)], ["Expected pages", esc(rental.pages || "Not sure")],
      ["Needs", esc(rental.needs?.join(", ") || "—")],
    ])}${actions(
      isRequest && button("Confirm booking", "confirm", rental.id, "primary"),
      confirmed && button("Start handover", "handover", rental.id, "primary"),
      out.length && button("Return machine", "return", rental.id, "primary"),
      (isRequest || confirmed) && button("Cancel rental", "cancel", rental.id),
      !isRequest && rental.status !== "Cancelled" && button("Print agreement", "agreement", rental.id),
      !isRequest && button("Repeat booking", "repeat", rental.id),
    )}</article><article class="card pad stack"><h2>Bill and deposit</h2>${table([
      ["Baqaya", money(balance(rental))], ["Deposit held", money(held(rental))],
      ...(rental.terms ? [["Included pages / machine", rental.terms.included], ["Extra page rate", money(rental.terms.extra)], ["Toner / paper", `${esc(rental.terms.toner)} / ${esc(rental.terms.paper)}`]] : []),
    ])}${actions(
      rental.terms && rental.status !== "Cancelled" && button("Receive payment", "payment", rental.id, "primary"),
      rental.terms && rental.status !== "Cancelled" && button("Deposit", "deposit", rental.id),
      rental.terms && button("Receipt", "receipt", rental.id),
      out.length && button("Remind", "remind", rental.id),
    )}</article></div>
    ${rental.items.length ? `<section class="card queue"><h2>Assigned machines</h2>${rental.items.map((item) => `<div class="record-row"><div><h3>${esc(item.code)}</h3><p>${item.out ? `Opening meter: ${item.out.meter.toLocaleString("en-PK")}` : "Awaiting handover"}${item.in ? ` · Closing meter: ${item.in.meter.toLocaleString("en-PK")}` : ""}</p></div>${badge(item.in ? "Returned" : item.out ? "Out" : "Booked")}${item.out ? button("Checklist", "inspect", `${rental.id}|${item.code}`, "compact") : ""}</div>`).join("")}</section>` : ""}
    ${rental.ledger.length ? statement(rental.ledger.map((item) => ({ item, record: rental }))) : ""}
    ${rental.deposits.length ? `<section class="card queue"><h2>Deposit history</h2>${rental.deposits.map((item) => `<div class="record-row"><div><strong>${esc(item.action)} · ${money(item.amount)}</strong><p>${date(item.date)}${item.note ? ` · ${esc(item.note)}` : ""}</p></div></div>`).join("")}</section>` : ""}`;
}
function groupByClient(state) {
  const clients = new Map();
  for (const record of [...state.rentals, ...state.repairs]) {
    const key = Demo.searchKey(record.client);
    const group = clients.get(key) || { key, client: record.client, due: 0, deposit: 0, records: [] };
    group.due += balance(record);
    group.deposit += record.deposits ? held(record) : 0;
    group.records.push(record);
    clients.set(key, group);
  }
  return [...clients.values()].sort((a, b) => b.due - a.due || a.client.name.localeCompare(b.client.name));
}
const entryNames = { charge: "Charge", payment: "Payment", discount: "Discount", tax: "Tax deducted", deposit: "Deposit applied" };
function statement(rows, print = false) {
  let total = 0;
  const sorted = [...rows].sort((a, b) => a.item.date.localeCompare(b.item.date));
  return `<section class="card queue statement"><h2>Statement</h2>${sorted.map(({ item, record }) => {
    const value = Demo.signed(item);
    total += value;
    const canCheque = !item.voided && item.mode === "Cheque";
    return `<div class="record-row"><div><strong>${esc(entryNames[item.kind])} · ${money(item.amount)}</strong><p>${date(item.date)} · ${esc(record.id)}${item.mode ? ` · ${esc(item.mode)}` : ""}${item.cheque ? ` · ${esc(item.cheque)}` : ""}${item.checked ? " · Checked" : ""}${item.note ? ` · ${esc(item.note)}` : ""}${item.voided ? ` · Voided: ${esc(item.voided)}` : ""}</p></div>
      ${badge(`Balance ${money(total)}`, total > 0 ? "red" : "green")}
      ${print ? "" : actions(canCheque && button("Cheque status", "cheque", `${record.id}|${item.id}`, "compact"), !item.voided && item.kind !== "deposit" && button("Void", "void", `${record.id}|${item.id}`, "compact"), !item.voided && item.kind === "payment" && value && button("Receipt", "payment-receipt", `${record.id}|${item.id}`, "compact"))}</div>`;
  }).join("") || empty("No ledger entries yet.")}</section>`;
}
function clientRows(groups, query) {
  const term = query.trim().toLowerCase();
  const digits = term.replace(/\D/g, "");
  return groups.filter(({ client }) => !term || client.name.toLowerCase().includes(term) || (digits && client.phone?.replace(/\D/g, "").includes(digits))).map((group) =>
    `<div class="record-row"><div><h3>${esc(group.client.name)}</h3><p>${esc(group.client.phone || "No sample phone")} · ${group.records.length} record(s)</p></div>${badge(money(group.due), group.due > 0 ? "red" : "green")}<a class="button compact" href="#khata/${encodeURIComponent(group.key)}">Open</a></div>`).join("") || empty("No matching clients.");
}
function khataView(state, id) {
  const groups = groupByClient(state);
  if (id) {
    const group = groups.find((item) => item.key === id);
    if (!group) return empty("Client could not be found.");
    const rows = group.records.flatMap((record) => record.ledger.map((item) => ({ item, record })));
    return `<a class="text-link" href="#khata">← All clients</a><h1>${esc(group.client.name)}</h1>
      <div class="metrics two"><div class="card kpi-card owed"><span>Baqaya</span><strong>${money(group.due)}</strong></div><div class="card kpi-card"><span>Deposit held</span><strong>${money(group.deposit)}</strong></div></div>
      ${actions(button("Receive payment", "payment", group.records.find((record) => record.ledger.length)?.id || "", "primary"), button("Share statement", "statement", group.key))}${statement(rows)}`;
  }
  return `<div class="spread"><h1>Khata</h1>${button("Receive payment", "payment", "", "primary")}</div>
    ${input("client-search", "Search by name or phone", clientQuery, 'id="client-search" type="search" placeholder="Search client…"')}
    <div class="card queue" id="client-results">${clientRows(groups, clientQuery)}</div>`;
}
function machineStatus(state, machine) {
  if (Demo.onRent(state, machine.code)) return "On rent";
  if (machine.status === "Available" && state.rentals.some((rental) => rental.status === "Confirmed" && rental.items.some((item) => item.code === machine.code))) return "Reserved";
  return machine.status;
}
function machinesView(state, id) {
  if (id) {
    const machine = state.machines.find((item) => item.code === id);
    if (!machine) return empty("Machine could not be found.");
    const history = state.rentals.filter((rental) => rental.items.some((item) => item.code === machine.code));
    return `<a href="#machines" class="text-link">← All machines</a><div class="spread"><h1>${esc(machine.code)}</h1>${button("Edit machine", "machine", machine.code, "primary")}</div>
      <div class="split detail"><article class="card pad">${table([
        ["Model", esc(machine.model)], ["Serial", esc(machine.serial)], ["Purpose", esc(machine.purpose)],
        ["Status", badge(machineStatus(state, machine))], ["Current meter", machine.meter.toLocaleString("en-PK")],
        ["Purchase cost", machine.cost === null ? "—" : money(machine.cost)],
      ])}</article><article class="card pad"><h2>Machine photo</h2>${machine.photo ? `<img class="record-photo" alt="Machine photo" src="${esc(machine.photo)}">` : paragraph("No photo supplied for this sample unit.")}</article></div>
      <section class="card queue"><h2>Rental history</h2>${history.map((rental) => listItem(rental, "rentals", `${rental.id} · ${date(rental.start)} to ${date(rental.end)}`, rentalStatus(rental))).join("") || empty("No rental history.")}</section>`;
  }
  return `<div class="spread"><h1>Machines</h1>${button("Add machine", "machine", "", "primary")}</div>
    <div class="card queue">${state.machines.map((machine) => {
      const st = machineStatus(state, machine);
      const tone = st === "Available" ? "green" : st === "In maintenance" ? "amber" : st === "On rent" ? "" : "red";
      return `<div class="record-row"><div><h3>${esc(machine.code)}</h3><p>${esc(machine.model)} · ${esc(machine.purpose)} · ${machine.meter.toLocaleString("en-PK")} pgs</p></div>${badge(st, tone)}<a class="button compact" href="#machines/${encodeURIComponent(machine.code)}">Open</a></div>`;
    }).join("")}</div>`;
}
function repairsView(state, id) {
  if (id) {
    const repair = state.repairs.find((item) => item.id === id);
    if (!repair) return empty("Repair could not be found.");
    return `<a class="text-link" href="#repairs">← All repairs</a><div class="spread"><h1>${esc(repair.model)}</h1>${badge(repair.status, repair.status === "Ready" ? "green" : "")}</div>
      <div class="card pad stack">${table([
        ["Ticket", esc(repair.id)], ["Customer", esc(repair.client.name)], ["Problem", esc(repair.problem)],
        ["Accessories", esc(repair.accessories || "—")], ["Estimate", money(repair.estimate)], ["Advance", money(repair.advance)],
        ["Balance", money(repair.status === "Delivered" ? balance(repair) : Math.max(0, repair.estimate - repair.advance))],
        ["Approval", repair.approved ? "Approved" : "Not recorded"], ["Repair warranty", repair.warranty ? `${repair.warranty} days` : "—"],
      ])}${actions(repair.status !== "Delivered" && button("Edit ticket", "repair", repair.id, "primary"), button("WhatsApp", "repair-message", repair.id), repair.ledger.length && button("Receipt", "receipt", repair.id))}</div>${repair.ledger.length ? statement(repair.ledger.map((item) => ({ item, record: repair }))) : ""}`;
  }
  return `<div class="spread"><h1>Repairs</h1>${button("New repair", "repair", "", "primary")}</div><div class="card queue">${state.repairs.map((repair) => listItem(repair, "repairs", `${repair.id} · ${repair.model}`, badge(repair.status, repair.status === "Ready" ? "green" : ""))).join("")}</div>`;
}
function render() {
  const [view, encoded] = getRoute();
  const id = decodeURIComponent(encoded);
  const state = Demo.load();
  const isDark = Demo.theme() === "dark";
  const currentPal = Demo.palette();
  const overdueOrDue = state.rentals.filter((r) => openItems(r).length && r.end <= today()).length;
  const reqCount = state.rentals.filter((r) => r.status === "Request").length;
  const readyRepairs = state.repairs.filter((r) => r.status === "Ready").length;
  const badges = { today: overdueOrDue, rentals: reqCount, more: readyRepairs };

  const content = {
    today: () => todayView(state), rentals: () => rentalsView(state, id), khata: () => khataView(state, id),
    machines: () => machinesView(state, id), repairs: () => repairsView(state, id),
    more: () => `<h1>More</h1><div class="card pad stack"><a class="button primary" href="#repairs">Repair jobs (${state.repairs.length})</a>
      <a class="button" href="${root}">View customer website</a>
      <p>Customer WhatsApp taps in this browser: <strong>${state.taps}</strong></p>
      ${paragraph("This demo shares sample requests only in this browser. Refreshing keeps your demo changes.")}
      ${button("Reset demo data", "reset", "", "danger")}</div>`,
  };
  app.innerHTML = `<a class="skip" href="#main">Skip to content</a>
    <header class="admin-header"><div class="wrap spread">
      <a href="#today" class="brand"><img src="${root}assets/mark.svg" width="32" height="32" alt="">Ehsan Printers</a>
      <div class="actions">
        <span class="pill admin-owner-pill">Owner Demo</span>
        <select class="palette-select" data-palette-select aria-label="Color scheme" title="Switch color scheme">
          ${Demo.palettes.map((p) => `<option value="${p.id}"${p.id === currentPal ? " selected" : ""}>${p.label}</option>`).join("")}
        </select>
        <button type="button" class="icon-btn" data-theme-toggle aria-label="${isDark ? "Switch to light mode" : "Switch to dark mode"}" title="${isDark ? "Day mode" : "Night mode"}">${isDark ? navIcons.sun : navIcons.moon}</button>
        <a class="button compact" href="${root}">Site</a>
      </div>
    </div></header>
    <main class="wrap admin-main stack" id="main">${content[view]()}<p id="admin-status" class="muted" role="status">${esc(statusMessage)}</p></main>
    <nav class="admin-nav" aria-label="Owner navigation">${tabs.map(([route, label]) => {
      const current = view === route || (view === "repairs" && route === "more");
      const count = badges[route] || 0;
      return `<a href="#${route}" ${current ? 'aria-current="page"' : ""}>${navIcons[route]}<span>${label}</span>${count ? `<span class="nav-badge">${count}</span>` : ""}</a>`;
    }).join("")}</nav>
    <dialog id="admin-dialog" class="sheet"></dialog>`;

  app.querySelector("[data-palette-select]")?.addEventListener("change", (event) => {
    Demo.setPalette(event.target.value);
  });
  app.querySelector("[data-theme-toggle]")?.addEventListener("click", () => {
    Demo.setTheme(Demo.theme() === "dark" ? "light" : "dark");
    render();
  });
  if (view === "khata" && !id) byId("client-search").addEventListener("input", (event) => {
    clientQuery = event.target.value;
    byId("client-results").innerHTML = clientRows(groupByClient(Demo.load()), clientQuery);
  });
}

const asAmount = (value) => Number(value || 0);
function requireRule(ok, message) { if (!ok) throw new Error(message); }
function records(state) { return [...state.rentals, ...state.repairs]; }
function findRecord(state, id) {
  const record = records(state).find((item) => item.id === id);
  requireRule(record, "Record could not be found.");
  return record;
}
function saved(message, destination) {
  statusMessage = message;
  if (destination) navigate(...destination);
  else render();
}
function modal(title, body, submitLabel, onSubmit) {
  const dialog = byId("admin-dialog");
  if (!dialog.open) dialog.showModal();
  dialog.innerHTML = `<div class="spread"><h2>${esc(title)}</h2>${button("Close", "close", "", "compact")}</div>
    <form class="stack" id="admin-form">${body}<p id="form-error" role="alert"></p>${submitLabel ? `<button class="button primary" type="submit">${submitLabel}</button>` : ""}</form>`;
  dialog.querySelector("form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!onSubmit) return;
    const submit = event.currentTarget.querySelector("[type=submit]");
    submit.disabled = true;
    try { await onSubmit(new FormData(event.currentTarget)); }
    catch (error) { dialog.querySelector("#form-error").textContent = error.message || "The change could not be saved."; }
    finally { submit.disabled = false; }
  });
  (dialog.querySelector("input:not([type=hidden]), select, textarea") || dialog.querySelector("button")).focus();
}
function newRental(sample) {
  const prompt = sample || {};
  modal(sample ? "Repeat rental" : "New rental", `<div class="form-grid">
    ${input("name", "Client name", prompt.client?.name, 'required maxlength="80"')}
    ${input("phone", "Demo mobile", prompt.client?.phone, 'type="tel" required maxlength="20" placeholder="0300-0000000"')}
    ${input("event", "Event / recurring name", prompt.event, 'maxlength="80"')}
    ${select("use", "Use", choices(["Wedding/event", "Exam", "Exhibition", "Office (monthly)", "Other"], prompt.use))}
    ${select("type", "Machine class", Object.entries(rates).map(([code, rate]) => option(code, rate.name, prompt.type)).join(""))}
    ${input("quantity", "Quantity", prompt.quantity || 1, 'type="number" min="1" max="12" required')}
    ${input("start", "Start date", today(), 'type="date" required')}
    ${input("end", "Return date", today(), 'type="date" required')}
    </div>${input("venue", "Venue / delivery address", prompt.venue, 'required maxlength="180"')}`, "Create rental request", (form) => {
    const data = Object.fromEntries(form);
    requireRule(Demo.normalize(data.phone), "Enter a fictional Pakistani mobile number.");
    requireRule(data.name.trim() && data.venue.trim(), "Enter a client name and venue.");
    const quantity = Number(data.quantity);
    requireRule(Demo.quote(data.type, data.start, data.end, quantity), "Choose a valid rental period of up to 365 days.");
    const id = Demo.uid("REQ");
    Demo.change((state) => state.rentals.unshift({
      id, client: { name: data.name.trim(), phone: data.phone.trim(), demoPhone: true },
      use: data.use, event: data.event.trim(), venue: data.venue.trim(), type: data.type,
      quantity, start: data.start, end: data.end, created: today(), status: "Request",
      items: [], ledger: [], deposits: [],
    }));
    saved("Rental request created.", ["rentals", id]);
  });
}
function confirmRental(state, rental) {
  const suggested = Demo.quote(rental.type, rental.start, rental.end, rental.quantity);
  requireRule(suggested, "This rental needs valid dates before confirmation.");
  const units = state.machines.filter((machine) => machine.type === rental.type && machine.status === "Available" && machine.purpose !== "Sale");
  modal("Confirm rental", `<p>Choose exactly ${rental.quantity} machine(s) for ${date(rental.start)} to ${date(rental.end)}.</p>
    <fieldset class="choices"><legend>Exact units</legend>${units.map((unit) => {
      const booked = Demo.conflict(state, unit.code, rental.start, rental.end, rental.id);
      return `<label class="check"><input type="checkbox" name="unit" value="${esc(unit.code)}" ${booked ? "disabled" : ""}> ${esc(unit.code)} · ${esc(unit.model)}${booked ? " (already booked)" : ""}</label>`;
    }).join("") || paragraph("No rentable machines in this class.")}</fieldset>
    ${paragraph("The suggested quote uses the cheapest combination of daily, weekly and 30-day periods. You can override it.")}
    <div class="form-grid">${currency("rent", "Rent", suggested.rent)}${currency("delivery", "Delivery and setup")}
    ${currency("included", "Included pages per machine", suggested.included)}${currency("extra", "Extra page rate", suggested.extra)}
    ${currency("advance", "Cash advance received")}${currency("deposit", "Security deposit held", suggested.deposit)}
    ${select("toner", "Toner", choices(["Included", "Extra"]))}${select("paper", "Paper supplied by", choices(["Customer", "Shop"]))}</div>
    ${input("event", "Recurring event name", rental.event, 'maxlength="80"')}
    ${tick("cnic", "Sample ID check completed")}${paragraph("Use the checkbox for the demo. Keep actual CNIC details out of browser storage.")}`, "Confirm booking", (form) => {
    const data = Object.fromEntries(form);
    const codes = form.getAll("unit");
    Demo.change((current) => {
      const record = findRecord(current, rental.id);
      requireRule(record.status === "Request", "This request has already been handled.");
      requireRule(codes.length === record.quantity, `Select exactly ${record.quantity} machine(s).`);
      for (const code of codes) {
        const unit = current.machines.find((machine) => machine.code === code);
        requireRule(unit?.status === "Available" && unit.type === record.type && unit.purpose !== "Sale" &&
          !Demo.conflict(current, code, record.start, record.end, record.id), `${code} is unavailable for these dates.`);
      }
      record.terms = {
        rent: asAmount(data.rent), delivery: asAmount(data.delivery), included: asAmount(data.included), extra: asAmount(data.extra),
        deposit: asAmount(data.deposit), toner: data.toner, paper: data.paper, late: 0, damage: 0, discount: 0,
      };
      record.event = data.event.trim();
      record.cnicChecked = form.has("cnic");
      record.items = codes.map((code) => ({ code }));
      record.ledger.push(Demo.entry("charge", record.terms.rent + record.terms.delivery, { note: "Confirmed rent and delivery" }));
      if (asAmount(data.advance)) record.ledger.push(Demo.entry("payment", asAmount(data.advance), { mode: "Cash", note: "Advance" }));
      if (record.terms.deposit) record.deposits.push({ action: "Held", amount: record.terms.deposit, date: today() });
      record.status = "Confirmed";
    });
    saved("Booking confirmed. Advance and deposit are recorded separately.");
  });
}
async function photoData(file) {
  if (!file?.size) return "";
  requireRule(file.size <= 12000000, "Choose a photo smaller than 12 MB.");
  let image;
  try { image = await createImageBitmap(file); }
  catch { throw new Error("Choose a supported image file."); }
  const ratio = Math.min(1, 720 / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * ratio));
  canvas.height = Math.max(1, Math.round(image.height * ratio));
  canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  return canvas.toDataURL("image/webp", .65);
}
function checklistInputs(code, value, returning) {
  return `<fieldset class="stack"><legend>${esc(code)}</legend><div class="form-grid">
    ${input(`meter-${code}`, returning ? "Closing meter" : "Opening meter", value, 'type="number" min="0" max="10000000" required')}
    ${select(`toner-${code}`, "Toner level", choices(["Full", "Half", "Low", "Empty"]))}
    ${select(`cables-${code}`, "Cables", choices(["All present", "Missing", "Damaged"]))}
    ${select(`trays-${code}`, "Trays", choices(["All present", "Missing", "Damaged"]))}
    </div>${note(`condition-${code}`, returning ? "Condition, damage or missing items" : "Condition at handover")}
    <label>Condition photo (optional)<input type="file" accept="image/*" name="photo-${esc(code)}"></label></fieldset>`;
}
async function collectChecklist(form, code) {
  return {
    date: today(), meter: asAmount(form.get(`meter-${code}`)), toner: form.get(`toner-${code}`),
    cables: form.get(`cables-${code}`), trays: form.get(`trays-${code}`), condition: form.get(`condition-${code}`),
    photo: await photoData(form.get(`photo-${code}`)), signed: form.get("signed").trim(), receiver: form.get("receiver").trim(),
  };
}
function handover(state, rental) {
  modal("Handover checklist", `${rental.items.map(({ code }) => checklistInputs(code, state.machines.find((machine) => machine.code === code).meter, false)).join("")}
    <div class="form-grid">${input("receiver", "Receiver name", "", 'required maxlength="80"')}${input("signed", "Typed demo signature", "", 'required maxlength="80"')}</div>`, "Record handover", async (form) => {
    const checks = await Promise.all(rental.items.map(async ({ code }) => [code, await collectChecklist(form, code)]));
    Demo.change((stateNow) => {
      const record = findRecord(stateNow, rental.id);
      requireRule(record.status === "Confirmed", "This booking is no longer awaiting handover.");
      requireRule(record.start <= today() && today() <= record.end, "Handover must be within the confirmed booking dates.");
      requireRule(checks.every(([, item]) => item.signed && item.receiver), "Enter a receiver and signature.");
      checks.forEach(([code, check]) => {
        const machine = stateNow.machines.find((unit) => unit.code === code);
        requireRule(machine.status === "Available" && !Demo.onRent(stateNow, code), `${code} is currently unavailable.`);
        requireRule(check.meter >= machine.meter, `${code}: opening meter cannot be below the recorded meter.`);
        record.items.find((item) => item.code === code).out = check;
        machine.meter = check.meter;
      });
      record.status = "Out";
    });
    saved("Handover recorded.");
  });
}
function reconcileRental(record, state) {
  const terms = record.terms;
  const meters = record.items.reduce((sum, item) => {
    if (!item.out) return sum;
    const machine = state.machines.find((unit) => unit.code === item.code);
    return sum + Math.max(0, (item.in?.meter ?? machine.meter) - item.out.meter - terms.included);
  }, 0);
  const cost = terms.rent + terms.delivery + meters * terms.extra + terms.late + terms.damage;
  const bill = Math.max(0, cost - terms.discount);
  const posted = record.ledger.reduce((sum, item) => ["charge", "discount"].includes(item.kind) && item.billingAdjustment !== false ? sum + Demo.signed(item) : sum, 0);
  if (bill !== posted) {
    record.ledger.push(Demo.entry(bill > posted ? "charge" : "discount", Math.abs(bill - posted), { note: `Return reconciliation · ${meters} extra pages` }));
  }
  record.finalBill = { bill, extraPages: meters, extra: meters * terms.extra };
}
function returnItem(state, rental) {
  const units = openItems(rental);
  requireRule(units.length, "Every machine has been returned.");
  const late = Math.max(0, Demo.daysBetween(rental.end, today()) - 1 || 0);
  modal("Return checklist", `${select("unit", "Machine to return", units.map(({ code }) => option(code)).join(""))}
    <div id="return-fields"></div><div class="form-grid">
    ${input("receiver", "Handover contact", "", 'required maxlength="80"')}${input("signed", "Typed demo signature", "", 'required maxlength="80"')}
    ${currency("damage", "Additional damage charge")}${currency("discount", "Additional discount")}
    ${currency("late", "Additional late charge")}</div>
    ${late ? paragraph(`${late} day(s) overdue. Enter a late charge only if agreed.`) : ""}
    ${tick("add-late", "Apply the entered late charge")}`, "Save return and calculate bill", async (form) => {
    const code = form.get("unit");
    const check = await collectChecklist(form, code);
    requireRule(check.signed && check.receiver, "Enter a contact and signature.");
    Demo.change((current) => {
      const record = findRecord(current, rental.id);
      const item = openItems(record).find((unit) => unit.code === code);
      requireRule(item, "This unit is no longer out on rent.");
      const machine = current.machines.find((unit) => unit.code === code);
      requireRule(check.meter >= Math.max(item.out.meter, machine.meter), "Closing meter cannot be below the recorded meter.");
      item.in = check;
      machine.meter = check.meter;
      record.terms.damage += asAmount(form.get("damage"));
      record.terms.discount += asAmount(form.get("discount"));
      if (form.has("add-late")) record.terms.late += asAmount(form.get("late"));
      reconcileRental(record, current);
      record.status = openItems(record).length ? "Partially returned" : "Returned";
      Demo.setSettlementStatus(record);
    });
    saved("Return saved and bill recalculated. Receipt is available.");
  });
  const unit = byId("admin-form").elements.unit;
  function updateFields() {
    const machine = state.machines.find((item) => item.code === unit.value);
    byId("return-fields").innerHTML = checklistInputs(machine.code, machine.meter, true);
  }
  unit.addEventListener("change", updateFields);
  updateFields();
}
function showChecklist(rental, code) {
  const item = rental.items.find((unit) => unit.code === code);
  const format = (check) => table([
    ["Date", date(check.date)], ["Meter", check.meter], ["Toner", esc(check.toner)], ["Cables", esc(check.cables)], ["Trays", esc(check.trays)],
    ["Contact", esc(check.receiver || check.signed)], ["Signature", esc(check.signed)], ["Condition", esc(check.condition || "—")],
  ]) + (check.photo ? `<img class="record-photo" alt="Recorded machine condition" src="${esc(check.photo)}">` : "");
  modal(`${code} checklist`, `<h3>Handover</h3>${format(item.out)}${item.in ? `<h3>Return</h3>${format(item.in)}` : ""}`);
}
function payment(state, id) {
  const eligible = records(state).filter((record) => record.ledger.length && record.status !== "Cancelled");
  if (!eligible.length) return modal("Receive payment", paragraph("Confirm a rental or deliver a repair before posting a payment."));
  modal("Receive payment", `${select("target", "Rental or repair", eligible.map((record) => option(record.id, `${record.client.name} · ${record.id} · ${money(balance(record))}`, id)).join(""))}
    ${select("kind", "Entry type", choices(["Payment", "Tax deducted"]))}
    ${currency("amount", "Amount")}${select("mode", "Payment method", choices(Demo.modes))}
    <div id="cheque-fields" hidden>${select("cheque", "Cheque status", choices(["Received", "Cleared", "Bounced"]))}</div>
    <div id="verification" hidden>${tick("checked", "Checked in my account")}</div>
    ${note("note", "Reference or note")}`, "Save payment entry", (form) => {
    const data = Object.fromEntries(form);
    const isTax = data.kind === "Tax deducted";
    const amount = asAmount(data.amount);
    requireRule(amount > 0, "Enter a positive amount.");
    requireRule(!isTax || data.note.trim(), "Add a reference for the tax deduction.");
    requireRule(isTax || data.mode === "Cash" || (data.mode === "Cheque" && data.cheque !== "Cleared") || form.has("checked"), "Confirm the payment in your account first.");
    Demo.change((current) => {
      const record = findRecord(current, data.target);
      requireRule(record.ledger.length && record.status !== "Cancelled", "This record cannot accept payments.");
      record.ledger.push(Demo.entry(isTax ? "tax" : "payment", amount, {
        mode: isTax ? "" : data.mode,
        cheque: !isTax && data.mode === "Cheque" ? data.cheque : "",
        checked: !isTax && data.mode !== "Cash" && form.has("checked"), note: data.note.trim(),
      }));
      Demo.setSettlementStatus(record);
    });
    saved(isTax ? "Tax deduction recorded." : "Payment entry recorded.");
  });
  const form = byId("admin-form");
  function update() {
    const tax = form.elements.kind.value === "Tax deducted";
    const mode = form.elements.mode.value;
    form.elements.mode.closest("label").hidden = tax;
    byId("cheque-fields").hidden = tax || mode !== "Cheque";
    byId("verification").hidden = tax || mode === "Cash";
  }
  form.addEventListener("change", update);
  update();
}
function deposit(rental) {
  modal("Security deposit", `<p>Currently held: <strong>${money(held(rental))}</strong>. Holding a deposit leaves baqaya unchanged.</p>
    ${select("action", "Action", choices(["Held", "Refunded", "Adjusted"]))}
    ${currency("amount", "Amount")}${note("note", "Reason (required for adjustment)")}`, "Save deposit change", (form) => {
    const data = Object.fromEntries(form);
    const amount = asAmount(data.amount);
    requireRule(amount > 0, "Enter a positive amount.");
    Demo.change((state) => {
      const record = findRecord(state, rental.id);
      requireRule(record.terms && record.status !== "Cancelled", "This rental cannot accept deposit changes.");
      requireRule(data.action === "Held" || amount <= held(record), "Amount exceeds the deposit held.");
      if (data.action === "Adjusted") {
        requireRule(data.note.trim(), "Add a reason for applying the deposit to baqaya.");
        requireRule(amount <= balance(record), "Adjustment exceeds the outstanding balance.");
        record.ledger.push(Demo.entry("deposit", amount, { note: data.note.trim() }));
      }
      record.deposits.push({ action: data.action, amount, date: today(), note: data.note.trim() });
      Demo.setSettlementStatus(record);
    });
    saved("Deposit change recorded.");
  });
}
function reviseEntry(action, recordId, entryId) {
  const item = findRecord(Demo.load(), recordId).ledger.find((entry) => entry.id === entryId);
  requireRule(item && !item.voided, "Entry is no longer active.");
  modal(action === "void" ? "Void ledger entry" : "Update cheque status",
    action === "void" ? note("reason", "Reason", "", "required") : select("cheque", "Status", choices(["Received", "Cleared", "Bounced"], item.cheque)) + tick("checked", "Checked in my account", item.checked),
    action === "void" ? "Void entry" : "Update cheque", (form) => {
      Demo.change((state) => {
        const record = findRecord(state, recordId);
        const entry = record.ledger.find((match) => match.id === entryId);
        requireRule(entry && !entry.voided && entry.kind !== "deposit", "Entry is no longer eligible.");
        if (action === "void") {
          const reason = form.get("reason").trim();
          requireRule(reason, "Enter a reason.");
          entry.voided = reason;
          entry.voidedDate = today();
        } else {
          requireRule(entry.mode === "Cheque", "This entry is not a cheque.");
          requireRule(form.get("cheque") !== "Cleared" || form.has("checked"), "Check the cleared payment in your account.");
          entry.cheque = form.get("cheque");
          entry.checked = form.has("checked");
        }
        Demo.setSettlementStatus(record);
      });
      saved(action === "void" ? "Entry voided. Its history is retained." : "Cheque status updated.");
    });
}

function editMachine(machine = {}) {
  modal(machine.code ? "Edit machine" : "Add machine", `<div class="form-grid">
    ${input("code", "Asset code", machine.code, machine.code ? "readonly" : 'required maxlength="20" pattern="[A-Za-z0-9-]+"')}
    ${input("serial", "Serial", machine.serial, 'required maxlength="80"')}${input("model", "Model", machine.model, 'required maxlength="100"')}
    ${select("type", "Class", Object.entries(rates).map(([code, rate]) => option(code, rate.name, machine.type)).join(""))}
    ${select("purpose", "Purpose", choices(["Rent", "Sale", "Both"], machine.purpose))}
    ${select("status", "Inventory status", choices(["Available", "In maintenance", "Sold", "Retired"], machine.status))}
    ${input("meter", "Current meter", machine.meter ?? 0, 'type="number" min="0" max="10000000" required')}
    ${input("cost", "Purchase cost", machine.cost ?? "", 'type="number" min="0" max="10000000"')}</div>
    <label>Machine photo (optional)<input name="photo" type="file" accept="image/*"></label>`, "Save machine", async (form) => {
    const data = Object.fromEntries(form);
    const code = data.code.trim().toUpperCase();
    const serial = data.serial.trim();
    const model = data.model.trim();
    requireRule(code && serial && model, "Enter an asset code, serial and model.");
    const photo = await photoData(data.photo);
    Demo.change((state) => {
      const current = state.machines.find((item) => item.code === code);
      requireRule(machine.code || !current, "This asset code is already in use.");
      requireRule(!state.machines.some((item) => item.code !== code && item.serial.toLowerCase() === serial.toLowerCase()), "This serial is already in use.");
      const live = current && state.rentals.some((record) => ["Confirmed", "Out", "Partially returned"].includes(record.status) && record.items.some((item) => item.code === code && !item.in));
      if (live) requireRule(data.type === current.type && data.status === "Available" && data.purpose !== "Sale", "Finish open bookings before changing this unit’s class, status or purpose.");
      const next = { code, serial, model, type: data.type, purpose: data.purpose, status: data.status,
        meter: asAmount(data.meter), cost: data.cost === "" ? null : asAmount(data.cost), photo: photo || current?.photo || "" };
      requireRule(!current || next.meter >= current.meter, "The new meter cannot be below the recorded meter.");
      if (current) Object.assign(current, next);
      else state.machines.push(next);
    });
    saved("Machine saved.", ["machines", code]);
  });
}
function editRepair(repair = {}) {
  modal(repair.id ? "Edit repair ticket" : "New repair ticket", `<div class="form-grid">
    ${input("name", "Customer name", repair.client?.name, 'required maxlength="80"')}${input("phone", "Demo mobile", repair.client?.phone, 'type="tel" required maxlength="20"')}
    ${input("model", "Printer model", repair.model, 'required maxlength="100"')}
    ${select("status", "Status", choices(Demo.repairStatuses, repair.status))}
    ${currency("estimate", "Estimate", repair.estimate ?? 0)}${currency("advance", "Cash advance", repair.advance ?? 0)}
    ${input("warranty", "Repair warranty days", repair.warranty ?? 0, 'type="number" min="0" max="365" required')}
    ${input("accessories", "Accessories left", repair.accessories, 'maxlength="100"')}</div>
    ${note("problem", "Reported problem", repair.problem, "required")}${tick("approved", "Customer approved the repair", repair.approved)}`, "Save repair", (form) => {
    const data = Object.fromEntries(form);
    requireRule(data.name.trim() && data.model.trim() && data.problem.trim(), "Enter the customer, model and problem.");
    requireRule(Demo.normalize(data.phone), "Enter a fictional Pakistani mobile number.");
    const id = repair.id || Demo.uid("RP");
    Demo.change((state) => {
      const current = state.repairs.find((item) => item.id === id);
      requireRule(current?.status !== "Delivered", "Delivered repairs are settled through the khata.");
      const next = {
        id, client: { name: data.name.trim(), phone: data.phone.trim(), demoPhone: true },
        model: data.model.trim(), status: data.status, estimate: asAmount(data.estimate), advance: asAmount(data.advance),
        warranty: asAmount(data.warranty), accessories: data.accessories.trim(), problem: data.problem.trim(),
        approved: form.has("approved"), ledger: current?.ledger || [],
      };
      if (next.status === "Delivered") {
        next.ledger.push(Demo.entry("charge", next.estimate, { note: "Repair delivered" }));
        if (next.advance) next.ledger.push(Demo.entry("payment", next.advance, { mode: "Cash", note: "Repair advance" }));
      }
      if (current) Object.assign(current, next);
      else state.repairs.unshift(next);
    });
    saved("Repair ticket saved.", ["repairs", id]);
  });
}
function messageDialog(record, repair = false) {
  const rentalText = (romanUrdu) => openItems(record).length ? Demo.reminder(record, romanUrdu) :
    `Assalam o Alaikum ${record.client.name}, Ehsan Printers here regarding rental ${record.id}. Please confirm the details for ${date(record.start)} to ${date(record.end)}.`;
  const repairText = (romanUrdu) => {
    if (record.status !== "Ready") return `Assalam o Alaikum ${record.client.name}, Ehsan Printers here. Update for ${record.model} (${record.id}): ${record.status}.`;
    const pending = money(Math.max(0, record.estimate - record.advance));
    return romanUrdu ? `Assalam o Alaikum ${record.client.name}, aap ka ${record.model} tayyar hai.\nBaqaya: ${pending}. Shop timing: ${shop.hours}.` :
      `Assalam o Alaikum ${record.client.name}, your ${record.model} is ready.\nPending balance: ${pending}. Shop hours: ${shop.hours}.`;
  };
  const text = repair ? repairText : rentalText;
  const ur = Demo.lang() === "ur";
  modal(repair ? "Repair WhatsApp message" : "Rental WhatsApp message", `${select("language", "Message language", choices(["English", "Roman Urdu"], ur ? "Roman Urdu" : "English"))}
    ${note("message", "Edit the WhatsApp message", text(ur), 'required id="wa-message"')}
    <a class="button wa" id="wa-preview" href="${esc(Demo.whatsapp(text(ur), ""))}" target="_blank" rel="noopener">Open WhatsApp</a>
    ${paragraph("Choose the recipient in WhatsApp. This demo leaves the number blank.")}`);
  const form = byId("admin-form");
  function update() {
    byId("wa-preview").href = Demo.whatsapp(form.elements.message.value, "");
  }
  form.elements.language.addEventListener("change", () => {
    form.elements.message.value = text(form.elements.language.value === "Roman Urdu");
    update();
  });
  form.elements.message.addEventListener("input", update);
}
function printShare(title, body, text, waMessage = "") {
  modal(title, `<div class="print-content">${body}</div>${actions(
    button("Share", "share", "", "primary"), button("Print", "print"),
    waMessage && `<a class="button wa" href="${esc(Demo.whatsapp(waMessage, ""))}" target="_blank" rel="noopener">WhatsApp</a>`,
  )}<p id="share-feedback" role="status"></p>`);
  byId("admin-dialog").dataset.share = text;
  byId("admin-dialog").dataset.shareTitle = title;
}
function receipt(record, item) {
  const isRental = Boolean(record.terms);
  const charges = record.ledger.filter((entry) => entry.kind === "charge" || entry.kind === "discount").reduce((total, entry) => total + Demo.signed(entry), 0);
  const payments = record.ledger.filter((entry) => entry.kind === "payment").reduce((total, entry) => total - Demo.signed(entry), 0);
  const rows = [
    ["Client", record.client.name], ["Record", record.id], ["Date", date(item?.date || today())],
    ...(item ? [["Payment received", money(item.amount)], ["Payment method", item.mode]] : [["Billed", money(charges)], ["Payments received", money(payments)]]),
    ...(isRental && record.finalBill ? [["Additional printed pages", record.finalBill.extraPages], ["Extra-page charges", money(record.finalBill.extra)]] : []),
    ...(isRental ? [["Deposit held separately", money(held(record))]] : []),
    ["Baqaya", money(balance(record))],
  ];
  const id = item?.id || `RC-${record.id}`;
  const disclaimer = "Payment receipt, not a sales tax invoice.";
  const text = [shop.name, `Receipt ${id}`, ...rows.map(([key, val]) => `${key}: ${val}`), disclaimer].join("\n");
  const wa = item ? `${shop.name}: ${money(item.amount)} wasool hue (${item.mode}, ${date(item.date)}).\nBaqaya: ${money(balance(record))}. Receipt no: ${id}. Shukriya.` : text;
  printShare(`Receipt ${id}`, `<h3>${esc(shop.name)} · Receipt ${esc(id)}</h3>${table(rows.map(([label, value]) => [label, esc(value)]))}<p>${disclaimer}</p>`, text, wa);
}
function agreement(rental) {
  const terms = rental.terms;
  const rows = [
    ["Client", rental.client.name], ["Rental", rental.id], ["Venue", rental.venue],
    ["Dates", `${date(rental.start)} to ${date(rental.end)}`], ["Machines", rental.items.map((item) => item.code).join(", ")],
    ["Rent", money(terms.rent)], ["Delivery and setup", money(terms.delivery)], ["Security deposit", money(terms.deposit)],
    ["Included pages per machine", terms.included], ["Extra per page", money(terms.extra)],
    ["Toner", terms.toner], ["Paper", terms.paper],
  ];
  printShare("Sample rental agreement", `<h3>Ehsan Printers · Sample rental agreement</h3>${table(rows.map(([label, value]) => [label, esc(value)]))}
    <p>Owner and customer signatures: ____________________</p><p>Sample terms for review before use.</p>`,
  ["Ehsan Printers · Sample rental agreement", ...rows.map(([key, val]) => `${key}: ${val}`)].join("\n"));
}
function shareStatement(state, id) {
  const group = groupByClient(state).find((item) => item.key === id);
  requireRule(group, "Client could not be found.");
  const rows = group.records.flatMap((record) => record.ledger.map((item) => ({ item, record })));
  const ordered = [...rows].sort((a, b) => a.item.date.localeCompare(b.item.date));
  let total = 0;
  const text = [`Ehsan Printers · Statement for ${group.client.name}`, `Baqaya: ${money(group.due)}`, `Deposits held: ${money(group.deposit)}`, ...ordered.map(({ item, record }) => {
    total += Demo.signed(item);
    return `${date(item.date)} · ${record.id} · ${entryNames[item.kind]} ${money(item.amount)}${item.voided ? " (voided)" : ""} · Balance ${money(total)}`;
  })].join("\n");
  printShare("Client statement", `<h3>${esc(group.client.name)} · ${money(group.due)} baqaya</h3>${statement(rows, true)}`, text);
}
function cancelRental(rental) {
  modal("Cancel rental", note("reason", "Reason", "", "required"), "Cancel rental", (form) => {
    const reason = form.get("reason").trim();
    requireRule(reason, "Enter the cancellation reason.");
    Demo.change((state) => {
      const record = findRecord(state, rental.id);
      requireRule(["Request", "Confirmed"].includes(record.status), "Only requests and booked rentals can be cancelled.");
      requireRule(!held(record), "Record the deposit refund in Deposit before cancelling.");
      requireRule(!record.ledger.some((entry) => entry.kind === "payment" && Demo.signed(entry)), "Resolve posted payments in the khata before cancelling.");
      const credit = balance(record);
      if (credit > 0) record.ledger.push(Demo.entry("discount", credit, { note: `Cancellation · ${reason}` }));
      record.cancelReason = reason;
      record.status = "Cancelled";
    });
    saved("Rental cancelled.");
  });
}
async function share() {
  const dialog = byId("admin-dialog");
  const text = dialog.dataset.share;
  const feedback = byId("share-feedback");
  try {
    if (navigator.share) await navigator.share({ title: dialog.dataset.shareTitle, text });
    else {
      await navigator.clipboard.writeText(text);
      feedback.textContent = "Copied to the clipboard.";
    }
  } catch (error) {
    if (error.name === "AbortError") return;
    const area = document.createElement("textarea");
    area.value = text;
    area.readOnly = true;
    area.setAttribute("aria-label", "Share text");
    feedback.replaceChildren("Copy the text below to share it.", area);
    area.select();
  }
}

app.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const { action, id } = target.dataset;
  const state = Demo.load();
  const [recordId, secondId] = id.split("|");
  const rental = state.rentals.find((item) => item.id === recordId);
  const repair = state.repairs.find((item) => item.id === recordId);
  const record = rental || repair;
  const handlers = {
    quick: () => modal("Quick actions", actions(button("New rental", "new-rental"), button("Receive payment", "payment"), button("Add machine", "machine"), button("New repair", "repair"))),
    close: () => byId("admin-dialog").close(),
    "filter-rent": () => { rentalFilter = id; render(); },
    "new-rental": () => newRental(),
    confirm: () => confirmRental(state, rental),
    repeat: () => newRental(rental),
    cancel: () => cancelRental(rental),
    handover: () => handover(state, rental),
    return: () => returnItem(state, rental),
    inspect: () => showChecklist(rental, secondId),
    payment: () => payment(state, id),
    deposit: () => deposit(rental),
    void: () => reviseEntry(action, recordId, secondId),
    cheque: () => reviseEntry(action, recordId, secondId),
    remind: () => messageDialog(rental),
    "repair-message": () => messageDialog(repair, true),
    receipt: () => receipt(record),
    "payment-receipt": () => receipt(record, record.ledger.find((item) => item.id === secondId)),
    agreement: () => agreement(rental),
    statement: () => shareStatement(state, id),
    machine: () => editMachine(state.machines.find((item) => item.code === id)),
    repair: () => editRepair(repair),
    "sample-call": () => modal("Demo phone", paragraph("Calling is disabled for fictional contact numbers.")),
    print: () => window.print(),
    share: () => share(),
    reset: () => modal("Reset sample data", paragraph("This replaces rentals, payments, deposits, machines and repairs in this browser with the original samples."), "Reset demo", () => {
      Demo.save(Demo.seed());
      rentalFilter = "Requests";
      clientQuery = "";
      saved("Sample data restored.", ["today"]);
    }),
  };
  try { handlers[action]?.(); }
  catch (error) { modal("Action unavailable", paragraph(esc(error.message))); }
});

window.addEventListener("hashchange", () => { render(); window.scrollTo(0, 0); });
window.addEventListener("storage", (event) => {
  if (event.key === Demo.key && !byId("admin-dialog")?.open) render();
});
render();
