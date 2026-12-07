const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#site-nav");

function setMenu(open) {
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  navigation.toggleAttribute("data-open", open);
}

menuToggle.addEventListener("click", () => setMenu(!navigation.hasAttribute("data-open")));
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.hasAttribute("data-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});

const search = document.querySelector("#catalog-search");
const filters = [...document.querySelectorAll("[data-filter]")];
const products = [...document.querySelectorAll("[data-type]")];
const catalogCount = document.querySelector("#catalog-count");
const catalogEmpty = document.querySelector("#catalog-empty");
let selectedFilter = "all";

function updateCatalog() {
  const words = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
  let visible = 0;
  products.forEach((product) => {
    const matchesType = selectedFilter === "all" || product.dataset.type === selectedFilter;
    const content = product.textContent.toLowerCase();
    product.hidden = !matchesType || !words.every((word) => content.includes(word));
    if (!product.hidden) visible += 1;
  });
  catalogCount.textContent = visible === 1 ? "1 printer" : `${visible} printers`;
  catalogEmpty.hidden = visible > 0;
}

search.addEventListener("input", updateCatalog);
filters.forEach((filter) => {
  filter.addEventListener("click", () => {
    selectedFilter = filter.dataset.filter;
    filters.forEach((button) => button.setAttribute("aria-pressed", String(button === filter)));
    updateCatalog();
  });
});

const dialog = document.querySelector("#request-dialog");
const requestForm = document.querySelector("#request-form");
const rentalFields = document.querySelector("#rental-fields");
const repairFields = document.querySelector("#repair-fields");
const selectedItem = document.querySelector("#selected-item");
const requestTitle = document.querySelector("#request-title");
const notesLabel = document.querySelector("#notes-label span");
const requestResult = document.querySelector("#request-result");
const preview = document.querySelector("#message-preview");
const copyStatus = document.querySelector("#copy-status");

function toggleFields(fieldset, enabled) {
  fieldset.hidden = !enabled;
  fieldset.disabled = !enabled;
}

function updateReturnMinimum() {
  requestForm.elements.end.min = requestForm.elements.start.value;
}

document.querySelectorAll("[data-request]").forEach((button) => {
  button.addEventListener("click", () => {
    const { request, item } = button.dataset;
    requestForm.reset();
    updateReturnMinimum();
    requestTitle.textContent = request === "General inquiry" ? "Get a quote" : request;
    selectedItem.textContent = item || "";
    selectedItem.hidden = !item;
    toggleFields(rentalFields, request === "Rental request");
    toggleFields(repairFields, request === "Repair request");
    notesLabel.textContent = request === "Repair request" ? "What is the problem?" : "Notes";
    requestForm.elements.notes.required = request === "Repair request";
    requestResult.hidden = true;
    requestForm.hidden = false;
    dialog.showModal();
  });
});

document.querySelector(".close-dialog").addEventListener("click", () => dialog.close());
requestForm.elements.start.addEventListener("change", updateReturnMinimum);

requestForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const fields = new FormData(requestForm);
  const lines = [
    "Hello Ehsan Printers,",
    `I’d like to ask about: ${selectedItem.textContent || requestTitle.textContent}.`,
    "",
    `Name: ${fields.get("name").trim()}`,
    `Mobile: ${fields.get("phone").trim()}`,
  ];
  if (!rentalFields.disabled) {
    lines.push(`Venue: ${fields.get("venue").trim()}`, `Dates: ${fields.get("start")} to ${fields.get("end")}`, `Quantity: ${fields.get("quantity")}`);
  }
  if (!repairFields.disabled) {
    lines.push(`Printer: ${fields.get("model").trim()}`, `Service: ${fields.get("preference")}`);
  }
  const notes = fields.get("notes").trim();
  if (notes) lines.push(`${notesLabel.textContent.replace("?", "")}: ${notes}`);
  preview.textContent = lines.join("\n");
  copyStatus.textContent = "";
  requestForm.hidden = true;
  requestResult.hidden = false;
  preview.focus();
});

document.querySelector("#edit-request").addEventListener("click", () => {
  requestResult.hidden = true;
  requestForm.hidden = false;
  requestForm.elements.name.focus();
});

document.querySelector("#copy-request").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(preview.textContent);
    copyStatus.textContent = "Message copied.";
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(preview);
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = "Message selected. Copy it using your browser or keyboard.";
  }
});
