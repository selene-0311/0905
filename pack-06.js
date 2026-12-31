/* 传讯 · 脚本包 6/8 —— 按 index.html 原引用顺序拼接，内含：my-arc.js / period.js / accounting.js / garden.js / room.js / drift-bottle.js / decision.js / group-decision.js / pong.js / snake-game.js / breakout.js / connect-four.js / coop-mine.js / fishing.js / memory-game.js / gomoku.js / linkup.js / match3.js / auction.js / arcade.js / mood-diary.js / sfx.js / fullscreen.js / data-backup.js */

/* ===== js/my-arc.js ===== */
(function () { try {
(function () {
const GNS = 'xy-home-v2';
const KEY = 'myarc';
const SHARED_KEY = 'myarc-shared';
const page = document.getElementById('page-my-arc');
const root = document.getElementById('myarc-root');
function gStore() { try { return window.xyStore(GNS); } catch (e) { return null; } }
function toast(m) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = m; t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer); t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 1800);
}
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function short(s, n) { s = String(s == null ? '' : s); n = n || 18; return s.length > n ? s.slice(0, n) + '…' : s; }
function strim(v) { return String(v == null ? '' : v).trim(); }
function mdstr(ts) { const d = new Date(ts); return (d.getMonth() + 1) + '月' + d.getDate() + '日'; }
const WHO_FIELDS = [
['name', '名字', '你的名字或常用昵称', 0],
['call', '我希望TA怎么叫我', '例如：小满、笨蛋、或者连名带姓', 0],
['bday', '生日', '例如：5月20日', 0],
['identity', '身份 / 现在的样子', '例如：学生 / 上班族', 0],
['nature', '性格', '例如：慢热，熟了以后话很多', 0],
['looks', '外貌', '发型、眼镜、常穿的衣服……', 1],
['intro', '自我介绍', '如果向TA正式介绍自己，你会说什么？', 1],
['hope', '我希望被怎样理解', '例如：嘴硬心软——别只听我说的，看我做的', 1]
];
const RELATE_FIELDS = [
['accompany', '我希望TA陪我的方式', '例如：不用一直说话，在就行', 0],
['comfort', '我难过的时候，希望TA', '例如：别讲道理，先抱我', 0],
['space', '我需要独处的时候', '例如：我会说「没事」，其实想静一静', 0],
['quarrel', '我们闹别扭的时候', '例如：可以凶我，但要先低头', 0],
['taboo', '我不喜欢的相处方式', '例如：忽冷忽热、已读不回', 0],
['loveway', '能让我感到被爱的方式', '例如：记住我随口说过的小事', 0]
];
const SELF_TYPES = [
['swant', '我希望被理解成'], ['sreal', '别人以为，其实'], ['scare', '我在意的小事'],
['smood', '我的情绪规律'], ['sdream', '我的小心愿'], ['staboo', '我的雷点'],
['sfact', '关于我的事实'], ['sother', '其他描述']
];
const SELF_MAP = {}; SELF_TYPES.forEach(t => { SELF_MAP[t[0]] = t[1]; });
const IFW_FIELDS = [
['world', '当前世界', '例如：海边小镇', 0],
['setting', '世界设定', '这个世界的规则与背景……', 1],
['mine', '我的身份', '例如：花店老板', 0],
['tarole', 'TA的身份（母档）', '例如：咖啡店老板——梦角档案会镜像这一侧', 0],
['rel', '我们的关系', '例如：恋人 / 初识', 0]
];
const TASTE_TABS = [['like', '喜欢'], ['dislike', '不喜欢'], ['pref', '偏好']];
const LIKE_CATS = ['食物', '饮料', '颜色', '动物', '植物', '天气', '季节', '地方', '活动', '音乐', '游戏', '其他'];
const HABIT_TABS = [['daily', '日常生活'], ['micro', '小动作'], ['expr', '表达习惯'], ['ta', '和TA在一起时']];
const HABIT_PH = {
daily: '例如：几点睡、周末一般干嘛',
micro: '例如：紧张的时候会转笔',
expr: '例如：不开心的时候会说「随便」',
ta: '例如：喜欢和TA分享没用的日常废话'
};
const THING_TABS = [['use', '常用'], ['fav', '喜欢'], ['dear', '珍视的纪念'], ['gift', '想送给TA的']];
const THING_PH = {
use: '例如：每天背的帆布包',
fav: '例如：那台旧相机',
dear: '例如：第一次收到的那封信',
gift: '例如：一直想送TA的一条围巾'
};
function contactsList() {
try { const cs = window.getContacts ? window.getContacts() : null; if (cs && cs.length) return cs; } catch (e) {}
return [{ id: 'default', name: '默认' }];
}
function allCids() { return contactsList().map(c => c.id); }
function storeOf(cid) { return window.xyStore(GNS + ':' + cid); }
function partnerNameOf(cid) {
let n = '';
try { n = String(storeOf(cid).get('lbl-partner') || '').trim(); } catch (e) {}
if (!n) { const c = contactsList().find(x => x.id === cid); if (c && c.name) n = c.name; }
return n || 'TA';
}
function loadRaw(cid) {
const s = storeOf(cid); if (!s) return null;
try { const o = JSON.parse(s.get(KEY) || 'null'); if (o && typeof o === 'object') return o; } catch (e) {}
try { const o = JSON.parse(gStore().get(KEY) || 'null'); if (o && typeof o === 'object') return o; } catch (e) {} // 旧全局键兜底
return null;
}
function saveFor(o, cid) { const s = storeOf(cid); if (s) { try { s.set(KEY, JSON.stringify(o)); } catch (e) {} } }
function save(o) { saveFor(o, viewCid); }
function normObj(v) { return (v && typeof v === 'object' && !Array.isArray(v)) ? v : null; }
function isFv(v) { return typeof v === 'string' || (v && typeof v === 'object' && typeof v.v === 'string'); }
function makeId() { return 'm' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
const arcCache = {};
function ensureArcFor(cid) {
let o = arcCache[cid] || loadRaw(cid), dirty = false;
if (!o) { o = { created: Date.now() }; dirty = true; }
['tastes', 'habits', 'things', 'selfs', 'ifchanges', 'dreams'].forEach(k => { if (!Array.isArray(o[k])) { o[k] = []; dirty = true; } });
if (!normObj(o.who)) { o.who = { f: {} }; dirty = true; } else if (!normObj(o.who.f)) { o.who.f = {}; dirty = true; }
if (!normObj(o.relate)) { o.relate = { f: {}, notes: [] }; dirty = true; }
else { if (!normObj(o.relate.f)) { o.relate.f = {}; dirty = true; } if (!Array.isArray(o.relate.notes)) { o.relate.notes = []; dirty = true; } }
if (!normObj(o.ifw)) { o.ifw = {}; dirty = true; }
IFW_FIELDS.forEach(f => { if (!isFv(o.ifw[f[0]])) { o.ifw[f[0]] = ''; dirty = true; } });
const _arcPending = window.mochiDataPending && window.mochiDataPending();
if (dirty && !_arcPending) saveFor(o, cid);
if (!_arcPending) arcCache[cid] = o;
return o;
}
function ensureArc() { return ensureArcFor(viewCid); }
function fanOutMutate(fn) {
allCids().forEach(cid => { const a = ensureArcFor(cid); fn(a); saveFor(a, cid); });
}
function fanOutRemove(kind, id) {
allCids().forEach(cid => {
const a = ensureArcFor(cid);
const arr = listArrOf(kind, a);
const i = arr.findIndex(x => x.id === id);
if (i >= 0) { arr.splice(i, 1); saveFor(a, cid); }
});
}
function listArrOf(kind, o) {
if (kind === 'taste') return o.tastes;
if (kind === 'habit') return o.habits;
if (kind === 'thing') return o.things;
if (kind === 'rnote') return o.relate.notes;
return o.ifchanges;
}
function mergedArc() {
const arc = ensureArc();
const normMap = (m, keys) => {
const out = {};
(keys || []).forEach(k => {
const it = m ? m[k] : undefined;
out[k] = { v: typeof it === 'string' ? it : (it && typeof it.v === 'string' ? it.v : ''), shared: !!(it && it.shared) };
});
return out;
};
return {
arc: arc, created: arc.created,
who: { f: normMap(arc.who.f, WHO_FIELDS.map(f => f[0])) },
relate: { f: normMap(arc.relate.f, RELATE_FIELDS.map(f => f[0])), notes: arc.relate.notes },
ifw: normMap(arc.ifw, IFW_FIELDS.map(f => f[0])),
tastes: arc.tastes, habits: arc.habits, things: arc.things,
selfs: arc.selfs, dreams: arc.dreams, ifchanges: arc.ifchanges
};
}
function visPills() {
return [{ label: '全部联系人可见', value: 'shared' }, { label: '仅' + partnerNameOf(viewCid) + '可见', value: 'pc' }];
}
function shFlag(it) { return (it && it.shared) ? '<span class="narc-flag">全部可见</span>' : ''; }
function absorbSharedOnce() {
const s = gStore(); if (!s) return;
if (window.mochiDataPending && window.mochiDataPending()) return; // #850c 回填未决，删根键的动作整体让位
let sh = null;
try { sh = JSON.parse(s.get(SHARED_KEY) || 'null'); } catch (e) {}
if (!sh || typeof sh !== 'object') return;
const hasAny = Object.keys(sh).some(k => k !== 'created' && (Array.isArray(sh[k]) ? sh[k].length : (sh[k] && typeof sh[k] === 'object' ? Object.keys(sh[k]).length : false)));
if (!hasAny) { try { s.remove(SHARED_KEY); } catch (e) {} return; }
allCids().forEach(cid => {
const a = ensureArcFor(cid);
let dirty = false;
[['who', a.who.f], ['relate', a.relate.f], ['ifw', a.ifw]].forEach(pair => {
const sm = pair[0] === 'relate' ? (sh.relate && sh.relate.f) : sh[pair[0]];
if (!sm || typeof sm !== 'object') return;
Object.keys(sm).forEach(k => {
const v = typeof sm[k] === 'string' ? sm[k] : (sm[k] && typeof sm[k].v === 'string' ? sm[k].v : '');
if (!v.trim()) return;
const cur = pair[1][k];
const curV = typeof cur === 'string' ? cur : (cur && typeof cur.v === 'string' ? cur.v : '');
if (curV.trim()) return; // 本联系人已有专属值则保留（原「专属优先」语义）
pair[1][k] = { v: v, shared: true }; dirty = true;
});
});
const shArrays = { tastes: sh.tastes, habits: sh.habits, things: sh.things, selfs: sh.selfs, dreams: sh.dreams, ifchanges: sh.ifchanges, 'rnote': sh.relate && sh.relate.notes };
Object.keys(shArrays).forEach(kind => {
const arr = shArrays[kind];
if (!Array.isArray(arr) || !arr.length) return;
const target = listArrOf(kind, a);
arr.forEach(it => {
if (!it || typeof it !== 'object' || !it.id) return;
if (target.some(x => x && x.id === it.id)) return;
target.push(Object.assign({}, it, { shared: true })); dirty = true;
});
});
if (dirty) saveFor(a, cid);
});
try { s.remove(SHARED_KEY); } catch (e) {}
}
let view = 'home';           // home|who|tastes|habits|things|relate|self|dream|ifw
let viewCid = 'default';     // 当前正在看哪位桌面联系人的那份
const tab = { tastes: 'like', habits: 'daily', things: 'use' };
const FIELD_INDEX = {};
WHO_FIELDS.forEach(f => { FIELD_INDEX[f[0]] = { map: 'who', label: f[1], ph: f[2], multi: f[3] }; });
RELATE_FIELDS.forEach(f => { FIELD_INDEX[f[0]] = { map: 'relate', label: f[1], ph: f[2], multi: f[3] }; });
IFW_FIELDS.forEach(f => { FIELD_INDEX[f[0]] = { map: 'ifw', label: f[1], ph: f[2], multi: f[3] }; });
function restoreCur() {
const ids = contactsList().map(c => c.id);
let c = '';
try { c = String(gStore().get('myarc-cur') || ''); } catch (e) {}
if (ids.indexOf(c) >= 0) return c;
const act = window.__activeCid || 'default';
return ids.indexOf(act) >= 0 ? act : ids[0];
}
window.openMyArc = function () {
if (!page || !root) return;
viewCid = restoreCur();
document.querySelectorAll('.page').forEach(p => p.hidden = true);
page.hidden = false;
view = 'home'; tab.tastes = 'like'; tab.habits = 'daily'; tab.things = 'use';
render();
};
window.closeMyArc = function () {
if (!page) return;
page.classList.remove('full');
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-phone');
if (home) home.hidden = false;
};
function render() {
if (!root) return;
if (window.mochiDataPending && window.mochiDataPending()) {
root.innerHTML = window.mochiLoadingHtml('我的档案');
return;
}
const arc = mergedArc();
let h = '';
h += chipsHTML();
h += (view === 'home') ? overviewHTML(arc) : sectionHTML(arc);
root.innerHTML = h;
}
function chipsHTML() {
let h = '<div class="narc-chips">';
contactsList().forEach(c => {
h += '<button class="narc-chip' + (c.id === viewCid ? ' on' : '') + '" data-op="pick-cid" data-cid="' + esc(c.id) + '">' + esc(partnerNameOf(c.id)) + '</button>';
});
h += '</div>';
return h;
}
function filledN(m, keys) { return keys.filter(k => String(m[k] || '').trim()).length; }
function overviewHTML(arc) {
const days = Math.max(0, Math.floor((Date.now() - arc.created) / 86400000));
const whoFilled = WHO_FIELDS.filter(f => String((arc.who.f[f[0]] || {}).v || '').trim()).length;
const relFilled = RELATE_FIELDS.filter(f => String((arc.relate.f[f[0]] || {}).v || '').trim()).length + arc.relate.notes.length;
const ifwFilled = IFW_FIELDS.filter(f => String((arc.ifw[f[0]] || {}).v || '').trim()).length + arc.ifchanges.length;
let h = '<div class="narc-hero">';
h += '<div class="narc-hero-top"><span class="narc-name">我的档案</span><span class="narc-days">写下自己 · ' + days + ' 天</span></div>';
h += '<div class="narc-hero-sub">写给「' + esc(partnerNameOf(viewCid)) + '」的那一份——每条都可选「全部联系人可见」或「仅TA可见」。</div>';
h += '<div class="narc-stats">';
h += '<div class="narc-stat"><b>' + arc.selfs.length + '</b><span>描述</span></div>';
h += '<div class="narc-stat"><b>' + arc.tastes.length + '</b><span>喜好</span></div>';
h += '<div class="narc-stat"><b>' + arc.things.length + '</b><span>物品</span></div>';
h += '<div class="narc-stat"><b>' + whoFilled + '/' + WHO_FIELDS.length + '</b><span>关于我</span></div>';
h += '</div>';
h += '</div>';
h += menuHTML(arc, whoFilled, relFilled, ifwFilled);
return h;
}
function menuHTML(arc, whoFilled, relFilled, ifwFilled) {
const rows = [
['who', '关于我', '我是谁，以及我希望怎样被理解', whoFilled],
['tastes', '我的喜好', '喜欢 / 不喜欢 / 偏好', arc.tastes.length],
['habits', '我的习惯', '日常 · 小动作 · 表达 · 和TA在一起时', arc.habits.length],
['things', '我的物品', '常用 · 喜欢 · 纪念 · 想送TA的', arc.things.length],
['relate', '我和TA', '不是TA实际怎么做——是我希望的相处方式', relFilled],
['self', '我对自己的描述', '我对自己的定义，写给TA看的那种', arc.selfs.length],
['dream', '我的梦境', '想留下、或不敢忘记的梦', arc.dreams.length],
['ifw', '我的IF世界', '世界母档案：设定在这里维护，梦角档案只记TA那一侧', ifwFilled],
['shared', '我们的共同记录', '记录我们 → 在梦角档案里维护', -1]
];
let h = '<div class="narc-menu">';
rows.forEach(row => {
h += row[0] === 'shared'
? '<button class="narc-mrow" data-op="go-shared"><span class="nm-main"><span class="nm-title">' + esc(row[1]) + '</span><span class="nm-desc">' + esc(row[2]) + '</span></span><span class="nm-arrow">→</span></button>'
: '<button class="narc-mrow" data-op="nav" data-view="' + row[0] + '"><span class="nm-main"><span class="nm-title">' + esc(row[1]) + '</span><span class="nm-desc">' + esc(row[2]) + '</span></span>' + (row[3] > 0 ? '<span class="nm-count">' + row[3] + '</span>' : '') + '<span class="nm-arrow">›</span></button>';
});
h += '</div>';
return h;
}
function backHomeRow() {
return '<div class="narc-backrow"><button class="narc-backhome" data-op="nav" data-view="home">‹ 返回总览</button></div>';
}
function sectHead(title, sub, addBtnHtml) {
let h = '<div class="narc-sect"><div><h3>' + esc(title) + '</h3>' + (sub ? '<div class="narc-sect-sub">' + esc(sub) + '</div>' : '') + '</div>';
if (addBtnHtml) h += addBtnHtml;
h += '</div>';
return h;
}
function fieldRowsHTML(mapObj, fields, mapName) {
let h = '<div class="narc-fields">';
fields.forEach(f => {
const it = (mapObj && mapObj[f[0]]) || { v: '', shared: false };
const val = String(it.v == null ? '' : it.v);
const empty = !val.trim();
h += '<button class="narc-frow" data-op="efield" data-map="' + mapName + '" data-key="' + f[0] + '">';
h += '<span class="nf-label">' + esc(f[1]) + '</span>';
h += '<span class="nf-val' + (empty ? ' empty' : '') + '">' + (empty ? esc(f[2]) : esc(val)) + '</span>';
if (it.shared && !empty) h += shFlag(it);
h += '<span class="nf-edit">›</span></button>';
});
h += '</div>';
return h;
}
function tabsHTML(tabs, curVal, viewKey) {
let h = '<div class="narc-btabs">';
tabs.forEach(t => { h += '<button class="narc-btab' + (curVal === t[0] ? ' on' : '') + '" data-op="stab" data-view="' + viewKey + '" data-tab="' + t[0] + '">' + t[1] + '</button>'; });
h += '</div>';
return h;
}
function itemShell(inner, metaHtml) {
return '<div class="narc-item">' + inner + '<div class="ni-meta">' + (metaHtml || '') + '</div></div>';
}
function opBtn(op, label, attrs, warn) {
return '<button class="nk-op' + (warn ? ' warn' : '') + '" data-op="' + op + '"' + (attrs || '') + '>' + label + '</button>';
}
function sectionHTML(arc) {
const SECS = {
who: ['关于我', '对应「TA是谁」——这里写的是你自己。'], tastes: ['我的喜好', '让TA慢慢知道：你喜欢什么。'],
habits: ['我的习惯', '相处久了，TA自然会观察到这些。'], things: ['我的物品', '和「TA的物品」互为对照——互赠的都在两边有回声。'],
relate: ['我和TA', '不是记录TA实际怎么做，是我希望的相处方式。'], self: ['我对自己的描述', '不是别人眼里的你——是你想被理解的样子。'],
dream: ['我的梦境', '做过的一些梦，想留下或不敢忘记的那种。'],
ifw: ['我的IF世界', '世界母档案：设定在这里维护；梦角档案只记TA在这一侧的样子。']
};
const meta = SECS[view] || SECS.who;
let h = backHomeRow();
h += sectHead(meta[0], meta[1], null);
if (view === 'who') h += fieldRowsHTML(arc.who.f, WHO_FIELDS, 'who');
else if (view === 'tastes') h += tastesHTML(arc);
else if (view === 'habits') h += habitsHTML(arc);
else if (view === 'things') h += thingsHTML(arc);
else if (view === 'relate') h += relateHTML(arc);
else if (view === 'self') h += selfHTML(arc);
else if (view === 'dream') h += dreamHTML(arc);
else if (view === 'ifw') h += ifwHTML(arc);
return h;
}
function tastesHTML(arc) {
let h = tabsHTML(TASTE_TABS, tab.tastes, 'tastes');
const curLabel = (TASTE_TABS.find(t => t[0] === tab.tastes) || [])[1] || '';
h += sectHead(curLabel, '', '<button class="narc-add" data-op="add-li" data-kind="taste">＋ 记一条</button>');
const items = arc.tastes.filter(x => x.g === tab.tastes).slice().sort((a, b) => b.created - a.created);
if (!items.length) {
const tip = tab.tastes === 'like' ? '你喜欢什么呢？<br>TA会拿小本子记下来的那种。' : (tab.tastes === 'dislike' ? '你不喜欢什么呢？' : '例如：比起惊喜，更喜欢提前说好的安排。');
return h + '<div class="narc-empty">' + tip + '</div>';
}
items.forEach(it => {
const inner = '<div class="ni-top">' + (it.cat ? '<span class="ni-cat">' + esc(it.cat) + '</span>' : '') + shFlag(it) + '</div><div class="ni-text">' + esc(it.t) + '</div>';
h += itemShell(inner, '<span class="nk-ops">' + opBtn('edit-li', '编辑', ' data-kind="taste" data-id="' + it.id + '"') + opBtn('del-li', '删除', ' data-kind="taste" data-id="' + it.id + '"', 1) + '</span>');
});
return h;
}
function habitsHTML(arc) {
let h = tabsHTML(HABIT_TABS, tab.habits, 'habits');
const curLabel = (HABIT_TABS.find(t => t[0] === tab.habits) || [])[1] || '';
h += sectHead(curLabel, '', '<button class="narc-add" data-op="add-li" data-kind="habit">＋ 记一条</button>');
const items = arc.habits.filter(x => x.g === tab.habits).slice().sort((a, b) => b.created - a.created);
if (!items.length) {
const tips = { daily: '几点睡？周末一般干嘛？<br>这些日常就是你的形状。', micro: '紧张时会转笔、开心时会哼歌……<br>这种小动作最像你。', expr: '不开心的时候会怎么说？<br>TA需要知道怎么读你。', ta: '和TA在一起时，你有什么习惯？' };
return h + '<div class="narc-empty">' + (tips[tab.habits] || '') + '</div>';
}
items.forEach(it => {
const inner = '<div class="ni-top">' + shFlag(it) + '</div><div class="ni-text">' + esc(it.t) + '</div>';
h += itemShell(inner, '<span class="nk-ops">' + opBtn('edit-li', '编辑', ' data-kind="habit" data-id="' + it.id + '"') + opBtn('del-li', '删除', ' data-kind="habit" data-id="' + it.id + '"', 1) + '</span>');
});
return h;
}
function thingsHTML(arc) {
let h = tabsHTML(THING_TABS, tab.things, 'things');
const curLabel = (THING_TABS.find(t => t[0] === tab.things) || [])[1] || '';
h += sectHead(curLabel, '', '<button class="narc-add" data-op="add-li" data-kind="thing">＋ 记一件</button>');
const items = arc.things.filter(x => x.g === tab.things).slice().sort((a, b) => b.created - a.created);
if (!items.length) {
return h + '<div class="narc-empty">常用的东西、珍视的纪念、<br>还有一直想送给TA的那一件。</div>';
}
items.forEach(it => {
const inner = '<div class="ni-top">' + shFlag(it) + '</div><div class="ni-text">' + esc(it.t) + '</div>';
h += itemShell(inner, '<span class="nk-ops">' + opBtn('edit-li', '编辑', ' data-kind="thing" data-id="' + it.id + '"') + opBtn('del-li', '删除', ' data-kind="thing" data-id="' + it.id + '"', 1) + '</span>');
});
return h;
}
function relateHTML(arc) {
let h = fieldRowsHTML(arc.relate.f, RELATE_FIELDS, 'relate');
h += '<div class="narc-ghead">还想补充的<span class="narc-gsub">没说出口的期望也可以写在这里</span></div>';
h += '<div style="margin:0 2px 10px;text-align:right"><button class="narc-add" data-op="add-li" data-kind="rnote">＋ 补一条</button></div>';
if (!arc.relate.notes.length) h += '<div class="narc-empty">例如：希望TA在忙之前先跟我说一声。</div>';
arc.relate.notes.slice().sort((a, b) => b.created - a.created).forEach(it => {
const inner = '<div class="ni-top">' + shFlag(it) + '</div><div class="ni-text">' + esc(it.t) + '</div>';
h += itemShell(inner, '<span class="nk-ops">' + opBtn('edit-li', '编辑', ' data-kind="rnote" data-id="' + it.id + '"') + opBtn('del-li', '删除', ' data-kind="rnote" data-id="' + it.id + '"', 1) + '</span>');
});
return h;
}
function selfHTML(arc) {
let h = sectHead('我的描述卡', '每一条都是你对自己的定义——TA读到时会更懂你一点。', '<button class="narc-add" data-op="add-self">＋ 写一张描述卡</button>');
const items = arc.selfs.slice().sort((a, b) => b.created - a.created);
if (!items.length) {
return h + '<div class="narc-empty">例如：【别人以为，其实】<br>「别人以为我大大咧咧，其实我什么都记得。」</div>';
}
items.forEach(it => {
h += '<div class="narc-k">';
h += '<div class="nk-top"><span class="nk-type">' + esc(SELF_MAP[it.type] || '其他描述') + '</span>' + shFlag(it) + '</div>';
h += '<div class="nk-text">' + esc(it.text) + '</div>';
if (it.note) h += '<div class="nk-why">' + esc(it.note) + '</div>';
h += '<div class="nk-meta"><span class="nk-date">写于 ' + short(it.dateStr || '', 12) + '</span>';
h += '<span class="nk-ops">' + opBtn('edit-self', '编辑', ' data-id="' + it.id + '"') + opBtn('del-self', '删除', ' data-id="' + it.id + '"', 1) + '</span></div></div>';
});
return h;
}
function dreamHTML(arc) {
let h = sectHead('我的梦境', '做过的一些梦，想留下或不敢忘记的那种。', '<button class="narc-add" data-op="add-dream">＋ 记一个梦</button>');
const items = arc.dreams.slice().sort((a, b) => b.created - a.created);
if (!items.length) {
return h + '<div class="narc-empty">梦见TA了？梦见自己去远行了？<br>那些醒来还记得的梦，都可以记在这里。</div>';
}
items.forEach(it => {
const inner = '<div class="ni-top">' + shFlag(it) + '</div><div class="ni-text">' + esc(it.text) + '</div>';
h += itemShell(inner, '<span class="ni-date">' + esc(it.date) + '</span><span class="nk-ops">' + opBtn('edit-dream', '编辑', ' data-id="' + it.id + '"') + opBtn('del-dream', '删除', ' data-id="' + it.id + '"', 1) + '</span>');
});
return h;
}
function ifwHTML(arc) {
let h = fieldRowsHTML(arc.ifw, IFW_FIELDS, 'ifw');
h += '<div class="narc-ghead">这个世界里的我们<span class="narc-gsub">例如：我们住在同一条街的两端</span></div>';
h += '<div style="margin:0 2px 10px;text-align:right"><button class="narc-add" data-op="add-li" data-kind="ifch">＋ 记一条</button></div>';
if (!arc.ifchanges.length) h += '<div class="narc-empty">换到IF世界后，「我们」有什么不一样？</div>';
arc.ifchanges.slice().sort((a, b) => b.created - a.created).forEach(it => {
const inner = '<div class="ni-top">' + shFlag(it) + '</div><div class="ni-text">' + esc(it.t) + '</div>';
h += itemShell(inner, '<span class="nk-ops">' + opBtn('edit-li', '编辑', ' data-kind="ifch" data-id="' + it.id + '"') + opBtn('del-li', '删除', ' data-kind="ifch" data-id="' + it.id + '"', 1) + '</span>');
});
return h;
}
function fieldMapOf(mapName, arc) {
if (mapName === 'who') return arc.who.f;
if (mapName === 'relate') return arc.relate.f;
return arc.ifw;
}
function editField(mapName, key) {
const def = FIELD_INDEX[key]; if (!def || !window.openModal) return;
const mv = mergedArc();
const cur = (fieldMapOf(mapName, mv) || {})[key] || { v: '', shared: false };
let shared = !!cur.shared, phase = 'content', newVal = '', ctl = null;
ctl = window.openModal(def.label, cur.v, function (v) {
if (phase === 'content') {
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
newVal = t; phase = 'vis';
ctl.stay(); ctl.title('给谁看这条？');
ctl.input(false); ctl.pills(visPills(), shared ? 'shared' : 'pc');
ctl.okText('保存');
return;
}
shared = (v === 'shared');
if (shared) {
fanOutMutate(a => { fieldMapOf(mapName, a)[key] = { v: newVal, shared: true }; });
} else {
const a = ensureArc();
fieldMapOf(mapName, a)[key] = newVal;
save(a);
allCids().forEach(cid => {
if (cid === viewCid) return;
const o = ensureArcFor(cid);
const m = fieldMapOf(mapName, o);
if (m && m[key] && m[key].shared) { delete m[key]; saveFor(o, cid); }
});
}
toast('已记下'); render();
}, def.multi ? { textarea: true, textareaPlaceholder: def.ph } : { placeholder: def.ph, maxlength: 120 });
}
function listOf(kind, arc) {
if (kind === 'taste') return arc.tastes;
if (kind === 'habit') return arc.habits;
if (kind === 'thing') return arc.things;
if (kind === 'rnote') return arc.relate.notes;
return arc.ifchanges;
}
function liPh(kind) {
if (kind === 'taste') return tab.tastes === 'like' ? '例如：布丁 / 雨天' : (tab.tastes === 'dislike' ? '例如：香菜 / 被放鸽子' : '例如：比起惊喜，更喜欢提前说好的安排。');
if (kind === 'habit') return HABIT_PH[tab.habits];
if (kind === 'thing') return THING_PH[tab.things];
if (kind === 'rnote') return '例如：希望TA在忙之前先跟我说一声。';
return '例如：在这个世界我们住在同一街区。';
}
function liTitle(kind) {
if (kind === 'taste') return (TASTE_TABS.find(t => t[0] === tab.tastes) || [])[1] || '';
if (kind === 'habit') return (HABIT_TABS.find(t => t[0] === tab.habits) || [])[1] || '';
if (kind === 'thing') return (THING_TABS.find(t => t[0] === tab.things) || [])[1] || '';
if (kind === 'rnote') return '补充一条期望';
return '这个世界里的我们';
}
function addLi(kind) {
if (!window.openModal) return;
const useCat = kind === 'taste' && tab.tastes === 'like';
let cat = '', text = '', phase = useCat ? 'cat' : 'text', ctl = null, shared = false;
ctl = window.openModal(liTitle(kind), '', function (v) {
if (phase === 'cat') {
if (!v) return;
cat = String(v); phase = 'text';
ctl.stay(); ctl.pills([]); ctl.title('具体是什么呢？');
ctl.input(true); ctl.maxLen(100); ctl.ph(liPh(kind)); ctl.okText('下一步');
return;
}
if (phase === 'text') {
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
text = t; phase = 'vis';
ctl.stay(); ctl.title('给谁看这条？');
ctl.input(false); ctl.pills(visPills(), 'pc');
ctl.okText('保存');
return;
}
shared = (v === 'shared');
const item = { id: makeId(), t: text, created: Date.now() };
if (kind === 'taste') { item.g = tab.tastes; item.cat = (tab.tastes === 'like') ? (cat || '其他') : ''; }
else if (kind === 'habit') item.g = tab.habits;
else if (kind === 'thing') item.g = tab.things;
if (shared) {
item.shared = true;
fanOutMutate(a => { listOf(kind, a).push(Object.assign({}, item)); });
} else {
listOf(kind, ensureArc()).push(item);
save(ensureArc());
}
toast('已记下'); render();
}, useCat ? { noInput: true, pills: LIKE_CATS.map(c => ({ label: c, value: c })) } : { placeholder: liPh(kind), maxlength: 120 });
}
function editLi(kind, id) {
const mv = mergedArc();
const it = listOf(kind, mv).find(x => x.id === id); if (!it || !window.openModal) return;
const reCat = kind === 'taste' && it.g === 'like';
let phase = reCat ? 'cat' : 'text', newCat = it.cat || '', newText = '', ctl = null, isShared = !!it.shared;
ctl = window.openModal('编辑', it.t, function (v) {
if (phase === 'cat') {
if (!v) return;
newCat = String(v); phase = 'text';
ctl.stay(); ctl.pills([]); ctl.title('内容');
ctl.input(true); ctl.text(it.t); ctl.maxLen(120); ctl.ph('内容'); ctl.okText('下一步');
return;
}
if (phase === 'text') {
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
newText = t; phase = 'vis';
ctl.stay(); ctl.title('给谁看这条？');
ctl.input(false); ctl.pills(visPills(), isShared ? 'shared' : 'pc');
ctl.okText('保存');
return;
}
isShared = (v === 'shared');
const item = Object.assign({}, it); delete item.shared;
item.t = newText; if (reCat) item.cat = newCat;
if (isShared) {
item.shared = true;
fanOutMutate(a => {
const arr = listOf(kind, a);
const i = arr.findIndex(x => x.id === id);
if (i >= 0) arr.splice(i, 1);
arr.push(Object.assign({}, item));
});
} else {
const a = ensureArc();
const arr = listOf(kind, a);
const i = arr.findIndex(x => x.id === id);
if (i >= 0) arr.splice(i, 1);
arr.push(item);
save(a);
allCids().forEach(cid => {
if (cid === viewCid) return;
const o = ensureArcFor(cid);
const arr2 = listOf(kind, o);
const j = arr2.findIndex(x => x.id === id && x.shared);
if (j >= 0) { arr2.splice(j, 1); saveFor(o, cid); }
});
}
toast('已更新'); render();
}, reCat ? { noInput: true, pill: it.cat, pills: LIKE_CATS.map(c => ({ label: c, value: c })) } : { placeholder: '内容', maxlength: 120 });
}
function delLi(kind, id) {
if (!window.openModal) return;
window.openModal('删除这条？', '', function (v) {
if (v !== 'del') return;
fanOutRemove(kind, id); toast('已删除'); render();
}, { noInput: true, pill: 'del', pills: [{ label: '取消', value: 'no' }, { label: '删除', value: 'del' }] });
}
function addSelf() {
if (!window.openModal) return;
let phase = 'type', pType = '', pText = '', pNote = '', ctl = null, shared = false;
ctl = window.openModal('写一张描述卡', '', function (v) {
if (phase === 'type') {
if (!v) return;
pType = String(v); phase = 'text';
ctl.stay(); ctl.pills([]);
ctl.title(SELF_MAP[pType]);
ctl.hint('一句话就好——写给未来会读到这里的人。');
ctl.input(true); ctl.maxLen(140); ctl.ph('例如：别人以为我大大咧咧，其实我什么都记得');
ctl.okText('下一步');
return;
}
if (phase === 'text') {
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
pText = t; phase = 'note';
ctl.stay(); ctl.title('想补充的话（可选）'); ctl.hint('可留空。');
ctl.text(''); ctl.maxLen(160); ctl.ph('可留空'); ctl.okText('下一步');
return;
}
if (phase === 'note') {
pNote = strim(v); phase = 'vis';
ctl.stay(); ctl.title('给谁看这条？');
ctl.input(false); ctl.pills(visPills(), 'pc');
ctl.okText('保存');
return;
}
shared = (v === 'shared');
const now = Date.now();
const item = { id: makeId(), type: pType, text: pText, note: pNote, created: now, dateStr: (new Date(now).getMonth() + 1) + '.' + new Date(now).getDate() };
if (shared) {
item.shared = true;
fanOutMutate(a => { a.selfs.push(Object.assign({}, item)); });
} else {
ensureArc().selfs.push(item); save(ensureArc());
}
toast('写下了一张描述卡'); render();
}, { noInput: true, pills: SELF_TYPES.map(t => ({ label: t[1], value: t[0] })) });
}
function editSelf(id) {
const mv = mergedArc();
const it = mv.selfs.find(x => x.id === id); if (!it || !window.openModal) return;
let phase = 'text', nt = '', nn = '', ctl = null, isShared = !!it.shared;
ctl = window.openModal('编辑这张描述卡', it.text, function (v) {
if (phase === 'text') {
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
nt = t; phase = 'note';
ctl.stay(); ctl.title('想补充的话（可选）');
ctl.text(it.note || ''); ctl.maxLen(160); ctl.ph('可留空'); ctl.okText('下一步');
return;
}
if (phase === 'note') {
nn = strim(v); phase = 'vis';
ctl.stay(); ctl.title('给谁看这条？');
ctl.input(false); ctl.pills(visPills(), isShared ? 'shared' : 'pc');
ctl.okText('保存');
return;
}
isShared = (v === 'shared');
const item = Object.assign({}, it); delete item.shared;
item.text = nt; item.note = nn;
if (isShared) {
item.shared = true;
fanOutMutate(a => {
a.selfs = a.selfs.filter(x => x.id !== id);
a.selfs.push(Object.assign({}, item));
});
} else {
const a = ensureArc();
a.selfs = a.selfs.filter(x => x.id !== id);
a.selfs.push(item);
save(a);
allCids().forEach(cid => {
if (cid === viewCid) return;
const o = ensureArcFor(cid);
if (o.selfs.some(x => x.id === id && x.shared)) {
o.selfs = o.selfs.filter(x => x.id !== id); saveFor(o, cid);
}
});
}
toast('已更新'); render();
}, { placeholder: '你对自己的定义', maxlength: 140 });
}
function delSelf(id) {
if (!window.openModal) return;
window.openModal('删除这张描述卡？', '', function (v) {
if (v !== 'del') return;
allCids().forEach(cid => {
const a = ensureArcFor(cid);
if (a.selfs.some(x => x.id === id)) { a.selfs = a.selfs.filter(x => x.id !== id); saveFor(a, cid); }
});
toast('已删除'); render();
}, { noInput: true, pill: 'del', pills: [{ label: '取消', value: 'no' }, { label: '删除', value: 'del' }] });
}
function addDream() {
if (!window.openModal) return;
let phase = 'text', text = '', dDate = '', ctl = null, shared = false;
ctl = window.openModal('记一个梦', '', function (v) {
if (phase === 'text') {
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
text = t; phase = 'date';
ctl.stay(); ctl.title('梦到哪天？'); ctl.hint('留空默认今天。');
ctl.text(mdstr(Date.now())); ctl.maxLen(30); ctl.input(true); ctl.ph('如 8月3日'); ctl.okText('下一步');
return;
}
if (phase === 'date') {
dDate = strim(v) || mdstr(Date.now()); phase = 'vis';
ctl.stay(); ctl.title('给谁看这条？');
ctl.input(false); ctl.pills(visPills(), 'pc');
ctl.okText('保存');
return;
}
shared = (v === 'shared');
const item = { id: makeId(), text: text, date: dDate, created: Date.now() };
if (shared) {
item.shared = true;
fanOutMutate(a => { a.dreams.push(Object.assign({}, item)); });
} else {
ensureArc().dreams.push(item); save(ensureArc());
}
toast('记住了一个梦'); render();
}, { placeholder: '梦见……', maxlength: 200 });
}
function editDream(id) {
const mv = mergedArc();
const it = mv.dreams.find(x => x.id === id); if (!it || !window.openModal) return;
let phase = 'text', newText = '', newDate = '', ctl = null, isShared = !!it.shared;
ctl = window.openModal('编辑这个梦', it.text, function (v) {
if (phase === 'text') {
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
newText = t; phase = 'date';
ctl.stay(); ctl.title('梦到哪天？');
ctl.text(it.date || mdstr(Date.now())); ctl.maxLen(30); ctl.input(true); ctl.ph('如 8月3日'); ctl.okText('下一步');
return;
}
if (phase === 'date') {
newDate = strim(v) || mdstr(Date.now()); phase = 'vis';
ctl.stay(); ctl.title('给谁看这条？');
ctl.input(false); ctl.pills(visPills(), isShared ? 'shared' : 'pc');
ctl.okText('保存');
return;
}
isShared = (v === 'shared');
const item = Object.assign({}, it); delete item.shared;
item.text = newText; item.date = newDate;
if (isShared) {
item.shared = true;
fanOutMutate(a => {
a.dreams = a.dreams.filter(x => x.id !== id);
a.dreams.push(Object.assign({}, item));
});
} else {
const a = ensureArc();
a.dreams = a.dreams.filter(x => x.id !== id);
a.dreams.push(item);
save(a);
allCids().forEach(cid => {
if (cid === viewCid) return;
const o = ensureArcFor(cid);
if (o.dreams.some(x => x.id === id && x.shared)) {
o.dreams = o.dreams.filter(x => x.id !== id); saveFor(o, cid);
}
});
}
toast('已更新'); render();
}, { placeholder: '梦见……', maxlength: 200 });
}
function delDream(id) {
if (!window.openModal) return;
window.openModal('删掉这个梦？', '', function (v) {
if (v !== 'del') return;
allCids().forEach(cid => {
const a = ensureArcFor(cid);
if (a.dreams.some(x => x.id === id)) { a.dreams = a.dreams.filter(x => x.id !== id); saveFor(a, cid); }
});
toast('已删除'); render();
}, { noInput: true, pill: 'del', pills: [{ label: '取消', value: 'no' }, { label: '删除', value: 'del' }] });
}
function dispatch(op, el) {
const id = el.getAttribute('data-id');
const kind = el.getAttribute('data-kind');
switch (op) {
case 'nav': view = el.getAttribute('data-view') || 'home'; render(); break;
case 'stab': { const tv = el.getAttribute('data-view'), tb = el.getAttribute('data-tab'); if (tv && tab[tv] != null) tab[tv] = tb; render(); break; }
case 'efield': editField(el.getAttribute('data-map'), el.getAttribute('data-key')); break;
case 'add-li': addLi(el.getAttribute('data-kind')); break;
case 'edit-li': editLi(el.getAttribute('data-kind'), id); break;
case 'del-li': delLi(el.getAttribute('data-kind'), id); break;
case 'add-self': addSelf(); break;
case 'edit-self': editSelf(id); break;
case 'del-self': delSelf(id); break;
case 'add-dream': addDream(); break;
case 'edit-dream': editDream(id); break;
case 'del-dream': delDream(id); break;
case 'pick-cid': {
const cid = el.getAttribute('data-cid') || '';
if (cid && contactsList().some(c => c.id === cid)) {
viewCid = cid;
try { gStore().set('myarc-cur', cid); } catch (e) {}
tab.tastes = 'like'; tab.habits = 'daily'; tab.things = 'use';
}
render();
break;
}
case 'go-shared':
if (window.openNarcShared) window.openNarcShared();
else if (window.openNarc) window.openNarc();
break;
}
}
function bind() {
const back = document.getElementById('myarc-back');
if (back) back.addEventListener('click', function () { window.closeMyArc(); });
const appIcon = document.querySelector('.app[data-app="my-arc"]');
if (appIcon) {
appIcon.addEventListener('click', function () {
const editing = Array.prototype.some.call(document.querySelectorAll('.app-grid'), g => g.classList.contains('editing'));
if (editing) return;
window.openMyArc();
});
}
if (root) {
root.addEventListener('click', function (e) {
const b = e.target.closest('[data-op]');
if (!b) return;
dispatch(b.getAttribute('data-op'), b);
});
}
}
function boot() {
absorbSharedOnce(); bind();
if (window.mochiOnDataReady) window.mochiOnDataReady(function () { try { absorbSharedOnce(); render(); } catch (e) {} });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("my-arc.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("my-arc.js"); try { console.error("[JS] my-arc.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[my-arc.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/period.js ===== */
(function () { try {
(function () {
var G = 'xy-home-v2';
var store = window.xyStore(G);
var page = document.getElementById('page-period');
if (!store || !page) return;
var KEY_REC = 'period-records';
var KEY_CFG = 'period-cfg';
var KEY_DAILY = 'period-daily';
var KEY_NOTIFY = 'period-notify';
var KEY_CARE = 'period-care-lines';
var PERIOD_CARE_FALLBACK = [
'今天经期第几天了？肚子还痛不痛，要不要帮你揉揉',
'记得喝点红糖水，别碰凉的，听话',
'经期别太累了，早点躺下休息，我陪你',
'经期情绪低落是正常的，不是你的错，我在',
'抱抱，今天什么都不做也行，就躺着'
];
function cardGroupLines(name, fb) {
try {
var g = window.DEFAULT_CARD_DATA && window.DEFAULT_CARD_DATA.period;
if (Array.isArray(g)) {
for (var i = 0; i < g.length; i++) {
if (g[i] && g[i][0] === name && Array.isArray(g[i][1]) && g[i][1].length) return g[i][1];
}
}
} catch (e) {}
return fb;
}
var PERIOD_CARE_LINES = cardGroupLines('经期关心', PERIOD_CARE_FALLBACK);
var PERIOD_PREWARN_FALLBACK = [
'算算日子，还有 {d} 天左右可能就来经期了，这几天别贪凉',
'经期快到了（预计 {d} 天后），提前把热水袋给你翻出来',
'还有 {d} 天左右到经期，最近早点睡，经前别熬夜',
'预计 {d} 天后来经期，这几天情绪有点波动也正常，有我在',
'快到经期了（约 {d} 天后），卫生用品备好了吗？没有我提醒你',
'还有 {d} 天左右经期就来，这几天少喝冰的，乖'
];
var PERIOD_PREWARN_FREE_FALLBACK = [
'记录上看，还有 {d} 天左右到经期——你的周期一向随性，就当个参考',
'按你的记录粗算，大约 {d} 天后是经期，仅供参考，先有个准备',
'大概还有 {d} 天？你的经期比较有个性，这条就当提个醒',
'估摸 {d} 天前后，快到了就提前少碰凉的，不准也别怪我'
];
var PERIOD_DELAY_FALLBACK = [
'比平时晚了 {d} 天了，你一向很准的，这两天多留意，注意休息',
'你周期一直挺稳的，这次晚了 {d} 天，最近是不是太累了？早点睡',
'晚了 {d} 天了，先别慌，你的经期向来准时，注意保暖，再等等看',
'按你的规律这次迟到了 {d} 天，压力大也会这样，别自己吓自己'
];
var PERIOD_DELAY_DEEP_FALLBACK = [
'已经比平时晚了 {d} 天了，你这么准的人都推迟这么久，建议关注一下身体',
'晚了 {d} 天了，一直不来的话，陪你去看看医生吧，我先帮你记着日子',
'推迟第 {d} 天了，你一向规律，这种情况别拖着，查一下更放心',
'已经 {d} 天没来了，身体的事不拖，想什么时候去检查，我陪你'
];
var PERIOD_DELAY_FREE_FALLBACK = [
'距上次经期已经 {d} 天了，你的经期一向随性，再等等，别自己吓自己',
'这次间隔到 {d} 天了，你的周期自由发挥惯了，正常，照顾好自己',
'上次到现在 {d} 天了，你的经期从不按套路来，安心，我陪着你',
'已经 {d} 天没来了，你的周期向来有自己的想法；超过两个月还没来就去看看医生吧'
];
function loadCareLines() {
try {
var a = JSON.parse(store.get(KEY_CARE) || 'null');
if (Array.isArray(a)) {
var seen = {}, out = [];
for (var i = 0; i < a.length; i++) { var v = a[i]; if (v && !seen[v]) { seen[v] = 1; out.push(v); } }
return out;
}
} catch (e) {}
return PERIOD_CARE_LINES.slice();
}
function saveCareLines(a) {
try {
store.set(KEY_CARE, JSON.stringify(a));
try { if (window.idbSet) window.idbSet(G + ':' + KEY_CARE, JSON.stringify(a)); } catch (e2) {}
} catch (e) {}
}
function isCareOff(line) { return store.get('period-care-off:' + line) === '1'; }
function setCareOff(line, off) { store.set('period-care-off:' + line, off ? '1' : '0'); }
function careLineBlocked(l) {
if (isCareOff(l)) return true;
try { if (window.isDefaultCardOff && window.isDefaultCardOff('period', l)) return true; } catch (e) {}
return false;
}
function loadRecs() { try { return JSON.parse(store.get(KEY_REC) || '[]'); } catch (e) { return []; } }
function saveRecs(list) {
try {
store.set(KEY_REC, JSON.stringify(list));
try { if (window.idbSet) window.idbSet(G + ':' + KEY_REC, JSON.stringify(list)); } catch (e2) {}
} catch (e) {}
}
function loadCfg() {
try { var c = JSON.parse(store.get(KEY_CFG) || 'null'); if (c) return c; } catch (e) {}
return { cycleLen: 28, periodLen: 5, lutealPhase: 14 };
}
function saveCfg(c) {
try {
store.set(KEY_CFG, JSON.stringify(c));
try { if (window.idbSet) window.idbSet(G + ':' + KEY_CFG, JSON.stringify(c)); } catch (e2) {}
} catch (e) {}
}
function loadDaily() { try { return JSON.parse(store.get(KEY_DAILY) || '{}'); } catch (e) { return {}; } }
function saveDaily(obj) {
try {
store.set(KEY_DAILY, JSON.stringify(obj));
try { if (window.idbSet) window.idbSet(G + ':' + KEY_DAILY, JSON.stringify(obj)); } catch (e2) {}
} catch (e) {}
}
function loadNotify() {
try { var n = JSON.parse(store.get(KEY_NOTIFY) || 'null'); if (n) return n; } catch (e) {}
return { enabled: false, advanceDays: [3, 1, 0], hour: 9, careEnabled: true, fired: {} };
}
function saveNotify(n) {
try {
store.set(KEY_NOTIFY, JSON.stringify(n));
try { if (window.idbSet) window.idbSet(G + ':' + KEY_NOTIFY, JSON.stringify(n)); } catch (e2) {}
} catch (e) {}
}
(function restore() {
try {
if (!window.idbGet) return;
var keys = [KEY_REC, KEY_CFG, KEY_DAILY, KEY_NOTIFY];
keys.forEach(function (k) {
if (!store.get(k)) window.idbGet(G + ':' + k).then(function (v) {
if (!v) return;
try { store.set(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) {}
});
});
} catch (e) {}
})();
function migrateToGlobal() {
try {
if (store.get('period-migrated')) return;
if (!window.getContacts || !window.storeFor) return;
var contacts = window.getContacts();
var allRecs = [], allDaily = {}, mergedCfg = null, mergedNotify = null, hasAny = false;
contacts.forEach(function (c) {
try {
var s = window.storeFor(c.id);
var rRaw = s.get(KEY_REC);
if (rRaw) { var r = JSON.parse(rRaw); if (Array.isArray(r) && r.length) { allRecs = allRecs.concat(r); hasAny = true; } }
var dRaw = s.get(KEY_DAILY);
if (dRaw) { var d = JSON.parse(dRaw); if (d && typeof d === 'object') { Object.keys(d).forEach(function (k) { if (!allDaily[k]) allDaily[k] = {}; Object.assign(allDaily[k], d[k]); }); hasAny = true; } }
var cfRaw = s.get(KEY_CFG);
if (cfRaw && !mergedCfg) { var cf = JSON.parse(cfRaw); if (cf && cf.cycleLen) { mergedCfg = cf; hasAny = true; } }
var nfRaw = s.get(KEY_NOTIFY);
if (nfRaw && !mergedNotify) { var nf = JSON.parse(nfRaw); if (nf) { mergedNotify = nf; hasAny = true; } }
} catch (e) {}
});
if (hasAny) {
if (allRecs.length) store.set(KEY_REC, JSON.stringify(normalize(allRecs)));
if (Object.keys(allDaily).length) store.set(KEY_DAILY, JSON.stringify(allDaily));
if (mergedCfg) store.set(KEY_CFG, JSON.stringify(mergedCfg));
if (mergedNotify) store.set(KEY_NOTIFY, JSON.stringify(mergedNotify));
}
contacts.forEach(function (c) {
try { var s = window.storeFor(c.id); s.remove(KEY_REC); s.remove(KEY_CFG); s.remove(KEY_DAILY); s.remove(KEY_NOTIFY); } catch (e) {}
});
store.set('period-migrated', '1');
cfg = loadCfg(); recs = loadRecs(); daily = loadDaily(); notifyCfg = loadNotify();
if (!page.hidden) { try { render(); checkNotify(); } catch (e) {} }
} catch (e) {}
}
if (window.__mochiDataReady) { migrateToGlobal(); }
else {
try {
document.addEventListener('mochi-restore-done', function h() {
document.removeEventListener('mochi-restore-done', h);
migrateToGlobal();
});
} catch (e) { migrateToGlobal(); }
}
var cfg = loadCfg();
var recs = loadRecs();
var daily = loadDaily();
var notifyCfg = loadNotify();
function pad2(n) { return n < 10 ? '0' + n : '' + n; }
function dayStr(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function parseDay(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function diffDays(a, b) { return Math.round((parseDay(b) - parseDay(a)) / 864e5); }
function addDays(s, n) { var d = parseDay(s); d.setDate(d.getDate() + n); return dayStr(d); }
function todayStr() { return dayStr(new Date()); }
function newId() { return Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e6).toString(36); }
function median(arr) {
if (!arr.length) return 0;
var s = arr.slice().sort(function (a, b) { return a - b; });
return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
}
function normalize(list) {
list = list.slice().sort(function (a, b) { return a.start < b.start ? -1 : a.start > b.start ? 1 : 0; });
var out = [];
list.forEach(function (r) {
var last = out[out.length - 1];
if (last) {
var lastEnd = last.end || last.start;
if (diffDays(lastEnd, r.start) <= 1) {
if (r.end && (!last.end || r.end > last.end)) last.end = r.end;
return;
}
}
out.push({ id: r.id || newId(), start: r.start, end: r.end || null });
});
return out;
}
function cycleStats() {
var norm = normalize(recs);
var diffs = [];
for (var i = 1; i < norm.length; i++) {
var d = diffDays(norm[i - 1].start, norm[i].start);
if (d >= 15 && d <= 60) diffs.push(d);
}
var recent = diffs.slice(-6);
var n = recent.length;
if (!n) return { n: 0, median: cfg.cycleLen, mean: cfg.cycleLen, std: 0, cv: 0, diffs: diffs };
var med = median(recent);
var mean = recent.reduce(function (s, x) { return s + x; }, 0) / n;
var variance = recent.reduce(function (s, x) { return s + (x - mean) * (x - mean); }, 0) / n;
var std = Math.sqrt(variance);
return { n: n, median: med, mean: mean, std: std, cv: mean ? std / mean : 0, diffs: diffs };
}
function effCycleLen() { var s = cycleStats(); return s.n >= 1 ? Math.round(s.median) : cfg.cycleLen; }
function effStd() { var s = cycleStats(); return s.n >= 3 ? s.std : 0; }
function effLuteal() {
var norm = normalize(recs);
var cl = effCycleLen();
var luDays = [];
for (var i = 0; i < norm.length; i++) {
var cs = norm[i].start;
for (var ds in daily) {
if (daily[ds] && daily[ds].symptoms && daily[ds].symptoms.indexOf('ovulation') >= 0) {
var dc = diffDays(cs, ds) + 1;
if (dc >= 8 && dc <= 24) { luDays.push(cl - dc); break; }
}
}
}
if (luDays.length >= 1) {
var med = median(luDays.slice(-3));
return Math.min(20, Math.max(7, Math.round(med)));
}
return cfg.lutealPhase || 14;
}
function luteal() { return effLuteal(); }
function regularity() {
var s = cycleStats();
if (s.n < 3) return null;
if (s.cv < 0.1) return { label: '很规律', cls: 'reg-good' };
if (s.cv < 0.2) return { label: '较规律', cls: 'reg-mid' };
return { label: '不规律', cls: 'reg-bad' };
}
function pmsLevel() {
var st = status();
if (st.inPeriod || !st.dayOfCycle || !st.ovulationDay || st.dayOfCycle <= st.ovulationDay) return null;
recs = normalize(recs);
var last = recs[recs.length - 1];
if (!last) return null;
var ovuDate = addDays(last.start, st.ovulationDay - 1);
var today = todayStr();
var score = 0, days = 0;
for (var ds in daily) {
if (ds < ovuDate || ds > today) continue;
var info = daily[ds];
if (!info) continue;
var hasSym = info.symptoms && info.symptoms.length;
if (hasSym) {
days++;
info.symptoms.forEach(function (s) {
if (s === 'moodlow' || s === 'irritable') score += 2;
else if (s === 'breast' || s === 'headache' || s === 'fatigue' || s === 'insomnia' || s === 'acne' || s === 'appetite') score += 1;
});
}
if (info.mood && info.mood <= 2) score += 2;
}
var label, cls, tip;
if (score >= 8) { label = 'PMS 重度'; cls = 'pms-heavy'; tip = '经前综合征较重，提前调整作息心情'; }
else if (score >= 4) { label = 'PMS 中度'; cls = 'pms-mid'; tip = '经前反应明显，照顾好自己'; }
else if (score >= 1) { label = 'PMS 轻微'; cls = 'pms-light'; tip = '经前反应轻，状态不错'; }
else { return { score: 0, label: 'PMS 不明显', cls: 'pms-none', tip: '', days: 0 }; }
return { score: score, label: label, cls: cls, tip: tip, days: days };
}
function status() {
recs = normalize(recs);
var today = todayStr();
var cl = effCycleLen();
var inPeriod = false, curRec = null;
recs.forEach(function (r) {
var end = r.end || addDays(r.start, cfg.periodLen - 1);
if (today >= r.start && today <= end) { inPeriod = true; curRec = r; }
});
var last = recs[recs.length - 1];
var baseStart = curRec ? curRec.start : (last ? last.start : null);
var nextStart = null;
var ovulationDay = cl - luteal();
if (baseStart) {
if (inPeriod) nextStart = addDays(curRec.start, cl);
else { var s = baseStart; while (s < today) s = addDays(s, cl); nextStart = s; }
}
var stats = cycleStats();
var sigmaTxt = (stats.n >= 3 && stats.std >= 0.5) ? '（±' + Math.round(stats.std) + ' 天）' : '';
if (inPeriod) {
var dayOfPeriod = diffDays(curRec.start, today) + 1;
var end2 = curRec.end || addDays(curRec.start, cfg.periodLen - 1);
var remain = diffDays(today, end2) + 1;
return { phase: 'period', inPeriod: true, nextStart: nextStart, dayOfCycle: dayOfPeriod, ovulationDay: ovulationDay, cycleLen: cl, title: '经期第 ' + dayOfPeriod + ' 天', sub: '预计还剩 ' + Math.max(0, remain) + ' 天 · 注意保暖休息', sigma: sigmaTxt };
}
if (!baseStart) return { phase: 'unknown', inPeriod: false, nextStart: null, dayOfCycle: 0, ovulationDay: ovulationDay, cycleLen: cl, title: '暂无记录', sub: '点下方按钮标记本次经期开始', sigma: '' };
if (baseStart > today) return { phase: 'safe', inPeriod: false, nextStart: baseStart, dayOfCycle: 0, ovulationDay: ovulationDay, cycleLen: cl, title: '距下次经期约 ' + diffDays(today, baseStart) + ' 天' + sigmaTxt, sub: '已预记录未来经期开始', sigma: sigmaTxt };
var dayOfCycle = diffDays(baseStart, today) + 1;
if (dayOfCycle > cl + 1) return { phase: 'safe', delayed: true, inPeriod: false, nextStart: nextStart, dayOfCycle: dayOfCycle, ovulationDay: ovulationDay, cycleLen: cl, title: '经期已推迟 ' + (dayOfCycle - cl - 1) + ' 天', sub: '点下方按钮标记本次经期开始', sigma: sigmaTxt };
if (dayOfCycle >= ovulationDay - 5 && dayOfCycle <= ovulationDay + 1) {
var toOv = ovulationDay - dayOfCycle;
return { phase: 'fertile', inPeriod: false, nextStart: nextStart, dayOfCycle: dayOfCycle, ovulationDay: ovulationDay, cycleLen: cl, title: '排卵期 · 第 ' + dayOfCycle + ' 天', sub: toOv > 0 ? '距排卵约 ' + toOv + ' 天' : (toOv === 0 ? '今天约为排卵日' : '排卵约 ' + (-toOv) + ' 天前'), sigma: sigmaTxt };
}
var dNext = nextStart ? diffDays(today, nextStart) : -1;
return { phase: 'safe', inPeriod: false, nextStart: nextStart, dayOfCycle: dayOfCycle, ovulationDay: ovulationDay, cycleLen: cl, title: dNext === 0 ? '今天预计是经期开始日' + sigmaTxt : (nextStart ? '距下次经期约 ' + dNext + ' 天' + sigmaTxt : '周期第 ' + dayOfCycle + ' 天'), sub: '周期第 ' + dayOfCycle + ' 天', sigma: sigmaTxt };
}
function dayPhase(ds) {
recs = normalize(recs);
for (var i = 0; i < recs.length; i++) {
var r = recs[i];
var end = r.end || addDays(r.start, cfg.periodLen - 1);
if (ds >= r.start && ds <= end) return 'period';
}
var last = recs[recs.length - 1];
if (!last) return 'none';
var today = todayStr();
var cl = effCycleLen();
var ovu = cl - luteal();
var starts = [];
var s = last.start, guard = 0;
while (s <= addDays(today, cl * 3) && guard < 200) {
starts.push(s);
s = addDays(s, cl); guard++;
}
for (var j = 1; j < starts.length; j++) {
var pEnd = addDays(starts[j], cfg.periodLen - 1);
if (ds >= starts[j] && ds <= pEnd) return 'predict';
}
for (var k = 0; k < starts.length; k++) {
var ovStart = addDays(starts[k], ovu - 5 - 1);
var ovEnd = addDays(starts[k], ovu + 1 - 1);
if (ds >= ovStart && ds <= ovEnd) return 'fertile';
}
return 'none';
}
window.periodStatus = status;
window.periodDayPhase = dayPhase;
var PERIOD_WARM_PREFIX = (function () {
try {
var g = window.DEFAULT_CARD_DATA && window.DEFAULT_CARD_DATA.period;
if (Array.isArray(g)) {
for (var i = 0; i < g.length; i++) {
if (g[i] && g[i][0] === '温柔前缀' && Array.isArray(g[i][1]) && g[i][1].length) {
return g[i][1].slice();
}
}
}
} catch (e) {}
return ['乖，', '傻瓜，', '我在呢。', '嘘…', '宝贝，', '嗯，'];
})();
var WARM_SUFFIX = (function () {
try {
var g = window.DEFAULT_CARD_DATA && window.DEFAULT_CARD_DATA.period;
if (Array.isArray(g)) {
for (var i = 0; i < g.length; i++) {
if (g[i] && g[i][0] === '温柔动作' && Array.isArray(g[i][1]) && g[i][1].length) {
return g[i][1].slice();
}
}
}
} catch (e) {}
return [
'（把你往怀里带了带）', '（轻轻抵着你的额头）', '（握紧你的手）',
'（摸了摸你发顶）', '（语气柔下来）', '（把热牛奶推到你手边）'
];
})();
var warmRecent = { p: [], s: [] };
function warmPick(pool, hist) {
var avail = pool.filter(function (x) {
return !window.isDefaultCardOff || !window.isDefaultCardOff('period', x);
});
if (!avail.length) return '';
var fresh = avail.filter(function (x) { return warmRecent[hist].indexOf(x) < 0; });
var src = fresh.length ? fresh : avail;
var pick = src[Math.floor(Math.random() * src.length)];
warmRecent[hist].push(pick);
if (warmRecent[hist].length > 3) warmRecent[hist].shift();
return pick;
}
function warmPrefix() {
try { return warmPick(PERIOD_WARM_PREFIX, 'p'); } catch (e) {}
return '';
}
function warmSuffix() {
try { return warmPick(WARM_SUFFIX, 's'); } catch (e) {}
return '';
}
function warmJoin(a, b) {
if (!a) return b || '';
if (!b) return a;
if (/\s$/.test(a) || /^\s/.test(b)) return a + b;
return a + ' ' + b;
}
function warmText(text) {
if (typeof text !== 'string' || !text) return text;
try {
if (!status().inPeriod) return text;
var _dcfg = (window.defaultCardCfg && window.defaultCardCfg()) || {};
if (_dcfg.enabled === false) return text;
if (window.defaultCardUse && !window.defaultCardUse('chat')) return text;
var _warmP = 25;
try { if (window.dcfGet) _warmP = window.dcfGet('period'); } catch (e) {}
if (Math.random() * 100 >= _warmP) return text;
var p = warmPrefix();
var s = warmSuffix();
var r = Math.random();
if (r < 0.45) return warmJoin(p, text);
if (r < 0.8) return warmJoin(text, s);
var out = warmJoin(warmJoin(p, text), s);
return out || text;
} catch (e) { return text; }
}
window.periodWarmText = warmText;
function predictConfidence(ds) {
var stats = cycleStats();
if (stats.n < 3 || stats.std < 0.5) return 1;
recs = normalize(recs);
var last = recs[recs.length - 1];
if (!last) return 1;
var today = todayStr();
var cl = stats.median;
var sigma = stats.std;
var k = 0, start = last.start;
while (addDays(start, cl) <= ds && k < 200) { start = addDays(start, cl); k++; }
if (start < today) return 1;
var offset = diffDays(start, ds);
if (offset >= cfg.periodLen) return 0;
return Math.exp(-(offset * offset) / (2 * sigma * sigma));
}
var PHASE_ICO = {
period: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2C12 3.2 6 9.2 6 14.2a6 6 0 0 0 12 0c0-5-6-11-6-11z"/><path d="M12 16.4c0 0-2.3-1.4-2.3-2.9a1.25 1.25 0 0 1 2.3-.9 1.25 1.25 0 0 1 2.3.9c0 1.5-2.3 2.9-2.3 2.9z"/></svg>',
fertile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5S4.5 15.2 4.5 9.9A4.9 4.9 0 0112 7.1a4.9 4.9 0 017.5 2.8c0 5.3-7.5 10.6-7.5 10.6z"/></svg>',
safe: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
unknown: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2C12 3.2 6 9.2 6 14.2a6 6 0 0 0 12 0c0-5-6-11-6-11z"/><path d="M12 16.4c0 0-2.3-1.4-2.3-2.9a1.25 1.25 0 0 1 2.3-.9 1.25 1.25 0 0 1 2.3.9c0 1.5-2.3 2.9-2.3 2.9z"/></svg>'
};
function renderStatus() {
var st = status();
var card = document.getElementById('period-status-card');
if (card) {
var ring = card.querySelector('.period-countdown');
if (!ring) {
ring = document.createElement('div');
ring.className = 'period-countdown';
card.insertBefore(ring, card.firstChild);
}
var daysToNext = st.nextStart ? diffDays(todayStr(), st.nextStart) : null;
var progress = st.cycleLen && st.dayOfCycle ? Math.min(1, st.dayOfCycle / st.cycleLen) : 0;
var bigNum, bigSub;
if (st.inPeriod) { bigNum = st.dayOfCycle; bigSub = '经期第' + st.dayOfCycle + '天'; }
else if (daysToNext !== null && daysToNext >= 0) { bigNum = daysToNext === 0 ? '今日' : daysToNext; bigSub = daysToNext === 0 ? '预计开始' : '天后'; }
else { bigNum = '—'; bigSub = ''; }
var circ = 2 * Math.PI * 26;
var dash = circ * progress;
ring.innerHTML = '<div class="pd-ring-wrap">' +
'<svg viewBox="0 0 60 60" class="pd-ring">' +
'<circle cx="30" cy="30" r="26" fill="none" stroke="#eee" stroke-width="4"/>' +
'<circle cx="30" cy="30" r="26" fill="none" stroke="#e85a8f" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + dash.toFixed(1) + ' ' + circ.toFixed(1) + '" transform="rotate(-90 30 30)"/>' +
'</svg>' +
'<div class="pd-num">' + bigNum + '</div>' +
'</div>' +
'<div class="pd-sub">' + bigSub + '</div>';
}
var ico = document.getElementById('period-status-ico');
if (ico) { ico.innerHTML = PHASE_ICO[st.phase] || PHASE_ICO.unknown; ico.className = 'period-status-ico phase-' + st.phase; }
var t = document.getElementById('period-status-title');
if (t) t.textContent = st.title;
var s = document.getElementById('period-status-sub');
if (s) s.textContent = st.sub;
var head = document.querySelector('.period-status-head');
if (head) {
var badge = head.querySelector('.reg-badge');
var reg = regularity();
if (reg) {
if (!badge) { badge = document.createElement('span'); head.appendChild(badge); }
badge.className = 'reg-badge ' + reg.cls;
badge.textContent = reg.label;
} else if (badge) { badge.remove(); }
}
var bar = document.getElementById('period-phase-bar');
if (bar) {
var activeSeg = -1;
if (st.phase === 'period') activeSeg = 0;
else if (st.phase === 'fertile') activeSeg = 1;
var segs = ['经期', '排卵期'];
bar.innerHTML = segs.map(function (n, i) { return '<span class="seg seg-' + i + (i === activeSeg ? ' active' : '') + '">' + n + '</span>'; }).join('');
}
var ovuLine = document.getElementById('period-ovu-line');
if (!ovuLine) {
ovuLine = document.createElement('div');
ovuLine.id = 'period-ovu-line';
ovuLine.className = 'period-ovu-line';
if (bar && bar.parentNode) bar.parentNode.insertBefore(ovuLine, bar.nextSibling);
}
if (ovuLine) {
if (st.inPeriod || !st.dayOfCycle || !st.ovulationDay) {
ovuLine.hidden = true;
} else {
ovuLine.hidden = false;
var toOvu = st.ovulationDay - st.dayOfCycle;
if (toOvu > 0) ovuLine.textContent = '距排卵约 ' + toOvu + ' 天';
else if (toOvu === 0) ovuLine.textContent = '今天约为排卵日';
else ovuLine.textContent = '距下次排卵约 ' + (st.cycleLen - st.dayOfCycle + st.ovulationDay) + ' 天';
}
}
var pmsLine = document.getElementById('period-pms-line');
if (!pmsLine) {
pmsLine = document.createElement('div');
pmsLine.id = 'period-pms-line';
pmsLine.className = 'period-pms-line';
if (ovuLine && ovuLine.parentNode) ovuLine.parentNode.insertBefore(pmsLine, ovuLine.nextSibling);
else if (bar && bar.parentNode) bar.parentNode.insertBefore(pmsLine, bar.nextSibling);
}
if (pmsLine) {
var pms = pmsLevel();
if (!pms) { pmsLine.hidden = true; }
else {
pmsLine.hidden = false;
pmsLine.innerHTML = '<span class="pms-badge ' + pms.cls + '">' + pms.label + '</span>' +
(pms.tip ? '<span class="pms-tip">' + pms.tip + '</span>' : '');
}
}
var nextLine = document.getElementById('period-next-line');
if (!nextLine) {
nextLine = document.createElement('div');
nextLine.id = 'period-next-line';
nextLine.className = 'period-next-line';
if (pmsLine && pmsLine.parentNode) pmsLine.parentNode.insertBefore(nextLine, pmsLine.nextSibling);
else if (ovuLine && ovuLine.parentNode) ovuLine.parentNode.insertBefore(nextLine, ovuLine.nextSibling);
else if (bar && bar.parentNode) bar.parentNode.insertBefore(nextLine, bar.nextSibling);
}
var toNext = st.nextStart ? diffDays(todayStr(), st.nextStart) : 0;
if (!st.nextStart || toNext < 0) { nextLine.hidden = true; }
else {
nextLine.hidden = false;
nextLine.textContent = '下次经期预计 ' + mdLabel(st.nextStart) + ' ~ ' + mdLabel(addDays(st.nextStart, cfg.periodLen - 1)) + (st.sigma || '');
}
var startBtn = document.getElementById('period-mark-start');
var endBtn = document.getElementById('period-mark-end');
if (startBtn) startBtn.hidden = st.inPeriod;
if (endBtn) endBtn.hidden = !st.inPeriod;
}
var viewY = 0, viewM = -1;
function renderGrid() {
var grid = document.getElementById('period-grid');
if (!grid) return;
var legend = grid.parentNode.querySelector('.period-legend');
if (legend && !legend.querySelector('.lg-fertile')) {
var lf = document.createElement('span');
lf.className = 'lg lg-fertile';
lf.textContent = '排卵期';
legend.appendChild(lf);
}
var now = new Date();
if (viewM < 0) { viewY = now.getFullYear(); viewM = now.getMonth(); }
var y = viewY, m = viewM;
var monthEl = document.getElementById('period-month-txt');
if (monthEl) monthEl.textContent = y + ' 年 ' + (m + 1) + ' 月';
var first = new Date(y, m, 1);
var days = new Date(y, m + 1, 0).getDate();
var startWd = first.getDay();
var wds = ['日', '一', '二', '三', '四', '五', '六'];
var html = wds.map(function (w) { return '<span class="pc-wd">' + w + '</span>'; }).join('');
var today = todayStr();
var stats = cycleStats();
var hasBand = stats.n >= 3 && stats.std >= 0.5;
var tail = (7 - ((startWd + days) % 7)) % 7;
for (var d = 1 - startWd; d <= days + tail; d++) {
var dt = new Date(y, m, d);
var ds = dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate());
var out = d < 1 || d > days;
var ph = dayPhase(ds);
var isToday = ds === today;
var cls = 'pc-cell ph-' + ph + (isToday ? ' today' : '') + (out ? ' pc-out' : '');
var style = '';
if (ph === 'predict' && hasBand) {
var conf = predictConfidence(ds);
cls += ' band';
style = ' style="--conf:' + conf.toFixed(2) + '"';
}
var dayInfo = daily[ds];
var mark = '';
if (dayInfo) {
if (dayInfo.flow) { cls += ' pc-flow-' + dayInfo.flow; mark += '<i class="dm-flow f-' + dayInfo.flow + '"></i>'; }
if (dayInfo.symptoms && dayInfo.symptoms.length) mark += '<i class="dm-sym"></i>';
if (dayInfo.note) mark += '<i class="dm-note"></i>';
}
html += '<span class="' + cls + '"' + style + ' data-date="' + ds + '">' + dt.getDate() + mark + '</span>';
}
grid.innerHTML = html;
}
function renderHistory() {
var el = document.getElementById('period-history');
if (!el) return;
recs = normalize(recs);
if (!recs.length) { el.innerHTML = ((window.mochiDataPending && window.mochiDataPending()) ? window.mochiLoadingHtml('经期记录') : '<div class="period-empty">还没有记录，标记本次经期开始后会显示在这里</div>'); return; }
var arr = recs.slice().reverse();
var html = '';
arr.forEach(function (r, i) {
var end = r.end || addDays(r.start, cfg.periodLen - 1);
var len = diffDays(r.start, end) + 1;
var next = arr[i - 1];
var cycleTxt = next ? ' · 周期 ' + diffDays(r.start, next.start) + ' 天' : '';
var endTxt = r.end ? r.end : '进行中';
html += '<div class="period-hist-row"><span class="ph-date">' + r.start + ' ~ ' + endTxt + '</span><span class="ph-meta">持续 ' + len + ' 天' + cycleTxt + '</span><button class="ph-del" data-id="' + r.id + '" title="删除"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2M19 6l-1 14a1 1 0 01-1 1H7a1 1 0 01-1-1L5 6"/></svg></button></div>';
});
el.innerHTML = html;
}
var SYMPTOMS = [
{ k: 'cramp', label: '痛经' }, { k: 'headache', label: '头痛' }, { k: 'backache', label: '腰酸' },
{ k: 'breast', label: '乳房胀' }, { k: 'acne', label: '痤疮' }, { k: 'fatigue', label: '疲劳' },
{ k: 'insomnia', label: '失眠' }, { k: 'moodlow', label: '情绪低落' }, { k: 'irritable', label: '易怒' },
{ k: 'appetite', label: '食欲增加' }, { k: 'ovulation', label: '排卵症状' }
];
var FLOWS = [
{ k: 'spot', label: '点滴' }, { k: 'light', label: '轻' }, { k: 'medium', label: '中' }, { k: 'heavy', label: '重' }
];
var MOODS = [
{ k: 1, label: '很差' }, { k: 2, label: '低落' }, { k: 3, label: '一般' }, { k: 4, label: '不错' }, { k: 5, label: '很好' }
];
var SYM_MAP = {}; SYMPTOMS.forEach(function (s) { SYM_MAP[s.k] = s.label; });
function renderStats() {
var scroll = document.querySelector('#page-period .period-scroll');
if (!scroll) return;
var old = document.getElementById('period-stats-card');
if (old) old.remove();
var card = document.createElement('div');
card.className = 'period-card glass';
card.id = 'period-stats-card';
var freq = {};
for (var ds in daily) {
var info = daily[ds];
if (info && info.symptoms) info.symptoms.forEach(function (s) { freq[s] = (freq[s] || 0) + 1; });
}
var sorted = Object.keys(freq).map(function (k) { return { k: k, n: freq[k] }; }).sort(function (a, b) { return b.n - a.n; });
var symHtml = '';
if (sorted.length) {
var max = sorted[0].n;
var top3 = sorted.slice(0, 3).map(function (x) { return SYM_MAP[x.k] || x.k; }).join('、');
symHtml = '<div class="ps-title">常见症状 · TOP3：' + top3 + '</div><div class="ps-bars">';
sorted.slice(0, 8).forEach(function (x) {
var pct = Math.round(x.n / max * 100);
symHtml += '<div class="ps-bar"><span class="ps-name">' + (SYM_MAP[x.k] || x.k) + '</span><span class="ps-track"><span class="ps-fill" style="width:' + pct + '%"></span></span><span class="ps-num">' + x.n + '</span></div>';
});
symHtml += '</div>';
} else {
symHtml = '<div class="ps-empty">暂无症状记录（点日格可录入）</div>';
}
var stats = cycleStats();
var trendHtml = '';
if (stats.diffs.length >= 2) {
var diffs = stats.diffs.slice(-12);
var minV = Math.min.apply(null, diffs), maxV = Math.max.apply(null, diffs);
var mean = stats.mean;
var pad = 2;
var lo = Math.min(minV, mean) - pad, hi = Math.max(maxV, mean) + pad;
if (hi <= lo) hi = lo + 1;
var W = 280, H = 90, pl = 26, pr = 10, pt = 8, pb = 16;
var xStep = (W - pl - pr) / Math.max(1, diffs.length - 1);
var yOf = function (v) { return pt + (H - pt - pb) * (1 - (v - lo) / (hi - lo)); };
var pts = diffs.map(function (v, i) { return (pl + i * xStep).toFixed(1) + ',' + yOf(v).toFixed(1); });
var meanY = yOf(mean);
function fN(v) { return String(Number(v.toFixed(1))); }
trendHtml = '<div class="ps-title">周期长度趋势（近 ' + diffs.length + ' 次）</div>' +
'<div class="ps-trend-cap">— — 均值 ' + mean.toFixed(1) + ' 天 · 区间 ' + fN(minV) + '～' + fN(maxV) + ' 天</div>' +
'<svg viewBox="0 0 ' + W + ' ' + H + '" class="ps-trend" preserveAspectRatio="xMidYMid meet">' +
'<text x="' + (pl - 4) + '" y="' + (pt + 4).toFixed(1) + '" fill="#aaa" font-size="8" text-anchor="end">' + fN(hi) + '</text>' +
'<text x="' + (pl - 4) + '" y="' + (H - pb + 3).toFixed(1) + '" fill="#aaa" font-size="8" text-anchor="end">' + fN(lo) + '</text>' +
'<line x1="' + pl + '" y1="' + meanY.toFixed(1) + '" x2="' + (W - pr) + '" y2="' + meanY.toFixed(1) + '" stroke="#f5a623" stroke-dasharray="3 3" stroke-width="1"/>' +
'<polyline points="' + pts.join(' ') + '" fill="none" stroke="#e85a8f" stroke-width="2"/>' +
diffs.map(function (v, i) { return '<circle cx="' + (pl + i * xStep).toFixed(1) + '" cy="' + yOf(v).toFixed(1) + '" r="2.5" fill="#e85a8f"/>'; }).join('') +
'</svg>';
}
var phaseHtml = '';
if (sorted.length) {
recs = normalize(recs);
var symPhase = {};
for (var ds2 in daily) {
var info2 = daily[ds2];
if (!info2 || !info2.symptoms) continue;
var start2 = null;
for (var ri = 0; ri < recs.length; ri++) {
if (recs[ri].start <= ds2) start2 = recs[ri].start;
else break;
}
if (!start2) continue;
var doc2 = diffDays(start2, ds2) + 1;
if (doc2 > effCycleLen()) continue;
info2.symptoms.forEach(function (s) {
symPhase[s] = symPhase[s] || {};
symPhase[s][doc2] = (symPhase[s][doc2] || 0) + 1;
});
}
var top3syms = sorted.slice(0, 3);
var phaseRows = '';
top3syms.forEach(function (x) {
var dist = symPhase[x.k] || {};
var days = Object.keys(dist).map(Number).sort(function (a, b) { return a - b; });
if (!days.length) return;
var maxN = Math.max.apply(null, days.map(function (d) { return dist[d]; }));
phaseRows += '<div class="ps-phase-row"><span class="ps-phase-name">' + (SYM_MAP[x.k] || x.k) + '</span><span class="ps-phase-bars">';
days.forEach(function (d) {
var pct = Math.round(dist[d] / maxN * 100);
phaseRows += '<span class="ps-phase-bar" style="height:' + pct + '%" title="第' + d + '天 ' + dist[d] + '次"><i>' + d + '</i></span>';
});
phaseRows += '</span></div>';
});
if (phaseRows) phaseHtml = '<div class="ps-title">症状↔周期天分布</div><div class="ps-phase">' + phaseRows + '</div>';
}
card.innerHTML = '<div class="period-card-title">统计<button class="period-report-btn">月度报告</button></div>' +
'<div class="ps-insight">' + periodInsight() + '</div>' + symHtml + trendHtml + phaseHtml;
var reportBtn = card.querySelector('.period-report-btn');
if (reportBtn) reportBtn.addEventListener('click', openReportPop);
var histCardEl = scroll.querySelector('#period-history');
if (histCardEl) histCardEl = histCardEl.closest('.period-card');
if (histCardEl && histCardEl.nextSibling) histCardEl.parentNode.insertBefore(card, histCardEl.nextSibling);
else scroll.appendChild(card);
}
var PERIOD_TIPS = {
period: [
{ main: '经期注意保暖，少碰冷饮凉食，小腹可以用暖水袋热敷。', mochi: '暖好自己，比什么都重要。' },
{ main: '喝点温红糖姜茶，多吃含铁的红枣、瘦肉，别让手脚发凉。', mochi: '我记得你说过手凉。' },
{ main: '经期激素波动容易累，想发脾气就发，我在呢。', mochi: '不用撑着，哭一场也没关系。' }
],
follicular: [
{ main: '经期结束后适当活动，散步或拉伸，帮身体找回节奏。', mochi: '我陪你走那段路。' },
{ main: '补充蛋白质和膳食纤维，休息充足，精力会慢慢回来。', mochi: '你恢复的样子最好看。' }
],
ovulatory: [
{ main: '排卵期代谢加快，多吃深色蔬菜和豆类，补充叶酸。', mochi: '好好吃饭，我才放心。' },
{ main: '这个阶段睡眠质量很重要，尽量别熬夜。', mochi: '别熬了，睡吧，我守着你。' }
],
luteal: [
{ main: '经前期容易烦躁或低落，这是正常的，给自己多点耐心。', mochi: '靠近一点，我抱抱你。' },
{ main: '经前期少吃盐、多喝水，能缓解水肿和胀气。', mochi: '我给你留了温水。' }
],
unknown: [
{ main: '连续记录几次经期后，我可以帮你预测周期和排卵窗口。', mochi: '从今天开始记一点点，好吗？' }
]
};
function tipsPool(st) {
if (st.inPeriod) return PERIOD_TIPS.period;
if (st.phase === 'fertile') return PERIOD_TIPS.ovulatory;
if (!st.dayOfCycle) return PERIOD_TIPS.unknown;
if (st.ovulationDay && st.dayOfCycle > st.ovulationDay) return PERIOD_TIPS.luteal;
if (st.ovulationDay && st.dayOfCycle < st.ovulationDay) return PERIOD_TIPS.follicular;
return PERIOD_TIPS.unknown;
}
function dayOfYear() {
var n = new Date();
return Math.floor((n - new Date(n.getFullYear(), 0, 0)) / 86400000);
}
function renderTips() {
var scroll = document.querySelector('#page-period .period-scroll');
if (!scroll) return;
var old = document.getElementById('period-tips-card');
if (old) old.remove();
var st = status();
var pool = tipsPool(st);
var tip = pool[dayOfYear() % pool.length];
var card = document.createElement('div');
card.className = 'period-card glass';
card.id = 'period-tips-card';
card.innerHTML = '<div class="period-card-title">健康小贴士</div>' +
'<div class="pt-main">' + tip.main + '</div>' +
'<div class="pt-mochi">梦角 · ' + tip.mochi + '</div>';
var statsCard = document.getElementById('period-stats-card');
if (statsCard && statsCard.nextSibling) statsCard.parentNode.insertBefore(card, statsCard.nextSibling);
else scroll.appendChild(card);
}
var REMEDY_MAP = {
cramp: { title: '痛经', main: '热敷小腹、喝温红糖姜茶，尝试侧卧蜷缩能减轻张力。', mochi: '疼得厉害就告诉我，别自己扛。' },
headache: { title: '头痛', main: '到安静处遮光休息一会，轻按太阳穴，暂别浓茶咖啡。', mochi: '闭会儿眼，我在这儿。' },
backache: { title: '腰酸', main: '热敷腰后、别久坐久站，做几下轻柔伸展。', mochi: '坐久了就站起来动动。' },
breast: { title: '乳房胀', main: '穿宽松内衣、少点咖啡因、温敷能缓解胀感。', mochi: '这几天都顺着你。' },
acne: { title: '痤疮', main: '温和洁面、少甜食油腻，别再用手挤。', mochi: '别挤它，我心疼。' },
fatigue: { title: '疲劳', main: '早点睡或午后小憩片刻，别逞强硬撑。', mochi: '歇一歇，好不好。' },
insomnia: { title: '失眠', main: '睡前一小时放下手机、泡脚放松，忌浓茶咖啡。', mochi: '睡不着就想想我，聊会天。' },
moodlow: { title: '情绪低落', main: '晒晒太阳、找人说说，允许自己慢半拍。', mochi: '我陪着你。' },
irritable: { title: '易怒', main: '深呼吸几次，给自己一个出口，别急着回应。', mochi: '愣一下，嗯？' },
appetite: { title: '食欲增加', main: '备点健康零嘴，正餐规律些，别苛责自己。', mochi: '想吃就吃，别自责。' },
ovulation: { title: '排卵症状', main: '轻微腹痛坠胀正常，多喝温水多休息。', mochi: '这几天我都记着。' }
};
var SYM_CARE_LINES = {
cramp: ['看到你记了痛经。热水袋焐一焐小腹，我陪你窝一会儿。', '肚子疼就说一声，别硬撑着陪我聊。'],
headache: ['你说头疼——去躺一会吧，手机放着我盯着。', '头疼的话少看点屏幕，我在呢，不吵你。'],
backache: ['腰酸就别久坐了，起来靠墙站一会儿，我数着时间。', '记了腰酸呀，晚上早点躺平，隔空给你揉揉。'],
breast: ['胸胀的话穿宽松点，这几天我说话都轻一点。', '记下胸胀了，咖啡先停两天好不好。'],
acne: ['冒痘而已，你照样好看。别用手挤，好吗。', '看到你记了痘痘——是最近熬夜了吗，早点睡。'],
fatigue: ['累了就早点休息，聊天明天也来得及。', '你记了疲劳，今天什么都别干，歇着，我来惦记你。'],
insomnia: ['又睡不着？那我陪你聊到你想睡。', '记了失眠呀——放下手机想想我，就困了。'],
moodlow: ['看到你情绪不高。不用打起精神回我，我一直都在。', '情绪低的时候就说说，说不出口就发个句号，我懂。'],
irritable: ['最近容易烦是吧，冲我发火也行，我接得住。', '记了易怒——那今天我少废话，你想聊的时候我在。'],
appetite: ['想吃就吃，别自责，你开心最重要。', '记了食欲好，那想吃什么告诉我，我记着。'],
ovulation: ['排卵期有点坠胀是正常的，多喝温水，我记着这几天。', '记了排卵症状——肚子不舒服就慢一点，别急。']
};
function pickSymCareLine(key) {
var pool = SYM_CARE_LINES[key];
if (!pool || !pool.length) return '';
return pool[Math.floor(Math.random() * pool.length)];
}
function renderRemedies() {
var scroll = document.querySelector('#page-period .period-scroll');
if (!scroll) return;
var olds = scroll.querySelectorAll('#period-card, #period-remedy-card');
for (var oi = 0; oi < olds.length; oi++) olds[oi].remove();
var latest = daily[todayStr()];
var ds = todayStr();
if (!latest || !latest.symptoms || !latest.symptoms.length) {
var keys = Object.keys(daily);
for (var i = keys.length - 1; i >= 0; i--) {
var info = daily[keys[i]];
if (info && info.symptoms && info.symptoms.length) { ds = keys[i]; latest = info; break; }
}
}
if (!latest) {
var card = document.createElement('div');
card.className = 'period-card glass';
card.id = 'period-remedy-card';
card.innerHTML = '<div class="period-card-title">症状缓解建议</div>' +
'<div class="pr-empty">记录症状后，这里会给针对性缓解建议。</div>';
var stats = document.getElementById('period-stats-card');
if (stats && stats.nextSibling) stats.parentNode.insertBefore(card, stats.nextSibling);
else scroll.appendChild(card);
return;
}
var html = '';
latest.symptoms.forEach(function (k) {
var r = REMEDY_MAP[k];
if (!r) return;
html += '<div class="pr-row"><span class="pr-sym">' + r.title + '</span><span class="pr-main">' + r.main + '</span><span class="pr-mochi">梦角 · ' + r.mochi + '</span></div>';
});
if (!html) return;
var card = document.createElement('div');
card.className = 'period-card glass';
card.id = 'period-remedy-card';
card.innerHTML = '<div class="period-card-title"><span>症状缓解建议</span>' +
'<button class="pc-del" data-ds="' + ds + '" title="删除这条症状记录"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2M19 6l-1 14a1 1 0 01-1 1H7a1 1 0 01-1-1L5 6"/></svg></button></div>' + html;
var delBtn = card.querySelector('.pc-del');
if (delBtn) delBtn.addEventListener('click', function () {
var rec = daily[delBtn.getAttribute('data-ds')];
if (rec) rec.symptoms = [];
saveDaily(daily);
render();
toast('已删除症状记录');
});
var stats = document.getElementById('period-stats-card');
if (stats && stats.nextSibling) stats.parentNode.insertBefore(card, stats.nextSibling);
else scroll.appendChild(card);
}
function periodInsight() {
var st = cycleStats();
if (st.n < 2) return '继续记录几次经期后，这里会有周期洞察。';
var mean = st.mean, med = st.median, n = st.diffs.length;
var txt = '近 ' + n + ' 次周期平均 ' + (mean.toFixed(0)) + ' 天 · 中位 ' + med + ' 天';
var lens = [];
recs = normalize(recs);
for (var i = 0; i < recs.length; i++) {
var r = recs[i];
lens.push(diffDays(r.start, r.end || addDays(r.start, cfg.periodLen - 1)) + 1);
}
if (lens.length) txt += ' · 经期平均 ' + (lens.reduce(function (a, b) { return a + b; }, 0) / lens.length).toFixed(1) + ' 天';
var ds = st.diffs;
if (ds.length >= 4) {
var rec3 = ds.slice(-3).reduce(function (a, b) { return a + b; }, 0) / 3;
var earlyArr = ds.slice(0, -3);
var early = earlyArr.reduce(function (a, b) { return a + b; }, 0) / earlyArr.length;
var delta = rec3 - early;
var trend = Math.abs(delta) < 1 ? '周期稳定' : (delta > 0 ? '周期较前期延长 ' + delta.toFixed(1) + ' 天' : '周期较前期缩短 ' + Math.abs(delta).toFixed(1) + ' 天');
txt += ' · ' + trend;
}
var reg = regularity();
if (reg) txt += ' · ' + reg.label;
return txt;
}
function render() { try { renderStatus(); } catch (e) {} try { renderGrid(); } catch (e) {} try { renderHistory(); } catch (e) {} try { renderStats(); } catch (e) {} try { renderTips(); } catch (e) {} try { renderRemedies(); } catch (e) {} try { renderDeskWidget(); } catch (e) {} }
function markStart() {
recs = normalize(recs);
var today = todayStr();
for (var i = 0; i < recs.length; i++) {
var r = recs[i];
var end = r.end || addDays(r.start, cfg.periodLen - 1);
if (today >= r.start && today <= end) { toast('当前已在经期中'); return; }
}
recs.push({ id: newId(), start: today, end: null });
recs = normalize(recs);
saveRecs(recs);
toast('已记录经期开始');
render();
checkNotify();
}
function markEnd() {
recs = normalize(recs);
var today = todayStr();
var found = null;
recs.forEach(function (r) { if (!r.end && r.start <= today) found = r; });
if (!found) { toast('没有进行中的经期记录'); return; }
found.end = today;
recs = normalize(recs);
saveRecs(recs);
toast('已记录经期结束');
render();
}
function toggleDay(ds) {
recs = normalize(recs);
for (var i = 0; i < recs.length; i++) {
var r = recs[i];
var end = r.end || addDays(r.start, cfg.periodLen - 1);
if (ds >= r.start && ds <= end) {
if (ds === r.start && ds === end) {
recs = recs.filter(function (x) { return x !== r; });
} else if (ds === r.start) {
r.start = addDays(r.start, 1);
} else if (ds === end) {
r.end = addDays(ds, -1);
} else {
recs = recs.filter(function (x) { return x !== r; });
recs.push({ id: newId(), start: r.start, end: addDays(ds, -1) });
recs.push({ id: newId(), start: addDays(ds, 1), end: r.end });
}
recs = normalize(recs);
saveRecs(recs);
render();
return;
}
}
recs.push({ id: newId(), start: ds, end: ds });
recs = normalize(recs);
saveRecs(recs);
render();
}
function markSpanStart(ds) {
var len = Math.max(1, cfg.periodLen || 1);
recs = normalize(recs.concat([{ id: newId(), start: ds, end: addDays(ds, len - 1) }]));
saveRecs(recs);
render();
}
function unmarkDay(ds) {
recs = normalize(recs);
var hit = null;
for (var i = 0; i < recs.length; i++) { if (recs[i].start === ds) { hit = recs[i]; break; } }
if (!hit) { toggleDay(ds); return; }
recs = recs.filter(function (x) { return x !== hit; });
saveRecs(recs);
render();
}
function delRec(id) {
recs = recs.filter(function (r) { return String(r.id) !== String(id); });
saveRecs(recs);
toast('已删除');
render();
}
function toast(msg) {
var t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg; t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer); t._timer = setTimeout(function () { t.className = 'cc-toast'; }, 2000);
}
function appendPop(pop) {
var host = document.querySelector('.phone');
(host || document.body).appendChild(pop);
}
function readInpVal(el) {
if (!el) return '';
var v;
try { v = el.value; } catch (e) {}
if (v !== undefined && v !== null && String(v).trim()) return String(v);
try {
var box = el.__ceBox || (el.parentNode && el.parentNode.querySelector('.ce-box[data-for="' + (el.id || '') + '"]'));
if (box) return (box.innerText !== undefined ? box.innerText : box.textContent) || '';
} catch (e) {}
return v === undefined || v === null ? '' : String(v);
}
function openDayPop(ds) {
var existing = document.getElementById('period-day-pop');
if (existing) existing.remove();
var info = daily[ds] || {};
var pop = document.createElement('div');
pop.id = 'period-day-pop';
pop.className = 'period-day-pop';
var flowHtml = FLOWS.map(function (f) {
return '<button class="dp-flow' + (info.flow === f.k ? ' on' : '') + '" data-flow="' + f.k + '">' + f.label + '</button>';
}).join('');
var isPeriodNow = dayPhase(ds) === 'period';
function perLabel(on) { return on ? '已标记为生理期（点此取消）' : '这天起记为生理期（' + cfg.periodLen + ' 天）'; }
var symHtml = SYMPTOMS.map(function (s) {
var on = info.symptoms && info.symptoms.indexOf(s.k) >= 0;
return '<button class="dp-sym' + (on ? ' on' : '') + '" data-sym="' + s.k + '">' + s.label + '</button>';
}).join('');
var moodHtml = MOODS.map(function (m) {
return '<button class="dp-mood' + (info.mood === m.k ? ' on' : '') + '" data-mood="' + m.k + '">' + m.label + '</button>';
}).join('');
pop.innerHTML =
'<div class="dp-mask"></div>' +
'<div class="dp-sheet">' +
'<div class="dp-head"><span class="dp-date">' + ds + '</span><button class="dp-close" aria-label="关闭">×</button></div>' +
'<div class="dp-section"><div class="dp-label">生理期</div><button class="dp-sym dp-period' + (isPeriodNow ? ' on' : '') + '">' + perLabel(isPeriodNow) + '</button></div>' +
'<div class="dp-section"><div class="dp-label">经量</div><div class="dp-flow-row">' + flowHtml + '</div></div>' +
'<div class="dp-section"><div class="dp-label">症状</div><div class="dp-sym-grid">' + symHtml + '</div></div>' +
'<div class="dp-section"><div class="dp-label">基础体温（℃）</div><input class="dp-temp" type="number" step="0.1" min="35" max="38" value="' + (info.temp || '') + '" placeholder="36.5"/></div>' +
'<div class="dp-section"><div class="dp-label">情绪</div><div class="dp-mood-row">' + moodHtml + '</div></div>' +
'<div class="dp-section"><div class="dp-label">备注</div><textarea class="dp-note" placeholder="今天的感觉…">' + (info.note || '') + '</textarea></div>' +
'<div class="dp-actions"><button class="dp-del">删除</button><button class="dp-save period-btn primary">保存</button></div>' +
'</div>';
appendPop(pop);
document.body.classList.add('scroll-lock');
pop.querySelector('.dp-mask').addEventListener('click', closeDayPop);
pop.querySelector('.dp-close').addEventListener('click', closeDayPop);
pop.querySelectorAll('.dp-flow').forEach(function (b) {
b.addEventListener('click', function () {
pop.querySelectorAll('.dp-flow').forEach(function (x) { x.classList.remove('on'); });
b.classList.add('on');
});
});
pop.querySelectorAll('.dp-sym[data-sym]').forEach(function (b) {
b.addEventListener('click', function () { b.classList.toggle('on'); });
});
var perBtn = pop.querySelector('.dp-period');
if (perBtn) perBtn.addEventListener('click', function () {
perBtn.textContent = perLabel(perBtn.classList.toggle('on'));
});
pop.querySelectorAll('.dp-mood').forEach(function (b) {
b.addEventListener('click', function () {
pop.querySelectorAll('.dp-mood').forEach(function (x) { x.classList.remove('on'); });
b.classList.add('on');
});
});
pop.querySelector('.dp-save').addEventListener('click', function () {
var flowBtn = pop.querySelector('.dp-flow.on');
var moodBtn = pop.querySelector('.dp-mood.on');
var syms = [];
pop.querySelectorAll('.dp-sym.on[data-sym]').forEach(function (b) { syms.push(b.getAttribute('data-sym')); });
var temp = parseFloat(readInpVal(pop.querySelector('input.dp-temp')));
var mood = moodBtn ? parseInt(moodBtn.getAttribute('data-mood'), 10) : 0;
var note = readInpVal(pop.querySelector('textarea.dp-note')).trim();
var obj = {};
if (flowBtn) obj.flow = flowBtn.getAttribute('data-flow');
if (syms.length) obj.symptoms = syms;
if (!isNaN(temp) && temp >= 35 && temp <= 38) obj.temp = temp;
if (mood && mood !== 3) obj.mood = mood;
if (note) obj.note = note;
if (Object.keys(obj).length) daily[ds] = obj; else delete daily[ds];
saveDaily(daily);
if (syms.length) { try { checkCare(); } catch (e) {} }
if (perBtn) {
var wantPeriod = perBtn.classList.contains('on');
if (wantPeriod && dayPhase(ds) !== 'period') markSpanStart(ds);
else if (!wantPeriod && dayPhase(ds) === 'period') unmarkDay(ds);
}
closeDayPop();
render();
toast('已保存');
});
pop.querySelector('.dp-del').addEventListener('click', function () {
delete daily[ds];
saveDaily(daily);
closeDayPop();
render();
toast('已删除');
});
}
function closeDayPop() {
var pop = document.getElementById('period-day-pop');
if (pop) pop.remove();
document.body.classList.remove('scroll-lock');
}
function notifyAssist(title, body) {
try {
if (!('Notification' in window) || Notification.permission !== 'granted') return;
if (navigator.serviceWorker && navigator.serviceWorker.controller) {
navigator.serviceWorker.ready.then(function (reg) {
try { reg.showNotification(title, { body: body, tag: 'period-' + Date.now() }); }
catch (e) { try { new Notification(title, { body: body }); } catch (e2) {} }
});
} else {
try { new Notification(title, { body: body }); } catch (e) {}
}
} catch (e) {}
}
function checkNotify() {
if (!notifyCfg.enabled) return;
if (!('Notification' in window) || Notification.permission !== 'granted') return;
var nowH = new Date().getHours();
if (nowH >= 23 || nowH < 6) return;
var dueH = Math.max(6, Math.min(22, typeof notifyCfg.hour === 'number' ? notifyCfg.hour : 9));
if (nowH < dueH) return;
var st = status();
var today = todayStr();
var tier = predictTier();
notifyCfg.fired = notifyCfg.fired || {};
var fired = false;
function said(c) { return !!notifyCfg.fired[today + '_said_' + c]; }
function markSaid(c) { notifyCfg.fired[today + '_said_' + c] = 1; }
if (st.nextStart && !st.inPeriod && !st.delayed && advHit(diffDays(today, st.nextStart), tier, true)) {
var d = diffDays(today, st.nextStart);
if (!said('adv' + d)) {
var txt = d === 0 ? '今天预计是经期开始日' : '距下次经期约 ' + d + ' 天';
notifyAssist('经期提醒', txt + ' · 注意保暖、备好用品');
markSaid('adv' + d);
fired = true;
}
}
if (st.inPeriod && !said('inPeriod')) {
notifyAssist('经期提醒', '经期第 ' + st.dayOfCycle + ' 天 · 注意保暖休息');
markSaid('inPeriod');
fired = true;
}
if (st.phase === 'safe' && /推迟/.test(st.title)) {
var m = st.title.match(/推迟 (\d+) 天/);
var delayDays = m ? parseInt(m[1], 10) : 0;
var dTitle = '经期延迟提醒', dTxt = '', dCtx = '';
if (tier === 'free') {
if (delayDays >= 10) { dTitle = '经期提醒'; dCtx = 'delayIrregular'; dTxt = '距上次经期已经 ' + st.dayOfCycle + ' 天，周期一向随性，长时间没来建议关注一下身体'; }
} else if (delayDays >= 10) {
dCtx = 'delayDeep'; dTxt = '经期已推迟 ' + delayDays + ' 天，你一向规律，这种情况别拖着，建议去看看医生';
} else if (delayDays >= 5) {
dCtx = 'delay'; dTxt = '经期已推迟 ' + delayDays + ' 天，如持续异常建议关注';
}
if (dTxt && !said(dCtx)) {
notifyAssist(dTitle, dTxt);
markSaid(dCtx);
fired = true;
}
}
var cut = addDays(today, -30);
Object.keys(notifyCfg.fired).forEach(function (k) { if (k < cut) delete notifyCfg.fired[k]; });
if (fired) saveNotify(notifyCfg);
}
function pickWarnLine(ctx, tier) {
var name, fb;
if (ctx.indexOf('adv') === 0) {
if (tier === 'free') { name = '经前预警·不规律'; fb = PERIOD_PREWARN_FREE_FALLBACK; }
else { name = '经前预警'; fb = PERIOD_PREWARN_FALLBACK; }
} else if (ctx === 'delayDeep') { name = '经期推迟·关注'; fb = PERIOD_DELAY_DEEP_FALLBACK; }
else if (ctx === 'delayIrregular') { name = '经期推迟·不规律'; fb = PERIOD_DELAY_FREE_FALLBACK; }
else { name = '经期推迟'; fb = PERIOD_DELAY_FALLBACK; }
var pool = cardGroupLines(name, fb).filter(function (l) { return l && !careLineBlocked(l); });
if (!pool.length) return '';
return pool[Math.floor(Math.random() * pool.length)];
}
function pickCareLine() {
var lines = loadCareLines().filter(function (l) { return l && !careLineBlocked(l); });
if (!lines.length) lines = PERIOD_CARE_LINES.filter(function (l) { return l && !careLineBlocked(l); });
if (Math.random() * 100 < 80) {
return lines[Math.floor(Math.random() * lines.length)];
}
var pool = window.MOCHI_TA_ASK_CARE;
if (pool && pool.length) {
var usable = pool.filter(function (q) { return q.enabled !== false; });
if (!usable.length) usable = pool;
return usable[Math.floor(Math.random() * usable.length)].text;
}
return lines[Math.floor(Math.random() * lines.length)];
}
function predictTier() {
var s = cycleStats();
if (s.n >= 3 && s.cv < 0.2) return 'rule';
return 'free';
}
function advHit(d, tier, withToday) {
var advs = (notifyCfg.advanceDays || []).filter(function (x) { return x >= 0 && (withToday === false ? x >= 1 : true); }).sort(function (a, b) { return a - b; });
if (!advs.length || advs.indexOf(d) < 0) return false;
return tier === 'free' ? d === advs[0] : true;
}
function checkCare() {
if (!notifyCfg.careEnabled) return;
if (!window.chatAddIn) return;
var _h = new Date().getHours();
if (_h >= 23 || _h < 6) return; // #559 深夜静默（23:00–06:00 不发、不写 fired）
try { if (Math.random() * 100 >= (window.dcfGet ? window.dcfGet('care') : 100)) return; } catch (e) {}
var st = status();
var today = todayStr();
var tier = predictTier();
var shouldCare = false, ctx = '', kind = '';
var symKey = '';
for (var symOff = 0; symOff <= 3 && !shouldCare; symOff++) {
var symInfo = daily[addDays(today, -symOff)];
if (symInfo && symInfo.symptoms && symInfo.symptoms.length) {
symKey = symInfo.symptoms[Math.floor(Math.random() * symInfo.symptoms.length)];
shouldCare = true; ctx = 'sym'; kind = 'sym';
}
}
if (!shouldCare && st.inPeriod) { shouldCare = true; ctx = 'inPeriod'; kind = 'in'; }
else if (!shouldCare && st.nextStart && !st.delayed) {
var d = diffDays(today, st.nextStart);
if (advHit(d, tier, false)) { shouldCare = true; ctx = 'adv' + d; kind = 'adv'; }
}
var delayDays = 0;
if (!shouldCare && st.phase === 'safe' && /推迟/.test(st.title)) {
var m = st.title.match(/推迟 (\d+) 天/);
delayDays = m ? parseInt(m[1], 10) : 0;
if (tier === 'rule' && delayDays >= 5) { shouldCare = true; ctx = delayDays >= 10 ? 'delayDeep' : 'delay'; kind = 'delay'; }
else if (tier === 'free' && delayDays >= 10) { shouldCare = true; ctx = 'delayIrregular'; kind = 'delayIrr'; }
}
if (!shouldCare) return;
notifyCfg.fired = notifyCfg.fired || {};
var careKey = today + '_said_' + ctx;
if (notifyCfg.fired[careKey]) return;
var baseProb = 75;
if (kind === 'sym') baseProb = 85;
else if (st.inPeriod) {
var doc = st.dayOfCycle || 1;
if (doc <= 2) baseProb = 90;
else if (doc <= 4) baseProb = 70;
else baseProb = 55;
}
if (Math.random() * 100 > baseProb) return;
var line = kind === 'sym' ? pickSymCareLine(symKey) : (kind === 'in' ? pickCareLine() : pickWarnLine(ctx, tier));
if (!line) return;
if (kind === 'adv') line = String(line).replace(/\{d\}/g, String(diffDays(today, st.nextStart)));
else if (kind === 'delay') line = String(line).replace(/\{d\}/g, String(delayDays));
else if (kind === 'delayIrr') line = String(line).replace(/\{d\}/g, String(st.dayOfCycle || 0));
try { window.chatAddIn(line, { tag: kind === 'sym' ? '症状关心' : (kind === 'in' ? '经期关心' : '经期预警'), nightAllow: true }); } catch (e) {}
notifyCfg.fired[careKey] = 1;
var cut = addDays(today, -30);
Object.keys(notifyCfg.fired).forEach(function (k) { if (k < cut) delete notifyCfg.fired[k]; });
saveNotify(notifyCfg);
}
window.periodCheckCare = checkCare;
function openCarePop() {
var existing = document.getElementById('period-care-pop');
if (existing) existing.remove();
var lines = loadCareLines();
var pop = document.createElement('div');
pop.id = 'period-care-pop';
pop.className = 'period-day-pop';
function renderList() {
if (!lines.length) return '<div class="period-empty">还没有关心语，加一条吧</div>';
return lines.map(function (l, i) {
var off = isCareOff(l);
return '<div class="care-row" data-idx="' + i + '">' +
'<span class="care-txt' + (off ? ' off' : '') + '">' + l + '</span>' +
'<button class="care-toggle' + (off ? '' : ' on') + '">' + (off ? '关' : '开') + '</button>' +
'<button class="care-del">×</button>' +
'</div>';
}).join('');
}
pop.innerHTML =
'<div class="dp-mask"></div>' +
'<div class="dp-sheet">' +
'<div class="dp-head"><span class="dp-date">梦角关心语</span><button class="dp-close">×</button></div>' +
'<div class="dp-section"><div class="dp-label">新增关心语</div><div class="dp-add-row"><input class="dp-care-input" type="text" placeholder="输入关心语"/><button class="dp-add-btn period-btn primary">添加</button></div></div>' +
'<div class="dp-section"><div class="dp-label">已有关心语（点开关启停，×删除）</div><div class="care-list">' + renderList() + '</div></div>' +
'<div class="dp-tip">经期触发时从开启的关心语里随机抽一条推到聊天。关闭的不会被抽中。</div>' +
'</div>';
appendPop(pop);
document.body.classList.add('scroll-lock');
pop.querySelector('.dp-mask').addEventListener('click', closeCarePop);
pop.querySelector('.dp-close').addEventListener('click', closeCarePop);
var input = pop.querySelector('input.dp-care-input');
var listEl = pop.querySelector('.care-list');
function addLine() {
var v = readInpVal(input).trim();
if (v && lines.indexOf(v) < 0) {
lines.push(v); saveCareLines(lines);
input.value = '';
listEl.innerHTML = renderList();
}
}
pop.querySelector('.dp-add-btn').addEventListener('click', addLine);
input.addEventListener('keydown', function (e) { if (e.key === 'Enter') addLine(); });
listEl.addEventListener('click', function (e) {
var row = e.target.closest('.care-row');
if (!row) return;
var idx = parseInt(row.getAttribute('data-idx'), 10);
var line = lines[idx];
if (!line) return;
if (e.target.closest('.care-toggle')) {
var off = isCareOff(line);
setCareOff(line, !off);
row.querySelector('.care-txt').classList.toggle('off', !off);
var btn = row.querySelector('.care-toggle');
btn.classList.toggle('on', off);
btn.textContent = off ? '开' : '关';
} else if (e.target.closest('.care-del')) {
lines.splice(idx, 1); saveCareLines(lines);
listEl.innerHTML = renderList();
}
});
}
function closeCarePop() {
var pop = document.getElementById('period-care-pop');
if (pop) pop.remove();
document.body.classList.remove('scroll-lock');
}
var FLOW_MAP = {}; FLOWS.forEach(function (f) { FLOW_MAP[f.k] = f.label; });
function openReportPop() {
var existing = document.getElementById('period-report-pop');
if (existing) existing.remove();
var now = new Date();
var y = now.getFullYear(), m = now.getMonth();
var monthStr = y + '年' + (m + 1) + '月';
var mStart = y + '-' + pad2(m + 1) + '-01';
var mEnd = y + '-' + pad2(m + 1) + '-' + pad2(new Date(y, m + 1, 0).getDate());
recs = normalize(recs);
var monthRecs = recs.filter(function (r) {
var end = r.end || addDays(r.start, cfg.periodLen - 1);
return r.start <= mEnd && end >= mStart;
});
var monthDaily = {};
for (var ds in daily) { if (ds >= mStart && ds <= mEnd) monthDaily[ds] = daily[ds]; }
var periodDays = 0;
monthRecs.forEach(function (r) {
var end = r.end || addDays(r.start, cfg.periodLen - 1);
var s = r.start < mStart ? mStart : r.start;
var e = end > mEnd ? mEnd : end;
periodDays += diffDays(s, e) + 1;
});
var flowCount = { spot: 0, light: 0, medium: 0, heavy: 0 };
for (var ds2 in monthDaily) { if (monthDaily[ds2].flow) flowCount[monthDaily[ds2].flow]++; }
var flowTxt = Object.keys(flowCount).filter(function (k) { return flowCount[k]; }).map(function (k) {
return (FLOW_MAP[k] || k) + ' ' + flowCount[k] + '天';
}).join('、');
var freq = {};
for (var ds3 in monthDaily) { if (monthDaily[ds3].symptoms) monthDaily[ds3].symptoms.forEach(function (s) { freq[s] = (freq[s] || 0) + 1; }); }
var sortedSym = Object.keys(freq).map(function (k) { return { k: k, n: freq[k] }; }).sort(function (a, b) { return b.n - a.n; });
var symTxt = sortedSym.slice(0, 3).map(function (x) { return (SYM_MAP[x.k] || x.k) + ' ' + x.n + '次'; }).join('、') || '无';
var stats = cycleStats();
var cycleTxt = stats.n >= 1 ? stats.median + ' 天（中位数）' : '数据不足';
var recordDays = Object.keys(monthDaily).length;
var reportText = '📊 ' + monthStr + ' 经期报告\n' +
'周期长度：' + cycleTxt + '\n' +
'经期天数：' + periodDays + ' 天\n' +
'经量分布：' + (flowTxt || '未记录') + '\n' +
'常见症状：' + symTxt + '\n' +
'记录天数：' + recordDays + ' 天';
var pop = document.createElement('div');
pop.id = 'period-report-pop';
pop.className = 'period-day-pop';
pop.innerHTML =
'<div class="dp-mask"></div>' +
'<div class="dp-sheet">' +
'<div class="dp-head"><span class="dp-date">' + monthStr + ' 经期报告</span><button class="dp-close">×</button></div>' +
'<div class="dp-section"><div class="dp-label">周期长度</div><div class="dp-val">' + cycleTxt + '</div></div>' +
'<div class="dp-section"><div class="dp-label">经期天数</div><div class="dp-val">' + periodDays + ' 天</div></div>' +
'<div class="dp-section"><div class="dp-label">经量分布</div><div class="dp-val">' + (flowTxt || '未记录') + '</div></div>' +
'<div class="dp-section"><div class="dp-label">常见症状</div><div class="dp-val">' + symTxt + '</div></div>' +
'<div class="dp-section"><div class="dp-label">记录天数</div><div class="dp-val">' + recordDays + ' 天</div></div>' +
'<div class="dp-actions"><button class="dp-save period-btn primary" id="period-report-share">分享到朋友圈</button></div>' +
'</div>';
appendPop(pop);
document.body.classList.add('scroll-lock');
pop.querySelector('.dp-mask').addEventListener('click', closeReportPop);
pop.querySelector('.dp-close').addEventListener('click', closeReportPop);
pop.querySelector('#period-report-share').addEventListener('click', function () {
if (window.feedAddPost) {
var id = window.feedAddPost(reportText);
if (id) { closeReportPop(); toast('已分享到朋友圈'); }
else toast('分享失败');
} else { toast('朋友圈功能未就绪'); }
});
}
function closeReportPop() {
var pop = document.getElementById('period-report-pop');
if (pop) pop.remove();
document.body.classList.remove('scroll-lock');
}
function openSettingsPop() {
var existing = document.getElementById('period-settings-pop');
if (existing) existing.remove();
var cur = loadCfg();
var norm = normalize(recs);
var lastStart = norm.length ? norm[norm.length - 1].start : '';
var pop = document.createElement('div');
pop.id = 'period-settings-pop';
pop.className = 'period-day-pop';
function stepper(label, key, min, max, unit) {
return '<div class="dp-section"><div class="dp-label">' + label + '</div>' +
'<div class="dp-stepper" data-key="' + key + '" data-min="' + min + '" data-max="' + max + '">' +
'<button class="st-btn st-minus">−</button>' +
'<span class="st-val">' + cur[key] + '</span>' +
'<button class="st-btn st-plus">+</button>' +
'<span class="st-unit">' + (unit || '天') + '</span>' +
'</div></div>';
}
pop.innerHTML =
'<div class="dp-mask"></div>' +
'<div class="dp-sheet">' +
'<div class="dp-head"><span class="dp-date">周期设置</span><button class="dp-close">×</button></div>' +
stepper('周期长度', 'cycleLen', 15, 60) +
stepper('经期天数', 'periodLen', 2, 14) +
stepper('黄体期', 'lutealPhase', 7, 20) +
'<div class="dp-section"><div class="dp-label">预计排卵日</div><div class="dp-ovu-preview">周期第 ' + (cur.cycleLen - cur.lutealPhase) + ' 天</div></div>' +
'<div class="dp-section"><div class="dp-label">上次经期开始日（填了即可预测）</div><input class="dp-date-input" type="date" value="' + lastStart + '"/></div>' +
'<div class="dp-tip">周期长度=两次经期开始间隔；经期天数=每次持续天数；黄体期=排卵后到下次经期的天数。每个人不同，按自己情况设。</div>' +
'<div class="dp-actions"><button class="dp-save period-btn primary">保存</button></div>' +
'</div>';
appendPop(pop);
document.body.classList.add('scroll-lock');
pop.querySelector('.dp-mask').addEventListener('click', closeSettingsPop);
pop.querySelector('.dp-close').addEventListener('click', closeSettingsPop);
var work = { cycleLen: cur.cycleLen, periodLen: cur.periodLen, lutealPhase: cur.lutealPhase };
var ovuPreview = pop.querySelector('.dp-ovu-preview');
pop.querySelectorAll('.dp-stepper').forEach(function (st) {
var key = st.getAttribute('data-key');
var min = parseInt(st.getAttribute('data-min'), 10);
var max = parseInt(st.getAttribute('data-max'), 10);
var valEl = st.querySelector('.st-val');
st.querySelector('.st-minus').addEventListener('click', function () {
if (work[key] > min) { work[key]--; valEl.textContent = work[key]; ovuPreview.textContent = '周期第 ' + (work.cycleLen - work.lutealPhase) + ' 天'; }
});
st.querySelector('.st-plus').addEventListener('click', function () {
if (work[key] < max) { work[key]++; valEl.textContent = work[key]; ovuPreview.textContent = '周期第 ' + (work.cycleLen - work.lutealPhase) + ' 天'; }
});
});
pop.querySelector('.dp-save').addEventListener('click', function () {
saveCfg(work); cfg = work;
var dateVal = pop.querySelector('.dp-date-input').value;
if (dateVal) {
var norm2 = normalize(recs);
var exists = norm2.some(function (r) { return r.start === dateVal; });
if (!exists) {
norm2.push({ id: newId(), start: dateVal, end: addDays(dateVal, cfg.periodLen - 1) });
norm2 = normalize(norm2);
saveRecs(norm2); recs = norm2;
}
}
closeSettingsPop();
render();
toast('已保存');
checkNotify();
});
}
function closeSettingsPop() {
var pop = document.getElementById('period-settings-pop');
if (pop) pop.remove();
document.body.classList.remove('scroll-lock');
}
function openRecordPop() {
var existing = document.getElementById('period-record-pop');
if (existing) existing.remove();
var work = { days: cfg.periodLen };
var pop = document.createElement('div');
pop.id = 'period-record-pop';
pop.className = 'period-day-pop';
pop.innerHTML =
'<div class="dp-mask"></div>' +
'<div class="dp-sheet">' +
'<div class="dp-head"><span class="dp-date">记一次经期</span><button class="dp-close">×</button></div>' +
'<div class="dp-section"><div class="dp-label">开始日</div><input class="dp-date-input" type="date" value="' + todayStr() + '"/></div>' +
'<div class="dp-section"><div class="dp-label">持续天数</div>' +
'<div class="dp-stepper" data-key="days" data-min="1" data-max="14">' +
'<button class="st-btn st-minus">−</button><span class="st-val">' + work.days + '</span>' +
'<button class="st-btn st-plus">+</button><span class="st-unit">天</span>' +
'</div></div>' +
'<div class="dp-section"><div class="dp-label">这一周期</div><div class="dp-ovu-preview period-rec-span"></div></div>' +
'<div class="dp-tip">默认天数取自周期设置里的「经期天数」，按自己这次的情况改。补记过去的日期不用一天一天点。</div>' +
'<div class="dp-actions"><button class="dp-save period-btn primary">保存</button></div>' +
'</div>';
appendPop(pop);
document.body.classList.add('scroll-lock');
var spanEl = pop.querySelector('.period-rec-span');
function showSpan() {
var s = startVal();
spanEl.textContent = s + ' ~ ' + addDays(s, work.days - 1) + '（' + work.days + ' 天）';
}
function startVal() {
var v = pop.querySelector('input.dp-date-input').value;
return /^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : todayStr();
}
pop.querySelector('.dp-mask').addEventListener('click', closeRecordPop);
pop.querySelector('.dp-close').addEventListener('click', closeRecordPop);
var st = pop.querySelector('.dp-stepper');
var min = parseInt(st.getAttribute('data-min'), 10);
var max = parseInt(st.getAttribute('data-max'), 10);
var valEl = st.querySelector('.st-val');
st.querySelector('.st-minus').addEventListener('click', function () {
if (work.days > min) { work.days--; valEl.textContent = work.days; showSpan(); }
});
st.querySelector('.st-plus').addEventListener('click', function () {
if (work.days < max) { work.days++; valEl.textContent = work.days; showSpan(); }
});
pop.querySelector('input.dp-date-input').addEventListener('change', showSpan);
showSpan();
pop.querySelector('.dp-save').addEventListener('click', function () {
var s = startVal();
recs = normalize(recs.concat([{ id: newId(), start: s, end: addDays(s, work.days - 1) }]));
saveRecs(recs);
closeRecordPop();
render();
toast('已记录 ' + s + ' 起的 ' + work.days + ' 天');
checkNotify();
});
}
function closeRecordPop() {
var pop = document.getElementById('period-record-pop');
if (pop) pop.remove();
document.body.classList.remove('scroll-lock');
}
function periodPermHint() {
try {
if (!('Notification' in window)) {
return (window.mochiDevice || {}).isIOS
? '⚠ 本机此刻没有网页通知能力（iPhone / iPad 要在 Safari「添加到主屏幕」后从桌面图标打开本站才有；Safari 标签页里没有）：这期间「提醒」这一弹发不出去，到日子那天屏上只有页内读数（经期页状态卡与桌面小组件会写「今天预计是经期开始日」）；聊天里 TA 那句「梦角关心」是另一路、不需要通知权限，但另受关心开关与字卡库概率管'
: '⚠ 本机浏览器没有通知能力（小米 / vivo / OPPO 自带、UC、夸克常见如此）：请改用 Chrome / Edge 打开本站；不换内核的话这一弹同样发不出去，到日子那天只剩页内读数（经期页状态卡与桌面小组件那句「今天预计是经期开始日」）';
}
var p = Notification.permission;
if (p === 'denied') return '⚠ 浏览器已把本站通知记成「屏蔽」（授权框反复弹出后 Chrome 会自动挡，多半不是你点了拒绝）：地址栏左侧图标 → 网站设置 → 通知 → 允许；列表里没有本站，就在通知设置的「允许」里手动添加本站网址（此权限与设置→系统→「后台通知」共用，允许后两边一起恢复）';
if (p === 'default') return '⚠ 还没给本站通知权限：地址栏左侧图标 → 网站设置 → 通知 → 允许；没弹授权框多半是 Chrome 对弹过多次的站静默拒绝，同样到网站设置里手动允许（此权限与「后台通知」共用）';
return '';
} catch (e) { return ''; }
}
function careGateHint() {
try {
if (!notifyCfg.careEnabled) return '';
if (!window.dcfGet) return '';
if (window.dcfGet('care') > 0) return '';
return '⚠ 「梦角关心」这里显示已开启，但现在一条也发不出去：字卡库那边把它乘成了 0%（两道闸是与的关系，经期关心与记症状后的症状关心同走这一闸）。打开方式：字卡库 →「其他互动功能字卡」→ 顶部「使用其他互动功能字卡」总开关（关掉时这一族全部停发），或展开「各功能使用概率调节」把「TA的关心（经期）」调回大于 0%；改完回到这里保存即可。';
} catch (e) { return ''; }
}
function openNotifyPop() {
var existing = document.getElementById('period-notify-pop');
if (existing) existing.remove();
var pop = document.createElement('div');
pop.id = 'period-notify-pop';
pop.className = 'period-day-pop';
var advOpts = [3, 2, 1, 0];
var advHtml = advOpts.map(function (d) {
var on = notifyCfg.advanceDays.indexOf(d) >= 0;
return '<button class="dp-sym adv' + (on ? ' on' : '') + '" data-adv="' + d + '">' + (d === 0 ? '当天' : '前' + d + '天') + '</button>';
}).join('');
pop.innerHTML =
'<div class="dp-mask"></div>' +
'<div class="dp-sheet">' +
'<div class="dp-head"><span class="dp-date">经期提醒设置</span><button class="dp-close">×</button></div>' +
'<div class="dp-section"><div class="dp-label">启用提醒</div><button class="dp-toggle' + (notifyCfg.enabled ? ' on' : '') + '">' + (notifyCfg.enabled ? '已开启' : '已关闭') + '</button></div>' +
'<div class="dp-section"><div class="dp-label">梦角关心（经期／记了症状时自动发关心语）</div><div class="dp-care-ctrl"><button class="dp-toggle care-toggle' + (notifyCfg.careEnabled ? ' on' : '') + '">' + (notifyCfg.careEnabled ? '已开启' : '已关闭') + '</button><button class="dp-care-mgr period-btn">管理关心语</button></div></div>' +
'<div class="dp-section"><div class="dp-label">提醒提前天数</div><div class="dp-sym-grid">' + advHtml + '</div></div>' +
'<div class="dp-section"><div class="dp-label">提醒时间（到这个点后我才发，0-23）</div><input class="dp-hour" type="number" min="0" max="23" value="' + (typeof notifyCfg.hour === 'number' ? notifyCfg.hour : 9) + '"/></div>' +
'<div class="dp-tip">到设定的小时后、应用开着时推送（应用没打开时浏览器不会替本站弹后台通知）；深夜 23:00–06:00 静默，设在这一段的小时按 06:00 起算。同一件事一天只会说一句：TA 那句关心先发，没开口时这条提醒才补上。</div>' +
'<div class="dp-actions"><button class="dp-save period-btn primary">保存</button></div>' +
'</div>';
appendPop(pop);
var _tipEl = pop.querySelector('.dp-tip');
var _tipDefault = _tipEl.textContent;
function refreshPopTips() {
var tips = [periodPermHint(), careGateHint()].filter(function (t) { return t; });
_tipEl.textContent = tips.length ? tips.join('\n\n') : _tipDefault;
}
refreshPopTips();
document.body.classList.add('scroll-lock');
pop.querySelector('.dp-mask').addEventListener('click', closeNotifyPop);
pop.querySelector('.dp-close').addEventListener('click', closeNotifyPop);
var toggleBtn = pop.querySelector('.dp-toggle');
toggleBtn.addEventListener('click', function () {
notifyCfg.enabled = !notifyCfg.enabled;
toggleBtn.textContent = notifyCfg.enabled ? '已开启' : '已关闭';
toggleBtn.classList.toggle('on', notifyCfg.enabled);
if (!notifyCfg.enabled) return;
if (!('Notification' in window)) { toast(periodPermHint()); return; }
if (Notification.permission === 'granted') return;
if (Notification.permission === 'denied') { toast(periodPermHint()); return; }
try {
Notification.requestPermission().then(function () { var h = periodPermHint(); if (h) toast(h); }).catch(function () { var h2 = periodPermHint(); if (h2) toast(h2); });
} catch (e) { toast(periodPermHint()); }
});
var careBtn = pop.querySelector('.care-toggle');
if (careBtn) careBtn.addEventListener('click', function () {
notifyCfg.careEnabled = !notifyCfg.careEnabled;
careBtn.textContent = notifyCfg.careEnabled ? '已开启' : '已关闭';
careBtn.classList.toggle('on', notifyCfg.careEnabled);
refreshPopTips();
});
var careMgr = pop.querySelector('.dp-care-mgr');
if (careMgr) careMgr.addEventListener('click', openCarePop);
pop.querySelectorAll('.adv').forEach(function (b) {
b.addEventListener('click', function () { b.classList.toggle('on'); });
});
pop.querySelector('.dp-save').addEventListener('click', function () {
var advs = [];
pop.querySelectorAll('.adv.on').forEach(function (b) { advs.push(parseInt(b.getAttribute('data-adv'), 10)); });
if (!advs.length) advs = [3, 1, 0];
var h = parseInt(readInpVal(pop.querySelector('input.dp-hour')), 10);
notifyCfg.advanceDays = advs;
notifyCfg.hour = isNaN(h) ? 9 : Math.min(23, Math.max(0, h));
saveNotify(notifyCfg);
closeNotifyPop();
var _svh = periodPermHint();
toast(_svh || '已保存');
checkCare();
checkNotify();
});
}
function closeNotifyPop() {
var pop = document.getElementById('period-notify-pop');
if (pop) pop.remove();
document.body.classList.remove('scroll-lock');
}
var app = document.querySelector('.app[data-app="period"]');
if (app && page) {
app.addEventListener('click', function () {
var editing = Array.from(document.querySelectorAll('.app-grid')).some(function (g) { return g.classList.contains('editing'); });
if (editing) return;
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
page.hidden = false;
cfg = loadCfg(); recs = loadRecs(); daily = loadDaily(); notifyCfg = loadNotify();
viewM = -1;
render();
checkCare();
checkNotify();
});
}
var back = document.getElementById('period-back');
if (back) back.addEventListener('click', function () {
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
var home = document.getElementById('page-phone');
if (home) home.hidden = false;
});
var prevBtn = document.getElementById('period-prev');
if (prevBtn) prevBtn.addEventListener('click', function () { viewM--; if (viewM < 0) { viewM = 11; viewY--; } renderGrid(); });
var nextBtn = document.getElementById('period-next');
if (nextBtn) nextBtn.addEventListener('click', function () { viewM++; if (viewM > 11) { viewM = 0; viewY++; } renderGrid(); });
var ms = document.getElementById('period-mark-start');
if (ms) ms.addEventListener('click', markStart);
var me = document.getElementById('period-mark-end');
if (me) me.addEventListener('click', markEnd);
var rt = document.getElementById('period-record-today');
if (rt) rt.addEventListener('click', function () { openDayPop(todayStr()); });
var arow = document.getElementById('period-action-row');
if (arow && !document.getElementById('period-record-span')) {
var rsb = document.createElement('button');
rsb.id = 'period-record-span';
rsb.className = 'period-btn';
rsb.textContent = '记一次经期';
arow.appendChild(rsb);
rsb.addEventListener('click', openRecordPop);
}
var grid = document.getElementById('period-grid');
if (grid) {
grid.addEventListener('click', function (e) {
var cell = e.target.closest('.pc-cell');
if (!cell) return;
var ds = cell.getAttribute('data-date');
if (dayPhase(ds) !== 'period') markSpanStart(ds);
openDayPop(ds);
});
}
var hist = document.getElementById('period-history');
if (hist) hist.addEventListener('click', function (e) {
var del = e.target.closest('.ph-del');
if (!del) return;
delRec(del.getAttribute('data-id'));
});
var cog = document.getElementById('period-cog');
if (cog) cog.addEventListener('click', openSettingsPop);
var cogEl = document.getElementById('period-cog');
if (cogEl && cogEl.parentNode && !document.getElementById('period-notify-btn')) {
var nb = document.createElement('span');
nb.id = 'period-notify-btn';
nb.className = 'period-cog';
nb.title = '提醒设置';
nb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>';
nb.addEventListener('click', openNotifyPop);
cogEl.parentNode.insertBefore(nb, cogEl);
}
function ensureWidgetExtras() {
var card = document.querySelector('[data-desk-widget="desk-period"]');
if (!card) return;
if (!document.getElementById('dpd-phase')) {
var b = document.createElement('div'); b.id = 'dpd-phase'; b.className = 'dpd-phase';
b.hidden = true; card.insertBefore(b, card.firstChild);
}
if (!document.getElementById('dpd-bar-wrap')) {
var wrap = document.createElement('div');
wrap.id = 'dpd-bar-wrap'; wrap.className = 'dpd-bar-wrap'; wrap.hidden = true;
var cap = document.createElement('div'); cap.className = 'dpd-bar-cap';
var track = document.createElement('div'); track.className = 'dpd-bar';
var fill = document.createElement('div'); fill.id = 'dpd-bar-fill'; fill.className = 'dpd-bar-fill';
track.appendChild(fill); wrap.appendChild(cap); wrap.appendChild(track);
card.appendChild(wrap);
}
}
function mdLabel(s) { if (!s) return ''; var p = s.split('-'); return (+p[1]) + '/' + (+p[2]); }
function renderDeskWidget() {
ensureWidgetExtras();
var phaseEl = document.getElementById('dpd-phase');
var labelEl = document.getElementById('dpd-label');
var daysEl = document.getElementById('dpd-days');
var subEl = document.getElementById('dpd-sub');
var barWrap = document.getElementById('dpd-bar-wrap');
var barFill = document.getElementById('dpd-bar-fill');
if (!labelEl || !daysEl || !subEl) return;
var st = status();
var ph = { txt: '', cls: '' };
if (st.inPeriod) ph = { txt: '经期', cls: 'phase-period' };
else if (st.phase === 'fertile') ph = { txt: '排卵期', cls: 'phase-fertile' };
if (phaseEl) {
if (ph.txt) { phaseEl.textContent = ph.txt; phaseEl.className = 'dpd-phase ' + ph.cls; phaseEl.hidden = false; }
else { phaseEl.className = 'dpd-phase'; phaseEl.hidden = true; }
}
if (st.inPeriod) {
labelEl.textContent = '经期第 ' + st.dayOfCycle + ' 天';
daysEl.textContent = st.dayOfCycle;
subEl.textContent = '注意保暖休息';
} else if (st.nextStart) {
var d = diffDays(todayStr(), st.nextStart);
labelEl.textContent = d === 0 ? '经期预计' : '距下次经期';
daysEl.textContent = d === 0 ? '今日' : d + ' 天';
subEl.textContent = '预计 ' + mdLabel(st.nextStart) + ' 开始';
} else {
labelEl.textContent = '经期';
daysEl.textContent = '—';
subEl.textContent = '未记录';
}
if (barWrap && barFill && st.dayOfCycle && st.cycleLen) {
var cap = barWrap.querySelector('.dpd-bar-cap');
if (cap) cap.textContent = '周期第 ' + st.dayOfCycle + '/' + st.cycleLen + ' 天';
barWrap.hidden = false;
var pct = Math.max(3, Math.min(100, st.dayOfCycle / st.cycleLen * 100));
barFill.style.width = pct + '%';
} else if (barWrap) {
barWrap.hidden = true;
}
}
window.periodRenderDeskWidget = renderDeskWidget;
(function bindDeskWidget() {
var w = document.querySelector('[data-desk-widget="desk-period"]');
if (w) w.addEventListener('click', function () {
var app = document.querySelector('.app[data-app="period"]');
if (app) app.click();
});
})();
setTimeout(checkCare, 3000);
setTimeout(checkNotify, 5000);
window.periodNotifyCheckNow = checkNotify; // 手动/回归验证触发口（同 memoRemindTickNow 惯例）
setInterval(function () { try { checkCare(); checkNotify(); } catch (e) {} }, 300000);
document.addEventListener('mochi-fg-resume', function () { try { checkCare(); checkNotify(); } catch (e) {} });
function reloadAfterRestore() {
try { cfg = loadCfg(); recs = loadRecs(); daily = loadDaily(); notifyCfg = loadNotify(); } catch (e) {}
try { checkCare(); checkNotify(); } catch (e) {}
try { if (!page.hidden) render(); renderDeskWidget(); } catch (e) {}
}
document.addEventListener('mochi-restore-done', function () { setTimeout(reloadAfterRestore, 200); });
if (window.__mochiDataReady) setTimeout(reloadAfterRestore, 200);
setTimeout(renderDeskWidget, 2500);
setTimeout(renderDeskWidget, 6000);
document.addEventListener('contact-switched', function () { setTimeout(renderDeskWidget, 200); });
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("period.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("period.js"); try { console.error("[JS] period.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[period.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/accounting.js ===== */
(function () { try {
(function () {
var G = 'xy-home-v2';
var store = window.activeStore();
var page = document.getElementById('page-accounting');
if (!store || !page) return;
var KEY_REC = 'accounting-records';
var KEY_CAT = 'accounting-categories';
var KEY_BUDGET = 'accounting-budget';
var DEF_CATS = {
expense: ['餐饮', '交通', '购物', '娱乐', '医疗', '居住', '通讯', '其他'],
income: ['工资', '兼职', '红包', '投资', '其他']
};
function loadRecs() { try { return JSON.parse(store.get(KEY_REC) || '[]'); } catch (e) { return []; } }
var authSeen = {};
var authTry = {};
var hydrated = {};
function hasVal(k) { try { return store.get(k) !== null; } catch (e) { return true; } }
function authOk(k) { return !!authSeen[k] || hasVal(k); }
function hydrate(k, onDone) {
if (authOk(k)) { authSeen[k] = 1; return; }
if (window.mochiDataPending && window.mochiDataPending()) {
if (window.mochiOnDataReady) { try { window.mochiOnDataReady(function () { hydrate(k, onDone); }); } catch (e) {} }
return;
}
if (!window.idbHydrateKey) { authSeen[k] = 1; if (onDone) onDone(); return; }
var myPrefix = window.activePrefix();
authTry[k] = (authTry[k] || 0) + 1;
hydrated[k] = 1;                                                 // 取回在途：这段时间的空态要说「正在读取」
try {
window.idbHydrateKey(myPrefix + ':' + k).then(function (r) {
if (window.activePrefix() !== myPrefix) return;            // 切了桌面＝本轮作废，contact-switched 会重跑
if (r === false) {                                         // 读失败/超时：保持可重试（这期间口径仍是「正在读取」）；连续两次仍失败则降级以本地现状为准（别把记账彻底锁死）
if (authTry[k] >= 2) { delete hydrated[k]; authSeen[k] = 1; if (onDone) onDone(); }
return;
}
delete hydrated[k];
authSeen[k] = 1;                                           // true=取回成功；null=IDB 健康确认无此键（新联系人空库）
try { if (k === KEY_REC) loadAll(); if (!page.hidden) render(); } catch (e2) {}
if (onDone) onDone();
})['catch'](function () { delete hydrated[k]; });
} catch (e) { delete hydrated[k]; authSeen[k] = 1; }
}
function hydrateAll() { hydrate(KEY_REC); hydrate(KEY_CAT); hydrate(KEY_BUDGET); }
function dataPending() {
if (window.mochiDataPending && window.mochiDataPending()) return true;
return !!(hydrated[KEY_REC] || hydrated[KEY_CAT] || hydrated[KEY_BUDGET]);
}
function writable(k) {
if (authOk(k)) { authSeen[k] = 1; return true; }
hydrate(k);
return false;
}
function saveRecs(list) {
if (!authOk(KEY_REC)) return;
try {
store.set(KEY_REC, JSON.stringify(list));
try { if (window.idbSet) window.idbSet(window.activePrefix() + ':' + KEY_REC, JSON.stringify(list)); } catch (e2) {}
} catch (e) {}
}
function loadCats() {
try { var c = JSON.parse(store.get(KEY_CAT) || 'null'); if (c && c.expense && c.income) return c; } catch (e) {}
return { expense: DEF_CATS.expense.slice(), income: DEF_CATS.income.slice() };
}
function saveCats(c) {
if (!authOk(KEY_CAT)) return;
try {
store.set(KEY_CAT, JSON.stringify(c));
try { if (window.idbSet) window.idbSet(window.activePrefix() + ':' + KEY_CAT, JSON.stringify(c)); } catch (e2) {}
} catch (e) {}
}
function migrateCats(c) {
if (c && Array.isArray(c.expense) && c.expense.indexOf('教育') >= 0) {
c.expense = c.expense.filter(function (x) { return x !== '教育'; });
return true;
}
return false;
}
function loadBudget() {
try { var b = JSON.parse(store.get(KEY_BUDGET) || 'null'); if (b && typeof b === 'object') return b; } catch (e) {}
return { expense: 0 };
}
function saveBudget(b) {
if (!authOk(KEY_BUDGET)) return;
try {
store.set(KEY_BUDGET, JSON.stringify(b));
try { if (window.idbSet) window.idbSet(window.activePrefix() + ':' + KEY_BUDGET, JSON.stringify(b)); } catch (e2) {}
} catch (e) {}
}
function pad2(n) { return n < 10 ? '0' + n : '' + n; }
function dayStr(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function parseDay(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function todayStr() { return dayStr(new Date()); }
function newId() { return Date.now().toString(36) + '_' + Math.floor(Math.random() * 1e6).toString(36); }
var WEEK = ['日', '一', '二', '三', '四', '五', '六'];
var AMOUNT_MAX = 1e12;
function safeAmount(v) {
var n = (typeof v === 'number') ? v : parseFloat(v);
if (!isFinite(n)) return 0;
n = Math.abs(n);
if (n > AMOUNT_MAX) n = AMOUNT_MAX;
return Math.round(n * 100) / 100;
}
function migrateRecs(list) {
migrateRecs.changed = false;
if (!Array.isArray(list)) { migrateRecs.changed = true; return []; }
for (var i = 0; i < list.length; i++) {
var r = list[i];
if (!r || typeof r !== 'object') { list.splice(i, 1); i--; migrateRecs.changed = true; continue; }
if (!r.id) { r.id = newId(); migrateRecs.changed = true; }
if (r.type !== 'expense' && r.type !== 'income') { r.type = 'expense'; migrateRecs.changed = true; }
var a = safeAmount(r.amount);
if (a !== r.amount) { r.amount = a; migrateRecs.changed = true; }
if (typeof r.category !== 'string' || !r.category) { r.category = String(r.category || '其他'); migrateRecs.changed = true; }
if (typeof r.note !== 'string') { r.note = String(r.note || ''); migrateRecs.changed = true; }
if (typeof r.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(r.date)) { r.date = todayStr(); migrateRecs.changed = true; }
if (typeof r.time !== 'number' || !isFinite(r.time)) { r.time = Date.now(); migrateRecs.changed = true; }
}
return list;
}
var recs = [], cats = null, budget = null;
function loadAll() {
recs = migrateRecs(loadRecs());
if (migrateRecs.changed) saveRecs(recs);
cats = loadCats();
if (migrateCats(cats)) saveCats(cats);
budget = loadBudget();
}
loadAll();
hydrateAll();
var now = new Date();
var viewMode = 'month';
var anchor = dayStr(now);
var curType = 'expense';
var curCat = '';
var curFilter = 'all';
var curRankCat = '';
var searchKw = '';
var editId = null;
var editExtCat = '';
function getRange() {
var a = parseDay(anchor);
var y = a.getFullYear(), m = a.getMonth(), d = a.getDate();
if (viewMode === 'month') {
return { start: dayStr(new Date(y, m, 1)), end: dayStr(new Date(y, m + 1, 0)), label: y + ' 年 ' + (m + 1) + ' 月' };
}
if (viewMode === 'week') {
var wd = a.getDay();
var monday = new Date(y, m, d - (wd === 0 ? 6 : wd - 1));
var sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
return { start: dayStr(monday), end: dayStr(sunday), label: (monday.getMonth() + 1) + '/' + monday.getDate() + ' - ' + (sunday.getMonth() + 1) + '/' + sunday.getDate() };
}
return { start: y + '-01-01', end: y + '-12-31', label: y + ' 年' };
}
function inRange(r, range) { return r.date >= range.start && r.date <= range.end; }
function shiftAnchor(dir) {
var a = parseDay(anchor);
var y = a.getFullYear(), m = a.getMonth(), d = a.getDate();
if (viewMode === 'month') {
m += dir; if (m < 0) { m = 11; y--; } else if (m > 11) { m = 0; y++; }
anchor = dayStr(new Date(y, m, 1));
} else if (viewMode === 'week') {
anchor = dayStr(new Date(y, m, d + dir * 7));
} else {
y += dir; anchor = dayStr(new Date(y, 0, 1));
}
}
function fmt(n) {
n = Math.round(n * 100) / 100;
var s = Math.abs(n).toFixed(2);
s = s.replace(/\.?0+$/, '');
return (n < 0 ? '-' : '') + '¥' + s;
}
function renderOverview() {
var range = getRange();
var exp = 0, inc = 0;
recs.forEach(function (r) {
if (!inRange(r, range)) return;
if (r.type === 'expense') exp += r.amount;
else if (r.type === 'income') inc += r.amount;
});
var el;
if ((el = document.getElementById('acc-ov-expense'))) el.textContent = fmt(exp);
if ((el = document.getElementById('acc-ov-income'))) el.textContent = fmt(inc);
if ((el = document.getElementById('acc-ov-balance'))) el.textContent = fmt(inc - exp);
if ((el = document.getElementById('acc-month-txt'))) el.textContent = range.label;
renderBudget(exp, range);
}
function renderBudget(exp, range) {
var wrap = document.getElementById('acc-budget-wrap');
if (!wrap) return;
var limit = safeAmount(budget && budget.expense);
if (!limit || viewMode !== 'month') { wrap.hidden = true; return; }
wrap.hidden = false;
var pct = limit > 0 ? Math.min(exp / limit, 1) : 0;
var over = exp > limit;
var bar = document.getElementById('acc-budget-bar');
if (bar) { bar.style.width = (pct * 100) + '%'; bar.className = 'acc-budget-bar' + (over ? ' over' : ''); }
var txt = document.getElementById('acc-budget-txt');
if (txt) txt.textContent = (range ? range.label : '本月') + '预算 ' + fmt(limit) + ' / 已支 ' + fmt(exp) + (over ? ' · 超支 ' + fmt(exp - limit) : '');
}
function renderChart() {
var range = getRange();
var barSvg = document.getElementById('acc-chart-bar');
var ringSvg = document.getElementById('acc-chart-ring');
var ringCenter = document.getElementById('acc-chart-ring-center');
if (!barSvg || !ringSvg) return;
var buckets = [];
if (viewMode === 'year') {
for (var i = 0; i < 12; i++) buckets.push({ e: 0, i: 0 });
var yr = String(parseDay(anchor).getFullYear());
recs.forEach(function (r) {
if (r.date.slice(0, 4) !== yr) return;
var mi = +r.date.slice(5, 7) - 1;
if (mi < 0 || mi > 11) return;
if (r.type === 'expense') buckets[mi].e += r.amount;
else buckets[mi].i += r.amount;
});
} else {
var startD = parseDay(range.start), endD = parseDay(range.end);
var days = Math.round((endD - startD) / 86400000) + 1;
for (var j = 0; j < days; j++) buckets.push({ e: 0, i: 0 });
recs.forEach(function (r) {
if (!inRange(r, range)) return;
var di = Math.round((parseDay(r.date) - startD) / 86400000);
if (di < 0 || di >= days) return;
if (r.type === 'expense') buckets[di].e += r.amount;
else buckets[di].i += r.amount;
});
}
var maxV = 0;
buckets.forEach(function (b) { if (b.e > maxV) maxV = b.e; if (b.i > maxV) maxV = b.i; });
if (maxV === 0) maxV = 1;
var W = 300, H = 120, n = buckets.length;
var gap = n > 1 ? 2 : 0;
var bw = (W - gap * (n - 1)) / n;
var barHtml = '';
for (var k = 0; k < n; k++) {
var eH = (buckets[k].e / maxV) * (H - 16);
var iH = (buckets[k].i / maxV) * (H - 16);
var x = k * (bw + gap);
if (eH > 0) barHtml += '<rect x="' + x.toFixed(1) + '" y="' + (H - eH).toFixed(1) + '" width="' + (bw / 2).toFixed(1) + '" height="' + eH.toFixed(1) + '" fill="#e85a5a" rx="1"/>';
if (iH > 0) barHtml += '<rect x="' + (x + bw / 2).toFixed(1) + '" y="' + (H - iH).toFixed(1) + '" width="' + (bw / 2).toFixed(1) + '" height="' + iH.toFixed(1) + '" fill="#3aa86c" rx="1"/>';
}
barSvg.innerHTML = barHtml;
var catMap = {};
var totalExp = 0;
recs.forEach(function (r) {
if (!inRange(r, range) || r.type !== 'expense') return;
catMap[r.category] = (catMap[r.category] || 0) + r.amount;
totalExp += r.amount;
});
var ringColors = ['#e85a5a', '#f5a623', '#4a90e2', '#7ed321', '#9013fe', '#bd10e0', '#50e3c2', '#f8e71c', '#b8e986', '#9b9b9b'];
var cx = 60, cy = 60, R = 46, r0 = 30;
function pt(rr, a) { return (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1); }
function ringSeg(a0, a1, col) {
var large = (a1 - a0) > Math.PI ? 1 : 0;
return '<path d="M' + pt(R, a0) + ' A' + R + ' ' + R + ' 0 ' + large + ' 1 ' + pt(R, a1) +
' L' + pt(r0, a1) + ' A' + r0 + ' ' + r0 + ' 0 ' + large + ' 0 ' + pt(r0, a0) + ' Z" fill="' + col + '"/>';
}
var ringHtml = '';
if (totalExp > 0) {
var catsArr = Object.keys(catMap).sort(function (a, b) { return catMap[b] - catMap[a]; });
var acc = 0;
catsArr.forEach(function (c, idx) {
var v = catMap[c];
var a0 = acc / totalExp * Math.PI * 2 - Math.PI / 2;
acc += v;
var a1 = acc / totalExp * Math.PI * 2 - Math.PI / 2;
var col = ringColors[idx % ringColors.length];
if (a1 - a0 >= Math.PI * 1.999) {
var mid = a0 + Math.PI;
ringHtml += ringSeg(a0, mid, col) + ringSeg(mid, a1 - 0.0001, col);
} else {
ringHtml += ringSeg(a0, a1, col);
}
});
}
ringSvg.innerHTML = ringHtml;
if (ringCenter) ringCenter.innerHTML = totalExp > 0 ? '<div class="acc-ring-val">' + fmt(totalExp) + '</div><div class="acc-ring-lbl">总支出</div>' : '<div class="acc-ring-lbl">' + (dataPending() ? loadingTxt() : '无支出') + '</div>';
}
function renderRank() {
var box = document.getElementById('acc-rank-list');
var card = document.getElementById('acc-rank-card');
if (!box || !card) return;
var range = getRange();
var catMap = {};
var total = 0;
recs.forEach(function (r) {
if (!inRange(r, range) || r.type !== 'expense') return;
catMap[r.category] = (catMap[r.category] || 0) + r.amount;
total += r.amount;
});
var arr = Object.keys(catMap).map(function (c) { return { cat: c, amt: catMap[c] }; }).sort(function (a, b) { return b.amt - a.amt; });
var titleEl = card.querySelector('.acc-rank-title');
var rangeLbl = viewMode === 'month' ? '本月' : (viewMode === 'week' ? '本周' : '本年');
if (titleEl) titleEl.textContent = '分类排行（' + rangeLbl + '支出）';
if (!arr.length) { box.innerHTML = dataPending() ? loadingHtml('记账') : '<div class="acc-empty">' + rangeLbl + '无支出</div>'; return; }
var html = '';
arr.slice(0, 8).forEach(function (it) {
var pct = total > 0 ? (it.amt / total * 100) : 0;
var sel = it.cat === curRankCat ? ' sel' : '';
html += '<div class="acc-rank-item' + sel + '" data-cat="' + esc(it.cat) + '">';
html += '<div class="acc-rank-info"><span class="acc-rank-cat">' + esc(it.cat) + '</span><span class="acc-rank-amt">' + fmt(it.amt) + '</span></div>';
html += '<div class="acc-rank-bar-wrap"><div class="acc-rank-bar" style="width:' + pct.toFixed(1) + '%"></div></div>';
html += '<div class="acc-rank-pct">' + pct.toFixed(1) + '%</div>';
html += '</div>';
});
box.innerHTML = html;
}
function renderCatGrid() {
var grid = document.getElementById('acc-cat-grid');
if (!grid) return;
var list = (cats && cats[curType]) || [];
editExtCat = '';
if (editId && curCat && list.indexOf(curCat) < 0) {
list = list.concat([curCat]);
editExtCat = curCat;
}
if (curCat && list.indexOf(curCat) < 0) curCat = '';
if (!curCat && list.length) curCat = list[0];
grid.innerHTML = '';
list.forEach(function (c) {
var b = document.createElement('button');
b.className = 'acc-cat' + (c === curCat ? ' sel' : '');
b.textContent = c + (c === editExtCat ? '（已停用）' : '');
b.setAttribute('data-cat', c);
b.addEventListener('click', function () { curCat = c; editExtCat = ''; renderCatGrid(); });
grid.appendChild(b);
});
}
function renderList() {
var box = document.getElementById('acc-list');
if (!box) return;
var filtered;
var searching = searchKw && searchKw.trim().length > 0;
if (searching) {
var kw = searchKw.trim().toLowerCase();
filtered = recs.filter(function (r) {
if (curFilter !== 'all' && r.type !== curFilter) return false;
if (curRankCat && r.category !== curRankCat) return false;
if (r.note && r.note.toLowerCase().indexOf(kw) >= 0) return true;
if (r.category && r.category.toLowerCase().indexOf(kw) >= 0) return true;
if (String(r.amount).indexOf(kw) >= 0) return true;
if (fmt(r.amount).indexOf(kw) >= 0) return true;
if (r.date.indexOf(kw) >= 0) return true;               // 按日期搜：'2026-09-19' / '09-19' 都能命中
return false;
});
} else {
var range = getRange();
filtered = recs.filter(function (r) {
if (!inRange(r, range)) return false;
if (curFilter !== 'all' && r.type !== curFilter) return false;
if (curRankCat && r.category !== curRankCat) return false;
return true;
});
}
if (!filtered.length) {
box.innerHTML = (!searching && dataPending()) ? loadingHtml('记账')
: '<div class="acc-empty">' + (searching ? '没有匹配的记录（搜索的是全部账目）' : (curRankCat ? '该分类下没有记录' : '本区间还没有记录，点上方「记一笔」开始')) + '</div>';
return;
}
var groups = {};
filtered.forEach(function (r) {
if (!groups[r.date]) groups[r.date] = [];
groups[r.date].push(r);
});
var dates = Object.keys(groups).sort(function (a, b) { return a < b ? 1 : a > b ? -1 : 0; });
var html = '';
if (searching) html += '<div class="acc-search-tip">搜索全部账目 · 共 ' + filtered.length + ' 条</div>';
var today = todayStr();
dates.forEach(function (d) {
var items = groups[d].sort(function (a, b) { return b.time - a.time; });
var dayExp = 0, dayInc = 0;
items.forEach(function (r) {
if (r.type === 'expense') dayExp += r.amount;
else dayInc += r.amount;
});
var dt = parseDay(d);
var label = (dt.getMonth() + 1) + ' 月 ' + dt.getDate() + ' 日 · 周' + WEEK[dt.getDay()];
if (d === today) label += ' · 今天';
html += '<div class="acc-day">';
html += '<div class="acc-day-head"><span class="acc-day-date">' + label + '</span>';
if (dayExp) html += '<span class="acc-day-sum expense">' + fmt(dayExp) + '</span>';
if (dayInc) html += '<span class="acc-day-sum income">' + fmt(dayInc) + '</span>';
html += '</div>';
items.forEach(function (r) {
var amt = (r.type === 'expense' ? '-' : '+') + fmt(r.amount).replace(/^-/, '');
var editing = r.id === editId ? ' editing' : '';
html += '<div class="acc-row' + editing + '" data-id="' + r.id + '">';
html += '<div class="acc-row-info"><div class="acc-row-cat">' + esc(r.category) + '</div>';
html += '<div class="acc-row-note">' + esc(r.note || '无备注') + '</div></div>';
html += '<span class="acc-row-amount ' + r.type + '">' + amt + '</span>';
html += '<button class="acc-row-del" data-id="' + r.id + '" title="删除"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button>';
html += '</div>';
});
html += '</div>';
});
box.innerHTML = html;
}
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function loadingHtml(what) {
if (window.mochiLoadingHtml) { try { return window.mochiLoadingHtml(what); } catch (e) {} }
return '<div class="acc-empty">' + loadingTxt() + '</div>';
}
function loadingTxt() {
if (window.mochiLoadingText) { try { return window.mochiLoadingText(); } catch (e) {} }
return '正在读取…';
}
function render() {
loadAll();
renderOverview();
renderChart();
renderRank();
renderCatGrid();
renderList();
hydrateAll();
}
function startEdit(id) {
var r = recs.filter(function (x) { return x.id === id; })[0];
if (!r) return;
editId = id;
curType = r.type;
curCat = r.category;
var amountEl = document.getElementById('acc-amount');
var noteEl = document.getElementById('acc-note');
var dateEl = document.getElementById('acc-date');
var typeTabs = document.getElementById('acc-type-tabs');
if (amountEl) amountEl.value = r.amount;
if (noteEl) noteEl.value = r.note || '';
if (dateEl) dateEl.value = r.date;
if (typeTabs) typeTabs.querySelectorAll('.acc-type-tab').forEach(function (b) { b.classList.toggle('sel', b.getAttribute('data-type') === r.type); });
var titleEl = document.getElementById('acc-form-title');
var cancelBtn = document.getElementById('acc-cancel');
var saveBtn = document.getElementById('acc-save');
if (titleEl) titleEl.textContent = '编辑记录';
if (cancelBtn) cancelBtn.hidden = false;
if (saveBtn) saveBtn.textContent = '保存';
renderCatGrid();
renderList();
var card = document.getElementById('acc-form-card');
if (card && card.scrollIntoView) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
if (amountEl) amountEl.focus();
}
function cancelEdit() {
editId = null;
var amountEl = document.getElementById('acc-amount');
var noteEl = document.getElementById('acc-note');
if (amountEl) amountEl.value = '';
if (noteEl) noteEl.value = '';
var titleEl = document.getElementById('acc-form-title');
var cancelBtn = document.getElementById('acc-cancel');
var saveBtn = document.getElementById('acc-save');
if (titleEl) titleEl.textContent = '记一笔';
if (cancelBtn) cancelBtn.hidden = true;
if (saveBtn) saveBtn.textContent = '记一笔';
editExtCat = '';
renderCatGrid();
renderList();
}
function saveOne() {
var amountEl = document.getElementById('acc-amount');
var noteEl = document.getElementById('acc-note');
var dateEl = document.getElementById('acc-date');
if (!amountEl) return;
if (!writable(KEY_REC)) { toast('账目还在读取，稍等一下再记'); return; }
var raw = parseFloat(amountEl.value);
if (!isFinite(raw) || raw <= 0) { toast('请输入有效金额'); amountEl.focus(); return; }
if (raw > AMOUNT_MAX) { toast('金额太大了，请分项记录'); amountEl.focus(); return; }
var amount = safeAmount(raw);
var note = (noteEl ? noteEl.value : '').trim();
var date = dateEl && dateEl.value ? dateEl.value : todayStr();
if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) date = todayStr();
if (!curCat) curCat = (cats[curType] && cats[curType][0]) || '其他';
var list = migrateRecs(loadRecs());
if (migrateRecs.changed) saveRecs(list);
if (editId) {
var found = false;
for (var i = 0; i < list.length; i++) {
if (list[i].id === editId) {
list[i].type = curType; list[i].amount = amount; list[i].category = curCat; list[i].note = note; list[i].date = date;
found = true; break;
}
}
if (!found) { toast('原记录已不存在'); cancelEdit(); return; }
saveRecs(list);
recs = list;
toast('已更新');
cancelEdit();
} else {
var rec = { id: newId(), type: curType, amount: amount, category: curCat, note: note, date: date, time: Date.now() };
list.push(rec);
saveRecs(list);
recs = list;
amountEl.value = '';
if (noteEl) noteEl.value = '';
toast('已记 ' + (curType === 'expense' ? '支出 ' : '收入 ') + fmt(amount));
}
renderOverview();
renderChart();
renderRank();
renderList();
}
function delOne(id) {
if (!window.openModal) { doDel(id); return; }
var rec = recs.filter(function (r) { return r.id === id; })[0];
var txt = rec ? (rec.type === 'expense' ? '支出 ' : '收入 ') + fmt(rec.amount) + ' · ' + rec.category + (rec.note ? ' · ' + rec.note : '') : '这条记录';
window.openModal('删除这条记录？', '', function (v) { if (v === 'ok') doDel(id); }, { noInput: true, staticText: txt });
}
function doDel(id) {
if (!writable(KEY_REC)) { toast('账目还在读取，稍等一下再删'); return; }
var list = loadRecs().filter(function (r) { return r.id !== id; });
saveRecs(list);
recs = list;
if (editId === id) cancelEdit();
renderOverview();
renderChart();
renderRank();
renderList();
toast('已删除');
}
function setBudget() {
if (!window.openModal) return;
if (!writable(KEY_BUDGET)) { toast('预算还在读取，稍等一下再改'); return; }
var cur = budget && budget.expense ? budget.expense : '';
window.openModal('设置月度支出预算', String(cur), function (v) {
if (v === null || v === undefined) return;
if (v === '') { budget = { expense: 0 }; saveBudget(budget); toast('已清除预算'); renderOverview(); return; }
var n = parseFloat(v);
if (!isFinite(n) || n < 0 || n > AMOUNT_MAX) { toast('请输入有效金额'); return; }
budget = { expense: safeAmount(n) };
saveBudget(budget);
toast('预算已设为 ' + fmt(budget.expense));
renderOverview();
});
}
function manageCats() {
if (!window.openModal) return;
var phase = 1, action = '', delType = '';
function typeName(t) { return t === 'expense' ? '支出' : '收入'; }
const ctl = window.openModal('分类管理', '', function (v) {
if (phase === 1) {
if (!v) return;
action = v;
if (v.indexOf('add:') === 0) {
var type = v.slice(4);
phase = 2;
ctl.stay();
ctl.title('添加' + typeName(type) + '分类');
ctl.pills(null);
ctl.input(true);
ctl.maxLen(8);
ctl.ph('新分类名，如：宠物');
ctl.okText('添加');
} else {
var type2 = v.slice(4);
delType = type2;
var cs = loadCats()[type2] || [];
if (!cs.length) { toast('没有可删除的分类'); return; }
phase = 2;
ctl.stay();
ctl.title('选择要删除的' + typeName(type2) + '分类');
ctl.input(false);
ctl.pills(cs.map(function (c) { return { label: c, value: c }; }));
ctl.okText('删除');
}
return;
}
if (action.indexOf('add:') === 0) {
if (!writable(KEY_CAT)) { toast('分类还在读取，稍等一下再改'); return; }
var name = String(v == null ? '' : v).trim();
if (!name) return;
var typeA = action.slice(4);
var c1 = loadCats();
if (!Array.isArray(c1[typeA])) c1[typeA] = [];
if (c1[typeA].indexOf(name) >= 0) { toast('该分类已存在'); return; }
c1[typeA].push(name);
saveCats(c1);
cats = c1;
renderCatGrid();
toast('已添加「' + name + '」');
} else {
if (!v) return;
if (!writable(KEY_CAT)) { toast('分类还在读取，稍等一下再改'); return; }
var c3 = loadCats();
if (!Array.isArray(c3[delType])) { toast('没有可删除的分类'); return; }
var i = c3[delType].indexOf(v);
if (i < 0) { toast('分类不存在'); return; }
if (c3[delType].length <= 1) { toast('至少保留一个' + typeName(delType) + '分类'); return; }
var used = loadRecs().some(function (r) { return r.type === delType && r.category === v; });
if (used) { toast('「' + v + '」下有记录，无法删除'); return; }
c3[delType].splice(i, 1);
saveCats(c3);
cats = c3;
if (curType === delType && curCat === v) curCat = '';
renderCatGrid();
toast('已删除「' + v + '」');
}
}, {
noInput: true,
pills: [
{ label: '添加支出分类', value: 'add:expense' },
{ label: '添加收入分类', value: 'add:income' },
{ label: '删除支出分类', value: 'del:expense' },
{ label: '删除收入分类', value: 'del:income' }
]
});
}
function toast(msg) {
var t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg; t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer); t._timer = setTimeout(function () { t.className = 'cc-toast'; }, 2000);
}
var app = document.querySelector('.app[data-app="accounting"]');
if (app && page) {
app.addEventListener('click', function () {
var editing = Array.from(document.querySelectorAll('.app-grid')).some(function (g) { return g.classList.contains('editing'); });
if (editing) return;
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
page.hidden = false;
var d = new Date();
viewMode = 'month';
anchor = dayStr(d);
curType = 'expense'; curCat = ''; curFilter = 'all'; curRankCat = ''; searchKw = '';
var de = document.getElementById('acc-date');
if (de) de.value = todayStr();
var se = document.getElementById('acc-search');
if (se) se.value = '';
cancelEdit();
render();
});
}
var back = document.getElementById('acc-back');
if (back) back.addEventListener('click', function () {
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
var home = document.getElementById('page-phone');
if (home) home.hidden = false;
});
var prevBtn = document.getElementById('acc-prev');
if (prevBtn) prevBtn.addEventListener('click', function () { shiftAnchor(-1); renderOverview(); renderChart(); renderRank(); renderList(); });
var nextBtn = document.getElementById('acc-next');
if (nextBtn) nextBtn.addEventListener('click', function () { shiftAnchor(1); renderOverview(); renderChart(); renderRank(); renderList(); });
var viewTabs = document.getElementById('acc-view-tabs');
if (viewTabs) viewTabs.addEventListener('click', function (e) {
var btn = e.target.closest('.acc-view-tab');
if (!btn) return;
viewMode = btn.getAttribute('data-view');
viewTabs.querySelectorAll('.acc-view-tab').forEach(function (b) { b.classList.toggle('sel', b === btn); });
curRankCat = '';
renderOverview(); renderChart(); renderRank(); renderList();
});
var typeTabs = document.getElementById('acc-type-tabs');
if (typeTabs) typeTabs.addEventListener('click', function (e) {
var btn = e.target.closest('.acc-type-tab');
if (!btn) return;
curType = btn.getAttribute('data-type');
curCat = '';
typeTabs.querySelectorAll('.acc-type-tab').forEach(function (b) { b.classList.toggle('sel', b === btn); });
renderCatGrid();
});
var filterTabs = document.getElementById('acc-filter-tabs');
if (filterTabs) filterTabs.addEventListener('click', function (e) {
var btn = e.target.closest('.acc-filter-tab');
if (!btn) return;
curFilter = btn.getAttribute('data-filter');
filterTabs.querySelectorAll('.acc-filter-tab').forEach(function (b) { b.classList.toggle('sel', b === btn); });
renderList();
});
var searchEl = document.getElementById('acc-search');
if (searchEl) searchEl.addEventListener('input', function () {
searchKw = searchEl.value || '';
renderList();
});
var saveBtn = document.getElementById('acc-save');
if (saveBtn) saveBtn.addEventListener('click', saveOne);
var cancelBtn = document.getElementById('acc-cancel');
if (cancelBtn) cancelBtn.addEventListener('click', cancelEdit);
var listEl = document.getElementById('acc-list');
if (listEl) listEl.addEventListener('click', function (e) {
var del = e.target.closest('.acc-row-del');
if (del) { delOne(del.getAttribute('data-id')); return; }
var row = e.target.closest('.acc-row');
if (row) startEdit(row.getAttribute('data-id'));
});
var rankEl = document.getElementById('acc-rank-list');
if (rankEl) rankEl.addEventListener('click', function (e) {
var item = e.target.closest('.acc-rank-item');
if (!item) return;
var cat = item.getAttribute('data-cat');
curRankCat = (curRankCat === cat) ? '' : cat;
curFilter = 'expense';
var ft = document.getElementById('acc-filter-tabs');
if (ft) ft.querySelectorAll('.acc-filter-tab').forEach(function (b) { b.classList.toggle('sel', b.getAttribute('data-filter') === 'expense'); });
renderRank();
renderList();
});
var cog = document.getElementById('acc-cog');
if (cog) cog.addEventListener('click', manageCats);
var budgetSetBtn = document.getElementById('acc-budget-set');
if (budgetSetBtn) budgetSetBtn.addEventListener('click', setBudget);
var KEY_RM_ON = 'acc-remind-on';
var KEY_RM_PROB = 'acc-remind-prob';
var KEY_RM_DAY = 'acc-remind-day';
var RM_PROB_DEF = 30;
var RM_MSGS = [
'今天的账还没记呢，记一笔好不好',
'今天花了些什么呀？记下来我才知道你的一天',
'来记账啦，我帮你看着小账本',
'先把今天的记了嘛，晚点就忘啦',
'记账时间到～今天也辛苦了',
'今天的收支记一笔嘛，我们一起攒着'
];
function rmOn() { try { return store.get(KEY_RM_ON) === '1'; } catch (e) { return false; } }
function rmProb() {
var n; try { n = parseInt(store.get(KEY_RM_PROB), 10); } catch (e) {}
return (typeof n === 'number' && isFinite(n)) ? Math.max(0, Math.min(100, n)) : RM_PROB_DEF;
}
function rmRecordedToday() {
var today = todayStr();
var list = loadRecs();
for (var i = 0; i < list.length; i++) { if (list[i] && list[i].date === today) return true; }
return false;
}
function rmSend() {
var text = RM_MSGS[Math.floor(Math.random() * RM_MSGS.length)];
if (window.taFit) { try { text = window.taFit(text); } catch (e) {} }
try {
if (!window.chatAddIn) return false;
window.chatAddIn(text, { tag: '记账提醒' });
return true;
} catch (e) { return false; }
}
function rmTick() {
try {
if (!rmOn() || !window.__mochiDataReady || document.hidden) return;
var h = new Date().getHours();
if (h < 9 || h >= 23) return;
var ae = document.activeElement;
if (ae && ae.isContentEditable) return;
var today = todayStr();
var st = null;
try { st = JSON.parse(store.get(KEY_RM_DAY) || 'null'); } catch (e) {}
if (!st || st.date !== today) st = { date: today, hit: 0, done: 0 };
if (st.done) return;
if (!st.hit) {
st.hit = 1;
if (rmRecordedToday()) { store.set(KEY_RM_DAY, JSON.stringify({ date: today, hit: 1, done: 1 })); return; }
if (Math.random() * 100 >= rmProb()) { store.set(KEY_RM_DAY, JSON.stringify({ date: today, hit: 1, done: 1 })); return; }
store.set(KEY_RM_DAY, JSON.stringify(st));
}
if (rmSend()) { st.done = 1; store.set(KEY_RM_DAY, JSON.stringify(st)); }
} catch (e) {}
}
window.accRemindTick = rmTick;
setTimeout(rmTick, 60 * 1000);
setInterval(rmTick, 5 * 60 * 1000);
var rmRow = null;
function rmRowEl() {
if (rmRow && rmRow.parentNode) return rmRow;
var scroll = page.querySelector('.acc-scroll');
if (!scroll) return null;
rmRow = document.createElement('div');
rmRow.className = 'acc-remind glass';
rmRow.id = 'acc-remind-row';
rmRow.innerHTML = '<div class="acc-remind-main"><div class="acc-remind-title">TA 记账提醒</div>' +
'<div class="acc-remind-sub" id="acc-remind-sub"></div></div>' +
'<div class="acc-remind-badge" id="acc-remind-badge"></div>';
var ov = scroll.querySelector('.acc-overview');
if (ov && ov.nextSibling) scroll.insertBefore(rmRow, ov.nextSibling);
else scroll.appendChild(rmRow);
rmRow.addEventListener('click', rmSettings);
return rmRow;
}
function rmSyncRow() {
var el = rmRowEl();
if (!el) return;
var on = rmOn();
var s = document.getElementById('acc-remind-sub');
var b = document.getElementById('acc-remind-badge');
if (s) s.textContent = on ? 'TA 每天有概率在聊天里提醒你记账（今天记过就不再催）' : '默认关闭 · 点击开启';
if (b) { b.textContent = on ? '已开启 · ' + rmProb() + '%' : '已关闭'; b.className = 'acc-remind-badge' + (on ? ' on' : ''); }
}
function rmPills() {
return [
{ label: rmOn() ? '关闭提醒' : '开启提醒', value: 'toggle' },
{ label: '每天概率 ' + rmProb() + '%', value: 'prob' }
];
}
function rmHint() {
return rmOn()
? '已开启：白天（9:00-23:00）每天掷一次骰，命中时 TA 在聊天里发一条带「记账提醒」标签的字卡；每个联系人单独设，当天最多 1 条。'
: '当前关闭：TA 不会主动提醒记账。开启后按下面的概率每天判定一次，今天已经记过账就不催。';
}
function rmSettings() {
if (!window.openModal) return;
var phase = 1;
const ctl = window.openModal('TA 记账提醒', '', function (v) {
if (phase === 1) {
if (v === 'toggle') {
try { store.set(KEY_RM_ON, rmOn() ? '0' : '1'); } catch (e) {}
ctl.stay();
ctl.pills(rmPills());
ctl.hint(rmHint());
rmSyncRow();
toast(rmOn() ? '已开启 TA 记账提醒' : '已关闭 TA 记账提醒');
} else if (v === 'prob') {
phase = 2;
ctl.stay();
ctl.title('每天提醒概率（0-100%）');
ctl.hint('每天最多提醒 1 条；关掉提醒即完全不发。');
ctl.pills(null);
ctl.input(true);
ctl.text(String(rmProb()));
ctl.maxLen(3);
ctl.ph('例如 30');
ctl.okText('保存');
}
return;
}
var n = parseFloat(String(v == null ? '' : v).trim());
if (!isFinite(n)) { ctl.stay(); ctl.hint('请输入 0-100 的数字'); return; }
n = Math.max(0, Math.min(100, Math.round(n)));
try { store.set(KEY_RM_PROB, String(n)); } catch (e) {}
rmSyncRow();
toast('记账提醒概率已设为 ' + n + '%');
}, { noInput: true, staticText: rmHint(), pills: rmPills() });
}
rmSyncRow();
document.addEventListener('contact-switched', rmSyncRow);
function resetAuth() { authSeen = {}; authTry = {}; hydrated = {}; }
document.addEventListener('contact-switched', function () {
try {
resetAuth();
loadAll();
editId = null; curRankCat = ''; editExtCat = '';
if (!page.hidden) render(); else hydrateAll();
} catch (e) {}
setTimeout(ensureP3, 200);
});
document.addEventListener('mochi-restore-done', function () {
try {
resetAuth();
loadAll();
editId = null;
if (!page.hidden) render(); else hydrateAll();
rmSyncRow();
} catch (e) {}
});
function ensureP3() {
var box = document.getElementById('desktop-pages');
var p3 = document.querySelector('[data-desk-widget="p3apps"]');
if (!box || !p3) return;
if (p3.closest && p3.closest('.page-slide') && !p3.closest('#desk-widget-pool')) return;
try {
var s = window.activeStore();
var n = parseInt(s.get('desk-page-count'), 10);
if (isNaN(n) || n < 3) s.set('desk-page-count', '3');
} catch (e) {}
var slides = box.querySelectorAll('.page-slide');
var third;
if (slides.length >= 3) {
third = slides[2];
} else {
third = document.createElement('div');
third.className = 'page-slide desk-page third';
third.setAttribute('data-desk', '2');
box.appendChild(third);
}
var hint = third.querySelector('.desk-page-hint');
var addBtn = third.querySelector('.desk-page-add');
if (hint && hint.parentNode) hint.parentNode.removeChild(hint);
if (addBtn && addBtn.parentNode) addBtn.parentNode.removeChild(addBtn);
third.appendChild(p3);
if (window.deskRebuild) window.deskRebuild();
}
window.ensureP3 = ensureP3;
if (window.__mochiDataReady) ensureP3();
else {
try {
document.addEventListener('mochi-restore-done', function h() {
document.removeEventListener('mochi-restore-done', h);
ensureP3();
});
} catch (e) { ensureP3(); }
}
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("accounting.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("accounting.js"); try { console.error("[JS] accounting.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[accounting.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/garden.js ===== */
(function () { try {
(function () {
var s = window.activeStore();
var page = document.getElementById("page-garden");
if (!s || !page) return;
var G = "garden-data";
try { var _legacyG = window.xyStore("xy-home-v2"); if (_legacyG && _legacyG.get("garden-data-global")) _legacyG.remove("garden-data-global"); } catch (e) {}
var PLOTS = 12;
var PI = 1800;
var WILT_SEC = 345600;
var WATER_SEC = 172800;
function pn() { return s.get("lbl-partner") || "TA"; }
function load() { try { dataPf = window.activePrefix(); var d = JSON.parse(s.get(G) || "{}"); if (!d.p) d.p = []; while (d.p.length < PLOTS) d.p.push(null); if (!d.plotN) { /* FIX 2026-09-16 #601e：旧默认按等级自动扩地（满级 12→22）违反 #446「等级只解锁开垦资格、实操点开垦才扩地」，导致用户看到「远超 12 块」；改为默认 12——若存档 12 块之后已有花，保留到最远那株，绝不裁花 */ var _maxP = -1; for (var _pi = PLOTS; _pi < d.p.length; _pi++) { if (d.p[_pi]) _maxP = _pi; } d.plotN = _maxP >= PLOTS ? (_maxP + 1) : PLOTS; } if (!d.pnUser && d.plotN > PLOTS) { /* FIX 2026-09-16 #601e：存量被旧默认放大到 >12 块的存档，若 12 块之后全是空地则安全收回 12 块（有花之地绝不裁；用户手动开垦过的存档带 pnUser 标记、不再缩回） */ var _onlyEmptyTail = true; for (var _pj = PLOTS; _pj < d.plotN; _pj++) { if (d.p[_pj]) { _onlyEmptyTail = false; break; } } if (_onlyEmptyTail) d.plotN = PLOTS; } if (!d.l) d.l = []; if (!d.lpc) d.lpc = 0; if (!d.dex) d.dex = {}; if (!d.exp) d.exp = 0; if (!d.inv) d.inv = {}; if (!d.st) d.st = { p: 0, w: 0, h: 0, f: 0, mp: 0, mw: 0, mh: 0, mf: 0 }; if (!d.decor) d.decor = {}; if (!d.visitor) d.visitor = null; return d; } catch (e) { return { p: new Array(PLOTS).fill(null), plotN: PLOTS, l: [], lpc: 0, dex: {}, exp: 0, inv: {}, st: { p: 0, w: 0, h: 0, f: 0, mp: 0, mw: 0, mh: 0, mf: 0 }, decor: {}, visitor: null }; } }
var saveLock = true, dataPf = null;
var gardenWaitChain = false, gardenSaveHold = false;
function save(d) {
try {
if (saveLock) return;
if (gardenSaveHold) return;
var pfNow = window.activePrefix();
if (dataPf && pfNow !== dataPf) { try { data = load(); } catch (e0) {} return; }
if (batchSave) { saveDirty = true; return; }
s.set(G, JSON.stringify(d));
try { if (window.idbSet) window.idbSet(pfNow + ":" + G, JSON.stringify(d)); } catch (e2) {}
} catch (e) {}
}
var batchSave = false, saveDirty = false;
function isJunkGardenStr(raw) {
try {
if (!raw) return true;
var d = JSON.parse(raw);
if (!d || typeof d !== "object") return true;
if (d.p) { for (var i = 0; i < d.p.length; i++) if (d.p[i]) return false; }
if ((d.exp || 0) > 0) return false;
if (d.l && d.l.length) return false;
if (d.inv) { for (var k in d.inv) { if (d.inv[k]) return false; break; } }
return true;
} catch (e) { return false; } // 解析失败按有效数据处理，宁可保守不覆盖
}
function junkEmpty() { try { return isJunkGardenStr(s.get(G)); } catch (e) { return false; } }
function toast(msg) { try { var t = document.getElementById("cc-toast"); if (!t) { t = document.createElement("div"); t.id = "cc-toast"; document.body.appendChild(t); } t.textContent = msg; t.className = "cc-toast"; void t.offsetWidth; t.className = "cc-toast show"; clearTimeout(t._timer); t._timer = setTimeout(function () { t.className = "cc-toast"; }, 2000); } catch (e) {} }
var _probeCbs = null;
function probeIdb(cb) {
if (cb) { if (_probeCbs) { _probeCbs.push(cb); return; } _probeCbs = [cb]; }
var pf = window.activePrefix();
function done(v) {
saveLock = false;
var cbs = _probeCbs || []; _probeCbs = null;
for (var i = 0; i < cbs.length; i++) { try { cbs[i](v); } catch (e) {} }
}
try {
if (!window.idbGet) { done(null); return; }
var attempt = 0;
(function run() {
attempt++;
window.idbGet(pf + ":" + G).then(function (v) {
if (window.activePrefix() !== pf) { done(null); return; }
if (v) {
var str = typeof v === "string" ? v : JSON.stringify(v);
if (isJunkGardenStr(str)) { // IDB 里也只是垃圾空档 → 视同不存在
if (attempt < 2) setTimeout(run, 300);
else done(null);
return;
}
try { if (!s.get(G) || junkEmpty()) s.set(G, str); } catch (e) {}
done(str);
} else if (attempt < 2) setTimeout(run, 300);
else done(null);
}).catch(function () { if (attempt < 2) setTimeout(run, 300); else done(null); });
})();
} catch (e) { done(null); }
}
(function r() { try { if (!junkEmpty()) { dataPf = window.activePrefix(); saveLock = false; return; } probeIdb(function (v) { if (v) { try { data = load(); } catch (e) {} } }); } catch (e) { saveLock = false; } })();
var T = {
rose: { n: "\u73AB\u7470", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF39"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [172800, 432000], xp: 30, lv: 1, ss: 3, m: "\u70ED\u70C8\u7684\u7231" },
sunflower: { n: "\u5411\u65E5\u8475", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF3B"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [172800, 518400], xp: 40, lv: 2, ss: 1, m: "\u6C89\u9ED8\u7684\u7231" },
tulip: { n: "\u90C1\u91D1\u9999", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF37"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [172800, 432000], xp: 30, lv: 1, ss: 0, m: "\u6C38\u6052\u7684\u795D\u798F" },
cactus: { n: "\u4ED9\u4EBA\u638C", e: ["\uD83C\uDF31", "\uD83C\uDF35"], sn: ["\u5C0F\u82BD", "\u6210\u578B"], g: [432000], xp: 50, lv: 4, ss: 1, m: "\u575A\u97F7\uFF0C\u5916\u521A\u5185\u67D4" },
lavender: { n: "\u85B0\u8863\u8349", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83D\uDC90"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [86400, 345600], xp: 25, lv: 3, ss: 2, m: "\u7B49\u5F85\u7231\u60C5" },
daisy: { n: "\u96CF\u83CA", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF3C"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [86400, 259200], xp: 20, lv: 1, ss: 0, m: "\u7EAF\u771F\uFF0C\u6DF1\u85CF\u5FC3\u5E95\u7684\u7231" },
sakura: { n: "\u6A31\u82B1", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF38"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [86400, 259200], xp: 25, lv: 1, ss: 0, m: "\u4E00\u751F\u5E78\u798F" },
hibiscus: { n: "\u8299\u84C9", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF3A"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [172800, 345600], xp: 35, lv: 1, ss: 1, m: "\u7EA4\u7EC6\u4E4B\u7F8E" },
lotus: { n: "\u8377\u82B1", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83E\uDEB7"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [259200, 432000], xp: 45, lv: 1, ss: 1, m: "\u6E05\u96C5\u575A\u8D1E" },
clover: { n: "\u5E78\u8FD0\u8349", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF40"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u6210\u578B"], g: [43200, 129600], xp: 15, lv: 1, ss: 2, m: "\u5E78\u8FD0\u4E0E\u5E0C\u671B" },
camellia: { n: "\u5C71\u8336\u82B1", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83D\uDCAE"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [172800, 259200], xp: 30, lv: 1, ss: 3, m: "\u7406\u60F3\u7684\u7231" },
flameRose: { n: "\u7EDE\u6A31\u73AB\u7470", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF39"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [432000, 864000], xp: 120, lv: 5, ss: 0, rare: true, m: "\u70BD\u70ED\u6C38\u6052\u7684\u7231" },
blueRose: { n: "\u84DD\u73AB\u7470", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF39"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [432000, 864000], xp: 150, lv: 6, ss: 1, rare: true, m: "\u5947\u8FF9\u4E0E\u4E0D\u53EF\u80FD\u7684\u7231" },
goldSun: { n: "\u91D1\u5411\u65E5\u8475", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF3B"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [432000, 777600], xp: 130, lv: 5, ss: 1, rare: true, m: "\u5FE0\u8BDA\u7684\u4FE1\u4EF0" },
nightLotus: { n: "\u591C\u83B2", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83E\uDEB7"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [604800, 1036800], xp: 180, lv: 7, ss: 2, rare: true, m: "\u6697\u591C\u91CC\u7684\u575A\u5B88" },
rainbowClover: { n: "\u5F69\u8679\u8349", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF40"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u6210\u578B"], g: [259200, 518400], xp: 100, lv: 5, ss: 3, rare: true, m: "\u5E78\u8FD0\u964D\u4E34" },
lily: { n: "\u767E\u5408", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF38"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [172800, 432000], xp: 35, lv: 2, ss: 0, m: "\u7EAF\u6D01\u7684\u7231" },
peony: { n: "\u7261\u4E39", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF3A"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [259200, 518400], xp: 45, lv: 3, ss: 1, m: "\u5BCC\u8D35\u5409\u7965" },
orchid: { n: "\u5170\u82B1", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDFAD"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [345600, 691200], xp: 55, lv: 4, ss: 2, m: "\u9AD8\u6D01\u5178\u96C5" },
maple: { n: "\u67AB\u53F6", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF41"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u6210\u578B"], g: [86400, 259200], xp: 25, lv: 2, ss: 2, m: "\u7F8E\u597D\u7684\u56DE\u5FC6" },
wheat: { n: "\u9EA6\u7A57", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF3E"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u6210\u719F"], g: [172800, 345600], xp: 35, lv: 3, ss: 2, m: "\u4E30\u6536\u4E0E\u5E0C\u671B" },
jasmine: { n: "\u8309\u8389", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF3C"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [86400, 172800], xp: 20, lv: 2, ss: 1, m: "\u6E05\u65B0\u6DE1\u96C5" },
iris: { n: "\u9CF3\u5C3E", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83D\uDCAC"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [172800, 345600], xp: 30, lv: 3, ss: 0, m: "\u7231\u7684\u4F7F\u8005" },
bamboo: { n: "\u7AF9", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF8B"], sn: ["\u7B20", "\u53D1\u82BD", "\u6210\u7AF9"], g: [432000, 864000], xp: 60, lv: 4, ss: 3, m: "\u575A\u97F6\u4E0D\u62D4" },
iceRose: { n: "\u51B0\u73AB\u7470", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\u2744\uFE0F"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [432000, 864000], xp: 140, lv: 6, ss: 3, rare: true, m: "\u5BD2\u51B7\u4E2D\u7684\u6E29\u67D4" },
starLily: { n: "\u661F\u5149\u767E\u5408", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\u2728"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [604800, 1036800], xp: 170, lv: 7, ss: 0, rare: true, m: "\u95EA\u8000\u6C38\u6052" },
moonFlower: { n: "\u6708\u5149\u82B1", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83C\uDF19"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [518400, 864000], xp: 150, lv: 6, ss: 1, rare: true, m: "\u591C\u665A\u7684\u5B88\u5019" },
crystalOrchid: { n: "\u6C34\u6676\u5170", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83D\uDC8E"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [691200, 1209600], xp: 200, lv: 8, ss: 2, rare: true, m: "\u7A00\u4E16\u4E4B\u7F8E" },
phoenix: { n: "\u51F0\u51F0\u82B1", e: ["\uD83C\uDF31", "\uD83C\uDF3F", "\uD83D\uDD25"], sn: ["\u79CD\u5B50", "\u53D1\u82BD", "\u5F00\u82B1"], g: [691200, 1209600], xp: 220, lv: 8, ss: 1, rare: true, m: "\u6D85\u69C8\u91CD\u751F" }
};
var WM = [
"\u4ECA\u5929\u4E5F\u8F9B\u82E6\u5566\uFF0C\u82B1\u82B1\u4EEC\u4E5F\u5728\u52AA\u529B\u957F\u5927\u54E6",
"\u7ED9\u4F60\u7684\u5C0F\u82B1\u6D47\u4E86\u70B9\u6C34\uFF0C\u8981\u5FEB\u5FEB\u957F\u5927\u54E6",
"\u770B\u7740\u82B1\u56ED\u91CC\u7684\u82B1\u82B1\uFF0C\u5C31\u60F3\u5230\u4F60\u4E86",
"\u4ECA\u5929\u5FC3\u60C5\u4E0D\u9519\uFF0C\u987A\u4FBF\u7167\u987E\u4E86\u4E0B\u82B1\u56ED",
"\u8FD9\u6735\u82B1\u5FEB\u5F00\u4E86\uFF0C\u7B49\u4F60\u6765\u770B",
"\u6D47\u5B8C\u6C34\u4E86\uFF0C\u8BB0\u5F97\u591A\u4F11\u606F\u54E6",
"\u82B1\u56ED\u91CC\u90FD\u662F\u6211\u4EEC\u4E00\u8D77\u79CD\u4E0B\u7684\uFF0C\u8981\u4E00\u76F4\u7167\u987E\u4E0B\u53BB"
];
var W = [
{ i: "\u2600\uFE0F", t: "\u6674\u6717" },
{ i: "\u26C5", t: "\u591A\u4E91" },
{ i: "\uD83C\uDF27\uFE0F", t: "\u5C0F\u96E8" },
{ i: "\uD83C\uDF08", t: "\u653E\u6674" }
];
var S = ["\uD83C\uDF38 \u6625\u5B63", "\u2600\uFE0F \u590F\u5B63", "\uD83C\uDF42 \u79CB\u5B63", "\u2744\uFE0F \u51AC\u5B63"];
var DECOR = {
fence: { n: "\u6728\u680F\u6746", e: "\uD83D\uDEE1\uFE0F", price: 50, max: 4, buff: { growth: 0.05, label: "\u751F\u957F+5%" } },
light: { n: "\u5C0F\u8DEF\u706F", e: "\uD83D\uDCA1", price: 80, max: 2, buff: { growth: 0.08, label: "\u751F\u957F+8%" } },
bench: { n: "\u957F\u6905", e: "\uD83E\uDD91", price: 120, max: 1, buff: { partner: 0.15, label: "\u68A6\u89D2\u5E38\u6765+15%" } },
gnome: { n: "\u56ED\u4E11", e: "\uD83E\uDDD9", price: 100, max: 2, buff: { xp: 0.15, label: "\u7ECF\u9A8C+15%" } },
windmill: { n: "\u98CE\u8F66", e: "\uD83C\uDF00", price: 150, max: 1, buff: { growth: 0.12, label: "\u751F\u957F+12%" } },
fountain: { n: "\u55B7\u6CC9", e: "\u26F7\uFE0F", price: 200, max: 1, buff: { water: 0.5, label: "\u81EA\u52A8\u4FDD\u6C34" } },
greenhouse: { n: "\u6E29\u5BA4", e: "\uD83C\uDFE1", price: 500, max: 1, buff: { water: 1, label: "\u81EA\u52A8\u6EE1\u4FDD\u6C34" } },
flowerPot: { n: "\u82B1\u67B6", e: "\uD83E\uDEB4", price: 120, max: 2, buff: { growth: 0.1, label: "\u751F\u957F+10%" } },
birdNest: { n: "\u9E1F\u5DE2", e: "\uD83D\uDC26", price: 150, max: 1, buff: { partner: 0.2, label: "\u68A6\u89D2\u5E38\u6765+20%" } },
windBell: { n: "\u98CE\u94C3", e: "\uD83C\uDF90", price: 130, max: 2, buff: { xp: 0.2, label: "\u7ECF\u9A8C+20%" } },
lantern: { n: "\u5F69\u706F", e: "\uD83C\uDF8F", price: 80, max: 3, buff: { growth: 0.06, label: "\u751F\u957F+6%" } }
};
var VISITORS = [
{ type: "butterfly", e: "\uD83E\uDE9B", n: "\u8774\u8776" },
{ type: "bee", e: "\uD83D\uDC1D", n: "\u871C\u8702" },
{ type: "bird", e: "\uD83D\uDC26", n: "\u5C0F\u9E1F" },
{ type: "ladybug", e: "\uD83D\uDC1E", n: "\u74E2\u866B" }
];
function wx() { var d = new Date(); return W[(d.getDate() + d.getMonth() + d.getHours()) % 4]; }
function sea() { return S[Math.floor(new Date().getMonth() / 3) % 4]; }
var data = load();
var selPlot = -1;
function stageInfo(plot) {
if (!plot) return null;
var tp = T[plot.type]; if (!tp) return null;
var now = Math.floor(Date.now() / 1000);
var elapsed = now - plot.planted;
var seaIdx = Math.floor(new Date().getMonth() / 3) % 4;
var seaBoost = (tp.ss === seaIdx) ? 1.3 : 0.85;
var w = wx();
var wBoost = (w.t === "\u6674\u6717") ? 1.1 : (w.t === "\u5C0F\u96E8") ? 0.9 : 1.0;
var boost = seaBoost * wBoost * (1 + decorBuffs().growth) * (plot.pot === 3 ? 1.6 : plot.pot === 2 ? 1.3 : 1);
var eff = Math.floor(elapsed * boost);
var stage = 0;
for (var i = 0; i < tp.g.length; i++) { if (eff >= tp.g[i]) stage = i + 1; else break; }
var stageMax = tp.g.length;
var bloomed = stage >= stageMax;
var wilted = bloomed && plot.bloomedAt && (now - plot.bloomedAt > WILT_SEC);
var progress = bloomed ? 1 : (eff - (stage > 0 ? tp.g.slice(0, stage).reduce(function (a, b) { return a + b; }, 0) : 0)) / (tp.g[stage] || 1);
var nextSec = bloomed ? 0 : Math.ceil((tp.g.slice(0, stage + 1).reduce(function (a, b) { return a + b; }, 0) - eff) / boost);
return { key: plot.type, name: tp.n, stage: stage, stageMax: stageMax, stageName: tp.sn[Math.min(stage, tp.sn.length - 1)], emoji: tp.e[Math.min(stage, tp.e.length - 1)], bloomed: bloomed, wilted: !!wilted, progress: progress, nextSec: nextSec, plantedBy: plot.by || "\u6211" };
}
function markBloomed() {
var changed = false;
var now = Math.floor(Date.now() / 1000);
for (var i = 0; i < data.p.length; i++) {
var plot = data.p[i];
if (!plot) continue;
var si = stageInfo(plot);
if (si && si.bloomed && !plot.bloomedAt) { plot.bloomedAt = now; changed = true; }
}
if (changed) save(data);
}
function waterLvl(plot) {
if (!plot || !plot.watered) return 0;
return Math.max(0, 1 - (Math.floor(Date.now() / 1000) - plot.watered) / WATER_SEC);
}
function gLv() { return Math.floor(Math.sqrt((data.exp || 0) / 10)) + 1; }
function gLvProg() { var lv = gLv(); var cur = (lv - 1) * (lv - 1) * 10; var nxt = lv * lv * 10; return { cur: data.exp - cur, max: nxt - cur, lv: lv }; }
function unlocked(type) { var tp = T[type]; if (!tp) return false; if (tp.rare) return false; return true; }
function decorBuffs() {
var b = { growth: 0, xp: 0, partner: 0, water: 0 };
var keys = Object.keys(DECOR);
for (var i = 0; i < keys.length; i++) {
var k = keys[i];
var cnt = data.decor[k] || 0;
if (cnt <= 0) continue;
var bf = DECOR[k].buff;
if (!bf) continue;
if (bf.growth) b.growth += bf.growth * cnt;
if (bf.xp) b.xp += bf.xp * cnt;
if (bf.partner) b.partner += bf.partner * cnt;
if (bf.water) b.water += bf.water * cnt;
}
return b;
}
function updDex(type, act) { if (!data.dex[type]) data.dex[type] = { p: 0, h: 0 }; if (act === "p") data.dex[type].p++; if (act === "h") data.dex[type].h++; }
function updSt(act, me) { var k = act; if (me) data.st[k] = (data.st[k] || 0) + 1; else data.st["m" + k] = (data.st["m" + k] || 0) + 1; }
function todayStr() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
function updDaily(act) {
var t = todayStr();
if (!data.daily || data.daily.day !== t) data.daily = { day: t, w: 0, h: 0, f: 0, done: false, buffed: false };
if (act === "w") data.daily.w++;
else if (act === "h") data.daily.h++;
else if (act === "f") data.daily.f++;
if (!data.daily.done && data.daily.w >= 5 && data.daily.h >= 3 && data.daily.f >= 1) {
data.daily.done = true;
data.exp = (data.exp || 0) + 50;
addLog("\u2605", "\u4ECA\u65E5\u4EFB\u52A1\u5B8C\u6210\uFF0C\u5956\u52B150\u7ECF\u9A8C");
}
}
var curWeather = wx();
var curSeason = sea();
function renderWeather() {
var wi = document.getElementById("garden-weather-ico");
var wt = document.getElementById("garden-weather-txt");
var ws = document.getElementById("garden-season");
if (wi) wi.textContent = curWeather.i;
if (wt) wt.textContent = curWeather.t;
if (ws) ws.textContent = curSeason;
var hr = new Date().getHours();
page.dataset.night = (hr >= 19 || hr < 6) ? "1" : "0";
page.dataset.season = String(Math.floor(new Date().getMonth() / 3) % 4);
}
function fmtRemain(sec) {
if (sec <= 0) return "";
var d = Math.floor(sec / 86400);
var h = Math.floor((sec % 86400) / 3600);
if (d > 0) return "\u8FD8\u9700 " + d + "\u5929" + (h > 0 ? " " + h + "\u65F6" : "");
if (h > 0) return "\u8FD8\u9700 " + h + "\u65F6";
var m = Math.floor(sec / 60);
return "\u8FD8\u9700 " + (m > 0 ? m : 1) + "\u5206";
}
function fmtShort(sec) {
if (sec <= 0) return "";
var d = Math.floor(sec / 86400);
var h = Math.floor((sec % 86400) / 3600);
if (d > 0) return d + "\u5929";
if (h > 0) return h + "\u65F6";
var m = Math.floor(sec / 60);
return (m > 0 ? m : 1) + "\u5206";
}
function buildPlotInner(plot, si, wl) {
var h = "";
if (plot && plot.pot && plot.pot > 1) h += "<span class=\"garden-pot-mark\">" + (plot.pot === 3 ? "\u8C6A\u534E" : "\u9AD8\u7EA7") + "</span>";
if (si) {
var emoji = si.wilted ? "\uD83E\uDD40" : si.emoji;
h += "<span class=\"garden-plant-emoji\">" + emoji + "</span>";
h += "<span class=\"garden-plant-name\">" + si.name + "</span>";
if (si.wilted) {
h += "<span class=\"garden-plant-stage wilted-stage\">\u5DF2\u51CB\u8C22</span>";
} else if (si.bloomed) {
h += "<span class=\"garden-plant-stage\">\u6210\u719F</span>";
} else {
h += "<span class=\"garden-plant-stage\">" + fmtShort(si.nextSec) + "</span>";
h += "<div class=\"garden-grow-bar\"><div class=\"garden-grow-fill\" style=\"width:" + Math.round(si.progress * 100) + "%\"></div></div>";
}
if (wl > 0) h += "<div class=\"garden-water-bar\"><div class=\"garden-water-fill\" style=\"width:" + Math.round(wl * 100) + "%\"></div></div>";
} else {
h += "<span class=\"garden-plant-emoji\">\uD83C\uDF31</span>";
h += "<span class=\"garden-plot-empty-txt\">\u7A7A\u5730</span>";
}
return h;
}
var emptyFolded = false;
function foldTileInner(empties) {
return "<span class=\"garden-plant-emoji\">🌱</span><span>空地 ×" + empties + "</span><span class=\"garden-fold-hint\">" + (emptyFolded ? "点开" : "收起") + "</span>";
}
function renderGrid() {
var grid = document.getElementById("garden-grid");
if (!grid) return;
var empties = 0;
for (var e0 = 0; e0 < data.p.length; e0++) if (!data.p[e0]) empties++;
var showFold = empties > 0;
var visible = [];
for (var v0 = 0; v0 < data.p.length; v0++) { if (data.p[v0] || !emptyFolded) visible.push(v0); }
if (showFold) visible.push(-1); // -1 = 折叠砖
if (grid.children.length !== visible.length) {
var hf = "";
for (var i = 0; i < visible.length; i++) {
var idx = visible[i];
if (idx < 0) { hf += "<div class=\"garden-fold-tile\" data-fold=\"1\" role=\"button\">" + foldTileInner(empties) + "</div>"; continue; }
var plot = data.p[idx];
var si = stageInfo(plot);
var wl = waterLvl(plot);
var cls = "garden-plot" + (si ? "" : " empty") + (wl > 0 ? " watered" : "") + (selPlot === idx ? " selected" : "") + (si && si.bloomed ? " bloomed" : "") + (si && si.wilted ? " wilted" : "") + (plot && T[plot.type] && T[plot.type].rare ? " rare" : "");
hf += "<div class=\"" + cls + "\" data-idx=\"" + idx + "\">" + buildPlotInner(plot, si, wl) + "</div>";
}
grid.innerHTML = hf;
return;
}
for (var j = 0; j < visible.length; j++) {
var idx2 = visible[j];
var el = grid.children[j];
if (idx2 < 0) {
var fsig = "fold|" + empties + "|" + (emptyFolded ? 1 : 0);
if (el.getAttribute("data-sig") !== fsig) { el.setAttribute("data-sig", fsig); el.innerHTML = foldTileInner(empties); }
continue;
}
var p = data.p[idx2];
var s = stageInfo(p);
var w = waterLvl(p);
var c = "garden-plot" + (s ? "" : " empty") + (w > 0 ? " watered" : "") + (selPlot === idx2 ? " selected" : "") + (s && s.bloomed ? " bloomed" : "") + (s && s.wilted ? " wilted" : "") + (p && T[p.type] && T[p.type].rare ? " rare" : "");
var em = s ? (s.wilted ? "\uD83E\uDD40" : s.emoji) : "\uD83C\uDF31";
var st = s ? (s.wilted ? "\u5DF2\u51CB\u8C22" : s.bloomed ? "\u6210\u719F" : fmtShort(s.nextSec)) : "\u7A7A\u5730";
var pg = s && !s.bloomed && !s.wilted ? Math.floor(s.progress * 10) : -1;
var wp = w > 0 ? Math.floor(w * 10) : 0;
var sig = c + "|" + em + "|" + st + "|" + pg + "|" + wp + "|" + (p && p.pot || 1);
if (el.getAttribute("data-sig") === sig) continue;
el.setAttribute("data-sig", sig);
el.setAttribute("data-idx", idx2);
el.className = c;
el.innerHTML = buildPlotInner(p, s, w);
}
}
var showLogAll = false;
function renderLog() {
var el = document.getElementById("garden-log-list");
if (!el) return;
var all = data.l || [];
var entries = (showLogAll ? all : all.slice(-20)).slice().reverse();
var title = document.querySelector("#garden-log .garden-log-title");
if (title) {
var tg = document.getElementById("garden-log-toggle");
if (!tg) {
tg = document.createElement("button");
tg.id = "garden-log-toggle";
tg.className = "garden-log-toggle";
tg.addEventListener("click", function () { showLogAll = !showLogAll; renderLog(); });
title.appendChild(tg);
}
tg.textContent = all.length ? (showLogAll ? "收起" : "查看全部 " + all.length + " 条") : "";
tg.style.display = all.length ? "" : "none";
}
if (!entries.length) { el.innerHTML = "<div class=\"garden-log-item\">\u8FD8\u6CA1\u6709\u8BB0\u5F55\uFF0C\u5F00\u59CB\u6253\u7406\u82B1\u56ED\u5427</div>"; return; }
var today = new Date(); today.setHours(0, 0, 0, 0);
var h = "";
entries.forEach(function (e) {
var tm = e.tm ? new Date(e.tm * 1000) : new Date();
var ts = tm.getHours().toString().padStart(2, "0") + ":" + tm.getMinutes().toString().padStart(2, "0");
if (showLogAll && tm < today) ts = (tm.getMonth() + 1) + "-" + tm.getDate() + " " + ts;
var who = (e.who || ""), act = (e.act || "");
if (window.taFit) { who = window.taFit(who); act = window.taFit(act); }
h += "<div class=\"garden-log-item\"><span class=\"who\">" + who + "</span><span class=\"act\">" + act + "</span><span class=\"tm\">" + ts + "</span></div>";
});
el.innerHTML = h;
}
function addLog(who, act) {
data.l.push({ who: who, act: act, tm: Math.floor(Date.now() / 1000) });
if (data.l.length > 300) data.l = data.l.slice(-300);
}
function updWaterStreak() {
var t = todayStr();
if (data.lastWaterDay === t) return;
var d = new Date(); d.setDate(d.getDate() - 1);
var y = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
if (data.lastWaterDay === y) data.waterStreak = (data.waterStreak || 0) + 1;
else data.waterStreak = 1;
data.lastWaterDay = t;
}
function waterPlot(idx) {
if (idx < 0 || idx >= data.p.length) return;
var plot = data.p[idx];
if (!plot) return;
if (!plot.watered) plot.watered = Math.floor(Date.now() / 1000);
else { var sec = Math.floor(Date.now() / 1000) - plot.watered; if (sec < 3600) return; plot.watered = Math.floor(Date.now() / 1000); }
var si = stageInfo(plot);
plot.planted = Math.max(0, plot.planted - 14400);
addLog("\u6211", "\u7ED9 " + (si ? si.name : "\u7A7A\u5730") + " \u6D47\u4E86\u6C34");
updSt("w", true);
updDaily("w");
updWaterStreak();
fxAtPlot(idx, "fx-water", 900);
if (Math.random() < 0.08) { var pn3 = pn(); addLog(pn3, "\u770B\u5230\u4F60\u5728\u6D47\u6C34\uFF0C\u4E5F\u6765\u5E2E\u5FD9\u4E86~"); partnerAct(true); }
save(data); renderAll();
}
function plantSeed(idx, type) {
if (idx < 0 || idx >= data.p.length) return;
if (data.p[idx]) return;
var tp = T[type]; if (!tp) return;
data.lastSeed = type;
data.p[idx] = { type: type, planted: Math.floor(Date.now() / 1000), by: "\u6211" };
addLog("\u6211", "\u79CD\u4E0B\u4E86\u4E00\u68F5 " + tp.n + (tp.rare ? " \u2728" : ""));
updDex(type, "p");
updSt("p", true);
save(data); renderAll();
}
function dropRareSeed() {
if (Math.random() > 0.05) return null;
var rareKeys = Object.keys(T).filter(function (k) { return T[k].rare; });
if (!rareKeys.length) return null;
var k = rareKeys[Math.floor(Math.random() * rareKeys.length)];
if (!data.rareInv) data.rareInv = {};
data.rareInv[k] = (data.rareInv[k] || 0) + 1;
return k;
}
function fxAtPlot(idx, cls, dur) {
var plot = page.querySelector('.garden-plot[data-idx="' + idx + '"]');
if (!plot) return;
var fx = document.createElement("div");
fx.className = "garden-fx " + cls;
plot.appendChild(fx);
setTimeout(function () { if (fx.parentNode) fx.remove(); }, dur || 900);
}
function plotEntitled() {
var lv = gLv();
return PLOTS + (lv >= 3 ? 2 : 0) + (lv >= 5 ? 2 : 0) + (lv >= 8 ? 2 : 0) + (lv >= 12 ? 4 : 0);
}
function plotCount() {
return data.plotN || PLOTS;
}
function syncPlots() {
var n = plotCount();
while (data.p.length < n) data.p.push(null);
if (data.p.length > n) data.p = data.p.slice(0, n);
}
function checkLevelUp() {
var lv = gLv();
if (!data.lvSeen) data.lvSeen = 1;
if (data.lvSeen < lv) {
var old = data.lvSeen;
data.lvSeen = lv;
save(data);
var msgs = [];
if (old < 3 && lv >= 3) msgs.push("Lv.3 解锁 2 个新地块开垦资格");
if (old < 5 && lv >= 5) msgs.push("Lv.5 解锁 2 个新地块开垦资格");
if (old < 8 && lv >= 8) msgs.push("Lv.8 解锁 2 个新地块开垦资格");
if (old < 12 && lv >= 12) msgs.push("Lv.12 解锁 4 个新地块开垦资格");
var mile = [3, 5, 8, 12].filter(function (m) { return old < m && lv >= m; });
if (mile.length) {
var rareKsM = Object.keys(T).filter(function (k) { return T[k].rare; });
if (rareKsM.length) {
var rkM = rareKsM[Math.floor(Math.random() * rareKsM.length)];
if (!data.rareInv) data.rareInv = {};
data.rareInv[rkM] = (data.rareInv[rkM] || 0) + 1;
msgs.push("🎁 里程碑奖励：稀有种子「" + T[rkM].n + "」×1（不开垦新地块也照样拿）");
}
}
if (msgs.length) {
msgs.push("（工具条点「开垦」才真正增加地块；不开垦、小花园精养也完全不影响升级和奖励）");
msgs.forEach(function (m) { addLog("\u2605", m); });
if (window.openModal) window.openModal("\uD83C\uDF89 \u5347\u7EA7\u89E3\u9501", "", function () {}, { pills: [{ label: "\u597D\u7684", value: "ok" }], noInput: true, staticText: msgs.join("\n") });
}
}
}
function checkLoginReward() {
var t = todayStr();
if (data.lastLoginDay === t) return;
var d = new Date(); d.setDate(d.getDate() - 1);
var y = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
if (data.lastLoginDay === y) data.loginStreak = (data.loginStreak || 0) + 1;
else data.loginStreak = 1;
data.lastLoginDay = t;
var expGain = 10 + data.loginStreak;
data.exp = (data.exp || 0) + expGain;
var msg = "\u6BCF\u65E5\u6253\u7406 +" + expGain + "\u7ECF\u9A8C\uFF08\u8FDE\u7EED " + data.loginStreak + " \u5929\uFF09";
var gotRare = null;
if (data.loginStreak % 7 === 0) {
var rareKeys = Object.keys(T).filter(function (k) { return T[k].rare; });
if (rareKeys.length) {
gotRare = rareKeys[Math.floor(Math.random() * rareKeys.length)];
if (!data.rareInv) data.rareInv = {};
data.rareInv[gotRare] = (data.rareInv[gotRare] || 0) + 1;
}
}
addLog("\u2605", msg + (gotRare ? " \u2728\u4FDD\u5E95\u7A00\u6709\u79CD\u5B50" + T[gotRare].n : ""));
save(data);
if (gotRare && window.openModal) window.openModal("\u2728 \u8FDE\u7EED\u767B\u5F55\u5956\u52B1", "", function () {}, { pills: [{ label: "\u597D\u7684", value: "ok" }], noInput: true, staticText: "\u8FDE\u7EED\u6253\u7406 " + data.loginStreak + " \u5929\n\u83B7\u5F97\u7A00\u6709\u79CD\u5B50\uFF1A" + T[gotRare].n });
}
function rollQuality() {
var r = Math.random();
if (r < 0.05) return "p";
if (r < 0.30) return "f";
return "n";
}
function addInvQual(type, q) {
data.inv[type] = (data.inv[type] || 0) + 1;
if (!data.qual) data.qual = {};
if (!data.qual[type]) data.qual[type] = { n: 0, f: 0, p: 0 };
data.qual[type][q] = (data.qual[type][q] || 0) + 1;
}
function qualMul(q) { return q === "p" ? 2 : q === "f" ? 1.5 : 1; }
function qualLabel(q) { return q === "p" ? "【完美】" : q === "f" ? "【优质】" : ""; }
function harvestCoinFen(q, wilted) { return wilted ? 130 : q === "p" ? 5200 : q === "f" ? 1314 : 520; }
function grantHarvestCoin(q, wilted) {
try {
if (typeof window.giftWalletChange !== "function") return null;
var ck = "ml2_coin_garden_" + new Date().toISOString().slice(0, 10);
var cur = Number(s.get(ck)) || 0;
var cap = 52000;
if (cur >= cap) return null;
var fen = Math.min(harvestCoinFen(q, wilted), cap - cur);
s.set(ck, String(cur + fen));
window.giftWalletChange(fen, fen, "花园收花");
return fen;
} catch (e) { return null; }
}
function coinTxt(fen) { return "🪙 双方心意币各 +¥" + (fen / 100).toFixed(2); }
var HYBRIDS = [
{ a: "rose", b: "sakura", r: "flameRose" },
{ a: "rose", b: "clover", r: "blueRose" },
{ a: "sunflower", b: "daisy", r: "goldSun" },
{ a: "lotus", b: "lavender", r: "nightLotus" },
{ a: "clover", b: "camellia", r: "rainbowClover" },
{ a: "lily", b: "orchid", r: "crystalOrchid" },
{ a: "peony", b: "jasmine", r: "starLily" },
{ a: "maple", b: "wheat", r: "phoenix" },
{ a: "iris", b: "lavender", r: "moonFlower" },
{ a: "lily", b: "clover", r: "iceRose" }
];
function ensureHybridBtn() {
if (document.getElementById("garden-tool-hybrid")) return;
var tb = document.getElementById("garden-toolbar");
if (!tb) return;
var btn = document.createElement("button");
btn.id = "garden-tool-hybrid";
btn.className = "garden-tool hybrid";
btn.dataset.tool = "hybrid";
btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 21h10l-1.5-5h-7z"/><path d="M12 16v-4"/><circle cx="8" cy="8" r="3"/><circle cx="16" cy="8" r="3"/></svg><span class="garden-tool-label">\u6742\u4EA4</span>';
tb.appendChild(btn);
}
function ensureUpgradeBtn() {
if (document.getElementById("garden-tool-upgrade")) return;
var tb = document.getElementById("garden-toolbar");
if (!tb) return;
var btn = document.createElement("button");
btn.id = "garden-tool-upgrade";
btn.className = "garden-tool upgrade";
btn.dataset.tool = "upgrade";
btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.5 7h7.5l-6 4.5 2.5 7.5-6.5-4.5-6.5 4.5 2.5-7.5-6-4.5h7.5z"/></svg><span class="garden-tool-label">\u5347\u7EA7</span>';
tb.appendChild(btn);
}
function ensureReclaimBtn() {
if (document.getElementById("garden-tool-reclaim")) return;
var tb = document.getElementById("garden-toolbar");
if (!tb) return;
var btn = document.createElement("button");
btn.id = "garden-tool-reclaim";
btn.className = "garden-tool reclaim";
btn.dataset.tool = "reclaim";
btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l5.5-5.5"/><path d="M9.5 14.5L17 7l2.5 2.5-7.5 7.5z"/><path d="M15 4.5L19.5 9"/></svg><span class="garden-tool-label">\u5F00\u58A6</span>';
tb.appendChild(btn);
var sb = document.createElement("button");
sb.id = "garden-tool-shrink";
sb.className = "garden-tool shrink";
sb.dataset.tool = "shrink";
sb.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14v6h6"/><path d="M20 10V4h-6"/><path d="M14 10l6-6"/><path d="M4 14l6 6"/></svg><span class="garden-tool-label">收地</span>';
tb.appendChild(sb);
}
var MIN_PLOTS = 4;
function shrinkPlots() {
var from = data.plotN || PLOTS;
var selEmpty = (selPlot >= 0 && selPlot < data.p.length && !data.p[selPlot]) ? selPlot : -1;
if (selEmpty >= 0) {
if (from <= MIN_PLOTS) {
if (window.openModal) window.openModal("收回地块", "", function () {}, { pills: [{ label: "好的", value: "ok" }], noInput: true, staticText: "最少保留 " + MIN_PLOTS + " 块地，不能再收啦" });
return;
}
var reclaimOne = function () {
data.p.splice(selEmpty, 1);
data.plotN = Math.max(MIN_PLOTS, from - 1);
syncPlots();
selPlot = -1;
addLog("★", "收回了第 " + (selEmpty + 1) + " 块空地，花园现有 " + data.p.length + " 块地");
save(data); renderAll();
};
if (!window.openModal) { reclaimOne(); return; }
window.openModal("收回地块", "", function (v) { if (v === "1") reclaimOne(); }, { pills: [{ label: "收回这块", value: "1" }, { label: "再想想", value: "0" }], noInput: true, staticText: "收回第 " + (selEmpty + 1) + " 块空地？\n后面的花会自动前移一格；有花的地块不会被动到。" });
return;
}
var cur = from;
while (cur > MIN_PLOTS && !data.p[cur - 1]) cur--;
if (cur === from) {
var onFlower = selPlot >= 0 && data.p[selPlot];
var msg = onFlower
? "选中的地块有花，不能收回。\n想收它请先「收获」，或先点选一块空地再点「收地」。"
: "没有可收的空地（最少保留 " + MIN_PLOTS + " 块）\n想收回中间的空地：先点选那块空地，再点「收地」。\n有花的地块不会被收回，收掉的地随时可再开垦";
if (window.openModal) window.openModal("收回地块", "", function () {}, { pills: [{ label: "好的", value: "ok" }], noInput: true, staticText: msg });
return;
}
if (!window.openModal) { data.plotN = cur; syncPlots(); save(data); renderAll(); return; }
window.openModal("收回地块", "", function (v) {
if (v !== "1") return;
data.plotN = cur;
syncPlots();
addLog("★", "收回了 " + (from - cur) + " 块空地，花园现有 " + cur + " 块地");
save(data); renderAll();
}, { pills: [{ label: "收回 " + (from - cur) + " 块", value: "1" }, { label: "再想想", value: "0" }], noInput: true, staticText: "把尾部 " + (from - cur) + " 块空地收回，保留 " + cur + " 块？\n只收空地，种了花的地不受影响；以后想用随时再开垦" });
}
function ensureReplantBtn() {
if (document.getElementById("garden-tool-replant")) return;
var tb = document.getElementById("garden-toolbar");
if (!tb) return;
var btn = document.createElement("button");
btn.id = "garden-tool-replant";
btn.className = "garden-tool replant batch";
btn.dataset.tool = "replant";
btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-8"/><path d="M12 13c-3 0-5-2-5-5 3 0 5 2 5 5z"/><path d="M12 13c3 0 5-2 5-5-3 0-5 2-5 5z"/><path d="M5 21h14"/></svg><span class="garden-tool-label">\u8865\u79CD</span>';
tb.appendChild(btn);
}
function reclaimPlots() {
var ent = plotEntitled();
var cur = data.plotN || PLOTS;
if (cur >= ent) {
if (window.openModal) window.openModal("\u5F00\u58A6\u65B0\u5730\u5757", "", function () {}, { pills: [{ label: "\u597D\u7684", value: "ok" }], noInput: true, staticText: "\u5F53\u524D " + cur + " \u5757\u5730\u5DF2\u5168\u90E8\u5F00\u58A6\n\u4E0B\u6B21\u5347\u7EA7\u53EF\u518D\u89E3\u9501\u65B0\u5730\u5757\u7684\u5F00\u58A6\u8D44\u683C\uFF08Lv.3/5/8 \u5404 +2\uFF0CLv.12 +4\uFF09" });
return;
}
if (!window.openModal) { data.plotN = ent; data.pnUser = 1; syncPlots(); save(data); renderAll(); return; }
window.openModal("\u5F00\u58A6\u65B0\u5730\u5757", "", function (v) {
if (v !== "1") return;
data.plotN = ent;
data.pnUser = 1; // FIX 2026-09-16 #601e：用户手动开垦过 → load() 的存量缩地不再生效
syncPlots();
addLog("\u2605", "\u5F00\u58A6\u4E86 " + (ent - cur) + " \u4E2A\u65B0\u5730\u5757\uFF0C\u82B1\u56ED\u73B0\u6709 " + data.p.length + " \u5757\u5730");
save(data); renderAll();
}, { pills: [{ label: "\u5F00\u58A6 " + (ent - cur) + " \u5757", value: "1" }, { label: "\u518D\u60F3\u60F3", value: "0" }], noInput: true, staticText: "\u628A\u5730\u5757\u4ECE " + cur + " \u5757\u6269\u5230 " + ent + " \u5757\uFF1F\n\u5730\u5757\u8D8A\u591A\u6D47\u6C34\u6536\u83B7\u8D8A\u5FD9\uFF0C\u4E5F\u53EF\u4EE5\u4FDD\u6301\u5C0F\u82B1\u56ED\u7CBE\u517B\u54E6\n\uFF08\u4EE5\u540E\u968F\u65F6\u53EF\u4EE5\u518D\u5F00\u58A6\uFF0C\u5730\u5757\u4E0D\u4F1A\u81EA\u52A8\u589E\u52A0\uFF09" });
}
function replantAll() {
var empties = [];
for (var i = 0; i < data.p.length; i++) if (!data.p[i]) empties.push(i);
if (!empties.length) { toast("\u6CA1\u6709\u7A7A\u5730\u5757\u5566"); return; }
var seed = (data.lastSeed && T[data.lastSeed] && !T[data.lastSeed].rare) ? data.lastSeed : null;
if (!seed) { var ks = Object.keys(T).filter(function (k) { return unlocked(k); }); seed = ks.length ? ks[0] : null; }
if (!seed) return;
var now = Math.floor(Date.now() / 1000);
empties.forEach(function (i) {
data.p[i] = { type: seed, planted: now, by: "\u6211" };
updDex(seed, "p"); updSt("p", true);
});
addLog("\u6211", "\u4E00\u952E\u8865\u79CD " + empties.length + " \u682A " + T[seed].n);
if (Math.random() < 0.08) { var pn4 = pn(); addLog(pn4, "\u770B\u5230\u4F60\u5728\u8865\u79CD\uFF0C\u4E5F\u6765\u5E2E\u5FD9\u4E86~"); partnerAct(true); }
save(data); renderAll();
}
function hybridPlot(idx) {
var plot = data.p[idx];
if (!plot) return;
var si = stageInfo(plot);
if (!si) return;
var neighbors = [idx - 1, idx + 1, idx - 4, idx + 4];
var target = -1;
for (var i = 0; i < neighbors.length; i++) {
var ni = neighbors[i];
if (ni < 0 || ni >= data.p.length) continue;
if (!data.p[ni]) continue;
var nsi = stageInfo(data.p[ni]);
if (nsi && nsi.stage === si.stage && data.p[ni].type !== plot.type) { target = ni; break; }
}
if (target < 0) {
if (window.openModal) window.openModal("\u6742\u4EA4", "", function () {}, { pills: [{ label: "\u597D\u7684", value: "ok" }], noInput: true, staticText: "\u9700\u8981\u76F8\u90BB\u4E14\u540C\u9636\u6BB5\u7684\u4E0D\u540C\u82B1\u6735" });
return;
}
var recipe = null;
for (var j = 0; j < HYBRIDS.length; j++) {
var h = HYBRIDS[j];
if ((h.a === plot.type && h.b === data.p[target].type) || (h.b === plot.type && h.a === data.p[target].type)) { recipe = h; break; }
}
if (!recipe) {
if (window.openModal) window.openModal("\u6742\u4EA4", "", function () {}, { pills: [{ label: "\u597D\u7684", value: "ok" }], noInput: true, staticText: si.name + " \u548C " + stageInfo(data.p[target]).name + " \u6682\u65E0\u6742\u4EA4\u914D\u65B9\uFF0C\u8BD5\u8BD5\u5176\u4ED6\u7EC4\u5408\u5427" });
return;
}
var n1 = si.name, n2 = stageInfo(data.p[target]).name;
fxAtPlot(idx, "fx-harvest", 1000); fxAtPlot(target, "fx-harvest", 1000);
data.p[idx] = null; data.p[target] = null;
if (!data.rareInv) data.rareInv = {};
data.rareInv[recipe.r] = (data.rareInv[recipe.r] || 0) + 1;
if (!data.hybridFound) data.hybridFound = {};
data.hybridFound[recipe.a + "+" + recipe.b] = true;
addLog("\u2605", n1 + " \u00d7 " + n2 + " \u6742\u4EA4\u6210\u529F\uFF0C\u83B7\u5F97 " + T[recipe.r].n + " \u79CD\u5B50 \u2728");
if (window.openModal) window.openModal("\u2728 \u6742\u4EA4\u6210\u529F", "", function () {}, { pills: [{ label: "\u597D\u7684", value: "ok" }], noInput: true, staticText: n1 + " \u00d7 " + n2 + "\n\u83B7\u5F97\u7A00\u6709\u79CD\u5B50\uFF1A" + T[recipe.r].n });
save(data); renderAll();
}
function upgradePlot(idx) {
if (idx < 0 || idx >= data.p.length) return;
var plot = data.p[idx];
if (!plot) { if (window.openModal) window.openModal("\u5347\u7EA7\u82B1\u76C6", "", function () {}, { pills: [{ label: "\u597D\u7684", value: "ok" }], noInput: true, staticText: "\u8BF7\u5148\u5728\u8BE5\u5730\u5757\u79CD\u690D\u82B1\u6735\uFF0C\u518D\u5347\u7EA7\u82B1\u76C6" }); return; }
var cur = plot.pot || 1;
if (cur >= 3) { if (window.openModal) window.openModal("\u5347\u7EA7\u82B1\u76C6", "", function () {}, { pills: [{ label: "\u597D\u7684", value: "ok" }], noInput: true, staticText: "\u82B1\u76C6\u5DF2\u6EE1\u7EA7\uFF08\u8C6A\u534E\uFF09\uFF0C\u65E0\u6CD5\u518D\u5347\u7EA7" }); return; }
var cost = cur === 1 ? 100 : 300;
var exp = data.exp || 0;
if (exp < cost) { if (window.openModal) window.openModal("\u5347\u7EA7\u82B1\u76C6", "", function () {}, { pills: [{ label: "\u597D\u7684", value: "ok" }], noInput: true, staticText: "\u7ECF\u9A8C\u4E0D\u8DB3\uFF0C\u5347\u7EA7\u82B1\u76C6\u9700\u8981 " + cost + " \u7ECF\u9A8C\uFF08\u5F53\u524D " + exp + "\uFF09" }); return; }
data.exp = exp - cost;
plot.pot = cur + 1;
var nm = stageInfo(plot) ? stageInfo(plot).name : "\u82B1\u76C6";
addLog("\u2605", nm + " \u82B1\u76C6\u5347\u7EA7\u4E3A " + (cur + 1 === 3 ? "\u8C6A\u534E" : "\u9AD8\u7EA7") + "\uFF08-" + cost + "\u7ECF\u9A8C\uFF09");
fxAtPlot(idx, "fx-fert", 800);
save(data); renderAll();
}
function fertilizePlot(idx) {
if (idx < 0 || idx >= data.p.length) return;
var plot = data.p[idx];
if (!plot) return;
plot.planted = Math.max(0, plot.planted - 43200);
var si = stageInfo(plot);
addLog("\u6211", "\u7ED9 " + (si ? si.name : "\u7A7A\u5730") + " \u65BD\u4E86\u80A5");
updSt("f", true);
updDaily("f");
fxAtPlot(idx, "fx-fert", 800);
if (Math.random() < 0.08) { var pn3 = pn(); addLog(pn3, "\u770B\u5230\u4F60\u5728\u65BD\u80A5\uFF0C\u4E5F\u6765\u5E2E\u5FD9\u4E86~"); partnerAct(true); }
save(data); renderAll();
}
function harvestPlot(idx) {
if (idx < 0 || idx >= data.p.length) return;
var plot = data.p[idx];
if (!plot) return;
var si = stageInfo(plot);
if (!si || !si.bloomed) return;
var name = si.name;
var type = plot.type;
var tp = T[type];
var wilted = si.wilted;
var q = rollQuality();
data.p[idx] = null;
var xpg = Math.round((tp ? tp.xp : 10) * (1 + decorBuffs().xp) * (wilted ? 0.5 : 1) * qualMul(q));
data.exp = (data.exp || 0) + xpg;
addInvQual(type, q);
if (wilted) data.wiltedSeen = true;
updDex(type, "h");
updSt("h", true);
updDaily("h");
var dropped = dropRareSeed();
fxAtPlot(idx, "fx-harvest", 1000);
addLog("\u6211", "\u6536\u83B7\u4E86 " + name + qualLabel(q) + (wilted ? "\uFF08\u5DF2\u51CB\u8C22\uFF09" : "") + " (+" + xpg + "\u7ECF\u9A8C)" + (dropped ? " \u2728\u83B7\u5F97\u7A00\u6709\u79CD\u5B50" + T[dropped].n : ""));
var coinGot = grantHarvestCoin(q, wilted);
if (coinGot) addLog("\u6211", "\u6536\u82B1\u5956\u52B1\u5230\u8D26 " + coinTxt(coinGot));
save(data); renderAll();
}
function partnerAct(silent, used) {
var pName = pn();
var r = Math.random();
var emptyPlots = [];
var plantedPlots = [];
var bloomedPlots = [];
var dryPlots = [];
for (var i = 0; i < data.p.length; i++) {
if (!data.p[i]) emptyPlots.push(i);
else {
plantedPlots.push(i);
var si = stageInfo(data.p[i]);
if (si && si.bloomed) bloomedPlots.push(i);
if (waterLvl(data.p[i]) < 0.3) dryPlots.push(i);
}
}
bloomedPlots.sort(function (a, b) {
var ba = (data.p[a] && data.p[a].bloomedAt) || 0;
var bb = (data.p[b] && data.p[b].bloomedAt) || 0;
return ba - bb;
});
function pick(arr) {
if (!arr || !arr.length) return -1;
var avail = arr;
if (used && used.length) {
avail = arr.filter(function (x) { return used.indexOf(x) < 0; });
if (!avail.length) avail = arr;
}
var idx = avail[Math.floor(Math.random() * avail.length)];
if (used) used.push(idx);
return idx;
}
var acted = false;
var actType;
if (r < 0.15) actType = "plant";
else if (r < 0.35) actType = "water";
else if (r < 0.50) actType = "waterall";
else if (r < 0.65) actType = "harvest";
else if (r < 0.78) actType = "harvestall";
else if (r < 0.90) actType = "fertilize";
else actType = "patrol";
if (actType === "plant" && emptyPlots.length > 0) {
var idx = pick(emptyPlots);
var keys = Object.keys(T).filter(function (k) { return unlocked(k); });
if (keys.length > 0) {
var t = keys[Math.floor(Math.random() * keys.length)];
var tp = T[t];
data.p[idx] = { type: t, planted: Math.floor(Date.now() / 1000), by: pName };
addLog(pName, "\u79CD\u4E0B\u4E86\u4E00\u68F5 " + tp.n);
updDex(t, "p"); updSt("p", false);
acted = true;
}
} else if (actType === "water" && dryPlots.length > 0) {
var idx = pick(dryPlots);
var si = stageInfo(data.p[idx]);
data.p[idx].watered = Math.floor(Date.now() / 1000);
data.p[idx].planted = Math.max(0, data.p[idx].planted - 7200);
addLog(pName, "\u7ED9 " + (si ? si.name : "\u690D\u7269") + " \u6D47\u4E86\u6C34");
updSt("w", false);
acted = true;
} else if (actType === "waterall" && dryPlots.length > 0) {
var wcnt = 0;
for (var pi = 0; pi < data.p.length; pi++) {
if (data.p[pi] && waterLvl(data.p[pi]) < 0.3) {
data.p[pi].watered = Math.floor(Date.now() / 1000);
data.p[pi].planted = Math.max(0, data.p[pi].planted - 7200);
wcnt++;
}
}
if (wcnt > 0) { addLog(pName, "\u4E00\u952E\u6D47\u4E86 " + wcnt + " \u68F5\u690D\u7269"); updSt("w", false); acted = true; }
} else if (actType === "harvest" && bloomedPlots.length > 0) {
var idx = pick(bloomedPlots);
var si = stageInfo(data.p[idx]);
var name = si ? si.name : "\u690D\u7269";
var type = data.p[idx].type;
var tp = T[type];
var wilted = si ? si.wilted : false;
var emoji = wilted ? "\uD83E\uDD40" : (tp ? tp.e[tp.e.length - 1] : "\uD83C\uDF37");
var pq = rollQuality();
data.p[idx] = null;
var xpg = Math.round((tp ? tp.xp : 10) * (1 + decorBuffs().xp) * (wilted ? 0.5 : 1) * qualMul(pq));
data.exp = (data.exp || 0) + xpg;
updDex(type, "h"); updSt("h", false);
if (Math.random() < 0.3) {
addLog(pName, "\u9001\u4F60\u4E00\u6735 " + name + qualLabel(pq) + (wilted ? "\uFF08\u5E72\u82B1\uFF09" : "") + " \uD83D\uDC95");
var gmsg = wilted ? "\u8FD9\u6735" + name + "\u5FEB\u51CB\u4E86\uFF0C\u8D76\u7D27\u9001\u4F60~" : "\u521A\u6458\u7684" + name + "\u9001\u7ED9\u4F60\uFF0C\u6536\u597D\u54E6~";
if (window.chatSendFlower) { try { window.chatSendFlower(emoji, name, gmsg, true); } catch (e) {} }
} else {
addInvQual(type, pq);
addLog(pName, "\u6536\u83B7\u4E86 " + name + qualLabel(pq) + (wilted ? "\uFF08\u5DF2\u51CB\u8C22\uFF09" : "") + " (+" + xpg + "\u7ECF\u9A8C)");
}
if (Math.random() < 0.03) {
var rareKs = Object.keys(T).filter(function(k){return T[k].rare;});
if (rareKs.length) {
var rk = rareKs[Math.floor(Math.random()*rareKs.length)];
if (!data.rareInv) data.rareInv = {};
data.rareInv[rk] = (data.rareInv[rk]||0) + 1;
addLog(pName, "\u7559\u4E0B\u4E86\u4E00\u9897" + T[rk].n + "\u7684\u79CD\u5B50 \u2728");
}
}
acted = true;
} else if (actType === "harvestall" && bloomedPlots.length > 0) {
var hcnt = 0;
for (var pi = 0; pi < data.p.length; pi++) {
if (!data.p[pi]) continue;
var si2 = stageInfo(data.p[pi]);
if (!si2 || !si2.bloomed) continue;
var tp2 = T[data.p[pi].type];
var tpk = data.p[pi].type;
var wilted2 = si2.wilted;
var pq2 = rollQuality();
data.p[pi] = null;
var xpg2 = Math.round((tp2 ? tp2.xp : 10) * (1 + decorBuffs().xp) * (wilted2 ? 0.5 : 1) * qualMul(pq2));
data.exp = (data.exp || 0) + xpg2;
addInvQual(tpk, pq2);
updDex(tpk, "h"); updSt("h", false);
hcnt++;
}
if (hcnt > 0) { addLog(pName, "\u4E00\u952E\u6536\u83B7 " + hcnt + " \u6735\u82B1"); acted = true; }
if (hcnt > 0 && Math.random() < 0.03) {
var rareKs2 = Object.keys(T).filter(function(k2){return T[k2].rare;});
if (rareKs2.length) {
var rk2 = rareKs2[Math.floor(Math.random()*rareKs2.length)];
if (!data.rareInv) data.rareInv = {};
data.rareInv[rk2] = (data.rareInv[rk2]||0) + 1;
addLog(pName, "\u7559\u4E0B\u4E86\u4E00\u9897" + T[rk2].n + "\u7684\u79CD\u5B50 \u2728");
}
}
} else if (actType === "fertilize" && plantedPlots.length > 0) {
var idx = pick(plantedPlots);
var si = stageInfo(data.p[idx]);
data.p[idx].planted = Math.max(0, data.p[idx].planted - 21600);
addLog(pName, "\u7ED9 " + (si ? si.name : "\u690D\u7269") + " \u65BD\u4E86\u80A5");
updSt("f", false);
acted = true;
}
if (acted) {
var _gP = 40;
try { if (window.dcfGet) _gP = window.dcfGet('garden'); } catch (e) {}
if (Math.random() * 100 < _gP) {
var wmPool = (window.getLibPool ? window.getLibPool("garden", "梦角悄悄话", WM) : WM).slice();
if (window.isDefaultCardOff) wmPool = wmPool.filter(function (c) { return !window.isDefaultCardOff("garden", c); });
if (!wmPool.length) wmPool = (window.gateCardFallback ? window.gateCardFallback("garden", WM) : []);
if (wmPool.length) {
var msg = wmPool[Math.floor(Math.random() * wmPool.length)];
addLog(pName, "\uD83D\uDC95 " + msg);
}
}
}
if (acted) {
data.lpc = Math.floor(Date.now() / 1000);
save(data);
}
if (!silent && acted) renderAll();
return acted;
}
function renderLevel() {
var el = document.getElementById("garden-level-bar");
if (!el) return;
var lp = gLvProg();
var pct = Math.round(lp.cur / lp.max * 100);
el.innerHTML = "<span class=\"garden-lv-num\">Lv." + lp.lv + "</span><div class=\"garden-lv-track\"><div class=\"garden-lv-fill\" style=\"width:" + pct + "%\"></div></div><span class=\"garden-lv-exp\">" + data.exp + " EXP</span>";
}
function renderStats() {
var el = document.getElementById("garden-stats");
if (!el) return;
var st = data.st || {};
var total = (st.p || 0) + (st.mp || 0);
var water = (st.w || 0) + (st.mw || 0);
var harvest = (st.h || 0) + (st.mh || 0);
el.innerHTML = "<span class=\"gs-item\"><b>" + total + "</b>\u79CD</span><span class=\"gs-item\"><b>" + water + "</b>\u6D47</span><span class=\"gs-item\"><b>" + harvest + "</b>\u6536</span>";
}
function openDexDetail(k) {
var tp = T[k]; if (!tp) return;
var dx = data.dex[k] || { p: 0, h: 0 };
if (!(dx.p > 0 || dx.h > 0)) return;
var lines = ["\u82B1\u8BED\uFF1A" + (tp.m || "\u2014")];
lines.push("\u5B63\u8282\uFF1A" + S[tp.ss].split(" ")[1] + "\u00B7\u5E94\u5B63\u751F\u957F\u66F4\u5FEB");
var totalSec = tp.g.reduce(function (a, b) { return a + b; }, 0);
lines.push("\u6210\u719F\uFF1A\u7EA6 " + fmtShort(totalSec) + "\uFF08" + tp.sn.join("\u2192") + "\uFF09");
lines.push("\u6536\u5F55\uFF1A\u5DF2\u79CD " + dx.p + " \u6B21 \u00B7 \u5DF2\u6536 " + dx.h + " \u6735");
var q = data.qual && data.qual[k];
if (q) {
var qp = [];
if (q.p) qp.push("\u5B8C\u7F8E\u00D7" + q.p);
if (q.f) qp.push("\u7CBE\u81F4\u00D7" + q.f);
if (q.n) qp.push("\u666E\u901A\u00D7" + q.n);
if (qp.length) lines.push("\u54C1\u8D28\uFF1A" + qp.join(" \u00B7 "));
}
if (tp.rare) {
var hb = null;
for (var i = 0; i < HYBRIDS.length; i++) if (HYBRIDS[i].r === k) { hb = HYBRIDS[i]; break; }
if (hb) {
var found = data.hybridFound && data.hybridFound[hb.a + "+" + hb.b];
lines.push("\u6742\u4EA4\u6765\u6E90\uFF1A" + (found ? T[hb.a].n + " \u00D7 " + T[hb.b].n : "\u5C1A\u672A\u53D1\u73B0\u914D\u65B9\uFF08\u8BA9\u76F8\u90BB\u7684\u4E0D\u540C\u82B1\u540C\u65F6\u5F00\u82B1\u8BD5\u8BD5\uFF09"));
}
}
if (window.openModal) window.openModal(tp.e[tp.e.length - 1] + " " + tp.n, "", function () {}, { noInput: true, staticText: lines.join("\n") });
}
function renderDex() {
var el = document.getElementById("garden-dex");
if (!el) return;
if (!document.getElementById("garden-dex-search")) {
var sh = '<div class="garden-dex-bar"><input id="garden-dex-search" class="garden-dex-search" placeholder="\u{1F50D} \u641C\u7D22\u82B1\u540D..." /><div class="garden-dex-seasons">';
sh += '<button class="garden-dex-season' + (dexSeason === -1 ? " active" : "") + '" data-season="-1">\u5168\u90E8</button>';
S.forEach(function (s, i) { sh += '<button class="garden-dex-season' + (dexSeason === i ? " active" : "") + '" data-season="' + i + '">' + s.split(" ")[1] + '</button>'; });
sh += '</div></div><div id="garden-dex-list"></div>';
el.innerHTML = sh;
var search = document.getElementById("garden-dex-search");
if (search) search.addEventListener("input", function () { dexSearch = this.value; renderDexList(); });
el.querySelectorAll(".garden-dex-season").forEach(function (b) { b.addEventListener("click", function () { dexSeason = parseInt(this.dataset.season); el.querySelectorAll(".garden-dex-season").forEach(function (x) { x.classList.toggle("active", parseInt(x.dataset.season) === dexSeason); }); renderDexList(); }); });
var listEl = document.getElementById("garden-dex-list");
if (listEl) listEl.addEventListener("click", function (e) { var it = e.target.closest(".garden-dex-item"); if (it && it.dataset.k) openDexDetail(it.dataset.k); });
}
var search = document.getElementById("garden-dex-search");
if (search && search.value !== dexSearch) search.value = dexSearch;
renderDexList();
}
function renderDexList() {
var el = document.getElementById("garden-dex-list");
if (!el) return;
var keys = Object.keys(T);
function filter(list) {
return list.filter(function (k) {
if (dexSearch && T[k].n.indexOf(dexSearch) < 0) return false;
if (dexSeason >= 0 && T[k].ss !== dexSeason) return false;
return true;
});
}
var normal = filter(keys.filter(function (k) { return !T[k].rare; }));
var rare = filter(keys.filter(function (k) { return !!T[k].rare; }));
function renderItems(list) {
var h = "";
list.forEach(function (k) {
var tp = T[k];
var dx = data.dex[k] || { p: 0, h: 0 };
var has = dx.p > 0 || dx.h > 0;
var lock = tp.rare ? !has : (tp.lv > gLv());
if (has) {
var state = dx.h > 0 ? "\uD83C\uDF38\u00D7" + dx.h : "\uD83C\uDF31\u5DF2\u79CD";
h += "<div class=\"garden-dex-item tap" + (tp.rare ? " rare" : "") + "\" data-k=\"" + k + "\"><span class=\"dex-emoji\">" + tp.e[tp.e.length - 1] + "</span><span class=\"dex-name\">" + tp.n + "</span><span class=\"dex-cnt\">" + state + "</span>" + (tp.m ? "<span class=\"dex-lang\">" + tp.m + "</span>" : "") + "</div>";
} else if (lock) {
h += "<div class=\"garden-dex-item locked\"><span class=\"dex-emoji\">\uD83D\uDD12</span><span class=\"dex-name\">" + (tp.rare ? "\u7A00\u6709" : "Lv." + tp.lv) + "</span></div>";
} else {
h += "<div class=\"garden-dex-item unknown\"><span class=\"dex-emoji\">\u2753</span><span class=\"dex-name\">???</span></div>";
}
});
return h;
}
var allNormal = keys.filter(function (k) { return !T[k].rare; });
var allRare = keys.filter(function (k) { return !!T[k].rare; });
var nC = allNormal.filter(function (k) { var dx = data.dex[k] || { p: 0, h: 0 }; return dx.p > 0 || dx.h > 0; }).length;
var rC = allRare.filter(function (k) { var dx = data.dex[k] || { p: 0, h: 0 }; return dx.p > 0 || dx.h > 0; }).length;
if (!normal.length && !rare.length) { el.innerHTML = "<div class=\"garden-dex-empty\">\u6CA1\u6709\u7B26\u5408\u6761\u4EF6\u7684\u82B1</div>"; return; }
el.innerHTML = "<div class=\"garden-dex-title\">\u690D\u7269\u56FE\u9274 " + nC + "/" + allNormal.length + " \u00B7 \u7A00\u6709 " + rC + "/" + allRare.length + "</div><div class=\"garden-dex-grid\">" + renderItems(normal) + "</div>" + (rare.length ? "<div class=\"garden-dex-sub\">\u2728 \u7A00\u6709\u54C1\u79CD</div><div class=\"garden-dex-grid rare-grid\">" + renderItems(rare) + "</div>" : "");
}
function renderInv() {
var el = document.getElementById("garden-inv");
if (!el) return;
var keys = Object.keys(data.inv || {}).filter(function (k) { return data.inv[k] > 0; });
if (!keys.length) { el.innerHTML = "<div class=\"garden-inv-empty\">\u5E93\u5B58\u7A7A\u7A7A\uFF0C\u6536\u83B7\u82B1\u6735\u540E\u53EF\u5236\u4F5C\u82B1\u675F\u9001\u7ED9" + pn() + "</div>"; return; }
var h = "<div class=\"garden-inv-title\">\u82B1\u6735\u5E93\u5B58</div><div class=\"garden-inv-list\">";
keys.forEach(function (k) {
var tp = T[k];
if (!tp) return;
var q = (data.qual && data.qual[k]) || { n: 0, f: 0, p: 0 };
var qTxt = "";
if (q.f || q.p) {
var parts = [];
if (q.f) parts.push("\u4F18" + q.f);
if (q.p) parts.push("\u5B8C" + q.p);
qTxt = " <span class=\"garden-qual-tag\">" + parts.join(" ") + "</span>";
}
h += "<span class=\"garden-inv-item\" data-flower=\"" + k + "\">" + tp.e[tp.e.length - 1] + " " + tp.n + " \u00d7" + data.inv[k] + qTxt + "</span>";
});
h += "</div><button class=\"garden-bouquet-btn\" id=\"garden-bouquet-btn\">\uD83D\uDCC1 \u5236\u4F5C\u82B1\u675F\u9001\u7ED9" + pn() + "</button>";
el.innerHTML = h;
var btn = el.querySelector("#garden-bouquet-btn");
if (btn) btn.addEventListener("click", makeBouquet);
}
function renderDecor() {
var el = document.getElementById("garden-decor");
if (!el) return;
var keys = Object.keys(DECOR);
var owned = keys.filter(function (k) { return (data.decor[k] || 0) > 0; });
var h = "<div class=\"garden-decor-title\">\uD83C\uDFE0 \u82B1\u56ED\u88C5\u9970</div>";
if (owned.length) {
h += "<div class=\"garden-decor-list\">";
owned.forEach(function (k) {
var dp = DECOR[k];
var bf = dp.buff ? " <span class=\"garden-decor-buff\">" + dp.buff.label + "</span>" : "";
h += "<span class=\"garden-decor-item\">" + dp.e + " " + dp.n + " \u00d7" + data.decor[k] + bf + "</span>";
});
h += "</div>";
} else {
h += "<div class=\"garden-decor-empty\">\u8FD8\u6CA1\u6709\u88C5\u9970\uFF0C\u53BB\u5546\u5E97\u770B\u770B\u5427</div>";
}
h += "<button class=\"garden-decor-shop-btn\" id=\"garden-decor-shop-btn\"><span class=\"garden-decor-shop-ico\">\uD83D\uDED2</span>\u88C5\u9970\u5546\u5E97\uFF08\u514D\u8D39\uFF09</button>";
el.innerHTML = h;
var btn = el.querySelector("#garden-decor-shop-btn");
if (btn) btn.addEventListener("click", buyDecor);
}
function renderVisitor() {
var el = document.getElementById("garden-visitor");
if (!el) return;
var v = data.visitor;
if (!v) { el.innerHTML = ""; el.style.display = "none"; return; }
var now = Math.floor(Date.now() / 1000);
if (v.start + v.dur < now) { data.visitor = null; save(data); el.innerHTML = ""; el.style.display = "none"; return; }
var vi = null;
for (var i = 0; i < VISITORS.length; i++) { if (VISITORS[i].type === v.type) { vi = VISITORS[i]; break; } }
if (!vi) { el.innerHTML = ""; el.style.display = "none"; return; }
var remain = v.start + v.dur - now;
var rmTxt = remain > 3600 ? Math.floor(remain / 3600) + "\u5C0F\u65F6" : Math.ceil(remain / 60) + "\u5206\u949F";
el.style.display = "";
el.innerHTML = "<span class=\"garden-visitor-emoji\">" + vi.e + "</span><span class=\"garden-visitor-txt\">" + vi.n + "\u6765\u8BBF\u4E86\u82B1\u56ED\uFF0C\u8FD8\u4F1A\u5F85 " + rmTxt + "</span>";
}
function renderLeaderboard() {
var el = document.getElementById("garden-lb");
if (!el) return;
var st = data.st || {};
var rows = [
{ label: "\u79CD\u690D", me: st.p || 0, ta: st.mp || 0 },
{ label: "\u6D47\u6C34", me: st.w || 0, ta: st.mw || 0 },
{ label: "\u65BD\u80A5", me: st.f || 0, ta: st.mf || 0 },
{ label: "\u6536\u83B7", me: st.h || 0, ta: st.mh || 0 }
];
var h = "<div class=\"garden-lb-title\">\uD83C\uDFC6 \u7167\u6599\u6392\u884C\u699C</div>";
h += "<div class=\"garden-lb-head\"><span>\u6211</span><span>" + pn() + "</span></div>";
rows.forEach(function (r) {
var total = r.me + r.ta;
var mp = total > 0 ? Math.round(r.me / total * 100) : 50;
var tp = 100 - mp;
h += "<div class=\"garden-lb-row\"><span class=\"lb-label\">" + r.label + "</span>";
h += "<div class=\"lb-bar\"><div class=\"lb-me\" style=\"width:" + mp + "%\">" + (r.me > 0 ? r.me : "") + "</div><div class=\"lb-ta\" style=\"width:" + tp + "%\">" + (r.ta > 0 ? r.ta : "") + "</div></div>";
h += "</div>";
});
el.innerHTML = h;
}
var ACHV = [
{ id: "firstBloom", n: "首次开花", e: "\uD83C\uDF38", d: "收获第一朵花", check: function () { return (data.st.h || 0) + (data.st.mh || 0) >= 1; } },
{ id: "greenThumb", n: "满级园丁", e: "\uD83C\uDF3E", d: "花园达 Lv.10", check: function () { return gLv() >= 10; } },
{ id: "collector", n: "全图鉴", e: "\uD83D\uDCD6", d: "收集全部普通花并", check: function () { var n = Object.keys(T).filter(function (k) { return !T[k].rare; }); return n.every(function (k) { var dx = data.dex[k] || {}; return dx.p > 0 || dx.h > 0; }); } },
{ id: "rareColl", n: "稀有收藏家", e: "\u2728", d: "收获任一稀有花", check: function () { return Object.keys(T).some(function (k) { return T[k].rare && data.dex[k] && data.dex[k].h > 0; }); } },
{ id: "water7", n: "坚持浇水", e: "\uD83D\uDCA7", d: "连续浇水 7 天", check: function () { return (data.waterStreak || 0) >= 7; } },
{ id: "harvest10", n: "丰收一日", e: "\uD83E\uDD4B", d: "单日收获 10 朵", check: function () { return (data.daily && data.daily.h >= 10) || (data.st.h || 0) >= 10; } },
{ id: "planter10", n: "勤劳园丁", e: "\uD83C\uDF31", d: "种下 10 棵花", check: function () { return (data.st.p || 0) + (data.st.mp || 0) >= 10; } },
{ id: "waterer50", n: "浇水达人", e: "\uD83C\uDF26", d: "浇水 50 次", check: function () { return (data.st.w || 0) + (data.st.mw || 0) >= 50; } },
{ id: "harv50", n: "花海", e: "\uD83C\uDF3C", d: "收获 50 朵花", check: function () { return (data.st.h || 0) + (data.st.mh || 0) >= 50; } },
{ id: "decorAll", n: "尽善尽美", e: "\uD83C\uDFE0", d: "买齐全部装饰", check: function () { return Object.keys(DECOR).every(function (k) { return (data.decor[k] || 0) >= DECOR[k].max; }); } },
{ id: "visitor", n: "生机勃勃", e: "\uD83E\uDE9B", d: "招待过访客", check: function () { return !!data.visitor; } },
{ id: "bouquet3", n: "花束使者", e: "\uD83D\uDCC1", d: "制作 3 束花", check: function () { return (data.bouquetCnt || 0) >= 3; } },
{ id: "partnerCare", n: "同育之情", e: "\uD83D\uDC95", d: "梦角打理 30 次", check: function () { return (data.st.mp || 0) + (data.st.mw || 0) + (data.st.mh || 0) + (data.st.mf || 0) >= 30; } },
{ id: "partnerCareII", n: "日久情深", e: "\uD83D\uDC9D", d: "梦角打理 100 次", check: function () { return (data.st.mp || 0) + (data.st.mw || 0) + (data.st.mh || 0) + (data.st.mf || 0) >= 100; } },
{ id: "partnerCareIII", n: "生生不息", e: "\uD83D\uDC9E", d: "梦角打理 300 次", check: function () { return (data.st.mp || 0) + (data.st.mw || 0) + (data.st.mh || 0) + (data.st.mf || 0) >= 300; } },
{ id: "rich", n: "花山花海", e: "\uD83D\uDCB0", d: "库存 20 朵花", check: function () { var t = 0; Object.keys(data.inv || {}).forEach(function (k) { t += data.inv[k] || 0; }); return t >= 20; } },
{ id: "wiltedSee", n: "封存时光", e: "\uD83E\uDD40", d: "见证花朵凋谢", check: function () { return !!data.wiltedSeen; } },
{ id: "hybridMaster", n: "杂交大师", e: "\uD83E\uDD7C", d: "发现 5 个杂交配方", check: function () { return Object.keys(data.hybridFound || {}).length >= 5; } },
{ id: "craftMaster", n: "花艺师", e: "\uD83D\uDC83", d: "制作 10 束花", check: function () { return (data.bouquetCnt || 0) >= 10; } },
{ id: "collector15", n: "收藏家", e: "\uD83D\uDCBC", d: "收集 15 种花", check: function () { return Object.keys(data.dex || {}).filter(function (k) { var d = data.dex[k]; return d && (d.p > 0 || d.h > 0); }).length >= 15; } },
{ id: "rareHunter", n: "稀有猎人", e: "\uD83D\uDD25", d: "收获 3 种稀有花", check: function () { return Object.keys(T).filter(function (k) { return T[k].rare && data.dex[k] && data.dex[k].h > 0; }).length >= 3; } },
{ id: "allFlowers", n: "万紫千红", e: "\uD83C\uDF08", d: "收集 20 种花", check: function () { return Object.keys(data.dex || {}).filter(function (k) { var d = data.dex[k]; return d && (d.p > 0 || d.h > 0); }).length >= 20; } },
{ id: "perfect", n: "完美主义", e: "\uD83D\uDC8E", d: "收获完美品质花", check: function () { return Object.keys(data.qual || {}).some(function (k) { return data.qual[k] && data.qual[k].p > 0; }); } }
];
function ensureDailyUI() {
if (document.getElementById("garden-daily")) return;
var el = document.createElement("div");
el.id = "garden-daily";
el.className = "garden-daily";
var pg = document.getElementById("garden-panel-garden");
if (pg) pg.insertBefore(el, pg.firstChild);
else { var bar = page.querySelector(".garden-level-bar"); if (bar) bar.parentNode.insertBefore(el, bar.nextSibling); }
}
function renderDaily() {
ensureDailyUI();
var el = document.getElementById("garden-daily");
if (!el) return;
var t = todayStr();
if (!data.daily || data.daily.day !== t) data.daily = { day: t, w: 0, h: 0, f: 0, done: false, buffed: false };
var d = data.daily;
var tasks = [
{ n: "\u6D47\u6C34", cur: d.w, goal: 5, e: "\uD83D\uDCA7" },
{ n: "\u6536\u83B7", cur: d.h, goal: 3, e: "\uD83C\uDF3C" },
{ n: "\u65BD\u80A5", cur: d.f, goal: 1, e: "\uD83D\uDC9A" }
];
var h = "<div class=\"garden-daily-title\">\u4ECA\u65E5\u4EFB\u52A1" + (d.done ? " \u2728\u5DF2\u5B8C\u6210" : "") + "</div><div class=\"garden-daily-tasks\">";
tasks.forEach(function (tk) {
var ok = tk.cur >= tk.goal;
h += "<div class=\"garden-daily-task" + (ok ? " done" : "") + "\"><span class=\"dt-emoji\">" + tk.e + "</span><span class=\"dt-name\">" + tk.n + " " + Math.min(tk.cur, tk.goal) + "/" + tk.goal + "</span></div>";
});
h += "</div>";
el.innerHTML = h;
}
function ensureAchvUI() {
if (document.getElementById("garden-achv")) return;
var el = document.createElement("div");
el.id = "garden-achv";
el.className = "garden-achv";
var pa = document.getElementById("garden-panel-achv");
if (pa) pa.appendChild(el);
else { var scroll = page.querySelector(".garden-scroll"); if (scroll) scroll.appendChild(el); }
}
function renderAchv() {
ensureAchvUI();
var el = document.getElementById("garden-achv");
if (!el) return;
if (!data.achv) data.achv = {};
var got = 0;
var h = "";
ACHV.forEach(function (a) {
var ok = !!data.achv[a.id];
if (ok) got++;
h += "<div class=\"garden-achv-item" + (ok ? " done" : "") + "\" title=\"" + a.d + "\"><span class=\"achv-emoji\">" + (ok ? a.e : "\uD83D\uDD12") + "</span><span class=\"achv-name\">" + a.n + "</span></div>";
});
el.innerHTML = "<div class=\"garden-achv-title\">\uD83C\uDFC6 \u6210\u5C31\u5899 " + got + "/" + ACHV.length + "</div><div class=\"garden-achv-grid\">" + h + "</div>";
}
function checkAchv() {
if (!data.achv) data.achv = {};
var newly = [];
ACHV.forEach(function (a) {
if (data.achv[a.id]) return;
try { if (a.check()) { data.achv[a.id] = Math.floor(Date.now() / 1000); newly.push(a); } } catch (e) {}
});
if (newly.length) {
save(data);
newly.forEach(function (a) { addLog("\u2605", "\u89E3\u9501\u6210\u5C31\u300C" + a.n + "\u300D " + a.e); });
if (window.openModal) {
var a0 = newly[0];
window.openModal(a0.e + " \u89E3\u9501\u6210\u5C31", "", function () {}, { pills: [{ label: "\u597D\u7684", value: "ok" }], noInput: true, staticText: a0.n + "\n" + a0.d + (newly.length > 1 ? "\n\uFF08\u672C\u6B21\u5171\u89E3\u9501 " + newly.length + " \u4E2A\uFF09" : "") });
}
}
}
var curTab = "garden";
var dexSearch = "", dexSeason = -1;
var TABS = [
{ id: "garden", n: "\u82B1\u56ED", e: "\uD83C\uDF31" },
{ id: "log", n: "\u65E5\u5FD7", e: "\uD83D\uDCDC" },
{ id: "dex", n: "\u56FE\u9274", e: "\uD83D\uDCD6" },
{ id: "craft", n: "\u5DE5\u574A", e: "\uD83E\uDDE4" },
{ id: "shop", n: "\u88C5\u9970", e: "\uD83C\uDFE0" },
{ id: "achv", n: "\u6210\u5C31", e: "\uD83C\uDFC6" },
{ id: "report", n: "\u5E74\u62A5", e: "\uD83D\uDCCA" }
];
function ensureTabUI() {
if (document.getElementById("garden-tabs")) return;
var scroll = page.querySelector(".garden-scroll");
if (!scroll) return;
var tabs = document.createElement("div");
tabs.id = "garden-tabs";
tabs.className = "garden-tabs";
TABS.forEach(function (t) {
var b = document.createElement("button");
b.className = "garden-tab" + (t.id === curTab ? " active" : "");
b.dataset.tab = t.id;
b.innerHTML = '<span class="gt-emoji">' + t.e + '</span><span class="gt-name">' + t.n + '</span>';
tabs.appendChild(b);
});
var lvl = document.getElementById("garden-level-bar");
if (lvl) lvl.parentNode.insertBefore(tabs, lvl.nextSibling);
else scroll.appendChild(tabs);
TABS.forEach(function (t) {
var p = document.createElement("div");
p.id = "garden-panel-" + t.id;
p.className = "garden-panel" + (t.id === curTab ? " active" : "");
scroll.appendChild(p);
});
var move = function (id, pid) {
var el = document.getElementById(id);
var p = document.getElementById("garden-panel-" + pid);
if (el && p) p.appendChild(el);
};
move("garden-grid", "garden");
move("garden-stats", "garden");
move("garden-visitor", "garden");
move("garden-toolbar", "garden");
move("garden-log", "log");
move("garden-dex", "dex");
move("garden-inv", "craft");
move("garden-decor", "shop");
move("garden-lb", "shop");
tabs.addEventListener("click", function (e) {
var b = e.target.closest(".garden-tab");
if (!b) return;
curTab = b.dataset.tab;
page.querySelectorAll(".garden-tab").forEach(function (x) { x.classList.toggle("active", x.dataset.tab === curTab); });
page.querySelectorAll(".garden-panel").forEach(function (p) { p.classList.toggle("active", p.id === "garden-panel-" + curTab); });
renderAll();
});
}
var RECIPES = [
{ id: "firstLove", n: "\u521D\u604B", e: "\uD83D\uDC90", need: { rose: 3, daisy: 2 }, wish: "\u4E09\u6735\u73AB\u7470\u4E24\u6735\u96CF\u83CA\uFF0C\u50CF\u521D\u604B\u822C\u70ED\u70C8\u53C8\u7EAF\u771F" },
{ id: "passion", n: "\u70ED\u604B", e: "\uD83D\uDC9D", need: { rose: 2, sunflower: 1 }, wish: "\u73AB\u7470\u4E0E\u5411\u65E5\u8475\uFF0C\u70ED\u70C8\u5730\u671D\u5411\u4F60" },
{ id: "miss", n: "\u601D\u5FF5", e: "\uD83C\uDF19", need: { lavender: 3, sakura: 1 }, wish: "\u85B0\u8863\u8349\u7684\u7B49\u5F85\uFF0C\u6A31\u82B1\u7684\u77ED\u6682\uFF0C\u90FD\u662F\u601D\u5FF5" },
{ id: "eternal", n: "\u6C38\u6052", e: "\u221E", need: { tulip: 2, camellia: 1 }, wish: "\u90C1\u91D1\u9999\u7684\u795D\u798F\uFF0C\u5C71\u8336\u82B1\u7684\u7406\u60F3\uFF0C\u613F\u6C38\u6052" },
{ id: "lucky", n: "\u5E78\u8FD0", e: "\uD83C\uDF40", need: { clover: 3, daisy: 1 }, wish: "\u56DB\u53F6\u8349\u52A0\u96CF\u83CA\uFF0C\u5E78\u8FD0\u4F34\u7EAF\u771F" },
{ id: "miracle", n: "\u5947\u8FF9", e: "\u2728", need: { flameRose: 1, blueRose: 1 }, wish: "\u7EDE\u6A31\u4E0E\u84DD\u73AB\u7470\uFF0C\u4E0D\u53EF\u80FD\u7684\u5947\u8FF9" },
{ id: "pure", n: "\u6E05\u65B0", e: "\uD83C\uDF38", need: { lily: 2, jasmine: 2 }, wish: "\u767E\u5408\u7684\u7EAF\u6D01\uFF0C\u8309\u8389\u7684\u6DE1\u96C5\uFF0C\u6E05\u65B0\u5982\u521D" },
{ id: "noble", n: "\u5BCC\u8D35", e: "\uD83C\uDF3A", need: { peony: 2, camellia: 1 }, wish: "\u7261\u4E39\u7684\u56FD\u8272\uFF0C\u5C71\u8336\u7684\u7406\u60F3\uFF0C\u5BCC\u8D35\u5409\u7965" },
{ id: "elegant", n: "\u9AD8\u96C5", e: "\uD83C\uDFAD", need: { orchid: 1, lavender: 2 }, wish: "\u5170\u82B1\u7684\u9AD8\u6D01\uFF0C\u85B0\u8863\u8349\u7684\u7B49\u5F85\uFF0C\u4F18\u96C5\u4ECE\u5BB9" },
{ id: "memory", n: "\u56DE\u5FC6", e: "\uD83C\uDF41", need: { maple: 2, sakura: 1 }, wish: "\u67AB\u53F6\u7684\u56DE\u5FC6\uFF0C\u6A31\u82B1\u7684\u5E78\u798F\uFF0C\u65F6\u5149\u7F8E\u597D" },
{ id: "harvest", n: "\u4E30\u6536", e: "\uD83C\uDF3E", need: { wheat: 2, sunflower: 1 }, wish: "\u9EA6\u7A57\u7684\u5E0C\u671B\uFF0C\u5411\u65E5\u8475\u7684\u6C89\u9ED8\uFF0C\u4E30\u6536\u559C\u60A6" },
{ id: "messenger", n: "\u4F7F\u8005", e: "\uD83D\uDCAC", need: { iris: 2, lily: 1 }, wish: "\u51E4\u5C3E\u4F20\u9012\u7231\uFF0C\u767E\u5408\u5B88\u62A4\u7EAF\uFF0C\u7231\u7684\u4F7F\u8005" },
{ id: "zen", n: "\u7AF9\u610F", e: "\uD83C\uDF8B", need: { bamboo: 1, lotus: 1 }, wish: "\u7AF9\u7684\u575A\u97F6\uFF0C\u83B2\u7684\u6E05\u96C5\uFF0C\u5FC3\u5982\u6B62\u6C34" },
{ id: "phoenixWish", n: "\u6D85\u69C8", e: "\uD83D\uDD25", need: { phoenix: 1, flameRose: 1 }, wish: "\u51F0\u51F0\u82B1\u4E0E\u7EDE\u73AB\u7470\uFF0C\u6D85\u69C8\u91CD\u751F\u7684\u7231" }
];
function ensureCraftUI() {
if (document.getElementById("garden-craft")) return;
var p = document.getElementById("garden-panel-craft");
if (!p) return;
var el = document.createElement("div");
el.id = "garden-craft";
el.className = "garden-craft";
p.appendChild(el);
}
function renderCraft() {
ensureCraftUI();
var el = document.getElementById("garden-craft");
if (!el) return;
if (!data.recipes) data.recipes = {};
var h = '<div class="garden-craft-title">\uD83D\uDC83 \u82B1\u827A\u914D\u65B9</div><div class="garden-craft-list">';
RECIPES.forEach(function (r) {
var canMake = true;
var needTxt = [], lackTxt = [];
Object.keys(r.need).forEach(function (k) {
var have = data.inv[k] || 0;
var need = r.need[k];
if (have < need) { canMake = false; lackTxt.push((T[k] ? T[k].e[T[k].e.length - 1] : "") + "\u00d7" + (need - have)); }
var tp = T[k];
needTxt.push('<span class="rq' + (have < need ? " short" : "") + '">' + (tp ? tp.e[tp.e.length - 1] : "") + " " + have + "/" + need + '</span>');
});
var made = !!data.recipes[r.id];
h += '<div class="garden-recipe' + (canMake ? " can" : "") + (made ? " made" : "") + '">';
h += '<div class="recipe-head"><span class="recipe-emoji">' + r.e + '</span><span class="recipe-name">' + r.n + '</span>' + (made ? '<span class="recipe-made">\u2713\u5DF2\u5408\u6210</span>' : "") + '</div>';
h += '<div class="recipe-need">' + needTxt.join(" ") + '</div>';
if (!canMake && lackTxt.length) h += '<div class="recipe-lack">\u6750\u6599\u4E0D\u8DB3\uFF0C\u8FD8\u7F3A ' + lackTxt.join("\u3001") + '\uFF08\u5728\u82B1\u56ED\u79CD\u4E0B\u5E76\u6536\u83B7\u540E\u53EF\u5408\u6210\uFF09</div>';
h += '<div class="recipe-wish">' + r.wish + '</div>';
if (canMake) h += '<button class="recipe-btn" data-recipe="' + r.id + '">\u5408\u6210\u82B1\u675F</button>';
else h += '<button class="recipe-btn" disabled>\u6750\u6599\u4E0D\u8DB3</button>';
h += '</div>';
});
h += '</div>';
h += '<div class="garden-craft-sub">\uD83E\uDD7C \u6742\u4EA4\u914D\u65B9</div><div class="garden-craft-list hybrid-list">';
HYBRIDS.forEach(function (hb) {
var found = data.hybridFound && data.hybridFound[hb.a + "+" + hb.b];
var ta = T[hb.a], tb = T[hb.b], tr = T[hb.r];
if (!ta || !tb || !tr) return;
h += '<div class="garden-recipe hybrid' + (found ? " made" : "") + '">';
h += '<div class="recipe-head"><span class="recipe-emoji">' + tr.e[tr.e.length - 1] + '</span><span class="recipe-name">' + tr.n + '</span>' + (found ? '<span class="recipe-made">\u2713\u5DF2\u53D1\u73B0</span>' : '<span class="recipe-locked">\u672A\u53D1\u73B0</span>') + '</div>';
h += '<div class="recipe-need">' + ta.e[ta.e.length - 1] + ta.n + ' + ' + tb.e[tb.e.length - 1] + tb.n + '</div>';
h += '</div>';
});
h += '</div>';
el.innerHTML = h;
el.querySelectorAll(".recipe-btn").forEach(function (b) { b.addEventListener("click", function () { craftRecipe(b.dataset.recipe); }); });
}
function craftRecipe(id) {
var r = null;
for (var i = 0; i < RECIPES.length; i++) if (RECIPES[i].id === id) { r = RECIPES[i]; break; }
if (!r) return;
for (var k in r.need) { if ((data.inv[k] || 0) < r.need[k]) return; }
for (var k2 in r.need) { data.inv[k2] = (data.inv[k2] || 0) - r.need[k2]; if (data.inv[k2] < 0) data.inv[k2] = 0; }
if (!data.recipes) data.recipes = {};
data.recipes[id] = Math.floor(Date.now() / 1000);
data.bouquetCnt = (data.bouquetCnt || 0) + 1;
addLog("\u6211", "\u5408\u6210\u300C" + r.n + "\u300D\u82B1\u675F " + r.e);
save(data);
if (window.chatSendFlower) { try { window.chatSendFlower(r.e, r.n + "\u82B1\u675F", r.wish); } catch (e) {} }
renderAll();
}
function ensureReportUI() {
if (document.getElementById("garden-report")) return;
var p = document.getElementById("garden-panel-report");
if (!p) return;
var el = document.createElement("div");
el.id = "garden-report";
el.className = "garden-report";
p.appendChild(el);
}
function renderReport() {
ensureReportUI();
var el = document.getElementById("garden-report");
if (!el) return;
var st = data.st || {};
var year = new Date().getFullYear();
var totalPlant = (st.p || 0) + (st.mp || 0);
var totalWater = (st.w || 0) + (st.mw || 0);
var totalHarv = (st.h || 0) + (st.mh || 0);
var totalFert = (st.f || 0) + (st.mf || 0);
var topFlower = null, topCnt = 0;
Object.keys(data.dex || {}).forEach(function (k) { var dx = data.dex[k]; if (!dx) return; var c = (dx.p || 0) + (dx.h || 0); if (c > topCnt && T[k]) { topCnt = c; topFlower = T[k]; } });
var invTotal = 0; Object.keys(data.inv || {}).forEach(function (k) { invTotal += data.inv[k] || 0; });
var achvCnt = Object.keys(data.achv || {}).length;
var bouquet = data.bouquetCnt || 0;
var streak = data.waterStreak || 0;
var dexGot = Object.keys(data.dex || {}).filter(function (k) { var d = data.dex[k]; return d && (d.p > 0 || d.h > 0); }).length;
var partnerCare = (st.mp || 0) + (st.mw || 0) + (st.mh || 0) + (st.mf || 0);
var h = '<div class="garden-report-card">';
h += '<div class="report-year">' + year + ' \u82B1\u56ED\u5E74\u62A5</div>';
h += '<div class="report-lv">Lv.' + gLv() + ' \u00B7 ' + (data.exp || 0) + ' EXP</div>';
h += '<div class="report-stats"><div class="rs-item"><b>' + totalPlant + '</b>\u79CD\u690D</div><div class="rs-item"><b>' + totalWater + '</b>\u6D47\u6C34</div><div class="rs-item"><b>' + totalHarv + '</b>\u6536\u83B7</div><div class="rs-item"><b>' + totalFert + '</b>\u65BD\u80A5</div></div>';
h += '<div class="report-row"><span>\u6700\u5E38\u79CD</span><b>' + (topFlower ? topFlower.e[topFlower.e.length - 1] + " " + topFlower.n : "\u2014") + '</b></div>';
h += '<div class="report-row"><span>\u5E93\u5B58\u82B1\u6735</span><b>' + invTotal + ' \u6735</b></div>';
h += '<div class="report-row"><span>\u5236\u4F5C\u82B1\u675F</span><b>' + bouquet + ' \u675F</b></div>';
h += '<div class="report-row"><span>\u89E3\u9501\u6210\u5C31</span><b>' + achvCnt + '/' + ACHV.length + '</b></div>';
h += '<div class="report-row"><span>\u8FDE\u7EED\u6D47\u6C34</span><b>' + streak + ' \u5929</b></div>';
h += '<div class="report-row"><span>\u56FE\u9274\u6536\u96C6</span><b>' + dexGot + '/' + Object.keys(T).length + '</b></div>';
h += '<div class="report-row"><span>\u68A6\u89D2\u6253\u7406</span><b>' + partnerCare + ' \u6B21</b></div>';
var gTime = data.gardenTime || 0;
var gTimeTxt = gTime >= 3600 ? Math.floor(gTime / 3600) + " \u5C0F\u65F6" : Math.floor(gTime / 60) + " \u5206\u949F";
h += '<div class="report-row"><span>\u901B\u82B1\u56ED\u65F6\u957F</span><b>' + gTimeTxt + '</b></div>';
h += '</div>';
h += '<button class="report-share-btn" id="garden-report-share">\uD83D\uDCF8 \u5206\u4EAB\u5230\u670B\u53CB\u5708</button>';
el.innerHTML = h;
var sb = el.querySelector("#garden-report-share");
if (sb) sb.addEventListener("click", function () {
var lines = [
year + " \u82B1\u56ED\u5E74\u62A5 \uD83C\uDF3F",
"Lv." + gLv() + " \u00B7 " + (data.exp || 0) + " EXP",
"\u79CD\u690D" + totalPlant + " \u6D47\u6C34" + totalWater + " \u6536\u83B7" + totalHarv + " \u65BD\u80A5" + totalFert,
"\u6700\u5E38\u79CD\uFF1A" + (topFlower ? topFlower.n : "\u2014"),
"\u5236\u4F5C\u82B1\u675F" + bouquet + " \u89E3\u9501\u6210\u5C31" + achvCnt + "/" + ACHV.length,
"\u8FDE\u7EED\u6D47\u6C34" + streak + "\u5929 \u68A6\u89D2\u6253\u7406" + partnerCare + "\u6B21",
"\uD83C\uDF38 \u613F\u6211\u4EEC\u7684\u82B1\u56ED\u4E00\u76F4\u7E41\u76DB"
];
var text = lines.join("\n");
var ok = false;
try { ok = typeof window.feedAddPost === "function" ? !!window.feedAddPost(text) : false; } catch (e3) {}
try { document.dispatchEvent(new CustomEvent("garden-share-report", { detail: { ok: ok } })); } catch (e4) {}
if (window.openModal) window.openModal(ok ? "\u2705 \u5DF2\u53D1\u5E03\u5230\u670B\u53CB\u5708" : "\u53D1\u5E03\u5931\u8D25", "", function () {}, { pills: [{ label: "\u597D\u7684", value: "ok" }], noInput: true, staticText: ok ? "\u82B1\u56ED\u5E74\u62A5\u5DF2\u53D1\u5230\u670B\u53CB\u5708\uFF0C\u53BB\u670B\u53CB\u5708\u770B\u770B\u5427~" : "\u8BF7\u7A0D\u540E\u518D\u8BD5" });
});
}
function renderAll() {
batchSave = true; saveDirty = false;
syncPlots();
markBloomed();
checkLevelUp();
ensureTabUI();
ensureHybridBtn();
ensureUpgradeBtn();
ensureReclaimBtn();
ensureReplantBtn();
renderWeather();
renderDaily();
renderLevel();
if (curTab === "garden") {
renderGrid(); renderStats(); renderVisitor(); renderLog();
} else if (curTab === "dex") {
renderDex();
} else if (curTab === "craft") {
renderInv(); renderCraft();
} else if (curTab === "shop") {
renderDecor(); renderLeaderboard();
} else if (curTab === "achv") {
renderAchv();
} else if (curTab === "report") {
renderReport();
}
checkAchv();
batchSave = false;
if (saveDirty) save(data);
}
function checkPartnerPassive() {
try {
var now = Math.floor(Date.now() / 1000);
if (data && data.lpc && now - data.lpc < PI) return;
var d = load();
now = Math.floor(Date.now() / 1000);
var last = d.lpc || 0;
if (!last) {
data = d;
var ok0 = partnerAct(true);
if (!ok0) data.lpc = now - PI;
save(data);
return;
}
var elapsed = now - last;
if (elapsed < PI) { data = d; return; }
var slots = Math.floor(elapsed / PI);
data = d;
var triggered = 0;
var used = [];
for (var i = 0; i < slots; i++) {
if (triggered >= 40) break;
if (Math.random() < 0.4) {
if (partnerAct(true, used)) triggered++;
}
}
if (triggered > 0) {
var pName = pn();
addLog(pName, "\u6253\u7406\u4E86\u82B1\u56ED\uFF08\u540E\u53F0\uFF09");
save(data);
} else {
data.lpc = last + slots * PI;
save(data);
}
} catch (e) {}
}
function handlePlotClick(e) {
var fold = e.target.closest(".garden-fold-tile");
if (fold) { emptyFolded = !emptyFolded; renderGrid(); return; }
var el = e.target.closest(".garden-plot");
if (!el) return;
var idx = parseInt(el.getAttribute("data-idx"));
if (isNaN(idx)) return;
if (data.p[idx]) {
selPlot = selPlot === idx ? -1 : idx;
} else {
selPlot = idx;
}
page.querySelectorAll(".garden-plot").forEach(function (p) {
var i = parseInt(p.getAttribute("data-idx"));
p.classList.toggle("selected", i === selPlot);
});
}
function handleTool(e) {
var btn = e.target.closest(".garden-tool");
if (!btn) return;
var tool = btn.getAttribute("data-tool");
if (tool === "water") {
if (selPlot < 0) return;
waterPlot(selPlot);
} else if (tool === "fertilize") {
if (selPlot < 0) return;
fertilizePlot(selPlot);
} else if (tool === "harvest") {
if (selPlot < 0) return;
harvestPlot(selPlot);
} else if (tool === "plant") {
if (selPlot < 0) return;
if (data.p[selPlot]) return;
if (!window.openModal) return;
var normalKeys = Object.keys(T).filter(function (k) { return unlocked(k); });
var rareKeys = Object.keys(data.rareInv || {}).filter(function (k) { return data.rareInv[k] > 0 && T[k] && T[k].rare; });
var pills = normalKeys.map(function (k) {
var tp = T[k];
return { label: tp.e[tp.e.length - 1] + " " + tp.n, value: k };
});
rareKeys.forEach(function (k) {
var tp = T[k];
pills.push({ label: "\u2728 " + tp.e[tp.e.length - 1] + " " + tp.n + " \u00d7" + data.rareInv[k], value: "rare:" + k });
});
if (!pills.length) return;
window.openModal("\u9009\u62E9\u79CD\u690D", "", function (v) {
if (!v) return;
if (v.indexOf("rare:") === 0) {
var rk = v.slice(5);
if (data.rareInv && data.rareInv[rk] > 0) { data.rareInv[rk]--; plantSeed(selPlot, rk); }
} else if (T[v]) { plantSeed(selPlot, v); }
}, { pills: pills, noInput: true });
} else if (tool === "waterall") {
waterAll();
} else if (tool === "harvestall") {
harvestAll();
} else if (tool === "hybrid") {
if (selPlot < 0) return;
hybridPlot(selPlot);
} else if (tool === "upgrade") {
if (selPlot < 0) return;
upgradePlot(selPlot);
} else if (tool === "replant") {
replantAll();
} else if (tool === "reclaim") {
reclaimPlots();
} else if (tool === "shrink") {
shrinkPlots();
}
}
function waterAll() {
var cnt = 0;
for (var i = 0; i < data.p.length; i++) {
var plot = data.p[i];
if (!plot) continue;
if (waterLvl(plot) > 0.5) continue;
plot.watered = Math.floor(Date.now() / 1000);
plot.planted = Math.max(0, plot.planted - 14400);
cnt++;
}
if (cnt > 0) {
addLog("\u6211", "\u4E00\u952E\u6D47\u4E86 " + cnt + " \u68F5\u690D\u7269");
updSt("w", true);
if (Math.random() < 0.08) { var pn3 = pn(); addLog(pn3, "\u770B\u5230\u4F60\u5728\u6D47\u6C34\uFF0C\u4E5F\u6765\u5E2E\u5FD9\u4E86~"); partnerAct(true); }
save(data); renderAll();
}
}
function harvestAll() {
var cnt = 0;
var totalXp = 0;
var totalCoin = 0;
var xpb = 1 + decorBuffs().xp;
var dropped = [];
for (var i = 0; i < data.p.length; i++) {
var plot = data.p[i];
if (!plot) continue;
var si = stageInfo(plot);
if (!si || !si.bloomed) continue;
var tp = T[plot.type];
var wilted = si.wilted;
var q = rollQuality();
var xpg = Math.round((tp ? tp.xp : 10) * xpb * (wilted ? 0.5 : 1) * qualMul(q));
data.p[i] = null;
data.exp = (data.exp || 0) + xpg;
addInvQual(plot.type, q);
if (wilted) data.wiltedSeen = true;
updDex(plot.type, "h"); updSt("h", true); updDaily("h");
var dr = dropRareSeed(); if (dr) dropped.push(dr);
fxAtPlot(i, "fx-harvest", 1000);
totalXp += xpg;
var cg = grantHarvestCoin(q, wilted);
if (cg) totalCoin += cg;
cnt++;
}
if (cnt > 0) {
addLog("\u6211", "\u4E00\u952E\u6536\u83B7 " + cnt + " \u6735\u82B1 (+" + totalXp + "\u7ECF\u9A8C)" + (dropped.length ? " \u2728\u83B7\u5F97" + dropped.length + "\u9897\u7A00\u6709\u79CD\u5B50" : ""));
if (totalCoin > 0) addLog("\u6211", "\u6536\u82B1\u5956\u52B1\u5230\u8D26 " + coinTxt(totalCoin));
save(data); renderAll();
}
}
function makeBouquet() {
var keys = Object.keys(data.inv || {}).filter(function (k) { return data.inv[k] > 0 && T[k]; });
if (!keys.length) return;
if (!window.openModal) return;
var pills = keys.map(function (k) {
var tp = T[k];
return { label: tp.e[tp.e.length - 1] + " " + tp.n + " \u00d7" + data.inv[k] + (tp.m ? " \u00B7 " + tp.m : ""), value: k };
});
window.openModal("\u9009\u4E00\u6735\u82B1\u5236\u4F5C\u82B1\u675F", "", function (v) {
if (!v || !T[v] || !data.inv[v]) return;
var tp = T[v];
var emoji = tp.e[tp.e.length - 1];
var meaning = tp.m || "";
var defWish = "\u9001\u7ED9\u4F60\u4E00\u675F" + tp.n + "\uFF0C\u662F\u6211\u4EEC\u4E00\u8D77\u79CD\u7684\u54E6~" + (meaning ? "\n\u82B1\u8BED\uFF1A" + meaning : "");
var mask = document.getElementById("modal-mask");
if (mask) mask.hidden = true;
setTimeout(function () {
if (!window.openModal) return;
window.openModal("\u9001\u82B1\u7559\u8A00\uFF08\u53EF\u4FEE\u6539\uFF09", defWish, function (wish) {
data.inv[v]--;
data.bouquetCnt = (data.bouquetCnt || 0) + 1;
var msg = (wish && wish.trim()) ? wish.trim() : defWish;
addLog("\u6211", "\u5236\u4F5C\u4E86\u4E00\u675F " + tp.n + "\u82B1\u9001\u7ED9" + pn() + (meaning ? "\uFF08\u82B1\u8BED\uFF1A" + meaning + "\uFF09" : ""));
save(data);
if (window.chatSendFlower) { try { window.chatSendFlower(emoji, tp.n, msg); } catch (e) {} }
renderAll();
}, {});
}, 150);
}, { pills: pills, noInput: true });
}
function buyDecor() {
if (!window.openModal) return;
var keys = Object.keys(DECOR);
var pills = keys.map(function (k) {
var dp = DECOR[k];
var cnt = data.decor[k] || 0;
var lock = cnt >= dp.max;
var lbl = dp.e + " " + dp.n + " " + (lock ? "\u5DF2\u6EE1" : "\u514D\u8D39") + (dp.buff ? " " + dp.buff.label : "");
return { label: lbl, value: k };
});
window.openModal("\u88C5\u9970\u5546\u5E97\uFF08\u514D\u8D39\uFF09", "", function (v) {
if (!v || !DECOR[v]) return;
var dp = DECOR[v];
var cnt = data.decor[v] || 0;
if (cnt >= dp.max) return;
data.decor[v] = cnt + 1;
addLog("\u6211", "\u8D2D\u4E70\u4E86 " + dp.n);
save(data); renderAll();
}, { pills: pills, noInput: true });
}
function spawnVisitor() {
if (data.visitor) {
var now = Math.floor(Date.now() / 1000);
if (data.visitor.start + data.visitor.dur < now) data.visitor = null;
}
if (data.visitor) return;
if (Math.random() > 0.25) return;
var vi = VISITORS[Math.floor(Math.random() * VISITORS.length)];
var dur = 3600 + Math.floor(Math.random() * 10800);
data.visitor = { type: vi.type, start: Math.floor(Date.now() / 1000), dur: dur };
addLog(vi.n, "\uD83C\uDF49 \u6765\u8BBF\u4E86\u82B1\u56ED");
save(data);
}
function openGarden() {
var editing = Array.from(document.querySelectorAll(".app-grid")).some(function (g) { return g.classList.contains("editing"); });
if (editing) return;
document.querySelectorAll(".page").forEach(function (pg) { pg.hidden = true; });
page.hidden = false;
if (junkEmpty()) {
if (window.mochiDataPending && window.mochiDataPending()) {
if (gardenWaitChain) return; // 等待链已在跑（离开又回来）：复用，不叠第二条
gardenWaitChain = true; gardenSaveHold = true;
var gPh = document.getElementById("garden-dataloading");
if (!gPh) {
var gScroll = page.querySelector(".garden-scroll");
if (gScroll) { gPh = document.createElement("div"); gPh.id = "garden-dataloading"; gScroll.appendChild(gPh); }
}
if (gPh) gPh.innerHTML = window.mochiLoadingHtml("花园");
var gEnd = function (hit) {
if (!gardenWaitChain) return;
gardenWaitChain = false; gardenSaveHold = false;
var p = document.getElementById("garden-dataloading");
if (p && p.parentNode) p.parentNode.removeChild(p);
if (!page.hidden) openGardenBody(!!hit);
};
var gDeadline = Date.now() + 35000;
var gTick = function () {
if (!gardenWaitChain) return;
probeIdb(function (v) {
if (!gardenWaitChain) return;
if (v) { gEnd(true); return; }
if (window.mochiDataPending && window.mochiDataPending() && Date.now() < gDeadline) setTimeout(gTick, 1000);
else gEnd(false);
});
};
if (window.mochiOnDataReady) window.mochiOnDataReady(function () { if (gardenWaitChain) gTick(); });
setTimeout(function () { if (gardenWaitChain) gEnd(false); }, 36000);
gTick();
return;
}
try { renderAll(); } catch (e) {}
toast("正在读取本地花园数据…");
probeIdb(function (v) {
if (!page.hidden) openGardenBody(!!v);
});
return;
}
openGardenBody(false);
}
function openGardenBody(recovered) {
checkPartnerPassive();
data = load();
checkLoginReward();
selPlot = -1;
curWeather = wx();
curSeason = sea();
if (curWeather.t === "\u5C0F\u96E8") {
for (var i = 0; i < data.p.length; i++) {
if (data.p[i] && waterLvl(data.p[i]) < 0.3) {
data.p[i].watered = Math.floor(Date.now() / 1000);
}
}
save(data);
}
var dbf = decorBuffs();
if (dbf.water > 0) {
for (var wi = 0; wi < data.p.length; wi++) {
if (data.p[wi] && waterLvl(data.p[wi]) < Math.min(1, dbf.water)) {
data.p[wi].watered = Math.floor(Date.now() / 1000) - WATER_SEC + Math.floor(Math.min(1, dbf.water) * WATER_SEC);
}
}
save(data);
}
spawnVisitor();
if (Math.random() < 0.3 + dbf.partner) partnerAct();
renderAll();
if (recovered) toast("\u5DF2\u627E\u56DE\u82B1\u56ED\u6570\u636E \uD83C\uDF38");
try { document.dispatchEvent(new CustomEvent("garden-enter")); } catch (e) {}
}
var appBtn = document.querySelector('.app[data-app="garden"]');
if (appBtn && page) appBtn.addEventListener("click", openGarden);
var backBtn = document.getElementById("garden-back");
if (backBtn) backBtn.addEventListener("click", function () {
document.querySelectorAll(".page").forEach(function (pg) { pg.hidden = true; });
var home = document.getElementById("page-phone");
if (home) home.hidden = false;
try { document.dispatchEvent(new CustomEvent("garden-leave")); } catch (e) {}
});
document.addEventListener("garden-enter", function () {
try { data._enterTs = Math.floor(Date.now() / 1000); } catch (e) {}
});
document.addEventListener("garden-leave", function () {
try {
if (data._enterTs) {
var dur = Math.floor(Date.now() / 1000) - data._enterTs;
if (dur > 0 && dur < 86400) data.gardenTime = (data.gardenTime || 0) + dur;
data._enterTs = 0;
save(data);
}
} catch (e) {}
});
var gridEl = document.getElementById("garden-grid");
if (gridEl) gridEl.addEventListener("click", handlePlotClick);
var toolbarEl = document.getElementById("garden-toolbar");
if (toolbarEl) toolbarEl.addEventListener("click", handleTool);
document.addEventListener("contact-switched", function () {
if (!page.hidden) { data = load(); selPlot = -1; renderAll(); }
});
(function watchHome() {
var home = document.getElementById("page-phone");
if (!home) return;
var mo = new MutationObserver(function () {
if (!home.hidden) {
try { checkPartnerPassive(); } catch (e) {}
}
});
mo.observe(home, { attributes: true, attributeFilter: ["hidden"] });
if (!home.hidden) {
try { checkPartnerPassive(); } catch (e) {}
}
})();
window.gardenBloomDates = function () {
var list = [];
try {
var contacts = window.getContacts ? (window.getContacts() || []) : [{ id: "default", name: "\u9ED8\u8BA4" }];
contacts.forEach(function (c) {
var st = window.storeFor ? window.storeFor(c.id) : null;
if (!st) return;
var raw = st.get("garden-data");
if (!raw) return;
var d; try { d = JSON.parse(raw); } catch (e) { return; }
if (!d || !d.p) return;
var name = c.name || c.id;
try { var pnn = st.get("lbl-partner"); if (pnn) name = pnn; } catch (e) {}
d.p.forEach(function (plot, i) {
if (!plot || !T[plot.type]) return;
var tp = T[plot.type];
var totalSec = tp.g.reduce(function (a, b) { return a + b; }, 0);
var bloomAt = (plot.planted || 0) + Math.ceil(totalSec / 1.1);
list.push({ cid: c.id, name: name, type: plot.type, flower: tp.n, emoji: tp.e[tp.e.length - 1], bloomAt: bloomAt, idx: i });
});
});
} catch (e) {}
return list;
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("garden.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("garden.js"); try { console.error("[JS] garden.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[garden.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/room.js ===== */
(function () { try {
(function () {
const KEY = 'room-data';
const page = document.getElementById('page-room');
if (!page) return;
const COLS = 6, ROWS = 4;
function S() { try { return window.activeStore(); } catch (e) { return null; } }
function pn() {
try { const s = S(); return (s && (s.get('lbl-partner') || s.get('cs-lbl-partner'))) || 'TA'; } catch (e) { return 'TA'; }
}
function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function vib(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
function todayKey() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function lum() {
let v = 1;
d.fx.forEach(it => { if (d.lit[it.i]) v += 0.12; });
return Math.min(1.3, v);
}
let toastT = null;
function toast(t) {
let el = document.getElementById('cc-toast');
if (!el) { el = document.createElement('div'); el.id = 'cc-toast'; document.body.appendChild(el); }
el.textContent = t; el.className = 'cc-toast'; void el.offsetWidth; el.className = 'cc-toast show';
clearTimeout(toastT); toastT = setTimeout(() => { el.className = 'cc-toast'; }, 2000);
}
const FB = {
enter: ['你来了。', '欢迎回来。', '……（好像有谁轻轻应了一声）', '回来啦。'],
greet: ['嗯。', '来了。', '……嗯。（TA回应了一声）', '在呢。', '今天也一起待着吧。'],
near: ['过来了？', '再近一点也可以。', '（TA没有躲开）', '嗯，这边。'],
beside: ['坐吧。', '这里留给你了。', '（往旁边挪了一点）', '肩并肩坐着，不说话也很好。'],
look: ['看什么？', '……被你看到了。', '（TA没有回头）', '我在看你。一直都在。'],
occupied: ['这里有人了。', '……被占用了。', '等一下，马上好。', '这个位置，是留给你的。'],
comeover: ['过来。', '一起吗？', '你也来。', '（TA轻轻拍了拍旁边）'],
furnuse: ['这个？偶尔用用。', '……还不错吧。', '（房间里多了一点声音）', '家正在一点点变成样子。'],
windowl: ['外面没什么。', '天色还行。', '……在看云。', '下次一起出去走走吧。'],
night: ['夜深了。', '还不睡吗？', '灯留着也行。', '晚安之前，再多待一会儿。'],
lamp: ['灯亮了。', '……是暖的。', '把灯留着吧。', '你一来，灯就亮了。'],
water: ['它今天精神不错。', '刚浇过水了。', '……谢谢。'],
wish: ['许完了。', '……愿望不能告诉你。', '（星光闪了一下，像是回应）'],
music: ['这首？可以。', '声音调小了一点。', '（跟着节奏轻轻晃）'],
tea: ['给你倒了一杯。', '小心烫。', '……趁热喝。'],
senseNear: [pn() + ' 在。', '就在这附近。', '很近。近得能听见呼吸。', '「TA似乎在这里。」'],
senseFar: ['好像有一点熟悉的感觉。', '说不上来。……但在。', '很远。但没有离开。'],
senseNone: ['没有人。', '感觉不到。', '……很安静。']
};
const GRP = {
enter: '进门', greet: '打招呼', near: '靠近', beside: '坐到旁边', look: '看TA',
occupied: 'TA的反应', comeover: 'TA的反应', lamp: '家具互动', furnuse: '家具互动',
windowl: '窗边', night: '夜晚', water: '浇水', wish: '许愿', music: '音乐', tea: '热茶',
senseNear: '方位感知', senseFar: '方位感知', senseNone: '方位感知'
};
function sayLine(group, fallbackKey, noFit) {
try { if (window.dcfGet && !(Math.random() * 100 < window.dcfGet('room'))) return ''; } catch (e) {}
let arr = null;
try { arr = window.getLibPool ? window.getLibPool('room', GRP[group] || group, FB[fallbackKey] || []) : null; } catch (e) {}
if (!arr || !arr.length) arr = (window.gateCardFallback ? window.gateCardFallback('room', FB[fallbackKey] || []) : (FB[fallbackKey] || []));
try { if (window.isDefaultCardOff) arr = arr.filter(c => !window.isDefaultCardOff('room', c)); } catch (e) {}
if (!arr.length) return '';
let t = String(rnd(arr)).replace(/\{n\}/g, pn());
if (!noFit) { try { if (window.taFit) t = window.taFit(t); } catch (e) {} }
return t;
}
const CAT = {
bed:        { n: '木质小床', e: '🛏️', cf: 4, lv: 1, cost: 40, act: '躺一下', grp: 'beside' },
sofa:       { n: '布艺沙发', e: '🛋️', cf: 3, lv: 1, cost: 36, act: '坐下',   grp: 'beside' },
chair:      { n: '木椅',     e: '🪑', cf: 1, lv: 1, cost: 12, act: '坐下',   grp: 'beside' },
rug:        { n: '圆地毯',   e: '🟫', cf: 1, lv: 2, cost: 15, act: '坐一会', grp: 'beside' },
shelf:      { n: '书架',     e: '📚', cf: 2, lv: 1, cost: 30, act: '抽本书', grp: 'furnuse' },
cabinet:    { n: '小柜子',   e: '🗄️', cf: 1, lv: 2, cost: 20, act: '整理',   grp: 'furnuse' },
desklamp:   { n: '台灯',     e: '💡', cf: 1, lv: 1, cost: 18, act: '开灯',   grp: 'furnuse', lamp: true },
clock:      { n: '老座钟',   e: '⏰', cf: 1, lv: 2, cost: 22, act: '听一听', grp: 'furnuse' },
plant:      { n: '小绿植',   e: '🌱', cf: 1, lv: 1, cost: 10, act: '浇水',   grp: 'water' },
pot:        { n: '盆栽',     e: '🪴', cf: 1, lv: 1, cost: 14, act: '看看它', grp: 'water' },
painting:   { n: '挂画',     e: '🖼️', cf: 1, lv: 2, cost: 20, act: '看看画', grp: 'furnuse' },
doll:       { n: '玩偶熊',   e: '🧸', cf: 1, lv: 1, cost: 16, act: '抱一抱', grp: 'furnuse' },
vase:       { n: '花瓶',     e: '🏺', cf: 1, lv: 3, cost: 24, act: '插花',   grp: 'water' },
candle:     { n: '香薰蜡烛', e: '🕯️', cf: 2, lv: 2, cost: 20, act: '点上',   grp: 'night', lamp: true, flk: true },
nightlight: { n: '小夜灯',   e: '🪔', cf: 1, lv: 1, cost: 15, act: '打开',   grp: 'night', lamp: true },
starlight:  { n: '星星灯',   e: '✨', cf: 2, lv: 3, cost: 28, act: '许愿',   grp: 'wish', lamp: true, flk: true },
radio:      { n: '收音机',   e: '📻', cf: 2, lv: 2, cost: 26, act: '放音乐', grp: 'music' },
mirror:     { n: '穿衣镜',   e: '🪞', cf: 1, lv: 2, cost: 18, act: '照镜子', grp: 'furnuse' },
kettle:     { n: '热茶壶',   e: '☕', cf: 1, lv: 1, cost: 14, act: '泡杯热茶', grp: 'tea' },
speaker:    { n: '小音箱',   e: '🎵', cf: 2, lv: 3, cost: 30, act: '放首歌', grp: 'music' },
gamepad:    { n: '游戏机',   e: '🎮', cf: 2, lv: 3, cost: 32, act: '玩一会儿', grp: 'furnuse' }
};
Object.keys(CAT).forEach(k => { CAT[k].id = k; });
const SEATS = ['bed', 'sofa', 'chair', 'rug'];
const LAMPABLE = Object.keys(CAT).filter(k => CAT[k].lamp);
const WALLS = [
{ id: 'cream', n: '米白', lv: 1 }, { id: 'cloud', n: '云朵', lv: 1 }, { id: 'stripe', n: '奶油条纹', lv: 2 },
{ id: 'cabin', n: '木屋', lv: 2 }, { id: 'gardenw', n: '花园', lv: 3 }, { id: 'dusk', n: '暮色', lv: 3 },
{ id: 'starw', n: '星空', lv: 4 }, { id: 'checkerw', n: '棋盘砖', lv: 4 }, { id: 'nightw', n: '夜色', lv: 5 }
];
const FLOORS = [
{ id: 'wood', n: '木地板', lv: 1 }, { id: 'light', n: '浅色地板', lv: 1 }, { id: 'carpet', n: '软地毯', lv: 2 }, { id: 'stone', n: '石板', lv: 3 }
];
const LV_TH = [0, 8, 16, 26, 38];
const LV_CAP = [0, 9, 13, 17, 21, 26];
const MAX_PER_TYPE = 2;
function fresh() {
return {
fx: [
{ i: 'a1', t: 'bed', x: 4, y: 0, r: 0 },
{ i: 'a2', t: 'shelf', x: 0, y: 0, r: 0 },
{ i: 'a3', t: 'plant', x: 1, y: 1, r: 0 },
{ i: 'a4', t: 'chair', x: 3, y: 2, r: 0 }
],
inv: {}, pts: 6, lv: 1,
wall: 'cream', floor: 'wood',
day: '', lit: {},
earn: { day: '', n: 0, ta: 0 },
ta: { x: 2, y: 1, act: 'idle', tx: 2, ty: 1, faint: false, nextAt: Date.now() + 15000 }
};
}
let d = null;
function fix(o) {
if (!Array.isArray(o.fx)) o.fx = [];
if (!o.inv || typeof o.inv !== 'object') o.inv = {};
if (typeof o.pts !== 'number') o.pts = 0;
if (!o.lv || o.lv < 1) o.lv = 1;
if (!o.wall) o.wall = 'cream';
if (!o.floor) o.floor = 'wood';
if (!o.lit || typeof o.lit !== 'object') o.lit = {};
if (!o.earn || typeof o.earn !== 'object') o.earn = { day: '', n: 0, ta: 0 };
if (!o.ta || typeof o.ta !== 'object') o.ta = { x: 2, y: 1, act: 'idle', tx: 2, ty: 1, faint: false, nextAt: Date.now() + 15000 };
o.fx = o.fx.filter(it => it && it.i && CAT[it.t] && it.x >= 0 && it.x < COLS && it.y >= 0 && it.y < ROWS);
const seen = {};
o.fx = o.fx.filter(it => { if (seen[it.i]) return false; seen[it.i] = 1; return true; });
Object.keys(o.lit).forEach(k => {
if (o.fx.some(f => f.i === k)) return;
const wasOn = o.lit[k];
delete o.lit[k];
const first = wasOn && o.fx.find(f => f.t === k);
if (first) o.lit[first.i] = true;
});
}
function load() {
try {
const v = S().get(KEY);
if (v) { const o = JSON.parse(v); if (o && typeof o === 'object') { fix(o); return o; } }
} catch (e) {}
return fresh();
}
function save() {
try { S().set(KEY, JSON.stringify(d)); } catch (e) {}
try { if (window.idbSet) window.idbSet(window.activePrefix() + ':' + KEY, JSON.stringify(d)); } catch (e) {}
}
let booted = false;
(function restoreIdb() {
try {
const s = S(); if (!s || !window.idbGet || s.get(KEY)) return;
const pf = window.activePrefix();
window.idbGet(pf + ':' + KEY).then(v => {
if (!v || window.activePrefix() !== pf || s.get(KEY)) return;
try {
const o = typeof v === 'string' ? JSON.parse(v) : v;
if (!o || typeof o !== 'object') return;
fix(o);
s.set(KEY, JSON.stringify(o));
const cur = d ? JSON.parse(JSON.stringify(d)) : null;
const curFresh = !cur || (!cur.day && placedCountOf(cur) <= 4 && cur.pts <= 6);
if (!booted || curFresh) {
d = o;
if (!page.hidden) { updHud(); buildCells(); renderScene(); }
}
} catch (e) {}
});
} catch (e) {}
function placedCountOf(o) { return Array.isArray(o.fx) ? o.fx.length : 0; }
})();
function placedCount() { return d.fx.length; }
function comfortSum() { return d.fx.reduce((a, it) => a + (CAT[it.t] ? CAT[it.t].cf : 0), 0); }
function starsOf() {
const c = comfortSum();
const th = [1, 8, 16, 26, 38];
let k = 1; th.forEach((t, i) => { if (c >= t) k = i + 1; });
return Math.min(5, k);
}
function capOf() { return LV_CAP[Math.min(d.lv, LV_CAP.length - 1)]; }
function itemAt(x, y) { return d.fx.find(f => f.x === x && f.y === y) || null; }
function ownedCount(t) { return (d.inv[t] || 0) + d.fx.filter(x => x.t === t).length; }
const EARN_CAP = { ta: { cap: 5, name: '陪 TA 互动' }, n: { cap: 10, name: '家具互动' } };
function gainPts(n, kind) {
const tk = todayKey();
if (d.earn.day !== tk) d.earn = { day: tk, n: 0, ta: 0 };
const lim = EARN_CAP[kind];
if (lim) {
if (d.earn[kind] >= lim.cap) { toast('今天「' + lim.name + '」的小屋点数到上限啦（' + lim.cap + '/' + lim.cap + '），明天再来'); return false; }
d.earn[kind]++;
}
d.pts += n; updHud(); floatPts('+' + n + '🏠'); return true;
}
function checkLevel() {
const c = comfortSum(); let nl = 1;
for (let i = 0; i < LV_TH.length; i++) if (c >= LV_TH[i]) nl = i + 1;
if (nl > d.lv) {
d.lv = nl; fete(nl);
setTimeout(() => {
toast('🏡 小屋升到 Lv.' + nl + '！解锁了新家具和装扮');
vib([40, 60, 40]);
}, 300);
}
}
function isNight() { const h = new Date().getHours(); return h >= 19 || h < 6; }
const WEATHERS = [{ i: '☀️', t: '晴' }, { i: '⛅', t: '多云' }, { i: '🌧️', t: '小雨' }, { i: '🌨️', t: '雪' }];
function weather() {
const s = todayKey(); // YYYY-M-D，天然每天一变
let h = 0;
for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
return WEATHERS[h % WEATHERS.length];
}
const $id = (i) => document.getElementById(i);
const sceneEl = $id('room-scene'), wallEl = $id('room-wall'), floorEl = $id('room-floor');
const taEl = $id('room-ta'), bubbleEl = $id('room-bubble'), statusEl = $id('room-status');
function manualBrightness() {
const s = S(), raw = s && s.get('room-brightness');
if (raw == null || raw === '') return null;
const n = Number(raw);
return Number.isFinite(n) ? Math.max(50, Math.min(150, n)) : null;
}
function applyBrightness(value) {
if (value === undefined) value = manualBrightness();
sceneEl.classList.toggle('r-manual-light', value !== null);
sceneEl.style.setProperty('--room-bright', String(value === null ? lum() : value / 100));
const slider = $id('room-brightness');
if (slider) {
slider.value = String(value === null ? 100 : value);
$id('room-brightness-value').textContent = value === null ? '自动' : value + '%';
$id('room-brightness-auto').disabled = value === null;
}
}
let brightWriteT = null, brightLastAt = 0;
function writeBright(v) {
const s = S(); if (!s) return;
if (brightWriteT) { clearTimeout(brightWriteT); brightWriteT = null; }
const now = Date.now();
if (now - brightLastAt >= 300) { brightLastAt = now; s.set('room-brightness', v); return; }
brightWriteT = setTimeout(function () {
brightWriteT = null; brightLastAt = Date.now();
s.set('room-brightness', v);
}, 320);
}
function flushBright(v) {
if (brightWriteT) { clearTimeout(brightWriteT); brightWriteT = null; }
brightLastAt = 0;
writeBright(v);
}
function bindBrightness() {
const controls = document.createElement('div');
controls.className = 'r-brightness';
controls.innerHTML = '<label for="room-brightness">亮度 <output id="room-brightness-value" for="room-brightness">自动</output></label>' +
'<input id="room-brightness" type="range" min="50" max="150" step="5" value="100" aria-label="房间亮度">' +
'<button id="room-brightness-auto" type="button">自动</button>';
sceneEl.parentNode.insertBefore(controls, sceneEl);
$id('room-brightness').addEventListener('input', function () {
const v = Number(this.value);
applyBrightness(v); // 即时生效不回读存储（存储此刻可能还压在合并窗口里）
writeBright(v);
});
$id('room-brightness').addEventListener('change', function () {
flushBright(Number(this.value));
});
$id('room-brightness-auto').addEventListener('click', function () {
const s = S(); if (!s) return;
if (brightWriteT) { clearTimeout(brightWriteT); brightWriteT = null; } // 迟到写回会复活刚删的键
s.remove('room-brightness');
applyBrightness();
});
document.addEventListener('visibilitychange', function () {
if (!document.hidden || !brightWriteT) return;
flushBright(Number($id('room-brightness').value));
});
}
function buildCells() {
if (!floorEl || floorEl.dataset.cells) return;
floorEl.dataset.cells = '1';
for (let y = 0; y < ROWS; y++) {
for (let x = 0; x < COLS; x++) {
const c = document.createElement('div');
c.className = 'r-cell';
c.style.left = (x * 100 / COLS) + '%';
c.style.top = (y * 100 / ROWS) + '%';
c.style.width = (100 / COLS) + '%';
c.style.height = (100 / ROWS) + '%';
c.dataset.x = x; c.dataset.y = y;
floorEl.appendChild(c);
}
}
}
function pctPos(x, y) {
return { l: ((x + 0.5) * 100 / COLS), t: ((y + 0.86) * 100 / ROWS) };
}
function renderScene() {
const night = isNight(), w = weather();
sceneEl.classList.toggle('night', night);
sceneEl.classList.toggle('raining', !night && w.t === '小雨');
applyBrightness();
wallEl.className = 'r-wall wall-' + d.wall;
floorEl.className = 'r-floor floor-' + d.floor;
$id('room-win-a').className = 'r-window wa' + (night ? ' nw' : '');
$id('room-win-b').className = 'r-window wb' + (night ? ' nw' : '');
$id('room-sky-a').textContent = night ? '🌙' : w.i;
$id('room-sky-b').textContent = night ? '🌙' : w.i;
Array.prototype.slice.call(floorEl.querySelectorAll('.r-furn,.r-pool')).forEach(n => n.remove());
d.fx.forEach(it => {
const c = CAT[it.t]; if (!c) return;
const el = document.createElement('div');
el.className = 'r-furn' + (it.r ? ' r-flip' : '') + (d.lit[it.i] ? ' r-lit' : '') + (c.flk ? ' r-flkc' : '');
const p = pctPos(it.x, it.y);
el.style.left = p.l + '%'; el.style.top = p.t + '%';
if (it.t === 'vase' && d.vaseFlower) el.innerHTML = c.e + '<u class="r-bloom">🌸</u>';
else el.textContent = c.e;
el.dataset.i = it.i;
floorEl.appendChild(el);
if (d.lit[it.i]) {
const pool = document.createElement('div');
pool.className = 'r-pool' + (c.flk ? ' r-pool-f' : '');
pool.style.left = p.l + '%'; pool.style.top = (p.t + 4.2) + '%';
floorEl.appendChild(pool);
}
});
renderTa();
renderStatus();
refreshCells();
}
function taAvatarNode() {
let av = taEl.querySelector('.r-ta-av');
if (!av) {
av = document.createElement('i');
taEl.appendChild(av);
}
let url = '';
try { const s = S(); url = (s && (s.get('cs-avatar-partner') || s.get('avatar-partner'))) || ''; } catch (e) {}
const hasImg = !!(url && url.length > 30);
av.className = 'r-ta-av' + (hasImg ? '' : ' r-ta-sil');
av.style.backgroundImage = hasImg ? 'url("' + url.replace(/"/g, '&quot;') + '")' : '';
}
function renderTa() {
taAvatarNode();
const p = pctPos(d.ta.x, d.ta.y);
taEl.style.left = p.l + '%'; taEl.style.top = p.t + '%';
taEl.classList.toggle('r-faint', !!d.ta.faint);
const moving = d.ta.x !== d.ta.tx || d.ta.y !== d.ta.ty;
const seated = !moving && ['sit', 'lie', 'read', 'plant', 'use', 'winwatch'].indexOf(d.ta.act) >= 0;
taEl.classList.toggle('walking', moving);
taEl.classList.toggle('seated', seated);
}
function actLabel() {
switch (d.ta.act) {
case 'walk': return '走动着';
case 'sit': return '坐着';
case 'lie': return '躺着';
case 'read': return '看书';
case 'plant': return '侍弄植物';
case 'winwatch': return '望着窗外';
case 'near': return '待在你附近';
case 'use': return '摆弄着什么';
default: return '站着发呆';
}
}
function renderStatus() {
statusEl.textContent = d.ta.faint
? '「你感觉到旁边有人。」'
: (pn() + ' 正在' + actLabel() + '。');
}
let bubT = null;
const BUB_SHORT = 2100, BUB_AGAIN = 2250;
function bubble(t, ms) {
if (!t) return; // v3.32.x #132：sayLine 概率门控关断时返回空串，不出空气泡
bubbleEl.textContent = t;
bubbleEl.hidden = false;
bubbleEl.classList.remove('pop'); void bubbleEl.offsetWidth; bubbleEl.classList.add('pop');
clearTimeout(bubT); bubT = setTimeout(() => { bubbleEl.hidden = true; }, ms || 3800);
}
function updHud() {
$id('room-chip-lv').textContent = '🏡 Lv.' + d.lv;
$id('room-chip-cf').textContent = '舒适度 ' + '★'.repeat(starsOf()) + '☆'.repeat(5 - starsOf());
$id('room-chip-pt').textContent = '🏠 ' + d.pts;
$id('room-chip-cap').textContent = '家具 ' + placedCount() + '/' + capOf();
}
function floatPts(txt) {
const chip = $id('room-chip-pt'); if (!chip) return;
const s = document.createElement('span');
s.className = 'r-fly'; s.textContent = txt;
s.style.right = ri(0, 16) + 'px';
chip.appendChild(s);
setTimeout(() => s.remove(), 850);
}
function fete(lv) {
if (!sceneEl) return;
const ov = document.createElement('div');
ov.className = 'r-fete';
let html = '<div class="r-fete-t">🏡 小屋 Lv.' + lv + '！</div>';
for (let i = 0; i < 14; i++) {
html += '<i style="left:' + ri(4, 96) + '%;animation-delay:' + (Math.random() * 1.2).toFixed(2) + 's;font-size:' + ri(12, 22) + 'px">' + rnd(['✨', '⭐', '🌟']) + '</i>';
}
ov.innerHTML = html;
sceneEl.appendChild(ov);
setTimeout(() => ov.remove(), 2600);
}
function refreshCells() {
if (!floorEl || !floorEl.dataset.cells) return;
const occ = {};
d.fx.forEach(f => { occ[f.x + ',' + f.y] = 1; });
const active = !!mode || !!(drag && drag.on);
Array.prototype.forEach.call(floorEl.querySelectorAll('.r-cell'), c => {
const k = c.dataset.x + ',' + c.dataset.y;
c.classList.toggle('ok', active && !occ[k]);
c.classList.toggle('bad', active && !!occ[k]);
});
}
function pickAction() {
const night = isNight();
const seats = d.fx.filter(f => SEATS.indexOf(f.t) >= 0);
const shelfs = d.fx.filter(f => f.t === 'shelf');
const plants = d.fx.filter(f => f.t === 'plant' || f.t === 'pot');
const others = d.fx.filter(f => SEATS.indexOf(f.t) < 0 && f.t !== 'shelf');
const W = [
['idle', 10],
['walk', 22],
['sit', seats.length ? (night ? 24 : 18) : 0],
['lie', d.fx.some(f => f.t === 'bed') ? (night ? 12 : 5) : 0],
['read', shelfs.length ? 9 : 0],
['plant', plants.length ? 9 : 0],
['winwatch', 10],
['near', night ? 10 : 15],
['use', others.length ? 10 : 0]
];
let total = W.reduce((a, x) => a + x[1], 0), roll = Math.random() * total, act = 'walk';
for (let i = 0; i < W.length; i++) { roll -= W[i][1]; if (roll < 0) { act = W[i][0]; break; } }
const ta = d.ta;
ta.faint = Math.random() < 0.14;
let dur = ri(24, 55);
if (act === 'sit') { const f = rnd(seats); ta.tx = f.x; ta.ty = f.y; dur = ri(28, 60); }
else if (act === 'lie') { const f = d.fx.find(x => x.t === 'bed'); ta.tx = f.x; ta.ty = f.y; dur = ri(35, 75); }
else if (act === 'read') { const f = rnd(shelfs); ta.tx = f.x; ta.ty = Math.min(ROWS - 1, f.y + 1); dur = ri(25, 55); }
else if (act === 'plant') { const f = rnd(plants); ta.tx = f.x; ta.ty = Math.min(ROWS - 1, f.y + 1); dur = ri(16, 34); }
else if (act === 'winwatch') { ta.tx = Math.random() < 0.5 ? 1 : 4; ta.ty = 0; dur = ri(20, 42); }
else if (act === 'near') { ta.tx = ri(1, 4); ta.ty = ri(ROWS - 2, ROWS - 1); dur = ri(22, 44); }
else if (act === 'use') { const f = rnd(others); ta.tx = f.x; ta.ty = Math.min(ROWS - 1, f.y + 1); dur = ri(16, 36); }
else if (act === 'walk') {
for (let k = 0; k < 12; k++) {
const x = ri(0, COLS - 1), y = ri(0, ROWS - 1);
if (!(x === ta.x && y === ta.y)) { ta.tx = x; ta.ty = y; break; }
}
dur = ri(10, 22);
} else { ta.tx = ta.x; ta.ty = ta.y; }
ta.act = act;
ta.nextAt = Date.now() + dur * 1000;
save(); renderStatus();
}
let stepTimer = null;
function stepOnce() {
const ta = d.ta;
if (ta.x === ta.tx && ta.y === ta.ty) return;
const dx = ta.tx - ta.x, dy = ta.ty - ta.y;
if (dx && (Math.abs(dx) > Math.abs(dy) || !dy || Math.random() < 0.55)) ta.x += dx > 0 ? 1 : -1;
else if (dy) ta.y += dy > 0 ? 1 : -1;
renderTa();
}
function tick() {
if (page.hidden || document.hidden) {
if (stepTimer) { clearInterval(stepTimer); stepTimer = null; }
return;
}
const moving = d.ta.x !== d.ta.tx || d.ta.y !== d.ta.ty;
if (moving && !stepTimer) stepTimer = setInterval(stepOnce, 780);
if (!moving && stepTimer) { clearInterval(stepTimer); stepTimer = null; }
if (!moving && Date.now() >= (d.ta.nextAt || 0)) pickAction();
}
let mode = null; // {kind:'place'|'move', t, i}
function banner(txt) {
const b = $id('room-banner'), tx = $id('room-banner-txt');
if (!b) return;
if (txt == null) { b.hidden = true; sceneEl.classList.remove('placing'); mode = null; }
else { b.hidden = false; tx.textContent = txt; sceneEl.classList.add('placing'); }
refreshCells();
}
function gardenBloom() {
try {
const raw = S().get('garden-data'); if (!raw) return false;
const g = JSON.parse(raw);
if (g && g.st && (g.st.h | 0) > 0) return true;
if (Array.isArray(g.p)) {
const now = Date.now() / 1000;
return g.p.some(pl => pl && pl.planted && (now - pl.planted) > 259200);
}
} catch (e) {}
return false;
}
function useFurniture(inst) {
const c = CAT[inst.t];
if (c.lamp) {
const on = !d.lit[inst.i];
if (on) d.lit[inst.i] = true; else delete d.lit[inst.i]; // 关灯即删键：lit 表里只留在场且亮着的灯
save(); renderScene();
bubble(on ? (isNight() ? '灯亮起来了，房间一下子软了。' : '亮着也很好看。') : '关掉灯，安静了一会儿。', BUB_SHORT);
gainPts(1, 'n'); vib(15);
if (on) lampFeedback(inst, on); else lampOffFeedback(inst);
return;
}
if (inst.t === 'vase' && gardenBloom() && !d.vaseFlower) {
d.vaseFlower = true; save(); renderScene();
bubble('把花园带回来的花，插进了瓶子里。🌸');
gainPts(1, 'n'); vib([15, 40, 15]);
return;
}
const taHere = d.ta.x === inst.x && d.ta.y === inst.y;
bubble(sayLine(c.grp, c.grp), BUB_SHORT);
if (taHere && !d.ta.faint) setTimeout(() => { if (!bubbleEl.hidden) return; bubble(sayLine('occupied', 'occupied')); }, BUB_AGAIN);
else if (Math.hypot(d.ta.x - inst.x, d.ta.y - inst.y) <= 1.6 && Math.random() < 0.45) setTimeout(() => { if (!bubbleEl.hidden) return; bubble(sayLine('comeover', 'comeover')); }, BUB_AGAIN);
if (inst.t === 'kettle' && Math.random() < 0.5) { d.ta.tx = inst.x; d.ta.ty = Math.min(ROWS - 1, inst.y + 1); }
gainPts(1, 'n'); vib(12);
}
function lampFeedback(inst, on) {
if (!on) return;
const c = CAT[inst.t];
const g = c.grp === 'night' ? 'night' : (c.grp === 'wish' ? 'wish' : 'lamp');
const line = sayLine(g, g);
const dist = Math.hypot(d.ta.x - inst.x, d.ta.y - inst.y);
const near = dist <= 1.6, chance = near ? 0.8 : 0.45;
if (Math.random() < chance && line) {
const tx = Math.max(0, Math.min(COLS - 1, inst.x)), ty = Math.max(0, Math.min(ROWS - 1, inst.y + 1));
if (d.ta.x !== tx || d.ta.y !== ty) {
d.ta.tx = tx; d.ta.ty = ty; d.ta.act = 'use'; d.ta.faint = false;
d.ta.nextAt = Date.now() + ri(22, 40) * 1000;
save(); renderTa(); renderStatus();
}
setTimeout(() => { if (!bubbleEl.hidden) return; bubble(line); }, near ? BUB_AGAIN : BUB_AGAIN + 400);
}
}
function lampOffFeedback(inst) {
const c = CAT[inst.t];
if (c.grp === 'wish' || isNight() || Math.random() >= 0.35) return;
const line = sayLine('lamp', 'lamp');
if (line) setTimeout(() => { if (!bubbleEl.hidden) return; bubble(line); }, BUB_AGAIN);
}
function furnMenu(inst) {
const c = CAT[inst.t];
const pills = [
{ label: c.act, value: 'use' },
{ label: '移动', value: 'move' },
{ label: '翻转', value: 'flip' },
{ label: '收回仓库', value: 'back' }
];
window.openModal(c.e + ' ' + c.n, '', function (v) {
if (!v) return;
if (v === 'use') useFurniture(inst);
else if (v === 'move') { mode = { kind: 'move', i: inst.i }; banner('移动到哪一点？（点地板空格）'); }
else if (v === 'flip') { inst.r = inst.r ? 0 : 1; save(); renderScene(); }
else if (v === 'back') {
d.fx = d.fx.filter(x => x.i !== inst.i);
d.inv[inst.t] = (d.inv[inst.t] || 0) + 1;
delete d.lit[inst.i]; // 收回即清灯光态：残键会让 lum() 按「不存在的灯」继续增亮
if (d.ta.x === inst.x && d.ta.y === inst.y) { d.ta.tx = ri(0, COLS - 1); d.ta.ty = ri(0, ROWS - 1); }
checkLevel(); save(); renderScene(); updHud();
toast('已收回仓库：' + c.n);
}
}, { noInput: true, pills: pills });
}
function taMenu() {
const pills = [
{ label: '靠近', value: 'near' },
{ label: '坐到旁边', value: 'beside' },
{ label: '看看TA', value: 'look' },
{ label: '打招呼', value: 'greet' }
];
window.openModal(d.ta.faint ? '……这里好像有人' : pn(), '', function (v) {
if (!v) return;
const ta = d.ta;
if (v === 'near') {
ta.faint = false;
ta.tx = Math.max(0, Math.min(COLS - 1, ta.x + (ta.x > 2 ? -1 : 1)));
ta.ty = Math.max(0, Math.min(ROWS - 1, ta.y + (Math.random() < 0.5 ? -1 : 1)));
ta.nextAt = Date.now() + ri(20, 40) * 1000;
bubble(sayLine('靠近', 'near')); renderStatus(); gainPts(1, 'ta'); vib(18);
} else if (v === 'beside') {
bubble(sayLine('坐到旁边', 'beside')); gainPts(1, 'ta'); vib(15);
} else if (v === 'look') {
bubble(d.ta.faint ? '……' : sayLine('看TA', 'look')); gainPts(1, 'ta');
} else if (v === 'greet') {
ta.faint = false;
bubble(sayLine('打招呼', 'greet')); renderStatus(); gainPts(1, 'ta'); vib(12);
}
save();
}, { noInput: true, pills: pills });
}
let senseCd = 0;
function sense() {
const now = Date.now();
if (now < senseCd) { toast('感应太频繁了，稍等一下'); return; }
senseCd = now + 4000;
const cx = (COLS - 1) / 2, cy = (ROWS - 1) / 2;
const dx = d.ta.x - cx, dy = d.ta.y - cy;
const dist = Math.hypot(dx, dy);
const sideOf = () => {
if (dist < 1.2) return 'here';
if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? 'left' : 'right';
return dy < 0 ? 'front' : 'back';
};
const side = sideOf();
let line;
if (side === 'here') line = '你现在在房间中央。\nTA就在身边。';
else {
const nameMap = { left: '左边', right: '右边', front: '前面（窗边）', back: '身后' };
const other = ['left', 'right', 'front', 'back'].filter(k => k !== side);
let txt = '你现在在房间中央。';
txt += '\n' + nameMap[side] + '：' + (d.ta.faint ? sayLine('方位感知', 'senseNear', true) : (dist <= 2.2 ? 'TA在。' : sayLine('方位感知', 'senseFar', true)));
other.forEach((k, ix) => { if (ix < 2) txt += '\n' + nameMap[k] + '：' + sayLine('方位感知', 'senseNone', true); });
line = txt;
}
const out = $id('room-sense-out');
if (out) {
out.textContent = line;
out.hidden = false;
clearTimeout(out._t); out._t = setTimeout(() => { out.hidden = true; }, 6500);
}
vib([12, 40, 12]);
}
function invMenu() {
const have = Object.keys(d.inv).filter(t => d.inv[t] > 0 && CAT[t]);
const pills = [{ label: '🛒 兑换新家具', value: 'shop' }];
have.forEach(t => pills.push({ label: CAT[t].e + ' ' + CAT[t].n + ' ×' + d.inv[t], value: 'p:' + t }));
window.openModal('家具仓（已摆 ' + placedCount() + '/' + capOf() + '）', '', function (v) {
if (!v) return;
if (v === 'shop') { setTimeout(shopMenu, 0); return; } // 嵌套 openModal 必须等外层 close 落盘后再开（否则新弹窗 cb 被置空）
const t = v.slice(2);
if (placedCount() >= capOf()) { toast('小屋快满啦，先收回一件吧'); return; }
mode = { kind: 'place', t: t };
banner('放置：' + CAT[t].e + ' ' + CAT[t].n + ' —— 点一块地板');
}, { noInput: true, pills: pills, staticText: have.length ? '选一件开始摆放，或去兑换新的' : '仓库空空的。每天进屋会收到小礼物，也可以用点数兑换' });
}
function shopMenu() {
const pills = [];
Object.keys(CAT).forEach(t => {
const c = CAT[t];
if (ownedCount(t) >= MAX_PER_TYPE) return;
const lock = c.lv > d.lv;
pills.push({ label: c.e + ' ' + c.n + ' · ' + c.cost + '🏠' + (lock ? ' 🔒Lv' + c.lv : (d.pts < c.cost ? '（还差 ' + (c.cost - d.pts) + '）' : '')), value: lock ? 'lock:' + t : 'b:' + t });
});
window.openModal('兑换家具（有 🏠' + d.pts + '）', '', function (v) {
if (!v) return;
if (v.indexOf('lock:') === 0) {
const lc = CAT[v.slice(5)];
if (lc) toast('🔒 ' + lc.n + '：小屋 Lv.' + lc.lv + ' 解锁（现在 Lv.' + d.lv + '），多互动攒舒适度就会升');
return;
}
const t = v.slice(2), c = CAT[t];
if (d.pts < c.cost) { toast('点数还不够，多进来待一会儿就有了'); return; }
d.pts -= c.cost; d.inv[t] = (d.inv[t] || 0) + 1;
save(); updHud();
toast('已放进仓库：' + c.e + ' ' + c.n);
setTimeout(shopMenu, 0); // 同上：等本层 close 完成再重开列表
}, { noInput: true, pills: pills, staticText: '互动和每日进屋都会攒点数' });
}
function decoLockTxt(o) { return '🔒 ' + o.n + '：小屋 Lv.' + o.lv + ' 解锁（现在 Lv.' + d.lv + '）'; }
function decoFlow() {
const wp = WALLS.map(w => ({ label: (d.wall === w.id ? '✅ ' : '') + w.n + (w.lv > d.lv ? ' 🔒Lv' + w.lv : ''), value: w.lv <= d.lv ? 'w:' + w.id : 'lockw:' + w.id }));
window.openModal('装扮 · 墙纸', '', function (v) {
if (v && v.indexOf('lockw:') === 0) {
const lw = WALLS.filter(function (x) { return x.id === v.slice(6); })[0];
if (lw) toast(decoLockTxt(lw));
} else if (v && v.indexOf('w:') === 0) { d.wall = v.slice(2); save(); renderScene(); }
setTimeout(floorPick, 0); // 嵌套 openModal 延后到外层 close 之后
}, { noInput: true, pills: wp });
}
function floorPick() {
const fp = FLOORS.map(f => ({ label: (d.floor === f.id ? '✅ ' : '') + f.n + (f.lv > d.lv ? ' 🔒Lv' + f.lv : ''), value: f.lv <= d.lv ? 'f:' + f.id : 'lockf:' + f.id }));
window.openModal('装扮 · 地板', '', function (v) {
if (v && v.indexOf('lockf:') === 0) {
const lf = FLOORS.filter(function (x) { return x.id === v.slice(6); })[0];
if (lf) toast(decoLockTxt(lf));
} else if (v && v.indexOf('f:') === 0) { d.floor = v.slice(2); save(); renderScene(); }
}, { noInput: true, pills: fp });
}
function infoModal() {
const c = comfortSum();
const invN = Object.keys(d.inv).reduce((a, k) => a + (d.inv[k] || 0), 0);
const nextTxt = d.lv >= 5 ? '已经是 Lv.5 了。这里就是你们的样子。' : '下一级：舒适度达到 ' + LV_TH[d.lv] + '（现在 ' + c + '）';
window.openModal('我们的小屋', '', function () {}, {
noInput: true, okText: '好',
staticText:
'🏡 小屋 Lv.' + d.lv + ' · 舒适度 ' + '★'.repeat(starsOf()) + '☆'.repeat(5 - starsOf()) + '\n' +
'摆着的家具：' + placedCount() + '/' + capOf() + ' · 仓库还有 ' + invN + ' 件\n' +
'小屋点数：🏠 ' + d.pts + '\n' +
nextTxt + '\n\n' +
'场景上方可调亮度（50%–150%），按联系人桌面保存；手动模式不再叠加夜间压暗，点「自动」恢复昼夜和灯光。只影响屋内画面，不改变设备屏幕亮度。\n\n' +
'这不是一个任务游戏。想进来的时候进来看看，\n摸摸植物，看看窗外，坐一会儿，就好了。'
});
}
let drag = null, suppressClick = false;
function cellFromPoint(cx, cy) {
const r = floorEl.getBoundingClientRect();
const x = Math.max(0, Math.min(COLS - 1, Math.floor((cx - r.left) / r.width * COLS)));
const y = Math.max(0, Math.min(ROWS - 1, Math.floor((cy - r.top) / r.height * ROWS)));
return { x: x, y: y };
}
function clearTgt() {
Array.prototype.forEach.call(floorEl.querySelectorAll('.r-cell.tgt'), c => c.classList.remove('tgt'));
}
function bindDrag() {
if (!floorEl) return;
floorEl.addEventListener('pointerdown', function (e) {
if (mode || page.hidden || document.hidden) return;
const fu = e.target.closest('.r-furn'); if (!fu) return;
const inst = d.fx.find(z => z.i === fu.dataset.i); if (!inst) return;
drag = {
i: inst.i, el: fu, inst: inst, sx: e.clientX, sy: e.clientY, on: false,
timer: setTimeout(function () {
if (!drag) return;
drag.on = true; suppressClick = true;
drag.el.classList.add('dragging');
sceneEl.classList.add('placing');
refreshCells(); vib(18);
}, 330)
};
try { fu.setPointerCapture(e.pointerId); } catch (err) {}
});
floorEl.addEventListener('pointermove', function (e) {
if (!drag) return;
if (!drag.on) {
if (Math.abs(e.clientX - drag.sx) > 10 || Math.abs(e.clientY - drag.sy) > 10) { clearTimeout(drag.timer); drag = null; }
return;
}
e.preventDefault();
const c = cellFromPoint(e.clientX, e.clientY);
drag.el.style.left = ((c.x + 0.5) * 100 / COLS) + '%';
drag.el.style.top = ((c.y + 0.86) * 100 / ROWS) + '%';
clearTgt();
if (!itemAt(c.x, c.y)) {
const cell = floorEl.querySelector('.r-cell[data-x="' + c.x + '"][data-y="' + c.y + '"]');
if (cell) cell.classList.add('tgt');
}
});
floorEl.addEventListener('pointerup', up);
floorEl.addEventListener('pointercancel', up);
function up(e) {
if (!drag) return;
clearTimeout(drag.timer);
const wasOn = drag.on;
if (!wasOn) { drag = null; return; }
const inst = drag.inst;
const c = cellFromPoint(e.clientX, e.clientY);
const same = c.x === inst.x && c.y === inst.y;
if (!same && !itemAt(c.x, c.y)) {
inst.x = c.x; inst.y = c.y;
save(); checkLevel(); updHud(); vib(20);
}
drag.el.classList.remove('dragging');
if (!mode) sceneEl.classList.remove('placing');
clearTgt();
drag = null;
renderScene(); // 内部 refreshCells 会按当前状态清掉格子高亮
setTimeout(function () { suppressClick = false; }, 400);
}
}
function bindScene() {
sceneEl.addEventListener('click', function (e) {
if (suppressClick) { suppressClick = false; return; } // 拖拽刚结束：吃掉这次误触 click
if (e.target.closest('#room-banner-cancel')) { banner(null); return; }
if (mode) {
const cell = e.target.closest('.r-cell');
if (!cell) return;
const x = Number(cell.dataset.x), y = Number(cell.dataset.y);
if (itemAt(x, y)) { toast('这一格已经有家具了'); return; }
if (mode.kind === 'place') {
const t = mode.t;
d.fx.push({ i: 'f' + Date.now().toString(36) + ri(100, 999), t: t, x: x, y: y, r: 0 });
d.inv[t]--;
checkLevel(); save(); renderScene(); updHud(); vib(15);
if ((d.inv[t] || 0) > 0) banner('放置：' + CAT[t].e + ' ' + CAT[t].n + '（还剩 ' + d.inv[t] + ' 件）');
else banner(null);
} else if (mode.kind === 'move') {
const inst = d.fx.find(z => z.i === mode.i);
if (inst) { inst.x = x; inst.y = y; save(); renderScene(); vib(12); }
banner(null);
}
return;
}
const fu = e.target.closest('.r-furn');
if (fu) {
const inst = d.fx.find(z => z.i === fu.dataset.i);
if (inst) furnMenu(inst);
return;
}
if (e.target.closest('#room-ta')) { taMenu(); return; }
if (e.target.closest('.r-window')) {
const w = weather();
const wl = sayLine('窗边', 'windowl');
if (wl) bubble((isNight() ? '🌙 ' : w.i + ' ') + wl, BUB_SHORT);
if (isNight()) setTimeout(() => { if (!bubbleEl.hidden) return; bubble(sayLine('夜晚', 'night')); }, BUB_AGAIN);
gainPts(1, 'n'); vib(10);
return;
}
if (e.target.closest('.r-door')) {
bubble('门外是走廊。今天先待在屋里吧。');
return;
}
});
$id('room-banner-cancel').addEventListener('click', function (e) { e.stopPropagation(); banner(null); });
}
function dailyVisit() {
const tk = todayKey();
if (d.day === tk) return;
d.day = tk;
d.pts += 3;
const poolCands = Object.keys(CAT).filter(t => CAT[t].lv <= d.lv && ownedCount(t) < MAX_PER_TYPE)
.sort((a, b) => CAT[a].cost - CAT[b].cost);
if (poolCands.length) {
const gift = poolCands[ri(0, Math.min(poolCands.length - 1, 3))];
d.inv[gift] = (d.inv[gift] || 0) + 1;
setTimeout(() => toast('🎁 今日获得：' + CAT[gift].e + ' ' + CAT[gift].n + '（＋3🏠）'), 500);
}
save();
}
function openRoom() {
d = load();
banner(null); // v3.23.x：进屋先清残留横幅/放置态——上次异常离场（未走 closeRoom）会留下点不动的「取消」标
document.querySelectorAll('.page').forEach(p => p.hidden = true);
page.hidden = false;
dailyVisit();
if (Date.now() >= (d.ta.nextAt || 0)) pickAction();
updHud(); buildCells(); renderScene();
sceneEl.classList.remove('room-in'); void sceneEl.offsetWidth; sceneEl.classList.add('room-in');
setTimeout(() => { if (!page.hidden) bubble(isNight() ? sayLine('夜晚', 'night') : sayLine('进门', 'enter')); }, 700);
}
function closeRoom(toChat) {
save();
banner(null);
page.hidden = true;
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const target = toChat ? document.getElementById('page-chat') : document.getElementById('page-phone');
if (target) target.hidden = false;
}
function guardEditing() {
try {
return Array.prototype.some.call(document.querySelectorAll('.app-grid'), g => g.classList.contains('editing'));
} catch (e) { return false; }
}
function boot() {
d = load();
const back = $id('room-back');
if (back) back.addEventListener('click', function (e) {
e.stopPropagation();
closeRoom(window.__roomFrom === 'chat');
window.__roomFrom = '';
});
const icon = document.querySelector('.app[data-app="room"]');
if (icon) icon.addEventListener('click', function (e) {
if (guardEditing()) return; // 装修模式：不拦截，让 .app-grid 监听器弹「更换图标」菜单
e.stopPropagation();
window.__roomFrom = '';
openRoom();
});
const moreBtn = $id('more-room');
if (moreBtn) moreBtn.addEventListener('click', function (e) {
e.stopPropagation();
const mp = $id('chat-more-panel');
if (mp) mp.hidden = true;
window.__roomFrom = 'chat';
openRoom();
});
const bInv = $id('room-btn-inv'); if (bInv) bInv.addEventListener('click', function (e) { e.stopPropagation(); invMenu(); });
const bSense = $id('room-btn-sense'); if (bSense) bSense.addEventListener('click', function (e) { e.stopPropagation(); sense(); });
const bDeco = $id('room-btn-deco'); if (bDeco) bDeco.addEventListener('click', function (e) { e.stopPropagation(); decoFlow(); });
const bInfo = $id('room-info-btn'); if (bInfo) bInfo.addEventListener('click', function (e) { e.stopPropagation(); infoModal(); });
document.addEventListener('click', function (e) {
if (page.hidden) return;
if (e.target && e.target.closest && e.target.closest('#room-banner-cancel')) { try { banner(null); } catch (er) {} }
}, true);
bindBrightness();
bindScene();
bindDrag();
document.addEventListener('mochi-restore-done', function () {
if (!page.hidden) applyBrightness();
});
setInterval(tick, 1000);
document.addEventListener('visibilitychange', function () {
if (!document.hidden && !page.hidden) { renderScene(); renderStatus(); }
});
document.addEventListener('contact-switched', function () {
d = load();
if (!page.hidden) { banner(null); updHud(); renderScene(); }
});
window.openRoom = openRoom;
window.closeRoom = closeRoom;
window.__roomState = function () { return JSON.parse(JSON.stringify(d)); };
booted = true;
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("room.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("room.js"); try { console.error("[JS] room.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[room.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/drift-bottle.js ===== */
(function () { try {
(function () {
const KEY = 'drift-data';
const page = document.getElementById('page-drift');
if (!page) return;
function S() { try { return window.activeStore(); } catch (e) { return null; } }
function pn() {
try { const s = S(); return (s && (s.get('lbl-partner') || s.get('cs-lbl-partner'))) || 'TA'; } catch (e) { return 'TA'; }
}
function rnd(a) { return a[Math.floor(Math.random() * a.length)]; }
function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function vib(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
function todayKey() { const t = new Date(); return t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(); }
function fmtDay(ts) { const d = new Date(ts); return (d.getMonth() + 1) + '月' + d.getDate() + '日'; }
function fmtTime(ts) { const d = new Date(ts); const h = d.getHours(), m = d.getMinutes(); return fmtDay(ts) + ' ' + (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m; }
let toastT = null;
function toast(t) {
let el = document.getElementById('cc-toast');
if (!el) { el = document.createElement('div'); el.id = 'cc-toast'; document.body.appendChild(el); }
el.textContent = t; el.className = 'cc-toast'; void el.offsetWidth; el.className = 'cc-toast show';
clearTimeout(toastT); toastT = setTimeout(() => { el.className = 'cc-toast'; }, 2200);
}
function taFit(t) { let s = String(t == null ? '' : t).replace(/\{n\}/g, pn()); try { if (window.taFit) s = window.taFit(s); } catch (e) {} return s; }
function histMsgOk(m) {
if (!m || m.side !== 'in' || m.retracted) return false;
if (m.type && m.type !== 'text') return false;                  // 表情包/图片/语音/拍一拍等整条跳过
if (m.voice || m.img || m.gift) return false;
if (m.special || m.mailNotice) return false;                    // 系统提示 / 来信通知
if (m.askQuestion != null || m.askStatus != null || m.choiceQuestion != null || m.choiceStatus != null ||
m.curiousQuestion != null || m.curiousStatus != null || m.roastStatus != null ||
m.rpAmount != null || m.rpWish != null) return false;       // 提问/选择/好奇/吐槽/红包等互动组件
return true;
}
function candText(t) {
const s = String(t == null ? '' : t).trim();
if (!s || s.length > 100) return '';                            // 超长不装瓶（与放瓶输入上限一致）
if (s.indexOf('|||') >= 0) return '';                           // 语音卡标记
if (window.mochiMediaIsToken && window.mochiMediaIsToken(s)) return ''; // FIX 2026-09-13 #394 媒体池令牌卡不装瓶（存量乱码消息会成为候选）
if (/^(https?:|data:)/i.test(s)) return '';                     // 链接 / 内联图片
return s;
}
function histCandidates() {
try {
const cid = window.__activeCid || 'default';
const raw = localStorage.getItem('xy-home-v2:' + cid + ':chat-msgs');
if (!raw || raw.length > 600000) return [];                   // 超大记录守卫：直接回退字卡库
const arr = JSON.parse(raw);
if (!Array.isArray(arr)) return [];
const out = [];
const scan = Math.min(arr.length, 400);                       // 只看最近约 400 条，够回忆也不卡
for (let i = arr.length - 1; i >= arr.length - scan && out.length < 80; i--) {
const m = arr[i];
if (!histMsgOk(m)) continue;
if (Array.isArray(m.parts) && m.parts.length) {
for (let j = 0; j < m.parts.length && out.length < 80; j++) {
const p = m.parts[j];
if (!p || p.k !== 'text') continue;
const s = candText(p.v);
if (s) out.push(s);
}
} else {
const s = candText(m.text);
if (s) out.push(s);
}
}
return out;
} catch (e) { return []; }
}
function sampleHistLine() {
const cands = histCandidates();
if (!cands.length) return '';
const seen = Array.isArray(d.histSeen) ? d.histSeen : [];
let pool = cands.filter(c => seen.indexOf(c) < 0);              // 近期漂过的先避开，减少连重复
if (!pool.length) pool = cands.slice();
const t = rnd(pool);
d.histSeen = seen.concat([t]).slice(-8);
save();
return t;
}
function myHistMsgOk(m) {
if (!m || m.side !== 'out' || m.retracted) return false;
if (m.type && m.type !== 'text') return false;
if (m.voice || m.img || m.gift) return false;
if (m.special || m.mailNotice) return false;
if (m.askQuestion != null || m.askStatus != null || m.choiceQuestion != null || m.choiceStatus != null ||
m.curiousQuestion != null || m.curiousStatus != null || m.roastStatus != null ||
m.rpAmount != null || m.rpWish != null) return false;
return true;
}
function myHistCandidates() {
try {
const cid = window.__activeCid || 'default';
const raw = localStorage.getItem('xy-home-v2:' + cid + ':chat-msgs');
if (!raw || raw.length > 600000) return [];                   // 超大记录守卫
const arr = JSON.parse(raw);
if (!Array.isArray(arr)) return [];
const out = [];
const scan = Math.min(arr.length, 400);                       // 只看最近约 400 条
for (let i = arr.length - 1; i >= arr.length - scan && out.length < 80; i--) {
const m = arr[i];
if (!myHistMsgOk(m)) continue;
if (Array.isArray(m.parts) && m.parts.length) {
for (let j = 0; j < m.parts.length && out.length < 80; j++) {
const p = m.parts[j];
if (!p || p.k !== 'text') continue;
const s = candText(p.v);
if (s) out.push(s);
}
} else {
const s = candText(m.text);
if (s) out.push(s);
}
}
return out;
} catch (e) { return []; }
}
function mySampleLine() {
const cands = myHistCandidates();
if (!cands.length) return '';
const seen = Array.isArray(d.mySeen) ? d.mySeen : [];
let pool = cands.filter(c => seen.indexOf(c) < 0);              // 近期捡过的先避开
if (!pool.length) pool = cands.slice();
const t = rnd(pool);
d.mySeen = seen.concat([t]).slice(-8);
save();
return t;
}
const FB = {
ta: ['过来一点。', '我在。', '今天也陪着你。', '别急，慢慢来。'],
reply: ['看到了。', '好。等我。', '嗯，收到了。', '我也想你。这句是回礼。'],
sea: ['今天有没有好好休息？', '慢慢来，海不催任何人。', '你已经做得很好了。', '想见的人，总会再见的。']
};
function poolLine(group, fbKey, fit) {
try { if (window.dcfGet && !(Math.random() * 100 < window.dcfGet('drift'))) return ''; } catch (e) {}
let arr = null;
try { arr = window.getLibPool ? window.getLibPool('drift', group, FB[fbKey] || []) : null; } catch (e) {}
if (!arr || !arr.length) arr = FB[fbKey] || [];
else {
try { if (window.isDefaultCardOff) { const f = arr.filter(c => !window.isDefaultCardOff('drift', c)); if (f.length) arr = f; } } catch (e) {}
}
const t = String(rnd(arr));
return fit === false ? t : taFit(t);
}
const ITEMS = [
{ e: '🌸', n: '一朵花' }, { e: '🐚', n: '一个小贝壳' }, { e: '🪶', n: '一根软软的羽毛' },
{ e: '⭐', n: '一颗星星贴纸' }, { e: '🍬', n: '一颗没化掉的糖' }, { e: '🧸', n: '一只迷你小熊' }
];
const EMPTY_LINES = [
'瓶子里什么都没有，只有一点海的味道。',
'空瓶子。软木塞倒是雕了一朵小花。',
'只有一张被海水晕开的白纸。',
'瓶底躺着两粒沙，亮晶晶的。'
];
const ITEM_LINES = [
'瓶子里装着{g}，还有一张小纸条：「给捡到它的人。」',
'摇晃的声响很轻——里面是{g}。',
'{g}躺在瓶底，像特意留下的。'
];
const MINE_CAP = 50, GOT_CAP = 120, THEIRS_CAP = 60, PICK_CD = 20000;
function fresh() {
return {
mine: [], got: [], theirs: [], histSeen: [], mySeen: [], dry: 0,
day: { date: '', picks: 0, coin: 0, taGot: 0 },
lastVisit: 0, cdUntil: 0
};
}
let d = null;
function fix(o) {
if (!Array.isArray(o.mine)) o.mine = [];
if (!Array.isArray(o.got)) o.got = [];
if (!Array.isArray(o.theirs)) o.theirs = [];
if (!Array.isArray(o.histSeen)) o.histSeen = [];
if (!Array.isArray(o.mySeen)) o.mySeen = [];
if (typeof o.dry !== 'number' || o.dry < 0 || !isFinite(o.dry)) o.dry = 0;
if (!o.day || typeof o.day !== 'object') o.day = { date: '', picks: 0, coin: 0, taGot: 0 };
o.mine.forEach(m => { if (typeof m.fav !== 'number') m.fav = 0; });
o.got.forEach(g => { if (typeof g.fav !== 'number') g.fav = 0; });
o.theirs.forEach(g => { if (typeof g.fav !== 'number') g.fav = 0; });
if (!isFinite(o.lastVisit)) o.lastVisit = 0;
if (!isFinite(o.cdUntil)) o.cdUntil = 0;
if (o.mine.length > MINE_CAP) o.mine = o.mine.slice(-MINE_CAP);
if (o.got.length > GOT_CAP) o.got = o.got.slice(-GOT_CAP);
if (o.theirs.length > THEIRS_CAP) o.theirs = o.theirs.slice(-THEIRS_CAP);
}
function load() {
try {
const v = S().get(KEY);
if (v) { const o = JSON.parse(v); if (o && typeof o === 'object') { fix(o); return o; } }
} catch (e) {}
return fresh();
}
function save() {
try { S().set(KEY, JSON.stringify(d)); } catch (e) {}
try { if (window.idbSet) window.idbSet(window.activePrefix() + ':' + KEY, JSON.stringify(d)); } catch (e) {}
}
(function restoreIdb() {
try {
const s = S(); if (!s || !window.idbGet || s.get(KEY)) return;
const pf = window.activePrefix();
window.idbGet(pf + ':' + KEY).then(v => {
if (!v || window.activePrefix() !== pf || s.get(KEY)) return;
try {
const o = typeof v === 'string' ? JSON.parse(v) : v;
if (!o || typeof o !== 'object') return;
fix(o);
s.set(KEY, JSON.stringify(o));
const empty = !d || ((!d.mine.length && !d.got.length));
if (!booted || empty) { d = o; if (!page.hidden) renderAll(); }
} catch (e) {}
});
} catch (e) {}
})();
function addCoin(fen) {
if (!fen) return false;
ensureDaily();
if (d.day.coin >= DAILY_COIN_CAP) return false;
const real = Math.min(fen, DAILY_COIN_CAP - d.day.coin);
try {
if (typeof window.giftWalletChange !== 'function') return false;
window.giftWalletChange(real, real, '漂流瓶');
d.day.coin += real;
save();
return true;
} catch (e) { return false; }
}
const FIRST_PICK_COIN = 200, SPECIAL_COIN = 500, DAILY_COIN_CAP = 1000;
function outCountToday() {
try {
const cid = window.__activeCid || 'default';
const raw = localStorage.getItem('xy-home-v2:' + cid + ':chat-msgs');
if (!raw || raw.length > 400000) return 0;
const arr = JSON.parse(raw);
if (!Array.isArray(arr)) return 0;
const tk = todayKey();
let n = 0;
for (let i = arr.length - 1, seen = 0; i >= 0 && seen < 30; i--, seen++) {
const m = arr[i];
if (!m || !m.ts || m.side !== 'out') continue;
const t = new Date(m.ts);
if (tk === t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate()) n++;
}
return n;
} catch (e) { return 0; }
}
let _forceKind = '';
function rollKind() {
if (_forceKind) { const k = _forceKind; _forceKind = ''; return k; }
ensureDaily();
const absentH = d.lastVisit ? (Date.now() - d.lastVisit) / 3600000 : 999;
let taW;
if (absentH >= 48 && d.day.taGot < 1) {
taW = 26;
} else {
const n = outCountToday();
taW = n <= 0 ? 5 : (n <= 5 ? 7 : 9);
const dry = d.dry || 0;
if (dry >= 12) taW += Math.min(40, (dry - 11) * 8);
}
if (d.day.taGot >= 3) taW = 0;
const table = [['normal', Math.max(0, 60 + (5 - taW) - (taW >= 26 ? 16 : 0))], ['item', 25], ['special', 10], ['ta', taW]];
let total = 0; table.forEach(x => total += x[1]);
let r = Math.random() * total;
for (let i = 0; i < table.length; i++) { r -= table[i][1]; if (r < 0) return table[i][0]; }
return 'normal';
}
function settleSchedules() {
ensureDaily();
const now = Date.now();
d.mine.forEach(m => {
if (!m.backed && m.backAt && now >= m.backAt) {
if (Math.random() < 0.7) { m.backed = true; m.pendingBack = true; }
else { m.backAt = now + ri(24, 72) * 3600000; }
}
});
d.mine.forEach(m => {
if (m.willReply && !m.replied && m.replyAt && now >= m.replyAt) {
m.replied = now;
const _dl = poolLine('TA的回应', 'reply');
if (_dl) {
pushGot({ kind: 'reply', from: 'ta', text: _dl, relateId: m.id });
if (!m.noticed) {
m.noticed = true;
notifyChat('🌊 海上好像有什么漂回来了——去漂流瓶看看吧。');
}
}
}
});
}
function takePendingBack() {
for (let i = 0; i < d.mine.length; i++) {
const m = d.mine[i];
if (m.pendingBack) {
m.pendingBack = false; m.backedAt = Date.now(); m.gone = true;
return m;
}
}
return null;
}
function notifyChat(text) {
try { if (window.chatAddIn) window.chatAddIn(text, { tag: '漂流瓶' }); } catch (e) {}
}
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function pushGot(rec) {
rec.id = rec.id || uid();
rec.ts = rec.ts || Date.now();
if (typeof rec.fav !== 'number') rec.fav = 0;
d.got.push(rec);
if (d.got.length > GOT_CAP) d.got = d.got.slice(-GOT_CAP);
save();
return rec;
}
function pushTheirs(rec) {
rec.id = rec.id || uid();
rec.ts = rec.ts || Date.now();
if (typeof rec.fav !== 'number') rec.fav = 0;
d.theirs.push(rec);
if (d.theirs.length > THEIRS_CAP) d.theirs = d.theirs.slice(-THEIRS_CAP);
save();
return rec;
}
const CONTACT_PICK_CHANCE = 0.25;
function maybeContactPick() {
if (Math.random() >= CONTACT_PICK_CHANCE) return null;
const line = mySampleLine();
if (!line) return null;
return pushTheirs({ text: line });
}
function pickBottle() {
if (Date.now() < (d.cdUntil || 0)) { toast('海面还没恢复平静，稍等一下'); return; }
settleSchedules();
ensureDaily();
const backMine = takePendingBack();
let head, note, sig = '', gift = null, kind;
let coinMsg = '';
if (backMine) {
kind = 'back';
head = '🕰 你在海边捡到一个熟悉的瓶子';
note = backMine.text;
sig = '这是你以前写下的话';
} else {
kind = rollKind();
if (kind === 'ta') {
d.dry = 0;                                        // 出了 TA 瓶，软保底计数清零
d.day.taGot++;
head = '💙 ' + pn() + '漂来的瓶子';
note = sampleHistLine() || poolLine('TA的话', 'ta') || rnd(FB.ta);
if (note) sig = '—— ' + pn();
if (Math.random() < 0.2) gift = rnd(ITEMS);
} else if (kind === 'special') {
head = '✨ 一个特别的瓶子';
note = poolLine('海风', 'sea') || rnd(FB.sea);
sig = '瓶身缠着小小的星星绳';
} else if (kind === 'item') {
gift = rnd(ITEMS);
head = '🫙 沉甸甸的小瓶子';
note = rnd(ITEM_LINES).replace(/\{g\}/g, gift.e + ' ' + gift.n);
} else if (kind === 'empty') {
head = '🫙 一只空瓶子';
note = rnd(EMPTY_LINES);
} else {
head = '🫙 你捡到了一个漂流瓶';
note = poolLine('海风', 'sea') || rnd(FB.sea);
}
}
const firstToday = d.day.picks === 0;
let coin = 0;
if (kind === 'special') coin = SPECIAL_COIN;
else if (firstToday) coin = FIRST_PICK_COIN;
if (coin && addCoin(coin)) coinMsg = coin === SPECIAL_COIN ? '🪙 +5 心意币' : '🪙 +2 心意币（今日首捡）';
d.day.picks++;
d.cdUntil = Date.now() + PICK_CD;
const rec = pushGot({ kind: kind, from: kind === 'ta' || kind === 'reply' ? 'ta' : 'sea', text: note, gift: gift ? gift.e + ' ' + gift.n : '', coinFen: coin });
const theirsRec = maybeContactPick();
save();
renderPickAnim(head, note, sig, gift, coinMsg, rec, theirsRec);
renderStats(); renderList();
tickCd();
}
function putBottle() {
if (!window.openModal) return;
window.openModal('写一句话，放进海里', '', function (val) {
const text = String(val == null ? '' : val).trim().slice(0, 100);
if (!text) { toast('空的瓶子漂不远，写点什么吧'); return; }
ensureDaily();
const rec = {
id: uid(), text: text, ts: Date.now(), fav: 0,
backAt: Date.now() + ri(36, 96) * 3600000,
willReply: d.mine.filter(m => m.willReply && !m.replied).length < 2 && Math.random() < 0.45,
replyAt: 0
};
if (rec.willReply) rec.replyAt = Date.now() + ri(6, 40) * 3600000;
d.mine.push(rec);
if (d.mine.length > MINE_CAP) d.mine = d.mine.slice(-MINE_CAP);
save();
vib(18);
toast('瓶子已经放进海里了 🌊');
renderStats(); renderList();
}, { textarea: true, textareaPlaceholder: '今天也很想你。（最多 100 字）', maxlength: 100 });
}
const $ = (id) => document.getElementById(id);
let openRecId = '';
function renderPickAnim(head, note, sig, gift, coinMsg, rec, theirs) {
const box = $('d-open');
if (!box) return;
openRecId = rec.id;
const bob = $('drift-bob');
if (bob) { bob.classList.remove('d-arrive'); void bob.offsetWidth; bob.classList.add('d-arrive'); }
setTimeout(() => {
if (!rec || rec.id !== openRecId) return;
const fav = rec.fav ? ' ♡已收藏' : ' ♡ 收藏';
const theirsHtml = theirs ?
'<div class="do-theirs"><div class="do-theirs-head"></div>' +
'<div class="do-theirs-txt"></div><div class="do-theirs-sig"></div></div>' : '';
box.innerHTML =
'<div class="do-head">' + taFit(head) + '</div>' +
'<div class="do-paper"><div class="do-txt"></div>' +
(sig ? '<div class="do-sig"></div>' : '') + '</div>' +
'<div class="do-extra">' +
(gift ? '<span class="do-gift">' + gift.e + ' ' + taFit(gift.n) + '</span>' : '') +
(coinMsg ? '<span class="do-coin">' + coinMsg + '</span>' : '') +
'</div>' +
theirsHtml +
'<div class="do-btns">' +
(kindCanFav(rec.kind) ? '<button class="do-fav" id="d-fav">' + (rec.fav ? '♥ 已收藏' : '♡ 收藏') + '</button>' : '') +
'<button class="do-ok" id="d-ok">收好</button>' +
'</div>';
box.querySelector('.do-txt').textContent = note;
const sigEl = box.querySelector('.do-sig');
if (sigEl) sigEl.textContent = sig;
if (theirs) {
box.querySelector('.do-theirs-head').textContent = '💌 ' + pn() + '也捡到一个瓶子';
box.querySelector('.do-theirs-txt').textContent = theirs.text;
box.querySelector('.do-theirs-sig').textContent = '—— 你在聊天里说过的话';
}
box.hidden = false;
box.classList.remove('pop'); void box.offsetWidth; box.classList.add('pop');
const favBtn = $('d-fav');
if (favBtn) favBtn.addEventListener('click', () => {
rec.fav = rec.fav ? 0 : 1;
save();
favBtn.textContent = rec.fav ? '♥ 已收藏' : '♡ 收藏';
toast(rec.fav ? '已收进收藏' : '已取消收藏');
renderStats(); renderList();
});
$('d-ok').addEventListener('click', () => { box.hidden = true; openRecId = ''; });
vib(12);
}, 850);
}
function kindCanFav(k) { return k !== 'empty'; }
function renderStats() {
const el = $('d-stats');
if (!el) return;
const taCnt = d.got.filter(g => g.from === 'ta').length;
const favCnt = d.got.filter(g => g.fav).length + d.mine.filter(m => m.fav).length + d.theirs.filter(t => t.fav).length;
el.textContent = '我放入 ' + d.mine.length + ' · ' + pn() + '漂来 ' + taCnt + ' · ' + pn() + '捡到 ' + d.theirs.length + ' · 收藏 ' + favCnt;
}
function renderList() {
const el = $('d-list');
if (!el) return;
const tab = curTab;
el.innerHTML = '';
let rows = [];
if (tab === 'mine') rows = d.mine.slice().reverse().map(m => ({
ts: m.ts, ico: m.replied ? '💙' : (m.backed ? '🕰' : '🌊'),
text: m.text,
sub: m.replied ? pn() + '回应了这个瓶子' : (m.backed ? '这个瓶子漂回来过' : '漂流中'),
key: 'm:' + m.id, rec: m, mine: true
}));
else if (tab === 'got') rows = d.got.slice().reverse().map(g => ({
ts: g.ts, ico: KIND_ICO[g.kind] || '🫙', text: g.text,
sub: (g.from === 'ta' ? '来自 ' + pn() : '海边') + (g.coinFen ? ' · 🪙+' + Math.round(g.coinFen / 100) : ''),
key: 'g:' + g.id, rec: g, mine: false
}));
else if (tab === 'theirs') rows = d.theirs.slice().reverse().map(t => ({
ts: t.ts, ico: '💌', text: t.text,
sub: pn() + '捡到的 · 你聊天里的话',
key: 't:' + t.id, rec: t, mine: false
}));
else rows = d.got.filter(g => g.fav).slice().reverse().map(g => ({
ts: g.ts, ico: KIND_ICO[g.kind] || '🫙', text: g.text,
sub: g.from === 'ta' ? '来自 ' + pn() : '海边',
key: 'gf:' + g.id, rec: g, mine: false
})).concat(d.theirs.filter(t => t.fav).slice().reverse().map(t => ({
ts: t.ts, ico: '💌', text: t.text, sub: pn() + '捡到的', key: 'tf:' + t.id, rec: t, mine: false
}))).concat(d.mine.filter(m => m.fav).slice().reverse().map(m => ({
ts: m.ts, ico: '🌊', text: m.text, sub: '我放入的', key: 'mf:' + m.id, rec: m, mine: true
}))).sort((a, b) => b.ts - a.ts);
if (!rows.length) {
if (window.mochiDataPending && window.mochiDataPending()) { el.innerHTML = window.mochiLoadingHtml('漂流瓶'); return; }
el.innerHTML = '<div class="dl-empty">' + (tab === 'mine' ? '还没有放过的瓶子。写一句话放进海里吧。<br><button class="memo-send-btn" id="dl-empty-put" style="margin-top:8px">写一句话放瓶子</button>' : tab === 'got' ? '还没有捡到的瓶子。去海边捡一个试试。' : tab === 'theirs' ? '还没有捡到过你说的话。多去捡几次，说不定就被 TA 捞起来了。' : '还没有收藏的瓶子。') + '</div>';
return;
}
rows.slice(0, 60).forEach(r => {
const row = document.createElement('div');
row.className = 'dl-row glass';
row.innerHTML =
'<span class="dl-ico">' + r.ico + '</span>' +
'<div class="dl-main"><div class="dl-txt"></div>' +
'<div class="dl-sub">' + fmtTime(r.ts) + ' · ' + taFit(r.sub) + '</div></div>' +
'<button class="dl-fav" title="收藏">' + (r.rec.fav ? '♥' : '♡') + '</button>';
row.querySelector('.dl-txt').textContent = r.text;
const fv = row.querySelector('.dl-fav');
fv.addEventListener('click', (e) => {
e.stopPropagation();
r.rec.fav = r.rec.fav ? 0 : 1;
save();
fv.textContent = r.rec.fav ? '♥' : '♡';
renderStats(); renderList();
});
el.appendChild(row);
});
}
const KIND_ICO = { normal: '🫙', empty: '🫙', item: '🎁', special: '✨', ta: '💙', back: '🕰', reply: '💙' };
function renderSea() {
const night = isNight();
page.classList.toggle('night', night);
const cap = $('drift-sea-cap');
if (cap) cap.textContent = night ? '夜里的海，把声音都藏起来了' : '两个世界之间的海';
}
function isNight() { const h = new Date().getHours(); return h >= 19 || h < 6; }
function renderAll() { renderSea(); renderStats(); renderList(); tickCd(); updateTheirsTab(); }
if (window.mochiOnDataReady) window.mochiOnDataReady(function () {
try {
if (page.hidden) return;
d = load();
renderStats(); renderList();
} catch (e) {}
});
function updateTheirsTab() {
const t = $('d-tab-theirs');
if (t) t.textContent = pn() + '捡到的漂流瓶';
}
function ensureDaily() {
const tk = todayKey();
if (d.day.date !== tk) d.day = { date: tk, picks: 0, coin: 0, taGot: 0 };
}
let cdTimer = null;
function tickCd() {
const btn = $('drift-pick');
if (!btn) return;
clearInterval(cdTimer);
const step = () => {
const left = (d.cdUntil || 0) - Date.now();
if (left > 0) {
btn.disabled = true;
btn.textContent = '海面恢复中… ' + Math.ceil(left / 1000) + 's';
} else {
btn.disabled = false;
btn.textContent = '捡一个';
clearInterval(cdTimer);
}
};
step();
cdTimer = setInterval(step, 500);
}
function infoModal() {
if (!window.openModal) return;
window.openModal('漂流瓶 · 关于这片海', '', function () {}, {
noInput: true,
staticText: '你写下的话会漂到两个世界之间：过几天它可能自己漂回来，也可能收到一句回应。\n\n有时候，也会捡到「' + pn() + '」漂来的瓶子——TA以前在聊天里说过的字卡，都可能单独漂回来；没有合适的话时，才从字卡库的漂流瓶分组里取一句。\n\n我捡瓶的时候，' + pn() + '偶尔也会从我在聊天里说过的话中捞起一句——它们会收进「' + pn() + '捡到的漂流瓶」分类里。\n\n每日首次捡瓶送 2 心意币，特殊瓶 +5（每天最多 10）。瓶子是偶尔的惊喜，不用一直守着海。'
});
}
function openDrift() {
d = load();
ensureDaily();
settleSchedules();
save();
document.querySelectorAll('.page').forEach(p => p.hidden = true);
page.hidden = false;
renderAll();
d.lastVisit = Date.now();
save();
}
function closeDrift(toChat) {
save();
page.hidden = true;
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const target = toChat ? document.getElementById('page-chat') : document.getElementById('page-phone');
if (target) target.hidden = false;
}
function boot() {
d = load();
const back = $('drift-back');
if (back) back.addEventListener('click', function (e) {
e.stopPropagation();
closeDrift(window.__driftFrom === 'chat');
window.__driftFrom = '';
});
const moreBtn = $('more-drift');
if (moreBtn) moreBtn.addEventListener('click', function (e) {
e.stopPropagation();
const mp = $('chat-more-panel');
if (mp) mp.hidden = true;
window.__driftFrom = 'chat';
openDrift();
});
const pick = $('drift-pick');
if (pick) pick.addEventListener('click', function (e) { e.stopPropagation(); pickBottle(); });
const put = $('d-put');
if (put) put.addEventListener('click', function (e) { e.stopPropagation(); putBottle(); });
const info = $('drift-info-btn');
if (info) info.addEventListener('click', function (e) { e.stopPropagation(); infoModal(); });
document.querySelectorAll('#page-drift .d-tab').forEach(tab => {
tab.addEventListener('click', function () {
document.querySelectorAll('#page-drift .d-tab').forEach(t => t.classList.remove('sel'));
tab.classList.add('sel');
curTab = tab.dataset.t || 'mine';
renderList();
});
});
document.addEventListener('contact-switched', function () {
d = load();
if (!page.hidden) { openRecId = ''; const ob = $('d-open'); if (ob) ob.hidden = true; renderAll(); }
});
document.addEventListener('visibilitychange', function () {
if (!document.hidden && !page.hidden) { settleSchedules(); save(); renderAll(); }
});
window.__driftNext = function (k) { _forceKind = k; };
window.__driftState = function () { return JSON.parse(JSON.stringify(d)); };
window.__driftPeek = function () { const f = _forceKind; _forceKind = ''; const k = rollKind(); _forceKind = f; return k; };
booted = true;
}
let booted = false;
let curTab = 'mine';
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("drift-bottle.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("drift-bottle.js"); try { console.error("[JS] drift-bottle.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[drift-bottle.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/decision.js ===== */
(function () { try {
(function () {
let uid; try { uid = window.activePrefix(); } catch (e) { uid = null; } // 历史遗留声明（未使用）；v3.27.x#421b：顶层对 window 的急切调用加容错——原写法若加载瞬间全局未就绪，第一句即抛错、整文件报废、openDecision 永不绑定（用户报「帮我决定加载失败」跨机型反复出现）
let decisionPanelRef = null;
window.openDecision = function () {
return decisionPanelRef ? decisionPanelRef.apply(window, arguments)
: (toast('帮我决定加载失败'), false);
};
const store = window.xyStore('xy-home-v2');
const HISTORY_KEY = 'decision-history';
const SETTINGS_KEY = 'decision-settings';
const MIGRATE_KEY = 'dec-global-migrated';
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2000);
}
function partnerName() { try { const s = window.activeStore(); return s.get('lbl-partner') || s.get('cs-lbl-partner') || 'TA'; } catch (e) { return 'TA'; } }
function fmtDT(ts) {
const d = new Date(ts);
const p = (n) => (n < 10 ? '0' + n : '' + n);
return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
let histReady = false;
let histPending = null;
function loadHistory() { try { const v = JSON.parse(store.get(HISTORY_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function saveHistory(h) {
if (!histReady) {
try { histPending = Array.isArray(h) ? h.slice() : []; } catch (e) {}
return;
}
store.set(HISTORY_KEY, JSON.stringify(h));
}
function flushPendingHist() {
if (!histPending) return;
const pending = histPending;
histPending = null;
if (!pending.length) return;
const finish = (base) => {
try { store.set(HISTORY_KEY, JSON.stringify(base)); } catch (e) {}
try { renderHistory(); } catch (e) {}
};
const merge = (base) => {
const have = {};
base.forEach(x => { if (x && x.ts !== undefined) have[x.ts] = true; });
pending.forEach(x => { if (x && x.ts !== undefined && !have[x.ts]) { base.push(x); have[x.ts] = true; } });
finish(base);
};
if (window.idbGet) {
window.idbGet('xy-home-v2:' + HISTORY_KEY).then(v => {
let base = [];
try { const p = typeof v === 'string' ? JSON.parse(v) : v; if (Array.isArray(p)) base = p; } catch (e) {}
loadHistory().forEach(x => {
if (x && x.ts !== undefined && !base.some(b => b && b.ts === x.ts)) base.push(x);
});
merge(base);
}).catch(() => merge(loadHistory()));
} else {
merge(loadHistory());
}
}
function readJsonLs(lsKey) {
try { const v = localStorage.getItem(lsKey); const p = v == null ? null : JSON.parse(v); return p && typeof p === 'object' ? p : null; } catch (e) { return null; }
}
function migrateGlobalData() {
try {
if (store.get(MIGRATE_KEY)) return Promise.resolve();
const HIST_RE = /^xy-home-v2:[^:]+:decision-history$/;
const SET_RE = /^xy-home-v2:[^:]+:decision-settings$/;
const histArrs = [], setCands = [];
try {
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (!k || k === 'xy-home-v2:' + HISTORY_KEY || k === 'xy-home-v2:' + SETTINGS_KEY) continue;
if (HIST_RE.test(k)) { const v = readJsonLs(k); if (Array.isArray(v)) histArrs.push({ key: k, arr: v }); }
else if (SET_RE.test(k)) { const v = readJsonLs(k); if (v && !Array.isArray(v)) setCands.push({ key: k, val: v }); }
}
} catch (e) {}
let scan = Promise.resolve();
if (window.idbGetAllKeys && window.idbGet) {
scan = window.idbGetAllKeys().then(function (keys) {
const want = (keys || []).filter(function (k) { return typeof k === 'string' && k !== 'xy-home-v2:' + HISTORY_KEY && k !== 'xy-home-v2:' + SETTINGS_KEY && (HIST_RE.test(k) || SET_RE.test(k)); });
return want.reduce(function (p, k) {
return p.then(function () {
return Promise.resolve(window.idbGet(k)).then(function (v) {
let parsed = null;
try { parsed = typeof v === 'string' ? JSON.parse(v) : v; } catch (e) {}
if (!parsed) return;
if (HIST_RE.test(k) && Array.isArray(parsed)) histArrs.push({ key: k, arr: parsed });
else if (SET_RE.test(k) && typeof parsed === 'object') setCands.push({ key: k, val: parsed });
}).catch(function () {});
});
}, Promise.resolve());
}).catch(function () {});
}
return scan.then(function () {
const merged = {};
loadHistory().forEach(x => { if (x && x.ts !== undefined) merged[x.ts] = x; });
histArrs.forEach(h => h.arr.forEach(x => { if (x && x.ts !== undefined && !merged[x.ts]) merged[x.ts] = x; }));
const out = Object.keys(merged).map(k => merged[k]);
out.sort((a, b) => (b.ts || 0) - (a.ts || 0));
if (out.length) store.set(HISTORY_KEY, JSON.stringify(out.slice(0, 1000)));
if (readJsonLs('xy-home-v2:' + SETTINGS_KEY) === null) {
setCands.sort(function (a, b) {
return (a.key.indexOf(':default:') >= 0 ? 0 : 1) - (b.key.indexOf(':default:') >= 0 ? 0 : 1);
});
if (setCands[0]) store.set(SETTINGS_KEY, JSON.stringify(setCands[0].val));
}
histArrs.concat(setCands.map(s => ({ key: s.key }))).forEach(h => {
try { localStorage.removeItem(h.key); } catch (e) {}
try { if (window.idbDelete) window.idbDelete(h.key); } catch (e) {}
});
store.set(MIGRATE_KEY, '1');
});
} catch (e) { return Promise.resolve(); }
}
function onDecHistRestore() {
Promise.resolve(migrateGlobalData()).catch(function () {}).then(function () {
histReady = true;
flushPendingHist();
});
}
try {
if (window.__mochiDataReady) onDecHistRestore();
else document.addEventListener('mochi-restore-done', onDecHistRestore);
} catch (e) {}
document.addEventListener('contact-switched', function () {
try { histReady = true; flushPendingHist(); } catch (e) {}
try { if (decideTimer) { clearTimeout(decideTimer); decideTimer = null; } } catch (e) {}
try { if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; } } catch (e) {}
});
function loadSettings() {
const d = { replyToChat: true, thinkA: 3, thinkB: 3, maxB: 1 };
try { return Object.assign(d, JSON.parse(store.get(SETTINGS_KEY) || '{}')); } catch (e) { return d; }
}
function saveSettings(s) { store.set(SETTINGS_KEY, JSON.stringify(s)); }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
let activeTab = 'typea';
let countdownTimer = null;
let decideTimer = null; // v3.6.x：结果 setTimeout 句柄——防连点导致历史/聊天消息重复
let panelFromGroup = false; // v3.26.x：本面板是否从群聊页打开（是→结果发到群聊，否→发到聊天）
const panel = document.getElementById('chat-decision-panel');
const body = document.getElementById('chat-decision-body');
function ensureBuilt() {
if (!body || body.dataset.built) return;
body.innerHTML = panelHtml();
bindEvents();
body.dataset.built = '1';
}
function openPanel() {
if (!body || !panel) return;
try { panelFromGroup = !!(window.gcIsVisible && window.gcIsVisible()); } catch (e) { panelFromGroup = false; }
ensureBuilt();
activeTab = 'typea';
document.querySelectorAll('#chat-decision-body .dc-tab').forEach(tb => tb.classList.toggle('sel', tb.dataset.dtab === 'typea'));
document.querySelectorAll('#chat-decision-body .dc-panel').forEach(p => { p.hidden = p.dataset.dpanel !== 'typea'; });
applySettings();
panel.hidden = false;
}
function closePanel() {
if (panel) panel.hidden = true;
}
if (window.mochiSheetOutsideClose) window.mochiSheetOutsideClose(panel, closePanel);
function panelHtml() {
return '' +
'<div class="dc-tabs"><button class="dc-tab sel" data-dtab="typea">是/否/半对</button>' +
'<button class="dc-tab" data-dtab="typeb">自定义选项</button>' +
'<button class="dc-tab" data-dtab="history">历史记录</button></div>' +
'<div class="dc-panel" data-dpanel="typea">' +
'<div class="sm-fld"><label>输入你的纠结</label><div class="dec-inp-wrap"><textarea class="tc-input" id="dec-q-a" rows="3" placeholder="例如：我今晚该吃火锅吗？"></textarea><button class="dec-inp-clear" data-clear="dec-q-a" aria-label="清空" title="清空">✕</button></div></div>' +
'<div class="gs-row"><span>思考时间（秒）</span><div class="stepper" id="dec-think-a" data-min="1" data-max="10" data-step="1"><button class="stp-min">−</button><input class="stp-val" id="dec-think-a-val" readonly><button class="stp-max">+</button></div></div>' +
'<button class="ta-add-btn" style="width:100%;margin-top:10px" id="dec-go-a">让对方决定</button>' +
'<div class="dc-result" id="dec-result-a" hidden></div></div>' +
'<div class="dc-panel" data-dpanel="typeb" hidden>' +
'<div class="sm-fld"><label>输入你的纠结</label><div class="dec-inp-wrap"><textarea class="tc-input" id="dec-q-b" rows="2" placeholder="例如：我今晚该吃什么？"></textarea><button class="dec-inp-clear" data-clear="dec-q-b" aria-label="清空" title="清空">✕</button></div></div>' +
'<div class="sm-fld"><label>输入选项（每行一个）</label><div class="dec-inp-wrap"><textarea class="tc-input" id="dec-opts" rows="4" placeholder="吃火锅&#10;吃烧烤&#10;吃日料"></textarea><button class="dec-inp-clear" data-clear="dec-opts" aria-label="清空" title="清空">✕</button></div></div>' +
'<div class="gs-row"><span>思考时间（秒）</span><div class="stepper" id="dec-think-b" data-min="1" data-max="10" data-step="1"><button class="stp-min">−</button><input class="stp-val" id="dec-think-b-val" readonly><button class="stp-max">+</button></div></div>' +
'<div class="gs-row"><span>最多选几个</span><div class="stepper" id="dec-max-b" data-min="1" data-max="5" data-step="1"><button class="stp-min">−</button><input class="stp-val" id="dec-max-b-val" readonly><button class="stp-max">+</button></div></div>' +
'<button class="ta-add-btn" style="width:100%;margin-top:10px" id="dec-go-b">让对方决定</button>' +
'<div class="dc-result" id="dec-result-b" hidden></div></div>' +
'<div class="dc-panel" data-dpanel="history" hidden>' +
'<div class="sm-set-row"><span>结果发送到聊天</span><label class="toggle"><input type="checkbox" id="dec-reply-chat"><span class="tk"></span></label></div>' +
'<div id="dec-history"></div></div>' +
'<div class="dc-credit">帮我决定功能参考：小红书@FelixFelicis（9416318007）</div>';
}
function applySettings() {
const s = loadSettings();
const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = String(v); };
setVal('dec-think-a-val', s.thinkA);
setVal('dec-think-b-val', s.thinkB);
setVal('dec-max-b-val', s.maxB);
const rc = document.getElementById('dec-reply-chat');
if (rc) rc.checked = !!s.replyToChat;
}
function bindEvents() {
const scope = '#chat-decision-body';
document.querySelectorAll(scope + ' .dc-tab').forEach(tb => {
tb.addEventListener('click', () => {
activeTab = tb.dataset.dtab;
document.querySelectorAll(scope + ' .dc-tab').forEach(x => x.classList.toggle('sel', x === tb));
document.querySelectorAll(scope + ' .dc-panel').forEach(p => { p.hidden = p.dataset.dpanel !== activeTab; });
if (activeTab === 'history') renderHistory();
});
});
const sMap = { 'dec-think-a': 'thinkA', 'dec-think-b': 'thinkB', 'dec-max-b': 'maxB' };
Object.keys(sMap).forEach(id => {
const st = document.getElementById(id);
if (!st) return;
const val = st.querySelector('.stp-val');
const min = parseInt(st.dataset.min, 10), max = parseInt(st.dataset.max, 10);
const save = (v) => { const s = loadSettings(); s[sMap[id]] = v; saveSettings(s); };
st.querySelector('.stp-min').addEventListener('click', () => {
const nv = Math.max(min, parseInt(val.value, 10) - 1);
val.value = nv; save(nv);
});
st.querySelector('.stp-max').addEventListener('click', () => {
const nv = Math.min(max, parseInt(val.value, 10) + 1);
val.value = nv; save(nv);
});
});
const goA = document.getElementById('dec-go-a');
if (goA) goA.addEventListener('click', () => makeDecision('typea'));
const goB = document.getElementById('dec-go-b');
if (goB) goB.addEventListener('click', () => makeDecision('typeb'));
document.querySelectorAll(scope + ' .dec-inp-clear').forEach(btn => {
btn.addEventListener('click', () => {
const id = btn.dataset.clear;
const ta = document.getElementById(id);
if (!ta) return;
const box = ta.__ceBox;
if (box) box.textContent = '';
else ta.value = '';
ta.focus();
toast('已清空');
});
});
const rc = document.getElementById('dec-reply-chat');
if (rc) { rc.addEventListener('change', () => { const s = loadSettings(); s.replyToChat = rc.checked; saveSettings(s); }); }
}
function makeDecision(type) {
if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
if (decideTimer) { clearTimeout(decideTimer); decideTimer = null; }
let question, thinkTime, maxSelect;
if (type === 'typea') {
question = (document.getElementById('dec-q-a').value || '').trim();
thinkTime = parseInt(document.getElementById('dec-think-a-val').value, 10) || 3;
maxSelect = 1; // 是/否/半对：固定单选，最多选几个只用于自定义选项
} else {
question = (document.getElementById('dec-q-b').value || '').trim();
thinkTime = parseInt(document.getElementById('dec-think-b-val').value, 10) || 3;
maxSelect = parseInt(document.getElementById('dec-max-b-val').value, 10) || 1;
}
if (!question) { toast('请输入你的问题'); return; }
let options = null;
if (type === 'typeb') {
const optsText = (document.getElementById('dec-opts').value || '').trim();
if (!optsText) { toast('请输入选项'); return; }
options = optsText.split('\n').map(o => o.trim()).filter(Boolean);
if (options.length < 2) { toast('至少需要 2 个选项'); return; }
}
const resultEl = document.getElementById(type === 'typea' ? 'dec-result-a' : 'dec-result-b');
resultEl.hidden = false;
resultEl.classList.remove('done');
resultEl.textContent = '对方正在思考中… ' + thinkTime + ' 秒';
let count = thinkTime;
countdownTimer = setInterval(() => {
count--;
if (count > 0) resultEl.textContent = '对方正在思考中… ' + count + ' 秒';
}, 1000);
const myCid = window.__activeCid || 'default';
decideTimer = setTimeout(() => {
decideTimer = null;
if ((window.__activeCid || 'default') !== myCid) return;
if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
let result;
if (type === 'typea') {
const pool = ['是', '否', '半对', '这个我不选', '正在忙，暂未回复'];
const shuffled = pool.slice().sort(() => Math.random() - 0.5);
const n = Math.floor(Math.random() * maxSelect) + 1;
result = shuffled.slice(0, Math.min(n, shuffled.length)).join('、');
} else {
const pool = options.slice().concat(['这个我不选', '正在忙，暂未回复']);
const shuffled = pool.slice().sort(() => Math.random() - 0.5);
const n = Math.floor(Math.random() * maxSelect) + 1;
result = shuffled.slice(0, Math.min(n, shuffled.length)).join('、');
}
resultEl.textContent = result;
resultEl.classList.add('done');
const settle = () => {
if ((window.__activeCid || 'default') !== myCid) return;
const h = loadHistory();
h.unshift({ id: 'd_' + Date.now(), type: type, question: question, result: result, options: options, ts: Date.now() });
if (h.length > 1000) h.splice(1000);
saveHistory(h);
if (loadSettings().replyToChat) {
const replyText = type === 'typeb' && options
? '【帮我决定】' + question + '\n选项：\n' + options.map((o, i) => (i + 1) + '. ' + o).join('\n') + '\n→ ' + result
: '【帮我决定】' + question + ' → ' + result;
if (panelFromGroup && window.gcSendDecisionText) window.gcSendDecisionText(replyText); // 群聊那一路自己响 playSfxGc('in')，此处不补（补了就是两声）
else if (window.chatAddIn) {
window.chatAddIn(replyText, { enter: true, silent: true, follow: true, dedupExempt: true, rateAllow: true, nightAllow: true }); // FIX 2026-09-15 #492 帮我决定结果是用户主动触发，跟底不吃 in 侧钉住闸（chat.js follow 通道）；FIX 2026-09-15 #544 dedupExempt 决定答案豁免收件侧去重（快速重跑同问题同文答案被 2500ms 窗静默吞且连锁吞多条，用户视角「联系人消息被吞了几条」。#544 编号顺延：#542 已被并行会话（房间亮度）占用）
try { if (window.playSfx) window.playSfx('in'); } catch (e) {} // FIX 2026-09-21 #968 帮我决定结果响收消息音效
}
}
toast('帮我决定已完成');
};
let settled = false;
const runSettle = () => {
if (settled) return;
settled = true;
try { if (idleId && window.cancelIdleCallback) window.cancelIdleCallback(idleId); } catch (e) {}
clearTimeout(settleT);
settle();
};
let idleId = window.requestIdleCallback ? window.requestIdleCallback(runSettle, { timeout: 600 }) : 0;
const settleT = setTimeout(runSettle, 80);
}, thinkTime * 1000);
}
function fmtDayKey(ts) { const d = new Date(ts); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function fmtDayLabel(ts) {
const d = new Date(ts); const now = new Date();
const md = (d.getMonth() + 1) + '月' + d.getDate() + '日';
return d.getFullYear() === now.getFullYear() ? md : d.getFullYear() + '年' + md;
}
function histItemHtml(r) {
return '<div class="tc-listitem">' +
'<div class="tc-li-q">' + esc(r.question) + '</div>' +
(r.options && r.options.length ? '<div class="dc-h-options">选项：' + r.options.map((o, i) => (i + 1) + '. ' + esc(o)).join('，') + '</div>' : '') +
'<div class="dc-h-result">→ ' + esc(r.result) + '</div>' +
'<div class="dc-h-time">' + fmtDT(r.ts) + '</div></div>';
}
function renderHistory() {
const el = document.getElementById('dec-history');
if (!el) return;
const h = loadHistory();
if (!h.length) { el.innerHTML = ((window.mochiDataPending && window.mochiDataPending()) ? window.mochiLoadingHtml('决定记录') : '<div class="ta-empty">暂无帮我决定记录</div>'); return; }
const today = fmtDayKey(Date.now());
const todayItems = [], pastDays = {}, pastKeys = [];
h.forEach(r => {
if (!r || r.ts === undefined) return;
const k = fmtDayKey(r.ts);
if (k === today) { todayItems.push(r); return; }
if (!pastDays[k]) { pastDays[k] = { label: fmtDayLabel(r.ts), items: [] }; pastKeys.push(k); }
pastDays[k].items.push(r);
});
const pastCount = pastKeys.reduce((n, k) => n + pastDays[k].items.length, 0);
let html = todayItems.length ? todayItems.map(histItemHtml).join('') : '<div class="dc-h-day-empty">今天暂无记录</div>';
if (pastCount) {
html += '<details class="dc-h-more"><summary class="dc-h-more-sum">更早记录<span class="dc-h-more-cnt">' + pastCount + ' 条</span></summary><div class="dc-h-more-body">' +
pastKeys.map(k => '<div class="dc-h-day"><div class="dc-h-day-label">' + pastDays[k].label + '</div>' + pastDays[k].items.map(histItemHtml).join('') + '</div>').join('') +
'</div></details>';
}
el.innerHTML = html;
}
if (window.mochiOnDataReady) window.mochiOnDataReady(function () { try { renderHistory(); } catch (e) {} });
decisionPanelRef = openPanel;
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("decision.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("decision.js"); try { console.error("[JS] decision.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[decision.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/group-decision.js ===== */
(function () { try {
(function () {
let store; try { store = window.xyStore('xy-home-v2'); } catch (e) { store = null; } // v3.27.x #421b：顶层对 window 急切调用加容错（防加载瞬间未就绪整文件报废；downstream store.get/set 均已自带 try/catch 降级）
let groupDecisionPanelRef = null;
window.openGroupDecision = function () {
return groupDecisionPanelRef ? groupDecisionPanelRef.apply(window, arguments)
: (toast('多人决定加载失败'), false);
};
const MEMBERS_KEY = 'gdec-members';
const HISTORY_KEY = 'gdec-history';
const SETTINGS_KEY = 'gdec-settings';
const MIGRATE_KEY = 'gdec-global-migrated';
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2000);
}
function fmtDT(ts) {
const d = new Date(ts);
const p = (n) => (n < 10 ? '0' + n : '' + n);
return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function loadMembers() {
try { const v = JSON.parse(store.get(MEMBERS_KEY) || 'null'); if (Array.isArray(v)) return v; } catch (e) {}
return ['成员A', '成员B', '成员C', '成员D', '成员E'];
}
function saveMembers(m) { try { store.set(MEMBERS_KEY, JSON.stringify(m)); } catch (e) {} }
function loadSettings() {
const d = { replyToChat: true, typeaThink: 3, typeaMax: 1, typebThink: 3, typebMax: 1 };
try { return Object.assign(d, JSON.parse(store.get(SETTINGS_KEY) || '{}')); } catch (e) { return d; }
}
function saveSettings(s) { store.set(SETTINGS_KEY, JSON.stringify(s)); }
let histReady = false;
let histPending = null;
function loadHistory() { try { const v = JSON.parse(store.get(HISTORY_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function saveHistory(h) {
if (!histReady) {
try { histPending = Array.isArray(h) ? h.slice() : []; } catch (e) {}
return;
}
store.set(HISTORY_KEY, JSON.stringify(h));
}
function flushPendingHist() {
if (!histPending) return;
const pending = histPending;
histPending = null;
if (!pending.length) return;
const finish = (base) => {
try { store.set(HISTORY_KEY, JSON.stringify(base)); } catch (e) {}
try { renderHistory(); } catch (e) {}
};
const merge = (base) => {
const have = {};
base.forEach(x => { if (x && x.ts !== undefined) have[x.ts] = true; });
pending.forEach(x => { if (x && x.ts !== undefined && !have[x.ts]) { base.push(x); have[x.ts] = true; } });
finish(base);
};
if (window.idbGet) {
window.idbGet('xy-home-v2:' + HISTORY_KEY).then(v => {
let base = [];
try { const p = typeof v === 'string' ? JSON.parse(v) : v; if (Array.isArray(p)) base = p; } catch (e) {}
loadHistory().forEach(x => {
if (x && x.ts !== undefined && !base.some(b => b && b.ts === x.ts)) base.push(x);
});
merge(base);
}).catch(() => merge(loadHistory()));
} else {
merge(loadHistory());
}
}
function readJsonLs(lsKey) {
try { const v = localStorage.getItem(lsKey); const p = v == null ? null : JSON.parse(v); return p && typeof p === 'object' ? p : null; } catch (e) { return null; }
}
function migrateGlobalData() {
try {
if (store.get(MIGRATE_KEY)) return Promise.resolve();
const HIST_RE = /^xy-home-v2:[^:]+:gdec-history$/;
const MEM_RE = /^xy-home-v2:[^:]+:gdec-members$/;
const SET_RE = /^xy-home-v2:[^:]+:gdec-settings$/;
const histArrs = [], memArrs = [], setCands = [];
try {
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (!k || k === 'xy-home-v2:' + HISTORY_KEY || k === 'xy-home-v2:' + MEMBERS_KEY || k === 'xy-home-v2:' + SETTINGS_KEY) continue;
if (HIST_RE.test(k)) { const v = readJsonLs(k); if (Array.isArray(v)) histArrs.push({ key: k, arr: v }); }
else if (MEM_RE.test(k)) { const v = readJsonLs(k); if (Array.isArray(v)) memArrs.push({ key: k, arr: v, def: k.indexOf(':default:') >= 0 }); }
else if (SET_RE.test(k)) { const v = readJsonLs(k); if (v && !Array.isArray(v)) setCands.push({ key: k, val: v }); }
}
} catch (e) {}
let scan = Promise.resolve();
if (window.idbGetAllKeys && window.idbGet) {
scan = window.idbGetAllKeys().then(function (keys) {
const want = (keys || []).filter(function (k) {
return typeof k === 'string' && k !== 'xy-home-v2:' + HISTORY_KEY && k !== 'xy-home-v2:' + MEMBERS_KEY && k !== 'xy-home-v2:' + SETTINGS_KEY && (HIST_RE.test(k) || MEM_RE.test(k) || SET_RE.test(k));
});
return want.reduce(function (p, k) {
return p.then(function () {
return Promise.resolve(window.idbGet(k)).then(function (v) {
let parsed = null;
try { parsed = typeof v === 'string' ? JSON.parse(v) : v; } catch (e) {}
if (!parsed) return;
if (HIST_RE.test(k) && Array.isArray(parsed)) histArrs.push({ key: k, arr: parsed });
else if (MEM_RE.test(k) && Array.isArray(parsed)) memArrs.push({ key: k, arr: parsed, def: k.indexOf(':default:') >= 0 });
else if (SET_RE.test(k) && typeof parsed === 'object') setCands.push({ key: k, val: parsed });
}).catch(function () {});
});
}, Promise.resolve());
}).catch(function () {});
}
return scan.then(function () {
const mergedH = {};
loadHistory().forEach(x => { if (x && x.ts !== undefined) mergedH[x.ts] = x; });
histArrs.forEach(h => h.arr.forEach(x => { if (x && x.ts !== undefined && !mergedH[x.ts]) mergedH[x.ts] = x; }));
const outH = Object.keys(mergedH).map(k => mergedH[k]);
outH.sort((a, b) => (b.ts || 0) - (a.ts || 0));
if (outH.length) store.set(HISTORY_KEY, JSON.stringify(outH.slice(0, 1000)));
if (readJsonLs('xy-home-v2:' + MEMBERS_KEY) === null && memArrs.length) {
memArrs.sort(function (a, b) { return (b.def ? 1 : 0) - (a.def ? 1 : 0); });
const seen = {}, union = [];
memArrs.forEach(m => m.arr.forEach(n => {
if (typeof n === 'string' && n.trim() && !seen[n]) { seen[n] = true; union.push(n); }
}));
if (union.length) saveMembers(union);
}
if (readJsonLs('xy-home-v2:' + SETTINGS_KEY) === null) {
setCands.sort(function (a, b) {
return (a.key.indexOf(':default:') >= 0 ? 0 : 1) - (b.key.indexOf(':default:') >= 0 ? 0 : 1);
});
if (setCands[0]) store.set(SETTINGS_KEY, JSON.stringify(setCands[0].val));
}
histArrs.map(h => h.key)
.concat(memArrs.map(m => m.key))
.concat(setCands.map(s => s.key))
.forEach(k => {
try { localStorage.removeItem(k); } catch (e) {}
try { if (window.idbDelete) window.idbDelete(k); } catch (e) {}
});
store.set(MIGRATE_KEY, '1');
});
} catch (e) { return Promise.resolve(); }
}
function onGdHistRestore() {
Promise.resolve(migrateGlobalData()).catch(function () {}).then(function () {
histReady = true;
flushPendingHist();
});
}
try {
if (window.__mochiDataReady) onGdHistRestore();
else document.addEventListener('mochi-restore-done', onGdHistRestore);
} catch (e) {}
document.addEventListener('contact-switched', function () {
histReady = true; flushPendingHist();
try { if (gdCountdownTimer) { clearInterval(gdCountdownTimer); gdCountdownTimer = null; } } catch (e) {}
try { if (gdDecideTimer) { clearTimeout(gdDecideTimer); gdDecideTimer = null; } } catch (e) {}
});
let activeTab = 'typea';
let gdCountdownTimer = null;
let gdDecideTimer = null;
let gdPanelFromGroup = false; // v3.26.x：本面板是否从群聊页打开（是→结果发到群聊，否→发到聊天）
const panel = document.getElementById('chat-gdecision-panel');
const body = document.getElementById('chat-gdecision-body');
function ensureBuilt() {
if (!body || body.dataset.built) return;
body.innerHTML = panelHtml();
bindEvents();
body.dataset.built = '1';
}
function openPanel() {
if (!body || !panel) return;
try { gdPanelFromGroup = !!(window.gcIsVisible && window.gcIsVisible()); } catch (e) { gdPanelFromGroup = false; }
ensureBuilt();
activeTab = 'typea';
document.querySelectorAll('#chat-gdecision-body .dc-tab').forEach(tb => tb.classList.toggle('sel', tb.dataset.dtab === 'typea'));
document.querySelectorAll('#chat-gdecision-body .dc-panel').forEach(p => { p.hidden = p.dataset.dpanel !== 'typea'; });
applySettings();
renderMembers();
panel.hidden = false;
}
function panelHtml() {
return '' +
'<div class="gd-members">' +
'<div class="gd-members-head"><span class="gd-members-label">选择参与决定的成员</span>' +
'<div class="gd-members-actions">' +
'<button class="gd-btn-sm" id="gd-member-add">+ 添加</button>' +
'<button class="gd-btn-sm" id="gd-member-all">全选</button>' +
'<button class="gd-btn-sm" id="gd-member-del">− 删除</button></div></div>' +
'<div class="gd-members-list" id="gd-members-list"></div></div>' +
'<div class="dc-tabs"><button class="dc-tab sel" data-dtab="typea">是/否/半对</button>' +
'<button class="dc-tab" data-dtab="typeb">自定义选项</button>' +
'<button class="dc-tab" data-dtab="history">历史记录</button></div>' +
'<div class="dc-panel" data-dpanel="typea">' +
'<div class="sm-fld"><label>输入你的纠结</label><div class="dec-inp-wrap"><textarea class="tc-input" id="gd-q-a" rows="3" placeholder="例如：我们今晚吃什么？"></textarea><button class="dec-inp-clear" data-clear="gd-q-a" aria-label="清空" title="清空">✕</button></div></div>' +
'<div class="gs-row"><span>思考时间（秒）</span><div class="stepper" id="gd-think-a" data-min="1" data-max="10" data-step="1"><button class="stp-min">−</button><input class="stp-val" id="gd-think-a-val" readonly><button class="stp-max">+</button></div></div>' +
'<div class="gs-row"><span>最多选几个（每人）</span><div class="stepper" id="gd-max-a" data-min="1" data-max="5" data-step="1"><button class="stp-min">−</button><input class="stp-val" id="gd-max-a-val" readonly><button class="stp-max">+</button></div></div>' +
'<button class="ta-add-btn" style="width:100%;margin-top:10px" id="gd-go-a">让群成员决定</button>' +
'<div class="gd-result" id="gd-result-a" hidden></div></div>' +
'<div class="dc-panel" data-dpanel="typeb" hidden>' +
'<div class="sm-fld"><label>输入你的纠结</label><div class="dec-inp-wrap"><textarea class="tc-input" id="gd-q-b" rows="2" placeholder="例如：我们周末去哪玩？"></textarea><button class="dec-inp-clear" data-clear="gd-q-b" aria-label="清空" title="清空">✕</button></div></div>' +
'<div class="sm-fld"><label>输入选项（每行一个）</label><div class="dec-inp-wrap"><textarea class="tc-input" id="gd-opts" rows="4" placeholder="吃火锅&#10;吃烧烤&#10;吃日料"></textarea><button class="dec-inp-clear" data-clear="gd-opts" aria-label="清空" title="清空">✕</button></div></div>' +
'<div class="gs-row"><span>思考时间（秒）</span><div class="stepper" id="gd-think-b" data-min="1" data-max="10" data-step="1"><button class="stp-min">−</button><input class="stp-val" id="gd-think-b-val" readonly><button class="stp-max">+</button></div></div>' +
'<div class="gs-row"><span>最多选几个（每人）</span><div class="stepper" id="gd-max-b" data-min="1" data-max="5" data-step="1"><button class="stp-min">−</button><input class="stp-val" id="gd-max-b-val" readonly><button class="stp-max">+</button></div></div>' +
'<button class="ta-add-btn" style="width:100%;margin-top:10px" id="gd-go-b">让群成员决定</button>' +
'<div class="gd-result" id="gd-result-b" hidden></div></div>' +
'<div class="dc-panel" data-dpanel="history" hidden>' +
'<div class="sm-set-row"><span>结果发送到聊天</span><label class="toggle"><input type="checkbox" id="gd-reply-chat"><span class="tk"></span></label></div>' +
'<div id="gd-history"></div></div>' +
'<div class="dc-credit">多人决定功能参考：小红书@FelixFelicis（9416318007）</div>';
}
function applySettings() {
const s = loadSettings();
const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = String(v); };
setVal('gd-think-a-val', s.typeaThink);
setVal('gd-max-a-val', s.typeaMax);
setVal('gd-think-b-val', s.typebThink);
setVal('gd-max-b-val', s.typebMax);
const rc = document.getElementById('gd-reply-chat');
if (rc) rc.checked = !!s.replyToChat;
}
function renderMembers() {
const list = document.getElementById('gd-members-list');
if (!list) return;
const members = loadMembers();
list.innerHTML = members.length
? members.map((m, i) =>
'<label class="gd-member on"><input type="checkbox" id="gm-' + i + '" checked><span>' + esc(m) + '</span></label>'
).join('')
: '<span class="gd-empty-tip">还没有成员，点「+ 添加」创建</span>';
}
function checkedIndexes() {
const out = [];
document.querySelectorAll('#gd-members-list input[type="checkbox"]').forEach(cb => {
if (cb.checked) out.push(parseInt(cb.id.replace('gm-', ''), 10));
});
return out;
}
function bindEvents() {
const scope = '#chat-gdecision-body';
document.querySelectorAll(scope + ' .dc-tab').forEach(tb => {
tb.addEventListener('click', () => {
activeTab = tb.dataset.dtab;
document.querySelectorAll(scope + ' .dc-tab').forEach(x => x.classList.toggle('sel', x === tb));
document.querySelectorAll(scope + ' .dc-panel').forEach(p => { p.hidden = p.dataset.dpanel !== activeTab; });
if (activeTab === 'history') renderHistory();
});
});
const mList = document.getElementById('gd-members-list');
if (mList) {
mList.addEventListener('change', (e) => {
const cb = e.target;
if (cb && cb.tagName === 'INPUT') cb.closest('.gd-member').classList.toggle('on', cb.checked);
});
}
const addBtn = document.getElementById('gd-member-add');
if (addBtn) addBtn.addEventListener('click', () => {
if (!window.openModal) { toast('弹窗组件未就绪'); return; }
window.openModal('添加成员', '', (v) => {
const name = String(v || '').trim();
if (!name) return;
const members = loadMembers();
if (members.includes(name)) { toast('成员已存在'); return; }
members.push(name);
saveMembers(members);
renderMembers();
toast('成员已添加');
}, { placeholder: '成员名称', maxlength: 12 });
});
const allBtn = document.getElementById('gd-member-all');
if (allBtn) allBtn.addEventListener('click', () => {
const cbs = document.querySelectorAll('#gd-members-list input[type="checkbox"]');
if (!cbs.length) return;
const allChecked = Array.prototype.every.call(cbs, cb => cb.checked);
cbs.forEach(cb => {
cb.checked = !allChecked;
cb.closest('.gd-member').classList.toggle('on', cb.checked);
});
});
const delBtn = document.getElementById('gd-member-del');
if (delBtn) delBtn.addEventListener('click', () => {
const idxs = checkedIndexes();
if (!idxs.length) { toast('请先点选要删除的成员'); return; }
if (!window.openModal) { toast('弹窗组件未就绪'); return; }
window.openModal('删除选中的成员？', '', (v) => {
if (v !== 'ok') return;
const members = loadMembers();
idxs.sort((a, b) => b - a).forEach(i => { members.splice(i, 1); });
saveMembers(members);
renderMembers();
toast('已删除 ' + idxs.length + ' 个成员');
}, { noInput: true, staticText: '将删除 ' + idxs.length + ' 个成员（历史记录保留）' });
});
const sMap = { 'gd-think-a': 'typeaThink', 'gd-max-a': 'typeaMax', 'gd-think-b': 'typebThink', 'gd-max-b': 'typebMax' };
Object.keys(sMap).forEach(id => {
const st = document.getElementById(id);
if (!st) return;
const val = st.querySelector('.stp-val');
const min = parseInt(st.dataset.min, 10), max = parseInt(st.dataset.max, 10);
const save = (v) => { const s = loadSettings(); s[sMap[id]] = v; saveSettings(s); };
st.querySelector('.stp-min').addEventListener('click', () => {
const nv = Math.max(min, parseInt(val.value, 10) - 1);
val.value = nv; save(nv);
});
st.querySelector('.stp-max').addEventListener('click', () => {
const nv = Math.min(max, parseInt(val.value, 10) + 1);
val.value = nv; save(nv);
});
});
const goA = document.getElementById('gd-go-a');
if (goA) goA.addEventListener('click', () => makeGroupDecision('typea'));
const goB = document.getElementById('gd-go-b');
if (goB) goB.addEventListener('click', () => makeGroupDecision('typeb'));
document.querySelectorAll(scope + ' .dec-inp-clear').forEach(btn => {
btn.addEventListener('click', () => {
const id = btn.dataset.clear;
const ta = document.getElementById(id);
if (!ta) return;
const box = ta.__ceBox;
if (box) box.textContent = '';
else ta.value = '';
ta.focus();
toast('已清空');
});
});
const rc = document.getElementById('gd-reply-chat');
if (rc) { rc.addEventListener('change', () => { const s = loadSettings(); s.replyToChat = rc.checked; saveSettings(s); }); }
}
function makeGroupDecision(type) {
if (gdCountdownTimer) { clearInterval(gdCountdownTimer); gdCountdownTimer = null; }
if (gdDecideTimer) { clearTimeout(gdDecideTimer); gdDecideTimer = null; }
const members = loadMembers();
const selectedMembers = checkedIndexes().map(i => members[i]).filter(Boolean);
if (!selectedMembers.length) { toast('请至少选择一个成员'); return; }
const qId = type === 'typea' ? 'gd-q-a' : 'gd-q-b';
const question = ((document.getElementById(qId) || {}).value || '').trim();
if (!question) { toast('请输入你的问题'); return; }
const thinkTime = parseInt(document.getElementById(type === 'typea' ? 'gd-think-a-val' : 'gd-think-b-val').value, 10) || 3;
const maxSelect = parseInt(document.getElementById(type === 'typea' ? 'gd-max-a-val' : 'gd-max-b-val').value, 10) || 1;
let options = null;
if (type === 'typeb') {
const optsText = ((document.getElementById('gd-opts') || {}).value || '').trim();
if (!optsText) { toast('请输入选项'); return; }
options = optsText.split('\n').map(o => o.trim()).filter(Boolean);
if (options.length < 2) { toast('至少需要 2 个选项'); return; }
}
const resultEl = document.getElementById(type === 'typea' ? 'gd-result-a' : 'gd-result-b');
resultEl.hidden = false;
resultEl.classList.remove('done');
resultEl.textContent = selectedMembers.join('、') + ' 正在思考中… ' + thinkTime + ' 秒';
let count = thinkTime;
gdCountdownTimer = setInterval(() => {
count--;
if (count > 0) resultEl.textContent = selectedMembers.join('、') + ' 正在思考中… ' + count + ' 秒';
}, 1000);
const myCid = window.__activeCid || 'default';
gdDecideTimer = setTimeout(() => {
gdDecideTimer = null;
if ((window.__activeCid || 'default') !== myCid) return;
if (gdCountdownTimer) { clearInterval(gdCountdownTimer); gdCountdownTimer = null; }
const pool = type === 'typea'
? ['是', '否', '半对', '这个我不选', '正在忙，暂未回复']
: options.concat(['这个我不选', '正在忙，暂未回复']);
const results = {};
selectedMembers.forEach(m => {
const shuffled = pool.slice().sort(() => Math.random() - 0.5);
const n = Math.floor(Math.random() * maxSelect) + 1;
results[m] = shuffled.slice(0, Math.min(n, shuffled.length)).join('、');
});
const resultStr = selectedMembers.map(m => m + '：' + results[m]).join('\n');
resultEl.textContent = resultStr;
resultEl.classList.add('done');
const gdSettle = () => {
if ((window.__activeCid || 'default') !== myCid) return;
const h = loadHistory();
h.unshift({ id: 'gd_' + Date.now(), type: type, question: question, members: selectedMembers, results: results, options: options, ts: Date.now() });
if (h.length > 1000) h.splice(1000);
saveHistory(h);
if (loadSettings().replyToChat) {
const lines = selectedMembers.map(m => '【' + m + '】' + results[m]);
const replyText = type === 'typeb' && options
? '【多人决定】' + question + '\n选项：\n' + options.map((o, i) => (i + 1) + '. ' + o).join('\n') + '\n' + lines.join('\n')
: '【多人决定】' + question + '\n' + lines.join('\n');
if (gdPanelFromGroup && window.gcSendDecisionText) window.gcSendDecisionText(replyText); // 群聊那一路自己响 playSfxGc('in')，此处不补（补了就是两声）
else if (window.chatAddIn) {
window.chatAddIn(replyText, { enter: true, silent: true, follow: true, dedupExempt: true, rateAllow: true, nightAllow: true }); // FIX 2026-09-15 #492 多人决定结果是用户主动触发，跟底不吃 in 侧钉住闸（chat.js follow 通道）；FIX 2026-09-15 #544 dedupExempt 决定答案豁免收件侧去重（同 decision.js #544 口径）
try { if (window.playSfx) window.playSfx('in'); } catch (e) {} // FIX 2026-09-21 #968 多人决定结果响收消息音效
}
}
toast('多人决定已完成');
};
let gdSettled = false;
const gdRunSettle = () => {
if (gdSettled) return;
gdSettled = true;
try { if (gdIdleId && window.cancelIdleCallback) window.cancelIdleCallback(gdIdleId); } catch (e) {}
clearTimeout(gdSettleT);
gdSettle();
};
let gdIdleId = window.requestIdleCallback ? window.requestIdleCallback(gdRunSettle, { timeout: 600 }) : 0;
const gdSettleT = setTimeout(gdRunSettle, 80);
}, thinkTime * 1000);
}
function fmtDayKey(ts) { const d = new Date(ts); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function fmtDayLabel(ts) {
const d = new Date(ts); const now = new Date();
const md = (d.getMonth() + 1) + '月' + d.getDate() + '日';
return d.getFullYear() === now.getFullYear() ? md : d.getFullYear() + '年' + md;
}
function histItemHtml(r) {
const resultsStr = (r.members || []).map(m => m + '：' + ((r.results || {})[m] || '')).join('\n');
return '<div class="tc-listitem">' +
'<div class="tc-li-q">' + esc(r.question) + '</div>' +
(r.options && r.options.length ? '<div class="dc-h-options">选项：' + r.options.map((o, i) => (i + 1) + '. ' + esc(o)).join('，') + '</div>' : '') +
'<div class="dc-h-result gd-pre">' + esc(resultsStr) + '</div>' +
'<div class="dc-h-time">' + fmtDT(r.ts) + '</div></div>';
}
function renderHistory() {
const el = document.getElementById('gd-history');
if (!el) return;
const h = loadHistory();
if (!h.length) { el.innerHTML = ((window.mochiDataPending && window.mochiDataPending()) ? window.mochiLoadingHtml('多人决定记录') : '<div class="ta-empty">暂无多人决定记录</div>'); return; }
const today = fmtDayKey(Date.now());
const todayItems = [], pastDays = {}, pastKeys = [];
h.forEach(r => {
if (!r || r.ts === undefined) return;
const k = fmtDayKey(r.ts);
if (k === today) { todayItems.push(r); return; }
if (!pastDays[k]) { pastDays[k] = { label: fmtDayLabel(r.ts), items: [] }; pastKeys.push(k); }
pastDays[k].items.push(r);
});
const pastCount = pastKeys.reduce((n, k) => n + pastDays[k].items.length, 0);
let html = todayItems.length ? todayItems.map(histItemHtml).join('') : '<div class="dc-h-day-empty">今天暂无记录</div>';
if (pastCount) {
html += '<details class="dc-h-more"><summary class="dc-h-more-sum">更早记录<span class="dc-h-more-cnt">' + pastCount + ' 条</span></summary><div class="dc-h-more-body">' +
pastKeys.map(k => '<div class="dc-h-day"><div class="dc-h-day-label">' + pastDays[k].label + '</div>' + pastDays[k].items.map(histItemHtml).join('') + '</div>').join('') +
'</div></details>';
}
el.innerHTML = html;
}
if (window.mochiOnDataReady) window.mochiOnDataReady(function () { try { renderHistory(); } catch (e) {} });
groupDecisionPanelRef = openPanel;
const closeBtn = document.getElementById('chat-gdecision-close');
if (closeBtn) closeBtn.addEventListener('click', (e) => {
e.stopPropagation();
if (panel) panel.hidden = true;
});
if (window.mochiSheetOutsideClose && panel) window.mochiSheetOutsideClose(panel, () => { panel.hidden = true; });
(function bindEntry() {
const btn = document.getElementById('more-gdecide');
if (!btn) return;
btn.addEventListener('click', (e) => {
e.stopPropagation();
const mp = document.getElementById('chat-more-panel');
if (mp) mp.hidden = true;
if (window.openGroupDecision) {
const pc = document.getElementById('poke-card');
if (pc) pc.hidden = true;
const ep = document.getElementById('emoji-panel');
if (ep) ep.hidden = true;
const askClose = document.getElementById('chat-ask-close');
const askP = document.getElementById('chat-ask-panel');
if (askP && !askP.hidden && askClose) askClose.click();
else if (askP) askP.hidden = true;
const cs = document.getElementById('chat-search');
if (cs) cs.hidden = true;
const dv = document.getElementById('chat-divine-panel');
if (dv) dv.hidden = true;
const dp = document.getElementById('chat-decision-panel');
if (dp) dp.hidden = true;
if (window.closeAvlib) window.closeAvlib();
window.openGroupDecision();
} else toast('多人决定加载失败');
});
try {
if (window.MutationObserver) {
const SIBLING_IDS = ['chat-decision-panel', 'chat-divine-panel', 'chat-ask-panel', 'poke-card', 'emoji-panel', 'chat-search', 'chat-more-panel'];
const mo = new MutationObserver(() => {
if (panel.hidden) return;
for (let i = 0; i < SIBLING_IDS.length; i++) {
const el = document.getElementById(SIBLING_IDS[i]);
if (el && !el.hidden) { panel.hidden = true; break; }
}
});
SIBLING_IDS.forEach(id => { const el = document.getElementById(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ['hidden'] }); });
}
} catch (e) {}
})();
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("group-decision.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("group-decision.js"); try { console.error("[JS] group-decision.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[group-decision.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/pong.js ===== */
(function () { try {
(function () {
const panel = document.getElementById('chat-pong-panel');
if (!panel) return;
const canvas = document.getElementById('pong-canvas');
if (!canvas) return;
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('pong-score');
const hintEl = document.getElementById('pong-hint');
const overlayEl = document.getElementById('pong-overlay');
const overlayTitleEl = document.getElementById('pong-overlay-title');
const overlayBodyEl = document.getElementById('pong-overlay-body');
const overlayBtnEl = document.getElementById('pong-overlay-btn');
const diffSel = document.getElementById('pong-diff');
const soundBtn = document.getElementById('pong-sound');
const closeBtn = document.getElementById('pong-close');
const partnerNameEl = document.getElementById('pong-partner-name');
const pauseBtn = document.getElementById('pong-pause');
const fsBtn = document.getElementById('pong-fs');
const overlayBtn2El = document.getElementById('pong-overlay-btn2');
const winTipEl = document.getElementById('pong-win-tip');
const W = 400, H = 300;
const PADDLE_W = 8;
const PADDLE_GAP = 14;            // 挡板距边界
const INIT_SPEED = 4;
const SPEED_INC = 0.2;
const MAX_SPEED = 6.5;
const PLAYER_MAX_SPEED = 8.5;      // 玩家挡板最大速度（px/tick，提高让玩家更容易接快球）
const FPS = 60;
const DIFFS = {
casual: { reactDelay: [0.8, 1.2],  maxSpeed: 1.5, predictErr: 56, missRate: 0.30, paddleH: 92, ppH: 120, ballR: 8, winScore: 3, fumble: 0.32, maxBall: 5.0,
beh: { early: 0.02, slow: 0.18, drift: 0.18, shift: 0.03, miss: 0.18, risky: 0.01 } },
easy:   { reactDelay: [0.55, 0.85], maxSpeed: 1.85, predictErr: 44, missRate: 0.22, paddleH: 84, ppH: 110, ballR: 7, winScore: 4, fumble: 0.24, maxBall: 5.6,
beh: { early: 0.03, slow: 0.13, drift: 0.12, shift: 0.04, miss: 0.12, risky: 0.02 } },
normal: { reactDelay: [0.2, 0.4],  maxSpeed: 3.6, predictErr: 16, missRate: 0.08, paddleH: 70, ppH: 84, ballR: 6, winScore: 5, fumble: 0.06, maxBall: 6.2,
beh: { early: 0.06, slow: 0.05, drift: 0.05, shift: 0.04, miss: 0.03, risky: 0.08 } },
hard:   { reactDelay: [0.12, 0.28], maxSpeed: 5.0, predictErr: 8,  missRate: 0.04, paddleH: 70, ppH: 78, ballR: 6, winScore: 5, fumble: 0, maxBall: 6.5,
beh: { early: 0.07, slow: 0.03, drift: 0.03, shift: 0.03, miss: 0.02, risky: 0.1 } }
};
const POOLS = {
casual: {
player_win: ['让你赢啦~', '再来陪你玩', '你厉害呀', '哼，下次赢回来', '好棒好棒'],
opponent_win: ['没事，再来一局', '让着你还没赢呀', '下次让你先', '别气馁嘛', '哎呀我赢了'],
draw: ['平手啦', '再来再来', '默契嘛', '一起的']
},
easy: {
player_win: ['你赢了~', '再来一局', '这次你厉害', '差点接住', '你反应挺快'],
opponent_win: ['我赢了，再来吗', '下次让你', '你差点接住', '加油呀', '还玩吗'],
draw: ['平局，再来', '一起撞上了', '再来一次', '默契默契']
},
normal: {
player_win: ['赢了？', '再来一局。', '这次你赢。', '还要继续吗？', '你反应挺快。', '差点接住。'],
opponent_win: ['我赢了。', '还玩吗？', '这次是我赢。', '再来。', '你差点接住。', '下一局加油。'],
draw: ['一起撞上的。', '算平手。', '再来一次。', '平局，再来。']
},
hard: {
player_win: ['你赢了。', '再来。', '这次你反应快。', '继续？'],
opponent_win: ['我赢了。', '再来。', '你差点接住。', '下一局。'],
draw: ['平局。', '再来。']
}
};
const SAY_POOLS = {
catch: ['接得好', '嘿', '看我的', '嘿咻'],
miss: ['哎呀', '差点', '哼', '没接住'],
score: ['哈', '接到啦', '嘿嘿', '得分']
};
let audioCtx = null, soundOn = true;
function beep(freq, dur, vol) {
if (!soundOn) return;
try {
if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
if (audioCtx.state === 'suspended' && audioCtx.resume) audioCtx.resume().catch(function () {});
const o = audioCtx.createOscillator(), g = audioCtx.createGain();
o.frequency.value = freq; o.type = 'square';
g.gain.value = vol || 0.06;
o.connect(g); g.connect(audioCtx.destination);
const t = audioCtx.currentTime;
o.start(t); g.gain.setValueAtTime(g.gain.value, t);
g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.06));
o.stop(t + (dur || 0.06));
} catch (e) {}
}
function sfxWall() { beep(380, 0.04, 0.14); }
function sfxPaddle() { beep(520, 0.05, 0.18); }
function sfxScore() { beep(300, 0.12, 0.2); }
function sfxWin() { beep(660, 0.18, 0.22); setTimeout(() => beep(880, 0.22, 0.22), 140); }
let state = null;
let rafId = null, lastTs = 0, acc = 0;
let running = false;
function newState(diff) {
const d = DIFFS[diff] || DIFFS.easy;
const pH = d.paddleH, ppH = d.ppH || d.paddleH, bR = d.ballR;
return {
diff: diff,
playerScore: 0, opponentScore: 0,
ball: { x: W / 2, y: H / 2, vx: 0, vy: 0, speed: INIT_SPEED },
player: { y: H / 2 - ppH / 2, vy: 0, targetY: H / 2 - ppH / 2 },
opponent: { y: H / 2 - pH / 2, vy: 0, targetY: H / 2 - pH / 2, reactUntil: 0, aiNextAt: 0 },
status: 'countdown',          // countdown | rally | scored | ended
countdown: 3, countdownAt: 0,
scorePauseUntil: 0,
gameTime: 0, roundStartTs: 0,
rallyHits: 0,                 // 本回合击球次数（球速随回合递增）
playerStreak: 0, opponentStreak: 0,
maxPlayerStreak: 0, maxOpponentStreak: 0,
totalRounds: 0,
approachErr: 0, approachMiss: 0, prevVx: 0,
beh: {
active: null,               // {type, until}
cooldown: {},               // {type: ts}
consecCatch: 0              // TA 连续接球数
},
flashPaddle: 0, flashWall: 0, flashScore: 0,
lastHit: 0,                   // 上次击球点（-1~1，用于挡板闪光颜色教学）
taBubble: null,               // {emoji, text, until} TA 表情/说话泡泡
sayCooldown: 0,               // TA 说话冷却时间戳
emojiCooldown: 0,             // TA 表情冷却时间戳（接球高频事件防每次都冒）
serveDir: Math.random() < 0.5 ? -1 : 1,  // 预决定的发球方向（用于发球前预警箭头）
playerRallyHits: 0,           // 玩家本回合连续接球数（连击奖励用）
params: d
};
}
function serve(s) {
const dir = s.serveDir || (Math.random() < 0.5 ? -1 : 1);
const ang = (Math.random() * 30 - 15) * Math.PI / 180;   // -15°~+15°
const sp = INIT_SPEED;
s.ball.x = W / 2; s.ball.y = H / 2;
s.ball.vx = Math.cos(ang) * sp * dir;
s.ball.vy = Math.sin(ang) * sp;
s.ball.speed = sp;
s.rallyHits = 0;
s.playerRallyHits = 0;
s.prevVx = 0; s.approachErr = 0; s.approachMiss = 0;   // 发球即新进攻，误差重掷
s.status = 'rally';
s.roundStartTs = s.gameTime;
s.serveDir = Math.random() < 0.5 ? -1 : 1;   // 预决定下次发球方向（供预警箭头）
}
function predictY(s, targetX) {
const b = s.ball;
const bR = s.params.ballR;
if (b.vx === 0) return b.y;
const dir = Math.sign(b.vx);
if ((targetX - b.x) * dir <= 0) return b.y;   // 球不会到达
let x = b.x, y = b.y, vx = b.vx, vy = b.vy;
let guard = 0;
while ((targetX - x) * dir > 0 && guard < 64) {
guard++;
const dt = (targetX - x) / vx;     // 直达时间
let nextY = y + vy * dt;
if (nextY < bR) {
const tHit = (bR - y) / vy;
x += vx * tHit; y = bR; vy = -vy;
continue;
}
if (nextY > H - bR) {
const tHit = (H - bR - y) / vy;
x += vx * tHit; y = H - bR; vy = -vy;
continue;
}
return nextY;
}
return y;
}
const BEH_COOLDOWN = [3000, 6000];
function behCanTrigger(s, type, now) {
const last = s.beh.cooldown[type] || 0;
return now - last > (s._cdLen && s._cdLen[type] || 4000);
}
function behTrigger(s, type, now, dur) {
s.beh.active = { type: type, until: now + dur };
const cd = BEH_COOLDOWN[0] + Math.random() * (BEH_COOLDOWN[1] - BEH_COOLDOWN[0]);
s.beh.cooldown[type] = now + cd;
s._cdLen = s._cdLen || {};
s._cdLen[type] = cd;
}
function behActive(s, now) {
if (s.beh.active && s.beh.active.until <= now) s.beh.active = null;
return s.beh.active;
}
function opponentAI(s, now) {
const b = s.ball, o = s.opponent, p = s.params;
const pH = p.paddleH;
const taX = PADDLE_GAP + PADDLE_W;
const ballToTa = b.vx < 0;   // 球正在向 TA（左）移动
let targetY = o.y;           // 默认保持
if (!ballToTa) {
const act = behActive(s, now);
if (act && act.type === 'shift') {
targetY = o.targetY;     // 保持上次选的站位
} else {
targetY = H / 2 - pH / 2 + (Math.random() * 20 - 10);
}
} else {
let predY = predictY(s, taX);
const predCenter = predY - pH / 2;
const act = behActive(s, now);
if (!act) {
const r = Math.random();
const beh = p.beh;
const dist = b.x - taX;
if (dist < 130 && dist > 30 && p.fumble > 0 && behCanTrigger(s, 'fumble', now) && r < p.fumble) {
behTrigger(s, 'fumble', now, 260 + Math.random() * 200);
const away = pH * (0.6 + Math.random() * 0.3);
predY += (predY > H / 2 ? -1 : 1) * away;
if (Math.random() < 0.5) predY = Math.max(p.ballR + 2, Math.min(H - p.ballR - 2, predY));
}
else if (dist > 180 && behCanTrigger(s, 'early', now) && r < beh.early) {
behTrigger(s, 'early', now, 600 + Math.random() * 400);
}
else if (behCanTrigger(s, 'slow', now) && r < beh.slow) {
behTrigger(s, 'slow', now, 200 + Math.random() * 200);
o.reactUntil = now + 180 + Math.random() * 180;
}
else if (behCanTrigger(s, 'drift', now) && r < beh.drift) {
behTrigger(s, 'drift', now, 400 + Math.random() * 300);
predY += (Math.random() < 0.5 ? -1 : 1) * (12 + Math.random() * 10);
}
else if (dist > 200 && behCanTrigger(s, 'shift', now) && r < beh.shift) {
behTrigger(s, 'shift', now, 1000 + Math.random() * 1000);
o.targetY = Math.max(0, Math.min(H - pH, predCenter + (Math.random() * 80 - 40)));
targetY = o.targetY;
return;   // 本帧直接用新站位
}
else if (behCanTrigger(s, 'miss', now) && r < beh.miss) {
behTrigger(s, 'miss', now, 300);
predY += (Math.random() < 0.5 ? -1 : 1) * (20 + Math.random() * 15);
}
else if (s.beh.consecCatch >= 5 && behCanTrigger(s, 'risky', now) && r < beh.risky) {
behTrigger(s, 'risky', now, 800 + Math.random() * 600);
predY += (Math.random() < 0.5 ? -1 : 1) * (8 + Math.random() * 8);
}
} else {
if (act.type === 'drift' || act.type === 'miss' || act.type === 'risky' || act.type === 'fumble') {
}
if (act.type === 'slow') {
if (now < o.reactUntil) { targetY = o.targetY; return; }
}
}
predY += (s.approachErr || 0) + (s.approachMiss || 0);
targetY = predY - pH / 2;
}
o.targetY = Math.max(0, Math.min(H - pH, targetY));
}
function playerH(s) { return (s.params && (s.params.ppH || s.params.paddleH)) || 72; }
function movePaddle(paddle, targetY, maxSpeed, paddleH) {
const diff = targetY - paddle.y;
const step = Math.max(-maxSpeed, Math.min(maxSpeed, diff));
paddle.y += step;
paddle.vy = step;
paddle.y = Math.max(0, Math.min(H - paddleH, paddle.y));
}
function checkPaddle(s) {
const b = s.ball;
const bR = s.params.ballR, pH = s.params.paddleH, ppH = playerH(s);
const tx = PADDLE_GAP + PADDLE_W;
if (b.vx < 0 && b.x - bR <= tx && b.x - bR >= PADDLE_GAP - 4 && b.y >= s.opponent.y && b.y <= s.opponent.y + pH) {
b.x = tx + bR;
bouncePaddle(s, s.opponent, false);
}
const px = W - PADDLE_GAP - PADDLE_W;
if (b.vx > 0 && b.x + bR >= px && b.x + bR <= W - PADDLE_GAP + 4 && b.y >= s.player.y && b.y <= s.player.y + ppH) {
b.x = px - bR;
bouncePaddle(s, s.player, true);
}
}
function bouncePaddle(s, paddle, isPlayer) {
const b = s.ball;
const pH = isPlayer ? playerH(s) : s.params.paddleH;
const hit = (b.y - (paddle.y + pH / 2)) / (pH / 2);   // -1~1
s.lastHit = hit;                                       // 记录击球点用于挡板闪光颜色教学
s.rallyHits++;
const comboBonus = (s.diff === 'casual' || s.diff === 'easy') && isPlayer && s.playerRallyHits >= 3;
const newSpeed = comboBonus ? b.speed : Math.min(s.params.maxBall || MAX_SPEED, INIT_SPEED + s.rallyHits * SPEED_INC);
b.speed = newSpeed;
const ang = hit * (Math.PI / 3.2);   // 最大约 56°
b.vx = (isPlayer ? -1 : 1) * Math.cos(ang) * newSpeed;
b.vy = Math.sin(ang) * newSpeed;
s.flashPaddle = 1;
sfxPaddle();
if (soundOn && s.diff !== 'hard' && navigator.vibrate) { try { navigator.vibrate(8); } catch (e) {} }
if (!isPlayer) {
s.beh.consecCatch++;
const cc = s.beh.consecCatch;
const emoji = cc >= 5 ? '🤩' : cc >= 3 ? '😎' : '😊';
tryTaSay(s, SAY_POOLS.catch, emoji, 0.4, 1500);   // 接球：40% 表情 + 1.5s 冷却（防每次都冒）
} else {
s.beh.consecCatch = 0;
s.playerRallyHits++;
}
}
function tryTaSay(s, sayPool, emoji, emojiProb, cooldownMs) {
const now = performance.now();
if (cooldownMs > 0 && now < s.emojiCooldown) return;   // 表情冷却中，不触发
if (Math.random() > emojiProb) return;                  // 未命中表情概率
if (cooldownMs > 0) s.emojiCooldown = now + cooldownMs;
let text = null;
if (Math.random() < 0.3) {
text = sayPool[Math.floor(Math.random() * sayPool.length)];
}
s.taBubble = { emoji: emoji, text: text, until: now + 1200 };
}
function step(s, now) {
if (s.status === 'ended') return;
s.gameTime += 1000 / FPS;
if (s.status === 'countdown') {
if (now >= s.countdownAt) {
s.countdown--;
s.countdownAt = now + 700;
if (s.countdown <= 0) serve(s);
}
return;
}
if (s.status === 'scored') {
if (now >= s.scorePauseUntil) serve(s);
return;
}
if (s.status !== 'rally') return;
movePaddle(s.player, s.player.targetY, PLAYER_MAX_SPEED, playerH(s));
const b = s.ball;
if (b.vx < 0 && !(s.prevVx < 0)) {
s.approachErr = (Math.random() * 2 - 1) * s.params.predictErr;
s.approachMiss = Math.random() < s.params.missRate
? (20 + Math.random() * 26) * (Math.random() < 0.5 ? -1 : 1)
: 0;
} else if (b.vx > 0) {
s.approachErr = 0; s.approachMiss = 0;
}
s.prevVx = b.vx;
const danger = b.vx < 0 && (b.x - PADDLE_GAP - PADDLE_W) < 220;
const aiInterval = danger ? 50 : 110;
if (now >= s.opponent.aiNextAt) {
opponentAI(s, now);
s.opponent.aiNextAt = now + aiInterval;
}
movePaddle(s.opponent, s.opponent.targetY, s.params.maxSpeed, s.params.paddleH);
b.x += b.vx; b.y += b.vy;
const bR = s.params.ballR;
if (b.y - bR < 0) { b.y = bR; b.vy = -b.vy; s.flashWall = 1; sfxWall(); }
if (b.y + bR > H) { b.y = H - bR; b.vy = -b.vy; s.flashWall = 1; sfxWall(); }
checkPaddle(s);
if (b.x - bR > W) {
s.opponentScore++;
s.opponentStreak++; s.playerStreak = 0;
s.maxOpponentStreak = Math.max(s.maxOpponentStreak, s.opponentStreak);
s.totalRounds++;
s.beh.consecCatch = 0;
s.playerRallyHits = 0;
tryTaSay(s, SAY_POOLS.score, '😤', 0.75, 0);   // TA 得分：75% 表情，无冷却（关键事件）
onScore(s, now, 'opponent');
} else if (b.x + bR < 0) {
s.playerScore++;
s.playerStreak++; s.opponentStreak = 0;
s.maxPlayerStreak = Math.max(s.maxPlayerStreak, s.playerStreak);
s.totalRounds++;
s.beh.consecCatch = 0;
s.playerRallyHits = 0;
tryTaSay(s, SAY_POOLS.miss, '😅', 0.75, 0);   // TA 失误：75% 表情，无冷却（关键事件）
onScore(s, now, 'player');
}
if (s.flashPaddle > 0) s.flashPaddle = Math.max(0, s.flashPaddle - 0.08);
if (s.flashWall > 0) s.flashWall = Math.max(0, s.flashWall - 0.1);
if (s.flashScore > 0) s.flashScore = Math.max(0, s.flashScore - 0.05);
}
function onScore(s, now, who) {
sfxScore();
s.flashScore = 1;
if (s.playerScore >= s.params.winScore || s.opponentScore >= s.params.winScore) {
endGame(s, now);
} else {
s.status = 'scored';
s.scorePauseUntil = now + 900;
}
}
function endGame(s, now) {
s.status = 'ended';
clearSaved();   // 对局已结束，清除保存
sfxWin();
const playerWin = s.playerScore > s.opponentScore;
const draw = s.playerScore === s.opponentScore;
const sec = Math.round((s.gameTime - 0) / 1000);
const fmt = (n) => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
const statsKey = (window.activePrefix && window.activePrefix() || 'xy-home-v2') + ':pong-stats';
let stats = { win: 0, lose: 0, draw: 0, maxStreak: 0, total: 0 };
try {
const raw = localStorage.getItem(statsKey);
if (raw) stats = Object.assign(stats, JSON.parse(raw));
if (draw) stats.draw++; else if (playerWin) stats.win++; else stats.lose++;
stats.maxStreak = Math.max(stats.maxStreak, s.maxPlayerStreak);
stats.total++;
localStorage.setItem(statsKey, JSON.stringify(stats));
} catch (e) {}
let drop = null;
try {
if (window.arcadeMarkLuckyPlayed) window.arcadeMarkLuckyPlayed('pong');
if (playerWin && window.arcadeTryDrop) drop = window.arcadeTryDrop('pong');
} catch (e) {}
const fit = window.taFit ? window.taFit : function (x) { return x; };
var coinLine = '';
try {
var COIN_CAP = 10400;
var day = (function () { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); })();
var ck = (window.activePrefix && window.activePrefix() || 'xy-home-v2') + ':ml2_coin_pong_' + day;
var cur = Number(localStorage.getItem(ck)) || 0;
if (cur < COIN_CAP) {
var pongWinFen = Math.random() < 0.2 ? 5200 : 1314;
var pongMult = (window.arcadeMult && window.arcadeMult('pong')) || 1;
var real = Math.min((playerWin ? pongWinFen : 520) * pongMult, COIN_CAP - cur);
try { localStorage.setItem(ck, String(cur + real)); } catch (e2) {}
if (real > 0 && typeof window.giftWalletChange === 'function') {
if (window.giftWalletChange(real, real, '乒乓')) {
coinLine = '🪙 双方心意币各 +¥' + (real / 100).toFixed(2);
}
}
}
} catch (e) {}
const title = draw ? '平局' : (playerWin ? '🏆 你赢了' : fit('TA 赢了'));
const body =
'<div class="pong-end-score">' + fit('TA') + ' ' + s.opponentScore + ' : ' + s.playerScore + ' 你</div>' +
'<div class="pong-end-stat">总回合 ' + s.totalRounds + ' · 用时 ' + fmt(sec) + '</div>' +
'<div class="pong-end-stat">你的最高连得 ' + s.maxPlayerStreak + ' · ' + fit('TA') + ' 最高连得 ' + s.maxOpponentStreak + '</div>' +
'<div class="pong-end-stat">累计 ' + stats.win + '胜 ' + stats.lose + '负 ' + stats.draw + '平 · 历史最高连得 ' + stats.maxStreak + '</div>' +
(coinLine ? '<div class="pong-end-stat">' + coinLine + '</div>' : '') +
(drop ? '<div class="pong-end-stat">🎁 掉落限定摆件「' + drop.name + '」</div>' : '');
showOverlay(title, body, '再玩一次');
try {
if (window.chatAddSystem) {
window.chatAddSystem('Pong · 你 ' + s.playerScore + ' : ' + s.opponentScore + ' TA' + (draw ? ' · 平局' : playerWin ? ' · 你赢' : ' · TA赢'), { special: 'pong' });
}
const dp = POOLS[s.diff] || POOLS.easy;
const pool = draw ? dp.draw : (playerWin ? dp.player_win : dp.opponent_win);
const reply = pool[Math.floor(Math.random() * pool.length)];
setTimeout(() => {
try {
if (window.chatAddIn) window.chatAddIn(reply, { silent: true });
else if (window.chatSendMsg) window.chatSendMsg(reply);
} catch (e) {}
}, 700);
} catch (e) {}
}
function hitColor(hit) {
const a = Math.abs(hit);
if (a < 0.25) return '#4ade80';   // 绿
if (a < 0.5)  return '#facc15';   // 黄
if (a < 0.75) return '#fb923c';   // 橙
return '#f87171';                  // 红
}
function render(s, now) {
const pH = s.params.paddleH, bR = s.params.ballR;
ctx.save();
ctx.clearRect(0, 0, W, H);
ctx.fillStyle = '#0f1420';
ctx.fillRect(0, 0, W, H);
ctx.strokeStyle = 'rgba(255,255,255,0.18)';
ctx.lineWidth = 2;
ctx.setLineDash([6, 8]);
ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
ctx.setLineDash([]);
const flashC = s.flashPaddle > 0 ? hitColor(s.lastHit) : '#e8eefc';
ctx.fillStyle = flashC;
ctx.fillRect(PADDLE_GAP, s.opponent.y, PADDLE_W, pH);
ctx.fillStyle = flashC;
ctx.fillRect(W - PADDLE_GAP - PADDLE_W, s.player.y, PADDLE_W, playerH(s));
const b = s.ball;
ctx.fillStyle = s.flashWall > 0 ? '#ffe08a' : '#ffffff';
ctx.beginPath(); ctx.arc(b.x, b.y, bR, 0, Math.PI * 2); ctx.fill();
if ((s.diff === 'casual' || s.diff === 'easy') && now != null) {
let showArrow = false;
if (s.status === 'countdown' && s.countdown <= 1 && now > s.countdownAt - 500) showArrow = true;
if (s.status === 'scored' && now > s.scorePauseUntil - 500) showArrow = true;
if (showArrow) {
ctx.save();
ctx.fillStyle = 'rgba(255,255,255,0.85)';
ctx.font = 'bold 26px sans-serif';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillText(s.serveDir < 0 ? '←' : '→', W / 2, H / 2);
ctx.restore();
}
}
if (s.taBubble) {
if (now != null && now < s.taBubble.until) {
const left = (s.taBubble.until - now) / 1200;
ctx.save();
ctx.globalAlpha = Math.min(1, left * 1.5);
ctx.textAlign = 'center';
const bx = PADDLE_GAP + PADDLE_W / 2;
ctx.font = '18px sans-serif';
ctx.textBaseline = 'bottom';
const by = Math.max(22, s.opponent.y - 6);
ctx.fillText(s.taBubble.emoji, bx, by);
if (s.taBubble.text) {
ctx.font = '11px sans-serif';
ctx.textBaseline = 'bottom';
ctx.fillStyle = 'rgba(255,255,255,0.9)';
ctx.fillText(s.taBubble.text, bx, by - 18);
}
ctx.restore();
} else if (now != null) {
s.taBubble = null;
}
}
ctx.restore();
}
let scoreCache = { key: '', flash: -1 };
function renderScore(s) {
if (!scoreEl) return;
const key = s.opponentScore + ':' + s.playerScore;
if (scoreCache.key !== key) {
scoreCache.key = key;
scoreEl.innerHTML = '<span class="pong-s-ta">' + s.opponentScore + ' ' + (window.taFit ? window.taFit('TA') : 'TA') + '</span><span class="pong-s-sep">:</span><span class="pong-s-you">你 ' + s.playerScore + '</span>';
}
const flash = s.flashScore > 0 ? Math.round(s.flashScore * 20) / 20 : 0;
if (scoreCache.flash !== flash) {
scoreCache.flash = flash;
scoreEl.style.cssText = flash > 0 ? 'transform:scale(' + (1 + flash * 0.3) + ')' : '';
}
}
function renderHint(s, now) {
if (!hintEl) return;
if (s.status === 'countdown') {
hintEl.textContent = s.countdown > 0 ? String(s.countdown) : '开始！';
} else if (s.status === 'scored') {
hintEl.textContent = '得分 · 重新发球…';
} else if (s.status === 'rally') {
hintEl.textContent = '';
} else {
hintEl.textContent = '';
}
}
function loop(ts) {
if (!running) return;
if (!lastTs) lastTs = ts;
const dt = Math.min(ts - lastTs, 250);
lastTs = ts;
acc += dt;
applyKeys();
const frame = 1000 / FPS;
let guard = 0;
while (acc >= frame && guard < 5) {
step(state, ts);
acc -= frame;
guard++;
}
render(state, ts);
renderScore(state);
renderHint(state, ts);
rafId = requestAnimationFrame(loop);
}
let lastFitGeo = '';
function fitCanvas() {
const dpr = window.devicePixelRatio || 1;
const box = canvas.parentElement;   // .pong-canvas-box
let geo, apply;
if (isFs) {
const availW = window.innerWidth - 16;
let availH = window.innerHeight - 200;
if (box && box.parentElement && box.parentElement.clientHeight > 0) {
let h = box.parentElement.clientHeight;
Array.prototype.forEach.call(box.parentElement.children, function (el) {
if (el === box || !el.offsetHeight) return;
h -= el.offsetHeight;
});
if (h >= 120) availH = h;
}
let cw = availW;
let ch = Math.round(cw * H / W);
if (ch > availH) { ch = availH; cw = Math.round(ch * W / H); }
geo = 'fs|' + dpr + '|' + cw + 'x' + ch;
apply = function () {
canvas.width = W * dpr;
canvas.height = H * dpr;
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
canvas.style.width = cw + 'px';
canvas.style.height = ch + 'px';
if (box) { box.style.width = cw + 'px'; box.style.height = ch + 'px'; }
};
} else {
const rect = canvas.getBoundingClientRect();
if (rect.width === 0) return;
const chCss = (rect.width * H / W) + 'px';
geo = 'nf|' + dpr + '|' + rect.width + 'x' + chCss;
apply = function () {
canvas.width = W * dpr;
canvas.height = H * dpr;
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
canvas.style.width = '';
canvas.style.height = chCss;
if (box) { box.style.width = ''; box.style.height = ''; }
};
}
if (geo === lastFitGeo) return;
lastFitGeo = geo;
apply();
}
function showOverlay(title, body, btn) {
if (!overlayEl) return;
if (overlayTitleEl) overlayTitleEl.innerHTML = title || '';
if (overlayBodyEl) overlayBodyEl.innerHTML = body || '';
if (overlayBtnEl) overlayBtnEl.textContent = btn || '开始';
overlayEl.hidden = false;
}
function hideOverlay() { if (overlayEl) overlayEl.hidden = true; }
function startGame(diff) {
state = newState(diff || 'easy');
state.status = 'countdown';
state.countdown = 3;
state.countdownAt = performance.now() + 400;
hideOverlay();
fitCanvas();
clearSaved();
paused = false;
if (pauseBtn) pauseBtn.textContent = '⏸';
running = true;
lastTs = 0; acc = 0;
if (rafId) cancelAnimationFrame(rafId);
rafId = requestAnimationFrame(loop);
}
function stopGame() {
running = false;
if (rafId) cancelAnimationFrame(rafId);
rafId = null;
}
function saveKey() { return (window.activePrefix && window.activePrefix() || 'xy-home-v2') + ':pong-saved'; }
let paused = false;
function canSave(s) {
return s && s.status !== 'ended' && (s.playerScore + s.opponentScore > 0 || s.status === 'rally' || s.status === 'scored');
}
function saveGame() {
try {
if (!canSave(state)) { localStorage.removeItem(saveKey()); return; }
const s = state;
const clone = JSON.parse(JSON.stringify(s));
clone.countdownAt = 0; clone.scorePauseUntil = 0;
clone.opponent.aiNextAt = 0; clone.opponent.reactUntil = 0;
clone._cdLen = null;
localStorage.setItem(saveKey(), JSON.stringify(clone));
} catch (e) {}
}
function loadSaved() {
try {
const raw = localStorage.getItem(saveKey());
if (!raw) return null;
const s = JSON.parse(raw);
if (!s || s.status === 'ended') return null;
return s;
} catch (e) { return null; }
}
function clearSaved() { try { localStorage.removeItem(saveKey()); } catch (e) {} }
function resumeGame() {
const s = loadSaved();
if (!s) return false;
s.status = 'rally';
s.countdownAt = 0; s.scorePauseUntil = 0;
s.opponent.aiNextAt = 0; s.opponent.reactUntil = 0;
s.params = DIFFS[s.diff] || DIFFS.easy;
state = s;
hideOverlay();
fitCanvas();
paused = false;
if (pauseBtn) pauseBtn.textContent = '⏸';
running = true;
lastTs = 0; acc = 0;
if (rafId) cancelAnimationFrame(rafId);
rafId = requestAnimationFrame(loop);
return true;
}
function togglePause() {
if (!state || state.status === 'ended') return;
paused = !paused;
if (paused) {
running = false;
if (rafId) cancelAnimationFrame(rafId);
rafId = null;
if (pauseBtn) pauseBtn.textContent = '▶';
if (hintEl) hintEl.textContent = '已暂停';
} else {
running = true;
lastTs = 0; acc = 0;
if (rafId) cancelAnimationFrame(rafId);
rafId = requestAnimationFrame(loop);
if (pauseBtn) pauseBtn.textContent = '⏸';
}
}
let isFs = false;
function toggleFs() {
isFs = !isFs;
if (panel) panel.classList.toggle('pong-fs', isFs);
if (fsBtn) fsBtn.textContent = isFs ? '⤢' : '⛶';
setTimeout(() => { if (panel && !panel.hidden) fitCanvas(); }, 60);
}
function inputY(clientY) {
if (!state || state.status === 'ended') return;
const rect = canvas.getBoundingClientRect();
const y = (clientY - rect.top) / rect.height * H;
const pH = playerH(state);
state.player.targetY = Math.max(0, Math.min(H - pH, y - pH / 2));
}
let touching = false;
canvas.addEventListener('touchstart', (e) => {
if (!running) return;
touching = true;
const t = e.touches[0];
if (t) inputY(t.clientY);
e.preventDefault();
}, { passive: false });
canvas.addEventListener('touchmove', (e) => {
if (!running || !touching) return;
const t = e.touches[0];
if (t) inputY(t.clientY);
e.preventDefault();
}, { passive: false });
canvas.addEventListener('touchend', () => { touching = false; });
canvas.addEventListener('mousedown', (e) => { if (running) { touching = true; inputY(e.clientY); } });
canvas.addEventListener('mousemove', (e) => { if (running && touching) inputY(e.clientY); });
window.addEventListener('mouseup', () => { touching = false; });
const keys = {};
document.addEventListener('keydown', (e) => {
if (!running || !panel || panel.hidden) return;
const k = e.key.toLowerCase();
if (k === 'arrowup' || k === 'w' || k === 'arrowdown' || k === 's') {
keys[k] = true;
e.preventDefault();
}
});
document.addEventListener('keyup', (e) => {
const k = e.key.toLowerCase();
if (keys[k]) keys[k] = false;
});
window.addEventListener('blur', () => { Object.keys(keys).forEach((k) => { keys[k] = false; }); });
function applyKeys() {
if (!running || !state) return;
let dy = 0;
if (keys['arrowup'] || keys['w']) dy -= PLAYER_MAX_SPEED;
if (keys['arrowdown'] || keys['s']) dy += PLAYER_MAX_SPEED;
if (dy !== 0) {
const pH = playerH(state);
state.player.targetY = Math.max(0, Math.min(H - pH, state.player.targetY + dy));
}
}
function updateWinTip() {
if (!winTipEl) return;
const d = (diffSel && diffSel.value) || 'easy';
const ws = (DIFFS[d] || DIFFS.easy).winScore;
winTipEl.textContent = '先得 ' + ws + ' 分获胜';
}
if (diffSel) {
diffSel.addEventListener('change', () => {
updateWinTip();
if (state && state.status === 'countdown') {
startGame(diffSel.value);
} else if (state && (state.status === 'rally' || state.status === 'scored') && hintEl) {
hintEl.textContent = '难度下一局生效';
}
});
}
if (soundBtn) {
soundBtn.addEventListener('click', () => {
soundOn = !soundOn;
soundBtn.textContent = soundOn ? '🔊' : '🔇';
soundBtn.classList.toggle('pong-sound-off', !soundOn);
});
}
if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closePongPanel(); });
if (overlayBtnEl) overlayBtnEl.addEventListener('click', (e) => {
e.stopPropagation();
const diff = (diffSel && diffSel.value) || 'easy';
startGame(diff);
});
if (pauseBtn) pauseBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePause(); });
if (fsBtn) fsBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleFs(); });
if (overlayBtn2El) overlayBtn2El.addEventListener('click', (e) => {
e.stopPropagation();
resumeGame();
});
window.openPongPanel = function () {
if (!panel) return;
if (partnerNameEl) {
try {
const s = window.activeStore && window.activeStore();
partnerNameEl.textContent = (s && (s.get('lbl-partner') || s.get('cs-lbl-partner'))) || (window.taWord ? window.taWord() : 'TA');
} catch (e) { partnerNameEl.textContent = window.taWord ? window.taWord() : 'TA'; }
}
if (isFs) toggleFs();   // 防上次全屏残留
panel.hidden = false;
lastFitGeo = '';   // #784 打开必重铺（原实现每次 fitCanvas 都重建位图＝顺带清台，幂等闸门后显式保留该语义）
fitCanvas();
paused = false;
if (pauseBtn) pauseBtn.textContent = '⏸';
updateWinTip();   // 按当前难度更新获胜分提示
if (canSave(state)) {
state.status = 'rally';
state.opponent.aiNextAt = 0; state.opponent.reactUntil = 0;
hideOverlay();
running = true; lastTs = 0; acc = 0;
if (rafId) cancelAnimationFrame(rafId);
rafId = requestAnimationFrame(loop);
return;
}
const saved = loadSaved();
if (saved) {
showOverlay('双人 Pong', '<div class="pong-start-tip">有未完成的对局<br>你 ' + saved.playerScore + ' : ' + saved.opponentScore + ' TA</div><div class="pong-start-ctrl">手机：按住画面上下拖动<br>电脑：↑↓ 或 W S</div>', '重新开始');
if (overlayBtn2El) overlayBtn2El.hidden = false;
} else {
const curDiff = (diffSel && diffSel.value) || 'easy';
const ws = (DIFFS[curDiff] || DIFFS.easy).winScore;
showOverlay('双人 Pong', '<div class="pong-start-tip">你控制右侧挡板<br>先得 ' + ws + ' 分获胜</div><div class="pong-start-ctrl">手机：按住画面上下拖动<br>电脑：↑↓ 或 W S</div>', '开始');
if (overlayBtn2El) overlayBtn2El.hidden = true;
}
stopGame();
};
window.closePongPanel = function () {
if (canSave(state)) saveGame();   // 保存进行中的对局
stopGame();
if (isFs) toggleFs();
if (panel) panel.hidden = true;
};
document.addEventListener('contact-switched', () => { try { closePongPanel(); } catch (e) {} });
document.addEventListener('visibilitychange', () => {
if (document.hidden && running && state && state.status !== 'ended') { saveGame(); togglePause(); }
});
let refitSettle = 0;
function onViewportChange() {
clearTimeout(refitSettle);
refitSettle = setTimeout(function () { if (panel && !panel.hidden) fitCanvas(); }, 280);
}
window.addEventListener('resize', onViewportChange);
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("pong.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("pong.js"); try { console.error("[JS] pong.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[pong.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/snake-game.js ===== */
(function () { try {
(function () {
'use strict';
let GW = 15, GH = 15;
const FS_CELL = 21;                  // 全屏地图目标格子尺寸（逻辑 px）——偏小让地图更大
const INIT_LEN = 3;
const FOOD_TARGET = 2;               // 默认同屏食物数（可在头部选择器调 2/4/6/8）
function prefix() { return (window.activePrefix && window.activePrefix()) || 'xy-home-v2'; }
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function keyScore() { return prefix() + ':snake-score'; }
function keySaved() { return prefix() + ':snake-saved'; }
function keyBest() { return prefix() + ':snake-best'; }
function keyMode() { return prefix() + ':snake-mode'; }
function keyFoodN() { return prefix() + ':snake-foodn'; }
const DIFFS = {
easy:   { ticks: [200, 180, 160, 140] },
normal: { ticks: [150, 130, 115, 100] },
hard:   { ticks: [105, 90, 80, 70] }
};
const MODES = {
duo:  { label: '我 vs TA' },
pvp:  { label: '双人对战' },
coop: { label: '双人组队' }
};
const BEHAVIORS = {
randomTurn:    { prob: 0.08, cd: 6000 },
changeTarget:  { prob: 0.06, cd: 7000 },
contestFood:   { prob: 0.20, cd: 5000 },
giveUpContest: { prob: 0.10, cd: 5000 },
chasePlayer:   { prob: 0.05, cd: 8000 },
avoidPlayer:   { prob: 0.12, cd: 5000 },
speedUp:       { prob: 0.03, cd: 10000 },
pause:         { prob: 0.02, cd: 12000 },
detour:        { prob: 0.07, cd: 7000 }
};
let panel, canvas, ctx, scoreEl, hintEl, startBtn, restartBtn, resumeBtn, resultEl, dpadEl, diffSel, modeSel, foodSel, pauseBtn, fsBtn, wallBtn, safeBtn, bestEl;
let state = null;
let behavior = null;
let countdownTimer = null;
let rafId = null;
let lastFrameTime = 0, acc = 0;
let prevPlayerBody = null, prevOppBody = null;
let touchBase = null, lastTouchDir = null, lockAxis = null;
let audioCtx = null;
let paused = false;
let isFs = false;
let pauseAt = 0;
let cssW = 360, cssH = 360, dpr = 1;   // 画布 CSS 尺寸（全屏由 setupCanvas 按剩余空间计算）
let lastFitBox = null, refitSettle = 0;   // #774 视口抖动闸门：上次铺设照着的可用盒 / 落定定时器
let particles = [], floaters = [], renderLastTime = 0;
let touchTracks = {};
function gW() { return (state && state.gw) || GW; }
function gH() { return (state && state.gh) || GH; }
function curMode() { return (state && state.mode) || (modeSel && modeSel.value) || 'duo'; }
function nextMode() { return (modeSel && MODES[modeSel.value]) ? modeSel.value : 'duo'; }
function nextFoodN() { return foodSel ? (parseInt(foodSel.value, 10) || FOOD_TARGET) : FOOD_TARGET; }
function foodTargetN() { return (state && state.foodTarget) || FOOD_TARGET; }
function activeSnakes() {
if (!state) return [];
const a = [state.player];
if (state.p2) a.push(state.p2);
a.push(state.opp);
return a;
}
function humanSnakes() { return activeSnakes().filter(function (s) { return s.ctrl !== 'ai'; }); }
function snakeSkin(s) {
if (s === state.player) return ['#34c759', '#28a745'];
if (s.ctrl === 'p2') return ['#ff9f0a', '#e08600'];
return ['#5ac8fa', '#3a9fd6'];
}
function snakeLabel(s) {
if (s === state.player) return 'P1';
if (s.ctrl === 'p2') return 'P2';
return (window.taFit ? window.taFit('TA') : 'TA');
}
function themeDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
function vib(pattern) { try { if (navigator.vibrate) navigator.vibrate(pattern); } catch (e) {} }
function $(id) { return document.getElementById(id); }
function beep(freq, dur) {
try {
if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
if (audioCtx.state === 'suspended' && audioCtx.resume) audioCtx.resume().catch(function () {});
const o = audioCtx.createOscillator(), g = audioCtx.createGain();
o.frequency.value = freq; o.type = 'square'; g.gain.value = 0.14;   // v3.15.x：0.04→0.14，边听音乐边玩时音效清晰
o.connect(g); g.connect(audioCtx.destination);
o.start();
g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
o.stop(audioCtx.currentTime + dur);
} catch (e) {}
}
const SFX = {
eat: function () { beep(880, 0.07); },
hit: function () { beep(180, 0.18); },
win: function () { beep(660, 0.12); setTimeout(function () { beep(880, 0.14); }, 130); }
};
function readScore() { const raw = lsGet(keyScore()) || lsGet('xy-home-v2:snake-score'); try { return JSON.parse(raw || '{"w":0,"l":0,"d":0}'); } catch (e) { return { w: 0, l: 0, d: 0 }; } }
function writeScore(s) { try { localStorage.setItem(keyScore(), JSON.stringify(s)); } catch (e) {} }
function renderScore() {
if (!scoreEl) return;
const s = readScore();
scoreEl.textContent = '胜 ' + s.w + ' · 负 ' + s.l + ' · 平 ' + s.d;
}
function readBest() { const raw = lsGet(keyBest()) || lsGet('xy-home-v2:snake-best'); try { return JSON.parse(raw || '{}'); } catch (e) { return {}; } }
function writeBest(b) { try { localStorage.setItem(keyBest(), JSON.stringify(b)); } catch (e) {} }
function renderBest() {
if (!bestEl) return;
const b = readBest();
const diff = (state && state.diff) || (diffSel && diffSel.value) || 'normal';
const cur = b[diff];
if (!cur) { bestEl.hidden = true; return; }
bestEl.textContent = '🏆 ' + (diff === 'easy' ? '慢' : diff === 'hard' ? '快' : '普通') + '档：最高 ' + cur.score + ' 分 · 最长 ' + cur.len;
bestEl.hidden = false;
}
function updateBest(result) {
try {
const b = readBest();
const diff = state.diff || 'normal';
const cur = b[diff] || { score: 0, len: 0 };
const ps = Math.floor(state.player.score) + (state.mode === 'coop' && state.p2 ? Math.floor(state.p2.score) : 0);
const pl = state.player.body.length;
let changed = false;
if (result === 'win' && ps > cur.score) { cur.score = ps; changed = true; }
if (pl > cur.len) { cur.len = pl; changed = true; }
if (changed) { b[diff] = cur; writeBest(b); }
} catch (e) {}
}
function toggleFlag(name) {
if (!state) return;
if (!state.flags) state.flags = { wall: false, safe: false };
state.flags[name] = !state.flags[name];
const btn = name === 'wall' ? wallBtn : safeBtn;
if (btn) btn.classList.toggle('on', state.flags[name]);
if (name === 'wall' && hintEl && state.status === 'idle') hintEl.textContent = state.flags.wall ? '穿墙已开 · 点开始' : '点开始 · 滑动控制方向';
if (name === 'safe' && hintEl && state.status === 'idle') hintEl.textContent = state.flags.safe ? '安全模式 · 点开始' : '点开始 · 滑动控制方向';
}
function scrollAvail() {
const sc = panel.querySelector('.poke-card-scroll');
let availW = (sc && sc.clientWidth) || window.innerWidth || 360;
let availH = (sc && sc.clientHeight) || window.innerHeight || 360;
if (sc && sc.clientHeight > 0) {
const st = getComputedStyle(sc);
let n = 0;   // 参与布局的兄弟块数；n 块 + 画布共 n+1 项，之间有 n 个 gap
sc.querySelectorAll('.snake-score,.snake-best,.snake-hint,.snake-result:not([hidden]),.snake-controls,.snake-dpad').forEach(function (el) {
if (el.hidden || !el.offsetHeight) return;   // display:none / hidden 的块不占空间也没有 gap
const cs = getComputedStyle(el);
availH -= el.offsetHeight + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0);
n++;
});
availH -= (parseFloat(st.rowGap) || 0) * n;
availH -= (parseFloat(st.paddingTop) || 0) + (parseFloat(st.paddingBottom) || 0);
availW -= (parseFloat(st.paddingLeft) || 0) + (parseFloat(st.paddingRight) || 0);
}
return { w: Math.max(120, availW), h: Math.max(90, availH) };
}
function applyCell(cell, minCell) {
const sc = panel.querySelector('.poke-card-scroll');
for (let i = 0; i < 4; i++) {
cell = Math.max(minCell, cell);
cssW = Math.round(cell * gW()); cssH = Math.round(cell * gH());
const bw = Math.round(cssW * dpr), bh = Math.round(cssH * dpr);
if (canvas.style.width !== cssW + 'px') canvas.style.width = cssW + 'px';
if (canvas.style.height !== cssH + 'px') canvas.style.height = cssH + 'px';
if (canvas.width !== bw) canvas.width = bw;
if (canvas.height !== bh) canvas.height = bh;
if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
if (!sc || !sc.clientHeight) break;          // 面板未布局（隐藏）时量不到，下次打开/resize 会重算
const over = sc.scrollHeight - sc.clientHeight;
if (over <= 0 || cell <= minCell) break;
cell -= over / gH();
}
if (sc && sc.clientHeight) lastFitBox = scrollAvail();   // 记下这次是照着哪个可用盒铺的
}
function fitCanvasBox() {
if (!canvas || !isFs || !ctx) return;
const av = scrollAvail();
applyCell(Math.min(av.w / gW(), av.h / gH()), 9);
}
function fitNonFsCanvas() {
GW = 15; GH = 15;                // 半框固定 15×15 基准
const av = scrollAvail();
applyCell(Math.min(360, Math.max(160, Math.min(av.w, av.h))) / 15, 6);
}
function refitNonFs() {
if (!canvas || !panel || panel.hidden || isFs) return;
fitNonFsCanvas();
if (ctx) render(0);
}
function refitAll() {
refitNonFs();                 // 非全屏：内部已 render
if (!isFs) return;
fitCanvasBox();
render(0);                    // applyCell 改位图尺寸会清空画布
}
function onViewportChange() {
clearTimeout(refitSettle);
refitSettle = setTimeout(function () {
if (!panel || panel.hidden || !canvas) return;
const av = scrollAvail();
if (lastFitBox && Math.abs(av.w - lastFitBox.w) < 2 && Math.abs(av.h - lastFitBox.h) < 2) return;
refitAll();
}, 280);
}
function setupCanvas() {
if (!canvas) return;
dpr = Math.min(window.devicePixelRatio || 1, 2);
ctx = canvas.getContext('2d');   // 幂等，供 applyCell 重设 transform
if (isFs) {
if (!state || state.status === 'idle' || state.status === 'over') {
const av0 = scrollAvail();
GW = Math.max(12, Math.min(34, Math.floor(av0.w / FS_CELL)));
GH = Math.max(12, Math.min(46, Math.floor(av0.h / FS_CELL)));
}
fitCanvasBox();
} else {
fitNonFsCanvas();
}
}
function initEls() {
panel = $('chat-snake-panel');
if (!panel) return;
canvas = $('snake-canvas');
setupCanvas();
scoreEl = $('snake-score');
hintEl = $('snake-hint');
startBtn = $('snake-start');
restartBtn = $('snake-restart');
resumeBtn = $('snake-resume');
resultEl = $('snake-result');
dpadEl = $('snake-dpad');
diffSel = $('snake-diff');
modeSel = $('snake-mode');
foodSel = $('snake-food');
pauseBtn = $('snake-pause');
fsBtn = $('snake-fs');
wallBtn = $('snake-wall');
safeBtn = $('snake-safe');
bestEl = $('snake-best');
if (startBtn) startBtn.addEventListener('click', function (e) { e.stopPropagation(); startGame(diffSel ? diffSel.value : 'normal'); });
if (restartBtn) restartBtn.addEventListener('click', function (e) { e.stopPropagation(); startGame(diffSel ? diffSel.value : 'normal'); });
if (resumeBtn) resumeBtn.addEventListener('click', function (e) { e.stopPropagation(); resumeGame(); });
if (pauseBtn) pauseBtn.addEventListener('click', function (e) { e.stopPropagation(); togglePause(); });
if (fsBtn) fsBtn.addEventListener('click', function (e) { e.stopPropagation(); toggleFs(); });
if (wallBtn) wallBtn.addEventListener('click', function (e) { e.stopPropagation(); toggleFlag('wall'); });
if (safeBtn) safeBtn.addEventListener('click', function (e) { e.stopPropagation(); toggleFlag('safe'); });
if (modeSel) modeSel.addEventListener('change', function (e) {
e.stopPropagation();
try { localStorage.setItem(keyMode(), modeSel.value); } catch (er) {}
if (state && (state.status === 'idle' || state.status === 'over')) {
const keepDiff = state.diff;
state = null;
resetToIdle(keepDiff);
}
if (hintEl && state && state.status === 'idle') hintEl.textContent = modeHint();
});
if (foodSel) foodSel.addEventListener('change', function (e) {
e.stopPropagation();
try { localStorage.setItem(keyFoodN(), foodSel.value); } catch (er) {}
if (state) { state.foodTarget = parseInt(foodSel.value, 10) || FOOD_TARGET; if (state.status !== 'playing') maintainFood(); }
});
const closeBtn = $('chat-snake-close');
if (closeBtn) closeBtn.addEventListener('click', function (e) { e.stopPropagation(); closeSnakePanel(); });
setupInput();
document.addEventListener('contact-switched', function () { try { closeSnakePanel(); state = null; behavior = null; } catch (e) {} });
window.addEventListener('resize', function () {
if (!panel || panel.hidden) return;
onViewportChange();
});
document.addEventListener('visibilitychange', function () {
if (document.hidden && state && state.status === 'playing') { saveGame(); togglePause(); }
});
}
function modeHint() {
const m = curMode();
if (m === 'pvp') return '点开始 · P1 左半屏/方向键 · P2 右半屏/WASD';
if (m === 'coop') return '点开始 · 组队对抗 TA · P2 用 WASD/右半屏';
return '点开始 · 滑动控制方向';
}
function setupInput() {
if (!canvas) return;
const TH = 12; // 转向触发阈值(px)
function zoneOf(t) {
if (curMode() === 'duo') return 'p1';
const r = canvas.getBoundingClientRect();
return (t.clientX - r.left) < r.width / 2 ? 'p1' : 'p2';
}
canvas.addEventListener('touchstart', function (e) {
for (let i = 0; i < e.changedTouches.length; i++) {
const t = e.changedTouches[i];
touchTracks[t.identifier] = { zone: zoneOf(t), base: { x: t.clientX, y: t.clientY }, lastDir: null, lockAxis: null };
}
const t0 = e.touches[0];
touchBase = { x: t0.clientX, y: t0.clientY };
lastTouchDir = null;
lockAxis = null;
}, { passive: true });
function trackMove(tr, cx, cy) {
const dx = cx - tr.base.x, dy = cy - tr.base.y;
const adx = Math.abs(dx), ady = Math.abs(dy);
if (adx < TH && ady < TH) return;
let dir = null;
let lockAxis = tr.lockAxis;
if (lockAxis === 'h') {
if (ady >= TH && ady > adx * 1.5) { lockAxis = 'v'; dir = dy > 0 ? 'd' : 'u'; }
else if (adx >= TH) dir = dx > 0 ? 'r' : 'l';
} else if (lockAxis === 'v') {
if (adx >= TH && adx > ady * 1.5) { lockAxis = 'h'; dir = dx > 0 ? 'r' : 'l'; }
else if (ady >= TH) dir = dy > 0 ? 'd' : 'u';
} else {
lockAxis = adx > ady ? 'h' : 'v';
if (lockAxis === 'h') { if (adx >= TH) dir = dx > 0 ? 'r' : 'l'; }
else { if (ady >= TH) dir = dy > 0 ? 'd' : 'u'; }
}
tr.lockAxis = lockAxis;
if (!dir) return;
tr.base = { x: cx, y: cy };
if (dir === tr.lastDir) return;
if (dir === 'u') (tr.zone === 'p2' ? setP2Dir : setPlayerDir)(0, -1);
else if (dir === 'd') (tr.zone === 'p2' ? setP2Dir : setPlayerDir)(0, 1);
else if (dir === 'l') (tr.zone === 'p2' ? setP2Dir : setPlayerDir)(-1, 0);
else (tr.zone === 'p2' ? setP2Dir : setPlayerDir)(1, 0);
tr.lastDir = dir;
touchBase = { x: cx, y: cy };
lastTouchDir = dir;
}
canvas.addEventListener('touchmove', function (e) {
if (!e.changedTouches) return;
for (let i = 0; i < e.changedTouches.length; i++) {
const t = e.changedTouches[i];
const tr = touchTracks[t.identifier];
if (tr) trackMove(tr, t.clientX, t.clientY);
}
}, { passive: true });
function trackEnd(e) {
for (let i = 0; i < e.changedTouches.length; i++) delete touchTracks[e.changedTouches[i].identifier];
if (!e.touches || !e.touches.length) { touchBase = null; lastTouchDir = null; lockAxis = null; }
}
canvas.addEventListener('touchend', trackEnd, { passive: true });
canvas.addEventListener('touchcancel', trackEnd, { passive: true });
if (dpadEl) {
const dpPress = function (e) {
const btn = e.target.closest('[data-dir]');
if (!btn) return;
e.stopPropagation();
const d = btn.dataset.dir;
if (d === 'up') setPlayerDir(0, -1);
else if (d === 'down') setPlayerDir(0, 1);
else if (d === 'left') setPlayerDir(-1, 0);
else if (d === 'right') setPlayerDir(1, 0);
};
dpadEl.addEventListener('pointerdown', function (e) {
if (e.pointerType === 'mouse') return;   // 鼠标走 click，避免双触发
dpPress(e);
});
dpadEl.addEventListener('click', dpPress);
}
document.addEventListener('keydown', function (e) {
if (!panel || panel.hidden) return;
if (!state || state.status !== 'playing') return;
const k = e.key.toLowerCase();
const m = curMode();
let used = true;
if (k === 'arrowup' || (m === 'duo' && k === 'w')) setPlayerDir(0, -1);
else if (k === 'arrowdown' || (m === 'duo' && k === 's')) setPlayerDir(0, 1);
else if (k === 'arrowleft' || (m === 'duo' && k === 'a')) setPlayerDir(-1, 0);
else if (k === 'arrowright' || (m === 'duo' && k === 'd')) setPlayerDir(1, 0);
else if (m !== 'duo' && k === 'w') setP2Dir(0, -1);
else if (m !== 'duo' && k === 's') setP2Dir(0, 1);
else if (m !== 'duo' && k === 'a') setP2Dir(-1, 0);
else if (m !== 'duo' && k === 'd') setP2Dir(1, 0);
else used = false;
if (used) e.preventDefault();
});
}
function setSnakeDir(p, x, y) {
if (!p || !p.alive) return;
const last = p.nextDir2 || p.nextDir || p.dir;
if (x === -last.x && y === -last.y) return;      // 相对「队尾方向」禁止 180° 回头
if (last.x === x && last.y === y) return;        // 与队尾同向不重复入队
if (!p.nextDir || (p.nextDir.x === p.dir.x && p.nextDir.y === p.dir.y && !p.nextDir2)) p.nextDir = { x: x, y: y };
else if (!p.nextDir2) p.nextDir2 = { x: x, y: y };
else { p.nextDir = p.nextDir2; p.nextDir2 = { x: x, y: y }; }
vib(8);
}
function setPlayerDir(x, y) {
if (!state || state.status !== 'playing') return;
setSnakeDir(state.player, x, y);
}
function setP2Dir(x, y) {
if (!state || state.status !== 'playing') return;
if (state.opp && state.opp.ctrl === 'p2') setSnakeDir(state.opp, x, y);
else if (state.p2) setSnakeDir(state.p2, x, y);
}
function mkSnake(body, dir, ctrl) {
return { body: body, dir: dir, nextDir: { x: dir.x, y: dir.y }, nextDir2: null, alive: true, score: 0, foodCount: 0, ctrl: ctrl, eatT: 0, _prev: null };
}
function newGame(diff) {
const mode = nextMode();
const py = Math.floor(GH / 2);
const prevFlags = state && state.flags || { wall: false, safe: false };
const playerBody = [];
for (let i = 0; i < INIT_LEN; i++) playerBody.push({ x: 4 - i, y: py });
state = {
diff: diff || 'normal',
mode: mode,
gw: GW, gh: GH,
foodTarget: nextFoodN(),
player: mkSnake(playerBody, { x: 1, y: 0 }, 'p1'),
p2: null,
opp: null,
foods: [],
status: 'idle',
startTime: 0,
elapsed: 0,
flags: { wall: prevFlags.wall, safe: prevFlags.safe }
};
if (mode === 'coop') {
const oppBody = [];
for (let i = 0; i < INIT_LEN; i++) oppBody.push({ x: Math.floor(GW / 2), y: 3 - i });
state.opp = mkSnake(oppBody, { x: 0, y: 1 }, 'ai');
const p2Body = [];
for (let i = 0; i < INIT_LEN; i++) p2Body.push({ x: (GW - 5) + i, y: Math.min(GH - 2, py + 2) });
state.p2 = mkSnake(p2Body, { x: -1, y: 0 }, 'p2');
} else if (mode === 'pvp') {
const oppBody = [];
for (let i = 0; i < INIT_LEN; i++) oppBody.push({ x: (GW - 5) + i, y: Math.min(GH - 2, py + 2) });
state.opp = mkSnake(oppBody, { x: -1, y: 0 }, 'p2');
} else {
const oppBody = [];
for (let i = 0; i < INIT_LEN; i++) oppBody.push({ x: (GW - 5) + i, y: py });
state.opp = mkSnake(oppBody, { x: -1, y: 0 }, mode === 'pvp' ? 'p2' : 'ai');
}
if (wallBtn) wallBtn.classList.toggle('on', state.flags.wall);
if (safeBtn) safeBtn.classList.toggle('on', state.flags.safe);
behavior = { current: null, until: 0, stepLeft: 0, cooldowns: {}, targetFood: null, speedUp: false, speedUpUntil: 0 };
particles = []; floaters = [];
if (canvas) canvas.classList.remove('snk-die', 'snk-die-red');   // 清上一局死亡反馈
maintainFood();
}
function startGame(diff) {
if (!panel || panel.hidden) return;
stopLoop();
paused = false;
if (pauseBtn) pauseBtn.textContent = '⏸';
if (startBtn) { startBtn.hidden = true; startBtn.textContent = '开始'; }
if (restartBtn) restartBtn.hidden = true;
if (resumeBtn) resumeBtn.hidden = true;
if (resultEl) { resultEl.hidden = true; resultEl.innerHTML = ''; }
newGame(diff);
refitAll();     // 结算块/开始按钮收起后腾出的空间收归画布（不改格数）
let n = 3;
state.status = 'countdown';
const countdownStep = function () {
if (!state || state.status !== 'countdown') return;
if (n > 0) {
if (hintEl) hintEl.textContent = '准备 · ' + n;
n--;
countdownTimer = setTimeout(countdownStep, 700);
} else {
if (hintEl) hintEl.textContent = curMode() === 'duo' ? '滑动 / 方向键控制 · 别撞墙' : modeHint();
state.status = 'playing';
state.startTime = Date.now();
startFrame();
}
};
countdownStep();
}
function startFrame() {
stopFrame();
lastFrameTime = 0;
acc = 0;
snapshotPrev();
rafId = requestAnimationFrame(frame);
}
function stopFrame() {
if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
}
function cloneBody(b) {
const out = [];
for (let i = 0; i < b.length; i++) out.push({ x: b[i].x, y: b[i].y });
return out;
}
function snapshotPrev() {
if (!state) return;
activeSnakes().forEach(function (s) { s._prev = cloneBody(s.body); });
prevPlayerBody = state.player._prev;
prevOppBody = state.opp._prev;
}
function frame(now) {
if (!state || state.status !== 'playing') { rafId = null; return; }
if (!lastFrameTime) lastFrameTime = now;
const dt = Math.min(now - lastFrameTime, 250);
lastFrameTime = now;
acc += dt;
const ti = currentTickInterval();
let guard = 3;
while (acc >= ti && guard > 0) {
acc -= ti;
snapshotPrev();
step();
guard--;
if (state.status !== 'playing') break;
}
if (state.status === 'playing') {
const curTi = currentTickInterval();
const alpha = Math.min(1, acc / curTi);
render(alpha);
rafId = requestAnimationFrame(frame);
} else {
rafId = null;
}
}
function currentTickInterval() {
const t = state.elapsed;
const ticks = (DIFFS[state.diff || 'normal'] || DIFFS.normal).ticks;
let base;
if (t < 30000) base = ticks[0];
else if (t < 60000) base = ticks[1];
else if (t < 90000) base = ticks[2];
else base = ticks[3];
if (behavior && behavior.speedUp) base = Math.max(60, base - 35);
return base;
}
function spawnParticles(pos, color) {
for (let i = 0; i < 8; i++) {
const a = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
const sp = 0.03 + Math.random() * 0.03;
particles.push({ x: pos.x + 0.5, y: pos.y + 0.5, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 380, maxLife: 380, color: color });
}
floaters.push({ x: pos.x + 0.5, y: pos.y + 0.3, text: '+10', life: 700, maxLife: 700 });
}
function step() {
if (!state || state.status !== 'playing') return;
state.elapsed = Date.now() - state.startTime;
const snakes = activeSnakes();
snakes.forEach(function (s) {
if (s.ctrl === 'ai') aiDecide(s);   // 与旧双蛇版同序：先决策后应用（决策当 tick 生效，晚一步会撞上人类蛇刚占住的格子）
applyDir(s);
});
const moves = resolveCollisions();
moves.forEach(function (m) {
const s = m.s;
if (!m.die) {
s.body.unshift(m.n);
if (m.eat) {
eatFood(m.n); s.score += 10; s.foodCount++; s.eatT = performance.now();
spawnParticles(m.n, snakeSkin(s)[0]);
if (s === state.player) { SFX.eat(); vib(12); }
else if (s.ctrl === 'p2') { SFX.eat(); }
} else s.body.pop();
} else {
s.alive = false;
if (s === state.player) { SFX.hit(); vib([20, 40, 20]); }
}
});
const ti = currentTickInterval();
moves.forEach(function (m) { if (!m.die) m.s.score += ti / 1000; });
checkEnd();
}
function applyDir(snake) {
const q = snake.nextDir;
if (q) { snake.nextDir = snake.nextDir2 || null; snake.nextDir2 = null; }
if (q && (q.x !== -snake.dir.x || q.y !== -snake.dir.y)) snake.dir = q;
}
function bodySet(body, dropTail) {
const s = {};
const end = dropTail ? body.length - 1 : body.length;
for (let i = 0; i < end; i++) s[body[i].x + ',' + body[i].y] = true;
return s;
}
function resolveCollisions() {
const snakes = activeSnakes();
const wall = state.flags && state.flags.wall;
const safe = state.flags && state.flags.safe;
const moves = snakes.map(function (s) {
const h = s.body[0];
let n = { x: h.x + s.dir.x, y: h.y + s.dir.y };
if (wall) { n.x = (n.x + gW()) % gW(); n.y = (n.y + gH()) % gH(); }
const eat = state.foods.some(function (f) { return f.x === n.x && f.y === n.y; });
return { s: s, n: n, eat: eat, die: false };
});
const selfSets = moves.map(function (m) { return bodySet(m.s.body, !m.eat); });
if (!wall) {
moves.forEach(function (m) {
if (m.n.x < 0 || m.n.x >= gW() || m.n.y < 0 || m.n.y >= gH()) m.die = true;
});
}
for (let i = 0; i < moves.length; i++) {
if (!moves[i].die && !safe && selfSets[i][moves[i].n.x + ',' + moves[i].n.y]) moves[i].die = true; // 碰自己身（安全模式跳过）
for (let j = 0; j < moves.length; j++) {
if (i === j) continue;
if (moves[i].n.x === moves[j].n.x && moves[i].n.y === moves[j].n.y) { moves[i].die = true; moves[j].die = true; } // 头对头
else if (!moves[i].die && selfSets[j][moves[i].n.x + ',' + moves[i].n.y]) moves[i].die = true; // 碰对方身
}
}
return moves;
}
function spawnFood() {
const occ = {};
activeSnakes().forEach(function (s) { s.body.forEach(function (p) { occ[p.x + ',' + p.y] = true; }); });
state.foods.forEach(function (f) { occ[f.x + ',' + f.y] = true; });
const empty = [];
for (let x = 0; x < gW(); x++) for (let y = 0; y < gH(); y++) if (!occ[x + ',' + y]) empty.push({ x: x, y: y });
if (!empty.length) return null;
return empty[Math.floor(Math.random() * empty.length)];
}
function maintainFood() {
while (state.foods.length < foodTargetN()) {
const f = spawnFood();
if (!f) break;
state.foods.push(f);
}
}
function eatFood(pos) {
for (let i = state.foods.length - 1; i >= 0; i--) {
if (state.foods[i].x === pos.x && state.foods[i].y === pos.y) { state.foods.splice(i, 1); break; }
}
maintainFood();
}
function aiDecide(o) {
if (!o.alive) return;
behaviorTick();
const head = o.body[0];
const dirs = [{ x: 0, y: -1 }, { x: 0, y: 1 }, { x: -1, y: 0 }, { x: 1, y: 0 }];
const humans = humanSnakes();
const wall = state.flags && state.flags.wall;
const p1 = state.player;
const pNew = { x: p1.body[0].x + p1.dir.x, y: p1.body[0].y + p1.dir.y };
if (wall) { pNew.x = (pNew.x + gW()) % gW(); pNew.y = (pNew.y + gH()) % gH(); }
const candidates = [];
dirs.forEach(function (d) {
if (d.x === -o.dir.x && d.y === -o.dir.y) return;
let nx = head.x + d.x, ny = head.y + d.y;
if (wall) { nx = (nx + gW()) % gW(); ny = (ny + gH()) % gH(); }
else if (nx < 0 || nx >= gW() || ny < 0 || ny >= gH()) return;
const eat = state.foods.some(function (f) { return f.x === nx && f.y === ny; });
for (let i = 0; i < o.body.length - (eat ? 0 : 1); i++) if (o.body[i].x === nx && o.body[i].y === ny) return;
let blocked = false;
humans.forEach(function (h) {
const lim = h.body.length - 1;   // 人类蛇尾尖本 tick 会移走（不吃了尾也算），与旧双蛇判定一致
for (let i = 0; i < lim; i++) if (h.body[i].x === nx && h.body[i].y === ny) blocked = true;
});
if (blocked) return;
if (nx === pNew.x && ny === pNew.y) return;
candidates.push(d);
});
if (!candidates.length) { o.nextDir = { x: o.dir.x, y: o.dir.y }; return; }
const target = currentTarget();
const blocked = {};
activeSnakes().forEach(function (s) { s.body.forEach(function (p) { blocked[p.x + ',' + p.y] = true; }); });
const scored = candidates.map(function (d) { return { d: d, score: scoreDirection(d, target, head, o, blocked) }; });
scored.sort(function (a, b) { return b.score - a.score; });
let chosen;
if ((behavior.current === 'randomTurn' || behavior.current === 'detour') && scored.length >= 2) {
chosen = scored[1].d;
} else {
chosen = scored[0].d;
}
o.nextDir = chosen;
}
function scoreDirection(d, target, head, o, blocked) {
const nx = head.x + d.x, ny = head.y + d.y;
let score = 0;
if (target) {
const dist = Math.abs(nx - target.x) + Math.abs(ny - target.y);
const w = behavior.speedUp ? 4 : 2;
score += (gW() + gH() - dist) * w;
}
score += floodFillSize(nx, ny, blocked) * 0.6;
for (let i = 1; i < o.body.length; i++) {
const s = o.body[i];
const dd = Math.abs(nx - s.x) + Math.abs(ny - s.y);
if (dd <= 1) score -= 8;
}
let nearest = Infinity;
humanSnakes().forEach(function (h) {
const pd = Math.abs(nx - h.body[0].x) + Math.abs(ny - h.body[0].y);
if (pd < nearest) nearest = pd;
});
if (nearest === Infinity) return score;
if (behavior.current === 'avoidPlayer') score -= (12 - nearest) * 3;
else if (behavior.current === 'chasePlayer') score += (12 - nearest) * 2;
return score;
}
function floodFillSize(sx, sy, blocked) {
const visited = {};
const q = [[sx, sy]];
visited[sx + ',' + sy] = true;
let count = 0;
while (q.length && count < 100) {
const cur = q.shift();
count++;
const adj = [[0, -1], [0, 1], [-1, 0], [1, 0]];
for (let i = 0; i < 4; i++) {
const nx = cur[0] + adj[i][0], ny = cur[1] + adj[i][1], k = nx + ',' + ny;
if (nx < 0 || nx >= gW() || ny < 0 || ny >= gH()) continue;
if (visited[k] || blocked[k]) continue;
visited[k] = true; q.push([nx, ny]);
}
}
return count;
}
function currentTarget() {
const o = state.opp;
if (behavior.current === 'chasePlayer') return state.player.body[0];
if (behavior.current === 'pause') return null;
const foods = state.foods;
if (!foods.length) return null;
if (behavior.targetFood) {
const t = foods.find(function (f) { return f.x === behavior.targetFood.x && f.y === behavior.targetFood.y; });
if (t) return t;
}
const h = o.body[0];
let best = foods[0], bd = Infinity;
foods.forEach(function (f) { const d = Math.abs(f.x - h.x) + Math.abs(f.y - h.y); if (d < bd) { bd = d; best = f; } });
return best;
}
function behaviorTick() {
const now = state.elapsed;
if (behavior.current) {
if (behavior.stepLeft > 0) behavior.stepLeft--;
else if (behavior.until > 0 && now < behavior.until) { }
else clearBehavior();
}
if (behavior.speedUp && now >= behavior.speedUpUntil) behavior.speedUp = false;
if (!behavior.current) {
const names = Object.keys(BEHAVIORS);
for (let i = 0; i < names.length; i++) {
const name = names[i];
const cfg = BEHAVIORS[name];
if (now < (behavior.cooldowns[name] || 0)) continue;
if (!behaviorCondition(name)) continue;
if (Math.random() < cfg.prob) { triggerBehavior(name, now); break; }
}
}
}
function clearBehavior() { behavior.current = null; behavior.until = 0; behavior.stepLeft = 0; }
function behaviorCondition(name) {
const o = state.opp, p = state.player;
const oh = o.body[0], ph = p.body[0];
const pd = Math.abs(oh.x - ph.x) + Math.abs(oh.y - ph.y);
if (name === 'randomTurn' || name === 'detour') return true;
if (name === 'changeTarget') return state.foods.length >= 2;
if (name === 'contestFood') {
return state.foods.some(function (f) {
const od = Math.abs(f.x - oh.x) + Math.abs(f.y - oh.y);
const ppd = Math.abs(f.x - ph.x) + Math.abs(f.y - ph.y);
return od <= 5 && ppd <= 5;
});
}
if (name === 'giveUpContest') return behavior.targetFood != null;
if (name === 'chasePlayer') return pd <= 8;
if (name === 'avoidPlayer') return pd <= 4;
if (name === 'speedUp') return true;
if (name === 'pause') return true;
return false;
}
function triggerBehavior(name, now) {
behavior.current = name;
behavior.cooldowns[name] = now + BEHAVIORS[name].cd;
if (name === 'randomTurn') behavior.stepLeft = 1 + Math.floor(Math.random() * 3);
else if (name === 'detour') behavior.stepLeft = 2 + Math.floor(Math.random() * 4);
else if (name === 'avoidPlayer') behavior.stepLeft = 1 + Math.floor(Math.random() * 3);
else if (name === 'chasePlayer') behavior.until = now + 2000 + Math.floor(Math.random() * 2000);
else if (name === 'speedUp') { behavior.speedUp = true; behavior.speedUpUntil = now + 2000 + Math.floor(Math.random() * 1000); behavior.until = behavior.speedUpUntil; }
else if (name === 'pause') behavior.until = now + 500 + Math.floor(Math.random() * 500);
else if (name === 'changeTarget') { behavior.until = now + 8000; switchTargetFood(); }
else if (name === 'contestFood') { behavior.until = now + 6000; setContestFood(); }
else if (name === 'giveUpContest') { behavior.targetFood = null; behavior.until = now + 200; }
}
function switchTargetFood() {
const foods = state.foods;
if (foods.length < 2) return;
const h = state.opp.body[0];
let best = null, bd = Infinity;
foods.forEach(function (f) {
if (behavior.targetFood && f.x === behavior.targetFood.x && f.y === behavior.targetFood.y) return;
const d = Math.abs(f.x - h.x) + Math.abs(f.y - h.y);
if (d < bd) { bd = d; best = f; }
});
if (best) behavior.targetFood = best;
}
function setContestFood() {
const o = state.opp, p = state.player;
const oh = o.body[0], ph = p.body[0];
let best = null, bestSum = Infinity;
state.foods.forEach(function (f) {
const od = Math.abs(f.x - oh.x) + Math.abs(f.y - oh.y);
const ppd = Math.abs(f.x - ph.x) + Math.abs(f.y - ph.y);
if (od <= 5 && ppd <= 5 && od + ppd < bestSum) { bestSum = od + ppd; best = f; }
});
if (best) behavior.targetFood = best;
}
function checkEnd() {
const anyDead = activeSnakes().some(function (s) { return !s.alive; });
if (anyDead) { endGame(); return true; }
return false;
}
function endGame() {
if (!state) return;
state.status = 'over';
stopFrame();
render(0);
clearSaved();
const mode = state.mode || 'duo';
const psFinal = Math.floor(state.player.score);
const osFinal = Math.floor(state.opp.score);
const p2Final = state.p2 ? Math.floor(state.p2.score) : 0;
const teamFinal = psFinal + (mode === 'coop' ? p2Final : 0);
const myAlive = !!state.player.alive && !(state.p2 && !state.p2.alive);   // coop：队友死=我方输
const oppAlive = !!state.opp.alive;
let result;
if (!myAlive && oppAlive) result = 'lose';
else if (myAlive && !oppAlive) result = 'win';
else if (!myAlive && !oppAlive) result = 'draw';
else result = (mode === 'coop' ? teamFinal : psFinal) > osFinal ? 'win' : (mode === 'coop' ? teamFinal : psFinal) < osFinal ? 'lose' : 'draw';
if (result === 'win') SFX.win();
const d = {
result: result,
mode: mode,
pLen: state.player.body.length,
oLen: state.opp.body.length,
pFood: state.player.foodCount,
oFood: state.opp.foodCount,
pScore: mode === 'coop' ? teamFinal : psFinal,
oScore: osFinal,
p2Score: p2Final,
time: Math.floor(state.elapsed / 1000)
};
const s = readScore();
if (result === 'win') s.w++; else if (result === 'lose') s.l++; else s.d++;
writeScore(s);
try {
if (window.arcadeMarkLuckyPlayed) window.arcadeMarkLuckyPlayed('snake');
if (result === 'win' && window.arcadeTryDrop) { const dp = window.arcadeTryDrop('snake'); if (dp) d.drop = dp; }
} catch (e) {}
updateBest(result);
renderScore();
renderBest();
try {
canvas.classList.remove('snk-die', 'snk-die-red');
void canvas.offsetWidth;
canvas.classList.add('snk-die');
if (!state.player.alive) canvas.classList.add('snk-die-red');
} catch (e) {}
if (window.sendSnakeResult) window.sendSnakeResult(d);
const _endState = state;
setTimeout(function () {
if (state !== _endState || _endState.status !== 'over') return;
showResult(d);
}, 700);
}
function showResult(d) {
if (!resultEl) return;
const icon = d.result === 'win' ? '🏆' : d.result === 'lose' ? '💔' : '🤝';
const taName = window.taFit ? window.taFit('TA') : 'TA';
let resTxt, rows;
if (d.mode === 'pvp') {
resTxt = d.result === 'win' ? 'P1 赢了' : d.result === 'lose' ? 'P2 赢了' : '平局';
rows = '<div class="snake-res-row"><span>🟢 P1</span><span>长度 ' + d.pLen + ' · 食物 ' + d.pFood + ' · ' + psOf(d) + '分</span></div>' +
'<div class="snake-res-row"><span>🟠 P2</span><span>长度 ' + d.oLen + ' · 食物 ' + d.oFood + ' · ' + d.oScore + '分</span></div>';
} else if (d.mode === 'coop') {
resTxt = d.result === 'win' ? '组队获胜' : d.result === 'lose' ? taName + ' 赢了' : '平局';
rows = '<div class="snake-res-row"><span>👥 队伍 (P1+P2)</span><span>' + psOf(d) + ' 分</span></div>' +
'<div class="snake-res-row"><span>🤖 ' + taName + '</span><span>长度 ' + d.oLen + ' · 食物 ' + d.oFood + ' · ' + d.oScore + '分</span></div>';
} else {
resTxt = d.result === 'win' ? '你赢了' : d.result === 'lose' ? (window.taFit ? window.taFit('TA 赢了') : 'TA 赢了') : '平局';
rows = '<div class="snake-res-row"><span>🐍 你</span><span>长度 ' + d.pLen + ' · 食物 ' + d.pFood + ' · ' + psOf(d) + '分</span></div>' +
'<div class="snake-res-row"><span>🤖 ' + taName + '</span><span>长度 ' + d.oLen + ' · 食物 ' + d.oFood + ' · ' + d.oScore + '分</span></div>';
}
if (d.drop) rows += '<div class="snake-res-row"><span>🎁</span><span>掉落限定摆件「' + d.drop.name + '」</span></div>';
resultEl.innerHTML = '<div class="snake-res-icon">' + icon + '</div>' +
'<div class="snake-res-title">' + resTxt + '</div>' + rows +
'<div class="snake-res-time">存活 ' + d.time + ' 秒 · 已分享到聊天 ✓</div>';
resultEl.hidden = false;
resultEl.classList.remove('snake-res-pop');
void resultEl.offsetWidth;
resultEl.classList.add('snake-res-pop');
if (restartBtn) restartBtn.hidden = false;
if (hintEl) hintEl.textContent = '再来一局？';
refitAll();     // 结算块+再来一局出现后收小画布：半框让方向键一屏可见，全屏防「再来一局」被裁到屏外
}
function psOf(d) { return d.pScore; }
let gridCv = null, gridKey = '';
function drawBackground() {
const dark = themeDark();
const key = cssW + 'x' + cssH + ':' + dpr + ':' + gW() + 'x' + gH() + ':' + (dark ? 'd' : 'l');
if (!gridCv || gridKey !== key) {
gridCv = document.createElement('canvas');
gridCv.width = Math.max(1, Math.round(cssW * dpr));
gridCv.height = Math.max(1, Math.round(cssH * dpr));
const g = gridCv.getContext('2d');
g.setTransform(dpr, 0, 0, dpr, 0, 0);
const W = cssW, H = cssH;
g.fillStyle = dark ? '#1b1b22' : '#f6f6f8';
g.fillRect(0, 0, W, H);
const cw = W / gW(), ch = H / gH();
g.strokeStyle = dark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';
g.lineWidth = 1;
for (let i = 1; i < gW(); i++) { g.beginPath(); g.moveTo(i * cw, 0); g.lineTo(i * cw, H); g.stroke(); }
for (let j = 1; j < gH(); j++) { g.beginPath(); g.moveTo(0, j * ch); g.lineTo(W, j * ch); g.stroke(); }
gridKey = key;
}
ctx.drawImage(gridCv, 0, 0, cssW, cssH);
}
function render(alpha) {
if (!ctx || !state) return;
if (alpha == null) alpha = 0;
const W = cssW, H = cssH;
const cw = W / gW(), ch = H / gH(), cs = Math.min(cw, ch);
const now = performance.now();
const dt = renderLastTime ? Math.min(50, now - renderLastTime) : 16;
renderLastTime = now;
const dark = themeDark();
drawBackground();
const pulse = 1 + 0.12 * Math.sin(now / 220);
state.foods.forEach(function (f, fi) {
const fx = f.x * cw + cw / 2, fy = f.y * ch + ch / 2;
const r = cs * 0.32 * (1 + 0.12 * Math.sin(now / 220 + fi * 1.3));
ctx.fillStyle = '#ff6b6b';
ctx.beginPath(); ctx.arc(fx, fy + r * 0.08, r, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = 'rgba(255,255,255,0.55)';
ctx.beginPath(); ctx.arc(fx - r * 0.35, fy - r * 0.3, r * 0.22, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#34c759';
ctx.beginPath();
ctx.ellipse(fx + r * 0.3, fy - r * 1.05 * pulse + r * 0.4, r * 0.34, r * 0.16, -0.6, 0, Math.PI * 2);
ctx.fill();
});
activeSnakes().forEach(function (s) {
const skin = snakeSkin(s);
drawSnake(s, alpha, skin[0], skin[1]);
});
for (let i = particles.length - 1; i >= 0; i--) {
const p = particles[i];
p.life -= dt;
if (p.life <= 0) { particles.splice(i, 1); continue; }
p.x += p.vx * dt / 16; p.y += p.vy * dt / 16;
ctx.globalAlpha = p.life / p.maxLife;
ctx.fillStyle = p.color;
ctx.beginPath();
ctx.arc(p.x * cw, p.y * ch, cs * 0.12, 0, Math.PI * 2);
ctx.fill();
}
ctx.globalAlpha = 1;
for (let i = floaters.length - 1; i >= 0; i--) {
const f = floaters[i];
f.life -= dt;
if (f.life <= 0) { floaters.splice(i, 1); continue; }
f.y -= dt / 280;
ctx.globalAlpha = Math.min(1, f.life / 300);
ctx.fillStyle = dark ? '#ff8a8a' : '#ff6b6b';
ctx.font = 'bold ' + Math.floor(cs * 0.72) + 'px sans-serif';
ctx.textAlign = 'center';
ctx.textBaseline = 'middle';
ctx.fillText(f.text, f.x * cw, f.y * ch);
}
ctx.globalAlpha = 1;
}
function drawSnake(snake, alpha, headColor, bodyColor) {
if (!snake.body.length) return;
const cw = cssW / gW(), ch = cssH / gH(), cs = Math.min(cw, ch);
const dead = !snake.alive;
const dark = themeDark();
const bodyC = bodyColor;
const headC = headColor;
const prevBody = snake._prev || null;   // 步进前快照（snapshotPrev 统一维护）
const interp = !dead && prevBody && alpha > 0 && alpha < 1;
const pts = [];
for (let i = 0; i < snake.body.length; i++) {
const s = snake.body[i];
let x = s.x, y = s.y;
if (interp && prevBody[i] && Math.abs(s.x - prevBody[i].x) <= 1 && Math.abs(s.y - prevBody[i].y) <= 1) {
x = prevBody[i].x + (s.x - prevBody[i].x) * alpha;
y = prevBody[i].y + (s.y - prevBody[i].y) * alpha;
}
pts.push({ x: x * cw + cw / 2, y: y * ch + ch / 2 });
}
if (pts.length >= 2) {
ctx.strokeStyle = bodyC;
ctx.lineWidth = cs * 0.82;
ctx.lineCap = 'round';
ctx.lineJoin = 'round';
ctx.beginPath();
ctx.moveTo(pts[1].x, pts[1].y);
for (let i = 2; i < pts.length; i++) {
const ddx = pts[i].x - pts[i - 1].x, ddy = pts[i].y - pts[i - 1].y;
if (Math.abs(ddx) > cw * 2 || Math.abs(ddy) > ch * 2) {
ctx.stroke(); ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y);
} else ctx.lineTo(pts[i].x, pts[i].y);
}
ctx.stroke();
ctx.strokeStyle = dark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.22)';
ctx.lineWidth = cs * 0.26;
ctx.beginPath();
ctx.moveTo(pts[1].x, pts[1].y - cs * 0.14);
let broken = false;
for (let i = 2; i < pts.length; i++) {
const ddx = pts[i].x - pts[i - 1].x, ddy = pts[i].y - pts[i - 1].y;
if (Math.abs(ddx) > cw * 2 || Math.abs(ddy) > ch * 2) { ctx.stroke(); ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y - cs * 0.14); broken = true; continue; }
ctx.lineTo(pts[i].x, pts[i].y - cs * 0.14);
}
ctx.stroke();
}
let hr = cs * 0.46;
if (snake.eatT) {
const k = 1 - (now0() - snake.eatT) / 200;
if (k > 0) hr *= 1 + 0.28 * k; else snake.eatT = 0;
}
ctx.fillStyle = headC;
ctx.beginPath();
ctx.arc(pts[0].x, pts[0].y, hr, 0, Math.PI * 2);
ctx.fill();
if (!dead) {
ctx.fillStyle = 'rgba(255,255,255,0.45)';
ctx.beginPath();
ctx.arc(pts[0].x - cs * 0.13, pts[0].y - cs * 0.13, cs * 0.15, 0, Math.PI * 2);
ctx.fill();
const d = snake.dir;
const px = -d.y, py = d.x;   // 垂直方向
const fwx = d.x * cs * 0.14, fwy = d.y * cs * 0.14;
for (let side = -1; side <= 1; side += 2) {
const ex = pts[0].x + px * side * cs * 0.19 + fwx;
const ey = pts[0].y + py * side * cs * 0.19 + fwy;
ctx.fillStyle = '#fff';
ctx.beginPath(); ctx.arc(ex, ey, cs * 0.13, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#151515';
ctx.beginPath(); ctx.arc(ex + fwx * 0.5, ey + fwy * 0.5, cs * 0.065, 0, Math.PI * 2); ctx.fill();
}
} else {
ctx.strokeStyle = dark ? '#888' : '#666';
ctx.lineWidth = Math.max(1, cs * 0.06);
const e = cs * 0.12;
[[-0.18, -0.18], [0.18, -0.18]].forEach(function (off) {
const ex = pts[0].x + off[0] * cs, ey = pts[0].y + off[1] * cs;
ctx.beginPath();
ctx.moveTo(ex - e, ey - e); ctx.lineTo(ex + e, ey + e);
ctx.moveTo(ex + e, ey - e); ctx.lineTo(ex - e, ey + e);
ctx.stroke();
});
}
}
function now0() { return performance.now(); }
function togglePause() {
if (!state) return;
if (state.status === 'playing') {
state.status = 'paused';
stopFrame();
pauseAt = Date.now();
if (pauseBtn) pauseBtn.textContent = '▶';
if (hintEl) hintEl.textContent = '已暂停 · 点 ▶ 继续';
render(0); // 暂停时对齐到整格位置
} else if (state.status === 'paused') {
state.status = 'playing';
state.startTime += Date.now() - pauseAt;
if (pauseBtn) pauseBtn.textContent = '⏸';
if (hintEl) hintEl.textContent = curMode() === 'duo' ? '滑动 / 方向键控制 · 别撞墙' : modeHint();
startFrame();
}
}
function toggleFs() {
isFs = !isFs;
if (panel) {
panel.classList.toggle('snake-fs', isFs);
panel.classList.remove('snake-fs-in');
if (isFs) { void panel.offsetWidth; panel.classList.add('snake-fs-in'); }
}
if (fsBtn) fsBtn.textContent = isFs ? '⤢' : '⛶';
setupCanvas();
render(0);
}
function canSave(s) { return s && s.status === 'playing'; }
function stripPrev(s) {
const c = s;   // 浅拷贝去渲染层字段（_prev 不入存档）
const out = {};
Object.keys(c).forEach(function (k) { if (k !== '_prev') out[k] = c[k]; });
return out;
}
function saveGame() {
try {
if (!canSave(state)) { localStorage.removeItem(keySaved()); return; }
const cp = Object.assign({}, state);
cp.player = stripPrev(state.player);
cp.opp = stripPrev(state.opp);
if (state.p2) cp.p2 = stripPrev(state.p2);
localStorage.setItem(keySaved(), JSON.stringify(cp));
} catch (e) {}
}
function validCoord(p, w, h) { return p && p.x >= 0 && p.x < w && p.y >= 0 && p.y < h; }
function validSnake(s, w, h) {
return s && s.body && Array.isArray(s.body) && s.body.length && s.body.every(function (p) { return validCoord(p, w, h); }) && s.dir;
}
function validState(s) {
if (!s || !s.player || !s.opp) return false;
const w = Math.max(10, Math.min(42, s.gw || 15));
const h = Math.max(10, Math.min(48, s.gh || 15));
s.gw = w; s.gh = h;
if (!validSnake(s.player, w, h) || !validSnake(s.opp, w, h)) return false;
if (s.foods && !s.foods.every(function (p) { return validCoord(p, w, h); })) return false;
if (s.mode === 'pvp' || s.mode === 'coop') {
if (!validSnake(s.p2, w, h)) { s.mode = 'duo'; s.p2 = null; if (s.opp) s.opp.ctrl = 'ai'; }
} else { s.mode = 'duo'; s.p2 = null; }
return true;
}
function loadSaved() {
try {
const raw = lsGet(keySaved());
if (!raw) return null;
const s = JSON.parse(raw);
if (!s || s.status !== 'playing') return null;
if (!validState(s)) { clearSaved(); return null; }
return s;
} catch (e) { return null; }
}
function clearSaved() { try { localStorage.removeItem(keySaved()); } catch (e) {} }
function resumeGame() {
const s = loadSaved();
if (!s) return false;
state = s;
if (!state.flags) state.flags = { wall: false, safe: false };
if (wallBtn) wallBtn.classList.toggle('on', state.flags.wall);
if (safeBtn) safeBtn.classList.toggle('on', state.flags.safe);
if (state.mode === 'pvp' || state.mode === 'coop') { clearSaved(); resetToIdle(state.diff); if (hintEl) hintEl.textContent = '双人存档暂不跨局恢复 · 已回到待开局'; return true; }
behavior = { current: null, until: 0, stepLeft: 0, cooldowns: {}, targetFood: null, speedUp: false, speedUpUntil: 0 };
setupCanvas();   // 按存档自带地图尺寸重新适配画布（可能与当前视口推算尺寸不同）
state.status = 'playing';
state.startTime = Date.now() - state.elapsed;
if (startBtn) { startBtn.hidden = true; startBtn.textContent = '开始'; }
if (restartBtn) restartBtn.hidden = true;
if (resumeBtn) resumeBtn.hidden = true;
if (resultEl) { resultEl.hidden = true; resultEl.innerHTML = ''; }
if (hintEl) hintEl.textContent = '滑动 / 方向键控制 · 别撞墙';
paused = false;
if (pauseBtn) pauseBtn.textContent = '⏸';
render(0);
startFrame();
return true;
}
function wantFullscreenDefault() {
try {
const d = window.mochiDevice;
if (d && (d.isMobile || d.isTablet)) return true;   // 全站唯一设备判定源
} catch (e) {}
try { if (document.documentElement.classList.contains('force-mobile')) return true; } catch (e) {}
if (window.innerWidth < 900) return true;             // 兜底：device.js 未就绪/判定未出
try {
if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches && window.matchMedia('(hover: none)').matches) return true;
} catch (e) {}
return false;
}
function openSnakePanel() {
if (!panel) return;
['poke-card', 'emoji-panel', 'chat-ask-panel', 'chat-search', 'chat-divine-panel', 'chat-decision-panel', 'chat-rps-panel', 'chat-rp-panel', 'chat-call-panel', 'chat-pong-panel'].forEach(function (id) { const el = $(id); if (el) el.hidden = true; });
if (window.closeAvlib) window.closeAvlib();
const mp = $('chat-more-panel'); if (mp) mp.hidden = true;
const nameEl = $('snake-partner-name');
if (nameEl) {
let pname = 'TA';
try {
const nst = window.activeStore && window.activeStore();
pname = (nst && (nst.get('lbl-partner') || nst.get('cs-lbl-partner'))) || pname;
} catch (e) {}
nameEl.textContent = pname;
}
if (modeSel) { const m = lsGet(keyMode()); if (m && MODES[m]) modeSel.value = m; }
if (foodSel) { const fn = parseInt(lsGet(keyFoodN()), 10); if (fn >= 2 && fn <= 8) foodSel.value = String(fn); }
panel.hidden = false;
renderScore();
renderBest();   // 最长纪录行要先落到 DOM：toggleFs 会按当时可见的兄弟块量画布，晚一行就把按钮顶出屏
if (wantFullscreenDefault()) { if (!isFs) toggleFs(); }
else if (isFs) toggleFs();
paused = false;
if (pauseBtn) pauseBtn.textContent = '⏸';
if (canSave(state) && validState(state)) {
state.status = 'playing';
state.startTime = Date.now() - state.elapsed;
setupCanvas();   // 恢复对局可能带自己的地图尺寸，重新适配画布
if (startBtn) { startBtn.hidden = true; startBtn.textContent = '开始'; }
if (restartBtn) restartBtn.hidden = true;
if (resumeBtn) resumeBtn.hidden = true;
if (resultEl) { resultEl.hidden = true; resultEl.innerHTML = ''; }
if (hintEl) hintEl.textContent = '滑动 / 方向键控制 · 别撞墙';
render(0);
startFrame();
return;
}
const saved = loadSaved();
if (saved) {
resetToIdle();
if (hintEl) hintEl.textContent = '有未完成的对局';
if (resumeBtn) resumeBtn.hidden = false;
if (startBtn) { startBtn.hidden = false; startBtn.textContent = '重新开始'; }
} else {
resetToIdle();
}
}
function resetToIdle(keepDiff) {
stopLoop();
if (keepDiff && diffSel) diffSel.value = keepDiff;
newGame(diffSel ? diffSel.value : 'normal');
state.status = 'idle';
if (startBtn) { startBtn.hidden = false; startBtn.textContent = '开始'; }
if (restartBtn) restartBtn.hidden = true;
if (resumeBtn) resumeBtn.hidden = true;
if (resultEl) { resultEl.hidden = true; resultEl.innerHTML = ''; }
if (hintEl) hintEl.textContent = modeHint();
refitAll();     // 最长纪录行/继续上局按钮显隐后再量一次，避免按钮被挤到屏外
render(0);
}
function stopLoop() {
if (countdownTimer) { clearTimeout(countdownTimer); countdownTimer = null; }
stopFrame();
}
function closeSnakePanel() {
if (canSave(state)) saveGame(); else clearSaved();
stopLoop();
if (isFs) toggleFs();
if (panel) panel.hidden = true;
}
window.openSnakePanel = openSnakePanel;
window.closeSnakePanel = closeSnakePanel;
window.__snakeState = function () {
if (!state) return null;
return {
status: state.status, diff: state.diff, mode: state.mode, gw: state.gw, gh: state.gh,
foodTarget: state.foodTarget,
running: !!(rafId || countdownTimer),
player: { body: cloneBody(state.player.body), alive: state.player.alive, score: Math.floor(state.player.score),
dir: { x: state.player.dir.x, y: state.player.dir.y },
nextDir: state.player.nextDir ? { x: state.player.nextDir.x, y: state.player.nextDir.y } : null,
nextDir2: state.player.nextDir2 ? { x: state.player.nextDir2.x, y: state.player.nextDir2.y } : null },
p2: state.p2 ? { body: cloneBody(state.p2.body), alive: state.p2.alive, score: Math.floor(state.p2.score),
dir: { x: state.p2.dir.x, y: state.p2.dir.y },
nextDir: state.p2.nextDir ? { x: state.p2.nextDir.x, y: state.p2.nextDir.y } : null } : null,
opp: { body: cloneBody(state.opp.body), alive: state.opp.alive, score: Math.floor(state.opp.score), ctrl: state.opp.ctrl,
dir: { x: state.opp.dir.x, y: state.opp.dir.y },
nextDir: state.opp.nextDir ? { x: state.opp.nextDir.x, y: state.opp.nextDir.y } : null },
foods: state.foods.map(function (f) { return { x: f.x, y: f.y }; }),
elapsed: state.elapsed
};
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initEls);
else initEls();
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("snake-game.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("snake-game.js"); try { console.error("[JS] snake-game.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[snake-game.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/breakout.js ===== */
(function () { try {
(function () {
const panel = document.getElementById('chat-brick-panel');
if (!panel) return;
const canvas = document.getElementById('brick-canvas');
if (!canvas) return;
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('brick-score');
const comboEl = document.getElementById('brick-combo');
const livesEl = document.getElementById('brick-lives');
const levelEl = document.getElementById('brick-level');
const hintEl = document.getElementById('brick-hint');
const overlayEl = document.getElementById('brick-overlay');
const overlayTitleEl = document.getElementById('brick-overlay-title');
const overlayBodyEl = document.getElementById('brick-overlay-body');
const overlayBtnEl = document.getElementById('brick-overlay-btn');
const overlayCloseBtn = document.getElementById('brick-overlay-close');
const diffSel = document.getElementById('brick-diff');
const ballsSel = document.getElementById('brick-balls');
const soundBtn = document.getElementById('brick-sound');
const pauseBtn = document.getElementById('brick-pause');
const fsBtn = document.getElementById('brick-fs');
const closeBtn = document.getElementById('chat-brick-close');
const partnerNameEl = document.getElementById('brick-partner-name');
const footNameEl = document.getElementById('brick-foot-name');
const W = 400, H = 340;
const COLS = 8, ROWS = 4;            // 砖块 8 列 × 4 行
const B_MARGIN = 10, B_GAP = 4, B_TOP = 28, B_H = 15;
const B_W = (W - B_MARGIN * 2 - (COLS - 1) * B_GAP) / COLS;   // 44
const PADDLE_W = 62, PADDLE_H = 8;
const PADDLE_Y = H - 14;             // 挡板顶边 y
const BALL_R = 5;
const BALL_HOME_Y = (B_TOP + ROWS * (B_H + B_GAP) + PADDLE_Y) / 2;   // 发球点（砖区与挡板之间居中）
const PLAYER_HOME_X = W * 0.75, DREAM_HOME_X = W * 0.25;   // 玩家右半场 / 梦角左半场（手机端右手操作更顺手）
const clampPlayerX = (x) => clamp(x, W / 2 + PADDLE_W / 2, W - PADDLE_W / 2 - 4);
const clampDreamX = (x) => clamp(x, PADDLE_W / 2 + 4, W / 2 - PADDLE_W / 2);
const PLAYER_V = 7.2;                // 玩家挡板最大速度（px/tick）
const FPS = 60;
const DIFFS = {
easy:   { think: [250, 430], maxV: 2.35, err: 30, fumble: 0.17 },
normal: { think: [135, 240], maxV: 3.5,  err: 16, fumble: 0.08 },
hard:   { think: [80, 160],  maxV: 4.8,  err: 8,  fumble: 0.03 }
};
function targetBallCount() {
const n = parseInt(ballsSel && ballsSel.value, 10);
return n >= 1 && n <= 3 ? n : 1;
}
function ballsPrefKey() { return (window.activePrefix && window.activePrefix() || 'xy-home-v2') + ':brick-balls'; }
function rollPerformance() {
const r = Math.random();
if (r < 0.02) {
return Math.random() < 0.5
? { kind: 'special', variant: 'hot', used: false }   // 一段「超神」10s：接近上一档的控制力
: { kind: 'special', variant: 'slip', used: false }; // 一次「大走神」：某次来球必然偏出挡板
}
if (r < 0.10) return { kind: 'good' };                   // 状态较好：更稳更准
if (r < 0.18) return { kind: 'dazed', nextLapseAt: 0 };  // 偶尔走神：周期性短暂反应停摆
return { kind: 'normal' };
}
const SAY_POOLS = {
catch: ['接到了。', '继续。', '还在。'],
nearmiss: ['差一点。', '……', '看球。'],
save: ['漂亮。', '接得好。'],
clear: ['清完了。', '不错。', '继续？'],
fail: ['没接住。', '可惜。', '再来。'],
coop: ['我们配合得不错。'],
streak: ['还挺顺的。']
};
const SAY_COOLDOWN = { catch: 22000, nearmiss: 15000, save: 26000, clear: 12000, fail: 14000, coop: 0, streak: 0 };
let audioCtx = null, soundOn = true;
function beep(freq, dur, vol) {
if (!soundOn) return;
try {
if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
if (audioCtx.state === 'suspended' && audioCtx.resume) audioCtx.resume().catch(function () {});
const o = audioCtx.createOscillator(), g = audioCtx.createGain();
o.frequency.value = freq; o.type = 'square';
g.gain.value = vol || 0.15;   // v3.15.x：默认 0.05→0.15，用户反馈边听音乐边玩时音效听不清
o.connect(g); g.connect(audioCtx.destination);
const t = audioCtx.currentTime;
o.start(t); g.gain.setValueAtTime(g.gain.value, t);
g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.06));
o.stop(t + (dur || 0.06));
} catch (e) {}
}
function sfxWall()   { beep(360, 0.04, 0.14); }
function sfxPaddle() { beep(500, 0.05, 0.18); }
function sfxBrick(hp){ beep(hp > 0 ? 300 : 640 + Math.random() * 120, hp > 0 ? 0.05 : 0.09, 0.18); }
function sfxLose()   { beep(200, 0.22, 0.2); setTimeout(() => beep(150, 0.26, 0.2), 130); }
function sfxClear()  { beep(620, 0.1, 0.2); setTimeout(() => beep(830, 0.14, 0.2), 110); }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const tri = (sigma) => (Math.random() + Math.random() - 1) * sigma;
function foldX(x) {
const lo = BALL_R, span = W - BALL_R * 2;
let m = ((x - lo) % (2 * span) + 2 * span) % (2 * span);
return m > span ? (2 * span - m) + lo : m + lo;
}
const taName = () => (window.taWord ? window.taWord() : 'TA');
const T = (x) => (window.taFit ? window.taFit(x) : x);
const ROW_COLORS = [['#ffb3c6', '#ff5f7a'], ['#cbb2ff', '#9d6bff'], ['#96c7ff', '#4a86e8'], ['#79e6cd', '#2fbf9d']];
const STARS = [];
for (let si = 0; si < 26; si++) STARS.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.1 + 0.5, p: Math.random() * Math.PI * 2, s: 0.0008 + Math.random() * 0.0016 });
function rrPath(c, x, y, w, h, r) {
c.beginPath();
c.moveTo(x + r, y);
c.arcTo(x + w, y, x + w, y + h, r);
c.arcTo(x + w, y + h, x, y + h, r);
c.arcTo(x, y + h, x, y, r);
c.arcTo(x, y, x + w, y, r);
c.closePath();
}
function buildBricks(level) {
const sturdyRatio = Math.min(0.10 + 0.07 * (level - 1), 0.45);
const arr = [];
const skip = {};   // 排列变化：挖掉少量格子改变阵形
if (level % 3 === 1 && level >= 4) { skip['0_0'] = 1; skip['0_7'] = 1; }              // 切上角
else if (level % 3 === 2 && level >= 5) { skip['3_0'] = 1; skip['3_7'] = 1; }         // 切下角
for (let r = 0; r < ROWS; r++) {
for (let c = 0; c < COLS; c++) {
if (skip[r + '_' + c]) continue;
let sturdy = Math.random() < sturdyRatio;
if (level % 3 === 2 && (r + c) % 2 === 0 && r < 2) sturdy = true;
if (level % 3 === 0 && c >= 3 && c <= 4 && r < 2) sturdy = Math.random() < sturdyRatio + 0.18;
arr.push({ x: B_MARGIN + c * (B_W + B_GAP), y: B_TOP + r * (B_H + B_GAP), w: B_W, h: B_H, hp: sturdy ? 2 : 1, maxHp: sturdy ? 2 : 1, row: r });
}
}
return arr;
}
const levelSpeed = (lv) => Math.min(3.0 + 0.32 * (lv - 1), 5.0);
let state = null;
let running = false, paused = false;
let rafId = null, lastTs = 0, acc = 0;
function newBallObj() { return { x: W / 2, y: BALL_HOME_Y, vx: 0, vy: 0, trail: [] }; }
function newState(diffKey) {
const d = DIFFS[diffKey] || DIFFS.easy;
const st = {
diff: diffKey, params: d,
perf: rollPerformance(),
ball: null,
balls: [],                 // 场上所有球；恒有 s.ball === s.balls[0]（调试口/用例依赖）
respawns: [],              // 掉球补发队列（时间戳，按球数上限补足）
player: { x: PLAYER_HOME_X, targetX: PLAYER_HOME_X },
dream: { x: DREAM_HOME_X, targetX: DREAM_HOME_X, nextThinkAt: 0 },
bricks: buildBricks(1),
status: 'serve',           // serve | rally | clearing | over
serveAt: 0,
score: 0, combo: 0, maxCombo: 0, bricksCleared: 0, level: 1, lives: 3,
prevVy: 0,
aiBall: null,              // 梦角当前锁定的目标球（多球时选最快落地的）
prevAiVy: 0,               // 目标球上一帧 vy（判定「转为下落」）
dreamErr: 0,               // 锁定式误差：每次球向下飞只掷一次，整段保持
fumbleOffset: null,        // 放水：本次下落故意偏离（非 null 即武装）
slipArmed: false,          // 特殊发挥·slip 的必失球
hotUntil: 0,               // 特殊发挥·hot 生效期
rallyHits: 0,              // 双方连续接球数（合作默契反馈用）
floaters: [],              // {x,y,text,until}
taBubble: null,            // {text,until}
parts: [],                 // 砖块碎裂粒子
comboPopUntil: 0, comboPopVal: 0,   // COMBO 中央弹跳动画
playerFlashAt: 0, dreamFlashAt: 0,  // 挡板命中白闪时刻
cardLast: {},              // 各类泡泡上次触发时间戳
cardGlobalAt: 0,
lastBrickAt: 0,            // 上次碰到砖的时间（防僵局看门狗用，newState 后由 startGame 补齐）
endReplied: false
};
st.ball = newBallObj();
st.balls.push(st.ball);
return st;
}
function spawnX(i, n) { return clamp(W / 2 + (i - (n - 1) / 2) * 34, BALL_R + 2, W - BALL_R - 2); }
function launchBall(s, bl, i, n, now) {
const sp = levelSpeed(s.level);
let deg;
if (n <= 1) deg = rand(-38, 38);
else {
const t = n === 2 ? (i === 0 ? -1 : 1) : (i - 1);   // 3球：-1/0/1 → 左中右
deg = t * rand(24, 36);
}
let sa = Math.sin(deg * Math.PI / 180);
const MIN_SX = 0.22;
if (Math.abs(sa) < MIN_SX) sa = (Math.random() < 0.5 ? -MIN_SX : MIN_SX);   // 与挡板反弹同款防纯垂直
bl.x = spawnX(i, n); bl.y = BALL_HOME_Y;
bl.vx = sa * sp;
bl.vy = -Math.sqrt(Math.max(0, 1 - sa * sa)) * sp;
bl.trail.length = 0;   // 新球清空旧尾迹
}
function serve(s, now) {
const n = targetBallCount();
s.balls.length = 1;   // 只保留主球对象，保证 s.ball === s.balls[0] 恒成立
launchBall(s, s.ball, 0, n, now);
for (let i = 1; i < n; i++) { const nb = newBallObj(); launchBall(s, nb, i, n, now); s.balls.push(nb); }
s.prevVy = s.ball.vy;
s.status = 'rally';
s.lastBrickAt = now;   // 看门狗重新计时（每次发球=新的无进度窗口）
s.dreamErr = 0; s.fumbleOffset = null; s.slipArmed = false;
s.respawns.length = 0;
}
function predictLandingX(b) {
if (b.vy <= 0.05) return null;
const planeY = PADDLE_Y - BALL_R;
const t = (planeY - b.y) / b.vy;
if (t < 0 || t > 600) return null;
return foldX(b.x + b.vx * t);
}
function maybeTriggerSpecial(s, now) {
const pf = s.perf;
if (!pf || pf.kind !== 'special' || pf.used) return;
if (pf.variant === 'hot') { pf.used = true; s.hotUntil = now + 10000; }
}
function aiTargetBall(s) {
let best = null, bestT = Infinity;
for (const b of s.balls) {
const pred = predictLandingX(b);
if (pred == null) continue;
const t = (PADDLE_Y - BALL_R - b.y) / b.vy;
if (t < 0) continue;
const w = (b === s.aiBall) ? t * 0.78 : t;
if (w < bestT) { bestT = w; best = b; }
}
return best;
}
function planDescent(s, now) {
const tb = aiTargetBall(s);
if (!tb) { s.aiBall = null; s.prevAiVy = 0; return; }
if (tb !== s.aiBall || (tb.vy > 0 && s.prevAiVy <= 0)) {
const pf = s.perf;
const p = effectiveParams(s, now);
s.dreamErr = tri(p.err);
s.fumbleOffset = null;
maybeTriggerSpecial(s, now);
if (pf.kind === 'special' && pf.variant === 'slip' && !pf.used && Math.random() < 0.6) {
pf.used = true;
s.slipArmed = true;
s.fumbleOffset = (PADDLE_W * (0.9 + Math.random() * 0.35)) * (Math.random() < 0.5 ? -1 : 1);
} else if (Math.random() < p.fumble) {
s.fumbleOffset = (PADDLE_W * (0.72 + Math.random() * 0.33)) * (Math.random() < 0.5 ? -1 : 1);
}
if (pf.kind === 'dazed') {
if (!pf.nextLapseAt) pf.nextLapseAt = now + rand(7000, 13000);
if (now >= pf.nextLapseAt) {
pf.nextLapseAt = now + rand(9000, 16000);
s.lapseUntil = now + rand(450, 850);
}
}
}
s.aiBall = tb;
s.prevAiVy = tb.vy;
}
function effectiveParams(s, now) {
const base = s.params;
const pf = s.perf;
let errMul = 1, vMul = 1, fumbleMul = 1;
if (pf) {
if (pf.kind === 'good') { errMul = 0.55; vMul = 1.12; fumbleMul = 0.45; }
else if (pf.kind === 'dazed') { errMul = 1.25; vMul = 0.92; fumbleMul = 1.35; }
else if (pf.kind === 'special' && pf.variant === 'hot' && now < s.hotUntil) { errMul = 0.3; vMul = 1.3; fumbleMul = 0; }
}
return {
think: base.think, err: base.err * errMul,
maxV: base.maxV * vMul, fumble: base.fumble * fumbleMul
};
}
function dreamAI(s, now) {
const d = s.dream;
const p = effectiveParams(s, now);
const pred = s.aiBall ? predictLandingX(s.aiBall) : null;
const comingDown = !!(s.aiBall && s.aiBall.vy > 0 && pred != null);
if (comingDown) {
let target = pred + s.dreamErr + (s.fumbleOffset || 0);
if (pred > W * 0.58) target = W / 2 - PADDLE_W / 2 - 6;
d.targetX = clampDreamX(target);
} else {
d.targetX = DREAM_HOME_X + Math.sin(now / 2600) * 12;
}
let v = p.maxV;
const dist = Math.abs(d.targetX - d.x);
if (dist > 140) v *= 1.18;
if (s.lapseUntil && now < s.lapseUntil) v *= 0.22;
const step = clamp(d.targetX - d.x, -v, v);
d.x = clampDreamX(d.x + step);
}
function trySay(s, type, prob, now) {
if (Math.random() > prob) return;
if (now - s.cardGlobalAt < 9000) return;
const cd = SAY_COOLDOWN[type] || 0;
if (cd && now - (s.cardLast[type] || 0) < cd) return;
s.cardGlobalAt = now;
s.cardLast[type] = now;
s.taBubble = { text: pick(SAY_POOLS[type]), until: now + 1500 };
}
function bouncePaddle(s, px, isPlayer, now, b) {
const hit = clamp((b.x - px) / (PADDLE_W / 2 + BALL_R), -1, 1);
const sp = levelSpeed(s.level);
const ang = hit * (Math.PI / 3);   // 最大 60°
let sa = Math.sin(ang);
const MIN_SX = 0.22;
if (Math.abs(sa) < MIN_SX) sa = (Math.random() < 0.5 ? -MIN_SX : MIN_SX);   // 近垂直时随机给水平方向
b.vx = sa * sp;
b.vy = -Math.sqrt(Math.max(0, 1 - sa * sa)) * sp;   // 保速归一
b.y = PADDLE_Y - BALL_R - 0.5;
s.prevVy = b.vy;
s.dreamErr = 0; s.fumbleOffset = null; s.slipArmed = false;   // 新一段行程
if (isPlayer) s.playerFlashAt = now; else s.dreamFlashAt = now;   // 命中白闪
s.rallyHits++;
sfxPaddle();
if (isPlayer) {
const danger = (PADDLE_Y - b.y) < 26;
if (hit > 0 && danger && Math.abs(hit) > 0.72) trySay(s, 'save', 0.35, now);
} else {
if (Math.abs(hit) > 0.78) trySay(s, 'nearmiss', 0.3, now);
else trySay(s, 'catch', 0.10, now);
if (s.rallyHits >= 10) trySay(s, 'coop', 0.06, now);
}
}
function brickCollide(s, b) {
for (let i = 0; i < s.bricks.length; i++) {
const k = s.bricks[i];
if (k.hp <= 0) continue;
const cx = clamp(b.x, k.x, k.x + k.w);
const cy = clamp(b.y, k.y, k.y + k.h);
const dx = b.x - cx, dy = b.y - cy;
if (dx * dx + dy * dy > BALL_R * BALL_R) continue;
const overlapX = BALL_R - Math.abs(dx), overlapY = BALL_R - Math.abs(dy);
if (dx === 0 && dy === 0) { b.vy = -b.vy; }
else if (overlapY <= overlapX) { b.vy = dy < 0 ? -Math.abs(b.vy) : Math.abs(b.vy); b.y = dy < 0 ? k.y - BALL_R : cy + BALL_R; }
else { b.vx = dx < 0 ? -Math.abs(b.vx) : Math.abs(b.vx); b.x = dx < 0 ? k.x - BALL_R : cx + BALL_R; }
s.lastBrickAt = performance.now();
k.hp--;
if (k.hp <= 0) {
const nowB = performance.now();
const pts = k.maxHp >= 2 ? 20 : 10;
s.score += pts;
s.combo++;
s.bricksCleared++;
if (s.combo > s.maxCombo) s.maxCombo = s.combo;
if (s.combo >= 2) { s.comboPopUntil = nowB + 750; s.comboPopVal = s.combo; }
const rc = ROW_COLORS[(k.row || 0) % 4];
for (let pi = 0; pi < 7; pi++) {
s.parts.push({ x: k.x + k.w / 2, y: k.y + k.h / 2, vx: rand(-2.4, 2.4), vy: rand(-3.2, -0.4), born: nowB, life: rand(380, 640), sz: rand(2, 4.4), c: Math.random() < 0.5 ? rc[0] : rc[1] });
}
s.floaters.push({ x: k.x + k.w / 2, y: k.y + B_H / 2, text: '+' + pts, until: nowB + 750 });
if (s.combo >= 9) trySay(s, 'streak', 0.08, nowB);
}
sfxBrick(k.hp);
return;   // 每 tick 只处理一块，避免穿角双扣
}
}
function step(s, now) {
if (s.status === 'over') return;
if (s.status === 'serve') {
if (now >= s.serveAt) serve(s, now);
return;
}
if (s.status === 'clearing') {
if (now >= s.serveAt) {
s.level++;
s.bricks = buildBricks(s.level);
for (const bl of s.balls) { bl.vx = 0; bl.vy = 0; }
s.status = 'serve'; s.serveAt = now + 900;
hintEl.textContent = '第 ' + s.level + ' 层';
}
return;
}
if (s.status !== 'rally') return;
let pv = 0;
if (keys.left) pv -= PLAYER_V;
if (keys.right) pv += PLAYER_V;
if (pv !== 0) s.player.targetX = clampPlayerX(s.player.targetX + pv);
const pdx = clamp(s.player.targetX - s.player.x, -PLAYER_V, PLAYER_V);
s.player.x = clampPlayerX(s.player.x + pdx);
planDescent(s, now);
let urgent = false;
for (const bl of s.balls) { if (bl.vy > 0 && bl.y > H * 0.55) { urgent = true; break; } }
if (now >= s.dream.nextThinkAt) {
dreamAI(s, now);
const p = effectiveParams(s, now);
const th = urgent ? p.think[0] : rand(p.think[0], p.think[1]);
s.dream.nextThinkAt = now + th;
} else {
dreamAI(s, now);   // 目标不变也要继续朝目标移动（限速在 dreamAI 内）
}
for (let ri = s.respawns.length - 1; ri >= 0; ri--) {
if (now < s.respawns[ri]) continue;
s.respawns.splice(ri, 1);
if (s.status === 'rally' && s.lives > 0 && s.balls.length < targetBallCount()) {
const nb = newBallObj();
launchBall(s, nb, s.balls.length, targetBallCount(), now);
s.balls.push(nb);
}
}
for (let bi = s.balls.length - 1; bi >= 0; bi--) {
const b = s.balls[bi];
b.x += b.vx; b.y += b.vy;
if (b.x - BALL_R < 0) { b.x = BALL_R; b.vx = Math.abs(b.vx); sfxWall(); }
if (b.x + BALL_R > W) { b.x = W - BALL_R; b.vx = -Math.abs(b.vx); sfxWall(); }
if (b.y - BALL_R < 0) { b.y = BALL_R; b.vy = Math.abs(b.vy); sfxWall(); }
brickCollide(s, b);
if (b.vy > 0 && b.y + BALL_R >= PADDLE_Y && b.y - BALL_R <= PADDLE_Y + PADDLE_H + 6) {
if (Math.abs(b.x - s.player.x) <= PADDLE_W / 2 + BALL_R && b.x > W / 2 - PADDLE_W) bouncePaddle(s, s.player.x, true, now, b);
else if (Math.abs(b.x - s.dream.x) <= PADDLE_W / 2 + BALL_R && b.x <= W / 2 + PADDLE_W) bouncePaddle(s, s.dream.x, false, now, b);
}
if (now - (s.lastBrickAt || 0) > 12000) {
s.lastBrickAt = now;
const sp2 = Math.hypot(b.vx, b.vy) || levelSpeed(s.level);
const na = Math.atan2(b.vy, b.vx) + (Math.random() < 0.5 ? -1 : 1) * (25 + Math.random() * 20) * Math.PI / 180;
b.vx = Math.cos(na) * sp2; b.vy = Math.sin(na) * sp2;
if (Math.abs(b.vy) < 0.3 * sp2) {   // 防转成近水平贴地/贴顶滑行
b.vy = (b.vy >= 0 ? 1 : -1) * 0.3 * sp2;
b.vx = (b.vx >= 0 ? 1 : -1) * Math.sqrt(Math.max(0, sp2 * sp2 - b.vy * b.vy));
}
}
if (b.y - BALL_R > H) loseLife(s, b, now);
if (s.status !== 'rally') break;
}
s.prevVy = s.ball.vy;
if (s.status === 'rally' && !s.bricks.some(k => k.hp > 0)) {
s.status = 'clearing';
s.serveAt = now + 1300;
hintEl.textContent = '';
sfxClear();
trySay(s, 'clear', 0.4, now);
}
}
function loseLife(s, b, now) {
const hadMulti = s.balls.length > 1;
const idx = s.balls.indexOf(b);
if (idx >= 0 && hadMulti) {
if (idx === 0) {
const o = s.balls[1];
s.ball.x = o.x; s.ball.y = o.y; s.ball.vx = o.vx; s.ball.vy = o.vy; s.ball.trail = o.trail;
s.balls.splice(1, 1);
} else {
s.balls.splice(idx, 1);
}
}
if (s.aiBall && s.balls.indexOf(s.aiBall) < 0) { s.aiBall = null; s.prevAiVy = 0; }
s.lives--;
s.combo = 0;
s.rallyHits = 0;
sfxLose();
s.shakeUntil = now + 300; s.shakeMag = 5;   // 丢命震屏（render 内 300ms 线性衰减随机位移）
if (b.x <= W / 2) trySay(s, 'nearmiss', 0.22, now);
if (s.lives <= 0) {
endGame(s, now);
return;
}
hintEl.textContent = T('差一点！还剩 ') + s.lives + T(' 次');
trySay(s, 'fail', 0.3, now);
if (!hadMulti) {
s.ball.vx = 0; s.ball.vy = 0;
s.status = 'serve';
s.serveAt = now + 1000;
} else {
const deficit = targetBallCount() - s.balls.length;
for (let i = 0; i < deficit; i++) s.respawns.push(now + 1100 + i * 700);
}
}
function bestKey() { return (window.activePrefix && window.activePrefix() || 'xy-home-v2') + ':brick-best'; }
function loadBest() { try { return Number(localStorage.getItem(bestKey())) || 0; } catch (e) { return 0; } }
function endGame(s, now) {
s.status = 'over';
stopLoop();
clearSavedBrick();   // 对局已结束，清跨刷新存档
let best = loadBest();
const isBest = s.score > best;
if (isBest) { best = s.score; try { localStorage.setItem(bestKey(), String(best)); } catch (e) {} }
const doneLv = s.level - 1;
const stars = (doneLv >= 4 || s.score >= 600) ? 3 : (doneLv >= 2 || s.score >= 250) ? 2 : 1;
const rateTxt = ['热身一下', '配合不错', '默契满分'][stars - 1];
var coinLineBrick = '';
try {
var COIN_CAP = 15600;
var day = (function () { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); })();
var ck = (window.activePrefix && window.activePrefix() || 'xy-home-v2') + ':ml2_coin_brick_' + day;
var cur = Number(localStorage.getItem(ck)) || 0;
if (cur < COIN_CAP) {
var brickMult = (window.arcadeMult && window.arcadeMult('brick')) || 1;
var real = Math.min([520, 1314, 5200][stars - 1] * brickMult, COIN_CAP - cur);
try { localStorage.setItem(ck, String(cur + real)); } catch (e2) {}
if (real > 0 && typeof window.giftWalletChange === 'function') {
if (window.giftWalletChange(real, real, '双人打砖块')) {
coinLineBrick = '🪙 双方心意币各 +¥' + (real / 100).toFixed(2);
}
}
}
} catch (e) {}
var brickDrop = null;
try {
if (window.arcadeMarkLuckyPlayed) window.arcadeMarkLuckyPlayed('brick');
if (stars >= 2 && window.arcadeTryDrop) brickDrop = window.arcadeTryDrop('brick');
var bsk = (window.activePrefix && window.activePrefix() || 'xy-home-v2') + ':brick-stats';
var bsRaw = localStorage.getItem(bsk);
var bs = { plays: 0, layers: 0 };
if (bsRaw) { try { bs = Object.assign(bs, JSON.parse(bsRaw)); } catch (e5) {} }
bs.plays++; bs.layers += Math.max(0, doneLv);
localStorage.setItem(bsk, JSON.stringify(bs));
} catch (e) {}
const body =
'<div class="pong-end-score">' + s.score + ' 分</div>' +
'<div class="brick-rate">' + '❤️'.repeat(stars) + '<span>' + '🤍'.repeat(3 - stars) + '</span> · ' + rateTxt + '</div>' +
'<div class="pong-end-stat">最高连击 ×' + s.maxCombo + ' · 清除砖块 ' + s.bricksCleared + ' 块</div>' +
'<div class="pong-end-stat">完成层数 ' + doneLv + ' · 历史最佳 ' + best + ' 分' + (isBest ? ' 🎉新纪录' : '') + '</div>' +
(coinLineBrick ? '<div class="pong-end-stat">' + coinLineBrick + '</div>' : '') +
(brickDrop ? '<div class="pong-end-stat">🎁 掉落限定摆件「' + brickDrop.name + '」</div>' : '');
showOverlay(T('游戏结束'), body, '再来一局');
if (overlayCloseBtn) { overlayCloseBtn.hidden = false; overlayCloseBtn.textContent = '返回小游戏'; }
try {
if (window.chatAddSystem) {
window.chatAddSystem(T('双人打砖块 · ') + s.score + ' 分 · 最高连击 ×' + s.maxCombo + ' · 完成第 ' + (s.level - 1) + ' 层', { special: 'brick' });
}
if (!s.endReplied) {
s.endReplied = true;
setTimeout(() => {
try { if (window.chatAddIn) window.chatAddIn(pick(['还玩吗？', '再来一局？']), { silent: true }); } catch (e) {}
}, 800);
}
} catch (e) {}
}
let _bgGrad = null, _rowGrads = null;
function render(s, now) {
ctx.save();
ctx.clearRect(0, 0, W, H);
if (now < (s.shakeUntil || 0)) {
const _sk = (s.shakeUntil - now) / 300 * (s.shakeMag || 5);
ctx.translate((Math.random() * 2 - 1) * _sk, (Math.random() * 2 - 1) * _sk);
}
if (!_bgGrad) {
_bgGrad = ctx.createLinearGradient(0, 0, 0, H);
_bgGrad.addColorStop(0, '#0c1120');
_bgGrad.addColorStop(0.55, '#101625');
_bgGrad.addColorStop(1, '#161e34');
}
ctx.fillStyle = _bgGrad;
ctx.fillRect(-9, -9, W + 18, H + 18);
ctx.fillStyle = '#cfe0ff';
for (const st of STARS) {
ctx.globalAlpha = 0.2 + 0.16 * Math.sin(now * st.s + st.p);
ctx.fillRect(st.x, st.y, st.r, st.r);
}
ctx.globalAlpha = 1;
if (s.status === 'rally') {
let worst = null, worstY = -1;
for (const bl of s.balls) {
if (bl.vy <= 0 || bl.y <= H * 0.6) continue;
const predX = predictLandingX(bl);
if (predX != null && predX > W * 0.58 && bl.y > worstY) { worstY = bl.y; worst = bl; }
}
if (worst) {
const inten = Math.min(1, (worst.y / H - 0.6) / 0.4);
const dg = ctx.createLinearGradient(0, H - 36, 0, H);
dg.addColorStop(0, 'rgba(255,95,122,0)');
dg.addColorStop(1, 'rgba(255,95,122,' + (0.08 + 0.26 * inten).toFixed(3) + ')');
ctx.fillStyle = dg;
ctx.fillRect(0, H - 36, W, 36);
}
}
ctx.strokeStyle = 'rgba(255,255,255,0.10)';
ctx.lineWidth = 2;
ctx.setLineDash([5, 9]);
ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
ctx.setLineDash([]);
if (!_rowGrads) {
_rowGrads = ROW_COLORS.map((cc, ri) => {
const y0 = B_TOP + ri * (B_H + B_GAP);
const g = ctx.createLinearGradient(0, y0, 0, y0 + B_H);
g.addColorStop(0, cc[0]); g.addColorStop(1, cc[1]);
return g;
});
}
for (const k of s.bricks) {
if (k.hp <= 0) continue;
const sturdy = k.maxHp >= 2;
ctx.fillStyle = _rowGrads[(k.row || 0) % 4];
rrPath(ctx, k.x, k.y, k.w, k.h, 3);
ctx.fill();
if (sturdy) {
ctx.strokeStyle = 'rgba(255,255,255,.45)';
ctx.lineWidth = 1.3;
rrPath(ctx, k.x + 0.8, k.y + 0.8, k.w - 1.6, k.h - 1.6, 2.4);
ctx.stroke();
if (k.hp === 1) {   // 裂纹
ctx.strokeStyle = 'rgba(40,20,10,.5)';
ctx.lineWidth = 1.2;
ctx.beginPath();
ctx.moveTo(k.x + k.w * 0.3, k.y + 2); ctx.lineTo(k.x + k.w * 0.5, k.y + k.h * 0.55); ctx.lineTo(k.x + k.w * 0.62, k.y + k.h - 2);
ctx.stroke();
}
}
}
for (const pt of s.parts) {
const ag = 1 - (now - pt.born) / pt.life;
if (ag <= 0) continue;
ctx.globalAlpha = Math.min(1, ag * 1.5);
ctx.fillStyle = pt.c;
ctx.fillRect(pt.x - pt.sz / 2, pt.y - pt.sz / 2, pt.sz, pt.sz);
}
ctx.globalAlpha = 1;
for (const bl of s.balls) {
for (let ti = 0; ti < bl.trail.length; ti++) {
const tp = bl.trail[ti], f = (ti + 1) / bl.trail.length;
ctx.globalAlpha = f * 0.25;
ctx.fillStyle = '#ffd9e2';
ctx.beginPath(); ctx.arc(tp.x, tp.y, BALL_R * (0.35 + 0.65 * f), 0, Math.PI * 2); ctx.fill();
}
}
ctx.globalAlpha = 1;
ctx.fillStyle = '#6ea8ff';
rrPath(ctx, s.player.x - PADDLE_W / 2, PADDLE_Y, PADDLE_W, PADDLE_H, 4); ctx.fill();
if (now - (s.playerFlashAt || 0) < 160) {
ctx.fillStyle = 'rgba(255,255,255,' + (0.7 * (1 - (now - s.playerFlashAt) / 160)).toFixed(3) + ')';
rrPath(ctx, s.player.x - PADDLE_W / 2, PADDLE_Y, PADDLE_W, PADDLE_H, 4); ctx.fill();
}
ctx.fillStyle = '#ffb27d';
rrPath(ctx, s.dream.x - PADDLE_W / 2, PADDLE_Y, PADDLE_W, PADDLE_H, 4); ctx.fill();
if (now - (s.dreamFlashAt || 0) < 160) {
ctx.fillStyle = 'rgba(255,255,255,' + (0.7 * (1 - (now - s.dreamFlashAt) / 160)).toFixed(3) + ')';
rrPath(ctx, s.dream.x - PADDLE_W / 2, PADDLE_Y, PADDLE_W, PADDLE_H, 4); ctx.fill();
}
if ((s.rallyHits || 0) < 6 && s.status !== 'over') {
ctx.font = '10px sans-serif';
ctx.textAlign = 'center';
ctx.fillStyle = 'rgba(110,168,255,0.85)';
ctx.fillText('你', s.player.x, PADDLE_Y - 5);
ctx.fillStyle = 'rgba(255,178,125,0.85)';
ctx.fillText(taName(), s.dream.x, PADDLE_Y - 5);
}
if (s.status !== 'serve') {
for (const bl of s.balls) {
ctx.fillStyle = 'rgba(255,255,255,0.22)';
ctx.beginPath(); ctx.arc(bl.x, bl.y, BALL_R + 3, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#ffffff';
ctx.beginPath(); ctx.arc(bl.x, bl.y, BALL_R, 0, Math.PI * 2); ctx.fill();
}
} else {
const nServe = targetBallCount();
const pu = 0.5 + 0.5 * Math.sin(now / 170);
ctx.strokeStyle = 'rgba(110,168,255,' + (0.35 + 0.45 * pu).toFixed(3) + ')';
ctx.lineWidth = 2;
for (let i = 0; i < nServe; i++) {
const hx = spawnX(i, nServe), hy = BALL_HOME_Y;
ctx.fillStyle = '#ffffff';
ctx.beginPath(); ctx.arc(hx, hy, BALL_R, 0, Math.PI * 2); ctx.fill();
ctx.beginPath(); ctx.arc(hx, hy, BALL_R + 6 + 3 * pu, 0, Math.PI * 2); ctx.stroke();
ctx.beginPath();
ctx.moveTo(hx - 7, hy - 15); ctx.lineTo(hx, hy - 22); ctx.lineTo(hx + 7, hy - 15);
ctx.stroke();
}
}
for (const f of s.floaters) {
const left = (f.until - now) / 750;
if (left <= 0) continue;
ctx.globalAlpha = Math.min(1, left * 1.6);
ctx.fillStyle = '#ffe08a';
ctx.font = 'bold 13px sans-serif';
ctx.textAlign = 'center';
ctx.fillText(f.text, f.x, f.y - (1 - left) * 18);
ctx.globalAlpha = 1;
}
s.floaters = s.floaters.filter(f => f.until > now);
if (now < s.comboPopUntil && s.comboPopVal >= 2) {
const prog = 1 - (s.comboPopUntil - now) / 750;
const sc = prog < 0.25 ? 0.7 + (prog / 0.25) * 0.55 : 1.25 - (prog - 0.25) * 0.33;
const heat = Math.min(1, (s.comboPopVal - 2) / 8);
ctx.save();
ctx.translate(W / 2, H * 0.44);
ctx.scale(sc, sc);
ctx.globalAlpha = prog > 0.72 ? Math.max(0, (1 - prog) * 3.6) : 1;
ctx.font = 'bold 21px sans-serif';
ctx.textAlign = 'center';
ctx.fillStyle = 'rgb(255,' + Math.round(224 - heat * 150) + ',' + Math.round(138 - heat * 122) + ')';
ctx.fillText('COMBO ×' + s.comboPopVal, 0, 0);
ctx.restore();
}
if (s.status === 'clearing') {
const pr = 1 - Math.max(0, s.serveAt - now) / 1300;
const sc2 = 0.8 + Math.min(1, pr * 3) * 0.32;
ctx.save();
ctx.translate(W / 2, H * 0.46);
ctx.scale(sc2, sc2);
ctx.globalAlpha = Math.min(1, pr * 6) * (pr > 0.78 ? Math.max(0, (1 - pr) * 4.5) : 1);
ctx.font = 'bold 23px sans-serif';
ctx.textAlign = 'center';
ctx.fillStyle = '#ffe08a';
ctx.fillText(T('这一层完成！'), 0, 0);
ctx.restore();
}
if (s.taBubble) {
if (now < s.taBubble.until) {
const left = (s.taBubble.until - now) / 1500;
ctx.save();
ctx.globalAlpha = Math.min(1, left * 1.6);
ctx.font = '12px sans-serif';
const text = s.taBubble.text;
const tw = ctx.measureText(text).width;
const bw = tw + 18, bh = 20;
const bx = clamp(s.dream.x, bw / 2 + 8, W - bw / 2 - 8);
const by = PADDLE_Y - 24;   // 气泡底边
ctx.fillStyle = 'rgba(255,255,255,0.94)';
rrPath(ctx, bx - bw / 2, by - bh, bw, bh, 9);
ctx.fill();
const tailX = clamp(s.dream.x, bx - bw / 2 + 9, bx + bw / 2 - 9);
ctx.beginPath();
ctx.moveTo(tailX - 4, by - 1); ctx.lineTo(tailX + 4, by - 1); ctx.lineTo(clamp(s.dream.x, tailX - 6, tailX + 6), by + 5);
ctx.closePath(); ctx.fill();
ctx.fillStyle = '#3a3f4d';
ctx.textAlign = 'center';
ctx.fillText(text, bx, by - 6);
ctx.restore();
} else s.taBubble = null;
}
ctx.restore();
}
function renderInfo(s) {
if (!scoreEl) return;
if (scoreEl.dataset.h !== String(s.score)) { scoreEl.textContent = s.score; scoreEl.dataset.h = String(s.score); }
if (comboEl) {
const ct = s.combo >= 2 ? '×' + s.combo : '';
if (comboEl.dataset.h !== ct) { comboEl.textContent = ct; comboEl.dataset.h = ct; }
}
if (livesEl) {
const full = '❤'.repeat(Math.max(0, s.lives));
const lost = '<span class="brick-hlost">' + '❤'.repeat(Math.max(0, 3 - s.lives)) + '</span>';
if (livesEl.dataset.h !== full + (3 - s.lives)) { livesEl.innerHTML = full + lost; livesEl.dataset.h = full + (3 - s.lives); }
}
if (levelEl) {
const lt = String(s.level);
if (levelEl.dataset.h !== lt) { levelEl.textContent = s.level; levelEl.dataset.h = lt; }
}
}
function loop(ts) {
if (!running) return;
if (!lastTs) lastTs = ts;
const dt = ts - lastTs;
lastTs = ts;
if (!paused) {
acc += dt;
const frame = 1000 / FPS;
let guard = 0;
while (acc >= frame && guard < 5) { step(state, ts); acc -= frame; guard++; }
const fxDt = Math.min(50, dt) / 16.7;
const nowFx = performance.now();
if (state.status === 'rally') {
for (const bl of state.balls) {
bl.trail.push({ x: bl.x, y: bl.y });
if (bl.trail.length > 9) bl.trail.shift();
}
}
for (let i = state.parts.length - 1; i >= 0; i--) {
const pt = state.parts[i];
pt.vy += 0.16 * fxDt;
pt.x += pt.vx * fxDt;
pt.y += pt.vy * fxDt;
if (nowFx - pt.born > pt.life) state.parts.splice(i, 1);
}
}
render(state, ts);
renderInfo(state);
if (!paused && state.status === 'rally' && hintEl.textContent) hintEl.textContent = '';
rafId = requestAnimationFrame(loop);
}
function stopLoop() {
running = false;
if (rafId) cancelAnimationFrame(rafId);
rafId = null;
}
let lastFitGeo = '';
function fitCanvas() {
const dpr = window.devicePixelRatio || 1;
const box = canvas.parentElement;
let geo, apply;
if (isFs) {
let used = 26;
['.poke-card-head', '.brick-info', '.pong-foot'].forEach(sel => {
const el = panel.querySelector(sel);
if (el && el.offsetHeight) used += el.offsetHeight;
});
const cs = getComputedStyle(panel);
const availW = window.innerWidth - 20 - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
const availH = Math.max(160, window.innerHeight - used - (parseFloat(cs.paddingTop) || 0) - (parseFloat(cs.paddingBottom) || 0) - 14);
let cw, ch;
if (window.innerHeight >= window.innerWidth) {
ch = availH; cw = Math.round(ch * W / H);
if (cw > availW) { cw = availW; ch = Math.round(cw * H / W); }
} else {
cw = availW; ch = Math.round(cw * H / W);
if (ch > availH) { ch = availH; cw = Math.round(ch * W / H); }
}
geo = 'fs|' + dpr + '|' + cw + 'x' + ch;
apply = function () {
canvas.width = W * dpr;
canvas.height = H * dpr;
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
canvas.style.width = cw + 'px';
canvas.style.height = ch + 'px';
if (box) { box.style.width = cw + 'px'; box.style.height = ch + 'px'; }
};
} else {
const rect = canvas.getBoundingClientRect();
if (rect.width === 0) return;
geo = 'nf|' + dpr + '|' + rect.width;
apply = function () {
canvas.width = W * dpr;
canvas.height = H * dpr;
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
canvas.style.width = '';
canvas.style.height = '';
if (box) { box.style.width = ''; box.style.height = ''; }
};
}
if (geo === lastFitGeo) return;
lastFitGeo = geo;
apply();
}
function showOverlay(title, body, btn) {
if (!overlayEl) return;
if (overlayTitleEl) overlayTitleEl.innerHTML = title || '';
if (overlayBodyEl) overlayBodyEl.innerHTML = body || '';
if (overlayBtnEl) overlayBtnEl.textContent = btn || '开始';
overlayEl.hidden = false;
}
function hideOverlay() { if (overlayEl) overlayEl.hidden = true; }
function startGame() {
state = newState((diffSel && diffSel.value) || 'easy');
hideOverlay();
if (overlayCloseBtn) overlayCloseBtn.hidden = true;
fitCanvas();
paused = false;
if (pauseBtn) pauseBtn.textContent = '⏸';
if (hintEl) hintEl.textContent = '';
state.status = 'serve';
state.serveAt = performance.now() + 900;
running = true; lastTs = 0; acc = 0;
if (rafId) cancelAnimationFrame(rafId);
rafId = requestAnimationFrame(loop);
}
function togglePause() {
if (!state || state.status === 'over' || state.status === 'serve') return;
paused = !paused;
if (paused) {
stopLoop();
if (pauseBtn) pauseBtn.textContent = '▶';
if (hintEl) hintEl.textContent = '已暂停';
} else {
running = true; lastTs = 0; acc = 0;
if (rafId) cancelAnimationFrame(rafId);
rafId = requestAnimationFrame(loop);
if (pauseBtn) pauseBtn.textContent = '⏸';
if (hintEl) hintEl.textContent = '';
}
}
let isFs = false;        // 视觉全屏态（真全屏或 CSS 兜底，控制 brick-fs 类与画布适配）
let _nativeFs = false;   // 当前处于元素级原生全屏
function fsApiAvailable() {
const el = document.documentElement;
return typeof el.requestFullscreen === 'function' || typeof el.webkitRequestFullscreen === 'function';
}
function isNativeFs() {
return !!(document.fullscreenElement || document.webkitFullscreenElement);
}
function requestNativeFs() {
try {
const el = panel;
if (el.requestFullscreen) return el.requestFullscreen({ navigationUI: 'hide' });
if (el.webkitRequestFullscreen) return el.webkitRequestFullscreen();
} catch (e) {}
return null;
}
function exitNativeFs() {
try {
if (document.exitFullscreen) document.exitFullscreen();
else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
} catch (e) {}
}
let _savedAppFs = null;
function snapshotAppFs() {
try {
const el = document.getElementById('sf-fullscreen');
_savedAppFs = {
checked: el ? el.checked : null,
fsKey: localStorage.getItem((window.activePrefix && window.activePrefix() || 'xy-home-v2') + ':fullscreen-enabled'),
fbKey: localStorage.getItem((window.activePrefix && window.activePrefix() || 'xy-home-v2') + ':fullscreen-fallback')
};
} catch (e) { _savedAppFs = null; }
}
function restoreAppFs() {
if (!_savedAppFs) return;
const snap = _savedAppFs; _savedAppFs = null;
setTimeout(() => {
try {
const pre = window.activePrefix && window.activePrefix() || 'xy-home-v2';
if (snap.fsKey === null) localStorage.removeItem(pre + ':fullscreen-enabled');
else localStorage.setItem(pre + ':fullscreen-enabled', snap.fsKey);
if (snap.fbKey === null) localStorage.removeItem(pre + ':fullscreen-fallback');
else localStorage.setItem(pre + ':fullscreen-fallback', snap.fbKey);
const el = document.getElementById('sf-fullscreen');
if (el && !isNativeFs()) {
const target = snap.checked === true || String(snap.fsKey) === '1';
if (el.checked !== target) el.checked = target;   // 触发其 MutationObserver 回写一致状态
}
} catch (e) {}
}, 1100);   // 避开 fullscreen.js handleFsExit 的 700ms 延迟决策
}
function exitFsVisual() {
isFs = false;
panel.classList.remove('brick-fs');
if (fsBtn) fsBtn.textContent = '⛶';
setTimeout(() => { if (panel && !panel.hidden) fitCanvas(); }, 60);
}
function toggleFs() {
if (isNativeFs()) { exitNativeFs(); return; }   // 真全屏中 → 退出（fullscreenchange 里收尾）
if (isFs) { exitFsVisual(); return; }           // CSS 兜底全屏中再点 = 退出兜底
isFs = true;
panel.classList.add('brick-fs');
if (fsBtn) fsBtn.textContent = '⤢';
if (fsApiAvailable()) {
snapshotAppFs();
const p = requestNativeFs();
if (p && p.then) {
p.then(() => {
_nativeFs = true;
try { if (screen.orientation && screen.orientation.lock) { const lp = screen.orientation.lock('portrait'); if (lp && lp.catch) lp.catch(() => {}); } } catch (e) {}
}, () => {});
}
}
setTimeout(() => { if (panel && !panel.hidden) fitCanvas(); }, 80);
}
['fullscreenchange', 'webkitfullscreenchange'].forEach(evName => {
document.addEventListener(evName, () => {
if (_nativeFs && !isNativeFs()) {
_nativeFs = false;
restoreAppFs();
if (!panel.hidden) exitFsVisual();
else { isFs = false; panel.classList.remove('brick-fs'); if (fsBtn) fsBtn.textContent = '⛶'; }
}
});
});
function inputX(clientX) {
if (!state || state.status === 'over') return;
const rect = canvas.getBoundingClientRect();
const x = (clientX - rect.left) / rect.width * W;
state.player.targetX = clampPlayerX(x);
}
let touching = false;
canvas.addEventListener('touchstart', (e) => {
if (!running || paused) return;
touching = true;
const t = e.touches[0];
if (t) inputX(t.clientX);
e.preventDefault();
}, { passive: false });
canvas.addEventListener('touchmove', (e) => {
if (!running || paused || !touching) return;
const t = e.touches[0];
if (t) inputX(t.clientX);
e.preventDefault();
}, { passive: false });
canvas.addEventListener('touchend', () => { touching = false; });
canvas.addEventListener('mousedown', (e) => { if (running && !paused) { touching = true; inputX(e.clientX); } });
canvas.addEventListener('mousemove', (e) => { if (running && !paused && touching) inputX(e.clientX); });
window.addEventListener('mouseup', () => { touching = false; });
const keys = { left: false, right: false };
function keyToDir(k) {
if (k === 'a' || k === 'arrowleft') return 'left';
if (k === 'd' || k === 'arrowright') return 'right';
return null;
}
document.addEventListener('keydown', (e) => {
if (!running || paused || !panel || panel.hidden) return;
const dir = keyToDir(e.key.toLowerCase());
if (dir) { keys[dir] = true; e.preventDefault(); }
});
document.addEventListener('keyup', (e) => {
const dir = keyToDir(e.key.toLowerCase());
if (dir) keys[dir] = false;
});
window.addEventListener('blur', () => { keys.left = false; keys.right = false; });
if (diffSel) diffSel.addEventListener('change', () => {
if (state && state.status !== 'over') state.params = DIFFS[diffSel.value] || DIFFS.easy;
});
if (ballsSel) ballsSel.addEventListener('change', () => {
const target = targetBallCount();
try { localStorage.setItem(ballsPrefKey(), String(target)); } catch (e) {}
if (state && state.status === 'rally' && state.lives > 0) {
while (state.balls.length > target) {
const extra = state.balls.pop();
if (state.aiBall === extra) { state.aiBall = null; state.prevAiVy = 0; }
}
while (state.balls.length < target) {
const nb = newBallObj();
launchBall(state, nb, state.balls.length, target, performance.now());
state.balls.push(nb);
}
}
});
if (soundBtn) soundBtn.addEventListener('click', (e) => {
e.stopPropagation();
soundOn = !soundOn;
soundBtn.textContent = soundOn ? '🔊' : '🔇';
soundBtn.style.opacity = soundOn ? '' : '.5';
});
let resumeFn = null;
if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closeBrickPanel(); });
if (overlayBtnEl) overlayBtnEl.addEventListener('click', (e) => {
e.stopPropagation();
if (resumeFn) { const f = resumeFn; resumeFn = null; f(); }
else startGame();
});
function armResume(fn) { resumeFn = fn; }
if (overlayCloseBtn) overlayCloseBtn.addEventListener('click', (e) => {
e.stopPropagation();
if (resumeFn) { resumeFn = null; startGame(); }
else closeBrickPanel();
});
if (pauseBtn) pauseBtn.addEventListener('click', (e) => { e.stopPropagation(); togglePause(); });
if (fsBtn) fsBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleFs(); });
document.addEventListener('visibilitychange', () => {
if (document.visibilityState === 'hidden') {
if (running && !paused && state && state.status !== 'over') {
if (state.status === 'rally') { saveGame(); togglePause(); }
else saveGame();
}
return;
}
if (state && !paused && running && (state.status === 'serve' || state.status === 'clearing')) {
state.serveAt = performance.now() + 900;
}
});
function savedKey() { return (window.activePrefix && window.activePrefix() || 'xy-home-v2') + ':brick-saved'; }
function canPersist(s) { return !!(s && s.status !== 'over' && s.lives > 0 && (s.bricksCleared + s.score > 0)); }
function saveGame() {
try {
if (!canPersist(state)) { localStorage.removeItem(savedKey()); return; }
const c = JSON.parse(JSON.stringify(state));
c.floaters = []; c.parts = []; c.taBubble = null;   // 纯视觉瞬时字段不入档
c.balls.forEach((b) => { b.trail = []; });
localStorage.setItem(savedKey(), JSON.stringify(c));
} catch (e) {}
}
function loadSavedBrick() {
try {
const raw = localStorage.getItem(savedKey());
if (!raw) return null;
const s = JSON.parse(raw);
if (!s || !s.params || !s.player || !s.dream || s.status === 'over' || !(s.lives > 0)) { clearSavedBrick(); return null; }
return s;
} catch (e) { return null; }
}
function clearSavedBrick() { try { localStorage.removeItem(savedKey()); } catch (e) {} }
window.__brickDebug = {
get state() { return state; },
get running() { return running; },
get paused() { return paused; },
get W() { return W; },
get H() { return H; }
};
window.openBrickPanel = function () {
if (!panel) return;
let name = taName();
try {
const st = window.activeStore && window.activeStore();
name = (st && (st.get('lbl-partner') || st.get('cs-lbl-partner'))) || name;
} catch (e) {}
if (partnerNameEl) partnerNameEl.textContent = name;
if (footNameEl) footNameEl.textContent = name;
if (isFs) toggleFs();
panel.hidden = false;
lastFitGeo = '';   // #784 打开必重铺（原实现每次 fitCanvas 都重建位图＝顺带清台，幂等闸门后显式保留该语义）
fitCanvas();
stopLoop();
paused = false;
if (pauseBtn) pauseBtn.textContent = '⏸';
if (state && state.status !== 'over' && state.lives > 0 && state.bricksCleared + state.score > 0) {
showOverlay(T('双人打砖块'), '<div class="pong-start-tip">进行中 · ' + state.score + ' 分 · 第 ' + state.level + ' 层</div>', '继续');
armResume(function () {
hideOverlay();
if (state.status === 'serve' || state.status === 'clearing') state.serveAt = performance.now() + 900;
paused = false;
running = true; lastTs = 0; acc = 0;
if (rafId) cancelAnimationFrame(rafId);
rafId = requestAnimationFrame(loop);
if (pauseBtn) pauseBtn.textContent = '⏸';
});
if (overlayCloseBtn) { overlayCloseBtn.hidden = false; overlayCloseBtn.textContent = '新开局'; }
return;
}
if (!state || state.status === 'over') {
const sv = loadSavedBrick();
if (sv) {
state = sv;
showOverlay(T('双人打砖块'), '<div class="pong-start-tip">有未完成的对局 · ' + state.score + ' 分 · 第 ' + state.level + ' 层</div>', '继续');
armResume(function () {
hideOverlay();
if (state.status === 'serve' || state.status === 'clearing') state.serveAt = performance.now() + 900;
else if (state.status === 'rally') state.lastBrickAt = performance.now();   // 看门狗重新计时
paused = false;
running = true; lastTs = 0; acc = 0;
if (rafId) cancelAnimationFrame(rafId);
rafId = requestAnimationFrame(loop);
if (pauseBtn) pauseBtn.textContent = '⏸';
});
if (overlayCloseBtn) { overlayCloseBtn.hidden = false; overlayCloseBtn.textContent = '新开局'; }
return;
}
}
const best = loadBest();
armResume(null);
try {
const savedBalls = Number(localStorage.getItem(ballsPrefKey()));
if (savedBalls >= 1 && savedBalls <= 3 && ballsSel) ballsSel.value = String(savedBalls);
} catch (e) {}
const bn = targetBallCount();
showOverlay(T('双人打砖块'),
'<div class="pong-start-tip">你和' + T('TA') + '各守半场共接' + (bn > 1 ? bn + ' 颗球' : '同一颗球') + '<br>清光砖块进入下一层 · 共 3 次失误机会</div>' +
'<div class="pong-start-ctrl">按住画面左右拖动</div>' +
(best > 0 ? '<div class="pong-end-stat">历史最佳 ' + best + ' 分</div>' : ''),
'开始');
if (overlayCloseBtn) overlayCloseBtn.hidden = true;
};
window.closeBrickPanel = function () {
if (canPersist(state)) saveGame();   // FIX 2026-09-16：跨刷新存档（原关面板只停循环不落盘）
stopLoop();
if (isNativeFs()) { exitNativeFs(); }        // 真全屏 → 退出（fullscreenchange 收尾视觉）
else if (isFs) { exitFsVisual(); }
if (panel) panel.hidden = true;
};
document.addEventListener('contact-switched', () => { try { closeBrickPanel(); } catch (e) {} });
let refitSettle = 0;
function onViewportChange() {
clearTimeout(refitSettle);
refitSettle = setTimeout(function () { if (panel && !panel.hidden) fitCanvas(); }, 280);
}
window.addEventListener('resize', onViewportChange);
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("breakout.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("breakout.js"); try { console.error("[JS] breakout.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[breakout.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/connect-four.js ===== */
(function () { try {
(function () {
const panel = document.getElementById('chat-c4-panel');
if (!panel) return;
const boardEl = document.getElementById('c4-board');
const stageEl = document.getElementById('c4-stage');
const statusEl = document.getElementById('c4-status');
const overlayEl = document.getElementById('c4-overlay');
const ovTitleEl = document.getElementById('c4-ov-title');
const ovBodyEl = document.getElementById('c4-ov-body');
const startBtn = document.getElementById('c4-btn-start');
const endBtn = document.getElementById('c4-btn-end');
const soundBtn = document.getElementById('c4-sound');
const closeBtn = document.getElementById('c4-close');
const fsBtn = document.getElementById('c4-fs');
let isFs = false;
function toggleFs() {
isFs = !isFs;
panel.classList.toggle('game-fs', isFs);
if (fsBtn) fsBtn.textContent = isFs ? '⤢' : '⛶';
setTimeout(() => { try { if (typeof fitBoard === 'function') fitBoard(); } catch (e) {} }, 60);
}
if (fsBtn) fsBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleFs(); });
const partnerNameEl = document.getElementById('c4-partner-name');
const sideNameEl = document.getElementById('c4-side-name');
const COLS = 7, ROWS = 6;
const THINK_MIN = 550, THINK_VAR = 600;
const DIFFS = {
casual: {
label: '休闲', tip: 'TA 让着你，轻松玩',
w: { normal: 0.35, serious: 0.05, sandbag: 0.35, blunder: 0.25 },
take: { serious: 0.7, normal: 0.4, sandbag: 0.2, blunder: 0.25 },
block: { serious: 0.6, normal: 0.4, sandbag: 0.15, blunder: 0.12 },
floor: 4
},
daily: {
label: '日常', tip: 'TA 像普通人，时好时坏',
w: { normal: 0.5, serious: 0.2, sandbag: 0.15, blunder: 0.15 },
take: { serious: 0.95, normal: 0.6, sandbag: 0.25, blunder: 0.3 },
block: { serious: 0.9, normal: 0.62, sandbag: 0.22, blunder: 0.18 },
floor: 3
},
serious: {
label: '认真', tip: 'TA 想赢，有挑战',
w: { normal: 0.35, serious: 0.55, sandbag: 0.05, blunder: 0.05 },
take: { serious: 0.98, normal: 0.8, sandbag: 0.4, blunder: 0.5 },
block: { serious: 0.96, normal: 0.82, sandbag: 0.4, blunder: 0.45 },
floor: 2
}
};
const DIFF_ORDER = ['casual', 'daily', 'serious'];
let selDiff = 'daily';
const T = window.taFit || function (x) { return x; };
function prefix() { return (window.activePrefix && window.activePrefix()) || 'xy-home-v2'; }
let audioCtx = null, soundOn = true;
function beep(freq, dur, vol) {
if (!soundOn) return;
try {
if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const play = () => {
try {
const o = audioCtx.createOscillator(), g = audioCtx.createGain();
o.frequency.value = freq; o.type = 'sine';
g.gain.value = vol || 0.16;
o.connect(g); g.connect(audioCtx.destination);
const t = audioCtx.currentTime;
g.gain.setValueAtTime(g.gain.value, t);
g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
o.start(t); o.stop(t + dur);
} catch (e) {}
};
if (audioCtx.state === 'running') { play(); return; }
const r = audioCtx.resume();
if (r && r.then) r.then(play).catch(() => play());
else play();
} catch (e) {}
}
const sfxDropYou = () => beep(340, 0.09, 0.18);
const sfxDropTa = () => beep(262, 0.09, 0.18);
const sfxFull = () => beep(180, 0.06, 0.12);
const sfxWin = () => { beep(660, 0.14, 0.2); setTimeout(() => beep(880, 0.2, 0.2), 130); };
const sfxLose = () => { beep(300, 0.14, 0.18); setTimeout(() => beep(220, 0.2, 0.18), 130); };
const sfxDraw = () => beep(440, 0.12, 0.16);
let st = null;
let thinkT = null;
let cellPx = 44;
const THINK_LINES = ['TA正在想……', 'TA盯着棋盘看了一会儿', 'TA托着下巴琢磨'];
function newState() {
return {
grid: [],                 // grid[r][c]：0 空 / 1 玩家 / 2 TA（r=0 顶行）
turn: 1,
over: false,
started: false,
lock: false,
moves: 0,
winCells: null,
mode: 'normal',           // TA 本回合行为状态（每回合重抽）
lastTaCol: null,
missedBlocks: 0           // 玩家威胁被无视的连续次数（底线计数）
};
}
function newGrid() {
const g = [];
for (let r = 0; r < ROWS; r++) { g.push([0, 0, 0, 0, 0, 0, 0]); }
return g;
}
function statsKey() { return prefix() + ':c4-stats'; }
function loadStats() {
const d = { w: 0, l: 0, d: 0, nextFirst: 'you', lastDiff: 'daily' };
try {
const raw = localStorage.getItem(statsKey());
if (raw) { const v = JSON.parse(raw); if (v && typeof v === 'object') return Object.assign(d, v); }
} catch (e) {}
return d;
}
function saveStats(s) { try { localStorage.setItem(statsKey(), JSON.stringify(s)); } catch (e) {} }
function statsLine() {
const s = loadStats();
return '累计战绩 你 ' + s.w + '胜 · ' + T('TA') + ' ' + s.l + '胜 · ' + s.d + '平';
}
function dropRow(grid, c) {
if (c < 0 || c >= COLS || grid[0][c] !== 0) return -1;
for (let r = ROWS - 1; r >= 0; r--) { if (grid[r][c] === 0) return r; }
return -1;
}
const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];
function winLineAt(grid, r, c, side) {
for (let d = 0; d < DIRS.length; d++) {
const dr = DIRS[d][0], dc = DIRS[d][1];
const cells = [[r, c]];
for (let s = -1; s <= 1; s += 2) {
let rr = r + dr * s, cc = c + dc * s;
while (rr >= 0 && rr < ROWS && cc >= 0 && cc < COLS && grid[rr][cc] === side) {
cells.push([rr, cc]);
rr += dr * s; cc += dc * s;
}
}
if (cells.length >= 4) return cells;
}
return null;
}
function isFull(grid) {
for (let c = 0; c < COLS; c++) { if (grid[0][c] === 0) return false; }
return true;
}
function legalCols(grid) {
const out = [];
for (let c = 0; c < COLS; c++) { if (grid[0][c] === 0) out.push(c); }
return out;
}
function winningCols(grid, side) {
const out = [];
for (let c = 0; c < COLS; c++) {
const r = dropRow(grid, c);
if (r < 0) continue;
grid[r][c] = side;
if (winLineAt(grid, r, c, side)) out.push(c);
grid[r][c] = 0;
}
return out;
}
function pickTaCol(mode) {
const grid = st.grid;
const legal = legalCols(grid);
if (!legal.length) return -1;
const randOf = (arr) => arr[Math.floor(Math.random() * arr.length)];
const myWins = winningCols(grid, 2);
const pThreats = winningCols(grid, 1);
let col = null;
const take = DIFFS[selDiff].take, blk = DIFFS[selDiff].block;
if (mode === 'serious') {
if (myWins.length && Math.random() < take.serious) col = randOf(myWins);
else if (pThreats.length && Math.random() < blk.serious) col = randOf(pThreats);
} else if (mode === 'normal') {
if (myWins.length && Math.random() < take.normal) col = randOf(myWins);
else if (pThreats.length && Math.random() < blk.normal) col = randOf(pThreats);
} else if (mode === 'sandbag') {
let pool = legal.slice();
if (myWins.length && Math.random() < 0.8) pool = pool.filter((c) => myWins.indexOf(c) < 0);
if (pThreats.length && Math.random() < 0.75) pool = pool.filter((c) => pThreats.indexOf(c) < 0);
col = pool.length ? randOf(pool) : null;
} else { // blunder：人式失误，纯随机忽略局势；偶尔连着往相近列下
if (st.lastTaCol != null && Math.random() < 0.35) {
const near = [st.lastTaCol - 1, st.lastTaCol, st.lastTaCol + 1].filter((c) => legal.indexOf(c) >= 0);
if (near.length) col = randOf(near);
}
}
if (col == null) col = randOf(legal);
return col;
}
function applyFloor(col) {
const pThreats = winningCols(st.grid, 1), myWins = winningCols(st.grid, 2);
const isBlock = pThreats.indexOf(col) >= 0;
const isWin = myWins.indexOf(col) >= 0;
if (!isBlock && !isWin && pThreats.length) {
st.missedBlocks++;
if (st.missedBlocks > DIFFS[selDiff].floor) return pThreats[Math.floor(Math.random() * pThreats.length)];
}
if (isBlock) st.missedBlocks = 0;
return col;
}
function rollMode() {
const w = DIFFS[selDiff].w;
const r = Math.random();
if (r < w.normal) return 'normal';
if (r < w.normal + w.serious) return 'serious';
if (r < w.normal + w.serious + w.sandbag) return 'sandbag';
return 'blunder';
}
function buildBoard() {
boardEl.innerHTML = '';
for (let c = 0; c < COLS; c++) {
const col = document.createElement('div');
col.className = 'c4-col';
col.setAttribute('data-col', String(c));
for (let r = 0; r < ROWS; r++) {
const cell = document.createElement('div');
cell.className = 'c4-cell';
cell.setAttribute('data-r', String(r));
col.appendChild(cell);
}
boardEl.appendChild(col);
}
}
function fitBoard() {
if (!stageEl || panel.hidden) return;
const w = stageEl.clientWidth;
if (!w) return;
cellPx = Math.max(30, Math.min(48, Math.floor(w / COLS)));
boardEl.style.width = (cellPx * COLS) + 'px';
const cells = boardEl.querySelectorAll('.c4-cell');
for (let i = 0; i < cells.length; i++) cells[i].style.height = cellPx + 'px';
}
function cellAt(r, c) {
const col = boardEl.children[c];
return col ? col.children[r] : null;
}
function fastMul() { return (window.__c4Debug && window.__c4Debug.fast) ? 0.05 : 1; }
function animateDrop(r, c, side, cb) {
const cell = cellAt(r, c);
const disc = document.createElement('span');
disc.className = 'c4-disc ' + (side === 1 ? 'c4-you' : 'c4-ta');
const dist = (r + 1) * cellPx;
const dur = Math.round((110 + r * 42) * fastMul());
disc.style.transform = 'translateY(-' + dist + 'px)';
disc.style.transitionDuration = dur + 'ms';
cell.appendChild(disc);
requestAnimationFrame(() => { requestAnimationFrame(() => { disc.style.transform = ''; }); });
setTimeout(() => {
disc.classList.add('c4-land');
if (cb) cb();
}, dur + Math.round(70 * fastMul()) + 20);
}
function setStatus(html) { if (statusEl) statusEl.innerHTML = html; }
function escName() { const n = String(T('TA')); const d = document.createElement('div'); d.textContent = n; return d.innerHTML; }
function dot(side) { return '<i class="c4-dot ' + (side === 1 ? 'c4-dot-you' : 'c4-dot-ta') + '"></i>'; }
function showTurnStatus() {
if (!statusEl) return;
if (st.over) return;
setStatus(st.turn === 1 ? dot(1) + '你的回合' : escName() + '正在想……');
}
function clearBoardDom() {
boardEl.querySelectorAll('.c4-disc').forEach((d) => d.remove());
boardEl.querySelectorAll('.c4-wincol').forEach((el) => el.classList.remove('c4-wincol'));
}
function newGame() {
clearTimeout(thinkT); thinkT = null;
st = newState();
st.grid = newGrid();
st.started = true;
clearBoardDom();
hideOverlay();
const s = loadStats();
st.turn = s.nextFirst === 'ta' ? 2 : 1;
setStatus(st.turn === 1 ? dot(1) + '你的回合，点击一列落子' : T('TA') + '先手');
if (st.turn === 2) scheduleTaMove(Math.max(THINK_MIN, 700));
}
function scheduleTaMove(delay) {
clearTimeout(thinkT);
const line = THINK_LINES[Math.floor(Math.random() * THINK_LINES.length)];
setStatus(T(line).replace('TA', escName()));
thinkT = setTimeout(taMove, Math.round(delay * fastMul()));
}
function taMove() {
if (!st || st.over || st.turn !== 2) return;
st.mode = rollMode();
let col = pickTaCol(st.mode);
if (col < 0) return;
col = applyFloor(col);
const r = dropRow(st.grid, col);
if (r < 0) return;
st.lock = true;
st.lastTaCol = col;
st.grid[r][col] = 2;
st.moves++;
sfxDropTa();
animateDrop(r, col, 2, () => {
const line = winLineAt(st.grid, r, col, 2);
if (line) { highlightWin(line); endGame(2); return; }
if (isFull(st.grid)) { endGame(0); return; }
st.turn = 1; st.lock = false;
showTurnStatus();
});
}
function playerDrop(c) {
if (!st || !st.started || st.over || st.lock || st.turn !== 1) return;
const r = dropRow(st.grid, c);
if (r < 0) {
sfxFull();
const colEl = boardEl.children[c];
if (colEl) { colEl.classList.remove('c4-shake'); void colEl.offsetWidth; colEl.classList.add('c4-shake'); }
setStatus(dot(1) + '这一列已经满了');
return;
}
st.lock = true;
st.grid[r][c] = 1;
st.moves++;
sfxDropYou();
animateDrop(r, c, 1, () => {
const line = winLineAt(st.grid, r, c, 1);
if (line) { highlightWin(line); endGame(1); return; }
if (isFull(st.grid)) { endGame(0); return; }
st.turn = 2;
if (!panel.hidden) scheduleTaMove(THINK_MIN + Math.random() * THINK_VAR);
});
}
function highlightWin(cells) {
st.winCells = cells;
for (let i = 0; i < cells.length; i++) {
const cell = cellAt(cells[i][0], cells[i][1]);
if (cell) { cell.classList.add('c4-wincol'); const d = cell.querySelector('.c4-disc'); if (d) d.classList.add('c4-win'); }
}
}
function endGame(winner) {
st.over = true; st.lock = false;
clearTimeout(thinkT); thinkT = null;
const s = loadStats();
if (winner === 1) { s.w++; s.nextFirst = 'ta'; }
else if (winner === 2) { s.l++; s.nextFirst = 'you'; }
else { s.d++; s.nextFirst = Math.random() < 0.5 ? 'you' : 'ta'; }   // 平局下一局随机先手
saveStats(s);
if (winner === 1) sfxWin(); else if (winner === 2) sfxLose(); else sfxDraw();
var coinLine4 = '';
try {
var COIN_CAP = 10400;
var d4 = new Date();
var day4 = d4.getFullYear() + '-' + (d4.getMonth() + 1) + '-' + d4.getDate();
var ck4 = (window.activePrefix && window.activePrefix() || 'xy-home-v2') + ':ml2_coin_c4_' + day4;
var cur4 = Number(localStorage.getItem(ck4)) || 0;
if (cur4 < COIN_CAP) {
var c4WinFen = Math.random() < 0.2 ? 5200 : 1314;
var c4Mult = (window.arcadeMult && window.arcadeMult('c4')) || 1;
var real4 = Math.min((winner === 0 ? 520 : c4WinFen) * c4Mult, COIN_CAP - cur4);
try { localStorage.setItem(ck4, String(cur4 + real4)); } catch (e2) {}
if (real4 > 0 && typeof window.giftWalletChange === 'function') {
if (window.giftWalletChange(real4, real4, '四子棋')) {
coinLine4 = '🪙 双方心意币各 +¥' + (real4 / 100).toFixed(2);
}
}
}
} catch (e) {}
var c4Drop = null;
try {
if (window.arcadeMarkLuckyPlayed) window.arcadeMarkLuckyPlayed('c4');
if (winner === 1 && window.arcadeTryDrop) c4Drop = window.arcadeTryDrop('c4');
} catch (e) {}
const title = winner === 1 ? '🏆 你赢了！' : winner === 2 ? T('TA') + '赢了' : '平局';
const body =
'<div class="pong-end-stat">本局共 ' + st.moves + ' 手</div>' +
'<div class="pong-end-stat">' + statsLine() + '</div>' +
'<div class="pong-end-stat">下一局 ' + (s.nextFirst === 'you' ? '你' : T('TA')) + '先手</div>' +
(coinLine4 ? '<div class="pong-end-stat">' + coinLine4 + '</div>' : '') +
(c4Drop ? '<div class="pong-end-stat">🎁 掉落限定摆件「' + c4Drop.name + '」</div>' : '') +
pillsHtml() +
'<div class="ms-cur">' + diffHint() + '</div>';
showOverlay(title, body, '再来一局');
if (startBtn) startBtn.textContent = '再来一局';
if (endBtn) endBtn.hidden = false;
setStatus(winner === 1 ? '🎉 你赢了！' : winner === 2 ? escName() + '赢了这一局' : '这局没有分出胜负');
try {
const resTxt = winner === 1 ? '你赢' : winner === 2 ? T('TA') + '赢' : '平局';
const c4Stats = ['本局共 ' + st.moves + ' 手', '累计战绩 你 ' + s.w + '胜 · {ta} ' + s.l + '胜 · ' + s.d + '平',
'下一局 ' + (s.nextFirst === 'you' ? '你' : '{ta}') + '先手'].concat(coinLine4 ? [coinLine4] : []).concat(c4Drop ? ['🎁 掉落限定摆件「' + c4Drop.name + '」'] : []);
if (window.chatAddSystem) window.chatAddSystem(T('四子棋') + ' · ' + resTxt, { special: 'c4', game: {
name: '四子棋',
outcome: winner === 1 ? 'win' : winner === 2 ? 'lose' : 'draw',
result: winner === 1 ? '你赢了！' : winner === 2 ? '{ta}赢了' : '平局',
stats: c4Stats
} });
const grp = winner === 1 ? '游戏失败·回应' : winner === 2 ? '游戏胜利·回应' : '游戏平局·回应';
const fb = winner === 1 ? ['让你赢啦，再来？'] : winner === 2 ? ['我赢啦，再来一局吗'] : ['平局，再来一局？'];
const pool = window.getInteractPool ? window.getInteractPool(grp, fb) : fb;
const say = pool.length ? pool[Math.floor(Math.random() * pool.length)] : ''; // #1515 整组停用＝静默（四子棋）
if (say) setTimeout(() => {
try { if (window.chatAddIn) window.chatAddIn(say, { silent: true }); } catch (e) {}
}, 800);
} catch (e) {}
}
function showOverlay(title, body, btnText) {
if (!overlayEl) return;
if (ovTitleEl) ovTitleEl.innerHTML = title || '';
if (ovBodyEl) ovBodyEl.innerHTML = body || '';
if (startBtn && btnText) startBtn.textContent = btnText;
overlayEl.hidden = false;
}
function showStartOverlay() {
const s = loadStats();
showOverlay('四子棋',
pillsHtml() +
'<div class="ms-cur" id="c4-cur">' + diffHint() + '</div>' +
'<div class="c4-start-tip">你执 🔵 · ' + T('TA') + '执 🟡<br>轮流点击一列落子，先连成四子的一方获胜</div>' +
'<div class="c4-start-note">🎲 ' + T('TA') + '每回合状态随机——认真/正常/放水/失误</div>' +
(s.w + s.l + s.d > 0 ? '<div class="pong-end-stat">' + statsLine() + '</div>' : ''),
s.w + s.l + s.d > 0 ? '再来一局' : '开始对局');
if (endBtn) endBtn.hidden = true;
}
function pillsHtml() {
return '<div class="ms-diffs">' + DIFF_ORDER.map((k) => {
const d = DIFFS[k];
return '<button class="ms-diff' + (k === selDiff ? ' on' : '') + '" data-diff="' + k + '" type="button" title="' + d.tip + '">' + d.label + '</button>';
}).join('') + '</div>';
}
function diffHint() { return '当前：' + DIFFS[selDiff].label + ' · ' + DIFFS[selDiff].tip; }
function hideOverlay() { if (overlayEl) overlayEl.hidden = true; if (endBtn) endBtn.hidden = true; }
buildBoard();   // 棋盘 DOM 只建一次（newGame 只清棋子不动结构）
boardEl.addEventListener('click', (e) => {
e.stopPropagation();
const colEl = e.target.closest('.c4-col');
if (!colEl) return;
playerDrop(parseInt(colEl.getAttribute('data-col'), 10) || 0);
});
if (startBtn) startBtn.addEventListener('click', (e) => { e.stopPropagation(); newGame(); });
if (endBtn) endBtn.addEventListener('click', (e) => { e.stopPropagation(); closeC4Panel(); });
if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closeC4Panel(); });
if (ovBodyEl) ovBodyEl.addEventListener('click', (e) => {
const pill = e.target.closest('.ms-diff');
if (!pill) return;
e.stopPropagation();
const k = pill.getAttribute('data-diff');
if (!DIFFS[k]) return;
selDiff = k;
const stat = loadStats();
stat.lastDiff = k;
saveStats(stat);
const pills = ovBodyEl.querySelectorAll('.ms-diff');
pills.forEach((p) => { p.classList.toggle('on', p.getAttribute('data-diff') === k); });
const curEl = document.getElementById('c4-cur');
if (curEl) curEl.textContent = diffHint();
else { const c2 = ovBodyEl.querySelector('.ms-cur'); if (c2) c2.textContent = diffHint(); }
});
if (soundBtn) soundBtn.addEventListener('click', (e) => {
e.stopPropagation();
soundOn = !soundOn;
soundBtn.textContent = soundOn ? '🔊' : '🔇';
soundBtn.classList.toggle('pong-sound-off', !soundOn);
});
function setNames() {
let name = T('TA');
try {
const s = window.activeStore && window.activeStore();
name = (s && (s.get('lbl-partner') || s.get('cs-lbl-partner'))) || name;
} catch (e) {}
if (partnerNameEl) partnerNameEl.textContent = name;
if (sideNameEl) sideNameEl.textContent = name;
}
window.openC4Panel = function () {
try { if (isFs) toggleFs(); } catch (e) {}
if (!boardEl.children.length) { try { buildBoard(); } catch (e) {} }
panel.hidden = false;
try { const s = loadStats(); if (DIFFS[s.lastDiff]) selDiff = s.lastDiff; } catch (e) {}
try { setNames(); } catch (e) {}
try { fitBoard(); } catch (e) {}
if (st && st.started && !st.over) {
if (st.turn === 2 && !thinkT) scheduleTaMove(THINK_MIN + Math.random() * THINK_VAR);
else if (st.turn === 1) showTurnStatus();
return;
}
showStartOverlay();
setStatus('点击「开始对局」');
};
function closeC4Panel() {
clearTimeout(thinkT); thinkT = null;
if (panel) panel.hidden = true;
}
window.closeC4Panel = closeC4Panel;
document.addEventListener('contact-switched', () => { try { closeC4Panel(); } catch (e) {} });
window.addEventListener('resize', () => { if (!panel.hidden) fitBoard(); });
(function bindEntry() {
const btn = document.getElementById('more-c4');
if (!btn) return;
btn.addEventListener('click', (e) => {
e.stopPropagation();
const mp = document.getElementById('chat-more-panel');
if (mp) mp.hidden = true;
const hideIds = ['poke-card', 'emoji-panel', 'chat-search', 'chat-divine-panel', 'chat-decision-panel', 'chat-gdecision-panel', 'chat-rps-panel', 'chat-rp-panel', 'chat-call-panel', 'chat-snake-panel'];
hideIds.forEach((id) => { const el = document.getElementById(id); if (el) el.hidden = true; });
try { if (window.closeAvlib) window.closeAvlib(); } catch (err) {}
try { if (window.closePongPanel) window.closePongPanel(); } catch (err) {}
try { openC4Panel(); } catch (err) {
try { panel.hidden = false; showStartOverlay(); setStatus('点击「开始对局」'); } catch (e2) {}
try { console.error('[c4] open failed', err); } catch (e2) {}
}
});
try {
if (window.MutationObserver) {
const SIBLING_IDS = ['poke-card', 'emoji-panel', 'chat-search', 'chat-ask-panel', 'chat-divine-panel', 'chat-decision-panel', 'chat-gdecision-panel', 'chat-rps-panel', 'chat-rp-panel', 'chat-call-panel', 'chat-pong-panel', 'chat-snake-panel', 'chat-brick-panel', 'chat-more-panel'];
const mo = new MutationObserver(() => {
if (panel.hidden) return;
for (let i = 0; i < SIBLING_IDS.length; i++) {
const el = document.getElementById(SIBLING_IDS[i]);
if (el && !el.hidden) { closeC4Panel(); break; }
}
});
SIBLING_IDS.forEach((id) => { const el = document.getElementById(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ['hidden'] }); });
}
} catch (e) {}
})();
window.__c4Debug = {
st: () => st,
newGame: newGame,
dropRow: (g, c) => dropRow(g, c),
winLineAt: (g, r, c, s) => winLineAt(g, r, c, s),
rollMode: rollMode,
pick: pickTaCol,                       // 纯函数：按 st.grid 选列（不改棋盘/计数）
floor: applyFloor,                     // 底线应用（会更新 missedBlocks）
winningCols: (side) => winningCols(st.grid, side),
fast: false
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("connect-four.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("connect-four.js"); try { console.error("[JS] connect-four.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[connect-four.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/coop-mine.js ===== */
(function () { try {
(function () {
const panel = document.getElementById('chat-ms-panel');
if (!panel) return;
const boardEl = document.getElementById('ms-board');
const stageEl = document.getElementById('ms-stage');
const statusEl = document.getElementById('ms-status');
const livesEl = document.getElementById('ms-lives');
const progEl = document.getElementById('ms-prog');
const overlayEl = document.getElementById('ms-overlay');
const ovTitleEl = document.getElementById('ms-ov-title');
const ovBodyEl = document.getElementById('ms-ov-body');
const startBtn = document.getElementById('ms-btn-start');
const endBtn = document.getElementById('ms-btn-end');
const soundBtn = document.getElementById('ms-sound');
const modeBtn = document.getElementById('ms-mode');
const bagBtn = document.getElementById('ms-bag');
const closeBtn = document.getElementById('ms-close');
const fsBtn = document.getElementById('ms-fs');
let isFs = false;
function toggleFs() {
isFs = !isFs;
panel.classList.toggle('game-fs', isFs);
if (fsBtn) fsBtn.textContent = isFs ? '⤢' : '⛶';
setTimeout(() => { try { if (typeof fitBoard === 'function') fitBoard(); } catch (e) {} }, 60);
}
if (fsBtn) fsBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleFs(); });
const partnerNameEl = document.getElementById('ms-partner-name');
const MAX_LIVES = 3;
const MS_COIN_CAP = 1000;                       // 心意币日封顶（分）
const FLAWLESS_BONUS = 300;                     // 有雷模式全程未踩雷的额外奖励
const DIFFS = {
chill:  { n: 6, mines: 0,  label: '🌱 轻松', name: '轻松', tip: '6×6 · 无雷 · 一起挖宝' },
easy:   { n: 5, mines: 3,  label: '🍬 休闲', name: '休闲', tip: '5×5 · 3 雷' },
normal: { n: 6, mines: 6,  label: '⚙️ 普通', name: '普通', tip: '6×6 · 6 雷' },
hard:   { n: 8, mines: 12, label: '🔥 挑战', name: '挑战', tip: '8×8 · 12 雷' }
};
const NUM_COLORS = ['', '#3a7fd5', '#2e8b57', '#d9534f', '#7a4fd9', '#b7791f', '#2aa198', '#666', '#999'];
const THINK_LINES = ['TA正在观察雷区……', 'TA托着下巴想了想', 'TA盯着数字琢磨了一会儿'];
const T = window.taFit || function (x) { return x; };
function prefix() { return (window.activePrefix && window.activePrefix()) || 'xy-home-v2'; }
function taName() { try { return window.taWord ? window.taWord() : T('TA'); } catch (e) { return T('TA'); } }
function fastMul() { return (window.__msDebug && window.__msDebug.fast) ? 0.05 : 1; }
function pick(arr) { return arr && arr.length ? arr[Math.floor(Math.random() * arr.length)] : null; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
let audioCtx = null, soundOn = true;
function beep(freq, dur, vol, type) {
if (!soundOn) return;
try {
if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
if (audioCtx.state === 'suspended' && audioCtx.resume) audioCtx.resume().catch(function () {});
const o = audioCtx.createOscillator(), g = audioCtx.createGain();
o.frequency.value = freq; o.type = type || 'sine';
g.gain.value = vol || 0.16;
o.connect(g); g.connect(audioCtx.destination);
const t = audioCtx.currentTime;
o.start(t); g.gain.setValueAtTime(g.gain.value, t);
g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
o.stop(t + dur);
} catch (e) {}
}
const sfxDig = () => beep(520, 0.06, 0.14);
const sfxFlag = () => beep(760, 0.05, 0.12);
const sfxBoom = () => beep(110, 0.3, 0.22, 'triangle');
const sfxCoin = () => { beep(880, 0.08, 0.14); setTimeout(() => beep(1174, 0.1, 0.12), 80); };
const sfxGift = () => { beep(784, 0.08, 0.13); setTimeout(() => beep(1046, 0.12, 0.13), 90); };
const sfxWin = () => { beep(523, 0.12, 0.18); setTimeout(() => beep(659, 0.12, 0.18), 120); setTimeout(() => beep(784, 0.18, 0.18), 240); };
const sfxFail = () => { beep(330, 0.16, 0.16); setTimeout(() => beep(247, 0.22, 0.16), 150); };
function statsKey() { return prefix() + ':ms-stats'; }
function loadStats() {
const d = { play: 0, win: 0, fail: 0, lastDiff: 'normal' };
try {
const raw = localStorage.getItem(statsKey());
if (raw) { const v = JSON.parse(raw); if (v && typeof v === 'object') return Object.assign(d, v); }
} catch (e) {}
return d;
}
function saveStats(s) { try { localStorage.setItem(statsKey(), JSON.stringify(s)); } catch (e) {} }
function keepsKey() { return prefix() + ':ms-keeps'; }
function loadKeeps() {
try {
const raw = localStorage.getItem(keepsKey());
const v = raw ? JSON.parse(raw) : [];
return Array.isArray(v) ? v : [];
} catch (e) { return []; }
}
function saveKeeps(list) { try { localStorage.setItem(keepsKey(), JSON.stringify(list.slice(-60))); } catch (e) {} }
function coinDayKey() {
const d = new Date();
return prefix() + ':ml2_coin_ms_' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}
function grantCoin(fen) {
let cur = 0;
try { cur = Number(localStorage.getItem(coinDayKey())) || 0; } catch (e) {}
const real = Math.min(fen, MS_COIN_CAP - cur);
if (real <= 0) return 0;
try { localStorage.setItem(coinDayKey(), String(cur + real)); } catch (e2) {}
try { if (typeof window.giftWalletChange === 'function') window.giftWalletChange(real, real, '合作扫雷'); } catch (e3) {}
return real;
}
let st = null;
let taT = null;
let selDiff = loadStats().lastDiff;
if (!DIFFS[selDiff]) selDiff = 'normal';
let flagMode = false;
let cellPx = 44;
function newState(key) {
const d = DIFFS[key];
const N = d.n * d.n;
return {
diffKey: key, n: d.n, mineTotal: d.mines,
mine: null, num: null, content: null,       // 懒生成：第一次挖掘才布雷/放宝物
open: new Array(N).fill(false),
flag: new Array(N).fill(0),                 // 0 无 / 1 你 / 2 TA
boom: new Array(N).fill(false),
taFlagged: {},                              // TA 插过旗的格子（用于「判断错了/猜对了」吐槽）
judged: {},
lives: MAX_LIVES, turn: 1,
started: false, over: false, lock: false,
firstDig: true,
digs: { you: 0, ta: 0 },
minesFound: 0,
foundList: [],                              // 本局发现的宝物类型序列
coinEarned: 0                               // 本局实际入账的心意币（分）
};
}
function N() { return st.n * st.n; }
function neighborsOf(i) {
const n = st.n, r = Math.floor(i / n), c = i % n, out = [];
for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
if (!dr && !dc) continue;
const rr = r + dr, cc = c + dc;
if (rr >= 0 && rr < n && cc >= 0 && cc < n) out.push(rr * n + cc);
}
return out;
}
function recalcNums() {
st.num = new Array(N()).fill(0);
for (let i = 0; i < N(); i++) {
let m = 0;
neighborsOf(i).forEach((j) => { if (st.mine[j]) m++; });
st.num[i] = m;
}
}
function generateMap(firstIdx) {
const total = N();
if (firstIdx == null || firstIdx < 0) firstIdx = 0;
st.mine = new Array(total).fill(0);
st.content = new Array(total).fill(null);
if (st.mineTotal > 0) {
let banned = new Set([firstIdx]);
neighborsOf(firstIdx).forEach((j) => banned.add(j));
if (total - banned.size < st.mineTotal) { banned = new Set([firstIdx]); }
const pool = [];
for (let i = 0; i < total; i++) if (!banned.has(i)) pool.push(i);
shuffle(pool);
for (let k = 0; k < st.mineTotal; k++) st.mine[pool[k]] = 1;
}
recalcNums();
const chill = st.mineTotal === 0;
const safe = [];
for (let i = 0; i < total; i++) if (!st.mine[i]) safe.push(i);
shuffle(safe);
let coins = Math.max(2, Math.min(8, Math.round(safe.length * 0.12)));
if (chill) coins = Math.min(safe.length, coins * 2);
const gifts = chill ? 2 : 1, flowers = chill ? 2 : 1;
let p = 0;
const take = () => (p < safe.length ? safe[p++] : -1);
for (let k = 0; k < coins && p < safe.length; k++) st.content[take()] = 'coin';
for (let k = 0; k < gifts && p < safe.length; k++) st.content[take()] = 'gift';
for (let k = 0; k < flowers && p < safe.length; k++) st.content[take()] = 'flower';
}
function forceMap(mineArr) {
const total = N();
st.mine = new Array(total).fill(0);
for (let i = 0; i < total && i < mineArr.length; i++) st.mine[i] = mineArr[i] ? 1 : 0;
st.content = new Array(total).fill(null);
recalcNums();
st.open = new Array(total).fill(false);
st.flag = new Array(total).fill(0);
st.boom = new Array(total).fill(false);
st.taFlagged = {}; st.judged = {};
st.lives = MAX_LIVES;
st.digs = { you: 0, ta: 0 };
st.minesFound = 0; st.foundList = []; st.coinEarned = 0;
st.firstDig = false;
st.over = false; st.lock = false; st.turn = 1;
clearTimeout(taT); taT = null;
for (let i = 0; i < total; i++) renderCell(i);
updateHud();
}
function constraints() {
const cons = [];
for (let i = 0; i < N(); i++) {
if (!st.open[i] || st.mine[i]) continue;
const nb = neighborsOf(i);
const free = nb.filter((j) => !st.open[j]);
if (!free.length) continue;
let boomAdj = 0;
nb.forEach((j) => { if (st.boom[j]) boomAdj++; });
cons.push({ need: st.num[i] - boomAdj, free });
}
return cons;
}
function deduceSafe() {
const out = [], seen = {};
constraints().forEach((c) => {
if (c.need <= 0) c.free.forEach((j) => { if (!seen[j]) { seen[j] = 1; out.push(j); } });
});
return out;
}
function deduceMines() {
const out = [], seen = {};
constraints().forEach((c) => {
if (c.need > 0 && c.free.length === c.need) {
c.free.forEach((j) => { if (!seen[j]) { seen[j] = 1; out.push(j); } });
}
});
return out;
}
function estProbs() {
const p = {};
constraints().forEach((c) => {
const share = c.free.length ? Math.max(0, c.need) / c.free.length : 1;
c.free.forEach((j) => { p[j] = Math.max(p[j] || 0, share); });
});
return p;
}
function defaultRatio() {
let hidden = 0;
for (let i = 0; i < N(); i++) if (!st.open[i]) hidden++;
return hidden ? Math.max(0, st.mineTotal - st.minesFound) / hidden : 1;
}
function rollTaMode() {
const r = Math.random();
if (r < 0.7) return 'smart';
if (r < 0.9) return 'memory';
return 'wild';
}
function taDecide(mode) {
const hidden = [];
for (let i = 0; i < N(); i++) if (!st.open[i] && !st.flag[i]) hidden.push(i);
if (!hidden.length) {
const flagged = [];
for (let i = 0; i < N(); i++) if (!st.open[i] && st.flag[i]) flagged.push(i);
if (!flagged.length) return null;
const P = estProbs();
let best = flagged[0], bp = Infinity;
flagged.forEach((i) => { const q = P[i] != null ? P[i] : defaultRatio(); if (q < bp) { bp = q; best = i; } });
return { type: 'dig', idx: best };
}
const sureMines = deduceMines().filter((i) => !st.flag[i]);
const safeCells = deduceSafe();   // 含「被旗插着但可证明安全」的格：挖开即顺手纠正错误旗
if (mode !== 'wild') {
if (sureMines.length && Math.random() < 0.55) return { type: 'flag', idx: pick(sureMines) };
if (safeCells.length) return { type: 'dig', idx: pick(safeCells) };
}
if (mode === 'wild') return { type: 'dig', idx: pick(hidden) };
const P = estProbs();
const ranked = hidden.map((i) => ({ i, p: P[i] != null ? P[i] : defaultRatio() }));
ranked.sort((a, b) => a.p - b.p);
if (mode === 'memory') {
const half = ranked.slice(0, Math.max(1, Math.ceil(ranked.length * 0.5)));
return { type: 'dig', idx: pick(half).i };
}
const worst = ranked[ranked.length - 1];
if (worst && worst.p >= 0.72 && Math.random() < 0.3) return { type: 'flag', idx: worst.i, guess: true };
return { type: 'dig', idx: ranked[0].i };
}
function buildBoardDom() {
boardEl.innerHTML = '';
boardEl.style.gridTemplateColumns = 'repeat(' + st.n + ', ' + cellPx + 'px)';
for (let i = 0; i < N(); i++) {
const cell = document.createElement('div');
cell.className = 'ms-cell';
cell.setAttribute('data-i', String(i));
const face = document.createElement('span');
face.className = 'ms-face';
cell.appendChild(face);
boardEl.appendChild(cell);
}
for (let i = 0; i < N(); i++) {
const r = Math.floor(i / st.n), c = i % st.n;
const cell = boardEl.children[i];
cell.classList.add('ms-born');
cell.style.animationDelay = Math.min((r + c) * 26, 480) + 'ms';
cell.addEventListener('animationend', function h(e) {
if (e.target !== cell || e.animationName !== 'msborn') return;
cell.classList.remove('ms-born');
cell.style.animationDelay = '';
cell.removeEventListener('animationend', h);
});
}
fitBoard();
}
function fitBoard() {
if (!stageEl || panel.hidden || !st) return;
const w = stageEl.clientWidth;
if (!w) return;
cellPx = Math.max(26, Math.min(50, Math.floor((w - 10) / st.n)));
boardEl.style.gridTemplateColumns = 'repeat(' + st.n + ', ' + cellPx + 'px)';
const cells = boardEl.children;
for (let i = 0; i < cells.length; i++) {
cells[i].style.width = cellPx + 'px';
cells[i].style.height = cellPx + 'px';
cells[i].style.fontSize = Math.round(cellPx * 0.46) + 'px';
}
}
function cellAt(i) { return boardEl.children[i] || null; }
function renderCell(i, pop, delay) {
const cell = cellAt(i);
if (!cell) return;
const gen = st;   // #343 局代币：延迟应用前若已换局（newGame 换 st）则丢弃，防旧局渲染污染新盘
const apply = function () {
if (st !== gen) return;
const face = cell.firstChild;
let txt = '', cls = 'ms-cell';
if (st.boom[i]) { cls += ' ms-open ms-boom'; txt = '💥'; }
else if (st.open[i]) {
cls += ' ms-open';
const c = st.content[i];
if (c === 'coin') { txt = '🪙'; cls += ' ms-tr'; }
else if (c === 'gift') { txt = '🎁'; cls += ' ms-tr'; }
else if (c === 'flower') { txt = '🌸'; cls += ' ms-tr'; }
else if (st.num[i] > 0) {
txt = String(st.num[i]);
cls += ' ms-n' + st.num[i];
}
} else if (st.flag[i]) {
txt = '🚩';
cls += st.flag[i] === 1 ? ' ms-fyou' : ' ms-fta';
}
cell.className = cls;
face.textContent = txt;
if (pop) { face.classList.remove('ms-pop'); void face.offsetWidth; face.classList.add('ms-pop'); }
};
if (delay) { setTimeout(apply, Math.round(delay * fastMul())); return; }
apply();
}
function heartsStr() { return '❤️'.repeat(st.lives) + '🖤'.repeat(MAX_LIVES - st.lives); }
function openCount() { let x = 0; for (let i = 0; i < N(); i++) if (st.open[i]) x++; return x; }
function safeTotal() { return st.mineTotal === 0 ? N() : N() - st.mineTotal; }
function updateHud() {
if (livesEl) livesEl.textContent = st.started ? heartsStr() : '';
if (progEl) progEl.textContent = st.started ? '已探索 ' + openCount() + ' / ' + safeTotal() : '';
}
function setStatus(html) { if (statusEl) statusEl.innerHTML = html; }
const talkEl = document.getElementById('ms-talk');
let talkHideT = null;
function taTalk(text) {
if (!talkEl) return;
const bubble = talkEl.querySelector('.ms-talk-bubble');
if (bubble) {
bubble.innerHTML = '<span class="ms-talk-name">' + taName().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</span>' + text;
talkEl.hidden = false;
bubble.style.animation = 'none';
void bubble.offsetWidth;
bubble.style.animation = '';
}
clearTimeout(talkHideT);
talkHideT = setTimeout(() => { if (talkEl) talkEl.hidden = true; }, 4000);
}
function shakeCell(i) {
const cell = cellAt(i);
if (!cell) return;
cell.classList.remove('ms-shake'); void cell.offsetWidth; cell.classList.add('ms-shake');
}
let extraMsg = '';    // 一次性补充说明（如 TA 挪旗吐槽），由 composeStatus 消费
function floodOpen(start, out, distOut) {
if (st.mineTotal === 0) { st.open[start] = true; out.push(start); if (distOut) distOut[start] = 0; return; }
const dist = {};
dist[start] = 0;
const queue = [start];
while (queue.length) {
const i = queue.shift();
if (st.open[i] || st.flag[i]) continue;
st.open[i] = true;
out.push(i);
if (st.num[i] === 0) {
neighborsOf(i).forEach((j) => { if (!st.open[j] && !st.flag[j] && dist[j] == null) { dist[j] = dist[i] + 1; queue.push(j); } });
}
}
if (distOut) Object.keys(dist).forEach((k) => { distOut[k] = dist[k]; });
}
function allSafeOpened() {
for (let i = 0; i < N(); i++) { if (!st.mine[i] && !st.open[i]) return false; }
return true;
}
function scheduleTaGiftChat(kind) {
setTimeout(() => {
try {
const lines = kind === 'flower'
? ['挖到一朵小花，「这个给你。」', '发现了这个，觉得很适合你。']
: ['挖到了一个小礼物，「这个给你。」', '发现了这个，「送你呀。」'];
const say = pick(lines) || lines[0];
if (say) taTalk(say);
} catch (e) {}
}, 700);
}
function dig(idx, byYou, allowFlagged) {
const s = st;
if (!s || !s.started || s.over || s.lock) return false;
if (idx == null || idx < 0 || idx >= N() || s.open[idx]) return false;
if (s.flag[idx] && !allowFlagged) {
shakeCell(idx);
setStatus('🚩 这格插着记号，长按取消后再挖');
return false;
}
s.lock = true;
if (s.firstDig) generateMap(s.mineTotal > 0 ? idx : -1);
s.firstDig = false;
const wasTaFlagged = !!s.taFlagged[idx];
const hadPlayerFlag = s.flag[idx] === 1;
s.flag[idx] = 0;
extraMsg = '';
if (s.mine[idx]) {
s.open[idx] = true; s.boom[idx] = true;
s.lives--; s.minesFound++;
s.digs[byYou ? 'you' : 'ta']++;
renderCell(idx, true);
boardEl.classList.remove('ms-quake'); void boardEl.offsetWidth; boardEl.classList.add('ms-quake');
updateHud();
if (livesEl) { livesEl.classList.remove('ms-hurt'); void livesEl.offsetWidth; livesEl.classList.add('ms-hurt'); }
sfxBoom();
const who = byYou ? '你' : T('TA');
let msg = '💥 ' + who + '踩到了雷！' + heartsStr();
if (wasTaFlagged && !s.judged[idx]) { msg += '（不过 ' + T('TA') + ' 的旗没错）'; s.judged[idx] = 1; }
if (hadPlayerFlag && byYou) msg += '（是你自己插的旗那格…）';
if (s.lives <= 0) { setStatus(msg); finish(false, 640); return true; }
setStatus(msg);
passTurn(byYou, 950);   // 停一拍再让 TA 开口，踩雷提示不会被思考语立刻顶掉
return true;
}
const newly = [], distMap = {};
floodOpen(idx, newly, distMap);
let maxDelay = 0;
const gotIcons = [];
for (let k = 0; k < newly.length; k++) {
const i = newly[k];
s.digs[byYou ? 'you' : 'ta']++;
const dly = Math.min((distMap[i] || 0) * 34, 374);
if (dly > maxDelay) maxDelay = dly;
renderCell(i, true, dly);
const c = s.content ? s.content[i] : null;
if (!c) continue;
s.foundList.push(c);
if (c === 'coin') {
const real = grantCoin(100);
if (real > 0) s.coinEarned += real;
gotIcons.push('🪙');
sfxCoin();
} else {
gotIcons.push(c === 'gift' ? '🎁' : '🌸');
sfxGift();
const keeps = loadKeeps();
keeps.push({ t: c, ts: Date.now(), by: byYou ? 'you' : 'ta' });
saveKeeps(keeps);
if (!byYou) scheduleTaGiftChat(c);
}
}
updateHud();
sfxDig();
let msg;
if (gotIcons.length) {
msg = (byYou ? '你发现了 ' : T('TA') + '发现了 ') + gotIcons.join(' ');
if (gotIcons.indexOf('🪙') >= 0 && s.coinEarned > 0) msg += ' · 心意币 +¥1';
} else if (byYou) {
msg = '你挖开了一格';
} else {
msg = T('TA') + '挖开了一格';
}
if (wasTaFlagged && !s.judged[idx]) { msg += ' —— 这里其实是安全的，' + T('TA') + '判断错了'; s.judged[idx] = 1; }
if (extraMsg) { msg += '（' + extraMsg + '）'; extraMsg = ''; }
if (allSafeOpened()) { setStatus(msg); finish(true, newly.length > 2 ? maxDelay + 260 : 0); return true; }
setStatus(msg);
passTurn(byYou, gotIcons.length ? 1100 : undefined);   // 有发现时同样停一拍
return true;
}
function playerDig(idx) {
if (!st || !st.started || st.over || st.lock || st.turn !== 1) return;
if (flagMode) { toggleFlag(idx, 1); return; }
dig(idx, true, false);
}
function toggleFlag(idx, who) {
const s = st;
if (!s || !s.started || s.over || s.lock || s.open[idx]) return;
s.flag[idx] = s.flag[idx] === who ? 0 : who;
renderCell(idx, true);   // #343 旗子弹出/收回带缩放
sfxFlag();
}
function placeTaFlag(idx) {
const s = st;
if (!s || s.open[idx] || s.flag[idx] === 2) return;
s.taFlagged[idx] = 1;
s.flag[idx] = 2;
renderCell(idx, true);   // #343 同上
}
function passTurn(byYou, taDelay) {
const s = st;
if (s.over) return;
s.turn = byYou ? 2 : 1;
if (s.turn === 2) { s.lock = true; scheduleTa(taDelay); }
else { s.lock = false; showTurnStatus(); }
}
function showTurnStatus() {
if (!st || st.over) return;
setStatus('轮到你了' + (st.mineTotal === 0 ? '，慢慢挖～' : ''));
}
function scheduleTa(extraDelay) {
clearTimeout(taT); taT = null;
if (!st || st.over) return;
const line = THINK_LINES[Math.floor(Math.random() * THINK_LINES.length)];
const d = typeof extraDelay === 'number' ? extraDelay : 620 + Math.random() * 680;
taT = setTimeout(() => {
taT = null;
if (!st || st.over || st.turn !== 2) return;
setStatus(T(line).replace('TA', T('TA')) + ' ' + heartsStr());
taTurn();
}, Math.round(d * fastMul()));
}
function taTurn() {
const s = st;
if (!s || s.over || !s.started || s.turn !== 2) return;
const act = taDecide(rollTaMode());
if (!act) { s.turn = 1; s.lock = false; showTurnStatus(); return; }
if (act.type === 'flag') {
placeTaFlag(act.idx);
sfxFlag();
setStatus('🚩 ' + T('TA') + (act.guess ? '觉得这里有雷，先做了个记号' : '标记了一颗雷的位置'));
s.turn = 1; s.lock = false;
setTimeout(showTurnStatus, Math.round(900 * fastMul()));
return;
}
if (s.flag[act.idx] === 1) extraMsg = T('TA') + '把你的旗轻轻挪开了——下面确实是安全的';
s.flag[act.idx] = 0;
renderCell(act.idx);
s.lock = false;   // dig 入口会重新上锁；TA 的思考期锁在这里解除
dig(act.idx, false, true);
}
function finish(win, overlayDelay) {
const s = st;
s.over = true; s.lock = false;
clearTimeout(taT); taT = null;
const stat = loadStats();
stat.play++; if (win) stat.win++; else stat.fail++;
stat.lastDiff = s.diffKey;
saveStats(stat);
if (win) {
const base = s.mineTotal === 0 ? 200 : 500;
const flawless = (s.mineTotal > 0 && s.lives === MAX_LIVES) ? FLAWLESS_BONUS : 0;
const msMult = (window.arcadeMult && window.arcadeMult('ms')) || 1;
const real = grantCoin((base + flawless) * msMult);
if (real > 0) s.coinEarned += real;
sfxWin();
} else {
sfxFail();
}
let msDrop = null;
try {
if (window.arcadeMarkLuckyPlayed) window.arcadeMarkLuckyPlayed('ms');
if (win && window.arcadeTryDrop) msDrop = window.arcadeTryDrop('ms');
} catch (e) {}
const gifts = s.foundList.filter((x) => x === 'gift').length;
const flowers = s.foundList.filter((x) => x === 'flower').length;
let body = pillsHtml();
if (win) {
body +=
'<div class="pong-end-stat">💣 雷区清理完成！</div>' +
'<div class="pong-end-stat">你探索 ' + s.digs.you + ' 格 · ' + T('TA') + '探索 ' + s.digs.ta + ' 格</div>' +
'<div class="pong-end-stat">💣 找到地雷 ' + s.minesFound + '/' + s.mineTotal +
' · 🎁 宝物 ' + (gifts + flowers) + '</div>';
if (s.lives === MAX_LIVES && s.mineTotal > 0) body += '<div class="pong-end-stat">💕 一颗雷都没踩，完美合作</div>';
} else {
body +=
'<div class="pong-end-stat">💥 这次踩到太多雷了。</div>' +
'<div class="pong-end-stat">你们一起探索了 ' + openCount() + ' 格，还差一点。</div>';
}
if (s.coinEarned > 0) body += '<div class="pong-end-stat">🪙 我的心意币 +¥' + (s.coinEarned / 100).toFixed(2) + '</div>';
if (msDrop) body += '<div class="pong-end-stat">🎁 掉落限定摆件「' + msDrop.name + '」</div>';
body += '<div class="pong-end-stat ms-quote">「' + (win ? pick(['一起找完了。', '我们配合得不错嘛。', '全部清完啦，开心。']) : pick(['差一点点而已，再来！', '下次小心一点就好。'])) + '」</div>';
let showDelay = overlayDelay || 0;
if (!win) {
const gen = st;
let rvN = 0, rvMax = 0;
for (let i = 0; i < N(); i++) {
if (!s.mine[i] || s.boom[i] || s.open[i] || s.flag[i]) continue;
const dly = 140 + rvN * 90;
rvN++; if (dly > rvMax) rvMax = dly;
setTimeout(() => {
if (st !== gen) return;
const cell = cellAt(i);
if (!cell) return;
cell.classList.add('ms-reveal');
const face = cell.firstChild;
face.textContent = '💣';
face.classList.remove('ms-pop'); void face.offsetWidth; face.classList.add('ms-pop');
}, Math.round(dly * fastMul()));
}
if (rvN) showDelay = Math.max(showDelay, rvMax + 280);
}
const showResult = function () {
if (!st || !st.over || panel.hidden) return;
showOverlay(win ? '💣 合作完成' : '💥 差一点', body, '再来一次');
};
if (showDelay) setTimeout(showResult, Math.round(showDelay * fastMul()));
else showResult();
if (startBtn) startBtn.textContent = '再来一次';
if (endBtn) endBtn.hidden = false;
try {
const msStats = ['你探索 ' + s.digs.you + ' 格 · {ta}探索 ' + s.digs.ta + ' 格',
'💣 找到地雷 ' + s.minesFound + '/' + s.mineTotal + ' · 🎁 宝物 ' + (gifts + flowers),
'难度 ' + DIFFS[s.diffKey].name].concat(s.coinEarned > 0 ? ['🪙 我的心意币 +¥' + (s.coinEarned / 100).toFixed(2)] : []).concat(msDrop ? ['🎁 掉落限定摆件「' + msDrop.name + '」'] : []);
if (window.chatAddSystem) window.chatAddSystem(T('合作扫雷') + ' · ' + (win ? '完成 ' + DIFFS[s.diffKey].name : '差一点（' + DIFFS[s.diffKey].name + '）'), { special: 'ms', game: {
name: '合作扫雷',
outcome: win ? 'clear' : 'fail',
result: win ? '雷区清理完成！' : '差一点，雷太多了',
stats: msStats
} });
const fb = win
? ['一起找完了。', '我们配合得不错嘛。', '全部清完啦，开心。', '这一片雷区都清理干净了。']
: ['差一点点而已，再来！', '下次小心一点就好。', '没事，再来一次？'];
const say = (fb.length ? pick(fb) : fb[0]) || 'ok';
setTimeout(() => { try { if (say) taTalk(say); } catch (e) {} }, 900);
} catch (e) {}
}
function pillsHtml() {
return '<div class="ms-diffs">' + Object.keys(DIFFS).map((k) => {
const d = DIFFS[k];
return '<button class="ms-diff' + (k === selDiff ? ' on' : '') + '" data-diff="' + k + '" type="button" title="' + d.tip + '">' + d.label + '</button>';
}).join('') + '</div>';
}
function showOverlay(title, body, btnText) {
if (!overlayEl) return;
if (ovTitleEl) ovTitleEl.innerHTML = title || '';
if (ovBodyEl) ovBodyEl.innerHTML = body || '';
if (startBtn && btnText) startBtn.textContent = btnText;
overlayEl.hidden = false;
}
function showStartOverlay() {
const s = loadStats();
let body = pillsHtml();
body += '<div class="ms-cur" id="ms-cur">当前：' + curHint() + '</div>';
body += '<div class="ms-tip">轮流挖掘 · 你们共用 ' + heartsStrStatic() + '<br>数字 = 周围雷数 · 长按格子插旗<br>🪙🎁🌸 藏在格子里，一起找找看</div>';
body += '<div class="ms-note">🎲 ' + T('TA') + '会推理也会失误——偶尔也需要你救场</div>';
if (s.play > 0) body += '<div class="pong-end-stat">合作 ' + s.play + ' 局 · 完成 ' + s.win + ' 次</div>';
showOverlay('合作扫雷', body, s.play > 0 ? '继续探索' : '开始探索');
if (endBtn) endBtn.hidden = true;
}
function heartsStrStatic() { return '❤️❤️❤️'; }
function curHint() {
const d = DIFFS[selDiff];
return d.name + ' · ' + d.n + '×' + d.n
+ (d.mines ? ' · ' + d.mines + ' 颗雷' : ' · 本局无雷，纯挖宝藏');
}
function hideOverlay() { if (overlayEl) overlayEl.hidden = true; if (endBtn) endBtn.hidden = true; }
function newGame() {
clearTimeout(taT); taT = null;
st = newState(selDiff);
st.started = true;
buildBoardDom();
hideOverlay();
updateHud();
setStatus(st.mineTotal === 0
? '✅ 本局没有雷，一起挖宝找🪙🎁🌸'
: '你的回合 · 本局 ' + st.mineTotal + ' 颗雷，点一格开始探索');
}
try {
st = newState(selDiff);
buildBoardDom();
} catch (ePre) {}
function bagText() {
const keeps = loadKeeps();
if (!keeps.length) return '还没有收藏。\n一起挖挖看吧，🎁 和 🌸 都藏在地里。';
let giftN = 0, flowerN = 0;
keeps.forEach((k) => { if (k.t === 'gift') giftN++; else if (k.t === 'flower') flowerN++; });
const fmt = (ts) => { const d = new Date(ts); return (d.getMonth() + 1) + '月' + d.getDate() + '日'; };
const recent = keeps.slice(-4).reverse().map((k) => (k.t === 'gift' ? '🎁' : '🌸') + ' ' + fmt(k.ts) + (k.by === 'ta' ? '（' + T('TA') + '送的）' : ''));
return '🎁 神秘礼物 ×' + giftN + '\n🌸 花朵 ×' + flowerN + '\n\n最近：\n' + recent.join('\n');
}
let lpTimer = null, lpFired = false, lastFlagTs = 0;
boardEl.addEventListener('pointerdown', (e) => {
const cell = e.target.closest('.ms-cell');
if (!cell) return;
e.stopPropagation();
lpFired = false;
if (!st || !st.started || st.over) return;
const idx = parseInt(cell.getAttribute('data-i'), 10) || 0;
clearTimeout(lpTimer);
lpTimer = setTimeout(() => {
lpFired = true;
lastFlagTs = Date.now();
toggleFlag(idx, 1);
try { if (navigator.vibrate) navigator.vibrate(15); } catch (err) {}
}, 430);
});
['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => {
boardEl.addEventListener(ev, () => { clearTimeout(lpTimer); });
});
boardEl.addEventListener('click', (e) => {
e.stopPropagation();
const cell = e.target.closest('.ms-cell');
if (!cell) return;
if (lpFired) { lpFired = false; return; }
playerDig(parseInt(cell.getAttribute('data-i'), 10) || 0);
});
boardEl.addEventListener('contextmenu', (e) => {
const cell = e.target.closest('.ms-cell');
if (!cell) return;
e.preventDefault();
e.stopPropagation();
if (Date.now() - lastFlagTs < 700) return;   // 长按后紧跟的 contextmenu 不重复切换
toggleFlag(parseInt(cell.getAttribute('data-i'), 10) || 0, 1);
});
if (startBtn) startBtn.addEventListener('click', (e) => { e.stopPropagation(); newGame(); });
if (endBtn) endBtn.addEventListener('click', (e) => { e.stopPropagation(); closeMsPanel(); });
if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closeMsPanel(); });
if (soundBtn) soundBtn.addEventListener('click', (e) => {
e.stopPropagation();
soundOn = !soundOn;
soundBtn.textContent = soundOn ? '🔊' : '🔇';
});
if (modeBtn) modeBtn.addEventListener('click', (e) => {
e.stopPropagation();
flagMode = !flagMode;
modeBtn.textContent = flagMode ? '🚩' : '⛏️';
modeBtn.classList.toggle('ms-mode-on', flagMode);
if (statusEl && flagMode && st && st.started && !st.over) setStatus('插旗模式：点一下格子就是 🚩（再按一次切回挖掘）');
});
if (bagBtn) bagBtn.addEventListener('click', (e) => {
e.stopPropagation();
try {
if (window.openModal) window.openModal('小收藏', '', function () {}, { noInput: true, staticText: bagText(), pills: [{ label: '好的', value: 'ok' }] });
} catch (err) {}
});
if (ovBodyEl) ovBodyEl.addEventListener('click', (e) => {
const pill = e.target.closest('.ms-diff');
if (!pill) return;
e.stopPropagation();
const k = pill.getAttribute('data-diff');
if (!DIFFS[k]) return;
selDiff = k;
const stat = loadStats();
stat.lastDiff = k;
saveStats(stat);
const pills = ovBodyEl.querySelectorAll('.ms-diff');
pills.forEach((p) => { p.classList.toggle('on', p.getAttribute('data-diff') === k); });
const curEl = document.getElementById('ms-cur');
if (curEl) curEl.textContent = '当前：' + curHint();
});
function setNames() {
let name = T('TA');
try {
const s = window.activeStore && window.activeStore();
name = (s && (s.get('lbl-partner') || s.get('cs-lbl-partner'))) || name;
} catch (e) {}
if (partnerNameEl) partnerNameEl.textContent = name;
}
window.openMsPanel = function () {
try { if (isFs) toggleFs(); } catch (e) {}
panel.hidden = false;
try { setNames(); } catch (e) {}
try { fitBoard(); } catch (e) {}
if (st && st.started && !st.over) {
if (st.turn === 2 && !taT) scheduleTa();
else if (st.turn === 1 && !st.lock) showTurnStatus();
return;
}
showStartOverlay();
setStatus('选择难度开始探索');
};
function closeMsPanel() {
clearTimeout(taT); taT = null;
if (panel) panel.hidden = true;
}
window.closeMsPanel = closeMsPanel;
document.addEventListener('contact-switched', () => { try { closeMsPanel(); } catch (e) {} });
window.addEventListener('resize', () => { if (!panel.hidden) fitBoard(); });
(function bindEntry() {
const btn = document.getElementById('more-ms');
if (!btn) return;
btn.addEventListener('click', (e) => {
e.stopPropagation();
const mp = document.getElementById('chat-more-panel');
if (mp) mp.hidden = true;
const hideIds = ['poke-card', 'emoji-panel', 'chat-search', 'chat-divine-panel', 'chat-decision-panel', 'chat-gdecision-panel', 'chat-rps-panel', 'chat-rp-panel', 'chat-call-panel', 'chat-snake-panel', 'chat-brick-panel', 'chat-c4-panel'];
hideIds.forEach((id) => { const el = document.getElementById(id); if (el) el.hidden = true; });
try { if (window.closeAvlib) window.closeAvlib(); } catch (err) {}
try { if (window.closePongPanel) window.closePongPanel(); } catch (err) {}
try { if (window.closeC4Panel) window.closeC4Panel(); } catch (err) {}
try { openMsPanel(); } catch (err) {
try { panel.hidden = false; showStartOverlay(); setStatus('选择难度开始探索'); } catch (e2) {}
try { console.error('[ms] open failed', err); } catch (e2) {}
}
});
try {
if (window.MutationObserver) {
const SIBLING_IDS = ['poke-card', 'emoji-panel', 'chat-search', 'chat-ask-panel', 'chat-divine-panel', 'chat-decision-panel', 'chat-gdecision-panel', 'chat-rps-panel', 'chat-rp-panel', 'chat-call-panel', 'chat-pong-panel', 'chat-snake-panel', 'chat-brick-panel', 'chat-c4-panel', 'chat-more-panel'];
const mo = new MutationObserver(() => {
if (panel.hidden) return;
for (let i = 0; i < SIBLING_IDS.length; i++) {
const el = document.getElementById(SIBLING_IDS[i]);
if (el && !el.hidden) { closeMsPanel(); break; }
}
});
SIBLING_IDS.forEach((id) => { const el = document.getElementById(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ['hidden'] }); });
}
} catch (e) {}
})();
window.__msDebug = {
st: () => st,
newGame: newGame,
setDiff: (k) => { if (DIFFS[k]) selDiff = k; },
dig: (i, you) => dig(i, you !== false, true),
toggleFlag: (i, w) => toggleFlag(i, w || 1),
clearFlag: (i) => { if (st) { st.flag[i] = 0; renderCell(i); } },
placeTaFlag: placeTaFlag,
forceMap: forceMap,
setContent: (i, t) => { if (st && st.content) st.content[i] = t; },
setMine: (i, v) => { if (st && st.mine) st.mine[i] = v ? 1 : 0; },
setNum: (i, v) => { if (st) st.num[i] = v; },
setBoom: (i) => { if (st) { st.boom[i] = true; st.open[i] = true; renderCell(i); } },
openCell: (i) => { if (st) { st.open[i] = true; renderCell(i); } },
recalcNums: recalcNums,
deduceSafe: deduceSafe,
deduceMines: deduceMines,
probs: estProbs,
decide: taDecide,
rollMode: rollTaMode,
grantCoinRaw: grantCoin,
stopTa: () => { clearTimeout(taT); taT = null; },
unlock: () => { if (st) st.lock = false; },
fast: false
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("coop-mine.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("coop-mine.js"); try { console.error("[JS] coop-mine.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[coop-mine.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/fishing.js ===== */
(function () { try {
(function () {
const panel = document.getElementById('chat-fish-panel');
if (!panel) return;
if (window.__fishInit) return;
window.__fishInit = true;
const fsBtn = document.getElementById('fish-fs');
let isFs = false;
function toggleFs() {
isFs = !isFs;
panel.classList.toggle('game-fs', isFs);
if (fsBtn) fsBtn.textContent = isFs ? '⤢' : '⛶';
}
if (fsBtn) fsBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleFs(); });
function store() { try { return window.activeStore(); } catch (e) { return null; } }
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg; t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
t.style.opacity = '';
clearTimeout(t._timer); t._timer = setTimeout(function () { t.className = 'cc-toast'; }, 2000);
}
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function fit(s) { return window.taFit ? window.taFit(s) : s; }
function partnerName() { try { return window.chatPartnerName ? window.chatPartnerName() : 'TA'; } catch (e) { return 'TA'; } }
function taWord() { try { return window.taWord ? window.taWord() : 'TA'; } catch (e) { return 'TA'; } }
function rand(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(arr) { return arr && arr.length ? arr[Math.floor(Math.random() * arr.length)] : ''; }
function todayKey() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function fenToStr(fen) { const y = fen / 100; return y.toFixed(y >= 100 ? 0 : 2); }
function pickPool(name, fb) { try { if (window.getInteractPool) { const p = window.getInteractPool(name, fb); if (p && p.length) return p; } } catch (e) {} return window.gateCardFallback ? window.gateCardFallback('interact', fb) : fb; } // #1515 兜底也过闸（全关＝空池，消费方不出声）
let audioCtx = null, soundOn = true;
function setSoundOn(on, persist) {
soundOn = !!on;
if (soundBtn) { soundBtn.textContent = soundOn ? '🔊' : '🔇'; soundBtn.classList.toggle('off', !soundOn); }
if (persist) { try { writeJSON('fishing-sound', { on: soundOn }); } catch (e) {} }
}
function beep(freq, dur, vol, type) {
if (!soundOn) return;
try {
if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
if (audioCtx.state === 'suspended' && audioCtx.resume) { const r = audioCtx.resume(); if (r && r.catch) r.catch(function () {}); }
const o = audioCtx.createOscillator(), g = audioCtx.createGain();
o.frequency.value = freq; o.type = type || 'sine';
g.gain.value = vol || 0.08;
o.connect(g); g.connect(audioCtx.destination);
const t = audioCtx.currentTime;
o.start(t); g.gain.setValueAtTime(g.gain.value, t);
g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.08));
o.stop(t + (dur || 0.08));
} catch (e) {}
}
function sfxCast() { beep(360, 0.06, 0.1); }
function sfxBite() { beep(720, 0.05, 0.12); beep(880, 0.05, 0.1); }
function sfxCatch() { beep(520, 0.08, 0.14); setTimeout(function () { beep(780, 0.1, 0.14); }, 90); }
function sfxMiss() { beep(240, 0.14, 0.1, 'triangle'); }
function sfxSell() { beep(660, 0.06, 0.12); setTimeout(function () { beep(880, 0.08, 0.12); }, 80); setTimeout(function () { beep(1100, 0.1, 0.12); }, 160); }
function sfxGift() { beep(880, 0.1, 0.12); setTimeout(function () { beep(1174, 0.12, 0.12); }, 110); }
const ITEMS = [
{ id: 'fish_small',    name: '小鱼',   icon: '🐟', price: 200,  cat: 'fish',    r: 1 },
{ id: 'fish_blue',     name: '蓝鱼',   icon: '🐠', price: 500,  cat: 'fish',    r: 2 },
{ id: 'fish_puffer',   name: '河豚',   icon: '🐡', price: 600,  cat: 'fish',    r: 2 },
{ id: 'fish_crab',     name: '螃蟹',   icon: '🦀', price: 700,  cat: 'fish',    r: 2 },
{ id: 'fish_big',      name: '大鱼',   icon: '🐟', price: 1200, cat: 'fish',    r: 3 },
{ id: 'fish_octopus',  name: '八爪鱼', icon: '🐙', price: 1200, cat: 'fish',    r: 3 },
{ id: 'fish_rare',     name: '稀有鱼', icon: '🐠', price: 3000, cat: 'fish',    r: 4 },
{ id: 'fish_gold',     name: '金色鱼', icon: '🌟', price: 5000, cat: 'fish',    r: 5 },
{ id: 'fish_koi',      name: '锦鲤',   icon: '🎏', price: 8000,  cat: 'fish',    r: 6 },
{ id: 'fish_moon',     name: '月光鱼', icon: '🌙', price: 12000, cat: 'fish',    r: 6 },
{ id: 'fish_abyss',    name: '深渊王', icon: '🐲', price: 20000, cat: 'fish',    r: 6 },
{ id: 'sp_flower',     name: '漂流花', icon: '🌸', price: 800,  cat: 'special', giftNote: 'flower' },
{ id: 'sp_chest',      name: '小宝箱', icon: '🎁', price: 2000, cat: 'special' },
{ id: 'gift_shell',    name: '小贝壳', icon: '🐚', cat: 'gift',    price: 0, giftNote: 'shell' },
{ id: 'gift_stone',    name: '小石头', icon: '🪨', cat: 'gift',    price: 0, giftNote: 'stone' },
{ id: 'gift_bottle',   name: '漂流瓶', icon: '🧴', cat: 'gift',    price: 0, giftNote: 'bottle' },
{ id: 'gift_trinket',  name: '小饰品', icon: '🎀', cat: 'gift',    price: 0, giftNote: 'trinket' }
];
const ITEM_MAP = {}; ITEMS.forEach(function (it) { ITEM_MAP[it.id] = it; });
const DISHES = {
fish_small:   { name: '烤小鱼',   emoji: '🐟', cookSec: 180,  mult: 1.8 },
fish_blue:    { name: '清蒸蓝鱼', emoji: '🍽️', cookSec: 300,  mult: 1.8 },
fish_puffer:  { name: '河豚刺身', emoji: '🍣', cookSec: 300,  mult: 1.9 },
fish_crab:    { name: '清蒸蟹',   emoji: '🦀', cookSec: 360,  mult: 1.8 },
fish_big:     { name: '红烧大鱼', emoji: '🍲', cookSec: 480,  mult: 1.9 },
fish_octopus: { name: '章鱼烧',   emoji: '🐙', cookSec: 480,  mult: 1.9 },
fish_rare:    { name: '稀有鱼宴', emoji: '🍱', cookSec: 720,  mult: 2.0 },
fish_gold:    { name: '金鱼浓汤', emoji: '🍜', cookSec: 1080, mult: 2.2 },
fish_koi:     { name: '锦鲤御膳', emoji: '👑', cookSec: 1800, mult: 2.5 },
fish_moon:    { name: '月光鱼露', emoji: '🌙', cookSec: 1800, mult: 2.5 },
fish_abyss:   { name: '深渊王宴', emoji: '🐲', cookSec: 1800, mult: 3.0 }
};
function dishOf(fishId) { return DISHES[fishId] || null; }
function dishPrice(fishId, quality) { const it = ITEM_MAP[fishId]; const d = dishOf(fishId); if (!it || !d) return 0; const qm = quality === 'perfect' ? 1.15 : quality === 'good' ? 1.0 : 0.85; return Math.round(it.price * d.mult * qm); }
const FISH_POOL = ITEMS.filter(function (it) { return it.cat === 'fish' || it.cat === 'special'; });
const GIFT_POOL = ITEMS.filter(function (it) { return it.cat === 'gift'; });
function qualityWeights(quality) {
if (quality === 'perfect') return { 1: 30, 2: 30, 3: 22, 4: 13, 5: 5, 6: 3 };
if (quality === 'good')    return { 1: 45, 2: 30, 3: 16, 4: 7, 5: 2, 6: 1 };
return { 1: 68, 2: 22, 3: 8, 4: 2, 5: 0, 6: 0 };
}
function rollFish(quality) {
const w = qualityWeights(quality);
const pool = FISH_POOL.filter(function (it) { return (w[it.r] || 0) > 0; });
let total = 0; pool.forEach(function (it) { total += (w[it.r] || 0); });
let r = Math.random() * total;
for (let i = 0; i < pool.length; i++) { r -= (w[pool[i].r] || 0); if (r <= 0) return pool[i]; }
return pool[0];
}
function successRate(quality) { return quality === 'perfect' ? 0.92 : quality === 'good' ? 0.6 : 0.22; }
function rollTaItem() {
if (Math.random() < 0.15 && GIFT_POOL.length) return GIFT_POOL[Math.floor(Math.random() * GIFT_POOL.length)];
return rollFish('good');
}
const GIFT_NOTES = {
shell: ['捡到一个小贝壳，给你。', '这个贝壳挺好看的，留给你。', '海边的小东西，收下吧。'],
stone: ['捡到一块小石头，很光滑，给你。', '这块石头摸起来很舒服，送你。'],
bottle: ['捞到一个漂流瓶，没舍得打开，给你。', '捡到一个漂流瓶，送你了。'],
trinket: ['钓上来一个小饰品，是你的了。', '这个小东西，很想给你。'],
flower: ['这朵花给你。', 'TA 把花递给你。', '捞起一朵花，觉得适合你。']
};
function giftNoteFor(item) {
const builtin = GIFT_NOTES[item.giftNote || item.id] || ['这个给你。', '想把这份小惊喜留给你。'];
const pool = pickPool('游戏胜利·回应', builtin);
return pool && pool.length ? pick(pool) : ''; // #1515 全关＝无寄语（不再回落未过闸兜底）
}
const _jsonCache = {};
function _cacheNs(key) { try { return (window.activePrefix ? window.activePrefix() : '') + '|' + key; } catch (e) { return '|' + key; } }
function readJSON(key, fb) {
const s = store(); if (!s) return fb;
const ns = _cacheNs(key);
try {
const raw = s.get(key) || 'null';
const c = _jsonCache[ns];
if (c && c.raw === raw) return c.val == null ? fb : c.val;
const v = JSON.parse(raw);
_jsonCache[ns] = { raw: raw, val: v };
return v == null ? fb : v;
} catch (e) { delete _jsonCache[ns]; return fb; }
}
function writeJSON(key, v) {
const s = store(); if (!s) return;
const ns = _cacheNs(key);
const raw = JSON.stringify(v);
try { s.set(key, raw); } catch (e) { delete _jsonCache[ns]; throw e; }
_jsonCache[ns] = { raw: raw, val: v };
}
function dexKey() { return 'fishing-dex'; }
function loadDex() { const d = readJSON(dexKey(), {}); return (d && typeof d === 'object') ? d : {}; }
function saveDex(d) { writeJSON(dexKey(), d); }
function todayDataKey() { return 'fishing-today'; }
function keepKey(side, id) { return side + ':' + id; }
function normalizeToday(t) {
const old = t.keep && typeof t.keep === 'object' ? t.keep : {};
const keep = {};
Object.keys(old).forEach(function (k) {
if (!old[k]) return;
if (k.indexOf(':') < 0) { keep[keepKey('mine', k)] = 1; keep[keepKey('ta', k)] = 1; }
else keep[k] = 1;
});
t.keep = keep;
return t;
}
function loadToday() {
const t = readJSON(todayDataKey(), null);
if (t && t.date === todayKey()) return normalizeToday(t);
return { date: todayKey(), mine: {}, ta: {}, keep: {} };
}
function saveToday(t) { writeJSON(todayDataKey(), t); }
function giftsKey() { return 'fishing-gifts'; }
function loadGifts() { const g = readJSON(giftsKey(), []); return Array.isArray(g) ? g : []; }
function saveGifts(g) { writeJSON(giftsKey(), g); }
function togetherKey() { return 'fishing-together'; }
function loadTogether() { const t = readJSON(togetherKey(), null); if (t && t.date === todayKey()) return t; return { date: todayKey(), sec: 0, rewarded: false }; }
function saveTogether(t) { writeJSON(togetherKey(), t); }
function statsKey() { return 'fishing-stats'; }
function loadStats() { const s = readJSON(statsKey(), null); return s && typeof s === 'object' ? s : { totalCast: 0, perfectCatch: 0, totalEarned: 0 }; }
function saveStats(s) { writeJSON(statsKey(), s); }
function addStats(delta) { const s = loadStats(); s.totalCast += delta.totalCast || 0; s.perfectCatch += delta.perfectCatch || 0; s.totalEarned += delta.totalEarned || 0; saveStats(s); }
function fishCoinCap() {
const o = readJSON('fishing-coin-day', null);
if (o && o.date === todayKey() && typeof o.used === 'number') return o.used;
return 0;
}
function grantFishCoin(fen, label) {
const used = fishCoinCap();
const real = Math.max(0, Math.min(fen, 10400 - used));
if (real <= 0) return 0;
try { writeJSON('fishing-coin-day', { date: todayKey(), used: used + real }); } catch (e) { return 0; }
if (window.giftWalletChange) window.giftWalletChange(real, real, label);
return real;
}
const partnerNameEl = document.getElementById('fish-partner-name');
const sceneEl = document.getElementById('fish-scene');
const statusEl = document.getElementById('fish-status');
const castBtn = document.getElementById('fish-cast');
const reelBtn = document.getElementById('fish-reel');
const soundBtn = document.getElementById('fish-sound');
const timingWrapEl = document.getElementById('fish-timing-wrap');
const timingBarEl = document.getElementById('fish-timing-bar');
const timingCursorEl = document.getElementById('fish-timing-cursor');
const pageEl = document.getElementById('fish-page');
const tabEls = panel.querySelectorAll('.fish-tab');
if (sceneEl && !sceneEl.querySelector('.fish-bobber')) {
const bm = document.createElement('span'); bm.className = 'fish-bobber fish-bobber-mine';
const bt = document.createElement('span'); bt.className = 'fish-bobber fish-bobber-ta';
sceneEl.appendChild(bm); sceneEl.appendChild(bt);
}
let mine = null;       // 玩家：{phase, since, biteAt, rafId}
let ta = null;         // TA：{phase, until, ...}
let taTimer = null, togetherTimer = null;
let timingRafId = null;
let curTab = 'today';
let open = false;
let missStreak = 0;     // 连续跑鱼次数（保底：第 5 次起必命中）
let togetherSec = -1, togetherRewarded = null;  // 陪伴计时内存缓存（减少写盘）
let _lastPageKey = '';  // renderPage 脏标记（无变化时跳过 innerHTML 重建）
function resetMine() { mine = { phase: 'idle', since: 0, biteAt: 0 }; }
function resetTa() { ta = { phase: 'idle', until: 0, next: 0 }; }
resetMine(); resetTa();
function castMine() {
if (mine.phase === 'waiting' || mine.phase === 'biting') return;
sfxCast();
addStats({ totalCast: 1 });
if (statusEl) delete statusEl.dataset.keep;
mine.phase = 'waiting'; mine.since = Date.now();
mine.biteAt = Date.now() + rand(2000, 4500);
const wait = mine.biteAt - Date.now();
clearTimeout(mine._tm); mine._tm = setTimeout(function () {
if (mine.phase !== 'waiting') return;
startBiting();
}, wait);
render();
}
function startBiting() {
mine.phase = 'biting'; mine.biteStart = Date.now(); mine.biteDur = 1600;
sfxBite();
if (timingRafId) cancelAnimationFrame(timingRafId);
const loop = function (ts) {
if (mine.phase !== 'biting') { timingRafId = null; return; }
const p = Math.min(1, (Date.now() - mine.biteStart) / mine.biteDur);
mine.progress = p;
updateTimingVisual(p);
if (p >= 1) { timingRafId = null; reelMine(); }
else timingRafId = requestAnimationFrame(loop);
};
timingRafId = requestAnimationFrame(loop);
render();
}
function reelMine() {
if (mine.phase !== 'biting') return;
const p = (mine.progress == null) ? 0 : mine.progress;
let quality;
if (p >= 0.38 && p <= 0.68) quality = 'perfect';
else if ((p >= 0.2 && p < 0.38) || (p > 0.68 && p <= 0.85)) quality = 'good';
else quality = 'poor';
const pity = missStreak >= 5;
const hit = pity || Math.random() < successRate(quality);
if (timingRafId) { cancelAnimationFrame(timingRafId); timingRafId = null; }
if (hit) {
const item = rollFish(quality);
sfxCatch();
gainMine(item);
flashScene(true, item);
try {
if (window.arcadeMarkLuckyPlayed) window.arcadeMarkLuckyPlayed('fishing');
if (quality === 'perfect' && window.arcadeTryDrop) {
const fdp = window.arcadeTryDrop('fishing');
if (fdp) setTimeout(function () { toast('🎁 掉落限定摆件「' + fdp.name + '」'); }, 600);
}
} catch (e) {}
if (pity) { statusText('保底命中！钓到了 ' + item.icon + ' ' + item.name); missStreak = 0; }
else if (quality === 'perfect') { statusText('完美收竿！钓到了 ' + item.icon + ' ' + item.name); addStats({ perfectCatch: 1 }); }
else statusText('收竿！钓到了 ' + item.icon + ' ' + item.name);
} else {
sfxMiss();
flashScene(false);
missStreak++;
let msg = '鱼跑了…（' + (quality === 'perfect' ? '差一点点' : '时机不对') + '）';
if (missStreak === 3 || missStreak === 4) msg += ' 别急，慢慢来';
statusText(msg);
if (Math.random() < 0.15) { setTimeout(function () { sendTaLine(fit('TA：') + pick(TA_COMFORT), false); }, 500); }
}
mine.phase = 'idle'; mine.progress = null;
render();
}
function gainMine(item) {
const t = loadToday();
t.mine[item.id] = (t.mine[item.id] || 0) + 1;
saveToday(t);
markDex(item);
}
function markDex(item) {
const d = loadDex();
if (!d[item.id]) {
d[item.id] = true; saveDex(d);
toast('发现新物品！' + item.icon + ' ' + item.name);
}
}
function flashScene(got, item) {
const wp = sceneEl.querySelector('.fish-water');
if (!wp) return;
const existing = wp.querySelectorAll('.fish-splash');
if (existing.length >= 3 && existing[0].parentNode) existing[0].parentNode.removeChild(existing[0]);
const splash = document.createElement('div');
splash.className = 'fish-splash' + (got ? ' ok' : '');
splash.textContent = got ? (item ? item.icon : '🐟') : '💨';
wp.appendChild(splash);
setTimeout(function () { if (splash.parentNode) splash.parentNode.removeChild(splash); }, 1200);
}
function taStep() {
const now = Date.now();
if (ta.phase === 'idle' || (ta.phase !== 'rest' && ta.phase !== 'waiting' && ta.phase !== 'biting' && now >= ta.next)) {
ta.decide(now);
} else if (now < ta.until) {
} else {
ta.resolve(now);
}
render();
}
resetTa = function () {
ta = {
phase: 'idle', until: 0, next: 0,
decide: function (now) {
const r = Math.random();
if (r < 0.05) { this.phase = 'rest'; this.until = now + rand(4000, 9000); this.next = now + rand(9000, 15000); }
else if (r < 0.15) { this.phase = 'daze'; this.until = now + rand(2000, 5000); this.next = now + rand(5000, 9000); }
else if (r < 0.25) { this.phase = 'shift'; this.until = now + rand(1500, 3500); this.next = now + rand(2500, 4500); }
else {
this.phase = 'casting'; this.until = now + rand(800, 1500); this.castAt = now; this.biteAt = now + rand(3000, 8000); this.next = this.biteAt;
}
},
resolve: function (now) {
switch (this.phase) {
case 'casting': this.phase = 'waiting'; this.until = this.biteAt; this.next = this.biteAt; break;
case 'waiting':
this.phase = 'biting'; this.until = now + rand(900, 1800); this.next = this.until; break;
case 'biting':
if (Math.random() < 0.8) {
const item = rollTaItem();
sfxCatch();
taCaught(item);
} else {
sfxMiss();
statusText(taWord() + ' 的鱼跑了…');
}
this.phase = 'idle'; this.next = now + rand(1500, 4000); break;
default: this.phase = 'idle'; this.next = now + rand(1500, 3500);
}
}
};
};
resetTa();
function taCaught(item) {
if (item.cat === 'gift') {
const g = loadGifts();
g.unshift({ id: item.id, ts: Date.now() });
saveGifts(g);
sfxGift();
const note = giftNoteFor(item);
statusText(taWord() + ' 钓到了 ' + item.icon + ' ' + item.name + '，并把它送给了你。');
if (note) sendTaLine(fit('TA：') + note, true); // #1515 空寄语＝不发言（赠送照常）
} else {
const t = loadToday();
t.ta[item.id] = (t.ta[item.id] || 0) + 1; saveToday(t);
markDex(item);
statusText(taWord() + ' 钓到了 ' + item.icon + ' ' + item.name);
maybeTaCook(item.id);
if (item.giftNote === 'flower' && Math.random() < 0.5) {
const note = giftNoteFor(item);
setTimeout(function () { if (note) sendTaLine(fit('TA：') + note, false); }, 700); // #1515 空寄语＝不发言
} else if (item.r >= 4 && Math.random() < 0.5) {
setTimeout(function () { sendTaLine(fit('TA：') + pick(TA_PROUD), false); }, 600);
} else if (Math.random() < 0.3) {
setTimeout(function () { sendTaLine(fit('TA：') + pick(TA_HAPPY), false); }, 600);
}
}
}
const TA_HAPPY = ['钓到了！', '今天运气不错。', '这条给你看看。', '嘿嘿，上钩了。'];
const TA_PROUD = ['难得的收获呢。', '这条很漂亮吧。', '好久没钓到这么好的了。'];
const TA_COMFORT = ['没事，再试一次。', '鱼很狡猾的。', '别灰心，慢慢来。', '跑掉的总是比较大的。'];
function sendTaLine(text, glow) {
try { if (window.chatAddIn) window.chatAddIn(glow ? '💝 ' + text : text, { silent: true }); } catch (e) {}
}
const TOGETHER_GOAL = 300; // 秒
function startTogetherTimer() {
stopTogetherTimer();
const t0 = loadTogether();
togetherSec = t0.sec; togetherRewarded = t0.rewarded;
togetherTimer = setInterval(function () {
if (!open) return;
const bothFishing = (mine.phase === 'waiting' || mine.phase === 'biting') && (ta.phase === 'casting' || ta.phase === 'waiting' || ta.phase === 'biting');
if (!bothFishing) return;
if (togetherRewarded) return;
togetherSec++;
if (togetherSec % 10 === 0) { const t = loadTogether(); t.sec = togetherSec; t.rewarded = !!togetherRewarded; saveTogether(t); }
if (togetherSec >= TOGETHER_GOAL) {
togetherRewarded = true;
const t = loadTogether(); t.sec = togetherSec; t.rewarded = true; saveTogether(t);
if (window.giftWalletChange) window.giftWalletChange(1314, 1314, '钓鱼陪伴奖励');
sfxGift();
toast('💕 陪伴奖励：一起钓鱼 5 分钟，心意币各 +¥13.14');
if (window.chatAddIn) { try { window.chatAddIn(fit('陪了我这么久，鱼都知道你不走了。') + '（陪伴奖励各 +¥13.14）', { silent: true }); } catch (e) {} }
}
}, 1000);
}
function stopTogetherTimer() {
if (togetherTimer) { clearInterval(togetherTimer); togetherTimer = null; }
if (togetherSec >= 0) { const t = loadTogether(); t.sec = togetherSec; t.rewarded = !!togetherRewarded; saveTogether(t); togetherSec = -1; togetherRewarded = null; }
}
function sellAll() {
const t = loadToday();
const keep = t.keep || {};
let total = 0, count = 0;
const sold = {};
['mine', 'ta'].forEach(function (side) {
Object.keys(t[side]).forEach(function (id) {
const it = ITEM_MAP[id];
if (!it || it.cat === 'gift') return;
if (keep[keepKey(side, id)]) return;
const n = t[side][id] || 0;
total += it.price * n; count += n;
sold[side] = sold[side] || {}; sold[side][id] = 1;
});
});
if (count === 0) { toast('没有可出售的收获（勾选「留」的不卖）'); return; }
if (fishCoinCap() >= 10400) { toast('今日钓鱼收入已达上限（¥104），明天再来卖吧'); return; }
Object.keys(sold).forEach(function (side) { Object.keys(sold[side]).forEach(function (id) { delete t[side][id]; }); });
Object.keys(t.keep).forEach(function (k) {
const i = k.indexOf(':');
const side = k.slice(0, i), id = k.slice(i + 1);
if (!t[side] || !t[side][id]) delete t.keep[k];
});
try { saveToday(t); } catch (e) { toast('出售失败：存储暂不可用'); return; }
const fishMult = (window.arcadeMult && window.arcadeMult('fishing')) || 1;
const realGot = grantFishCoin(total * fishMult, '钓鱼出售');
addStats({ totalEarned: realGot });
sfxSell();
toast('已出售 ' + count + ' 件，心意币各 +' + fenToStr(realGot) + (realGot < total ? '（已达今日上限）' : ''));
render();
}
function exchangeGift(idx) {
const g = loadGifts();
const item = g[idx]; if (!item) return;
g.splice(idx, 1); saveGifts(g);
if (window.giftWalletChange) window.giftWalletChange(520, 520, '纪念品兑换');
sfxSell();
toast('已兑换心意币各 +¥5.2');
render();
}
function cookKey() { return 'fishing-cook'; }
function loadCook() { const c = readJSON(cookKey(), null); return c && typeof c === 'object' ? c : { mine: [], ta: [], taWeek: { weekKey: '', count: 0 } }; }
function saveCook(c) { writeJSON(cookKey(), c); }
function weekKey() { const d = new Date(); const thu = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (4 - (d.getDay() || 7))); const wk = Math.ceil((((thu - new Date(thu.getFullYear(), 0, 1)) / 86400000) + 1) / 7); return d.getFullYear() + '-W' + wk; }
function taCookCountThisWeek() { const c = loadCook(); return (c.taWeek && c.taWeek.weekKey === weekKey()) ? c.taWeek.count : 0; }
function cookStatus(entry) {
const d = dishOf(entry.fishId); if (!d) return null;
const now = Math.floor(Date.now() / 1000), elapsed = now - entry.startedAt;
return { dish: d, done: elapsed >= d.cookSec, progress: Math.min(1, elapsed / d.cookSec), remainSec: Math.max(0, d.cookSec - elapsed), elapsed: elapsed };
}
function loadBox() { const a = readJSON('giftbox-items', null); return Array.isArray(a) ? a : []; }
function saveBox(a) { writeJSON('giftbox-items', a); }
const TA_COOK_WISH = ['给你尝尝。', '刚做好的，趁热吃。', '这道菜想让你试试。', '用心做的，希望你喜欢。'];
function cookMine(fishId) {
const d = dishOf(fishId); if (!d) { toast('这种鱼不能烹饪'); return; }
const t = loadToday();
if (!t.mine[fishId] || t.mine[fishId] < 1) { toast('今日没有这种鱼'); return; }
t.mine[fishId]--; if (t.mine[fishId] <= 0) delete t.mine[fishId]; saveToday(t);
const c = loadCook();
c.mine.push({ fishId: fishId, startedAt: Math.floor(Date.now() / 1000), quality: 'good' });
saveCook(c); sfxCast();
toast('开始烹饪 ' + d.emoji + ' ' + d.name + '，约 ' + Math.round(d.cookSec / 60) + ' 分钟');
render();
}
function sellDish(idx) {
const c = loadCook(); const entry = c.mine[idx]; if (!entry) return;
const st = cookStatus(entry); if (!st || !st.done) { toast('还没烹饪好'); return; }
const price = dishPrice(entry.fishId, entry.quality);
if (fishCoinCap() >= 10400) { toast('今日钓鱼收入已达上限（¥104），明天再卖吧'); return; }
c.mine.splice(idx, 1);
try { saveCook(c); } catch (e) { toast('出售失败：存储暂不可用'); return; }
const dishMult = (window.arcadeMult && window.arcadeMult('fishing')) || 1;
const realGot = grantFishCoin(price * dishMult, '烹饪出售');
addStats({ totalEarned: realGot }); sfxSell();
toast('出售 ' + st.dish.name + '，心意币各 +' + fenToStr(realGot) + (realGot < price ? '（已达今日上限）' : '')); render();
}
function sendDishToTa(idx) {
const c = loadCook(); const entry = c.mine[idx]; if (!entry) return;
const st = cookStatus(entry); if (!st || !st.done) { toast('还没烹饪好'); return; }
const price = dishPrice(entry.fishId, entry.quality);
c.mine.splice(idx, 1); saveCook(c);
if (window.recordGiftBox) window.recordGiftBox({ id: 'dish_' + entry.fishId, name: st.dish.name, emoji: st.dish.emoji, price: price / 100, cat: '菜肴' }, 'out', '给你尝尝我的手艺');
if (window.chatAddGift) window.chatAddGift({ side: 'out', special: 'dish', dishName: st.dish.name, dishEmoji: st.dish.emoji, dishWish: '给你尝尝', dishQuality: entry.quality, dishPrice: price / 100, ts: Date.now() });
sfxGift(); toast('已把 ' + st.dish.name + ' 送给 ' + taWord()); render();
}
function maybeTaCook(fishId) {
const d = dishOf(fishId); if (!d) return;
if (taCookCountThisWeek() >= 3) return;
if (Math.random() >= 0.08) return;
const c = loadCook();
if (c.taWeek.weekKey !== weekKey()) c.taWeek = { weekKey: weekKey(), count: 0 };
c.taWeek.count++;
c.ta.push({ fishId: fishId, startedAt: Math.floor(Date.now() / 1000), quality: 'good' });
saveCook(c); statusText(taWord() + ' 开始烹饪 ' + d.emoji + ' ' + d.name + '…');
}
function checkTaCookDone() {
const c = loadCook(); if (!c.ta.length) return;
let changed = false;
for (let i = c.ta.length - 1; i >= 0; i--) {
const entry = c.ta[i]; const st = cookStatus(entry); if (!st || !st.done) continue;
const d = st.dish; const price = dishPrice(entry.fishId, entry.quality);
c.ta.splice(i, 1); changed = true;
if (Math.random() < 0.8) {
if (window.recordGiftBox) window.recordGiftBox({ id: 'dish_' + entry.fishId, name: d.name, emoji: d.emoji, price: price / 100, cat: '菜肴' }, 'in', pick(TA_COOK_WISH));
if (window.chatAddGift) window.chatAddGift({ side: 'in', special: 'dish', dishName: d.name, dishEmoji: d.emoji, dishWish: pick(TA_COOK_WISH), dishQuality: entry.quality, dishPrice: price / 100, ts: Date.now() });
sfxGift(); toast('💕 ' + taWord() + ' 烹饪了 ' + d.emoji + ' ' + d.name + ' 送给你！');
} else { statusText(taWord() + ' 烹饪了 ' + d.name + '，自己吃了'); }
}
if (changed) saveCook(c);
}
function eatDish(boxIdx) {
const box = loadBox(); const item = box[boxIdx]; if (!item) return;
const eatPrice = Math.round((item.price || 0) * 100 * 0.5);
box.splice(boxIdx, 1); saveBox(box);
if (window.giftWalletChange) window.giftWalletChange(eatPrice, 0, '吃掉收到的菜');
sfxSell(); toast('吃掉 ' + item.name + '，心意币 +¥' + fenToStr(eatPrice)); render();
}
let lastNotice = '';
function statusText(t) {
if (!statusEl) return;
statusEl.textContent = t;
lastNotice = t;
statusEl.dataset.keep = '1';
clearTimeout(statusEl._keepT);
statusEl._keepT = setTimeout(function () {
if (!statusEl) return;
delete statusEl.dataset.keep;
if (open) render();
}, 2500);
}
function updateTimingVisual(p) {
if (!timingWrapEl) return;
timingWrapEl.hidden = false;
if (timingCursorEl) timingCursorEl.style.left = (p * 100).toFixed(1) + '%';
}
function render() {
checkTaCookDone();
if (partnerNameEl) partnerNameEl.textContent = taWord();
const sc = sceneEl;
if (sc) {
sc.setAttribute('data-mine', mine.phase);
sc.setAttribute('data-ta', ta.phase);
const taStateEl = sc.querySelector('.fish-ta-state'); if (taStateEl) taStateEl.textContent = taStateLabel();
}
const bitting = mine.phase === 'biting';
if (castBtn) {
const waiting = mine.phase === 'waiting';
castBtn.hidden = bitting;
castBtn.disabled = waiting;
castBtn.textContent = waiting ? '等待鱼漂…' : '抛竿';
}
if (reelBtn) reelBtn.hidden = !bitting;
if (timingWrapEl) timingWrapEl.hidden = !bitting;
if (statusEl && !statusEl.dataset.keep) {
if (mine.phase === 'waiting') statusEl.textContent = '鱼漂已下水，等 TA 咬钩…';
else if (mine.phase === 'idle' && curTab === 'today') { if (statusEl.textContent !== lastNotice) statusEl.textContent = lastNotice; }
}
renderPage();
}
function taStateLabel() {
switch (ta.phase) {
case 'casting': return '抛竿';
case 'waiting': return '静静等';
case 'biting': return '有鱼！';
case 'rest': return '休息';
case 'daze': return '发呆';
case 'shift': return '换位置';
default: return '待着';
}
}
function renderPage() {
if (!pageEl) return;
let key;
if (curTab === 'today') key = 'today:' + JSON.stringify(loadToday()) + ':' + fishCoinCap();
else if (curTab === 'dex') key = 'dex:' + JSON.stringify(loadDex()) + ':' + JSON.stringify(loadStats());
else if (curTab === 'cook') {
const ck2 = loadCook();
key = 'cook:' + JSON.stringify(loadToday()) + JSON.stringify(loadBox()) + ':'
+ ck2.mine.map(function (e) { const s = cookStatus(e); return s ? (e.fishId + (s.done ? 'd' : 'c')) : ''; }).join(',')
+ ':' + ck2.ta.map(function (e) { const s = cookStatus(e); return s ? (e.fishId + (s.done ? 'd' : 'c')) : ''; }).join(',');
}
else key = 'gifts:' + JSON.stringify(loadGifts());
if (key === _lastPageKey) { if (curTab === 'cook') updateCookProgress(); return; }
_lastPageKey = key;
if (curTab === 'today') pageEl.innerHTML = renderToday();
else if (curTab === 'dex') pageEl.innerHTML = renderDex();
else if (curTab === 'cook') pageEl.innerHTML = renderCook();
else if (curTab === 'gifts') pageEl.innerHTML = renderGifts();
}
function updateCookProgress() {
if (!pageEl) return;
const c = loadCook();
const fills = pageEl.querySelectorAll('.fish-cook-row:not(.done) .fish-cook-fill');
const cnts = pageEl.querySelectorAll('.fish-cook-row:not(.done) .fish-cnt');
const entries = [];
c.mine.forEach(function (e) { const s = cookStatus(e); if (s && !s.done) entries.push(s); });
c.ta.forEach(function (e) { const s = cookStatus(e); if (s && !s.done) entries.push(s); });
for (let i = 0; i < entries.length && i < fills.length; i++) {
if (fills[i]) fills[i].style.width = Math.round(entries[i].progress * 100) + '%';
const remain = entries[i].remainSec;
if (cnts[i]) cnts[i].textContent = remain >= 60 ? Math.ceil(remain / 60) + '分' : remain + '秒';
}
}
function renderToday() {
const t = loadToday();
const keep = t.keep || {};
let total = 0, count = 0;
function rows(side) {
const m = t[side] || {};
const ids = Object.keys(m);
if (!ids.length) return '<div class="fish-empty">还没有收获</div>';
let html = '';
ids.forEach(function (id) {
const it = ITEM_MAP[id]; if (!it) return;
const n = m[id];
const p = it.price * n;
const sellable = it.cat !== 'gift';
const kept = !!keep[keepKey(side, id)];
if (sellable && !kept) { total += p; count += n; }
html += '<div class="fish-row"><span class="fish-ico">' + it.icon + '</span><span class="fish-name">' + esc(it.name) + (it.cat === 'gift' ? '<i class="fish-gift-tag">已收藏</i>' : '') + '</span><span class="fish-cnt">×' + n + '</span>' + (sellable ? '<label class="fish-keep"><input type="checkbox" class="fish-keep-cb" data-side="' + side + '" data-id="' + id + '"' + (kept ? ' checked' : '') + '><span>留</span></label><span class="fish-price">+' + fenToStr(p) + '</span>' : '<span class="fish-price">纪念</span>') + '</div>';
});
return html;
}
const capUsed = fishCoinCap();
const html =
'<div class="fish-sub">今日收获</div>' +
'<div class="fish-subhead">你</div>' + rows('mine') +
'<div class="fish-subhead">' + esc(taWord()) + '</div>' + rows('ta') +
'<div class="fish-sellbar">' + (count ? '<span>可出售 ' + count + ' 件 · <b>+' + fenToStr(total) + '</b> 心意币（勾「留」不卖）</span>' : '<span>没有可出售的收获</span>') + '<button class="fish-sell" id="fish-sell-btn"' + (count ? '' : ' disabled') + '>出售</button></div>' +
(capUsed > 0 ? '<div class="fish-capnote">今日售出所得 ¥' + fenToStr(capUsed) + ' / 上限 ¥104（出售+烹饪共用，明日重置）</div>' : '');
return html;
}
function renderDex() {
const d = loadDex();
let html = '<div class="fish-sub">我的鱼图鉴</div><div class="fish-dex-grid">';
ITEMS.forEach(function (it) {
const got = !!d[it.id];
html += '<div class="fish-dex-item' + (got ? ' got' : '') + '"><span class="fish-dex-ico">' + (got ? it.icon : '?') + '</span><span class="fish-dex-name">' + esc(it.name) + '</span>' + (got ? '<span class="fish-dex-check">✓</span>' : '') + '</div>';
});
html += '</div>';
const gotCount = Object.keys(d).length;
html += '<div class="fish-dex-foot">已发现 ' + gotCount + ' / ' + ITEMS.length + '</div>';
const st = loadStats();
html += '<div class="fish-stats">累计抛竿 <b>' + st.totalCast + '</b> · 完美收竿 <b>' + st.perfectCatch + '</b> · 累计赚 <b>¥' + fenToStr(st.totalEarned) + '</b></div>';
return html;
}
function renderGifts() {
const g = loadGifts();
const html =
'<div class="fish-sub">TA 送我的东西</div>' +
(g.length ? g.map(function (item, idx) {
const it = ITEM_MAP[item.id]; if (!it) return '';
return '<div class="fish-row"><span class="fish-ico">' + it.icon + '</span><span class="fish-name">' + esc(it.name) + '</span><span class="fish-gift-ts">' + esc(fmtTs(item.ts)) + '</span><button class="fish-exch" data-idx="' + idx + '">兑换 ¥5.20</button></div>';
}).join('') : '<div class="fish-empty">TA 还没送你东西，继续一起钓鱼吧～</div>');
return html;
}
function renderCook() {
const c = loadCook();
let html = '<div class="fish-sub">厨房</div>';
html += '<div class="fish-subhead">我的灶台</div>';
if (!c.mine.length) html += '<div class="fish-empty">灶台空着，从下面选鱼烹饪</div>';
c.mine.forEach(function (entry, idx) {
const st = cookStatus(entry); if (!st) return;
const it = ITEM_MAP[entry.fishId];
if (st.done) {
const price = dishPrice(entry.fishId, entry.quality);
html += '<div class="fish-cook-row done"><span class="fish-ico">' + st.dish.emoji + '</span><span class="fish-name">' + esc(st.dish.name) + '<i class="fish-cook-tag">已出锅</i></span><span class="fish-price">¥' + fenToStr(price) + '</span><button class="fish-cook-sell" data-idx="' + idx + '">出售</button><button class="fish-cook-send" data-idx="' + idx + '">送TA</button></div>';
} else {
const pct = Math.round(st.progress * 100);
html += '<div class="fish-cook-row"><span class="fish-ico">' + (it ? it.icon : '🐟') + '</span><span class="fish-name">烹饪 ' + esc(st.dish.name) + '</span><div class="fish-cook-bar"><div class="fish-cook-fill" style="width:' + pct + '%"></div></div><span class="fish-cnt">' + (st.remainSec >= 60 ? Math.ceil(st.remainSec / 60) + '分' : st.remainSec + '秒') + '</span></div>';
}
});
html += '<div class="fish-subhead">' + esc(taWord()) + ' 的灶台</div>';
if (!c.ta.length) html += '<div class="fish-empty">' + esc(taWord()) + ' 没在烹饪</div>';
c.ta.forEach(function (entry) {
const st = cookStatus(entry); if (!st) return;
const it = ITEM_MAP[entry.fishId];
if (st.done) {
html += '<div class="fish-cook-row done"><span class="fish-ico">' + st.dish.emoji + '</span><span class="fish-name">' + esc(st.dish.name) + '<i class="fish-cook-tag">已出锅</i></span></div>';
} else {
const pct = Math.round(st.progress * 100);
html += '<div class="fish-cook-row"><span class="fish-ico">' + (it ? it.icon : '🐟') + '</span><span class="fish-name">' + esc(taWord()) + ' 在烹饪 ' + esc(st.dish.name) + '</span><div class="fish-cook-bar"><div class="fish-cook-fill" style="width:' + pct + '%"></div></div><span class="fish-cnt">' + (st.remainSec >= 60 ? Math.ceil(st.remainSec / 60) + '分' : st.remainSec + '秒') + '</span></div>';
}
});
const t = loadToday();
const cookable = Object.keys(t.mine).filter(function (id) { return dishOf(id) && t.mine[id] > 0; });
if (cookable.length) {
html += '<div class="fish-subhead">可烹饪的鱼</div>';
cookable.forEach(function (id) {
const it = ITEM_MAP[id]; const d = dishOf(id);
html += '<div class="fish-cook-row"><span class="fish-ico">' + it.icon + '</span><span class="fish-name">' + esc(it.name) + ' → ' + esc(d.name) + '</span><span class="fish-cnt">×' + t.mine[id] + '</span><button class="fish-cook-btn" data-fish="' + id + '">烹饪' + Math.round(d.cookSec / 60) + '分</button></div>';
});
}
const box = loadBox(); const dishes = box.map(function (b, i) { return Object.assign({}, b, { _idx: i }); }).filter(function (b) { return b.side === 'in' && b.cat === '菜肴'; });
if (dishes.length) {
html += '<div class="fish-subhead">收到的菜（可吃掉换币）</div>';
dishes.forEach(function (b) {
html += '<div class="fish-cook-row"><span class="fish-ico">' + (b.emoji || '🍽️') + '</span><span class="fish-name">' + esc(b.name) + '</span><span class="fish-price">吃+¥' + fenToStr(Math.round((b.price || 0) * 100 * 0.5)) + '</span><button class="fish-eat-btn" data-idx="' + b._idx + '">吃掉</button></div>';
});
}
return html;
}
function fmtTs(ts) { const d = new Date(ts); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
if (castBtn) castBtn.addEventListener('click', function (e) { e.stopPropagation(); castMine(); });
if (reelBtn) reelBtn.addEventListener('click', function (e) { e.stopPropagation(); reelMine(); });
if (soundBtn) soundBtn.addEventListener('click', function (e) { e.stopPropagation(); setSoundOn(!soundOn, true); });
if (pageEl) pageEl.addEventListener('click', function (e) {
const sell = e.target.closest && e.target.closest('#fish-sell-btn');
if (sell) { e.stopPropagation(); sellAll(); return; }
const exch = e.target.closest && e.target.closest('.fish-exch');
if (exch) { e.stopPropagation(); exchangeGift(parseInt(exch.getAttribute('data-idx'), 10)); return; }
const cookBtn = e.target.closest && e.target.closest('.fish-cook-btn');
if (cookBtn) { e.stopPropagation(); cookMine(cookBtn.getAttribute('data-fish')); return; }
const cookSell = e.target.closest && e.target.closest('.fish-cook-sell');
if (cookSell) { e.stopPropagation(); sellDish(parseInt(cookSell.getAttribute('data-idx'), 10)); return; }
const cookSend = e.target.closest && e.target.closest('.fish-cook-send');
if (cookSend) { e.stopPropagation(); sendDishToTa(parseInt(cookSend.getAttribute('data-idx'), 10)); return; }
const eatBtn = e.target.closest && e.target.closest('.fish-eat-btn');
if (eatBtn) { e.stopPropagation(); eatDish(parseInt(eatBtn.getAttribute('data-idx'), 10)); return; }
});
if (pageEl) pageEl.addEventListener('change', function (e) {
const cb = e.target.closest && e.target.closest('.fish-keep-cb');
if (!cb) return;
e.stopPropagation();
const t = loadToday();
const key = keepKey(cb.getAttribute('data-side'), cb.getAttribute('data-id'));
if (cb.checked) t.keep[key] = 1; else delete t.keep[key];
saveToday(t);
render();
});
tabEls.forEach(function (tab) {
tab.addEventListener('click', function (e) {
e.stopPropagation();
curTab = tab.getAttribute('data-ftab');
tabEls.forEach(function (x) { x.classList.toggle('sel', x === tab); });
render();
});
});
panel.querySelector('.fish-close').addEventListener('click', function (e) { e.stopPropagation(); closeFishPanel(); });
const FISH_SIBLING_IDS = ['poke-card', 'emoji-panel', 'chat-search', 'chat-ask-panel', 'chat-divine-panel', 'chat-decision-panel', 'chat-gdecision-panel', 'chat-rps-panel', 'chat-rp-panel', 'chat-call-panel', 'chat-pong-panel', 'chat-snake-panel', 'chat-brick-panel', 'chat-c4-panel', 'chat-memory-panel', 'chat-ms-panel', 'chat-more-panel'];
function hideSiblings() {
FISH_SIBLING_IDS.forEach(function (id) { const el = document.getElementById(id); if (el && el !== panel) el.hidden = true; });
try { if (window.closeAvlib) window.closeAvlib(); } catch (e) {}
}
(function bindFishMutual() {
try {
if (!window.MutationObserver) return;
const mo = new MutationObserver(function () {
if (!panel || panel.hidden || !window.closeFishPanel) return;
for (let i = 0; i < FISH_SIBLING_IDS.length; i++) {
const el = document.getElementById(FISH_SIBLING_IDS[i]);
if (el && !el.hidden) { try { window.closeFishPanel(); } catch (e) {} break; }
}
});
FISH_SIBLING_IDS.forEach(function (id) { const el = document.getElementById(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ['hidden'] }); });
} catch (e) {}
})();
window.openFishPanel = function () {
try { if (isFs) toggleFs(); } catch (e) {}
if (!panel) return;
hideSiblings();
resetTa();
resetMine();
panel.hidden = false;
open = true;
if (partnerNameEl) partnerNameEl.textContent = taWord();
stopTaTimer();
taTimer = setInterval(taStep, 1200);
startTogetherTimer();
try { const sp = readJSON('fishing-sound', null); if (sp && typeof sp.on === 'boolean') setSoundOn(sp.on, false); } catch (e) {}
statusEl.dataset.keep = '1';
statusEl.textContent = '你和 ' + taWord() + ' 在水边坐下，点「抛竿」开始。';
render();
};
window.closeFishPanel = function () {
open = false;
stopTaTimer();
stopTogetherTimer();
if (timingRafId) { cancelAnimationFrame(timingRafId); timingRafId = null; }
stopMineTimer();
resetMine(); resetTa();
if (statusEl) delete statusEl.dataset.keep;
if (panel) panel.hidden = true;
};
function stopTaTimer() { if (taTimer) { clearInterval(taTimer); taTimer = null; } }
function stopMineTimer() { if (mine && mine._tm) { clearTimeout(mine._tm); mine._tm = null; } }
document.addEventListener('contact-switched', function () { try { closeFishPanel(); } catch (e) {} });
window.__fishDebug = {
state: function () { return { open: open, mine: mine && mine.phase, ta: ta && ta.phase, today: loadToday(), dex: loadDex(), gifts: loadGifts(), together: loadTogether(), wallet: (window.giftWalletGet ? window.giftWalletGet() : null) }; },
forceBite: function () { if (mine.phase === 'waiting') { clearTimeout(mine._tm); startBiting(); } return mine.phase; },
reelAt: function (p, force) {
if (mine.phase !== 'biting') return false;
mine.progress = p;
if (force) {
const q = (p >= 0.38 && p <= 0.68) ? 'perfect' : ((p >= 0.2 && p < 0.38) || (p > 0.68 && p <= 0.85)) ? 'good' : 'poor';
const item = rollFish(q);
if (timingRafId) { cancelAnimationFrame(timingRafId); timingRafId = null; }
gainMine(item); flashScene(true, item);
statusText((q === 'perfect' ? '完美收竿！钓到了 ' : '收竿！钓到了 ') + item.icon + ' ' + item.name);
mine.phase = 'idle'; mine.progress = null; render();
return true;
}
reelMine(); return true;
},
addTaGift: function (id) { const g = loadGifts(); g.unshift({ id: id || 'gift_shell', ts: Date.now() }); saveGifts(g); renderPage(); return true; }
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("fishing.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("fishing.js"); try { console.error("[JS] fishing.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[fishing.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/memory-game.js ===== */
(function () { try {
(function () {
const panel = document.getElementById('chat-memory-panel');
if (!panel) return;
const boardEl = document.getElementById('memory-board');
const stageEl = document.querySelector('#chat-memory-panel .mgm-stage');
const overlayEl = document.getElementById('memory-overlay');
const overlayTitleEl = document.getElementById('memory-overlay-title');
const overlayBodyEl = document.getElementById('memory-overlay-body');
const overlayBtnEl = document.getElementById('memory-overlay-btn');
const overlayBtn2El = document.getElementById('memory-overlay-btn2');
const diffSel = document.getElementById('memory-diff');
const soundBtn = document.getElementById('memory-sound');
const closeBtn = document.getElementById('memory-close');
const fsBtn = document.getElementById('memory-fs');
let isFs = false;
function toggleFs() {
isFs = !isFs;
panel.classList.toggle('game-fs', isFs);
if (fsBtn) fsBtn.textContent = isFs ? '⤢' : '⛶';
setTimeout(() => { try { if (typeof fitBoard === 'function') fitBoard(); } catch (e) {} }, 60);
}
if (fsBtn) fsBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleFs(); });
const partnerNameEl = document.getElementById('memory-partner-name');
const turnEl = document.getElementById('memory-turn');
const chemEl = document.getElementById('memory-chem');
const coinEl = document.getElementById('memory-coin');
const hintEl = document.getElementById('memory-hint');
function T(x) { return (window.taFit ? window.taFit(x) : x); }
function partnerName() { return (typeof window.chatPartnerName === 'function') ? window.chatPartnerName() : 'TA'; }
function shuffle(arr) {
const a = arr.slice();
for (let i = a.length - 1; i > 0; i--) {
const j = Math.floor(Math.random() * (i + 1));
const t = a[i]; a[i] = a[j]; a[j] = t;
}
return a;
}
function pick(arr) { return arr.length ? arr[Math.floor(Math.random() * arr.length)] : ''; }
function todayKey() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function storeKey(suf) { return (window.activePrefix ? window.activePrefix() : 'xy-home-v2:default') + ':' + suf; }
const DIFFS = {
casual: { label: '休闲', opt: '🌱 休闲 3×4',  cols: 4, rows: 3, pairs: 6,  memory: 0.60, pause: [520, 900] },
normal: { label: '普通', opt: '🌙 普通 4×4',  cols: 4, rows: 4, pairs: 8,  memory: 0.80, pause: [460, 780] },
hard:   { label: '挑战', opt: '⭐ 挑战 4×5',  cols: 5, rows: 4, pairs: 10, memory: 0.95, pause: [400, 660] },
king:   { label: '王者', opt: '👑 王者 6×5',  cols: 6, rows: 5, pairs: 15, memory: 0.97, pause: [360, 600] },
legend: { label: '传奇', opt: '🏆 传奇 6×7',  cols: 7, rows: 6, pairs: 21, memory: 0.98, pause: [320, 540] }
};
function curDiff() { return DIFFS[(diffSel && diffSel.value) || 'normal'] || DIFFS.normal; }
function syncDiffSel() {
if (!diffSel) return;
const want = String(diffSel.value || 'normal');
diffSel.innerHTML = '';
for (const k in DIFFS) {
const o = document.createElement('option');
o.value = k; o.textContent = DIFFS[k].opt;
if (k === want) o.selected = true;
diffSel.appendChild(o);
}
if (!DIFFS[want]) diffSel.value = 'normal';
}
syncDiffSel();
const THEMES = {
night:   { ico: '🌙', name: '星夜', faces: ['🌙', '⭐', '🌸', '🍓', '🐟', '🍀', '☁️', '🦋', '🍑', '🌊', '✨', '🔮', '🧸', '🎈', '🍭', '🐰', '🐱', '🦄', '🌈', '💌', '🍩', '🐥', '⛄', '🍬'] },
dessert: { ico: '🧁', name: '甜品', faces: ['🍰', '🧁', '🍩', '🍪', '🍫', '🍬', '🍭', '🍮', '🍦', '🧇', '🥞', '🍓', '🍯', '🫖', '☕', '🧋', '🥐', '🥨', '🥯', '🧈', '🍞', '🍥', '🍡', '🥮'] },
ocean:   { ico: '🌊', name: '海洋', faces: ['🐬', '🐟', '🐠', '🦈', '🐙', '🦀', '🐡', '🦐', '🐳', '🐚', '🌊', '⛵', '🪸', '⭐', '🫧', '🦞', '🦑', '🦦', '🦭', '🐢', '⚓', '🎣', '🚤', '💧'] }
};
const THEME_ORDER = Object.keys(THEMES);
let themeKey = 'night';
function themeFaces() { return (THEMES[themeKey] || THEMES.night).faces; }
function loadTheme() {
try { const t = localStorage.getItem(storeKey('memory-theme')); if (THEMES[t]) themeKey = t; } catch (e) {}
}
const themeBtnEl = (function () {
if (!soundBtn || !soundBtn.parentNode) return null;
const b = document.createElement('button');
b.type = 'button';
b.className = 'snake-icon-btn';
b.id = 'memory-theme';
b.addEventListener('click', (e) => {
e.stopPropagation();
themeKey = THEME_ORDER[(THEME_ORDER.indexOf(themeKey) + 1) % THEME_ORDER.length];
try { localStorage.setItem(storeKey('memory-theme'), themeKey); } catch (e2) {}
syncThemeBtn();
if (!game) buildPreview();   // 未开局换预览牌墙；对局中不换面（防读牌记忆串图案）
beep(520, 0.06, 0.07);
});
soundBtn.parentNode.insertBefore(b, soundBtn);
return b;
})();
function syncThemeBtn() {
if (!themeBtnEl) return;
const th = THEMES[themeKey] || THEMES.night;
themeBtnEl.textContent = th.ico;
themeBtnEl.title = '牌面主题：' + th.name + '（点击切换）';
}
loadTheme();
syncThemeBtn();
const YUAN = 100;
const COIN_CLEAR = 5;      // 完成一局 +5
const COIN_STREAK = 1;     // 连续配对每次 +1
const COIN_ALL = 2;        // 全部完成 +2
const COIN_FIRST = 5;      // 首次通关某难度 +5
const COIN_DAILY_CAP = 30; // 每日奖励上限（元）
function walletGet() {
const s = window.xyStore && window.xyStore('xy-home-v2');
if (!s) return { myBalance: 52000, systemBalance: 52000 };
try {
const w = JSON.parse(s.get('gift-wallet') || '');
if (typeof w.myBalance === 'number' && typeof w.systemBalance === 'number') return w;
} catch (e) {}
let seed = { myBalance: 52000, systemBalance: 52000 }; // v3.15.x：默认对齐 ¥520/¥520
try {
const o = JSON.parse(s.get('rp-wallet') || '');
if (typeof o.myBalance === 'number' && typeof o.systemBalance === 'number') seed = { myBalance: o.myBalance, systemBalance: o.systemBalance };
} catch (e) {}
try { s.set('gift-wallet', JSON.stringify(seed)); } catch (e) {}
return seed;
}
function walletSet(w) { const s = window.xyStore && window.xyStore('xy-home-v2'); if (s) s.set('gift-wallet', JSON.stringify(w)); }
function readDaily() {
try { const o = JSON.parse(localStorage.getItem(storeKey('memory-coin-day')) || ''); if (o && typeof o.total === 'number') return o; } catch (e) {}
return { date: todayKey(), total: 0 };
}
function writeDaily(o) { try { localStorage.setItem(storeKey('memory-coin-day'), JSON.stringify(o)); } catch (e) {} }
function readFirst() {
try { return String(localStorage.getItem(storeKey('memory-first-clears')) || '').split(',').filter(Boolean); } catch (e) { return []; }
}
function writeFirst(list) { try { localStorage.setItem(storeKey('memory-first-clears'), Array.isArray(list) ? list.join(',') : ''); } catch (e) {} }
function readStats() {
try { const o = JSON.parse(localStorage.getItem(storeKey('memory-stats')) || ''); if (o && typeof o === 'object') return Object.assign({ bestChem: 0, clears: 0 }, o); } catch (e) {}
return { bestChem: 0, clears: 0 };
}
function writeStats(o) { try { localStorage.setItem(storeKey('memory-stats'), JSON.stringify(o)); } catch (e) {} }
function grantCoins(yuan) {
const daily = readDaily();
if (daily.date !== todayKey()) { daily.date = todayKey(); daily.total = 0; }
const capFen = COIN_DAILY_CAP * YUAN;
const remain = Math.max(0, capFen - daily.total);
const grantFen = Math.min(Math.round(yuan * YUAN), remain);
if (grantFen > 0) {
daily.total += grantFen;
try { localStorage.setItem(storeKey('memory-coin-day'), JSON.stringify(daily)); } catch (e) { return 0; }
if (window.giftWalletChange) window.giftWalletChange(grantFen, grantFen, '记忆翻牌');
else {
const w = walletGet();
w.myBalance = (w.myBalance || 0) + grantFen;
walletSet(w);
}
}
return grantFen;
}
let audioCtx = null, soundOn = true;
function beep(freq, dur, vol) {
if (!soundOn) return;
try {
if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
if (audioCtx.state === 'suspended' && audioCtx.resume) audioCtx.resume().catch(function () {});
const o = audioCtx.createOscillator(), g = audioCtx.createGain();
o.frequency.value = freq; o.type = 'sine';
g.gain.value = vol || 0.08;
o.connect(g); g.connect(audioCtx.destination);
const t = audioCtx.currentTime;
o.start(t); g.gain.setValueAtTime(g.gain.value, t);
g.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.08));
o.stop(t + (dur || 0.08));
} catch (e) {}
}
function sfxFlip() { beep(480, 0.05, 0.07); }
function sfxMatch() { beep(660, 0.1, 0.09); setTimeout(() => beep(880, 0.12, 0.09), 90); }
function sfxMiss() { beep(300, 0.12, 0.06); }
let game = null;
let timers = [];
function newGame(diff) {
const d = DIFFS[diff] || DIFFS.normal;
const faces = shuffle(themeFaces()).slice(0, d.pairs);
const cards = shuffle(faces.concat(faces)).map((face, idx) => ({
id: idx, face: face, matched: false, flipped: false, owner: null
}));
return {
diff: diff || 'normal',
params: d,
cards: cards,
turn: Math.random() < 0.5 ? 'player' : 'ta',
phase: 'idle',          // idle | resolving | ended
first: null, second: null,
myPairs: 0, taPairs: 0,
myFlips: 0, taFlips: 0,
chemistry: 50,
streak: 0, streakOwner: null,
coinFen: 0,             // 连续配对累计（分）
known: {},              // TA 记忆：face -> [id...]
lastPlayerFace: null, lastTaFace: null
};
}
function applyBoardLayout(d) {
if (!boardEl) return;
boardEl.style.gridTemplateColumns = 'repeat(' + d.cols + ', 1fr)';
boardEl.style.setProperty('--mgm-fs', d.cols <= 3 ? '32px' : d.cols === 4 ? '27px' : d.cols === 5 ? '23px' : d.cols === 6 ? '20px' : '18px');
}
function fitBoard() {
if (!boardEl || !panel || panel.hidden || !stageEl) return;
const d = game ? game.params : curDiff();
const COLS = d.cols, ROWS = d.rows, GAP = 7;
const sw = stageEl.clientWidth;
if (isFs && sw > 0) {
let cell = Math.floor((sw - (COLS - 1) * GAP) / COLS);
const sh = stageEl.clientHeight;
if (sh > 0) cell = Math.max(24, Math.min(cell, Math.floor((sh - (ROWS - 1) * GAP) / (ROWS * 1.36))));
boardEl.style.width = (COLS * cell + (COLS - 1) * GAP) + 'px';
boardEl.style.setProperty('--mgm-fs', Math.round(cell * 0.5) + 'px');
} else {
boardEl.style.width = '';
applyBoardLayout(d);
}
}
function makeCardEl(face, idx, withClick) {
const b = document.createElement('button');
b.type = 'button';
b.className = 'mgm-card';
b.dataset.idx = String(idx);
b.setAttribute('aria-label', '第 ' + (idx + 1) + ' 张牌');
b.innerHTML = '<span class="mgm-in"><span class="mgm-back"><i>✦</i></span><span class="mgm-face">' + face + '</span></span>';
if (withClick) b.addEventListener('click', () => onCardClick(idx));
return b;
}
function buildBoard(g) {
if (!boardEl) return;
applyBoardLayout(g.params);
boardEl.innerHTML = '';
g.cards.forEach((card, idx) => boardEl.appendChild(makeCardEl(card.face, idx, true)));
fitBoard();
}
function buildPreview() {
if (!boardEl) return;
const d = curDiff();
const faces = shuffle(themeFaces()).slice(0, d.pairs);
const cards = shuffle(faces.concat(faces));
applyBoardLayout(d);
boardEl.innerHTML = '';
cards.forEach((face, idx) => boardEl.appendChild(makeCardEl(face, idx, false)));
fitBoard();
}
function syncCard(idx) {
const g = game;
if (!g) return;
const card = g.cards[idx];
const el = boardEl.querySelector('.mgm-card[data-idx="' + idx + '"]');
if (!el) return;
el.classList.toggle('flipped', card.flipped || card.matched);
el.classList.toggle('matched', card.matched);
el.classList.toggle('mgm-own-p', card.matched && card.owner === 'player');
el.classList.toggle('mgm-own-t', card.matched && card.owner === 'ta');
}
function renderInfo() {
const g = game;
if (!g) return;
if (turnEl) {
if (g.phase === 'ended') turnEl.textContent = '本局完成';
else if (g.turn === 'player') turnEl.textContent = '轮到你了';
else turnEl.textContent = T('TA') + ' 的回合';
}
if (chemEl) chemEl.textContent = '💕 默契 ' + Math.min(100, Math.round(g.chemistry));
if (coinEl) coinEl.textContent = '心意币 +' + Math.round(g.coinFen / YUAN);
}
function hint(text) { if (hintEl) hintEl.textContent = text || ''; }
function flipCard(card) { card.flipped = true; taObserve(card); }
function taObserve(card) {
const g = game;
if (!g || card.matched) return;
if (Math.random() > g.params.memory) return;      // 这次没记住
if (!g.known[card.face]) g.known[card.face] = [];
const arr = g.known[card.face];
if (arr.indexOf(card.id) < 0) arr.push(card.id);
}
function availableCards(g) { return g.cards.filter(c => !c.matched && !c.flipped); }
function cardById(id) { const g = game; return g ? g.cards[id] : null; }
function findKnownPair(g) {
for (const face in g.known) {
const arr = g.known[face];
if (arr.length >= 2) {
const cards = arr.map(cardById).filter(c => c && !c.matched && !c.flipped);
if (cards.length >= 2) return { a: cards[0], b: cards[1] };
}
}
return null;
}
function findOtherKnown(g, face) {
const arr = g.known[face] || [];
for (const id of arr) {
const c = cardById(id);
if (c && !c.matched && !c.flipped) return c;
}
return null;
}
function taPickFirst(g) {
const avail = availableCards(g);
if (!avail.length) return null;
const knownPair = findKnownPair(g);
if (knownPair) return knownPair.a;                 // ①发现配对 / 记错（第二张决定记没记对）
return pick(avail);                                // ②③随便翻 / 顺着线索碰运气
}
function taPickSecond(g, first) {
const avail = availableCards(g);                   // 已排除 first（flipped=true）
if (!avail.length) return null;
const knownPair = findKnownPair(g);
if (knownPair && knownPair.a === first) {
if (Math.random() < g.params.memory) return knownPair.b;         // 记对
return pick(avail.filter(c => c !== knownPair.b));               // ④记错：选错一张
}
const other = findOtherKnown(g, first.face);
if (other && Math.random() < g.params.memory) return other;        // 记得 first 的另一半
return pick(avail);
}
function fastMode() { return !!(window.__mgmDebug && window.__mgmDebug.fast); }
function randPause() {
if (fastMode()) return 60 + Math.random() * 80;
const p = game ? game.params.pause : [500, 800]; return p[0] + Math.random() * (p[1] - p[0]);
}
function scheduleTa() {
const g = game;
if (!g || g.phase !== 'idle' || g.turn !== 'ta') return;
timers.push(setTimeout(() => {
if (!game || game !== g || g.turn !== 'ta' || g.phase !== 'idle') return;
const first = taPickFirst(g);                    // ③犹豫：翻第一张前等待
if (!first) return;
flipCard(first); g.first = first;
syncCard(first.id);
sfxFlip();
hint(T('TA') + '翻开了 ' + first.face);
if (first.face === g.lastPlayerFace) hint(T('TA') + '记得你刚翻过的 ' + first.face + '…');
timers.push(setTimeout(() => {
if (!game || game !== g || g.turn !== 'ta' || g.phase !== 'idle') return;
const second = taPickSecond(g, first);
if (!second) return;
flipCard(second); g.second = second;
syncCard(second.id);
sfxFlip();
resolveTurn();
}, randPause()));
}, randPause()));
}
function resolveTurn() {
const g = game;
if (!g || !g.first || !g.second) return;
const f = g.first, s = g.second;
const me = g.turn;
const match = f.face === s.face;
if (me === 'player') { g.myFlips += 2; g.lastPlayerFace = f.face; }
else { g.taFlips += 2; g.lastTaFace = f.face; }
g.first = g.second = null;
if (match) {
f.matched = s.matched = true;
f.owner = s.owner = me;
if (me === 'player') g.myPairs++; else g.taPairs++;
g.chemistry += 4;                                 // 配对成功
if (g.streakOwner === me) { g.streak++; g.chemistry += 2; g.coinFen += COIN_STREAK * YUAN; }
else { g.streak = 1; g.streakOwner = me; }
if (me === 'ta' && f.face === g.lastPlayerFace) g.chemistry += 3;   // ⑥TA 找到你刚翻过的
if (me === 'player' && f.face === g.lastTaFace) g.chemistry += 3;   // 你找到 TA 刚翻过的
sfxMatch();
syncCard(f.id); syncCard(s.id);
renderInfo();
if (g.myPairs + g.taPairs >= g.params.pairs) {
endGame();
return;
}
g.phase = 'idle';
setTurn(me);
if (me === 'player') hint('配对成功！再来一次');
else { hint(T('TA') + '又找到一对'); scheduleTa(); }
} else {
g.chemistry = Math.max(0, g.chemistry - 3);       // 翻错：不扣太多
g.streak = 0; g.streakOwner = null;
sfxMiss();
g.phase = 'resolving';
hint('不一样…盖回去了');
timers.push(setTimeout(() => {
if (!game) return;
f.flipped = s.flipped = false;
syncCard(f.id); syncCard(s.id);
g.phase = 'idle';
g.lastPlayerFace = me === 'player' ? f.face : g.lastPlayerFace;
const next = me === 'player' ? 'ta' : 'player';
setTurn(next);
if (next === 'ta') { hint(T('TA') + '的回合'); scheduleTa(); }
else hint('轮到你了');
}, fastMode() ? 120 : 760));
}
}
function setTurn(who) {
const g = game;
if (!g) return;
g.turn = who;
renderInfo();
}
function endGame() {
const g = game;
if (!g || g.phase === 'ended') return;
g.phase = 'ended';
stopTimers();
g.chemistry = Math.max(0, Math.min(100, Math.round(g.chemistry + 5)));   // 全部完成 +5
const firsts = readFirst();
const firstClear = firsts.indexOf(g.diff) < 0;
if (firstClear) { firsts.push(g.diff); writeFirst(firsts); }
const totalYuan = COIN_CLEAR + Math.round(g.coinFen / YUAN) + COIN_ALL + (firstClear ? COIN_FIRST : 0);
const memMult = (window.arcadeMult && window.arcadeMult('memory')) || 1;
const grantedYuan = Math.round(grantCoins(totalYuan * memMult) / YUAN);
let memDrop = null;
try {
if (window.arcadeMarkLuckyPlayed) window.arcadeMarkLuckyPlayed('memory');
if (window.arcadeTryDrop) memDrop = window.arcadeTryDrop('memory');
} catch (e) {}
const stats = readStats();
stats.clears = (stats.clears || 0) + 1;
stats.bestChem = Math.max(stats.bestChem || 0, g.chemistry);
writeStats(stats);
renderInfo();
if (overlayTitleEl) overlayTitleEl.textContent = '🎉 完成！';
if (overlayBodyEl) {
overlayBodyEl.innerHTML =
'<div class="pong-end-score">找到 ' + g.params.pairs + ' / ' + g.params.pairs + ' 对</div>' +
'<div class="pong-end-stat">你　配对 ' + g.myPairs + ' · 翻牌 ' + g.myFlips + ' 次</div>' +
'<div class="pong-end-stat">' + T('TA') + '　配对 ' + g.taPairs + ' · 翻牌 ' + g.taFlips + ' 次</div>' +
'<div class="memory-res-chem">💕 默契 ' + g.chemistry + '</div>' +
'<div class="memory-res-coin">获得心意币 +' + grantedYuan + (grantedYuan < totalYuan * memMult ? '（今日奖励已达上限 +' + COIN_DAILY_CAP + '）' : (firstClear ? '（首次通关' + g.params.label + '）' : '')) + '</div>' +
'<div class="pong-end-stat">累计完成 ' + stats.clears + ' 局 · 历史最佳默契 ' + stats.bestChem + '</div>' +
(memDrop ? '<div class="pong-end-stat">🎁 掉落限定摆件「' + memDrop.name + '」</div>' : '');
}
if (overlayBtnEl) overlayBtnEl.textContent = '再玩一局';
if (overlayBtn2El) { overlayBtn2El.textContent = '返回小游戏'; overlayBtn2El.hidden = false; }
if (overlayEl) overlayEl.hidden = false;
try {
if (window.chatAddSystem) {
window.chatAddSystem('记忆翻牌 · 你 ' + g.myPairs + ' 对 · ' + T('TA') + ' ' + g.taPairs + ' 对 · 默契 ' + g.chemistry, { special: 'memory' });
}
const pool = window.getInteractPool
? window.getInteractPool('游戏平局·回应', ['一起找完了。', '好默契呀。', '差不多嘛。', '再来一局？'])
: ['一起找完了。', '好默契呀。'];
const say = pool.length ? pool[Math.floor(Math.random() * pool.length)] : ''; // #1515 整组停用＝静默（记忆翻牌）
if (say) setTimeout(() => {
try { if (window.chatAddIn) window.chatAddIn(say, { silent: true }); } catch (e) {}
}, 800);
} catch (e) {}
}
function showStartOverlay() {
const d = curDiff();
if (overlayTitleEl) overlayTitleEl.textContent = '记忆翻牌';
if (overlayBodyEl) {
overlayBodyEl.innerHTML =
'<div class="pong-start-tip">和 ' + T('TA') + ' 一起，把藏起来的牌全部找出来</div>' +
'<div class="pong-start-ctrl">' + d.label + ' · ' + d.cols + '×' + d.rows + ' · ' + d.pairs + ' 对 · 轮流翻两张</div>' +
'<div class="pong-start-ctrl">配对成功再来一次 · 结束记默契与心意币</div>';
}
if (overlayBtnEl) overlayBtnEl.textContent = '开始';
if (overlayBtn2El) overlayBtn2El.hidden = true;
if (overlayEl) overlayEl.hidden = false;
}
function startGame(diff) {
stopTimers();
game = newGame(diff || ((diffSel && diffSel.value) || 'normal'));
buildBoard(game);
renderInfo();
if (overlayEl) overlayEl.hidden = true;
if (game.turn === 'player') hint('轮到你了 · 翻开两张牌');
else { hint(T('TA') + '先开始…'); scheduleTa(); }
}
function stopTimers() {
timers.forEach(t => clearTimeout(t));
timers = [];
}
function onCardClick(idx) {
const g = game;
if (!g || g.phase !== 'idle') return;
if (g.turn !== 'player') { hint(T('TA') + '翻牌中 · 等它翻完'); return; }
const card = g.cards[idx];
if (!card || card.matched || card.flipped) return;
flipCard(card);
sfxFlip();
if (!g.first) {
g.first = card;
hint('再翻一张');
} else {
g.second = card;
resolveTurn();
}
syncCard(idx);
renderInfo();
}
window.openMemoryPanel = function () {
try { if (isFs) toggleFs(); } catch (e) {}
if (!panel) return;
if (partnerNameEl) {
try {
const s = window.activeStore && window.activeStore();
partnerNameEl.textContent = (s && (s.get('lbl-partner') || s.get('cs-lbl-partner'))) || (window.taWord ? window.taWord() : 'TA');
} catch (e) { partnerNameEl.textContent = partnerName(); }
}
stopTimers();
game = null;
buildPreview();
if (turnEl) turnEl.textContent = '';
if (chemEl) chemEl.textContent = '💕 默契 —';
if (coinEl) coinEl.textContent = '心意币 +0';
hint('');
showStartOverlay();
panel.hidden = false;
};
window.closeMemoryPanel = function () {
stopTimers();
game = null;
if (panel) panel.hidden = true;
};
if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); window.closeMemoryPanel(); });
if (overlayBtnEl) overlayBtnEl.addEventListener('click', (e) => { e.stopPropagation(); startGame(); });
if (overlayBtn2El) overlayBtn2El.addEventListener('click', (e) => { e.stopPropagation(); window.closeMemoryPanel(); });
if (diffSel) {
diffSel.addEventListener('change', () => {
stopTimers();
game = null;
showStartOverlay();
buildPreview();
});
}
if (soundBtn) {
soundBtn.addEventListener('click', () => {
soundOn = !soundOn;
soundBtn.textContent = soundOn ? '🔊' : '🔇';
soundBtn.classList.toggle('pong-sound-off', !soundOn);
});
}
document.addEventListener('contact-switched', () => { try { window.closeMemoryPanel(); } catch (e) {} });
window.addEventListener('resize', () => { try { if (!panel.hidden) fitBoard(); } catch (e) {} });
if (panel) panel.addEventListener('pointerdown', function () {
try {
if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
if (audioCtx.state === 'suspended' && audioCtx.resume) audioCtx.resume().catch(function () {});
} catch (e) {}
}, { capture: true });
(function bindEntry() {
const btn = document.getElementById('more-memory');
if (!btn) return;
btn.addEventListener('click', (e) => {
e.stopPropagation();
const mp = document.getElementById('chat-more-panel');
if (mp) mp.hidden = true;
const hideIds = ['poke-card', 'emoji-panel', 'chat-search', 'chat-divine-panel', 'chat-decision-panel', 'chat-gdecision-panel', 'chat-rps-panel', 'chat-rp-panel', 'chat-call-panel', 'chat-snake-panel', 'chat-pong-panel', 'chat-brick-panel', 'chat-fish-panel', 'chat-c4-panel'];
hideIds.forEach((id) => { const el = document.getElementById(id); if (el) el.hidden = true; });
try { if (window.closeAvlib) window.closeAvlib(); } catch (err) {}
try { if (window.closePongPanel) window.closePongPanel(); } catch (err) {}
try { if (window.closeC4Panel) window.closeC4Panel(); } catch (err) {}
try { if (window.closeFishPanel) window.closeFishPanel(); } catch (err) {}
try { window.openMemoryPanel(); } catch (err) {
try { panel.hidden = false; } catch (e2) {}
try { console.error('[memory] open failed', err); } catch (e2) {}
}
});
try {
if (window.MutationObserver) {
const SIBLING_IDS = ['poke-card', 'emoji-panel', 'chat-search', 'chat-ask-panel', 'chat-divine-panel', 'chat-decision-panel', 'chat-gdecision-panel', 'chat-rps-panel', 'chat-rp-panel', 'chat-call-panel', 'chat-pong-panel', 'chat-snake-panel', 'chat-brick-panel', 'chat-fish-panel', 'chat-c4-panel', 'chat-more-panel'];
const mo = new MutationObserver(() => {
if (panel.hidden) return;
for (let i = 0; i < SIBLING_IDS.length; i++) {
const el = document.getElementById(SIBLING_IDS[i]);
if (el && !el.hidden) { window.closeMemoryPanel(); break; }
}
});
SIBLING_IDS.forEach((id) => { const el = document.getElementById(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ['hidden'] }); });
}
} catch (e) {}
})();
window.__mgmDebug = {
st: () => game,
fast: false
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("memory-game.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("memory-game.js"); try { console.error("[JS] memory-game.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[memory-game.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/gomoku.js ===== */
(function () { try {
(function () {
const panel = document.getElementById('chat-gomoku-panel');
if (!panel) return;
const boardEl = document.getElementById('gk-board');
const stageEl = document.getElementById('gk-stage');
const statusEl = document.getElementById('gk-status');
const overlayEl = document.getElementById('gk-overlay');
const ovTitleEl = document.getElementById('gk-ov-title');
const ovBodyEl = document.getElementById('gk-ov-body');
const startBtn = document.getElementById('gk-btn-start');
const endBtn = document.getElementById('gk-btn-end');
const soundBtn = document.getElementById('gk-sound');
const undoBtn = document.getElementById('gk-undo');
const closeBtn = document.getElementById('gk-close');
const fsBtn = document.getElementById('gk-fs');
const diffSel = document.getElementById('gk-diff');   // FIX 2026-09-16：头部难度下拉（对局中也可换），原只藏在结算/开始覆盖层的 pills 里
let isFs = false;
function toggleFs() {
isFs = !isFs;
panel.classList.toggle('game-fs', isFs);
if (fsBtn) fsBtn.textContent = isFs ? '⤢' : '⛶';
setTimeout(() => { try { if (typeof fitBoard === 'function') fitBoard(); } catch (e) {} }, 60);
}
if (fsBtn) fsBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleFs(); });
const partnerNameEl = document.getElementById('gk-partner-name');
const sideNameEl = document.getElementById('gk-side-name');
const N = 11;                       // 11×11 迷你盘
const THINK_MIN = 550, THINK_VAR = 700;
const DIFFS = {
casual: {
label: '休闲', tip: 'TA 让着你，轻松玩',
w: { normal: 0.35, serious: 0.05, sandbag: 0.35, blunder: 0.25 },
take: { serious: 0.7, normal: 0.4, sandbag: 0.2, blunder: 0.25 },
block: { serious: 0.6, normal: 0.4, sandbag: 0.15, blunder: 0.12 },
floor: 4
},
daily: {
label: '日常', tip: 'TA 像普通人，时好时坏',
w: { normal: 0.5, serious: 0.2, sandbag: 0.15, blunder: 0.15 },
take: { serious: 0.95, normal: 0.6, sandbag: 0.25, blunder: 0.3 },
block: { serious: 0.9, normal: 0.62, sandbag: 0.22, blunder: 0.18 },
floor: 3
},
serious: {
label: '认真', tip: 'TA 想赢，有挑战',
w: { normal: 0.35, serious: 0.55, sandbag: 0.05, blunder: 0.05 },
take: { serious: 0.98, normal: 0.8, sandbag: 0.4, blunder: 0.5 },
block: { serious: 0.96, normal: 0.82, sandbag: 0.4, blunder: 0.45 },
floor: 2
}
};
const DIFF_ORDER = ['casual', 'daily', 'serious'];
let selDiff = 'daily';
const THINK_LINES = ['TA正在想……', 'TA盯着棋盘看了一会儿', 'TA托着下巴琢磨'];
const T = window.taFit || function (x) { return x; };
function prefix() { return (window.activePrefix && window.activePrefix()) || 'xy-home-v2'; }
function fastMul() { return (window.__gkDebug && window.__gkDebug.fast) ? 0.05 : 1; }
function pick(arr) { return arr && arr.length ? arr[Math.floor(Math.random() * arr.length)] : null; }
let audioCtx = null, soundOn = true;
function beep(freq, dur, vol) {
if (!soundOn) return;
try {
if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
const play = () => {
try {
const o = audioCtx.createOscillator(), g = audioCtx.createGain();
o.frequency.value = freq; o.type = 'sine';
g.gain.value = vol || 0.16;
o.connect(g); g.connect(audioCtx.destination);
const t = audioCtx.currentTime;
g.gain.setValueAtTime(g.gain.value, t);
g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
o.start(t); o.stop(t + dur);
} catch (e) {}
};
if (audioCtx.state === 'running') { play(); return; }
const r = audioCtx.resume();
if (r && r.then) r.then(play).catch(() => play());
else play();
} catch (e) {}
}
const sfxDropYou = () => beep(340, 0.09, 0.18);
const sfxDropTa = () => beep(262, 0.09, 0.18);
const sfxBad = () => beep(180, 0.06, 0.12);
const sfxWin = () => { beep(660, 0.14, 0.2); setTimeout(() => beep(880, 0.2, 0.2), 130); };
const sfxLose = () => { beep(300, 0.14, 0.18); setTimeout(() => beep(220, 0.2, 0.18), 130); };
const sfxDraw = () => beep(440, 0.12, 0.16);
let st = null;
let thinkT = null;
let ovT = null;               // #341 胜利连线动画播完再弹结果浮层的定时器
let cellPx = 30;
function newState() {
return {
grid: [],                 // grid[r][c]：0 空 / 1 玩家(🔵黑) / 2 TA(⚪白)
turn: 1,
over: false,
started: false,
moves: 0,
winCells: null,
mode: 'normal',           // TA 本回合行为状态（每回合重抽）
lastPlayer: null,         // 玩家最后一手（失误状态贴着下）
lastTaPt: null,
missedBlocks: 0,          // 玩家成五点被无视的连续次数（底线计数）
undoUsed: false           // #301 悔棋每局 1 次
};
}
function newGrid() {
const g = [];
for (let r = 0; r < N; r++) { g.push(new Array(N).fill(0)); }
return g;
}
function statsKey() { return prefix() + ':gomoku-stats'; }
function loadStats() {
const d = { w: 0, l: 0, d: 0, nextFirst: 'you', lastDiff: 'daily' };
try {
const raw = localStorage.getItem(statsKey());
if (raw) { const v = JSON.parse(raw); if (v && typeof v === 'object') return Object.assign(d, v); }
} catch (e) {}
return d;
}
function saveStats(s) { try { localStorage.setItem(statsKey(), JSON.stringify(s)); } catch (e) {} }
function statsLine() {
const s = loadStats();
return '累计战绩 你 ' + s.w + '胜 · ' + T('TA') + ' ' + s.l + '胜 · ' + s.d + '平';
}
const DIRS = [[0, 1], [1, 0], [1, 1], [1, -1]];
function inBoard(r, c) { return r >= 0 && r < N && c >= 0 && c < N; }
function winLineAt(grid, r, c, side) {
for (let d = 0; d < DIRS.length; d++) {
const dr = DIRS[d][0], dc = DIRS[d][1];
const cells = [[r, c]];
for (let s = -1; s <= 1; s += 2) {
let rr = r + dr * s, cc = c + dc * s;
while (inBoard(rr, cc) && grid[rr][cc] === side) {
cells.push([rr, cc]);
rr += dr * s; cc += dc * s;
}
}
if (cells.length >= 5) return cells;
}
return null;
}
function isFull() { return st.moves >= N * N; }
function lineScore(grid, r, c, side) {
let score = 0;
for (let d = 0; d < DIRS.length; d++) {
const dr = DIRS[d][0], dc = DIRS[d][1];
let cnt = 1, open = 0;
let rr = r + dr, cc = c + dc;
while (inBoard(rr, cc) && grid[rr][cc] === side) { cnt++; rr += dr; cc += dc; }
if (inBoard(rr, cc) && grid[rr][cc] === 0) open++;
rr = r - dr; cc = c - dc;
while (inBoard(rr, cc) && grid[rr][cc] === side) { cnt++; rr -= dr; cc -= dc; }
if (inBoard(rr, cc) && grid[rr][cc] === 0) open++;
if (cnt >= 5) score += 100000;
else if (cnt === 4) score += open === 2 ? 50000 : (open === 1 ? 8000 : 0);
else if (cnt === 3) score += open === 2 ? 6000 : (open === 1 ? 500 : 0);
else if (cnt === 2) score += open === 2 ? 300 : (open === 1 ? 60 : 0);
else score += open === 2 ? 20 : 4;
}
return score;
}
function evalPt(grid, r, c) {
return lineScore(grid, r, c, 2) + lineScore(grid, r, c, 1) * 0.9;
}
function candidates(grid) {
const out = [];
let any = false;
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
if (grid[r][c] !== 0) { any = true; break; }
}
if (!any) return [[Math.floor(N / 2), Math.floor(N / 2)]];
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
if (grid[r][c] !== 0) continue;
let near = false;
for (let dr = -2; dr <= 2 && !near; dr++) for (let dc = -2; dc <= 2; dc++) {
const rr = r + dr, cc = c + dc;
if (inBoard(rr, cc) && grid[rr][cc] !== 0) { near = true; break; }
}
if (near) out.push([r, c]);
}
return out;
}
function fivePoints(grid, side, cands) {
const list = cands || candidates(grid);
return list.filter((p) => lineScore(grid, p[0], p[1], side) >= 100000);
}
function pickTaPt(mode) {
const grid = st.grid;
const cands = candidates(grid);
if (!cands.length) return null;
const myFive = fivePoints(grid, 2, cands);
const pFive = fivePoints(grid, 1, cands);
const take = DIFFS[selDiff].take, blk = DIFFS[selDiff].block;
let pt = null;
if (mode === 'serious') {
if (myFive.length && Math.random() < take.serious) pt = pick(myFive);
else if (pFive.length && Math.random() < blk.serious) pt = pick(pFive);
} else if (mode === 'normal') {
if (myFive.length && Math.random() < take.normal) pt = pick(myFive);
else if (pFive.length && Math.random() < blk.normal) pt = pick(pFive);
}
if (!pt && mode !== 'sandbag' && mode !== 'blunder') {
const scored = cands.map((p) => ({ p: p, s: evalPt(grid, p[0], p[1]) }));
scored.sort((a, b) => b.s - a.s);
if (mode === 'serious') {
let best = scored[0];
for (let i = 1; i < Math.min(3, scored.length); i++) {
if (scored[i].s > best.s * (0.95 + Math.random() * 0.1)) best = scored[i];
}
pt = best.p;
} else {
pt = pick(scored.slice(0, Math.min(3, scored.length)).map((x) => x.p));
}
}
if (!pt && mode === 'sandbag') {
let pool = cands.slice();
if (myFive.length && Math.random() < 0.8) pool = pool.filter((p) => myFive.indexOf(p) < 0);
if (pFive.length && Math.random() < 0.75) pool = pool.filter((p) => pFive.indexOf(p) < 0);
const scored = pool.map((p) => ({ p: p, s: evalPt(grid, p[0], p[1]) }));
scored.sort((a, b) => b.s - a.s);
pool = scored.slice(3).map((x) => x.p);
pt = pool.length ? pick(pool) : null;
}
if (!pt && mode === 'blunder') {
if (st.lastPlayer && Math.random() < 0.7) {
const near = [];
for (let dr = -2; dr <= 2; dr++) for (let dc = -2; dc <= 2; dc++) {
const rr = st.lastPlayer[0] + dr, cc = st.lastPlayer[1] + dc;
if (inBoard(rr, cc) && grid[rr][cc] === 0) near.push([rr, cc]);
}
if (near.length) pt = pick(near);
}
}
if (!pt) pt = pick(cands);
return pt;
}
function applyFloor(pt) {
const cands = candidates(st.grid);
const pFive = fivePoints(st.grid, 1, cands);
const myFive = fivePoints(st.grid, 2, cands);
const isBlock = pFive.some((p) => p[0] === pt[0] && p[1] === pt[1]);
const isWin = myFive.some((p) => p[0] === pt[0] && p[1] === pt[1]);
if (!isBlock && !isWin && pFive.length) {
st.missedBlocks++;
if (st.missedBlocks > DIFFS[selDiff].floor) return pick(pFive);
}
if (isBlock) st.missedBlocks = 0;
return pt;
}
function rollMode() {
const w = DIFFS[selDiff].w;
const r = Math.random();
if (r < w.normal) return 'normal';
if (r < w.normal + w.serious) return 'serious';
if (r < w.normal + w.serious + w.sandbag) return 'sandbag';
return 'blunder';
}
function buildBoard() {
boardEl.innerHTML = '';
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
const cell = document.createElement('div');
cell.className = 'gk-cell';
cell.setAttribute('data-r', String(r));
cell.setAttribute('data-c', String(c));
boardEl.appendChild(cell);
}
}
function fitBoard() {
if (!stageEl || panel.hidden) return;
const w = stageEl.clientWidth;
if (!w) return;
cellPx = Math.max(24, Math.min(40, Math.floor(w / N)));
boardEl.style.width = (cellPx * N) + 'px';
boardEl.style.height = (cellPx * N) + 'px';
const cells = boardEl.querySelectorAll('.gk-cell');
for (let i = 0; i < cells.length; i++) { cells[i].style.width = cellPx + 'px'; cells[i].style.height = cellPx + 'px'; }
}
function cellAt(r, c) {
const i = r * N + c;
return boardEl.children[i] || null;
}
function drawStone(r, c, side) {
const cell = cellAt(r, c);
if (!cell) return;
cell.querySelectorAll('.gk-stone.gk-vanish').forEach((s) => s.remove());
const s = document.createElement('span');
s.className = 'gk-stone ' + (side === 1 ? 'gk-you' : 'gk-ta') + ' gk-drop';
cell.appendChild(s);
}
function markLast(r, c) {
boardEl.querySelectorAll('.gk-last').forEach((el) => el.classList.remove('gk-last'));
const cell = cellAt(r, c);
if (cell) { const s = cell.querySelector('.gk-stone'); if (s) s.classList.add('gk-last'); }
}
function highlightWin(cells) {
st.winCells = cells;
cells.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
for (let i = 0; i < cells.length; i++) {
const cell = cellAt(cells[i][0], cells[i][1]);
if (cell) {
const s = cell.querySelector('.gk-stone');
if (s) { s.classList.add('gk-win'); s.style.setProperty('--gk-win-i', String(i)); }
}
}
boardEl.classList.add('gk-dim');
}
function setStatus(html) { if (statusEl) statusEl.innerHTML = html; }
let bubbleT = null;
function taSay(text) {
if (!stageEl) return;
try {
let b = stageEl.querySelector('.tg-bubble');
if (!b) { b = document.createElement('div'); b.className = 'tg-bubble'; stageEl.appendChild(b); }
b.textContent = text;
b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
clearTimeout(bubbleT);
bubbleT = setTimeout(() => { try { b.classList.remove('show'); } catch (e) {} }, 1600);
} catch (e) {}
}
function dot(side) { return '<i class="c4-dot ' + (side === 1 ? 'c4-dot-you' : 'c4-dot-ta') + '"></i>'; }
function showTurnStatus() {
if (!statusEl || !st || st.over) return;
setStatus(st.turn === 1 ? dot(1) + '你的回合' : T('TA') + '正在想……');
}
function clearBoardDom() {
boardEl.querySelectorAll('.gk-stone').forEach((s) => s.remove());
boardEl.classList.remove('gk-dim');
boardEl.querySelectorAll('.gk-win').forEach((el) => el.classList.remove('gk-win'));
boardEl.querySelectorAll('.gk-last').forEach((el) => el.classList.remove('gk-last'));
}
function newGame() {
clearTimeout(thinkT); thinkT = null;
clearTimeout(ovT);
st = newState();
st.grid = newGrid();
st.started = true;
clearBoardDom();
hideOverlay();
if (undoBtn) undoBtn.classList.remove('gk-undo-used');
const s = loadStats();
st.turn = s.nextFirst === 'ta' ? 2 : 1;
setStatus(st.turn === 1 ? dot(1) + '你的回合，点棋盘落子' : T('TA') + '先手');
if (st.turn === 2) scheduleTaMove(Math.max(THINK_MIN, 700));
}
function scheduleTaMove(delay) {
clearTimeout(thinkT);
const line = THINK_LINES[Math.floor(Math.random() * THINK_LINES.length)];
setStatus(T(line));
thinkT = setTimeout(taMove, Math.round(delay * fastMul()));
}
function taMove() {
if (!st || st.over || st.turn !== 2) return;
st.mode = rollMode();
const picked = pickTaPt(st.mode);
if (!picked) { endGame(0); return; }
const pt = applyFloor(picked);
const forced = pt[0] !== picked[0] || pt[1] !== picked[1];
st.grid[pt[0]][pt[1]] = 2;
st.moves++;
st.lastTaPt = pt;
sfxDropTa();
drawStone(pt[0], pt[1], 2);
markLast(pt[0], pt[1]);
if (forced) taSay(pick(['这手我不能装没看见～', '堵你！别想连五']));
const line = winLineAt(st.grid, pt[0], pt[1], 2);
if (line) { highlightWin(line); endGame(2); return; }
if (isFull()) { endGame(0); return; }
st.turn = 1;
showTurnStatus();
}
function playerDrop(r, c) {
if (!st || !st.started || st.over || st.turn !== 1) return;
if (st.grid[r][c] !== 0) { sfxBad(); return; }
st.grid[r][c] = 1;
st.moves++;
st.lastPlayer = [r, c];
sfxDropYou();
drawStone(r, c, 1);
markLast(r, c);
const line = winLineAt(st.grid, r, c, 1);
if (line) { highlightWin(line); endGame(1); return; }
if (isFull()) { endGame(0); return; }
st.turn = 2;
scheduleTaMove(THINK_MIN + Math.random() * THINK_VAR);
}
function undoMove() {
if (!st || !st.started || st.over || st.turn !== 1 || st.undoUsed) return;
if (!st.lastPlayer || !st.lastTaPt) return;
clearTimeout(thinkT); thinkT = null;
[st.lastTaPt, st.lastPlayer].forEach((p) => {
st.grid[p[0]][p[1]] = 0;
st.moves = Math.max(0, st.moves - 1);
const cell = cellAt(p[0], p[1]);
if (cell) {
const s = cell.querySelector('.gk-stone');
if (s) {
s.classList.add('gk-vanish');
setTimeout(() => { try { if (s.parentNode) s.parentNode.removeChild(s); } catch (e) {} }, Math.round(190 * fastMul()) + 30);
}
}
});
st.lastTaPt = null; st.lastPlayer = null; st.winCells = null;
st.undoUsed = true;
if (undoBtn) undoBtn.classList.add('gk-undo-used');
beep(440, 0.08, 0.14);
boardEl.querySelectorAll('.gk-last').forEach((el) => el.classList.remove('gk-last'));
setStatus(dot(1) + '已悔棋（每局 1 次），重新想');
}
function endGame(winner) {
st.over = true;
clearTimeout(thinkT); thinkT = null;
const s = loadStats();
if (winner === 1) { s.w++; s.nextFirst = 'ta'; }
else if (winner === 2) { s.l++; s.nextFirst = 'you'; }
else { s.d++; s.nextFirst = Math.random() < 0.5 ? 'you' : 'ta'; }
saveStats(s);
if (winner === 1) sfxWin(); else if (winner === 2) sfxLose(); else sfxDraw();
if (winner === 1) taSay(pick(['让你赢啦…', '下次没这么容易！']));
else if (winner === 2) taSay(pick(['五连，赢啦！', '承让承让～']));
var coinLine = '';
var dropLine = '';
var dropStat = '';   // #891：dropLine 是浮层用的 HTML，聊天卡片要纯文本版
try {
var COIN_CAP = 10400;
var dg = new Date();
var day = dg.getFullYear() + '-' + (dg.getMonth() + 1) + '-' + dg.getDate();
var ck = prefix() + ':ml2_coin_gomoku_' + day;
var cur = Number(localStorage.getItem(ck)) || 0;
if (cur < COIN_CAP) {
var mult = (typeof window.arcadeMult === 'function') ? window.arcadeMult('gomoku') : 1;
var winFen = Math.round((Math.random() < 0.2 ? 5200 : 1314) * mult);
var real = Math.min(winner === 0 ? Math.round(520 * mult) : winFen, COIN_CAP - cur);
try { localStorage.setItem(ck, String(cur + real)); } catch (e2) {}
if (real > 0 && typeof window.giftWalletChange === 'function') {
if (window.giftWalletChange(real, real, '五子棋')) {
if (typeof window.arcadeMarkLuckyPlayed === 'function') window.arcadeMarkLuckyPlayed('gomoku');
coinLine = '🪙 双方心意币各 +¥' + (real / 100).toFixed(2) + (mult > 1 ? '（🍀 幸运 ×2）' : '');
}
}
}
} catch (e) {}
if (winner === 1 && typeof window.arcadeTryDrop === 'function') {
try {
var dr = window.arcadeTryDrop('gomoku');
if (dr) { dropLine = '<div class="pong-end-stat">🌠 掉落限定摆件「' + dr.ico + ' ' + dr.name + '」！游乐室图鉴 +1</div>'; dropStat = '🌠 掉落限定摆件「' + dr.ico + ' ' + dr.name + '」'; taSay('哇，掉了「' + dr.name + '」！'); }
} catch (e) {}
}
const title = winner === 1 ? '🏆 你赢了！' : winner === 2 ? T('TA') + '赢了' : '平局';
const body =
'<div class="pong-end-stat">本局共 ' + st.moves + ' 手</div>' +
'<div class="pong-end-stat">' + statsLine() + '</div>' +
'<div class="pong-end-stat">下一局 ' + (s.nextFirst === 'you' ? '你' : T('TA')) + '先手</div>' +
(coinLine ? '<div class="pong-end-stat">' + coinLine + '</div>' : '') +
dropLine +
pillsHtml() +
'<div class="ms-cur" id="gk-cur">' + diffHint() + '</div>';
const showResult = () => {
showOverlay(title, body, '再来一局');
if (startBtn) startBtn.textContent = '再来一局';
if (endBtn) endBtn.hidden = false;
};
clearTimeout(ovT);
if (st.winCells && st.winCells.length) ovT = setTimeout(showResult, Math.round(1000 * fastMul()));
else showResult();
setStatus(winner === 1 ? '🎉 你赢了！' : winner === 2 ? T('TA') + '赢了这一局' : '棋盘下满了，平局');
try {
const resTxt = winner === 1 ? '你赢' : winner === 2 ? T('TA') + '赢' : '平局';
const gStats = ['本局共 ' + st.moves + ' 手', '累计战绩 你 ' + s.w + '胜 · {ta} ' + s.l + '胜 · ' + s.d + '平',
'下一局 ' + (s.nextFirst === 'you' ? '你' : '{ta}') + '先手'].concat(coinLine ? [coinLine] : []).concat(dropStat ? [dropStat] : []);
const gPayload = {
name: '五子棋',
outcome: winner === 1 ? 'win' : winner === 2 ? 'lose' : 'draw',
result: winner === 1 ? '你赢了！' : winner === 2 ? '{ta}赢了' : '平局',
stats: gStats
};
if (window.chatAddSystem) window.chatAddSystem(T('五子棋') + ' · ' + resTxt, { special: 'gomoku', game: gPayload });
const grp = winner === 1 ? '游戏失败·回应' : winner === 2 ? '游戏胜利·回应' : '游戏平局·回应';
const fb = winner === 1 ? ['让你赢啦，再来？'] : winner === 2 ? ['五连！我赢啦'] : ['平局，再来一局？'];
const pool = window.getInteractPool ? window.getInteractPool(grp, fb) : fb;
const say = pool.length ? pool[Math.floor(Math.random() * pool.length)] : ''; // #1515 整组停用＝静默（五子棋）
const cidAtEnd = prefix();
if (say) setTimeout(() => {
if (prefix() !== cidAtEnd) return;
try { if (window.chatAddIn) window.chatAddIn(say, { silent: true }); } catch (e) {}
}, 800);
} catch (e) {}
}
function showOverlay(title, body, btnText) {
if (!overlayEl) return;
if (ovTitleEl) ovTitleEl.innerHTML = title || '';
if (ovBodyEl) ovBodyEl.innerHTML = body || '';
if (startBtn && btnText) startBtn.textContent = btnText;
overlayEl.hidden = false;
}
function showStartOverlay() {
const s = loadStats();
showOverlay('五子棋',
pillsHtml() +
'<div class="ms-cur" id="gk-cur">' + diffHint() + '</div>' +
'<div class="c4-start-tip">你执 🔵黑 · ' + T('TA') + '执 ⚪白<br>轮流落子，先连成五子的一方获胜</div>' +
'<div class="c4-start-note">🎲 ' + T('TA') + '每回合状态随机——认真/正常/放水/失误</div>' +
(s.w + s.l + s.d > 0 ? '<div class="pong-end-stat">' + statsLine() + '</div>' : ''),
s.w + s.l + s.d > 0 ? '再来一局' : '开始对局');
if (endBtn) endBtn.hidden = true;
}
function pillsHtml() {
return '<div class="ms-diffs">' + DIFF_ORDER.map((k) => {
const d = DIFFS[k];
return '<button class="ms-diff' + (k === selDiff ? ' on' : '') + '" data-diff="' + k + '" type="button" title="' + d.tip + '">' + d.label + '</button>';
}).join('') + '</div>';
}
function diffHint() { return '当前：' + DIFFS[selDiff].label + ' · ' + DIFFS[selDiff].tip; }
function hideOverlay() { if (overlayEl) overlayEl.hidden = true; if (endBtn) endBtn.hidden = true; }
buildBoard();   // 棋盘 DOM 只建一次（newGame 只清棋子不动结构）
boardEl.addEventListener('click', (e) => {
e.stopPropagation();
const cell = e.target.closest('.gk-cell');
if (!cell) return;
playerDrop(parseInt(cell.getAttribute('data-r'), 10) || 0, parseInt(cell.getAttribute('data-c'), 10) || 0);
});
if (startBtn) startBtn.addEventListener('click', (e) => { e.stopPropagation(); newGame(); });
if (undoBtn) undoBtn.addEventListener('click', (e) => { e.stopPropagation(); undoMove(); });
if (endBtn) endBtn.addEventListener('click', (e) => { e.stopPropagation(); closePanel(); });
if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closePanel(); });
if (ovBodyEl) ovBodyEl.addEventListener('click', (e) => {
const pill = e.target.closest('.ms-diff');
if (!pill) return;
e.stopPropagation();
const k = pill.getAttribute('data-diff');
if (!DIFFS[k]) return;
selDiff = k;
const stat = loadStats();
stat.lastDiff = k;
saveStats(stat);
const pills = ovBodyEl.querySelectorAll('.ms-diff');
pills.forEach((p) => { p.classList.toggle('on', p.getAttribute('data-diff') === k); });
const curEl = document.getElementById('gk-cur');
if (curEl) curEl.textContent = diffHint();
else { const c2 = ovBodyEl.querySelector('.ms-cur'); if (c2) c2.textContent = diffHint(); }
});
if (soundBtn) soundBtn.addEventListener('click', (e) => {
e.stopPropagation();
soundOn = !soundOn;
soundBtn.textContent = soundOn ? '🔊' : '🔇';
soundBtn.classList.toggle('pong-sound-off', !soundOn);
});
if (diffSel) diffSel.addEventListener('change', () => {
if (!DIFFS[diffSel.value]) return;
selDiff = diffSel.value;
const stat = loadStats();
stat.lastDiff = selDiff;
saveStats(stat);
const curEl = document.getElementById('gk-cur');
if (curEl) curEl.textContent = diffHint();
});
function setNames() {
let name = T('TA');
try {
const s = window.activeStore && window.activeStore();
name = (s && (s.get('lbl-partner') || s.get('cs-lbl-partner'))) || name;
} catch (e) {}
if (partnerNameEl) partnerNameEl.textContent = name;
if (sideNameEl) sideNameEl.textContent = name;
}
window.openGomokuPanel = function () {
try { if (isFs) toggleFs(); } catch (e) {}
if (!boardEl.children.length) { try { buildBoard(); } catch (e) {} }
panel.hidden = false;
try { const s = loadStats(); if (DIFFS[s.lastDiff]) selDiff = s.lastDiff; } catch (e) {}
try { if (diffSel && DIFFS[selDiff]) diffSel.value = selDiff; } catch (e) {}
try { setNames(); } catch (e) {}
try { fitBoard(); } catch (e) {}
if (st && st.started && !st.over) {
if (st.turn === 2 && !thinkT) scheduleTaMove(THINK_MIN + Math.random() * THINK_VAR);
else if (st.turn === 1) showTurnStatus();
return;
}
showStartOverlay();
setStatus('点击「开始对局」');
};
function closePanel() {
clearTimeout(thinkT); thinkT = null;
clearTimeout(ovT);
if (panel) panel.hidden = true;
}
window.closeGomokuPanel = closePanel;
document.addEventListener('contact-switched', () => { try { closePanel(); st = null; /* #548t */ } catch (e) {} });
window.addEventListener('resize', () => { if (!panel.hidden) fitBoard(); });
(function bindEntry() {
const btn = document.getElementById('more-gomoku');
if (!btn) return;
btn.addEventListener('click', (e) => {
e.stopPropagation();
const mp = document.getElementById('chat-more-panel');
if (mp) mp.hidden = true;
hideSiblingPanels(['chat-gomoku-panel']);
try { if (window.closeAvlib) window.closeAvlib(); } catch (err) {}
try { if (window.closePongPanel) window.closePongPanel(); } catch (err) {}
try { openGomokuPanel(); } catch (err) {
try { panel.hidden = false; showStartOverlay(); setStatus('点击「开始对局」'); } catch (e2) {}
try { console.error('[gomoku] open failed', err); } catch (e2) {}
}
});
try {
if (window.MutationObserver) {
const SIBLING_IDS = siblingIds('chat-gomoku-panel');
const mo = new MutationObserver(() => {
if (panel.hidden) return;
for (let i = 0; i < SIBLING_IDS.length; i++) {
const el = document.getElementById(SIBLING_IDS[i]);
if (el && !el.hidden && el.getClientRects().length > 0) { closePanel(); break; }
}
});
SIBLING_IDS.forEach((id) => { const el = document.getElementById(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ['hidden'] }); });
}
} catch (e) {}
})();
function siblingIds(self) {
return ['poke-card', 'emoji-panel', 'chat-search', 'chat-ask-panel', 'chat-divine-panel', 'chat-decision-panel', 'chat-gdecision-panel', 'chat-rps-panel', 'chat-rp-panel', 'chat-call-panel', 'chat-pong-panel', 'chat-snake-panel', 'chat-brick-panel', 'chat-c4-panel', 'chat-ms-panel', 'chat-fish-panel', 'chat-memory-panel', 'chat-gift-panel', 'chat-gomoku-panel', 'chat-linkup-panel', 'chat-match3-panel', 'chat-auction-panel', 'chat-arcade-panel', 'chat-more-panel'].filter((id) => id !== self);
}
function hideSiblingPanels(self) {
siblingIds(self[0]).forEach((id) => { const el = document.getElementById(id); if (el) el.hidden = true; });
}
window.__gkDebug = {
st: () => st,
newGame: newGame,
winLineAt: winLineAt,
lineScore: lineScore,
evalPt: evalPt,
candidates: candidates,
fivePoints: fivePoints,
rollMode: rollMode,
pick: pickTaPt,                        // 纯函数：按 st.grid 选点（不改棋盘/计数）
floor: applyFloor,                     // 底线应用（会更新 missedBlocks）
fast: false
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("gomoku.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("gomoku.js"); try { console.error("[JS] gomoku.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[gomoku.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/linkup.js ===== */
(function () { try {
(function () {
const panel = document.getElementById('chat-linkup-panel');
if (!panel) return;
const boardEl = document.getElementById('lk-board');
const stageEl = document.getElementById('lk-stage');
const statusEl = document.getElementById('lk-status');
const infoEl = document.getElementById('lk-info');
const overlayEl = document.getElementById('lk-overlay');
const ovTitleEl = document.getElementById('lk-ov-title');
const ovBodyEl = document.getElementById('lk-ov-body');
const startBtn = document.getElementById('lk-btn-start');
const endBtn = document.getElementById('lk-btn-end');
const hintBtn = document.getElementById('lk-hint');
const shufBtn = document.getElementById('lk-shuffle');
const soundBtn = document.getElementById('lk-sound');
const closeBtn = document.getElementById('lk-close');
const fsBtn = document.getElementById('lk-fs');
let isFs = false;
function toggleFs() {
isFs = !isFs;
panel.classList.toggle('game-fs', isFs);
if (fsBtn) fsBtn.textContent = isFs ? '⤢' : '⛶';
setTimeout(() => { try { if (typeof fitBoard === 'function') fitBoard(); } catch (e) {} }, 60);
}
if (fsBtn) fsBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleFs(); });
const diffSel = document.getElementById('lk-diff');
const partnerNameEl = document.getElementById('lk-partner-name');
const DIFFS = {
casual: { rows: 5, cols: 6, kinds: 10, pairPerKind: 3, label: '🌱 休闲 6×5', coin: 520 },
normal: { rows: 6, cols: 8, kinds: 12, pairPerKind: 2, label: '🌙 普通 8×6', coin: 1314 },
hard:   { rows: 6, cols: 10, kinds: 15, pairPerKind: 2, label: '⭐ 挑战 10×6', coin: 5200 },
king:   { rows: 7, cols: 12, kinds: 21, pairPerKind: 2, label: '👑 王者 12×7', coin: 13140 },
legend: { rows: 8, cols: 12, kinds: 24, pairPerKind: 2, label: '🏆 传奇 12×8', coin: 33440 },
epic:   { rows: 9, cols: 12, kinds: 27, pairPerKind: 2, label: '🌋 史诗 12×9', coin: 52000 }
};
function syncDiffSel() {
if (!diffSel) return;
const want = String(diffSel.value || 'normal');
diffSel.innerHTML = '';
for (const k in DIFFS) {
const o = document.createElement('option');
o.value = k; o.textContent = DIFFS[k].label;
if (k === want) o.selected = true;
diffSel.appendChild(o);
}
if (!DIFFS[want]) diffSel.value = 'normal';
}
const THEMES = {
fruit:   { ico: '🍎', name: '水果', kinds: ['🍎', '🍐', '🍇', '🍒', '🍓', '🍑', '🍍', '🥝', '🍉', '🍌', '🧁', '🍰', '🍀', '🌈', '🐬', '🥑', '🍋', '🥭', '🫐', '🥥', '🌰', '🫒', '🎃', '🌻', '🥕', '🌶️', '🍄'] },
dessert: { ico: '🧁', name: '甜品', kinds: ['🍰', '🧁', '🍩', '🍪', '🍫', '🍬', '🍭', '🍮', '🍦', '🧇', '🥞', '🍓', '🍯', '🫖', '☕', '🧋', '🥐', '🥨', '🥯', '🧈', '🍞', '🍥', '🍡', '🥮', '🍹', '🥤', '🍧'] },
ocean:   { ico: '🌊', name: '海洋', kinds: ['🐬', '🐟', '🐠', '🦈', '🐙', '🦀', '🐡', '🦐', '🐳', '🐚', '🌊', '⛵', '🪸', '⭐', '🫧', '🦞', '🦑', '🦦', '🦭', '🐢', '⚓', '🎣', '🚤', '💧', '🧜', '🐋', '🦩'] },
animal:  { ico: '🦊', name: '动物', kinds: ['🐰', '🐱', '🐶', '🐭', '🐹', '🐻', '🐼', '🐨', '🦁', '🐮', '🐷', '🐸', '🐵', '🦊', '🐔', '🦆', '🦉', '🐧', '🦄', '🐝', '🦋', '🐞', '🐌', '🐢', '🐬', '🦜', '🐾'] },
bloom:   { ico: '🌷', name: '繁花', kinds: ['🌸', '🌹', '🌷', '🌻', '🌺', '💐', '🌼', '🌿', '🍀', '🌱', '🌵', '🎋', '🍁', '🍂', '🍃', '🌾', '🪷', '🪻', '🌴', '🌳', '🌲', '🍄', '🌰', '🥀', '🏵️', '💮', '🎄'] }
};
const THEME_ORDER = Object.keys(THEMES);
syncDiffSel();
let themeKey = 'fruit';
function themeKinds() { return (THEMES[themeKey] || THEMES.fruit).kinds; }
function themeBtn() { return document.getElementById('lk-theme'); }
const THINK_LINES = ['TA正在找能连的……', 'TA扫视着棋盘', 'TA歪头想了想'];
const TURN_MIN = 900, TURN_VAR = 800;
const T = window.taFit || function (x) { return x; };
function prefix() { return (window.activePrefix && window.activePrefix()) || 'xy-home-v2'; }
function fastMul() { return (window.__lkDebug && window.__lkDebug.fast) ? 0.05 : 1; }
function pick(arr) { return arr && arr.length ? arr[Math.floor(Math.random() * arr.length)] : null; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
let audioCtx = null, soundOn = true;
function beep(freq, dur, vol) {
if (!soundOn) return;
try {
if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
if (audioCtx.state === 'suspended' && audioCtx.resume) { const r = audioCtx.resume(); if (r && r.catch) r.catch(function () {}); }
const o = audioCtx.createOscillator(), g = audioCtx.createGain();
o.frequency.value = freq; o.type = 'sine';
g.gain.value = vol || 0.16;
o.connect(g); g.connect(audioCtx.destination);
const t = audioCtx.currentTime;
g.gain.setValueAtTime(g.gain.value, t);
g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
o.start(t); o.stop(t + dur);
} catch (e) {}
}
const sfxPick = () => beep(500, 0.06, 0.14);
const sfxMatch = () => { beep(620, 0.08, 0.16); setTimeout(() => beep(830, 0.1, 0.16), 70); };
const sfxBad = () => beep(180, 0.07, 0.12);
const sfxWin = () => { beep(660, 0.14, 0.2); setTimeout(() => beep(880, 0.2, 0.2), 130); };
let st = null;
let thinkT = null;
let hintClearT = null;      // FIX 2026-09-16：提示高亮自动清除定时器
let narrowTipShown = false; // FIX 2026-09-16：窄屏格宽跌破可读下限的一次性提示
function newState(diff) {
const d = DIFFS[diff];
return {
diff: diff,
rows: d.rows, cols: d.cols,
grid: [],                // grid[r][c] = 种类下标或 -1（已消除）
turn: 1,                 // 1 玩家 / 2 TA
over: false,
lock: false,             // #341 动画链进行中，锁输入
started: false,
sel: null,               // 玩家当前选中 [r,c]
remaining: 0,
totalPairs: 0,
myPairs: 0, taPairs: 0, misPicks: 0,
hints: 3, shuffles: 2,
seen: [],                // TA 的「记忆」：近期被翻看过的位置（滚动上限）
mode: 'smart',
combo: 0, maxCombo: 0    // #301 连击：连续配对次数（点错/提示断连）
};
}
function statsKey() { return prefix() + ':linkup-stats'; }
function loadStats() {
const d = { clears: 0, bestChem: 0, lastDiff: 'normal' };
try {
const raw = localStorage.getItem(statsKey());
if (raw) { const v = JSON.parse(raw); if (v && typeof v === 'object') return Object.assign(d, v); }
} catch (e) {}
return d;
}
function saveStats(s) { try { localStorage.setItem(statsKey(), JSON.stringify(s)); } catch (e) {} }
function at(st2, r, c) {
if (r < 0 || r >= st2.rows || c < 0 || c >= st2.cols) return -1;   // 棋盘外=空
return st2.grid[r][c];
}
function empty(st2, r, c) { return at(st2, r, c) === -1; }
function lineClear(st2, r1, c1, r2, c2) {
if (r1 === r2) {
const lo = Math.min(c1, c2), hi = Math.max(c1, c2);
for (let c = lo + 1; c < hi; c++) { if (!empty(st2, r1, c)) return false; }
return true;
}
if (c1 === c2) {
const lo = Math.min(r1, r2), hi = Math.max(r1, r2);
for (let r = lo + 1; r < hi; r++) { if (!empty(st2, r, c1)) return false; }
return true;
}
return false;
}
function findPath(st2, a, b) {
const va = at(st2, a[0], a[1]), vb = at(st2, b[0], b[1]);
if (va < 0 || vb < 0 || va !== vb) return null;
if (a[0] === b[0] && a[1] === b[1]) return null;
if ((a[0] === b[0] || a[1] === b[1]) && lineClear(st2, a[0], a[1], b[0], b[1])) return [a.slice(), b.slice()];
const c1 = [a[0], b[1]], c2 = [b[0], a[1]];
if (empty(st2, c1[0], c1[1]) && lineClear(st2, a[0], a[1], c1[0], c1[1]) && lineClear(st2, c1[0], c1[1], b[0], b[1])) return [a.slice(), c1.slice(), b.slice()];
if (empty(st2, c2[0], c2[1]) && lineClear(st2, a[0], a[1], c2[0], c2[1]) && lineClear(st2, c2[0], c2[1], b[0], b[1])) return [a.slice(), c2.slice(), b.slice()];
for (let x = -1; x <= st2.cols; x++) {
if (empty(st2, a[0], x) && empty(st2, b[0], x) &&
lineClear(st2, a[0], a[1], a[0], x) && lineClear(st2, a[0], x, b[0], x) && lineClear(st2, b[0], x, b[0], b[1])) return [a.slice(), [a[0], x], [b[0], x], b.slice()];
}
for (let y = -1; y <= st2.rows; y++) {
if (empty(st2, y, a[1]) && empty(st2, y, b[1]) &&
lineClear(st2, a[0], a[1], y, a[1]) && lineClear(st2, y, a[1], y, b[1]) && lineClear(st2, y, b[1], b[0], b[1])) return [a.slice(), [y, a[1]], [y, b[1]], b.slice()];
}
return null;
}
function connected(st2, a, b) { return !!findPath(st2, a, b); }
function allPairs(st2) {
const cells = [];
for (let r = 0; r < st2.rows; r++) for (let c = 0; c < st2.cols; c++) {
if (st2.grid[r][c] >= 0) cells.push([r, c]);
}
const out = [];
for (let i = 0; i < cells.length; i++) for (let j = i + 1; j < cells.length; j++) {
if (st2.grid[cells[i][0]][cells[i][1]] !== st2.grid[cells[j][0]][cells[j][1]]) continue;
if (connected(st2, cells[i], cells[j])) out.push([cells[i], cells[j]]);
}
return out;
}
function dealGrid(d) {
const kinds = [];
for (let k = 0; k < d.kinds; k++) {
for (let p = 0; p < d.pairPerKind * 2; p++) kinds.push(k);
}
const total = d.rows * d.cols;
while (kinds.length < total) kinds.push(kinds.length % d.kinds);   // 兜底（配置不齐时）
kinds.length = total;
let grid;
do {
shuffle(kinds);
grid = [];
for (let r = 0; r < d.rows; r++) grid.push(kinds.slice(r * d.cols, (r + 1) * d.cols));
} while (allPairs({ rows: d.rows, cols: d.cols, grid: grid }).length === 0);
return grid;
}
function reshuffle() {
const cells = [];
const kinds = [];
for (let r = 0; r < st.rows; r++) for (let c = 0; c < st.cols; c++) {
if (st.grid[r][c] >= 0) { cells.push([r, c]); kinds.push(st.grid[r][c]); }
}
let ok = false;
for (let tries = 0; tries < 80; tries++) {
shuffle(kinds);
for (let i = 0; i < cells.length; i++) st.grid[cells[i][0]][cells[i][1]] = kinds[i];
if (allPairs(st).length > 0) { ok = true; break; }
}
if (!ok) { renderBoard(); return false; }
const s = st;
s.lock = true;
const alive = cells.map((p) => tileAt(p[0], p[1])).filter(Boolean);
alive.forEach((el) => { el.classList.remove('lk-shufin'); el.classList.add('lk-shufout'); });
setTimeout(() => {
if (s !== st) return;
renderBoard();
const ts = boardEl.querySelectorAll('.lk-tile');
for (let i = 0; i < ts.length; i++) {
if (ts[i].classList.contains('lk-gone')) continue;
ts[i].classList.remove('lk-shufout'); ts[i].classList.add('lk-shufin');
}
setTimeout(() => {
if (s !== st) return;
const ts2 = boardEl.querySelectorAll('.lk-tile');
for (let i = 0; i < ts2.length; i++) ts2[i].classList.remove('lk-shufin');
s.lock = false;
}, Math.round(220 * fastMul()));
}, Math.round(180 * fastMul()));
return true;
}
function buildBoard() {
boardEl.innerHTML = '';
boardEl.style.gridTemplateColumns = 'repeat(' + st.cols + ',1fr)';
for (let r = 0; r < st.rows; r++) for (let c = 0; c < st.cols; c++) {
const cell = document.createElement('div');
cell.className = 'lk-tile';
cell.setAttribute('data-r', String(r));
cell.setAttribute('data-c', String(c));
boardEl.appendChild(cell);
}
}
function fitBoard() {
if (!stageEl || panel.hidden || !st) return;
const w = stageEl.clientWidth;
if (!w) return;
const GAP = 3;
const byW = Math.floor((w - (st.cols - 1) * GAP) / st.cols);
const floor24 = Math.min(24, byW);
let cellPx = Math.max(floor24, Math.min(46, byW));
if (panel.classList.contains('game-fs')) {
const h = stageEl.clientHeight;
cellPx = Math.max(floor24, Math.min(72, byW, h ? Math.floor((h - (st.rows - 1) * GAP) / st.rows) : byW));
}
if (byW < 24 && st && st.started && !st.over && !narrowTipShown) {
narrowTipShown = true;
taSay('屏幕偏窄图案较小，可在头部换低难度');
}
boardEl.style.width = (cellPx * st.cols + (st.cols - 1) * GAP) + 'px';
const tiles = boardEl.querySelectorAll('.lk-tile');
for (let i = 0; i < tiles.length; i++) { tiles[i].style.width = cellPx + 'px'; tiles[i].style.height = cellPx + 'px'; tiles[i].style.fontSize = Math.round(cellPx * 0.52) + 'px'; }
}
function tileAt(r, c) {
return boardEl.children[r * st.cols + c] || null;
}
function renderBoard() {
for (let r = 0; r < st.rows; r++) for (let c = 0; c < st.cols; c++) {
const el = tileAt(r, c);
const v = st.grid[r][c];
el.classList.remove('lk-gone', 'lk-sel', 'lk-hint');
if (v < 0) { el.classList.add('lk-gone'); el.textContent = ''; }
else el.textContent = themeKinds()[v];
}
updateInfo();
}
function updateInfo() {
if (!st) return;
if (infoEl) infoEl.innerHTML =
'<span>剩余 ' + st.remaining + ' 张</span>' +
'<span>💡 提示×' + st.hints + '</span>' +
'<span>🔀 洗牌×' + st.shuffles + '</span>' +
(st.combo >= 2 ? '<span>🔥 连击 ×' + st.combo + '</span>' : '') +
'<span>💕 ' + chemNow() + '</span>';
syncPropBtns();
}
function syncPropBtns() {
if (!st) return;
if (hintBtn) {
hintBtn.title = '道具·提示：点亮一对能连的牌（本局剩 ' + st.hints + '/3 次）';
hintBtn.classList.toggle('game-prop-off', !(st.hints > 0));
}
if (shufBtn) {
shufBtn.title = '道具·洗牌：把剩下的牌重排（本局剩 ' + st.shuffles + '/2 次）';
shufBtn.classList.toggle('game-prop-off', !(st.shuffles > 0));
}
}
const POP_MS = 260;
let pathSvgT = null;
function drawPathLine(path) {
if (!boardEl || !path || path.length < 2) return;
try {
const t0 = tileAt(0, 0);
if (!t0 || !t0.offsetWidth) return;
const GAP = 3, cw = t0.offsetWidth, ch = t0.offsetHeight;
const pt = (p) => (t0.offsetLeft + p[1] * (cw + GAP) + cw / 2) + ',' + (t0.offsetTop + p[0] * (ch + GAP) + ch / 2);
const old = boardEl.querySelector('.lk-pathline');
if (old) old.remove();
const NS = 'http://www.w3.org/2000/svg';
const svg = document.createElementNS(NS, 'svg');
svg.setAttribute('class', 'lk-pathline');
const pl = document.createElementNS(NS, 'polyline');
pl.setAttribute('points', path.map(pt).join(' '));
pl.setAttribute('pathLength', '1');
svg.appendChild(pl);
boardEl.appendChild(svg);
clearTimeout(pathSvgT);
pathSvgT = setTimeout(() => { try { const s = boardEl.querySelector('.lk-pathline'); if (s) s.remove(); } catch (e) {} }, Math.round(480 * fastMul()));
} catch (e) {}
}
function dealInAnim() {
if (!boardEl) return;
const mult = fastMul();
const tiles = boardEl.querySelectorAll('.lk-tile');
let maxD = 0;
for (let i = 0; i < tiles.length; i++) {
const el = tiles[i];
const r = parseInt(el.getAttribute('data-r'), 10) || 0;
const c = parseInt(el.getAttribute('data-c'), 10) || 0;
const d = Math.round(Math.min((r + c) * 18, 260) * mult);
if (d > maxD) maxD = d;
el.style.animationDelay = d + 'ms';
el.classList.add('lk-born');
}
setTimeout(() => {
try {
const ts = boardEl.querySelectorAll('.lk-tile');
for (let i = 0; i < ts.length; i++) { ts[i].classList.remove('lk-born'); ts[i].style.animationDelay = ''; }
} catch (e) {}
}, maxD + Math.round(240 * mult));
}
function chemNow() {
if (!st.totalPairs) return 60;
const share = st.myPairs / Math.max(1, st.myPairs + st.taPairs);
const acc = Math.max(0, 1 - st.misPicks / Math.max(4, st.totalPairs));
const comboBonus = Math.min(10, (st.maxCombo || 0) * 2);
return Math.max(0, Math.min(100, Math.round(60 + share * 20 + acc * 20 - st.misPicks * 2 + comboBonus)));
}
function setStatus(html) { if (statusEl) statusEl.innerHTML = html; }
let bubbleT = null;
function taSay(text) {
if (!stageEl) return;
try {
let b = stageEl.querySelector('.tg-bubble');
if (!b) { b = document.createElement('div'); b.className = 'tg-bubble'; stageEl.appendChild(b); }
b.textContent = text;
b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
clearTimeout(bubbleT);
bubbleT = setTimeout(() => { try { b.classList.remove('show'); } catch (e) {} }, 1600);
} catch (e) {}
}
function dot(side) { return '<i class="c4-dot ' + (side === 1 ? 'c4-dot-you' : 'c4-dot-ta') + '"></i>'; }
function showTurnStatus() {
if (!statusEl || !st || st.over) return;
if (st.turn !== 1) { setStatus(T(THINK_LINES[0])); return; }
const avail = [];
if (st.hints > 0) avail.push('💡提示×' + st.hints);
if (st.shuffles > 0) avail.push('🔀洗牌×' + st.shuffles);
setStatus(dot(1) + '你的回合：点两张相同的牌' +
(avail.length ? ' · 找不到就点上方 ' + avail.join(' / ') : ' · 道具用完啦，这局靠自己'));
}
function newGame() {
clearTimeout(thinkT); thinkT = null;
clearTimeout(hintClearT);
narrowTipShown = false;
const diff = diffSel && DIFFS[diffSel.value] ? diffSel.value : 'normal';
st = newState(diff);
st.grid = dealGrid(DIFFS[diff]);
st.remaining = st.rows * st.cols;
st.totalPairs = Math.floor(st.remaining / 2);
st.started = true;
hideOverlay();
buildBoard();
fitBoard();
renderBoard();
dealInAnim();
st.turn = 1;
showTurnStatus();
}
function remember(r, c) {
st.seen.push([r, c]);
if (st.seen.length > 12) st.seen.splice(0, st.seen.length - 12);
}
function removePair(a, b, byMe) {
const s = st;
const ea = tileAt(a[0], a[1]), eb = tileAt(b[0], b[1]);
drawPathLine(findPath(s, a, b));
s.lock = true;
s.grid[a[0]][a[1]] = -1;
s.grid[b[0]][b[1]] = -1;
s.remaining -= 2;
if (byMe) s.myPairs++; else s.taPairs++;
s.sel = null;
boardEl.querySelectorAll('.lk-sel').forEach((el) => el.classList.remove('lk-sel'));
[ea, eb].forEach((el) => { if (el) el.classList.add('lk-pop'); });
updateInfo();
setTimeout(() => {
[ea, eb].forEach((el) => { if (el) { el.classList.remove('lk-pop'); el.classList.add('lk-gone'); el.textContent = ''; } });
s.lock = false;
if (s === st) afterClear(byMe);   // 对局已被重开则丢弃这条链
}, Math.round(POP_MS * fastMul()));
}
function playerPick(r, c) {
if (!st || !st.started || st.over || st.lock || st.turn !== 1) return;
if (st.grid[r][c] < 0) return;
remember(r, c);
const el = tileAt(r, c);
if (st.sel && st.sel[0] === r && st.sel[1] === c) {
st.sel = null; el.classList.remove('lk-sel'); sfxPick();
return;
}
if (!st.sel) {
st.sel = [r, c];
el.classList.add('lk-sel');
sfxPick();
return;
}
const a = st.sel;
if (st.grid[a[0]][a[1]] === st.grid[r][c] && connected(st, a, [r, c])) {
sfxMatch();
st.combo++;
if (st.combo > (st.maxCombo || 0)) st.maxCombo = st.combo;
if (st.combo >= 2) taSay(pick(['连击 ×' + st.combo + '，好默契！', '又连上啦！', '手气不错嘛']));
removePair(a, [r, c], true);   // #341 清格后流程由动画链尾 afterClear(true) 接管，此处不再直调
} else {
st.misPicks++;
st.combo = 0;
sfxBad();
if (st.misPicks % 3 === 0) {
if (st.hints > 0) taSay('找不到？上方 💡 提示能点亮一对');
else if (st.shuffles > 0) taSay('剩的牌连不上就按上方 🔀 洗牌');
}
const ea = tileAt(a[0], a[1]);
if (ea) { ea.classList.remove('lk-shake'); void ea.offsetWidth; ea.classList.add('lk-shake'); }
if (el) { el.classList.remove('lk-shake'); void el.offsetWidth; el.classList.add('lk-shake'); }
st.sel = null;
boardEl.querySelectorAll('.lk-sel').forEach((x) => x.classList.remove('lk-sel'));
updateInfo();
}
}
function afterClear(byMe) {
if (st.remaining <= 0) { endGame(); return; }
if (allPairs(st).length === 0) {
reshuffle();
setStatus('🌀 没有能连的了，自动洗了个牌');
st.turn = 1;   // #341 合并 TA 路径语义：死锁自动洗牌后始终轮回玩家
return;
}
st.turn = byMe ? 2 : 1;
if (st.turn === 2) scheduleTaTurn(TURN_MIN + Math.random() * TURN_VAR);
else showTurnStatus();
}
function rollMode() {
const r = Math.random();
if (r < 0.6) return 'smart';
if (r < 0.8) return 'memory';
return 'wild';
}
function scheduleTaTurn(delay) {
clearTimeout(thinkT);
setStatus(T(THINK_LINES[Math.floor(Math.random() * THINK_LINES.length)]));
thinkT = setTimeout(taTurn, Math.round(delay * fastMul()));
}
function taTurn() {
if (!st || st.over || st.lock || st.turn !== 2) return;
st.mode = rollMode();
let pair = null;
const pairs = allPairs(st);
if (st.mode === 'smart') {
pair = pairs.length ? pick(pairs) : null;
if (pair && Math.random() < 0.3) taSay(pick(['找到一对！', '看我的']));
} else if (st.mode === 'memory') {
const seenAlive = st.seen.filter((p) => st.grid[p[0]][p[1]] >= 0);
outer:
for (let i = 0; i < seenAlive.length; i++) for (let j = i + 1; j < seenAlive.length; j++) {
const a = seenAlive[i], b = seenAlive[j];
if (st.grid[a[0]][a[1]] === st.grid[b[0]][b[1]] && connected(st, a, b)) { pair = [a, b]; break outer; }
}
if (!pair) pair = pairs.length ? pick(pairs) : null;
} else {
if (pairs.length && Math.random() < 0.3) {
pair = pick(pairs);
} else {
const cells = [];
for (let r = 0; r < st.rows; r++) for (let c = 0; c < st.cols; c++) {
if (st.grid[r][c] >= 0) cells.push([r, c]);
}
const a = pick(cells), b = pick(cells);
if (a && b && (a[0] !== b[0] || a[1] !== b[1]) &&
st.grid[a[0]][a[1]] === st.grid[b[0]][b[1]] && connected(st, a, b)) {
pair = [a, b];
} else {
[a, b].forEach((p) => {
if (p) { const el = tileAt(p[0], p[1]); if (el) { el.classList.remove('lk-shake'); void el.offsetWidth; el.classList.add('lk-shake'); } }
});
sfxBad();
const triedSame = !!(a && b && st.grid[a[0]][a[1]] === st.grid[b[0]][b[1]]);
taSay(triedSame ? '这两张连不上呀' : '哎呀，点错了…');
if (a) remember(a[0], a[1]);
if (b) remember(b[0], b[1]);
const found = pairs.length ? pick(pairs) : null;
if (!found) { endGame(); return; }
const s = st;
clearTimeout(thinkT);
thinkT = setTimeout(() => {
if (s !== st || st.over || st.lock || st.turn !== 2) return;   // 重开/结束/已交棒则丢弃重试链
remember(found[0][0], found[0][1]); remember(found[1][0], found[1][1]);
sfxMatch();
removePair(found[0], found[1], false);
}, Math.round(700 * fastMul()));
return;
}
}
}
if (!pair) { endGame(); return; }
remember(pair[0][0], pair[0][1]); remember(pair[1][0], pair[1][1]);
sfxMatch();
removePair(pair[0], pair[1], false);   // #341 清格/死锁/交棒统一移入动画链尾 afterClear(false)
}
function endGame() {
st.over = true; st.turn = 0;
clearTimeout(thinkT); thinkT = null;
const chem = chemNow();
const s = loadStats();
s.clears = (s.clears || 0) + 1;
s.bestChem = Math.max(s.bestChem || 0, chem);
s.lastDiff = st.diff;
saveStats(s);
sfxWin();
taSay(pick(['一起清完啦！', '收工！好默契', '最后几张藏得好深']));
var coinLine = '';
var dropLine = '';
try {
var COIN_CAP = 10400;
var dl = new Date();
var day = dl.getFullYear() + '-' + (dl.getMonth() + 1) + '-' + dl.getDate();
var ck = prefix() + ':ml2_coin_linkup_' + day;
var cur = Number(localStorage.getItem(ck)) || 0;
if (cur < COIN_CAP) {
var mult = (typeof window.arcadeMult === 'function') ? window.arcadeMult('linkup') : 1;
var nominal = Math.round(DIFFS[st.diff].coin * mult);
var real = Math.min(nominal, COIN_CAP - cur);
try { localStorage.setItem(ck, String(cur + real)); } catch (e2) {}
if (real > 0 && typeof window.giftWalletChange === 'function') {
if (window.giftWalletChange(real, real, '连连看')) {
if (typeof window.arcadeMarkLuckyPlayed === 'function') window.arcadeMarkLuckyPlayed('linkup');
coinLine = '🪙 双方心意币各 +¥' + (real / 100).toFixed(2) + (mult > 1 ? '（🍀 幸运 ×2）' : '') + (real < nominal ? '（已达今日上限）' : '');
}
}
}
} catch (e) {}
if (typeof window.arcadeTryDrop === 'function') {
try {
var dr = window.arcadeTryDrop('linkup');
if (dr) { dropLine = '<div class="pong-end-stat">🌠 掉落限定摆件「' + dr.ico + ' ' + dr.name + '」！游乐室图鉴 +1</div>'; taSay('哇，掉了「' + dr.name + '」！'); }
} catch (e) {}
}
const body =
'<div class="pong-end-stat">💕 默契 ' + chem + '</div>' +
'<div class="pong-end-stat">你 ' + st.myPairs + ' 对 · ' + T('TA') + ' ' + st.taPairs + ' 对 · 点错 ' + st.misPicks + ' 次 · 最高连击 ×' + (st.maxCombo || 0) + '</div>' +
'<div class="pong-end-stat">累计完成 ' + s.clears + ' 局 · 历史最佳默契 ' + s.bestChem + '</div>' +
(coinLine ? '<div class="pong-end-stat">' + coinLine + '</div>' : '') +
dropLine;
showOverlay('清完整张棋盘！', body, '再来一局');
if (startBtn) startBtn.textContent = '再来一局';
if (endBtn) endBtn.hidden = false;
setStatus('🎉 一起清完了！默契 ' + chem);
try {
const lkStats = ['💕 默契 ' + chem, '你 ' + st.myPairs + ' 对 · {ta} ' + st.taPairs + ' 对 · 点错 ' + st.misPicks + ' 次 · 最高连击 ×' + (st.maxCombo || 0),
'累计完成 ' + s.clears + ' 局 · 历史最佳默契 ' + s.bestChem].concat(coinLine ? [coinLine] : []).concat(dr ? ['🌠 掉落限定摆件「' + dr.ico + ' ' + dr.name + '」'] : []);
if (window.chatAddSystem) window.chatAddSystem(T('连连看') + ' · 一起清完 · 默契 ' + chem, { special: 'linkup', game: {
name: '连连看',
outcome: 'clear',
result: '一起清完啦！',
stats: lkStats
} });
const fb = ['一起连完啦。', '好默契呀。', '最后几张好难找。', '再来一局？'];
const pool = window.getInteractPool ? window.getInteractPool('游戏平局·回应', fb) : fb;
const say = pool.length ? pool[Math.floor(Math.random() * pool.length)] : ''; // #1515 整组停用＝静默（连线）
const cidAtEnd = prefix();
if (say) setTimeout(() => {
if (prefix() !== cidAtEnd) return;
try { if (window.chatAddIn) window.chatAddIn(say, { silent: true }); } catch (e) {}
}, 800);
} catch (e) {}
}
function showOverlay(title, body, btnText) {
if (!overlayEl) return;
if (ovTitleEl) ovTitleEl.innerHTML = title || '';
if (ovBodyEl) ovBodyEl.innerHTML = body || '';
if (startBtn && btnText) startBtn.textContent = btnText;
overlayEl.hidden = false;
}
function showStartOverlay() {
const s = loadStats();
showOverlay('连连看',
'<div class="c4-start-tip">和 ' + T('TA') + ' 轮流点击两张相同的牌<br>连线不超过两个弯就消除，一起清完整张棋盘</div>' +
'<div class="c4-start-note">🧰 道具：💡 提示 ×3（点亮一对能连的牌）· 🔀 洗牌 ×2（重排剩下的牌），点右上角那两个图标使用<br>🎲 ' + T('TA') + '每回合状态随机——快速找 / 凭记忆 / 随缘点</div>' +
(s.clears > 0 ? '<div class="pong-end-stat">累计完成 ' + s.clears + ' 局 · 历史最佳默契 ' + s.bestChem + '</div>' : ''),
s.clears > 0 ? '再来一局' : '开始对局');
if (endBtn) endBtn.hidden = true;
}
function hideOverlay() { if (overlayEl) overlayEl.hidden = true; if (endBtn) endBtn.hidden = true; }
boardEl.addEventListener('click', (e) => {
e.stopPropagation();
const cell = e.target.closest('.lk-tile');
if (!cell) return;
playerPick(parseInt(cell.getAttribute('data-r'), 10) || 0, parseInt(cell.getAttribute('data-c'), 10) || 0);
});
if (startBtn) startBtn.addEventListener('click', (e) => { e.stopPropagation(); newGame(); });
if (endBtn) endBtn.addEventListener('click', (e) => { e.stopPropagation(); closePanel(); });
if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closePanel(); });
if (diffSel) diffSel.addEventListener('change', () => {
const s = loadStats(); s.lastDiff = diffSel.value; saveStats(s);
if (st && st.started && !st.over) { /* 对局中不换难度，下一局生效 */ }
});
if (hintBtn) hintBtn.addEventListener('click', (e) => {
e.stopPropagation();
if (!st || !st.started || st.over || st.lock || st.turn !== 1) return;
if (st.hints <= 0) { taSay('💡 提示用完啦，重开一局才恢复'); sfxBad(); return; }
const pairs = allPairs(st);
if (!pairs.length) { taSay('眼下没有能连的一对，试试 🔀 洗牌'); return; }
st.hints--;
st.combo = 0;   // #301 提示断连击
const pr = pick(pairs);
[pr[0], pr[1]].forEach((p) => {
const el = tileAt(p[0], p[1]);
if (el) { el.classList.remove('lk-hint'); void el.offsetWidth; el.classList.add('lk-hint'); }
});
clearTimeout(hintClearT);
hintClearT = setTimeout(() => {
try { boardEl.querySelectorAll('.lk-hint').forEach((x) => x.classList.remove('lk-hint')); } catch (e2) {}
}, 2500);
updateInfo();
sfxPick();
});
if (shufBtn) shufBtn.addEventListener('click', (e) => {
e.stopPropagation();
if (!st || !st.started || st.over || st.lock || st.turn !== 1) return;
if (st.shuffles <= 0) { taSay('🔀 洗牌用完啦，重开一局才恢复（死局时我会自动洗）'); sfxBad(); return; }
st.shuffles--;
st.sel = null;
reshuffle();
setStatus('🌀 洗了个牌，继续你的回合');
updateInfo();
sfxPick();
});
if (soundBtn) soundBtn.addEventListener('click', (e) => {
e.stopPropagation();
soundOn = !soundOn;
soundBtn.textContent = soundOn ? '🔊' : '🔇';
soundBtn.classList.toggle('pong-sound-off', !soundOn);
});
const themeBtnEl = themeBtn();
if (themeBtnEl) themeBtnEl.addEventListener('click', (e) => {
e.stopPropagation();
themeKey = THEME_ORDER[(THEME_ORDER.indexOf(themeKey) + 1) % THEME_ORDER.length];
try { localStorage.setItem(prefix() + ':linkup-theme', themeKey); } catch (e2) {}
themeBtnEl.textContent = THEMES[themeKey].ico;
themeBtnEl.title = '图案主题：' + (THEMES[themeKey].name || themeKey) + '（点击切换）';
if (st && st.started) renderBoard();
beep(520, 0.06, 0.12);
});
function setNames() {
let name = T('TA');
try {
const s = window.activeStore && window.activeStore();
name = (s && (s.get('lbl-partner') || s.get('cs-lbl-partner'))) || name;
} catch (e) {}
if (partnerNameEl) partnerNameEl.textContent = name;
}
window.openLinkupPanel = function () {
try { if (isFs) toggleFs(); } catch (e) {}
try { const t = localStorage.getItem(prefix() + ':linkup-theme'); if (t && THEMES[t]) themeKey = t; } catch (e) {}
if (themeBtnEl) { themeBtnEl.textContent = THEMES[themeKey].ico; }
if (!st || !st.started) { try { const s = loadStats(); if (DIFFS[s.lastDiff] && diffSel) diffSel.value = s.lastDiff; } catch (e) {} }
panel.hidden = false;
try { setNames(); } catch (e) {}
try { if (st && st.started) fitBoard(); } catch (e) {}
if (st && st.started && !st.over) {
if (st.turn === 2 && !thinkT && !st.lock) scheduleTaTurn(TURN_MIN + Math.random() * TURN_VAR);
else if (st.turn === 1) showTurnStatus();
return;
}
showStartOverlay();
setStatus('点击「开始对局」');
};
function closePanel() {
clearTimeout(thinkT); thinkT = null;
if (panel) panel.hidden = true;
}
window.closeLinkupPanel = closePanel;
document.addEventListener('contact-switched', () => { try { closePanel(); st = null; /* #548v */ } catch (e) {} });
window.addEventListener('resize', () => { if (!panel.hidden) fitBoard(); });
(function bindEntry() {
const btn = document.getElementById('more-linkup');
if (!btn) return;
btn.addEventListener('click', (e) => {
e.stopPropagation();
const mp = document.getElementById('chat-more-panel');
if (mp) mp.hidden = true;
hideSiblingPanels('chat-linkup-panel');
try { if (window.closeAvlib) window.closeAvlib(); } catch (err) {}
try { if (window.closePongPanel) window.closePongPanel(); } catch (err) {}
try { openLinkupPanel(); } catch (err) {
try { panel.hidden = false; showStartOverlay(); setStatus('点击「开始对局」'); } catch (e2) {}
try { console.error('[linkup] open failed', err); } catch (e2) {}
}
});
try {
if (window.MutationObserver) {
const SIBLING_IDS = siblingIds('chat-linkup-panel');
const mo = new MutationObserver(() => {
if (panel.hidden) return;
for (let i = 0; i < SIBLING_IDS.length; i++) {
const el = document.getElementById(SIBLING_IDS[i]);
if (el && !el.hidden) { closePanel(); break; }
}
});
SIBLING_IDS.forEach((id) => { const el = document.getElementById(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ['hidden'] }); });
}
} catch (e) {}
})();
function siblingIds(self) {
return ['poke-card', 'emoji-panel', 'chat-search', 'chat-ask-panel', 'chat-divine-panel', 'chat-decision-panel', 'chat-gdecision-panel', 'chat-rps-panel', 'chat-rp-panel', 'chat-call-panel', 'chat-pong-panel', 'chat-snake-panel', 'chat-brick-panel', 'chat-c4-panel', 'chat-ms-panel', 'chat-fish-panel', 'chat-memory-panel', 'chat-gift-panel', 'chat-gomoku-panel', 'chat-linkup-panel', 'chat-match3-panel', 'chat-auction-panel', 'chat-arcade-panel', 'chat-more-panel'].filter((id) => id !== self);
}
function hideSiblingPanels(self) {
siblingIds(self).forEach((id) => { const el = document.getElementById(id); if (el) el.hidden = true; });
}
window.__lkDebug = {
st: () => st,
newGame: newGame,
connected: connected,
findPath: findPath,
allPairs: allPairs,
showTurnStatus: showTurnStatus,
fast: false
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("linkup.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("linkup.js"); try { console.error("[JS] linkup.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[linkup.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/match3.js ===== */
(function () { try {
(function () {
const panel = document.getElementById('chat-match3-panel');
if (!panel) return;
const boardEl = document.getElementById('m3-board');
const stageEl = document.getElementById('m3-stage');
const statusEl = document.getElementById('m3-status');
const infoEl = document.getElementById('m3-info');
const overlayEl = document.getElementById('m3-overlay');
const ovTitleEl = document.getElementById('m3-ov-title');
const ovBodyEl = document.getElementById('m3-ov-body');
const startBtn = document.getElementById('m3-btn-start');
const endBtn = document.getElementById('m3-btn-end');
const hintBtn = document.getElementById('m3-hint');
const soundBtn = document.getElementById('m3-sound');
const closeBtn = document.getElementById('m3-close');
const fsBtn = document.getElementById('m3-fs');
let isFs = false;
function toggleFs() {
isFs = !isFs;
panel.classList.toggle('game-fs', isFs);
if (fsBtn) fsBtn.textContent = isFs ? '⤢' : '⛶';
setTimeout(() => { try { if (typeof fitBoard === 'function') fitBoard(); } catch (e) {} }, 60);
}
if (fsBtn) fsBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleFs(); });
const diffSel = document.getElementById('m3-diff');
const modeSel = document.getElementById('m3-mode'); // #453 简单/道具模式
const partnerNameEl = document.getElementById('m3-partner-name');
let N = 8, KIND_N = 6;
const GAP = 3;                 // 格间距（fitBoard 哨兵表达式依赖）
const SWAP_MS = 170, POP_MS = 220, FALL_MS = 300;  // 交换/消除/下落动画时长
const KINDS = ['🍓', '🍋', '🍇', '🔔', '⭐', '🎈', '🍀', '💎'];   // 前 6 款顺序不动（旧档牌面），后 2 款供王者/传奇
const BOMB_BASE = 10;    // 10+c = 该色炸弹（💥，被消除炸 3×3）
const RAINBOW = 20;      // 彩虹（🌈）
const LINE_H = 30, LINE_V = 40; // 30+c / 40+c = 该色直线道具（↔️被消除清整行 / ↕️清整列）#453
const DIFFS = {
casual: { target: 300, coin: 520, size: 8, kinds: 6, label: '🌱 休闲 · 300 分' },
normal: { target: 600, coin: 1314, size: 8, kinds: 6, label: '🌙 普通 · 600 分' },
hard:   { target: 1000, coin: 5200, size: 8, kinds: 6, label: '⭐ 挑战 · 1000 分' },
king:   { target: 2000, coin: 13140, size: 10, kinds: 7, label: '👑 王者 · 10×10 · 2000 分' },
legend: { target: 3500, coin: 33440, size: 12, kinds: 8, label: '🏆 传奇 · 12×12 · 3500 分' }
};
function syncDiffSel() {
if (!diffSel) return;
const want = String(diffSel.value || 'normal');
diffSel.innerHTML = '';
for (const k in DIFFS) {
const o = document.createElement('option');
o.value = k; o.textContent = DIFFS[k].label;
if (k === want) o.selected = true;
diffSel.appendChild(o);
}
if (!DIFFS[want]) diffSel.value = 'normal';
}
syncDiffSel();
const THINK_LINES = ['TA正在找能消的……', 'TA扫视着棋盘', 'TA歪头想了想'];
const TURN_MIN = 900, TURN_VAR = 800;
const T = window.taFit || function (x) { return x; };
function prefix() { return (window.activePrefix && window.activePrefix()) || 'xy-home-v2'; }
function fastMul() { return (window.__m3Debug && window.__m3Debug.fast) ? 0.05 : 1; }
function pick(arr) { return arr && arr.length ? arr[Math.floor(Math.random() * arr.length)] : null; }
function animMs(x) { return Math.round(x * fastMul()); }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function inBoard(r, c) { return r >= 0 && r < N && c >= 0 && c < N; }
function colorOf(v) {
if (v >= LINE_V) return v - LINE_V;
if (v >= LINE_H) return v - LINE_H;
if (v >= BOMB_BASE && v < RAINBOW) return v - BOMB_BASE;
return v >= RAINBOW ? -1 : v;
}
function isRainbow(v) { return v >= RAINBOW && v < LINE_H; }
let audioCtx = null, soundOn = true;
function beep(freq, dur, vol) {
if (!soundOn) return;
try {
if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
if (audioCtx.state === 'suspended' && audioCtx.resume) { const r = audioCtx.resume(); if (r && r.catch) r.catch(function () {}); }
const o = audioCtx.createOscillator(), g = audioCtx.createGain();
o.frequency.value = freq; o.type = 'sine';
g.gain.value = vol || 0.16;
o.connect(g); g.connect(audioCtx.destination);
const t = audioCtx.currentTime;
g.gain.setValueAtTime(g.gain.value, t);
g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
o.start(t); o.stop(t + dur);
} catch (e) {}
}
const sfxPick = () => beep(500, 0.06, 0.14);
const sfxSwap = () => beep(380, 0.07, 0.14);
const sfxClear = (n) => { beep(560 + Math.min(5, n) * 60, 0.09, 0.16); };
const sfxBoom = () => { beep(120, 0.16, 0.2); setTimeout(() => beep(90, 0.14, 0.16), 60); };
const sfxBad = () => beep(180, 0.07, 0.12);
const sfxWin = () => { beep(660, 0.14, 0.2); setTimeout(() => beep(880, 0.2, 0.2), 130); };
let st = null;
let thinkT = null;
function newState(diff, mode) {
const d = DIFFS[diff] || DIFFS.normal;
N = d.size; KIND_N = d.kinds;   // 「更多牌」扩展批：棋盘边长/配色数随难度（KINDS 前 6 款顺序不变，旧档牌面零漂移）
return {
diff: diff,
target: d.target,
size: d.size, kinds: d.kinds,
grid: [],                // grid[r][c]：0..5 颜色 / 10+c 炸弹 / 20 彩虹 / 30+c,40+c 直线道具
mode: mode === 'item' ? 'item' : 'simple', // #453 简单(默认,无道具)/道具
taMode: null,            // #301 TA 出手风格 serious/normal/sandbag/blunder（FIX 2026-09-15 #481 与 st.mode 道具开关分家）
genSpecial: null,        // 最近一次生成的道具（verify 断言用）
turn: 1,
over: false,
started: false,
lock: false,
sel: null,
hints: 3,                // FIX 2026-09-16：提示每局 3 次（linkup 同口径，原先无限提示可刷分）
score: 0, myScore: 0, taScore: 0,
misPicks: 0
};
}
function statsKey() { return prefix() + ':match3-stats'; }
function loadStats() {
const d = { clears: 0, bestChem: 0, lastDiff: 'normal', lastMode: 'simple' };
try {
const raw = localStorage.getItem(statsKey());
if (raw) { const v = JSON.parse(raw); if (v && typeof v === 'object') return Object.assign(d, v); }
} catch (e) {}
return d;
}
function saveStats(s) { try { localStorage.setItem(statsKey(), JSON.stringify(s)); } catch (e) {} }
function findRuns(grid) {
const N = grid.length;
const runs = [];
for (let r = 0; r < N; r++) {
let run = 1;
for (let c = 1; c <= N; c++) {
const same = c < N && colorOf(grid[r][c]) >= 0 && colorOf(grid[r][c]) === colorOf(grid[r][c - 1]);
if (same) { run++; continue; }
if (run >= 3 && colorOf(grid[r][c - 1]) >= 0) {
const cells = [];
for (let k = c - run; k < c; k++) cells.push([r, k]);
runs.push({ cells: cells, color: colorOf(grid[r][c - 1]), len: run, dir: 'h' });
}
run = 1;
}
}
for (let c = 0; c < N; c++) {
let run = 1;
for (let r = 1; r <= N; r++) {
const same = r < N && colorOf(grid[r][c]) >= 0 && colorOf(grid[r][c]) === colorOf(grid[r - 1][c]);
if (same) { run++; continue; }
if (run >= 3 && colorOf(grid[r - 1][c]) >= 0) {
const cells = [];
for (let k = r - run; k < r; k++) cells.push([k, c]);
runs.push({ cells: cells, color: colorOf(grid[r - 1][c]), len: run, dir: 'v' });
}
run = 1;
}
}
return runs;
}
function findMatches(grid) {
const runs = findRuns(grid);
if (!runs.length) return null;
const N = grid.length;
const mark = [];
for (let r = 0; r < N; r++) mark.push(new Array(N).fill(false));
runs.forEach((run) => run.cells.forEach((p) => { mark[p[0]][p[1]] = true; }));
return mark;
}
function clearWithSpecials(grid, seeds) {
const N = grid.length;
const inb = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
const cleared = [];
const seen = [];
for (let r = 0; r < N; r++) seen.push(new Array(N).fill(false));
const queue = seeds.slice();
seeds.forEach((p) => { seen[p[0]][p[1]] = true; });
while (queue.length) {
const p = queue.shift();
if (!inb(p[0], p[1]) || seen[p[0]][p[1]] === 'done') continue;
seen[p[0]][p[1]] = 'done';
cleared.push([p[0], p[1]]);
const v = grid[p[0]][p[1]];
if (v >= LINE_V) {
for (let rr = 0; rr < N; rr++) { if (!seen[rr][p[1]]) { seen[rr][p[1]] = true; queue.push([rr, p[1]]); } }
} else if (v >= LINE_H) {
for (let cc = 0; cc < N; cc++) { if (!seen[p[0]][cc]) { seen[p[0]][cc] = true; queue.push([p[0], cc]); } }
} else if (v >= BOMB_BASE && v < RAINBOW) {
for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
const rr = p[0] + dr, cc = p[1] + dc;
if (inb(rr, cc) && !seen[rr][cc]) { seen[rr][cc] = true; queue.push([rr, cc]); }
}
}
}
return cleared;
}
function collapse(grid) {
const N = grid.length;
let moved = false;
for (let c = 0; c < N; c++) {
let write = N - 1;
for (let r = N - 1; r >= 0; r--) {
if (grid[r][c] >= 0) {
if (write !== r) { grid[write][c] = grid[r][c]; grid[r][c] = -1; moved = true; }
write--;
}
}
for (let r = write; r >= 0; r--) { grid[r][c] = Math.floor(Math.random() * KIND_N); moved = true; }
}
return moved;
}
function simulateClear(gridIn) {
const g = gridIn.map((row) => row.slice());
let total = 0, chain = 0;
for (;;) {
const m = findMatches(g);
if (!m) break;
const seeds = [];
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { if (m[r][c]) seeds.push([r, c]); }
const cells = clearWithSpecials(g, seeds);
cells.forEach((p) => { g[p[0]][p[1]] = -1; });
total += cells.length * (chain + 1);
collapse(g);
chain++;
if (chain > 20) break;
}
return total;
}
function allMoves(grid) {
const N = grid.length;
const out = [];
const dirs = [[0, 1], [1, 0]];
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
if (isRainbow(grid[r][c])) continue;
for (let d = 0; d < dirs.length; d++) {
const r2 = r + dirs[d][0], c2 = c + dirs[d][1];
if (r2 >= N || c2 >= N) continue;
if (isRainbow(grid[r2][c2])) continue;
const g = grid.map((row) => row.slice());
const t = g[r][c]; g[r][c] = g[r2][c2]; g[r2][c2] = t;
const gain = simulateClear(g);
if (gain > 0) out.push({ a: [r, c], b: [r2, c2], gain: gain });
}
}
return out;
}
function dealGrid() {
let grid;
do {
grid = [];
for (let r = 0; r < N; r++) {
const row = [];
for (let c = 0; c < N; c++) row.push(Math.floor(Math.random() * KIND_N));
grid.push(row);
}
} while (findMatches(grid) || allMoves(grid).length === 0);
return grid;
}
function reshuffle() {
if (!st || st.over) return false;
st.lock = true;   // FIX 2026-09-16：洗牌滑行期间原先可点选，选中高亮会挂在移动中的棋子上（linkup 同款先锁）
let flat = [];
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) flat.push({ v: st.grid[r][c], id: pidGrid[r][c] });
for (let tries = 0; tries < 80; tries++) {
shuffle(flat);
const g = [], ids = [];
for (let r = 0; r < N; r++) {
g.push(flat.slice(r * N, (r + 1) * N).map((x) => x.v));
ids.push(flat.slice(r * N, (r + 1) * N).map((x) => x.id));
}
if (!findMatches(g) && allMoves(g).length > 0) {
st.grid = g;
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
const id = ids[r][c];
pidGrid[r][c] = id;
const p = pieces.get(id);
if (p) {
p.el.style.transitionDuration = '0.32s';
p.el.style.transitionTimingFunction = 'cubic-bezier(.45,.05,.35,1.2)';
layoutTile(p.el, r, c);
const gl = p.el._g;
if (gl) { gl.classList.remove('m3-shuf'); void gl.offsetWidth; gl.classList.add('m3-shuf'); }
}
}
setTimeout(() => {
pieces.forEach((p) => { p.el.style.transitionDuration = ''; p.el.style.transitionTimingFunction = ''; });
st.lock = false;
}, animMs(360));
updateInfo();
return true;
}
}
renderBoard();
st.lock = false;
return false;
}
let pidGrid = [];              // pidGrid[r][c] = 棋子 id / -1（空位）
const pieces = new Map();      // id -> { v, el }
let nextPid = 1;
let cellPx = 40;
function setGlyph(el, v) {
el.classList.remove('m3-bomb', 'm3-line');
const g = el._g || el;
if (v >= LINE_V) { g.textContent = '↕️'; el.classList.add('m3-line'); }
else if (v >= LINE_H) { g.textContent = '↔️'; el.classList.add('m3-line'); }
else if (v >= RAINBOW) g.textContent = '🌈';
else if (v >= BOMB_BASE) { g.textContent = '💥'; el.classList.add('m3-bomb'); }
else g.textContent = KINDS[v];
}
function fallSec(dist) { return Math.min(0.42, 0.16 + dist * 0.05); }
function layoutTile(el, r, c) {
el.style.width = cellPx + 'px';
el.style.height = cellPx + 'px';
el.style.fontSize = Math.round(cellPx * 0.54) + 'px';
el.style.transform = 'translate(' + (c * (cellPx + GAP)) + 'px,' + (r * (cellPx + GAP)) + 'px)';
el._r = r; el._c = c;
}
function spawnTile(v, r, c, fromRow, born, fallDist) {
const el = document.createElement('div');
el.className = 'm3-tile' + (born ? ' m3-born' : '');
const id = nextPid++;
const g = document.createElement('span');
g.className = 'm3-glyph';
el.appendChild(g);
el._g = g;
setGlyph(el, v);
el.style.width = cellPx + 'px';
el.style.height = cellPx + 'px';
el.style.fontSize = Math.round(cellPx * 0.54) + 'px';
el.style.transform = 'translate(' + (c * (cellPx + GAP)) + 'px,' + ((fromRow != null ? fromRow : r) * (cellPx + GAP)) + 'px)';
if (fallDist) { el.style.transitionDuration = fallSec(fallDist) + 's'; el.style.transitionTimingFunction = 'cubic-bezier(.55,0,.75,.45)'; }
el._r = r; el._c = c;
boardEl.appendChild(el);
pieces.set(id, { v: v, el: el });
pidGrid[r][c] = id;
if (fromRow != null) requestAnimationFrame(() => { layoutTile(el, r, c); });
return id;
}
function buildBoard() {
boardEl.innerHTML = '';
pieces.clear();
pidGrid = [];
for (let r = 0; r < N; r++) pidGrid.push(new Array(N).fill(-1));
nextPid = 1;
boardEl.classList.add('m3-noanim');
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) spawnTile(st.grid[r][c], r, c, null, false);
void boardEl.offsetWidth;
boardEl.classList.remove('m3-noanim');
}
function fitBoard() {
if (!stageEl || panel.hidden || !st) return;
const w = stageEl.clientWidth;
if (!w) return;
cellPx = Math.max(26, Math.min(46, Math.floor((w - (N - 1) * GAP) / N)));
boardEl.style.width = (cellPx * N + (N - 1) * GAP) + 'px';
boardEl.style.height = (cellPx * N + (N - 1) * GAP) + 'px';
boardEl.classList.add('m3-noanim');
pieces.forEach((p) => { layoutTile(p.el, p.el._r, p.el._c); });
void boardEl.offsetWidth;
boardEl.classList.remove('m3-noanim');
}
function tileAt(r, c) {
const id = pidGrid[r] ? pidGrid[r][c] : -1;
const p = id >= 0 ? pieces.get(id) : null;
return p ? p.el : null;
}
function renderBoard() { buildBoard(); updateInfo(); }
function swapPid(a, b) {
const ia = pidGrid[a[0]][a[1]], ib = pidGrid[b[0]][b[1]];
pidGrid[a[0]][a[1]] = ib; pidGrid[b[0]][b[1]] = ia;
const pa = pieces.get(ia), pb = pieces.get(ib);
if (pa) { pa.el.style.transitionDuration = ''; pa.el.style.transitionTimingFunction = 'cubic-bezier(.3,1.35,.55,1)'; layoutTile(pa.el, b[0], b[1]); }
if (pb) { pb.el.style.transitionDuration = ''; pb.el.style.transitionTimingFunction = 'cubic-bezier(.3,1.35,.55,1)'; layoutTile(pb.el, a[0], a[1]); }
}
function popClear(cells) {
for (let i = 0; i < cells.length; i++) {
const r = cells[i][0], c = cells[i][1];
const id = pidGrid[r][c];
if (id == null || id < 0) continue;
pidGrid[r][c] = -1;
const p = pieces.get(id);
if (!p) continue;
pieces.delete(id);
p.el.classList.remove('m3-sel', 'm3-hint');
p.el.classList.add('m3-pop');
setTimeout(((el) => () => { if (el.parentNode) el.parentNode.removeChild(el); })(p.el), animMs(POP_MS) + 60);
}
}
function floatScore(cells, pts) {
if (!cells || !cells.length || !pts) return;
let sr = 0, sc = 0;
cells.forEach((p) => { sr += p[0]; sc += p[1]; });
const el = document.createElement('div');
el.className = 'm3-float';
el.textContent = '+' + pts;
el.style.left = ((sc / cells.length + 0.5) * (cellPx + GAP)) + 'px';
el.style.top = ((sr / cells.length + 0.5) * (cellPx + GAP)) + 'px';
el.style.fontSize = Math.max(14, Math.round(cellPx * 0.42)) + 'px';
boardEl.appendChild(el);
setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, animMs(780));
}
function quakeBoard() {
boardEl.classList.remove('m3-quake'); void boardEl.offsetWidth; boardEl.classList.add('m3-quake');
setTimeout(() => { boardEl.classList.remove('m3-quake'); }, animMs(380));
}
function collapseAnimated() {
let maxDist = 1;
for (let c = 0; c < N; c++) {
let write = N - 1;
for (let r = N - 1; r >= 0; r--) {
const id = pidGrid[r][c];
if (id >= 0) {
if (write !== r) {
const p = pieces.get(id);
pidGrid[write][c] = id; pidGrid[r][c] = -1;
st.grid[write][c] = st.grid[r][c]; st.grid[r][c] = -1;
if (p) {
const dist = write - r;
if (dist > maxDist) maxDist = dist;
p.el.style.transitionDuration = fallSec(dist) + 's';
p.el.style.transitionTimingFunction = 'cubic-bezier(.55,0,.75,.45)';
layoutTile(p.el, write, c);
}
}
write--;
}
}
const gapN = write + 1;
if (gapN > maxDist) maxDist = gapN;
for (let r = write; r >= 0; r--) {
const v = Math.floor(Math.random() * KIND_N);
st.grid[r][c] = v;
spawnTile(v, r, c, r - gapN, true, gapN);
}
}
return maxDist;
}
function updateInfo() {
if (!st) return;
if (infoEl) infoEl.innerHTML =
'<span>🎯 ' + st.score + ' / ' + st.target + '</span>' +
'<span>你 ' + st.myScore + '</span>' +
'<span>' + T('TA') + ' ' + st.taScore + '</span>' +
'<span>' + modeLabel(st.mode) + '</span>' +
'<span>💡 提示×' + st.hints + '</span>' +
'<span>💕 ' + chemNow() + '</span>' +
(st.started && !st.over && firstProp()
? '<span class="m3-prop-live">⚡ ' + PROP_TIP[firstProp()].ico + ' 在场上·' + PROP_TIP[firstProp()].use + '即引爆</span>' : '') +
(st.started && !st.over && (st.mode !== nextMode() || st.diff !== nextDiff())
? '<span class="m3-mode-pending">⚠ 已选' + pendingLabels().join(' · ') + '，点这里立刻重开一局换上</span>' : '');
syncPropBtns();
}
if (infoEl) infoEl.addEventListener('click', (e) => {
const t = e.target && e.target.closest && e.target.closest('.m3-mode-pending');
if (!t) return;
e.stopPropagation();
newGame();
});
function nextDiff() { return diffSel && DIFFS[diffSel.value] ? diffSel.value : st.diff; }
function nextMode() { return modeSel && modeSel.value === 'item' ? 'item' : 'simple'; }
function modeLabel(m) { return m === 'item' ? '💣 道具模式' : '🌿 简单模式'; }
function pendingLabels() {
const out = [];
if (st.mode !== nextMode()) out.push(modeLabel(nextMode()));
if (st.diff !== nextDiff()) out.push(DIFFS[nextDiff()].label);
return out;
}
function syncPropBtns() {
if (hintBtn) {
hintBtn.title = '道具·提示：点亮当前最赚的一步（本局剩 ' + st.hints + '/3 次）';
hintBtn.classList.toggle('game-prop-off', !(st.hints > 0));
}
}
function firstProp() {
if (!st || st.mode !== 'item' || !st.grid) return null;
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
const v = st.grid[r][c];
if (v < 0) continue;
if (v >= LINE_V) return 'line-v';
if (v >= LINE_H) return 'line-h';
if (isRainbow(v)) return 'rainbow';
if (v >= BOMB_BASE) return 'bomb';
}
return null;
}
const PROP_TIP = {
'line-v': { ico: '↕️', use: '交换进三连', line: '↕️ 纵向道具在场上：把它交换进三连，整列都消掉' },
'line-h': { ico: '↔️', use: '交换进三连', line: '↔️ 横向道具在场上：把它交换进三连，整行都消掉' },
'rainbow': { ico: '🌈', use: '跟任意一格交换', line: '🌈 彩虹在场上：跟任意一格交换，就清光那种颜色' },
'bomb': { ico: '💥', use: '交换进三连', line: '💥 炸弹在场上：把它交换进三连，周围 3×3 一起炸开' }
};
function propOnBoardTip() {
const k = firstProp();
return k ? PROP_TIP[k].line : null;
}
function chemNow() {
const total = st.myScore + st.taScore;
if (!total) return 60;
const share = Math.min(st.myScore, st.taScore) / Math.max(1, Math.max(st.myScore, st.taScore));
return Math.max(0, Math.min(100, Math.round(55 + share * 35 - st.misPicks * 2)));
}
function setStatus(html) { if (statusEl) statusEl.innerHTML = html; }
let bubbleT = null;
function taSay(text) {
if (!stageEl) return;
try {
let b = stageEl.querySelector('.tg-bubble');
if (!b) { b = document.createElement('div'); b.className = 'tg-bubble'; stageEl.appendChild(b); }
b.textContent = text;
b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
clearTimeout(bubbleT);
bubbleT = setTimeout(() => { try { b.classList.remove('show'); } catch (e) {} }, 1600);
} catch (e) {}
}
function dot(side) { return '<i class="c4-dot ' + (side === 1 ? 'c4-dot-you' : 'c4-dot-ta') + '"></i>'; }
function showTurnStatus() {
if (!statusEl || !st || st.over) return;
if (st.turn !== 1) { setStatus(T(THINK_LINES[0])); return; }
const tip = propOnBoardTip();
setStatus(tip ? tip : dot(1) + '你的回合：点两格或滑动交换 · 💡 提示剩 ' + st.hints + ' 次');
}
let dealT = null;   // FIX 2026-09-16：开局发牌解锁定时器收进句柄（原不跟踪，极端连点/换局重开时旧定时器会把新一局提前解锁）
function newGame() {
clearTimeout(thinkT); thinkT = null;
if (dealT) { clearTimeout(dealT); dealT = null; }
const diff = diffSel && DIFFS[diffSel.value] ? diffSel.value : 'normal';
const mode = modeSel && modeSel.value === 'item' ? 'item' : 'simple';
st = newState(diff, mode);
try { const s2 = loadStats(); s2.lastMode = mode; saveStats(s2); } catch (e) {}
st.grid = dealGrid();
st.started = true;
hideOverlay();
buildBoard();
fitBoard();
updateInfo();
st.lock = true;
boardEl.querySelectorAll('.m3-tile').forEach((el) => {
const gl = el._g;
if (gl) { gl.style.animationDelay = ((el._r + el._c) * 35) + 'ms'; gl.classList.add('m3-deal'); }
});
dealT = setTimeout(() => {
dealT = null;
boardEl.querySelectorAll('.m3-tile').forEach((el) => {
const gl = el._g;
if (gl) { gl.classList.remove('m3-deal'); gl.style.animationDelay = ''; }
});
st.lock = false;
}, animMs(35 * (2 * N - 2) + 260));
st.turn = 1;
showTurnStatus();
}
function doSwap(a, b, byMe, cb) {
const s = st;
s.lock = true;
const va = s.grid[a[0]][a[1]], vb = s.grid[b[0]][b[1]];
const rbA = isRainbow(va), rbB = isRainbow(vb);
if (rbA || rbB) { doRainbowSwap(a, b, rbA && rbB, byMe, cb); return; }
const t = s.grid[a[0]][a[1]];
s.grid[a[0]][a[1]] = s.grid[b[0]][b[1]];
s.grid[b[0]][b[1]] = t;
swapPid(a, b);
let chain = 0, gained = 0;
const step = () => {
if (st !== s) return;   // 链中已换局：丢弃旧链
const runs = findRuns(s.grid);
if (!runs.length) {
if (!chain) {
const t2 = s.grid[a[0]][a[1]];
s.grid[a[0]][a[1]] = s.grid[b[0]][b[1]];
s.grid[b[0]][b[1]] = t2;
swapPid(a, b);
[a, b].forEach((p) => {
const el = tileAt(p[0], p[1]);
if (el) { el.classList.add('m3-shake'); setTimeout(((e2) => () => e2.classList.remove('m3-shake'))(el), 320); }
});
s.lock = false;
sfxBad();
if (cb) cb(false, 0);
return;
}
finish();
return;
}
chain++;
const seeds = [];
runs.forEach((run) => run.cells.forEach((p) => seeds.push(p)));
const cells = clearWithSpecials(s.grid, seeds);
const hadBoom = cells.some((p) => { const v = s.grid[p[0]][p[1]]; return v >= BOMB_BASE; });
cells.forEach((p) => { s.grid[p[0]][p[1]] = -1; });
let kept = null;
if (chain === 1 && s.mode === 'item') {
const best = runs.slice().sort((x, y) => y.len - x.len)[0];
const atFor = (run) => run.cells.some((p) => p[0] === b[0] && p[1] === b[1]) ? b : run.cells[Math.floor(run.cells.length / 2)];
let crossPair = null;
for (let i = 0; i < runs.length && !crossPair; i++) {
for (let j = i + 1; j < runs.length; j++) {
if (runs[i].color !== runs[j].color) continue;
const at = runs[i].cells.filter((p) => runs[j].cells.some((q) => q[0] === p[0] && q[1] === p[1]))[0];
if (at && runs[i].len + runs[j].len - 1 >= 5) { crossPair = { at: at, r1: runs[i], r2: runs[j] }; break; }
}
}
if (best.len >= 5) {
const at2 = atFor(best);
s.grid[at2[0]][at2[1]] = RAINBOW;
cells.push([at2[0], at2[1]]);
kept = at2;
s.genSpecial = 'rainbow';
taSay(pick(['🌈 彩虹出现了！', '快用彩虹，超好用']));
} else if (crossPair) {
const inCross = crossPair.r1.cells.some((p) => p[0] === b[0] && p[1] === b[1]) || crossPair.r2.cells.some((p) => p[0] === b[0] && p[1] === b[1]);
const at2 = inCross ? b : crossPair.at;
s.grid[at2[0]][at2[1]] = BOMB_BASE + crossPair.r1.color;
cells.push([at2[0], at2[1]]);
kept = at2;
s.genSpecial = 'bomb';
taSay(pick(['💥 L/T 连消，炸弹生成！', '交叉消！收下这个💥']));
} else if (best.len === 4) {
const at2 = atFor(best);
s.grid[at2[0]][at2[1]] = best.dir === 'h' ? LINE_H + best.color : LINE_V + best.color;
cells.push([at2[0], at2[1]]);
kept = at2;
s.genSpecial = best.dir === 'h' ? 'line-h' : 'line-v';
taSay(best.dir === 'h' ? pick(['↔️ 横向直线道具！', '四连！整行都清掉！']) : pick(['↕️ 纵向直线道具！', '四连！一列全消！']));
}
}
const pts = cells.length * chain;
gained += pts;
s.score += pts;
if (byMe) s.myScore += pts; else s.taScore += pts;
popClear(kept ? cells.filter((p) => p[0] !== kept[0] || p[1] !== kept[1]) : cells);
floatScore(cells, pts);
if (kept) {
const el = tileAt(kept[0], kept[1]);
if (el) {
setGlyph(el, s.grid[kept[0]][kept[1]]);
el.classList.remove('m3-born'); void el.offsetWidth; el.classList.add('m3-born');
}
}
if (hadBoom) { sfxBoom(); quakeBoard(); }
sfxClear(chain);
if (chain >= 3) taSay('连锁 ×' + chain + (byMe ? '，好强！' : '，我也行吧'));
setTimeout(() => {
if (st !== s) return;   // 链中已换局：丢弃旧链
const maxDist = collapseAnimated();   // 下落补位后再等下一轮查连锁
setTimeout(step, Math.max(animMs(FALL_MS), animMs(fallSec(maxDist) * 1000 + 80)));
}, animMs(POP_MS));
};
const finish = () => {
updateInfo();
s.lock = false;
if (cb) cb(true, gained);
};
setTimeout(step, animMs(SWAP_MS));
}
function doRainbowSwap(a, b, both, byMe, cb) {
const s = st;   // FIX 2026-09-16：同 doSwap——异步段快照守卫
const rbPos = s.grid[a[0]][a[1]] >= RAINBOW ? a : b;
const other = s.grid[a[0]][a[1]] >= RAINBOW ? b : a;
const seeds = [[rbPos[0], rbPos[1]]];
const colors = [];
if (both) {
const poolAll = [];
for (let i = 0; i < KIND_N; i++) poolAll.push(i);
const pool = poolAll.sort(() => Math.random() - 0.5).slice(0, 2);
pool.forEach((c2) => colors.push(c2));
seeds.push([other[0], other[1]]);
} else {
colors.push(colorOf(s.grid[other[0]][other[1]]));
}
for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
if (colors.indexOf(colorOf(s.grid[r][c])) >= 0 && colorOf(s.grid[r][c]) >= 0 && !seeds.some((p) => p[0] === r && p[1] === c)) seeds.push([r, c]);
}
sfxBoom();
taSay(both ? '双彩虹！看我的' : '🌈 全消 ' + KINDS[Math.max(0, colors[0])] + '！');
const cells = clearWithSpecials(s.grid, seeds);
cells.forEach((p) => { s.grid[p[0]][p[1]] = -1; });
const pts = cells.length;
s.score += pts;
if (byMe) s.myScore += pts; else s.taScore += pts;
popClear(cells);
floatScore(cells, pts);
setTimeout(() => {
if (st !== s) return;
const maxDist = collapseAnimated();
setTimeout(() => {
if (st !== s) return;
s.lock = false;
if (cb) cb(true, pts);
}, Math.max(animMs(FALL_MS), animMs(fallSec(maxDist) * 1000 + 80)));
}, animMs(POP_MS));
}
function afterMove(byMe) {
if (st.score >= st.target) { endGame(); return; }
if (allMoves(st.grid).length === 0) {
reshuffle();
setStatus('🌀 没有能消的了，自动洗了个牌');
}
st.turn = byMe ? 2 : 1;
if (st.turn === 2) scheduleTaTurn(TURN_MIN + Math.random() * TURN_VAR);
else showTurnStatus();
}
function playerSwap(a, b) {
if (!st || !st.started || st.over || st.lock || st.turn !== 1) return;
sfxSwap();
doSwap(a, b, true, (ok) => {
if (!ok) { st.misPicks++; updateInfo(); }
afterMove(true);
});
}
function rollMode() {
const r = Math.random();
if (r < 0.55) return 'serious';
if (r < 0.8) return 'normal';
if (r < 0.93) return 'sandbag';
return 'blunder';
}
function scheduleTaTurn(delay) {
clearTimeout(thinkT);
setStatus(T(THINK_LINES[Math.floor(Math.random() * THINK_LINES.length)]));
thinkT = setTimeout(taTurn, Math.round(delay * fastMul()));
}
function taTurn() {
if (!st || st.over || st.turn !== 2 || st.lock) return;
st.taMode = rollMode();
const moves = allMoves(st.grid);
if (!moves.length) { endGame(); return; }
if (st.taMode === 'serious') {
moves.sort((x, y) => y.gain - x.gain);
exec(pick(moves.slice(0, 2)));
} else if (st.taMode === 'normal') {
moves.sort((x, y) => y.gain - x.gain);
exec(pick(moves.slice(0, 5)));
} else if (st.taMode === 'sandbag') {
moves.sort((x, y) => x.gain - y.gain);
exec(pick(moves.slice(0, Math.max(2, Math.ceil(moves.length / 2)))));
} else {
const a = [Math.floor(Math.random() * N), Math.floor(Math.random() * N)];
const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const d = pick(dirs);
const b = [a[0] + d[0], a[1] + d[1]];
if (b[0] >= 0 && b[0] < N && b[1] >= 0 && b[1] < N) {
const g2 = st.grid.map((row) => row.slice());
const t = g2[a[0]][a[1]]; g2[a[0]][a[1]] = g2[b[0]][b[1]]; g2[b[0]][b[1]] = t;
if (!findMatches(g2)) {
sfxBad();
setStatus(T('TA') + '点错了，重新选……');
taSay(pick(['哎呀手滑', '这格不对……']));
const ea = tileAt(a[0], a[1]);
if (ea) { ea.classList.add('m3-shake'); setTimeout(() => ea.classList.remove('m3-shake'), 300); }
setTimeout(() => {
if (!st || st.over) return;
exec(pick(moves));
}, Math.round(600 * fastMul()));
return;
}
}
exec(pick(moves));
}
function exec(mv) {
if (!mv) { st.turn = 1; showTurnStatus(); return; }
sfxSwap();
doSwap(mv.a, mv.b, false, () => {
if (st.score >= st.target) { endGame(); return; }
if (allMoves(st.grid).length === 0) reshuffle();
st.turn = 1;
showTurnStatus();
});
}
}
function endGame() {
st.over = true; st.turn = 0; st.lock = false;
clearTimeout(thinkT); thinkT = null;
const chem = chemNow();
const s = loadStats();
s.clears = (s.clears || 0) + 1;
s.bestChem = Math.max(s.bestChem || 0, chem);
s.lastDiff = st.diff;
saveStats(s);
sfxWin();
taSay(pick(['达标啦，配合不错！', '我们通关咯']));
var coinLine = '';
var dropLine = '';
try {
var COIN_CAP = 10400;
var dm = new Date();
var day = dm.getFullYear() + '-' + (dm.getMonth() + 1) + '-' + dm.getDate();
var ck = prefix() + ':ml2_coin_match3_' + day;
var cur = Number(localStorage.getItem(ck)) || 0;
if (cur < COIN_CAP) {
var mult = (typeof window.arcadeMult === 'function') ? window.arcadeMult('match3') : 1;
var real = Math.min(Math.round(DIFFS[st.diff].coin * mult), COIN_CAP - cur);
try { localStorage.setItem(ck, String(cur + real)); } catch (e2) {}
if (real > 0 && typeof window.giftWalletChange === 'function') {
if (window.giftWalletChange(real, real, '消消乐')) {
if (typeof window.arcadeMarkLuckyPlayed === 'function') window.arcadeMarkLuckyPlayed('match3');
coinLine = '🪙 双方心意币各 +¥' + (real / 100).toFixed(2) + (mult > 1 ? '（🍀 幸运 ×2）' : '');
}
}
}
} catch (e) {}
if (typeof window.arcadeTryDrop === 'function') {
try {
var dr = window.arcadeTryDrop('match3');
if (dr) { dropLine = '<div class="pong-end-stat">🌠 掉落限定摆件「' + dr.ico + ' ' + dr.name + '」！游乐室图鉴 +1</div>'; taSay('哇，掉了「' + dr.name + '」！'); }
} catch (e) {}
}
const body =
'<div class="pong-end-stat">🎯 达成 ' + st.score + ' / ' + st.target + ' 分</div>' +
'<div class="pong-end-stat">💕 默契 ' + chem + ' · 你 ' + st.myScore + ' · ' + T('TA') + ' ' + st.taScore + '</div>' +
'<div class="pong-end-stat">累计通关 ' + s.clears + ' 局 · 历史最佳默契 ' + s.bestChem + '</div>' +
(coinLine ? '<div class="pong-end-stat">' + coinLine + '</div>' : '') +
dropLine;
showOverlay('目标达成！', body, '再来一局');
if (startBtn) startBtn.textContent = '再来一局';
if (endBtn) endBtn.hidden = false;
setStatus('🎉 达成目标！默契 ' + chem);
try {
const m3Stats = ['🎯 达成 ' + st.score + ' / ' + st.target + ' 分', '💕 默契 ' + chem + ' · 你 ' + st.myScore + ' · {ta} ' + st.taScore,
'累计通关 ' + s.clears + ' 局 · 历史最佳默契 ' + s.bestChem].concat(coinLine ? [coinLine] : []).concat(dr ? ['🌠 掉落限定摆件「' + dr.ico + ' ' + dr.name + '」'] : []);
if (window.chatAddSystem) window.chatAddSystem(T('消消乐') + ' · 达成 ' + st.score + ' 分 · 默契 ' + chem, { special: 'match3', game: {
name: '消消乐',
outcome: 'clear',
result: '目标达成，通关啦！',
stats: m3Stats
} });
const fb = ['通关啦，配合不错。', '我们好默契呀。', '再来一局？'];
const pool = window.getInteractPool ? window.getInteractPool('游戏平局·回应', fb) : fb;
const say = pool.length ? pool[Math.floor(Math.random() * pool.length)] : ''; // #1515 整组停用＝静默（消消乐）
const cidAtEnd = prefix();
if (say) setTimeout(() => {
if (prefix() !== cidAtEnd) return;
try { if (window.chatAddIn) window.chatAddIn(say, { silent: true }); } catch (e) {}
}, 800);
} catch (e) {}
}
function showOverlay(title, body, btnText) {
if (!overlayEl) return;
if (ovTitleEl) ovTitleEl.innerHTML = title || '';
if (ovBodyEl) ovBodyEl.innerHTML = body || '';
if (startBtn && btnText) startBtn.textContent = btnText;
overlayEl.hidden = false;
}
function showStartOverlay() {
const s = loadStats();
const itemMode = !!(modeSel && modeSel.value === 'item');
showOverlay('消消乐',
'<div class="c4-start-tip">和 ' + T('TA') + ' 轮流交换相邻两格<br>凑成同款三连就消除，一起冲到目标分</div>' +
'<div class="c4-start-note">' + (itemMode
? '💣 道具模式：凑四连→↔️/↕️ · L/T 交叉→💥 · 五连→🌈；道具是消出来的，不是点一下就用——再把它交换进三连才自动引爆'
: '🌿 简单模式：经典三消、无道具（想玩道具：上方下拉切「💣 道具」，再开一局才生效）') +
'<br>🧰 道具 💡 提示：每局 3 次，点亮当前最赚的一步（点右上角 💡）' +
'<br>🎲 ' + T('TA') + '每回合状态随机——最优步 / 前五挑一 / 放水 / 手滑</div>' +
(s.clears > 0 ? '<div class="pong-end-stat">累计通关 ' + s.clears + ' 局 · 历史最佳默契 ' + s.bestChem + '</div>' : ''),
s.clears > 0 ? '再来一局' : '开始对局');
if (endBtn) endBtn.hidden = true;
}
function hideOverlay() { if (overlayEl) overlayEl.hidden = true; if (endBtn) endBtn.hidden = true; }
let swipeBase = null, swipeFired = false;
boardEl.addEventListener('pointerdown', (e) => {
const cell = e.target.closest('.m3-tile');
if (!cell || typeof cell._r !== 'number') { swipeBase = null; return; }
swipeBase = { x: e.clientX, y: e.clientY, r: cell._r, c: cell._c };
swipeFired = false;
});
boardEl.addEventListener('pointerup', (e) => {
if (!swipeBase) return;
const from = [swipeBase.r, swipeBase.c];
const dx = e.clientX - swipeBase.x, dy = e.clientY - swipeBase.y;
swipeBase = null;
const th = Math.max(12, cellPx / 2);
if (Math.abs(dx) < th && Math.abs(dy) < th) return;
if (!st || !st.started || st.over || st.lock || st.turn !== 1) return;
const dir = Math.abs(dx) > Math.abs(dy) ? [0, dx > 0 ? 1 : -1] : [dy > 0 ? 1 : -1, 0];
const r2 = from[0] + dir[0], c2 = from[1] + dir[1];
if (!inBoard(r2, c2)) return;
swipeFired = true;
playerSwap(from, [r2, c2]);
});
boardEl.addEventListener('pointercancel', () => { swipeBase = null; });
boardEl.addEventListener('click', (e) => {
e.stopPropagation();
if (swipeFired) { swipeFired = false; return; }   // 滑动交换后吞掉合成 click
const cell = e.target.closest('.m3-tile');
if (!cell) return;
const r = typeof cell._r === 'number' ? cell._r : 0;
const c = typeof cell._c === 'number' ? cell._c : 0;
if (!st || !st.started || st.over || st.lock || st.turn !== 1) return;
if (st.sel && st.sel[0] === r && st.sel[1] === c) {
st.sel = null;
cell.classList.remove('m3-sel');
sfxPick();
return;
}
if (!st.sel) {
st.sel = [r, c];
cell.classList.add('m3-sel');
sfxPick();
return;
}
const a = st.sel;
const dr = Math.abs(a[0] - r), dc = Math.abs(a[1] - c);
const adj = (dr === 1 && dc === 0) || (dr === 0 && dc === 1);
st.sel = null;
boardEl.querySelectorAll('.m3-sel').forEach((x) => x.classList.remove('m3-sel'));
if (!adj) {
st.sel = [r, c];
cell.classList.add('m3-sel');
sfxPick();
return;
}
playerSwap(a, [r, c]);
});
if (startBtn) startBtn.addEventListener('click', (e) => { e.stopPropagation(); newGame(); });
if (endBtn) endBtn.addEventListener('click', (e) => { e.stopPropagation(); closePanel(); });
if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closePanel(); });
if (diffSel) diffSel.addEventListener('change', () => {
const s = loadStats(); s.lastDiff = diffSel.value; saveStats(s);
if (st && st.started && !st.over) {
setStatus('下一局是' + ((DIFFS[diffSel.value] || DIFFS.normal).label) + '，点信息条红字立刻重开换');
updateInfo();
}
});
if (modeSel) {
modeSel.title = '模式开关（不是道具按钮）：切成「💣 道具」后，新开的这局才会消出道具；道具要靠交换引爆';
modeSel.addEventListener('change', () => {
const s = loadStats(); s.lastMode = modeSel.value === 'item' ? 'item' : 'simple'; saveStats(s);
setStatus(s.lastMode === 'item'
? '💣 道具模式已选：凑四连/L·T 交叉/五连时自动掉 ↔️↕️ 💥 🌈，再把它交换进三连就引爆（不是手动点用）'
: '🌿 简单模式已选：纯经典三消，不生成任何道具');
if (st && st.started && !st.over) { taSay('本局是' + modeLabel(st.mode) + '，点红字立刻重开换'); updateInfo(); }
else if (overlayEl && !overlayEl.hidden) showStartOverlay();   // 覆盖层开着：说明文字跟着模式换
});
}
if (hintBtn) hintBtn.addEventListener('click', (e) => {
e.stopPropagation();
if (!st || !st.started || st.over || st.lock || st.turn !== 1) return;
if (!(st.hints > 0)) { taSay('💡 提示用完啦，重开一局才恢复'); sfxBad(); return; }
st.hints--;
updateInfo();
const moves = allMoves(st.grid);
if (!moves.length) return;
moves.sort((x, y) => y.gain - x.gain);
const mv = moves[0];
[mv.a, mv.b].forEach((p) => {
const el = tileAt(p[0], p[1]);
if (el) { el.classList.remove('m3-hint'); void el.offsetWidth; el.classList.add('m3-hint'); }
});
sfxPick();
});
if (soundBtn) soundBtn.addEventListener('click', (e) => {
e.stopPropagation();
soundOn = !soundOn;
soundBtn.textContent = soundOn ? '🔊' : '🔇';
soundBtn.classList.toggle('pong-sound-off', !soundOn);
});
function setNames() {
let name = T('TA');
try {
const s = window.activeStore && window.activeStore();
name = (s && (s.get('lbl-partner') || s.get('cs-lbl-partner'))) || name;
} catch (e) {}
if (partnerNameEl) partnerNameEl.textContent = name;
}
window.openMatch3Panel = function () {
try { if (isFs) toggleFs(); } catch (e) {}
if (!st || !st.started) {
try {
const s = loadStats();
if (DIFFS[s.lastDiff] && diffSel) diffSel.value = s.lastDiff;
if (modeSel && (s.lastMode === 'item' || s.lastMode === 'simple')) modeSel.value = s.lastMode;
} catch (e) {}
}
panel.hidden = false;
try { setNames(); } catch (e) {}
try { if (st && st.started) fitBoard(); } catch (e) {}
if (st && st.started && !st.over) {
if (st.turn === 2 && !thinkT && !st.lock) scheduleTaTurn(TURN_MIN + Math.random() * TURN_VAR);
else if (st.turn === 1) showTurnStatus();
return;
}
showStartOverlay();
setStatus('点击「开始对局」');
};
function closePanel() {
clearTimeout(thinkT); thinkT = null;
if (dealT) { clearTimeout(dealT); dealT = null; if (st && st.lock) st.lock = false; }
if (panel) panel.hidden = true;
}
window.closeMatch3Panel = closePanel;
document.addEventListener('contact-switched', () => { try { closePanel(); st = null; /* #548u */ } catch (e) {} });
window.addEventListener('resize', () => { if (!panel.hidden) fitBoard(); });
(function bindEntry() {
const btn = document.getElementById('more-match3');
if (!btn) return;
btn.addEventListener('click', (e) => {
e.stopPropagation();
const mp = document.getElementById('chat-more-panel');
if (mp) mp.hidden = true;
hideSiblingPanels('chat-match3-panel');
try { if (window.closeAvlib) window.closeAvlib(); } catch (err) {}
try { if (window.closePongPanel) window.closePongPanel(); } catch (err) {}
try { openMatch3Panel(); } catch (err) {
try { panel.hidden = false; showStartOverlay(); setStatus('点击「开始对局」'); } catch (e2) {}
try { console.error('[match3] open failed', err); } catch (e2) {}
}
});
try {
if (window.MutationObserver) {
const SIBLING_IDS = siblingIds('chat-match3-panel');
const mo = new MutationObserver(() => {
if (panel.hidden) return;
for (let i = 0; i < SIBLING_IDS.length; i++) {
const el = document.getElementById(SIBLING_IDS[i]);
if (el && !el.hidden) { closePanel(); break; }
}
});
SIBLING_IDS.forEach((id) => { const el = document.getElementById(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ['hidden'] }); });
}
} catch (e) {}
})();
function siblingIds(self) {
return ['poke-card', 'emoji-panel', 'chat-search', 'chat-ask-panel', 'chat-divine-panel', 'chat-decision-panel', 'chat-gdecision-panel', 'chat-rps-panel', 'chat-rp-panel', 'chat-call-panel', 'chat-pong-panel', 'chat-snake-panel', 'chat-brick-panel', 'chat-c4-panel', 'chat-ms-panel', 'chat-fish-panel', 'chat-memory-panel', 'chat-gift-panel', 'chat-gomoku-panel', 'chat-linkup-panel', 'chat-match3-panel', 'chat-auction-panel', 'chat-arcade-panel', 'chat-more-panel'].filter((id) => id !== self);
}
function hideSiblingPanels(self) {
siblingIds(self).forEach((id) => { const el = document.getElementById(id); if (el) el.hidden = true; });
}
window.__m3Debug = {
st: () => st,
newGame: newGame,
doSwap: doSwap,
findRuns: findRuns,
findMatches: findMatches,
allMoves: allMoves,
taTurn: taTurn,
simulateClear: simulateClear,
clearWithSpecials: clearWithSpecials,
reshuffle: reshuffle,
colorOf: colorOf,
isRainbow: isRainbow,
showTurnStatus: showTurnStatus,
updateInfo: updateInfo,
BOMB_BASE: BOMB_BASE,
RAINBOW: RAINBOW,
LINE_H: LINE_H,
LINE_V: LINE_V,
fast: false
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("match3.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("match3.js"); try { console.error("[JS] match3.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[match3.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/auction.js ===== */
(function () { try {
(function () {
const panel = document.getElementById('chat-auction-panel');
if (!panel) return;
const stageEl = document.getElementById('au-stage');
const itemEl = document.getElementById('au-item');
const lotEl = document.getElementById('au-lot');
const balanceEl = document.getElementById('au-balance');
const statusEl = document.getElementById('au-status');
const overlayEl = document.getElementById('au-overlay');
const ovTitleEl = document.getElementById('au-ov-title');
const ovBodyEl = document.getElementById('au-ov-body');
const startBtn = document.getElementById('au-btn-start');
const endBtn = document.getElementById('au-btn-end');
const bid1Btn = document.getElementById('au-bid1');
const bid5Btn = document.getElementById('au-bid5');
const bid13Btn = document.getElementById('au-bid13');
const passBtn = document.getElementById('au-pass');
const bagBtn = document.getElementById('au-bag');
const soundBtn = document.getElementById('au-sound');
const closeBtn = document.getElementById('au-close');
const fsBtn = document.getElementById('au-fs');
const helpBtn = document.getElementById('au-help-btn');
const helpOverlay = document.getElementById('au-help');
const helpClose = document.getElementById('au-help-close');
const introEl = document.getElementById('au-intro');
const introStepsEl = document.getElementById('au-intro-steps');
const introStatEl = document.getElementById('au-intro-stat');
const introStart = document.getElementById('au-intro-start');
const introHelp = document.getElementById('au-intro-help');
const introExit = document.getElementById('au-intro-exit');
const walletHintEl = document.getElementById('au-wallet-hint');
const historyBtn = document.getElementById('au-history');
const addBtn = document.getElementById('au-add');
function showHelp() { if (helpOverlay) helpOverlay.hidden = false; }
function hideHelp() { if (helpOverlay) helpOverlay.hidden = true; }
function showIntro() { if (introEl) introEl.hidden = false; }
function hideIntro() { if (introEl) introEl.hidden = true; }
if (helpBtn) helpBtn.addEventListener('click', (e) => { e.stopPropagation(); showHelp(); });
if (helpClose) helpClose.addEventListener('click', (e) => { e.stopPropagation(); hideHelp(); });
if (introStart) introStart.addEventListener('click', (e) => { e.stopPropagation(); newSession(); });
if (introHelp) introHelp.addEventListener('click', (e) => { e.stopPropagation(); showHelp(); });
if (introExit) introExit.addEventListener('click', (e) => { e.stopPropagation(); closePanel(); });
let isFs = false;
function toggleFs() {
isFs = !isFs;
panel.classList.toggle('game-fs', isFs);
if (fsBtn) fsBtn.textContent = isFs ? '⤢' : '⛶';
setTimeout(() => { try { if (typeof fitBoard === 'function') fitBoard(); } catch (e) {} }, 60);
}
if (fsBtn) fsBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleFs(); });
const partnerNameEl = document.getElementById('au-partner-name');
const STEP1 = 100, STEP5 = 500, STEP13 = 1314;      // 加价档（分）
const POOL = [
{ ico: '🌹', name: '永生玫瑰', desc: '不会枯的那种', base: 520, wish: '花会谢，心意不会。' },
{ ico: '🧸', name: 'Mochi 玩偶', desc: '捏起来很解压', base: 900, wish: '想我的时候就捏捏它。' },
{ ico: '🧋', name: '奶茶年卡', desc: '每天一杯半糖去冰', base: 1314, wish: '第一杯请你喝。' },
{ ico: '🎧', name: '降噪耳机', desc: '世界的开关', base: 1990, wish: '戴上就是我的世界。' },
{ ico: '🎮', name: '复古掌机', desc: '内置 520 个小游戏，猜猜是什么', base: 2600, wish: '双人游戏留给你。', mystery: 1 },
{ ico: '📷', name: '拍立得', desc: '把此刻留住', base: 3130, wish: '第一张拍你。' },
{ ico: '⌚', name: '情侣对表', desc: '一对，走时一致，猜猜是什么', base: 5200, wish: '以后时间一起过。', mystery: 1 },
{ ico: '🧣', name: '手织围巾', desc: '织错的针脚都是心意', base: 1314, wish: '歪的地方是我想你。' },
{ ico: '🍰', name: '下午茶券', desc: '双人份，周末有效', base: 520, wish: '周末不见不散。' },
{ ico: '🎫', name: '演唱会门票', desc: '两张，你偶像的，猜猜是什么', base: 3999, wish: '合唱那首你跑调的。', mystery: 1 },
{ ico: '💐', name: '全明星花束', desc: '什么花都有一点', base: 1314, wish: '像你，什么都好。' },
{ ico: '💎', name: '小钻戒', desc: '别紧张，不是那种……大概', base: 9999, wish: '先占个位置。', mystery: 1 }
];
const TA_MODES = {
eager:  { factor: 1.5,  stepPref: [STEP5, STEP13, STEP13], talk: '眼睛亮了，志在必得', calls: ['跟！这件我要定了', '就这点诚意？接着', '休想从我手里抢走'] },
normal: { factor: 1.15, stepPref: [STEP1, STEP5, STEP13],  talk: '掂了掂这件的分量', calls: ['这件我挺喜欢的', '我掂量着值这个价', '那我也加一点'] },
stingy: { factor: 0.7,  stepPref: [STEP1, STEP1, STEP5],   talk: '皱着眉算了算', calls: ['唔……勉强跟一手', '快超预算了呀', '再贵我就撤了'] },
bluff:  { factor: 1.2,  stepPref: [STEP13, STEP5, STEP5],  talk: '一路跟得飞快，像真想要', calls: ['加价不加价？跟', '气势不能输', '谁怕谁呀'] }
};
const TALK_MIN = 850, TALK_VAR = 900;
const LOTS_PER_SESSION = 3;
const T = window.taFit || function (x) { return x; };
function prefix() { return (window.activePrefix && window.activePrefix()) || 'xy-home-v2'; }
function fastMul() { return (window.__auDebug && window.__auDebug.fast) ? 0.05 : 1; }
function pick(arr) { return arr && arr.length ? arr[Math.floor(Math.random() * arr.length)] : null; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function yuan(fen) { return '¥' + (fen / 100).toFixed(2); }
function yuanC(fen) { const v = fen / 100; return Number.isInteger(v) ? '¥' + v : '¥' + v.toFixed(2); } // #321 整数省略 .00，按钮直白些
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
const RARITY = [['普通', 'au-r0'], ['稀有', 'au-r1'], ['SSR', 'au-r2']];
function rarityOf(item) { const r = (item && item.base >= 5000) ? 2 : (item && item.base >= 2600) ? 1 : 0; return { label: RARITY[r][0], cls: RARITY[r][1] }; }
function buzz(p) {
try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {}
try { window.__auDebug.lastBuzz = p; } catch (e) {}
}
function splitKey(key) {
const i = key.lastIndexOf(':');
return i > 0 ? [key.slice(0, i), key.slice(i + 1)] : ['xy-home-v2', key];
}
function lsGet(key) {
const [p, k] = splitKey(key);
if (typeof window.xyStore === 'function') {
try { return window.xyStore(p).get(k); } catch (e) {}
}
try { return localStorage.getItem(key); } catch (e) { return null; }
}
function persist(key, val) {
const s = typeof val === 'string' ? val : JSON.stringify(val);
const [p, k] = splitKey(key);
if (typeof window.xyStore === 'function') {
try { window.xyStore(p).set(k, s); return true; } catch (e) {}
}
let ok = false;
try { localStorage.setItem(key, s); ok = true; } catch (e) {}
try { if (typeof window.idbSet === 'function') window.idbSet(key, val); } catch (e) {}
return ok;
}
function historyKey() { return prefix() + ':auction-history'; }
function loadHistory() { try { const a = JSON.parse(lsGet(historyKey()) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function recordHistory(item, price, who) {
const h = loadHistory();
h.unshift({ t: Date.now(), ico: item.ico, img: item.img || '', name: item.name, price: price, who: who, rarity: rarityOf(item).label });
if (h.length > 60) h.length = 60;
persist(historyKey(), h);
}
function customKey() { return prefix() + ':auction-custom'; }
function loadCustom() { try { const a = JSON.parse(lsGet(customKey()) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function saveCustom(a) { try { if (a.length > 20) a.length = 20; return persist(customKey(), a); } catch (e) { return false; } }
function activePool() {
return POOL.concat(loadCustom().map((c) => ({ ico: c.ico, img: c.img || '', name: c.name, desc: c.desc, base: c.base, wish: c.wish, mystery: c.mystery || 0, custom: 1 })));
}
let audioCtx = null;
let soundOn = true;
try { soundOn = localStorage.getItem('xy-home-v2:au-sound') !== '0'; } catch (e) {} // #343 音效偏好全局记忆（非联系人维度）
function beep(freq, dur, vol) {
if (!soundOn) return;
try {
if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
if (audioCtx.state === 'suspended' && audioCtx.resume) audioCtx.resume().catch(function () {});
const o = audioCtx.createOscillator(), g = audioCtx.createGain();
o.frequency.value = freq; o.type = 'sine';
g.gain.value = vol || 0.16;
o.connect(g); g.connect(audioCtx.destination);
const t = audioCtx.currentTime;
g.gain.setValueAtTime(g.gain.value, t);
g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
o.start(t); o.stop(t + dur);
} catch (e) {}
}
const sfxBid = () => beep(520, 0.07, 0.15);
const sfxHammer = () => { beep(880, 0.08, 0.18); setTimeout(() => beep(520, 0.12, 0.16), 90); };
const sfxLose = () => beep(300, 0.12, 0.14);
const sfxWin = () => { beep(660, 0.14, 0.2); setTimeout(() => beep(880, 0.2, 0.2), 130); };
function walletOk() { return typeof window.giftWalletGet === 'function' && typeof window.giftWalletSet === 'function'; }
function myBalance() {
try { const w = window.giftWalletGet(); return (w && Number(w.myBalance)) || 0; } catch (e) { return 0; }
}
function walletDeduct(fen) {
try {
const w = window.giftWalletGet();
if (!w || (Number(w.myBalance) || 0) < fen) return false;
w.myBalance = (Number(w.myBalance) || 0) - fen;
window.giftWalletSet(w);
return true;
} catch (e) { return false; }
}
function statsKey() { return prefix() + ':auction-stats'; }
function loadStats() {
const d = { sessions: 0, myWins: 0, taWins: 0, spentFen: 0 };
try {
const raw = lsGet(statsKey());
if (raw) { const v = JSON.parse(raw); if (v && typeof v === 'object') return Object.assign(d, v); }
} catch (e) {}
return d;
}
function saveStats(s) { persist(statsKey(), s); }
function bagKey() { return prefix() + ':auction-items'; }
function loadBag() {
try { const a = JSON.parse(lsGet(bagKey()) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
function saveBag(a) { persist(bagKey(), a); }
function giftsKey() { return prefix() + ':au-gifts-pending'; }
function loadPending() { try { const a = JSON.parse(lsGet(giftsKey()) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function savePending(a) { persist(giftsKey(), a); }
let giftTimer = null;
function checkGifts() {
const pend = loadPending();
if (!pend.length) return;
const now = Date.now();
let delivered = 0;
const rest = [];
pend.forEach((p) => {
if (p.due <= now) {
const bag = loadBag();
bag.unshift({ ico: p.ico, img: p.img || '', name: p.name, fen: 0, ts: Date.now(), from: 'ta' });
saveBag(bag);
delivered++;
try { if (window.chatAddIn) window.chatAddIn(T('TA') + ' 把之前拍走的「' + p.name + '」寄给你了，纸条上写：拍品该物归原主呀', {}); } catch (e) {}
} else rest.push(p);
});
if (rest.length !== pend.length) savePending(rest);
if (delivered && statusEl && !panel.hidden) setStatus('📬 ' + T('TA') + ' 寄来了 ' + delivered + ' 件拍品，已收进 🎒');
if (delivered && bagOpen) { try { showBag(); } catch (e) {} }
}
let st = null;
let thinkT = null;
let bagOpen = false; // #343/#346 背包覆盖层是否开着（寄到重渲染判定用）
function newState() {
const lots = shuffle(activePool()).slice(0, LOTS_PER_SESSION);
return {
started: false,
over: false,           // 一场是否结束
lots: lots,            // 本场拍品
idx: 0,                // 当前第几件
phase: 'idle',         // idle / bidding / done
cur: 0,                // 当前出价（分）
leader: 'none',        // none / you / ta
mode: 'normal',        // TA 本件状态
limit: 0,              // TA 心理价位（分）
spent: 0, myWins: 0, taWins: 0, passed: 0
};
}
function renderLot() {
const item = st.lots[st.idx];
if (lotEl) lotEl.textContent = '第 ' + (st.idx + 1) + ' / ' + st.lots.length + ' 件';
if (balanceEl) balanceEl.textContent = walletOk() ? '心意币 ' + yuan(myBalance()) : '心意币 —';
if (itemEl) {
let bidTxt;
if (st.leader === 'none') bidTxt = '起拍价 ' + yuan(st.cur);
else if (st.leader === 'you') bidTxt = '你的出价 ' + yuan(st.cur);
else bidTxt = esc(T('TA')) + ' 出价 ' + yuan(st.cur);
const auImg = item.mystery ? '' : auSafeImg(item.img);
const showIco = item.mystery ? '\u{1F381}' : auImg ? '<img class="au-ico-img" src="' + auImg + '" alt="">' : item.ico;
const showName = item.mystery ? '神秘拍品' : esc(item.name);
const leadCls = st.leader === 'you' ? ' au-lead-you' : st.leader === 'ta' ? ' au-lead-ta' : '';
itemEl.innerHTML =
'<div class="au-ico">' + showIco + '</div>' +
'<div class="au-name">' + showName + '</div>' +
'<div class="au-desc">' + esc(item.desc) + '</div>' +
'<div class="au-bid' + leadCls + '">' + bidTxt + '</div>';
}
updateBidBtns();
if (itemEl) { itemEl.classList.remove('au-in'); void itemEl.offsetWidth; itemEl.classList.add('au-in'); }
}
function lotActive() { return st && st.started && !st.over && st.phase === 'bidding'; }
function updateBidBtns() {
const STEPSa = [STEP1, STEP5, STEP13];
const bidBtns = [bid1Btn, bid5Btn, bid13Btn];
const cur = (st && typeof st.cur === 'number') ? st.cur : 0;
bidBtns.forEach((b, i) => { if (b && st) { b.textContent = '出 ' + yuanC(cur + STEPSa[i]); } });
const waiting = lotActive() && st.leader === 'you' && !!thinkT;
const on = lotActive() && !waiting && walletOk() && myBalance() >= st.cur + STEP1;
bidBtns.forEach((b) => { if (b) b.disabled = !on; });
if (passBtn) {
passBtn.disabled = !lotActive() || waiting;
passBtn.textContent = (lotActive() && st.leader === 'you') ? ('落槌 · ' + yuanC(st.cur)) : '放弃这件';
}
bidBtns.forEach((b, i) => {
if (b && on) {
const step = STEPSa[i];
b.disabled = myBalance() < st.cur + step;
}
});
if (walletHintEl) {
const noWallet = lotActive() && !walletOk();
const noBalance = lotActive() && walletOk() && myBalance() < st.cur + STEP1;
walletHintEl.hidden = !(noWallet || noBalance);
walletHintEl.textContent = noWallet
? '心意币账本还没就绪，先去心意集市逛逛吧'
: (noBalance ? '心意币不够出这一价了——去集市补点心意币，或点「放弃这件」' : '');
}
}
function setStatus(html) { if (statusEl) statusEl.innerHTML = html; }
let bubbleT = null;
function taSay(text) {
if (!stageEl) return;
try {
let b = stageEl.querySelector('.tg-bubble');
if (!b) { b = document.createElement('div'); b.className = 'tg-bubble'; stageEl.appendChild(b); }
b.textContent = text;
b.classList.remove('show'); void b.offsetWidth; b.classList.add('show');
clearTimeout(bubbleT);
bubbleT = setTimeout(() => { try { b.classList.remove('show'); } catch (e) {} }, 1600);
} catch (e) {}
}
function newSession() {
clearTimeout(thinkT); thinkT = null;
st = newState();
st.started = true;
hideOverlay();
hideIntro();   // #321 收掉开场全屏教学，别挡着拍品
hideHelp();   // #321 收掉详细玩法
openLot();
}
function openLot() {
st.phase = 'bidding';
hideOverlay();   // #343 上一件的结果浮层必须收掉——原先漏收，「下一件」后新拍品被结果层盖住点不了
if (endBtn) endBtn.hidden = true;
const r = Math.random();
st.mode = r < 0.25 ? 'eager' : r < 0.6 ? 'normal' : r < 0.85 ? 'stingy' : 'bluff';
const item = st.lots[st.idx];
st.cur = item.base;
st.leader = 'none';
let factor = TA_MODES[st.mode].factor;
st.lucky = (typeof window.arcadeMult === 'function') && window.arcadeMult('auction') === 2;
if (st.lucky) factor *= 0.8;   // #301 幸运拍卖：TA 今天手松，价位打八折
st.limit = Math.max(100, Math.round(item.base * factor / 10) * 10);
renderLot();
if (st.lucky) {
if (typeof window.arcadeMarkLuckyPlayed === 'function') window.arcadeMarkLuckyPlayed('auction');
setStatus('🍀 今日幸运拍卖：' + T('TA') + '今天手松——' + TA_MODES[st.mode].talk + '，你来出价');
} else {
setStatus('槌起！' + T('TA') + TA_MODES[st.mode].talk + '——你来出价');
}
}
function myBid(step) {
if (!lotActive()) return;
placeBid(st.cur + step);
}
function placeBid(newCur) {
if (!lotActive()) return;
const bal = myBalance();
if (!walletOk() || bal < newCur) { setStatus('心意币不够这个价——去心意集市补点吧'); updateBidBtns(); return; }
st.cur = newCur;
st.leader = 'you';
sfxBid();
renderLot();
scheduleTaThink('TA低头想了想……');
}
function customBidModal() {
if (!lotActive() || !walletOk() || typeof window.openModal !== 'function') return;
const minFen = st.cur + STEP1;
const ctl = window.openModal('自定义出价', String(minFen / 100), function (v) {
const fen = Math.round(parseFloat(String(v).replace(/[^\d.]/g, '')) * 100);
if (!fen || fen < minFen) { ctl.stay(); ctl.text(''); ctl.ph('至少要比当前价多 ¥1（≥' + yuanC(minFen) + '）'); return; }
placeBid(fen);
}, { inputmode: 'decimal', placeholder: '直接压上这个价（≥' + yuanC(minFen) + '）' });
try { if (ctl) ctl.okText('压价'); } catch (e) {}
}
function myPass() {
if (!lotActive()) return;
if (st.leader === 'you') {
const price = st.cur;
const item = st.lots[st.idx];
try {
if (typeof window.openModal === 'function') {
const ctl = window.openModal('确认落槌', '', function () { hammer(); }, {
noInput: true,
staticText: '以 ' + yuanC(price) + ' 拍下「' + item.ico + ' ' + esc(item.name) + '」？心意币将真实扣减，落槌不可撤回。'
});
try { if (ctl && ctl.okText) ctl.okText('落槌成交'); } catch (e2) {}
return;
}
} catch (e2) {}
hammer();
return;
}
if (st.limit >= st.cur) { taTake(); return; }
passLot();
}
function scheduleTaThink(line) {
clearTimeout(thinkT);
setStatus(T(line));
updateBidBtns();
thinkT = setTimeout(taThink, Math.round((TALK_MIN + Math.random() * TALK_VAR) * fastMul()));
}
function taThink() {
clearTimeout(thinkT); thinkT = null;
if (!st || !st.started || st.over || st.phase !== 'bidding') return;
const m = TA_MODES[st.mode];
if (st.mode === 'bluff' && st.cur >= st.limit && Math.random() < 0.35) { taFold(); return; }
if (st.cur < st.limit) {
let step = pick(m.stepPref) || STEP1;
let bid = st.cur + step;
if (st.mode !== 'eager' && bid > st.limit) bid = st.limit;
st.cur = Math.max(bid, st.cur + STEP1);
st.leader = 'ta';
sfxBid();
renderLot();
taSay(pick(m.calls));
setStatus(T('TA') + '举牌：' + yuan(st.cur) + '——到你出价了');
updateBidBtns();
} else {
if (st.mode === 'bluff') taSay(pick(['好吧，被你看穿了', '其实……也就那样']));
taFold();
}
}
function taFold() {
if (st.leader === 'you') { hammer('you'); return; }
passLot();
}
function taTake() {
st.phase = 'done';
clearTimeout(thinkT); thinkT = null;
st.taWins++;
sfxLose();
const s = loadStats();
s.taWins = (s.taWins || 0) + 1;
saveStats(s);
const item = st.lots[st.idx];
sfxHammer();
buzz(80);                 // #348 被抢走震动
recordHistory(item, st.cur, 'ta');
try {
const pend = loadPending();
pend.push({ ico: item.ico, img: item.img || '', name: item.name, due: Date.now() + (2 + Math.floor(Math.random() * 3)) * 86400000 });
savePending(pend);
} catch (e) {}
const rt = rarityOf(item);
showOverlay(T('TA') + '拍得了',
'<div class="au-ov-ico">' + item.ico + '</div>' +
'<div class="pong-end-stat"><span class="au-rare ' + rt.cls + '">' + rt.label + '</span> ' + esc(item.name) + ' · ' + yuan(st.cur) + ' 归 ' + esc(T('TA')) + '</div>' +
'<div class="pong-end-stat">📬 不过 TA 拍走的拍品，过几天会寄回给你</div>',
st.idx + 1 < st.lots.length ? '下一件' : '结算', 'ta');
setStatus(esc(T('TA')) + '把「' + esc(item.name) + '」抱走了');
try {
const fb = ['这件归我啦。', '嘿嘿，到手。', '眼光不错吧。'];
const pool = window.getInteractPool ? window.getInteractPool('游戏胜利·回应', fb) : fb;
const say = pool.length ? pool[Math.floor(Math.random() * pool.length)] : ''; // #1515 整组停用＝静默（TA 抱走）
const cid1 = prefix();
if (say) setTimeout(() => {
if (prefix() !== cid1) return;
try { if (window.chatAddIn) window.chatAddIn(say, { silent: true }); } catch (e) {}
}, 800);
} catch (e) {}
nextLotBtn();
}
function passLot() {
st.phase = 'done';
clearTimeout(thinkT); thinkT = null;
st.passed++;
const item = st.lots[st.idx];
recordHistory(item, st.cur, 'pass');
showOverlay('流拍了',
'<div class="au-ov-ico">' + item.ico + '</div>' +
'<div class="pong-end-stat">' + esc(item.name) + ' 没人要，收回仓库</div>',
st.idx + 1 < st.lots.length ? '下一件' : '结算', 'pass');
setStatus('「' + esc(item.name) + '」流拍了');
try {
const fb = ['这玩意没人要啊。', '亏本了亏本了。'];
const pool = window.getInteractPool ? window.getInteractPool('游戏平局·回应', fb) : fb;
const say = pool.length ? pool[Math.floor(Math.random() * pool.length)] : ''; // #1515 整组停用＝静默（流拍）
const cid2 = prefix();
if (say) setTimeout(() => {
if (prefix() !== cid2) return;
try { if (window.chatAddIn) window.chatAddIn(say, { silent: true }); } catch (e) {}
}, 800);
} catch (e) {}
nextLotBtn();
}
function hammer() {
if (!st || st.phase !== 'bidding') return;   // FIX 2026-09-16：确认弹窗期间 TA 可能已折价落槌，防二次扣款
st.phase = 'done';
clearTimeout(thinkT); thinkT = null;
const item = st.lots[st.idx];
if (!walletDeduct(st.cur)) {
showOverlay('扣款失败', '<div class="pong-end-stat">心意币余额不够了，这件不算了</div>', st.idx + 1 < st.lots.length ? '下一件' : '结算');
nextLotBtn();
return;
}
st.myWins++;
st.spent += st.cur;
const s = loadStats();
s.myWins = (s.myWins || 0) + 1;
s.spentFen = (s.spentFen || 0) + st.cur;
const bag = loadBag();
bag.push({ ico: item.ico, img: item.img || '', name: item.name, fen: st.cur, ts: Date.now(), rarity: rarityOf(item).label });
if (!persist(bagKey(), bag) || !persist(statsKey(), s)) {
walletDeduct(-st.cur);
st.myWins--; st.spent -= st.cur;
showOverlay('存储失败', '<div class="pong-end-stat">本地存储暂时不可用，这件没拍成，心意币已退回</div>', st.idx + 1 < st.lots.length ? '下一件' : '结算');
nextLotBtn();
return;
}
sfxWin(); sfxHammer();
buzz([30, 40, 80]);       // #348 落槌成交震动
recordHistory(item, st.cur, 'you');
taSay(pick(['被你拍走了…', '亏了亏了', '那件我本来想要来着']));
if (balanceEl) balanceEl.textContent = walletOk() ? '心意币 ' + yuan(myBalance()) : '心意币 —';
const rt = rarityOf(item);
showOverlay('落槌！',
'<div class="au-ov-ico">' + item.ico + '</div>' +
'<div class="pong-end-stat"><span class="au-rare ' + rt.cls + '">' + rt.label + '</span> ' + esc(item.name) + ' · ' + yuan(st.cur) + ' 拍下</div>' +
'<div class="pong-end-stat">💌 ' + esc(item.wish) + '</div>' +
'<div class="pong-end-stat">已收进 🎒 小收藏（剩 ' + yuan(myBalance()) + '）· 可在 🎒 里转赠给 ' + esc(T('TA')) + '</div>',
st.idx + 1 < st.lots.length ? '下一件' : '结算', 'win');
setStatus('「' + esc(item.name) + '」是你的了，花了 ' + yuan(st.cur));
try {
const fb = ['被你拍走了…', '亏了亏了。', '那件本来我想要来着。'];
const pool = window.getInteractPool ? window.getInteractPool('游戏失败·回应', fb) : fb;
const say = pool.length ? pool[Math.floor(Math.random() * pool.length)] : ''; // #1515 整组停用＝静默（被拍走）
const cid0 = prefix();
if (say) setTimeout(() => {
if (prefix() !== cid0) return;
try { if (window.chatAddIn) window.chatAddIn(say, { silent: true }); } catch (e) {}
}, 800);
} catch (e) {}
try {
const auDrop = (typeof window.arcadeTryDrop === 'function') ? window.arcadeTryDrop('auction') : null;
if (auDrop) taSay('还掉了「' + auDrop.name + '」！游乐室图鉴 +1');
} catch (e) {}
nextLotBtn();
}
function nextLotBtn() {
if (startBtn) startBtn.textContent = st.idx + 1 < st.lots.length ? '下一件' : '结算';
if (endBtn) endBtn.hidden = false;
}
function advance() {
if (!st) return;
if (st.idx + 1 < st.lots.length) {
st.idx++;
openLot();
} else {
endSession();
}
}
function endSession() {
st.over = true;
st.phase = 'idle';
const s = loadStats();
s.sessions = (s.sessions || 0) + 1;
saveStats(s);
showSummary();
try {
let txt = T('心意币拍卖会') + ' · ';
if (st.myWins) txt += '拍下 ' + st.myWins + ' 件 ' + yuan(st.spent);
else txt += '空手而归';
if (st.taWins) txt += ' · ' + T('TA') + ' 拍走 ' + st.taWins + ' 件';
const auRes = st.myWins >= st.taWins ? (st.myWins ? '拍下 ' + st.myWins + ' 件！' : '谁也没拍到') : '{ta} 拍走 ' + st.taWins + ' 件';
if (window.chatAddSystem) window.chatAddSystem(txt, { special: 'auction', game: {
name: '心意币拍卖会',
outcome: st.myWins > st.taWins ? 'win' : st.taWins > st.myWins ? 'lose' : 'draw',
result: auRes,
stats: ['我拍下 ' + st.myWins + ' 件 · 花了 ' + yuan(st.spent), '{ta} 拍走 ' + st.taWins + ' 件', '本场 ' + st.lots.length + ' 件拍品 · 累计 ' + s.sessions + ' 场']
} });
} catch (e) {}
}
function showSummary() {
const s = loadStats();
showOverlay('本场结束',
'<div class="pong-end-stat">你拍得 ' + st.myWins + ' 件 · 花了 ' + yuan(st.spent) + '</div>' +
'<div class="pong-end-stat">' + T('TA') + ' 拍走 ' + st.taWins + ' 件 · 流拍 ' + st.passed + ' 件</div>' +
'<div class="pong-end-stat">累计 ' + s.sessions + ' 场 · 🎒 收藏 ' + loadBag().length + ' 件</div>',
'再来一场');
if (startBtn) startBtn.textContent = '再来一场';
if (endBtn) endBtn.hidden = false;
setStatus('本场结束，点击「再来一场」');
}
function bagRarity(it) {
if (it.rarity) return { label: it.rarity, cls: it.rarity === 'SSR' ? 'au-r2' : it.rarity === '稀有' ? 'au-r1' : 'au-r0' };
let src = null;
try { src = POOL.concat(loadCustom()).find((c) => c.name === it.name) || null; } catch (e) {}
const r = rarityOf(src || { base: it.fen || 0 });
return { label: r.label, cls: r.cls };
}
function bagDate(ts) { try { const d = new Date(ts); return (d.getMonth() + 1) + '月' + d.getDate() + '日'; } catch (e) { return ''; } }
function showBag() {
bagOpen = true;
const bag = loadBag();
let body;
if (!bag.length) {
body = '<div class="au-bag-empty">' +
'<div class="au-bag-empty-ico">🎒</div>' +
'<div class="au-bag-empty-t">还什么都没拍到</div>' +
'<div class="au-bag-empty-s">开一场拍卖会，把第一件宝贝抱回来</div>' +
'<button class="pong-overlay-btn au-bag-empty-btn" type="button">开始拍卖</button></div>';
} else {
const s = loadStats();
let taCnt = 0;
bag.forEach((it) => { if (it.from === 'ta') taCnt++; });
const stat = '共 <b>' + bag.length + '</b> 件 · 累计花费 <b>' + yuan(s.spentFen || 0) + '</b>' +
(taCnt ? ' · ' + esc(T('TA')) + ' 寄回 <b>' + taCnt + '</b> 件' : '');
body = '<div class="au-bag-stat">' + stat + '</div><div class="au-bag-grid">' +
bag.map((it, i) => {
const rt = bagRarity(it);
const frame = rt.cls === 'au-r2' ? ' au-bag-ssr' : rt.cls === 'au-r1' ? ' au-bag-rare' : '';
const foot = it.from === 'ta'
? '<div class="au-bag-meta au-bag-from-ta">📬 ' + esc(T('TA')) + ' 寄来的</div>'
: '<div class="au-bag-meta">' + yuan(it.fen) + ' 拍下 · ' + bagDate(it.ts) + '</div>' +
'<button class="pong-overlay-btn au-send-btn au-bag-send" data-i="' + i + '" type="button">送' + esc(T('TA')) + '</button>';
return '<div class="au-bag-card' + frame + '">' +
'<span class="au-rare ' + rt.cls + ' au-bag-badge">' + rt.label + '</span>' +
'<div class="au-bag-tile">' + (auSafeImg(it.img) ? '<img class="au-bag-img" src="' + auSafeImg(it.img) + '" alt="">' : it.ico) + '</div>' +
'<div class="au-bag-name">' + esc(it.name) + '</div>' + foot + '</div>';
}).join('') + '</div>';
}
showOverlay('🎒 拍品收藏（' + bag.length + '）', body, '返回', '', true);
if (startBtn) startBtn.textContent = '返回'; // #346 统一返回语义：场次中回竞价、结算后回本场汇总
if (endBtn) endBtn.hidden = !(st && st.started && !st.over);
}
function showHistory() {
const h = loadHistory();
const fmt = (t) => { const d = new Date(t); return (d.getMonth() + 1) + '月' + d.getDate() + '日'; };
const whoTxt = { you: '你拍得', ta: T('TA') + '拍走', pass: '流拍' };
const cls = (r) => r === 'SSR' ? 'au-r2' : r === '稀有' ? 'au-r1' : 'au-r0';
const body = h.length
? h.map((it) => '<div class="pong-end-stat au-hist-row"><span class="au-rare ' + cls(it.rarity) + '">' + (it.rarity || '普通') + '</span> ' + (auSafeImg(it.img) ? '<img class="au-hist-img" src="' + auSafeImg(it.img) + '" alt="">' : it.ico) + ' ' + esc(it.name) + ' · ' + (it.who === 'pass' ? '流拍' : yuan(it.price)) + ' · ' + (whoTxt[it.who] || '') + ' · ' + fmt(it.t) + '</div>').join('')
: '<div class="pong-end-stat">还没拍过任何东西</div>';
showOverlay('📜 拍卖记录（' + h.length + '）', body, '返回', '', true);
if (startBtn) startBtn.textContent = '返回';
if (endBtn) endBtn.hidden = !(st && st.started && !st.over);
}
const ED_ICOS = ['🎁', '💎', '🧸', '🌈', '🏮', '⭐', '🎧', '🎀', '🧿', '🌙', '✈️', '🎫', '🍰', '🕯️', '🎮', '⚽', '🎨', '🍫', '🧶', '🔮', '🍵', '🪁', '🐚', '🌻'];
const edEl = document.getElementById('au-editor');
const edTitleEl = document.getElementById('au-ed-title');
const edPreviewEl = document.getElementById('au-ed-preview');
const edGridEl = document.getElementById('au-ed-grid');
const edImgPrevEl = document.getElementById('au-ed-imgprev');
const edImgBtn = document.getElementById('au-ed-imgbtn');
const edImgClearBtn = document.getElementById('au-ed-imgclear');
const edNameEl = document.getElementById('au-ed-name');
const edDescEl = document.getElementById('au-ed-desc');
const edBaseEl = document.getElementById('au-ed-base');
const edWishEl = document.getElementById('au-ed-wish');
const edMysteryEl = document.getElementById('au-ed-mystery');
const edHintEl = document.getElementById('au-ed-hint');
const edLibEl = document.getElementById('au-ed-lib');
const edDelBtn = document.getElementById('au-ed-del');
const edCancelBtn = document.getElementById('au-ed-cancel');
const edSaveBtn = document.getElementById('au-ed-save');
const edCloseBtn = document.getElementById('au-ed-close');
let ed = null; // { idx:null|number, ico, img, mysteryOn }——文本字段以 DOM 为准，这里只存非文本态
function auSafeImg(s) {
return typeof s === 'string' && s.length <= 1200000 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(s) ? s : '';
}
function compressAuImg(src) {
if (!window.mochiImgCompressTo) return Promise.resolve(null);
return window.mochiImgCompressTo(src, { maxSide: 480, quality: 0.85, mime: 'image/jpeg', opaque: true, tag: 'au-img' });
}
function edHint(msg) {
if (!edHintEl) return;
edHintEl.textContent = msg || '';
edHintEl.hidden = !msg;
}
function edVal(el) { return el ? String(el.value || '').trim() : ''; }
function edPreviewHtml() {
const name = edVal(edNameEl) || '拍品名称';
const desc = edVal(edDescEl) || '我们自己才懂的小玩意';
const yuanV = parseFloat(edVal(edBaseEl).replace(/[^\d.]/g, ''));
const img = ed && auSafeImg(ed.img);
const face = !ed ? '🎁' : ed.mysteryOn ? '🎁' : img ? '<img class="au-ed-pimg" src="' + img + '" alt="">' : ed.ico;
return '<div class="au-ed-pface">' + face + '</div>' +
'<div class="au-ed-pinfo"><div class="au-ed-pname">' + esc(ed && ed.mysteryOn ? '神秘拍品' : name) + '</div>' +
'<div class="au-ed-pdesc">' + esc(desc) + '</div>' +
'<div class="au-ed-pbase">起拍 ' + (yuanV > 0 ? '¥' + yuanV : '—') + '</div></div>';
}
function renderEdPreview() { if (edPreviewEl) edPreviewEl.innerHTML = edPreviewHtml(); }
function renderEdGrid() {
if (!edGridEl || !ed) return;
const imgOn = !!auSafeImg(ed.img);
edGridEl.innerHTML = ED_ICOS.map((e) => '<button type="button" class="au-ed-ico' + (e === ed.ico && !imgOn ? ' on' : '') + '" data-ico="' + e + '">' + e + '</button>').join('');
}
function renderEdImg() {
if (!edImgPrevEl || !ed) return;
const img = auSafeImg(ed.img);
edImgPrevEl.innerHTML = img ? '<img src="' + img + '" alt="">' : '🖼️';
if (edImgBtn) edImgBtn.textContent = img ? '换一张' : '上传图片';
if (edImgClearBtn) edImgClearBtn.hidden = !img;
}
function renderEdLib() {
if (!edLibEl) return;
const a = loadCustom();
if (!a.length) { edLibEl.innerHTML = ''; return; }
edLibEl.innerHTML = '<div class="au-ed-lib-t">已有 ' + a.length + '/20 · 点选即改</div>' +
a.map((c, i) => {
const img = auSafeImg(c.img);
return '<button type="button" class="au-ed-chip' + (ed && ed.idx === i ? ' on' : '') + '" data-i="' + i + '">' +
(img ? '<img src="' + img + '" alt="">' : esc(c.ico || '🎁')) + esc(c.name) + '</button>';
}).join('');
}
function openEditor(idx) {
if (!edEl) return;
const a = loadCustom();
if (idx != null && !a[idx]) idx = null;
const c = idx == null ? null : a[idx];
ed = { idx: idx, ico: c ? (c.ico || '🎁') : ED_ICOS[0], img: c ? auSafeImg(c.img) : '', mysteryOn: c ? !!c.mystery : false };
if (edTitleEl) edTitleEl.textContent = c ? '✏️ 编辑「' + c.name + '」' : '✏️ 自制新拍品';
if (edNameEl) edNameEl.value = c ? c.name : '';
if (edDescEl) edDescEl.value = c ? (c.desc || '') : '';
if (edBaseEl) edBaseEl.value = c ? String(c.base / 100) : '';
if (edWishEl) edWishEl.value = c ? (c.wish || '') : '';
if (edMysteryEl) edMysteryEl.checked = !!c && !!c.mystery;
if (edDelBtn) edDelBtn.hidden = idx == null;
edHint('');
renderEdGrid(); renderEdImg(); renderEdLib(); renderEdPreview();
edEl.hidden = false;
}
function closeEditor() { ed = null; if (edEl) edEl.hidden = true; }
function edSave() {
if (!ed) return;
const name = edVal(edNameEl);
if (!name) { edHint('先给拍品起个名称'); return; }
const yuanV = parseFloat(edVal(edBaseEl).replace(/[^\d.]/g, ''));
if (!yuanV || yuanV <= 0) { edHint('底价要大于 0（例：20 或 9.9）'); return; }
const a = loadCustom();
if (a.some((c, i) => i !== ed.idx && c.name === name)) { edHint('已有同名拍品，换个名称（想改它就点下面的库条）'); return; }
if (ed.idx == null && a.length >= 20) { edHint('自制拍品已满 20 个，先删一个再加'); return; }
const item = {
ico: ed.ico, img: auSafeImg(ed.img), name: name,
desc: edVal(edDescEl) || '我们自己才懂的小玩意',
base: Math.max(100, Math.round(yuanV * 100)),
wish: edVal(edWishEl) || '是心意呀。',
mystery: edMysteryEl && edMysteryEl.checked ? 1 : 0
};
if (ed.idx == null) a.push(item); else a[ed.idx] = item;
if (!saveCustom(a)) { edHint('本地存储写不进去（图片太大？），移除图片或少留几件再试'); return; }
taSay(ed.idx == null ? pick(['又上新拍品啦？', '你出的题我接了']) : pick(['这件还改了配方？更期待了']));
closeEditor();
}
function edDelete() {
if (!ed || ed.idx == null) return;
if (typeof window.openModal !== 'function') { closeEditor(); return; }
const a = loadCustom();
const name = a[ed.idx] ? a[ed.idx].name : '';
const target = ed.idx;
const delCtl = window.openModal('删除自制拍品', '', function () {
const cur = loadCustom();
cur.splice(target, 1);
saveCustom(cur);
taSay(pick(['这件……不拍了？', '行吧，收回仓库']));
closeEditor();
}, { staticText: '「' + name + '」将从自制库移除（已拍进 🎒 的不受影响）', noInput: true });
if (delCtl && delCtl.okText) delCtl.okText('删除');
}
if (edGridEl) edGridEl.addEventListener('click', (e) => {
const b = e.target.closest('.au-ed-ico');
if (!b || !ed) return;
e.stopPropagation();
ed.ico = b.getAttribute('data-ico') || '🎁';
ed.img = ''; // 选 emoji 即弃图（图片盖过 emoji，留残图会所见非所得）
renderEdGrid(); renderEdImg(); renderEdPreview();
});
if (edLibEl) edLibEl.addEventListener('click', (e) => {
const b = e.target.closest('.au-ed-chip');
if (!b) return;
e.stopPropagation();
openEditor(parseInt(b.getAttribute('data-i'), 10) || 0);
});
if (edImgClearBtn) edImgClearBtn.addEventListener('click', (e) => {
e.stopPropagation();
if (!ed) return;
ed.img = '';
renderEdImg(); renderEdGrid(); renderEdPreview();
});
if (edImgBtn && typeof window.mochiFilePickSurface === 'function') {
window.mochiFilePickSurface(edImgBtn, {
id: 'au-ed-img-surf', accept: 'image/*', entry: 'au-ed-img',
onFiles: function (files) {
const f = files && files[0];
if (!f || !/^image\//i.test(f.type || '')) return;
if (!window.mochiImgCompressTo) { edHint('图片处理组件没加载上（缓存过旧或离线），请重新打开页面再试'); return; }
compressAuImg(f).then(function (data) {
if (!data) { edHint('这张图本机浏览器处理不了，换一张小图试试'); return; }
if (!ed) return;
ed.img = data;
renderEdImg(); renderEdGrid(); renderEdPreview();
});
}
});
} else if (edImgBtn) {
edImgBtn.addEventListener('click', () => edHint('这台浏览器暂不支持在这里选图，先选个 emoji'));
}
[edNameEl, edDescEl, edBaseEl].forEach((el) => { if (el) el.addEventListener('input', renderEdPreview); });
if (edMysteryEl) edMysteryEl.addEventListener('change', () => { if (ed) ed.mysteryOn = edMysteryEl.checked; renderEdPreview(); });
if (edSaveBtn) edSaveBtn.addEventListener('click', (e) => { e.stopPropagation(); edSave(); });
if (edDelBtn) edDelBtn.addEventListener('click', (e) => { e.stopPropagation(); edDelete(); });
if (edCancelBtn) edCancelBtn.addEventListener('click', (e) => { e.stopPropagation(); closeEditor(); });
if (edCloseBtn) edCloseBtn.addEventListener('click', (e) => { e.stopPropagation(); closeEditor(); });
function giftAway(i) {
const bag = loadBag();
const it = bag[i];
if (!it) return;
const wish = '拍卖会上抢到的，转送给你';
try {
if (typeof window.recordGiftBox === 'function') {
window.recordGiftBox({ id: 'au_' + Date.now(), giftId: '', name: it.name, emoji: it.ico, img: auSafeImg(it.img), price: it.fen / 100, cat: '拍卖会', wish: wish }, 'out', wish);
}
} catch (e) {}
bag.splice(i, 1);
saveBag(bag);
sfxHammer();
taSay(pick(['送给我的？！', '谢谢，我很喜欢！', '怎么突然对我这么好']));
try {
if (window.chatAddSystem) window.chatAddSystem(T('心意币拍卖会') + ' · 转赠 ' + T('TA') + '「' + it.name + '」', { special: 'auction' });
} catch (e) {}
const cid3 = prefix();
setTimeout(() => {
if (prefix() !== cid3) return;
try { if (window.chatAddIn) window.chatAddIn(pick(['收下啦！超喜欢', '你也喜欢就好', '下次拍卖会我让给你一件']), { silent: true }); } catch (e) {}
}, 900);
showBag();
}
function showOverlay(title, body, btnText, mood, fs) {
if (!overlayEl) return;
if (ovTitleEl) ovTitleEl.innerHTML = title || '';
if (ovBodyEl) ovBodyEl.innerHTML = body || '';
if (startBtn && btnText) startBtn.textContent = btnText;
overlayEl.classList.remove('au-ov-win', 'au-ov-ta', 'au-ov-pass');
if (mood) overlayEl.classList.add('au-ov-' + mood);
overlayEl.classList.toggle('au-ov-fs', !!fs);
overlayEl.hidden = false;
updateBidBtns();
}
function showStartOverlay() {
const s = loadStats();
if (introStepsEl) {
introStepsEl.innerHTML =
'<b>怎么玩</b>：和 ' + T('TA') + ' 轮番举牌，抢 3 件宝贝，价高者得。<br>' +
'<b>① 看拍品</b>　每件有起拍价，先掂量值不值。<br>' +
'<b>② 出价</b>　点档位「出 ¥X」就是在当前价上加价、压上你的价。<br>' +
'<b>③ 轮替</b>　你出价后 ' + T('TA') + ' 掂量掂量，轮到你时按钮才亮。<br>' +
'<b>④ 成交</b>　你最高价点「落槌」→按现价买下（真扣心意币、进 🎒）；' + T('TA') + ' 最高价→放弃这件；都不要→流拍。<br>' +
'<b>⑤ 彩蛋</b>　' + T('TA') + ' 拍走的过几天寄回给你。';
}
const statsHtml =
(s.sessions > 0 ? '累计 ' + s.sessions + ' 场 · 你拍得 ' + s.myWins + ' 件 · 花了 ' + yuan(s.spentFen || 0) + '　' : '') +
'当前心意币 ' + (walletOk() ? yuan(myBalance()) : '—');
if (introStatEl) introStatEl.textContent = statsHtml;
showIntro();
hideOverlay(); // 半框覆盖层平时不显示（开场/成交才由流程显示）
setStatus('全屏读玩法：点下方「开始拍卖」，或「详细玩法」');
}
function hideOverlay() { if (overlayEl) { overlayEl.hidden = true; overlayEl.classList.remove('au-ov-fs'); } bagOpen = false; }
if (startBtn) startBtn.addEventListener('click', (e) => {
e.stopPropagation();
if (overlayEl && !overlayEl.hidden) {
const t = startBtn.textContent || '';
if (t === '下一件' || t === '结算') { advance(); return; }
if (t === '返回') {
hideOverlay();
if (st && st.started && !st.over) {
renderLot();
setStatus(lotActive() && st.leader === 'you' && thinkT ? T('TA') + ' 正在掂量你的出价……' : '继续——到你出价了');
} else if (st && st.over) {
showSummary(); // #346 结算后开背包，「返回」= 回到本场结算汇总
} else {
showStartOverlay(); // 防御：无场次回开场教学
}
return;
}
}
newSession();
});
if (endBtn) endBtn.addEventListener('click', (e) => { e.stopPropagation(); closePanel(); });
if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closePanel(); });
let lpT = null, lpFired = false;
function bindBidBtn(btn, step) {
if (!btn) return;
const start = () => { lpFired = false; clearTimeout(lpT); lpT = setTimeout(() => { lpFired = true; customBidModal(); }, 600); };
const cancel = () => { clearTimeout(lpT); };
btn.addEventListener('touchstart', start, { passive: true });
btn.addEventListener('mousedown', start);
['touchend', 'touchcancel', 'mouseup', 'mouseleave'].forEach((ev) => btn.addEventListener(ev, cancel));
btn.addEventListener('click', (e) => { e.stopPropagation(); if (lpFired) { lpFired = false; return; } myBid(step); });
}
bindBidBtn(bid1Btn, STEP1);
bindBidBtn(bid5Btn, STEP5);
bindBidBtn(bid13Btn, STEP13);
if (passBtn) passBtn.addEventListener('click', (e) => { e.stopPropagation(); myPass(); });
if (bagBtn) bagBtn.addEventListener('click', (e) => { e.stopPropagation(); showBag(); });
if (historyBtn) historyBtn.addEventListener('click', (e) => { e.stopPropagation(); showHistory(); });
if (addBtn) addBtn.addEventListener('click', (e) => { e.stopPropagation(); openEditor(null); });
if (ovBodyEl) ovBodyEl.addEventListener('click', (e) => {
if (e.target.closest('.au-bag-empty-btn')) { e.stopPropagation(); hideOverlay(); newSession(); return; }
const sendBtn = e.target.closest('.au-send-btn');
if (!sendBtn) return;
e.stopPropagation();
const i = parseInt(sendBtn.getAttribute('data-i'), 10) || 0;
const it = loadBag()[i];
if (!it) return;
try {
if (typeof window.openModal === 'function') {
const ctl = window.openModal('送出拍品', '', function () { giftAway(i); }, {
noInput: true,
staticText: '把「' + it.ico + ' ' + it.name + '」送给 ' + T('TA') + '？送出后不可撤回。'
});
try { if (ctl && ctl.okText) ctl.okText('送出'); } catch (e2) {}
return;
}
} catch (e2) {}
giftAway(i);
});
if (soundBtn) soundBtn.addEventListener('click', (e) => {
e.stopPropagation();
soundOn = !soundOn;
soundBtn.textContent = soundOn ? '🔊' : '🔇';
soundBtn.classList.toggle('pong-sound-off', !soundOn);
try { localStorage.setItem('xy-home-v2:au-sound', soundOn ? '1' : '0'); } catch (e2) {} // #346 偏好记忆
});
function setNames() {
let name = T('TA');
try {
const s = window.activeStore && window.activeStore();
name = (s && (s.get('lbl-partner') || s.get('cs-lbl-partner'))) || name;
} catch (e) {}
if (partnerNameEl) partnerNameEl.textContent = name;
}
window.openAuctionPanel = function () {
try { if (isFs) toggleFs(); } catch (e) {}
panel.hidden = false;
hideHelp();                                              // #321 重开默认收起玩法说明
if (soundBtn) { soundBtn.textContent = soundOn ? '🔊' : '🔇'; soundBtn.classList.toggle('pong-sound-off', !soundOn); } // #346 图标跟随持久化偏好
try { setNames(); } catch (e) {}
try { checkGifts(); } catch (e) {}   // #301 到期回寄投递
if (st && st.started && !st.over) {
if (st.phase === 'bidding') { renderLot(); if (!thinkT && st.leader === 'you') scheduleTaThink('TA低头想了想……'); else updateBidBtns(); }
return;
}
showStartOverlay();
setStatus('全屏读玩法：点「开始拍卖」或「详细玩法」');
};
function closePanel() {
clearTimeout(thinkT); thinkT = null;
clearInterval(giftTimer); giftTimer = null;
bagOpen = false;
hideIntro(); hideHelp();
closeEditor(); // #1041 编辑台也是面板内全屏层：关面板/切联系人（走 closePanel）必须一并收，防旧 idx 跨桌面残留
if (panel) panel.hidden = true;
}
window.closeAuctionPanel = closePanel;
(function watchGifts() {
const mo = new MutationObserver(() => {
if (panel.hidden) { clearInterval(giftTimer); giftTimer = null; return; }
if (!giftTimer) { try { checkGifts(); } catch (e) {} giftTimer = setInterval(() => { try { checkGifts(); } catch (e) {} }, 30000); }
});
mo.observe(panel, { attributes: true, attributeFilter: ['hidden'] });
})();
setInterval(() => { try { checkGifts(); } catch (e) {} }, 600000);
(function restoreFromIdb() {
['auction-items', 'auction-history', 'au-gifts-pending', 'auction-custom'].forEach((k) => {
try {
const key = prefix() + ':' + k;
if (lsGet(key)) return;
if (typeof window.idbGet !== 'function') return;
Promise.resolve(window.idbGet(key)).then((v) => {
try {
if (v === undefined || v === null) return;
const s = typeof v === 'string' ? v : JSON.stringify(v);
if (!s) return;
const p = JSON.parse(s);
if (Array.isArray(p) && p.length) persist(key, s);
} catch (e) {}
}).catch(() => {});
} catch (e) {}
});
})();
document.addEventListener('contact-switched', () => { try { closePanel(); st = null; } catch (e) {} });
(function bindEntry() {
const btn = document.getElementById('more-auction');
if (!btn) return;
btn.addEventListener('click', (e) => {
e.stopPropagation();
const mp = document.getElementById('chat-more-panel');
if (mp) mp.hidden = true;
hideSiblingPanels('chat-auction-panel');
try { if (window.closeAvlib) window.closeAvlib(); } catch (err) {}
try { if (window.closePongPanel) window.closePongPanel(); } catch (err) {}
try { openAuctionPanel(); } catch (err) {
try { panel.hidden = false; showStartOverlay(); setStatus('点击「开场拍卖」'); } catch (e2) {}
try { console.error('[auction] open failed', err); } catch (e2) {}
}
});
try {
if (window.MutationObserver) {
const SIBLING_IDS = siblingIds('chat-auction-panel');
const mo = new MutationObserver(() => {
if (panel.hidden) return;
for (let i = 0; i < SIBLING_IDS.length; i++) {
const el = document.getElementById(SIBLING_IDS[i]);
if (el && !el.hidden) { closePanel(); break; }
}
});
SIBLING_IDS.forEach((id) => { const el = document.getElementById(id); if (el) mo.observe(el, { attributes: true, attributeFilter: ['hidden'] }); });
}
} catch (e) {}
})();
function siblingIds(self) {
return ['poke-card', 'emoji-panel', 'chat-search', 'chat-ask-panel', 'chat-divine-panel', 'chat-decision-panel', 'chat-gdecision-panel', 'chat-rps-panel', 'chat-rp-panel', 'chat-call-panel', 'chat-pong-panel', 'chat-snake-panel', 'chat-brick-panel', 'chat-c4-panel', 'chat-ms-panel', 'chat-fish-panel', 'chat-memory-panel', 'chat-gift-panel', 'chat-gomoku-panel', 'chat-linkup-panel', 'chat-match3-panel', 'chat-auction-panel', 'chat-arcade-panel', 'chat-more-panel'].filter((id) => id !== self);
}
function hideSiblingPanels(self) {
siblingIds(self).forEach((id) => { const el = document.getElementById(id); if (el) el.hidden = true; });
}
window.__auDebug = {
st: () => st,
newSession: newSession,
myBid: myBid,
loadBag: loadBag,
poolSize: () => activePool().length,
loadCustom: loadCustom,
openEditor: openEditor,
ed: () => ed,
lastBuzz: null,
fast: false
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("auction.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("auction.js"); try { console.error("[JS] auction.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[auction.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/arcade.js ===== */
(function () { try {
(function () {
const panel = document.getElementById('chat-arcade-panel');
if (!panel) return;
const bodyEl = document.getElementById('arc-body');
const closeBtn = document.getElementById('arc-close');
const partnerNameEl = document.getElementById('arc-partner-name');
const pageEl = document.getElementById('page-arcade');
const pageBodyEl = document.getElementById('arcade-body');
const lgPartnerNameEl = document.getElementById('arcade-lg-partner');
const T = window.taFit || function (x) { return x; };
function prefix() { return (window.activePrefix && window.activePrefix()) || 'xy-home-v2'; }
function today() { return new Date().toISOString().slice(0, 10); }
function pick(arr) { return arr && arr.length ? arr[Math.floor(Math.random() * arr.length)] : null; }
const LUCKY_KEYS = [
{ k: 'pong', name: 'Pong' }, { k: 'snake', name: '双人贪吃蛇' }, { k: 'c4', name: '四子棋' },
{ k: 'memory', name: '记忆翻牌' }, { k: 'gomoku', name: '五子棋' }, { k: 'linkup', name: '连连看' },
{ k: 'match3', name: '消消乐' }, { k: 'auction', name: '心意币拍卖会' },
{ k: 'fishing', name: '双人钓鱼' }, { k: 'ms', name: '合作扫雷' }, { k: 'brick', name: '双人打砖块' }
];
function luckyKey() {
const d = today();
let h = 0;
for (let i = 0; i < d.length; i++) h = (h * 31 + d.charCodeAt(i)) >>> 0;
return LUCKY_KEYS[h % LUCKY_KEYS.length].k;
}
window.arcadeLuckyKey = luckyKey;
window.arcadeLuckyName = function () {
const k = luckyKey();
const hit = LUCKY_KEYS.filter((x) => x.k === k)[0];
return hit ? hit.name : k;
};
window.arcadeMult = function (key) { return key === luckyKey() ? 2 : 1; };
const LUCKY_MARK_KEY = () => prefix() + ':arcade-lucky-mark';
window.arcadeMarkLuckyPlayed = function (key) {
if (key !== luckyKey()) return;
try { localStorage.setItem(LUCKY_MARK_KEY(), JSON.stringify({ date: today(), key: key })); } catch (e) {}
};
function luckyPlayedToday() {
try { const v = JSON.parse(localStorage.getItem(LUCKY_MARK_KEY()) || ''); return !!(v && v.date === today() && v.key === luckyKey()); } catch (e) { return false; }
}
const DROP_POOL = [
{ ico: '🎠', name: '旋转木马' }, { ico: '🎸', name: '小吉他' }, { ico: '🪁', name: '纸鸢' },
{ ico: '🦆', name: '橡皮鸭' }, { ico: '🕯️', name: '香薰蜡烛' }, { ico: '🪴', name: '多肉盆栽' },
{ ico: '🎠', name: '八音盒', _alt: '🎵' }, { ico: '🛼', name: '轮滑鞋' }, { ico: '🧩', name: '千片拼图' },
{ ico: '🪞', name: '复古圆镜' }, { ico: '🎈', name: '告白气球' }, { ico: '🛸', name: '桌面飞碟' }
];
function dropsKey() { return prefix() + ':arcade-drops'; }
function loadDrops() {
try { const a = JSON.parse(localStorage.getItem(dropsKey()) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
function saveDrops(a) { try { localStorage.setItem(dropsKey(), JSON.stringify(a)); } catch (e) {} }
window.arcadeTryDrop = function (src) {
if (!(window.__arcDebug && window.__arcDebug.forceDrop) && Math.random() >= 0.08) return null;
const owned = loadDrops().map((d) => d.name);
const rest = DROP_POOL.filter((d) => owned.indexOf(d.name) < 0);
if (!rest.length) return null;
const it = pick(rest);
const rec = { ico: it._alt || it.ico, name: it.name, src: src || '', ts: Date.now() };
const a = loadDrops(); a.push(rec); saveDrops(a);
return rec;
};
window.arcadeDrops = loadDrops;
function readJson(suf, dft) {
try {
const raw = localStorage.getItem(prefix() + ':' + suf);
if (raw) { const v = JSON.parse(raw); if (v && typeof v === 'object') return Object.assign({}, dft, v); }
} catch (e) {}
return Object.assign({}, dft);
}
function statsRows() {
const pong = readJson('pong-stats', { win: 0, lose: 0, draw: 0 });
const c4 = readJson('c4-stats', { w: 0, l: 0, d: 0 });
const gk = readJson('gomoku-stats', { w: 0, l: 0, d: 0 });
const mem = readJson('memory-stats', { clears: 0, bestChem: 0 });
const lk = readJson('linkup-stats', { clears: 0, bestChem: 0 });
const m3 = readJson('match3-stats', { clears: 0, bestChem: 0 });
const au = readJson('auction-stats', { sessions: 0, myWins: 0, spentFen: 0 });
const fs_ = readJson('fishing-stats', { totalCast: 0, totalEarned: 0 });
const ms_ = readJson('ms-stats', { play: 0, win: 0 });
const bk_ = readJson('brick-stats', { plays: 0, layers: 0 });
const yuan = (f) => '¥' + ((f || 0) / 100).toFixed(2);
return [
{ ico: '🏓', name: 'Pong', line: pong.win + '胜 · ' + pong.lose + '负 · ' + pong.draw + '平' },
{ ico: '🔵', name: '四子棋', line: c4.w + '胜 · ' + c4.l + '负 · ' + c4.d + '平' },
{ ico: '⚫', name: '五子棋', line: gk.w + '胜 · ' + gk.l + '负 · ' + gk.d + '平' },
{ ico: '🃏', name: '记忆翻牌', line: '通关 ' + mem.clears + ' 局 · 最佳默契 ' + mem.bestChem },
{ ico: '🔗', name: '连连看', line: '清完 ' + lk.clears + ' 局 · 最佳默契 ' + lk.bestChem },
{ ico: '🍬', name: '消消乐', line: '通关 ' + m3.clears + ' 局 · 最佳默契 ' + m3.bestChem },
{ ico: '🔨', name: '心意币拍卖会', line: au.sessions + ' 场 · 拍得 ' + au.myWins + ' 件 · 花了 ' + yuan(au.spentFen) },
{ ico: '🎣', name: '双人钓鱼', line: '抛竿 ' + fs_.totalCast + ' 次 · 累计赚 ' + yuan(fs_.totalEarned) },
{ ico: '💣', name: '合作扫雷', line: '合作 ' + ms_.play + ' 局 · 完成 ' + ms_.win + ' 次' },
{ ico: '🧱', name: '双人打砖块', line: '玩过 ' + bk_.plays + ' 局 · 通关 ' + bk_.layers + ' 层' }
];
}
function played(k) {
const m = { pong: 'pong-stats', snake: 'snake-score', c4: 'c4-stats', memory: 'memory-stats', gomoku: 'gomoku-stats', linkup: 'linkup-stats', match3: 'match3-stats', auction: 'auction-stats', fishing: 'fishing-stats', ms: 'ms-stats', brick: 'brick-stats' };
try { return !!localStorage.getItem(prefix() + ':' + m[k]); } catch (e) { return false; }
}
function badges() {
const gk = readJson('gomoku-stats', { w: 0, l: 0, d: 0 });
const mem = readJson('memory-stats', { clears: 0, bestChem: 0 });
const lk = readJson('linkup-stats', { clears: 0, bestChem: 0 });
const m3 = readJson('match3-stats', { clears: 0, bestChem: 0 });
const au = readJson('auction-stats', { myWins: 0, sessions: 0 });
const drops = loadDrops();
let bagN = 0;
try { const a = JSON.parse(localStorage.getItem(prefix() + ':auction-items') || '[]'); if (Array.isArray(a)) bagN = a.length; } catch (e) {}
const playedN = ['pong', 'snake', 'c4', 'memory', 'gomoku', 'linkup', 'match3', 'auction', 'fishing', 'ms', 'brick'].filter(played).length;
return [
{ ico: '⚫', name: '五子棋首胜', on: gk.w >= 1 },
{ ico: '🥋', name: '五子棋十胜', on: gk.w >= 10 },
{ ico: '💞', name: '默契满分', on: Math.max(mem.bestChem || 0, lk.bestChem || 0, m3.bestChem || 0) >= 100 },
{ ico: '🔗', name: '连连看×5', on: lk.clears >= 5 },
{ ico: '🍬', name: '消消乐×5', on: m3.clears >= 5 },
{ ico: '🔨', name: '首次拍品', on: au.myWins >= 1 },
{ ico: '🎒', name: '收藏家', on: bagN >= 5 },
{ ico: '🎡', name: '游戏体验官', on: playedN >= 6, tip: '玩过 6 种以上小游戏' },
{ ico: '🌠', name: '第一件摆件', on: drops.length >= 1 },
{ ico: '✨', name: '摆件全收集', on: drops.length >= DROP_POOL.length },
{ ico: '🍀', name: '幸运星', on: luckyPlayedToday(), tip: '在幸运日玩一局幸运游戏' }
];
}
function renderAt(elm) {
if (!elm) return;
const rows = statsRows();
const bds = badges();
const drops = loadDrops();
const owned = drops.map((d) => d.name);
let html = '';
html += '<div class="arc-lucky' + (luckyPlayedToday() ? ' done' : '') + '">🍀 今日幸运游戏：<b>' + window.arcadeLuckyName() + '</b>（奖励 ×2' + (luckyPlayedToday() ? ' · 今天已打卡' : ' · 快去玩一局') + '）</div>';
html += '<div class="arc-sec">📊 和' + T('TA') + '的战绩</div>';
html += rows.map((r) => '<div class="arc-row"><span class="arc-ico">' + r.ico + '</span><span class="arc-name">' + r.name + '</span><span class="arc-line">' + r.line + '</span></div>').join('');
const got = bds.filter((b) => b.on).length;
html += '<div class="arc-sec">🏅 徽章 ' + got + ' / ' + bds.length + '</div>';
html += '<div class="arc-badges">' + bds.map((b) =>
'<span class="arc-badge' + (b.on ? ' on' : '') + '"' + (b.tip ? ' title="' + b.tip + '"' : '') + '>' + b.ico + ' ' + b.name + '</span>').join('') + '</div>';
html += '<div class="arc-sec">🌠 限定摆件图鉴 ' + drops.length + ' / ' + DROP_POOL.length + '<span class="arc-sub">胜利 8% 概率掉落 · 各游戏互通</span></div>';
html += '<div class="arc-drops">' + DROP_POOL.map((d) => {
const has = owned.indexOf(d.name) >= 0;
return '<span class="arc-drop' + (has ? ' on' : '') + '">' + (has ? (d._alt || d.ico) : '❔') + ' ' + d.name + '</span>';
}).join('') + '</div>';
if (drops.length) {
html += '<div class="arc-sec">🧾 最近掉落</div>';
html += drops.slice(-4).reverse().map((d) => '<div class="arc-row"><span class="arc-ico">' + d.ico + '</span><span class="arc-name">' + d.name + '</span><span class="arc-line">' + (d.src || '') + '</span></div>').join('');
}
elm.innerHTML = html;
}
function render() { renderAt(bodyEl); }
function setNames() {
let name = T('TA');
try {
const s = window.activeStore && window.activeStore();
name = (s && (s.get('lbl-partner') || s.get('cs-lbl-partner'))) || name;
} catch (e) {}
if (partnerNameEl) partnerNameEl.textContent = name;
if (lgPartnerNameEl) lgPartnerNameEl.textContent = name;
}
window.openArcadePanel = function () {
panel.hidden = false;
try { setNames(); } catch (e) {}
try { render(); } catch (e) {}
};
function closePanel() { if (panel) panel.hidden = true; }
if (closeBtn) closeBtn.addEventListener('click', (e) => { e.stopPropagation(); closePanel(); });
window.closeArcadePanel = closePanel;
document.addEventListener('contact-switched', () => { try { closePanel(); } catch (e) {} });
function openArcadePage() {
if (!pageEl) return;
document.querySelectorAll('.page').forEach(p => p.hidden = true);
pageEl.hidden = false;
try { setNames(); } catch (e) {}
try { renderAt(pageBodyEl); } catch (e) {}
}
function closeArcadePage() {
if (!pageEl) return;
pageEl.hidden = true;
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const homePage = document.getElementById('page-home');
if (homePage) homePage.hidden = false;
}
(function bindHomeEntry() {
const entry = document.getElementById('home-arcade-entry');
if (entry) entry.addEventListener('click', (e) => {
e.stopPropagation();
openArcadePage();
});
const back = document.getElementById('arcade-back');
if (back) back.addEventListener('click', (e) => {
e.stopPropagation();
closeArcadePage();
});
})();
window.openArcadePage = openArcadePage;
window.closeArcadePage = closeArcadePage;
window.__arcDebug = { forceDrop: false, luckyKey: luckyKey, loadDrops: loadDrops };
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("arcade.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("arcade.js"); try { console.error("[JS] arcade.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[arcade.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/mood-diary.js ===== */
(function () { try {
(function () {
'use strict';
const MOODS = [
{ e: '😊', n: '开心', s: 5 },
{ e: '🥰', n: '甜蜜', s: 5 },
{ e: '😄', n: '快乐', s: 5 },
{ e: '😌', n: '平静', s: 4 },
{ e: '🤒', n: '不舒服', s: 2 },
{ e: '😔', n: '低落', s: 2 },
{ e: '😢', n: '难过', s: 1 },
{ e: '😡', n: '烦躁', s: 1 },
{ e: '😴', n: '疲惫', s: 2 }
];
const KEY = 'mood-diary';
function store() { return window.activeStore(); }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function toast(t) {
try {
let el = document.getElementById('cc-toast');
if (!el) {
el = document.createElement('div');
el.id = 'cc-toast';
document.body.appendChild(el);
}
el.textContent = t;
el.className = 'cc-toast show';
clearTimeout(el.__timer);
el.__timer = setTimeout(() => { el.className = 'cc-toast'; }, 1800);
} catch (e) {}
}
function pad(n) { return (n < 10 ? '0' : '') + n; }
function dkey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function moodByEmoji(e) { return MOODS.find(m => m.e === e) || null; }
function normPkg(v) {
if (!v || typeof v !== 'object' || !v.d || typeof v.d !== 'object') return null;
if (!v.days || typeof v.days !== 'object') v.days = {};
return v;
}
function loadAll() {
try { const p = normPkg(JSON.parse(store().get(KEY) || 'null')); if (p) return p; } catch (e) {}
return { d: {}, days: {} };
}
function libKey() { return window.activePrefix() + ':' + KEY; }
function parseLib(raw) {
if (typeof raw !== 'string' || !raw) return null;
try { return normPkg(JSON.parse(raw)); } catch (e) { return null; }
}
function unionPkg(lib, ours) {
if (!lib) return ours;
const out = { d: {}, days: {} };
const put = function (k) {
if (out.d[k]) return;
const a = lib.d[k], b = ours.d[k];
if (a && b) out.d[k] = (((b.ts || 0) >= (a.ts || 0)) ? b : a);
else out.d[k] = a || b;
};
Object.keys(lib.d).forEach(put);
Object.keys(ours.d).forEach(put);
Object.keys(lib.days || {}).forEach(function (k) { out.days[k] = 1; });
Object.keys(ours.days || {}).forEach(function (k) { out.days[k] = 1; });
return out;
}
function broadcastInteract() {
setTimeout(function () { try { document.dispatchEvent(new Event('mood-interact-recorded')); } catch (e) {} }, 0);
}
let _libMergeBusy = false, _libMergeAgain = false;
function queueLibMerge(retry) {
if (_libMergeBusy) { _libMergeAgain = true; return; }
_libMergeBusy = true;
const info = {};
let p;
try { p = Promise.resolve(window.idbGet(libKey(), info)); } catch (e) { p = Promise.resolve(undefined); }
const bail = function () {
_libMergeBusy = false;
if (!retry) { setTimeout(queueLibMerge, 4000, true); return; }
if (_libMergeAgain) { _libMergeAgain = false; queueLibMerge(false); }
};
Promise.resolve(p).then(function (libRaw) {
_libMergeBusy = false;
const ours = loadAll();
if ((libRaw === undefined || libRaw === null) && info.ambiguous) { bail(); return; }
const merged = unionPkg(parseLib(libRaw), ours);
try { store().set(KEY, JSON.stringify(merged)); } catch (e) {}
const grewD = Object.keys(merged.d).length > Object.keys(ours.d).length;
const grewDy = Object.keys(merged.days).length > Object.keys(ours.days).length;
if (grewDy) _interactCache.built = false; // 并回来的那些天也要重新认一遍「有没有互动」
if (grewD || grewDy) {
try { renderMonth(); } catch (e) {}
broadcastInteract();
}
if (_libMergeAgain) { _libMergeAgain = false; queueLibMerge(false); }
}, bail);
}
function saveAll(data) {
const s = JSON.stringify(data);
try { if (window.idbMemoSet) window.idbMemoSet(libKey(), s); } catch (e) {}
try { localStorage.setItem(libKey(), s); } catch (e) {}
if (!window.idbMemoSet || !window.idbGet || !window.idbSet) {
try { store().set(KEY, s); } catch (e2) {}
try { if (window.idbSet) window.idbSet(libKey(), s); } catch (e2) {}
return;
}
queueLibMerge(false);
}
function hashStr(s) {
let h = 5381;
for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0;
return h;
}
function chatArr() {
try { const m = window.getChatMsgs ? window.getChatMsgs() : null; if (Array.isArray(m) && m.length) return m; } catch (e) {}
try { const v = JSON.parse(store().get('chat-msgs') || '[]'); if (Array.isArray(v)) return v; } catch (e) {}
return [];
}
const _interactCache = { built: false, set: {}, seen: false };
function dayKeyOf(ts) { const d = new Date(ts); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
function buildInteractSet() {
const pkg = loadAll();
const set = {};
Object.keys(pkg.days || {}).forEach(function (k) { set[k] = 1; });
const arr = chatArr();
let grew = 0;
for (let i = 0; i < arr.length; i++) {
const m = arr[i];
if (m && m.ts && !set[dayKeyOf(m.ts)]) { set[dayKeyOf(m.ts)] = 1; grew++; }
}
let ready = false;
try { ready = !!(window.__chatDbReady && window.__chatDbReady()); } catch (e) {}
_interactCache.set = set;
_interactCache.seen = !!arr.length || ready;
_interactCache.built = true;
if (grew) {
pkg.days = set;
saveAll(pkg); // 看到一次就记下来，别等下一场现算——下一场本机那份未必还带着这几天
broadcastInteract();
}
}
function hasInteraction(dateKey) {
if (!_interactCache.built) buildInteractSet();
return !!_interactCache.set[dateKey];
}
function interactionUnknown(dateKey) {
if (!_interactCache.built) buildInteractSet();
return !_interactCache.set[dateKey] && !_interactCache.seen;
}
function taMoodFor(dateKey) {
if (!hasInteraction(dateKey)) return null; // 无真实交互 → 不显示 TA 心情
const h = hashStr('ta-mood-indep|' + (window.__activeCid || 'default') + '|' + dateKey);
return MOODS[h % MOODS.length];
}
let curYM = null; // 'YYYY-MM'，月视图当前月
let selMood = '';
function openMoodDiary() {
const pg = document.getElementById('page-mood');
if (!pg) return;
document.querySelectorAll('.page').forEach(p => p.hidden = true);
pg.hidden = false;
const now = new Date();
curYM = now.getFullYear() + '-' + pad(now.getMonth() + 1);
_interactCache.built = false; // 每次打开重建「有交互日期」集合，确保读到最新聊天
renderToday();
renderMonth();
}
if (window.mochiOnDataReady) window.mochiOnDataReady(function () { try { renderToday(); } catch (e) {} });
function renderToday() {
const now = new Date();
const k = dkey(now);
const data = loadAll();
const mine = data.d[k];
selMood = mine ? mine.m : '';
const grid = document.getElementById('mood-emoji-grid');
if (grid) {
grid.innerHTML = '';
MOODS.forEach(m => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'mood-emoji-item' + (selMood === m.e ? ' sel' : '');
b.innerHTML = '<span class="mood-emoji-face">' + m.e + '</span><span class="mood-emoji-name">' + m.n + '</span>';
b.addEventListener('click', () => {
selMood = (selMood === m.e ? '' : m.e);
grid.querySelectorAll('.mood-emoji-item').forEach(x => x.classList.remove('sel'));
if (selMood) b.classList.add('sel');
});
grid.appendChild(b);
});
}
const note = document.getElementById('mood-note');
if (note) note.value = mine ? (mine.n || '') : '';
const ta = document.getElementById('mood-ta-line');
if (ta) {
const tm = taMoodFor(k);
const nm = store().get('lbl-partner') || 'TA';
ta.textContent = tm ? (nm + ' 今天的心情：' + tm.e + ' ' + tm.n)
: (((window.mochiDataPending && window.mochiDataPending()) || interactionUnknown(k)) ? window.mochiLoadingText()
: (nm + ' 今天还没有互动，还没有心情哦'));
}
const btn = document.getElementById('mood-save');
if (btn && !btn.dataset.bound) {
btn.dataset.bound = '1';
btn.addEventListener('click', () => {
if (!selMood) { toast('先选一个今天的心情吧'); return; }
const dd = loadAll();
if (!Object.keys(dd.d).length && window.mochiDataPending && window.mochiDataPending()) { toast('数据还在从本机数据库读取，稍等几秒再记，免得盖掉更早的日记'); return; }
dd.d[dkey(new Date())] = { m: selMood, n: (document.getElementById('mood-note') || {}).value || '', ts: Date.now() };
saveAll(dd);
toast('今天的心情记下啦 ' + selMood);
renderToday();
renderMonth();
});
}
const title = document.getElementById('mood-today-title');
if (title) {
const wd = ['日', '一', '二', '三', '四', '五', '六'][now.getDay()];
title.textContent = '今天的心情 · ' + (now.getMonth() + 1) + '月' + now.getDate() + '日 周' + wd;
}
}
function renderMonth() {
const label = document.getElementById('mood-month-label');
const curve = document.getElementById('mood-curve');
const gridEl = document.getElementById('mood-month-grid');
const stats = document.getElementById('mood-month-stats');
if (!label || !curve || !gridEl) return;
const [y, mo] = curYM.split('-').map(Number);
label.textContent = y + ' 年 ' + mo + ' 月';
const days = new Date(y, mo, 0).getDate();
const data = loadAll().d;
const W = 320, H = 110, L = 14, R = 8, T = 10, B = 24;
const cxf = i => L + (days <= 1 ? 0 : (i / (days - 1)) * (W - L - R));
const cyf = s => T + (1 - (s - 1) / 4) * (H - T - B);
function poly(which) {
let seg = [], segs = [];
for (let i = 1; i <= days; i++) {
const k = y + '-' + pad(mo) + '-' + pad(i);
let s = null;
if (which === 'me') { const rec = data[k]; if (rec) { const m = moodByEmoji(rec.m); if (m) s = m.s; } }
else { const m = taMoodFor(k); if (m) s = m.s; }
if (s == null) { if (seg.length > 1) segs.push(seg); seg = []; }
else seg.push([cxf(i - 1), cyf(s)]);
}
if (seg.length > 1) segs.push(seg);
return segs.map(g => '<polyline points="' + g.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '" fill="none" stroke="' + (which === 'me' ? '#ff6b9d' : '#6ba7ff') + '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>').join('');
}
let marks = '';
for (let i = 1; i <= days; i += 5) marks += '<text x="' + cxf(i - 1).toFixed(1) + '" y="' + (H - 6) + '" font-size="9" fill="#999" text-anchor="middle">' + i + '</text>';
curve.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="width:100%;display:block">' +
'<line x1="' + L + '" y1="' + cyf(3) + '" x2="' + (W - R) + '" y2="' + cyf(3) + '" stroke="rgba(0,0,0,.08)" stroke-dasharray="3 4"/>' +
poly('ta') + poly('me') + marks + '</svg>' +
'<div class="mood-legend"><span class="ml-me">— 我</span><span class="ml-ta">— ' + esc(store().get('lbl-partner') || 'TA') + '</span></div>';
const firstDow = new Date(y, mo - 1, 1).getDay();
let gh = '';
['日', '一', '二', '三', '四', '五', '六'].forEach(w => gh += '<span class="mood-cell mood-dow">' + w + '</span>');
for (let i = 0; i < firstDow; i++) gh += '<span class="mood-cell"></span>';
const todayK = dkey(new Date());
for (let i = 1; i <= days; i++) {
const k = y + '-' + pad(mo) + '-' + pad(i);
const rec = data[k];
const tm = taMoodFor(k);
const cls = 'mood-cell mood-day' + (k === todayK ? ' today' : '');
gh += '<span class="' + cls + '" title="我 ' + (rec ? moodByEmoji(rec.m).n : '未记录') + '｜TA ' + (tm ? tm.n : '未互动') + '">' +
'<span class="mood-dnum">' + i + '</span>' +
'<span class="mood-dfaces"><i>' + (rec ? rec.m : '') + '</i><i>' + (tm ? tm.e : '') + '</i></span></span>';
}
gridEl.innerHTML = gh;
if (stats) {
let rec = 0, taRec = 0;
const cnt = {};
for (let i = 1; i <= days; i++) {
const k = y + '-' + pad(mo) + '-' + pad(i);
if (data[k]) { rec++; const mm = moodByEmoji(data[k].m); if (mm) cnt[mm.e + ' ' + mm.n] = (cnt[mm.e + ' ' + mm.n] || 0) + 1; }
if (taMoodFor(k)) taRec++;
}
const top = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
let streak = 0;
const d = new Date();
while (data[dkey(d)]) { streak++; d.setDate(d.getDate() - 1); }
stats.innerHTML = '本月记录 <b>' + rec + '</b> 天 · 连续 <b>' + streak + '</b> 天' +
(top ? ' · 最常的心情：' + esc(top) : '') +
(streak >= 3 ? ' 🎉' : '');
}
}
function bindChrome() {
const back = document.getElementById('mood-back');
if (back && !back.dataset.bound) {
back.dataset.bound = '1';
back.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const backTarget = window.__moodFrom === 'chat' ? 'page-chat'
: (window.__moodFrom === 'calendar' ? 'page-calendar' : 'page-phone');
const node = document.getElementById(backTarget);
if (node) node.hidden = false;
window.__moodFrom = '';
});
}
const prev = document.getElementById('mood-prev-m');
const next = document.getElementById('mood-next-m');
const shift = (n) => {
let [y, m] = curYM.split('-').map(Number);
m += n;
if (m < 1) { m = 12; y--; }
if (m > 12) { m = 1; y++; }
curYM = y + '-' + pad(m);
renderMonth();
};
if (prev && !prev.dataset.bound) { prev.dataset.bound = '1'; prev.addEventListener('click', () => shift(-1)); }
if (next && !next.dataset.bound) { next.dataset.bound = '1'; next.addEventListener('click', () => shift(1)); }
const entry = document.getElementById('cal-mood-entry');
if (entry && !entry.dataset.bound) {
entry.dataset.bound = '1';
entry.addEventListener('click', () => {
window.__moodFrom = 'calendar';
openMoodDiary();
});
}
}
function init() {
bindChrome();
if (!document.getElementById('mood-back')) setTimeout(bindChrome, 1500);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
window.openMoodDiary = openMoodDiary;
window.moodDiaryToday = function () {
try {
const k = dkey(new Date());
const data = loadAll();
const rec = data.d[k];
const mine = rec ? { e: rec.m, n: (moodByEmoji(rec.m) || {}).n || '', note: rec.n || '' } : null;
_interactCache.built = false; // 重建「有交互日期」集合，确保读到最新聊天
const tm = taMoodFor(k);
return { mine: mine, ta: tm ? { e: tm.e, n: tm.n } : null, taUnknown: !tm && interactionUnknown(k) };
} catch (e) { return { mine: null, ta: null, taUnknown: false }; }
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("mood-diary.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("mood-diary.js"); try { console.error("[JS] mood-diary.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[mood-diary.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/sfx.js ===== */
(function () { try {
(function () {
const rawStore = window.activeStore();
const gStore = window.xyStore('xy-home-v2');
function sfxUnified() { try { return gStore.get('sfx-unified') === '1'; } catch (e) { return false; } }
window.sfxUnified = sfxUnified;
function isGcKey(k) { return typeof k === 'string' && k.indexOf('sfx-gc-') === 0; }
const store = {
get(k) { if (isGcKey(k)) return gStore.get(k); return (sfxUnified() ? gStore : rawStore).get(k); },
set(k, v) { if (isGcKey(k)) { gStore.set(k, v); return; } (sfxUnified() ? gStore : rawStore).set(k, v); },
remove(k) { if (isGcKey(k)) { gStore.remove(k); return; } (sfxUnified() ? gStore : rawStore).remove(k); }
};
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2200);
}
const KEYS = { ring: 'sfx-ring', in: 'sfx-in', out: 'sfx-out', 'gc-in': 'sfx-gc-in', 'gc-out': 'sfx-gc-out' };
const BKEYS = { ring: 'sfx-ring-b', in: 'sfx-in-b', out: 'sfx-out-b', 'gc-in': 'sfx-gc-in-b', 'gc-out': 'sfx-gc-out-b' };
const NAMES = { ring: '联系人来电铃声', in: '联系人发送和回复消息', out: '我发送和回复消息', 'gc-in': '群聊收消息', 'gc-out': '群聊发消息' };
const PRESET_NAMES = {
bubble: '气泡', ding: '叮咚', bird: '小鸟', drop: '水滴',
piano: '钢琴', tick: '轻叩', 'ring-warm': '温馨铃', 'ring-classic': '经典铃'
};
const PRESET_ORDER = {
ring: ['ring-warm', 'ring-classic'],
in: ['bubble', 'ding', 'bird', 'drop', 'piano', 'tick'],
out: ['bubble', 'ding', 'bird', 'drop', 'piano', 'tick'],
'gc-in': ['bubble', 'ding', 'bird', 'drop', 'piano', 'tick'],
'gc-out': ['bubble', 'ding', 'bird', 'drop', 'piano', 'tick']
};
const PRESET_CONTAINERS = { ring: 'sfx-ring-presets', in: 'sfx-in-presets', out: 'sfx-out-presets', 'gc-in': 'sfx-gcin-presets', 'gc-out': 'sfx-gcout-presets' };
let _ctx = null;
function ensureCtx() {
try {
if (!_ctx) _ctx = new (window.AudioContext || window.webkitAudioContext)();
if (_ctx.state === 'suspended') { const p = _ctx.resume(); if (p && p.catch) p.catch(function () {}); }
return _ctx;
} catch (e) { return null; }
}
function unlockCtx() { ensureCtx(); }
document.addEventListener('touchstart', unlockCtx, { passive: true });
document.addEventListener('click', unlockCtx, { passive: true });
document.addEventListener('keydown', unlockCtx);
function makeBuf(ctx, dur, fill) {
const sr = ctx.sampleRate;
const buf = ctx.createBuffer(1, Math.max(1, Math.ceil(sr * dur)), sr);
fill(buf.getChannelData(0), sr);
return buf;
}
function oscInto(d, sr, t0, dur, f0, f1, k, amp, att) {
const start = Math.max(0, Math.floor(t0 * sr));
const end = Math.min(d.length, Math.ceil((t0 + dur) * sr));
let ph = 0;
for (let i = start; i < end; i++) {
const t = (i / sr) - t0;
const f = f1 + (f0 - f1) * Math.exp(-t * k);
ph += 2 * Math.PI * f / sr;
d[i] += Math.sin(ph) * amp * Math.exp(-t * att);
}
}
function noiseInto(d, sr, t0, dur, amp, att) {
const start = Math.max(0, Math.floor(t0 * sr));
const end = Math.min(d.length, Math.ceil((t0 + dur) * sr));
for (let i = start; i < end; i++) {
const t = (i / sr) - t0;
d[i] += (Math.random() * 2 - 1) * amp * Math.exp(-t * att);
}
}
function synthBubble(ctx) {
return makeBuf(ctx, 0.18, (d, sr) => {
oscInto(d, sr, 0, 0.18, 880, 360, 14, 0.5, 26);
noiseInto(d, sr, 0, 0.05, 0.2, 90);
});
}
function synthDing(ctx) {
return makeBuf(ctx, 0.52, (d, sr) => {
oscInto(d, sr, 0, 0.14, 1568, 1568, 0, 0.4, 26);
oscInto(d, sr, 0, 0.14, 3136, 3136, 0, 0.09, 30);
oscInto(d, sr, 0.2, 0.32, 1046, 1046, 0, 0.42, 13);
oscInto(d, sr, 0.2, 0.32, 2092, 2092, 0, 0.1, 15);
});
}
function synthBird(ctx) {
return makeBuf(ctx, 0.32, (d, sr) => {
oscInto(d, sr, 0, 0.1, 2100, 3300, 22, 0.35, 32);
oscInto(d, sr, 0.155, 0.13, 1700, 2600, 18, 0.3, 26);
});
}
function synthDrop(ctx) {
return makeBuf(ctx, 0.22, (d, sr) => {
oscInto(d, sr, 0, 0.2, 1400, 520, 16, 0.45, 20);
oscInto(d, sr, 0, 0.15, 2800, 1600, 22, 0.1, 34);
});
}
function synthPiano(ctx) {
return makeBuf(ctx, 0.75, (d, sr) => {
const f = 659.25;
oscInto(d, sr, 0, 0.75, f, f, 0, 0.4, 6.5);
oscInto(d, sr, 0, 0.75, f * 2, f * 2, 0, 0.13, 8);
oscInto(d, sr, 0, 0.75, f * 3, f * 3, 0, 0.06, 10);
});
}
function synthTick(ctx) {
return makeBuf(ctx, 0.07, (d, sr) => {
oscInto(d, sr, 0, 0.06, 1200, 850, 50, 0.35, 75);
noiseInto(d, sr, 0, 0.02, 0.12, 120);
});
}
function synthRingNotes(ctx, notes, dur) {
return makeBuf(ctx, dur, (d, sr) => {
let t0 = 0;
notes.forEach(n => {
oscInto(d, sr, t0, n.d, n.f, n.f, 0, 0.42, 5);
oscInto(d, sr, t0, n.d, n.f * 2, n.f * 2, 0, 0.09, 6);
t0 += n.d + (n.gap || 0);
});
});
}
function synthRingWarm(ctx) {
return synthRingNotes(ctx, [
{ f: 523.25, d: 0.45 }, { f: 659.25, d: 0.45 },
{ f: 783.99, d: 0.45 }, { f: 659.25, d: 0.75 }
], 2.1);
}
function synthRingClassic(ctx) {
return synthRingNotes(ctx, [
{ f: 659.25, d: 0.35, gap: 0.12 }, { f: 659.25, d: 0.35, gap: 0.7 }
], 1.52);
}
const SYNTHS = {
bubble: synthBubble, ding: synthDing, bird: synthBird,
drop: synthDrop, piano: synthPiano, tick: synthTick,
'ring-warm': synthRingWarm, 'ring-classic': synthRingClassic
};
const _bufCache = {};
function builtinBuffer(ctx, id) {
if (!_bufCache[id]) {
try { _bufCache[id] = SYNTHS[id](ctx); } catch (e) { return null; }
}
return _bufCache[id];
}
(function unlockIosMedia() {
var unlocked = false;
function tryUnlock() {
if (unlocked) return;
var a = null;
try {
var sr = 8000, n = Math.round(sr * 0.1), buf = new ArrayBuffer(44 + n), v = new DataView(buf);
var ws = function (o, s) { for (var i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
ws(0, 'RIFF'); v.setUint32(4, 36 + n, true); ws(8, 'WAVE');
ws(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
v.setUint32(24, sr, true); v.setUint32(28, sr, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
ws(36, 'data'); v.setUint32(40, n, true);
var bytes = new Uint8Array(buf), bin = '', i;
for (i = 0; i < n; i++) v.setUint8(44 + i, 128);
for (i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
a = new Audio();
a.src = 'data:audio/wav;base64,' + btoa(bin);
a.volume = 0.0001;
var p = a.play();
if (p && p.catch) p.catch(function () { unlocked = false; });
unlocked = true;
} catch (e) { unlocked = false; }
}
document.addEventListener('touchstart', tryUnlock, { passive: true });
document.addEventListener('click', tryUnlock, { passive: true });
document.addEventListener('keydown', tryUnlock);
})();
let ringSrc = null;
let ringAudio = null; // 自定义上传铃声的 Audio 单例（长铃循环可停止）
function playBuiltin(id, loop) {
const ctx = ensureCtx();
if (!ctx) return;
const buf = builtinBuffer(ctx, id);
if (!buf) return;
const start = () => {
let src;
try {
src = ctx.createBufferSource();
src.buffer = buf;
src.loop = !!loop;
const g = ctx.createGain();
g.gain.value = 0.9;
src.connect(g);
g.connect(ctx.destination);
src.start();
} catch (e) { return; }
if (loop) {
if (ringSrc) { try { ringSrc.stop(); } catch (e) {} }
ringSrc = src;
}
};
if (ctx.state === 'running') { start(); return; }
try {
const p = ctx.resume();
if (p && p.then) p.then(start).catch(function () {});
else start();
} catch (e) { start(); }
}
const releaseWhenDone = function (el) {
const done = function () { try { el.removeAttribute('src'); el.load(); } catch (e) {} };
el.addEventListener('ended', done);
el.addEventListener('error', done);
};
let ringObjUrl = null; // 通话铃声 blob: URL（stopSfx/替换时回收）
function revokeRingObjUrl() {
if (ringObjUrl) { try { URL.revokeObjectURL(ringObjUrl); } catch (e) {} ringObjUrl = null; }
}
function dataUrlToBlob(dataUrl, cb) {
try {
const p = fetch(dataUrl).then(function (r) { return r.blob(); });
if (p && p.then) p.then(function (b) { cb(b); }, function () { cb(null); });
else cb(null);
} catch (e) { cb(null); }
}
function ringBuiltinFallbackId() {
const bid = store.get(BKEYS.ring);
return (bid && bid !== 'none' && SYNTHS[bid]) ? bid : 'ring-warm';
}
let lastRingCustomFailToast = 0; // 兜底 toast 去重（5 分钟一次，避免每次来电都弹）
function ringCustomFail(wasLoop) {
if (ringAudio) { try { ringAudio.pause(); } catch (e) {} ringAudio = null; }
revokeRingObjUrl();
const now = Date.now();
if (now - lastRingCustomFailToast > 5 * 60 * 1000) {
lastRingCustomFailToast = now;
toast(wasLoop ? '自定义铃声无法播放，已改用内置铃声' : '自定义铃声无法播放');
}
if (wasLoop) playBuiltin(ringBuiltinFallbackId(), true); // 来电兜底：保证不无声
}
function playRingSrc(src, loop) {
if (ringAudio) { try { ringAudio.pause(); } catch (e) {} try { ringAudio.removeAttribute('src'); ringAudio.load(); } catch (e) {} }
ringAudio = new Audio(src);
ringAudio.loop = loop;
ringAudio.volume = 0.9;
let failed = false;
const fail = function () { if (!failed) { failed = true; ringCustomFail(loop); } };
ringAudio.addEventListener('error', fail);
ringAudio.play().catch(fail);
}
function playRingCustom(v, loop) {
if (v.indexOf('data:') === 0) {
dataUrlToBlob(v, function (b) {
if (b) {
try {
const newUrl = URL.createObjectURL(b);
revokeRingObjUrl(); // 先回收旧 URL，再挂新 URL（顺序不可反：先 revoke 会把新 URL 也一起回收）
ringObjUrl = newUrl;
playRingSrc(newUrl, loop);
return;
} catch (e) { revokeRingObjUrl(); }
}
revokeRingObjUrl();
playRingSrc(v, loop); // Blob 不可用（fetch 受限）→ dataURL 直播
});
} else {
revokeRingObjUrl();
playRingSrc(v, loop);
}
}
let ringReadGen = 0;
function siteMusicAudible() {
try { const m = window.__mochiMusic; return !!(m && m.el && m.el.paused === false); } catch (e) { return false; }
}
window.playSfx = function (type, opts) {
try {
if (type !== 'ring' && siteMusicAudible()) return;
const loop = !(opts && opts.loop === false);
const custom = store.get(KEYS[type]);
if (custom && typeof custom === 'string' && custom.length > 10) {
if (type === 'ring') {
playRingCustom(custom, loop);
return;
}
const a = new Audio(custom);
a.volume = 0.9;
releaseWhenDone(a);
a.play().catch(() => {});
return;
}
if (type === 'ring') {
const sst = sfxUnified() ? gStore : rawStore;
let needsAsk = false;
try { needsAsk = !!(sst && sst.awaitingBigKey && sst.awaitingBigKey(KEYS.ring)); } catch (e) {}
if (needsAsk) {
const gen = ++ringReadGen;
let settled = false;
const tryCustom = function () {
if (settled || gen !== ringReadGen) return;
let v = null;
try { v = sst.get(KEYS.ring); } catch (e) {}
if (v && typeof v === 'string' && v.length > 10) { settled = true; playRingCustom(v, loop); }
};
const builtinSeg = function () {
if (settled || gen !== ringReadGen) return;
settled = true;
const bid = store.get(BKEYS.ring);
if (bid !== 'none' && bid && SYNTHS[bid]) playBuiltin(bid, true);
};
tryCustom(); // 回读可能在问证人期间已落地（竞速窗口）
if (!settled) {
try { sst.whenBigKeyBack(KEYS.ring, tryCustom); } catch (e) {}
setTimeout(builtinSeg, 1600); // 确无此键（'absent' 不回调）或问不出结果时按时收场
}
return;
}
}
const bid = store.get(BKEYS[type]);
if (bid !== 'none' && bid && SYNTHS[bid]) playBuiltin(bid, type === 'ring' && loop);
} catch (e) {}
};
window.playSfxGc = function (type) {
const gcType = (type === 'in') ? 'gc-in' : 'gc-out';
const singleType = (type === 'in') ? 'in' : 'out';
try {
const touched = store.get(KEYS[gcType]) || store.get(BKEYS[gcType]);
window.playSfx(touched ? gcType : singleType, { loop: false });
} catch (e) { try { window.playSfx(singleType, { loop: false }); } catch (e2) {} }
};
window.stopSfx = function (type) {
if (type === 'ring') {
ringReadGen++; // #1485b：接听/挂断＝在飞的补读与超时兜底全部作废，不许迟响/双响
if (ringAudio) { try { ringAudio.pause(); } catch (e) {} ringAudio = null; }
revokeRingObjUrl();
if (ringSrc) { try { ringSrc.stop(); } catch (e) {} ringSrc = null; }
}
};
window.playBuiltinSfx = function (id, loop) { playBuiltin(id, loop); };
function sfxState(type) {
const custom = store.get(KEYS[type]);
if (custom && typeof custom === 'string' && custom.length > 10) {
return { custom: true, id: null, label: '自定义' };
}
const bid = store.get(BKEYS[type]);
if (bid === 'none' || !(bid && PRESET_NAMES[bid])) {
return { custom: false, id: 'none', label: '静音' };
}
return { custom: false, id: bid, label: PRESET_NAMES[bid] };
}
function handleUpload(type) {
window.mochiFilePick({
id: 'mochi-sfx-pick', accept: 'audio/*',
onFiles: (files) => {
const f = files && files[0];
if (!f) { toast('没有取到音频，请再选一次'); return; }
if (f.size > 3 * 1024 * 1024) { toast('音频较大（>3MB），可能占用较多存储空间'); }
toast('正在读取音频…');
const reader = new FileReader();
reader.onload = () => {
store.set(KEYS[type], reader.result);
store.remove(BKEYS[type]); // 切换到自定义，清掉内置选择避免胶囊高亮歧义
renderAllSfx();
toast(NAMES[type] + '已设置为自定义音频');
};
reader.onerror = () => { toast('音频读取失败'); };
reader.readAsDataURL(f);
}
});
}
function handleClear(type) {
store.remove(KEYS[type]);
renderAllSfx();
toast(NAMES[type] + '自定义音频已清除');
}
function renderTools(type, containerId) {
const el = document.getElementById(containerId);
if (!el) return;
el.innerHTML = '';
const st = sfxState(type);
const mk = (cls, label, cb) => {
const b = document.createElement('button');
b.type = 'button';
b.className = cls;
b.textContent = label;
b.addEventListener('click', cb);
el.appendChild(b);
};
if (st.custom) {
mk('cc-tool', '试听自定义', () => { window.playSfx(type, { loop: false }); });
mk('cc-tool cc-tool-danger', '清除自定义', () => handleClear(type));
} else {
mk('cc-tool', '上传自定义音频', () => handleUpload(type));
}
}
function updateVals() {
[['ring', 'sfx-ring-val'], ['in', 'sfx-in-val'], ['out', 'sfx-out-val'], ['gc-in', 'sfx-gcin-val'], ['gc-out', 'sfx-gcout-val']].forEach((pair) => {
const el = document.getElementById(pair[1]);
if (el) el.textContent = sfxState(pair[0]).label;
});
}
function renderPresets(type, containerId) {
const el = document.getElementById(containerId);
if (!el) return;
el.innerHTML = '';
const st = sfxState(type);
const ids = ['none'].concat(PRESET_ORDER[type] || []);
ids.forEach((id) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'sfx-preset' + ((!st.custom && st.id === id) ? ' on' : '');
b.textContent = (id === 'none') ? '静音' : (PRESET_NAMES[id] || id);
b.addEventListener('click', () => {
if (store.get(KEYS[type])) store.remove(KEYS[type]);
store.set(BKEYS[type], id);
renderAllSfx();
if (id === 'none') toast(NAMES[type] + '音效已静音');
else window.playSfx(type, { loop: false });
});
el.appendChild(b);
});
}
function renderAllSfx() {
renderPresets('ring', PRESET_CONTAINERS.ring);
renderPresets('in', PRESET_CONTAINERS.in);
renderPresets('out', PRESET_CONTAINERS.out);
renderPresets('gc-in', PRESET_CONTAINERS['gc-in']); // #698d：群聊收发两张卡片
renderPresets('gc-out', PRESET_CONTAINERS['gc-out']);
renderTools('ring', 'sfx-ring-tools');
renderTools('in', 'sfx-in-tools');
renderTools('out', 'sfx-out-tools');
renderTools('gc-in', 'sfx-gcin-tools');
renderTools('gc-out', 'sfx-gcout-tools');
updateVals();
}
try {
if (window.idbGet) {
const myPrefix = window.activePrefix();
['sfx-ring', 'sfx-in', 'sfx-out', 'sfx-ring-b', 'sfx-in-b', 'sfx-out-b'].forEach(key => {
window.idbGet(myPrefix + ':' + key).then(v => {
if (window.activePrefix() !== myPrefix) return;
if (v && typeof v === 'string' && v.length > 2 && !store.get(key)) {
store.set(key, v);
}
renderAllSfx();
});
});
}
} catch (e) {}
renderAllSfx();
document.addEventListener('contact-switched', () => {
renderAllSfx();
});
const sfxUniToggle = document.getElementById('sfx-unified');
function syncSfxUniRow() { if (sfxUniToggle) sfxUniToggle.checked = sfxUnified(); }
if (sfxUniToggle) {
sfxUniToggle.addEventListener('change', () => {
const on = !!sfxUniToggle.checked;
try { gStore.set('sfx-unified', on ? '1' : '0'); } catch (e) {}
if (on) {
['sfx-ring', 'sfx-in', 'sfx-out', 'sfx-ring-b', 'sfx-in-b', 'sfx-out-b'].forEach(k => {
const v = rawStore.get(k);
if (v !== null && v !== undefined && v !== '') gStore.set(k, v); else gStore.remove(k);
});
toast('已切换为全部桌面共用（以当前桌面的设置为共用设置）');
} else {
toast('已切换为各桌面各自设置');
}
renderAllSfx();
});
syncSfxUniRow();
}
document.addEventListener('contact-switched', syncSfxUniRow);
document.addEventListener('click', (e) => {
if (e.target && e.target.closest && e.target.closest('#row-sfx-settings')) {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const sp = document.getElementById('page-sfx-settings');
if (sp) sp.hidden = false;
}
});
document.addEventListener('click', (e) => {
if (e.target && e.target.closest && e.target.closest('#sfx-back')) {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const sp = document.getElementById('page-setting');
if (sp) sp.hidden = false;
}
});
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("sfx.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("sfx.js"); try { console.error("[JS] sfx.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[sfx.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/fullscreen.js ===== */
(function () { try {
(function () {
const uid = window.activePrefix();
const store = {
get(k){ try { return localStorage.getItem(window.activePrefix() + ':' + k); } catch(e){ return null; } },
set(k, v){ try { localStorage.setItem(window.activePrefix() + ':' + k, v); } catch(e){} }
};
const FS_KEY = 'fullscreen-enabled';
const FB_KEY = 'fullscreen-fallback';
let isIOS = false, isVia = false;
try {
const d = window.mochiDevice;
if (d) { isIOS = !!d.isIOS; isVia = !!d.isVia; }
} catch (e) {}
const _ua = String((navigator && navigator.userAgent) || '');
const isEdgeIOS = isIOS && /edg/i.test(_ua);
const isSafariIOS = isIOS && /safari/i.test(_ua) && !/edg|chrome|opt|fxios|via|quark|micromessenger/i.test(_ua);
const inIosStandalone = isIOS && (
window.navigator.standalone === true ||
(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
);
if (inIosStandalone) document.documentElement.classList.add('ios-pwa-standalone');
function fsSupported() {
return typeof document.documentElement.requestFullscreen === 'function'
|| typeof document.documentElement.webkitRequestFullscreen === 'function';
}
function isFullscreen() {
return !!(document.fullscreenElement || document.webkitFullscreenElement);
}
function viewportLandscape() {
if (!(window.innerWidth > window.innerHeight)) return false;
try {
const t = screen.orientation && screen.orientation.type;
if (typeof t === 'string' && t) {
if (/^portrait/i.test(t)) return false;
if (/^landscape/i.test(t)) return true;
}
} catch (e) {}
try {
const o = window.orientation;
if (typeof o === 'number' && !isNaN(o) && Math.abs(o) % 180 === 0) return false;
} catch (e) {}
return true;
}
function fsVisualActive() {
const d = document.documentElement;
return isFullscreen()
|| d.classList.contains('fs-css-active')
|| d.classList.contains('ios-fs-active')
|| !!(window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches);
}
function orientLockable() {
return !!(screen.orientation && typeof screen.orientation.lock === 'function');
}
function lockFsOrient() {
try {
if (screen.orientation && screen.orientation.lock) {
const p = screen.orientation.lock('portrait');
if (p && p.catch) p.catch(() => {});
return true;
}
} catch (e) {}
return false;
}
function unlockFsOrient() {
try {
if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock();
} catch (e) {}
}
function applyFsCss(on, syncBox) {
document.documentElement.classList.toggle('fs-css-active', on);
store.set(FB_KEY, on ? '1' : '0');
if (syncBox === false) return;
const el = document.getElementById('sf-fullscreen');
if (el) el.checked = on;
}
let _fsTipShown = false;
function showFsFallbackTip() {
if (_fsTipShown) return;
_fsTipShown = true;
const msg = isVia
? 'Via 浏览器的网页全屏会自动转成横屏，本应用已自动保持竖屏，不再横屏。\n\n想真全屏（隐藏浏览器栏）：Via 菜单 → 设置 → 通用 → 开启「全屏模式」，返回即竖屏沉浸全屏。'
: '当前浏览器的网页全屏会自动转成横屏，本应用已自动保持竖屏，不再横屏。\n\n想真全屏（隐藏浏览器栏）请：\n· 浏览器工具栏开启「竖屏锁定」后再开全屏；\n· 或「添加到主屏幕」从桌面图标打开（竖屏全屏）。';
if (window.openModal) {
window.openModal('竖屏全屏提示', '', () => {}, { noInput: true, staticText: msg });
} else {
try { if (window.toast) window.toast(msg.split('\n')[0]); } catch (e) {}
}
}
let _fsFailTipShown = false;
function showFsFailTip() {
if (_fsFailTipShown) return;
_fsFailTipShown = true;
const msg = '当前浏览器未允许进入全屏，已自动关闭该开关。\n\n可重试一次；或使用 Chrome/Edge 并允许全屏权限，或添加到主屏幕后从桌面图标打开。';
if (window.openModal) {
window.openModal('无法进入全屏', '', () => {}, { noInput: true, staticText: msg });
} else {
try { if (window.toast) window.toast('无法进入全屏：当前浏览器未允许，已自动关闭该开关'); } catch (e) {}
}
}
let _rotTipShown = false;
function showRotateTip() {
if (_rotTipShown) return;
_rotTipShown = true;
const msg = '屏幕当前仍是横屏，本应用已尝试自动恢复竖屏。\n\n若未恢复：\n· 打开手机下拉栏的「自动旋转」，竖着拿手机即可转回；\n· 或直接使用浏览器自带的全屏模式（Via 设置 → 通用 → 全屏模式）。';
if (window.openModal) {
window.openModal('请恢复竖屏', '', () => {}, { noInput: true, staticText: msg });
} else {
try { if (window.toast) window.toast('屏幕仍是横屏，本应用已尝试自动恢复竖屏'); } catch (e) {}
}
}
function showSystemFsNote() {
const msg = '全屏模式已关闭，下次启动不会自动进入全屏。\n\n当前应用是以「全屏显示」方式从主屏幕打开的（系统级全屏），浏览器的地址栏/工具栏由系统控制，需退出应用或从主屏幕重新打开后才会显示。';
if (window.openModal) {
window.openModal('全屏模式已关闭', '', () => {}, { noInput: true, staticText: msg });
} else {
try { if (window.toast) window.toast('全屏模式已关闭：当前是系统级全屏，需退出应用重开才显示地址栏'); } catch (e) {}
}
}
function forcePortrait(tries, cb) {
if (window.innerWidth <= window.innerHeight) { if (cb) cb(); return; } // 已竖屏
lockFsOrient();
if (tries > 0) setTimeout(() => forcePortrait(tries - 1, cb), 400);
else if (cb) cb();
}
let _fsMonTimer = null;
function stopFsMonitor() {
if (_fsMonTimer) { clearInterval(_fsMonTimer); _fsMonTimer = null; }
}
function startFsMonitorSafe() { if (isIOS) return; startFsMonitor(); }
function startFsMonitor() {
stopFsMonitor();
let left = 4000;
const tick = () => {
left -= 300;
if (!isFullscreen() && !document.documentElement.classList.contains('fs-active')) { stopFsMonitor(); return; }
if (viewportLandscape()) { onLandscapeDetected(); return; }
if (left <= 0) stopFsMonitor();
};
_fsMonTimer = setInterval(tick, 300);
setTimeout(tick, 250);
}
let _landscapeBusy = false;
function onLandscapeDetected() {
if (_landscapeBusy) return;
_landscapeBusy = true;
let tries = 0;
const attempt = () => {
if (window.innerWidth <= window.innerHeight) { _landscapeBusy = false; return; } // 转回来了
if (!isFullscreen()) { _landscapeBusy = false; handleLandscapeForced(); return; }
lockFsOrient();
if (++tries < 4) setTimeout(attempt, 400);
else { _landscapeBusy = false; handleLandscapeForced(); }
};
attempt();
}
function handleLandscapeForced() {
stopFsMonitor();
exitFs();
applyFsCss(true);
showFsFallbackTip();
forcePortrait(5, showRotateTip);
}
let _fsFlight = null, _fsFlightTimer = 0;
function closeFsFlight() { clearTimeout(_fsFlightTimer); _fsFlight = null; }
function openFsFlight(p) {
_fsFlight = p || true;
clearTimeout(_fsFlightTimer);
_fsFlightTimer = setTimeout(closeFsFlight, 1500);
if (p && p.then) p.then(closeFsFlight, closeFsFlight);
}
function enterFs() {
if (_fsFlight || isFullscreen()) return _fsFlight; // #1282 在途/已全屏＝不再另开一次切换事务
try {
const el = document.documentElement;
let p;
const fsOpts = { navigationUI: 'hide' };
if (el.requestFullscreen) p = el.requestFullscreen(fsOpts);
else if (el.webkitRequestFullscreen) p = el.webkitRequestFullscreen();
const tryLock = () => { lockFsOrient(); startFsMonitorSafe(); };
if (p && p.then) { openFsFlight(p); p.then(tryLock, tryLock); return p; } // #1282 请求落定前挂闸
openFsFlight(null);
setTimeout(tryLock, 300);
} catch (e) {}
return null;
}
function exitFs() {
closeFsFlight(); // #1282 主动退出＝撤闸，别让在途的进入请求挡住随后的恢复
try {
unlockFsOrient();
stopFsMonitor();
if (document.exitFullscreen) {
const p = document.exitFullscreen();
if (p && p.catch) p.catch(() => {});
}
else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
} catch (e) {}
}
let _sysToggle = false;
let _userFsOff = false;
function syncToggle(userIntent) {
const el = document.getElementById('sf-fullscreen');
if (el) {
if (!userIntent) _sysToggle = true;
el.checked = (_userFsOff && !isFullscreen()) ? false : fsVisualActive();
}
if (!userIntent) setTimeout(() => { _sysToggle = false; }, 0);
}
function applyFsInputHacks() {
const fs = isFullscreen();
document.querySelectorAll('input, textarea').forEach(inp => {
if (inp.type === 'checkbox' || inp.type === 'range' || inp.type === 'file' || inp.type === 'color') return;
if (fs) {
if (!inp.dataset.fsAuto) {
inp.dataset.fsAuto = '1';
inp.dataset.fsTplAc = inp.getAttribute('autocomplete') || '';
const ac = inp.getAttribute('autocomplete');
if (ac === 'new-password' || ac === 'current-password') inp.removeAttribute('autocomplete');
inp.setAttribute('autocomplete', 'off');
inp.dataset.fsOrigCorr = inp.getAttribute('autocorrect') || '';
inp.dataset.fsOrigCap = inp.getAttribute('autocapitalize') || '';
inp.dataset.fsOrigSpell = inp.getAttribute('spellcheck') || '';
inp.setAttribute('autocorrect', 'off');
inp.setAttribute('autocapitalize', 'off');
inp.setAttribute('spellcheck', 'false');
}
} else if (inp.dataset.fsAuto !== undefined) {
const tplAc = inp.dataset.fsTplAc;
if (tplAc) inp.setAttribute('autocomplete', tplAc); else inp.removeAttribute('autocomplete');
delete inp.dataset.fsTplAc;
const restore = (key, origKey) => {
const orig = inp.dataset[origKey] || '';
if (orig) inp.setAttribute(key, orig); else inp.removeAttribute(key);
delete inp.dataset[origKey];
};
restore('autocorrect', 'fsOrigCorr');
restore('autocapitalize', 'fsOrigCap');
restore('spellcheck', 'fsOrigSpell');
delete inp.dataset.fsAuto;
}
});
}
function showIosGuide() {
let msg;
if (isFullscreen()) {
msg = '已进入全屏模式，浏览器工具栏已隐藏。\n\niOS 顶部系统状态栏（时间/电量）由系统控制，任何网页都无法隐藏，这是所有 iPhone 网页的共同限制。';
} else if (inIosStandalone) {
msg = '已进入全屏模式。iOS 的系统状态栏（时间/电量）由系统控制，任何网页都无法隐藏，这是所有 iPhone 应用的共同限制。\n\n应用内的模拟状态栏（Mochi/时间/电量）已下移到系统状态栏正下方、两栏不重叠，内容顶满屏幕、屏幕利用更满。';
} else {
msg = '当前浏览器未允许本页进入全屏，开关已回滚。\n\niPhone 上想真正隐藏浏览器栏，只有：\n· 【推荐】改用 Safari 打开本站 → 底部「分享」→「添加到主屏幕」→ 点桌面图标打开，即无浏览器栏的独立应用；'
+ (isEdgeIOS ? '\n· Edge 菜单「添加到主屏幕」只会创建快捷方式，打开后仍是带工具栏的网页（就是现在的状态），这条路拿不到全屏。' : '')
+ '\n\n另外：iOS 顶部系统状态栏（时间/电量）永远无法由网页隐藏。';
}
if (window.openModal) {
window.openModal('iOS 全屏说明', '', () => {}, { noInput: true, staticText: msg });
} else {
try { if (window.toast) window.toast('iOS 全屏说明：推荐 Safari 添加到主屏幕后从桌面图标打开'); } catch (e) {}
}
}
let _iosFsSettled = false;
function iosFsFailed() {
if (_iosFsSettled) return;
_iosFsSettled = true;
if (isFullscreen()) return;
const t = document.getElementById('sf-fullscreen');
if (inIosStandalone) { if (t) t.checked = true; showIosGuide(); return; }
if (t) t.checked = false;
showIosGuide();
}
function iosTryNativeFs() {
_iosFsSettled = false;
let p = null;
try {
const el = document.documentElement;
if (el.requestFullscreen) p = el.requestFullscreen({ navigationUI: 'hide' });
else if (el.webkitRequestFullscreen) p = el.webkitRequestFullscreen();
} catch (e) {}
if (p && p.catch) p.catch(() => { iosFsFailed(); });
syncFsClass();
setTimeout(() => {
if (isFullscreen()) { _iosFsSettled = true; applyFsInputHacks(); return; }
iosFsFailed();
}, 1500);
}
function applyIosFs(on) {
document.documentElement.classList.toggle('ios-fs-active', on);
store.set(FS_KEY, on ? '1' : '0');
const el = document.getElementById('sf-fullscreen');
if (el) el.checked = on;
}
function relabelIosToggle() {
const el = document.getElementById('sf-fullscreen');
if (!el) return;
const row = el.closest('.set-row') || el.closest('.gs-row');
if (!row) return;
const span = row.querySelector('#sf-fullscreen-label') || row.querySelector('span span') || row.querySelector('span');
if (!span) return;
span.textContent = inIosStandalone
? '全屏模式（内容顶满，系统状态栏不可隐藏）'
: // v3.26.x：浏览器标签态现在真的去请求原生全屏（不再一律拒绝），文案照实描述；
'全屏模式（iOS 浏览器全屏，不支持时会弹说明）';
}
const fsToggle = document.getElementById('sf-fullscreen');
if (fsToggle) {
fsToggle.addEventListener('change', () => {
if (fsToggle.checked) {
_userFsOff = false;
if (isIOS) {
if (inIosStandalone) applyIosFs(true);
if (fsSupported()) iosTryNativeFs();
else { if (!inIosStandalone) fsToggle.checked = false; showIosGuide(); }
return;
}
if (viewportLandscape()) {
forcePortrait(4, showRotateTip);
return;
}
if (isVia) {
applyFsCss(true);
showFsFallbackTip();
return;
}
if (!fsSupported()) {
fsToggle.checked = false;
try { if (window.toast) window.toast('当前浏览器不支持全屏：请使用 Chrome/Edge，或添加到主屏幕后从桌面图标打开'); } catch (e) {}
return;
}
if (!orientLockable()) {
applyFsCss(true);
showFsFallbackTip();
return;
}
applyFsCss(false, false);
enterFs();
syncFsClass();
setTimeout(() => {
if (!isIOS && isFullscreen() && viewportLandscape()) {
store.set(FB_KEY, '1');
handleLandscapeForced();
return;
}
const t = document.getElementById('sf-fullscreen');
if (t && t.checked && !fsVisualActive()) {
t.checked = false;
showFsFailTip();
}
}, 1500);
} else {
if (isIOS && inIosStandalone) { applyIosFs(false); return; }
_userFsOff = true;
applyFsCss(false);
exitFs();
syncFsClass();
store.set(FS_KEY, '0');
setTimeout(() => {
if (!_userFsOff) return;
const t = document.getElementById('sf-fullscreen');
const stillSysFs = window.matchMedia && window.matchMedia('(display-mode: fullscreen)').matches;
if (t && !t.checked && stillSysFs) showSystemFsNote();
}, 300);
}
});
if (isIOS) { try { relabelIosToggle(); } catch (e) {} }
}
const fsHelp = document.getElementById('sf-fullscreen-help');
if (fsHelp) {
const openFsHelp = function (e) {
if (e) { try { e.stopPropagation(); e.preventDefault(); } catch (er) {} }
showIosGuide();
};
fsHelp.addEventListener('click', openFsHelp);
fsHelp.addEventListener('keydown', function (e) {
if (e.key === 'Enter' || e.key === ' ') openFsHelp(e);
});
}
function syncFsClass() {
const d = document.documentElement;
const _fs = isFullscreen();
d.classList.toggle('fs-active', _fs);
if (isIOS) d.classList.toggle('ios-native-fs', _fs);
}
function fsInPwa() {
try {
return !!(window.matchMedia && window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches);
} catch (e) { return false; }
}
let _wentBg = false;
let _lastVisibleAt = Date.now();
function handleFsExit() {
stopFsMonitor();
const d = document.documentElement;
if (!fsInPwa()) {
setTimeout(() => {
if (document.visibilityState !== 'visible') return;            // 已在后台 → 系统行为
if (_wentBg) return;                                           // 复核窗口内切过后台
try { if (d.classList.contains('fs-css-active')) return; } catch (e) {} // 横屏兜底自有状态
if (_lastVisibleAt && Date.now() - _lastVisibleAt < 1500) { reenterFs(); return; } // 回前台补发的系统退出
try { store.set(FS_KEY, '0'); } catch (e) {}
try { store.set(FB_KEY, '0'); } catch (e) {}
try { d.classList.remove('fs-css-active'); } catch (e) {}
}, 700);
}
}
document.addEventListener('fullscreenchange', () => {
syncToggle(false); applyFsInputHacks(); syncFsClass();
if (isFullscreen()) startFsMonitorSafe(); else handleFsExit();
});
document.addEventListener('webkitfullscreenchange', () => {
syncToggle(false); applyFsInputHacks(); syncFsClass();
if (isFullscreen()) startFsMonitorSafe(); else handleFsExit();
});
document.addEventListener('orientationchange', () => {
if (isIOS) return; // FIX 2026-09-05 #189（iOS 无方向锁，转横不纠偏不弹窗）
const d = document.documentElement;
if (!d.classList.contains('fs-active') && !d.classList.contains('fs-css-active')) return;
if (window.innerWidth <= window.innerHeight) return;
if (isFullscreen()) onLandscapeDetected();
else forcePortrait(5, showRotateTip);
});
syncFsClass();
try { syncToggle(false); } catch (e) {}
try { applyFsInputHacks(); } catch (e) {}
let _retryArmed = false;
function disarmRetry() {
if (!_retryArmed) return;
_retryArmed = false;
document.removeEventListener('click', retryClick, true);
document.removeEventListener('touchstart', retryTouch, true);
}
function onFsSwitch(t) {
if (!t || typeof t.closest !== 'function') return false;
if (t.closest('#sf-fullscreen, #cs-fullscreen')) return true;
const lb = t.closest('label');
return !!(lb && (lb.htmlFor === 'sf-fullscreen' || lb.htmlFor === 'cs-fullscreen' ||
lb.querySelector('#sf-fullscreen, #cs-fullscreen')));
}
function retryClick(e) { if (!e.isTrusted || onFsSwitch(e.target)) return; doRetry(); }
function retryTouch(e) { if (!e.isTrusted || onFsSwitch(e.target)) return; doRetry(); }
function doRetry() {
disarmRetry();
if (store.get(FS_KEY) !== '1' || isFullscreen()) return; // 用户已关闭/已全屏 → 放弃
if (store.get(FB_KEY) === '1' && !isVia && orientLockable() && fsSupported()) {
enterFs();
setTimeout(() => {
if (isFullscreen()) { applyFsCss(false, false); return; }
if (!document.documentElement.classList.contains('fs-css-active')) applyFsCss(true);
}, 1500);
return;
}
enterFs();
}
function armRetry() {
if (isIOS) return;
disarmRetry();
_retryArmed = true;
document.addEventListener('click', retryClick, true);
document.addEventListener('touchstart', retryTouch, true);
}
function reenterFs() {
if (isIOS) return;
if (store.get(FS_KEY) !== '1') return;
if (isFullscreen()) return;
if (store.get(FB_KEY) === '1') { applyFsCss(true); try { syncToggle(false); } catch (e) {} armRetry(); return; }
if (isVia || !orientLockable()) { applyFsCss(true); return; }
if (!fsSupported()) return;
enterFs();
armRetry();
}
try {
if (store.get(FS_KEY) === '1') {
if (isIOS && inIosStandalone) applyIosFs(true);
else reenterFs();
}
} catch (e) {}
document.addEventListener('visibilitychange', () => {
if (document.visibilityState !== 'visible') { _wentBg = true; return; }
_wentBg = false;
_lastVisibleAt = Date.now();   // v3.11.x：记录回前台时刻（供 handleFsExit 时序判定）
if (isIOS && inIosStandalone) { if (store.get(FS_KEY) === '1') applyIosFs(true); }
else reenterFs();
});
const obs = new MutationObserver(() => {
if (_sysToggle) return;
const el = document.getElementById('sf-fullscreen');
if (el) store.set(FS_KEY, el.checked ? '1' : '0');
});
const el0 = document.getElementById('sf-fullscreen');
if (el0) { obs.observe(el0, { attributes: true, attributeFilter: ['checked'] }); }
const EG_KEY = 'fs-edge-guard';
let _egLayers = null;
let _egTouchHandler = null;
function edgeGuardEnabled() { return store.get(EG_KEY) === '1'; }
function fsAnyActive() {
const d = document.documentElement;
return isFullscreen() || d.classList.contains('fs-active')
|| d.classList.contains('fs-css-active') || d.classList.contains('ios-fs-active');
}
function enableEdgeGuard() {
if (_egLayers) return;
const css = 'position:fixed;top:0;width:24px;height:100vh;z-index:99999;background:transparent;touch-action:none;pointer-events:auto;';
const left = document.createElement('div');
left.setAttribute('style', css + 'left:0;');
const right = document.createElement('div');
right.setAttribute('style', css + 'right:0;');
document.body.appendChild(left);
document.body.appendChild(right);
_egLayers = [left, right];
_egTouchHandler = (e) => {
const t = e.touches && e.touches[0];
if (!t) return;
if (t.clientX <= 24 || t.clientX >= window.innerWidth - 24) {
try { e.preventDefault(); e.stopPropagation(); } catch (err) {}
}
};
document.addEventListener('touchstart', _egTouchHandler, { passive: false, capture: true });
}
function disableEdgeGuard() {
if (_egLayers) { _egLayers.forEach(l => { try { l.remove(); } catch (err) {} }); _egLayers = null; }
if (_egTouchHandler) { document.removeEventListener('touchstart', _egTouchHandler, true); _egTouchHandler = null; }
}
function applyEdgeGuard() {
if (edgeGuardEnabled() && fsAnyActive()) enableEdgeGuard();
else disableEdgeGuard();
}
let _egTipShown = false;
function showEdgeGuardTip() {
if (_egTipShown) return;
_egTipShown = true;
const msg = '已开启全屏边缘防误触。屏幕左右边缘 24px 内的触摸将被拦截，避免触发部分浏览器的音量/亮度边缘手势。\n\n若仍无效（雨见等浏览器的边缘手势是系统级，网页可能拦不住），最可靠的方法是在浏览器设置 → 手势/全屏中关闭「边缘滑动调节音量/亮度」。';
if (window.openModal) {
window.openModal('全屏边缘防误触', '', () => {}, { noInput: true, staticText: msg });
}
}
const egToggle = document.getElementById('sf-edge-guard');
if (egToggle) {
egToggle.checked = edgeGuardEnabled();
egToggle.addEventListener('change', () => {
store.set(EG_KEY, egToggle.checked ? '1' : '0');
applyEdgeGuard();
if (egToggle.checked) showEdgeGuardTip();
});
}
const _egObs = new MutationObserver(() => applyEdgeGuard());
_egObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
applyEdgeGuard();
function gameFsHasActive() {
var nodes = document.getElementsByClassName('poke-card game-fs');
for (var i = 0; i < nodes.length; i++) { if (!nodes[i].hidden) return true; }
return false;
}
var _gfsPhone = document.querySelector('.phone') || (document.body || document.documentElement);
function applyGameFsElevate() {
try {
if (!_gfsPhone.classList.contains('game-fs-active') && !document.getElementsByClassName('poke-card').length) return;
_gfsPhone.classList.toggle('game-fs-active', gameFsHasActive());
} catch (e) {}
}
var _gfsRaf = 0;
function _gfsSchedule() {
if (_gfsRaf) return;
_gfsRaf = requestAnimationFrame(function () { _gfsRaf = 0; applyGameFsElevate(); });
}
function _gfsHitOne(n, deep) {
if (!n || n.nodeType !== 1) return false;
if (n.classList && n.classList.contains('poke-card')) return true;
if (!deep) return false;
try { return !!n.querySelector('.poke-card'); } catch (e) { return false; }
}
function _gfsHit(muts) {
for (var i = 0; i < muts.length; i++) {
var m = muts[i];
if (m.type === 'attributes') { if (_gfsHitOne(m.target, false)) return true; continue; }
var a = m.addedNodes, r = m.removedNodes, k;
for (k = 0; k < a.length; k++) if (_gfsHitOne(a[k], true)) return true;
for (k = 0; k < r.length; k++) if (_gfsHitOne(r[k], true)) return true;
}
return false;
}
var _gfsObs = new MutationObserver(function (muts) { if (_gfsHit(muts)) _gfsSchedule(); });
_gfsObs.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'hidden'], childList: true });
applyGameFsElevate();
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("fullscreen.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("fullscreen.js"); try { console.error("[JS] fullscreen.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[fullscreen.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/data-backup.js ===== */
(function () { try {
(function () {
const LS_HEADROOM = 512 * 1024;
const SNAPSHOT_KEY = 'xy-home-v2:__auto-backup-snapshot';
const IMPORT_LOG_KEY = 'xy-home-v2:__import-log';
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2600);
}
function impEl() {
let el = document.getElementById('cc-import-progress');
if (!el) {
el = document.createElement('div');
el.id = 'cc-import-progress';
el.className = 'cc-import-progress';
el.innerHTML = '<div class="cc-ip-box">' +
'<div class="cc-ip-title" id="cc-ip-title">正在导入…</div>' +
'<div class="cc-ip-bar"><div class="cc-ip-fill" id="cc-ip-fill"></div></div>' +
'<div class="cc-ip-sub" id="cc-ip-sub"></div></div>';
document.body.appendChild(el);
}
return el;
}
function impShow(title, sub, pct) {
const el = impEl();
el.hidden = false;
const t = document.getElementById('cc-ip-title');
const s = document.getElementById('cc-ip-sub');
const f = document.getElementById('cc-ip-fill');
if (t) t.textContent = title;
if (s) s.textContent = sub || '';
if (f) f.style.width = (pct == null ? '' : Math.max(0, Math.min(100, pct)) + '%');
}
function impHide() {
const el = document.getElementById('cc-import-progress');
if (el) el.hidden = true;
}
function byteLen(s) {
if (s == null) return 0;
if (typeof s !== 'string') s = JSON.stringify(s);
let n = 0;
for (let i = 0; i < s.length; i++) {
const c = s.charCodeAt(i);
n += c < 0x80 ? 1 : c < 0x800 ? 2 : c < 0xD800 || c > 0xDFFF ? 3 : 4;
}
return n;
}
function fmtLocalTime(iso) {
if (!iso) return '未知';
const d = new Date(iso);
if (isNaN(d.getTime())) return '未知';
const p = (n) => String(n).padStart(2, '0');
return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
function localDateStr(d) {
const p = (n) => String(n).padStart(2, '0');
return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
function readFileText(file) {
return new Promise((resolve) => {
const rd = { text: '', err: null, why: '' };
function done(why) { rd.why = why; resolve(rd); }
if (typeof file.text === 'function') {
file.text().then((t) => {
if (t === '' && file.size > 0) readViaReader();
else { rd.text = String(t); done(t === '' ? 'zero-byte' : 'text-ok'); }
}).catch((e) => { rd.err = e; readViaReader(); });
} else readViaReader();
function readViaReader() {
const r = new FileReader();
r.onload = () => {
rd.text = String(r.result || '');
if (rd.text !== '') { rd.err = null; done('reader-ok'); }
else done(rd.err ? 'unreadable' : 'reader-empty');
};
r.onerror = () => {
if (!rd.err) rd.err = new Error('读取失败：FileReader 无法读出文件内容');
done('unreadable');
};
r.readAsText(file, 'utf-8');
}
});
}
function impLog(w) { try { if (window.mochiImportLog) window.mochiImportLog('backup:' + w); } catch (e) {} }
function blobToBase64(blob) {
return blob.arrayBuffer().then((buf) => {
const bytes = new Uint8Array(buf);
const CHUNK = 3 * 5120; // 15360 字节，3 的倍数
let out = '';
for (let i = 0; i < bytes.length; i += CHUNK) {
const end = Math.min(i + CHUNK, bytes.length);
let bin = '';
for (let j = i; j < end; j++) bin += String.fromCharCode(bytes[j]);
out += btoa(bin);
}
return out;
});
}
const PACK_MERGE = 4 * 1024 * 1024;   // 每 ~4MB 合并一次进 Blob（Blob 拼接是引用合并、不复制内存）
const PACK_SLICE = 1 * 1024 * 1024;   // 超长字符串一次转义的分片长度（分片转义拼接＝整体转义）
const PACK_DEPTH = 3;                 // 容器下钻层数：值→元素→子元素；再深才整包 stringify
const PACK_YIELD = 64;                // 每写这么多个片段让出一次主线程（防空屏假死/ANR）
function createJsonPack() {
const parts = [];
let len = 0, since = 0, blob = null;
const flush = () => {
if (!parts.length) return;
blob = new Blob(blob ? [blob].concat(parts) : parts, { type: 'application/json;charset=utf-8' });
parts.length = 0;
len = 0;
};
return {
push(s) { if (!s) return; parts.push(s); len += s.length; if (len >= PACK_MERGE) flush(); },
tick() {
if (++since < PACK_YIELD) return Promise.resolve();
since = 0;
return new Promise((r) => setTimeout(r, 0));
},
finish() { flush(); return blob || new Blob([], { type: 'application/json;charset=utf-8' }); }
};
}
function packString(pack, s) {
if (s.length <= PACK_SLICE) { pack.push(JSON.stringify(s)); return; }
pack.push('"');
let i = 0;
while (i < s.length) {
let end = Math.min(i + PACK_SLICE, s.length);
if (end < s.length && s.charCodeAt(end - 1) >= 0xD800 && s.charCodeAt(end - 1) <= 0xDBFF) end--;
if (end <= i) end = i + 1;
pack.push(JSON.stringify(s.slice(i, end)).slice(1, -1));
i = end;
}
pack.push('"');
}
function isPlainObject(v) {
const p = Object.getPrototypeOf(v);
return p === Object.prototype || p === null;
}
async function packValue(pack, v, depth, cfg, stat) {
if (v === null || v === undefined) { pack.push('null'); return; }
const t = typeof v;
if (t === 'string') {
if (cfg.strip && v.length > 1024 && /^data:[^,]*;base64,/i.test(v.slice(0, 64))) {
stat.stripCnt++; stat.stripChars += v.length;
pack.push('""');
return;
}
packString(pack, v);
return;
}
if (t === 'number') { pack.push(isFinite(v) ? String(v) : 'null'); return; }
if (t === 'boolean') { pack.push(v ? 'true' : 'false'); return; }
if (depth < PACK_DEPTH) {
if (Array.isArray(v)) {
pack.push('[');
for (let i = 0; i < v.length; i++) {
if (i) pack.push(',');
await packValue(pack, v[i], depth + 1, cfg, stat);
if (stat.own) v[i] = null; // 值来自 IDB 读取（本次导出的私有副本）→ 序列化完即释放
if (depth === 0) await pack.tick();
}
pack.push(']');
return;
}
if (t === 'object' && isPlainObject(v)) {
const keys = Object.keys(v);
pack.push('{');
let wrote = false;
for (let i = 0; i < keys.length; i++) {
const child = v[keys[i]];
if (child === undefined || typeof child === 'function') continue;
if (wrote) pack.push(',');
wrote = true;
pack.push(JSON.stringify(keys[i]) + ':');
await packValue(pack, child, depth + 1, cfg, stat);
if (stat.own) { try { delete v[keys[i]]; } catch (e) {} }
if (depth === 0) await pack.tick();
}
pack.push('}');
return;
}
}
const whole = JSON.stringify(v);
pack.push(whole === undefined ? 'null' : whole);
}
function overSmallLimit(v, limit) {
try {
if (typeof v === 'string') return v.length > limit;
if (v instanceof Blob) return v.size > limit;
if (Array.isArray(v)) {
let n = 0;
for (let i = 0; i < v.length; i++) {
const m = v[i];
if (typeof m === 'string') n += m.length;
else if (m && typeof m === 'object') {
if (typeof m.text === 'string') n += m.text.length;
if (typeof m.img === 'string') n += m.img.length;
if (typeof m.voice === 'string') n += m.voice.length;
const ps = m.parts;
if (Array.isArray(ps)) for (let j = 0; j < ps.length; j++) { const p = ps[j]; if (p && typeof p.v === 'string') n += p.v.length; }
n += 64;
} else n += 32;
if (n > limit) return true;
}
return false;
}
if (v && typeof v === 'object') {
const ks = Object.keys(v);
let n = 0;
for (let i = 0; i < ks.length; i++) {
const m = v[ks[i]];
if (typeof m === 'string') n += m.length;
else if (m && typeof m === 'object') n += 2048;
else n += 32;
n += ks[i].length;
if (n > limit) return true;
}
return false;
}
return false;
} catch (e) { return true; }
}
async function jsonToBlobStreaming(meta, readNext, small) {
const pack = createJsonPack();
const cfg = meta.cfg;
const stat = { own: false, stripCnt: 0, stripChars: 0 };
let first = true;
let chunk = '{"version":"1.0","app":"mochi-zika","exportTime":' + JSON.stringify(meta.exportTime) + ',"idb":{';
while (true) {
const ent = await readNext();
if (!ent) break;
chunk += (first ? '' : ',') + JSON.stringify(ent.k) + ':';
first = false;
pack.push(chunk);
chunk = '';
stat.own = ent.own === true;
await packValue(pack, ent.v, 0, cfg, stat);
await pack.tick();
}
pack.push(chunk + '},"ls":{');
const sKeys = Object.keys(small);
for (let i = 0; i < sKeys.length; i++) {
if (i) pack.push(',');
stat.own = false; // 小键值是 localStorage 原串/别处共用的值，一律不动源
pack.push(JSON.stringify(sKeys[i]) + ':');
await packValue(pack, small[sKeys[i]], 1, cfg, stat);
}
pack.push('}}');
pack.stat = stat;
return pack;
}
const LS_SMALL_LIMIT = 20 * 1024;        // ≤ 此体积的键进备份的 ls 段（localStorage），其余进 idb 段
const MODE_IMPORT_WARN = 120 * 1024 * 1024; // 成品文件超过这个体积就如实提示「新设备可能导不回」
const MUSIC_KEY_RE = /:music-file:/;      // 本地上传音乐的文件体：最占体积、且新设备上可重新添加
const MEDIA_POOL_KEY_RE = /^xy-home-v2:media:[0-9a-f]{32}$/;
const CHAT_KEY_RE = /(?:^|:)(?:chat-msgs|chat-blk-idx|chat-blk-[0-9]+)$/;
const GROUP_CHAT_KEY_RE = /^xy-home-v2:(?:group-chat-msgs|gc-msgs-.+)$/;
function isChatMsgKey(k) { return CHAT_KEY_RE.test(k) || GROUP_CHAT_KEY_RE.test(k); }
function isAuthorityKey(k) { return /:chat-msgs$/.test(k) || /:chat-blk-(?:idx|[0-9]+)$/.test(k) || GROUP_CHAT_KEY_RE.test(k) || /:feed-posts$/.test(k); } // #722：块键是 IDB 权威（LS 无副本）
const MEDIA_TOKEN_RE = /@@m:([0-9a-f]{32})/g;
const UTF8_SAMPLE = 512;
function estUtf8Bytes(s, esc) {
const str = String(s == null ? '' : s);
const n = str.length;
if (!n) return 0;
const m = n < UTF8_SAMPLE ? n : UTF8_SAMPLE;
let extra = 0, quoted = 0; // extra＝相对「1 字节/字符」多出的字节；quoted＝转义后会多 1 字节的字符数
for (let i = 0; i < m; i++) {
const c = str.charCodeAt(i);
if (c > 127) extra += c > 2047 ? 2 : 1;
else if (esc && (c === 34 || c === 92 || c < 32)) quoted++;
}
return Math.round(n * (1 + extra / m + (esc ? quoted / m : 0)));
}
function collectMediaHashes(v, out) {
const scan = (s) => {
if (typeof s !== 'string' || s.indexOf('@@m:') < 0) return;
MEDIA_TOKEN_RE.lastIndex = 0;
let m;
while ((m = MEDIA_TOKEN_RE.exec(s))) out.add(m[1]);
};
try {
if (typeof v === 'string') { scan(v); return; }
if (!Array.isArray(v)) return;
for (let i = 0; i < v.length; i++) {
const m = v[i];
if (!m || typeof m !== 'object') continue;
scan(m.text); scan(m.img); scan(m.voice);
if (m.quote && typeof m.quote === 'object') {
scan(m.quote.t);
if (Array.isArray(m.quote.imgs)) for (let j = 0; j < m.quote.imgs.length; j++) scan(m.quote.imgs[j]);
}
if (Array.isArray(m.parts)) for (let j = 0; j < m.parts.length; j++) { const p = m.parts[j]; if (p && typeof p === 'object') scan(p.v); }
}
} catch (e) {}
}
function exportCfg(mode) {
if (mode === 'no-music') return { mode: mode, label: '不含音乐文件', note: '不含本地音乐文件', skip: (k) => MUSIC_KEY_RE.test(k), strip: false };
if (mode === 'text') return { mode: mode, label: '只备份文字', note: '不含图片/语音/音乐附件', skip: (k) => MUSIC_KEY_RE.test(k) || MEDIA_POOL_KEY_RE.test(k), strip: true };
if (mode === 'chat') return { mode: mode, label: '仅聊天记录', note: '只含各桌面聊天与群聊记录', skip: (k) => !isChatMsgKey(k), strip: false, mediaRefs: true };
return { mode: 'full', label: '完整备份', note: '全部数据完整', skip: () => false, strip: false };
}
let expStage = '';
let expKey = '';
let expKeyBytes = 0;
async function doExport(mode) {
const cfg = exportCfg(mode);
try {
await runExport(cfg);
} catch (e) {
impHide();
reportExportError(e, cfg);
}
}
function reportExportError(e, cfg) {
const msg = (e && (e.message || String(e))) || '未知错误';
const isLen = /string length/i.test(msg);
const at = (expStage ? '\n出错环节：' + expStage : '') +
(expKey ? '\n涉及数据：' + expKey + (expKeyBytes ? '（约 ' + fmtSize(expKeyBytes) + '）' : '') : '');
const advice = isLen
? '\n根因：这台设备的数据量已超出浏览器一次能生成的字符串上限，单个文件的完整备份做不到。\n' +
'请重新点「导出数据」改选「不含音乐文件」或「只备份文字」；确实要一份全量备份，' +
'先用「查看存储」清掉不再需要的音乐/图片附件后再导。'
: '\n请重新点「导出数据」再试一次；反复失败时先重启浏览器（释放被占满的内存）再导，' +
'或改选范围更小的备份。';
if (window.openModal) {
window.openModal('导出未完成', '', function () {}, {
noInput: true, okText: '知道了', big: true,
staticText: '「' + cfg.label + '」中途失败。本机数据没有任何改动（导出不写不删业务键），已生成的临时文件会自动释放。\n' +
'原因：' + msg + at + advice
});
} else {
toast('导出未完成：' + msg);
}
}
function measureProject() {
return new Promise((resolve) => {
impShow('正在准备导出…', '正在统计本机数据体积…', 8);
const lsChars = {};   // 键 → 存储口径字符数（×2＝UTF-16 字节）
const lsFile = {};    // 键 → 文件口径字节数（UTF-8），去重减项要用同一口径
let projFile = 0, projStorage = 0, musicFile = 0;
let chatFile = 0;
const poolSize = {};
const mediaRefs = new Set();
try {
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (!k || k.indexOf('xy-home-v2:') !== 0 || k === SNAPSHOT_KEY) continue;
const v = localStorage.getItem(k) || '';
const c = k.length + v.length;
const fbVal = estUtf8Bytes(v, true);
lsChars[k] = v.length;
lsFile[k] = fbVal;
projFile += k.length + fbVal; projStorage += c * 2;
if (isChatMsgKey(k)) { chatFile += k.length + fbVal; collectMediaHashes(v, mediaRefs); }
}
} catch (e) {}
const finish = (ok) => {
if (ok) {
mediaRefs.forEach(function (h) {
const s = poolSize['xy-home-v2:media:' + h];
if (s) chatFile += s;
});
}
resolve({ ok: ok, projFile: projFile, projStorage: projStorage, musicFile: musicFile, chatFile: chatFile });
};
const listFn = window.idbListKeys;
if (!listFn || !window.idbGetMany) { finish(false); return; }
Promise.resolve(listFn()).then(function (keys) {
if (!keys) { finish(false); return; }
const list = keys.filter(function (k) {
const s = String(k || '');
return s.indexOf('xy-home-v2:') === 0 && s !== SNAPSHOT_KEY;
});
const BATCH = 80;
let pos = 0;
const step = function () {
if (pos >= list.length) { finish(true); return; }
const batch = list.slice(pos, pos + BATCH);
pos += batch.length;
window.idbGetMany(batch).then(function (map) {
batch.forEach(function (k) {
const v = map[k];
let c = 0, fb = 0, blob = 0;
try {
if (typeof v === 'string') { c = v.length; fb = estUtf8Bytes(v, true); }
else if (typeof Blob !== 'undefined' && v instanceof Blob) { blob = v.size; fb = Math.round(blob * 4 / 3); }
else if (typeof ArrayBuffer !== 'undefined' && v instanceof ArrayBuffer) { blob = v.byteLength; fb = Math.round(blob * 4 / 3); }
else if (v !== undefined && v !== null) { const js = JSON.stringify(v); c = js.length; fb = estUtf8Bytes(js); }
} catch (e) { c = 0; fb = 0; }
const isMusic = MUSIC_KEY_RE.test(String(k));
const lsC = lsChars[k];
const isChat = isChatMsgKey(String(k));
const keyBytes = String(k).length; // 键名也要进文件（JSON 里每个键都带名字），且只算一次
const auth = isAuthorityKey(String(k));
if (lsC !== undefined && lsC <= LS_SMALL_LIMIT && !auth) { c = 0; fb = 0; blob = 0; }
else if (lsC !== undefined) {
projFile -= keyBytes + (lsFile[k] || 0);
projStorage -= (keyBytes + lsC) * 2;
if (isChat) chatFile -= keyBytes + (lsFile[k] || 0);
} else {
projFile += keyBytes;             // LS 里没有这个键 → 键名只由这里计一次
if (isChat) chatFile += keyBytes;
}
projFile += fb;
projStorage += c * 2 + blob;
if (isMusic) musicFile += fb;
if (isChat) { chatFile += fb; collectMediaHashes(v, mediaRefs); }
if (MEDIA_POOL_KEY_RE.test(String(k))) poolSize[String(k)] = fb + (lsC === undefined ? keyBytes : 0);
});
impShow('正在准备导出…', '正在统计本机数据体积 ' + pos + '/' + list.length, Math.round(pos / Math.max(1, list.length) * 40));
setTimeout(step, 0);
}).catch(function () { setTimeout(step, 0); });
};
step();
}).catch(function () { finish(false); });
});
}
function askExportMode() {
return new Promise((resolve) => {
let settled = false;
const finish = (m) => { if (settled) return; settled = true; resolve(m); };
const ask = (info, usage) => {
impHide();
const bigRef = info ? info.projFile : usage;
if (!window.openModal) { finish('full'); return; }
const head = info
? ('本机数据约 ' + fmtSize(info.projStorage) +
(info.quota ? '（占配额 ' + Math.max(0.1, Math.round(info.projStorage / info.quota * 1000) / 10) + '%）' : '') +
'；预估文件：完整 ' + fmtSize(info.projFile) +
'、不含音乐 ' + fmtSize(Math.max(0, info.projFile - info.musicFile)) +
'、仅聊天记录 ' + fmtSize(info.chatFile || 0) + '、只备份文字更小。\n' +
'两个数口径不同：本机数据按存储占用算（1 字符 2 字节），文件按实际字节算（图片/语音的 base64 约 1 字符 1 字节、汉字 3 字节）——所以附件多时文件约为本机数据的一半，中文文字多时两者接近、文件甚至更大。\n')
: ('本机数据约 ' + fmtSize(usage) + '（整域名占用口径，含同域其他站点，仅供参考）。\n');
window.openModal('选择导出范围', '', function (v) {
finish(v || 'full');
}, {
noInput: true, okText: '开始导出', pill: 'full', lock: true, big: true,
pills: [{ label: '完整备份', value: 'full' }, { label: '不含音乐文件', value: 'no-music' },
{ label: '只备份文字', value: 'text' }, { label: '仅聊天记录', value: 'chat' },
{ label: '取消', value: 'cancel' }],
staticText: head +
'完整备份：全部数据（含音乐/图片/语音），文件最大，超过约 ' + fmtSize(MODE_IMPORT_WARN) + ' 时新设备可能导不回来。\n' +
'不含音乐：跳过本地上传的歌曲；只备份文字：再跳过图片语音——两者其余数据都完整。\n' +
'仅聊天记录：只要聊天——各桌面联系人（含默认桌面）与群聊的记录，消息引用的图片语音一并带走；设置/字卡/朋友圈/音乐不进文件。' +
(info ? '（体积为实测估算，以完成提示为准）' : '')
});
};
let estUsage = 0, estQuota = 0;
const estReady = new Promise((done) => {
try {
if (navigator.storage && navigator.storage.estimate) {
navigator.storage.estimate().then((est) => {
estUsage = (est && est.usage) || 0;
estQuota = (est && est.quota) || 0;
done();
}, () => done());
return;
}
} catch (e) {}
done();
});
measureProject().then((m) => {
return estReady.then(() => {
ask((m && m.ok) ? { projFile: m.projFile, projStorage: m.projStorage, musicFile: m.musicFile, chatFile: m.chatFile, quota: estQuota } : null, estUsage);
});
}).catch(() => { ask(null, estUsage); });
});
}
async function runExport(cfg) {
expStage = '读取本地数据';
expKey = '';
expKeyBytes = 0;
impShow('正在导出…', '正在读取全部数据', 3);
const exportTime = new Date().toISOString();
const small = {};
const cover = exportCoverage();
const lsBig = {};
try {
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (!k || k.indexOf('xy-home-v2:') !== 0) continue;
if (k === SNAPSHOT_KEY) continue; // v3.7.0：副本键不进导出文件（防自包含无限增长）
if (k === IMPORT_LOG_KEY) continue; // #1272：LS 侧跳过导入回执键（本机取证不进备份文件）
if (cfg.skip(k)) continue; // #275 范围外键（文字模式的媒体池等）同样不进小键段，防 strip 剥成空串入库
const v = localStorage.getItem(k);
if (byteLen(v) > LS_SMALL_LIMIT || MEDIA_POOL_KEY_RE.test(k)) lsBig[k] = v; // 大键：留待 IndexedDB 权威读取
else { small[k] = v; cover.see(k, v); }
}
} catch (e) {}
const exportMissing = []; // 权威键降级记录（只剩有损快照或丢失）
let idbKeys = [];
if (window.idbListKeys || window.idbGetAllKeys) {
let listed = null;
try {
listed = window.idbListKeys ? await window.idbListKeys() : ((await window.idbGetAllKeys()) || []);
} catch (e) { listed = null; }
if (listed === null) {
impHide();
if (window.openModal) {
window.openModal('导出未完成', '', function () {}, {
noInput: true, okText: '知道了',
staticText: '没能读到本地数据库清单（浏览器存储繁忙或超时）。\n' +
'为避免生成一份「看着完整其实缺数据」的备份，本次导出已中止。\n' +
'请回到桌面稍等十几秒后再点「导出数据」；若多次失败，重启浏览器再试。'
});
} else {
toast('导出未完成：未能读取本地数据库，请稍候重试');
}
return;
}
idbKeys = listed;
}
function routeValue(k, v, own) {
cover.see(k, v);
if (isAuthorityKey(k)) { try { delete small[k]; } catch (e) {} } // 有损 LS 快照不得混进备份
if (MEDIA_POOL_KEY_RE.test(k)) {
try { delete small[k]; } catch (eSmall) {} // LS 侧若有旧副本（上一次错路由的遗留）一律让位给权威值
return { k: k, v: v, own: own };
}
if (!overSmallLimit(v, LS_SMALL_LIMIT)) { small[k] = v; return null; }
return { k: k, v: v, own: own };
}
const mediaRefs = new Set();
let mediaRefQueue = null, mediaRefCursor = 0;
const mediaRefSeen = {};
const estTotal = Math.max(1, idbKeys.length + Object.keys(lsBig).length);
let cursor = 0;      // idbKeys 游标
let tailKeys = null; // idbKeys 走完后，lsBig 里没被 IDB 收录的键（最终兜底）
let tailCursor = 0;
let skipped = 0;     // 按所选范围排除掉的键数（音乐文件等）
let skippedMedia = 0; // #275 文字模式跳过的媒体池条目数（单列，不混进音乐计数）
const pct = () => 8 + Math.round((idbKeys.length ? Math.min(cursor, idbKeys.length) / idbKeys.length : 1) * 78);
async function readNext() {
while (cursor < idbKeys.length) {
const k = idbKeys[cursor++];
expKey = k;
expKeyBytes = 0;
try {
if (k.indexOf('xy-home-v2:') !== 0) continue;
if (k === SNAPSHOT_KEY) continue; // v3.7.0：副本键不进导出文件
if (k === IMPORT_LOG_KEY) continue; // #1272：IDB 侧同样跳过导入回执键
if (k in small && !isAuthorityKey(k)) continue;
if (cfg.skip(k)) { skipped++; if (MEDIA_POOL_KEY_RE.test(k)) skippedMedia++; continue; } // 所选范围之外的键（本地音乐文件/文字模式媒体池）
impShow('正在导出…', '正在读取并打包 ' + Math.min(cursor, estTotal) + ' / ' + estTotal, pct());
let v = await window.idbGet(k);
if ((v === undefined || v === null) && lsBig[k] === undefined) {
for (let retry = 0; retry < 3 && (v === undefined || v === null); retry++) {
await new Promise(r => setTimeout(r, 200));
v = await window.idbGet(k);
}
}
if (v !== undefined && v !== null) {
expKeyBytes = typeof v === 'string' ? v.length * 2 : (v instanceof Blob ? v.size : 0);
if (cfg.mediaRefs) collectMediaHashes(v, mediaRefs);
if (v instanceof Blob) {
const ent = routeValue(k, 'data:' + (v.type || 'audio/mpeg') + ';base64,' + await blobToBase64(v), true);
delete lsBig[k]; // 已收录 IDB 权威值，不再回落 LS 兜底
if (ent) return ent; // 小值已并进 ls 段 → 继续拉下一个键
continue;
}
const ent = routeValue(k, v, true); // 权威值以 IDB 为准（含最新聊天记录）
delete lsBig[k];
if (ent) return ent;
continue;
} else if (window.idbGetCached && window.idbGetCached(k) !== undefined) {
const cv = window.idbGetCached(k);
expKeyBytes = typeof cv === 'string' ? cv.length * 2 : 0;
const ent = routeValue(k, cv, false);
delete lsBig[k];
if (ent) return ent;
continue;
} else if (lsBig[k] !== undefined) {
const sv = lsBig[k];
delete lsBig[k];
expKeyBytes = typeof sv === 'string' ? sv.length * 2 : 0;
if (isAuthorityKey(k)) exportMissing.push(k);
const ent = routeValue(k, sv, false);
if (ent) return ent;
continue;
} else {
try {
const lsV = localStorage.getItem(k);
if (lsV !== null) { const ent = routeValue(k, lsV, false); if (ent) return ent; }
} catch (e) {}
exportMissing.push(k);
}
} catch (e) {} // 单键失败跳过，继续导出其余键
}
if (cfg.mediaRefs) {
if (mediaRefQueue === null) mediaRefQueue = Array.from(mediaRefs);
while (mediaRefCursor < mediaRefQueue.length) {
const mk = 'xy-home-v2:media:' + mediaRefQueue[mediaRefCursor++];
if (mediaRefSeen[mk]) continue;
mediaRefSeen[mk] = 1;
expKey = mk;
expKeyBytes = 0;
impShow('正在导出…', '正在打包聊天图片/语音 ' + mediaRefCursor + ' / ' + mediaRefQueue.length, pct());
try {
const mv = await window.idbGet(mk);
if (mv === undefined || mv === null) continue;
const ment = routeValue(mk, mv, true);
if (ment) return ment; // 大条目交打包器流式写（小条目已并进 ls 段）
} catch (e) {}
}
}
if (tailKeys === null) tailKeys = Object.keys(lsBig);
while (tailCursor < tailKeys.length) {
const k = tailKeys[tailCursor++];
if (!(k in lsBig)) continue;
expKey = k;
if (cfg.skip(k)) { skipped++; continue; }
const v = lsBig[k];
delete lsBig[k];
expKeyBytes = typeof v === 'string' ? v.length * 2 : 0;
const ent = routeValue(k, v, false);
if (ent) return ent;
}
expKey = '';
expKeyBytes = 0;
return null;
}
impShow('正在导出…', '正在读取并打包数据', 8);
expStage = '打包数据文件';
const pack = await jsonToBlobStreaming({ exportTime: exportTime, cfg: cfg }, readNext, small);
const blob = pack.finish();
let coverText = (cfg.mode === 'full' ? '导出内容（全局全部数据）：\n' : '导出内容（' + cfg.label + '）：\n') + cover.lines().join('\n') + '\n——';
if (skipped) coverText += '\n· 按所选范围跳过本地音乐文件 ' + skipped + ' 个（到新设备重新添加即可）';
if (skippedMedia) coverText += '\n· 按所选范围跳过图片附件（媒体池条目）' + skippedMedia + ' 个（只备份文字＝图片不进文件）';
if (pack.stat.stripCnt) {
coverText += '\n· 按所选范围跳过图片/语音等媒体附件 ' + pack.stat.stripCnt + ' 处（约 ' +
fmtSize(pack.stat.stripChars * 2) + '，文字与设置全部保留）';
}
if (exportMissing.length) {
const nameOf = function (k) {
const tail = k.slice('xy-home-v2:'.length);
if (/:chat-msgs$/.test(k)) return '聊天记录(' + tail + ')';
if (/:feed-posts$/.test(k)) return '朋友圈(' + tail + ')';
if (/:cc-groups$/.test(k)) return '字卡库(' + tail + ')';
if (/:cc-groups-public$/.test(k)) return '公用字卡库(' + tail + ')';
if (/:quote-cards$/.test(k)) return '自定义字卡(' + tail + ')';
if (/:fav-msgs$/.test(k)) return '收藏(' + tail + ')';
if (/:avatar-/.test(k)) return '头像(' + tail + ')';
if (/:music-file:/.test(k)) return '音乐文件(' + tail + ')';
if (/:reply-/.test(k)) return '回复设置(' + tail + ')';
if (/:ta-/.test(k)) return 'TA回复字卡(' + tail + ')';
return tail;
};
const names = exportMissing.map(nameOf);
coverText += '\n⚠ 以下数据可能未完整导出（IDB 读取失败，仅拿到有损快照或丢失）：\n' + names.map(n => '· ' + n).join('\n') + '\n请勿清空原设备数据，建议重启浏览器后重新导出。';
}
if (blob.size > MODE_IMPORT_WARN) {
coverText += '\n⚠ 这个文件约 ' + fmtSize(blob.size) + '，新设备导入时要一次性读入整个文件，' +
'这么大有较大概率导入失败。建议重新点「导出数据」改选「不含音乐文件」或「只备份文字」再做一份。';
}
const fname = (cfg.mode === 'chat' ? 'mochi聊天记录_' : 'mochi数据备份_') + localDateStr(new Date()) + '.json';
const sizeStr = fmtSize(blob.size);
const doneText = '数据已导出（' + sizeStr + '，' + cfg.note + '）';
if (cfg.mode !== 'chat') {
try {
if (window.xyStore) window.xyStore('xy-home-v2').set('__last-backup', String(Date.now()));
else localStorage.setItem('xy-home-v2:__last-backup', String(Date.now()));
} catch (e) {}
}
impShow('正在导出…', '正在准备保存文件', 92);
const saveRes = await saveBackupFile(blob, fname);
impHide();
if (saveRes === 'ok') { toast(doneText); return; }
if (window.openModal) {
window.openModal('备份已打包完成（' + sizeStr + '）', '', () => {
afterDownloadAttempt(blob, fname, undefined, undefined,
doneText, '仍未触发下载。请重新点击「导出数据」并确认保存下载文件——这份文件是你的唯一备份');
}, { noInput: true, big: true, staticText: coverText + '\n数据已经打包好，还没开始保存。\n点「确定」开始下载保存到本机，点「取消」放弃本次保存。\n（请务必确认下载保存成功：本机不再另存副本，这个文件就是唯一备份）' });
} else {
toast('备份已打包（' + sizeStr + '），请重新点击「导出数据」触发下载并保存文件（唯一备份）');
}
}
async function saveBackupFile(blob, fname, shareTitle, saveTypes) {
const file = new File([blob], fname, { type: blob.type || 'application/json;charset=utf-8' });
const brokenFileShare = !!((window.mochiDevice || {}).env || {}).brokenFileShare;
const shareMax = 50 * 1024 * 1024;
if (!brokenFileShare && blob.size <= shareMax && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
try {
await navigator.share({ files: [file], title: shareTitle || 'mochi 数据备份' });
return 'ok';
} catch (e) {
if (e && e.name === 'AbortError') return 'cancel';
}
}
if (window.showSaveFilePicker) {
try {
const handle = await window.showSaveFilePicker({
suggestedName: fname,
types: saveTypes || [{ description: 'JSON 备份', accept: { 'application/json': ['.json'] } }]
});
const w = await handle.createWritable();
await w.write(blob);
await w.close();
return 'ok';
} catch (e) {
if (e && e.name === 'AbortError') return 'cancel';
}
}
return 'blocked';
}
function anchorDownload(blob, fname) {
try {
const a = document.createElement('a');
const url = URL.createObjectURL(blob);
a.href = url;
a.download = fname;
document.body.appendChild(a);
a.click();
setTimeout(() => { try { if (a.parentNode) a.remove(); } catch (e) {} }, 5000);
setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 300000);
window.addEventListener('pagehide', function h() {
window.removeEventListener('pagehide', h);
try { URL.revokeObjectURL(url); } catch (e) {}
});
return true;
} catch (e) { return false; }
}
function downloadAskEnv() {
return !!((window.mochiDevice || {}).env || {}).downloadAsk;
}
function anchorDownloadDataUrl(blob, fname, cb) {
try {
if (!blob || blob.size > 30 * 1024 * 1024) { cb(false); return; }
const fr = new FileReader();
fr.onload = function () {
try {
const a = document.createElement('a');
a.href = String(fr.result || '');
a.download = fname;
document.body.appendChild(a);
a.click();
setTimeout(function () { try { if (a.parentNode) a.parentNode.removeChild(a); } catch (e) {} }, 5000);
cb(true);
} catch (e) { cb(false); }
};
fr.onerror = function () { cb(false); };
fr.readAsDataURL(blob);
} catch (e) { cb(false); }
}
function altSaveFile(blob, fname, shareTitle, saveTypes) {
const tryDataUrl = function () {
anchorDownloadDataUrl(blob, fname, function (ok) {
if (ok) { toast('已用另一种方式触发下载「' + fname + '」，请到下载列表确认'); return; }
try { if (anchorDownload(blob, fname)) { toast('已再触发一次下载「' + fname + '」，请到下载列表确认；若仍没有文件，把本页网址复制到系统浏览器或 Chrome 的地址栏重新打开再导出'); return; } } catch (e) {}
saveAskHelp(blob, fname);
});
};
const shareCrash = !!((window.mochiDevice || {}).env || {}).shareSheetCrash;
try {
const file = new File([blob], fname, { type: blob.type || 'application/octet-stream' });
if (!shareCrash && navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
navigator.share({ files: [file], title: shareTitle || 'mochi 导出文件' }).then(
function () { toast('已通过系统分享保存「' + fname + '」'); },
function () { tryDataUrl(); } // 面板没弹/被系统拒绝 → 换 data: 直下
);
return;
}
} catch (e) {}
tryDataUrl();
}
function saveAskHelp(blob, fname) {
const envLine = 'mochi 导出求救：文件 ' + fname + '（' + fmtSize(blob.size) + '）分享/直下/补发三条保存通道都被拦下'
+ '；UA=' + (function () { try { return navigator.userAgent; } catch (e) { return '?'; } })()
+ '；页面=' + (function () { try { return location.href; } catch (e2) { return '?'; } })();
if (!window.openModal) { toast('这台浏览器拦住了网页下载：请把本页网址复制进系统自带浏览器或 Chrome 的地址栏打开再导出'); return; }
window.openModal('三种保存方式都被拦下了', '', null, {
noInput: true,
staticText: '先确认一件事：你是从桌面图标或浏览器地址栏直接打开本页的吗？\n'
+ '从微信 / QQ / 应用商店等 App 里点进来的页面是「内置小窗」，不是 Chrome 本体，会拦下载。\n\n'
+ '做法：点下面按钮复制网址，粘贴进系统浏览器或 Chrome 的地址栏打开，再导出一次。',
exportBtn: { label: '复制网址和设备信息', fn: function () {
try {
const ta = document.createElement('textarea');
ta.value = envLine;
ta.setAttribute('readonly', '');
ta.style.cssText = 'position:fixed;left:-9999px;top:0;width:10px;height:10px;opacity:0;';
document.body.appendChild(ta);
try { ta.select(); } catch (e) {}
let ok = false;
try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
try { if (ta.parentNode) ta.parentNode.removeChild(ta); } catch (e3) {}
toast(ok ? '已复制网址和设备信息：粘贴到浏览器地址栏打开'
: '复制失败，请手动复制上方网址到浏览器打开');
} catch (e4) {}
} }
});
}
function afterDownloadAttempt(blob, fname, shareTitle, saveTypes, doneText, failText) {
let ok = false;
try { ok = anchorDownload(blob, fname); } catch (e) { ok = false; }
toast(ok ? (doneText || '已开始下载') : (failText || '下载未能触发'));
if (!downloadAskEnv()) return; // #815：追问名单外的内核一步到位（桌面 Chrome/Edge/三星等下载可靠零噪音）
setTimeout(function () {
if (!window.openModal) return;
window.openModal('文件已保存了吗？', '', null, {
noInput: true,
staticText: '请到浏览器「下载列表 / 通知栏」确认文件是否已保存：\n' + fname
+ '\n\n如果没看到文件（部分手机浏览器会静默拦下网页下载），点下面的按钮换一种方式保存。',
exportBtn: { label: '没开始下载？换一种方式', fn: function () { try { altSaveFile(blob, fname, shareTitle, saveTypes); } catch (e) {} } }
});
}, 700);
}
window.mochiExportFile = function (json, fname, title) {
let blob;
try { blob = new Blob([json], { type: 'application/json;charset=utf-8' }); } catch (e) { return Promise.resolve('fail'); }
return Promise.resolve(saveBackupFile(blob, fname, title)).then((res) => {
if (res === 'ok') { toast('已保存「' + fname + '」'); return 'ok'; }
if (res === 'cancel') return 'cancel';
if (window.openModal) {
window.openModal('文件已打包（' + fmtSize(blob.size) + '）', '', () => {
afterDownloadAttempt(blob, fname, title, undefined, '已导出「' + fname + '」', '仍未触发下载，请改用复制文字或换系统浏览器重试');
}, { noInput: true, staticText: '点「确定」开始下载保存到本机，点「取消」放弃本次保存。' });
return 'blocked';
}
return 'fail';
}).catch(() => 'fail'); // #758：意外 reject 也退回调用方的兜底链，不再静默死掉
};
window.mochiExportBlob = function (blob, fname, shareTitle, saveTypes) {
if (!(blob instanceof Blob)) return Promise.resolve('fail');
return Promise.resolve(saveBackupFile(blob, fname, shareTitle, saveTypes)).then((res) => {
if (res === 'ok') { toast('已保存「' + fname + '」'); return 'ok'; }
if (res === 'fail') return 'fail';
if (window.openModal) {
window.openModal('文件已打包（' + fmtSize(blob.size) + '）', '', () => {
afterDownloadAttempt(blob, fname, shareTitle, saveTypes, '已开始下载「' + fname + '」', '仍未触发下载，请改用复制文字或换系统浏览器重试');
}, { noInput: true, staticText: '点「确定」开始下载保存到本机，点「取消」放弃本次保存。' });
return 'blocked';
}
return 'fail';
}).catch(() => 'fail'); // #758：意外 reject 也退回调用方的兜底链（docx 走 legacy 裸下载），不再静默死掉
};
function fmtSize(n) {
if (!n) return '0 KB';
if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
if (n >= 1024) return Math.round(n / 1024) + ' KB';
return Math.round(n) + ' B';
}
function exportCoverage() {
const RULES = [
[/:chat-msgs$/, '聊天记录', arr => arr.length + ' 条'],
[/:group-chat-msgs$|:gc-msgs-/, '群聊记录', arr => arr.length + ' 条'],
[/mail-letters/, '信箱', arr => arr.length + ' 封'],
[/feed-posts/, '朋友圈', arr => arr.length + ' 条'],
[/cc-groups/, '字卡库', obj => Object.keys(obj).length + ' 组'],
[/quote-cards/, '自定义字卡', arr => arr.length + ' 张'],
[/fav-msgs/, '收藏', arr => arr.length + ' 条'],
[/:avatar-user$|:avatar-partner$/, '头像', null],
[/music-file:|music-favs/, '音乐', null],
[/divine-history/, '占卜记录', arr => arr.length + ' 条'],
[/cal-my-|records-/, '日历/纪念', null],
[/memo-|myarc/, '备忘录/档案', null],
[/gc-profiles/, '群聊资料', null],
[/period-|cycle-/, '经期记录', null],
[/accounting|expense/, '记账', null],
[/garden-|room-data/, '花园/房间', null],
[/drift-data/, '漂流瓶', null],
[/desk-layout|hidden-icons/, '桌面布局', null]
];
const BIG_STR = 1024 * 1024;
const desc = new Array(RULES.length).fill(null); // null＝该功能还没见到非空数据
const from = new Array(RULES.length).fill('');   // 该描述来自哪个键：同键后来的值（IDB 权威）覆盖前值（LS 快照）
const unwrap = (v) => {
if (typeof v !== 'string') return v;
try { return JSON.parse(v); } catch (e) { return v; }
};
return {
see(k, v) {
if (v === null || v === undefined) return;
const bigStr = typeof v === 'string' && v.length > BIG_STR;
for (let i = 0; i < RULES.length; i++) {
if (desc[i] !== null && from[i] !== k) continue;
if (!RULES[i][0].test(k)) continue;
if (bigStr) { desc[i] = RULES[i][2] ? '✓有（数据较大）' : '✓有'; from[i] = k; continue; }
const parsed = unwrap(v);
if (parsed === null || parsed === undefined || parsed === '') { desc[i] = null; continue; }
try {
const parse = RULES[i][2];
desc[i] = (parse && (Array.isArray(parsed) || typeof parsed === 'object'))
? parse(parsed) : '✓有';
from[i] = k;
} catch (e) { desc[i] = '✓有'; from[i] = k; }
}
},
lines() {
const out = [];
for (let i = 0; i < RULES.length; i++) if (desc[i] !== null) out.push('· ' + RULES[i][1] + '：' + desc[i]);
return out.length ? out : ['· 检查到无数据（备份为空）'];
}
};
}
function backupSummary(data) {
const fmtMB = (n) => (n / 1048576).toFixed(1) + ' MB';
const cnt = (o) => (o && typeof o === 'object' ? Object.keys(o).length : 0);
const bytesOf = (v) => (v == null ? 0 : byteLen(typeof v === 'string' ? v : JSON.stringify(v)));
let lsB = 0, idbB = 0;
Object.keys(data.ls || {}).forEach(k => { lsB += bytesOf(data.ls[k]); });
Object.keys(data.idb || {}).forEach(k => { idbB += bytesOf(data.idb[k]); });
let chatN = '无';
try {
const all = Object.keys(data.idb || {}).concat(Object.keys(data.ls || {}));
const chats = all.filter(k => /:chat-msgs$/.test(k));
let n = 0;
chats.forEach(k => {
const raw = (data.idb && data.idb[k]) || (data.ls && data.ls[k]);
const arr = typeof raw === 'string' ? JSON.parse(raw) : raw;
if (Array.isArray(arr)) n += arr.length;
});
if (n) chatN = n + ' 条';
} catch (e) {}
const allKeys = Object.keys(data.ls || {}).concat(Object.keys(data.idb || {}));
const avMe = !!allKeys.find(k => /:avatar-user$/.test(k));
const avTa = !!allKeys.find(k => /:avatar-partner$/.test(k));
let fish = null;
const fishK = allKeys.find(k => /:fish-total$/.test(k));
if (fishK) fish = (data.ls && data.ls[fishK]) !== undefined ? data.ls[fishK] : (data.idb && data.idb[fishK]);
const lines = [];
lines.push('备份内容（请确认是对的文件）：');
lines.push('· 导出时间：' + fmtLocalTime(data.exportTime));
lines.push('· 小存储 ' + cnt(data.ls) + ' 项（' + fmtMB(lsB) + '）+ 大文件 ' + cnt(data.idb) + ' 项（' + fmtMB(idbB) + '）');
lines.push('· 聊天记录：' + chatN);
lines.push('· 头像：我 ' + (avMe ? '✓有' : '✗无') + '，TA ' + (avTa ? '✓有' : '✗无'));
lines.push('· 摸鱼累计：' + (fish !== null ? fish : '✗无'));
lines.push('若这里显示「聊天记录：无/头像✗」等，说明不是最新完整备份，请勿导入。');
return lines.join('\n');
}
const RETAIN_BATCH = 8; // 一批八键：整库残留键挤同一趟只读事务，几十 MB 必然超 idbGetMany 的 4s+4s
async function readRetainKeys(retain) {
const kept = [];
for (let i = 0; i < retain.length; i += RETAIN_BATCH) {
const slice = retain.slice(i, i + RETAIN_BATCH);
let map = {};
try { map = (await window.idbGetMany(slice)) || {}; } catch (e) { map = {}; }
for (let j = 0; j < slice.length; j++) {
const k = slice[j];
if (k in map) { // 这一格有回执：值就保留，undefined/null 就是库里确实没有
const v = map[k];
if (v !== undefined && v !== null) kept.push({ k: k, v: v });
continue;
}
const one = await readRetainedKey(k);
if (one.unknown) return { abort: true, unknownKey: k }; // 问不出＝未知，绝不清掉
if (one.v !== undefined && one.v !== null) kept.push({ k: k, v: one.v });
}
}
return kept;
}
async function readRetainedKey(key) {
if (typeof window.idbGet !== 'function') return { unknown: true }; // 连问的口子都没有＝未知，不许按「库里没有」清掉
try {
const late = window.idbLateRead && window.idbLateRead(key);
if (late) {
const lv = await late;
if (lv !== undefined && lv !== null) return { v: lv };
return { unknown: true };
}
} catch (e) {}
let size = 0;
try { size = (window.idbBigSize && window.idbBigSize(key)) || 0; } catch (e) {}
const info = { minWaitMs: 4000 + Math.min(28000, Math.ceil(Math.max(size, 1) / 1048576) * 2000) };
let v;
try { v = await window.idbGet(key, info); } catch (e) { v = undefined; }
if (v !== undefined && v !== null) return { v: v };
return info.ambiguous ? { unknown: true } : { none: true };
}
async function doImport(file) {
impShow('正在读取数据文件…', '大备份（上百 MB）解析需要几秒，请稍候', null);
let data;
try {
const rd = await readFileText(file);
impLog('read:' + rd.why + ' size=' + (file && file.size) + ' name=' + ((file && file.name) || '').slice(0, 24));
const text = rd.text;
if (!text && rd.err) throw rd.err;
if (!text) throw new Error('读空：内核回读内容为空（' + (rd.why === 'zero-byte' ? '文件是 0 字节' : '两条读取腿都回空') + '，size=' + (file && file.size) + '）');
data = JSON.parse((text.charCodeAt(0) === 0xFEFF ? text.slice(1) : text) || 'null');
} catch (e) {
impHide();
const msg = (e && (e.message || String(e))) || '';
if (/string length|out of memory|ArrayBuffer length|memory/i.test(msg)) {
impLog('fail:too-large');
if (window.openModal) {
window.openModal('这份备份太大，本机读不进去', '', function () {}, {
noInput: true, okText: '知道了', big: true,
staticText: '文件本身没有坏，是它超过了浏览器一次能读入的体积上限（导入要把整个文件一次读成字符串再解析）。\n' +
'本机数据没有被改动。\n请在原设备上重新点「导出数据」，选择「不含音乐文件」或「只备份文字」再做一份体积更小的备份。'
});
} else {
toast('这份备份太大，本机读不进去——请在原设备上改选更小的备份范围重导一份');
}
return;
}
if (/读空|读取失败/i.test(msg)) {
impLog('fail:empty-read');
if (window.openModal) {
window.openModal('没有从这份文件读出内容', '', function () {}, {
noInput: true, okText: '知道了', big: true,
staticText: '原因：' + msg + '\n\n浏览器从你选的文件里一个字都没读到（多半是传输/下载不完整，或选到了还没写完的空文件）。\n' +
'本机数据没有被改动。\n请回到原设备重新「导出数据」，用云盘/数据线完整传到这台设备（微信发送会压缩改名，容易传坏），再选新文件导入。'
});
} else {
toast('没有从这份文件读出内容，请重新导出并完整传输后再导入');
}
return;
}
if (/unexpected (end of|token)|expected .*json|invalid or unexpected token|invalid character|unterminated/i.test(msg)) {
impLog('fail:syntax');
if (window.openModal) {
window.openModal('这份备份文件读不出来', '', function () {}, {
noInput: true, okText: '知道了', big: true,
staticText: '原因：' + msg + '\n\n多半是文件本身不完整（导出或传输过程被截断/损坏），或选错了文件（不是「导出数据」产生的备份）。\n' +
'本机数据没有被改动。\n建议回到原设备重新「导出数据」，用微信文件/云盘等完整传输一份再导入；数据较大时改选「不含音乐文件」或「只备份文字」。'
});
} else {
toast('备份文件不完整或损坏（' + msg + '），请重新导出并完整传输后再导入');
}
return;
}
impLog('fail:read ' + msg.slice(0, 60));
if (window.openModal) {
window.openModal('读不了这份数据文件', '', function () {}, {
noInput: true, okText: '知道了', big: true,
staticText: '原因：' + msg + '\n\n本机数据没有被改动。请确认选的是「导出数据」产生的备份文件后重试；反复失败可先重启浏览器（释放被占满的内存）再试。'
});
} else {
toast('读不了这份数据文件：' + msg);
}
return;
}
impHide();
if (!data || typeof data !== 'object') {
impLog('reject:not-object');
toast('不是 mochi 导出的数据文件');
return;
}
if (Array.isArray(data) || Array.isArray(data.msgs)) {
impLog('route:chat-file');
if (window.openModal && window.runChatAllImport) {
window.openModal('这份是「聊天记录」备份文件', '', function () { window.runChatAllImport(file); }, {
noInput: true, okText: '去导入这份聊天记录', big: true,
staticText: '它的内容是单个桌面的聊天记录，不是「导出数据 → 完整备份」产生的整包文件，完整备份入口不会导入它。\n' +
'点「去导入这份聊天记录」走「仅聊天记录」通道：先预览条数再确认，只覆盖聊天记录，设置/字卡/音乐都不动。\n' +
'（若想恢复全部数据，请在原设备选「导出数据 → 完整备份」。）'
});
} else {
toast('这份是聊天记录文件，请改用「导入数据 → 仅聊天记录」');
}
return;
}
if (data.ls == null || typeof data.ls !== 'object') data.ls = {};
const MOCHI_PREFIX = 'xy-home-v2:';
const lsLooksMochi =
Object.keys(data.ls).some(k => k.indexOf(MOCHI_PREFIX) === 0) ||
!!(data.idb && typeof data.idb === 'object' && Object.keys(data.idb).some(k => k.indexOf(MOCHI_PREFIX) === 0));
if (data.app && data.app !== 'mochi-zika' && !lsLooksMochi) {
impLog('reject:app-mismatch');
toast('不是 mochi 导出的数据文件');
return;
}
const hasMochiKeys = lsLooksMochi;
function confirmAndImport(d) {
if (!window.openModal) return;
const summary = backupSummary(d);
let adjNote = '';
try {
const adjKeys = Object.keys(d.ls || {}).filter(k => /^xy-home-v2:screen-adj-(top|bottom|h|desk|shift|text|side|kbgap)$/.test(k) && parseInt(d.ls[k], 10));
if (adjKeys.length) adjNote = '\n\n⚠ 这份备份带有屏幕适配偏移（' + adjKeys.length + ' 项，属于原来的那台设备）。换设备恢复后若出现错位/裁切，到 设置→屏幕适配微调 点「全部恢复默认」再重新拖，或用「屏幕适配诊断→一键修正」。';
} catch (eA) {}
window.openModal('确定导入数据？将覆盖当前所有数据，且无法恢复。', '', () => {
impLog('confirm:go');
doImportGo(d);
}, { noInput: true, staticText: summary + adjNote });
}
if (!hasMochiKeys) {
const allKeys = Object.keys(data.ls || {}).concat(Object.keys(data.idb || {}));
if (!allKeys.length) {
impLog('reject:empty-backup');
toast('备份文件是空的（无任何数据键），没有可导入的数据');
return;
}
const firstColon = allKeys[0].indexOf(':');
if (firstColon < 0) {
impLog('reject:key-format');
toast('备份文件键格式异常（无冒号分隔），无法导入');
return;
}
const detectedPrefix = allKeys[0].slice(0, firstColon + 1);
const allSamePrefix = allKeys.every(k => k.indexOf(detectedPrefix) === 0);
if (!allSamePrefix) {
toast('备份文件键前缀混乱（多种前缀），无法自动迁移。样例：' + allKeys.slice(0, 5).join('、'));
return;
}
const mochiKeyTails = [
'chat-msgs', 'cc-groups', 'active-contact', 'contacts', 'fish-total',
'avatar-user', 'avatar-partner', 'desk-image-src', 'music-file:',
'theme-mode', 'accent-color', 'reply-settings', 'chat-settings',
'cs-', 'lbl-', 'avatar-', 'desk-', 'app-icon-', 'widget-',
'phone-bg', 'page-bg-', 'card-bg-', 'hidden-icons', 'ico-radius',
'divine-history', 'divine-send-auto', 'call-mini-', 'records-',
'fav-msgs', 'invite-ask-history',
'gc-profiles', 'gc-beauty', 'checkin-', 'my-emoji-groups', 'poke-',
'reply-', 'feed-', 'music-', 'emoji-last', 'group-chat-enabled',
'quote-history', 'memo-', 'mood-history', 'today-mood-',
'day-fish-', 'day-work-', 'fish-day-add', 'work-day-add',
'work-total', 'love-start', 'rel-cat', 'rel-role', 'avatar-lib', 'avatar-me-lib',
'ck-', 'ckq-', 'rps-score', 'desk-countdowns', 'desk-texts',
'desk-images', 'desk-layout', 'more-tab', 'cal-my-', 'mem-extras',
'fish-log', 'fish-migrated', 'music-global', 'music-favs', 'music-float-pos',
'phone-bg-preset', 'bg-blur', 'bg-mask-op', 'sf-', 'gc-'
];
const tails = allKeys.map(k => k.slice(detectedPrefix.length));
const tailHit = tails.filter(t => mochiKeyTails.some(p => t.indexOf(p) >= 0)).length;
const deskHit = tails.filter(t => /^(default|c\d+):.+/.test(t)).length;
const looksMochi = tailHit >= 1 || deskHit >= 1;
if (!looksMochi) {
toast('备份文件不像 mochi 数据（键尾不匹配）。前缀：' + detectedPrefix + '，样例：' + allKeys.slice(0, 5).join('、'));
return;
}
if (!window.openModal) return;
const sample = allKeys.slice(0, 3)
.map(k => k + '  →  ' + MOCHI_PREFIX + k.slice(detectedPrefix.length)).join('\n');
window.openModal(
'检测到备份键前缀为「' + detectedPrefix + '」\n疑似 mochi 备份（键尾匹配），是否重写为「' + MOCHI_PREFIX + '」后导入？',
'',
() => {
const rewrite = (obj) => {
if (!obj || typeof obj !== 'object') return obj;
const out = {};
Object.keys(obj).forEach(k => {
if (k.indexOf(detectedPrefix) === 0) out[MOCHI_PREFIX + k.slice(detectedPrefix.length)] = obj[k];
else out[k] = obj[k];
});
return out;
};
data.ls = rewrite(data.ls);
data.idb = rewrite(data.idb);
confirmAndImport(data);
},
{ noInput: true, staticText: '键映射样例：\n' + sample + '\n\n点确定重写前缀并导入，点取消放弃。' }
);
return;
}
confirmAndImport(data);
}
function doImportGo(data) {
impLog('write:start idbKeys=' + Object.keys((data && data.idb) || {}).length + ' lsKeys=' + Object.keys((data && data.ls) || {}).length);
try { window.__resetting = true; } catch (e) {}
impShow('正在导入…', '准备中', 2);
function scrubMediaPool(obj) {
if (!obj || typeof obj !== 'object') return;
Object.keys(obj).forEach(function (k) {
if (!MEDIA_POOL_KEY_RE.test(k)) return;
const v = obj[k];
if (typeof v !== 'string' || v.indexOf('data:') !== 0) { try { delete obj[k]; } catch (e) {} }
});
}
scrubMediaPool(data.idb);
scrubMediaPool(data.ls);
const lsPoolKeys = Object.keys((data && data.ls) || {}).filter(k => MEDIA_POOL_KEY_RE.test(k));
if (lsPoolKeys.length) {
if (!data.idb || typeof data.idb !== 'object') { try { data.idb = {}; } catch (eI) {} }
lsPoolKeys.forEach(k => {
try { data.idb[k] = data.ls[k]; delete data.ls[k]; } catch (eM) {}
});
impLog('pool:from-ls=' + lsPoolKeys.length); // 非零才记：这一发是「用户手里那份文件是旧形状」的取证信号
}
let backup = null;
try {
backup = {};
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (k && k.indexOf('xy-home-v2:') === 0) backup[k] = localStorage.getItem(k);
}
} catch (e) { backup = null; }
let retainUnknownKey = ''; // #1359c：有键问不出＝未知 → 这一发中止，并把键名留给回执环与文案（不当「没有」）
const idbRestored = new Promise((resolve) => {
if (!data.idb || typeof data.idb !== 'object') { resolve(true); return; }
const idbKeys = Object.keys(data.idb).filter(k => k.indexOf('xy-home-v2:') === 0 && k !== SNAPSHOT_KEY);
if (!idbKeys.length) { resolve(true); return; }
if (window.idbReplaceAll) {
impShow('正在导入…', '正在原子写入大文件（字卡/聊天/音乐等）…', 8);
const pairs = idbKeys.map(k => ({ k: k, v: data.idb[k] }));
const lsKeySet = {};
try { Object.keys(data.ls || {}).forEach(k => { if (k.indexOf('xy-home-v2:') === 0) lsKeySet[k] = true; }); } catch (e) {}
const backupKeySet = {};
try { idbKeys.forEach(k => { backupKeySet[k] = true; }); } catch (e) {}
const havePorts = !!(window.idbListKeys && window.idbGetMany);
if (!havePorts) { retainUnknownKey = '(no-port)'; }
const retainStep = havePorts
? window.idbListKeys().then(async function (curKeys) {
if (!Array.isArray(curKeys)) return { abort: true };
const retain = curKeys.filter(function (k) {
return k && k.indexOf('xy-home-v2:') === 0 &&
k !== SNAPSHOT_KEY &&
!backupKeySet[k] && !lsKeySet[k];
});
if (!retain.length) return [];
return readRetainKeys(retain).then(function (r) {
if (r && r.abort) {
retainUnknownKey = String(r.unknownKey || '');
impLog('retain:unknown ' + retainUnknownKey.slice(0, 48));
} else {
impLog('retain:kept=' + r.length + '/' + retain.length);
}
return r;
}).catch(function () { return { abort: true }; });
}).catch(function () { return { abort: true }; })
: Promise.resolve({ abort: true }); // #1359d：未知即中止（原因已由上面 havePorts 那格记进 retainUnknownKey）
retainStep.then(function (kept) {
if (kept && kept.abort) { resolve(false); return; } // #440 清单未知＝无法安全替换式导入 → 中止（原数据保留）
const keptPairs = kept || [];
const allPairs = keptPairs.length ? pairs.concat(keptPairs) : pairs;
window.idbReplaceAll(allPairs).then(ok => {
if (ok) impShow('正在导入…', '大文件写入完成' + (keptPairs.length ? '（已保留备份未含的 ' + keptPairs.length + ' 个旧键）' : ''), 60);
else { try { data.idb = {}; } catch (e) {} }
resolve(ok);
});
});
return;
}
if (!window.idbSet) { resolve(true); return; }
const clearFirst = (window.idbClearAll && window.idbClearAll()) || Promise.resolve(true);
clearFirst.then((cleared) => {
if (cleared !== true) { resolve(false); return; }
let p = Promise.resolve();
let failed = 0;
let done = 0;
const total = idbKeys.length;
idbKeys.forEach(k => {
p = p.then(() => window.idbSet(k, data.idb[k])).then(ok => {
try { delete data.idb[k]; } catch (e) {}
done++;
if (!ok) failed++;
impShow('正在恢复大文件（字卡/聊天/音乐等）…', done + ' / ' + total, 5 + Math.round(done / total * 55));
});
});
p.then(() => resolve(failed === 0)).catch(() => resolve(false));
});
});
function clearLs() {
try {
Object.keys(localStorage)
.filter(k => k.indexOf('xy-home-v2:') === 0 && k !== IMPORT_LOG_KEY)
.forEach(k => localStorage.removeItem(k));
} catch (e) {}
}
idbRestored.then((idbOk) => {
impLog('write:idb=' + (!!idbOk ? 'ok' : 'fail'));
if (!idbOk) {
try { window.__resetting = false; } catch (e2) {}
impHide();
if (retainUnknownKey) {
toast('导入已中止：本机有一项大文件这次没能读出来（多半是表情包／字卡这类几十 MB 的库），' +
'为防它被清掉，原有数据一字未动；等手机空闲时再试一次');
} else {
toast('导入失败：大文件写入未成功，原有数据已保留，请重试');
}
return;
}
impShow('正在导入…', '正在写入设置与聊天记录', 62);
const lsKeys = Object.keys(data.ls).filter(k => k.indexOf('xy-home-v2:') === 0 && k !== SNAPSHOT_KEY);
let entries = lsKeys.map(k => ({ k: k, len: byteLen(data.ls[k]) + byteLen(k) }));
let chatMoved = false;
const chatFallback = [];
entries = entries.filter(e => {
if (!/:chat-msgs$/.test(e.k)) return true;
chatMoved = true;
if (data.idb && data.idb[e.k] !== undefined) return false; // IDB 有权威，跳过 LS
chatFallback.push({ k: e.k, v: data.ls[e.k] }); // IDB 无权威，快照写 IDB 兜底
return false;
});
const total = entries.reduce((s, e) => s + e.len, 0);
let quota = 5 * 1024 * 1024;
try {
const probe = 'x'.repeat(1024 * 1024);
localStorage.setItem(window.activePrefix() + ':__quota_probe__', probe);
localStorage.removeItem(window.activePrefix() + ':__quota_probe__');
quota = 10 * 1024 * 1024;
} catch (e) {}
let budget = total;
let dropped = [];
const sorted = entries.slice().sort((a, b) => b.len - a.len);
for (const e of sorted) {
if (budget + LS_HEADROOM <= quota) break;
if (/:chat-msgs$/.test(e.k)) continue;
budget -= e.len;
dropped.push(e);
}
const skipSet = {};
dropped.forEach(e => { skipSet[e.k] = true; });
clearLs();
let writeFailed = [];
const idbFalls = [];
chatFallback.forEach(f => idbFalls.push(f));
for (const e of entries) {
if (skipSet[e.k]) { idbFalls.push({ k: e.k, v: data.ls[e.k] }); continue; }
try {
localStorage.setItem(e.k, data.ls[e.k]);
if (e.len > 200 * 1024) {
try { localStorage.removeItem(e.k); } catch (err2) {}
idbFalls.push({ k: e.k, v: data.ls[e.k] });
}
} catch (err) {
writeFailed.push(e.k);
idbFalls.push({ k: e.k, v: data.ls[e.k] });
}
}
let fallsOk = 0;
let fallsBytes = 0;
const fallsBad = [];
let p = Promise.resolve();
idbFalls.forEach(f => {
p = p.then(() => (window.idbSet ? window.idbSet(f.k, f.v) : Promise.resolve(false)))
.then(ok => {
if (ok) { fallsOk++; fallsBytes += byteLen(f.v); }
else fallsBad.push(f.k);
});
});
p.then(async () => {
impShow('正在导入…', '写入完成，正在核对数据', 95);
let rolledBack = 0;
if (fallsBad.length && backup) {
fallsBad.forEach(k => {
const old = backup[k];
if (old === undefined || old === null) return;
try { localStorage.setItem(k, old); rolledBack++; } catch (e) {
try { if (window.idbMemoSet) window.idbMemoSet(k, old); } catch (e2) {}
}
});
}
const parts = [];
if (idbOk) parts.push('音乐/字卡/查岗等大文件已恢复');
else if (data.idb && Object.keys(data.idb).length) parts.push('⚠ IndexedDB 恢复失败，字卡/音乐/查岗等大文件可能缺失，建议重新导入');
if (chatMoved) parts.push('聊天记录已存入 IndexedDB（不占浏览器小存储）');
if (writeFailed.length) parts.push(writeFailed.length + ' 项写入失败（存储空间满）');
if (fallsOk) {
const mb = (fallsBytes / 1048576).toFixed(1);
parts.push('大文件 ' + fallsOk + ' 项（约 ' + mb + ' MB）已存入 IndexedDB，不占小存储');
}
if (fallsBad.length) {
parts.push('⚠ ' + fallsBad.length + ' 项未能存入 IndexedDB' + (rolledBack ? '（其中 ' + rolledBack + ' 项已还原为导入前的旧数据）' : '（这些键导入前也没有留底）') + '，这部分新数据没导入成功，清出空间后用完整备份重新导入');
}
if (!parts.length) parts.push('导入成功');
let ok = [];
try {
let chatN = 0;
let chatSeen = 0, chatCheckOk = true;
if (window.idbListKeys || window.idbGetAllKeys) {
try {
const keys = window.idbListKeys ? await window.idbListKeys() : await window.idbGetAllKeys();
if (!Array.isArray(keys)) { chatCheckOk = false; }
else {
for (const k of keys) {
if (/:chat-msgs$/.test(k)) {
chatSeen++;
const cv = await window.idbGet(k);
const a = typeof cv === 'string' ? JSON.parse(cv) : cv;
if (Array.isArray(a)) chatN += a.length;
else if (cv === undefined || cv === null) chatCheckOk = false;
}
}
}
} catch (e) { chatCheckOk = false; }
}
if (chatN) ok.push('聊天' + chatN + '条');
if (!chatN && !chatCheckOk) parts.push('⚠ 聊天记录未能核对（数据库繁忙），请打开聊天页确认记录在列后再清理原设备');
else if (!chatN && chatSeen) parts.push('⚠ 聊天键存在但条数读取失败，请打开聊天页确认');
const lsKeys = [];
for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k) lsKeys.push(k); }
if (lsKeys.some(k => /:avatar-user$/.test(k))) ok.push('我的头像✓');
const fishK = lsKeys.find(k => /:fish-total$/.test(k));
if (fishK !== undefined) ok.push('摸鱼累计 ' + localStorage.getItem(fishK));
if (localStorage.getItem('xy-home-v2:contacts')) ok.push('联系人✓');
} catch (e) {}
const msg = parts.join('；') + (ok.length ? '；已核对：' + ok.join('、') : '') + '，正在刷新…';
if (!ok.length) {
impShow('⚠ 导入完成但未检测到关键数据', '聊天记录/头像/摸鱼未在存储中找到，刷新后仍缺失请重新导入完整备份', 100);
} else {
impShow('导入完成', msg, 100);
}
setTimeout(() => { impHide(); location.reload(); }, 3500);
});
});
}
function purgeLegacySnapshot(onDone) {
try { localStorage.removeItem(SNAPSHOT_KEY); } catch (e) {}
try { if (window.idbMemoDrop) window.idbMemoDrop(SNAPSHOT_KEY); } catch (e) {}
if (!window.idbDelete) { if (onDone) onDone(false); return; }
let tries = 0;
const attempt = function () {
tries++;
Promise.resolve(window.idbDelete(SNAPSHOT_KEY)).then(function () {
if (!window.idbHasKey) { if (onDone) onDone(false); return; }
setTimeout(function () {
try {
Promise.resolve(window.idbHasKey(SNAPSHOT_KEY)).then(function (has) {
if (has === false) { if (onDone) onDone(true); return; }
if (tries < 5) attempt();
else if (onDone) onDone(false);
}).catch(function () { if (tries < 5) attempt(); else if (onDone) onDone(false); });
} catch (e) { if (onDone) onDone(false); }
}, 1500);
}).catch(function () { if (onDone) onDone(false); });
};
attempt();
}
const SNAP_DEFER_KEY = 'xy-home-v2:__snap-clean-defer';
let _snapPromptShown = false;
function snapCleanPrompt() {
try {
if (_snapPromptShown) return;
if (!window.idbHasKey || !window.openModal || typeof toast !== 'function') return;
let deferred = 0;
try { deferred = Number(localStorage.getItem(SNAP_DEFER_KEY)) || 0; } catch (eF1) {}
if (deferred > 0 && Date.now() - deferred < 3 * 24 * 60 * 60 * 1000) return;
Promise.resolve(window.idbHasKey(SNAPSHOT_KEY)).then(function (has) {
if (_snapPromptShown) return;
if (has !== true) return; // 不在＝已清/从没有＝零打扰
_snapPromptShown = true;
window.openModal('发现旧版备份留底副本', '', function (v) {
if (v !== 'ok') { // 「下次再说」/关掉：3 天内不再问
try { localStorage.setItem(SNAP_DEFER_KEY, String(Date.now())); } catch (eF2) {}
return;
}
purgeLegacySnapshot(function (gone) {
toast(gone
? '已清理完成，这份占用已释放（不影响你现在的任何数据）'
: '这次没删干净（存储忙），下次启动会再试；也可到 设置→查看存储 手动清');
});
}, {
noInput: true, pillSubmit: true,
pills: [{ label: '立即清理', value: 'ok' }, { label: '下次再说', value: 'later' }],
staticText: '检测到一份旧版本程序留下的「备份留底副本」（通常占几十 MB，键名 __auto-backup-snapshot）。\n\n它是某个旧版本在你做备份时顺手复制的全量数据拷贝，早已过期、不再更新。删掉它不影响你现在的任何数据——聊天记录、字卡、图片都存在另外的位置；你真正的备份是「导出数据」保存的那份文件。\n\n点「立即清理」即释放这份占用；清理会自动复核，没删干净下次启动会再提醒。'
});
}).catch(function () {});
} catch (e) {}
}
if (window.__mochiDataReady) { setTimeout(snapCleanPrompt, 12000); }
else {
document.addEventListener('mochi-restore-done', function h() {
document.removeEventListener('mochi-restore-done', h);
setTimeout(snapCleanPrompt, 12000);
});
setTimeout(snapCleanPrompt, 20000);
}
window.runBackupExport = function () {
try { if (window.chatFlushSave) window.chatFlushSave(); } catch (e) {}
Promise.resolve().then(askExportMode).then((mode) => {
if (mode === 'cancel') { toast('已取消导出'); return; }
toast('正在导出，请稍候…');
return doExport(mode);
}).catch((e) => {
impHide();
reportExportError(e, exportCfg('full'));
});
};
window.runChatExport = function () {
try { if (window.chatFlushSave) window.chatFlushSave(); } catch (e) {}
toast('正在导出聊天记录，请稍候…');
return doExport('chat');
};
window.runChatAllExport = function () {
return window.runChatExport();
};
function clearDeskTail(cid) {
try {
const ns = 'xy-home-v2:' + cid;
if (window.xyStore) {
window.xyStore(ns).remove('chat-tail');
window.xyStore(ns).remove('chat-arch');
if (cid === 'default') window.xyStore('xy-home-v2').remove('chat-tail');
return;
}
try { localStorage.removeItem(ns + ':chat-tail'); } catch (e) {}
try { localStorage.removeItem(ns + ':chat-arch'); } catch (e) {}
if (cid === 'default') { try { localStorage.removeItem('xy-home-v2:chat-tail'); } catch (e) {} }
} catch (e) {}
}
function writeDeskChat(cid, arr) {
const key = 'xy-home-v2:' + cid;
clearDeskTail(cid);
try {
if (window.idbListKeys && window.idbDelete) {
window.idbListKeys().then(function (keys) {
(keys || []).forEach(function (k) {
if (typeof k === 'string' && k.indexOf(key + ':chat-blk-') === 0) { try { window.idbDelete(k); } catch (e2) {} }
});
}).catch(function () {});
} else { try { window.idbDelete && window.idbDelete(key + ':chat-blk-idx'); } catch (e2) {} }
} catch (e) {}
let seq = Promise.resolve();
if (window.idbSet) {
seq = seq.then(() => window.idbSet(key + ':chat-msgs', arr.length ? arr : JSON.stringify(arr || null)));
seq = seq.then(() => window.idbSet(key + ':chat-meta', JSON.stringify({ n: arr.length, t: Date.now(), b: arrByteLen(arr) })));
}
try { localStorage.setItem(key + ':chat-msgs', JSON.stringify(arr)); } catch (e) {}
try { localStorage.setItem(key + ':chat-meta', JSON.stringify({ n: arr.length, t: Date.now(), b: arrByteLen(arr) })); } catch (e) {}
return seq;
}
function arrByteLen(arr) {
try { let n = 0; for (let i = 0; i < arr.length; i++) { const m = arr[i]; if (m && typeof m === 'object') { const t = m.text; if (typeof t === 'string') n += t.length; const im = m.img; if (typeof im === 'string') n += im.length; const vc = m.voice; if (typeof vc === 'string') n += vc.length; n += 64; } else n += 32; } return n; } catch (e) { return 0; }
}
window.runChatAllImport = function (file) {
if (file) { chatAllImportRead(file); return; }
window.mochiFilePick({
id: 'mochi-chatall-import-pick', accept: window.mochiDataPickAccept, // #1410：并集里补上 text/plain 与 octet-stream，窄串那两型灰显一并挡掉
onFiles: (files) => {
const f = files && files[0];
if (!f) { toast('没有取到文件，请再选一次'); return; }
chatAllImportRead(f);
}
});
};
function chatAllImportRead(f) {
const reader = new FileReader();
reader.onload = () => {
let data;
try { data = JSON.parse(String(reader.result || '')); } catch (e) { toast('无效的聊天记录文件'); return; }
if (!data || typeof data !== 'object') { toast('无效的聊天记录文件'); return; }
const chatKeyRe = /^xy-home-v2:(?:chat-msgs|(?:default|c[0-9a-z]{5,}):chat-msgs)$/;
const mediaKeyRe = /^xy-home-v2:media:/;
const lsObj = (data && typeof data.ls === 'object') ? data.ls : {};
const idbObj = (data && typeof data.idb === 'object') ? data.idb : {};
try {
Object.keys(idbObj).forEach(function (k) {
if (!/:chat-blk-idx$/.test(k)) return;
let idx = null;
try { idx = typeof idbObj[k] === 'string' ? JSON.parse(idbObj[k]) : idbObj[k]; } catch (e) { return; }
if (!idx || !Array.isArray(idx.blocks) || !idx.blocks.length) return;
const prefix = k.slice(0, k.length - ':chat-blk-idx'.length);
let full = [];
for (let bi = 0; bi < idx.blocks.length; bi++) {
const rawB = idbObj[prefix + ':' + idx.blocks[bi].k];
let part = null;
try { part = typeof rawB === 'string' ? JSON.parse(rawB) : rawB; } catch (e) { return; }
if (!Array.isArray(part)) return;
full = full.concat(part);
}
const msgKey = prefix + ':chat-msgs';
const nOfRaw = (raw) => {
if (raw === undefined || raw === null) return -1;
try { const a = typeof raw === 'string' ? JSON.parse(raw) : raw; return Array.isArray(a) ? a.length : -1; } catch (e) { return -1; }
};
const curN = Math.max(nOfRaw(idbObj[msgKey]), nOfRaw(lsObj[msgKey]));
if (full.length >= curN) { idbObj[msgKey] = full; lsObj[msgKey] = full; }
});
} catch (e) {}
const pickRaw = (k) => {
if (lsObj[k] !== undefined) return { v: lsObj[k], from: 'ls' };
if (idbObj[k] !== undefined) return { v: idbObj[k], from: 'idb' };
return null;
};
const allKeys = Object.keys(lsObj).concat(Object.keys(idbObj));
let chatKeys = allKeys.filter(k => chatKeyRe.test(k));
let groupKeys = allKeys.filter(k => GROUP_CHAT_KEY_RE.test(k));
let singleMsgs = null;
if (!chatKeys.length && !groupKeys.length) {
if (Array.isArray(data)) singleMsgs = data;
else if (data.msgs && Array.isArray(data.msgs)) singleMsgs = data.msgs;
else if (data.ls && data.ls['xy-home-v2:chat-msgs'] !== undefined) {
try { const raw = data.ls['xy-home-v2:chat-msgs']; singleMsgs = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { singleMsgs = null; }
}
}
if (!chatKeys.length && !groupKeys.length && !Array.isArray(singleMsgs)) { toast('文件里没有可导入的聊天记录数据'); return; }
const fmt = (t) => t ? new Date(t).toLocaleString() : '未知';
const arrOf = (k) => {
const raw = pickRaw(k);
if (!raw) return [];
try { const a = typeof raw.v === 'string' ? JSON.parse(raw.v) : raw.v; return Array.isArray(a) ? a : []; } catch (e) { return []; }
};
const cidOf = (k) => { const s = k.split(':'); return s.length <= 2 ? 'default' : (s[1] || 'default'); };
const preview = [];
if (chatKeys.length) {
chatKeys.forEach(k => {
const a = arrOf(k);
const cid = cidOf(k);
preview.push('· ' + (cid === 'default' ? '默认桌面' : cid) + '：' + a.length + ' 条' +
(a.length ? '（最早 ' + fmt(a[0] && a[0].ts) + '）' : ''));
});
}
groupKeys.forEach(k => {
const a = arrOf(k);
const gid = k === 'xy-home-v2:group-chat-msgs' ? 'default' : k.slice('xy-home-v2:gc-msgs-'.length);
preview.push('· 群聊' + (gid === 'default' ? '（默认群）' : ' ' + gid) + '：' + a.length + ' 条' +
(a.length ? '（最早 ' + fmt(a[0] && a[0].ts) + '）' : ''));
});
if (!chatKeys.length && !groupKeys.length) {
preview.push('· 当前桌面（默认）：' + singleMsgs.length + ' 条' +
(singleMsgs.length ? '（最早 ' + fmt(singleMsgs[0] && singleMsgs[0].ts) + '）' : ''));
}
const mediaKeys = allKeys.filter(k => mediaKeyRe.test(k));
if (mediaKeys.length) preview.push('· 附带图片/语音 ' + mediaKeys.length + ' 项');
preview.push('导入将覆盖对应桌面/群聊的全部聊天记录（不可恢复），其他数据不受影响。');
if (!window.openModal) return;
window.openModal('确认导入聊天记录？', '', () => {
impLog('chat:go 桌=' + chatKeys.length + ' 群=' + groupKeys.length + ' 媒体=' + mediaKeys.length + ' 单桌=' + (Array.isArray(singleMsgs) ? singleMsgs.length : 0)); // #1359e：这条通路此前在回执环里一行都不留（单桌那格按「是不是数组」取，标准备份那一型里 singleMsgs 恒 null＝不兜会把整个回调打死）
importChatAllGo(chatKeys, groupKeys, singleMsgs, mediaKeys, pickRaw);
}, { noInput: true, staticText: preview.join('\n') });
};
reader.onerror = () => { toast('文件读取失败，请重试'); };
reader.readAsText(f, 'utf-8');
}
function importChatAllGo(chatKeys, groupKeys, singleMsgs, mediaKeys, pickRaw) {
const cur = window.__activeCid || 'default';
const writes = [];
let totalN = 0;
if (singleMsgs) {
if (window.chatImportMsgs) window.chatImportMsgs(singleMsgs);
totalN += singleMsgs.length;
}
chatKeys.forEach(k => {
const raw = pickRaw(k);
if (!raw || raw.v === undefined) return;
let arr;
try { arr = typeof raw.v === 'string' ? JSON.parse(raw.v) : raw.v; } catch (e) { return; }
if (!Array.isArray(arr)) return;
const s = k.split(':');
const cid = s.length <= 2 ? 'default' : (s[1] || 'default');
totalN += arr.length;
if (cid === cur) {
if (window.chatImportMsgs) window.chatImportMsgs(arr);
} else {
writes.push({ kind: 'chat', cid: cid, arr: arr });
}
});
groupKeys.forEach(k => {
const raw = pickRaw(k);
if (!raw || raw.v === undefined) return;
let arr;
try { arr = typeof raw.v === 'string' ? JSON.parse(raw.v) : raw.v; } catch (e) { return; }
if (!Array.isArray(arr)) return;
const gid = k === 'xy-home-v2:group-chat-msgs' ? 'default' : k.slice('xy-home-v2:gc-msgs-'.length);
totalN += arr.length;
writes.push({ kind: 'group', gid: gid, arr: arr });
});
let p = Promise.resolve();
writes.forEach((w) => {
if (w.kind === 'group') {
p = p.then(() => { if (window.gcWriteGroupMsgs) return window.gcWriteGroupMsgs(w.gid, w.arr); });
} else {
p = p.then(() => writeDeskChat(w.cid, w.arr));
}
});
mediaKeys.forEach(k => {
const raw = pickRaw(k);
if (!raw || raw.v === undefined) return;
if (window.idbSet) {
p = p.then(() => window.idbSet(k, raw.v));
}
});
p.then(() => {
toast('聊天记录已导入（' + totalN + ' 条，覆盖对应桌面/群聊）');
}).catch((e) => {
toast('导入失败：' + (e && e.message || '未知错误'));
});
}
const exportRow = document.getElementById('row-export');
if (exportRow) {
exportRow.addEventListener('click', () => { window.runBackupExport(); });
}
const importRow = document.getElementById('row-import');
if (importRow) {
importRow.addEventListener('click', () => {
if (!window.openModal) { pickImportFile(); return; }
window.openModal('选择导入范围', '', (v) => {
if (v === 'chat') { window.runChatAllImport(); return; }
if (v === 'cancel') { toast('已取消导入'); return; }
pickImportFile();
}, {
noInput: true, okText: '开始导入', pill: 'full', lock: true,
pickOk: {
entry: 'row-import', accept: window.mochiDataPickAccept,
skipWhen: (m) => m === 'cancel',
onFiles: (files, mode) => {
const f = files && files[0];
if (!f) { toast('没有取到文件，请再选一次'); return; }
if (mode === 'chat') { window.runChatAllImport(f); return; }
doImport(f);
}
},
pills: [{ label: '完整备份（全部数据）', value: 'full' },
{ label: '仅聊天记录（全部桌面联系人）', value: 'chat' },
{ label: '取消', value: 'cancel' }],
staticText: '完整备份：按备份文件恢复全部数据（会覆盖本机现有数据，含设置 / 字卡 / 朋友圈 / 音乐等）。\n' +
'仅聊天记录：只恢复备份里的聊天记录——全部桌面联系人（含默认桌面）与群聊，' +
'消息里引用到的图片/语音一并恢复；设置、字卡、朋友圈、音乐一律不动。\n' +
'两种都能读「导出数据」产生的备份文件；仅聊天记录还会识别单桌导出的聊天文件。\n' +
'选文件时若弹出来的是相册，请在选择器里切到「文件／存储空间」再选——备份是 .json 文件。'
});
});
}
function pickImportFile() {
window.mochiFilePick({
id: 'mochi-backup-import-pick', accept: window.mochiDataPickAccept, // #1410
onFiles: (files) => {
const f = files && files[0];
if (!f) { toast('没有取到文件，请再选一次'); return; }
doImport(f);
}
});
}
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("data-backup.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("data-backup.js"); try { console.error("[JS] data-backup.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[data-backup.js] " + String(__e && __e.message || __e)); } })();