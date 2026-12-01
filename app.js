const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu?.getAttribute('aria-expanded') === 'true') {
    menu.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('open');
    menu.focus();
  }
});
const search = document.querySelector('#paper-search');
if (search) {
  let year = 'all';
  const papers = [...document.querySelectorAll('#paper-list .paper')];
  function filter() {
    const query = search.value.trim().toLocaleLowerCase();
    let count = 0;
    for (const paper of papers) {
      paper.hidden = !((year === 'all' || paper.dataset.year === year) && paper.textContent.toLocaleLowerCase().includes(query));
      if (!paper.hidden) count++;
    }
    document.querySelector('.result-count').textContent = `${count} publication${count === 1 ? '' : 's'}`;
    document.querySelector('.no-results').hidden = count > 0;
  }
  search.addEventListener('input', filter);
  for (const button of document.querySelectorAll('[data-filter]')) {
    button.addEventListener('click', () => {
      year = button.dataset.filter;
      for (const other of document.querySelectorAll('[data-filter]')) {
        other.classList.toggle('selected', other === button);
        other.setAttribute('aria-pressed', String(other === button));
      }
      filter();
    });
  }
}

// Match paired figure columns to their prose on wider screens without cropping.
const researchDesktop = window.matchMedia('(min-width: 834px)');
for (const id of ['sea-level-budget', 'north-atlantic-budget']) {
  const section = document.getElementById(id);
  const figures = section?.querySelector('.project-figures');
  const prose = section?.querySelector('.project-description');
  if (!figures || !prose) continue;
  const fitFigures = () => {
    const fit = researchDesktop.matches;
    figures.classList.toggle('fit-text', fit);
    figures.style.height = fit ? `${Math.ceil(prose.getBoundingClientRect().height)}px` : '';
  };
  new ResizeObserver(fitFigures).observe(prose);
  researchDesktop.addEventListener('change', fitFigures);
  document.fonts.ready.then(fitFigures);
  fitFigures();
}
