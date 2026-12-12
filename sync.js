// Link devices: start a history on the phone and carry on at the desktop, live.
// The two devices talk directly (WebRTC). A public relay, ntfy.sh, passes only the few messages that set up that
// connection, scrambled with a key that never leaves the QR code; it keeps nothing (cache off, no Firebase).
// Nothing is stored on any server and there are no accounts. Pairing lasts one shift (12 hours) or until unlinked.
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const RELAY = 'https://ntfy.sh/';
  const SHIFT = 12 * 3600 * 1000;
  const ICE = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
  const me = Math.random().toString(36).slice(2, 10);
  const enc = new TextEncoder(), dec = new TextDecoder();
  const b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  let link = null, key = null, es = null, pc = null, dc = null, peer = '', state = 'off', base = null, applying = false;
  let queue = Promise.resolve(), busy = 0;
  let lastHello = 0, offering = 0, waitTimer = null, loop = null;

  // ---------- Pairing ----------
  function load() {
    try { const l = JSON.parse(localStorage.getItem('ed-link') || 'null'); if (l && l.until > Date.now()) return l; localStorage.removeItem('ed-link'); } catch (e) { }
    return null;
  }
  function save(l) { try { if (l) localStorage.setItem('ed-link', JSON.stringify(l)); else localStorage.removeItem('ed-link'); } catch (e) { } }
  function newLink() {
    const r = crypto.getRandomValues(new Uint8Array(16)), k = crypto.getRandomValues(new Uint8Array(32));
    return { topic: 'edhs-' + b64(r), key: b64(k), until: Date.now() + SHIFT };
  }
  const linkUrl = l => location.origin + location.pathname + '#link=' + l.topic + '.' + l.key;
  function fromText(t) {
    const m = String(t || '').match(/#?link=(edhs-[\w-]{16,})\.([\w-]{40,})/);
    return m ? { topic: m[1], key: m[2], until: Date.now() + SHIFT } : null;
  }

  // ---------- Scrambling (AES-GCM, key from the QR code) ----------
  async function pack(obj) {
    let data = enc.encode(JSON.stringify(obj));
    if (window.CompressionStream) data = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
    return (window.CompressionStream ? 'z' : 'p') + b64(iv) + '.' + b64(ct);
  }
  async function unpack(s) {
    const z = s[0] === 'z', [iv, ct] = s.slice(1).split('.');
    let data = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, key, unb64(ct)));
    if (z) data = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    return JSON.parse(dec.decode(data));
  }

  // ---------- Relay (connection set-up only) ----------
  async function signal(obj) {
    try { await fetch(RELAY + link.topic + '?cache=no&firebase=no', { method: 'POST', body: await pack(Object.assign({ from: me }, obj)) }); }
    catch (e) { if (link && state !== 'live') setState('offline'); }
  }
  function listen() {
    if (es) es.close();
    es = new EventSource(RELAY + link.topic + '/sse');
    es.onopen = () => hello(true);
    es.onmessage = async e => {
      let j; try { j = JSON.parse(e.data); } catch (x) { return; }
      if (j.event !== 'message' || !j.message) return;
      let m; try { m = await unpack(j.message); } catch (x) { return; }   // not ours, or a stale key
      if (!m || m.from === me || (m.to && m.to !== me)) return;
      onSignal(m);
    };
    es.onerror = () => { if (link && state !== 'live') setState('offline'); };
  }
  function hello(force) {
    if (!link || state === 'live') return;
    if (!force && Date.now() - lastHello < 4000) return;
    lastHello = Date.now(); signal({ t: 'hello' });
  }

  // ---------- Direct connection ----------
  function closePeer() { try { dc && dc.close(); } catch (e) { } try { pc && pc.close(); } catch (e) { } dc = null; pc = null; }
  function newPeer(to) {
    closePeer(); peer = to;
    pc = new RTCPeerConnection({ iceServers: ICE });
    pc.onconnectionstatechange = () => { if (['failed', 'closed', 'disconnected'].includes(pc && pc.connectionState)) dropped(); };
    pc.ondatachannel = e => channel(e.channel);
    return pc;
  }
  async function gathered(p) {
    if (p.iceGatheringState === 'complete') return;
    await Promise.race([new Promise(r => p.addEventListener('icegatheringstatechange', () => { if (p.iceGatheringState === 'complete') r(); })), sleep(2500)]);
  }
  async function onSignal(m) {
    if (m.t === 'hello') {
      if (state === 'live' && m.from === peer) { dropped(); }
      if (me < m.from) { if (Date.now() - offering < 5000) return; offering = Date.now(); await offer(m.from); }
      else hello(true);
    } else if (m.t === 'offer') {
      const p = newPeer(m.from);
      await p.setRemoteDescription(m.sdp); await p.setLocalDescription(await p.createAnswer()); await gathered(p);
      signal({ t: 'answer', to: m.from, sdp: p.localDescription });
    } else if (m.t === 'answer' && pc && m.from === peer && pc.signalingState === 'have-local-offer') {
      await pc.setRemoteDescription(m.sdp);
    } else if (m.t === 'bye' && m.from === peer) { dropped(); }
  }
  async function offer(to) {
    const p = newPeer(to);
    channel(p.createDataChannel('ed', { ordered: true }));
    await p.setLocalDescription(await p.createOffer()); await gathered(p);
    signal({ t: 'offer', to, sdp: p.localDescription });
  }
  function channel(c) {
    dc = c;
    c.onopen = () => { setState('live'); const s0 = snapshot(); base = s0; send({ t: 'full', d: s0, n: filled(s0) }); };
    c.onclose = () => dropped();
    // One change at a time, in the order sent.
    c.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; } busy++; queue = queue.then(() => receive(m)).catch(() => { }).then(() => { busy--; }); };
  }
  function send(m) { if (dc && dc.readyState === 'open') try { dc.send(JSON.stringify(m)); } catch (e) { } }
  function dropped() {
    if (!link) return;
    closePeer(); setState('waiting');
    clearTimeout(waitTimer); waitTimer = setTimeout(() => hello(true), 1500);
  }

  // ---------- What is synced ----------
  const SKIP = /^(sync-|labs-text$|labs-local$|labs-file$|photo-file|score-pick$|output$)/;
  function snapshot() {
    const d = {};
    document.querySelectorAll('input[id], select[id], textarea[id]').forEach(el => {
      if (SKIP.test(el.id) || el.type === 'file' || el.type === 'password' || el.closest('dialog')) return;
      d[el.id] = el.type === 'checkbox' || el.type === 'radio' ? el.checked : el.value;
    });
    try { d.$drafts = JSON.stringify(drafts); } catch (e) { }
    if (window.edLabs && edLabs.dump) d.$labs = edLabs.dump();
    if (window.edScores && edScores.dump) d.$scores = edScores.dump();
    if (window.edDx && edDx.dump) d.$dx = edDx.dump();
    if (window.edRx && edRx.dump) d.$rx = edRx.dump();
    try { d.$noteEdited = !!noteEdited; if (noteEdited) d.$note = $('output').value; } catch (e) { }
    return d;
  }
  const empty = v => v === '' || v === false || v == null || v === '{}' || v === '[]';
  // A blank page, taken before anything is entered: "filled in" means different from this.
  let pristine = null;
  const blank = (k, v) => pristine && k in pristine ? v === pristine[k] : empty(v);
  const filled = s => Object.entries(s).filter(([k, v]) => k[0] !== '$' && !blank(k, v)).length;
  function diff(a, b) { const d = {}; for (const k in b) if (!a || a[k] !== b[k]) d[k] = b[k]; return d; }

  let deferred = {};
  async function apply(d) {
    applying = true;
    try {
      if ('$drafts' in d) try { drafts = JSON.parse(d.$drafts); } catch (e) { }
      if ('condition' in d && $('condition').value !== d.condition) {
        try { noteEdited = false; } catch (e) { }
        $('condition').value = d.condition; $('condition').dispatchEvent(new Event('change', { bubbles: true }));
        await sleep(80);
      }
      const later = {};
      for (const [k, v] of Object.entries(d)) {
        if (k[0] === '$' || k === 'condition') continue;
        const el = $(k); if (!el) { later[k] = v; continue; }
        const box = el.type === 'checkbox' || el.type === 'radio';
        if (box ? el.checked === v : el.value === v) continue;
        if (!box && el === document.activeElement && el.type !== 'hidden') { deferred[k] = v; continue; }   // never type over the cursor
        if (box) el.checked = v; else el.value = v;
        el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
      }
      if (Object.keys(later).length) { await sleep(60); for (const [k, v] of Object.entries(later)) { const el = $(k); if (!el) continue; if (el.type === 'checkbox' || el.type === 'radio') el.checked = v; else el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } }
      if ('$labs' in d && window.edLabs && edLabs.load) edLabs.load(d.$labs);
      if ('$scores' in d && window.edScores && edScores.load) edScores.load(d.$scores);
      if ('$dx' in d && window.edDx && edDx.load) edDx.load(d.$dx);
      if ('$rx' in d && window.edRx && edRx.load) edRx.load(d.$rx);
      try { refreshSymptoms(); refreshUI(); } catch (e) { }
      if (window.edYN) edYN.syncAll();
      if ('$noteEdited' in d) {
        try {
          if (d.$noteEdited && typeof d.$note === 'string') { $('output').value = d.$note; noteEdited = true; }
          else if (!d.$noteEdited && noteEdited) { noteEdited = false; encounterDirty = true; liveUpdate(); }
        } catch (e) { }
      }
      try { encounterDirty = true; liveUpdate(); } catch (e) { }
    } finally { await sleep(30); base = snapshot(); applying = false; }
  }
  document.addEventListener('focusout', e => {
    const k = e.target && e.target.id; if (!k || !(k in deferred)) return;
    const v = deferred[k]; delete deferred[k]; setTimeout(() => apply({ [k]: v }), 0);
  });

  // Local edits not yet sent go first, so an incoming change never swallows them.
  function flush() { if (!base || state !== 'live') return; const cur = snapshot(), d = diff(base, cur); if (Object.keys(d).length) { base = cur; send({ t: 'set', d }); } }
  async function receive(m) {
    flush();
    if (m.t === 'full') {
      const mine = snapshot(), theirs = m.d || {};
      // The device with more filled in leads; the other keeps anything only it has.
      let d;
      if ((m.n || 0) > filled(mine)) d = diff(mine, theirs);
      else { d = {}; for (const k in theirs) if (k !== 'condition' && blank(k, mine[k]) && !blank(k, theirs[k])) d[k] = theirs[k]; delete d.$drafts; }
      if (Object.keys(d).length) await apply(d);
      base = snapshot();
    } else if (m.t === 'set' && m.d && Object.keys(m.d).length) await apply(m.d);
  }
  function tick() {
    if (state !== 'live' || applying || busy) return;
    const cur = snapshot();
    if (!base) { base = cur; return; }   // (base is set when the connection opens)
    const d = diff(base, cur); if (!Object.keys(d).length) return;
    base = cur; send({ t: 'set', d });
  }

  // ---------- Starting and stopping ----------
  async function start(l) {
    link = l; save(l);
    key = await crypto.subtle.importKey('raw', unb64(l.key), 'AES-GCM', false, ['encrypt', 'decrypt']);
    setState('waiting'); listen();
    clearInterval(loop); loop = setInterval(() => { tick(); if (state !== 'live') hello(); if (link && link.until < Date.now()) stop(); }, 700);
  }
  function stop() {
    if (link && state === 'live') signal({ t: 'bye' });
    clearInterval(loop); closePeer(); if (es) es.close(); es = null;
    link = null; key = null; save(null); setState('off');
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden && link && state !== 'live') hello(true); });
  window.addEventListener('pagehide', () => { if (link && state === 'live') signal({ t: 'bye' }); });

  // ---------- Interface ----------
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'secondary sync-btn'; btn.id = 'sync-btn';
  $('reset').before(btn);
  const dlg = document.createElement('dialog'); dlg.className = 'sync-dlg'; dlg.setAttribute('aria-labelledby', 'sync-title');
  document.body.append(dlg);
  const live = document.createElement('span'); live.className = 'visually-hidden'; live.setAttribute('role', 'status'); document.body.append(live);
  function setState(s) {
    state = s;
    btn.dataset.state = s;
    // Short label in a tight header; the full name is always in aria-label.
    btn.innerHTML = s === 'off' ? 'Link<span class="lbl-long"> devices</span>' : s === 'live' ? 'Linked' : 'Linking…';
    btn.setAttribute('aria-label', s === 'off' ? 'Link devices' : s === 'live' ? 'Devices linked and syncing' : 'Waiting for the other device');
    btn.title = btn.getAttribute('aria-label');
    live.textContent = s === 'live' ? 'Devices linked.' : '';
    if (dlg.open) { render(); if (s === 'live') setTimeout(() => { if (state === 'live' && dlg.open) dlg.close(); }, 900); }
  }
  btn.onclick = () => { render(); dlg.showModal(); };

  let qrReady = null;
  function loadQR() {
    if (window.qrcode) return Promise.resolve();
    return qrReady || (qrReady = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'vendor/qrcode/qrcode.js'; s.onload = ok; s.onerror = no; document.head.append(s); }));
  }
  async function drawQR(box, text) {
    try {
      await loadQR(); const q = qrcode(0, 'M'); q.addData(text); q.make();
      box.innerHTML = q.createSvgTag({ cellSize: 5, margin: 3, scalable: true });
      const svg = box.querySelector('svg'); if (svg) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Code to scan with the other device'); }
    } catch (e) { box.textContent = 'The code could not be drawn here; use the link below instead.'; }
  }

  function render() {
    dlg.replaceChildren();
    const h = document.createElement('h2'); h.id = 'sync-title'; h.textContent = 'Link devices'; dlg.append(h);
    const p = (t, cls) => { const x = document.createElement('p'); x.textContent = t; if (cls) x.className = cls; dlg.append(x); return x; };
    const b = (t, fn, cls) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; if (cls) x.className = cls; x.onclick = fn; return x; };
    const row = document.createElement('div'); row.className = 'actions';
    if (!link) {
      p('Start the history on your phone and carry on at the desktop: both screens update as you type.');
      row.append(b('Show a code on this screen', async () => { await start(newLink()); render(); }),
        b('Close', () => dlg.close(), 'secondary'));
      dlg.append(row);
      const lab = document.createElement('label'); lab.textContent = 'Or paste a link from the other device';
      const inp = document.createElement('input'); inp.id = 'sync-paste'; inp.type = 'text'; inp.autocomplete = 'off'; inp.placeholder = 'https://…#link=…';
      const go = b('Link', async () => { const l = fromText(inp.value); if (!l) { err.textContent = 'That is not a link from this tool.'; return; } await start(l); render(); }, 'secondary');
      const err = document.createElement('span'); err.className = 'sync-err'; err.setAttribute('role', 'alert');
      lab.append(inp); dlg.append(lab, go, err);
    } else {
      const st = p(state === 'live' ? 'Linked: changes on either device appear on the other.' : state === 'offline' ? 'No connection to the relay. Check this device is online.' : 'Waiting for the other device…', 'sync-state');
      st.dataset.state = state;
      if (state !== 'live') {
        p('On the other device, scan this code with the camera, or open the link. Both devices need to be online; on the same Wi-Fi works best.');
        const q = document.createElement('div'); q.className = 'sync-qr'; dlg.append(q); drawQR(q, linkUrl(link));
        const url = document.createElement('input'); url.id = 'sync-url'; url.readOnly = true; url.value = linkUrl(link); url.setAttribute('aria-label', 'Link for the other device');
        const copy = b('Copy link', async () => { try { await navigator.clipboard.writeText(url.value); copy.textContent = 'Copied'; } catch (e) { url.select(); } }, 'secondary');
        const w = document.createElement('div'); w.className = 'sync-url'; w.append(url, copy); dlg.append(w);
      }
      const left = Math.max(0, Math.round((link.until - Date.now()) / 3600000));
      p('Linked for up to ' + left + ' more hour' + (left === 1 ? '' : 's') + '. Anyone with this code or link can join, so keep it to your own devices.', 'hint');
      row.append(b('Unlink this device', () => { stop(); render(); }, 'secondary'), b('Close', () => dlg.close()));
      dlg.append(row);
    }
    p('Notes go directly between your devices, scrambled end to end. A relay (ntfy.sh) only passes the scrambled connection set-up and keeps nothing; no notes are stored anywhere. Use made-up patients until your hospital\'s IT has approved it.', 'private');
  }

  pristine = snapshot();

  // ---------- Opening a link ----------
  const fromHash = fromText(location.hash);
  if (fromHash) { history.replaceState(null, '', location.pathname + location.search); start(fromHash); }
  else { const l = load(); if (l) start(l); else setState('off'); }
  window.addEventListener('hashchange', () => { const l = fromText(location.hash); if (!l) return; history.replaceState(null, '', location.pathname + location.search); if (link) stop(); start(l); });
  if (!window.RTCPeerConnection || !window.crypto || !crypto.subtle) { btn.hidden = true; }

  window.edSync = { snapshot, apply, state: () => state, _receive: receive, _start: start, _stop: stop, _link: () => link, fromText };
})();
