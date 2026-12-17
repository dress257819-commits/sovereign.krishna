const toggle = document.querySelector('#mobileToggle');
const sidebar = document.querySelector('#sidebar');
toggle?.addEventListener('click', () => {
  const open = sidebar.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', String(open));
});

const search = document.querySelector('#search');
const cards = [...document.querySelectorAll('[data-search]')];
search?.addEventListener('input', () => {
  const query = search.value.trim().toLowerCase();
  cards.forEach((card) => {
    card.hidden = Boolean(query) && !card.dataset.search.includes(query);
  });
});
