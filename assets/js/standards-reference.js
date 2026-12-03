'use strict';
// Application-specific reference values are kept with their source in the HTML.
(function () {
  for (const panel of document.querySelectorAll('[data-lighting-reference]')) {
    const select = panel.querySelector('[data-reference-task]');
    const fields = Object.fromEntries(['lux','uniformity','ugr','ra','context','citation','source'].map(key => [key, panel.querySelector('[data-reference-' + key + ']')]));
    if (!select || Object.values(fields).some(node => !node)) continue;
    function update() {
      const option = select.options[select.selectedIndex];
      if (!option) return;
      const data = option.dataset;
      fields.lux.textContent = data.lux + ' lx';
      fields.uniformity.textContent = '≥ ' + data.uniformity;
      fields.ugr.textContent = '≤ ' + data.ugr;
      fields.ra.textContent = '≥ ' + data.ra;
      fields.context.textContent = data.context;
      fields.citation.textContent = 'EN 12464-1:2021 · Ref. ' + data.ref;
      fields.source.href = data.url;
      fields.source.textContent = data.source + ' ↗';
    }
    select.addEventListener('change', update);
    select.disabled = false;
    update();
  }
})();
