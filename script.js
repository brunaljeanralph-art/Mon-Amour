(() => {
  'use strict';
  const screens = [...document.querySelectorAll('.screen')];
  const byId = id => document.getElementById(id);
  const showScreen = id => {
    screens.forEach(screen => screen.classList.toggle('active', screen.id === id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    sparkle(7);
  };

  // The gift opens first, then the little question appears.
  const giftButton = byId('openGift');
  const beginButton = byId('beginButton');
  const openGift = () => giftButton.classList.add('open');
  giftButton.addEventListener('click', openGift);
  beginButton.addEventListener('click', () => {
    openGift();
    window.setTimeout(() => showScreen('screen-question'), 450);
  });

  byId('yesButton').addEventListener('click', () => showScreen('screen-calendar'));
  byId('noButton').addEventListener('click', () => {
    byId('noFeedback').textContent = 'Tu peux revenir sur ton choix quand tu veux. La surprise t’attend ici ♡';
  });

  // December 2026 calendar. December 19 is highlighted as the birthday.
  const grid = byId('calendarGrid');
  const weekdays = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
  weekdays.forEach(day => {
    const cell = document.createElement('div');
    cell.className = 'calendar-cell weekday';
    cell.textContent = day;
    grid.appendChild(cell);
  });
  const firstDay = new Date(2026, 11, 1).getDay();
  const daysInMonth = new Date(2026, 12, 0).getDate();
  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement('div');
    empty.className = 'calendar-cell empty';
    grid.appendChild(empty);
  }
  for (let day = 1; day <= daysInMonth; day++) {
    const cell = document.createElement('div');
    cell.className = `calendar-cell${day === 19 ? ' birthday' : ''}`;
    cell.textContent = day;
    if (day === 19) {
      cell.setAttribute('aria-label', '19 décembre 2026, ton jour spécial');
      cell.title = 'Ton jour spécial ♡';
    }
    grid.appendChild(cell);
  }
  byId('prevMonth').addEventListener('click', () => {
    byId('calendarNote').textContent = 'Décembre 2026 est le mois de ta fête. ♡';
  });
  byId('nextMonth').addEventListener('click', () => {
    byId('calendarNote').textContent = 'Je garde le 19 décembre bien entouré. ♡';
  });
  byId('calendarContinue').addEventListener('click', () => showScreen('screen-song'));

  // Audio: user chooses Play; this avoids unwanted autoplay on mobile.
  const song = byId('birthdaySong');
  song.addEventListener('error', () => {
    byId('audioHint').textContent = 'Ajoute ton fichier musical : assets/song.mp3';
  });
  song.addEventListener('canplay', () => {
    byId('audioHint').textContent = 'Ta chanson est prête. Appuie sur lecture. ♡';
  });

  document.querySelectorAll('[data-next]').forEach(button => {
    button.addEventListener('click', () => showScreen(button.dataset.next));
  });

  // Missing photo files show gentle scrapbook placeholders instead of broken icons.
  document.querySelectorAll('.memory-photo img').forEach((img, index) => {
    img.addEventListener('error', () => {
      img.style.display = 'block';
      img.alt = 'Emplacement pour votre photo';
      img.src = makePlaceholder(index + 1);
    }, { once: true });
  });
  function makePlaceholder(number) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360"><defs><linearGradient id="g"><stop stop-color="#f9e6ed"/><stop offset="1" stop-color="#e9b5c7"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><text x="50%" y="48%" text-anchor="middle" font-size="74" fill="#bd6e8b">♡</text><text x="50%" y="72%" text-anchor="middle" font-family="Georgia" font-size="22" fill="#956078">Photo ${number}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  }

  // Heart scratch-card (pointer events work with mouse and touch).
  const canvas = byId('scratchCanvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const secretContinue = byId('secretContinue');
  let drawing = false;
  let revealed = false;
  function heartPath(context, width, height) {
    const x = width / 2, y = height / 2;
    context.beginPath();
    context.moveTo(x, y + height * .34);
    context.bezierCurveTo(x - width * .13, y + height * .18, x - width * .43, y - height * .02, x - width * .43, y - height * .22);
    context.bezierCurveTo(x - width * .43, y - height * .52, x - width * .08, y - height * .53, x, y - height * .26);
    context.bezierCurveTo(x + width * .08, y - height * .53, x + width * .43, y - height * .52, x + width * .43, y - height * .22);
    context.bezierCurveTo(x + width * .43, y - height * .02, x + width * .13, y + height * .18, x, y + height * .34);
    context.closePath();
  }
  function setupScratch() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = rect.width, h = rect.height;
    ctx.clearRect(0, 0, w, h);
    heartPath(ctx, w, h);
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, '#e89ab3');
    gradient.addColorStop(.5, '#c96f91');
    gradient.addColorStop(1, '#a94f74');
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.save();
    heartPath(ctx, w, h);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,.14)';
    for (let i = 0; i < 35; i++) {
      ctx.beginPath();
      ctx.arc((i * 47) % w, (i * 31) % h, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.fillStyle = '#fff8fa';
    ctx.font = 'bold 15px DM Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GRATTE ICI ♡', w / 2, h / 2 + 5);
  }
  function eraseAt(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    checkScratchProgress();
  }
  function checkScratchProgress() {
    if (revealed) return;
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let clear = 0, total = 0;
    for (let i = 3; i < pixels.length; i += 4 * 12) {
      total++;
      if (pixels[i] < 40) clear++;
    }
    if (clear / Math.max(1, total) > .37) {
      revealed = true;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      byId('scratchInstruction').textContent = 'Surprise dévoilée ! Une dernière petite chose t’attend. ♡';
      secretContinue.disabled = false;
      sparkle(18);
    }
  }
  canvas.addEventListener('pointerdown', event => {
    drawing = true;
    canvas.setPointerCapture(event.pointerId);
    eraseAt(event);
  });
  canvas.addEventListener('pointermove', event => { if (drawing) eraseAt(event); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => canvas.addEventListener(type, () => { drawing = false; }));
  const scratchObserver = new MutationObserver(() => {
    if (byId('screen-secret').classList.contains('active') && !canvas.dataset.ready) {
      canvas.dataset.ready = 'yes';
      setupScratch();
    }
  });
  scratchObserver.observe(byId('screen-secret'), { attributes: true, attributeFilter: ['class'] });
  secretContinue.addEventListener('click', () => showScreen('screen-letter'));

  // Opening the envelope reveals the letter.
  byId('openLetter').addEventListener('click', () => {
    const envelope = byId('openLetter');
    envelope.classList.add('open');
    byId('envelopePrompt').textContent = 'Une lettre écrite spécialement pour toi…';
    window.setTimeout(() => {
      byId('finalLetter').classList.add('visible');
      byId('finalLetter').setAttribute('aria-hidden', 'false');
      byId('restartButton').classList.add('visible');
      sparkle(18);
    }, 850);
  });
  byId('restartButton').addEventListener('click', () => {
    byId('openLetter').classList.remove('open');
    byId('finalLetter').classList.remove('visible');
    byId('finalLetter').setAttribute('aria-hidden', 'true');
    byId('restartButton').classList.remove('visible');
    byId('envelopePrompt').textContent = 'Une dernière chose… touche l’enveloppe pour ouvrir ta lettre.';
    secretContinue.disabled = true;
    revealed = false;
    canvas.dataset.ready = '';
    showScreen('screen-welcome');
  });

  function sparkle(count = 8) {
    const layer = byId('sparkleLayer');
    const symbols = ['♡', '✧', '✿', '♥'];
    for (let i = 0; i < count; i++) {
      const item = document.createElement('span');
      item.className = 'sparkle';
      item.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      item.style.left = `${Math.random() * 100}%`;
      item.style.animationDelay = `${Math.random() * .8}s`;
      item.style.fontSize = `${12 + Math.random() * 17}px`;
      layer.appendChild(item);
      window.setTimeout(() => item.remove(), 5500);
    }
  }
})();
