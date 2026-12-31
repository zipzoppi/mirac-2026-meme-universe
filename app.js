(() => {
  // ===== STATE =====
  let activeCategory = 'all';
  let searchQuery = '';
  let totalAura = 2026;
  let chaosInterval = null;
  let currentModalMeme = null;

  // ===== DOM ELEMENTS =====
  const memeGrid = document.getElementById('meme-grid');
  const emptyState = document.getElementById('empty-state');
  const searchInput = document.getElementById('search-input');
  const categoryTabs = document.getElementById('category-tabs');
  const totalCountEl = document.getElementById('total-count');
  const auraScoreEl = document.getElementById('aura-score');
  const auraBoostBtn = document.getElementById('aura-boost-btn');
  const randomMemeBtn = document.getElementById('random-meme-btn');
  const resetFilterBtn = document.getElementById('reset-filter-btn');
  const chaosBtn = document.getElementById('chaos-btn');
  const chaosStateEl = document.getElementById('chaos-state');
  const chaosLayer = document.getElementById('chaos-layer');
  const countdownEl = document.getElementById('countdown-timer');

  // Live API elements
  const fetchLiveBtn = document.getElementById('fetch-live-btn');
  const livePanel = document.getElementById('live-memes-panel');
  const liveGrid = document.getElementById('live-memes-grid');
  const closeLiveBtn = document.getElementById('close-live-btn');

  // Modal elements
  const modal = document.getElementById('meme-modal');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalClose = document.getElementById('modal-close');
  const modalVisual = document.getElementById('modal-visual');
  const modalCat = document.getElementById('modal-cat');
  const modalYear = document.getElementById('modal-year');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalLore = document.getElementById('modal-lore');
  const modalTags = document.getElementById('modal-tags');
  const modalUpvote = document.getElementById('modal-upvote');
  const modalCopy = document.getElementById('modal-copy');

  // Studio elements
  const memeCanvas = document.getElementById('meme-canvas');
  const ctx = memeCanvas.getContext('2d');
  const templateSelect = document.getElementById('template-select');
  const topTextInput = document.getElementById('top-text-input');
  const bottomTextInput = document.getElementById('bottom-text-input');
  const downloadMemeBtn = document.getElementById('download-meme-btn');
  const randomizeCaptionBtn = document.getElementById('randomize-caption-btn');

  totalCountEl.textContent = MEMES_DATA.length;

  // ===== 1. BACKGROUND STARFIELD CANVAS =====
  const bgCanvas = document.getElementById('bg-canvas');
  const bgCtx = bgCanvas.getContext('2d');
  let stars = [];

  function resizeBg() {
    bgCanvas.width = window.innerWidth;
    bgCanvas.height = window.innerHeight;
    stars = Array.from({ length: 95 }, () => ({
      x: Math.random() * bgCanvas.width,
      y: Math.random() * bgCanvas.height,
      r: Math.random() * 1.8 + 0.4,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      color: ['#00f5d4', '#ff2e93', '#8b5cf6', '#ffffff'][Math.floor(Math.random() * 4)],
    }));
  }

  function animateBg() {
    bgCtx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
    for (const s of stars) {
      s.x += s.vx;
      s.y += s.vy;
      if (s.x < 0) s.x = bgCanvas.width;
      if (s.x > bgCanvas.width) s.x = 0;
      if (s.y < 0) s.y = bgCanvas.height;
      if (s.y > bgCanvas.height) s.y = 0;
      bgCtx.beginPath();
      bgCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      bgCtx.fillStyle = s.color;
      bgCtx.fill();
    }
    requestAnimationFrame(animateBg);
  }

  window.addEventListener('resize', resizeBg);
  resizeBg();
  animateBg();

  // ===== 2. 2026 -> 2027 COUNTDOWN =====
  function updateCountdown() {
    const now = new Date();
    const target = new Date('2027-01-01T00:00:00');
    const diff = target - now;

    if (diff <= 0) {
      countdownEl.textContent = '🎉 HOŞ GELDİN 2027!';
      return;
    }
    const hrs = String(Math.floor(diff / 3600000)).padStart(2, '0');
    const mins = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
    const secs = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
    countdownEl.textContent = `${hrs}:${mins}:${secs}`;
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // ===== 3. WEB AUDIO API SOUNDBOARD =====
  let audioCtx = null;
  function getAudioCtx() {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playMemeSound(type) {
    try {
      const ac = getAudioCtx();
      const now = ac.currentTime;

      if (type === 'boom') {
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(28, now + 0.55);
        gain.gain.setValueAtTime(0.9, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
        osc.connect(gain).connect(ac.destination);
        osc.start(now);
        osc.stop(now + 0.6);
      } else if (type === 'aura') {
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.06);
          gain.gain.setValueAtTime(0.22, now + idx * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.06 + 0.45);
          osc.connect(gain).connect(ac.destination);
          osc.start(now + idx * 0.06);
          osc.stop(now + idx * 0.06 + 0.46);
        });
      } else if (type === 'bruh') {
        [293.66, 277.18, 261.63, 246.94].forEach((freq, idx) => {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now + idx * 0.22);
          gain.gain.setValueAtTime(0.18, now + idx * 0.22);
          gain.gain.exponentialRampToValueAtTime(0.01, now + idx * 0.22 + 0.25);
          osc.connect(gain).connect(ac.destination);
          osc.start(now + idx * 0.22);
          osc.stop(now + idx * 0.22 + 0.26);
        });
      } else if (type === 'airhorn') {
        [440, 446, 554].forEach((freq) => {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0.15, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
          osc.connect(gain).connect(ac.destination);
          osc.start(now);
          osc.stop(now + 0.52);
        });
      } else if (type === 'oiia') {
        const notes = [330, 440, 440, 392, 440, 523, 440];
        notes.forEach((f, idx) => {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(f, now + idx * 0.08);
          gain.gain.setValueAtTime(0.12, now + idx * 0.08);
          gain.gain.exponentialRampToValueAtTime(0.005, now + idx * 0.08 + 0.075);
          osc.connect(gain).connect(ac.destination);
          osc.start(now + idx * 0.08);
          osc.stop(now + idx * 0.08 + 0.08);
        });
      } else if (type === 'levelup') {
        [400, 500, 600, 800, 1000].forEach((f, idx) => {
          const osc = ac.createOscillator();
          const gain = ac.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + idx * 0.055);
          gain.gain.setValueAtTime(0.2, now + idx * 0.055);
          gain.gain.exponentialRampToValueAtTime(0.005, now + idx * 0.055 + 0.2);
          osc.connect(gain).connect(ac.destination);
          osc.start(now + idx * 0.055);
          osc.stop(now + idx * 0.055 + 0.22);
        });
      }
    } catch (_) {
      // Ignore audio errors if blocked
    }
  }

  document.querySelectorAll('.sound-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      playMemeSound(btn.dataset.sound);
    });
  });

  // ===== 4. RENDER MEMES =====
  function getFilteredMemes() {
    const q = searchQuery.trim().toLowerCase();
    return MEMES_DATA.filter((m) => {
      const catMatch = activeCategory === 'all' || m.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = `${m.title} ${m.desc} ${m.caption} ${m.lore} ${m.tags.join(' ')}`.toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderMemes() {
    const list = getFilteredMemes();
    memeGrid.innerHTML = '';

    if (list.length === 0) {
      emptyState.classList.remove('hidden');
      return;
    }
    emptyState.classList.add('hidden');

    const frag = document.createDocumentFragment();
    list.forEach((meme) => {
      const card = document.createElement('article');
      card.className = 'meme-card';
      card.tabIndex = 0;
      card.innerHTML = `
        <div class="meme-art" style="background: ${meme.gradient};">
          <div class="meme-art-emoji">${meme.emoji}</div>
          <div class="meme-art-caption">${meme.caption}</div>
        </div>
        <div class="meme-content">
          <div class="meme-top-row">
            <span class="badge">${CATEGORY_LABELS[meme.category] || meme.category}</span>
            <span class="year-tag">${meme.year}</span>
          </div>
          <h3>${meme.title}</h3>
          <p>${meme.desc}</p>
          <div class="meme-footer">
            <span>✨ ${meme.aura.toLocaleString('tr-TR')} Aura</span>
            <span>Detay →</span>
          </div>
        </div>
      `;
      card.addEventListener('click', () => openModal(meme));
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openModal(meme);
        }
      });
      frag.appendChild(card);
    });
    memeGrid.appendChild(frag);
  }

  categoryTabs.addEventListener('click', (e) => {
    const btn = e.target.closest('.tab');
    if (!btn) return;
    categoryTabs.querySelectorAll('.tab').forEach((t) => t.classList.remove('active'));
    btn.classList.add('active');
    activeCategory = btn.dataset.cat;
    renderMemes();
  });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderMemes();
  });

  resetFilterBtn.addEventListener('click', () => {
    activeCategory = 'all';
    searchQuery = '';
    searchInput.value = '';
    categoryTabs.querySelectorAll('.tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.cat === 'all');
    });
    renderMemes();
  });

  // ===== 5. MODAL =====
  function openModal(meme) {
    currentModalMeme = meme;
    modalVisual.style.background = meme.gradient;
    modalVisual.innerHTML = `<span style="font-size:4.6rem">${meme.emoji}</span>`;
    modalCat.textContent = CATEGORY_LABELS[meme.category] || meme.category;
    modalYear.textContent = meme.year;
    modalTitle.textContent = meme.title;
    modalDesc.textContent = meme.desc;
    modalLore.textContent = meme.lore;
    modalTags.innerHTML = meme.tags.map((t) => `<span class="tag">#${t}</span>`).join('');
    modal.classList.remove('hidden');
  }

  function closeModal() {
    modal.classList.add('hidden');
    currentModalMeme = null;
  }

  modalClose.addEventListener('click', closeModal);
  modalBackdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) closeModal();
  });

  modalUpvote.addEventListener('click', () => {
    if (!currentModalMeme) return;
    currentModalMeme.aura += 100;
    totalAura += 100;
    auraScoreEl.textContent = totalAura;
    playMemeSound('aura');
    renderMemes();
    modalUpvote.textContent = `🔥 Verildi! (${currentModalMeme.aura})`;
    setTimeout(() => {
      modalUpvote.textContent = '🔥 Aura Ver (+100)';
    }, 900);
  });

  modalCopy.addEventListener('click', async () => {
    if (!currentModalMeme) return;
    const text = `${currentModalMeme.emoji} ${currentModalMeme.title} — "${currentModalMeme.caption}" (Mirac Saricicek 2026 Meme Evreni)`;
    try {
      await navigator.clipboard.writeText(text);
      modalCopy.textContent = '✅ Kopyalandı!';
      setTimeout(() => {
        modalCopy.textContent = '📋 Memeyi Kopyala';
      }, 1200);
    } catch (_) {
      modalCopy.textContent = '📋 Kopyalanamadı';
    }
  });

  // ===== 6. HERO INTERACTIONS (AURA, RANDOM, CHAOS) =====
  auraBoostBtn.addEventListener('click', () => {
    totalAura += 100;
    auraScoreEl.textContent = totalAura;
    playMemeSound('aura');
    spawnChaosSticker('✨ +100 AURA (MIRAC SARICICEK)');
  });

  randomMemeBtn.addEventListener('click', () => {
    const pick = MEMES_DATA[Math.floor(Math.random() * MEMES_DATA.length)];
    playMemeSound('levelup');
    openModal(pick);
  });

  function spawnChaosSticker(customText) {
    const pick = MEMES_DATA[Math.floor(Math.random() * MEMES_DATA.length)];
    const el = document.createElement('div');
    el.className = 'chaos-sticker';
    el.textContent = customText || `${pick.emoji} ${pick.title}`;
    el.style.left = `${Math.random() * 78 + 5}vw`;
    el.style.animationDuration = `${Math.random() * 2.5 + 3.2}s`;
    chaosLayer.appendChild(el);
    setTimeout(() => el.remove(), 6000);
  }

  chaosBtn.addEventListener('click', () => {
    if (chaosInterval) {
      clearInterval(chaosInterval);
      chaosInterval = null;
      chaosBtn.classList.remove('active');
      chaosStateEl.textContent = 'KAPALI';
    } else {
      playMemeSound('airhorn');
      spawnChaosSticker('👑 MIRAC SARICICEK KAOSU BAŞLADI!');
      chaosInterval = setInterval(() => spawnChaosSticker(), 550);
      chaosBtn.classList.add('active');
      chaosStateEl.textContent = 'AÇIK';
    }
  });

  // ===== 7. LIVE INTERNET MEME FETCHER =====
  fetchLiveBtn.addEventListener('click', async () => {
    fetchLiveBtn.disabled = true;
    fetchLiveBtn.textContent = '⏳ Çekiliyor...';
    livePanel.classList.remove('hidden');
    liveGrid.innerHTML = '<p style="color:var(--muted)">İnternetten taze memeler getiriliyor...</p>';

    try {
      const res = await fetch('https://meme-api.com/gimme/6');
      if (!res.ok) throw new Error('API hatası');
      const data = await res.json();
      const memes = data.memes || [];
      if (!memes.length) throw new Error('Boş liste');

      liveGrid.innerHTML = '';
      memes.forEach((m) => {
        const card = document.createElement('article');
        card.className = 'meme-card';
        card.innerHTML = `
          <img class="meme-live-img" src="${m.url}" alt="${m.title}" loading="lazy" />
          <div class="meme-content">
            <div class="meme-top-row">
              <span class="badge">r/${m.subreddit}</span>
              <span class="year-tag">⬆️ ${m.ups}</span>
            </div>
            <h3>${m.title}</h3>
          </div>
        `;
        card.addEventListener('click', () => window.open(m.postLink, '_blank', 'noopener'));
        liveGrid.appendChild(card);
      });
    } catch (_) {
      liveGrid.innerHTML =
        '<p style="color:var(--gold)">⚠️ Canlı API şu an ulaşılamıyor (internet/CORS engeli olabilir). Ama aşağıdaki 40+ yerli & yabancı meme arşivi %100 çalışıyor!</p>';
    } finally {
      fetchLiveBtn.disabled = false;
      fetchLiveBtn.textContent = '🌐 Canlı İnternet Memesi Çek';
    }
  });

  closeLiveBtn.addEventListener('click', () => {
    livePanel.classList.add('hidden');
  });

  // ===== 8. INTERACTIVE 2026 MEME STUDIO =====
  const STUDIO_TEMPLATES = {
    mirac: { bg1: '#00f5d4', bg2: '#8b5cf6', emoji: '👑', label: 'MIRAC SARICICEK' },
    stonks: { bg1: '#0ea5e9', bg2: '#1e3a8a', emoji: '📈', label: 'STONKS 2026' },
    fine: { bg1: '#f97316', bg2: '#7f1d1d', emoji: '🔥🐶☕', label: 'THIS IS FINE' },
    chad: { bg1: '#52525b', bg2: '#09090b', emoji: '🗿', label: 'GIGACHAD' },
    cat: { bg1: '#06b6d4', bg2: '#4f46e5', emoji: '🐱🌀', label: 'OIIA OIIA' },
    brainrot: { bg1: '#ec4899', bg2: '#4c1d95', emoji: '🧠✨', label: '+10000 AURA' },
  };

  const RANDOM_CAPTIONS = [
    ['2026 BİTERKEN BEN:', 'MIRAC SARICICEK +9999 AURA'],
    ['GTA 6 ÇIKMADAN ÖNCE:', 'TÜM MEMELER BURADA TOPLANDI'],
    ['SAAT 03:00 BEYNİM:', 'OIIA OIIA OIIA OIIA'],
    ['AI HER ŞEYİ YAPINCA:', 'BEN SADECE CHILL BİR ADAMIM'],
    ['ARKADAŞ GRUBUNA ATILAN:', 'AYNEN KANKA ÖYLE OLMUŞ'],
  ];

  function drawWrappedText(text, x, y, maxWidth) {
    ctx.font = '900 30px Syne, Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#000000';
    ctx.fillStyle = '#ffffff';
    ctx.strokeText(text.toUpperCase(), x, y, maxWidth);
    ctx.fillText(text.toUpperCase(), x, y, maxWidth);
  }

  function renderStudioCanvas() {
    const tpl = STUDIO_TEMPLATES[templateSelect.value] || STUDIO_TEMPLATES.mirac;
    const w = memeCanvas.width;
    const h = memeCanvas.height;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, tpl.bg1);
    grad.addColorStop(1, tpl.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle grid
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Center emoji & watermark
    ctx.font = '104px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tpl.emoji, w / 2, h / 2 - 8);

    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.fillText(`★ ${tpl.label} • 2026 ★`, w / 2, h / 2 + 76);

    ctx.textBaseline = 'alphabetic';
    drawWrappedText(topTextInput.value || '', w / 2, 52, w - 40);
    drawWrappedText(bottomTextInput.value || '', w / 2, h - 28, w - 40);
  }

  [templateSelect, topTextInput, bottomTextInput].forEach((el) => {
    el.addEventListener('input', renderStudioCanvas);
  });

  randomizeCaptionBtn.addEventListener('click', () => {
    const pair = RANDOM_CAPTIONS[Math.floor(Math.random() * RANDOM_CAPTIONS.length)];
    topTextInput.value = pair[0];
    bottomTextInput.value = pair[1];
    playMemeSound('boom');
    renderStudioCanvas();
  });

  downloadMemeBtn.addEventListener('click', () => {
    const link = document.createElement('a');
    link.download = 'mirac-saricicek-2026-meme.png';
    link.href = memeCanvas.toDataURL('image/png');
    link.click();
  });

  // Initial renders
  renderMemes();
  renderStudioCanvas();
})();
