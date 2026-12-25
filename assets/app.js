// Small enhancements. The page reads fine without this file.

const root = document.documentElement;

// Theme: follows the system until the visitor picks one.
const themeButton = document.querySelector(".theme");
if (themeButton) {
  themeButton.addEventListener("click", () => {
    const dark = root.dataset.theme === "dark" ||
      (!root.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
    const next = dark ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("tgb-guide-theme", next); } catch { /* storage may be blocked */ }
  });
}

// Copy buttons. The label swap does not change the button size (see CSS).
for (const button of document.querySelectorAll(".copy")) {
  button.addEventListener("click", async () => {
    const code = button.closest(".code").querySelector("code");
    try {
      await navigator.clipboard.writeText(code.textContent.trim());
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      return; // clipboard blocked: the code is selected, press Ctrl+C
    }
    button.dataset.copied = "";
    setTimeout(() => delete button.dataset.copied, 1600);
  });
}

// "Where are you?": number the stations of a suggested route on the map.
const map = document.querySelector(".map");
const routeText = document.querySelector(".route-text");
const buttons = document.querySelectorAll(".start-buttons .btn");

function showRoute(button) {
  const ids = button ? button.dataset.route.split(" ") : [];
  for (const b of buttons) b.setAttribute("aria-pressed", String(b === button));
  for (const li of map.querySelectorAll("li")) {
    const link = li.querySelector("a.st");
    const step = link.querySelector(".step");
    const index = ids.indexOf(link.getAttribute("href").slice(1));
    if (index >= 0) {
      li.dataset.on = "";
      step.dataset.on = "";
      step.textContent = String(index + 1);
    } else {
      delete li.dataset.on;
      delete step.dataset.on;
    }
  }
  if (!button) {
    delete map.dataset.route;
    routeText.textContent = "";
    return;
  }
  map.dataset.route = "";
  const names = ids.map((id) => map.querySelector(`a.st[href="#${id}"] .name`).textContent);
  routeText.textContent = button.dataset.prefix + " " + names.join(" → ");
}

for (const button of buttons) {
  button.addEventListener("click", () => {
    showRoute(button.getAttribute("aria-pressed") === "true" ? null : button);
  });
}
