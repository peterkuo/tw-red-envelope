'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'tw-red-envelope.language';
const stateStorageKey = 'tw-red-envelope.state.v1';

const WEDDING_POOL = [1200, 1600, 2000, 2200, 2600, 3600, 6000, 6600, 8800, 10000, 12000, 16000, 20000, 36000];
const FUNERAL_POOL = [1100, 1500, 2100, 2500, 3100, 5100, 6100, 10100];

const WEDDING_MATRIX = {
  absent:   { acquaintance: 1200, friend: 1600, close: 2000, bestie: 2600, relative: 2600, family: 3600 },
  banquet:  { acquaintance: 1600, friend: 2000, close: 2600, bestie: 3600, relative: 3600, family: 6600 },
  hall:     { acquaintance: 2000, friend: 2200, close: 3600, bestie: 6000, relative: 3600, family: 10000 },
  hotel:    { acquaintance: 2600, friend: 3600, close: 6000, bestie: 6600, relative: 6000, family: 12000 }
};

const FUNERAL_MATRIX = {
  absent:    { acquaintance: 1100, friend: 1100, close: 1500, bestie: 2100, relative: 2100, family: 3100 },
  public:    { acquaintance: 1100, friend: 1500, close: 2100, bestie: 3100, relative: 3100, family: 5100 },
  family:    { acquaintance: 1500, friend: 2100, close: 2500, bestie: 3100, relative: 5100, family: 10100 },
  religious: { acquaintance: 1100, friend: 1500, close: 2100, bestie: 3100, relative: 3100, family: 5100 }
};

const WEDDING_PHRASES = ['百年好合', '永浴愛河', '新婚誌喜', '琴瑟和鳴', '早生貴子'];
const FUNERAL_PHRASES = ['奠儀', '音容宛在', '典範長存', '德望永昭', '安息主懷'];

const REL_IDS = {
  acquaintance: 'rel-acquaintance',
  friend: 'rel-friend',
  close: 'rel-close',
  bestie: 'rel-bestie',
  relative: 'rel-relative',
  family: 'rel-family'
};

const VENUE_IDS = ['venue-absent', 'venue-banquet', 'venue-hall', 'venue-hotel'];
const WEDDING_VENUES = ['absent', 'banquet', 'hall', 'hotel'];
const FUNERAL_VENUES = ['absent', 'public', 'family', 'religious'];
const GUEST_IDS = { 1: 'guests-1', 2: 'guests-2', 3: 'guests-3' };
const TIER_IDS = ['tier-0', 'tier-1', 'tier-2'];
const PHRASE_IDS = ['phrase-0', 'phrase-1', 'phrase-2', 'phrase-3', 'phrase-4'];

function computeRecommendation(opts) {
  const mode = opts.mode === 'funeral' ? 'funeral' : 'wedding';
  const rel = Object.hasOwn(REL_IDS, opts.rel) ? opts.rel : 'close';
  if (mode === 'wedding') {
    const venue = WEDDING_VENUES.includes(opts.venue) ? opts.venue : 'hall';
    const guests = [1, 2, 3].includes(Number(opts.guests)) ? Number(opts.guests) : 1;
    const base = WEDDING_MATRIX[venue][rel];
    let idx = WEDDING_POOL.indexOf(base);
    if (idx < 0) idx = 3;
    if (venue !== 'absent') {
      if (guests === 2) idx = Math.min(WEDDING_POOL.length - 1, idx + 2);
      else if (guests === 3) idx = Math.min(WEDDING_POOL.length - 1, idx + 3);
    }
    const start = Math.max(0, Math.min(WEDDING_POOL.length - 3, idx - 1));
    const tiers = [WEDDING_POOL[start], WEDDING_POOL[start + 1], WEDDING_POOL[start + 2]];
    return { suggested: WEDDING_POOL[idx], tiers, min: tiers[0], max: tiers[2] };
  }
  const occasion = FUNERAL_VENUES.includes(opts.occasion) ? opts.occasion : 'public';
  const base = FUNERAL_MATRIX[occasion][rel];
  let idx = FUNERAL_POOL.indexOf(base);
  if (idx < 0) idx = 2;
  const start = Math.max(0, Math.min(FUNERAL_POOL.length - 3, idx - 1));
  const tiers = [FUNERAL_POOL[start], FUNERAL_POOL[start + 1], FUNERAL_POOL[start + 2]];
  return { suggested: FUNERAL_POOL[idx], tiers, min: tiers[0], max: tiers[2] };
}

