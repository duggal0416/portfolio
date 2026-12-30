import {createGarden} from './garden.js';

const walk = document.getElementById('walk'), canvas = walk.querySelector('canvas');
const captions = [...walk.querySelectorAll('.caption')], button = walk.querySelector('.explore');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

try {
  const garden = createGarden(canvas, 'shade', {lite: innerWidth < 760});
  let target = 0, p = 0, free = false, yaw = 0, pitch = -.06, visible = true, last = performance.now();
  const keys = new Set();

  const onScroll = () => {
    const r = walk.getBoundingClientRect();
    target = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
    captions.forEach((c, i) => c.hidden = free || i !== Math.min(captions.length - 1, Math.floor(target * captions.length)));
  };
  addEventListener('scroll', onScroll, {passive: true});
  addEventListener('resize', () => { garden.resize(); onScroll(); });
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(walk);

  // Free walk: drag to look, arrows or WASD (or the on-screen hold) to move.
  const setFree = on => {
    free = on; button.textContent = on ? 'Exit walk' : 'Walk the garden';
    canvas.style.touchAction = on ? 'none' : 'auto';
    canvas.style.cursor = on ? 'grab' : '';
    walk.querySelector('.hint').textContent = on ? 'Drag to look · W A S D or arrows to move · press and hold to walk · Esc to exit' : 'Scroll to move through the garden';
    if (on) { garden.camera.position.set(0, 1.8, 14); yaw = 0; pitch = -.06; }
    onScroll();
  };
  button.addEventListener('click', () => setFree(!free));
  addEventListener('keydown', e => {
    if (!free) return;
    if (e.key === 'Escape') return setFree(false);
    const k = e.key.toLowerCase();
    if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)) { keys.add(k); e.preventDefault(); }
  });
  addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
  addEventListener('blur', () => keys.clear());
  let drag = null;
  canvas.addEventListener('pointerdown', e => { if (free) { drag = {x: e.clientX, y: e.clientY, moved: 0}; canvas.setPointerCapture(e.pointerId); } });
  canvas.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    yaw += dx * .005; pitch = Math.max(-.6, Math.min(.5, pitch + dy * .003));
    drag.moved += Math.abs(dx) + Math.abs(dy); drag.x = e.clientX; drag.y = e.clientY;
  });
  ['pointerup','pointercancel'].forEach(n => canvas.addEventListener(n, () => drag = null));

  const move = dt => {
    const has = (...k) => k.some(x => keys.has(x));
    let f = has('w','arrowup') - has('s','arrowdown');
    const s = has('d','arrowright') - has('a','arrowleft');
    if (drag && drag.moved < 8) f = 1;
    const c = garden.camera.position, v = 5 * dt, sin = Math.sin(yaw), cos = Math.cos(yaw);
    c.x = Math.max(-12, Math.min(12, c.x + (-sin * f + cos * s) * v));
    c.z = Math.max(-40, Math.min(24, c.z + (-cos * f - sin * s) * v));
    c.y += (1.8 + garden.level(c.z) - c.y) * Math.min(1, dt * 6);
    garden.camera.rotation.set(pitch, yaw, 0, 'YXZ');
  };

  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (visible) {
      if (free) move(dt);
      else { p += ((still ? .2 : target) - p) * Math.min(1, dt * 5); garden.along(p); }
      garden.render();
    }
    requestAnimationFrame(frame);
  };
  garden.resize(); onScroll(); requestAnimationFrame(frame);
} catch (err) {
  console.warn('3D view unavailable', err);
  document.body.classList.add('no-webgl');
}
