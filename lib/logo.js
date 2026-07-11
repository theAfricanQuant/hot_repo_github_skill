const RESET = '\x1b[0m';
const BOLD = '\x1b[1m';
const DIM = '\x1b[2m';
const BLINK = '\x1b[5m';
const ORANGE = '\x1b[38;2;255;100;0m';
const YELLOW = '\x1b[38;2;255;200;0m';
const BLUE = '\x1b[38;2;31;58;95m';
const CYAN = '\x1b[38;2;0;180;200m';

const art = `
${ORANGE} ██╗  ██╗ ${YELLOW} ██████╗ ${ORANGE} ████████╗${RESET}
${ORANGE} ██║  ██║${YELLOW} ██╔═══██╗${ORANGE}╚══██╔══╝${RESET}
${ORANGE} ███████║${YELLOW} ██║   ██║${ORANGE}   ██║   ${RESET}
${ORANGE} ██╔══██║${YELLOW} ██║   ██║${ORANGE}   ██║   ${RESET}
${ORANGE} ██║  ██║${YELLOW} ╚██████╔╝${ORANGE}   ██║   ${RESET}
${ORANGE} ╚═╝  ╚═╝${YELLOW}  ╚═════╝ ${ORANGE}   ╚═╝   ${RESET}
${BLUE}   G I T H U B   R E P O S   S K I L L   ${RESET}
`;

function clearLines(n) {
  let out = '';
  for (let i = 0; i < n; i++) {
    out += '\r\x1b[K' + (i < n - 1 ? '\x1b[1A' : '');
  }
  return out;
}

function lineCount(str) {
  return str.split('\n').length;
}

function showLogo() {
  return new Promise((resolve) => {
    const hide = '\x1b[8m';
    const lines = lineCount(art);
    let visible = true;
    let count = 0;
    process.stdout.write('\n' + BOLD + art + '\n' + DIM + '  loading skill...' + RESET + '\n');
    const interval = setInterval(() => {
      process.stdout.write(clearLines(lines + 1));
      if (visible) {
        process.stdout.write('\n' + BOLD + BLINK + art + '\n' + RESET + DIM + '  loading skill...' + RESET + '\n');
      } else {
        process.stdout.write('\n' + BOLD + hide + art + '\n' + RESET + DIM + '  loading skill...' + RESET + '\n');
      }
      visible = !visible;
      count++;
      if (count > 3) {
        clearInterval(interval);
        process.stdout.write(clearLines(lines + 1));
        process.stdout.write('\n' + BOLD + art + '\n' + RESET + CYAN + '  ready.' + RESET + '\n\n');
        resolve();
      }
    }, 280);
  });
}

module.exports = { showLogo };
