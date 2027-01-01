export function parseCommand(line) {
  const [cmd, ...rest] = line.trim().toLowerCase().split(/\s+/);
  return { cmd: cmd || '', arg: rest.join(' ') };
}

export function mountTerminal(dialog, { commands, welcome, unknown }) {
  const log = dialog.querySelector('#term-log');
  const form = dialog.querySelector('#term-form');
  const input = dialog.querySelector('#term-input');
  const history = [];
  let hi = 0;
  function print(text, cls) {
    for (const line of String(text).split('\n')) {
      const div = document.createElement('div');
      div.textContent = line;
      if (cls) div.className = cls;
      log.append(div);
    }
    log.scrollTop = log.scrollHeight;
  }
  print(welcome, 'dim');
  form.onsubmit = e => {
    e.preventDefault();
    const line = input.value;
    input.value = '';
    if (!line.trim()) return;
    print('❯ ' + line, 'cmd');
    history.push(line);
    hi = history.length;
    const { cmd, arg } = parseCommand(line);
    if (Object.hasOwn(commands,cmd)) commands[cmd](arg, print);
    else print(unknown, 'err');
  };
  input.onkeydown = e => {
    if (e.key === 'ArrowUp') { hi = Math.max(0, hi - 1); input.value = history[hi] ?? ''; e.preventDefault(); }
    else if (e.key === 'ArrowDown') { hi = Math.min(history.length, hi + 1); input.value = history[hi] ?? ''; e.preventDefault(); }
  };
  return { print, focus: () => input.focus() };
}
