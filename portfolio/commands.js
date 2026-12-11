const scene = document.querySelector("#command-scene");
const screens = document.querySelector("#screens");
const menu = scene.querySelector(".commands");
const commands = [...menu.querySelectorAll("[data-command]")];
const preview = document.querySelector("#command-preview");
const hint = document.querySelector("#command-hint");
const back = document.querySelector("#back-to-menu");

const routes = new Map(commands.map((command) => [command.hash, {
  command,
  screen: document.getElementById(command.hash.slice(1)),
}]));

let selected = commands[0];

function select(command) {
  selected.removeAttribute("data-selected");
  selected = command;
  selected.setAttribute("data-selected", "");
  preview.textContent = command.dataset.preview;
}

function showRoute(moveFocus) {
  const route = routes.get(location.hash);

  for (const entry of routes.values()) {
    entry.screen.hidden = entry !== route;
  }

  if (route) select(route.command);
  scene.hidden = Boolean(route);
  screens.hidden = !route;
  back.hidden = !route;
  screens.dataset.activeScreen = route?.screen.id ?? "";

  if (moveFocus) {
    window.scrollTo(0, 0);
    if (route) {
      route.screen.querySelector("h2").focus({ preventScroll: true });
    } else {
      selected.focus();
    }
  }
}

function openCommand(command) {
  history.pushState({ fromCommandScene: true }, "", command.hash);
  showRoute(true);
}

function returnToMenu() {
  if (history.state?.fromCommandScene) {
    history.back();
  } else {
    location.replace("#top");
  }
}

function isPlainClick(event) {
  return event.button === 0 && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;
}

menu.addEventListener("click", (event) => {
  const command = event.target.closest("[data-command]");
  if (!command || !isPlainClick(event)) return;

  event.preventDefault();
  openCommand(command);
});

back.addEventListener("click", (event) => {
  if (!isPlainClick(event)) return;

  event.preventDefault();
  returnToMenu();
});

menu.addEventListener("focusin", (event) => {
  if (commands.includes(event.target)) select(event.target);
});

for (const command of commands) {
  command.addEventListener("pointerenter", (event) => {
    if (event.pointerType === "mouse" && !menu.querySelector("[data-command]:focus-visible")) select(command);
  });
}

document.addEventListener("keydown", (event) => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

  if (scene.hidden) {
    if (event.key === "Escape") {
      event.preventDefault();
      returnToMenu();
    }
    return;
  }

  const fromCommand = commands.includes(event.target);
  const fromPage = event.target === document.body || event.target === document.documentElement;
  if (!fromCommand && !fromPage) return;

  if (fromPage && event.key === "Enter") {
    event.preventDefault();
    openCommand(selected);
    return;
  }

  const index = commands.indexOf(fromCommand ? event.target : selected);
  let destination;
  switch (event.key) {
    case "ArrowDown":
      destination = (index + 1) % commands.length;
      break;
    case "ArrowUp":
      destination = (index - 1 + commands.length) % commands.length;
      break;
    case "Home":
      destination = 0;
      break;
    case "End":
      destination = commands.length - 1;
      break;
    default:
      return;
  }

  event.preventDefault();
  commands[destination].focus();
});

window.addEventListener("hashchange", () => showRoute(true));
preview.hidden = false;
hint.hidden = false;
select(selected);
showRoute(routes.has(location.hash));
