const views = [...document.querySelectorAll("[data-view]")];

views.forEach((view) => {
  view.addEventListener("click", () => {
    views.forEach((button) => {
      const active = button === view;
      button.setAttribute("aria-pressed", String(active));
      document.getElementById(button.dataset.view).hidden = !active;
    });
  });
});

const available = document.querySelector("#available-count");
const rented = document.querySelector("#rented-count");
const feedback = document.querySelector("#return-feedback");

document.querySelectorAll("[data-return]").forEach((button) => {
  button.addEventListener("click", () => {
    const quantity = Number(button.dataset.return);
    const row = button.closest(".dash-row");
    const status = row.querySelector(".status");
    status.className = "status status-teal";
    status.textContent = "Returned";
    available.textContent = Number(available.textContent) + quantity;
    rented.textContent = Number(rented.textContent) - quantity;
    button.disabled = true;
    feedback.textContent = `${row.querySelector("strong").textContent}: ${quantity} ${quantity === 1 ? "machine" : "machines"} marked returned.`;
  });
});
