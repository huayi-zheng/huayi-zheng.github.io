(function () {
  const canvas = document.querySelector('.globe canvas');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const texture = new Image();
  texture.onload = function () {
    const source = document.createElement('canvas');
    const width = source.width = texture.width;
    const height = source.height = texture.height;
    const pixels = source.getContext('2d');
    pixels.drawImage(texture, 0, 0);
    const map = new Uint32Array(pixels.getImageData(0, 0, width, height).data.buffer);
    const size = Math.min(1100, Math.round(canvas.parentElement.clientWidth * devicePixelRatio));
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const frame = ctx.createImageData(size, size);
    const colors = new Uint32Array(frame.data.buffer);
    const lookup = new Int32Array(colors.length).fill(-1);

    // Invert an orthographic projection centred on 48 degrees south once.
    // The planet spins eastward by shifting only the sampled longitude.
    const tilt = -48 * Math.PI / 180;
    const sin = Math.sin(tilt);
    const cos = Math.cos(tilt);
    for (let row = 0; row < size; row++) {
      const y = 1 - (2 * row + 1) / size;
      for (let col = 0; col < size; col++) {
        const x = (2 * col + 1) / size - 1;
        const z2 = 1 - x * x - y * y;
        if (z2 < 0) continue;
        const z = Math.sqrt(z2);
        const lat = Math.asin(y * cos + z * sin);
        const lon = Math.atan2(x, z * cos - y * sin);
        const u = Math.floor(width * (0.5 + lon / (2 * Math.PI)));
        const v = Math.round((height - 1) * (0.5 - lat / Math.PI));
        lookup[row * size + col] = v * width + u;
      }
    }

    // Keep earth-start.webp in sync with the first draw (1100px canvas, reduced motion).
    let turns = 0.12;
    function draw() {
      const offset = Math.round(turns * width);
      // Wrap within each latitude row of the 4096-pixel-wide texture.
      const mask = width - 1;
      for (let i = 0; i < lookup.length; i++) {
        const p = lookup[i];
        if (p >= 0) colors[i] = map[(p & ~mask) | ((p - offset) & mask)];
      }
      ctx.putImageData(frame, 0, 0);
    }

    let visible = true;
    let drag = null;
    let last = 0;
    let request;
    function tick(now) {
      if (!last) last = now;
      if (now - last >= 33) {
        turns += Math.min(now - last, 100) / 90000;
        last = now;
        draw();
      }
      request = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(request);
      last = 0;
      if (visible && !motion.matches && !drag) request = requestAnimationFrame(tick);
    }
    motion.onchange = sync;
    canvas.onpointerdown = function (e) {
      if (!e.isPrimary || e.button !== 0) return;
      canvas.setPointerCapture(e.pointerId);
      drag = { x: e.clientX, start: turns };
      sync();
    };
    canvas.onpointermove = function (e) {
      if (!drag || !canvas.hasPointerCapture(e.pointerId)) return;
      turns = drag.start + (e.clientX - drag.x) / (canvas.clientWidth * 2);
      draw();
    };
    canvas.onlostpointercapture = function () { drag = null; sync(); };
    draw();
    canvas.previousElementSibling.hidden = true;
    canvas.hidden = false;
    sync();
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      sync();
    }).observe(canvas);
  };
  texture.src = 'assets/img/ocean-earth.webp';
})();
