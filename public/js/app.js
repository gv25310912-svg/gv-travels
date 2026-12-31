/* =========================================================
   GV TRAVELS — Frontend Application (API-Connected)
   ========================================================= */

(() => {
  'use strict';

  const state = {
    config: null,
    destinations: [],
    plans: [],
    offers: [],
    gifts: [],
    flights: [],
    bookings: [],
    activeFilter: 'all',
    selectedPromoCode: '',
    appliedPromo: null, // { code, discount, message }
    bookingDraft: {
      type: 'tour',
      destination: null,
      planTier: 'gold',
      flight: null,
      addStay: false
    },
    video: {
      dest: null,
      isOpen: false,
      isPlaying: false,
      nativeMode: false,
      elapsedSec: 0,
      durationSec: 300,
      speed: 1,
      chapterIdx: -1,
      activeFrame: 'A',
      tickTimer: null,
      objectUrl: null,
      soundOn: false,
      audioCtx: null,
      audioGain: null
    },
    introSlideIdx: 0,
    introTimer: null,
    introObjectUrl: null
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function formatINR(num) {
    return `₹${Math.round(Number(num) || 0).toLocaleString('en-IN')}`;
  }

  function formatTime(sec) {
    const clamped = Math.max(0, Math.floor(sec));
    const m = Math.floor(clamped / 60);
    const s = clamped % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
  }

  async function apiFetch(url, options = {}) {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || data.message || `Request failed (${res.status})`);
    }
    return data;
  }

  /* =========================================================
     INIT & DATA LOADING
     ========================================================= */
  async function init() {
    $('#footerYear').textContent = new Date().getFullYear();
    startIntroReel();
    startOfferCountdown();
    bindGlobalEvents();

    // Default flight date = 7 days from today
    const nextWeek = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    $('#flightDate').value = nextWeek;
    $('#flightDate').min = new Date().toISOString().slice(0, 10);
    $('#bookDate').min = new Date().toISOString().slice(0, 10);

    try {
      const [cfgRes, destRes, plansRes, offersRes, giftsRes, bookRes] = await Promise.all([
        apiFetch('/api/config'),
        apiFetch('/api/destinations'),
        apiFetch('/api/plans'),
        apiFetch('/api/offers'),
        apiFetch('/api/gifts'),
        apiFetch('/api/bookings')
      ]);

      state.config = cfgRes;
      state.destinations = destRes.destinations || [];
      state.plans = plansRes.plans || [];
      state.offers = offersRes.offers || [];
      state.gifts = giftsRes.gifts || [];
      state.bookings = bookRes.bookings || [];

      if (state.config.introVideoUrl) {
        enableIntroVideo(state.config.introVideoUrl);
      }

      populateAirports(state.config.airports || []);
      populateGifts();
      renderDestinations();
      renderPlans();
      renderOffers();
      updateBookingsBadge();
      await runFlightSearch();
    } catch (err) {
      console.error(err);
      showToast('Could not connect to backend server.');
    }
  }

  /* =========================================================
     PRE-OPEN INTRO SPLASH
     ========================================================= */
  function startIntroReel() {
    const slides = $$('#introReel .intro-slide');
    if (!slides.length) return;
    clearInterval(state.introTimer);
    state.introTimer = setInterval(() => {
      slides[state.introSlideIdx].classList.remove('active');
      state.introSlideIdx = (state.introSlideIdx + 1) % slides.length;
      slides[state.introSlideIdx].classList.add('active');
    }, 5200);
    document.body.classList.add('no-scroll');
  }

  function enableIntroVideo(url) {
    const videoEl = $('#introVideoEl');
    const reel = $('#introReel');
    videoEl.src = url;
    videoEl.classList.remove('hidden');
    reel.classList.add('hidden');
    clearInterval(state.introTimer);
    videoEl.play().catch(() => {});
  }

  function closeIntro() {
    const splash = $('#introSplash');
    splash.classList.add('is-closing');
    document.body.classList.remove('no-scroll');
    clearInterval(state.introTimer);
    const v = $('#introVideoEl');
    if (v) v.pause();
  }

  function openIntro() {
    const splash = $('#introSplash');
    splash.classList.remove('is-closing');
    document.body.classList.add('no-scroll');
    const v = $('#introVideoEl');
    if (v && !v.classList.contains('hidden')) {
      v.play().catch(() => {});
    } else {
      startIntroReel();
    }
  }

  /* =========================================================
     RENDERING FUNCTIONS
     ========================================================= */
  function renderDestinations() {
    const grid = $('#destinationsGrid');
    const filtered = state.activeFilter === 'all'
      ? state.destinations
      : state.destinations.filter(d => d.category === state.activeFilter);

    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;">No destinations match this filter.</div>`;
      return;
    }

    grid.innerHTML = filtered.map((d, idx) => {
      const cardClass = state.activeFilter === 'all' && d.featured
        ? 'dest-card is-featured'
        : (filtered.length <= 2 ? 'dest-card is-single' : 'dest-card');
      const startPrice = d.plans?.silver?.price || 11999;
      return `
        <article class="${cardClass}">
          <div class="dest-media">
            <img src="${escapeHtml(d.image)}" alt="${escapeHtml(d.name)}" loading="${idx < 2 ? 'eager' : 'lazy'}">
            <div class="dest-media-scrim"></div>
            <span class="dest-tag">${escapeHtml(d.categoryLabel)}</span>
            <button type="button" class="dest-play-overlay" data-watch-video="${escapeHtml(d.id)}" aria-label="Watch 5-minute video tour of ${escapeHtml(d.name)}">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              <span>Watch 5:00 Video</span>
            </button>
          </div>
          <div class="dest-body">
            <div class="dest-meta-row">
              <span>${escapeHtml(d.location)} · ${escapeHtml(d.duration)}</span>
              <span class="dest-rating">★ ${escapeHtml(d.rating)} (${d.reviews.toLocaleString('en-IN')})</span>
            </div>
            <h3>${escapeHtml(d.name)}</h3>
            <p class="dest-desc">${escapeHtml(d.tagline)}</p>
            <div class="dest-perks">
              <span>Meals Arranged</span>
              <span>Hotel Stay</span>
              <span>Free Tour Gift</span>
            </div>
            <div class="dest-footer">
              <div class="dest-price">
                <small>Starting from</small>
                <strong>${formatINR(startPrice)}</strong>
              </div>
              <div style="display:flex;gap:0.5rem;">
                <button type="button" class="btn btn-outline btn-sm" data-watch-video="${escapeHtml(d.id)}">Preview</button>
                <button type="button" class="btn btn-primary btn-sm" data-book-dest="${escapeHtml(d.id)}">Book Now</button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  function renderPlans() {
    const grid = $('#plansGrid');
    grid.innerHTML = state.plans.map(p => `
      <article class="plan-card ${p.highlight ? 'is-highlight' : ''}">
        <span class="plan-badge">${escapeHtml(p.badge)}</span>
        <h3>${escapeHtml(p.title)}</h3>
        <p class="plan-sub">${escapeHtml(p.subtitle)}</p>
        <div class="plan-price">
          <small>Starting from</small>
          <strong>${formatINR(p.priceFrom)}</strong>
          <span> / guest · ${escapeHtml(p.duration)}</span>
        </div>
        <ul class="plan-list">
          ${p.includes.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
        </ul>
        <button type="button" class="btn ${p.highlight ? 'btn-primary' : 'btn-outline'} btn-block" data-select-plan="${escapeHtml(p.id)}">
          Choose ${escapeHtml(p.badge)} Plan
        </button>
      </article>
    `).join('');
  }

  function populateGifts() {
    const list = $('#giftsGrid');
    const select = $('#bookGift');
    list.innerHTML = state.gifts.map(g => `
      <div class="gift-item">
        <strong>${escapeHtml(g.name)}</strong>
        <p>${escapeHtml(g.description)}</p>
      </div>
    `).join('');
    select.innerHTML = state.gifts.map(g => `
      <option value="${escapeHtml(g.id)}">${escapeHtml(g.name)} (Free)</option>
    `).join('');
  }

  function renderOffers() {
    const grid = $('#offersGrid');
    grid.innerHTML = state.offers.map(o => `
      <article class="offer-card">
        <div>
          <div class="offer-discount">${escapeHtml(o.discountText)}</div>
          <h3>${escapeHtml(o.title)}</h3>
          <p>${escapeHtml(o.description)}</p>
          <p style="margin-top:0.35rem;font-size:0.74rem;color:var(--text-dim);">Min. booking: ${formatINR(o.minAmount)}</p>
        </div>
        <div class="offer-code-box">
          <span class="offer-code">${escapeHtml(o.code)}</span>
          <button type="button" class="btn btn-primary btn-sm" data-apply-offer="${escapeHtml(o.code)}">Copy &amp; Apply</button>
        </div>
      </article>
    `).join('');
  }

  function populateAirports(airports) {
    const options = airports.map(a => `<option value="${escapeHtml(a.code)}">${escapeHtml(a.city)} (${escapeHtml(a.code)})</option>`).join('');
    $('#flightFrom').innerHTML = options;
    $('#flightTo').innerHTML = options;
    $('#flightFrom').value = 'MAA';
    $('#flightTo').value = 'GOI';
  }

  async function runFlightSearch() {
    const from = $('#flightFrom').value || 'MAA';
    const to = $('#flightTo').value || 'GOI';
    const date = $('#flightDate').value;
    const passengers = $('#flightPax').value || '2';
    const cabin = $('#flightCabin').value || 'economy';

    const resultsEl = $('#flightResults');
    if (from === to) {
      resultsEl.innerHTML = `<div class="empty-state">Please choose two different airports to search flights.</div>`;
      return;
    }

    resultsEl.innerHTML = `<div class="empty-state">Searching live GV flights...</div>`;
    try {
      const params = new URLSearchParams({ from, to, date, passengers, cabin });
      const data = await apiFetch(`/api/flights/search?${params}`);
      state.flights = data.flights || [];

      resultsEl.innerHTML = state.flights.map(f => `
        <article class="flight-card">
          <div class="airline-info">
            <strong>${escapeHtml(f.airline)}</strong>
            <span>${escapeHtml(f.flightNumber)} · ${escapeHtml(f.cabin.toUpperCase())}</span>
          </div>
          <div class="route-visual">
            <div class="route-point">
              <strong>${escapeHtml(f.depart)}</strong>
              <span>${escapeHtml(f.from.city)} (${escapeHtml(f.from.code)})</span>
            </div>
            <div class="route-line">
              <div>${escapeHtml(f.duration)}</div>
              <div class="line"></div>
              <div>${escapeHtml(f.stops)}</div>
            </div>
            <div class="route-point" style="text-align:right;">
              <strong>${escapeHtml(f.arrive)}</strong>
              <span>${escapeHtml(f.to.city)} (${escapeHtml(f.to.code)})</span>
            </div>
          </div>
          <div class="flight-perks">
            <span>${escapeHtml(f.perks)}</span>
            <strong>Free GV Flight Gift Kit</strong>
          </div>
          <div class="flight-price-col">
            <div>
              <strong>${formatINR(f.totalEstimate)}</strong>
              <small style="display:block;">${formatINR(f.pricePerGuest)} / guest · ${f.passengers} pax</small>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-book-flight="${escapeHtml(f.flightNumber)}">Book Ticket</button>
          </div>
        </article>
      `).join('');
    } catch (err) {
      resultsEl.innerHTML = `<div class="empty-state">${escapeHtml(err.message)}</div>`;
    }
  }

  function startOfferCountdown() {
    let remaining = 8 * 3600 + 42 * 60 + 19;
    const el = $('#offerCountdown');
    setInterval(() => {
      remaining = remaining > 0 ? remaining - 1 : 12 * 3600;
      const h = Math.floor(remaining / 3600);
      const m = Math.floor((remaining % 3600) / 60);
      const s = remaining % 60;
      el.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    }, 1000);
  }

  /* =========================================================
     5-MINUTE FULLSCREEN VIDEO TOUR PLAYER
     ========================================================= */
  function openVideoModal(destId) {
    const dest = state.destinations.find(d => d.id === destId);
    if (!dest) return;
    state.video.dest = dest;
    state.video.isOpen = true;
    state.video.elapsedSec = 0;
    state.video.durationSec = dest.videoDurationSec || 300;
    state.video.chapterIdx = -1;
    state.video.speed = 1;
    $('#tourSpeedBtn').textContent = '1×';
    $('#videoModalTitle').textContent = `${dest.name} — 5:00 Tour Preview`;

    const modal = $('#videoModal');
    modal.hidden = false;
    document.body.classList.add('no-scroll');

    if (dest.videoUrl) {
      activateNativeVideo(dest.videoUrl);
    } else {
      activateCinematicTour(dest);
    }
  }

  function activateNativeVideo(url) {
    state.video.nativeMode = true;
    stopCinematicTimer();
    const nativeEl = $('#nativeTourVideo');
    const cineView = $('#cinematicTourView');
    const cineCtrl = $('#cinematicControls');

    nativeEl.src = url;
    nativeEl.classList.remove('hidden');
    cineView.classList.add('hidden');
    cineCtrl.classList.add('hidden');
    $('#videoChapterLabel').textContent = 'Real HD Video Playback · Fullscreen Ready';
    nativeEl.play().catch(() => {});
  }

  function activateCinematicTour(dest) {
    state.video.nativeMode = false;
    const nativeEl = $('#nativeTourVideo');
    const cineView = $('#cinematicTourView');
    const cineCtrl = $('#cinematicControls');

    nativeEl.pause();
    nativeEl.removeAttribute('src');
    nativeEl.classList.add('hidden');
    cineView.classList.remove('hidden');
    cineCtrl.classList.remove('hidden');

    // Render clickable chapters
    const bar = $('#videoChaptersBar');
    bar.innerHTML = dest.chapters.map((ch, idx) => `
      <button type="button" class="chapter-btn" data-jump-chapter="${idx}">
        ${formatTime(ch.time)} · ${escapeHtml(ch.title)}
      </button>
    `).join('');

    state.video.isPlaying = true;
    $('#tourPlayPauseBtn').textContent = 'Pause';
    renderCinematicFrame(true);
    startCinematicTimer();
  }

  function startCinematicTimer() {
    stopCinematicTimer();
    state.video.tickTimer = setInterval(() => {
      if (!state.video.isPlaying || state.video.nativeMode) return;
      state.video.elapsedSec = Math.min(state.video.durationSec, state.video.elapsedSec + 0.25 * state.video.speed);
      renderCinematicFrame(false);
      if (state.video.elapsedSec >= state.video.durationSec) {
        state.video.isPlaying = false;
        $('#tourPlayPauseBtn').textContent = 'Replay';
        stopCinematicTimer();
      }
    }, 250);
  }

  function stopCinematicTimer() {
    if (state.video.tickTimer) {
      clearInterval(state.video.tickTimer);
      state.video.tickTimer = null;
    }
  }

  function getActiveChapterIndex(dest, sec) {
    let idx = 0;
    for (let i = 0; i < dest.chapters.length; i++) {
      if (sec >= dest.chapters[i].time) idx = i;
    }
    return idx;
  }

  function renderCinematicFrame(forceSwap) {
    const dest = state.video.dest;
    if (!dest) return;
    const sec = state.video.elapsedSec;
    const pct = (sec / state.video.durationSec) * 100;
    $('#videoProgressFill').style.width = `${pct}%`;
    $('#videoProgressTrack').setAttribute('aria-valuenow', String(Math.floor(sec)));
    $('#videoTimeDisplay').textContent = `${formatTime(sec)} / ${formatTime(state.video.durationSec)}`;

    const chIdx = getActiveChapterIndex(dest, sec);
    const ch = dest.chapters[chIdx];
    $('#videoChapterLabel').textContent = `Chapter ${chIdx + 1} of ${dest.chapters.length} · ${formatTime(sec)} / ${formatTime(state.video.durationSec)}`;

    if (chIdx !== state.video.chapterIdx || forceSwap) {
      state.video.chapterIdx = chIdx;
      const nextEl = state.video.activeFrame === 'A' ? $('#tourFrameB') : $('#tourFrameA');
      const prevEl = state.video.activeFrame === 'A' ? $('#tourFrameA') : $('#tourFrameB');

      nextEl.src = ch.image;
      nextEl.alt = ch.title;
      nextEl.className = 'tour-frame';
      void nextEl.offsetWidth; // restart Ken Burns animation
      nextEl.classList.add('active', `kb-${ch.kenBurns || 'zoom-in'}`);
      prevEl.classList.remove('active');
      state.video.activeFrame = state.video.activeFrame === 'A' ? 'B' : 'A';

      $('#tourChapterPill').textContent = `CHAPTER ${chIdx + 1} · ${formatTime(ch.time)}`;
      $('#tourChapterTitle').textContent = ch.title;
      $('#tourCaptionText').textContent = ch.caption;

      $$('#videoChaptersBar .chapter-btn').forEach((btn, i) => {
        btn.classList.toggle('active', i === chIdx);
      });
    }
  }

  function toggleAmbientSound() {
    if (state.video.soundOn) {
      state.video.soundOn = false;
      if (state.video.audioGain) {
        state.video.audioGain.gain.setTargetAtTime(0, state.video.audioCtx.currentTime, 0.25);
      }
      $('#tourSoundBtn').textContent = 'Sound Off';
      return;
    }

    try {
      if (!state.video.audioCtx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioCtx();
        const gain = ctx.createGain();
        gain.gain.value = 0;

        // Warm ambient chord pad (A2 + E3 + C#4)
        [110, 164.81, 220].forEach((freq, i) => {
          const osc = ctx.createOscillator();
          osc.type = i === 0 ? 'sine' : 'triangle';
          osc.frequency.value = freq;
          const subGain = ctx.createGain();
          subGain.gain.value = i === 0 ? 0.16 : 0.05;
          osc.connect(subGain);
          subGain.connect(gain);
          osc.start();
        });

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 460;
        gain.connect(filter);
        filter.connect(ctx.destination);

        state.video.audioCtx = ctx;
        state.video.audioGain = gain;
      }
      if (state.video.audioCtx.state === 'suspended') {
        state.video.audioCtx.resume();
      }
      state.video.audioGain.gain.setTargetAtTime(0.22, state.video.audioCtx.currentTime, 0.35);
      state.video.soundOn = true;
      $('#tourSoundBtn').textContent = 'Sound On';
    } catch {
      showToast('Ambient audio is unavailable in this browser.');
    }
  }

  function closeVideoModal() {
    stopCinematicTimer();
    const nativeEl = $('#nativeTourVideo');
    nativeEl.pause();
    if (state.video.soundOn) toggleAmbientSound();
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    if (state.video.objectUrl) {
      URL.revokeObjectURL(state.video.objectUrl);
      state.video.objectUrl = null;
    }
    state.video.isOpen = false;
    $('#videoModal').hidden = true;
    document.body.classList.remove('no-scroll');
  }

  /* =========================================================
     BOOKING MODAL & CHECKOUT
     ========================================================= */
  function openTourBooking(destId, defaultTier = 'gold') {
    const dest = state.destinations.find(d => d.id === destId);
    if (!dest) return;

    state.bookingDraft = {
      type: 'tour',
      destination: dest,
      planTier: defaultTier,
      flight: null,
      addStay: false
    };
    resetBookingModalUI();

    $('#bookType').value = 'tour';
    $('#bookDestId').value = dest.id;
    $('#bookingTypeLabel').textContent = `${dest.categoryLabel} Tour Package`;
    $('#bookingModalTitle').textContent = 'Book Your Tour Package';
    $('#bookingHeroImg').src = dest.image;
    $('#bookingItemTitle').textContent = dest.name;
    $('#bookingItemSub').textContent = `${dest.location} · ${dest.duration} · Food, Stay & Gift Included`;

    $('#tourPlanGroup').classList.remove('hidden');
    $('#flightStayAddonGroup').classList.add('hidden');
    $('#bookDate').value = $('#flightDate').value;

    renderTierOptions(dest);
    if (state.selectedPromoCode) {
      $('#bookPromo').value = state.selectedPromoCode;
    }
    updatePriceSummary();
    openModal('bookingModal');
  }

  function openFlightBooking(flightNumber) {
    const flight = state.flights.find(f => f.flightNumber === flightNumber);
    if (!flight) return;

    state.bookingDraft = {
      type: 'flight',
      destination: null,
      planTier: 'gold',
      flight,
      addStay: false
    };
    resetBookingModalUI();

    $('#bookType').value = 'flight';
    $('#bookFlightNumber').value = flight.flightNumber;
    $('#bookFlightFrom').value = flight.from.code;
    $('#bookFlightTo').value = flight.to.code;
    $('#bookFlightCabin').value = flight.cabin;
    $('#bookingTypeLabel').textContent = 'Flight Ticket Booking';
    $('#bookingModalTitle').textContent = 'Confirm Flight Reservation';
    $('#bookingHeroImg').src = '/assets/images/hero-aviation.jpg';
    $('#bookingItemTitle').textContent = `${flight.airline} (${flight.flightNumber}) · ${flight.from.city} → ${flight.to.city}`;
    $('#bookingItemSub').textContent = `${flight.depart} – ${flight.arrive} · ${flight.cabin.toUpperCase()} · Meals & Free Flight Gift Kit`;

    $('#tourPlanGroup').classList.add('hidden');
    $('#flightStayAddonGroup').classList.remove('hidden');
    $('#bookAddStay').checked = false;
    $('#bookDate').value = flight.date;
    $('#bookTravelers').value = flight.passengers;

    if (state.selectedPromoCode) {
      $('#bookPromo').value = state.selectedPromoCode;
    }
    updatePriceSummary();
    openModal('bookingModal');
  }

  function resetBookingModalUI() {
    $('#bookingForm').classList.remove('hidden');
    $('#bookingConfirmation').classList.add('hidden');
    $('#bookingError').classList.add('hidden');
    $('#promoFeedback').textContent = '';
    $('#promoFeedback').className = 'field-feedback';
    state.appliedPromo = null;
  }

  function renderTierOptions(dest) {
    const container = $('#tierOptions');
    const tiers = ['silver', 'gold', 'platinum'];
    container.innerHTML = tiers.map(key => {
      const p = dest.plans[key];
      const selected = state.bookingDraft.planTier === key ? 'selected' : '';
      return `
        <button type="button" class="tier-option ${selected}" data-tier="${key}">
          <strong>${escapeHtml(p.label)}</strong>
          <span>${formatINR(p.price)}</span>
          <small>${escapeHtml(p.stay)}</small>
        </button>
      `;
    }).join('');
  }

  function getCurrentSubtotal() {
    const guests = Math.max(1, parseInt($('#bookTravelers').value, 10) || 1);
    if (state.bookingDraft.type === 'tour' && state.bookingDraft.destination) {
      const p = state.bookingDraft.destination.plans[state.bookingDraft.planTier];
      return { guests, subtotal: p.price * guests };
    }
    if (state.bookingDraft.type === 'flight' && state.bookingDraft.flight) {
      const stayAddon = $('#bookAddStay').checked ? 3499 * guests : 0;
      return { guests, subtotal: state.bookingDraft.flight.pricePerGuest * guests + stayAddon };
    }
    return { guests, subtotal: 0 };
  }

  function updatePriceSummary() {
    const { guests, subtotal } = getCurrentSubtotal();
    $('#sumGuests').textContent = String(guests);
    $('#sumSubtotal').textContent = formatINR(subtotal);

    let discount = 0;
    if (state.appliedPromo && state.appliedPromo.code === $('#bookPromo').value.trim().toUpperCase()) {
      discount = Math.min(state.appliedPromo.discount, subtotal);
    }

    if (discount > 0) {
      $('#sumDiscountRow').classList.remove('hidden');
      $('#sumPromoCode').textContent = state.appliedPromo.code;
      $('#sumDiscount').textContent = `-${formatINR(discount)}`;
    } else {
      $('#sumDiscountRow').classList.add('hidden');
    }

    $('#sumTotal').textContent = formatINR(Math.max(0, subtotal - discount));
  }

  async function applyPromoCode() {
    const code = $('#bookPromo').value.trim().toUpperCase();
    const feedback = $('#promoFeedback');
    const { subtotal } = getCurrentSubtotal();

    if (!code) {
      feedback.textContent = 'Enter a promo code first.';
      feedback.className = 'field-feedback err';
      return;
    }

    try {
      const res = await fetch('/api/offers/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, amount: subtotal })
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        state.appliedPromo = null;
        feedback.textContent = data.message || 'Promo code is invalid.';
        feedback.className = 'field-feedback err';
      } else {
        state.appliedPromo = data;
        state.selectedPromoCode = data.code;
        feedback.textContent = data.message;
        feedback.className = 'field-feedback ok';
      }
      updatePriceSummary();
    } catch {
      feedback.textContent = 'Could not verify offer code right now.';
      feedback.className = 'field-feedback err';
    }
  }

  async function submitBooking(e) {
    e.preventDefault();
    const errEl = $('#bookingError');
    errEl.classList.add('hidden');

    const payload = {
      type: $('#bookType').value,
      destinationId: $('#bookDestId').value,
      planTier: state.bookingDraft.planTier,
      flightNumber: $('#bookFlightNumber').value,
      from: $('#bookFlightFrom').value,
      to: $('#bookFlightTo').value,
      cabin: $('#bookFlightCabin').value,
      addStay: $('#bookAddStay').checked,
      customerName: $('#bookName').value.trim(),
      phone: $('#bookPhone').value.trim(),
      email: $('#bookEmail').value.trim(),
      travelDate: $('#bookDate').value,
      travelers: parseInt($('#bookTravelers').value, 10) || 1,
      mealPreference: $('#bookMeal').value,
      giftId: $('#bookGift').value,
      promoCode: $('#bookPromo').value.trim().toUpperCase(),
      specialNotes: $('#bookNotes').value.trim()
    };

    const btn = $('#confirmBookingBtn');
    const oldText = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Confirming with server...';

    try {
      const data = await apiFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      const b = data.booking;

      // Update local list & badge
      state.bookings.unshift(b);
      updateBookingsBadge();

      // Render THANKYOU FOR YOUR BOOKING screen
      $('.thankyou-headline').textContent = data.message || 'THANKYOU FOR YOUR BOOKING';
      $('#confRef').textContent = b.ref;
      $('#confTitle').textContent = b.title;
      $('#confName').textContent = `${b.customerName} (${b.phone})`;
      $('#confDateGuests').textContent = `${b.travelDate} · ${b.travelers} Guest(s)`;
      $('#confMeal').textContent = b.mealPreference;
      $('#confStay').textContent = b.details.stayIncluded;
      $('#confGift').textContent = b.gift.name;
      $('#confTotal').textContent = formatINR(b.pricing.totalAmount);

      $('#bookingForm').classList.add('hidden');
      $('#bookingConfirmation').classList.remove('hidden');
      showToast('Booking confirmed! THANKYOU FOR YOUR BOOKING');
    } catch (err) {
      errEl.textContent = err.message;
      errEl.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btn.textContent = oldText;
    }
  }

  /* =========================================================
     MY BOOKINGS MODAL
     ========================================================= */
  function updateBookingsBadge() {
    const badge = $('#bookingsBadge');
    const count = state.bookings.length;
    badge.textContent = String(count);
    badge.classList.toggle('hidden', count === 0);
  }

  async function openBookingsModal() {
    openModal('bookingsModal');
    try {
      const data = await apiFetch('/api/bookings');
      state.bookings = data.bookings || [];
      updateBookingsBadge();
      renderBookingsList(state.bookings);
    } catch (err) {
      $('#bookingsList').innerHTML = `<div class="empty-state">Could not load bookings: ${escapeHtml(err.message)}</div>`;
    }
  }

  function renderBookingsList(list) {
    const el = $('#bookingsList');
    if (!list.length) {
      el.innerHTML = `<div class="empty-state">No bookings found yet. Book a tour package or flight ticket to see it here!</div>`;
      return;
    }
    el.innerHTML = list.map(b => `
      <div class="booking-record">
        <div>
          <span class="rec-ref">${escapeHtml(b.ref)} · ${escapeHtml(b.type.toUpperCase())}</span>
          <strong>${escapeHtml(b.title)}</strong>
          <div class="rec-meta">${escapeHtml(b.customerName)} · ${escapeHtml(b.travelDate)} · ${b.travelers} guest(s) · Gift: ${escapeHtml(b.gift?.name || 'Included')}</div>
        </div>
        <div class="rec-actions">
          <strong>${formatINR(b.pricing?.totalAmount)}</strong>
          <button type="button" class="btn btn-outline btn-sm" data-cancel-ref="${escapeHtml(b.ref)}">Cancel</button>
        </div>
      </div>
    `).join('');
  }

  /* =========================================================
     MODAL HELPERS & EVENTS
     ========================================================= */
  function openModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = false;
    document.body.classList.add('no-scroll');
  }

  function closeModal(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = true;
    if (!state.video.isOpen && $('#bookingModal').hidden && $('#bookingsModal').hidden) {
      document.body.classList.remove('no-scroll');
    }
  }

  function bindGlobalEvents() {
    // Sticky header border
    window.addEventListener('scroll', () => {
      $('#siteHeader').classList.toggle('scrolled', window.scrollY > 24);
    }, { passive: true });

    // Intro controls
    $('#enterSiteBtn').addEventListener('click', closeIntro);
    $('#skipIntroBtn').addEventListener('click', closeIntro);
    $('#replayIntroBtn').addEventListener('click', openIntro);
    $('#introCustomVideoInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (state.introObjectUrl) URL.revokeObjectURL(state.introObjectUrl);
      state.introObjectUrl = URL.createObjectURL(file);
      enableIntroVideo(state.introObjectUrl);
      showToast(`Playing your intro video: ${file.name}`);
    });

    // Mobile drawer
    const drawer = $('#mobileDrawer');
    const menuBtn = $('#mobileMenuBtn');
    menuBtn.addEventListener('click', () => {
      const open = drawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      drawer.setAttribute('aria-hidden', String(!open));
    });
    $$('.drawer-link').forEach(link => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
    $('#drawerBookingsBtn').addEventListener('click', () => {
      drawer.classList.remove('open');
      openBookingsModal();
    });

    // Filter tabs
    $$('.filter-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        $$('.filter-tab').forEach(t => {
          t.classList.remove('active');
          t.setAttribute('aria-selected', 'false');
        });
        tab.classList.add('active');
        tab.setAttribute('aria-selected', 'true');
        state.activeFilter = tab.dataset.filter;
        renderDestinations();
      });
    });

    // Delegated clicks for cards & dynamic elements
    document.addEventListener('click', (e) => {
      const watchBtn = e.target.closest('[data-watch-video]');
      if (watchBtn) return openVideoModal(watchBtn.dataset.watchVideo);

      const bookDestBtn = e.target.closest('[data-book-dest]');
      if (bookDestBtn) return openTourBooking(bookDestBtn.dataset.bookDest, 'gold');

      const bookFlightBtn = e.target.closest('[data-book-flight]');
      if (bookFlightBtn) return openFlightBooking(bookFlightBtn.dataset.bookFlight);

      const planBtn = e.target.closest('[data-select-plan]');
      if (planBtn) {
        const planId = planBtn.dataset.selectPlan;
        const matchDest = state.destinations.find(d => d.category === planId) || state.destinations[0];
        const tier = planId === 'most-visited' ? 'silver' : planId === 'most-popular' ? 'gold' : 'platinum';
        if (matchDest) return openTourBooking(matchDest.id, tier);
      }

      const offerBtn = e.target.closest('[data-apply-offer]');
      if (offerBtn) {
        const code = offerBtn.dataset.applyOffer;
        state.selectedPromoCode = code;
        navigator.clipboard?.writeText(code).catch(() => {});
        showToast(`Offer ${code} copied & ready for checkout!`);
        return;
      }

      const tierBtn = e.target.closest('[data-tier]');
      if (tierBtn && state.bookingDraft.destination) {
        state.bookingDraft.planTier = tierBtn.dataset.tier;
        renderTierOptions(state.bookingDraft.destination);
        updatePriceSummary();
        return;
      }

      const chapterBtn = e.target.closest('[data-jump-chapter]');
      if (chapterBtn && state.video.dest) {
        const idx = parseInt(chapterBtn.dataset.jumpChapter, 10);
        const ch = state.video.dest.chapters[idx];
        if (ch) {
          state.video.elapsedSec = ch.time;
          renderCinematicFrame(true);
        }
        return;
      }

      const closeTarget = e.target.closest('[data-close-modal]');
      if (closeTarget) {
        closeModal(closeTarget.dataset.closeModal);
        return;
      }

      const cancelBtn = e.target.closest('[data-cancel-ref]');
      if (cancelBtn) {
        const ref = cancelBtn.dataset.cancelRef;
        apiFetch(`/api/bookings/${encodeURIComponent(ref)}`, { method: 'DELETE' })
          .then(() => {
            state.bookings = state.bookings.filter(b => b.ref !== ref);
            updateBookingsBadge();
            renderBookingsList(state.bookings);
            showToast(`Booking ${ref} cancelled.`);
          })
          .catch(err => showToast(err.message));
      }
    });

    // Flight search form
    $('#swapAirportsBtn').addEventListener('click', () => {
      const f = $('#flightFrom').value;
      $('#flightFrom').value = $('#flightTo').value;
      $('#flightTo').value = f;
    });
    $('#flightSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      runFlightSearch();
    });

    // Video modal controls
    $('#closeVideoModalBtn').addEventListener('click', closeVideoModal);
    $('#videoFullscreenBtn').addEventListener('click', () => {
      const stage = $('#videoStage');
      if (!document.fullscreenElement) {
        stage.requestFullscreen?.().catch(() => showToast('Fullscreen not supported on this device.'));
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    });
    $('#tourPlayPauseBtn').addEventListener('click', () => {
      if (state.video.elapsedSec >= state.video.durationSec) {
        state.video.elapsedSec = 0;
      }
      state.video.isPlaying = !state.video.isPlaying;
      $('#tourPlayPauseBtn').textContent = state.video.isPlaying ? 'Pause' : 'Play';
      if (state.video.isPlaying) startCinematicTimer();
    });
    $('#tourSpeedBtn').addEventListener('click', () => {
      const speeds = [1, 1.5, 2];
      const next = speeds[(speeds.indexOf(state.video.speed) + 1) % speeds.length];
      state.video.speed = next;
      $('#tourSpeedBtn').textContent = `${next}×`;
    });
    $('#tourSoundBtn').addEventListener('click', toggleAmbientSound);
    $('#videoProgressTrack').addEventListener('click', (e) => {
      if (state.video.nativeMode) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      state.video.elapsedSec = ratio * state.video.durationSec;
      renderCinematicFrame(false);
    });
    $('#videoBookNowBtn').addEventListener('click', () => {
      const id = state.video.dest?.id;
      closeVideoModal();
      if (id) openTourBooking(id, 'gold');
    });
    $('#customDestVideoInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (state.video.objectUrl) URL.revokeObjectURL(state.video.objectUrl);
      state.video.objectUrl = URL.createObjectURL(file);
      activateNativeVideo(state.video.objectUrl);
      showToast(`Playing ${file.name} in fullscreen preview.`);
    });

    // Booking modal events
    $('#bookTravelers').addEventListener('input', updatePriceSummary);
    $('#bookAddStay').addEventListener('change', updatePriceSummary);
    $('#applyPromoBtn').addEventListener('click', applyPromoCode);
    $('#bookingForm').addEventListener('submit', submitBooking);
    $('#printTicketBtn').addEventListener('click', () => window.print());
    $('#doneBookingBtn').addEventListener('click', () => closeModal('bookingModal'));

    // Bookings modal lookup
    $('#openBookingsBtn').addEventListener('click', openBookingsModal);
    $('#lookupRefBtn').addEventListener('click', async () => {
      const ref = $('#lookupRefInput').value.trim();
      if (!ref) return renderBookingsList(state.bookings);
      try {
        const data = await apiFetch(`/api/bookings/${encodeURIComponent(ref)}`);
        renderBookingsList([data.booking]);
      } catch (err) {
        $('#bookingsList').innerHTML = `<div class="empty-state">${escapeHtml(err.message)}</div>`;
      }
    });
    $('#lookupResetBtn').addEventListener('click', () => {
      $('#lookupRefInput').value = '';
      renderBookingsList(state.bookings);
    });

    // Keyboard Escape closes active modal
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (state.video.isOpen) return closeVideoModal();
      if (!$('#bookingModal').hidden) return closeModal('bookingModal');
      if (!$('#bookingsModal').hidden) return closeModal('bookingsModal');
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
