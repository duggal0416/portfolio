(() => {
  const here = location.pathname.split('/').pop() || 'index.html';
  const pages = [['projects.html','Projects'],['walkthrough.html','3D Walk'],['gallery.html','Gallery'],['about.html','About'],['contact.html','Contact']];
  document.body.insertAdjacentHTML('afterbegin',
    `<header><a class="brand" href="index.html">BranchArc</a><nav aria-label="Main">${pages.map(([h,n]) =>
      `<a href="${h}"${h===here?' aria-current="page"':''}>${n}</a>`).join('')}</nav></header>`);
  document.body.insertAdjacentHTML('beforeend',
    `<footer><span>BranchArc · Landscape Architecture</span><span>© ${new Date().getFullYear()} BranchArc</span></footer>`);
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), {threshold:.12});
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));
})();
