// Scroll through full-screen images: each slowly zooms in, then cross-fades.
(() => {
  const story = document.getElementById('story');
  const shots = [...story.querySelectorAll('.shot')], caps = [...story.querySelectorAll('.caption')];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const update = () => {
    const r = story.getBoundingClientRect();
    const p = Math.min(.9999, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    const i = Math.floor(p * shots.length), within = p * shots.length - i;
    shots.forEach((s, k) => {
      s.classList.toggle('on', k === i);
      if (!still && k === i) s.style.transform = `scale(${1 + within * .08})`;
    });
    caps.forEach((c, k) => c.hidden = k !== i);
  };
  addEventListener('scroll', update, {passive: true});
  addEventListener('resize', update);
  update();
})();
