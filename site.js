document.documentElement.classList.add("js");

const menuButton = document.querySelector(".menu-toggle");
const mainNavigation = document.querySelector("#main-nav");

if (menuButton && mainNavigation) {
  menuButton.hidden = false;

  function closeMenu() {
    menuButton.setAttribute("aria-expanded", "false");
    mainNavigation.classList.remove("is-open");
  }

  menuButton.addEventListener("click", () => {
    const expanded = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-expanded", String(!expanded));
    mainNavigation.classList.toggle("is-open", !expanded);
  });

  mainNavigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menuButton.focus();
    }
  });

  matchMedia("(min-width: 761px)").addEventListener("change", closeMenu);
}

const pageScroll = document.querySelector(".page-scroll");

if (pageScroll) {
  // The page scrolls below the header, so the browser neither sends it scroll
  // keys from outside nor restores its position after Back or a reload.
  let saveTimer;

  function savePosition() {
    clearTimeout(saveTimer);
    if (document.readyState !== "complete") return;
    history.replaceState({ ...history.state, scrollTop: pageScroll.scrollTop }, "");
  }

  function savePositionSoon() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(savePosition, 150);
  }

  function restorePosition() {
    clearTimeout(saveTimer);
    const top = history.state?.scrollTop;
    if (typeof top === "number") pageScroll.scrollTo({ top, behavior: "instant" });
    else savePositionSoon();
  }

  history.scrollRestoration = "manual";
  if (history.state) restorePosition();
  // Firefox scrolls to the URL fragment after the load event.
  addEventListener("load", () => requestAnimationFrame(() => setTimeout(restorePosition)), { once: true });
  addEventListener("popstate", restorePosition);
  addEventListener("pagehide", savePosition);
  pageScroll.addEventListener("scroll", savePositionSoon);
  document.addEventListener("click", (event) => {
    if (event.target.closest("a")) savePosition();
  }, true);

  document.addEventListener("keydown", (event) => {
    const focused = document.activeElement;
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
    if (pageScroll.contains(focused) || (event.key === " " && focused !== document.body)) return;

    const pageStep = pageScroll.clientHeight * 0.875;
    const steps = {
      ArrowDown: 40,
      ArrowUp: -40,
      PageDown: pageStep,
      PageUp: -pageStep,
      " ": event.shiftKey ? -pageStep : pageStep,
      Home: -pageScroll.scrollHeight,
      End: pageScroll.scrollHeight,
    };
    if (!(event.key in steps)) return;

    event.preventDefault();
    pageScroll.scrollBy({ top: steps[event.key] });
  });
}
