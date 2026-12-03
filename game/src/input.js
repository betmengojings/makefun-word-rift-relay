// Keyboard and touch input. Real keys type into the current word; the
// on-screen letter keys (built by buildKeyboard) call the same handlers, so
// mouse and touch players get exactly the keyboard game. Handlers are plain
// callbacks the boot code supplies: type a letter, delete one, link the word,
// spend a hint, or confirm (start / play again on the panel screens).

export function createInput(handlers) {
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (/^Key[A-Z]$/.test(event.code)) {
      handlers.type(event.code.slice(3).toLowerCase());
      event.preventDefault();
    } else if (event.code === 'Backspace') {
      handlers.backspace();
      event.preventDefault();
    } else if (event.code === 'Enter' || event.code === 'Space') {
      handlers.confirm();
      event.preventDefault();
    }
  });

  /** Build the tappable A–Z keyboard under `root`, plus word keys. */
  function buildKeyboard(root) {
    const rows = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
    for (const letters of rows) {
      const row = document.createElement('div');
      row.className = 'row';
      for (const letter of letters) {
        const key = document.createElement('button');
        key.type = 'button';
        key.textContent = letter.toUpperCase();
        key.addEventListener('click', () => handlers.type(letter));
        row.appendChild(key);
      }
      root.appendChild(row);
    }
    const row = document.createElement('div');
    row.className = 'row';
    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'wide';
    del.textContent = '⌫ Delete';
    del.addEventListener('click', () => handlers.backspace());
    const go = document.createElement('button');
    go.type = 'button';
    go.className = 'wide';
    go.textContent = 'Link it ↵';
    go.addEventListener('click', () => handlers.confirm());
    row.appendChild(del);
    row.appendChild(go);
    root.appendChild(row);
  }

  return { buildKeyboard };
}
