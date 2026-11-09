// Typeahead: mientras se escribe, pide sugerencias a /api/v1/games/search por AJAX
// y actualiza la lista sin recargar la página.
(function () {
  const input = document.getElementById('search');
  const list = document.getElementById('suggestions');
  let timer = null;
  let controller = null;

  function render(games) {
    list.innerHTML = '';
    for (const g of games) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '/games/' + g.id;
      a.textContent = g.title + ' (' + g.releaseYear + ')'; // textContent: evita XSS
      li.appendChild(a);
      list.appendChild(li);
    }
    if (games.length === 0 && input.value.trim()) {
      const li = document.createElement('li');
      li.textContent = 'Sin resultados';
      list.appendChild(li);
    }
    list.hidden = !input.value.trim();
  }

  async function search(q) {
    if (controller) controller.abort(); // cancela la petición anterior
    controller = new AbortController();
    try {
      const res = await fetch('/api/v1/games/search?q=' + encodeURIComponent(q), { signal: controller.signal });
      if (res.ok) render(await res.json());
    } catch (err) {
      if (err.name !== 'AbortError') console.error(err);
    }
  }

  input.addEventListener('input', function () {
    clearTimeout(timer);
    const q = input.value.trim();
    if (!q) return render([]);
    timer = setTimeout(function () { search(q); }, 200); // debounce
  });

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.search')) list.hidden = true;
  });
})();
