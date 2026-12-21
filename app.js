(() => {
  'use strict';

  // ============ Personalise here ============
  const CONFIG = {
    recipient: 'Simon',
    title: 'Merry Christmas, Simon',
    subtitle: "Santa heard you've been very good this year…",
    // Shown under the password box. Make it something only he will get.
    hint: 'Hint: check the card 🎅',
  };
  // ==========================================

  const $ = (s) => document.querySelector(s);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const rand = (a, b) => a + Math.random() * (b - a);
  const W = () => innerWidth;
  const H = () => innerHeight;

  // ---------- canvas helpers ----------
  function setupCanvas(el) {
    const ctx = el.getContext('2d');
    const fit = () => {
      const d = Math.min(devicePixelRatio || 1, 2);
      el.width = innerWidth * d;
      el.height = innerHeight * d;
      ctx.setTransform(d, 0, 0, d, 0, 0);
    };
    fit();
    addEventListener('resize', fit);
    return ctx;
  }
  const snowCtx = setupCanvas($('#snow'));
  const fxCtx = setupCanvas($('#fx'));
  const cfCtx = setupCanvas($('#confetti'));

  // ---------- snow ----------
  const flakes = [];
  const newFlake = (anyY) => {
    const z = Math.random();
    return { x: rand(0, W()), y: anyY ? rand(0, H()) : -10, r: 0.6 + z * 2.6, vy: 0.3 + z * 1.2, ph: rand(0, 6.3), a: 0.25 + z * 0.6 };
  };
  const flakeCount = Math.round(Math.min(220, (innerWidth * innerHeight) / 6500));
  for (let i = 0; i < flakeCount; i++) flakes.push(newFlake(true));

  // ---------- fireworks + confetti ----------
  const sparks = [];
  const rockets = [];
  const confetti = [];
  const COLORS = ['#e63946', '#c1121f', '#2a9d5c', '#1b7f45', '#ffd166', '#f6e7b0', '#ffffff'];

  function burst(x, y, hue = rand(0, 360), n = rand(90, 150) | 0) {
    const ring = Math.random() < 0.3;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = ring ? 4.6 : rand(1, 6);
      sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, decay: rand(0.008, 0.018), hue: hue + rand(-18, 18), size: rand(1.1, 2.4) });
    }
  }
  function rocket() {
    rockets.push({ x: W() * rand(0.12, 0.88), y: H() + 10, ty: H() * rand(0.1, 0.45), vy: -rand(10, 14), vx: rand(-1, 1), hue: Math.random() < 0.45 ? rand(38, 52) : rand(0, 360) });
  }
  function confettiBurst(x, y, n = 160, angle = -Math.PI / 2, spread = Math.PI * 2, power = 14) {
    for (let i = 0; i < n; i++) {
      const a = angle + (Math.random() - 0.5) * spread;
      const s = power * rand(0.35, 1.1);
      confetti.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, w: rand(6, 12), h: rand(4, 8), rot: rand(0, 6.3), vr: rand(-0.25, 0.25), flip: rand(0, 6.3), vf: rand(0.08, 0.2), ph: rand(0, 6.3), color: COLORS[(Math.random() * COLORS.length) | 0] });
    }
  }
  let showUntil = 0;
  let nextRocket = 0;

  // ---------- pointer / tilt ----------
  let pointer = null;
  let lastMove = 0;
  let wind = 0;
  addEventListener('pointermove', (e) => {
    pointer = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 };
    lastMove = performance.now();
  });
  const tiltEl = $('#tilt');
  const cardEl = $('#card');
  let tiltX = 0, tiltY = 0;

  // ---------- main loop ----------
  function frame(now) {
    const w = W(), h = H();

    // snow
    const windTarget = pointer ? pointer.x * 1.6 : Math.sin(now / 4000) * 0.4;
    wind += (windTarget - wind) * 0.02;
    snowCtx.clearRect(0, 0, w, h);
    snowCtx.fillStyle = '#fff';
    for (const f of flakes) {
      f.y += f.vy;
      f.x += Math.sin(now / 1200 + f.ph) * 0.35 + wind * f.r * 0.4;
      if (f.y > h + 10) Object.assign(f, newFlake(false));
      if (f.x > w + 10) f.x = -10;
      if (f.x < -10) f.x = w + 10;
      snowCtx.globalAlpha = f.a;
      snowCtx.beginPath();
      snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      snowCtx.fill();
    }
    snowCtx.globalAlpha = 1;

    // fireworks (trails via partial fade)
    if (now < showUntil && now > nextRocket) {
      rocket();
      nextRocket = now + rand(220, 520);
    }
    fxCtx.globalCompositeOperation = 'destination-out';
    fxCtx.fillStyle = 'rgba(0,0,0,0.2)';
    fxCtx.fillRect(0, 0, w, h);
    fxCtx.globalCompositeOperation = 'lighter';
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.x += r.vx; r.y += r.vy; r.vy *= 0.985;
      fxCtx.fillStyle = `hsl(${r.hue},100%,80%)`;
      fxCtx.beginPath(); fxCtx.arc(r.x, r.y, 2.2, 0, Math.PI * 2); fxCtx.fill();
      if (r.y <= r.ty || r.vy > -2) { burst(r.x, r.y, r.hue); rockets.splice(i, 1); }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i];
      p.vx *= 0.965; p.vy = p.vy * 0.965 + 0.06;
      p.x += p.vx; p.y += p.vy; p.life -= p.decay;
      if (p.life <= 0) { sparks.splice(i, 1); continue; }
      fxCtx.fillStyle = `hsla(${p.hue},100%,${55 + p.life * 25}%,${p.life})`;
      fxCtx.beginPath(); fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2); fxCtx.fill();
    }

    // confetti
    cfCtx.clearRect(0, 0, w, h);
    for (let i = confetti.length - 1; i >= 0; i--) {
      const c = confetti[i];
      c.vx *= 0.982; c.vy = c.vy * 0.982 + 0.24;
      c.x += c.vx + Math.sin(now / 300 + c.ph) * 0.8;
      c.y += c.vy; c.rot += c.vr; c.flip += c.vf;
      if (c.y > h + 30) { confetti.splice(i, 1); continue; }
      cfCtx.save();
      cfCtx.translate(c.x, c.y);
      cfCtx.rotate(c.rot);
      cfCtx.scale(1, Math.cos(c.flip));
      cfCtx.fillStyle = c.color;
      cfCtx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      cfCtx.restore();
    }

    // card tilt (mouse/finger, otherwise a gentle float)
    let gx, gy;
    if (pointer && now - lastMove < 2500) { gx = pointer.x * 30; gy = -pointer.y * 24; }
    else { gx = Math.sin(now / 1600) * 12; gy = Math.cos(now / 2100) * 7; }
    tiltX += (gx - tiltX) * 0.08;
    tiltY += (gy - tiltY) * 0.08;
    tiltEl.style.transform = `rotateY(${tiltX.toFixed(2)}deg) rotateX(${tiltY.toFixed(2)}deg)`;
    cardEl.style.setProperty('--mx', `${(50 - tiltX * 2.2).toFixed(1)}%`);

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---------- sound (only after a click, so browsers allow it) ----------
  let actx;
  function bells(notes, gap = 0.09, vol = 0.16) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = actx.currentTime + 0.02;
      notes.forEach((f, i) => {
        [1, 2.01, 3.0].forEach((mult, k) => {
          const o = actx.createOscillator();
          const g = actx.createGain();
          o.type = k === 0 ? 'triangle' : 'sine';
          o.frequency.value = f * mult;
          const t = t0 + i * gap;
          const v = vol / (k * 2 + 1);
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(v, t + 0.008);
          g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4 - k * 0.4);
          o.connect(g).connect(actx.destination);
          o.start(t);
          o.stop(t + 1.5);
        });
      });
    } catch (_) { /* no sound, no problem */ }
  }

  // ---------- 1. intro ----------
  function buildTitle() {
    const el = $('#title');
    let i = 0;
    CONFIG.title.split(' ').forEach((word, wi, arr) => {
      const w = document.createElement('span');
      w.className = 'word';
      for (const ch of word) {
        const s = document.createElement('span');
        s.className = 'ch';
        s.textContent = ch;
        s.style.setProperty('--i', i++);
        w.appendChild(s);
      }
      el.appendChild(w);
      if (wi < arr.length - 1) el.appendChild(document.createTextNode(' '));
    });
    const sub = $('#subtitle');
    const start = i * 65 + 900;
    CONFIG.subtitle.split(' ').forEach((word, wi) => {
      const s = document.createElement('span');
      s.textContent = word;
      s.style.setProperty('--d', `${start + wi * 120}ms`);
      sub.appendChild(s);
      sub.appendChild(document.createTextNode(' '));
    });
    return start + CONFIG.subtitle.split(' ').length * 120;
  }

  // ---------- 2. present ----------
  const present = $('#present');
  async function openGift() {
    present.disabled = true;
    $('#tapHint').classList.add('gone');
    bells([523.25, 659.25, 783.99], 0.1, 0.1);
    present.classList.add('shake');
    if (navigator.vibrate) navigator.vibrate([30, 40, 30, 40, 60]);
    await wait(1000);

    present.classList.remove('shake');
    present.classList.add('open');
    const r = present.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height * 0.4;
    $('#flash').classList.add('go');
    $('#rays').classList.add('on');
    bells([523.25, 659.25, 783.99, 1046.5, 1318.5, 1568], 0.07, 0.14);
    confettiBurst(cx, cy, 260, -Math.PI / 2, Math.PI * 1.3, 19);
    burst(cx, cy - 40, 45, 160);
    setTimeout(() => burst(cx - 120, cy - 160, 200), 250);
    setTimeout(() => burst(cx + 120, cy - 180, 340), 450);
    $('#intro').classList.add('leave');
    await wait(900);

    $('#intro').classList.add('hidden');
    $('#gift').classList.add('hidden');
    $('#reveal').classList.remove('hidden');
    const wrap = $('#cardWrap');
    wrap.classList.add('enter');
    wrap.addEventListener('animationend', (e) => { if (e.target === wrap) wrap.classList.remove('enter'); }, { once: false });
    await wait(1500);
    $('#unlock').classList.add('show');
  }
  present.addEventListener('click', openGift, { once: true });

  // ---------- 3. unlock ----------
  const b64d = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const normalise = (s) => s.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, ' ');

  async function decrypt(passphrase, p) {
    const enc = new TextEncoder();
    const base = await crypto.subtle.importKey('raw', enc.encode(normalise(passphrase)), 'PBKDF2', false, ['deriveKey']);
    const key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: b64d(p.salt), iterations: p.iter, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']
    );
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(p.iv) }, key, b64d(p.data));
    return JSON.parse(new TextDecoder().decode(plain));
  }

  const NOPES = [
    "Nope! Santa's not convinced 🎅",
    'Ho ho… no. Try again!',
    'The elves say: wrong word 🧝',
    "Close? Maybe. Correct? No. ❄",
    'Rudolph shakes his head 🦌',
  ];
  let tries = 0;

  const form = $('#unlock');
  const input = $('#secret');
  const btn = $('#unlockBtn');
  const errorEl = $('#error');
  $('#hintText').textContent = CONFIG.hint || '';
  $('#cardName').textContent = CONFIG.recipient;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errorEl.textContent = '';
    if (!window.crypto || !crypto.subtle) {
      errorEl.textContent = 'This page needs to be opened over https (or localhost) to unlock.';
      return;
    }
    if (!window.GIFT_PAYLOAD) {
      errorEl.textContent = 'No gift found. (payload.js is missing)';
      return;
    }
    btn.disabled = true;
    btn.textContent = 'Checking…';
    try {
      const gift = await decrypt(input.value, window.GIFT_PAYLOAD);
      input.blur();
      unlocked(gift);
    } catch (_) {
      errorEl.textContent = NOPES[tries++ % NOPES.length];
      const wrap = $('#cardWrap');
      wrap.classList.remove('nope');
      void wrap.offsetWidth;
      wrap.classList.add('nope');
      if (navigator.vibrate) navigator.vibrate(120);
      input.select();
      btn.disabled = false;
      btn.textContent = 'Unlock';
    }
  });

  function parseAmount(a) {
    if (a === undefined || a === null || a === '') return null;
    const n = parseFloat(String(a).replace(',', '.').replace(/[^\d.]/g, ''));
    return Number.isFinite(n) ? n : null;
  }
  const fmt = (n) => `€${Number.isInteger(n) ? n : n.toFixed(2)}`;

  function countUp(el, to, dur = 2000) {
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = fmt(t < 1 ? Math.round(to * eased) : to);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // shrink the code's font until it fits on one line (monospace, so scrambling keeps the width)
  function fitCode(el, text) {
    el.style.fontSize = '';
    el.style.letterSpacing = '';
    el.style.whiteSpace = 'nowrap';
    el.textContent = text;
    let size = parseFloat(getComputedStyle(el).fontSize);
    while (el.scrollWidth > el.clientWidth && size > 11) {
      size -= 0.5;
      el.style.fontSize = `${size}px`;
      if (size < 16) el.style.letterSpacing = '0.02em';
    }
    if (el.scrollWidth > el.clientWidth) {
      el.style.whiteSpace = 'normal';
      el.style.wordBreak = 'break-all';
    }
  }
  addEventListener('resize', () => { if (giftCode) fitCode($('#code'), giftCode); });

  function scramble(el, finalText, dur = 2200) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789#$%&*';
    const start = performance.now();
    const at = [...finalText].map((_, i) => dur * (0.25 + (0.75 * i) / Math.max(1, finalText.length)));
    const step = (now) => {
      const t = now - start;
      let out = '';
      [...finalText].forEach((c, i) => {
        out += t >= at[i] || c === ' ' || c === '-' ? c : chars[(Math.random() * chars.length) | 0];
      });
      el.textContent = out;
      if (t < dur) requestAnimationFrame(step);
      else el.textContent = finalText;
    };
    requestAnimationFrame(step);
  }

  async function typeText(el, text, speed = 38) {
    el.textContent = '';
    for (const ch of text) {
      el.textContent += ch;
      await wait(ch === '\n' ? 300 : /[.,!?…]/.test(ch) ? speed * 6 : speed);
    }
    el.classList.add('done');
  }

  // Two-half flip: turn edge-on, swap faces, turn back. Works the same in every browser.
  async function flipCard() {
    cardEl.style.transition = 'transform .32s cubic-bezier(.55, 0, 1, .45)';
    cardEl.style.transform = 'rotateY(90deg)';
    await wait(330);
    cardEl.classList.add('flipped');
    cardEl.style.transition = 'none';
    cardEl.style.transform = 'rotateY(-90deg)';
    void cardEl.offsetWidth;
    cardEl.style.transition = 'transform 1s cubic-bezier(.2, 1.5, .4, 1)';
    cardEl.style.transform = 'rotateY(0deg)';
  }

  let giftCode = '';
  async function unlocked(gift) {
    giftCode = String(gift.code || '');
    form.classList.add('leave');
    bells([783.99, 987.77, 1174.66, 1567.98, 1975.53, 2349.32], 0.08, 0.15);
    $('#flash').classList.remove('go');
    void $('#flash').offsetWidth;
    $('#flash').classList.add('go');

    // cannons from both bottom corners + fireworks show
    confettiBurst(0, H(), 200, -Math.PI / 3, 0.9, 26);
    confettiBurst(W(), H(), 200, (-2 * Math.PI) / 3, 0.9, 26);
    showUntil = performance.now() + 9000;
    nextRocket = 0;

    await wait(350);
    flipCard();

    const amt = parseAmount(gift.amount);
    if (amt !== null) {
      $('#frontValue').textContent = fmt(amt);
      countUp($('#amount'), amt);
    } else {
      $('#amount').textContent = gift.amount ? String(gift.amount) : '';
      $('#frontValue').textContent = '';
    }
    await wait(500);
    fitCode($('#code'), giftCode);
    scramble($('#code'), giftCode);

    await wait(500);
    form.classList.add('hidden');
    $('#details').classList.remove('hidden');
    await wait(1200);
    const msg = (gift.message || 'Merry Christmas! 🎄') + (gift.from ? `\n— ${gift.from}` : '');
    typeText($('#message'), msg);

    setTimeout(() => confettiBurst(W() / 2, H() * 0.15, 180, Math.PI / 2, Math.PI * 1.6, 8), 2500);
  }

  // copy code
  $('#copyBtn').addEventListener('click', async (e) => {
    const b = e.currentTarget;
    try {
      await navigator.clipboard.writeText(giftCode);
    } catch (_) {
      const range = document.createRange();
      range.selectNodeContents($('#code'));
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      document.execCommand('copy');
    }
    b.textContent = 'Copied ✓';
    const r = b.getBoundingClientRect();
    confettiBurst(r.left + r.width / 2, r.top, 60, -Math.PI / 2, 1.4, 10);
    setTimeout(() => (b.textContent = 'Copy code'), 2000);
  });

  // ---------- Christmas decor ----------
  function buildLights() {
    const svg = $('#lights');
    const w = innerWidth;
    svg.setAttribute('viewBox', `0 0 ${w} 90`);
    const swags = Math.max(2, Math.round(w / 300));
    const seg = w / swags;
    const sag = w < 600 ? 22 : 34;
    const y = (x) => 4 + sag * Math.sin((Math.PI * (x % seg)) / seg);
    let d = '';
    for (let x = 0; x <= w; x += 4) d += `${x ? 'L' : 'M'}${x} ${y(Math.min(x, w - 0.01)).toFixed(1)}`;
    const colors = ['#ff3b3b', '#ffd166', '#2ecc71', '#4dabf7', '#ff7ad9'];
    const per = Math.max(5, Math.round(seg / 36));
    let html = `<path d="${d}" fill="none" stroke="#14241a" stroke-width="2"/>`;
    let i = 0;
    for (let s = 0; s < swags; s++) {
      for (let k = 1; k < per; k++) {
        const x = s * seg + (k * seg) / per;
        const t = (x % seg) / seg;
        const ang = (Math.atan(((sag * Math.PI) / seg) * Math.cos(Math.PI * t)) * 180) / Math.PI * 0.7;
        const c = colors[i++ % colors.length];
        html += `<g transform="translate(${x.toFixed(1)} ${y(x).toFixed(1)}) rotate(${ang.toFixed(1)})">` +
          `<rect x="-3" y="-1" width="6" height="6" rx="1" fill="#2b3a30"/>` +
          `<ellipse class="bulb" cx="0" cy="12" rx="4.5" ry="7.5" fill="${c}" style="--c:${c};animation-delay:${rand(0, 2).toFixed(2)}s;animation-duration:${rand(1, 2.6).toFixed(2)}s"/></g>`;
      }
    }
    svg.innerHTML = html;
  }

  function buildForest() {
    const tree = (x, base, h, col, snow) => {
      const w = h * 0.6;
      let out = `<rect x="${(x - h * 0.04).toFixed(1)}" y="${(base - h * 0.12).toFixed(1)}" width="${(h * 0.08).toFixed(1)}" height="${(h * 0.14).toFixed(1)}" fill="#1a120c"/>`;
      for (let t = 0; t < 3; t++) {
        const apex = base - h + t * h * 0.24;
        const bottom = apex + h * 0.46;
        const half = (w / 2) * (0.55 + 0.25 * t);
        out += `<polygon points="${x},${apex.toFixed(1)} ${(x - half).toFixed(1)},${bottom.toFixed(1)} ${(x + half).toFixed(1)},${bottom.toFixed(1)}" fill="${col}"/>`;
        // snow cap on each tier
        const sh = h * 0.12;
        const sw = half * (sh / (bottom - apex));
        out += `<polygon points="${x},${apex.toFixed(1)} ${(x - sw).toFixed(1)},${(apex + sh).toFixed(1)} ${(x - sw * 0.3).toFixed(1)},${(apex + sh * 0.8).toFixed(1)} ${(x + sw * 0.2).toFixed(1)},${(apex + sh * 1.05).toFixed(1)} ${(x + sw).toFixed(1)},${(apex + sh).toFixed(1)}" fill="${snow}"/>`;
      }
      return out;
    };
    let html = `<defs><linearGradient id="snowG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef4ff"/><stop offset="1" stop-color="#9fb3d9"/></linearGradient></defs>`;
    for (let i = 0; i < 16; i++) html += tree(rand(0, 1200), rand(210, 222), rand(60, 110), '#0c2a1e', 'rgba(220,232,250,.55)');
    html += `<path d="M0 240 L0 222 Q 300 200 600 218 T 1200 214 L1200 240 Z" fill="url(#snowG)" opacity=".35"/>`;
    for (let i = 0; i < 11; i++) {
      const x = (i + rand(0.1, 0.9)) * (1200 / 11);
      html += tree(x, rand(232, 240), rand(90, 160), '#061a12', 'rgba(230,238,255,.8)');
    }
    html += `<path d="M0 240 L0 230 Q 200 218 450 228 T 900 226 T 1200 228 L1200 240 Z" fill="url(#snowG)"/>`;
    $('#forest').innerHTML = html;
  }

  buildLights();
  buildForest();
  let lightsTimer;
  addEventListener('resize', () => { clearTimeout(lightsTimer); lightsTimer = setTimeout(buildLights, 150); });

  // ---------- go ----------
  const introDone = buildTitle();
  // introDone = when the last subtitle word starts fading in (+700ms to finish),
  // then give a few seconds to read it before the present drops in.
  const READ_PAUSE = 2000;
  setTimeout(() => $('#gift').classList.remove('hidden'), introDone + 700 + READ_PAUSE);
})();
