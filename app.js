'use strict';
/* ============ الحالة والتخزين ============ */
const KEY = 'hifz-data-v1';
const $ = s => document.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 9);
const day = (off = 0) => { const d = new Date(Date.now() + off * 864e5);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const norm = s => String(s).replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي')
  .replace(/ة/g, 'ه').replace(/[\u060C\u061B\u061F.,;:!?()"'«»\-]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();

function seed() {
  const v = (a, b, note = '') => ({ id: uid(), a, b, note, lv: null });
  return {
    streak: { last: '', count: 0 },
    poems: [{ id: uid(), title: 'معلقة امرئ القيس', cat: 'الشعر الجاهلي', verses: [
      v('قِفا نَبكِ مِن ذِكرى حَبيبٍ وَمَنزِلِ', 'بِسِقطِ اللِوى بَينَ الدَخولِ فَحَومَلِ', 'سقط اللوى: منقطع الرمل. الدخول وحومل: موضعان.'),
      v('فَتوضِحَ فَالمِقراةِ لَم يَعفُ رَسمُها', 'لِما نَسَجَتها مِن جَنوبٍ وَشَمأَلِ', 'توضح والمقراة: موضعان. لم يعفُ رسمها: لم يندرس أثرها.'),
      v('تَرى بَعَرَ الآرامِ في عَرَصاتِها', 'وَقيعانِها كَأَنَّهُ حَبُّ فُلفُلِ', 'العرصات: ساحات الديار. القيعان: جمع قاع، الأرض المطمئنة.'),
      v('كَأَنّي غَداةَ البَينِ يَومَ تَحَمَّلوا', 'لَدى سَمُراتِ الحَيِّ ناقِفُ حَنظَلِ', 'ناقف الحنظل: كاسره، يدمع لحرارته فيشبه بكاءه.'),
      v('وُقوفاً بِها صَحبي عَلَيَّ مَطِيَّهُم', 'يَقولونَ لا تَهلِك أَسىً وَتَجَمَّلِ', 'مطيّهم: دوابّهم. تجمّل: تصبّر.')] }],
    lists: [{ id: uid(), name: 'كلمات إنجليزية عامة', words: [
      ['ambiguous', 'غامض، يحتمل أكثر من معنى', 'The question was ambiguous.'],
      ['resilient', 'مَرِن، قادر على التعافي', 'She is resilient in hard times.'],
      ['procrastinate', 'يُسوِّف، يؤجّل', "Don't procrastinate on your homework."],
      ['meticulous', 'دقيق، شديد الحرص', 'He is meticulous about details.'],
      ['eloquent', 'فصيح، بليغ', 'An eloquent speech.']
    ].map(([en, ar, ex]) => ({ id: uid(), en, ar, ex, lv: null })) }]
  };
}
function load() { try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.poems && d.lists) return d; } catch (e) {} return seed(); }
const save = () => localStorage.setItem(KEY, JSON.stringify(S));
let S = load();
let view = { name: 'home' };
save();

/* ============ الإنجاز اليومي ============ */
function streakN() { const s = S.streak; return s.last === day() || s.last === day(-1) ? s.count : 0; }
function mark() {
  const t = day(); if (S.streak.last === t) return;
  S.streak = { last: t, count: S.streak.last === day(-1) ? S.streak.count + 1 : 1 };
}

/* ============ أدوات مشتركة ============ */
const poem = () => S.poems.find(p => p.id === view.id);
const list = () => S.lists.find(l => l.id === view.id);
function prog(items, unit) {
  const t = items.length, d = items.filter(x => x.lv === 'easy').length, p = t ? Math.round(d / t * 100) : 0;
  return `<div class="prog"><div class="bar"><i style="width:${p}%"></i></div><small>${d} من ${t} ${unit} · إتقان ${p}%</small></div>`;
}
/* التنقل: زر الرجوع في الهاتف يعود داخل التطبيق */
const snap = () => ({ name: view.name, id: view.id, type: view.type, dir: view.dir });
const push = () => history.pushState({ v: snap() }, '');
let skipPop = false;
function go(name, id) { stopSay(); if (rec) rec.mr.stop(); view = { name, id, mode: 'read', rev: {} }; push(); render(); scrollTo(0, 0); }
function goBack() { if (history.state && history.state.v && history.state.v.name !== 'home') history.back(); else go('home'); }
addEventListener('popstate', e => {
  if (skipPop) { skipPop = false; return; }
  const m = $('#modal');
  if (m.classList.contains('show')) { m.classList.remove('show'); return; }
  stopSay();
  const s = (e.state && e.state.v) || { name: 'home' };
  view = { mode: 'read', rev: {}, ...s };
  if (s.name === 'quiz') { try { nextQ(); } catch (err) { view = { name: 'home' }; render(); } } else render();
  scrollTo(0, 0);
});
function modal(html) {
  const m = $('#modal'); m.innerHTML = `<div>${html}</div>`;
  if (!m.classList.contains('show')) { m.classList.add('show'); history.pushState({ v: snap(), modal: 1 }, ''); }
}
function closeModal() {
  const m = $('#modal'); if (!m.classList.contains('show')) return;
  m.classList.remove('show');
  if (history.state && history.state.modal) { skipPop = true; history.back(); }
}
function addMenu() {
  modal(`<h2 style="margin-top:0">ماذا تريد أن تضيف؟</h2>
  <div class="row" style="flex-direction:column">
    <button class="menu gold" onclick="addPoemForm()">📜 حفظ متن / أشعار</button>
    <button class="menu violet" onclick="addListForm()">🔤 حفظ كلمات ومفردات</button>
  </div>
  <div class="row"><button class="ghost" onclick="closeModal()">إلغاء</button></div>`);
}
function pickW(items) {
  const w = x => ({ hard: 6, medium: 3, easy: 1 }[x.lv] || 4);
  let r = Math.random() * items.reduce((s, x) => s + w(x), 0);
  for (const x of items) { r -= w(x); if (r <= 0) return x; }
  return items[0];
}

/* ============ الشاشات ============ */
function render() {
  if ((view.name === 'poem' && !poem()) || (view.name === 'list' && !list())) view = { name: 'home' };
  const names = { home: 'حِفْظ', poem: poem()?.title, list: list()?.name, quiz: 'اختبار' };
  $('#title').textContent = names[view.name] || 'حِفْظ';
  $('#back').hidden = view.name === 'home';
  $('#fab').hidden = view.name !== 'home';
  $('#streak').textContent = '🔥 ' + streakN();
  $('#app').innerHTML = ({ home: Home, poem: PoemV, list: ListV, quiz: QuizV })[view.name]();
  fit();
}

function Home() {
  return `
  <h2>المتون والأشعار</h2>
  ${S.poems.map(p => `<div class="card" onclick="go('poem','${p.id}')"><b>${esc(p.title)}</b>
    <small> · ${esc(p.cat || 'بلا تصنيف')}</small>${prog(p.verses, 'بيتاً')}</div>`).join('') || '<div class="empty">لا توجد متون بعد. اضغط + للإضافة.</div>'}
  <h2 class="v">مفردات اللغات</h2>
  ${S.lists.map(l => `<div class="card violet" onclick="go('list','${l.id}')"><b>${esc(l.name)}</b>${prog(l.words, 'كلمة')}</div>`).join('') || '<div class="empty">لا توجد قوائم بعد.</div>'}
  <h2>النسخ الاحتياطي</h2>
  <div class="row"><button onclick="exportData()">تصدير نسخة احتياطية (JSON)</button>
  <button onclick="$('#file').click()">استيراد نسخة</button></div>`;
}

/* ---- المتون ---- */
function addPoemForm() {
  modal(`<h2 style="margin-top:0">متن جديد</h2>
  <label>العنوان</label><input type="text" id="pt">
  <label>التصنيف / الفن</label><input type="text" id="pc" placeholder="نحو، فقه، شعر جاهلي…">
  <label>الصق الأبيات: كل سطر = بيت، والشطران يُفصلان بـ * أو ... أو فراغات. تُحذف الأرقام والأقواس تلقائياً وتُهمل الأسطر الفارغة.</label>
  <textarea id="px" style="min-height:180px" placeholder="قفا نبكِ من ذكرى حبيب ومنزل * بسقط اللوى بين الدخول فحومل"></textarea>
  <div class="row"><button class="sky" onclick="savePoem()">حفظ</button><button class="ghost" onclick="closeModal()">إلغاء</button></div>`);
}
const DIG = /[0-9\u0660-\u0669\u06F0-\u06F9]+/g;
const cleanPart = s => s.replace(DIG, '').replace(/[()\[\]{}﴿﴾<>«»"]/g, '')
  .replace(/^[\s.\-–—:،؛,]+|[\s.\-–—:،؛,]+$/g, '').replace(/\s+/g, ' ').trim();
function parsePoem(t) {
  const sep = /\s*(?:\*+|٭+|\.{2,}|…+|•+|\||\t|\s{3,})\s*/, out = [];
  for (const raw of t.split(/\r?\n/)) {
    if (!raw.trim()) continue;                       // السطر الفارغ يُهمل
    const p = raw.trim().split(sep).map(cleanPart).filter(Boolean);
    if (!p.length) continue;
    let a, b = '';
    if (p.length >= 2) { a = p[0]; b = p.slice(1).join(' '); }
    else {                                           // بلا فاصل: يُقسم السطر عند منتصف كلماته
      const w = p[0].split(' ');
      if (w.length >= 2) { const k = Math.ceil(w.length / 2); a = w.slice(0, k).join(' '); b = w.slice(k).join(' '); } else a = p[0];
    }
    out.push({ id: uid(), a, b, note: '', lv: null });
  }
  return out;
}
function savePoem() {
  const title = $('#pt').value.trim(), verses = parsePoem($('#px').value);
  if (!title || !verses.length) return alert('اكتب العنوان والنص.');
  S.poems.push({ id: uid(), title, cat: $('#pc').value.trim(), verses }); save(); closeModal(); render();
}
function delPoem(id) { if (confirm('حذف هذا المتن نهائياً؟')) { S.poems = S.poems.filter(p => p.id !== id); save(); history.back(); } }

function PoemV() {
  const p = poem(), m = view.mode;
  return `${prog(p.verses, 'بيتاً')}
  <div class="tabs">${[['read', 'قراءة'], ['cloze', 'إخفاء كلمات'], ['hide', 'إخفاء النص']].map(([k, n]) =>
    `<button class="${m === k ? 'on' : ''}" onclick="view.mode='${k}';view.rev={};render()">${n}</button>`).join('')}
    <button class="sky" onclick="startQuiz('poem','${p.id}')">اختبار الحفظ</button></div>
  <div class="row"><button class="ghost" onclick="sayAll()">🔊 استماع للمتن</button><button class="ghost" onclick="stopSay()">⏹</button>
  <button class="ghost" onclick="addVerses()">+ أبيات</button><button class="ghost" onclick="editPoem()">✎ العنوان</button></div>
  ${m === 'cloze' ? `<div class="row"><button class="ghost" onclick="render()">إعادة توزيع الفراغات</button><button class="${view.hint ? 'on' : 'ghost'}" onclick="view.hint=!view.hint;render()">تلميح الحرف الأول</button></div>` : ''}
  ${m === 'hide' ? '<p class="mute">اضغط على البيت لإظهار الصدر ثم العجز.</p>' : ''}
  ${p.verses.map(v => verseHtml(v, m)).join('')}
  <button class="ghost danger" onclick="delPoem('${p.id}')">حذف المتن</button>`;
}
const first = w => (w.match(/^.[\u064B-\u065F\u0670]*/u) || [''])[0];
const cloze = s => s.split(/\s+/).map(w => Math.random() < .4
  ? `<span class="blank" onclick="this.classList.toggle('show')">${view.hint ? `<i class="h">${esc(first(w))}</i>${esc(w.slice(first(w).length))}` : esc(w)}</span>` : esc(w)).join(' ');
function verseHtml(v, m) {
  let a = esc(v.a), b = esc(v.b), click = '';
  if (m === 'cloze') { a = cloze(v.a); b = cloze(v.b); }
  if (m === 'hide') {
    const r = view.rev[v.id] || 0, ph = '<span class="ph">▒▒▒ ▒▒▒</span>';
    a = r >= 1 ? a : ph; b = r >= 2 ? b : ph; click = `onclick="revealV('${v.id}')"`;
  }
  return `<div class="verse"><div class="v" ${click}><span class="sh">${a}</span><span class="dots">•••</span><span class="aj">${b}</span></div>
  <div class="tools"><button class="ghost sm" onclick="sayVerse('${v.id}')" aria-label="استماع">🔊</button>
  <button class="ghost sm" id="r-${v.id}" onclick="toggleRec('${v.id}')" aria-label="تسجيل تلاوتي">🎙</button>
  <button class="ghost sm" onclick="editVerse('${v.id}')" aria-label="تعديل البيت">✎</button>
  <span id="a-${v.id}">${recs[v.id] ? `<audio controls src="${recs[v.id]}"></audio>` : ''}</span></div>
  <details><summary>${v.note ? '📝 ' : ''}شرح ومعاني الكلمات</summary>
  <textarea placeholder="اكتب شرح الغريب أو الإعراب…" oninput="saveNote('${v.id}',this.value)">${esc(v.note)}</textarea></details></div>`;
}
function revealV(id) { view.rev[id] = Math.min(2, (view.rev[id] || 0) + 1); render(); }
function saveNote(id, val) { poem().verses.find(v => v.id === id).note = val; save(); }

/* ---- الكلمات ---- */
function addListForm() {
  modal(`<h2 class="v" style="margin-top:0">قائمة كلمات جديدة</h2>
  <label>اسم القائمة</label><input type="text" id="ln" placeholder="كلمات عامة، مصطلحات…">
  <div class="row"><button class="violet" onclick="saveList()">حفظ</button><button class="ghost" onclick="closeModal()">إلغاء</button></div>`);
}
function saveList() {
  const name = $('#ln').value.trim(); if (!name) return;
  S.lists.push({ id: uid(), name, words: [] }); save(); closeModal(); render();
}
function ListV() {
  const l = list();
  return `${prog(l.words, 'كلمة')}
  <div class="row"><button class="violet" onclick="startQuiz('words','${l.id}','en2ar')">اختبار: إنجليزي ← عربي</button>
  <button onclick="startQuiz('words','${l.id}','ar2en')" style="border-color:var(--violet);color:var(--violet)">اختبار معكوس</button></div>
  <label>إضافة سريعة</label>
  <div class="row"><input type="text" id="we" placeholder="الكلمة بالإنجليزية" dir="ltr" style="flex:1 1 140px">
  <input type="text" id="wa" placeholder="المعنى بالعربية" style="flex:1 1 140px"></div>
  <input type="text" id="wx" placeholder="مثال (اختياري)" dir="ltr">
  <div class="row"><button class="violet" onclick="addWord()">+ إضافة</button><button class="ghost" onclick="bulkWords()">لصق كلمات كثيرة</button></div>
  ${l.words.map(w => `<div class="word"><div><span class="dot ${w.lv || ''}"></span><span class="en">${esc(w.en)}</span> — ${esc(w.ar)}
  ${w.ex ? `<div class="mute" dir="ltr" style="text-align:left;font-size:.85rem">${esc(w.ex)}</div>` : ''}</div>
  <div style="display:flex;gap:.3rem"><button class="ghost sm" onclick="sayWord('${w.id}')" aria-label="استماع">🔊</button><button class="ghost sm" onclick="editWord('${w.id}')" aria-label="تعديل">✎</button><button class="ghost danger sm" onclick="delWord('${w.id}')" aria-label="حذف">×</button></div></div>`).join('') || '<div class="empty">أضف أول كلمة.</div>'}
  <button class="ghost danger" onclick="delList('${l.id}')">حذف القائمة</button>`;
}
function addWord() {
  const en = $('#we').value.trim(), ar = $('#wa').value.trim();
  if (!en || !ar) return alert('أدخل الكلمة ومعناها.');
  list().words.push({ id: uid(), en, ar, ex: $('#wx').value.trim(), lv: null }); save(); render();
}
function delWord(id) { const l = list(); l.words = l.words.filter(w => w.id !== id); save(); render(); }
function delList(id) { if (confirm('حذف القائمة نهائياً؟')) { S.lists = S.lists.filter(l => l.id !== id); save(); history.back(); } }

/* ============ الاختبار بالتكرار المتباعد ============ */
function startQuiz(type, id, dir = 'en2ar') {
  const items = type === 'poem' ? S.poems.find(p => p.id === id).verses.filter(v => v.b) : S.lists.find(l => l.id === id).words;
  if (!items.length) return alert('لا توجد عناصر للاختبار.');
  view = { name: 'quiz', type, id, dir, last: null }; push(); nextQ();
}
function nextQ() {
  const q = view, items = q.type === 'poem' ? S.poems.find(p => p.id === q.id).verses.filter(v => v.b) : S.lists.find(l => l.id === q.id).words;
  let it = pickW(items); if (items.length > 1) while (it.id === q.last) it = pickW(items);
  Object.assign(q, { item: it, last: it.id, side: Math.random() < .5 ? 'a' : 'b', ans: false, res: null, hint: false, typed: '' }); render();
}
function QuizV() {
  const q = view, it = q.item, isP = q.type === 'poem';
  const items = isP ? S.poems.find(p => p.id === q.id).verses : S.lists.find(l => l.id === q.id).words;
  let given, expected, en = false;
  if (isP) { given = it[q.side]; expected = it[q.side === 'a' ? 'b' : 'a']; }
  else if (q.dir === 'en2ar') { given = it.en; expected = it.ar; en = true; }
  else { given = it.ar; expected = it.en; }
  const label = isP ? (q.side === 'a' ? 'أكمل العجز:' : 'أكمل الصدر:') : (q.dir === 'en2ar' ? 'ما معنى الكلمة؟' : 'ما الكلمة بالإنجليزية؟');
  return `${prog(items, isP ? 'بيتاً' : 'كلمة')}
  <div class="quiz"><div class="mute">${label}</div>
  <div class="given ${en ? 'en' : ''}">${esc(given)} <button class="ghost sm" onclick="sayQ(false)" aria-label="استماع">🔊</button></div>
  ${q.ans ? `
    ${q.res === true ? '<div class="ok">✓ إجابة صحيحة</div>' : q.res === false ? '<div class="no">✗ تحتاج مراجعة</div>' : ''}
    <div class="answer ${!isP && q.dir === 'ar2en' ? 'en' : ''}">${esc(expected)} <button class="ghost sm" onclick="sayQ(true)" aria-label="استماع">🔊</button></div>
    ${!isP && it.ex ? `<div class="mute" dir="ltr">${esc(it.ex)}</div>` : ''}
    <div class="mute">كيف كانت؟</div>
    <div class="rate"><button class="h" onclick="rate('hard')">صعب</button><button class="m" onclick="rate('medium')">متوسط</button><button class="e" onclick="rate('easy')">سهل</button></div>`
  : `${q.hint ? `<div class="hint" dir="auto">${hintOf(expected)}</div>` : ''}<input type="text" id="ans" ${!isP && q.dir === 'ar2en' ? 'dir="ltr"' : ''} placeholder="اكتب إجابتك…" autocomplete="off" value="${esc(q.typed || '')}" onkeydown="if(event.key==='Enter')checkQ(false)">
    <div class="row" style="justify-content:center"><button class="sky" onclick="checkQ(false)">تحقق</button>
    <button class="ghost" onclick="hintQ()">تلميح</button><button class="ghost" onclick="checkQ(true)">أظهر الإجابة</button></div>`}
  </div>
  ${!isP ? `<div class="row"><button class="ghost" onclick="view.dir=view.dir==='en2ar'?'ar2en':'en2ar';nextQ()">عكس الاتجاه</button></div>` : ''}`;
}
function checkQ(skip) {
  const q = view, it = q.item;
  if (!skip) {
    const v = norm($('#ans').value);
    if (q.type === 'poem') q.res = v === norm(it[q.side === 'a' ? 'b' : 'a']);
    else if (q.dir === 'en2ar') q.res = v !== '' && String(it.ar).split(/[،,;؛\/]/).some(x => norm(x) === v);
    else q.res = v === norm(it.en);
  }
  q.ans = true; render();
}
function rate(lv) { view.item.lv = lv; mark(); save(); nextQ(); }

/* ============ الصوت والتسجيل والتلميح ============ */
const synth = window.speechSynthesis;
function speak(text, queue) {
  if (!synth) return alert('المتصفح لا يدعم النطق.');
  if (!queue) synth.cancel();
  const ar = /[\u0600-\u06FF]/.test(text), lang = ar ? 'ar-SA' : 'en-US';
  const u = new SpeechSynthesisUtterance(ar ? text.replace(/\u0640/g, '') : text);
  u.lang = lang; u.rate = ar ? .8 : .9;
  const vo = synth.getVoices().find(x => x.lang.replace('_', '-').toLowerCase().startsWith(lang.slice(0, 2)));
  if (vo) u.voice = vo;
  synth.speak(u);
}
const stopSay = () => { if (synth) synth.cancel(); };
function sayVerse(id) { const v = poem().verses.find(x => x.id === id); speak(v.a + '، ' + v.b); }
function sayAll() { stopSay(); poem().verses.forEach(v => { speak(v.a, true); if (v.b) speak(v.b, true); }); }
function sayWord(id) { speak(list().words.find(w => w.id === id).en); }
function qTexts() {
  const q = view, it = q.item;
  if (q.type === 'poem') return [it[q.side], it[q.side === 'a' ? 'b' : 'a']];
  return q.dir === 'en2ar' ? [it.en, it.ar] : [it.ar, it.en];
}
const sayQ = ans => speak(qTexts()[ans ? 1 : 0]);
const hintOf = t => t.split(/\s+/).map(w => esc(first(w)) + '…').join(' ');
function hintQ() { const i = $('#ans'); view.typed = i ? i.value : ''; view.hint = true; render(); const j = $('#ans'); if (j) j.focus(); }

const recs = {}; let rec = null;
async function toggleRec(id) {
  if (rec) { rec.mr.stop(); return; }
  if (!navigator.mediaDevices || !window.MediaRecorder) return alert('المتصفح لا يدعم التسجيل.');
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mr = new MediaRecorder(stream), chunks = [];
    rec = { mr, id };
    mr.ondataavailable = e => chunks.push(e.data);
    mr.onstop = () => {
      stream.getTracks().forEach(x => x.stop()); rec = null;
      if (recs[id]) URL.revokeObjectURL(recs[id]);
      recs[id] = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType }));
      const b = $('#r-' + id), s = $('#a-' + id);
      if (b) b.textContent = '🎙';
      if (s) s.innerHTML = `<audio controls src="${recs[id]}"></audio>`;
    };
    mr.start(); const b = $('#r-' + id); if (b) b.textContent = '⏹';
  } catch (e) { alert('تعذر الوصول إلى الميكروفون. اسمح به من إعدادات المتصفح.'); }
}

