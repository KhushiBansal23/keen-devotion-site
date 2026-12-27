(() => {
  const article = document.querySelector('.manuscript');
  const slug = article.dataset.story;
  const leaves = [...article.querySelectorAll('[data-leaf]')];
  const contents = article.querySelector('.folio-contents');
  function prepare(leaf) {
    for (const template of leaf.querySelectorAll('template')) {
      template.replaceWith(template.content.cloneNode(true));
    }
  }
  const narrow = matchMedia('(max-width:600px)');
  function fitOverview() {
    const button = article.querySelector('[data-four-cards]');
    if (!button || !narrow.matches || button.querySelector('.overview-rows')) return;
    const source = button.querySelector('img');
    if (!source) return;
    const rows = document.createElement('span');
    rows.className = 'overview-rows';
    rows.setAttribute('aria-hidden','true');
    for (let i = 0; i < 2; i++) {
      const row = document.createElement('span');
      const copy = source.cloneNode();
      copy.alt = '';
      row.append(copy);
      rows.append(row);
    }
    button.append(rows);
    button.classList.add('with-rows');
  }
  function showLeaf(moveFocus) {
    const current = leaves.find(leaf => '#' + leaf.id === location.hash) || leaves[0];
    const continuous = location.hash === '#' + slug + '-all';
    for (const leaf of leaves) {
      leaf.hidden = !continuous && current !== leaf;
      if (!leaf.hidden) prepare(leaf);
    }
    fitOverview();
    const selected = continuous ? location.hash : '#' + current.id;
    for (const link of contents.querySelectorAll('a')) {
      if (link.hash === selected) link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
    contents.open = false;
    article.classList.toggle('continuous',continuous);
    if (moveFocus) {
      const heading = current.querySelector('h1,h2');
      heading.tabIndex = -1;
      heading.focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
    }
  }
  showLeaf(Boolean(location.hash));
  window.addEventListener('hashchange',() => showLeaf(true));
  window.addEventListener('beforeprint',() => leaves.forEach(prepare));
  if (narrow.addEventListener) narrow.addEventListener('change',fitOverview);
  else narrow.addListener?.(fitOverview);
  contents.addEventListener('click',event => {
    const link = event.target.closest('a');
    if (link && link.hash === location.hash) contents.open = false;
  });
  contents.addEventListener('keydown',event => {
    if (event.key === 'Escape' && contents.open) {
      contents.open = false;
      contents.querySelector('summary').focus();
    }
  });
})();
