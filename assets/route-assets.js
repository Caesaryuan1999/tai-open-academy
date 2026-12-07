(() => {
  'use strict';
  // The templates are inert until their route is opened. Insert styles at their
  // declaration sites so the cascade does not depend on navigation order.
  const entries = Array.from(document.querySelectorAll('template[data-pages]'), template => {
    const element = template.content.firstElementChild;
    return {template, element, pages:template.dataset.pages.split(' '), loaded:false, promise:null};
  });
  const byName = new Map(entries.map(entry => {
    const url = entry.element.getAttribute('src') || entry.element.getAttribute('href');
    return [url.split('?')[0].split('/').pop(),entry];
  }));
  function load(entry) {
    if (entry.promise) return entry.promise;
    const dependency = entry.template.dataset.after;
    const before = dependency ? load(byName.get(dependency)) : Promise.resolve();
    entry.promise = before.then(() => new Promise((resolve,reject) => {
      const asset = document.createElement(entry.element.localName);
      for (const attr of entry.element.attributes) asset.setAttribute(attr.name,attr.value);
      asset.onload = () => {entry.loaded=true;resolve();};
      asset.onerror = () => {asset.remove();reject(new Error('Resource unavailable'));};
      entry.template.after(asset);
    })).catch(error => {entry.promise=null;throw error;});
    return entry.promise;
  }
  function prepare(...pages) {
    const needed = entries.filter(entry => !entry.loaded && pages.some(page => entry.pages.includes(page)));
    return needed.length ? Promise.all(needed.map(load)) : null;
  }
  globalThis.TAI_ROUTE_ASSETS = {prepare};
})();
