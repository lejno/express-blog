const form = document.getElementById("site-search-form");
const input = document.getElementById("site-search-input");
const results = document.getElementById("site-search-results");

if (form && input && results) {
  let timer;

  const hide = () => {
    results.innerHTML = "";
    results.classList.add("d-none");
  };

  const render = (items) => {
    if (!items.length) return hide();
    results.innerHTML = items
      .map(
        (i) =>
          `<li class="list-group-item"><a href="${i.url}">${i.name}</a></li>`,
      )
      .join("");
    results.classList.remove("d-none");
  };

  input.addEventListener("input", () => {
    clearTimeout(timer);
    const q = input.value.trim();
    if (q.length < 2) return hide();

    timer = setTimeout(async () => {
      const r = await fetch(`/recipes/autocomplete?q=${encodeURIComponent(q)}`);
      if (!r.ok) return hide();
      render(await r.json());
    }, 180);
  });

  document.addEventListener("click", (e) => {
    if (!form.contains(e.target)) hide();
  });
}
