export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method === 'POST' && url.pathname === '/api/card') {
      const tpl = request.headers.get('X-Card-Template') || '';
      try {
        const upstream = await fetch('https://star-card-lab.pages.dev/api/card', {
          method: 'POST',
          body: request.body,
          headers: {
            'Content-Type': 'application/octet-stream',
            'X-Card-Template': tpl,
            'User-Agent': 'Mozilla/5.0',
          },
        });
        const text = await upstream.text();
        return new Response(text, {
          status: upstream.status,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        });
      } catch (e) {
        return Response.json({ error: 'network' }, { status: 502 });
      }
    }
    if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/index.html')) {
      return new Response(HTML, {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      });
    }
    return new Response('Not Found', { status: 404 });
  },
};

const HTML = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>做一张生日贺卡</title>
<style>
/* 界面样式：浅灰底、白卡片、黑字，只留一个蓝色做重点（与原站一致） */
*{ box-sizing:border-box; margin:0; padding:0; }
:root{
  --bg:#fdf6f7; --card:#ffffff; --line:#f3e7e9; --line2:#f9f1f2;
  --ink:#121314; --ink2:#55565a; --mute:#8a8b8f; --soft:#d2c6c8;
  --accent:#1765f5; --tint:#fcecee; --field:#fefbfb;
  --mono:"SF Mono",ui-monospace,Menlo,"PingFang SC",monospace;
  --sans:-apple-system,"PingFang SC","Helvetica Neue",system-ui,sans-serif;
}
body{ font-family:var(--sans); color:var(--ink); line-height:1.6; background:var(--bg); min-height:100vh; padding:18px 16px 48px; -webkit-text-size-adjust:100%; }
button{ font-family:inherit; }

.wrap{ max-width:480px; margin:0 auto; }

/* 顶部一行：右边编号 */
.top{ display:flex; justify-content:flex-end; align-items:center; font:13px var(--mono); letter-spacing:.12em; color:var(--mute); }
.idx{ font:12.5px var(--mono); letter-spacing:.06em; color:var(--soft); font-weight:400; }

h1{ font-size:28px; font-weight:700; letter-spacing:-.01em; line-height:1.25; margin-top:16px; }
.sub{ font-size:15px; color:var(--ink2); margin:4px 0 14px; }

/* 模板标签：带编号的下划线标签 */
.tpls{ display:flex; gap:18px; overflow-x:auto; border-bottom:1px solid var(--line); margin:2px 0 8px; scrollbar-width:none; }
.tpls::-webkit-scrollbar{ display:none; }
.tpl{ flex:none; position:relative; border:0; background:none; padding:0 0 10px; font-size:15px; color:var(--mute); white-space:nowrap; cursor:pointer; }
.tpl i{ font:11.5px var(--mono); font-style:normal; margin-right:4px; color:var(--soft); }
.tpl:hover{ color:var(--ink); }
.tpl.on{ color:var(--ink); font-weight:600; }
.tpl.on::after{ content:''; position:absolute; left:0; right:0; bottom:-1px; height:2px; background:var(--ink); }
/* 这款已经生成过链接：右上角一个小蓝点 */
.tpl.done::before{ content:''; position:absolute; top:2px; right:-7px; width:6px; height:6px; border-radius:50%; background:var(--accent); }

.play{ font-size:13px; color:var(--mute); margin-bottom:12px; }

.panel{ background:var(--card); border-radius:16px; padding:18px; margin-top:12px; }
.field + .field{ margin-top:18px; padding-top:18px; border-top:1px solid var(--line2); }
.label{ display:flex; justify-content:space-between; align-items:baseline; gap:10px; font-size:15px; font-weight:600; margin-bottom:10px; }
.label small{ font-weight:400; color:var(--mute); font-size:13px; text-align:right; }
.label .idx{ margin-right:8px; }