function formatTWD(n) {
  return 'NT$ ' + Number(n).toLocaleString('en-US');
}

function buildEnvelopeLines(opts) {
  const isFuneral = opts.mode === 'funeral';
  const rawRecipient = (opts.recipient || '').trim();
  const rawSender = (opts.sender || '').trim();
  const phraseList = isFuneral ? FUNERAL_PHRASES : WEDDING_PHRASES;
  const phrase = phraseList.includes(opts.phrase) ? opts.phrase : phraseList[0];

  if (isFuneral) {
    const recipient = rawRecipient ? `敬悼 ${rawRecipient} 千古` : '敬悼 先賢 千古';
    const senderPrefix = opts.rel === 'family' || opts.rel === 'relative' ? '晚輩 ' : '友 ';
    const sender = rawSender ? `${senderPrefix}${rawSender} 敬輓` : '晚輩 敬輓';
    return { recipient, phrase, sender };
  }
  const recipient = rawRecipient ? `祝 ${rawRecipient} 賢伉儷` : '祝 新郎 ＆ 新娘 賢伉儷';
  const senderPrefix = opts.rel === 'family' || opts.rel === 'relative' ? '' : '友 ';
  const sender = rawSender ? `${senderPrefix}${rawSender} 敬賀` : '友 敬賀';
  return { recipient, phrase, sender };
}