/* ============ التعديل والإضافة ============ */
const okBtns = (fn, label = 'حفظ') => `<div class="row"><button class="sky" onclick="${fn}">${label}</button><button class="ghost" onclick="closeModal()">إلغاء</button></div>`;
function editPoem() {
  const p = poem();
  modal(`<h2 style="margin-top:0">تعديل المتن</h2><label>العنوان</label><input type="text" id="et" value="${esc(p.title)}">
  <label>التصنيف</label><input type="text" id="ec" value="${esc(p.cat)}">${okBtns('saveEditPoem()')}`);
}
function saveEditPoem() {
  const ti = $('#et').value.trim(); if (!ti) return;
  const p = poem(); p.title = ti; p.cat = $('#ec').value.trim(); save(); closeModal(); render();
}
function addVerses() {
  modal(`<h2 style="margin-top:0">إضافة أبيات</h2><label>كل سطر = بيت (الشطران يُفصلان بـ * أو ... أو فراغات)</label>
  <textarea id="ex" style="min-height:160px"></textarea>${okBtns('saveAddVerses()', 'إضافة')}`);
}
function saveAddVerses() {
  const vs = parsePoem($('#ex').value); if (!vs.length) return alert('لا توجد أبيات.');
  poem().verses.push(...vs); save(); closeModal(); render();
}
function editVerse(id) {
  const v = poem().verses.find(x => x.id === id);
  modal(`<h2 style="margin-top:0">تعديل البيت</h2><label>الصدر</label><input type="text" id="ea" value="${esc(v.a)}">
  <label>العجز</label><input type="text" id="eb" value="${esc(v.b)}">
  <div class="row"><button class="sky" onclick="saveEditVerse('${id}')">حفظ</button><button class="ghost danger" onclick="delVerse('${id}')">حذف البيت</button><button class="ghost" onclick="closeModal()">إلغاء</button></div>`);
}
function saveEditVerse(id) {
  const a = $('#ea').value.trim(); if (!a) return;
  const v = poem().verses.find(x => x.id === id); v.a = a; v.b = $('#eb').value.trim(); save(); closeModal(); render();
}
function delVerse(id) {
  if (!confirm('حذف هذا البيت؟')) return;
  const p = poem(); p.verses = p.verses.filter(x => x.id !== id); save(); closeModal(); render();
}
function editWord(id) {
  const w = list().words.find(x => x.id === id);
  modal(`<h2 class="v" style="margin-top:0">تعديل الكلمة</h2><label>الكلمة</label><input type="text" id="ew" dir="ltr" value="${esc(w.en)}">
  <label>المعنى</label><input type="text" id="ea" value="${esc(w.ar)}"><label>مثال</label><input type="text" id="ex" dir="ltr" value="${esc(w.ex)}">
  ${okBtns(`saveEditWord('${id}')`)}`);
}
function saveEditWord(id) {
  const en = $('#ew').value.trim(), ar = $('#ea').value.trim(); if (!en || !ar) return;
  const w = list().words.find(x => x.id === id); Object.assign(w, { en, ar, ex: $('#ex').value.trim() }); save(); closeModal(); render();
}
function parseWords(t) {
  const out = [];
  for (const raw of t.split(/\r?\n/)) {
    let line = raw.replace(/^\s*[0-9\u0660-\u0669]+\s*[.)\-]\s*/, '').trim(); if (!line) continue;
    let ex = ''; const bar = line.indexOf('|');
    if (bar > -1) { ex = line.slice(bar + 1).trim(); line = line.slice(0, bar).trim(); }
    let i = -1, len = 0;
    for (const re of [/\s+[-–—]+\s+/, /\s*[:=\t]\s*/, /[–—]/, /-/]) { const m = line.match(re); if (m) { i = m.index; len = m[0].length; break; } }
    if (i < 1) continue;
    let en = line.slice(0, i).trim(), ar = line.slice(i + len).trim(); if (!en || !ar) continue;
    if (/[\u0600-\u06FF]/.test(en) && !/[\u0600-\u06FF]/.test(ar)) [en, ar] = [ar, en];
    out.push({ id: uid(), en, ar, ex, lv: null });
  }
  return out;
}
function bulkWords() {
  modal(`<h2 class="v" style="margin-top:0">لصق كلمات كثيرة</h2><label>كل سطر: كلمة - معنى (ويمكن إضافة مثال بعد |)</label>
  <textarea id="bw" dir="auto" style="min-height:180px" placeholder="ambiguous - غامض&#10;resilient - مرن | She is resilient."></textarea>${okBtns('saveBulk()', 'إضافة')}`);
}
function saveBulk() {
  const ws = parseWords($('#bw').value); if (!ws.length) return alert('لم أجد كلمات. اكتب كل سطر هكذا: كلمة - معنى');
  list().words.push(...ws); save(); closeModal(); render();
}