input[type=text],textarea{
  width:100%; font:16px var(--sans); padding:10px 12px; border-radius:10px; border:1px solid var(--line); background:var(--field); color:var(--ink);
}
textarea{ resize:vertical; line-height:1.6; }
input[type=text]:focus,textarea:focus{ outline:none; border-color:var(--accent); background:#fff; box-shadow:0 0 0 3px rgba(23,101,245,.12); }

.pick{ display:flex; align-items:center; gap:12px; }
.thumb{ width:52px; height:56px; border-radius:8px; background:var(--tint) center/cover no-repeat; flex:none; border:1px solid var(--line); }
.btn-ghost{ font-size:15px; padding:9px 14px; border-radius:10px; border:1px solid var(--line); background:#fff; color:var(--ink); cursor:pointer; text-decoration:none; }
.btn-ghost:hover{ border-color:var(--soft); }

/* 主按钮：实心黑 */
.go{
  width:100%; margin-top:18px; display:flex; align-items:center; justify-content:center; gap:8px;
  font-size:16px; font-weight:600; letter-spacing:.02em; padding:14px; border-radius:12px; border:0;
  background:var(--ink); color:#fff; cursor:pointer; transition:opacity .15s;
}
.go:hover{ opacity:.88; }
.go:disabled{ opacity:.45; }
.status{ font-size:14px; color:var(--mute); text-align:center; min-height:1.6em; margin-top:8px; }
.status.err{ color:#d93a3a; }

/* 已经生成过：提示条 */
.prev{ display:none; align-items:center; justify-content:space-between; gap:10px; margin:0 0 4px; padding:9px 12px; border-radius:10px;
  background:var(--tint); color:var(--ink2); font-size:14px; }
.prev.on{ display:flex; }
.prev button{ border:0; background:none; color:var(--accent); font:inherit; font-weight:600; cursor:pointer; padding:0; white-space:nowrap; }

#result{ display:none; }
#result .label{ font-size:15px; font-weight:600; margin-bottom:10px; }
#result .link{ width:100%; font:13px/1.5 var(--mono); padding:10px 12px; border:1px solid var(--line); border-radius:10px; background:var(--field); color:var(--ink); resize:none; word-break:break-all; }
.row{ display:flex; gap:10px; margin-top:10px; }
.row > *{ flex:1; text-align:center; }
.row .primary{ font-size:14px; font-weight:600; padding:11px; border-radius:10px; border:0; background:var(--ink); color:#fff; cursor:pointer; }

/* 安全说明：前面一个蓝色等宽小标 */
.secure{ display:flex; gap:10px; font-size:13px; color:var(--mute); line-height:1.65; margin-top:14px; }
.secure i{ font:12px var(--mono); font-style:normal; color:var(--accent); flex:none; padding-top:1px; letter-spacing:.06em; }

@media (min-width: 900px){
  body{ padding:28px 32px 40px; }
}
</style>
</head>
<body>
<div class="wrap">
  <header class="head">
    <div class="top"><span>01 / CARD</span></div>
    <h1>做一张生日贺卡</h1>
    <div class="sub">选一个模板，填上内容，生成链接发给 TA。对方点开就能亲手玩。</div>
  </header>

  <div class="tpls" id="tpls"></div>
  <div class="play" id="play"></div>

  <section class="panel" id="form">
    <div class="prev" id="prev"><span>这款已经生成过一张</span><button id="prevBtn">查看链接</button></div>
    <div id="fields"></div>
    <button class="go" id="go">生成贺卡链接</button>
    <div class="status" id="status"></div>
  </section>

  <section class="panel" id="result">
    <div class="label">贺卡做好了，把链接发给 TA</div>
    <textarea class="link" id="link" rows="3" readonly></textarea>
    <div class="row">
      <button class="primary" id="copy">复制链接</button>
      <a class="btn-ghost" id="open" target="_blank" rel="noopener">打开看看</a>
    </div>
    <div class="row"><button class="btn-ghost" id="again">再做一张</button></div>
  </section>

  <div class="secure"><i>LOCK</i><span>内容会先在你的手机上加密再上传，钥匙只在这条链接里，连我们也看不到。贺卡保存 7 天，之后自动删除。</span></div>
</div>

<input id="file" type="file" accept="image/*" hidden>

<script>
(() => {
  const ORIGIN = 'https://star-card-lab.pages.dev';

  /* 5 款模板的定制字段（与原站一致） */
  const TEMPLATES = [
    { id: 'popup', name: '3D 贺卡',
      play: '点卡片翻开，按住拖动可以转动视角',
      fields: [
        { k: 'photo', type: 'photo', label: '照片', ratio: 189 / 297, required: true },
        { k: 'age', type: 'age', label: '几岁生日', max: 2, ph: '18' },
        { k: 'from', type: 'text', label: '署名（from 谁）', max: 10, ph: 'xiaoma' }
      ] },
    { id: 'wish', name: '星星许愿',
      play: '按住帽尖的星星许愿，再把星星连起来',
      fields: [
        { k: 'name', type: 'text', label: '写给谁', max: 8, ph: '小明', required: true },
        { k: 'wish', type: 'text', label: '最后出现的一句话', max: 50, ph: '许的愿，星星都记下了' },
        { k: 'from', type: 'text', label: '署名（from 谁）', max: 10, ph: 'xiaoma' }
      ] },
    { id: 'puppy', name: '小狗送礼物',
      play: '往上拉小狗的帽子，卡片翻开后名字会写出来',
      fields: [
        { k: 'name', type: 'text', label: '写给谁', max: 8, ph: '小明', required: true },
        { k: 'blessing', type: 'long', label: '卡片下半截的祝福语', max: 100, ph: '想对 TA 说的话，50～100 字最合适' },
        { k: 'from', type: 'text', label: '署名（from 谁）', max: 10, ph: 'xiaoma' }
      ] },
    { id: 'hollow', name: '星星彩带',
      play: '点卡片，两扇门会打开，星星彩带从中间撒出来',
      fields: [
        { k: 'photo', type: 'photo', label: '照片', ratio: 1, required: true },
        { k: 'name', type: 'text', label: '写给谁', max: 10, ph: '小明' },
        { k: 'blessing', type: 'long', label: '中间的祝福语', max: 100, ph: '想对 TA 说的话，50～100 字最合适' },
        { k: 'caption', type: 'text', label: '照片下面写一句', max: 16, ph: 'my favorite person ♡' },
        { k: 'from', type: 'text', label: '署名（from 谁）', max: 10, ph: 'xiaoma' }
      ] },
    { id: 'star', name: '星星相册',
      play: '点卡片可以翻开，手指划过能拨动星星',
      fields: [
        { k: 'photo', type: 'photo', label: '照片', ratio: 52 / 56, required: true },
        { k: 'caption', type: 'text', label: '照片下面写一句', max: 16, ph: 'To 小明，十八岁快乐' },
        { k: 'blessing', type: 'long', label: '右页的祝福语', max: 100, ph: '想对 TA 说的话，50～100 字最合适' },
        { k: 'from', type: 'text', label: '署名（from 谁）', max: 10, ph: 'xiaoma' }
      ] }
  ];

  const $ = id => document.getElementById(id);
  const vals = {};                 // 每个模板各自填的内容
  let tpl = TEMPLATES[0], photoFile = null;
  const links = {}, view = {};     // 每款模板记住：生成过的链接、当前停在「表单」还是「结果」

  function showPanel(){
    const link = links[tpl.id], onResult = link && view[tpl.id] !== 'form';
    $('form').style.display = onResult ? 'none' : 'block';
    $('result').style.display = onResult ? 'block' : 'none';
    $('prev').classList.toggle('on', !!link && !onResult);
    if (link){ $('link').value = link; $('open').href = link; }
    $('copy').textContent = '复制链接';
  }

  /* ---------- 加密：AES-GCM，格式与原站生成接口一致 ---------- */
  function b64u(bytes){
    let s = ''; for (const b of bytes) s += String.fromCharCode(b);
    return btoa(s).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, '');
  }
  async function seal(obj){
    const raw = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt']);
    const pt = new TextEncoder().encode(JSON.stringify(obj));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, pt));
    const out = new Uint8Array(1 + iv.length + ct.length);
    out[0] = 1; out.set(iv, 1); out.set(ct, 1 + iv.length);
    return { bytes: out, key: b64u(raw) };
  }

  /* ---------- 照片：按模板比例裁好并压缩 ---------- */
  async function preparePhoto(file, ratio){
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
      const iw = img.naturalWidth, ih = img.naturalHeight;
      let sw = iw, sh = iw / ratio;
      if (sh > ih){ sh = ih; sw = ih * ratio; }
      const longSide = 1000;
      const scale = Math.min(1, longSide / Math.max(sw, sh));
      const ow = Math.round(sw * scale), oh = Math.round(sh * scale);
      const c = document.createElement('canvas'); c.width = ow; c.height = oh;
      c.getContext('2d').drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, ow, oh);
      let q = .85, out;
      do { out = c.toDataURL('image/jpeg', q); q -= .08; } while (out.length > 600000 && q > .4);
      return out;
    } finally { URL.revokeObjectURL(url); }
  }

  async function processPhoto(){
    const pf = tpl.fields.find(f => f.type === 'photo');
    if (!pf || !photoFile) return;
    const v = vals[tpl.id];
    $('go').disabled = true; setStatus('正在处理照片…');
    try { v.photo = await preparePhoto(photoFile, pf.ratio); setStatus(''); }
    catch (e) { setStatus('这张照片读不出来，换一张试试', true); }
    finally { $('go').disabled = false; }
  }
  $('file').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    photoFile = f;
    for (const t of TEMPLATES) if (t !== tpl && vals[t.id]) delete vals[t.id].photo;
    await processPhoto();
    renderFields();
    e.target.value = '';
  };

  function setStatus(text, err){ $('status').textContent = text; $('status').classList.toggle('err', !!err); }

  /* ---------- 切换模板 ---------- */
  function renderTabs(){
    $('tpls').innerHTML = '';
    for (const t of TEMPLATES){
      const b = document.createElement('button');
      b.className = 'tpl' + (t === tpl ? ' on' : '') + (links[t.id] ? ' done' : '');
      b.innerHTML = \`<i>\${String(TEMPLATES.indexOf(t) + 1).padStart(2, '0')}</i>\`; b.append(t.name);
      if (links[t.id]) b.title = '已经生成过链接';
      b.onclick = () => { if (t !== tpl) choose(t); };
      $('tpls').append(b);
    }
  }
  function choose(t){
    tpl = t; vals[t.id] = vals[t.id] || {};
    renderTabs(); renderFields(); setStatus(''); showPanel();
    $('play').textContent = t.play;
  }

  /* ---------- 表单 ---------- */
  function renderFields(){
    const box = $('fields'); box.innerHTML = '';
    const v = vals[tpl.id];
    tpl.fields.forEach((f, fi) => {
      const no = \`<span class="idx">\${String(fi + 1).padStart(2, '0')}</span>\`;
      const wrap = document.createElement('div'); wrap.className = 'field';
      if (f.type === 'photo'){
        wrap.innerHTML = \`<div class="label"><span>\${no}\${f.label}</span></div>
          <div class="pick"><div class="thumb"></div><button class="btn-ghost">\${v.photo ? '换一张' : '选一张照片'}</button></div>\`;
        const thumb = wrap.querySelector('.thumb');
        if (v.photo) thumb.style.backgroundImage = \`url("\${v.photo}")\`;
        wrap.querySelector('button').onclick = () => $('file').click();
      } else {
        const isAge = f.type === 'age';
        wrap.innerHTML = \`<div class="label"><span>\${no}\${f.label}</span><small></small></div>\${f.type === 'long' ? \`<textarea rows="4" maxlength="\${f.max}"></textarea>\` : \`<input type="text" maxlength="\${f.max}">\`}\`;
        const inp = wrap.querySelector('input,textarea'), cnt = wrap.querySelector('small');
        inp.placeholder = f.ph || ''; inp.value = v[f.k] || '';
        if (isAge){ inp.inputMode = 'numeric'; }
        const count = () => { cnt.textContent = isAge ? '1–99，不填就是 18' : \`\${[...inp.value].length}/\${f.max}\`; };
        count();
        inp.oninput = () => {
          if (isAge) inp.value = inp.value.replace(/\\D/g, '').replace(/^0+/, '');
          v[f.k] = inp.value;
          count();
        };
      }
      box.append(wrap);
    });
  }

  /* ---------- 生成链接 ---------- */
  const ERR = {
    too_large: '照片太大了，换一张小一点的试试',
    storage_unavailable: '今天做贺卡的人太多，额度用完了，明天再来试试',
    network: '网络不太好，再试一次'
  };
  $('go').onclick = async () => {
    const v = vals[tpl.id];
    for (const f of tpl.fields){
      if (f.required && !(v[f.k] || '').trim()){
        setStatus(f.type === 'photo' ? '先选一张照片吧' : \`先填一下「\${f.label}」吧\`, true); return;
      }
    }
    const data = { v: 1, tpl: tpl.id };
    for (const f of tpl.fields){
      data[f.k] = f.type === 'photo' ? v[f.k] : (v[f.k] || '').trim();
    }
    $('go').disabled = true; setStatus('正在加密并上传…');
    try {
      const { bytes, key } = await seal(data);
      const r = await fetch('/api/card', {
        method: 'POST', body: bytes,
        headers: { 'Content-Type': 'application/octet-stream', 'X-Card-Template': tpl.id }
      });
      if (!r.ok){
        let code = 'network';
        try { code = (await r.json()).error || code; } catch (e) {}
        throw Object.assign(new Error(code), { code });
      }
      const { id } = await r.json();
      links[tpl.id] = \`\${ORIGIN}/\${tpl.id}/#\${id}.\${key}\`;
      view[tpl.id] = 'result'; showPanel(); renderTabs();
      setStatus('');
      $('result').scrollIntoView({ behavior: 'smooth', block: 'center' });
    } catch (err) {
      setStatus(ERR[err.code] || ERR.network, true);
    } finally { $('go').disabled = false; }
  };

  async function copyText(t){
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
    const ta = $('link'); ta.focus(); ta.select(); ta.setSelectionRange(0, t.length);
    try { return document.execCommand('copy'); } catch (e) { return false; }
  }
  $('copy').onclick = async () => {
    const ok = await copyText($('link').value);
    $('copy').textContent = ok ? '已复制 ✓' : '长按上面的链接复制';
    setTimeout(() => { $('copy').textContent = '复制链接'; }, 2200);
  };
  $('prevBtn').onclick = () => { view[tpl.id] = 'result'; showPanel(); };
  $('again').onclick = () => {
    view[tpl.id] = 'form'; showPanel();
    scrollTo({ top: 0, behavior: 'smooth' });
  };

  choose(TEMPLATES[0]);
})();
</script>
</body>
</html>
`;