function parseHashState() {
  const hash = (location.hash || '').replace(/^#/, '');
  if (!hash) return {};
  const params = new URLSearchParams(hash);
  const patch = {};
  const m = params.get('mode');
  if (m === 'wedding' || m === 'funeral') patch.mode = m;
  const r = params.get('rel');
  if (r && Object.hasOwn(REL_IDS, r)) patch.rel = r;
  const v = params.get('venue');
  if (v && WEDDING_VENUES.includes(v)) patch.venue = v;
  if (v && FUNERAL_VENUES.includes(v)) patch.occasion = v;
  const g = Number(params.get('guests'));
  if ([1, 2, 3].includes(g)) patch.guests = g;
  const p = params.get('phrase');
  if (p && (WEDDING_PHRASES.includes(p) || FUNERAL_PHRASES.includes(p))) patch.phrase = p;
  return patch;
}

if (typeof document !== 'undefined') {
  const language = el('language');
  const dialog = document.querySelector('dialog');
  const toast = el('toast');
  const toastText = el('toastText');
  const toastUndo = el('toastUndo');
  let toastTimer = 0;
  let undoAction = null;

  function hideToast() {
    clearTimeout(toastTimer);
    if (!toast) return;
    toast.classList.remove('show', 'has-action');
    if (toastUndo) toastUndo.hidden = true;
    undoAction = null;
    if (typeof toast.hidePopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }
  }

  function showToast(message, durationMs = 1800, onUndo = null) {
    if (!toast || !toastText) return;
    clearTimeout(toastTimer);
    toastText.textContent = String(message ?? '');
    undoAction = typeof onUndo === 'function' ? onUndo : null;
    if (toastUndo) toastUndo.hidden = !undoAction;
    toast.classList.toggle('has-action', Boolean(undoAction));
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    toastTimer = setTimeout(hideToast, durationMs);
  }

  if (toastUndo) {
    toastUndo.addEventListener('click', () => {
      const fn = undoAction;
      hideToast();
      if (fn) fn();
    });
  }

  const DEFAULT_STATE = {
    schemaVersion: 1,
    mode: 'wedding',
    rel: 'close',
    venue: 'hall',
    occasion: 'public',
    guests: 1,
    customAmount: null,
    phraseWedding: WEDDING_PHRASES[0],
    phraseFuneral: FUNERAL_PHRASES[0],
    recipient: '',
    sender: ''
  };

  function loadState() {
    let saved = {};
    try {
      const raw = localStorage.getItem(stateStorageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) saved = parsed;
      }
    } catch {}
    const fromHash = parseHashState();
    const merged = Object.assign({}, DEFAULT_STATE, saved, fromHash);
    if (fromHash.phrase) {
      if (merged.mode === 'funeral' && FUNERAL_PHRASES.includes(fromHash.phrase)) merged.phraseFuneral = fromHash.phrase;
      if (merged.mode === 'wedding' && WEDDING_PHRASES.includes(fromHash.phrase)) merged.phraseWedding = fromHash.phrase;
    }
    if (!['wedding', 'funeral'].includes(merged.mode)) merged.mode = 'wedding';
    if (!Object.hasOwn(REL_IDS, merged.rel)) merged.rel = 'close';
    if (!WEDDING_VENUES.includes(merged.venue)) merged.venue = 'hall';
    if (!FUNERAL_VENUES.includes(merged.occasion)) merged.occasion = 'public';
    if (![1, 2, 3].includes(Number(merged.guests))) merged.guests = 1;
    else merged.guests = Number(merged.guests);
    if (!WEDDING_PHRASES.includes(merged.phraseWedding)) merged.phraseWedding = WEDDING_PHRASES[0];
    if (!FUNERAL_PHRASES.includes(merged.phraseFuneral)) merged.phraseFuneral = FUNERAL_PHRASES[0];
    merged.recipient = typeof merged.recipient === 'string' ? merged.recipient.slice(0, 24) : '';
    merged.sender = typeof merged.sender === 'string' ? merged.sender.slice(0, 20) : '';
    merged.customAmount = Number.isFinite(merged.customAmount) ? merged.customAmount : null;
    return merged;
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(stateStorageKey, JSON.stringify(state));
    } catch {}
  }

  let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}
  el('version').textContent = RELEASE;
  language.add(new Option('', 'auto'));
  for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

  function currentLang() {
    return choice || detectLanguage(navigator.languages, navigator.language);
  }

  function render() {
    const code = currentLang();
    const t = messages[code];
    const isFuneral = state.mode === 'funeral';
    document.body.dataset.mode = state.mode;
    document.title = t.appTitle;

    el('modeWedding').setAttribute('aria-pressed', String(!isFuneral));
    el('modeFuneral').setAttribute('aria-pressed', String(isFuneral));

    for (const [relKey, id] of Object.entries(REL_IDS)) {
      el(id).setAttribute('aria-pressed', String(state.rel === relKey));
    }

    const venueKeys = isFuneral ? FUNERAL_VENUES : WEDDING_VENUES;
    const venueLabelMap = isFuneral
      ? { absent: t.funeralAbsent, public: t.funeralPublic, family: t.funeralFamily, religious: t.funeralReligious }
      : { absent: t.venueAbsent, banquet: t.venueBanquet, hall: t.venueHall, hotel: t.venueHotel };
    const activeVenue = isFuneral ? state.occasion : state.venue;

    el('venueLabel').textContent = isFuneral ? t.labelVenueFuneral : t.labelVenueWedding;
    VENUE_IDS.forEach((id, i) => {
      const btn = el(id);
      const key = venueKeys[i];
      btn.dataset.venue = key;
      btn.textContent = venueLabelMap[key];
      btn.setAttribute('aria-pressed', String(activeVenue === key));
    });

    const guestsDisabled = isFuneral || activeVenue === 'absent';
    el('guestsNote').textContent = isFuneral ? t.guestsNoteFuneral : (activeVenue === 'absent' ? t.guestsNoteAbsent : '');
    for (const [gKey, id] of Object.entries(GUEST_IDS)) {
      const btn = el(id);
      btn.disabled = guestsDisabled;
      btn.setAttribute('aria-pressed', String(!guestsDisabled && state.guests === Number(gKey)));
    }

    const rec = computeRecommendation(state);
    const activeAmount = rec.tiers.includes(state.customAmount) ? state.customAmount : rec.suggested;

    el('resultKind').textContent = isFuneral ? t.resultFuneral : t.resultWedding;
    el('ruleTag').textContent = isFuneral ? t.ruleFuneral : t.ruleWedding;
    el('amountValue').textContent = formatTWD(activeAmount);
    el('amountHint').textContent = `${t.rangeLabel}: ${formatTWD(rec.min)} – ${formatTWD(rec.max)} · ${isFuneral ? t.funeralHintNote : t.weddingHintNote}`;

    TIER_IDS.forEach((id, i) => {
      const btn = el(id);
      const amt = rec.tiers[i];
      btn.dataset.amount = String(amt);
      btn.textContent = formatTWD(amt);
      btn.setAttribute('aria-pressed', String(amt === activeAmount));
    });

    el('tip-0').textContent = isFuneral ? t.tipFuneral0 : t.tipWedding0;
    el('tip-1').textContent = isFuneral ? t.tipFuneral1 : t.tipWedding1;
    el('tip-2').textContent = isFuneral ? t.tipFuneral2 : t.tipWedding2;

    const phrases = isFuneral ? FUNERAL_PHRASES : WEDDING_PHRASES;
    const activePhrase = isFuneral ? state.phraseFuneral : state.phraseWedding;
    PHRASE_IDS.forEach((id, i) => {
      const btn = el(id);
      const p = phrases[i];
      btn.dataset.phrase = p;
      btn.textContent = p;
      btn.setAttribute('aria-pressed', String(p === activePhrase));
    });

    const lines = buildEnvelopeLines({
      mode: state.mode,
      rel: state.rel,
      phrase: activePhrase,
      recipient: state.recipient,
      sender: state.sender
    });
    el('envelopeCard').dataset.mode = state.mode;
    el('sealBadge').textContent = isFuneral ? t.sealClosed : t.sealOpen;
    el('envRecipient').textContent = lines.recipient;
    el('envPhrase').textContent = lines.phrase;
    el('envSender').textContent = lines.sender;

    const amtDigits = Number(activeAmount).toLocaleString('en-US');
    el('backNote').textContent = (isFuneral ? t.backNoteFuneral : t.backNoteWedding).replace('{amount}', amtDigits);

    el('recipientInput').placeholder = isFuneral ? t.recipientPhFuneral : t.recipientPhWedding;
    el('senderInput').placeholder = t.senderPh;
    if (el('recipientInput').value !== state.recipient) el('recipientInput').value = state.recipient;
    if (el('senderInput').value !== state.sender) el('senderInput').value = state.sender;
  }

  function translate() {
    const code = currentLang();
    const t = messages[code];
    document.documentElement.lang = code;
    document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
    language.options[0].textContent = t.auto;
    language.value = choice || 'auto';
    for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
    for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
    const fb = el('feedback');
    if (fb) {
      const ver = typeof RELEASE === 'string' ? RELEASE : '';
      const params = new URLSearchParams({ app: 'tw-red-envelope', v: ver, lang: code });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
    render();
  }

  language.onchange = () => {
    choice = matchLanguage(language.value);
    try {
      if (choice) localStorage.setItem(langStorageKey, choice);
      else localStorage.removeItem(langStorageKey);
    } catch {}
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
    }
    translate();
  };
  window.addEventListener('languagechange', () => { if (!choice) translate(); });

  el('help').onclick = () => dialog.showModal();
  document.addEventListener('keydown', event => {
    if (event.key === '?' && !dialog.open && !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) {
      event.preventDefault();
      dialog.showModal();
    }
  });

  el('modeWedding').onclick = () => {
    if (state.mode === 'wedding') return;
    state.mode = 'wedding';
    state.customAmount = null;
    saveState();
    render();
  };
  el('modeFuneral').onclick = () => {
    if (state.mode === 'funeral') return;
    state.mode = 'funeral';
    state.customAmount = null;
    saveState();
    render();
  };

  for (const [relKey, id] of Object.entries(REL_IDS)) {
    el(id).onclick = () => {
      state.rel = relKey;
      state.customAmount = null;
      saveState();
      render();
    };
  }

  for (const id of VENUE_IDS) {
    el(id).onclick = () => {
      const key = el(id).dataset.venue;
      if (state.mode === 'funeral') state.occasion = key;
      else state.venue = key;
      state.customAmount = null;
      saveState();
      render();
    };
  }

  for (const [gKey, id] of Object.entries(GUEST_IDS)) {
    el(id).onclick = () => {
      state.guests = Number(gKey);
      state.customAmount = null;
      saveState();
      render();
    };
  }

  for (const id of TIER_IDS) {
    el(id).onclick = () => {
      state.customAmount = Number(el(id).dataset.amount);
      saveState();
      render();
    };
  }

  for (const id of PHRASE_IDS) {
    el(id).onclick = () => {
      const phrase = el(id).dataset.phrase;
      if (state.mode === 'funeral') state.phraseFuneral = phrase;
      else state.phraseWedding = phrase;
      saveState();
      render();
    };
  }

  el('recipientInput').addEventListener('input', event => {
    state.recipient = event.target.value.slice(0, 24);
    saveState();
    render();
  });

  el('senderInput').addEventListener('input', event => {
    state.sender = event.target.value.slice(0, 20);
    saveState();
    render();
  });

  el('resetEnvelope').onclick = () => {
    const previous = Object.assign({}, state);
    state = Object.assign({}, DEFAULT_STATE);
    saveState();
    render();
    const t = messages[currentLang()];
    showToast(t.resetDone, 4000, () => {
      state = previous;
      saveState();
      render();
    });
  };

  async function copyTextSafe(text) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {}
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('copyEnvelope').onclick = async () => {
    const t = messages[currentLang()];
    const activePhrase = state.mode === 'funeral' ? state.phraseFuneral : state.phraseWedding;
    const lines = buildEnvelopeLines({
      mode: state.mode,
      rel: state.rel,
      phrase: activePhrase,
      recipient: state.recipient,
      sender: state.sender
    });
    const body = `${lines.recipient}\n${lines.phrase}\n${lines.sender}`;
    const ok = await copyTextSafe(body);
    showToast(ok ? t.copiedWriting : t.copyFailed);
  };

  el('copySummary').onclick = async () => {
    const t = messages[currentLang()];
    const isFuneral = state.mode === 'funeral';
    const rec = computeRecommendation(state);
    const activeAmount = rec.tiers.includes(state.customAmount) ? state.customAmount : rec.suggested;
    const activePhrase = isFuneral ? state.phraseFuneral : state.phraseWedding;
    const relName = el(REL_IDS[state.rel]).textContent;
    const activeVenue = isFuneral ? state.occasion : state.venue;
    const venueIdx = (isFuneral ? FUNERAL_VENUES : WEDDING_VENUES).indexOf(activeVenue);
    const venueName = el(VENUE_IDS[Math.max(0, venueIdx)]).textContent;
    const shareHash = new URLSearchParams({
      mode: state.mode,
      rel: state.rel,
      venue: activeVenue,
      guests: String(state.guests),
      phrase: activePhrase
    }).toString();
    const shareUrl = location.protocol === 'file:'
      ? 'https://peterkuo.github.io/tw-red-envelope/#' + shareHash
      : location.origin + location.pathname + '#' + shareHash;
    const title = isFuneral ? t.resultFuneral : t.resultWedding;
    const summaryText = `${title}: ${formatTWD(activeAmount)} (${relName} · ${venueName}) · 「${activePhrase}」\n${shareUrl}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: t.appTitle, text: summaryText, url: shareUrl });
        showToast(t.copiedSummary);
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    const ok = await copyTextSafe(summaryText);
    showToast(ok ? t.copiedSummary : t.copyFailed);
  };

  translate();

  function showFatalEscape() {
    if (el('fatalEscape')) return;
    const bar = document.createElement('div');
    bar.id = 'fatalEscape';
    bar.setAttribute('role', 'alert');
    bar.style.cssText = 'position:fixed;inset:auto 12px 12px 12px;background:#2c2a27;color:#fffef9;padding:10px 14px;border-radius:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;z-index:9999;font-size:.9rem';
    const msg = document.createElement('span');
    msg.textContent = currentLang() === 'zh-TW' ? '畫面發生未預期錯誤，可重設並重新載入。' : 'Unexpected error occurred. Reset and reload.';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = currentLang() === 'zh-TW' ? '重設狀態' : 'Reset state';
    btn.style.cssText = 'min-height:44px;padding:6px 12px;border-radius:8px;border:0;background:#fffef9;color:#2c2a27;font-weight:700;cursor:pointer';
    btn.onclick = () => {
      try { localStorage.removeItem(stateStorageKey); } catch {}
      state = Object.assign({}, DEFAULT_STATE);
      render();
      bar.remove();
    };
    bar.append(msg, btn);
    document.body.appendChild(bar);
  }
  window.addEventListener('error', showFatalEscape);
  window.addEventListener('unhandledrejection', showFatalEscape);
}

if (typeof module !== 'undefined') {
  module.exports = {
    WEDDING_POOL,
    FUNERAL_POOL,
    WEDDING_MATRIX,
    FUNERAL_MATRIX,
    computeRecommendation,
    buildEnvelopeLines,
    formatTWD
  };
}

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
