const menu = document.querySelector(".commands");
const commands = [...menu.querySelectorAll("[data-command]")];

const hint = document.querySelector("#command-hint");
hint.hidden = false;
menu.setAttribute("aria-describedby", hint.id);

function updateCurrentCommand() {
  for (const command of commands) {
    if (command.hash === window.location.hash) {
      command.setAttribute("aria-current", "location");
    } else {
      command.removeAttribute("aria-current");
    }
  }
}

menu.addEventListener("keydown", (event) => {
  const index = commands.indexOf(event.target);
  if (index === -1 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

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

window.addEventListener("hashchange", updateCurrentCommand);
updateCurrentCommand();
