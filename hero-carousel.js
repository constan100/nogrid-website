(() => {
  const art = document.querySelector('.hero-art');
  const copy = document.querySelector('.hero-scenes');
  if (!art || !copy) return;

  // Every screen uses the same orbit and timeline, including Talk.
  const names = ['talk', 'camera', 'map', 'phrases'];
  const phones = names.map(name => art.querySelector('[data-phone="' + name + '"]'));
  if (phones.some(phone => !phone)) return;

  const scenes = [...copy.querySelectorAll('[data-scene]')];
  const buttons = [...art.querySelectorAll('[data-seek]')];
  const pause = art.querySelector('.hero-pause');
  const currentLabel = art.querySelector('.hero-current');
  const status = art.querySelector('.hero-status');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 5000;
  const transition = 900;
  const sceneNames = [...names, 'all'];
  const cycleDuration = duration * sceneNames.length;
  const fr = document.documentElement.lang === 'fr';
  const labels = fr
    ? { talk: 'Discussion', camera: 'Caméra', map: 'Carte', phrases: 'Phrases', all: 'Les quatre' }
    : { talk: 'Talk', camera: 'Camera', map: 'Map', phrases: 'Phrases', all: 'All four' };

  let time = 0;
  let playing = !reducedMotion.matches;
  let visible = true;
  let width = art.clientWidth;
  let frameId = 0;
  let lastTime = 0;
  let active = '';

  const ease = value => {
    const x = Math.max(0, Math.min(1, value));
    return x * x * (3 - 2 * x);
  };

  function draw() {
    const sceneIndex = Math.min(Math.floor(time / duration), sceneNames.length - 1);
    const localTime = time % duration;
    const turn = reducedMotion.matches ? 0 : ease((localTime - duration + transition) / transition);
    const orbitIndex = Math.min(sceneIndex, names.length - 1);
    let angle = -90 * orbitIndex;
    let fan = 0;

    if (sceneIndex < names.length - 1) {
      angle -= 90 * turn;
    } else if (sceneIndex === names.length - 1) {
      fan = reducedMotion.matches ? 0 : turn;
    } else {
      angle -= 90 * turn;
      fan = 1 - turn;
    }

    // The finale expands the same four phones into a fan.
    const radius = Math.min(width * .24, 130);
    const fanDistance = Math.min(width * .26, 140);
    const fanX = [fanDistance, -fanDistance, -fanDistance * .35, fanDistance * .35];
    const fanY = [-12, -12, -3, 0];
    const fanScale = [.74, .74, .88, 1];
    const fanRotation = [12, -12, -4, 4];
    const fanDepth = [.05, .2, .65, 1];

    phones.forEach((phone, index) => {
      const radians = (angle + index * 90) * Math.PI / 180;
      const cosine = Math.cos(radians);
      const sine = Math.sin(radians);
      const frontness = (cosine + 1) / 2;
      const x = sine * radius * (1 - fan) + fanX[index] * fan;
      const y = -18 * (1 - cosine) * (1 - fan) + fanY[index] * fan;
      const scale = (.7 + .3 * frontness) * (1 - fan) + fanScale[index] * fan;
      const rotation = (4 + sine * 9) * (1 - fan) + fanRotation[index] * fan;
      const opacity = (.67 + .33 * frontness) * (1 - fan) + fan;
      const depth = cosine * (1 - fan) + fanDepth[index] * fan;

      phone.style.transform = 'translate(-50%,-50%) translate(' + x + 'px,' + y + 'px) rotate(' + rotation + 'deg) scale(' + scale + ')';
      phone.style.opacity = String(opacity);
      phone.style.zIndex = String(1001 + Math.round(depth * 1000));
      phone.classList.toggle('is-scanning', names[index] === 'camera' && cosine > .8 && fan < .2);
    });

    const next = sceneNames[sceneIndex];
    if (next !== active) {
      active = next;
      scenes.forEach(scene => {
        const selected = scene.dataset.scene === next;
        scene.classList.toggle('is-current', selected);
        scene.setAttribute('aria-hidden', String(!selected));
      });
      buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.seek === next)));
      currentLabel.textContent = labels[next];
    }
  }

  function updatePlayback() {
    const suspended = !visible || document.hidden;
    art.classList.toggle('is-paused', !playing);
    art.classList.toggle('is-suspended', suspended);
    pause.textContent = playing ? 'Ⅱ Pause' : (fr ? '▶ Lecture' : '▶ Play');
    pause.setAttribute('aria-label', fr ? (playing ? 'Mettre l’animation en pause' : 'Lancer l’animation') : (playing ? 'Pause animation' : 'Play animation'));
    if (!playing || suspended) {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = 0;
      lastTime = 0;
    } else if (!frameId) {
      lastTime = 0;
      frameId = requestAnimationFrame(frame);
    }
  }

  function frame(now) {
    frameId = 0;
    if (!playing || !visible || document.hidden) return;
    if (lastTime) time = (time + Math.min(now - lastTime, 100)) % cycleDuration;
    lastTime = now;
    draw();
    frameId = requestAnimationFrame(frame);
  }

  buttons.forEach(button => button.addEventListener('click', () => {
    const index = sceneNames.indexOf(button.dataset.seek);
    if (index < 0) return;
    time = index * duration;
    playing = false;
    draw();
    updatePlayback();
    status.textContent = (fr ? 'Aperçu : ' : 'Showing ') + labels[button.dataset.seek] + (fr ? '' : ' preview');
  }));
  pause.addEventListener('click', () => {
    playing = !playing;
    updatePlayback();
  });

  function resize() {
    width = art.clientWidth;
    draw();
  }
  if ('ResizeObserver' in window) {
    new ResizeObserver(resize).observe(art);
  } else {
    window.addEventListener('resize', resize);
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      updatePlayback();
    }, { threshold: .01 }).observe(art);
  }
  document.addEventListener('visibilitychange', updatePlayback);
  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) playing = false;
    draw();
    updatePlayback();
  });

  art.classList.add('is-ready');
  art.querySelector('.hero-controls').hidden = false;
  draw();
  updatePlayback();
})();