/* ============ النسخ الاحتياطي ============ */
function exportData() {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' }));
  a.download = 'hifz-backup-' + day() + '.json'; a.click(); URL.revokeObjectURL(a.href);
}
function importData(inp) {
  const f = inp.files[0]; if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const d = JSON.parse(r.result);
      if (!Array.isArray(d.poems) || !Array.isArray(d.lists)) throw 0;
      if (!confirm('سيتم استبدال بياناتك الحالية بالنسخة المستوردة. متابعة؟')) return;
      S = { streak: { last: '', count: 0 }, ...d }; save(); render();
    } catch (e) { alert('ملف غير صالح.'); }
    inp.value = '';
  };
  r.readAsText(f);
}

/* يصغّر خط الأبيات عند الحاجة ليبقى كل شطر في سطر واحد */
function fit() {
  const vs = [...document.querySelectorAll('.v')]; if (!vs.length) return;
  vs.forEach(el => el.style.fontSize = '');
  let fs = parseFloat(getComputedStyle(vs[0]).fontSize);
  const over = () => vs.some(el => [...el.querySelectorAll('.sh,.aj')].some(s => s.scrollWidth > s.clientWidth + 1));
  while (fs > 12 && over()) { fs -= 1; vs.forEach(el => el.style.fontSize = fs + 'px'); }
}
addEventListener('resize', fit);
if (document.fonts) document.fonts.ready.then(fit);
history.replaceState({ v: { name: 'home' } }, '');
render();
if ('serviceWorker' in navigator) addEventListener('load', () => navigator.serviceWorker.register('./sw.js'));
