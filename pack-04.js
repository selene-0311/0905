/* 传讯 · 脚本包 4/8 —— 按 index.html 原引用顺序拼接，内含：default-cards.js / quote-spell.js / dream-free.js / mood-followup-data.js / mood-reply-cards.js / ta-mood-data.js / ta-mood.js / fav-reason-data.js / fav-reason.js / music-player.js / calendar.js / divination.js / avatar-lib.js / ta-ask.js / ck-question.js / incoming-requests.js / ta-invite.js */

/* ===== js/default-cards.js ===== */
(function () { try {
(function () {
try {
for (let i = localStorage.length - 1; i >= 0; i--) {
const k = localStorage.key(i);
if (k && /^xy-home-v2:(?:[^:]+:)?dc-cat-dict$/.test(k)) localStorage.removeItem(k);
}
} catch (e) {}
try {
if (window.idbGetAllKeys && window.idbDelete) {
window.idbGetAllKeys().then(function (keys) {
(keys || []).forEach(function (k) {
if (/^xy-home-v2:(?:[^:]+:)?dc-cat-dict$/.test(k)) { try { window.idbDelete(k); } catch (e) {} }
});
}).catch(function () {});
}
} catch (e) {}
})();
(function () {
(function presetSizeHints() {
const tip = window.mochiPresetSizeTip;
if (!tip) return;
['dc-size-hint', 'dict-size-hint'].forEach(function (id) {
const el = document.getElementById(id);
if (el) el.textContent = tip;
});
})();
const list = document.getElementById('dc-list');
const tabsWrap = document.getElementById('dc-tabs');
const enabledEl = document.getElementById('dc-enabled');
if (!list || !tabsWrap || !enabledEl) return;
const uid = window.activePrefix();
const ls = window.activeStore();
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2000);
}
function toastCard(txt, off) {
const s = String(txt == null ? '' : txt);
toast((off ? '已关闭：' : '已开启：') + (s.length > 18 ? s.slice(0, 18) + '…' : s));
}
const GOFF_KEY = 'dc-groups-off';
let goffRaw = null;   // 单格缓存：读到的原始值没变才复用解析结果（切桌面读到另一桌面的值＝自动重解析）
let goffObj = null;
const goffExp = {};   // 分类 -> { src, names, set }：停用组内文案展开；没有分组停用时不建、不占内存
function groupOffRecord(st) {
let raw = null;
try { raw = st.get(GOFF_KEY); } catch (e) { return null; }
if (raw === goffRaw) return goffObj;
let o = null;
try {
if (raw) { const p = JSON.parse(raw); if (p && typeof p === 'object' && !Array.isArray(p)) o = p; }
} catch (e) {}
goffRaw = raw; goffObj = o;
return o;
}
function groupOffTexts(cat, names) {
const src = DATA[cat] || [];
const e = goffExp[cat];
if (e && e.src === src && e.names === names) return e.set;
const kill = new Set(names), set = new Set();
src.forEach(g => { if (kill.has(g[0])) (g[1] || []).forEach(c => set.add(c)); });
goffExp[cat] = { src, names, set };
return set;
}
function groupOffFor(cat, c, st) {
const o = groupOffRecord(st);
const names = o && o[cat];
return !!(names && names.length) && groupOffTexts(cat, names).has(c);
}
const PG_KEY = 'pg-groups-off';
let pgRaw = null, pgObj = null;   // 单格缓存：原始值没变才复用解析结果（切桌面＝自动重解析）
function pgRecord(st) {
let raw = null;
try { raw = (st || ls).get(PG_KEY); } catch (e) { return null; }
if (raw === pgRaw) return pgObj;
let o = null;
try {
if (raw) { const p = JSON.parse(raw); if (p && typeof p === 'object' && !Array.isArray(p)) o = p; }
} catch (e) {}
pgRaw = raw; pgObj = o;
return o;
}
function pgIsOff(id, grp, st) {
const o = pgRecord(st);
const names = o && o[id];
return !!(names && names.indexOf(grp) >= 0);
}
function pgSet(id, grp, off) {
const cur = pgRecord(ls) || {};
const arr = (cur[id] || []).slice();
const i = arr.indexOf(grp);
if (off && i < 0) arr.push(grp);
if (!off && i >= 0) arr.splice(i, 1);
const next = {};
Object.keys(cur).forEach(k => { if (k !== id && Array.isArray(cur[k]) && cur[k].length) next[k] = cur[k].slice(); });
if (arr.length) next[id] = arr;
ls.set(PG_KEY, JSON.stringify(next));
}
function pgNames(id) {
const o = pgRecord(ls);
const names = o && o[id];
return Array.isArray(names) ? names.slice() : [];
}
function pgSwitchHTML(off) {
return '<label class="toggle ccard-toggle ccg-switch" title="' + (off ? '启用该分组' : '停用该分组') + '">' +
'<input type="checkbox"' + (off ? '' : ' checked') + '><span class="tk"></span></label>';
}
function pgOffTag(off) { return off ? '<em class="ccg-off-tag">已停用</em>' : ''; }
function pgWire(scopeEl, id, grp, onChange) {
if (!scopeEl) return;
const input = scopeEl.querySelector('.ccg-switch input');
if (!input) return;
input.addEventListener('change', () => {
const nowOff = !input.checked;
pgSet(id, grp, nowOff);
if (typeof onChange === 'function') onChange(nowOff, grp);
});
}
function pgCatBar(id, grp, label) {
const off = pgIsOff(id, grp);
return '<div class="set-group glass preset-cat-bar"><div class="gs-row"><span>整组停用「' + label + '」' +
pgOffTag(off) + '</span>' + pgSwitchHTML(off) + '</div></div>';
}
window.presetGroup = {
KEY: PG_KEY,
isOff: pgIsOff,
set: pgSet,
names: pgNames,
switchHTML: pgSwitchHTML,
offTag: pgOffTag,
bind: pgWire,
bindBar: pgWire,   // 分组头与整类停用条用的是同一形态（.ccg-switch），两个名字都给，调用方按语义读
catBar: pgCatBar,
headerHTML: function (id, grp, label, count, extra) {
const off = pgIsOff(id, grp);
return '<span class="ccg-name">' + label + pgOffTag(off) + '</span><span class="ccg-count">' + count + '</span>' +
(extra || '') + pgSwitchHTML(off);
}
};
function apiFor(st) {
const gE = function () { const v = st.get('dc-enabled'); return v === null ? true : v === '1'; };
const gO = function () { const v = st.get('dc-overall'); return v === null ? 30 : Number(v); };
const gOS = function (k) { const v = st.get('dc-overall-' + k); return v === null ? gO() : Number(v); };
const gP = function (k) { const v = st.get('dc-prob-' + k); return v === null ? 25 : Number(v); };
const gU = function (k) { const v = st.get('dc-use-' + k); return v === null ? true : v === '1'; };
const gC = function (k) { const v = st.get('dc-cat-' + k); return v === null ? true : v === '1'; };
const gOff = function (cat, c) {
if (st.get('dc-off-' + cat + ':' + c) === '1') return true;
return groupOffFor(cat, c, st);
};
return {
enabled: gE,
overall: gO,
overallFor: gOS,
prob: gP,
use: gU,
cat: gC,
isOff: gOff,
cfg: function () {
return { enabled: gE(), overall: gO(), overallFor: gOS, probs: { main: gP('main'), kaomoji: gP('kaomoji'), emoji: gP('emoji'), touch: gP('touch') } };
}
};
}
const api = apiFor(ls);
function getEnabled() { return api.enabled(); }
function getOverall() { return api.overall(); }
function getProb(k) { return api.prob(k); }
function getUse(k) { return api.use(k); }
function setUse(k, on) { ls.set('dc-use-' + k, on ? '1' : '0'); }
window.defaultCardUse = function (k) { return getUse(k); };
function getCat(k) { return api.cat(k); }
function setCat(k, on) { ls.set('dc-cat-' + k, on ? '1' : '0'); }
window.defaultCardCat = function (k) { return getCat(k); };
window.defaultCardCfg = function () { return api.cfg(); };
window.defaultCardApiFor = apiFor;
const DATA = (window.DEFAULT_CARD_DATA) || { main: [], kaomoji: [], emoji: [] };
const LOCKED = () => !(window.cardLockOpen && window.cardLockOpen());
function dedupeCardGroups(groups, cross) {
const across = cross ? new Set() : null;
(groups || []).forEach(function (g) {
if (!g || !Array.isArray(g[1])) return;
const seen = across || new Set();
const out = [];
g[1].forEach(function (c) {
if (typeof c !== 'string') { out.push(c); return; }
if (seen.has(c)) return;
seen.add(c);
out.push(c);
});
g[1] = out;
});
return groups;
}
Object.keys(DATA).forEach(function (k) {
if (k !== 'dict' && Array.isArray(DATA[k])) dedupeCardGroups(DATA[k], k === 'main');
});
const DICT_CUST_QKEY = 'dict-custom-quotes';
const DICT_CUST_WKEY = 'dict-custom-words';
const PRESET_DICT = (DATA.dict || []).concat(DATA.dict_ext || []).map(g => [g[0], (g[1] || []).slice()]);
function dictCustRead(key) {
try {
const raw = window.xyStore('xy-home-v2').get(key);
const arr = raw ? JSON.parse(raw) : [];
return Array.isArray(arr) ? arr.filter(x => typeof x === 'string' && x) : [];
} catch (e) { return []; }
}
function dictCustWrite(key, arr) {
try { window.xyStore('xy-home-v2').set(key, JSON.stringify(arr)); } catch (e) {}
}
function mergeDictCustom() {
try {
const qs = dictCustRead(DICT_CUST_QKEY);
const ws = dictCustRead(DICT_CUST_WKEY);
const base = PRESET_DICT.map(g => [g[0], g[1].slice()]);
const gq = base.find(g => g[0] === '语录');
if (gq) gq[1] = gq[1].concat(qs);
else if (qs.length) base.push(['语录·自建', qs.slice()]);
const gw = base.find(g => g[0].indexOf('词库') === 0);
if (gw) gw[1] = gw[1].concat(ws);
else if (ws.length) base.push(['词库·自建', ws.slice()]);
DATA.dict = dedupeCardGroups(base, true);
window.__dictCustomSet = new Set(qs.concat(ws));
} catch (e) {}
}
mergeDictCustom();
function dictCustomAdd(kind, text) {
const v = String(text == null ? '' : text).replace(/\s+/g, '');
if (!v) return { ok: false, msg: '内容为空，先输入再保存' };
if (v.indexOf('data:') === 0 || v.indexOf('|||') >= 0 || (window.mochiMediaIsToken && window.mochiMediaIsToken(v))) return { ok: false, msg: '该内容不能作为词典词条' }; // FIX 2026-09-13 #394 媒体池令牌串不得进词典
const pref = kind === 'quote' ? '语录' : '词库';
const dupPreset = PRESET_DICT.some(g => g[0].indexOf(pref) === 0 && g[1].indexOf(v) >= 0);
if (dupPreset) return { ok: false, msg: '内置词典已有这条' };
const key = kind === 'quote' ? DICT_CUST_QKEY : DICT_CUST_WKEY;
const arr = dictCustRead(key);
if (arr.indexOf(v) >= 0) return { ok: false, msg: '已存在这条自建词条' };
arr.push(v);
dictCustWrite(key, arr);
mergeDictCustom();
try { if (window.quoteSpellResetDict) window.quoteSpellResetDict(); } catch (e) {}
return { ok: true, msg: (kind === 'quote' ? '已存为语录：' : '已存为词：') + v };
}
function dictCustomRemove(text) {
const v = String(text == null ? '' : text).replace(/\s+/g, '');
if (!v) return false;
let n = 0;
[DICT_CUST_QKEY, DICT_CUST_WKEY].forEach(k => {
const arr = dictCustRead(k);
const i = arr.indexOf(v);
if (i >= 0) { arr.splice(i, 1); dictCustWrite(k, arr); n++; }
});
if (n) {
mergeDictCustom();
try { if (window.quoteSpellResetDict) window.quoteSpellResetDict(); } catch (e) {}
}
return n > 0;
}
const FUNC_KEYS = ['fish', 'eat', 'period', 'water', 'garden', 'sync', 'reach', 'cjian', 'room', 'piggy', 'drift', 'interact', 'music'];
const BASE_KEYS = ['main', 'kaomoji', 'emoji', 'touch', 'cxcard'];
const ALL_KEYS = BASE_KEYS.concat(FUNC_KEYS);
const TAB_LABELS = (function () {
const m = {};
['dc-tabs', 'fc-tabs'].forEach(function (id) {
const w = document.getElementById(id);
if (!w) return;
w.querySelectorAll('.cc-tab[data-type]').forEach(function (t) { m[t.dataset.type] = t.textContent.trim(); });
});
return m;
})();
function tabLabel(k) { return TAB_LABELS[k] || k; }
function sumKeys(keys) {
let n = 0;
keys.forEach(k => { (DATA[k] || []).forEach(g => { n += Array.isArray(g[1]) ? g[1].length : 0; }); });
return n;
}
function refreshLibCount() {
const el = document.getElementById('dc-lib-count');
if (el) el.textContent = String(sumKeys(BASE_KEYS));
const del = document.getElementById('dc-dict-count');
if (del) del.textContent = String(sumKeys(['dict']));
const fel = document.getElementById('fc-lib-count');
if (fel) fel.textContent = String(sumKeys(FUNC_KEYS));
const dkel = document.getElementById('dk-lib-count');
if (dkel) dkel.textContent = String(sumKeys(['deskcheck']));
}
refreshLibCount();
function isCardOff(cat, c) { return api.isOff(cat, c); }
function setCardOff(cat, c, off) { ls.set('dc-off-' + cat + ':' + c, off ? '1' : '0'); }
window.isDefaultCardOff = function (cat, c) { return isCardOff(cat, c); };
function isGroupOff(cat, gname) {
const o = groupOffRecord(ls);
const names = o && o[cat];
return !!(names && names.indexOf(gname) >= 0);
}
function setGroupOff(cat, gname, off) {
const cur = groupOffRecord(ls) || {};
const arr = (cur[cat] || []).slice();
const i = arr.indexOf(gname);
if (off && i < 0) arr.push(gname);
if (!off && i >= 0) arr.splice(i, 1);
const next = {};
Object.keys(cur).forEach(k => { if (k !== cat && Array.isArray(cur[k]) && cur[k].length) next[k] = cur[k].slice(); });
if (arr.length) next[cat] = arr;
ls.set(GOFF_KEY, JSON.stringify(next));
}
let cur = 'main';
let q = '';
enabledEl.checked = getEnabled();
enabledEl.addEventListener('change', () => {
ls.set('dc-enabled', enabledEl.checked ? '1' : '0');
toast(enabledEl.checked ? '已开启：使用系统预设字卡' : '已关闭：使用系统预设字卡');
});
[['chat', '聊天'], ['mail', '信箱'], ['feed', '朋友圈']].forEach(([k, label]) => {
const el = document.getElementById('dc-use-' + k);
if (!el) return;
el.checked = getUse(k);
el.addEventListener('change', () => {
setUse(k, el.checked);
toast((el.checked ? '已开启' : '已关闭') + '：默认字卡' + label + '使用');
});
});
(function () {
const row = document.getElementById('dc-use-feed');
if (!row) return;
const grp = row.closest('.set-group');
if (!grp || document.getElementById('dc-scope-note')) return;
const note = document.createElement('div');
note.id = 'dc-scope-note';
note.style.cssText = 'margin:8px 12px 10px;font-size:11px;line-height:1.6;color:#999;';
note.textContent = '以上开关按当前桌面对应的联系人独立保存：当当前桌面联系人关闭【聊天使用】，聊天和群聊里这个联系人也无法使用默认字卡（其他联系人不受影响）。\n下方字卡列表里，每个分组标题右侧的开关是「整组停用/启用」——停用后本组字卡全部不再使用，组内每张卡自己的开关一字不改，重新启用分组即恢复原样。';
note.style.whiteSpace = 'pre-line';
grp.parentNode.insertBefore(note, grp.nextSibling);
})();
[['main', '主字卡'], ['kaomoji', '颜文字'], ['emoji', 'emoji'], ['touch', '拍一拍']].forEach(([k, label]) => {
const el = document.getElementById('dc-cat-' + k);
if (!el) return;
el.checked = getCat(k);
el.addEventListener('change', () => {
setCat(k, el.checked);
toast((el.checked ? '已开启' : '已关闭') + '：默认字卡' + label + '使用');
});
});
const DC_OVERALL_DEF = { chat: 30, mail: 30, feed: 100 };
function dcOverallVal(k) { const v = ls.get('dc-overall-' + k); return v === null ? DC_OVERALL_DEF[k] : Number(v); }
function dcOverallSet(k, nv) { ls.set('dc-overall-' + k, String(nv)); }
[['chat', '聊天'], ['mail', '写信'], ['feed', '朋友圈']].forEach(([k, label]) => {
const box = document.getElementById('dc-overall-' + k);
const valEl = document.getElementById('dc-overall-' + k + '-val');
if (!box || !valEl) return;
valEl.value = String(dcOverallVal(k));
box.querySelector('.stp-min').addEventListener('click', () => {
const nv = Math.max(0, (parseInt(valEl.value, 10) || 0) - 5);
valEl.value = String(nv); dcOverallSet(k, nv);
toast('默认字卡' + label + '使用概率：' + nv + '%');
});
box.querySelector('.stp-max').addEventListener('click', () => {
const nv = Math.min(100, (parseInt(valEl.value, 10) || 0) + 5);
valEl.value = String(nv); dcOverallSet(k, nv);
toast('默认字卡' + label + '使用概率：' + nv + '%');
});
});
function dcProbSet(k, nv) { ls.set('dc-prob-' + k, String(nv)); }
[['main', '主字卡'], ['kaomoji', '颜文字'], ['emoji', 'emoji'], ['touch', '拍一拍']].forEach(([k, label]) => {
const box = document.getElementById('dc-prob-' + k);
const valEl = document.getElementById('dc-prob-' + k + '-val');
if (!box || !valEl) return;
valEl.value = String(getProb(k));
box.querySelector('.stp-min').addEventListener('click', () => {
const nv = Math.max(0, (parseInt(valEl.value, 10) || 0) - 5);
valEl.value = String(nv); dcProbSet(k, nv);
toast('默认字卡' + label + '占比：' + nv + '%');
});
box.querySelector('.stp-max').addEventListener('click', () => {
const nv = Math.min(100, (parseInt(valEl.value, 10) || 0) + 5);
valEl.value = String(nv); dcProbSet(k, nv);
toast('默认字卡' + label + '占比：' + nv + '%');
});
});
function mountSetTabs(barId, panelPrefix, keys) {
const bar = document.getElementById(barId);
if (!bar) return;
let openKey = '';
function apply(key) {
openKey = key || '';
keys.forEach(function (k) {
const el = document.getElementById(panelPrefix + k);
if (el) el.hidden = (k !== openKey);
});
bar.querySelectorAll('.dc-set-tab[data-dcset]').forEach(function (b) {
b.classList.toggle('active', b.dataset.dcset === openKey);
});
}
bar.addEventListener('click', function (e) {
const b = e.target && e.target.closest ? e.target.closest('.dc-set-tab[data-dcset]') : null;
if (!b) return;
apply(b.dataset.dcset === openKey ? '' : b.dataset.dcset);
});
apply('');
}
mountSetTabs('dc-set-tabs', 'dc-set-', ['scene', 'prob', 'cat']);
mountSetTabs('dict-set-tabs', 'dict-set-', ['use', 'prob']);
const DCF_DEF = { fish: 35, eat: 35, period: 25, water: 35, garden: 40, sync: 60, reach: 55, cjian: 100, room: 100, piggy: 100, drift: 100, interact: 100, music: 100, deskcheck: 50, checkin: 100, pomo: 100, care: 100, memo: 100, ask: 100 };
const DCF_DEF_NAME = { fish: '摸鱼', eat: '吃饭', period: '经期', water: '喝水', garden: '花园', sync: '同频', reach: '伸手', cjian: '此间', room: '房间', piggy: '存钱罐', drift: '漂流瓶', interact: '互动回应', music: '音乐', deskcheck: '跨桌面查岗', checkin: '寻踪日常', pomo: '番茄钟', care: 'TA的关心', memo: '备忘提醒', ask: 'TA主动提问' };
function dcfEnabled() {
try { const v = window.activeStore().get('dcf-enabled'); return v === null ? true : v === '1'; } catch (e) { return true; }
}
function dcfEnableSet(on) { try { window.activeStore().set('dcf-enabled', on ? '1' : '0'); } catch (e) {} }
window.dcfEnabled = dcfEnabled;
function dcfVal(k) {
if ((FUNC_KEYS.indexOf(k) >= 0 || k === 'checkin' || k === 'pomo' || k === 'care' || k === 'memo' || k === 'ask') && !dcfEnabled()) return 0;
if (!(k in DCF_DEF)) return 100;
try { const v = window.activeStore().get('dcf-' + k); if (v !== null && v !== undefined) { const n = Number(v); if (!isNaN(n)) return Math.max(0, Math.min(100, n)); } } catch (e) {}
return DCF_DEF[k];
}
function dcfEffGet(k) { return window.dcpEff ? window.dcpEff(dcfVal(k)) : dcfVal(k); }
window.dcfGet = dcfEffGet;
(function () {
const el = document.getElementById('dcf-enabled');
if (!el) return;
el.checked = dcfEnabled();
el.addEventListener('change', () => {
dcfEnableSet(el.checked);
toast((el.checked ? '已开启' : '已关闭') + '：使用其他互动功能字卡');
});
})();
(function () {
var bar = document.getElementById('dcf-prob-expander-row');
var box = document.getElementById('dcf-prob-box');
if (!bar || !box) return;
function apply(open) {
box.hidden = !open;
var ar = document.getElementById('dcf-prob-expander-arrow');
if (ar) ar.textContent = open ? '▴' : '▾';
}
var open = false;
try { open = window.activeStore().get('dcf-prob-open') === '1'; } catch (e) {}
apply(open);
bar.addEventListener('click', function () {
open = !open;
apply(open);
try { window.activeStore().set('dcf-prob-open', open ? '1' : '0'); } catch (e) {}
});
})();
function dcfRaw(k) {
if (!(k in DCF_DEF)) return 100;
try {
const v = window.activeStore().get('dcf-' + k);
if (v !== null && v !== undefined && v !== '') {
const n = Number(v);
if (!isNaN(n)) return Math.max(0, Math.min(100, n));
}
} catch (e) {}
return DCF_DEF[k];
}
function dcfSteppers(k) {
const out = [];
const byId = document.getElementById('dcf-prob-' + k);
if (byId) out.push(byId);
document.querySelectorAll('.stepper[data-dcfkey="' + k + '"]').forEach(function (st) {
if (out.indexOf(st) === -1) out.push(st);
});
return out;
}
function dcValEl(st) { return st.querySelector('input.stp-val') || st.querySelector('.stp-val'); }
function dcfRefreshUI(k) {
dcfSteppers(k).forEach(function (st) {
const valEl = dcValEl(st);
if (valEl) valEl.value = String(dcfRaw(k));
});
}
window.dcfRefreshUI = dcfRefreshUI;
function dcfSetVal(k, nv) {
nv = Math.max(0, Math.min(100, parseInt(nv, 10) || 0));
try { window.activeStore().set('dcf-' + k, String(nv)); } catch (e) {}
dcfRefreshUI(k);
toast('字卡使用概率（' + (DCF_DEF_NAME[k] || k) + '）：' + nv + '%');
}
const dcfBoundSteppers = [];
function bindDcfProb() {
Object.keys(DCF_DEF).forEach((k) => {
dcfSteppers(k).forEach(function (st) {
if (dcfBoundSteppers.indexOf(st) >= 0) return;
dcfBoundSteppers.push(st);
const mn = st.querySelector('.stp-min');
const mx = st.querySelector('.stp-max');
const curVal = function () {
const valEl = dcValEl(st);
const n = valEl ? parseInt(valEl.value, 10) : NaN;
return isNaN(n) ? dcfRaw(k) : n;
};
if (mn) mn.addEventListener('click', () => dcfSetVal(k, curVal() - 5));
if (mx) mx.addEventListener('click', () => dcfSetVal(k, curVal() + 5));
});
dcfRefreshUI(k);
});
}
bindDcfProb();
const DCF_DESC = {
fish: '【摸鱼】联系人按你摸鱼/钓鱼的进度，在桌面上飘出「摸鱼浮字」打趣你；点击浮字可抓包，抓包会结算 TA 自上次被抓以来涨的全部摸鱼值（TA 补一份总账、你得同额），并在聊天里回应。\n触发时机：页面在前台时每 60 秒检查一次摸鱼值变化，仅在摸鱼值上涨、距上次 ≥45 分钟、当天不超过 12 次时判定；后台不触发。\n概率 = 每次判定出现浮字的概率（默认 35%），0% = 不出现浮字（本页字卡也可逐张关闭）。',
eat: '【吃饭】到饭点（早 06:30–09:30、午 11:00–13:30、晚 17:00–19:30、夜宵 21:30–23:30）时，联系人主动来聊天提醒你吃饭，并按概率补一句「追问关心」（夜宵时段用夜宵关心话术）。\n触发时机：每 4 分钟判定一次，每个饭点每天只提醒一次，23:00–06:00 静默。主提醒由本功能自带的概率（默认 2%）控制；本项概率只控制提醒之后是否补发追问。\n概率 = 补发追问的概率（默认 35%），0% = 只提醒、不追问。',
period: '【经期·温柔化】处于经期时，联系人的每条文字回复有概率被加上温柔前缀/后缀（如「抱抱」「慢慢来」）。\n触发时机：TA 每生成一条文字回复时判定一次，仅经期生效。\n概率 = 每条回复被温柔化的概率（默认 25%），0% = 不加温柔前缀/后缀。\n拼接时前缀、正文、动作各自是一张字卡，中间空一格（与单气泡拼字同款，不是被粘成一串）。\n（本项属经期专属语态，词典拼字/梦角自由造句全关也只停各自玩法；但「回复设置→多字卡回复」总开关关闭时本项一并不改写——加前缀/动作＝往同一条气泡里拼第二张字卡，归那颗总开关管。想单独停掉温柔语态只认本页概率与逐张开关。）\n（预测期的「梦角关心」是独立的一项「TA的关心」，另见其说明。）',
water: '【喝水】每天 06:00–23:00，联系人会来聊天里催你喝水；当天已打卡达标时改为约 1/4 概率发夸奖。\n触发时机：页面在前台时每 8 分钟判定一次，至少隔 50 分钟、每天最多 4 条；打开喝水页时也可能补发；后台不触发。\n概率 = 每次判定发出催水的概率（默认 35%），0% = 完全不催。',
garden: '【花园】联系人在花园打理植物（播种/浇水/收成/施肥/巡逻）后，可能在花园日志里留一句「梦角悄悄话」。\n触发时机：你与花园互动时有 8% 概率触发 TA 帮忙打理；回到手机桌面或进花园时，TA 也会按后台经过时间打理（每 30 分钟一段、每段 40% 概率）。\n概率 = 每次 TA 打理后追加悄悄话的概率（默认 40%），0% = 只打理、不留悄悄话。\n（TA 摘花送进聊天是另一套 30% 逻辑，不受本项影响。）',
sync: '【同频】在「同频」页长按敲三下（每下长按 0.35 秒、三下需在 5 秒内完成）时，联系人有概率接住并回应你。\n触发时机：靠你主动长按触发，无冷却、无每日上限；回应会发到聊天（可在同频页关掉「发到聊天」）。\n概率 = 敲三下后接住的概率（默认 60%），0% = 永远接不住。',
reach: '【伸手】在「伸手」页长按 0.5 秒时，联系人有概率回应你（温热/微凉/发丝等触感＋悄悄话，会发到聊天，可在该页关掉）。\n触发时机：靠你主动长按触发，无冷却、无每日上限。\n概率 = 主动伸手被回应的概率（默认 55%），0% = 主动伸手时只飘字、不留卡。\n（打开伸手页时 TA 也可能主动碰你（距上次 >6 小时 70%、否则 25%），该被动回应不受本项控制。）',
cjian: '【此间】在「此间」页点「感知」时，联系人有概率补一句气息/落空的话术（只在页内显示，不发聊天）。\n触发时机：靠你点「感知」触发；按钮自带 4 秒防抖，梦角状态最多每 15 分钟变化一次。\n概率 = 每次感知出现话术的概率（默认 100%），0% = 感知不出话术。',
room: '【房间】在「我们的房间」里进屋、用家具、开关灯、点 TA、点窗等互动时，联系人可能冒泡说话（气泡只在房间内显示）。\n触发时机：靠你点击触发，无每日上限；TA 自己走动/做动作不会发字卡。\n概率 = 每次互动冒泡的概率（默认 100%），0% = 点了也不冒泡。',
piggy: '【存钱罐】切到心意币「存钱」页时，TA 可能往存钱罐里塞心意币，并发一条系统消息。\n触发时机：每次切换/打开该页判定一次；距上次越久越容易（>12 小时 45%、>1 小时 25%、否则 12%）。\n概率 = 本次判定是否放行（默认 100%），0% = 不塞币也不发系统消息。\n（真实存钱罐的存/取款关心、TA 取币另有各自的概率，不受本项控制。）',
drift: '【漂流瓶】捞出漂流瓶时，瓶内话术（海风/TA的话/TA的回应）从「漂流瓶」字卡池抽取。\n触发时机：打开漂流瓶页、捡瓶前、从后台切回时结算；捡瓶有 20 秒冷却，TA 瓶每天最多 3 个；TA 回应在发布后 6–40 小时结算（45% 概率会回应，同时最多 2 个）。\n概率 = 抽到字卡话术的概率（默认 100%），0% = 不出字卡（普通瓶仍有内置兜底、不会空白；TA 回应瓶则不再生成）。',
interact: '【互动回应】你主动做的各种小互动（戳一戳 / 拍一拍 / 拉拉手等）时，联系人回应的字卡。\n⚠ 当前版本本项概率尚未接线到回应抽取，调整暂不生效（回应的实际概率由回复设置里的相关项控制）。\n触发时机：你主动互动时。\n概率 = 预留的回应字卡概率（默认 100%），设计意图为 0% = 互动不回应字卡，修复接线后生效。',
music: '【音乐】播放歌曲时，TA 偶尔会「暂停一下再恢复」来逗你。\n触发时机：每开始一首歌判定一次（自带 3% 概率、同一首只触发一次、距上次 ≥10 分钟）；命中后 10–25 秒随机暂停，3.5 秒后恢复。\n概率 = 暂停/恢复时是否附上字卡气泡（默认 100%），0% = 仍有暂停动作和系统消息，但不出字卡。',
checkin: '【寻踪日常】联系人定期更新「TA 的日常」（在哪里 / 在做什么 / 想对你说），并推送到聊天。\n触发机制与时间：首次打开（数据就绪后）立即生成一条；此后每隔 1–8 小时随机更新一次，页面在前台时每 60 秒检查一次；后台不更新，从后台切回后 90 秒冷静期内不更新。\n推送内容：每次更新向聊天发三条——「更新了一条日常」提示 + 日常内容 + 30% 概率的「提醒你来寻踪」。\n概率 = 本次更新是否推送这三条到聊天的概率（默认 100%），0% = 完全不发（寻踪页与历史记录照常生成）。\n想整体停用：设置 → 工具 → 寻踪（TA 的日常）总开关——关闭后连日常生成与记录一起停用、聊天里的寻踪入口收起（桌面【寻踪】图标仍在，进去写明「已禁用」，页里「TA在身边 · 位置感知」照常可用），与本概率是两层东西。',
pomo: '【番茄钟】你用番茄钟完成一段专注时，联系人在聊天里发「去休息一会儿」（如有奖励还会附上摸鱼补偿）的消息。\n触发时机：每完成一段「专注」结算一次（休息段不发），需番茄钟页的「发到聊天」开关也打开。\n概率 = 完成后发这条消息的概率（默认 100%），0% = 不发。',
care: '【TA的关心（经期）】经期中、经前预警日（提前天数见经期页「提醒设置」）、或经期推迟时，联系人主动发消息。v3.42.x #559 起按「语境 × 经期规律」分级：经期中发「经期关心」（附「经期关心」标签，语料=字卡库「经期」tab「经期关心」分组+经期页自管理关心语）；经前预警日/推迟发「经期预警」（附「经期预警」标签）。分级判据=近 3 次周期变异系数 CV<0.2（很规律/较规律）视为预测可信，否则预测仅参考——①经前预警：预测可信按配置预警日发确定口吻（「经前预警」组）；预测仅参考只在最接近的一次预警日发「按记录推算、仅供参考」版（「经前预警·不规律」组）。②推迟：预测可信晚 ≥5 天发「比平时晚了 N 天，你一向很准」（「经期推迟」组），晚 ≥10 天升关注档、措辞带就医建议（「经期推迟·关注」组）；预测仅参考不说「推迟」（预测误差可能比推迟天数还大），晚 ≥10 天才以「距上次经期已经 N 天」间隔口吻轻提（「经期推迟·不规律」组）。各语料 {d} 自动替换为具体天数。\n触发时机：TA 每条文字/表情/图片回复后、打开经期页、保存提醒设置时各判定一次；每个语境每天最多一条；23:00–06:00 深夜静默（不发、也不占当天名额，白天再触发照常）。\n本概率 = 在原有闸门之上统一放行（默认 100%）：经期中第 1–2 天另有 90%、第 3–4 天 70%、第 5+ 天 55%，经前预警/推迟预警 75% 的基数；本项 100% = 保持原节奏，0% = 完全不发。\n与经期页那个「梦角关心」按钮是「与」的关系：本项设 0%、或那边关掉，任一成立就一条都不发（不必两个都关）。被本项拦成 0% 而经期页仍显示「已开启」时，经期页「提醒设置」底部会当场写出这一条与打开方式，不再静默不发。',
memo: '【备忘提醒】你有未完成的备忘时，联系人在聊天里催一件，带「备忘提醒」标签。\n触发时机：启动 60 秒后首次、之后每 4 分钟判定一次、回前台补触发；至少隔 2 天、23:00–06:00 静默。\n本概率 = 在备忘页自带的「备忘提醒」开关/概率（默认 2%）之上是否放行（默认 100%）：100% = 保持原节奏，0% = 完全不催备忘。\n备忘页里自己的开关仍独立有效。',
ask: '【TA主动提问】联系人在聊天里主动发起的问题卡：关心询问 / 小问题 / 好奇卡片 / 互动 / 吐槽，带你作答选项。\n触发时机：五类各自定时判定（首次 60–150 秒、之后每 240–300 秒），各有冷却（30/45/90 分钟），任一互动卡发出后 60 分钟内其余类型不再自动触发；无深夜静默。\n本概率 = 在各类自带的触发概率（询问/小问题/好奇/吐槽默认 5%、TA分享你的字卡默认 4%）与冷却之上是否统一放行（默认 100%）：100% = 保持原节奏，0% = 完全不主动提问。\n#1153 频率整体档：设置 → 回复设置 →「互动卡频率」四档（原频率 / 稍安静 / 安静 / 很安静）可把这五类（以及邀请三类、音乐邀请）的概率、提问卡冷却与 60 分钟跨类型间隔一起整体往下缩放；「原频率」（默认）＝完全保持现在的节奏，没有比它更高的档。\n不影响查岗（查岗走自己的「跨桌面查岗」）。',
deskcheck: '【跨桌面查岗·回应】其他桌面的联系人来查岗、你回答后，TA 是否从「跨桌面查岗」字卡池抽 1–5 张作为回应。\n触发时机：查岗本身由全局「跨桌面查岗频率」控制（原频率：每 60 秒判定、每次 2% 概率、冷却 30 分钟；安静 1% / 3 小时（默认）；更安静 0.5% / 6 小时；最安静 0.2% / 12 小时），本项不控制是否来查岗，只控制回答之后的回应。\n概率 = 回答后抽回应字卡的概率（默认 50%），0% = 只给文字回复、不抽字卡。\n（本项为独立入口，不受「其他互动功能字卡」总开关约束。）'
};
(function () {
function injBox(boxId, ks, idOverride) {
var box = document.getElementById(boxId);
if (!box) return;
ks.forEach(function (k) {
var stp = document.getElementById((idOverride && idOverride[k]) || ('dcf-prob-' + k));
if (!stp) return;
var row = stp.closest('.gs-row');
if (!row) return;
var label = row.querySelector(':scope > span');
if (!label || label.querySelector('.tag')) return;
var tag = document.createElement('span');
tag.className = 'tag';
tag.setAttribute('data-fdesc', k);
tag.setAttribute('data-dname', DCF_DEF_NAME[k] || k);
tag.setAttribute('role', 'button');
tag.setAttribute('tabindex', '0');
tag.textContent = '功能说明';
label.style.cssText += ';display:flex;align-items:center;gap:6px;';
label.appendChild(tag);
});
}
injBox('dcf-prob-box', Object.keys(DCF_DEF).filter(function (k) { return k !== 'deskcheck'; }));
injBox('dcf-prob-box-dk', ['deskcheck']);
injBox('ck-prob-box', ['checkin'], { checkin: 'dcf-prob-checkin-ck' });
})();
document.addEventListener('click', function (e) {
var t = e.target && e.target.closest ? e.target.closest('[data-fdesc]') : null;
if (!t) return;
var k = t.getAttribute('data-fdesc');
var txt = DCF_DESC[k];
if (!txt) return;
var n = dcfRaw(k);
var title = '【' + (t.getAttribute('data-dname') || k) + '】功能说明';
if (window.openModal) {
window.openModal(title, '', function () {}, { noInput: true, staticText: txt + '\n\n当前使用概率：' + n + '%' });
}
});
function syncDcSwitchUI() {
enabledEl.checked = getEnabled();
['chat', 'mail', 'feed'].forEach(function (k) {
const el = document.getElementById('dc-use-' + k);
if (el) el.checked = getUse(k);
});
['main', 'kaomoji', 'emoji', 'touch'].forEach(function (k) {
const el = document.getElementById('dc-cat-' + k);
if (el) el.checked = getCat(k);
});
['chat', 'mail', 'feed'].forEach(function (k) {
const valEl = document.getElementById('dc-overall-' + k + '-val');
if (valEl) valEl.value = String(dcOverallVal(k));
});
['main', 'kaomoji', 'emoji', 'touch'].forEach(function (k) {
const valEl = document.getElementById('dc-prob-' + k + '-val');
if (valEl) valEl.value = String(getProb(k));
});
Object.keys(DCF_DEF).forEach(function (k) {
dcfRefreshUI(k);
});
const deEl = document.getElementById('dcf-enabled');
if (deEl) deEl.checked = dcfEnabled();
}
document.addEventListener('mochi-wrj-heal', function () { try { syncDcSwitchUI(); } catch (e) {} });
['contact-switched', 'mochi-restore-done'].forEach(function (ev) {
document.addEventListener(ev, function () { try { syncDcSwitchUI(); } catch (e) {} });
});
const V_PAD = 0.8;    // 视口上下各多渲染 0.8 屏（重建频率 ≈ 每滚 0.8 屏一次）
const V_MINW = 24;    // 窗口条目数下限（小屏/高条目时兜底，避免窗口过窄）
const V_EST = 55;     // 未实测条目高度初值：.cc-item 13+13 padding + 行高 + 9 margin
function mountCardView(ids, allowedKeys, emptyText, searchKeys) {
const viewList = document.getElementById(ids.list);
const viewTabs = document.getElementById(ids.tabs);
const viewBar = document.getElementById(ids.groupsBar);
const viewSearch = document.getElementById(ids.search);
const pageEl = document.getElementById(ids.page);
if (!viewList || !viewTabs || !viewBar || !viewSearch || !pageEl) return null;
viewList.classList.add('preset-list');
const view = {
keys: allowedKeys.slice(),
searchKeys: (searchKeys || []).slice(),
cur: allowedKeys[0] || '',
q: '',
curGroup: ''
};
let flat = [];                    // 当前列表数据（分组头 + 字卡）
let n = 0;
let hts = new Float64Array(0);    // 每条占位高度（实测或估计）
let offs = new Float64Array(1);   // 前缀和：offs[i]=第 i 条顶部 y，offs[n]=总高
let got = new Uint8Array(0);      // 该条是否已实测
let est = V_EST;                  // 估计高度：随实测均值收敛
let measSum = 0, measCnt = 0;
let winLo = -1, winHi = -1;       // DOM 中已渲染窗口 [winLo, winHi)
let topSpace = null, botSpace = null;
let scroller = null;
function clipsContent(el) {
try {
const oy = getComputedStyle(el).overflowY;
if (oy !== 'auto' && oy !== 'scroll') return false;
return el.scrollHeight > el.clientHeight + 1;
} catch (e) { return false; }
}
function guessScroller() {
if (scroller) return scroller;
try {
let el = viewList;
while (el && el !== document.documentElement) {
if (clipsContent(el)) { scroller = el; return scroller; }
el = el.parentElement;
}
} catch (e) {}
return null;
}
function onScroll(target) {
if (pageEl.hidden) return;
if (target && target.nodeType === 1) {
try { if (target !== viewList && !target.contains(viewList)) return; } catch (e) { return; }
scroller = target;
} else {
const sc = guessScroller();
if (sc && sc !== 'win') return;   // 本页有元素级滚动容器，视口滚动与我们无关
scroller = 'win';
}
requestLayout(false);
}
function scrollY() {
const sc = guessScroller();
if (!sc || sc === 'win') return window.pageYOffset || document.documentElement.scrollTop || 0;
return sc.scrollTop;
}
function setScrollY(v) {
const sc = guessScroller();
if (!sc || sc === 'win') window.scrollTo(0, v); else sc.scrollTop = v;
}
function recomputeOffsets() {
if (offs.length !== n + 1) offs = new Float64Array(n + 1);
let s = 0;
for (let i = 0; i < n; i++) { offs[i] = s; s += hts[i]; }
offs[n] = s;
}
function indexAt(y) {
if (y <= 0) return 0;
if (y >= offs[n]) return Math.max(0, n - 1);
let a = 0, b = n;
while (a < b) { const m = (a + b) >> 1; if (offs[m] <= y) a = m + 1; else b = m; }
return Math.max(0, Math.min(n - 1, a - 1));
}
function groupHeaderHTML(label, count, off) {
return '<span class="ccg-name">' + label + (off ? '<em class="ccg-off-tag">已停用</em>' : '') + '</span>' +
'<span class="ccg-count">' + count + '</span>' +
'<label class="toggle ccard-toggle" title="' + (off ? '启用该分组' : '停用该分组') + '"><input type="checkbox"' + (off ? '' : ' checked') + '><span class="tk"></span></label>';
}
function makeNode(it, i) {
const d = document.createElement('div');
if (it.header) {
const goff = isGroupOff(it.cat, it.gname);
d.className = 'cc-group-header' + (goff ? ' off' : '');
d.innerHTML = groupHeaderHTML(it.glabel, it.count, goff);
} else {
const off = isCardOff(it.cat, it.c);
d.className = 'cc-item glass' + (off ? ' off' : '');
d.innerHTML = '<div class="cc-txt"><div class="t">' + it.c + ' <span class="tc-known">' + (window.__dictCustomSet && window.__dictCustomSet.has(it.c) ? '自建' : '系统') + '</span></div></div>' +
'<label class="toggle ccard-toggle"><input type="checkbox"' + (off ? '' : ' checked') + '><span class="tk"></span></label>';
}
d.dataset.idx = i;
return d;
}
function measureAndFix() {
const kids = viewList.children;
const count = kids.length - 2;
if (count < 2) return;
const baseBefore = offs[winLo];
let touched = false;
for (let k = 1; k <= count; k++) {
const i = winLo + k - 1;
const h = kids[k + 1].offsetTop - kids[k].offsetTop;
if (h > 0 && h !== hts[i]) {
if (got[i]) measSum += h - hts[i]; else { got[i] = 1; measSum += h; measCnt++; }
hts[i] = h;
touched = true;
}
}
if (!touched) return;
if (measCnt) est = Math.max(20, measSum / measCnt);
recomputeOffsets();
const delta = offs[winLo] - baseBefore;
topSpace.style.height = offs[winLo] + 'px';
botSpace.style.height = Math.max(0, offs[n] - offs[winHi]) + 'px';
if (Math.abs(delta) >= 1) setScrollY(scrollY() + delta);
}
function layout(force) {
if (!n) { winLo = winHi = -1; return; }
const sc = guessScroller();
const isWin = !sc || sc === 'win';
const vh = isWin ? window.innerHeight : sc.clientHeight;
if (!vh) return;                  // 页面正隐藏：等显示时再排
const y = scrollY();
let a;
if (sc === viewList) a = y;
else a = (isWin ? 0 : sc.getBoundingClientRect().top) - viewList.getBoundingClientRect().top;
const pad = vh * V_PAD;
let lo = indexAt(Math.max(0, a - pad));
let hi = Math.min(n, indexAt(Math.min(offs[n], a + vh + pad)) + 1);
const need = V_MINW - (hi - lo);
if (need > 0) {
hi = Math.min(n, hi + need);
const need2 = V_MINW - (hi - lo);
if (need2 > 0) lo = Math.max(0, lo - need2);
}
if (!force && lo >= winLo && hi <= winHi) return;
winLo = lo; winHi = hi;
if (!topSpace) {
topSpace = document.createElement('div'); topSpace.className = 'cc-vspace';
botSpace = document.createElement('div'); botSpace.className = 'cc-vspace';
}
topSpace.style.height = offs[lo] + 'px';
botSpace.style.height = Math.max(0, offs[n] - offs[hi]) + 'px';
const frag = document.createDocumentFragment();
frag.appendChild(topSpace);
for (let i = lo; i < hi; i++) frag.appendChild(makeNode(flat[i], i));
frag.appendChild(botSpace);
viewList.textContent = '';
viewList.appendChild(frag);
measureAndFix();
}
let rafPending = false, rafForce = false;
function requestLayout(force) {
if (force) rafForce = true;
if (rafPending) return;
rafPending = true;
requestAnimationFrame(() => {
const f = rafForce;
rafPending = false; rafForce = false;
layout(f);
});
}
function setData() {
hts = new Float64Array(n); hts.fill(est);
got = new Uint8Array(n);
recomputeOffsets();
winLo = winHi = -1;
}
function renderGroupsBar() {
viewBar.innerHTML = '';
const grps = DATA[view.cur] || [];
const chips = [['', '全部']].concat(grps.map(g => [g[0], g[0]]));
chips.forEach(([val, label]) => {
const cEl = document.createElement('span');
cEl.className = 'cc-g-chip' + (view.curGroup === val ? ' sel' : '');
cEl.textContent = label;
cEl.addEventListener('click', () => { view.curGroup = val; renderGroupsBar(); render(); });
viewBar.appendChild(cEl);
});
}
function render() {
let shown = (DATA[view.cur] || []).map(g => ({ key: view.cur, gname: g[0], arr: g[1] }));
if (view.q) {
const cross = [];
(view.searchKeys.length ? view.searchKeys : view.keys).forEach(k => {
(DATA[k] || []).forEach(g => {
const arr = (g[1] || []).filter(c => c.indexOf(view.q) >= 0);
if (arr.length || g[0].indexOf(view.q) >= 0) cross.push({ key: k, gname: g[0], arr });
});
});
shown = cross;
} else if (view.curGroup) {
shown = shown.filter(g => g.gname === view.curGroup);
}
const list = [];
shown.forEach(it => {
list.push({ header: true, cat: it.key, gname: it.gname, glabel: (it.key !== view.cur ? '[' + tabLabel(it.key) + '] ' : '') + it.gname, count: it.arr.length });
it.arr.forEach(c => list.push({ header: false, c, cat: it.key }));
});
flat = list; n = list.length;
if (!n) {
topSpace = botSpace = null;
viewList.innerHTML = '<div class="cc-empty">' + emptyText + '</div>';
winLo = winHi = -1;
return;
}
setData();
layout(true);
}
viewList.addEventListener('change', (e) => {
const input = e.target;
if (!input || input.type !== 'checkbox') return;
const head = input.closest('.cc-group-header');
if (head) {
const hrec = flat[Number(head.dataset.idx)];
if (!hrec || !hrec.header) return;
const nowOff = !input.checked;
setGroupOff(hrec.cat, hrec.gname, nowOff);
requestLayout(true);
toast(nowOff ? '已停用分组：' + hrec.gname + '（本组 ' + hrec.count + ' 张字卡不再使用）' : '已启用分组：' + hrec.gname);
return;
}
const item = input.closest('.cc-item');
if (!item) return;
const rec = flat[Number(item.dataset.idx)];
if (!rec || rec.header) return;
const nowOff = !input.checked;
setCardOff(rec.cat || view.cur, rec.c, nowOff);
item.classList.toggle('off', nowOff);
toastCard(rec.c, nowOff);
});
viewTabs.addEventListener('click', (e) => {
const tab = e.target.closest('.cc-tab[data-type]');
if (!tab) return;
if (view.keys.indexOf(tab.dataset.type) < 0) return;
viewTabs.querySelectorAll('.cc-tab').forEach(t => t.classList.remove('sel'));
tab.classList.add('sel');
view.cur = tab.dataset.type;
view.q = '';
view.curGroup = '';
renderGroupsBar();
render();
});
viewSearch.addEventListener('input', () => {
view.q = viewSearch.value.trim();
clearTimeout(view._searchTimer);
view._searchTimer = setTimeout(render, 150);
});
viewSearch.addEventListener('keydown', (e) => {
if (e.key === 'Escape') { viewSearch.value = ''; view.q = ''; render(); viewSearch.blur(); }
});
let renderedOnce = false;
function ensureRendered() {
if (renderedOnce) { requestLayout(true); return; }
renderedOnce = true;
document.addEventListener('scroll', function (e) { onScroll(e.target); }, { passive: true, capture: true });
window.addEventListener('resize', () => requestLayout(true));
if (typeof MutationObserver !== 'undefined') {
try {
new MutationObserver(() => { if (!pageEl.hidden) requestLayout(true); })
.observe(pageEl, { attributes: true, attributeFilter: ['hidden'] });
} catch (e) {}
}
refreshLibCount();
renderGroupsBar();
render();
}
return { view, ensureRendered, render };
}
const dcView = mountCardView({
list: 'dc-list', tabs: 'dc-tabs', groupsBar: 'dc-groups-bar', search: 'dc-search-input', page: 'page-default-cards'
}, BASE_KEYS, '暂无默认字卡', ALL_KEYS);
(function () {
const row = document.getElementById('dc-dict-add');
if (!row || !dcView) return;
const inp = document.getElementById('dc-dict-input');
const sync = function () { try { row.hidden = dcView.view.cur !== 'dict'; } catch (e) {} };
const tabs = document.getElementById('dc-tabs');
if (tabs) tabs.addEventListener('click', function (e) {
const t = e.target.closest('.cc-tab[data-type]');
if (t) setTimeout(sync, 0);
});
const origEnsure = dcView.ensureRendered;
dcView.ensureRendered = function () { const r = origEnsure.apply(null, arguments); sync(); return r; };
const commit = function (kind) {
const r = dictCustomAdd(kind, inp ? inp.value : '');
toast(r.msg);
if (r.ok) {
if (inp) inp.value = '';
if (dcView.render) dcView.render();
}
};
const bq = document.getElementById('dc-dict-add-q');
const bw = document.getElementById('dc-dict-add-w');
if (bq) bq.addEventListener('click', () => commit('quote'));
if (bw) bw.addEventListener('click', () => commit('word'));
const bd = document.getElementById('dc-dict-del');
if (bd) bd.addEventListener('click', () => {
if (!window.openModal) { toast('弹窗组件不可用'); return; }
window.openModal('删除自建词典词条', '', function (v) {
if (v && dictCustomRemove(v)) {
toast('已删除：' + String(v).replace(/\s+/g, ''));
if (dcView.render) dcView.render();
} else toast('未找到这条自建词条（内置词条不可删，可在列表里逐张关闭）');
}, { staticText: '输入要删除的自建语录或词的原文（精确匹配）。内置词条无法删除，但可以在列表里逐张关闭。' });
});
})();
const dictView = mountCardView({
list: 'd2-dict-list', tabs: 'd2-dict-tabs', groupsBar: 'd2-dict-groups-bar', search: 'd2-dict-search', page: 'page-dict-cards'
}, ['dict'], '暂无词典字卡', ['dict']);
(function () {
if (!dictView) return;
const inp = document.getElementById('d2-dict-input');
const commit = function (kind) {
const r = dictCustomAdd(kind, inp ? inp.value : '');
toast(r.msg);
if (r.ok) { if (inp) inp.value = ''; if (dictView.render) dictView.render(); }
};
const bq = document.getElementById('d2-dict-add-q');
const bw = document.getElementById('d2-dict-add-w');
if (bq) bq.addEventListener('click', () => commit('quote'));
if (bw) bw.addEventListener('click', () => commit('word'));
const bd = document.getElementById('d2-dict-del');
if (bd) bd.addEventListener('click', () => {
if (!window.openModal) { toast('弹窗组件不可用'); return; }
window.openModal('删除自建词典词条', '', function (v) {
if (v && dictCustomRemove(v)) {
toast('已删除：' + String(v).replace(/\s+/g, ''));
if (dictView.render) dictView.render();
} else toast('未找到这条自建词条（内置词条不可删，可在列表里逐张关闭）');
}, { staticText: '输入要删除的自建语录或词的原文（精确匹配）。内置词条无法删除，但可以在列表里逐张关闭。' });
});
})();
(function () {
if (!dictView) return;
const st = function () { try { return window.activeStore(); } catch (e) { return null; } };
const gUse = function (k) { const s = st(); const v = s ? s.get('dict-use-' + k) : null; return v === null ? true : v === '1'; };
const sUse = function (k, on) { const s = st(); if (s) s.set('dict-use-' + k, on ? '1' : '0'); };
const DICT_OVERALL_DEF = { chat: 75, mail: 30, feed: 30 };
const gOv = function (k) { const s = st(); const v = s ? s.get('dict-overall-' + k) : null; return v === null ? DICT_OVERALL_DEF[k] : Math.max(0, Math.min(100, Number(v))); };
const sOv = function (k, nv) { const s = st(); if (s) s.set('dict-overall-' + k, String(nv)); };
window.dictUse = function (scene) { return gUse(scene === 'mail' ? 'mail' : scene === 'feed' ? 'feed' : 'chat'); };
window.dictOverall = function (scene) { return gOv(scene === 'mail' ? 'mail' : scene === 'feed' ? 'feed' : 'chat'); };
const lockHint = document.getElementById('dict-lock-hint');
function renderDictLockHint() {
if (!lockHint) return;
let locked = false;
try { locked = !!(window.cardLockOpen && !window.cardLockOpen()); } catch (e) { locked = false; }
if (!locked) { lockHint.hidden = true; lockHint.textContent = ''; return; }
lockHint.hidden = false;
lockHint.textContent = '防未成年人锁定开启中：词典属于系统内置字卡，锁定时聊天 / 写信 / 朋友圈都不会使用词典（下方开关全开也没效果，不是没保存）。到开屏公告区「防未成年人·内置字卡锁定」卡输入密码解锁，解锁后自动恢复，无需改这里任何开关。';
}
renderDictLockHint();
document.addEventListener('mochi-cardlock-open', renderDictLockHint);
document.addEventListener('mochi-cardlock-locked', renderDictLockHint);
[['chat', '聊天'], ['mail', '写信'], ['feed', '朋友圈']].forEach(function (pair) {
const k = pair[0], label = pair[1];
const el = document.getElementById('dict-use-' + k);
if (el) {
el.checked = gUse(k);
el.addEventListener('change', function () {
sUse(k, el.checked);
toast((el.checked ? '已开启' : '已关闭') + '：词典' + label + '使用');
});
}
const box = document.getElementById('dict-overall-' + k);
const valEl = document.getElementById('dict-overall-' + k + '-val');
if (box && valEl) {
valEl.value = String(gOv(k));
const step = function (d) {
const nv = Math.max(0, Math.min(100, (parseInt(valEl.value, 10) || 0) + d));
valEl.value = String(nv); sOv(k, nv);
toast('词典' + label + '使用概率：' + nv + '%');
};
const bMin = box.querySelector('.stp-min');
const bMax = box.querySelector('.stp-max');
if (bMin) bMin.addEventListener('click', function () { step(-5); });
if (bMax) bMax.addEventListener('click', function () { step(5); });
}
});
const ca = document.getElementById('dict-use-closeall');
if (ca) ca.addEventListener('click', function () {
const doClose = function () {
['chat', 'mail', 'feed'].forEach(function (k) {
sUse(k, false);
const el = document.getElementById('dict-use-' + k);
if (el) el.checked = false;
});
toast('已关闭词典全部场景使用');
};
if (!window.openModal) { doClose(); return; }
window.openModal('词典使用的全部关闭', '将同时关闭词典的聊天 / 写信 / 朋友圈三个场景使用（单卡开关不受影响，可随时再逐个打开）。', function () {
doClose();
}, { staticText: '确定执行？' });
});
})();
const liDict = document.getElementById('li-dict-cards');
if (liDict) {
liDict.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const page = document.getElementById('page-dict-cards');
if (page) page.hidden = false;
if (dictView) dictView.ensureRendered();
});
}
const dictBack = document.getElementById('dict-back');
if (dictBack) {
dictBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-chatcard');
if (home) home.hidden = false;
});
}
const fcView = mountCardView({
list: 'fc-list', tabs: 'fc-tabs', groupsBar: 'fc-groups-bar', search: 'fc-search-input', page: 'page-fun-cards'
}, FUNC_KEYS, '暂无功能触发字卡', ALL_KEYS);
(function () {
const tabs = document.getElementById('fc-tabs');
if (!tabs) return;
const known = Array.prototype.map.call(tabs.querySelectorAll('.cc-tab'), t => t.dataset.type);
FUNC_KEYS.forEach(function (k) {
if (known.indexOf(k) >= 0) return;
const b = document.createElement('button');
b.className = 'cc-tab';
b.dataset.type = k;
b.textContent = k === 'deskcheck' ? '联系人跨桌面查岗' : k;
tabs.appendChild(b);
});
})();
const dkView = mountCardView({
list: 'dk-list', tabs: 'dk-tabs', groupsBar: 'dk-groups-bar', search: 'dk-search-input', page: 'page-deskcheck'
}, ['deskcheck'], '暂无联系人跨桌面查岗字卡', ['deskcheck']);
const li = document.getElementById('li-default-cards');
if (li) {
li.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const page = document.getElementById('page-default-cards');
if (page) page.hidden = false;
if (dcView) dcView.ensureRendered();
});
}
const back = document.getElementById('dc-back');
if (back) {
back.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-chatcard');
if (home) home.hidden = false;
});
}
const liFun = document.getElementById('li-fun-cards');
if (liFun) {
liFun.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const page = document.getElementById('page-fun-cards');
if (page) page.hidden = false;
if (fcView) fcView.ensureRendered();
});
}
const fcBack = document.getElementById('fc-back');
if (fcBack) {
fcBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-chatcard');
if (home) home.hidden = false;
});
}
const liDk = document.getElementById('li-deskcheck');
if (liDk) {
liDk.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const page = document.getElementById('page-deskcheck');
if (page) page.hidden = false;
if (dkView) dkView.ensureRendered();
});
}
const dkBack = document.getElementById('dk-back');
if (dkBack) {
dkBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-chatcard');
if (home) home.hidden = false;
});
}
function drawCards(a, scene, st) {
scene = scene || 'chat';
if (LOCKED()) return []; // #319 锁定＝不抽任何系统预设字卡
if (!a.use(scene)) return [];
const cfg = a.cfg();
if (!cfg.enabled) return [];
let overall = cfg.overallFor ? cfg.overallFor(scene) : cfg.overall;
if (scene === 'chat') overall = (window.dcpEff ? window.dcpEff(overall, st) : overall);
if (Math.random() * 100 >= overall) return [];
const keys = ['main', 'kaomoji', 'emoji', 'touch'];
const weights = keys.map(k => (a.cat(k) ? Math.max(0, cfg.probs[k] || 0) : 0));
const total = weights.reduce((x, y) => x + y, 0);
if (total <= 0) return [];
let roll = Math.random() * total;
let chosen = 'main';
for (let i = 0; i < keys.length; i++) {
roll -= weights[i];
if (roll < 0) { chosen = keys[i]; break; }
}
const grps = (DATA[chosen] || [])
.map(g => [g[0], g[1].filter(c => !a.isOff(chosen, c))])
.filter(g => g[1].length);
if (!grps.length) return [];
const g = grps[Math.floor(Math.random() * grps.length)];
const text = g[1][Math.floor(Math.random() * g[1].length)];
return { text: text, type: chosen === 'touch' ? 'poke' : 'text' };
}
window.getDefaultCardsFor = function (st, scene) { return drawCards(apiFor(st), scene, st); };
window.getDefaultCards = function (scene) { return drawCards(api, scene); };
window.getDefaultCardGroups = function (cat) {
if (LOCKED()) return []; // #319 锁定＝系统预设字卡不存在
return (DATA[cat] || []).slice();
};
window.getLibPool = function (cat, group, fallback, exemptLock) {
if (LOCKED() && !exemptLock) { // #319 锁定＝只回自建功能字卡，内置同源池与 fallback 兜底都不给
try { return (window.getCustomFuncCards && window.getCustomFuncCards(cat)) || []; } catch (e) { return []; }
}
const g = (DATA[cat] || []).find(x => x[0] === group);
let arr = g && Array.isArray(g[1]) && g[1].length ? g[1] : (Array.isArray(fallback) ? fallback : []);
arr = arr.slice();
try { const off = window.isDefaultCardOff; if (off) arr = arr.filter(c => !off(cat, c)); } catch (e) {}
try {
const cf = (window.getCustomFuncCards && window.getCustomFuncCards(cat)) || [];
if (cf.length) arr = arr.concat(cf);
} catch (e) {}
return arr;
};
window.gateCardFallback = function (cat, fallback) {
try {
const arr = Array.isArray(fallback) ? fallback.slice() : [];
const off = window.isDefaultCardOff;
if (!off) return arr;
return arr.filter(c => !off(cat, c));
} catch (e) { return []; }
};
window.getPresetGroupLines = function (group, fallback) {
let arr = [];
try {
const g = ((window.DEFAULT_CARD_DATA || {}).interact || []).find(x => x && x[0] === group);
arr = g && Array.isArray(g[1]) && g[1].length ? g[1].slice() : (Array.isArray(fallback) ? fallback.slice() : []);
} catch (e) { arr = Array.isArray(fallback) ? fallback.slice() : []; }
const off = window.isDefaultCardOff;
return off ? arr.filter(c => !off('interact', c)) : arr;
};
window.getInteractPool = function (name, fallback) {
return window.getLibPool('interact', name, fallback);
};
window.getFishPool = function (name, fallback) {
return window.getLibPool('fish', name, fallback);
};
window.getDeskCheckPool = function (dir, fallback) {
const group = dir === 'meToTa' ? '联系人申请我对联系人查岗' : '联系人对我查岗';
let arr = window.getLibPool('deskcheck', group, fallback);
if (!arr.length && Array.isArray(fallback) && fallback.length) arr = fallback.slice();
return arr.filter(c => !(window.isDefaultCardOff && window.isDefaultCardOff('deskcheck', c)));
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("default-cards.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("default-cards.js"); try { console.error("[JS] default-cards.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[default-cards.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/quote-spell.js ===== */
(function () { try {
(function () {
function quotePool() {
let quotes = [];
try {
const grps = (window.getDefaultCardGroups && window.getDefaultCardGroups('dict')) || [];
grps.forEach(g => {
(g[1] || []).forEach(q => { if (typeof q === 'string') quotes.push(q); });
});
} catch (e) { quotes = []; }
try {
if (window.isDefaultCardOff) quotes = quotes.filter(q => !window.isDefaultCardOff('dict', q));
} catch (e) {}
return quotes.filter(function (q) {
if (typeof q !== 'string' || !q.trim()) return false;
if (q.indexOf('data:') === 0 || q.indexOf('|||') >= 0) return false;
if (window.mochiMediaIsToken && window.mochiMediaIsToken(q)) return false; // FIX 2026-09-13 #394 媒体池令牌卡不进词典抽卡池
if (/[\uD800-\uDBFF]/.test(q)) return false; // emoji 整卡不拼
return true;
});
}
window.dictQuoteOne = function () {
try {
const p = quotePool();
return p.length ? p[Math.floor(Math.random() * p.length)] : null;
} catch (e) { return null; }
};
window.quoteSpellPick = function (c) {
try {
if (!c || c['qs-en'] !== 1) return null;
if (c['py-en'] !== 1) return null;
if (window.dictUse && window.dictUse('chat') === false) return null;
if (window.dictOverall && Math.random() * 100 >= window.dictOverall('chat')) return null;
const prob = (window.dcpEff ? window.dcpEff(Number(c['qs-prob'])) : Number(c['qs-prob'])); // #518 套总档
if (!isFinite(prob) || prob <= 0 || Math.random() * 100 >= prob) return null;
let pool = quotePool();
if (c['qs-cc'] === 1) {
try {
const p = (window.getPool && window.getPool()) || null;
if (p && p.text && p.text.length) {
pool = pool.concat(p.text.filter(function (s) {
if (typeof s !== 'string' || s.length < 2 || s.length > 26) return false;
if (s.indexOf('data:') === 0 || s.indexOf('|||') >= 0) return false;
if (window.mochiMediaIsToken && window.mochiMediaIsToken(s)) return false; // FIX 2026-09-13 #394 同款守卫（混入池二次校验）
if (/[\uD800-\uDBFF]/.test(s)) return false;
return (s.match(/[\u4e00-\u9fff]/g) || []).length >= 2;
}));
}
} catch (e) {}
}
if (!pool.length) return null;
const oneOn = c['qs-one'] === 1;
const multiOn = c['qs-multi'] === 1;
let one = true;
if (multiOn) one = oneOn ? Math.random() >= 0.2 : false;
const pmin = Math.max(1, Math.min(10, Number(c['qs-min']) || 2));
const pmax = Math.max(pmin, Math.min(10, Number(c['qs-max']) || 5));
let want = pmin + Math.floor(Math.random() * (pmax - pmin + 1));
if (!one && c['qs-noLimit'] === 0) {
const rmax = Math.max(pmin, Math.min(20, Number(c['reply-max']) || 2));
if (want > rmax) want = rmax;
}
const cards = [pool[Math.floor(Math.random() * pool.length)]];
for (let k = 0; k < 30 && cards.length < want; k++) {
const s2 = pool[Math.floor(Math.random() * pool.length)];
if (cards.indexOf(s2) < 0) cards.push(s2);
}
return { segs: cards, one: one };
} catch (e) { return null; }
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("quote-spell.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("quote-spell.js"); try { console.error("[JS] quote-spell.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[quote-spell.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/dream-free.js ===== */
(function () { try {
(function () {
const FILL_WORDS = ['想你', '抱抱', '亲亲', '嘿嘿', '哦', '呀', '啦', '嘛', '呢', '哼',
'想你了', '最喜欢你', '晚安', '早安', '嘿嘿嘿', '哼哼', '呜呜', '嘻嘻', '好耶', '喵'];
const SUFFIXES = ['呀', '啦', '哦', '呢', '嘛', '哟', '哈', '嘿嘿'];
let lastSrc = '';     // 连续防复读：上一条造句的源卡不立刻重抽
let segDict = null;   // 切词词典缓存（词库* 分组构建一次）
let segMax = 4;       // 正向最大匹配窗口（随词典最长词增长，上限 8）
const HAN = /[\u4e00-\u9fff]/;
function getSegDict() {
if (segDict) return segDict;
segDict = new Set();
segMax = 4;
try {
((window.getDefaultCardGroups && window.getDefaultCardGroups('dict')) || []).forEach(g => {
if (!g || typeof g[0] !== 'string' || g[0].indexOf('词库') !== 0) return;
(g[1] || []).forEach(wd => {
if (typeof wd !== 'string' || wd.length < 2) return;
segDict.add(wd);
if (wd.length > segMax && wd.length <= 8) segMax = wd.length;
});
});
} catch (e) {}
return segDict;
}
function segment(s) {
const str = String(s == null ? '' : s);
const dict = getSegDict();
const out = [];
let i = 0;
while (i < str.length) {
if (!HAN.test(str[i])) {
let j = i;
while (j < str.length && !HAN.test(str[j])) j++;
out.push(str.slice(i, j));
i = j;
continue;
}
let len = 0;
for (let L = Math.min(segMax, str.length - i); L >= 2; L--) {
if (dict.has(str.slice(i, i + L))) { len = L; break; }
}
if (!len) len = 1;
out.push(str.slice(i, i + len));
i += len;
}
return out;
}
const isWordTok = t => HAN.test(t); // 含汉字＝词 token（非汉字 token 视为标点/符号段）
function filterCorpus(list) {
return (list || []).filter(function (s) {
if (typeof s !== 'string') return false;
if (s.length < 4 || s.length > 30) return false;
if (s.indexOf('data:') === 0 || s.indexOf('|||') >= 0) return false;
if (/[\uD800-\uDBFF]/.test(s)) return false;
return (s.match(/[\u4e00-\u9fff]/g) || []).length >= 4;
});
}
function customPool() {
let cards = [];
try { cards = (window.getCustomCards && window.getCustomCards()) || []; } catch (e) { cards = []; }
return filterCorpus(cards);
}
const DEF_CATS = ['main', 'kaomoji', 'emoji', 'touch'];
function defaultPool() {
try {
const all = [];
DEF_CATS.forEach(cat => {
if (window.defaultCardCat && !window.defaultCardCat(cat)) return;
const gs = (window.getDefaultCardGroups && window.getDefaultCardGroups(cat)) || [];
gs.forEach(g => ((g && g[1]) || []).forEach(t => {
if (window.isDefaultCardOff && window.isDefaultCardOff(cat, t)) return;
all.push(t);
}));
});
return filterCorpus(all);
} catch (e) { return []; }
}
function dictPool() {
try {
const gs = (window.getDefaultCardGroups && window.getDefaultCardGroups('dict')) || [];
const all = gs.reduce((a, g) => a.concat((g && g[1]) || []), []);
return filterCorpus(all.filter(t => !(window.isDefaultCardOff && window.isDefaultCardOff('dict', t))));
} catch (e) { return []; }
}
function allCorpus() { return customPool().concat(defaultPool(), dictPool()); }
function pickSourcePool(c) {
const on = k => !(c && c[k] === 0); // 缺省=开（存量升级即得三源全开）
const wt = (k, d) => { const n = Number(c && c[k]); return (isFinite(n) && n > 0) ? n : d; };
const srcs = [];
if (on('mjf-src-cc')) { const p = customPool(); if (p.length) srcs.push({ w: wt('mjf-w-cc', 50), pool: p }); }
if (on('mjf-src-def')) { const p = defaultPool(); if (p.length) srcs.push({ w: wt('mjf-w-def', 25), pool: p }); }
if (on('mjf-src-dict')) { const p = dictPool(); if (p.length) srcs.push({ w: wt('mjf-w-dict', 25), pool: p }); }
if (!srcs.length) return null;
let total = 0;
srcs.forEach(s => { total += s.w; });
if (total <= 0) return srcs[Math.floor(Math.random() * srcs.length)].pool;
let r = Math.random() * total;
for (let i = 0; i < srcs.length; i++) { r -= srcs[i].w; if (r < 0) return srcs[i].pool; }
return srcs[srcs.length - 1].pool;
}
function recallCut(s) {
const str = String(s == null ? '' : s);
const toks = segment(str);
if (toks.length < 3) return null;
const gaps = [];
for (let i = 2; i < toks.length; i++) {
const keep = toks.slice(0, i).join('');
if ((keep.match(/[\u4e00-\u9fff]/g) || []).length >= 4) gaps.push(i);
}
if (!gaps.length) return null;
let total = 0, acc = [];
gaps.forEach(gi => { total += gi; acc.push(total); });
const r = Math.random() * total;
let gi = gaps[gaps.length - 1];
for (let k = 0; k < gaps.length; k++) { if (r < acc[k]) { gi = gaps[k]; break; } }
const out = toks.slice(0, gi).join('').replace(/[，、,\s]+$/, '');
return (out !== str && out.length >= 4) ? out : null;
}
function wordPool(excludeSrc) {
const pool = [];
allCorpus().forEach(card => {
if (card === excludeSrc) return;
segment(card).forEach(t => {
if (t.length >= 2 && isWordTok(t) && pool.indexOf(t) < 0) pool.push(t);
});
});
return pool;
}
function rebuild(s, mode, material) {
const str = String(s == null ? '' : s);
if (mode === 'recall') return recallCut(str);
if (mode === 'suffix') {
const base = str.replace(/[，。！？、…～s]+$/, '');
if (base.length < 3) return null;
const out = base + SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)];
return out !== str ? out : null;
}
if (mode === 'addtail') {
let word = null;
if (material === 'cards') {
const wp = wordPool(str);
if (wp.length) word = wp[Math.floor(Math.random() * wp.length)];
} else {
word = SUFFIXES[Math.floor(Math.random() * SUFFIXES.length)];
}
if (!word) return null;
const base = str.replace(/[，。！？、…～\s]+$/, '');
const out = base + word;
return out !== str ? out : null;
}
if (mode === 'tailcut') {
const base = str.replace(/[，。！？、…～\s]+$/, '');
if (base.length < 4) return null;
const cut = 1 + Math.floor(Math.random() * Math.min(2, base.length - 2));
return base.slice(0, base.length - cut);
}
const toks = segment(str);
if (toks.length < 3) return null;
const gaps = [];
for (let i = 1; i < toks.length; i++) {
if (isWordTok(toks[i - 1]) && isWordTok(toks[i])) gaps.push(i); // 只落在词与词的间隙
}
if (!gaps.length) return null;
const gi = gaps[Math.floor(Math.random() * gaps.length)];
if (mode === 'cutfill') {
const rest = toks.slice(gi);
const wi = Math.floor(Math.random() * rest.length);
let fill;
if (material === 'cards') {
const wp = wordPool(str);
fill = wp.length ? wp[Math.floor(Math.random() * wp.length)] : FILL_WORDS[Math.floor(Math.random() * FILL_WORDS.length)];
} else {
fill = FILL_WORDS[Math.floor(Math.random() * FILL_WORDS.length)];
}
const out = toks.slice(0, gi).join('') + fill + rest.filter((_, k) => k !== wi).join('');
return out !== str ? out : null;
}
const sep = mode === 'comma' ? '，' : ' ';
const out = toks.slice(0, gi).join('') + sep + toks.slice(gi).join('');
return out !== str ? out : null;
}
const END_PUNCT_OK = /[。．！？!?~～…，、,.;；:：）)”’"]/;
const END_PUNCT_DEFAULT = ['。', '。', '。', '~', '！', '……'];
function poolFromSet(rawSet) {
let arr = null;
try { arr = JSON.parse(String(rawSet)); } catch (e) { return null; }
if (!Array.isArray(arr)) return null;
const out = arr.filter(it => it && typeof it.s === 'string' && it.s && it.s.length <= 6 && it.on === 1)
.map(it => it.s).slice(0, 20);
return out.length ? out : null;
}
function endPunctPool(c) {
if (c && Number(c['mjf-punct']) === 0) return null; // 关＝不补标点
if (c && c['mjf-punct-set']) {
const sel = poolFromSet(c['mjf-punct-set']);
if (sel) return sel;
}
const raw = c && c['mjf-punct-pool'] != null ? String(c['mjf-punct-pool']).trim() : '';
if (!raw) return END_PUNCT_DEFAULT;
let arr = raw.split(/[\s|]+/).filter(Boolean);
if (arr.length < 2) arr = Array.from(raw.replace(/[\s|]+/g, ''));
arr = arr.filter(x => x.length <= 6).slice(0, 20);
return arr.length ? arr : END_PUNCT_DEFAULT;
}
function withEndPunct(txt, c) {
const pool = endPunctPool(c);
if (!pool || !txt || typeof txt !== 'string') return txt;
if (END_PUNCT_OK.test(txt.charAt(txt.length - 1))) return txt;
return txt + pool[Math.floor(Math.random() * pool.length)];
}
window.dreamFreePick = function (c) {
try {
if (!c || c['mjf-en'] !== 1) return null;
const prob = Number(c['mjf-prob']);
if (!isFinite(prob) || prob <= 0 || Math.random() * 100 >= prob) return null;
const pool = pickSourcePool(c); // #413 三语料源按开关+权重抽
if (!pool || !pool.length) return null;
let style = Math.max(0, Math.min(2, Number(c['mjf-style']) || 1));
if (c['mjf-mix'] === 1) style = Math.floor(Math.random() * 3);
const pickOf = arr => arr[Math.floor(Math.random() * arr.length)];
for (let t = 0; t < 8; t++) {
const s = pool[Math.floor(Math.random() * pool.length)];
if (s === lastSrc) continue;
let mode, material = 'fixed';
if (style === 1) {
const r = Math.random();
mode = r < 0.5 ? 'recall' : (r < 0.75 ? 'comma' : 'space');
} else if (style === 2) {
material = 'cards';
mode = pickOf(['cutfill', 'comma', 'space', 'addtail', 'tailcut']);
} else {
mode = pickOf(['cutfill', 'comma', 'space', 'suffix', 'tailcut']);
}
const txt = withEndPunct(rebuild(s, mode, material), c);
if (txt && txt !== s) { lastSrc = s; return { text: txt, src: s }; }
}
return null;
} catch (e) { return null; }
};
window.dreamFreeSave = function (txt) {
try {
const v = String(txt == null ? '' : txt);
if (!v || v.indexOf('data:') === 0 || v.indexOf('|||') >= 0) return false;
if (!window.ccAppendCards) return false;
let pubProb = 80;
try {
const c = window.replyCfg && window.replyCfg();
const n = c ? Number(c['mjf-pub']) : NaN;
if (c && c['mjf-pub'] != null && c['mjf-pub'] !== '' && Number.isFinite(n)) pubProb = Math.max(0, Math.min(100, n));
} catch (e) {}
const usePublic = Math.random() * 100 < pubProb;
return !!window.ccAppendCards('mjfree', '梦角自由造句', [v], usePublic ? 'public' : 'own');
} catch (e) { return false; }
};
window.dreamFreeSegment = segment;
window.dreamFreeRebuild = rebuild;
window.dreamFreePunctPool = endPunctPool;
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("dream-free.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("dream-free.js"); try { console.error("[JS] dream-free.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[dream-free.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/mood-followup-data.js ===== */
(function () { try {
window.MOOD_FOLLOWUP_DATA = {"mood":[{"group":"喜悦与正向","weight":30,"cards":[{"content":"开心","rarity":"normal"},{"content":"快乐","rarity":"normal"},{"content":"愉悦","rarity":"normal"},{"content":"高兴","rarity":"normal"},{"content":"满足","rarity":"normal"},{"content":"幸福","rarity":"normal"},{"content":"安心","rarity":"normal"},{"content":"放松","rarity":"normal"},{"content":"轻松","rarity":"normal"},{"content":"温暖","rarity":"normal"},{"content":"舒心","rarity":"normal"},{"content":"欣慰","rarity":"normal"},{"content":"愉快","rarity":"normal"},{"content":"期待","rarity":"normal"},{"content":"兴奋","rarity":"normal"},{"content":"惊喜","rarity":"normal"},{"content":"雀跃","rarity":"rare"},{"content":"满足感","rarity":"normal"},{"content":"充实","rarity":"normal"},{"content":"踏实","rarity":"normal"},{"content":"安心感","rarity":"normal"},{"content":"幸运","rarity":"normal"},{"content":"庆幸","rarity":"normal"},{"content":"感激","rarity":"normal"},{"content":"感动","rarity":"normal"},{"content":"欣喜","rarity":"normal"},{"content":"释然","rarity":"special"}]},{"group":"亲近与爱意","weight":20,"cards":[{"content":"喜欢","rarity":"normal"},{"content":"在意","rarity":"normal"},{"content":"珍惜","rarity":"normal"},{"content":"信任","rarity":"normal"},{"content":"依赖","rarity":"normal"},{"content":"亲近","rarity":"normal"},{"content":"眷恋","rarity":"rare"},{"content":"想念","rarity":"normal"},{"content":"思念","rarity":"normal"},{"content":"牵挂","rarity":"normal"},{"content":"心软","rarity":"normal"},{"content":"心疼","rarity":"normal"},{"content":"怜惜","rarity":"normal"},{"content":"宠溺","rarity":"rare"},{"content":"偏爱","rarity":"normal"},{"content":"包容","rarity":"normal"},{"content":"纵容","rarity":"rare"},{"content":"依恋","rarity":"normal"},{"content":"舍不得","rarity":"rare"},{"content":"想靠近","rarity":"normal"},{"content":"想陪伴","rarity":"normal"},{"content":"想照顾","rarity":"normal"},{"content":"想保护","rarity":"normal"},{"content":"想了解","rarity":"normal"},{"content":"想回应","rarity":"normal"}]},{"group":"悲伤与低落","weight":4,"cards":[{"content":"难过","rarity":"normal"},{"content":"伤心","rarity":"normal"},{"content":"失落","rarity":"normal"},{"content":"遗憾","rarity":"normal"},{"content":"孤单","rarity":"normal"},{"content":"孤独","rarity":"normal"},{"content":"寂寞","rarity":"normal"},{"content":"委屈","rarity":"normal"},{"content":"无奈","rarity":"normal"},{"content":"疲惫","rarity":"normal"},{"content":"疲倦","rarity":"normal"},{"content":"低落","rarity":"normal"},{"content":"沮丧","rarity":"normal"},{"content":"失望","rarity":"normal"},{"content":"心酸","rarity":"normal"},{"content":"苦涩","rarity":"normal"},{"content":"空虚","rarity":"normal"},{"content":"迷茫","rarity":"normal"},{"content":"迷失","rarity":"normal"},{"content":"沉重","rarity":"normal"},{"content":"压抑","rarity":"rare"},{"content":"痛苦","rarity":"normal"},{"content":"悲伤","rarity":"normal"},{"content":"哀伤","rarity":"normal"},{"content":"落寞","rarity":"normal"}]},{"group":"愤怒与不满","weight":1,"cards":[{"content":"生气","rarity":"normal"},{"content":"愤怒","rarity":"normal"},{"content":"恼火","rarity":"normal"},{"content":"烦躁","rarity":"normal"},{"content":"不耐烦","rarity":"normal"},{"content":"不满","rarity":"normal"},{"content":"厌烦","rarity":"normal"},{"content":"抗拒","rarity":"normal"},{"content":"排斥","rarity":"normal"},{"content":"恼怒","rarity":"normal"},{"content":"气恼","rarity":"normal"},{"content":"不甘","rarity":"normal"},{"content":"嫉妒","rarity":"normal"},{"content":"吃醋","rarity":"normal"},{"content":"愤懑","rarity":"rare"},{"content":"委屈","rarity":"normal"},{"content":"赌气","rarity":"rare"},{"content":"冷淡","rarity":"normal"},{"content":"疏离","rarity":"rare"}]},{"group":"不安与恐惧","weight":3,"cards":[{"content":"害怕","rarity":"normal"},{"content":"恐惧","rarity":"normal"},{"content":"担心","rarity":"normal"},{"content":"忧虑","rarity":"normal"},{"content":"焦虑","rarity":"normal"},{"content":"紧张","rarity":"normal"},{"content":"不安","rarity":"normal"},{"content":"慌张","rarity":"normal"},{"content":"慌乱","rarity":"normal"},{"content":"害怕失去","rarity":"normal"},{"content":"忐忑","rarity":"rare"},{"content":"不知所措","rarity":"normal"},{"content":"心慌","rarity":"normal"},{"content":"压力","rarity":"normal"},{"content":"担忧","rarity":"normal"},{"content":"敏感","rarity":"normal"}]},{"group":"害羞与社交情绪","weight":6,"cards":[{"content":"害羞","rarity":"normal"},{"content":"不好意思","rarity":"normal"},{"content":"脸红","rarity":"normal"},{"content":"羞涩","rarity":"normal"},{"content":"尴尬","rarity":"normal"},{"content":"拘谨","rarity":"normal"},{"content":"腼腆","rarity":"normal"},{"content":"害臊","rarity":"rare"},{"content":"紧张","rarity":"normal"},{"content":"小心翼翼","rarity":"normal"},{"content":"不自然","rarity":"normal"},{"content":"犹豫","rarity":"normal"},{"content":"迟疑","rarity":"normal"},{"content":"想说又停下","rarity":"normal"}]},{"group":"思考与复杂情绪","weight":10,"cards":[{"content":"疑惑","rarity":"normal"},{"content":"困惑","rarity":"normal"},{"content":"好奇","rarity":"normal"},{"content":"惊讶","rarity":"normal"},{"content":"意外","rarity":"normal"},{"content":"震惊","rarity":"normal"},{"content":"犹豫","rarity":"normal"},{"content":"纠结","rarity":"normal"},{"content":"矛盾","rarity":"normal"},{"content":"迟疑","rarity":"normal"},{"content":"怀疑","rarity":"normal"},{"content":"不确定","rarity":"normal"},{"content":"复杂","rarity":"normal"},{"content":"说不清","rarity":"normal"},{"content":"想不明白","rarity":"special"},{"content":"若有所思","rarity":"rare"},{"content":"沉思","rarity":"normal"},{"content":"认真","rarity":"normal"},{"content":"专注","rarity":"normal"}]},{"group":"自我情绪","weight":1,"cards":[{"content":"骄傲","rarity":"normal"},{"content":"自豪","rarity":"normal"},{"content":"自信","rarity":"normal"},{"content":"满足","rarity":"normal"},{"content":"羞愧","rarity":"normal"},{"content":"自责","rarity":"rare"},{"content":"后悔","rarity":"normal"},{"content":"内疚","rarity":"normal"},{"content":"不甘心","rarity":"rare"},{"content":"委屈自己","rarity":"special"},{"content":"怀疑自己","rarity":"normal"},{"content":"失落感","rarity":"special"},{"content":"无力","rarity":"special"},{"content":"疲惫感","rarity":"special"},{"content":"释怀","rarity":"rare"},{"content":"接受","rarity":"normal"},{"content":"放下","rarity":"normal"}]},{"group":"克制与隐藏","weight":8,"cards":[{"content":"平静","rarity":"normal"},{"content":"冷静","rarity":"normal"},{"content":"克制","rarity":"normal"},{"content":"忍耐","rarity":"normal"},{"content":"沉默","rarity":"normal"},{"content":"压下情绪","rarity":"normal"},{"content":"隐藏情绪","rarity":"normal"},{"content":"假装平静","rarity":"special"},{"content":"表面平静","rarity":"normal"},{"content":"心里在意","rarity":"normal"},{"content":"偷偷开心","rarity":"rare"},{"content":"偷偷难过","rarity":"rare"},{"content":"默默期待","rarity":"rare"},{"content":"默默守护","rarity":"rare"},{"content":"不愿表达","rarity":"normal"},{"content":"不知道怎么说","rarity":"special"}]},{"group":"中性与日常","weight":15,"cards":[{"content":"普通","rarity":"normal"},{"content":"平常","rarity":"normal"},{"content":"淡然","rarity":"normal"},{"content":"随意","rarity":"normal"},{"content":"自然","rarity":"normal"},{"content":"放空","rarity":"normal"},{"content":"发呆","rarity":"normal"},{"content":"安静","rarity":"normal"},{"content":"专注","rarity":"normal"},{"content":"认真","rarity":"normal"},{"content":"观察","rarity":"normal"},{"content":"等待","rarity":"normal"},{"content":"好奇","rarity":"normal"},{"content":"期待中","rarity":"normal"},{"content":"没有特别情绪","rarity":"normal"}]},{"group":"特殊表达情绪","weight":2,"cards":[{"content":"想被理解","rarity":"normal"},{"content":"想被看见","rarity":"normal"},{"content":"想确认","rarity":"normal"},{"content":"想解释","rarity":"normal"},{"content":"想安慰你","rarity":"normal"},{"content":"想陪着你","rarity":"normal"},{"content":"想靠近一点","rarity":"normal"},{"content":"舍不得离开","rarity":"special"},{"content":"放心了","rarity":"normal"},{"content":"安心下来","rarity":"normal"},{"content":"松了一口气","rarity":"special"},{"content":"忍不住开心","rarity":"rare"},{"content":"忍不住在意","rarity":"rare"},{"content":"藏着心事","rarity":"rare"},{"content":"有话想说","rarity":"rare"},{"content":"不知道怎么表达","rarity":"special"}]}],"followup":{"echo":["嗯","嗯嗯","对","是啊","对啊","是这样","这样啊","原来如此","原来是这样","我知道了","我明白了","我懂","确实","也是","没错","好像是","这样说也是","你说得对"],"confirm":["好","好的","明白","知道了","了解了","收到了","记住了","清楚了","原来如此","我知道了","我了解了","行","可以","好吧","嗯，好"],"keep":["然后呢","后来呢","继续说","你继续","还有呢","还有吗","再说说","说下去","接着说","我听着","后面呢","再后来呢","之后呢"],"probe":["为什么？","怎么说？","怎么了？","怎么回事？","是吗？","真的？","这样吗？","具体呢？","哪方面？","什么情况？","什么时候？","然后发生了什么？"],"bridge":["其实","不过","但是","所以","那么","这样的话","既然这样","说起来","对了","另外","还有","至于这个","换句话说","也就是说","后来"],"shift":["不过","但是","可是","只是","话说回来","仔细想想","换个角度看","另一方面","倒也是","这么说的话"],"tone":["嗯……","这个嘛……","怎么说呢……","我想想","让我想想","等一下","仔细想想","好像确实","大概吧","可能吧"],"close":["那就这样吧","先这样","先说到这里","暂时这样","之后再聊","这个之后再说","那继续吧","好，那先这样","差不多就是这样"]},"heart":[{"group":"陪伴与守护","emoji":"🤍","cards":[{"content":"陪伴","level":2,"rarity":"normal"},{"content":"陪着你","level":1,"rarity":"normal"},{"content":"我在这里","level":1,"rarity":"normal"},{"content":"安静陪你","level":1,"rarity":"normal"},{"content":"想和你一起","level":1,"rarity":"normal"},{"content":"不用一个人","level":1,"rarity":"normal"},{"content":"待在你身边","level":1,"rarity":"normal"},{"content":"不会离开","level":2,"rarity":"rare"},{"content":"想陪你走下去","level":3,"rarity":"special"},{"content":"想和你待一会","level":1,"rarity":"rare"}]},{"group":"分享与交流","emoji":"💬","cards":[{"content":"分享","level":1,"rarity":"normal"},{"content":"想告诉你","level":1,"rarity":"normal"},{"content":"想和你聊聊","level":1,"rarity":"normal"},{"content":"想让你知道","level":1,"rarity":"normal"},{"content":"想听你的想法","level":1,"rarity":"normal"},{"content":"想看看你的反应","level":1,"rarity":"normal"},{"content":"想把这个分享给你","level":2,"rarity":"rare"},{"content":"想和你交换想法","level":2,"rarity":"rare"}]},{"group":"关心与照顾","emoji":"🌱","cards":[{"content":"关心","level":1,"rarity":"normal"},{"content":"想照顾你","level":2,"rarity":"rare"},{"content":"希望你好好的","level":2,"rarity":"rare"},{"content":"记得休息","level":1,"rarity":"normal"},{"content":"不要太累","level":1,"rarity":"normal"},{"content":"想确认你没事","level":2,"rarity":"rare"},{"content":"希望你开心","level":1,"rarity":"normal"},{"content":"想让你轻松一点","level":1,"rarity":"normal"}]},{"group":"思念与靠近","emoji":"🌙","cards":[{"content":"想念","level":2,"rarity":"rare"},{"content":"想到你","level":1,"rarity":"normal"},{"content":"想靠近一点","level":2,"rarity":"rare"},{"content":"想见你","level":2,"rarity":"rare"},{"content":"想和你在一起","level":2,"rarity":"rare"},{"content":"想听你说话","level":1,"rarity":"normal"},{"content":"想知道你在做什么","level":1,"rarity":"normal"},{"content":"舍不得离开","level":3,"rarity":"special"}]},{"group":"理解与回应","emoji":"🔔","cards":[{"content":"回应","level":1,"rarity":"normal"},{"content":"我听到了","level":1,"rarity":"normal"},{"content":"我明白","level":2,"rarity":"rare"},{"content":"我知道","level":1,"rarity":"normal"},{"content":"我记住了","level":2,"rarity":"rare"},{"content":"我理解","level":2,"rarity":"rare"},{"content":"收到你的话","level":1,"rarity":"normal"},{"content":"想回应你","level":2,"rarity":"rare"}]},{"group":"鼓励与支持","emoji":"✨","cards":[{"content":"支持","level":1,"rarity":"normal"},{"content":"相信你","level":2,"rarity":"rare"},{"content":"陪你努力","level":2,"rarity":"rare"},{"content":"为你加油","level":1,"rarity":"normal"},{"content":"认可你","level":1,"rarity":"normal"},{"content":"为你感到骄傲","level":3,"rarity":"special"},{"content":"希望你坚持","level":1,"rarity":"normal"},{"content":"我支持你的选择","level":2,"rarity":"rare"}]},{"group":"邀请与互动","emoji":"🎁","cards":[{"content":"邀请","level":1,"rarity":"normal"},{"content":"想和你一起","level":2,"rarity":"rare"},{"content":"想听你说","level":1,"rarity":"normal"},{"content":"想和你讨论","level":1,"rarity":"normal"},{"content":"等你加入","level":2,"rarity":"rare"},{"content":"想一起分享","level":1,"rarity":"normal"},{"content":"想和你做同一件事","level":2,"rarity":"rare"}]},{"group":"记录与珍惜","emoji":"📖","cards":[{"content":"记录","level":1,"rarity":"normal"},{"content":"想记住","level":1,"rarity":"normal"},{"content":"保存这一刻","level":1,"rarity":"normal"},{"content":"珍惜现在","level":1,"rarity":"normal"},{"content":"留下回忆","level":1,"rarity":"normal"},{"content":"这个瞬间很重要","level":2,"rarity":"rare"},{"content":"想收藏这份感觉","level":2,"rarity":"rare"}]},{"group":"特殊表达","emoji":"🌟","cards":[{"content":"想被理解","level":1,"rarity":"normal"},{"content":"想被看见","level":1,"rarity":"normal"},{"content":"有话想说","level":1,"rarity":"normal"},{"content":"不知道怎么表达","level":1,"rarity":"normal"},{"content":"藏着一点心事","level":2,"rarity":"rare"},{"content":"想确认你的心意","level":2,"rarity":"rare"},{"content":"舍不得表达","level":2,"rarity":"rare"}]}],"intent":[{"group":"回应","emoji":"🤍","weight":25,"cards":[{"content":"回应你","rarity":"normal"},{"content":"听到了","rarity":"normal"},{"content":"收到","rarity":"normal"},{"content":"我在听","rarity":"normal"},{"content":"想回答你","rarity":"rare"},{"content":"认真听你说","rarity":"rare"},{"content":"想回应你","rarity":"rare"}]},{"group":"分享","emoji":"💬","weight":20,"cards":[{"content":"想分享","rarity":"normal"},{"content":"想告诉你","rarity":"normal"},{"content":"想聊聊","rarity":"normal"},{"content":"有事情想说","rarity":"rare"},{"content":"想让你知道","rarity":"rare"},{"content":"想和你说说","rarity":"rare"}]},{"group":"倾听","emoji":"👂","weight":15,"cards":[{"content":"想听你说","rarity":"normal"},{"content":"等待你的回应","rarity":"rare"},{"content":"想知道你的想法","rarity":"rare"},{"content":"想听听你的意见","rarity":"rare"},{"content":"想看看你的反应","rarity":"rare"}]},{"group":"靠近","emoji":"🌙","weight":15,"cards":[{"content":"想靠近","rarity":"normal"},{"content":"想陪着你","rarity":"normal"},{"content":"想和你待一会","rarity":"rare"},{"content":"想一起聊聊","rarity":"rare"},{"content":"想留在这里","rarity":"rare"}]},{"group":"了解","emoji":"🔍","weight":10,"cards":[{"content":"想问问你","rarity":"normal"},{"content":"想了解","rarity":"normal"},{"content":"有点好奇","rarity":"rare"},{"content":"想知道更多","rarity":"rare"},{"content":"想认识你","rarity":"rare"}]},{"group":"安慰","emoji":"🌱","weight":8,"cards":[{"content":"想安慰你","rarity":"normal"},{"content":"想陪陪你","rarity":"normal"},{"content":"希望你好一点","rarity":"rare"},{"content":"想让你安心","rarity":"rare"},{"content":"想照顾你","rarity":"rare"}]},{"group":"表达","emoji":"🌟","weight":5,"cards":[{"content":"想表达","rarity":"normal"},{"content":"有话想说","rarity":"normal"},{"content":"想让你懂","rarity":"rare"},{"content":"希望你理解","rarity":"rare"},{"content":"想告诉你一些事","rarity":"rare"}]},{"group":"整理","emoji":"🌫","weight":2,"cards":[{"content":"正在想","rarity":"normal"},{"content":"想一想","rarity":"normal"},{"content":"不知道怎么说","rarity":"rare"},{"content":"慢慢整理","rarity":"rare"},{"content":"还在思考","rarity":"rare"}]}],"emotionToHeart":{"喜悦与正向":[["分享与交流",35],["陪伴与守护",25],["邀请与互动",20],["记录与珍惜",15],["思念与靠近",5]],"亲近与爱意":[["思念与靠近",35],["陪伴与守护",30],["记录与珍惜",15],["理解与回应",10],["特殊表达",10]],"悲伤与低落":[["陪伴与守护",40],["关心与照顾",30],["理解与回应",20],["特殊表达",10]],"不安与恐惧":[["陪伴与守护",40],["关心与照顾",30],["理解与回应",20],["特殊表达",10]],"害羞与社交情绪":[["思念与靠近",35],["理解与回应",30],["邀请与互动",20],["分享与交流",15]],"思考与复杂情绪":[["理解与回应",40],["记录与珍惜",25],["陪伴与守护",20],["特殊表达",15]],"克制与隐藏":[["特殊表达",35],["思念与靠近",30],["陪伴与守护",25],["理解与回应",10]],"中性与日常":[["分享与交流",35],["陪伴与守护",25],["记录与珍惜",20],["邀请与互动",20]],"愤怒与不满":[["陪伴与守护",30],["理解与回应",30],["关心与照顾",20],["特殊表达",20]],"自我情绪":[["理解与回应",30],["记录与珍惜",30],["陪伴与守护",20],["特殊表达",20]],"特殊表达情绪":[["特殊表达",50],["理解与回应",30],["陪伴与守护",20]]},"heartToIntent":{"陪伴与守护":[["靠近",40],["回应",30],["倾听",20],["安慰",10]],"分享与交流":[["分享",50],["回应",25],["倾听",15],["了解",10]],"关心与照顾":[["安慰",40],["靠近",30],["回应",20],["倾听",10]],"思念与靠近":[["靠近",50],["表达",25],["回应",15],["倾听",10]],"理解与回应":[["回应",50],["倾听",25],["了解",15],["靠近",10]],"鼓励与支持":[["安慰",35],["表达",30],["靠近",20],["回应",15]],"邀请与互动":[["分享",40],["了解",30],["倾听",20],["靠近",10]],"记录与珍惜":[["表达",40],["靠近",30],["回应",20],["分享",10]],"特殊表达":[["表达",40],["整理",25],["回应",20],["靠近",15]]},"specialHeart":[{"group":"珍惜","emoji":"🌟","cards":[{"content":"想记住这个瞬间","level":3},{"content":"这个时刻很特别","level":3},{"content":"想保存这份感觉","level":3},{"content":"不想忘记","level":3}]},{"group":"连接","emoji":"🔗","cards":[{"content":"想一直保持联系","level":3},{"content":"想继续陪你交流","level":3},{"content":"想知道你的消息","level":3},{"content":"想和你一直说话","level":3}]},{"group":"信任","emoji":"🤍","cards":[{"content":"愿意告诉你","level":3},{"content":"相信你","level":3},{"content":"可以放心交给你","level":3},{"content":"接受你的样子","level":3}]},{"group":"默契","emoji":"🌌","cards":[{"content":"你懂我的","level":3},{"content":"不用说太多","level":3},{"content":"我们之间有默契","level":3},{"content":"这个感觉只有你懂","level":3}]}],"generalHeartPool":[["陪伴与守护",25],["分享与交流",20],["关心与照顾",15],["思念与靠近",12],["理解与回应",10],["鼓励与支持",8],["邀请与互动",5],["记录与珍惜",3],["特殊表达",2]],"weights":{"rarity":{"normal":80,"rare":15,"special":5},"heartLevel":{"normal":{"1":80,"2":18,"3":2},"special":{"1":30,"2":50,"3":20}},"moodStreak":{"0":70,"1":60,"2":45,"3":30,"4":20}}};
if (window.__mochiLoaded) window.__mochiLoaded.push("mood-followup-data.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("mood-followup-data.js"); try { console.error("[JS] mood-followup-data.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[mood-followup-data.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/mood-reply-cards.js ===== */
(function () { try {
(function () {
const uid = window.activePrefix();
const ls = window.activeStore();
const DATA = (window.MOOD_FOLLOWUP_DATA) || {};
const W = DATA.weights || {};
let emotionStreak = 0;
let emotionLastTs = 0;       // 上次情绪卡触发时间（v3.6.x：聊天间隔较长时重置 streak）
let heartHistory = [];       // 最近触发的具体心意卡
let specialLastTime = 0;     // 特殊心意上次触发时间（24h 冷却）
function hit(p) { return Math.random() * 100 < p; }
function pick(arr) { return arr.length ? arr[Math.floor(Math.random() * arr.length)] : null; }
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2000);
}
function toastCard(txt, off) {
const s = String(txt == null ? '' : txt);
toast((off ? '已关闭：' : '已开启：') + (s.length > 18 ? s.slice(0, 18) + '…' : s));
}
function weightedPick(items) {
const total = items.reduce((a, it) => a + Math.max(0, it[1]), 0);
if (total <= 0) return items.length ? items[0] : null;
let roll = Math.random() * total;
for (const it of items) {
roll -= Math.max(0, it[1]);
if (roll < 0) return it[0];
}
return items[items.length - 1] ? items[items.length - 1][0] : null;
}
const MC_PROB_DEF = { mood: 70, heart: 40, intent: 40 };
function mcProb(type) {
const d = MC_PROB_DEF[type] !== undefined ? MC_PROB_DEF[type] : 100;
try {
const v = ls.get('mc-prob-' + type);
if (v === null || v === undefined || v === '') return d;
const n = Number(v);
return isNaN(n) ? d : Math.max(0, Math.min(100, n));
} catch (e) { return d; }
}
const RCARD_PROB_DEF = 30; // 原 getReplyCard 写死的 30%（与默认字卡 defaultCommonOverallProb 同档）
function rcardProb() {
try {
const v = ls.get('rcard-prob');
if (v === null || v === undefined || v === '') return RCARD_PROB_DEF;
const n = Number(v);
return isNaN(n) ? RCARD_PROB_DEF : Math.max(0, Math.min(100, n));
} catch (e) { return RCARD_PROB_DEF; }
}
function bindProbStepper(boxId, valId, read, write, label) {
const box = document.getElementById(boxId);
const valEl = document.getElementById(valId);
if (!box || !valEl) return null;
const stepBy = function (delta) {
const cur = parseInt(valEl.value, 10);
const nv = Math.max(0, Math.min(100, (isNaN(cur) ? read() : cur) + delta));
valEl.value = String(nv);
try { write(nv); } catch (e) {}
toast(label + '：' + nv + '%');
};
const mn = box.querySelector('.stp-min');
const mx = box.querySelector('.stp-max');
if (mn) mn.addEventListener('click', function () { stepBy(-5); });
if (mx) mx.addEventListener('click', function () { stepBy(5); });
return { box: box, valEl: valEl, refresh: function () { valEl.value = String(read()); } };
}
let syncCardProbUI = function () {};
function addProbUISync(fn) {
const prev = syncCardProbUI;
syncCardProbUI = function () { try { prev(); } catch (e) {} try { fn(); } catch (e) {} };
}
function enabled(k) {
const v = ls.get('mh-' + k);
return v === null ? true : v === '1';
}
function setEnabled(k, v) { ls.set('mh-' + k, v ? '1' : '0'); }
window.moodSystemState = { enabled, setEnabled };
function isCardOff(k, c) { return ls.get(k + ':' + c) === '1'; }
function setCardOff(k, c, off) { ls.set(k + ':' + c, off ? '1' : '0'); }
const PG_ID_MC = { mood: 'mc:mood', heart: 'mc:heart', intent: 'mc:intent' };
let pgIdx = null;   // 内容 -> [分组名,…]：预设数据静态，索引只建一次
function pgGroupsOf(type, content) {
if (!pgIdx) {
pgIdx = {};
['mood', 'heart', 'intent'].forEach(function (k) {
const list = k === 'heart' ? (DATA.heart || []).concat(DATA.specialHeart || [])
: k === 'intent' ? (DATA.intent || []) : (DATA.mood || []);
list.forEach(function (g) {
(g.cards || []).forEach(function (c) {
const id = PG_ID_MC[k] + '\u0000' + c.content;
if (!pgIdx[id]) pgIdx[id] = [];
if (pgIdx[id].indexOf(g.group) < 0) pgIdx[id].push(g.group);
});
});
});
}
return pgIdx[PG_ID_MC[type] + '\u0000' + content] || null;
}
function pgOff(type, content) {
const pg = window.presetGroup;
if (!pg) return false;
const gs = pgGroupsOf(type, content);
if (!gs) return false;
for (let i = 0; i < gs.length; i++) { if (pg.isOff(PG_ID_MC[type], gs[i])) return true; }
return false;
}
function rcOff(cat, t) { return isCardOff('rc-off-' + cat, t) || !!(window.presetGroup && window.presetGroup.isOff('rc', cat)); }
const OFF_KEY = { mood: 'mc-off-mood', heart: 'mc-off-heart', intent: 'mc-off-intent' };
function hasMoodCard(c) {
for (const g of (DATA.mood || [])) {
for (const card of g.cards) if (card.content === c) return true;
}
return false;
}
function typeOff(type, content) {
if (pgOff(type, content)) return true;   // #1315：分组闸先判——单卡「重新打开」也不许越过整组停用
const own = ls.get(OFF_KEY[type] + ':' + content);
if (own !== null && own !== '') return own === '1';
if (type !== 'mood' && !hasMoodCard(content) && ls.get('mc-off-mood:' + content) === '1') return true;
return false;
}
function setTypeOff(type, content, off) {
ls.set(OFF_KEY[type] + ':' + content, off ? '1' : '0');
}
window.moodCardOffState = typeOff;
window.getMoodCard = function () {
if (!enabled('mood')) return null;
if (emotionLastTs && Date.now() - emotionLastTs > 10 * 60000) emotionStreak = 0;
const _mBase = (window.dcpEff ? window.dcpEff(mcProb('mood')) : mcProb('mood')); // #518 套总档
const streakMap = W.moodStreak || { 0: 70, 1: 60, 2: 45, 3: 30, 4: 20 };
const _lvl = emotionStreak >= 4 ? '4' : String(emotionStreak);
const _ref = streakMap['0'] !== undefined ? streakMap['0'] : 70;
const _ratio = (_ref > 0 && streakMap[_lvl] !== undefined) ? (streakMap[_lvl] / _ref) : 1;
let prob = Math.max(0, Math.min(100, _mBase * _ratio));
if (Math.random() * 100 > prob) return null;
const groups = (DATA.mood || [])
.filter(g => !(window.presetGroup && window.presetGroup.isOff(PG_ID_MC.mood, g.group)))   // #1315 整组停用：组直接不进候选
.map(g => ({ ...g, cards: g.cards.filter(c => !isCardOff('mc-off-mood', c.content)) }))
.filter(g => g.cards && g.cards.length);
let moodGroups = groups;
try {
const ps = window.periodStatus && window.periodStatus();
if (ps && ps.inPeriod) {
const downGroups = { '悲伤与低落': 1, '愤怒与不满': 1, '不安与恐惧': 1, '克制与隐藏': 1 };
const upGroups = { '喜悦与正向': 1, '亲近与爱意': 1 };
moodGroups = groups.map(g => {
let w = g.weight || 1;
if (downGroups[g.group]) w *= 3;
else if (upGroups[g.group]) w *= 0.6;
return { ...g, weight: w };
});
}
} catch (e) {}
const g = weightedPick(moodGroups.map(x => [x, x.weight || 1]));
if (!g) return null;
const cards = g.cards;
const rarity = weightedPick(Object.keys(W.rarity || { normal: 80, rare: 15, special: 5 }).map(k => [k, W.rarity[k]]));
let pool = cards.filter(c => c.rarity === rarity);
if (!pool.length) pool = cards;
const card = pick(pool);
if (!card) return null;
emotionStreak++;
emotionLastTs = Date.now();
return { content: card.content, group: g.group, rarity: card.rarity };
};
window.getHeartCard = function (moodCard) {
if (!enabled('heart')) return null;
if (Math.random() * 100 > (window.dcpEff ? window.dcpEff(mcProb('heart')) : mcProb('heart'))) return null; // #518 套总档
const chatCount = Number(ls.get('chat-count') || 0);
if (chatCount >= 20 && (Date.now() - specialLastTime) > 86400000 && Math.random() * 100 < 5) {
specialLastTime = Date.now();
const specials = [];
(DATA.specialHeart || []).forEach(g => g.cards.forEach(c => {
if (typeOff('heart', c.content)) return;
specials.push({ content: c.content, group: g.group, emoji: g.emoji, level: c.level, isSpecial: true });
}));
if (specials.length) {
const recent5 = heartHistory.slice(-5).map(h => h.content);
let pool = specials.filter(c => recent5.indexOf(c.content) === -1);
if (!pool.length) pool = specials;
const picked = pick(pool);
if (picked) { heartHistory.push(picked); return picked; }
}
}
let pool = null;
if (moodCard && moodCard.group && DATA.emotionToHeart && DATA.emotionToHeart[moodCard.group]) {
pool = DATA.emotionToHeart[moodCard.group];
}
if (!pool) pool = DATA.generalHeartPool || [];
const recent3 = heartHistory.slice(-3).map(h => h.group);
const adj = pool.map(p => [p[0], recent3.indexOf(p[0]) >= 0 ? (p[1] || 1) * 0.5 : (p[1] || 1)]);
const selGroup = weightedPick(adj);
if (!selGroup) return null;
const grp = (DATA.heart || []).find(g => g.group === selGroup);
if (!grp || !grp.cards.length) return null;
let cards = grp.cards.filter(c => !typeOff('heart', c.content));
if (!cards.length) return null;
const recent5 = heartHistory.slice(-5).map(h => h.content);
let cooled = cards.filter(c => recent5.indexOf(c.content) === -1);
if (!cooled.length) cooled = cards;
const rarity = weightedPick(Object.keys(W.rarity || { normal: 80, rare: 15, special: 5 }).map(k => [k, W.rarity[k]]));
let rpool = cooled.filter(c => c.rarity === rarity);
if (!rpool.length) rpool = cooled;
const lw = (W.heartLevel && W.heartLevel[rarity]) || (W.heartLevel && W.heartLevel.normal) || { '1': 80, '2': 18, '3': 2 };
const lwItems = rpool.map(c => [c, lw[String(c.level || 1)] !== undefined ? lw[String(c.level || 1)] : lw['1']]);
const picked = weightedPick(lwItems);
if (!picked) return null;
heartHistory.push({ content: picked.content, group: grp.group });
if (heartHistory.length > 10) heartHistory = heartHistory.slice(-10);
return { content: picked.content, group: grp.group, emoji: grp.emoji, level: picked.level, rarity: picked.rarity };
};
window.getIntentCard = function (heartCard) {
if (!enabled('intent')) return null;
if (Math.random() * 100 > (window.dcpEff ? window.dcpEff(mcProb('intent')) : mcProb('intent'))) return null; // #518 套总档
let pool = null;
if (heartCard && heartCard.group && DATA.heartToIntent && DATA.heartToIntent[heartCard.group]) {
pool = DATA.heartToIntent[heartCard.group];
}
if (!pool) pool = (DATA.intent || []).map(g => [g.group, g.weight || 1]);
const selGroup = weightedPick(pool.map(p => [p[0], p[1]]));
if (!selGroup) return null;
const grp = (DATA.intent || []).find(g => g.group === selGroup);
if (!grp || !grp.cards.length) return null;
const cards = grp.cards.filter(c => !typeOff('intent', c.content));
if (!cards.length) return null;
const rarity = weightedPick(Object.keys(W.rarity || { normal: 80, rare: 15, special: 5 }).map(k => [k, W.rarity[k]]));
let pool2 = cards.filter(c => c.rarity === rarity);
if (!pool2.length) pool2 = cards;
const picked = pick(pool2);
if (!picked) return null;
return { content: picked.content, group: grp.group, emoji: grp.emoji, rarity: picked.rarity };
};
window.triggerEmotionChain = function () {
if (!enabled('mood')) return null;
const out = [];
const mood = window.getMoodCard();
if (mood) out.push({ type: 'mood', content: mood.content, meta: mood });
const heart = window.getHeartCard(mood || null);
if (heart) out.push({ type: 'heart', content: heart.content, meta: heart });
const intent = window.getIntentCard(heart || null);
if (intent) out.push({ type: 'intent', content: intent.content, meta: intent });
return out.length ? out : null;
};
window.addChatCount = function () {
ls.set('chat-count', String((Number(ls.get('chat-count') || 0)) + 1));
};
window.resetEmotionStreak = function () { emotionStreak = 0; };
const rcList = document.getElementById('rc-list');
if (rcList) rcList.classList.add('preset-list'); // #1315 分组开关样式锚（与 #926 那四个列表同一份 .preset-list 规则）
const rcEnabled = document.getElementById('rc-enabled');
if (rcList && rcEnabled) {
rcEnabled.checked = (ls.get('rc-enabled') === null) ? true : ls.get('rc-enabled') === '1';
rcEnabled.addEventListener('change', () => ls.set('rc-enabled', rcEnabled.checked ? '1' : '0'));
const rcProbUI = bindProbStepper('rcard-prob', 'rcard-prob-val', rcardProb,
function (v) { ls.set('rcard-prob', String(v)); }, '回应字卡使用概率');
const cfProbUI = bindProbStepper('cf-prob', 'cf-prob-val', function () {
const c = (window.replyCfg && window.replyCfg()) || {};
const n = Number(c['cf-prob']);
return isFinite(n) ? n : 20;
}, function (v) { if (window.saveReplyCfg) window.saveReplyCfg('cf-prob', v); }, '连接词追加概率');
addProbUISync(function () {
if (rcProbUI) rcProbUI.refresh();
if (cfProbUI) cfProbUI.refresh();
});
const CATS = [
['echo', '接话'], ['confirm', '确认'], ['keep', '继续'], ['probe', '轻追问'],
['bridge', '连接'], ['shift', '转折'], ['tone', '停顿'], ['close', '收束']
];
let rcGroup = '';
let rcQ = '';
function renderRCBar() {
const bar = document.getElementById('rc-groups-bar');
if (!bar) return;
bar.innerHTML = '';
const chips = [['', '全部']].concat(CATS.map(c => [c[0], c[1]]));
chips.forEach(([val, label]) => {
const cEl = document.createElement('span');
cEl.className = 'cc-g-chip' + (rcGroup === val ? ' sel' : '');
cEl.textContent = label;
cEl.addEventListener('click', () => { rcGroup = val; renderRCBar(); renderReply(); });
bar.appendChild(cEl);
});
}
function renderReply() {
const followup = DATA.followup || {};
rcList.innerHTML = '';
const cats = rcGroup ? CATS.filter(c => c[0] === rcGroup) : CATS;
cats.forEach(([key, name]) => {
let arr = followup[key] || [];
if (rcQ) arr = arr.filter(t => t.indexOf(rcQ) >= 0);
if (rcQ && !arr.length) return;
const h = document.createElement('div');
const rcGOff = !!(window.presetGroup && window.presetGroup.isOff('rc', key));
h.className = 'cc-group-header' + (rcGOff ? ' off' : '');
h.innerHTML = window.presetGroup
? window.presetGroup.headerHTML('rc', key, name, arr.length)
: '<span class="ccg-name">' + name + '</span><span class="ccg-count">' + arr.length + '</span>';
rcList.appendChild(h);
if (window.presetGroup) window.presetGroup.bind(h, 'rc', key, function (nowOff) {
renderReply();
toast(nowOff ? '已停用分组：' + name + '（本组 ' + arr.length + ' 张字卡不再使用）' : '已启用分组：' + name);
});
arr.forEach(t => {
const off = rcOff(key, t);
const d = document.createElement('div');
d.className = 'cc-item glass' + (off ? ' off' : '');
d.innerHTML = '<div class="cc-txt"><div class="t">' + t + ' <span class="tc-known">系统</span></div></div>' +
'<label class="toggle ccard-toggle"><input type="checkbox"' + (off ? '' : ' checked') + '><span class="tk"></span></label>';
rcList.appendChild(d);
d.querySelector('input').addEventListener('change', () => {
const nowOff = !d.querySelector('input').checked;
setCardOff('rc-off-' + key, t, nowOff);
d.classList.toggle('off', nowOff);
toastCard(t, nowOff);
});
});
});
}
renderRCBar();
renderReply();
const rcSearchInput = document.getElementById('rc-search-input');
if (rcSearchInput) {
rcSearchInput.addEventListener('input', () => {
rcQ = rcSearchInput.value.trim();
renderReply();
});
rcSearchInput.addEventListener('keydown', (e) => {
if (e.key === 'Escape') { rcSearchInput.value = ''; rcQ = ''; renderReply(); rcSearchInput.blur(); }
});
}
const li = document.getElementById('li-reply-cards');
if (li) {
li.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const page = document.getElementById('page-reply-cards');
if (page) page.hidden = false;
});
}
const back = document.getElementById('rc-back');
if (back) {
back.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-chatcard');
if (home) home.hidden = false;
});
}
}
const mcList = document.getElementById('mc-list');
if (mcList) mcList.classList.add('preset-list'); // #1315 分组开关样式锚（与 #926 那四个列表同一份 .preset-list 规则）
const mcEnabled = document.getElementById('mc-enabled');
if (mcList && mcEnabled) {
mcEnabled.checked = (ls.get('mc-enabled') === null) ? true : ls.get('mc-enabled') === '1';
mcEnabled.addEventListener('change', () => {
ls.set('mc-enabled', mcEnabled.checked ? '1' : '0');
setEnabled('mood', mcEnabled.checked);
setEnabled('heart', mcEnabled.checked);
setEnabled('intent', mcEnabled.checked);
});
const mcProbUI = {};
[['mood', '情绪字卡概率'], ['heart', '心意字卡概率'], ['intent', '交流意图字卡概率']].forEach(function (p) {
mcProbUI[p[0]] = bindProbStepper('mc-prob-' + p[0], 'mc-prob-' + p[0] + '-val',
function () { return mcProb(p[0]); },
function (v) { ls.set('mc-prob-' + p[0], String(v)); }, p[1]);
});
addProbUISync(function () {
Object.keys(mcProbUI).forEach(function (k) { if (mcProbUI[k]) mcProbUI[k].refresh(); });
});
const MC_TYPES = [
{ key: 'mood', name: '情绪' },
{ key: 'heart', name: '心意' },
{ key: 'intent', name: '交流意图' },
];
let mcType = 'mood';
let mcGroup = '';
let mcQ = '';
function typeGroups(key) {
if (key === 'heart') {
return (DATA.heart || []).map(g => ({ ...g, type: 'heart' }))
.concat((DATA.specialHeart || []).map(g => ({ ...g, type: 'heart', special: true })));
}
if (key === 'intent') return (DATA.intent || []).map(g => ({ ...g, type: 'intent' }));
return (DATA.mood || []).map(g => ({ ...g, type: 'mood' }));
}
function renderTypeBar() {
const bar = document.getElementById('mc-type-bar');
if (!bar) return;
bar.innerHTML = '';
MC_TYPES.forEach(t => {
const cEl = document.createElement('span');
cEl.className = 'cc-g-chip' + (mcType === t.key ? ' sel' : '');
cEl.textContent = t.name;
cEl.addEventListener('click', () => { mcType = t.key; mcGroup = ''; renderTypeBar(); renderMCBar(); renderMood(); });
bar.appendChild(cEl);
});
const title = document.getElementById('mc-group-title');
if (title) title.textContent = (MC_TYPES.find(t => t.key === mcType) || MC_TYPES[0]).name + '分组';
const si = document.getElementById('mc-search-input');
if (si) si.placeholder = '搜索' + (MC_TYPES.find(t => t.key === mcType) || MC_TYPES[0]).name + '字卡';
}
function renderMCBar() {
const bar = document.getElementById('mc-groups-bar');
if (!bar) return;
bar.innerHTML = '';
const groups = typeGroups(mcType);
const chips = [['', '全部']].concat(groups.map(g => [g.group, g.group]));
chips.forEach(([val, label]) => {
const cEl = document.createElement('span');
cEl.className = 'cc-g-chip' + (mcGroup === val ? ' sel' : '');
cEl.textContent = label;
cEl.addEventListener('click', () => { mcGroup = val; renderMCBar(); renderMood(); });
bar.appendChild(cEl);
});
}
function renderMood() {
const groups = typeGroups(mcType);
let shown = mcGroup ? groups.filter(g => g.group === mcGroup) : groups;
if (mcQ) {
shown = shown.map(g => ({ ...g, cards: g.cards.filter(c => c.content.indexOf(mcQ) >= 0) })).filter(g => g.cards.length || g.group.indexOf(mcQ) >= 0);
}
mcList.innerHTML = '';
if (!shown.length) { mcList.innerHTML = '<div class="cc-empty">暂无字卡</div>'; return; }
shown.forEach(g => {
const h = document.createElement('div');
const mcId = PG_ID_MC[g.type || mcType] || 'mc:mood';
const mcGOff = !!(window.presetGroup && window.presetGroup.isOff(mcId, g.group));
h.className = 'cc-group-header' + (mcGOff ? ' off' : '');
h.innerHTML = window.presetGroup
? window.presetGroup.headerHTML(mcId, g.group, g.group, g.cards.length,
(g.weight ? '<span class="ccg-count" style="background:rgba(0,0,0,.03)">权重 ' + g.weight + '</span>' : '') +
(g.special ? '<span class="ccg-count" style="background:rgba(0,0,0,.03)">特殊</span>' : ''))
: '<span class="ccg-name">' + g.group + '</span><span class="ccg-count">' + g.cards.length + '</span>' +
(g.weight ? '<span class="ccg-count" style="background:rgba(0,0,0,.03)">权重 ' + g.weight + '</span>' : '') +
(g.special ? '<span class="ccg-count" style="background:rgba(0,0,0,.03)">特殊</span>' : '');
mcList.appendChild(h);
if (window.presetGroup) window.presetGroup.bind(h, mcId, g.group, function (nowOff) {
renderMood();
toast(nowOff ? '已停用分组：' + g.group + '（本组 ' + g.cards.length + ' 张字卡不再使用）' : '已启用分组：' + g.group);
});
g.cards.forEach(c => {
const off = typeOff(g.type || mcType, c.content);
const d = document.createElement('div');
d.className = 'cc-item glass' + (off ? ' off' : '');
d.innerHTML = '<div class="cc-txt"><div class="t">' + c.content + ' <span class="tc-known">系统</span></div></div>' +
'<span class="cc-type">' + (c.rarity === 'rare' ? '稀有' : c.rarity === 'special' ? '特殊' : '普通') + '</span>' +
'<label class="toggle ccard-toggle"><input type="checkbox"' + (off ? '' : ' checked') + '><span class="tk"></span></label>';
mcList.appendChild(d);
d.querySelector('input').addEventListener('change', () => {
const nowOff = !d.querySelector('input').checked;
setTypeOff(g.type || mcType, c.content, nowOff);
d.classList.toggle('off', nowOff);
toastCard(c.content, nowOff);
});
});
});
}
renderTypeBar();
renderMCBar();
renderMood();
const mcSearchInput = document.getElementById('mc-search-input');
if (mcSearchInput) {
mcSearchInput.addEventListener('input', () => {
mcQ = mcSearchInput.value.trim();
renderMood();
});
mcSearchInput.addEventListener('keydown', (e) => {
if (e.key === 'Escape') { mcSearchInput.value = ''; mcQ = ''; renderMood(); mcSearchInput.blur(); }
});
}
const li = document.getElementById('li-mood-cards');
if (li) {
li.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const page = document.getElementById('page-mood-cards');
if (page) page.hidden = false;
});
}
const back = document.getElementById('mc-back');
if (back) {
back.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-chatcard');
if (home) home.hidden = false;
});
}
}
window.getReplyCard = function () {
if (ls.get('rc-enabled') !== null && ls.get('rc-enabled') !== '1') return '';
if (Math.random() * 100 >= (window.dcpEff ? window.dcpEff(rcardProb()) : rcardProb())) return ''; // #518 套总档
const followup = DATA.followup || {};
const cats = Object.keys(followup).filter(k => followup[k] && followup[k].some(t => !rcOff(k, t)));
if (!cats.length) return '';
const cat = cats[Math.floor(Math.random() * cats.length)];
const pool = followup[cat].filter(t => !rcOff(cat, t));
return pool[Math.floor(Math.random() * pool.length)];
};
window.getFollowupWord = function (reply) {
if (ls.get('rc-enabled') !== null && ls.get('rc-enabled') !== '1') return '';
const followup = DATA.followup || {};
let cat = 'echo';
if (/[?？]/.test(reply) || /(什么|哪|怎么|为什么|吗|呢)$/.test(reply)) cat = 'probe';
else if (reply.length <= 4) cat = 'echo';
else if (/[。.]/.test(reply.slice(-1)) && reply.length > 8) cat = Math.random() < 0.5 ? 'bridge' : 'shift';
else if (reply.length > 10) cat = Math.random() < 0.5 ? 'keep' : 'probe';
else cat = Math.random() < 0.5 ? 'echo' : 'confirm';
let pool = (followup[cat] || []).filter(t => !rcOff(cat, t));
if (!pool.length && cat !== 'echo') pool = (followup['echo'] || []).filter(t => !rcOff('echo', t));
if (!pool.length) return '';
return pool[Math.floor(Math.random() * pool.length)];
};
document.addEventListener('contact-switched', function () {
emotionStreak = 0;
emotionLastTs = 0;
heartHistory = [];
specialLastTime = 0;
});
['contact-switched', 'mochi-restore-done', 'mochi-wrj-heal'].forEach(function (ev) {
document.addEventListener(ev, function () { try { syncCardProbUI(); } catch (e) {} });
});
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("mood-reply-cards.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("mood-reply-cards.js"); try { console.error("[JS] mood-reply-cards.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[mood-reply-cards.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/ta-mood-data.js ===== */
(function () { try {
window.TA_MOOD_DATA = {
groups: [
{ group: '平静', weight: 15 },
{ group: '开心', weight: 15 },
{ group: '轻松', weight: 15 },
{ group: '满足', weight: 15 },
{ group: '疲惫', weight: 18 },
{ group: '困倦', weight: 15 },
{ group: '烦躁', weight: 15 },
{ group: '低落', weight: 15 },
{ group: '想你', weight: 18 },
{ group: '想陪你', weight: 15 },
{ group: '小期待', weight: 15 },
{ group: '突然的感觉', weight: 20 },
{ group: '今日近况', weight: 20 },
{ group: '不太想说', weight: 15 },
{ group: '情绪变化', weight: 15 }
],
cards: [
{ group: '平静', content: '今天挺安静的' },
{ group: '平静', content: '今天心情很平静' },
{ group: '平静', content: '现在感觉还不错' },
{ group: '平静', content: '今天没什么特别的事' },
{ group: '平静', content: '今天状态还算不错' },
{ group: '平静', content: '今天感觉很轻松' },
{ group: '平静', content: '现在挺舒服的' },
{ group: '平静', content: '今天没有什么烦心事' },
{ group: '平静', content: '今天过得还挺平稳' },
{ group: '平静', content: '现在心里挺安静的' },
{ group: '平静', content: '今天感觉什么都刚刚好' },
{ group: '平静', content: '今天没什么想折腾的' },
{ group: '平静', content: '今天就是很普通的一天' },
{ group: '平静', content: '今天感觉挺自在的' },
{ group: '开心', content: '今天心情不错' },
{ group: '开心', content: '今天挺开心的' },
{ group: '开心', content: '刚刚心情突然变好了' },
{ group: '开心', content: '今天有点高兴' },
{ group: '开心', content: '今天感觉还挺好的' },
{ group: '开心', content: '不知道为什么，今天心情很好' },
{ group: '开心', content: '刚才突然觉得挺开心' },
{ group: '开心', content: '今天有种莫名的好心情' },
{ group: '开心', content: '今天好像特别容易开心' },
{ group: '开心', content: '刚刚想到一件开心的事' },
{ group: '开心', content: '今天心情比想象中好' },
{ group: '开心', content: '今天过得还挺开心' },
{ group: '开心', content: '现在心情很好' },
{ group: '开心', content: '今天有一点小开心' },
{ group: '开心', content: '突然就开心起来了' },
{ group: '轻松', content: '今天感觉挺轻松的' },
{ group: '轻松', content: '现在终于可以放松一下了' },
{ group: '轻松', content: '今天没那么忙' },
{ group: '轻松', content: '现在什么都不想管' },
{ group: '轻松', content: '今天感觉没什么压力' },
{ group: '轻松', content: '现在这样待着挺舒服' },
{ group: '轻松', content: '今天难得有点清闲' },
{ group: '轻松', content: '刚刚终于闲下来了' },
{ group: '轻松', content: '今天感觉时间过得挺慢' },
{ group: '轻松', content: '现在不用想太多' },
{ group: '轻松', content: '今天意外地很悠闲' },
{ group: '轻松', content: '今天有种偷懒的感觉' },
{ group: '轻松', content: '现在只想安安静静待着' },
{ group: '轻松', content: '今天挺适合发呆的' },
{ group: '轻松', content: '今天什么都慢一点也没关系' },
{ group: '满足', content: '今天已经挺满足了' },
{ group: '满足', content: '现在这样就很好' },
{ group: '满足', content: '今天过得还算满意' },
{ group: '满足', content: '刚刚突然觉得很满足' },
{ group: '满足', content: '今天有种踏实的感觉' },
{ group: '满足', content: '现在心里挺充实的' },
{ group: '满足', content: '今天感觉没什么遗憾' },
{ group: '满足', content: '这样待着就挺好的' },
{ group: '满足', content: '今天有一点小小的满足' },
{ group: '满足', content: '现在觉得这样很好' },
{ group: '满足', content: '今天过得比想象中好' },
{ group: '满足', content: '刚刚突然觉得，今天也不错' },
{ group: '满足', content: '今天有种被填满的感觉' },
{ group: '满足', content: '现在心里挺踏实' },
{ group: '满足', content: '今天这样就已经很好了' },
{ group: '疲惫', content: '今天有点累' },
{ group: '疲惫', content: '今天感觉有点疲惫' },
{ group: '疲惫', content: '今天事情有点多' },
{ group: '疲惫', content: '刚刚突然觉得好累' },
{ group: '疲惫', content: '今天有点没精神' },
{ group: '疲惫', content: '现在只想休息一会儿' },
{ group: '疲惫', content: '今天比想象中累' },
{ group: '疲惫', content: '感觉今天消耗有点大' },
{ group: '疲惫', content: '今天好像一直没停下来' },
{ group: '疲惫', content: '现在有点累了' },
{ group: '疲惫', content: '今天真的有点辛苦' },
{ group: '疲惫', content: '刚刚闲下来，才发现自己挺累' },
{ group: '疲惫', content: '今天脑子有点累' },
{ group: '疲惫', content: '现在不太想动' },
{ group: '疲惫', content: '今天想早点休息' },
{ group: '疲惫', content: '今天有点撑不住精神了' },
{ group: '疲惫', content: '感觉今天的电量快没了' },
{ group: '疲惫', content: '现在只想安静待一会儿' },
{ group: '困倦', content: '突然有点困' },
{ group: '困倦', content: '今天好想睡觉' },
{ group: '困倦', content: '刚刚差点睡着' },
{ group: '困倦', content: '现在有点睁不开眼了' },
{ group: '困倦', content: '不知道为什么，今天特别困' },
{ group: '困倦', content: '我好像开始犯困了' },
{ group: '困倦', content: '今天一直有点想睡' },
{ group: '困倦', content: '现在只想躺一会儿' },
{ group: '困倦', content: '感觉眼睛都快睁不开了' },
{ group: '困倦', content: '今天的睡意来得特别早' },
{ group: '困倦', content: '刚刚打了个哈欠' },
{ group: '困倦', content: '现在脑子有点慢' },
{ group: '困倦', content: '困得不太想思考' },
{ group: '困倦', content: '今天好像特别适合睡觉' },
{ group: '困倦', content: '我现在需要一点睡眠' },
{ group: '烦躁', content: '今天有点烦' },
{ group: '烦躁', content: '现在有一点烦躁' },
{ group: '烦躁', content: '今天不知道为什么有点不耐烦' },
{ group: '烦躁', content: '刚刚有点被弄烦了' },
{ group: '烦躁', content: '今天耐心好像少了一点' },
{ group: '烦躁', content: '现在有点不想处理事情' },
{ group: '烦躁', content: '今天有些事情让我挺烦的' },
{ group: '烦躁', content: '刚刚心情有点乱' },
{ group: '烦躁', content: '今天感觉什么都不太顺' },
{ group: '烦躁', content: '现在不太想听太多东西' },
{ group: '烦躁', content: '今天有点容易烦' },
{ group: '烦躁', content: '刚才有点不爽' },
{ group: '烦躁', content: '现在有一点闷' },
{ group: '烦躁', content: '今天好像特别容易被打扰' },
{ group: '烦躁', content: '我现在需要安静一会儿' },
{ group: '低落', content: '今天心情有一点低' },
{ group: '低落', content: '今天没什么精神' },
{ group: '低落', content: '不知道为什么，今天有点闷' },
{ group: '低落', content: '今天好像提不起劲' },
{ group: '低落', content: '现在心情不是特别好' },
{ group: '低落', content: '今天有一点小小的失落' },
{ group: '低落', content: '刚刚突然有点低落' },
{ group: '低落', content: '今天感觉有点空' },
{ group: '低落', content: '现在不太想说太多' },
{ group: '低落', content: '今天好像有点安静过头了' },
{ group: '低落', content: '不知道怎么了，今天有点没劲' },
{ group: '低落', content: '今天心情有点淡' },
{ group: '低落', content: '刚刚突然不太开心了' },
{ group: '低落', content: '现在只想自己待一会儿' },
{ group: '低落', content: '今天好像少了一点精神' },
{ group: '想你', content: '今天有点想你' },
{ group: '想你', content: '刚刚突然想到你' },
{ group: '想你', content: '不知道为什么，今天特别想找你' },
{ group: '想你', content: '刚才突然想起你了' },
{ group: '想你', content: '今天好像有点想见你' },
{ group: '想你', content: '刚刚脑子里突然出现你' },
{ group: '想你', content: '今天总感觉会想到你' },
{ group: '想你', content: '刚才有一瞬间很想找你' },
{ group: '想你', content: '今天有点想和你说话' },
{ group: '想你', content: '不知道为什么，就是想来找你' },
{ group: '想你', content: '刚刚突然想听你说话' },
{ group: '想你', content: '今天好像比平时更想你一点' },
{ group: '想你', content: '刚才想到你，心情突然好了点' },
{ group: '想你', content: '今天一直有点想找你' },
{ group: '想你', content: '我刚刚又想到你了' },
{ group: '想你', content: '突然有点想待在你旁边' },
{ group: '想你', content: '今天有点想靠近你' },
{ group: '想你', content: '刚才突然很想见你' },
{ group: '想陪你', content: '今天有点想陪你' },
{ group: '想陪你', content: '现在想和你待一会儿' },
{ group: '想陪你', content: '突然想陪你说说话' },
{ group: '想陪你', content: '今天想和你多待一会儿' },
{ group: '想陪你', content: '现在不太想一个人待着' },
{ group: '想陪你', content: '想和你安静待着' },
{ group: '想陪你', content: '今天想让你陪着' },
{ group: '想陪你', content: '突然想和你待在一起' },
{ group: '想陪你', content: '现在有点想靠着你' },
{ group: '想陪你', content: '今天想和你一起消磨时间' },
{ group: '想陪你', content: '现在想找你待一会儿' },
{ group: '想陪你', content: '什么都不做，陪我一会儿也好' },
{ group: '想陪你', content: '今天想和你多说几句话' },
{ group: '想陪你', content: '突然觉得有你在会很好' },
{ group: '想陪你', content: '今天想把一点时间留给你' },
{ group: '小期待', content: '今天有一点期待' },
{ group: '小期待', content: '刚刚突然有点期待起来了' },
{ group: '小期待', content: '今天感觉会发生点什么' },
{ group: '小期待', content: '我有一点小期待' },
{ group: '小期待', content: '现在有件事让我挺期待的' },
{ group: '小期待', content: '今天好像会有好事' },
{ group: '小期待', content: '不知道为什么，今天有点期待' },
{ group: '小期待', content: '刚刚突然有了点盼头' },
{ group: '小期待', content: '现在心里有一点小小的期待' },
{ group: '小期待', content: '今天好像有值得期待的东西' },
{ group: '小期待', content: '我已经开始有点期待了' },
{ group: '小期待', content: '想到那件事就有点开心' },
{ group: '小期待', content: '今天好像会是不错的一天' },
{ group: '小期待', content: '有一点想看看接下来会发生什么' },
{ group: '小期待', content: '现在突然有点期待明天' },
{ group: '突然的感觉', content: '刚刚突然觉得，你还挺重要的' },
{ group: '突然的感觉', content: '刚才突然有点想你' },
{ group: '突然的感觉', content: '不知道为什么，刚刚心情突然很好' },
{ group: '突然的感觉', content: '刚刚突然觉得今天挺好的' },
{ group: '突然的感觉', content: '刚才突然想和你说句话' },
{ group: '突然的感觉', content: '突然有点想靠近你' },
{ group: '突然的感觉', content: '刚刚突然觉得很安静' },
{ group: '突然的感觉', content: '不知道为什么，现在心情很好' },
{ group: '突然的感觉', content: '刚才突然有一点失落' },
{ group: '突然的感觉', content: '突然觉得有你在挺好的' },
{ group: '突然的感觉', content: '刚刚脑子里突然冒出一个念头' },
{ group: '突然的感觉', content: '刚才突然很想找你' },
{ group: '突然的感觉', content: '不知道为什么，突然有点开心' },
{ group: '突然的感觉', content: '刚刚突然想起一件事' },
{ group: '突然的感觉', content: '突然想和你待一会儿' },
{ group: '突然的感觉', content: '刚才突然觉得时间过得很快' },
{ group: '突然的感觉', content: '不知道为什么，突然有点困' },
{ group: '突然的感觉', content: '突然有一点想抱你' },
{ group: '突然的感觉', content: '刚才突然觉得，今天其实还不错' },
{ group: '今日近况', content: '今天过得还行' },
{ group: '今日近况', content: '今天还挺忙的' },
{ group: '今日近况', content: '今天没做什么特别的事' },
{ group: '今日近况', content: '今天过得挺普通' },
{ group: '今日近况', content: '今天意外地很清闲' },
{ group: '今日近况', content: '今天发生了点有意思的事' },
{ group: '今日近况', content: '今天感觉时间过得很快' },
{ group: '今日近况', content: '今天一天都挺安静的' },
{ group: '今日近况', content: '今天比昨天轻松一点' },
{ group: '今日近况', content: '今天状态还不错' },
{ group: '今日近况', content: '今天有点忙乱' },
{ group: '今日近况', content: '今天终于闲下来了' },
{ group: '今日近况', content: '今天感觉过得挺快' },
{ group: '今日近况', content: '今天有一点小收获' },
{ group: '今日近况', content: '今天发现了件挺有意思的事' },
{ group: '今日近况', content: '今天没什么特别值得说的' },
{ group: '今日近况', content: '今天有点乱，但还好' },
{ group: '今日近况', content: '今天总体来说还不错' },
{ group: '不太想说', content: '今天不太想说太多' },
{ group: '不太想说', content: '现在有点不想解释' },
{ group: '不太想说', content: '今天想安静一点' },
{ group: '不太想说', content: '现在不太想说发生了什么' },
{ group: '不太想说', content: '有点事情，但暂时不想说' },
{ group: '不太想说', content: '今天只想安静待着' },
{ group: '不太想说', content: '现在让我缓一会儿' },
{ group: '不太想说', content: '今天不太想动脑子' },
{ group: '不太想说', content: '现在有点懒得说话' },
{ group: '不太想说', content: '今天想少说一点' },
{ group: '不太想说', content: '暂时不想想那些事情' },
{ group: '不太想说', content: '我自己待一会儿就好' },
{ group: '不太想说', content: '等我缓过来再说' },
{ group: '情绪变化', content: '刚刚心情突然好了' },
{ group: '情绪变化', content: '刚才还有点烦，现在好多了' },
{ group: '情绪变化', content: '刚刚有点低落，现在已经没事了' },
{ group: '情绪变化', content: '刚才还挺困，现在突然清醒了' },
{ group: '情绪变化', content: '不知道为什么，刚刚突然开心起来' },
{ group: '情绪变化', content: '刚才有点烦，现在已经缓过来了' },
{ group: '情绪变化', content: '刚刚突然觉得轻松了很多' },
{ group: '情绪变化', content: '刚才还有点乱，现在好多了' },
{ group: '情绪变化', content: '刚刚突然有了点精神' },
{ group: '情绪变化', content: '刚才有点不开心，现在已经好多了' },
{ group: '情绪变化', content: '不知道什么时候，心情已经变好了' },
{ group: '情绪变化', content: '刚刚还没什么感觉，现在突然有点开心' },
{ group: '情绪变化', content: '刚才有点累，现在舒服多了' },
{ group: '情绪变化', content: '刚刚突然想通了一点' },
{ group: '情绪变化', content: '现在比刚才好多了' }
]
};
if (window.__mochiLoaded) window.__mochiLoaded.push("ta-mood-data.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("ta-mood-data.js"); try { console.error("[JS] ta-mood-data.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[ta-mood-data.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/ta-mood.js ===== */
(function () { try {
(function () {
const ls = window.activeStore();
const DATA = window.TA_MOOD_DATA || { groups: [], cards: [] };
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2000);
}
function toastCard(txt, off) {
const s = String(txt == null ? '' : txt);
toast((off ? '已关闭：' : '已开启：') + (s.length > 18 ? s.slice(0, 18) + '…' : s));
}
function enabled() {
const v = ls.get('tm-enabled');
return v === null ? true : v === '1';
}
function isCardOff(g, c) {
if (window.presetGroup && window.presetGroup.isOff('tm', g)) return true;
return ls.get('tm-off-' + g + ':' + c) === '1';
}
function setCardOff(g, c, off) { ls.set('tm-off-' + g + ':' + c, off ? '1' : '0'); }
function getProb() {
const v = ls.get('tm-prob');
return v === null || v === '' ? 15 : Math.max(0, Math.min(100, Number(v) || 0));
}
function getCd() {
const v = ls.get('tm-cd-left');
return v === null || v === '' ? 0 : Math.max(0, Number(v) || 0);
}
function getHistory() {
try {
const v = JSON.parse(ls.get('tm-history') || '[]');
return Array.isArray(v) ? v.slice(-3) : [];
} catch (e) { return []; }
}
window.tryTaMoodShare = function () {
if (!enabled()) return null;
let cd = getCd();
if (cd > 0) {
cd--;
ls.set('tm-cd-left', String(cd));
return null;
}
if (Math.random() * 100 >= (window.dcpEff ? window.dcpEff(getProb()) : getProb())) return null; // #518 套总档（显示读点保持存盘值不动）
const groups = (DATA.groups || []).filter(g => {
return (DATA.cards || []).some(c => c.group === g.group && !isCardOff(g.group, c.content));
});
if (!groups.length) return null;
const history = getHistory();
let pool = groups;
const cooled = groups.filter(g => history.indexOf(g.group) < 0);
if (cooled.length) pool = cooled;
const total = pool.reduce((a, g) => a + Math.max(0, g.weight || 1), 0);
if (total <= 0) return null;
let roll = Math.random() * total;
let sel = pool[pool.length - 1];
for (let i = 0; i < pool.length; i++) {
roll -= Math.max(0, pool[i].weight || 1);
if (roll < 0) { sel = pool[i]; break; }
}
const cards = (DATA.cards || []).filter(c => c.group === sel.group && !isCardOff(sel.group, c.content));
if (!cards.length) return null;
const card = cards[Math.floor(Math.random() * cards.length)];
ls.set('tm-cd-left', '3');
const hist = history.concat(sel.group).slice(-3);
ls.set('tm-history', JSON.stringify(hist));
return { content: card.content, group: sel.group };
};
window.taMoodApi = {
enabled: enabled,
prob: getProb,
cdLeft: getCd,
history: getHistory,
isCardOff: isCardOff
};
const list = document.getElementById('tm-list');
const enabledEl = document.getElementById('tm-enabled');
if (!list || !enabledEl) return;
list.classList.add('preset-list'); // #1315 分组开关样式锚（与 #926 那四个列表同一份 .preset-list 规则）
enabledEl.checked = enabled();
enabledEl.addEventListener('change', () => {
ls.set('tm-enabled', enabledEl.checked ? '1' : '0');
toast(enabledEl.checked ? '已开启：TA 会偶尔分享自己的心情' : '已关闭：TA 不再主动分享心情');
});
const probRow = document.getElementById('tm-prob-val');
if (probRow) {
const stepEl = probRow.closest('.stepper');
probRow.value = String(getProb());
if (stepEl) {
const min = Number(stepEl.dataset.min) || 5;
const max = Number(stepEl.dataset.max) || 30;
const stp = Number(stepEl.dataset.step) || 5;
stepEl.querySelector('.stp-min').addEventListener('click', () => {
const v = Math.max(min, getProb() - stp);
ls.set('tm-prob', String(v));
probRow.value = String(v);
toast('TA 的心情分享概率：' + v + '%');
});
stepEl.querySelector('.stp-max').addEventListener('click', () => {
const v = Math.min(max, getProb() + stp);
ls.set('tm-prob', String(v));
probRow.value = String(v);
toast('TA 的心情分享概率：' + v + '%');
});
}
}
let tmGroup = '';
let tmQ = '';
function renderTMBar() {
const bar = document.getElementById('tm-groups-bar');
if (!bar) return;
bar.innerHTML = '';
const chips = [['', '全部']].concat((DATA.groups || []).map(g => [g.group, g.group]));
chips.forEach(([val, label]) => {
const cEl = document.createElement('span');
cEl.className = 'cc-g-chip' + (tmGroup === val ? ' sel' : '');
cEl.textContent = label;
cEl.addEventListener('click', () => { tmGroup = val; renderTMBar(); renderTM(); });
bar.appendChild(cEl);
});
}
function renderTM() {
const groups = DATA.groups || [];
let shown = groups;
if (tmGroup) shown = shown.filter(g => g.group === tmGroup);
const wMap = {};
(DATA.cards || []).forEach(c => { wMap[c.group] = (wMap[c.group] || []).concat(c); });
const flat = [];
shown.forEach(g => {
const arr = (wMap[g.group] || []).filter(c => !tmQ || c.content.indexOf(tmQ) >= 0);
if (!arr.length && !(tmQ && g.group.indexOf(tmQ) >= 0)) return;
flat.push({ header: true, gname: g.group, weight: g.weight, count: arr.length });
arr.forEach(c => flat.push({ card: c }));
});
list.innerHTML = '';
if (!flat.length) { list.innerHTML = '<div class="cc-empty">暂无心情字卡</div>'; return; }
const frag = document.createDocumentFragment();
flat.forEach(it => {
if (it.header) {
const h = document.createElement('div');
const gOff = !!(window.presetGroup && window.presetGroup.isOff('tm', it.gname));
h.className = 'cc-group-header' + (gOff ? ' off' : '');
const badge = '<span class="ccg-count" style="background:rgba(0,0,0,.03)">权重 ' + it.weight + '</span>';
h.innerHTML = window.presetGroup
? window.presetGroup.headerHTML('tm', it.gname, it.gname, it.count, badge)
: '<span class="ccg-name">' + it.gname + '</span><span class="ccg-count">' + it.count + '</span>' + badge;
frag.appendChild(h);
if (window.presetGroup) window.presetGroup.bind(h, 'tm', it.gname, function (nowOff) {
renderTM();
toast(nowOff ? '已停用分组：' + it.gname + '（本组 ' + it.count + ' 张字卡不再使用）' : '已启用分组：' + it.gname);
});
return;
}
const c = it.card;
const off = isCardOff(c.group, c.content);
const d = document.createElement('div');
d.className = 'cc-item glass' + (off ? ' off' : '');
d.innerHTML = '<div class="cc-txt"><div class="t">' + c.content + ' <span class="tc-known">系统</span></div></div>' +
'<label class="toggle ccard-toggle"><input type="checkbox"' + (off ? '' : ' checked') + '><span class="tk"></span></label>';
frag.appendChild(d);
d.querySelector('input').addEventListener('change', () => {
const nowOff = !d.querySelector('input').checked;
setCardOff(c.group, c.content, nowOff);
d.classList.toggle('off', nowOff);
toastCard(c.content, nowOff);
});
});
list.appendChild(frag);
}
renderTMBar();
renderTM();
const searchInput = document.getElementById('tm-search-input');
if (searchInput) {
searchInput.addEventListener('input', () => {
tmQ = searchInput.value.trim();
renderTM();
});
searchInput.addEventListener('keydown', (e) => {
if (e.key === 'Escape') { searchInput.value = ''; tmQ = ''; renderTM(); searchInput.blur(); }
});
}
const li = document.getElementById('li-ta-mood');
if (li) {
li.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const page = document.getElementById('page-ta-mood');
if (page) page.hidden = false;
});
}
const back = document.getElementById('tm-back');
if (back) {
back.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-chatcard');
if (home) home.hidden = false;
});
}
window.__cardSearchFns = window.__cardSearchFns || [];
window.__cardSearchFns.push({ name: 'TA的心情', fn: function (kw) {
const out = [];
try {
(DATA.cards || []).forEach(function (c) {
const txt = c && c.content ? c.content : '';
if (txt && txt.toLowerCase().indexOf(kw) >= 0) out.push({ t: txt, cat: (c.group || '') + (isCardOff(c.group, txt) ? '·已关' : '') });
});
} catch (e) {}
return out;
} });
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("ta-mood.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("ta-mood.js"); try { console.error("[JS] ta-mood.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[ta-mood.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/fav-reason-data.js ===== */
(function () { try {
window.FAV_REASON_DATA = {
groups: [
{ group: '心动瞬间', weight: 30 },
{ group: '想记住的话', weight: 22 },
{ group: '甜甜日常', weight: 20 },
{ group: '被戳到了', weight: 16 },
{ group: '留个念想', weight: 12 }
],
cards: [
{ group: '心动瞬间', content: '这句说得我心跳漏了一拍，收起来了。' },
{ group: '心动瞬间', content: '就为了这一句，我反复看了好几遍。' },
{ group: '心动瞬间', content: '被你这句话撞了一下，心跳有点快。' },
{ group: '心动瞬间', content: '本来在划手机，看到这句就停下来了。' },
{ group: '心动瞬间', content: '这句话我偷偷存着了，独家。' },
{ group: '心动瞬间', content: '什么情况，隔着屏幕都能脸红。' },
{ group: '心动瞬间', content: '就这一句，够我开心一整天了。' },
{ group: '心动瞬间', content: '你不知道你说这句的时候我什么感觉。' },
{ group: '心动瞬间', content: '心动预警，已经收藏。' },
{ group: '心动瞬间', content: '这句话我舍不得划掉。' },
{ group: '心动瞬间', content: '突然安静了一下，因为这句太犯规了。' },
{ group: '心动瞬间', content: '存下来了，等哪天emo的时候拿出来看。' },
{ group: '想记住的话', content: '这句话我要记很久。' },
{ group: '想记住的话', content: '重要的话，得存着。' },
{ group: '想记住的话', content: '答应我，这句你以后也要记得。' },
{ group: '想记住的话', content: '这是你说的，不许反悔。' },
{ group: '想记住的话', content: '存好了，等哪天拿出来对照。' },
{ group: '想记住的话', content: '认真记下来了。' },
{ group: '想记住的话', content: '这句话以后有的是用处。' },
{ group: '想记住的话', content: '我怕自己忘，所以存了。' },
{ group: '想记住的话', content: '你说的每句话我都留着呢，这句尤其。' },
{ group: '想记住的话', content: '记下了，划重点。' },
{ group: '甜甜日常', content: '今天的糖，收到了。' },
{ group: '甜甜日常', content: '这种日常也值得留着。' },
{ group: '甜甜日常', content: '平平淡淡，但我想留着。' },
{ group: '甜甜日常', content: '以后翻到这句，会想起今天。' },
{ group: '甜甜日常', content: '小事情也存，大事情更要存。' },
{ group: '甜甜日常', content: '生活里的小甜点，不能丢。' },
{ group: '甜甜日常', content: '这句很普通，但我不舍得删。' },
{ group: '甜甜日常', content: '攒着，等哪天拼成一段回忆。' },
{ group: '被戳到了', content: '被你戳中了。' },
{ group: '被戳到了', content: '这句话有点扎心，但很真。' },
{ group: '被戳到了', content: '说到我了。' },
{ group: '被戳到了', content: '突然安静了几秒。' },
{ group: '被戳到了', content: '这句让我想起一些事。' },
{ group: '被戳到了', content: '有点难过，但也想留着。' },
{ group: '被戳到了', content: '本来想划走，结果没舍得。' },
{ group: '被戳到了', content: '这句话我懂。' },
{ group: '留个念想', content: '留个念想。' },
{ group: '留个念想', content: '先存着，以后也许用得上。' },
{ group: '留个念想', content: '不是什么大事，但想留着。' },
{ group: '留个念想', content: '收进小盒子了。' },
{ group: '留个念想', content: '存档。' },
{ group: '留个念想', content: '以防哪天想翻出来看。' }
]
};
if (window.__mochiLoaded) window.__mochiLoaded.push("fav-reason-data.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("fav-reason-data.js"); try { console.error("[JS] fav-reason-data.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[fav-reason-data.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/fav-reason.js ===== */
(function () { try {
(function () {
const ls = window.activeStore();
const DATA = window.FAV_REASON_DATA || { groups: [], cards: [] };
const HIST_KEY = 'fav-reason-history';
const RECENT = 3; // 最近 N 个分组不重复抽取
function getHistory() {
try {
const v = JSON.parse(ls.get(HIST_KEY) || '[]');
return Array.isArray(v) ? v.slice(-RECENT) : [];
} catch (e) { return []; }
}
function pushHistory(g) {
if (!g) return;
try {
const h = getHistory();
h.push(g);
ls.set(HIST_KEY, JSON.stringify(h.slice(-RECENT)));
} catch (e) {}
}
function isCardOff(g, c) {
try { return ls.get('fr-off-' + g + ':' + c) === '1'; } catch (e) { return false; }
}
function pick() {
const groups = (DATA.groups || []).filter(g =>
(DATA.cards || []).some(c => c.group === g.group && !isCardOff(g.group, c.content)));
if (!groups.length) return null;
const history = getHistory();
let pool = groups.filter(g => history.indexOf(g.group) < 0);
if (!pool.length) return null;
const total = pool.reduce((a, g) => a + Math.max(0, g.weight || 1), 0);
if (total <= 0) return null;
let roll = Math.random() * total;
let sel = pool[pool.length - 1];
for (let i = 0; i < pool.length; i++) {
roll -= Math.max(0, pool[i].weight || 1);
if (roll < 0) { sel = pool[i]; break; }
}
const cards = (DATA.cards || []).filter(c => c.group === sel.group && !isCardOff(sel.group, c.content));
if (!cards.length) return null;
const c = cards[Math.floor(Math.random() * cards.length)];
pushHistory(sel.group);
return { content: c.content, group: sel.group };
}
window.favReasonPick = function () {
try {
const r = pick();
return (r && r.content) ? r.content : '';
} catch (e) { return ''; }
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("fav-reason.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("fav-reason.js"); try { console.error("[JS] fav-reason.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[fav-reason.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/music-player.js ===== */
(function () { try {
(function () {
const MUSIC_PREFIX = 'xy-home-v2:default';
const store = window.storeFor('default');
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
t.style.opacity = '';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2000);
}
let library = [];          // {id,name,artist,url,source,duration,playlistId,addedAt}
let playlists = [];        // {id,name,createdAt}
let history = [];          // {id,trackId,trackName,triggerType,ts} —— TA 邀请听歌记录
let myHistory = [];        // {id,trackId,trackName,ts} —— 我的听歌记录（自己点击播放）
let hisSubTab = 'ta';      // 听歌记录二级子 tab：ta（TA 邀请）/ mine（我的）；默认 ta 与原 tab 语义一致
const DEF_SETTINGS = { floatEn: true, reqProb: 5, cooldownMs: 600000, widgetCoverMode: 'song', taNextProb: 15, taRandProb: 10, taModeProb: 5, taFavProb: 20, taReserveProb: 6, taPauseProb: 3, taPauseEn: true };
let settings = Object.assign({}, DEF_SETTINGS);
function probOf(v, def) { const n = (typeof v === 'number' && !isNaN(v)) ? v : def; return Math.max(0, Math.min(100, n)); }
let currentId = null;
let mode = 'list';         // list / shuffle / single
let audio = null;
let progressTimer = null;
let floatClosed = false;   // 悬浮小框手动收起
let floatMin = false;      // 悬浮小框是否处于最小（最初版最小单行小框）状态
let floatHideByWidget = false; // 桌面小组件触发播放时抑制悬浮小框自动唤出（小组件本身就是控制器，避免重复弹出）
let taActive = false;      // TA 请求过一起听歌后置 true，歌曲结束 TA 可能接动作
let cooldownAt = 0;        // TA 音乐请求冷却时间戳
let reqData = null;        // 待确认的 TA 请求 {trackId}
let curTab = 'lib';
let playQueue = [];        // 播放队列：用户点「下一首播放」加入的歌曲 id 列表，播完当前手动/自动切歌时优先按序播放
let localPlId = 'default'; // 本地上传的目标播放列表（歌单），单选歌曲时由弹窗决定
let failMap = {};          // 连续播放失败计数（songId→次数），每次成功播放清零；用于区分临时/网络失败与真坏链
const localBlobCache = {};
function loadArr(k) { try { const v = JSON.parse(store.get(k) || 'null'); return Array.isArray(v) ? v : []; } catch(e){ return []; } }
function saveArr(k, a) { store.set(k, JSON.stringify(a)); }
function partnerName() { return window.activeStore().get('lbl-partner') || 'TA'; }
function findTrack(id) { return library.find(m => m.id === id) || null; }
function fmtDur(sec) {
if (isNaN(sec) || sec < 0) return '00:00';
const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
return (m < 10 ? '0' + m : '' + m) + ':' + (s < 10 ? '0' + s : '' + s);
}
function fmtDT(ts) {
const d = new Date(ts);
const p = (n) => (n < 10 ? '0' + n : '' + n);
return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function songIcoHtml(m, icon) {
if (m && m.cover) {
return '<span class="sm-song-ico has-cov" style="background-image:url(\'' + esc(m.cover) + '\')"></span>';
}
return '<span class="sm-song-ico"><svg viewBox="0 0 24 24" fill="currentColor">' + (icon || '<path d="M8 5.5v13l11-6.5z"/>') + '</svg></span>';
}
function compressCover(file, cb) {
if (!window.mochiImgIngest) { cb(''); return; }
window.mochiImgIngest(file, { maxSide: 512, quality: 0.82, mime: 'image/jpeg', opaque: true, tag: 'pl-cover' }).then((r) => {
cb(r && r.st === 'ok' && r.data ? r.data : '');
});
}
function saveLibrary() { saveArr('music-library', library); }
let _saveLibTimer = null;
function saveLibrarySoon() {
if (_saveLibTimer) return;
_saveLibTimer = setTimeout(function () { _saveLibTimer = null; saveLibrary(); }, 1500);
}
function savePlaylists() { saveArr('music-playlists', playlists); }
function saveHistory() { saveArr('music-history', history); }
function saveMyHistory() { saveArr('music-my-history', myHistory); }
function saveSettings() { store.set('music-global', JSON.stringify(settings)); }
function loadAll() {
library = loadArr('music-library');
playlists = loadArr('music-playlists');
history = loadArr('music-history');
myHistory = loadArr('music-my-history');
{
let migrated = false;
const mine = [];
history = history.filter(h => {
if (h && !h.mode && !h.rejected && !h.triggerType) {
mine.push(h); migrated = true; return false;
}
return true;
});
if (mine.length) {
const existIds = new Set(myHistory.map(h => h && h.id));
mine.forEach(h => { if (!existIds.has(h.id)) { myHistory.push(h); existIds.add(h.id); } });
if (myHistory.length > 500) myHistory = myHistory.slice(-500);
}
if (migrated) { saveHistory(); saveMyHistory(); }
}
try { settings = Object.assign({}, DEF_SETTINGS, JSON.parse(store.get('music-global') || '{}')); } catch(e) {}
library.forEach(m => { if (!m.source) m.source = m.url ? 'url' : 'local'; });
if (!playlists.length && !store.get('music-default-done')) {
playlists.push({ id: 'spl_default', name: '默认歌单', createdAt: Date.now() });
store.set('music-default-done', '1');
}
if (!playlists.some(p => p.id === 'spl_default')) {
playlists.unshift({ id: 'spl_default', name: '默认歌单', createdAt: Date.now() });
}
library.forEach(m => {
if (!m || !m.neteaseId) return;
const seedId = String(m.neteaseId);
const isSeed = (seedId === '2613048732' || seedId === '27538343');
const target = neteaseMetingUrl(seedId);
const hasOldOuterUrl = m.url && /music\.163\.com\/song\/media\/outer\/url/i.test(m.url);
if (hasOldOuterUrl || (isSeed && (m.url !== target || m.source !== 'url'))) {
m.url = target;
m.source = 'url';
saveLibrary();
if (isSeed) { try { if (window.idbDelete) window.idbDelete(MUSIC_PREFIX + ':music-file:' + m.id); } catch (e) {} }
}
});
{
let httpsUpgraded = false;
library.forEach(m => {
if (!m || m.neteaseId || m.source !== 'url' || !m.url) return;
if (/^http:\/\//i.test(m.url)) { m.url = m.url.replace(/^http:\/\//i, 'https://'); httpsUpgraded = true; }
});
if (httpsUpgraded) saveLibrary();
}
{
const before = library.length;
library = library.filter(m => !(m && m.id && m.id.indexOf('sm_seed_') === 0));
if (library.length !== before) {
saveLibrary();
try {
if (window.idbGetAllKeys) {
window.idbGetAllKeys().then(keys => {
keys.filter(k => k.indexOf(MUSIC_PREFIX + ':music-file:sm_seed_') === 0)
.forEach(k => { if (window.idbDelete) window.idbDelete(k); });
});
}
} catch (e) {}
}
}
mergeDesksMusic();
}
function loadArrFrom(s, k) { try { const v = JSON.parse(s.get(k) || 'null'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
function mergeDesksMusic() {
let contacts = [];
try { contacts = window.getContacts() || []; } catch (e) {}
const otherCids = contacts.map(c => c.id).filter(id => id && id !== 'default');
if (store.get('music-merge-done')) return;
if (!otherCids.length) { store.set('music-merge-done', '1'); return; }
const libIds = new Set(library.map(m => m && m.id));
const plIds = new Set(playlists.map(p => p && p.id));
const histIds = new Set(history.map(h => h && h.id));
const myHistIds = new Set(myHistory.map(h => h && h.id));
let changed = false;
let myChanged = false;
otherCids.forEach(cid => {
let s; try { s = window.storeFor(cid); } catch (e) { return; }
loadArrFrom(s, 'music-library').forEach(m => {
if (!m || !m.id || libIds.has(m.id)) return;
library.push(m); libIds.add(m.id); changed = true;
});
loadArrFrom(s, 'music-playlists').forEach(p => {
if (!p || !p.id || plIds.has(p.id)) return;
playlists.push(p); plIds.add(p.id); changed = true;
});
loadArrFrom(s, 'music-history').forEach(h => {
if (!h || !h.id || histIds.has(h.id)) return;
history.push(h); histIds.add(h.id); changed = true;
});
loadArrFrom(s, 'music-my-history').forEach(h => {
if (!h || !h.id || myHistIds.has(h.id)) return;
myHistory.push(h); myHistIds.add(h.id); myChanged = true;
});
});
if (changed) { saveLibrary(); savePlaylists(); saveHistory(); }
if (myChanged) { saveMyHistory(); }
otherCids.forEach(cid => {
let s; try { s = window.storeFor(cid); } catch (e) { return; }
if (!s || typeof s.remove !== 'function') return;
try { s.remove('music-library'); } catch (e) {}
try { s.remove('music-playlists'); } catch (e) {}
try { s.remove('music-history'); } catch (e) {}
try { s.remove('music-my-history'); } catch (e) {}
});
store.set('music-merge-done', '1');
if (window.idbGet && window.idbSet && window.idbGetAllKeys) {
const localIds = library.filter(m => m && (m.source === 'local' || (!m.url && m.source !== 'url'))).map(m => m.id);
if (!localIds.length) return;
window.idbGetAllKeys().then(keys => {
const have = new Set(keys || []);
otherCids.forEach(cid => {
const srcPrefix = 'xy-home-v2:' + cid + ':music-file:';
localIds.forEach(id => {
const srcKey = srcPrefix + id;
const dstKey = MUSIC_PREFIX + ':music-file:' + id;
if (have.has(srcKey) && !have.has(dstKey)) {
window.idbGet(srcKey).then(v => {
if (v !== undefined && v !== null) window.idbSet(dstKey, v).catch(() => {});
}).catch(() => {});
}
});
});
}).catch(() => {});
}
}
const DEMO_NOTES = [
[523,523,587,587,659,659,587,523,523,587,587,659,659,587,659,698,784,784,698,698,659,659,587],
[659,659,698,784,784,698,659,587,523,523,587,659,659,587,587,659,784,784,880,880,784,659,587]
];
function genDemoWavJS(idx) {
try {
const sr = 8000, dur = 0.42;
const notes = DEMO_NOTES[idx === 0 ? 0 : 1] || DEMO_NOTES[0];
const total = sr * 14;
const pcm = new Int16Array(total);
let t = 0;
notes.forEach((f) => {
const nStart = Math.floor(t * sr);
const nEnd = Math.min(Math.floor((t + dur) * sr), total);
for (let i = nStart; i < nEnd; i++) {
const tt = (i / sr) - t;
const env = Math.min(1, tt / 0.02) * Math.pow(0.001, Math.max(0, tt - 0.02) / (dur - 0.02));
pcm[i] = Math.max(-1, Math.min(1, Math.sin(2 * Math.PI * f * tt) * env * 0.5)) * 32767;
}
t += dur * 0.9;
});
const n = total;
const wav = new DataView(new ArrayBuffer(44 + n * 2));
const ws = (o, s) => { for (let i = 0; i < s.length; i++) wav.setUint8(o + i, s.charCodeAt(i)); };
ws(0, 'RIFF'); wav.setUint32(4, 36 + n * 2, true); ws(8, 'WAVE');
ws(12, 'fmt '); wav.setUint32(16, 16, true); wav.setUint16(20, 1, true); wav.setUint16(22, 1, true);
wav.setUint32(24, sr, true); wav.setUint32(28, sr * 2, true); wav.setUint16(32, 2, true); wav.setUint16(34, 16, true);
ws(36, 'data'); wav.setUint32(40, n * 2, true);
for (let i = 0; i < n; i++) wav.setInt16(44 + i * 2, pcm[i], true);
const bytes = new Uint8Array(wav.buffer);
let bin = '';
for (let i = 0; i < bytes.length; i += 8192) {
bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
}
return 'data:audio/wav;base64,' + btoa(bin);
} catch (e) { return ''; }
}
function genDemoAudio(idx) {
return new Promise((resolve) => {
const fallback = () => { try { resolve(genDemoWavJS(idx) || ''); } catch (e) { resolve(''); } };
try {
const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
if (!AC) { fallback(); return; }
const sr = 22050;
const ctx = new AC(1, sr * 14, sr);
const notes = DEMO_NOTES[idx === 0 ? 0 : 1] || DEMO_NOTES[0];
let t = ctx.currentTime;
const dur = 0.42;
notes.forEach((f) => {
const osc = ctx.createOscillator();
const g = ctx.createGain();
osc.type = 'sine';
osc.frequency.value = f;
g.gain.setValueAtTime(0, t);
g.gain.linearRampToValueAtTime(0.5, t + 0.02);
g.gain.exponentialRampToValueAtTime(0.001, t + dur);
osc.connect(g);
g.connect(ctx.destination);
osc.start(t);
osc.stop(t + dur + 0.05);
t += dur * 0.9;
});
let cbDone = false;
const finishRender = (buf) => {
if (cbDone) return; cbDone = true;
try {
const ch = buf.getChannelData(0);
const n = ch.length;
const wav = new DataView(new ArrayBuffer(44 + n * 2));
const writeStr = (o, s) => { for (let i = 0; i < s.length; i++) wav.setUint8(o + i, s.charCodeAt(i)); };
writeStr(0, 'RIFF'); wav.setUint32(4, 36 + n * 2, true); writeStr(8, 'WAVE');
writeStr(12, 'fmt '); wav.setUint32(16, 16, true); wav.setUint16(20, 1, true); wav.setUint16(22, 1, true);
wav.setUint32(24, sr, true); wav.setUint32(28, sr * 2, true); wav.setUint16(32, 2, true); wav.setUint16(34, 16, true);
writeStr(36, 'data'); wav.setUint32(40, n * 2, true);
for (let i = 0; i < n; i++) wav.setInt16(44 + i * 2, Math.max(-1, Math.min(1, ch[i])) * 32767, true);
const bytes = new Uint8Array(wav.buffer);
let bin = '';
for (let i = 0; i < bytes.length; i += 8192) {
bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
}
resolve('data:audio/wav;base64,' + btoa(bin));
} catch (e) { fallback(); }
};
try {
const hasPromise = typeof ctx.startRendering === 'function' && ctx.startRendering.length === 0 && 'Promise' in window;
if (hasPromise) {
const rp = ctx.startRendering();
if (rp && typeof rp.then === 'function') rp.then(finishRender).catch(fallback);
else { ctx.oncomplete = (ev) => { try { finishRender(ev.renderedBuffer); } catch (e) { fallback(); } }; }
} else {
ctx.oncomplete = (ev) => { try { finishRender(ev.renderedBuffer); } catch (e) { fallback(); } };
ctx.startRendering();
}
} catch (e) { fallback(); }
} catch (e) { fallback(); }
});
}
const KNOWN_NETEASE = {
'27538343': { name: 'Baby', artist: 'EXO-K' },
'2613048732': { name: 'Moonlit Dream', artist: 'DLSS / shell' }
};
function parseNeteasePageTitle(html) {
if (!html || typeof html !== 'string') return null;
let m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
if (!m) return null;
let title = m[1].trim().replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ');
let duration = 0;
const dm = html.match(/property=["']music:duration["'][^>]*content=["'](\d+)["']/i) || html.match(/content=["'](\d+)["'][^>]*property=["']music:duration["']/i);
if (dm) duration = parseInt(dm[1], 10) || 0;
title = title.replace(/\s*[-－]\s*单曲\s*[-－]\s*网易云音乐\s*$/i, '');
title = title.replace(/\s*[-－]\s*网易云音乐\s*$/i, '');
const parts = title.split(/\s*[-－]\s*/);
if (parts.length >= 2) {
return { name: parts[0].trim(), artist: parts.slice(1).join(' - ').trim(), pic: '', duration: duration };
}
if (parts.length === 1 && parts[0]) {
return { name: parts[0].trim(), artist: '', pic: '', duration: duration };
}
return null;
}
function fetchNeteaseInfo(id, cb) {
const known = KNOWN_NETEASE[String(id)];
if (known) { cb({ name: known.name, artist: known.artist, pic: '' }); return; }
const songPageUrl = 'https://music.163.com/song?id=' + id;
const apis = [
{ url: 'https://api.injahow.cn/meting/?server=netease&type=song&id=' + encodeURIComponent(String(id)), isText: true, parse(t) {
let d; try { d = JSON.parse(t); } catch (e) { return null; }
const s = d && d[0];
return s && s.name ? { name: s.name, artist: s.artist || '', pic: s.pic || '' } : null; } },
{ url: 'https://proxy.cors.sh/' + songPageUrl, isText: true, parse(t) {
return parseNeteasePageTitle(t); } },
{ url: 'https://api.allorigins.win/raw?url=' + encodeURIComponent(songPageUrl), isText: true, parse(t) {
return parseNeteasePageTitle(t); } },
{ url: 'https://api.allorigins.win/raw?url=' + encodeURIComponent('https://music.163.com/api/song/detail/?ids=' + id), isText: true, parse(t) {
let d; try { d = typeof t === 'string' ? JSON.parse(t) : t; } catch(e) { return null; }
if (d && d.songs && d.songs[0]) {
const s = d.songs[0];
const artist = (s.artists || []).map(a => a.name).join('/');
return { name: s.name, artist: artist, pic: (s.album && s.album.picUrl) || '', duration: s.dt ? Math.round(s.dt / 1000) : 0 };
}
return null; } }
];
let idx = 0;
function tryNext() {
if (idx >= apis.length) { cb(null); return; }
const api = apis[idx++];
let controller;
try { controller = new AbortController(); } catch(e) { controller = null; }
const timer = setTimeout(() => { try { controller && controller.abort(); } catch(e){} }, 8000);
fetch(api.url, controller ? { signal: controller.signal } : undefined)
.then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return api.isText ? r.text() : r.json(); })
.then(data => {
clearTimeout(timer);
try {
const res = api.parse(data);
if (res && res.name) cb(res); else tryNext();
} catch (e) { tryNext(); }
})
.catch(() => { clearTimeout(timer); tryNext(); });
}
tryNext();
}
function mochiSafeCancelBody(r) {
try {
var p = r && r.body && r.body.cancel && r.body.cancel();
if (p && typeof p.catch === 'function') p.catch(function () {});
} catch (e) {}
}
function normNeteaseCoverUrl(u) {
var s = String(u || '');
if (!/^https?:\/\/([^/]+\.)?music\.126\.net\//i.test(s)) return s;
return s.replace(/^http:\/\//i, 'https://').replace(/\?.*$/, '') + '?param=300y300';
}
function resolveCoverDirect(url, cb) {
var controller;
try { controller = new AbortController(); } catch (e) { controller = null; }
var timer = setTimeout(function () { try { controller && controller.abort(); } catch (e) {} }, 8000);
fetch(url, controller ? { signal: controller.signal } : undefined)
.then(function (r) {
clearTimeout(timer);
var finalUrl = (r.ok || r.redirected) ? (r.url || '') : '';
setTimeout(function () {
try { controller && controller.abort(); } catch (e) {}
mochiSafeCancelBody(r); // #284：cancel() 拒绝安全（见函数头注释）
cb(finalUrl ? normNeteaseCoverUrl(finalUrl) : String(url));
}, 0);
})
.catch(function () { clearTimeout(timer); cb(String(url)); });
}
function fetchNeteaseCover(id, cb) {
let controller;
try { controller = new AbortController(); } catch (e) { controller = null; }
const timer = setTimeout(() => { try { controller && controller.abort(); } catch (e) {} }, 8000);
fetch('https://api.injahow.cn/meting/?type=song&id=' + encodeURIComponent(String(id)), controller ? { signal: controller.signal } : undefined)
.then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
.then(txt => {
clearTimeout(timer);
try {
const j = JSON.parse(txt);
const pic = (j && j[0] && j[0].pic) || '';
if (pic) { resolveCoverDirect(String(pic), cb); return; }
} catch (e) {}
cb(null);
})
.catch(() => { clearTimeout(timer); fetchNeteaseCoverFallback(id, cb); });
}
function fetchNeteaseCoverFallback(id, cb) {
fetchNeteaseInfo(id, function (info) {
cb(info && info.pic ? normNeteaseCoverUrl(info.pic) : null);
});
}
function extractPlaylistId(line) {
if (!line || typeof line !== 'string') return '';
if (/\.mp3/i.test(line)) return '';
const m = line.match(/playlist[\/?#&!\s]*(?:id=)?(\d+)/i);
return m ? m[1] : '';
}
function extractNeteaseSongId(line) {
if (!line || typeof line !== 'string') return '';
const s = String(line).trim();
if (/^\d+$/.test(s)) return s;
let m = s.match(/[?&]id=(\d+)/);
if (m) return m[1];
m = s.match(/\/(?:song|playlist)\/(\d+)/i);
if (m) return m[1];
m = s.match(/\/(\d{5,})(?:\.mp3)?(?:\?|#|$)/);
if (m) return m[1];
return '';
}
function isNetShortLink(line) {
if (!line || typeof line !== 'string') return false;
return /(?:^|[\s/])163cn\.tv\/[\w-]+/i.test(String(line).trim());
}
function resolveNetShortLink(ln, cb) {
if (typeof cb !== 'function') return;
const target = String(ln).trim().replace(/^http:\/\//i, 'https://');
let called = false;
const done = (id) => {
if (called) return;
called = true;
clearTimeout(hardTimer);
cb(id || '');
};
const prox = [
{ p: 'https://proxy.cors.sh/', enc: false },
{ p: 'https://api.allorigins.win/raw?url=', enc: true }
];
let pending = prox.length;
const hardTimer = setTimeout(done, 8000);
prox.forEach((pr) => {
let controller;
try { controller = new AbortController(); } catch (e) { controller = null; }
const timer = setTimeout(() => { try { controller && controller.abort(); } catch (e) {} }, 7000);
fetch(pr.p + (pr.enc ? encodeURIComponent(target) : target), controller ? { signal: controller.signal } : undefined)
.then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
.then(txt => {
clearTimeout(timer);
let m = String(txt || '').match(/music\.163\.com[^"'<>]*?\/song[^"'<>]*?(?:id=)?(\d{5,})/i);
if (!m) m = String(txt || '').match(/(?:song[\/?#]+id=|song\/)[^"'<>]{0,40}?(\d{5,})/i);
if (m && m[1]) { done(m[1]); }
else if (--pending <= 0) { done(''); }
})
.catch(() => { clearTimeout(timer); if (--pending <= 0) { done(''); } });
});
}
function canonicalMetingPicUrl(pic) {
const s = String(pic || '');
if (!s) return '';
const idm = /[?&]type=pic\b/i.test(s) && s.match(/[?&]id=(\d+)/);
if (idm) return 'https://api.injahow.cn/meting/?server=netease&type=pic&id=' + idm[1];
return s.replace(/^http:\/\//i, 'https://');
}
function parseMetingPlaylist(txt) {
let j; try { j = JSON.parse(txt); } catch (e) { return null; }
if (!Array.isArray(j) || !j.length) return null;
const list = [];
j.forEach(t => {
if (!t) return;
const mid = String(t.url || '').match(/type=url&id=(\d+)/);
const url = mid ? neteaseMetingUrl(mid[1]) : (t.url || '');
if (!url) return;
list.push({
neteaseId: mid ? mid[1] : '',
name: t.name || t.title || '',
artist: t.artist || t.author || '',
cover: canonicalMetingPicUrl(t.pic),
url: url,
duration: 0
});
});
return list.length ? { list: list } : null;
}
function parseOfficialPlaylist(txt) {
let j; try { j = JSON.parse(txt); } catch (e) { return null; }
const pl = j && j.playlist;
if (!pl || !Array.isArray(pl.tracks) || !pl.tracks.length) return null;
const list = [];
pl.tracks.forEach(s => {
if (!s || !s.id) return;
list.push({
neteaseId: String(s.id),
name: s.name || '',
artist: ((s.ar || []).map(a => a.name).filter(Boolean).join('/')),
cover: String((s.al && s.al.picUrl) || '').replace(/^http:\/\//i, 'https://'),
url: neteaseMetingUrl(s.id),
duration: s.dt ? Math.round(s.dt / 1000) : 0,
fee: s.fee
});
});
return list.length ? { list: list, total: parseInt(pl.trackCount, 10) || 0 } : null;
}
var NETEASE_TRACKS_TRUNC = 10;
function fetchNeteasePlaylist(id, cb) {
const apiUrl = 'https://music.163.com/api/v6/playlist/detail?id=' + encodeURIComponent(String(id)) + '&n=1000&s=8';
const pid = encodeURIComponent(String(id));
const sources = [
{ url: 'https://api.qijieya.cn/meting/?server=netease&type=playlist&id=' + pid, parse: parseMetingPlaylist },
{ url: 'https://api.injahow.cn/meting/?type=playlist&id=' + pid, parse: parseMetingPlaylist },
{ url: 'https://proxy.cors.sh/' + apiUrl, parse: parseOfficialPlaylist },
{ url: 'https://api.allorigins.win/raw?url=' + encodeURIComponent(apiUrl), parse: parseOfficialPlaylist }
];
const results = [];
let pending = sources.length, knownTotal = 0, settled = false, graceTimer = 0, hardTimer = 0;
function bestList() {
let best = null;
results.forEach(r => {
if (!best || r.list.length > best.list.length ||
(r.list.length === best.list.length && r.pri < best.pri)) best = r;
});
return best && best.list;
}
function finish() {
if (settled) return;
settled = true;
clearTimeout(hardTimer); clearTimeout(graceTimer);
const best = bestList();
cb(best && best.length ? best : null, knownTotal);
}
hardTimer = setTimeout(finish, 8000);
sources.forEach((src, pri) => {
let controller;
try { controller = new AbortController(); } catch (e) { controller = null; }
const timer = setTimeout(() => { try { controller && controller.abort(); } catch (e) {} }, 7000);
let called = false;
const done = () => { if (called) return; called = true; clearTimeout(timer); if (--pending <= 0) finish(); };
fetch(src.url, controller ? { signal: controller.signal } : undefined)
.then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
.then(txt => {
let res = null;
try { res = src.parse(txt); } catch (e) { res = null; }
if (res && res.list && res.list.length) {
res.pri = pri;
results.push(res);
if (res.total) knownTotal = Math.max(knownTotal, res.total);
const n = bestList().length;
if (knownTotal && n >= knownTotal) { done(); finish(); return; }
if (n !== NETEASE_TRACKS_TRUNC && !graceTimer) graceTimer = setTimeout(finish, 1500);
}
done();
})
.catch(() => { done(); });
});
}
function importNeteasePlaylist(id, done, targetPl) {
fetchNeteasePlaylist(id, function (tracks, totalKnown) {
if (!tracks || !tracks.length) { done({ ok: false }); return; }
let added = 0, skipped = 0, vip = 0;
const now = Date.now();
const addedIds = [];
const plId = targetPl || 'default';
tracks.forEach((t, i) => {
if (t.neteaseId && library.some(m => m.neteaseId === t.neteaseId)) { skipped++; return; }
if (t.fee === 1 || t.fee === 4) { vip++; return; } // VIP 专属/需购买专辑：网页外链播不了
const nid = 'sm_pl_' + now + '_' + i + '_' + Math.random().toString(36).substr(2, 4);
library.push({ id: nid, neteaseId: t.neteaseId, name: t.name || '网易云音乐-' + (t.neteaseId || i), artist: t.artist || '', cover: t.cover || '', url: t.url, source: 'url', duration: t.duration || 0, playlistId: plId, addedAt: now });
addedIds.push(nid);
added++;
});
const miss = Math.max(0, (totalKnown || 0) - tracks.length);
done({ ok: true, added: added, skipped: skipped, vip: vip, miss: miss });
if (addedIds.length) enrichImportedDurations(id, addedIds);
});
}
function removeBatchVipSongs(tracks) {
if (!tracks || !tracks.length) return;
const vipIds = tracks.map(m => m.id);
library = library.filter(x => vipIds.indexOf(x.id) < 0);
if (currentId && vipIds.indexOf(currentId) >= 0) { teardownAudio(); currentId = null; updatePlayerBar(); renderLibrary(); }
saveLibrary();
renderPage();
toast('已自动移除 ' + tracks.length + ' 首 VIP/付费歌曲（网页外链无法播放）');
}
function confirmVipViaMeting(id, cb) {
let controller;
try { controller = new AbortController(); } catch (e) { controller = null; }
const timer = setTimeout(() => { try { controller && controller.abort(); } catch (e) {} }, 8000);
fetch(neteaseMetingUrl(id), controller ? { signal: controller.signal } : undefined)
.then(function (r) {
clearTimeout(timer);
var ct = '';
try { ct = (r.headers && r.headers.get('content-type')) || ''; } catch (e) {}
var free = !!(r.redirected || /^audio\//i.test(ct));
setTimeout(function () {
try { controller && controller.abort(); } catch (e) {}
mochiSafeCancelBody(r);
}, 0);
cb(!free);
})
.catch(function () { clearTimeout(timer); cb(false); });
}
function enrichImportedDurations(id, trackIds) {
const missing = trackIds.map(findTrack).filter(m => m && m.neteaseId && !m.duration);
if (!missing.length) return;
fetchV6Durations(id, function (durMap, feeMap) {
if (durMap && Object.keys(durMap).length) {
let any = false;
missing.forEach(m => { if (durMap[m.neteaseId] && !m.duration) { m.duration = durMap[m.neteaseId]; any = true; } });
if (any) { saveLibrary(); renderPage(); }
}
if (feeMap && Object.keys(feeMap).length) {
const vipTracks = trackIds.map(findTrack).filter(m => m && m.neteaseId && (feeMap[m.neteaseId] === 1 || feeMap[m.neteaseId] === 4));
removeBatchVipSongs(vipTracks); // #709：移除逻辑收敛到共享助手（meting 探测兜底同口径）
}
missing.forEach(m => { if (!m.duration) enqueueDurProbe(m); });
});
}
function fetchV6Durations(id, cb) {
const apiUrl = 'https://music.163.com/api/v6/playlist/detail?id=' + encodeURIComponent(String(id)) + '&n=1000&s=8';
const prox = [
{ p: 'https://proxy.cors.sh/', enc: false },
{ p: 'https://api.allorigins.win/raw?url=', enc: true }
];
const out = {};
const fees = {}; // v3.10.x：顺带收集 fee（1=VIP 4=购买专辑）供导入后移除本批 VIP
let settled = false;
const finish = () => { if (settled) return; settled = true; cb(out, fees); };
prox.forEach(pr => {
let controller;
try { controller = new AbortController(); } catch (e) { controller = null; }
const timer = setTimeout(() => { try { controller && controller.abort(); } catch (e) {} }, 6000);
fetch(pr.p + (pr.enc ? encodeURIComponent(apiUrl) : apiUrl), controller ? { signal: controller.signal } : undefined)
.then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
.then(txt => {
clearTimeout(timer);
try {
const j = JSON.parse(txt);
const pl = j && j.playlist;
if (pl && Array.isArray(pl.tracks) && pl.tracks.length) {
pl.tracks.forEach(s => {
if (!s || !s.id) return;
if (s.dt) out[String(s.id)] = Math.round(s.dt / 1000);
fees[String(s.id)] = s.fee;
});
finish();
}
} catch (e) {}
})
.catch(() => { clearTimeout(timer); });
});
setTimeout(finish, 7000);
}
function fetchNeteaseFees(ids, cb) {
if (!ids || !ids.length) { cb({}, false); return; }
const out = {};
const queue = ids.slice();
let settled = false;
let active = 0;
let probed = 0; // 拿到判定（可播/不可播）的歌数；0=一首都没探到=检测失败
const finish = (ok) => { if (settled) return; settled = true; cb(out, ok); };
function probeOneFee(id, done) {
let controller;
try { controller = new AbortController(); } catch (e) { controller = null; }
const timer = setTimeout(() => { try { controller && controller.abort(); } catch (e) {} }, 8000);
fetch(neteaseMetingUrl(id), controller ? { signal: controller.signal } : undefined)
.then(function (r) {
clearTimeout(timer);
var ct = '';
try { ct = (r.headers && r.headers.get('content-type')) || ''; } catch (e) {}
var playable = !!(r.redirected || /^audio\//i.test(ct));
done(playable ? 0 : 1); // 0=免费可播；1=不可播（会员/付费/失效）——响应头即同步记账
setTimeout(function () {
try { controller && controller.abort(); } catch (e) {}
mochiSafeCancelBody(r); // #284：cancel() 拒绝安全（见函数头注释）
}, 0);
})
.catch(function () { clearTimeout(timer); done(null); }); // null=没探到，绝不冒充免费
}
function probeNext() {
while (!settled && active < 8 && queue.length) {
const id = queue.shift();
active++;
probeOneFee(id, function (fee) {
active--;
if (typeof fee === 'number') { out[id] = fee; probed++; }
if (!queue.length && active === 0) finish(probed > 0);
else probeNext();
});
}
if (settled && active === 0) finish(probed > 0);
}
probeNext();
setTimeout(function () { finish(probed > 0); }, 30000);
}
let vipCleanBusy = false; // #254 逐首探测在大库上可持续数十秒，防连点叠加多轮请求
function openVipClean() {
if (vipCleanBusy) { toast('正在探测中，请稍候…'); return; }
const candidates = library.filter(m => m && m.neteaseId && m.source === 'url');
if (!candidates.length) { toast('音乐库里没有网易云链接歌曲'); return; }
const uniqueIds = [];
candidates.forEach(m => { if (uniqueIds.indexOf(m.neteaseId) < 0) uniqueIds.push(m.neteaseId); });
vipCleanBusy = true;
toast('正在探测 ' + uniqueIds.length + ' 首歌曲的播放可用性…');
fetchNeteaseFees(uniqueIds, (fees, ok) => {
vipCleanBusy = false;
if (!ok || !Object.keys(fees).length) { toast('检测失败：播放探测服务暂不可用，请稍后重试'); return; }
const vip = candidates.filter(m => fees[m.neteaseId] === 1 || fees[m.neteaseId] === 4);
if (!vip.length) { toast('未发现会员/付费歌曲'); return; }
const shown = vip.slice(0, 30);
const more = vip.length - shown.length;
if (!window.openTCPanel) return;
window.openTCPanel('清理会员歌曲', '' +
'<div class="sm-fld-hint" style="margin-bottom:8px">以下 ' + vip.length + ' 首经播放探测不可用（会员/付费歌曲网页外链无法播放，或链接已失效），可移除出音乐库：</div>' +
shown.map(m => '<div class="sm-song" data-id="' + m.id + '">' + songIcoHtml(m) +
'<div class="sm-song-info"><div class="sm-song-name">' + esc(m.name || '未知歌曲') + '</div>' +
'<div class="sm-song-sub">' + esc(m.artist || '未知歌手') + '</div></div></div>').join('') +
(more > 0 ? '<div class="sm-fld-hint" style="margin-top:6px">…还有 ' + more + ' 首，一并移除</div>' : '') +
'<div class="mail-actions"><button class="cc-tool" id="sm-vip-cancel">取消</button><button class="cc-tool" id="sm-vip-ok">移除 ' + vip.length + ' 首</button></div>');
document.getElementById('sm-vip-cancel').addEventListener('click', () => { document.getElementById('tc-mask').hidden = true; });
document.getElementById('sm-vip-ok').addEventListener('click', () => {
const vipIds = vip.map(m => m.id);
library = library.filter(m => vipIds.indexOf(m.id) < 0);
if (currentId && vipIds.indexOf(currentId) >= 0) { teardownAudio(); currentId = null; }
saveLibrary();
document.getElementById('tc-mask').hidden = true;
renderPage();
toast('已移除 ' + vip.length + ' 首会员/付费歌曲');
});
});
}
function updateDurUI(id, dur) {
if (!dur) return;
const txt = fmtDur(dur);
document.querySelectorAll('#music-lib-list .sm-song, #tc-body .sm-song').forEach(row => {
if (row.dataset.id === id) {
const el = row.querySelector('.sm-song-dur');
if (el) el.textContent = txt;
}
});
}
const durProbeQueue = [];
const DUR_PROBE_CONCURRENCY = 4;
let durProbeActive = 0;
function enqueueDurProbe(m) {
if (!m || !m.neteaseId || m.duration > 0) return;
if (durProbeQueue.some(x => x.id === m.id)) return;
durProbeQueue.push(m);
pumpDurProbe();
}
function pumpDurProbe() {
while (durProbeActive < DUR_PROBE_CONCURRENCY && durProbeQueue.length) {
const m = durProbeQueue.shift();
durProbeActive++;
probeOneDuration(m, function () { durProbeActive--; pumpDurProbe(); });
}
}
function probeOneDuration(m, done) {
let tmp = null;
let finished = false;
const timer = setTimeout(() => finish(0), 12000);
function finish(dur) {
if (finished) return;
finished = true;
clearTimeout(timer);
try { if (tmp) { tmp.onerror = null; tmp.onloadedmetadata = null; tmp.removeAttribute('src'); tmp.load(); } } catch (e) {}
if (dur > 0) {
const mm = findTrack(m.id);
if (mm && !mm.duration) {
mm.duration = dur;
saveLibrarySoon();
updateDurUI(m.id, dur);
}
}
done();
}
try {
tmp = new Audio();
try { tmp.referrerPolicy = 'no-referrer'; } catch (e) {}
tmp.preload = 'metadata';
tmp.onloadedmetadata = function () { finish(tmp.duration || 0); };
tmp.onerror = function () {
finish(0);
if (m && m.neteaseId && /^sm_pl_/.test(m.id) && !m._vipChecked && findTrack(m.id)) {
m._vipChecked = true;
confirmVipViaMeting(m.neteaseId, function (isVip) {
if (!isVip) return;
const mm = findTrack(m.id);
if (mm) removeBatchVipSongs([mm]);
});
}
};
tmp.src = neteaseMetingUrl(m.neteaseId);
} catch (e) { finish(0); }
}
function probeAllMissingDurations() {
libSongsFor(libFilter).slice(0, libRenderShown).forEach(m => { if (m && m.neteaseId && !m.duration) enqueueDurProbe(m); });
}
let coverQueueRunning = false;
const coverQueue = [];
const COVER_CONCURRENCY = 3;
function enqueueCoverFetch(m) {
if (!m || !m.neteaseId || m.cover || m._coverLoading) return;
if (coverQueue.some(x => x.id === m.id)) return;
m._coverLoading = true;
coverQueue.push(m);
if (coverQueue.length <= COVER_CONCURRENCY) runCoverQueue();
}
function runCoverQueue() {
if (coverQueueRunning) return;
coverQueueRunning = true;
const next = () => {
if (!coverQueue.length) { coverQueueRunning = false; return; }
const m = coverQueue.shift();
fetchNeteaseCover(m.neteaseId, (pic) => {
const mm = findTrack(m.id);
if (mm) {
mm._coverLoading = false;
if (pic && !mm.cover) {
mm.cover = pic;
saveLibrarySoon();
updateCoverUI(m.id);
if (mm.id === currentId) setWidgetCover(mm);
}
}
next();
});
};
for (let i = 0; i < COVER_CONCURRENCY; i++) next();
}
function ensureSongCover(m) { enqueueCoverFetch(m); }
function ensureMissingCovers() {
libSongsFor(libFilter).slice(0, libRenderShown).forEach(m => {
if (!m) return;
if (m.neteaseId && !m.cover) enqueueCoverFetch(m);
else if (m.cover && COVER_PROXY_RE.test(m.cover)) enqueueCovMig(m);
});
playlists.forEach(pl => { if (pl && pl.cover && COVER_PROXY_RE.test(pl.cover)) enqueueCovMig(pl); });
}
function updateCoverUI(id) {
const m = findTrack(id);
if (!m || !m.cover) return;
document.querySelectorAll('#music-lib-list .sm-song, #tc-body .sm-song').forEach(row => {
if (row.dataset.id === id) {
const ico = row.querySelector('.sm-song-ico');
if (ico) {
ico.className = 'sm-song-ico has-cov';
ico.style.backgroundImage = 'url(\'' + m.cover + '\')';
ico.innerHTML = '';
}
}
});
}
var COVER_PROXY_RE = /^https?:\/\/api\.injahow\.cn\/meting\/\?[^]*type=pic/i;
const covMigInflight = new Set();
let covMigBusy = false;
const covMigQueue = [];
function enqueueCovMig(m) {
if (!m || !m.cover || !COVER_PROXY_RE.test(m.cover) || covMigInflight.has(m.id)) return;
covMigInflight.add(m.id);
covMigQueue.push(m);
runCovMig();
}
function runCovMig() {
if (covMigBusy) return;
const m = covMigQueue.shift();
if (!m) return;
covMigBusy = true;
resolveCoverDirect(m.cover, function (direct) {
covMigInflight.delete(m.id);
covMigBusy = false;
if (direct && direct !== m.cover && !COVER_PROXY_RE.test(direct)) {
m.cover = direct;
if (String(m.id).indexOf('spl_') === 0) savePlaylists(); else saveLibrarySoon();
syncSnapshotCovers(m.id, direct);
if (findTrack(m.id)) {
updateCoverUI(m.id);
if (m.id === currentId) setWidgetCover(m);
}
}
if (covMigQueue.length) runCovMig();
});
}
function syncSnapshotCovers(sid, cov) {
let hch = false;
history.forEach(x => { if (x && x.trackId === sid && x.cover && COVER_PROXY_RE.test(x.cover)) { x.cover = cov; hch = true; } });
myHistory.forEach(x => { if (x && x.trackId === sid && x.cover && COVER_PROXY_RE.test(x.cover)) { x.cover = cov; hch = true; } });
if (hch) { saveHistory(); saveMyHistory(); }
let tch = false;
const tl = taFavList();
tl.forEach(x => { if (x && x.id === sid && x.cover && COVER_PROXY_RE.test(x.cover)) { x.cover = cov; tch = true; } });
if (tch) saveTaFavList(tl);
}
function importPlaylistIds(ids, cb, targetPl) {
let total = 0, plOk = 0, plFail = 0, skipped = 0, vip = 0, miss = 0;
const next = (i) => {
if (i >= ids.length) { cb({ total: total, plOk: plOk, plFail: plFail, skipped: skipped, vip: vip, miss: miss }); return; }
importNeteasePlaylist(ids[i], (res) => {
if (res.ok) { plOk++; total += res.added; skipped += res.skipped; vip += res.vip || 0; miss += res.miss || 0; }
else plFail++;
next(i + 1);
}, targetPl);
};
next(0);
}
const OTHER_APP_LINK_HINT = '<b>✕ 不支持其他 App 的分享链接：</b>QQ音乐 / 酷狗 / 酷我 / 咪咕 / B站 / YouTube / Spotify / Apple Music 等 App 的「分享」链接，点开是网页、不是音频文件，导进来也放不出声。要用这些歌，得先把音频文件拿到手机里（走「上传音乐」）。<br>';
const PLAYLIST_LINK_REMIND = '<b style="color:var(--danger-ink,#a32d2d)">⚠ 直接导入网易云歌单链接即可</b><br>';
function triggerUpload() {
if (!window.openTCPanel) { localPlId = 'default'; }
window.openTCPanel('添加本地音乐', '' +
'<div class="sm-form">' +
'<div class="sm-fld"><label>上传到播放列表</label><select class="tc-input" id="sm-local-pl">' + targetPlOptions() + '</select></div>' +
'<div class="sm-fld-hint">选择一首或多首本地音频（mp3 / m4a / aac / ogg / wav / flac）存放进上面的歌单；选「新建歌单」可先建一个歌单再上传。<br>整首音乐已经存在手机里（自己转换 / 无版权保护的下载 / 录音等）时用这里；如果歌还在别的 App 里（QQ音乐 / 酷狗 / B站 等），App 的「分享」链接不能直接导入。<br><span style="color:var(--danger-ink,#a32d2d)"><b>⚠ 文件必须是不加密的标准音频：</b>音乐 App 里下载 / 缓存的歌曲文件大多带了加密，即使扩展名是 .mp3 / .flac / .m4a 也放不出声；无损 .m4a（ALAC 编码）部分浏览器也不支持。举例：QQ音乐和网易云里下载的歌曲都是有加密的，不在QQ音乐和网易云音乐本体应用里播放是无法播放的，只能自己转格式破解后才能在别的应用和本地播放。上传后点一下播放试试，放不出来的建议转成 <b>mp3</b>（兼容性最好）再上传。</span></div>' +
'</div>' +
'<div class="mail-actions"><button class="cc-tool" id="sm-local-cancel">取消</button><button class="cc-tool" id="sm-local-ok">选择文件上传</button></div>');
document.getElementById('sm-local-cancel').addEventListener('click', () => { document.getElementById('tc-mask').hidden = true; });
try {
if (window.mochiFilePickDoor) window.mochiFilePickDoor(document.getElementById('sm-local-ok'), {
id: 'mochi-door-sm-local-ok', owner: 'mochi-music-local-pick',
accept: 'audio/*,.mp3,.m4a,.aac,.ogg,.wav,.flac', multiple: true, veto: 1,
});
} catch (eD) {}
document.getElementById('sm-local-ok').addEventListener('click', () => {
resolveTargetPlSel('sm-local-pl', (pid) => {
localPlId = pid || 'default';
document.getElementById('tc-mask').hidden = true;
window.mochiFilePick({
id: 'mochi-music-local-pick', accept: 'audio/*,.mp3,.m4a,.aac,.ogg,.wav,.flac', multiple: true,
onFiles: (files) => {
if (!files.length) { toast('没有取到音频文件，请再选一次'); return; }
uploadFiles(files);
}
});
});
});
}
function sniffAudioMime(buf) {
try {
if (!(buf instanceof ArrayBuffer) || buf.byteLength < 12) return '';
const u = new Uint8Array(buf, 0, Math.min(16, buf.byteLength));
const ascii = (a, b) => { let s = ''; for (let i = a; i < b && i < u.length; i++) s += String.fromCharCode(u[i]); return s; };
if (ascii(4, 8) === 'ftyp') return 'audio/mp4';
if (ascii(0, 4) === 'fLaC') return 'audio/flac';
if (ascii(0, 4) === 'OggS') return 'audio/ogg';
if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WAVE') return 'audio/wav';
if (ascii(0, 3) === 'ID3') return 'audio/mpeg';
if (u[0] === 0xFF && (u[1] & 0xE0) === 0xE0) return ((u[1] & 0xF6) === 0xF0) ? 'audio/aac' : 'audio/mpeg';
} catch (e) {}
return '';
}
function mimeFromName(n) {
const e = ((/\.([a-z0-9]+)$/i.exec(String(n || '')) || [])[1] || '').toLowerCase();
return { mp3: 'audio/mpeg', m4a: 'audio/mp4', m4b: 'audio/mp4', aac: 'audio/aac', ogg: 'audio/ogg', oga: 'audio/ogg', opus: 'audio/ogg', wav: 'audio/wav', flac: 'audio/flac' }[e] || '';
}
function localFileMime(file, buf) {
return sniffAudioMime(buf) || file.type || mimeFromName(file.name) || 'audio/mpeg';
}
function uploadFiles(files) {
const list = Array.from(files);
if (!list.length) return;
toast('正在上传 ' + list.length + ' 首音乐…');
let idx = 0;
let probeBad = 0; // #700：导入时浏览器就解不动的文件数（加密格式/编码不支持）
const done = () => {
saveLibrary(); renderPage();
if (probeBad) toast('已上传 ' + list.length + ' 首音乐，其中 ' + probeBad + ' 首本机浏览器可能放不了（加密格式或编码不支持）——放不了的建议转成 mp3 再重新上传');
else toast('已上传 ' + list.length + ' 首音乐（点歌曲右侧 ⋯ 可设置封面）');
};
const readFile = (file, cb, failCb) => {
const r1 = new FileReader();
r1.onload = () => { if (r1.result instanceof ArrayBuffer) cb(r1.result, true); else cb(r1.result, false); };
r1.onerror = () => {
const r2 = new FileReader();
r2.onload = () => cb(r2.result, false);
r2.onerror = failCb;
try { r2.readAsDataURL(file); } catch (e) { failCb(); }
};
try { r1.readAsArrayBuffer(file); } catch (e) { failCb(); }
};
const storePayload = (id, file, buf) => {
const payload = buf instanceof ArrayBuffer ? new Blob([buf], { type: localFileMime(file, buf) }) : buf;
const key = MUSIC_PREFIX + ':music-file:' + id;
const toDataUrl = (cb) => {
const fr = new FileReader();
fr.onload = () => cb(fr.result);
fr.onerror = () => cb(null);
const src = payload instanceof Blob ? payload : new Blob([buf], { type: localFileMime(file, buf) });
try { fr.readAsDataURL(src); } catch (e) { cb(null); }
};
const saveToLocal = (dv) => {
if (!dv) { saveLibrarySoon(); return; }
try {
localStorage.setItem(key, dv);
} catch (e) {
try { toast('存储空间不足，部分音乐可能无法播放'); } catch (e2) {}
}
saveLibrarySoon();
};
const saveStrFallback = (dv) => {
if (!dv) { saveLibrarySoon(); return; }
if (window.idbSet) {
window.idbSet(key, dv).then(ok2 => { if (ok2) saveLibrarySoon(); else saveToLocal(dv); }).catch(() => saveToLocal(dv));
} else {
saveToLocal(dv);
}
};
if (!window.indexedDB || !window.idbSet) {
toDataUrl(saveToLocal);
return;
}
window.idbSet(key, payload).then(ok => {
if (ok) { saveLibrarySoon(); return; }
toDataUrl(saveStrFallback);
}).catch(() => {
toDataUrl(saveStrFallback);
});
};
const next = function () {
if (idx >= list.length) { done(); return; }
const file = list[idx++];
if (file.size > 50 * 1024 * 1024) { toast('「' + file.name + '」超过 50MB，已跳过'); next(); return; }
readFile(file, function (buf) {
const id = 'sm_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
const name = file.name.replace(/\.[^.]+$/, '');
const item = { id: id, name: name, artist: '', url: '', source: 'local', duration: 0, playlistId: localPlId || 'default', addedAt: Date.now() };
library.push(item);
const payload = buf instanceof ArrayBuffer ? new Blob([buf], { type: localFileMime(file, buf) }) : buf;
localBlobCache[id] = payload; // v3.29.x 内存缓存：playTrack 同步读取保留用户手势
const tmp = document.createElement('audio');
tmp.preload = 'metadata';
let tmpUrl = null;
let metaTimer = null;
let settled = false;
const cleanupTmp = () => {
try { if (tmpUrl) URL.revokeObjectURL(tmpUrl); } catch(e) {}
try { tmp.src = ''; tmp.load(); } catch(e) {}
};
const finishMeta = () => {
if (settled) return;
settled = true;
if (metaTimer) clearTimeout(metaTimer);
cleanupTmp();
next();
};
tmp.onloadedmetadata = function () {
const m = findTrack(id);
if (m && tmp.duration) { m.duration = tmp.duration; }
finishMeta();
};
tmp.onerror = function () {
probeBad++;
const it = findTrack(id);
if (it) { try { it.probeFail = 1; } catch (e) {} }
finishMeta();
};
metaTimer = setTimeout(finishMeta, 3000);
if (payload instanceof Blob) {
tmpUrl = URL.createObjectURL(payload);
tmp.src = tmpUrl;
} else {
tmp.src = payload;
}
storePayload(id, file, buf);
}, function () { next(); });
};
next();
}
function readCeInput(id) {
const el = document.getElementById(id);
if (!el) return '';
try {
const v = el.value;
if (v !== undefined && v !== null && String(v).trim()) return String(v).trim();
} catch (e) {}
try {
const box = el.__ceBox || (el.parentNode && el.parentNode.querySelector('.ce-box[data-for="' + (el.id || '') + '"]'));
if (box) {
const t = (box.innerText !== undefined ? box.innerText : box.textContent) || '';
if (t.trim()) return t.trim();
}
} catch (e) {}
return '';
}
function targetPlOptions() {
return '<option value="default">我的音乐库</option>' +
playlists.map(p => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('') +
'<option value="__new__">＋ 新建歌单…</option>';
}
function resolveTargetPlaylist(cb) {
const sel = document.getElementById('sm-target-pl');
if (!sel) { cb('default'); return; }
const pid = sel.value;
if (pid === '__new__') {
if (!window.openModal) { cb('default'); return; }
window.openModal('新建歌单', '', (name) => {
name = (name || '').trim();
if (!name) { toast('请输入歌单名称'); return; }
const newId = 'spl_' + Date.now();
playlists.push({ id: newId, name: name, createdAt: Date.now() });
savePlaylists();
cb(newId);
});
} else {
cb(pid);
}
}
function resolveTargetPlSel(selId, cb) {
const sel = document.getElementById(selId);
if (!sel) { cb('default'); return; }
const pid = sel.value;
if (pid === '__new__') {
if (!window.openModal) { cb('default'); return; }
window.openModal('新建歌单', '', (name) => {
name = (name || '').trim();
if (!name) { toast('请输入歌单名称'); return; }
const newId = 'spl_' + Date.now();
playlists.push({ id: newId, name: name, createdAt: Date.now() });
savePlaylists();
cb(newId);
});
} else {
cb(pid);
}
}
function openAddUrl() {
if (!window.openTCPanel) return;
window.openTCPanel('添加链接音乐', '' +
'<div class="sm-form">' +
'<div class="sm-fld"><label>歌曲名称</label><input class="tc-input" id="sm-url-name" placeholder="可留空，识别后自动补全"></div>' +
'<div class="sm-fld"><label>歌手</label><input class="tc-input" id="sm-url-artist" placeholder="可留空"></div>' +
'<div class="sm-fld"><label>网易云歌曲ID 或 链接 / 音乐直链</label><textarea class="tc-input" id="sm-url-link" rows="3" placeholder="如 2064961530&#10;或 https://music.163.com/#/song?id=xxx&#10;每行一个，支持批量"></textarea></div>' +
'<div class="sm-fld"><label>导入到歌单</label><select class="tc-input" id="sm-target-pl">' + targetPlOptions() + '</select></div>' +
'<div class="sm-fld-hint">' + PLAYLIST_LINK_REMIND + '<b>可填 3 类：</b>① 网易云歌曲数字 ID（如 2064961530）；② <b>完整网易云链接</b>（如 music.163.com/#/song?id=xxx、song/media/outer/url?id=xxx.mp3、分享短链 163cn.tv/xxx），都会自动识别导入，不用手动填 ID；③ <b>音频文件直链</b>（点开就是音频本身、以 .mp3 / .m4a 等结尾的 URL，需 https）。支持批量：每行一个 ID 或链接；批量时歌曲名/歌手自动识别，可不填。<br>粘贴歌单分享链接（music.163.com/playlist?id=xxx 或 #/playlist?id=xxx）自动导入整个歌单。<br>' + OTHER_APP_LINK_HINT + '<span style="opacity:.75">⚠ 链接上传的 VIP/付费歌曲无法播放（仅免费歌曲可播）；歌单导入受网络环境影响，失败可稍后重试</span></div>' +
'</div>' +
'<div class="mail-actions"><button class="cc-tool" id="sm-url-cancel">取消</button><button class="cc-tool" id="sm-url-ok">确认添加</button></div>');
document.getElementById('sm-url-cancel').addEventListener('click', () => { document.getElementById('tc-mask').hidden = true; });
document.getElementById('sm-url-ok').addEventListener('click', () => {
let name = readCeInput('sm-url-name');
const artist = readCeInput('sm-url-artist');
const raw = readCeInput('sm-url-link');
if (!raw) { toast('请输入网易云ID或音乐链接'); return; }
resolveTargetPlaylist((targetPl) => {
const lines = raw.split(/\r?\n+/).map(s => s.trim()).filter(Boolean);
if (!lines.length) { toast('请输入网易云ID或音乐链接'); return; }
const isBatch = lines.length > 1;
const playlistIds = [];
const trackLines = [];
lines.forEach(ln => {
const plId = extractPlaylistId(ln);
if (plId) { if (playlistIds.indexOf(plId) < 0) playlistIds.push(plId); }
else trackLines.push(ln);
});
const addLinkLines = (lins, batchMode) => {
let added = 0;
lins.forEach((ln, li) => {
const neteaseId = extractNeteaseSongId(ln);
let url = ln;
let nm = batchMode ? '' : name;
if (neteaseId) {
url = neteaseMetingUrl(neteaseId);
if (!nm) nm = '网易云音乐-' + neteaseId;
}
if (!neteaseId && /^http:\/\//i.test(url)) url = url.replace(/^http:\/\//i, 'https://');
if (!/^(https?:\/\/|file:\/\/|data:|\/)/i.test(url)) return;
const id = 'sm_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6) + '_' + li;
const item = { id: id, neteaseId: neteaseId || '', name: nm, artist: batchMode ? '' : artist, url: url, source: 'url', duration: 0, playlistId: targetPl || 'default', addedAt: Date.now() };
library.push(item);
added++;
if (neteaseId) {
enqueueDurProbe(item);
ensureSongCover(item);
fetchNeteaseInfo(neteaseId, info => {
const m = findTrack(id);
if (m && info && info.name) {
m.name = info.name;
if (info.artist) m.artist = info.artist;
if (info.duration && !m.duration) { m.duration = info.duration; updateDurUI(m.id, m.duration); }
saveLibrary();
renderPage();
if (!batchMode) toast('已识别：' + info.name + (info.artist ? ' - ' + info.artist : ''));
}
});
} else if (isNetShortLink(ln)) {
resolveNetShortLink(ln, rid => {
if (!rid) {
toast('网易云分享链接解析失败：先用浏览器打开这条链接，再把地址栏里 music.163.com/song?id=数字 的完整链接或数字粘贴导入');
return;
}
const m = findTrack(id);
if (m) {
m.neteaseId = rid;
m.url = neteaseMetingUrl(rid);
enqueueDurProbe(m);
ensureSongCover(m);
fetchNeteaseInfo(rid, info => {
const mm = findTrack(id);
if (mm && info && info.name) {
if (!mm.name || /^链接音乐$/.test(mm.name)) mm.name = info.name;
if (info.artist) mm.artist = info.artist;
if (info.duration && !mm.duration) mm.duration = info.duration;
saveLibrary();
renderPage();
if (!batchMode) toast('已识别：' + info.name + (info.artist ? ' - ' + info.artist : ''));
} else {
saveLibrary();
renderPage();
}
});
}
});
}
});
if (!added) return;
saveLibrary();
document.getElementById('tc-mask').hidden = true;
renderPage();
if (!playlistIds.length) toast(batchMode ? '已批量添加 ' + added + ' 首链接音乐' : '链接音乐已添加');
};
if (playlistIds.length) {
toast('正在导入 ' + playlistIds.length + ' 个歌单…');
importPlaylistIds(playlistIds, (res) => {
if (trackLines.length) addLinkLines(trackLines, isBatch);
else { saveLibrary(); document.getElementById('tc-mask').hidden = true; renderPage(); }
let msg = res.total
? '已导入 ' + res.plOk + ' 个歌单 / ' + res.total + ' 首' + (res.skipped ? '（跳过已有 ' + res.skipped + ' 首）' : '')
: '歌单导入失败';
if (res.vip) msg += '（VIP 歌曲 ' + res.vip + ' 首未导入）';
if (res.miss) msg += '（数据源受限，另有 ' + res.miss + ' 首未取到，稍后重导同一链接可补齐）';
if (res.plFail) {
if (!res.total) {
msg += '：可能为私密歌单、已失效或被浏览器拦截';
if (((window.mochiDevice || {}).env || {}).apiBlockedHint) msg += '（当前浏览器可能拦截了音乐 API，可换用 Safari 重试）';
else msg += '，可稍后重试';
} else {
msg += '；' + res.plFail + ' 个失败（可能私密/已失效/被浏览器拦截）';
}
}
toast(msg);
}, targetPl);
return;
}
addLinkLines(lines, isBatch);
});
});
}
function openBatch() {
if (!window.openTCPanel) return;
window.openTCPanel('批量导入音乐', '' +
'<div class="sm-fld-hint" style="margin-bottom:8px">' + PLAYLIST_LINK_REMIND + '<b>支持 3 种导入方式：</b><br>① <b>网易云歌单</b>：直接粘贴歌单分享链接（music.163.com/playlist?id=xxx 或 #/playlist?id=xxx），自动导入整个歌单；<br>② <b>网易云单曲</b>：每行一个歌曲数字 ID（如 2064961530），或<b>直接粘贴完整网易云链接</b>（如 music.163.com/#/song?id=xxx、song/media/outer/url?id=xxx.mp3），自动识别导入，不用手动填 ID；<br>③ <b>本地/直链</b>：按「歌曲名称 / 歌手 / 音乐直链URL」格式粘贴，每首歌空一行分隔（URL 栏同样支持直接贴网易云链接；直链要点开就是音频本身、以 .mp3 等结尾、需 https）。<br>' + OTHER_APP_LINK_HINT + '<br><span style="opacity:.75">⚠ 链接上传的 VIP/付费歌曲无法播放（仅免费歌曲可播）；歌单导入会自动移除 VIP/付费歌曲；歌单导入受网络环境影响（部分手机浏览器可能拦截），失败可稍后重试</span></div>' +
'<textarea id="sm-batch-input" class="tc-input" rows="8" placeholder="网易云歌单链接：https://music.163.com/playlist?id=3778678&#10;网易云单曲链接：https://music.163.com/#/song?id=27538343&#10;或纯数字 ID：27538343&#10;&#10;歌曲名称：Baby&#10;歌手：EXO-K&#10;音乐直链URL：http://music.163.com/song/media/outer/url?id=27538343.mp3"></textarea>' +
'<div class="sm-fld"><label>导入到歌单</label><select class="tc-input" id="sm-target-pl">' + targetPlOptions() + '</select></div>' +
'<div class="mail-actions"><button class="cc-tool" id="sm-batch-cancel">取消</button><button class="cc-tool" id="sm-batch-ok">开始导入</button></div>');
document.getElementById('sm-batch-cancel').addEventListener('click', () => { document.getElementById('tc-mask').hidden = true; });
document.getElementById('sm-batch-ok').addEventListener('click', () => {
const raw = readCeInput('sm-batch-input');
if (!raw) { toast('请输入内容'); return; }
resolveTargetPlaylist((targetPl) => {
const rawLines = raw.split(/\r?\n+/).map(s => s.trim()).filter(Boolean);
const plIds = [];
rawLines.forEach(l => { const pid = extractPlaylistId(l); if (pid && plIds.indexOf(pid) < 0) plIds.push(pid); });
const isLabelLine = (l) => {
if (/^https?:\/\//i.test(l) || /^\/\//.test(l)) return false;
return /^[^:=：＝/]+?[:：＝=]\s*\S+/.test(l);
};
const hasLabels = rawLines.some(isLabelLine);
const units = hasLabels
? raw.split(/\n\s*\n/).map(b => ({ lines: b.split('\n').map(s => s.trim()).filter(Boolean), plain: false }))
: rawLines.filter(l => !extractPlaylistId(l)).map(l => ({ lines: [l], plain: true }));
let added = 0;
units.forEach((unit, ui) => {
let name = '', artist = '', url = '';
if (unit.plain) {
url = unit.lines[0];
} else {
unit.lines.forEach(line => {
const sepMatch = line.match(/^([^:=]+?)(?:[:：＝=])\s*(.+)$/);
if (!sepMatch) {
const t = line.trim();
if (/^\d+$/.test(t) || /^https?:\/\//i.test(t)) url = t;
return;
}
const key = sepMatch[1].replace(/\s+/g, '').toLowerCase();
const val = sepMatch[2].trim();
if (/^(歌曲名称|歌名|名称|name|歌曲)$/.test(key)) name = val;
else if (/^(歌手|艺术家|艺人|artist|演唱)$/.test(key)) artist = val;
else if (/^(音乐直链url|音乐直链|音乐链接|链接|直链|url|音乐url|link)$/.test(key)) url = val;
});
}
if (!url) return;
if (extractPlaylistId(url)) return; // 歌单链接单独走歌单导入，不当作单曲
const neteaseId = extractNeteaseSongId(url);
if (neteaseId) {
url = neteaseMetingUrl(neteaseId);
if (!name) name = '网易云音乐-' + neteaseId; // 只填数字时自动补默认名
}
if (!name) {
const fn = (url.match(/\/([^/?#]+?)(?:\.[^/.?#]+)?$/) || [])[1];
name = fn || '链接音乐';
}
if (!/^(https?:\/\/|file:\/\/|data:|\/)/i.test(url)) return;
if (!neteaseId && /^http:\/\//i.test(url)) url = url.replace(/^http:\/\//i, 'https://');
const nid = 'sm_batch_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6) + '_' + ui;
const item = { id: nid, neteaseId: neteaseId || '', name: name, artist: artist, url: url, source: 'url', duration: 0, playlistId: targetPl || 'default', addedAt: Date.now() };
library.push(item);
added++;
if (neteaseId) {
enqueueDurProbe(item);
ensureSongCover(item);
fetchNeteaseInfo(neteaseId, info => {
const mm = library.find(x => x.id === nid);
if (mm && info && info.name) {
mm.name = info.name;
if (info.artist) mm.artist = info.artist;
if (info.duration && !mm.duration) { mm.duration = info.duration; updateDurUI(mm.id, mm.duration); }
saveLibrary();
renderPage();
}
});
} else if (isNetShortLink(url)) {
resolveNetShortLink(url, rid => {
if (!rid) return;
const bm = library.find(x => x.id === nid);
if (bm) {
bm.neteaseId = rid;
bm.url = neteaseMetingUrl(rid);
enqueueDurProbe(bm);
ensureSongCover(bm);
fetchNeteaseInfo(rid, info => {
const bm2 = library.find(x => x.id === nid);
if (bm2 && info && info.name) {
if (!bm2.name || /^链接音乐$/.test(bm2.name)) bm2.name = info.name;
if (info.artist) bm2.artist = info.artist;
if (info.duration && !bm2.duration) bm2.duration = info.duration;
saveLibrary();
renderPage();
} else {
saveLibrary();
renderPage();
}
});
}
});
}
});
if (!added && !plIds.length) { toast('没有识别到有效歌曲，请检查格式'); return; }
if (plIds.length) {
toast('正在导入 ' + plIds.length + ' 个歌单…');
importPlaylistIds(plIds, (res) => {
saveLibrary();
document.getElementById('tc-mask').hidden = true;
renderPage();
let msg = (added ? '已导入 ' + added + ' 首音乐 + ' : '已导入 ');
if (res.total) {
msg += res.plOk + ' 个歌单 / ' + res.total + ' 首';
} else {
msg += '0 首歌单（可能私密/已失效/被浏览器拦截';
if (((window.mochiDevice || {}).env || {}).apiBlockedHint) msg += '，当前浏览器可能拦截了音乐 API，可换用 Safari 重试';
else msg += '，可稍后重试';
msg += '）';
}
if (res.skipped) msg += '（跳过已有 ' + res.skipped + ' 首）';
if (res.vip) msg += '（VIP 歌曲 ' + res.vip + ' 首未导入）';
if (res.miss) msg += '（数据源受限，另有 ' + res.miss + ' 首未取到，稍后重导同一链接可补齐）';
if (res.plFail && res.total) msg += '；' + res.plFail + ' 个歌单失败（可能私密/已失效/被拦截）';
toast(msg);
}, targetPl);
return;
}
saveLibrary();
document.getElementById('tc-mask').hidden = true;
renderPage();
toast('已导入 ' + added + ' 首音乐');
});
});
}
function renderPlaylists() {
const el = document.getElementById('music-pl-list');
if (!el) return;
const pls = playlists.slice();
const libCount = library.filter(m => !m.playlistId || m.playlistId === 'default').length;
const libItem = '<div class="sm-pl sm-pl-lib" data-pid="default">' +
'<span class="sm-pl-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></span>' +
'<div class="sm-pl-info"><div class="sm-pl-name">我的音乐库</div><div class="sm-pl-sub">' + libCount + ' 首</div></div>' +
'</div>';
el.innerHTML = libItem + pls.map(p => {
const count = library.filter(m => m.playlistId === p.id).length;
const icoCls = p.cover ? 'sm-pl-ico has-cov' : 'sm-pl-ico';
const icoStyle = p.cover ? ' style="background-image:url(\'' + esc(p.cover) + '\')"' : '';
const icoInner = p.cover ? '' : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
return '<div class="sm-pl" data-pid="' + p.id + '">' +
'<span class="' + icoCls + '"' + icoStyle + '>' + icoInner + '</span>' +
'<div class="sm-pl-info"><div class="sm-pl-name">' + esc(p.name) + '</div><div class="sm-pl-sub">' + count + ' 首</div></div>' +
'<button class="sm-pl-edit" data-pid="' + p.id + '" title="编辑歌单"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg></button>' +
'<button class="sm-pl-del" data-pid="' + p.id + '" title="删除歌单"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12"/><path d="M9 7V5a2 2 0 012-2h2a2 2 0 012 2v2"/></svg></button>' +
'</div>';
}).join('');
el.querySelectorAll('.sm-pl').forEach(row => {
row.addEventListener('click', (e) => {
if (e.target.closest('.sm-pl-del') || e.target.closest('.sm-pl-edit')) return;
const pid = row.dataset.pid;
let pl, songs;
if (pid === 'default') {
pl = { name: '我的音乐库' };
songs = library.filter(m => !m.playlistId || m.playlistId === 'default');
} else {
pl = playlists.find(p => p.id === pid);
songs = library.filter(m => m.playlistId === pid);
}
if (!pl || !window.openTCPanel) return;
window.openTCPanel(esc(pl.name), songs.length
? songs.map(m => '<div class="sm-song" data-id="' + m.id + '">' +
songIcoHtml(m) +
'<div class="sm-song-info"><div class="sm-song-name">' + esc(m.name || '未知歌曲') + '</div>' +
'<div class="sm-song-sub">' + esc(m.artist || '未知歌手') + '</div></div>' +
'<span class="sm-song-dur">' + fmtDur(m.duration) + '</span></div>').join('')
: '<div class="ta-empty">这个歌单还没有歌曲</div>');
document.querySelectorAll('#tc-body .sm-song').forEach(s => {
s.addEventListener('click', () => playTrack(s.dataset.id));
});
});
});
el.querySelectorAll('.sm-pl-del').forEach(b => {
b.addEventListener('click', () => {
const pid = b.dataset.pid;
const pl = playlists.find(p => p.id === pid);
if (!pl) return;
if (pl.id === 'spl_default') { toast('默认歌单不能删除'); return; }
if (window.openModal) {
window.openModal('删除歌单「' + pl.name + '」？歌单里的歌曲不会删除', '', () => {
library.forEach(m => { if (m.playlistId === pid) m.playlistId = 'default'; });
playlists = playlists.filter(p => p.id !== pid);
saveLibrary(); savePlaylists(); renderPage();
}, { noInput: true });
}
});
});
el.querySelectorAll('.sm-pl-edit').forEach(b => {
b.addEventListener('click', (e) => { e.stopPropagation(); openPlaylistEditor(b.dataset.pid); });
});
}
function openPlaylistEditor(pid) {
const pl = playlists.find(p => p.id === pid);
if (!pl || !window.openTCPanel) return;
const isDefault = pl.id === 'spl_default';
window.openTCPanel('编辑歌单', '' +
'<div class="sm-fld"><label>歌单名称</label><input class="tc-input" id="sm-pe-name" value="' + String(pl.name || '').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '"></div>' +
'<div class="sm-fld"><label>歌单封面</label>' +
'<div class="sm-cov-row">' +
'<div class="sm-cov-prev' + (pl.cover ? ' has-cov' : '') + '" id="sm-pe-cov-prev"' + (pl.cover ? ' style="background-image:url(\'' + esc(pl.cover) + '\')"' : '') + ' title="点击上传封面"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg></div>' +
'<div class="sm-cov-actions"><button class="cc-tool sm-cov-btn" id="sm-pe-cov-up">上传封面</button><button class="cc-tool sm-cov-btn" id="sm-pe-cov-clear"' + (pl.cover ? '' : ' hidden') + '>清除封面</button></div>' +
'</div></div>' +
'<div class="sm-set-hint">设置封面后，可在「音乐设置」切换桌面小组件显示歌单封面或歌曲封面</div>' +
'<div class="mail-actions">' + (isDefault ? '' : '<button class="cc-tool" id="sm-pe-del">删除歌单</button>') + '<button class="cc-tool" id="sm-pe-cancel">取消</button><button class="cc-tool" id="sm-pe-ok">保存</button></div>');
const covPrev = document.getElementById('sm-pe-cov-prev');
const covUp = document.getElementById('sm-pe-cov-up');
const covClear = document.getElementById('sm-pe-cov-clear');
const covPickOpts = {
id: 'mochi-pl-cover-pick', accept: 'image/*',
onFiles: function (files) {
const f = files && files[0];
if (!f) { toast('没有取到图片，请再选一次'); return; }
compressCover(f, function (dv) {
if (!dv) { toast('封面读取失败，请换一张图片'); return; }
pl.cover = dv;
savePlaylists(); renderPage();
covPrev.classList.add('has-cov');
covPrev.style.backgroundImage = 'url(\'' + dv + '\')';
covClear.hidden = false;
const cur = findTrack(currentId);
if (cur && cur.playlistId === pid && settings.widgetCoverMode === 'playlist') setWidgetCover(cur);
toast('歌单封面已设置');
});
}
};
window.mochiFilePick({ id: 'mochi-pl-cover-pick', accept: 'image/*', noClick: true, onFiles: covPickOpts.onFiles });
const pickCover = () => { try { window.mochiFilePick(covPickOpts); } catch (e) {} };
const onPickBtn = (btn) => {
if (!btn) return;
if (window.mochiFilePickLabel) window.mochiFilePickLabel(btn, document.getElementById('mochi-pl-cover-pick'));
btn.addEventListener('click', (e) => {
const _input = document.getElementById('mochi-pl-cover-pick');
if (_input && window.mochiFilePickGuard) window.mochiFilePickGuard(_input, pickCover);
else pickCover();
});
};
onPickBtn(covUp);
onPickBtn(covPrev);
if (covClear) covClear.addEventListener('click', () => {
pl.cover = '';
savePlaylists(); renderPage();
covPrev.classList.remove('has-cov');
covPrev.style.backgroundImage = '';
covClear.hidden = true;
const cur = findTrack(currentId);
if (cur && cur.playlistId === pid && settings.widgetCoverMode === 'playlist') setWidgetCover(cur);
toast('已清除歌单封面');
});
document.getElementById('sm-pe-cancel').addEventListener('click', () => { document.getElementById('tc-mask').hidden = true; });
document.getElementById('sm-pe-ok').addEventListener('click', () => {
const name = (document.getElementById('sm-pe-name').value || '').trim();
if (name) pl.name = name;
savePlaylists();
document.getElementById('tc-mask').hidden = true;
renderPage();
toast('已保存');
});
const delBtn = document.getElementById('sm-pe-del');
if (delBtn) delBtn.addEventListener('click', () => {
if (!window.openModal) return;
window.openModal('删除歌单「' + pl.name + '」？歌单里的歌曲不会删除', '', () => {
library.forEach(m => { if (m.playlistId === pid) m.playlistId = 'default'; });
playlists = playlists.filter(p => p.id !== pid);
saveLibrary(); savePlaylists(); renderPage();
document.getElementById('tc-mask').hidden = true;
}, { noInput: true });
});
}
const plCreate = document.getElementById('music-pl-create');
if (plCreate) {
plCreate.addEventListener('click', () => {
if (!window.openTCPanel) return;
window.openTCPanel('新建歌单', '' +
'<div class="sm-fld"><label>歌单名称</label><input class="tc-input" id="sm-pl-name" placeholder="歌单名称"></div>' +
'<div class="mail-actions"><button class="cc-tool" id="sm-pl-cancel">取消</button><button class="cc-tool" id="sm-pl-ok">创建</button></div>');
document.getElementById('sm-pl-cancel').addEventListener('click', () => { document.getElementById('tc-mask').hidden = true; });
document.getElementById('sm-pl-ok').addEventListener('click', () => {
const name = (document.getElementById('sm-pl-name').value || '').trim();
if (!name) { toast('请输入歌单名称'); return; }
playlists.push({ id: 'spl_' + Date.now(), name: name, createdAt: Date.now() });
savePlaylists();
document.getElementById('tc-mask').hidden = true;
renderPage();
toast('歌单已创建');
});
});
}
let musicBatch = false;
const batchSel = new Set();
let libFilter = 'all';
const LIB_RENDER_LIMIT = 300;
let libRenderShown = LIB_RENDER_LIMIT;
function libSongsFor(filter) {
if (filter === 'default') return library.filter(m => !m.playlistId || m.playlistId === 'default');
if (filter && filter !== 'all') return library.filter(m => m.playlistId === filter);
return library.slice();
}
function renderLibrary() {
const listEl = document.getElementById('music-lib-list');
const emptyEl = document.getElementById('music-lib-empty');
if (!listEl) return;
const songs = libSongsFor(libFilter);
if (emptyEl) {
emptyEl.hidden = songs.length > 0;
if (!songs.length) {
emptyEl.textContent = libFilter === 'all'
? '还没有音乐，上传本地音乐，建立属于你们的声音陪伴空间（只支持本机音频文件、网易云链接 / 歌单、音频直链；QQ音乐等其他 App 的分享链接不能导入）'
: (libFilter === 'default' ? '还没有未分类的音乐' : '这个歌单还没有歌曲');
}
}
const renderSongs = songs.slice(0, libRenderShown);
listEl.innerHTML = renderSongs.length
? renderSongs.map(m => {
const active = m.id === currentId;
const icon = active && audio && !audio.paused
? '<path d="M7 5.5h3.5v13H7zM13.5 5.5H17v13h-3.5z"/>'
: '<path d="M8 5.5v13l11-6.5z"/>';
const badge = m.source === 'local'
? '<span class="sm-src sm-src-local">本地</span>' + (m.fileLost ? '<span class="sm-src sm-src-bad">文件丢失</span>' : m.probeFail ? '<span class="sm-src sm-src-bad">放不了</span>' : '')
: '<span class="sm-src">网络</span>';
const checked = musicBatch && batchSel.has(m.id) ? ' sel' : '';
const chk = musicBatch ? '<span class="sm-batch-chk"></span>' : '';
return '<div class="sm-song' + (active ? ' active' : '') + checked + '" data-id="' + m.id + '">' +
chk +
songIcoHtml(m, icon) +
'<div class="sm-song-info"><div class="sm-song-name">' + esc(m.name || '未知歌曲') + '</div>' +
'<div class="sm-song-sub">' + esc(m.artist || '未知歌手') + ' · ' + badge + '</div></div>' +
'<span class="sm-song-dur">' + fmtDur(m.duration) + '</span>' +
'<button class="sm-song-more" data-id="' + m.id + '" title="管理"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg></button>' +
'</div>';
}).join('')
: '';
if (songs.length > renderSongs.length) {
const more = document.createElement('div');
more.className = 'sm-load-more';
more.style.cssText = 'text-align:center;padding:14px;color:var(--accent,#e74c5e);font-size:14px;cursor:pointer;border-radius:8px;margin:6px 0;background:rgba(255,255,255,.06)';
more.textContent = '还有 ' + (songs.length - renderSongs.length) + ' 首，点击加载更多';
more.addEventListener('click', () => { libRenderShown += LIB_RENDER_LIMIT; renderLibrary(); });
listEl.appendChild(more);
}
listEl.querySelectorAll('.sm-song').forEach(row => {
row.addEventListener('click', (e) => {
if (musicBatch) {
const id = row.dataset.id;
if (batchSel.has(id)) batchSel.delete(id); else batchSel.add(id);
row.classList.toggle('sel', batchSel.has(id));
updateBatchCount();
return;
}
if (e.target.closest('.sm-song-more')) return;
playTrack(row.dataset.id);
});
});
listEl.querySelectorAll('.sm-song-more').forEach(b => {
b.addEventListener('click', () => openSongMenu(b.dataset.id));
});
}
function renderLibFilter() {
const wrap = document.getElementById('music-lib-filter');
if (!wrap) return;
const unclassified = library.filter(m => !m.playlistId || m.playlistId === 'default');
if (libFilter === 'default' && !unclassified.length) libFilter = 'all';
if (libFilter !== 'all' && libFilter !== 'default' && !playlists.some(p => p.id === libFilter)) libFilter = 'all';
wrap.hidden = !library.length;
const chip = (key, name, count) =>
'<button class="mlf-chip' + (libFilter === key ? ' sel' : '') + '" data-mlf="' + key + '">' +
'<span class="mlf-name">' + name + '</span><span class="mlf-cnt">' + count + '</span></button>';
let html = '<button class="mlf-chip mlf-queue" id="sm-lib-queue" title="查看播放队列">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M3 12h18M3 18h9"/></svg>' +
'<span class="mlf-name">播放列表</span>' + (playQueue.length ? '<span class="mlf-cnt">' + playQueue.length + '</span>' : '') + '</button>';
html += chip('all', '全部音乐', library.length);
if (unclassified.length) html += chip('default', '未分类音乐', unclassified.length);
html += playlists.map(p => chip(p.id, esc(p.name), library.filter(m => m.playlistId === p.id).length)).join('');
wrap.innerHTML = html;
const libQueue = document.getElementById('sm-lib-queue');
if (libQueue) libQueue.addEventListener('click', openQueuePanel);
wrap.querySelectorAll('.mlf-chip').forEach(b => {
b.addEventListener('click', () => {
if (!b.dataset.mlf) return;
if (libFilter === b.dataset.mlf) return;
libFilter = b.dataset.mlf;
libRenderShown = LIB_RENDER_LIMIT; // 切换分类时重置窗口化渲染计数
if (musicBatch) batchSel.clear();
renderLibFilter();
renderLibrary();
updateBatchCount();
});
});
}
function enterBatch() {
musicBatch = true;
batchSel.clear();
renderLibrary();
if (!document.getElementById('music-batch-bar')) {
const bar = document.createElement('div');
bar.id = 'music-batch-bar';
bar.className = 'music-batch-bar';
bar.innerHTML =
'<span class="music-batch-count" id="music-batch-count">已选 0 首</span>' +
'<button class="music-batch-btn" id="mb-all">全选</button>' +
'<button class="music-batch-btn" id="mb-to-pl">加入歌单</button>' +
'<button class="music-batch-btn music-batch-del" id="mb-del">删除</button>' +
'<button class="music-batch-btn" id="mb-exit">退出</button>';
document.body.appendChild(bar);
bar.querySelector('#mb-all').addEventListener('click', () => {
const ids = libSongsFor(libFilter).map(m => m.id);
if (batchSel.size === ids.length && ids.length) batchSel.clear();
else ids.forEach(id => batchSel.add(id));
renderLibrary();
updateBatchCount();
});
bar.querySelector('#mb-del').addEventListener('click', () => {
if (!batchSel.size) { toast('请先勾选歌曲'); return; }
if (window.openModal) {
window.openModal('删除选中的 ' + batchSel.size + ' 首音乐？', '', () => {
library = library.filter(m => !batchSel.has(m.id));
if (window.idbGetAllKeys) {
window.idbGetAllKeys().then(keys => {
keys.filter(k => { for (const id of batchSel) if (k === MUSIC_PREFIX + ':music-file:' + id) return true; return false; })
.forEach(k => { if (window.idbDelete) window.idbDelete(k); });
});
}
if (batchSel.has(currentId)) { teardownAudio(); currentId = null; }
batchSel.clear();
saveLibrary();
renderPage();
updateBatchCount();
toast('已删除');
}, { noInput: true });
}
});
bar.querySelector('#mb-to-pl').addEventListener('click', () => {
if (!batchSel.size) { toast('请先勾选歌曲'); return; }
if (!window.openTCPanel) return;
window.openTCPanel('加入歌单', '<div class="sm-fld"><label>选择歌单</label><select class="tc-input" id="mb-pl-select">' +
playlists.map(p => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('') + '</select></div>' +
'<div class="mail-actions"><button class="cc-tool" id="mb-pl-cancel">取消</button><button class="cc-tool" id="mb-pl-ok">加入</button></div>');
document.getElementById('mb-pl-cancel').addEventListener('click', () => { document.getElementById('tc-mask').hidden = true; });
document.getElementById('mb-pl-ok').addEventListener('click', () => {
const pid = document.getElementById('mb-pl-select').value;
library.forEach(m => { if (batchSel.has(m.id)) m.playlistId = pid; });
saveLibrary();
document.getElementById('tc-mask').hidden = true;
batchSel.clear();
renderPage();
updateBatchCount();
toast('已加入歌单');
});
});
bar.querySelector('#mb-exit').addEventListener('click', exitBatch);
}
document.getElementById('music-batch-bar').hidden = false;
const pb = document.getElementById('sm-player-bar');
if (pb) pb.hidden = true;
updateBatchCount();
}
function exitBatch() {
musicBatch = false;
batchSel.clear();
const bar = document.getElementById('music-batch-bar');
if (bar) bar.hidden = true;
const pb = document.getElementById('sm-player-bar');
if (pb) pb.hidden = !(currentId && audio);
renderLibrary();
}
function updateBatchCount() {
const el = document.getElementById('music-batch-count');
if (el) el.textContent = '已选 ' + batchSel.size + ' 首';
}
function renderHistoryItem(x) {
const t = (!x.mode && x.trackId) ? findTrack(x.trackId) : null;
const cov = (!x.mode && (x.cover || (t && t.cover))) || '';
const ico = cov
? '<span class="sm-his-ico has-cov" style="background-image:url(\'' + esc(cov) + '\')"></span>'
: '<span class="sm-his-ico">' + (x.mode
? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 014-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 01-4 4H3"/></svg>'
: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>') + '</span>';
return '<div class="sm-his">' + ico +
'<div class="sm-his-info"><div class="sm-his-name">' + (x.mode ? esc(window.taFit ? window.taFit(x.triggerType || '播放模式') : (x.triggerType || '播放模式')) : esc(x.trackName || '未知歌曲')) + '</div>' +
'<div class="sm-his-sub">' + fmtDT(x.ts) + (x.mode ? '' : (x.triggerType ? ' · ' + esc(window.taFit ? window.taFit(x.triggerType) : x.triggerType) : '')) + '</div></div></div>';
}
function renderHistory() {
const el = document.getElementById('music-his-list');
if (!el) return;
const subBar = '<div class="sm-his-subtabs">' +
'<button class="sm-his-subtab' + (hisSubTab === 'mine' ? ' sel' : '') + '" data-hissub="mine">我的听歌</button>' +
'<button class="sm-his-subtab' + (hisSubTab === 'ta' ? ' sel' : '') + '" data-hissub="ta">' + (window.taFit ? window.taFit('TA 邀请听歌') : 'TA 邀请听歌') + '</button>' +
'</div>';
if (hisSubTab === 'mine') {
const h = myHistory.slice().reverse();
el.innerHTML = subBar + (h.length
? h.map(renderHistoryItem).join('')
: '<div class="ta-empty">还没有听歌记录，你播放过的歌会记在这里</div>');
} else {
const h = history.slice().reverse();
el.innerHTML = subBar + (h.length
? h.map(renderHistoryItem).join('')
: '<div class="ta-empty">' + (window.taFit ? window.taFit('还没有梦角邀请听歌记录，TA 邀请你一起听歌的记录会出现在这里') : '还没有梦角邀请听歌记录，TA 邀请你一起听歌的记录会出现在这里') + '</div>');
}
el.querySelectorAll('.sm-his-subtab').forEach(btn => {
btn.addEventListener('click', () => {
const v = btn.dataset.hissub;
if (v === hisSubTab) return;
hisSubTab = v;
renderHistory();
});
});
}
function renderPage() {
renderLibFilter();
renderLibrary();
renderPlaylists();
renderFavList();
renderTaFavList();
syncTaFavTab();
renderHistory();
updatePlayerBar();
syncFloatToggle();
}
let curObjectUrl = null;
function revokeObjectUrl() {
if (curObjectUrl) { try { URL.revokeObjectURL(curObjectUrl); } catch (e) {} curObjectUrl = null; }
}
function dataUrlToBlob(dataUrl) {
const manual = () => new Promise((resolve, reject) => {
try {
const m = /^data:([^;,]*)(;base64)?,(.*)$/s.exec(dataUrl);
if (!m) { reject(new Error('bad data url')); return; }
const raw = m[2] ? atob(m[3]) : decodeURIComponent(m[3]);
const bytes = new Uint8Array(raw.length);
for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
resolve(new Blob([bytes], { type: m[1] || 'audio/mpeg' }));
} catch (e) { reject(e); }
});
if (typeof fetch === 'function') {
return fetch(dataUrl).then(r => r.blob()).catch(() => manual());
}
return manual();
}
function blobToDataUrl(blob) {
return new Promise((resolve) => {
const fr = new FileReader();
fr.onload = () => resolve(fr.result || '');
fr.onerror = () => resolve('');
try { fr.readAsDataURL(blob); } catch (e) { resolve(''); }
});
}
function playLocal(m, v) {
if (currentId !== m.id) return;
if (!(v instanceof Blob) && !validAudioSrc(v)) {
toast('播放失败：音频数据无效'); wantPlay = false; clearBgResume(); currentId = null; updatePlayerBar(); renderLibrary();
return;
}
let failoverUsed = false; // 防止 blob:↔dataURL 之间无限切换
let lastErrCode = 0;
const failMsg = () => lastErrCode === 4
? '放不了这个文件：编码不被本机浏览器支持（常见于加密格式或无损 m4a）——建议转成 mp3 再重新上传'
: '播放失败：浏览器无法加载音频';
function startWithSrc(src, isBlob) {
if (currentId !== m.id) return;
lastErrCode = 0;
if (isBlob) { revokeObjectUrl(); curObjectUrl = src; }
audio = createAudio();;
try { audio.addEventListener('error', function () { lastErrCode = (audio && audio.error) ? audio.error.code : 0; }); } catch (e) {}
audio.src = src;
startPlayback(m);
let wd = setTimeout(() => {
wd = null;
if (currentId !== m.id || !audio) return; // 已切歌/已 teardown
if (audio.currentTime > 0) return; // 已在播，blob:/dataURL 成功
if (lastErrCode === 4) { // #700：编码解不动＝重试徒劳，直接精确报错
toast(failMsg());
try { audio.pause(); } catch (e) {}
try { syncPlayIcons(false); } catch (e) {}
return;
}
if (failoverUsed) { // 两种 src 都失败
toast(failMsg());
try { audio.pause(); } catch (e) {}
try { syncPlayIcons(false); } catch (e) {}
return;
}
failoverUsed = true;
teardownAudio();
if (progressTimer) { clearInterval(progressTimer); progressTimer = null; }
if (isBlob) {
const dataUrlP = (v instanceof Blob) ? blobToDataUrl(v) : Promise.resolve(v);
dataUrlP.then(dataUrl => {
if (currentId !== m.id) return;
if (!dataUrl) { toast('播放失败：浏览器无法加载音频'); currentId = null; updatePlayerBar(); renderLibrary(); return; }
startWithSrc(dataUrl, false);
});
} else {
const blobP = (v instanceof Blob) ? Promise.resolve(v) : dataUrlToBlob(v);
blobP.then(blob => {
if (currentId !== m.id) return;
try { startWithSrc(URL.createObjectURL(blob), true); } catch (e) { toast('播放失败：浏览器无法加载音频'); }
}).catch(() => { toast('播放失败：浏览器无法加载音频'); currentId = null; updatePlayerBar(); renderLibrary(); });
}
}, 4000);
if (audio) audio.addEventListener('play', () => { if (wd) { clearTimeout(wd); wd = null; } }, { once: true });
}
if (v instanceof Blob) {
try { startWithSrc(URL.createObjectURL(v), true); } catch (e) { toast('播放失败：浏览器无法加载音频'); }
} else {
startWithSrc(v, false);
}
}
let liveAudioEls = [];
function killAudioEl(a) {
try { a.onended = null; a.onerror = null; a.onloadedmetadata = null; a.onplay = null; a.onpause = null; a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {}
try { if (a.parentNode) a.parentNode.removeChild(a); } catch (e) {}
}
function createAudio() {
liveAudioEls.forEach(killAudioEl);
liveAudioEls = [];
const a = new Audio();
try { a.style.display = 'none'; document.body.appendChild(a); } catch (e) {}
liveAudioEls.push(a);
try { window.__mochiMusic = { el: a, want: function () { return !!wantPlay; } }; } catch (e) {}
return a;
}
function validAudioSrc(v) {
return typeof v === 'string' &&
(/^https?:\/\//i.test(v) || /^blob:/i.test(v) || /^data:/i.test(v));
}
function plausibleLocalValue(v) {
if (v instanceof Blob) return true;
if (typeof v === 'string') return v.length >= 10;
return false;
}
function purgeLocalFile(m) {
try { if (localBlobCache) delete localBlobCache[m.id]; } catch (e) {}
try { store.remove('music-file:' + m.id); } catch (e) {} // 内存缓存+LS+IDB(default 前缀)
try { localStorage.removeItem('xy-home-v2:music-file:' + m.id); } catch (e) {} // 旧 uid 前缀
try { if (window.idbDelete) window.idbDelete('xy-home-v2:music-file:' + m.id); } catch (e) {}
}
function teardownAudio() {
if (audio) { killAudioEl(audio); audio = null; }
liveAudioEls.forEach(killAudioEl);
liveAudioEls = [];
revokeObjectUrl();
playRejected = false;
endedHandled = false;
bufferLatchEl = null; // #795：缓冲锁是「这个元素」的属性，换曲不得继承
disarmAutoResume();
clearBgResume();
clearStallGuard();
bgBrokeAudio = false; // v3.29.x：切歌/停止清后台断流标记
clearTaFavTimer();
cancelTaPause();
if (progressTimer) { clearInterval(progressTimer); progressTimer = null; }
setTimeout(function () {
if (!audio && !currentId) {
try { if (navigator.mediaSession) navigator.mediaSession.playbackState = 'none'; } catch (e) {}
try { document.dispatchEvent(new Event('music-media-release')); } catch (e) {}
}
}, 0);
}
function seedIdxOf(m) {
const seedId = m ? String(m.neteaseId || '') : '';
if (seedId === '2613048732') return 0;
if (seedId === '27538343') return 1;
return -1;
}
let demoFallbackBusy = false; // 防止外链失败 → demo 失败 → 再走 demo 的递归
function playDemoFor(m, seedIdx) {
genDemoAudio(seedIdx).then(d => {
if (!d) { toast('播放失败：网络链接可能已失效，或该歌曲为VIP付费歌曲'); demoFallbackBusy = false; wantPlay = false; clearBgResume(); return; }
try { window.idbSet(MUSIC_PREFIX + ':music-file:' + m.id, d); } catch (e) {}
demoFallbackBusy = false;
if (currentId !== m.id) return;
teardownAudio();
if (progressTimer) { clearInterval(progressTimer); progressTimer = null; }
playLocal(m, d);
});
}
function startPlayback(m) {
if (!audio) return;
const el = audio; // #795：本条链路的所有异步回调只认这个元素（切歌后旧元素的拒绝回调不得动新歌）
el.preload = 'auto';
setupHandlers(m);
if (callHoldPending) { try { syncPlayIcons(false); } catch (e) {} return; }
wantPlay = true; // v3.10.x：用户点播/切歌＝意图播放（外部打断时自动续播的依据）
const p = el.play();
if (p && p.catch) {
p.catch((err) => {
if (!audio || el !== audio) return;
if (err && err.name !== 'NotAllowedError') {
if (httpsRetrying || demoFallbackBusy) return;
if (document.hidden) {
bgBrokeAudio = true;
playRejected = true;
scheduleBgResume();
return;
}
if (m && m.neteaseId && !m._httpsRetried) {
if (retryWithHttpsUrl(m)) return;
}
demoFallbackOrError(m);
return;
}
try { el.muted = true; } catch (e) {}
const p2 = el.play();
if (p2 && p2.then) {
p2.then(() => {
if (el === audio) el.muted = false; // 静音解锁成功 → 恢复出声（过期元素不动）
playRejected = false;
clearStallGuard();
disarmAutoResume();
try { syncPlayIcons(true); } catch (e) {}
}).catch((e2) => {
if (el === audio) { try { el.muted = false; } catch (e) {} }
handlePlayReject(e2);
});
} else {
handlePlayReject(err);
}
});
}
armStallGuard(m);
updatePlayerBar();
renderLibrary();
startProgress();
addMyRecord(m.id);
scheduleTaFavCheck(m);
scheduleTaPauseIfLucky();
updateMediaSession(true);
}
let autoResumeArmed = false;
function armAutoResume() {
if (autoResumeArmed) return;
autoResumeArmed = true;
const retry = function () {
disarmAutoResume();
if (!currentId) return;
if (httpsRetrying || demoFallbackBusy) return;
const m = findTrack(currentId);
if (!m) return;
if (m.source === 'local' || (!m.url && m.source !== 'url')) {
try { playTrack(currentId); } catch (e) {}
return;
}
try { if (audio) { audio.pause(); audio.onended = null; audio.onerror = null; audio.onloadedmetadata = null; audio.onplay = null; audio.onpause = null; if (audio.parentNode) audio.parentNode.removeChild(audio); } } catch (e) {}
audio = createAudio();
try { audio.referrerPolicy = 'no-referrer'; } catch (e) {}
audio.preload = 'auto';
setupHandlers(m);
audio.src = m.url;
const p2 = audio.play();
if (p2 && p2.catch) p2.catch(function () { armAutoResume(); });
};
document.addEventListener('pointerdown', retry, true);
document.addEventListener('touchend', retry, true);
document.addEventListener('click', retry, true);
document._mochiAutoResume = retry;
}
function disarmAutoResume() {
autoResumeArmed = false;
const retry = document._mochiAutoResume;
if (!retry) return;
document._mochiAutoResume = null;
document.removeEventListener('pointerdown', retry, true);
document.removeEventListener('touchend', retry, true);
document.removeEventListener('click', retry, true);
}
let wantPlay = false;
let bgBrokeAudio = false;
try {
Object.defineProperty(window, '__musicWantPlay', {
configurable: true,
get: function () { return wantPlay; }
});
} catch (e) {}
let bgResumeTimers = [];
let bgResumeFails = 0; // 连续补播失败计数（死链/持续拦截时封顶，防止看门狗无限拉取）
let bgResumeFailAt = 0; // 最近一次补播失败时刻；封顶后冷却 60s 清零重试一轮，后台不永久放弃
function clearBgResume() {
bgResumeTimers.forEach(clearTimeout);
bgResumeTimers = [];
}
function keepBgResumeAlive() {
if (!wantPlay || callHoldPending) return;
scheduleBgResume();
}
function scheduleBgResume() {
clearBgResume();
[300, 1500, 5000, 12000].forEach(function (d) {
bgResumeTimers.push(setTimeout(function () { tryResumePlayback(); }, d));
});
bgResumeTimers.push(setTimeout(keepBgResumeAlive,12000));
}
function tryResumePlayback() {
if (!wantPlay || callHoldPending) return;
if (bgResumeFails >= 6) {
if (Date.now() - bgResumeFailAt < 60000) return;
bgResumeFails = 0;
}
if (taPauseActive) return;
if (httpsRetrying || demoFallbackBusy) return;
const m = findTrack(currentId);
if (!m) { wantPlay = false; return; }
if (!audio || audio.ended) {
rebuildAndPlay(m);
return;
}
if (!audio.paused) return;
const el = audio; // #795：补播链路同样只认发起时的元素
const p = el.play();
if (p && p.then) {
p.then(function () { bgResumeFails = 0; }).catch(function () {
if (!audio || el !== audio) return; // v3.28.x：回调异步期间可能已 teardown（换源/切歌/停止）；#795 收紧成元素身份
try { el.muted = true; } catch (e) {}
const p2 = el.play();
if (p2 && p2.then) {
p2.then(function () { try { if (el === audio) el.muted = false; } catch (e) {} bgResumeFails = 0; })
.catch(function () { bgResumeFails++; bgResumeFailAt = Date.now(); rebuildAndPlay(m); });
} else { bgResumeFails++; bgResumeFailAt = Date.now(); rebuildAndPlay(m); }
});
}
}
function rebuildAndPlay(m) {
if (!wantPlay || !currentId || currentId !== m.id) return;
if (!(m.source === 'url' && m.url)) return; // 本地 Blob 歌只走原元素续播
try { if (audio) { audio.onended = null; audio.onerror = null; audio.onloadedmetadata = null; audio.onplay = null; audio.onpause = null; audio.pause(); if (audio.parentNode) audio.parentNode.removeChild(audio); } } catch (e) {}
audio = createAudio();
try { audio.referrerPolicy = 'no-referrer'; } catch (e) {}
audio.preload = 'auto';
setupHandlers(m);
audio.src = m.url;
const p = audio.play();
if (p && p.catch) p.catch(function () { bgResumeFails++; bgResumeFailAt = Date.now(); });
}
function resumeOnForeground() {
if (bgBrokeAudio && wantPlay && currentId && !callHoldPending && !taPauseActive && !httpsRetrying && !demoFallbackBusy) {
bgBrokeAudio = false;
try { playTrack(currentId); } catch (e) {}
return;
}
bgBrokeAudio = false;
try { tryResumePlayback(); } catch (e) {}
}
['visibilitychange', 'focus'].forEach(function (ev) {
document.addEventListener(ev, function () {
if (document.visibilityState !== 'visible') return;
failMap = {}; bgResumeFails = 0; // v3.x：从别的应用切回浏览器时，后台停滞触发的播放失败不算连续失败，避免误报"会员/移出"；v3.26.x：补播失败封顶一并清零，回前台才真正发起续播
setTimeout(resumeOnForeground, 200);
});
});
window.addEventListener('pageshow', function () {
failMap = {}; bgResumeFails = 0; // v3.26.x：见 visibilitychange 同款——回前台重置补播失败封顶
setTimeout(resumeOnForeground, 200);
});
setInterval(function () {
try { if (document.hidden) tryResumePlayback(); } catch (e) {}
}, 10000);
let lastGestureAt = 0;
['pointerdown', 'touchend', 'keydown', 'mousedown'].forEach(function (ev) {
document.addEventListener(ev, function () { lastGestureAt = Date.now(); }, { capture: true, passive: true });
});
function recentUserGesture() { return Date.now() - lastGestureAt < 4000; }
function handlePlayReject(err) {
playRejected = true;
if (httpsRetrying || demoFallbackBusy) return;
const blocked = !err ||
err.name === 'NotAllowedError' ||
/NotAllowedError/i.test(String(err.message || ''));
if (recentUserGesture()) {
if (blocked) {
toast('点击播放被浏览器拦截，请再点一下屏幕继续播放');
} else {
const cm = findTrack(currentId);
toast(cm && cm.source === 'url' && cm.url
? '在线歌曲加载失败：可能为会员歌曲、链接失效，或网络无法访问音乐源；可换一首或切换网络试试'
: '播放失败，请再点一下屏幕重试');
}
armAutoResume();
} else {
armAutoResume();        // 用户下次任意触摸即恢复（不弹提示）
scheduleBgResume();     // 定时补播先试，多数自动切歌场景直接救回
}
}
let stallTimer = null;
let playRejected = false;
function mediaStillLoading(a) {
if (!a) return false;
try {
return a.readyState > 0 || (a.buffered && a.buffered.length > 0) || a.networkState === 2;
} catch (e) { return false; }
}
let bufferLatchEl = null;
function musicBuffering() {
if (!audio || audio.paused) return false;
if (bufferLatchEl === audio) return true;
try {
return !(audio.readyState >= 3 || (audio.buffered && audio.buffered.length > 0));
} catch (e) { return false; }
}
function clearStallGuard() {
if (stallTimer) { clearTimeout(stallTimer); stallTimer = null; }
}
function armStallGuard(m) {
clearStallGuard();
if (!m || (m.source !== 'url' && !m.url)) return;
const armedEl = audio; // #795：守卫认元素身份——同一首歌换源重建后，旧定时器不得再动新元素
stallTimer = setTimeout(function () {
stallTimer = null;
try {
if (!audio || armedEl !== audio) return;
if (currentId !== m.id) return;
if (audio.currentTime > 0) return;
if (playRejected) return; // 等手势恢复播放，不误判外链失败
if (audio.paused) return; // 用户主动暂停，不兜底
try {
if (mediaStillLoading(audio)) {
syncPlayIcons(true); // 补一次刷新：让守卫与界面每次都回到同一口径
armStallGuard(m);
return;
}
} catch (e) {}
if (m && m.neteaseId && !httpsRetrying) {
if (retryWithHttpsUrl(m)) return;
}
const idx = seedIdxOf(m);
if (idx >= 0 && !demoFallbackBusy) {
demoFallbackBusy = true;
toast('外链播放失败，已改用内置示例旋律');
playDemoFor(m, idx);
} else if (idx < 0) {
offerRemoveDamagedSong(m);
}
} catch (e) {}
}, 12000);
}
function neteaseMetingUrl(id) {
return 'https://api.injahow.cn/meting/?type=url&id=' + encodeURIComponent(String(id));
}
function resolveNeteaseDirectUrl(m, cb) {
try {
let controller;
try { controller = new AbortController(); } catch (e) { controller = null; }
const timer = setTimeout(() => { try { controller && controller.abort(); } catch (e) {} }, 8000);
fetch(neteaseMetingUrl(m.neteaseId), controller ? { signal: controller.signal } : undefined)
.then(function (r) {
clearTimeout(timer);
var ct = '';
try { ct = (r.headers && r.headers.get('content-type')) || ''; } catch (e) {}
var ok = !!(r.redirected || /^audio\//i.test(ct));
var finalUrl = ok ? ((r.url || '').replace(/^http:/i, 'https:')) : null;
setTimeout(function () {
try { controller && controller.abort(); } catch (e) {}
mochiSafeCancelBody(r); // #284：cancel() 拒绝安全（见函数头注释）
cb(finalUrl);
}, 0);
})
.catch(function () { clearTimeout(timer); cb(null); });
} catch (e) { cb(null); }
}
let httpsRetrying = false;
function neteaseOuterUrl(id) {
return 'https://music.163.com/song/media/outer/url?id=' + encodeURIComponent(String(id));
}
function retryWithHttpsUrl(m) {
if (httpsRetrying || !m || !m.neteaseId || m._httpsRetried) return false;
m._httpsRetried = true;
httpsRetrying = true;
toast('正在获取完整版直链…');
try {
if (audio) { audio.onerror = null; audio.onended = null; audio.onloadedmetadata = null; }
} catch (e) {}
teardownAudio();
resolveNeteaseDirectUrl(m, function (directUrl) {
httpsRetrying = false;
if (currentId !== m.id) { demoFallbackOrError(m); return; }
if (!wantPlay || callHoldPending) { teardownAudio(); try { syncPlayIcons(false); } catch (e) {} return; }
audio = createAudio();
try { audio.referrerPolicy = 'no-referrer'; } catch (e) {}
if (directUrl) {
audio.src = directUrl;
} else {
audio.src = neteaseOuterUrl(m.neteaseId);
}
startPlayback(m);
});
return true;
}
function offerRemoveDamagedSong(m) {
if (!m) return;
if (document.hidden) { bgBrokeAudio = true; return; } // v3.26.x：后台冻结/断流误触发 onerror，不弹「移出」窗不计数；v3.29.x：标记后台断流，切回前台重建
wantPlay = false; clearBgResume(); // v3.10.x：真失败＝停止意图，不再自动续播
try { if (audio) audio.pause(); } catch (e) {}
try { syncPlayIcons(false); } catch (e) {}
const cnt = (failMap[m.id] || 0) + 1;
failMap[m.id] = cnt;
if (cnt < 2) {
try { toast('播放失败（可能为会员/失效歌曲），可以在播放列表换一首歌试试'); } catch (e) {}
return;
}
if (!window.openModal) return;
try {
window.openModal('「' + (m.name || '这首歌') + '」播放失败', '', () => {
library = library.filter(function (x) { return x.id !== m.id; });
if (currentId === m.id) { teardownAudio(); currentId = null; }
saveLibrary();
renderPage();
toast('已移出音乐库');
}, { noInput: true, staticText: '连续播放失败，可能是会员/付费歌曲或链接已失效。可以在播放列表换一首歌点击播放恢复播放，或把它移出音乐库。' });
} catch (e) {}
}
function demoFallbackOrError(m) {
const idx = seedIdxOf(m);
if (idx >= 0 && !demoFallbackBusy) {
demoFallbackBusy = true;
toast('外链播放失败，已改用内置示例旋律');
playDemoFor(m, idx);
return;
}
if (idx >= 0) return; // 兜底合成/播放进行中，静默等待结果
offerRemoveDamagedSong(m);
}
let endedHandled = false;
function handleEnded() {
if (endedHandled) return;
endedHandled = true;
revokeObjectUrl();
if (playQueue.length) { next(); return; }
let handled = false;
try { handled = maybeTAAutoAction(); } catch(e) {}
if (!handled) next();
}
function checkAutoEnd() {
if (!audio || endedHandled || audio.paused) return;
if (audio.ended) { handleEnded(); return; }
const d = audio.duration;
if (!d || !isFinite(d)) {
try {
if (audio.buffered && audio.buffered.length > 0) {
const end = audio.buffered.end(audio.buffered.length - 1);
if (end > 1 && audio.currentTime >= end - 0.3) handleEnded();
}
} catch (e) {}
return;
}
if (audio.currentTime > 0 && audio.currentTime >= d - 0.15) handleEnded();
}
function updateMediaSession(playing) {
try {
if (!('mediaSession' in navigator) || !navigator.mediaSession) return;
const m = findTrack(currentId);
if (!m) return;
if (window.MediaMetadata) {
const artwork = m.cover ? [{ src: m.cover, sizes: '512x512', type: 'image/jpeg' }] : [];
navigator.mediaSession.metadata = new window.MediaMetadata({
title: m.name || '未知歌曲',
artist: m.artist || '未知歌手',
album: 'Mochi 音乐',
artwork: artwork
});
}
try { navigator.mediaSession.playbackState = playing ? 'playing' : 'paused'; } catch (e) {}
try {
navigator.mediaSession.setActionHandler('play', function () { try { toggle(); } catch (e) {} });
navigator.mediaSession.setActionHandler('pause', function () { try { toggle(); } catch (e) {} });
navigator.mediaSession.setActionHandler('nexttrack', function () { try { next(); } catch (e) {} });
navigator.mediaSession.setActionHandler('previoustrack', function () { try { prev(); } catch (e) {} });
} catch (e) {}
try {
navigator.mediaSession.setActionHandler('seekbackward', function (d) { try { if (audio) audio.currentTime = Math.max(0, audio.currentTime - ((d && d.seekOffset) || 10)); } catch (e) {} });
navigator.mediaSession.setActionHandler('seekforward', function (d) { try { if (audio) audio.currentTime = Math.min(isFinite(audio.duration) ? audio.duration : Infinity, audio.currentTime + ((d && d.seekOffset) || 10)); } catch (e) {} });
navigator.mediaSession.setActionHandler('seekto', function (d) { try { if (audio && d && isFinite(d.seekTime)) audio.currentTime = Math.max(0, Math.min(isFinite(audio.duration) ? audio.duration : Infinity, d.seekTime)); } catch (e) {} });
navigator.mediaSession.setActionHandler('stop', function () { try { stopFromMediaSession(); } catch (e) {} });
} catch (e) {}
try { syncMediaPosition(); } catch (e) {}
try { window.__musicPlaying = playing; } catch (e) {}
} catch (e) {}
}
function syncMediaPosition() {
try {
if (!('mediaSession' in navigator) || !navigator.mediaSession || !navigator.mediaSession.setPositionState) return;
if (!audio || !isFinite(audio.duration) || audio.duration <= 0) return;
navigator.mediaSession.setPositionState({
duration: audio.duration,
playbackRate: audio.playbackRate > 0 ? audio.playbackRate : 1,
position: Math.min(Math.max(audio.currentTime, 0), audio.duration)
});
} catch (e) {}
}
function stopFromMediaSession() {
wantPlay = false;
clearBgResume();
teardownAudio();
currentId = null;
updatePlayerBar();
renderLibrary();
}
function setupHandlers(m) {
const el = audio;
el.onended = function () { if (el !== audio) return; handleEnded(); };
el.onerror = function () {
if (el !== audio) return;
if (document.hidden) bgBrokeAudio = true;
if (m && m.neteaseId && !httpsRetrying) {
if (retryWithHttpsUrl(m)) return;
}
if (httpsRetrying) return; // 正在拉直链，等结果
demoFallbackOrError(m);
};
el.onloadedmetadata = function () {
if (el !== audio) return;
const dur = el.duration || 0;
const el2 = document.getElementById('sm-pb-dur');
if (el2) el2.textContent = fmtDur(dur);
if (m && dur) { m.duration = dur; saveLibrary(); updateDurUI(m.id, dur); }
if (playRejected && currentId === m.id) {
playRejected = false;
try { el.muted = true; } catch (e) {}
const p2 = el.play();
if (p2 && p2.then) {
p2.then(() => { if (el === audio) el.muted = false; }).catch(() => {
playRejected = true;
try { syncPlayIcons(false); } catch (e) {}
armAutoResume();
});
} else { armAutoResume(); }
}
};
el.ontimeupdate = function () { if (el !== audio) return; try { syncMediaPosition(); } catch (e) {} };
el.addEventListener('waiting', function () { if (el !== audio) return; bufferLatchEl = el; syncPlayIcons(!el.paused); });
el.addEventListener('stalled', function () { if (el !== audio) return; bufferLatchEl = el; syncPlayIcons(!el.paused); });
el.addEventListener('playing', function () { if (el !== audio) return; bufferLatchEl = null; syncPlayIcons(true); });
el.addEventListener('canplay', function () { if (el !== audio) return; bufferLatchEl = null; syncPlayIcons(!el.paused); });
el.onplay = function () { if (el !== audio) return; playRejected = false; bgResumeFails = 0; bufferLatchEl = null; clearStallGuard(); disarmAutoResume(); clearBgResume(); bgBrokeAudio = false; wantPlay = true; syncPlayIcons(true); if (m) failMap[m.id] = 0; try { if (navigator.mediaSession) navigator.mediaSession.playbackState = 'playing'; } catch (e) {} try { window.__musicPlaying = true; } catch (e) {} // #700：真播出来＝导入时的「放不了」探测是误报，自愈清除
if (m && m.probeFail) { try { delete m.probeFail; saveLibrary(); renderLibrary(); } catch (e) {} }; // v3.28.x：每次真正出声都重新绑定歌曲媒体条——后台短暂打断被 bg-keep 接管媒体会话（元数据换成「Mochi 后台保活」）后，恢复播放时若不重设歌曲元数据，通知栏媒体条会停在保活条或直接消失
try { updateMediaSession(true); } catch (e) {} };
el.onpause = function () { if (el !== audio) return; syncPlayIcons(false); try { if (navigator.mediaSession) navigator.mediaSession.playbackState = (wantPlay && !callHoldPending) ? 'playing' : 'paused'; } catch (e) {} try { window.__musicPlaying = false; } catch (e) {} // v3.28.x：外部打断（还想播）保持 playbackState='playing'，避免 Chrome 把页面当闲置标签冻结、通知栏媒体条消失；仅用户主动暂停才标 'paused'。v3.10.x：非用户暂停（后台省电/音频焦点抢占/系统打断）→ 定时补播反击
if (wantPlay && !callHoldPending && !taPauseActive) scheduleBgResume(); };
}
function playTrack(id, fromWidget) {
const m = findTrack(id);
if (!m) return;
markFloatSource(fromWidget);
cancelTaPause();
if (m) m._httpsRetried = false;
currentId = id;
if (m && m.cover) { if (COVER_PROXY_RE.test(m.cover)) enqueueCovMig(m); }
else ensureSongCover(m);
teardownAudio();
if (progressTimer) { clearInterval(progressTimer); progressTimer = null; }
updatePlayerBar();
if (m.source === 'local' || (!m.url && m.source !== 'url')) {
const key = MUSIC_PREFIX + ':music-file:' + m.id;
const markFileLost = () => { try { if (!m.fileLost) { m.fileLost = 1; saveLibrary(); } } catch (e) {} };
const loadLocal = (v) => {
if (currentId !== m.id) return;
if (plausibleLocalValue(v)) {
if (m.fileLost) { m.fileLost = 0; try { saveLibrary(); } catch (e) {} }
playLocal(m, v);
return;
}
if (v !== undefined && v !== null && v !== '') purgeLocalFile(m);
const idx = seedIdxOf(m);
if (idx >= 0) {
playDemoFor(m, idx);
return;
}
markFileLost();
toast('音乐文件加载失败，可能已被清理'); wantPlay = false; clearBgResume(); currentId = null; updatePlayerBar(); renderLibrary();
};
{
const cached = localBlobCache[m.id];
if (cached) { loadLocal(cached); return; }
const lsSync = store.get('music-file:' + m.id);
if (lsSync && !plausibleLocalValue(lsSync)) {
try { localStorage.removeItem(MUSIC_PREFIX + ':music-file:' + m.id); } catch (e) {}
try { localStorage.removeItem('xy-home-v2:music-file:' + m.id); } catch (e) {}
}
if (plausibleLocalValue(lsSync)) { localBlobCache[m.id] = lsSync; loadLocal(lsSync); return; }
}
if (window.idbGet) {
window.idbGet(key).then(v => {
if (currentId !== m.id) return; // 已切歌
if (v === undefined || v === null) {
const lsV = store.get('music-file:' + m.id);
if (lsV) { loadLocal(lsV); return; }
const legacyKey = 'xy-home-v2:music-file:' + m.id;
const legacyFallback = (v2) => {
if (currentId !== m.id) return;
if (v2 !== undefined && v2 !== null && v2 !== '') loadLocal(v2);
else failLocal();
};
const failLocal = () => { markFileLost(); toast('音乐文件加载失败，可能已被清理'); wantPlay = false; clearBgResume(); currentId = null; updatePlayerBar(); renderLibrary(); };
const oldLs = localStorage.getItem(legacyKey);
if (oldLs) { legacyFallback(oldLs); return; }
if (MUSIC_PREFIX !== 'xy-home-v2') {
window.idbGet(legacyKey).then(legacyFallback).catch(() => legacyFallback(null));
return;
}
setTimeout(() => {
if (currentId !== m.id) return; // 已切歌
window.idbGet(key).then(v2 => {
if (currentId !== m.id) return; // 已切歌
if (v2 !== undefined && v2 !== null) loadLocal(v2);
else failLocal();
});
}, 600);
} else { localBlobCache[m.id] = v; loadLocal(v); }
});
} else {
loadLocal(store.get('music-file:' + m.id));
}
return;
}
if (isNetShortLink(String(m.url || '')) && !m.neteaseId && !m._netShortDirty) {
m._netShortDirty = true; // 内存标记，避免每次点播都反复试（解析失败也不死循环）
resolveNetShortLink(m.url, rid => {
const cur = findTrack(currentId);
if (!cur || currentId !== m.id) return; // 已切歌
if (rid) {
cur.neteaseId = rid;
cur.url = neteaseMetingUrl(rid);
cur._netShortDirty = false;
saveLibrary();
renderLibrary();
playTrack(m.id, fromWidget);
return;
}
cur._netShortDirty = false;
toast('分享链接解析失败（解析服务受限）：可用浏览器打开这条链接，把地址栏里 music.163.com/song?id=数字 的完整链接或数字粘贴导入');
});
return;
}
audio = createAudio();
if (!validAudioSrc(m.url)) {
offerRemoveDamagedSong(m);
return;
}
try { audio.referrerPolicy = 'no-referrer'; } catch (e) {}
audio.src = m.url;
startPlayback(m);
}
function startProgress() {
if (progressTimer) clearInterval(progressTimer);
progressTimer = setInterval(() => {
if (!audio) return;
checkAutoEnd();
if (musicBuffering()) { syncPlayIcons(true); return; } // #795：缓冲期时间本该冻住，别用它盖掉「缓冲中」
if (!audio || !audio.duration) return;
if (audio.currentTime > 0) clearStallGuard();
const cur = document.getElementById('sm-pb-cur');
if (cur) cur.textContent = fmtDur(audio.currentTime);
const fill = document.getElementById('sm-f-fill');
if (fill) fill.style.width = Math.min(100, audio.currentTime / audio.duration * 100) + '%';
const fCur = document.getElementById('sm-f-cur');
if (fCur) fCur.textContent = fmtDur(audio.currentTime);
const fDur = document.getElementById('sm-f-dur');
if (fDur) fDur.textContent = fmtDur(audio.duration);
}, 500);
}
function toggle(fromWidget) {
markFloatSource(fromWidget);
if (!audio || !currentId) {
const songs = library.filter(m => !m.playlistId || m.playlistId === 'default');
if (songs.length) { playTrack(songs[0].id, fromWidget); return; }
toast('音乐库还没有歌曲');
return;
}
if (audio.paused) {
const el = audio; // #795：手势链异步回调期间可能已切歌，只认点击时那个元素
cancelTaPause();
const p = el.play();
if (p && p.catch) p.catch((err) => {
if (!audio || el !== audio) return; // v3.28.x：判空防 null.play()；#795 收紧成「还是不是我这个元素」
if (err && err.name !== 'NotAllowedError') {
if (httpsRetrying || demoFallbackBusy) return;
const tm = currentId ? findTrack(currentId) : null;
if (tm && tm.neteaseId && !tm._httpsRetried) {
if (retryWithHttpsUrl(tm)) return;
}
if (tm) { demoFallbackOrError(tm); return; }
}
playRejected = true;
try { el.muted = true; } catch (e) {}
const p2 = el.play();
if (p2 && p2.then) {
p2.then(() => { if (el === audio) el.muted = false; playRejected = false; try { syncPlayIcons(true); } catch (e) {} })
.catch(() => {
if (el === audio) { try { el.muted = false; } catch (e) {} }
try { syncPlayIcons(false); } catch (e) {}
toast('点击播放被浏览器拦截，请再点一下屏幕继续播放');
armAutoResume();
});
} else { armAutoResume(); }
});
}
else { wantPlay = false; clearBgResume(); cancelTaPause(); audio.pause(); } // v3.10.x：用户主动暂停＝清除意图，后台补播不得打扰；v3.27.x：TA 暂停互动一并作废
}
let callHoldPlaying = false;
let callHoldFloatShown = false;
let callHoldPending = false;
window.musicHoldForCall = function (hold) {
try {
const el = document.getElementById('sm-float');
if (hold) {
callHoldPlaying = !!(audio && !audio.paused);
callHoldFloatShown = !!(el && !el.hidden);
callHoldPending = !audio && !!currentId;
cancelTaPause();
if (audio && !audio.paused) { wantPlay = false; clearBgResume(); audio.pause(); } // v3.10.x：来电 hold＝清除意图，通话期间不自动续播
if (el) el.hidden = true;
} else {
if (audio && currentId && (callHoldPlaying || callHoldPending)) {
const p = audio.play();
if (p && p.catch) p.catch(() => {
playRejected = true;
if (!audio) return; // v3.28.x：判空防 null.play()（回调异步期间可能已 teardown）
try { audio.muted = true; } catch (e) {}
const p2 = audio.play();
if (p2 && p2.then) {
p2.then(() => { if (audio) audio.muted = false; playRejected = false; try { syncPlayIcons(true); } catch (e) {} })
.catch(() => { try { if (audio) audio.muted = false; } catch (e) {} try { syncPlayIcons(false); } catch (e) {} armAutoResume(); try { toast('点一下屏幕即可恢复音乐播放'); } catch (e) {} });
} else { armAutoResume(); }
});
}
callHoldPlaying = false;
callHoldPending = false;
if (callHoldFloatShown || (audio && currentId)) {
updatePlayerBar();
}
callHoldFloatShown = false;
}
} catch (e) {}
};
function playableList() {
const m = findTrack(currentId);
const pid = m ? m.playlistId : 'default';
let list = library.filter(x => x.playlistId === pid);
if (!list.length) list = library.slice();
const order = loadPlayOrder(pid);
if (order && order.length) {
const byId = {};
list.forEach(x => { byId[x.id] = x; });
const seen = {};
const sorted = [];
order.forEach(id => { if (byId[id] && !seen[id]) { sorted.push(byId[id]); seen[id] = true; } });
list.forEach(x => { if (!seen[x.id]) sorted.push(x); });
list = sorted;
}
return list;
}
function loadPlayOrder(pid) {
try { const o = JSON.parse(store.get('music-playorder') || '{}'); return (o && Array.isArray(o[pid])) ? o[pid] : null; } catch (e) { return null; }
}
function sessionPlayListId() {
const m = findTrack(currentId);
return (m && (m.playlistId || 'default')) || 'default';
}
function naturalPlayOrder() {
const pid = sessionPlayListId();
let list = library.filter(x => x.playlistId === pid);
if (!list.length) list = library.slice();
return list.map(x => x.id);
}
function setPlayOrderView(newView) {
const pid = sessionPlayListId();
const queued = {};
playQueue.forEach(id => { queued[id] = true; });
let full = loadPlayOrder(pid) || naturalPlayOrder();
const newFull = [];
let vi = 0;
for (let o = 0; o < full.length; o++) {
const id = full[o];
if (queued[id]) newFull.push(id);
else { if (vi < newView.length) newFull.push(newView[vi]); vi++; }
}
for (; vi < newView.length; vi++) newFull.push(newView[vi]);
try {
const o = JSON.parse(store.get('music-playorder') || '{}');
o[pid] = newFull;
store.set('music-playorder', JSON.stringify(o));
} catch (e) {}
}
function addToQueue(id) {
const m = findTrack(id);
if (!m) return;
if (playQueue.indexOf(id) >= 0) { toast('这首歌已在播放队列'); return; }
if (currentId === id) { toast('这就是正在播放的歌'); return; }
playQueue.push(id);
renderQueueBadge();
}
function renderQueueBadge() {}
const qd = { active: null, timer: null, dragging: false, section: null, sx: 0, sy: 0, notMoved: false, bound: false, suppressClick: false };
function qdBindGlobals() {
if (qd.bound) return; qd.bound = true;
document.addEventListener('touchmove', qdOnMove, { passive: false });
document.addEventListener('mousemove', qdOnMove);
document.addEventListener('touchend', qdOnEnd);
document.addEventListener('touchcancel', qdOnEnd);
document.addEventListener('mouseup', qdOnEnd);
}
function qdPoint(e) { return (e.touches && e.touches[0]) || e; }
function qdOnMove(e) {
if (!qd.dragging) {
if (qd.notMoved && qd.active) {
const p = qdPoint(e);
if (Math.abs(p.clientX - qd.sx) > 10 || Math.abs(p.clientY - qd.sy) > 10) {
qd.notMoved = false;
if (qd.timer) { clearTimeout(qd.timer); qd.timer = null; }
}
}
return;
}
e.preventDefault();
const sec = qd.section;
if (!sec || !qd.active) return;
const p = qdPoint(e);
const rows = sec.querySelectorAll('.sm-song[data-qid]');
for (const r of rows) {
if (r === qd.active) continue;
const b = r.getBoundingClientRect();
if (p.clientY >= b.top && p.clientY <= b.bottom) { qdSwap(qd.active, r); break; }
}
}
function qdSwap(a, b) {
const pa = a.parentNode;
if (!pa) return;
const children = Array.from(pa.children);
const ai = children.indexOf(a), bi = children.indexOf(b);
if (ai < 0 || bi < 0) return;
if (ai < bi) pa.insertBefore(b, a); else pa.insertBefore(a, b);
}
function qdOnEnd() {
if (qd.timer) { clearTimeout(qd.timer); qd.timer = null; }
if (qd.dragging && qd.active) {
qd.active.classList.remove('dragging');
try { document.removeAttribute('aria-grabbed'); } catch (e) {}
const sec = qd.section;
if (sec) {
const view = Array.from(sec.querySelectorAll('.sm-song[data-qid]')).map(r => r.dataset.qid);
setPlayOrderView(view);
}
qd.suppressClick = true;
}
qd.dragging = false; qd.active = null; qd.notMoved = false;
document.body.style.userSelect = '';
}
function qdStart(e, row) {
if (e.target.closest('[data-qrm]')) return;
const p = qdPoint(e);
qd.sx = p.clientX; qd.sy = p.clientY; qd.notMoved = true;
qd.active = row;
if (qd.timer) clearTimeout(qd.timer);
qd.timer = setTimeout(function () {
qd.dragging = true;
try { document.setAttribute('aria-grabbed', 'true'); } catch (err) {}
row.classList.add('dragging');
document.body.style.userSelect = 'none';
}, 320);
}
function setupQueueDrag() {
const sec = document.getElementById('td-qlist');
if (!sec) return;
qd.suppressClick = false;
qd.section = sec;
sec.querySelectorAll('.sm-song[data-qid]').forEach(function (row) {
row.classList.add('draggable');
row.addEventListener('touchstart', function (e) { qdStart(e, row); }, { passive: true });
row.addEventListener('mousedown', function (e) { qdStart(e, row); });
});
}
function scrollToCurrentSong() {
const tcb = document.getElementById('tc-body');
if (!tcb) return;
const act = tcb.querySelector('.sm-song.active');
if (!act) return;
const tr = tcb.getBoundingClientRect(), ar = act.getBoundingClientRect();
const top = (ar.top - tr.top) - tcb.clientHeight / 2 + ar.height / 2;
tcb.scrollTop = Math.max(0, Math.min(top, tcb.scrollHeight - tcb.clientHeight));
}
function openQueuePanel() {
if (!window.openTCPanel) return;
const rowFor = (m, extra, withRm) => '<div class="sm-song' + (extra || '') + '" data-qid="' + m.id + '">' + songIcoHtml(m) +
'<div class="sm-song-info"><div class="sm-song-name">' + esc(m.name || '未知歌曲') + '</div>' +
'<div class="sm-song-sub">' + esc(m.artist || '未知歌手') + '</div></div>' +
(withRm ? '<button class="sm-song-more" data-qrm="' + m.id + '" title="移出队列"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/></svg></button>' : '') + '</div>';
let html = '';
html += '<div class="sm-req-hint" style="padding:2px 0;font-weight:700">待播队列</div>';
if (playQueue.length) {
html += playQueue.map(id => { const m = findTrack(id); return m ? rowFor(m, '', true) : ''; }).join('');
} else {
html += '<div class="sm-req-hint" style="padding:4px 0 2px">还没有排队的歌——在歌曲上点「⋯」选「下一首播放」即可加入</div>';
}
const queuedId = {};
playQueue.forEach(id => { queuedId[id] = true; });
let list = playableList();
if (playQueue.length) list = list.filter(m => !queuedId[m.id]);
html += '<div class="sm-req-hint" style="padding:10px 0 2px;font-weight:700;display:flex;align-items:center;gap:4px">当前播放列表<span class="sm-q-drag-hint"></span></div>';
if (!list.length && !currentId) {
html += '<div class="sm-req-hint" style="padding:4px 0 2px">音乐库暂无歌曲</div>';
} else if (!list.length) {
html += '<div class="sm-req-hint" style="padding:4px 0 2px">当前正在播放《' + esc(findTrack(currentId) ? findTrack(currentId).name : '') + '》，其余歌曲正在其他歌单</div>';
} else {
html += '<div id="td-qlist">' + list.map(m => rowFor(m, m.id === currentId ? ' active' : '', false)).join('') + '</div>';
}
window.openTCPanel('音乐播放列表', html +
'<div class="mail-actions">' +
(playQueue.length ? '<button class="cc-tool" id="sm-q-clear">清空队列</button>' : '') +
'<button class="cc-tool" id="sm-q-close">关闭</button></div>');
qdBindGlobals();
setupQueueDrag();
scrollToCurrentSong();
document.getElementById('sm-q-close').addEventListener('click', function () { document.getElementById('tc-mask').hidden = true; });
const clr = document.getElementById('sm-q-clear');
if (clr) clr.addEventListener('click', function () { playQueue = []; renderQueueBadge(); toast('已清空播放队列'); openQueuePanel(); });
document.querySelectorAll('#tc-body .sm-song[data-qid]').forEach(function (row) {
row.addEventListener('click', function (e) {
if (qd.suppressClick) { qd.suppressClick = false; return; }
if (e.target.closest('[data-qrm]')) return;
const id = row.dataset.qid;
playQueue = playQueue.filter(function (x) { return x !== id; });
renderQueueBadge();
document.getElementById('tc-mask').hidden = true;
playTrack(id);
});
});
document.querySelectorAll('#tc-body [data-qrm]').forEach(function (btn) {
btn.addEventListener('click', function () {
playQueue = playQueue.filter(function (x) { return x !== btn.dataset.qrm; });
renderQueueBadge();
openQueuePanel();
});
});
}
function next(fromWidget) {
markFloatSource(fromWidget);
while (playQueue.length) {
const qid = playQueue.shift();
if (findTrack(qid)) { playTrack(qid); return; }
}
renderQueueBadge();
const list = playableList();
if (!list.length) return;
let idx = list.findIndex(x => x.id === currentId);
let nid;
if (mode === 'single') nid = currentId;
else if (mode === 'shuffle') nid = list[Math.floor(Math.random() * list.length)].id;
else {
idx = idx < 0 ? -1 : idx;
nid = list[(idx + 1) % list.length].id;
}
playTrack(nid, fromWidget);
}
function prev(fromWidget) {
markFloatSource(fromWidget);
const list = playableList();
if (!list.length) return;
const idx = list.findIndex(x => x.id === currentId);
if (idx < 0) { playTrack(list[list.length - 1].id, fromWidget); return; }
playTrack(list[(idx - 1 + list.length) % list.length].id, fromWidget);
}
function cycleMode() {
const order = ['list', 'shuffle', 'single'];
mode = order[(order.indexOf(mode) + 1) % order.length];
const label = { list: '顺序播放', shuffle: '随机播放', single: '单曲循环' }[mode];
toast(label);
updateModeIcon();
saveSettings();
}
function updateModeIcon() {
const paths = {
list: '<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>',
shuffle: '<path d="M2 11a5 5 0 0 1 5-5h13"/><path d="m16 3 4 3-4 3"/><path d="M22 13a5 5 0 0 1-5 5H4"/><path d="m8 21-4-3 4-3"/>',
single: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M9.5 8.5h5"/>'
};
document.querySelectorAll('#sm-mode-ico, #sm-f-mode-ico, #mw-mode-ico').forEach(el => { el.innerHTML = paths[mode] || paths.list; });
}
function syncPlayIcons(playing) {
const buffering = playing && musicBuffering();
const playPath = playing
? '<path d="M7 5.5h3.5v13H7zM13.5 5.5H17v13h-3.5z"/>'
: '<path d="M8 5.5v13l11-6.5z"/>';
['sm-play-ico', 'sm-f-play-ico', 'sm-f-mini-play-ico'].forEach(id => {
const el = document.getElementById(id);
if (el) el.innerHTML = playPath;
});
const wi = document.getElementById('mw-play-ico');
if (wi) wi.innerHTML = playing
? '<path d="M7 5.5h3.5v13H7zM13.5 5.5H17v13h-3.5z"/>'
: '<path d="M8 5.5v13l11-6.5z"/>';
const bars = document.getElementById('mw-bars');
if (bars) {
bars.classList.toggle('playing', playing);
bars.classList.toggle('buffering', buffering);
}
if (playing) {
const t = buffering ? '缓冲中' : (audio && audio.currentTime ? fmtDur(audio.currentTime) : '00:00');
['sm-pb-cur', 'sm-f-cur', 'mw-cur'].forEach(id => {
const e = document.getElementById(id);
if (e) e.textContent = t;
});
}
}
function updatePlayerBar() {
const bar = document.getElementById('sm-player-bar');
const m = findTrack(currentId);
if (!bar) return;
bar.hidden = !m;
if (!m) return;
document.getElementById('sm-pb-name').textContent = m.name || '未知歌曲';
document.getElementById('sm-pb-artist').textContent = m.artist || '';
document.getElementById('sm-pb-dur').textContent = fmtDur(m.duration);
document.getElementById('sm-pb-cur').textContent = '00:00';
syncPlayIcons(audio && !audio.paused);
updateModeIcon();
renderQueueBadge();
const wSong = document.getElementById('mw-song');
const wArtist = document.getElementById('mw-artist');
if (wSong) wSong.textContent = m.name || '未知歌曲';
if (wArtist) wArtist.textContent = m.artist || '';
setWidgetCover(m);
renderFloat();
}
function setWidgetCover(m) {
const cover = document.getElementById('mw-cover');
if (!cover) return;
let coverUrl = '';
if (m) {
if (settings.widgetCoverMode === 'playlist') {
const pl = playlists.find(p => p.id === m.playlistId);
if (pl && pl.cover) coverUrl = pl.cover;
else if (m.cover) coverUrl = m.cover;
} else if (m.cover) {
coverUrl = m.cover;
}
}
if (coverUrl) {
cover.style.backgroundImage = 'url("' + coverUrl + '")';
cover.style.backgroundSize = 'cover';
cover.style.backgroundPosition = 'center';
cover.classList.add('has-cover');
} else {
cover.style.backgroundImage = '';
cover.style.backgroundSize = '';
cover.style.backgroundPosition = '';
cover.classList.remove('has-cover');
}
if (m && m.neteaseId && !m.cover) ensureSongCover(m);
else if (m && m.cover && COVER_PROXY_RE.test(m.cover)) enqueueCovMig(m);
}
function isFloatOn() { return settings.floatEn && !floatClosed && currentId && audio; }
function markFloatSource(fromWidget) {
floatHideByWidget = !!fromWidget;
}
function applyFloatMin() {
const el = document.getElementById('sm-float');
if (el) el.classList.toggle('min', floatMin);
}
function toggleFloatMin() {
floatMin = !floatMin;
applyFloatMin();
syncPlayIcons(audio && !audio.paused);
}
function floatOwnSurfaceShown() {
try {
const musicPage = document.getElementById('page-music');
if (musicPage && !musicPage.hidden) return true;
const phonePage = document.getElementById('page-phone');
if (!phonePage || phonePage.hidden) return false;
const w = document.getElementById('music-widget');
return !!(w && w.offsetParent !== null);
} catch (e) { return false; }
}
let floatClampSig = '';
function clampFloatPos() {
try {
const el = document.getElementById('sm-float');
if (!el || el.hidden) return; // 隐藏时量不到尺寸，等可见那一次再钳
const sig = window.innerWidth + 'x' + window.innerHeight;
if (floatClampSig === sig) return;
floatClampSig = sig;
const w = el.offsetWidth, h = el.offsetHeight;
if (!w || !h) return;
const r = el.getBoundingClientRect();
const maxX = Math.max(4, window.innerWidth - w - 4);
const maxY = Math.max(4, window.innerHeight - h - 4);
let x = r.left, y = r.top;
if (x < 4) x = 4; else if (x > maxX) x = maxX;
if (y < 4) y = 4; else if (y > maxY) y = maxY;
if (Math.abs(x - r.left) < 1 && Math.abs(y - r.top) < 1) return;
el.style.left = x + 'px';
el.style.top = y + 'px';
store.set('music-float-pos', JSON.stringify({ left: el.style.left, top: el.style.top }));
} catch (e) {}
}
function renderFloat() {
const el = document.getElementById('sm-float');
if (!el) return;
const m = findTrack(currentId);
el.hidden = !(settings.floatEn && !floatClosed && currentId && audio && m) || floatHideByWidget || floatOwnSurfaceShown();
if (!el.hidden) clampFloatPos(); // #994：可见这一次确保位置在当前视口内
applyFloatMin();
if (!m) return;
document.getElementById('sm-f-name').textContent = m.name || '未知歌曲';
const miniName = document.getElementById('sm-f-mini-name');
if (miniName) miniName.textContent = m.name || '未知歌曲';
const fArtist = document.getElementById('sm-f-artist');
if (fArtist) fArtist.textContent = m.artist || '';
const fDur = document.getElementById('sm-f-dur');
if (fDur) fDur.textContent = fmtDur(m.duration || (audio && audio.duration) || 0);
const fCur = document.getElementById('sm-f-cur');
if (fCur) fCur.textContent = '00:00';
syncPlayIcons(audio && !audio.paused);
syncHeartIcons();
}
['page-phone', 'page-music'].forEach(function (id) {
const p = document.getElementById(id);
if (!p || typeof MutationObserver === 'undefined') return;
try {
new MutationObserver(function () { renderFloat(); })
.observe(p, { attributes: true, attributeFilter: ['hidden'] });
} catch (e) {}
});
window.musicFloatGet = function () { return !!settings.floatEn; };
window.musicFloatSet = function (en) {
settings.floatEn = !!en;
floatClosed = false;
floatHideByWidget = false; // 用户显式操作悬浮小窗开关 → 清除小组件抑制
saveSettings();
syncFloatToggle();
renderFloat();
};
function favIds() {
try { return JSON.parse(store.get('music-favs') || '[]'); } catch (e) { return []; }
}
function saveFavIds(list) { store.set('music-favs', JSON.stringify(list)); }
function isFav(id) { return favIds().indexOf(id) >= 0; }
function toggleFav(id) {
const list = favIds();
const i = list.indexOf(id);
if (i >= 0) list.splice(i, 1); else list.unshift(id);
saveFavIds(list);
syncHeartIcons();
renderFavList();
return i < 0;
}
function syncHeartIcons() {
const m = findTrack(currentId);
const liked = m ? isFav(m.id) : false;
const hb = document.getElementById('mw-heart');
if (hb) hb.classList.toggle('liked', liked);
const fh = document.getElementById('sm-f-heart');
if (fh) fh.classList.toggle('liked', liked);
const pb = document.getElementById('sm-pb-heart');
if (pb) pb.classList.toggle('liked', liked);
}
function renderFavList() {
const el = document.getElementById('music-fav-list');
if (!el) return;
const ids = favIds();
const songs = ids.map(id => findTrack(id)).filter(Boolean);
el.innerHTML = songs.length
? songs.map(m => {
const active = m.id === currentId;
return '<div class="sm-song' + (active ? ' active' : '') + '" data-id="' + m.id + '">' +
songIcoHtml(m) +
'<div class="sm-song-info"><div class="sm-song-name">' + esc(m.name || '未知歌曲') + '</div>' +
'<div class="sm-song-sub">' + esc(m.artist || '未知歌手') + '</div></div>' +
'<button class="sm-song-more" data-id="' + m.id + '" title="取消收藏"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.5S4.5 15.2 4.5 9.9A4.9 4.9 0 0112 7.1a4.9 4.9 0 017.5 2.8c0 5.3-7.5 10.6-7.5 10.6z"/></svg></button>' +
'</div>';
}).join('')
: '<div class="ta-empty">还没有收藏歌曲，播放时点击爱心收藏</div>';
el.querySelectorAll('.sm-song').forEach(row => {
row.addEventListener('click', (e) => {
if (e.target.closest('.sm-song-more')) return;
playTrack(row.dataset.id);
});
});
el.querySelectorAll('.sm-song-more').forEach(b => {
b.addEventListener('click', () => {
toggleFav(b.dataset.id);
toast('已取消收藏');
});
});
}
function syncFloatToggle() {
const cb = document.getElementById('music-float-en');
if (cb) cb.checked = settings.floatEn;
}
function taMusicSys(text, byUser) { try { if (window.chatAddSystem) window.chatAddSystem(text, { silent: true, rateAllow: byUser === true, nightAllow: true }); } catch (e) {} }
function taMusicSay(text) { try { if (window.chatAddIn) window.chatAddIn(text, { silent: true }); } catch (e) {} }
function taFavList() {
try {
const v = JSON.parse(store.get('music-favs-ta') || '[]');
if (!Array.isArray(v)) return [];
return v.map(x => (typeof x === 'string') ? { id: x } : x).filter(x => x && x.id);
} catch (e) { return []; }
}
function taFavIds() { return taFavList().map(x => x.id); }
function saveTaFavList(list) { store.set('music-favs-ta', JSON.stringify(list)); }
function isTaFav(id) { return taFavIds().indexOf(id) >= 0; }
function addTaFav(id) {
if (isTaFav(id)) return false;
const m = findTrack(id);
if (!m) return false; // 歌已不在库里，无法留快照（scheduleTaFavCheck 已先判 findTrack，理论到不了）
const list = taFavList();
list.unshift({ id: m.id, name: m.name || '', artist: m.artist || '', neteaseId: m.neteaseId || '', url: m.url || '', cover: m.cover || '', duration: m.duration || 0, favAt: Date.now() });
saveTaFavList(list);
renderTaFavList();
return true;
}
function removeTaFav(id) {
const list = taFavList();
const i = list.findIndex(x => x.id === id);
if (i < 0) return false;
list.splice(i, 1);
saveTaFavList(list);
renderTaFavList();
return true;
}
let taFavTimer = null;
let taSongFavAt = 0;
function clearTaFavTimer() {
if (taFavTimer) { clearTimeout(taFavTimer); taFavTimer = null; }
}
function scheduleTaFavCheck(m) {
clearTaFavTimer();
const prob = probOf(settings.taFavProb, 20);
if (!prob || !m || !m.id) return;
if (isTaFav(m.id)) return;
if (Date.now() - taSongFavAt < 90000) return;
const trackId = m.id;
taFavTimer = setTimeout(function () {
taFavTimer = null;
if (currentId !== trackId) return;
if (!audio || audio.paused) return;
if (Math.random() * 100 >= probOf(settings.taFavProb, 20)) return;
const mm = findTrack(trackId);
if (!mm) return;
if (addTaFav(trackId)) {
taSongFavAt = Date.now();
const name = partnerName();
const trackName = mm.name || '未知歌曲';
try { toast(window.taFit ? window.taFit(name + ' 收藏了这首歌') : (name + ' 收藏了《' + trackName + '》')); } catch (e) {}
taMusicSys(name + ' 收藏了歌曲《' + trackName + '》');
}
}, 10000 + Math.floor(Math.random() * 15000));
}
function taFavRestorable(x) { return !!(x && (x.neteaseId || validAudioSrc(x.url))); }
function restoreTaFavSong(x) {
const url = x.neteaseId ? neteaseMetingUrl(x.neteaseId) : (validAudioSrc(x.url) ? x.url : '');
if (!url) { toast('该歌曲文件已删除，无法播放'); return; }
const nid = 'sm_fav_' + Date.now() + '_' + Math.floor(Math.random() * 1e4).toString(36);
library.push({ id: nid, neteaseId: x.neteaseId || '', name: x.name || (x.neteaseId ? '网易云音乐-' + x.neteaseId : '未知歌曲'), artist: x.artist || '', cover: x.cover || '', url: url, source: 'url', duration: x.duration || 0, playlistId: 'default', addedAt: Date.now() });
const list = taFavList();
const it = list.find(t => t.id === x.id);
if (it) { it.id = nid; it.url = url; saveTaFavList(list); } // 快照指向新库条目，列表行恢复可播
saveLibrary();
renderPage();
renderTaFavList();
playTrack(nid);
toast('已重新加入音乐库并播放');
}
function renderTaFavList() {
const el = document.getElementById('music-fav-ta-list');
if (!el) return;
const nm = partnerName();
const list = taFavList();
let healed = false;
list.forEach(x => {
if (x.name) return; // 已有快照信息
const m = findTrack(x.id);
if (m) { // 旧纯 id 数据：歌还在库 → 回补快照
x.name = m.name || ''; x.artist = m.artist || ''; x.neteaseId = m.neteaseId || '';
x.url = m.url || ''; x.cover = m.cover || ''; x.duration = m.duration || 0;
healed = true;
}
});
if (healed) saveTaFavList(list);
const rows = list.map(x => {
const m = findTrack(x.id);
const gone = !m;
const name = (m && m.name) || x.name || '未知歌曲';
const artist = (m && m.artist) || x.artist || '';
const active = m && m.id === currentId;
return '<div class="sm-song' + (active ? ' active' : '') + (gone ? ' ta-fav-gone' : '') + '" data-id="' + x.id + '">' +
songIcoHtml(m || x) +
'<div class="sm-song-info"><div class="sm-song-name">' + esc(name) + (gone ? '<span class="sm-fav-gone-tag">已删除</span>' : '') + '</div>' +
'<div class="sm-song-sub">' + esc(artist || '未知歌手') + (gone ? ' · ' + (taFavRestorable(x) ? '点击重新加入并播放' : '文件已不在，无法播放') : '') + '</div></div>' +
'<button class="sm-song-more" data-id="' + x.id + '" title="取消收藏"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 20.5S4.5 15.2 4.5 9.9A4.9 4.9 0 0112 7.1a4.9 4.9 0 017.5 2.8c0 5.3-7.5 10.6-7.5 10.6z"/></svg></button>' +
'</div>';
}).join('');
el.innerHTML = rows || '<div class="ta-empty">' + esc(nm) + ' 还没有收藏歌曲，播放时 ' + esc(nm) + ' 有概率把喜欢的歌收进来</div>';
el.querySelectorAll('.sm-song').forEach(row => {
row.addEventListener('click', (e) => {
if (e.target.closest('.sm-song-more')) return;
const id = row.dataset.id;
if (findTrack(id)) { playTrack(id); return; }
const x = taFavList().find(t => t.id === id);
if (x && taFavRestorable(x)) { restoreTaFavSong(x); return; }
toast('该歌曲已删除，无法播放');
});
});
el.querySelectorAll('.sm-song-more').forEach(b => {
b.addEventListener('click', () => {
removeTaFav(b.dataset.id);
toast('已取消收藏');
});
});
}
function syncTaFavTab() {
const tab = document.querySelector('#page-music .fav-tab[data-mtab="favta"]');
if (tab) tab.textContent = partnerName() + '的收藏';
}
function setupFloatDrag() {
const el = document.getElementById('sm-float');
if (!el) return;
let sx = 0, sy = 0, ox = 0, oy = 0, dragging = false;
el.addEventListener('mousedown', (e) => {
if (e.target.closest('button')) return;
dragging = true;
sx = e.clientX; sy = e.clientY;
const r = el.getBoundingClientRect();
ox = r.left; oy = r.top;
document.body.style.cursor = 'move';
const onMove = (ev) => {
if (!dragging) return;
ev.preventDefault();
let x = ox + (ev.clientX - sx), y = oy + (ev.clientY - sy);
x = Math.max(4, Math.min(window.innerWidth - el.offsetWidth - 4, x));
y = Math.max(4, Math.min(window.innerHeight - el.offsetHeight - 4, y));
el.style.left = x + 'px';
el.style.top = y + 'px';
};
const onUp = () => {
dragging = false;
document.body.style.cursor = '';
document.removeEventListener('mousemove', onMove);
document.removeEventListener('mouseup', onUp);
store.set('music-float-pos', JSON.stringify({ left: el.style.left, top: el.style.top }));
};
document.addEventListener('mousemove', onMove);
document.addEventListener('mouseup', onUp);
});
el.addEventListener('touchstart', (e) => {
if (e.target.closest('button')) return;
const t = e.touches[0];
dragging = true;
sx = t.clientX; sy = t.clientY;
const r = el.getBoundingClientRect();
ox = r.left; oy = r.top;
const onMove = (ev) => {
if (!dragging) return;
ev.preventDefault();
const t2 = ev.touches[0];
let x = ox + (t2.clientX - sx), y = oy + (t2.clientY - sy);
x = Math.max(4, Math.min(window.innerWidth - el.offsetWidth - 4, x));
y = Math.max(4, Math.min(window.innerHeight - el.offsetHeight - 4, y));
el.style.left = x + 'px';
el.style.top = y + 'px';
};
const onUp = () => {
dragging = false;
el.removeEventListener('touchmove', onMove);
document.removeEventListener('touchend', onUp);
store.set('music-float-pos', JSON.stringify({ left: el.style.left, top: el.style.top }));
};
el.addEventListener('touchmove', onMove, { passive: false });
document.addEventListener('touchend', onUp);
}, { passive: true });
try {
const pos = JSON.parse(store.get('music-float-pos') || 'null');
if (pos && pos.left && pos.top) { el.style.left = pos.left; el.style.top = pos.top; }
} catch(e) {}
let _fpClampT = null;
window.addEventListener('resize', function () {
if (_fpClampT) clearTimeout(_fpClampT);
_fpClampT = setTimeout(function () { _fpClampT = null; floatClampSig = ''; clampFloatPos(); }, 300);
});
}
function addRecord(trackId, triggerType) {
const m = findTrack(trackId);
history.push({ id: 'smh_' + Date.now(), trackId: trackId, trackName: m ? (m.name || '未知歌曲') : '未知歌曲', cover: m ? (m.cover || '') : '', triggerType: triggerType, ts: Date.now() });
if (history.length > 500) history = history.slice(-500);
saveHistory();
renderHistory();
}
function addModeRecord(modeLabel) {
history.push({ id: 'smh_' + Date.now(), trackId: '', trackName: '', triggerType: 'TA 把播放模式换成' + modeLabel, mode: true, ts: Date.now() });
if (history.length > 500) history = history.slice(-500);
saveHistory();
renderHistory();
}
function addMyRecord(trackId) {
const m = findTrack(trackId);
myHistory.push({ id: 'smymh_' + Date.now(), trackId: trackId, trackName: m ? (m.name || '未知歌曲') : '未知歌曲', cover: m ? (m.cover || '') : '', ts: Date.now() });
if (myHistory.length > 500) myHistory = myHistory.slice(-500);
saveMyHistory();
if (curTab === 'his' && hisSubTab === 'mine') renderHistory();
}
function openSongMenu(id) {
const m = findTrack(id);
if (!m) return;
if (!window.openTCPanel) return;
const plOpts = playlists.map(p => '<option value="' + p.id + '"' + (m.playlistId === p.id ? ' selected' : '') + '>' + esc(p.name) + '</option>').join('');
window.openTCPanel('管理音乐', '' +
'<div class="sm-fld"><label>快捷操作</label><div class="sm-quick-actions">' +
'<button class="cc-tool" id="sm-e-qnext">下一首播放</button>' +
'<button class="cc-tool" id="sm-e-qpl">加入播放列表</button>' +
'<button class="cc-tool" id="sm-e-ta-ask">邀请 TA 一起听</button>' +
'<button class="cc-tool" id="sm-e-ta-inv">让 TA 邀我听这首</button>' +
'</div></div>' +
'<div class="sm-fld"><label>歌曲名称</label><input class="tc-input" id="sm-e-name" value="' + String(m.name || '').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '"></div>' +
'<div class="sm-fld"><label>歌手</label><input class="tc-input" id="sm-e-artist" value="' + String(m.artist || '').replace(/"/g, '&quot;').replace(/</g, '&lt;') + '"></div>' +
'<div class="sm-fld"><label>所属歌单</label><select class="tc-input" id="sm-e-pl"><option value="default">我的音乐库</option>' + plOpts + '</select></div>' +
'<div class="sm-fld"><label>歌曲封面</label>' +
'<div class="sm-cov-row">' +
'<div class="sm-cov-prev' + (m.cover ? ' has-cov' : '') + '" id="sm-e-cov-prev"' + (m.cover ? ' style="background-image:url(\'' + esc(m.cover) + '\')"' : '') + ' title="点击上传封面"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2"/></svg></div>' +
'<div class="sm-cov-actions"><button class="cc-tool sm-cov-btn" id="sm-e-cov-up">上传封面</button><button class="cc-tool sm-cov-btn" id="sm-e-cov-clear"' + (m.cover ? '' : ' hidden') + '>清除封面</button></div>' +
'</div></div>' +
'<div class="mail-actions"><button class="cc-tool" id="sm-e-del">删除</button><button class="cc-tool" id="sm-e-cancel">取消</button><button class="cc-tool" id="sm-e-ok">保存</button></div>');
const covPrev = document.getElementById('sm-e-cov-prev');
const covUp = document.getElementById('sm-e-cov-up');
const covClear = document.getElementById('sm-e-cov-clear');
const covPickOpts = {
id: 'mochi-track-cover-pick', accept: 'image/*',
onFiles: function (files) {
const f = files && files[0];
if (!f) { toast('没有取到图片，请再选一次'); return; }
compressCover(f, function (dv) {
if (!dv) { toast('封面读取失败，请换一张图片'); return; }
m.cover = dv;
saveLibrary();
renderPage();
covPrev.classList.add('has-cov');
covPrev.style.backgroundImage = 'url(\'' + dv + '\')';
covClear.hidden = false;
toast('封面已设置');
});
}
};
window.mochiFilePick({ id: 'mochi-track-cover-pick', accept: 'image/*', noClick: true, onFiles: covPickOpts.onFiles });
const pickCover = () => { try { window.mochiFilePick(covPickOpts); } catch (e) {} };
const onPickBtn = (btn) => {
if (!btn) return;
if (window.mochiFilePickLabel) window.mochiFilePickLabel(btn, document.getElementById('mochi-track-cover-pick'));
btn.addEventListener('click', (e) => {
const _input = document.getElementById('mochi-track-cover-pick');
if (_input && window.mochiFilePickGuard) window.mochiFilePickGuard(_input, pickCover);
else pickCover();
});
};
onPickBtn(covUp);
onPickBtn(covPrev);
if (covClear) covClear.addEventListener('click', () => {
m.cover = '';
saveLibrary();
renderPage();
covPrev.classList.remove('has-cov');
covPrev.style.backgroundImage = '';
covClear.hidden = true;
toast('已清除封面');
});
document.getElementById('sm-e-cancel').addEventListener('click', () => { document.getElementById('tc-mask').hidden = true; });
const qnext = document.getElementById('sm-e-qnext');
if (qnext) qnext.addEventListener('click', () => {
addToQueue(id);
document.getElementById('tc-mask').hidden = true;
toast('已加入播放队列，播完当前将播放');
});
const qpl = document.getElementById('sm-e-qpl');
if (qpl) qpl.addEventListener('click', () => {
if (!window.openTCPanel) return;
const opts = playlists.map(p => '<option value="' + p.id + '">' + esc(p.name) + '</option>').join('');
window.openTCPanel('加入播放列表', '<div class="sm-fld"><label>选择歌单</label><select class="tc-input" id="sm-qpl-sel"><option value="default">我的音乐库</option>' + opts + '</select></div>' +
'<div class="mail-actions"><button class="cc-tool" id="sm-qpl-cancel">取消</button><button class="cc-tool" id="sm-qpl-ok">加入</button></div>');
document.getElementById('sm-qpl-cancel').addEventListener('click', () => { document.getElementById('tc-mask').hidden = true; });
document.getElementById('sm-qpl-ok').addEventListener('click', () => {
m.playlistId = document.getElementById('sm-qpl-sel').value;
saveLibrary();
document.getElementById('tc-mask').hidden = true;
renderPage();
toast('已加入播放列表');
});
});
const taAsk = document.getElementById('sm-e-ta-ask');
if (taAsk) taAsk.addEventListener('click', () => {
document.getElementById('tc-mask').hidden = true;
inviteTaToListen(id);
});
const taInv = document.getElementById('sm-e-ta-inv');
if (taInv) taInv.addEventListener('click', () => { forceTaInviteFor(id); });
document.getElementById('sm-e-ok').addEventListener('click', () => {
m.name = (document.getElementById('sm-e-name').value || '').trim() || m.name;
m.artist = (document.getElementById('sm-e-artist').value || '').trim();
m.playlistId = document.getElementById('sm-e-pl').value;
saveLibrary();
document.getElementById('tc-mask').hidden = true;
renderPage();
toast('已保存');
});
document.getElementById('sm-e-del').addEventListener('click', () => {
if (window.openModal) {
window.openModal('删除这首音乐？', '', () => {
library = library.filter(x => x.id !== id);
if (window.idbGetAllKeys) {
window.idbGetAllKeys().then(keys => {
keys.filter(k => k === MUSIC_PREFIX + ':music-file:' + id).forEach(k => {
if (window.idbDelete) window.idbDelete(k);
});
});
}
if (currentId === id) { teardownAudio(); currentId = null; }
saveLibrary();
document.getElementById('tc-mask').hidden = true;
renderPage();
toast('已删除');
}, { noInput: true });
}
});
}
let invitePlayCheckTimer = null;
let inviteCheckStage = 0;
function armInvitePlayCheck() {
try {
if (invitePlayCheckTimer) clearTimeout(invitePlayCheckTimer);
inviteCheckStage = 0;
invitePlayCheckTimer = setTimeout(invitePlayCheckStep, 4000);
} catch (e) {}
}
function invitePlayCheckStep() {
invitePlayCheckTimer = null;
try {
if (!currentId) return; // 曲目加载失败等路径已有各自的 toast，不重复打扰
if (!audio) {
if (inviteCheckStage === 0) { inviteCheckStage = 1; invitePlayCheckTimer = setTimeout(invitePlayCheckStep, 5000); return; }
if (inviteCheckStage === 1) {
inviteCheckStage = 2;
const retryId = currentId;
try { toast('本地音乐读取较慢，正在重试…'); } catch (e) {}
try { playTrack(retryId); } catch (e) {}
invitePlayCheckTimer = setTimeout(invitePlayCheckStep, 5000);
return;
}
try { armAutoResume(); toast('音乐没能播放出来：点一下屏幕任意位置再试，或在播放列表换一首'); } catch (e) {}
return;
}
if (!audio.paused) return;        // 在播或在缓冲＝健康，交给停滞守卫盯
const p = audio.play();
if (p && p.catch) p.catch(function () {
if (!audio) return;
try { audio.muted = true; } catch (e) {}
const p2 = audio.play();
if (p2 && p2.then) p2.then(
function () { try { if (audio) audio.muted = false; } catch (e) {} },
function () { try { if (audio) audio.muted = false; } catch (e) {} armAutoResume(); try { toast('音乐没能自动播出来，点一下屏幕任意位置即可开始'); } catch (e) {} }
);
});
} catch (e) {}
}
function inviteStaleToast(name) {
reqData = null;
try { toast('已切换联系人，这份听歌邀请已失效，可以让 ' + name + ' 再邀一次'); } catch (e) {}
}
function prewarmLocalAudio(id) {
try {
const m = findTrack(id);
if (!m || !(m.source === 'local' || (!m.url && m.source !== 'url'))) return;
if (localBlobCache[id]) return;
const lsV = store.get('music-file:' + id);
if (plausibleLocalValue(lsV)) { localBlobCache[id] = lsV; return; }
if (!window.idbGet) return;
window.idbGet(MUSIC_PREFIX + ':music-file:' + id).then(function (v) {
if (plausibleLocalValue(v) && !localBlobCache[id]) localBlobCache[id] = v;
});
} catch (e) {}
}
function openMusicInvitePanel(trackId, switching) {
const track = findTrack(trackId);
if (!track) return false;
const myCid = window.__activeCid || 'default'; // 多桌面：弹窗期间切换联系人后点按钮不得写到新桌面
const name = partnerName();
const trackName = track.name || '未知歌曲';
const artist = track.artist ? ' - ' + track.artist : '';
reqData = { trackId: trackId, switching: !!switching };
taActive = true;
taMusicSys(switching
? name + ' 想邀请你切换到《' + trackName + '》' + artist
: name + ' 想和你一起听《' + trackName + '》' + artist);
if (!window.openTCPanel) return false;
window.openTCPanel('音乐', '' +
'<div class="sm-req">' +
'<div class="sm-req-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></div>' +
'<div class="sm-req-hint">' + (window.taFit ? window.taFit(name + (switching ? ' 想邀请你切到这首歌：' : ' 想和你一起听：')) : (name + (switching ? ' 想邀请你切到这首歌：' : ' 想和你一起听：'))) + '</div>' +
'<div class="sm-req-name">《' + esc(trackName) + '》</div>' +
'</div>' +
'<div class="mail-actions"><button class="cc-tool" id="sm-req-no">稍后</button><button class="cc-tool" id="sm-req-yes">' + (switching ? '切过去' : '一起听') + '</button></div>');
const noBtn = document.getElementById('sm-req-no');
const yesBtn = document.getElementById('sm-req-yes');
if (!noBtn || !yesBtn) return false;
noBtn.addEventListener('click', () => {
document.getElementById('tc-mask').hidden = true;
if ((window.__activeCid || 'default') !== myCid) { inviteStaleToast(name); return; }
reqData = null;
history.push({ id: 'smh_' + Date.now(), trackId: '', trackName: '', triggerType: '拒绝了 TA 的听歌邀请《' + esc(trackName) + '》', rejected: true, ts: Date.now() });
if (history.length > 500) history = history.slice(-500);
saveHistory(); renderHistory();
taMusicSys('你拒绝了 ' + name + ' 的听歌邀请', true);
});
yesBtn.addEventListener('click', () => {
document.getElementById('tc-mask').hidden = true;
if ((window.__activeCid || 'default') !== myCid) { inviteStaleToast(name); return; }
if (!reqData) return; // 连点两次只认第一次
const switchNow = !!reqData.switching;
reqData = null;
if (!findTrack(trackId)) {
try { toast('《' + trackName + '》已不在音乐库里，无法播放'); } catch (e) {}
return;
}
callHoldPlaying = false; callHoldPending = false; // #904a
playTrack(trackId);
addRecord(trackId, '接受了 TA 的听歌邀请');
taMusicSys(switchNow
? '你接受了邀请，已切换到《' + trackName + '》'
: '你接受了 ' + name + ' 的听歌邀请，一起听《' + trackName + '》', true);
toast('开始播放');
armInvitePlayCheck(); // #904b
renderFloat(); // #904a：hold 藏起的小框随新播放意图立刻恢复（本地歌异步起播由 onplay 再刷新）
});
return true;
}
let myInvitePending = false; // 在飞一条＝不再收第二条（回应最远 4s 落地，落定了随时能再邀＝不是掐表不许试）
function pendingInviteOnScreen() {
const m = document.getElementById('tc-mask');
return !!(reqData && m && !m.hidden && document.getElementById('sm-req-yes'));
}
function inviteTaToListen(trackId) {
const track = findTrack(trackId);
if (!track) { toast('这首已不在音乐库里'); return; }
if (reqData && !pendingInviteOnScreen()) reqData = null; // 被别的面板顶掉的旧邀请：交还，不拿它锁门
if (pendingInviteOnScreen()) { toast('已经有一条听歌邀请等你确认了'); return; }
if (myInvitePending) { toast('刚才那条还在等 TA 回，先看这一条'); return; }
myInvitePending = true;
const myCid = window.__activeCid || 'default'; // 多桌面：回应落地时不得写到新桌面（同 #994 面板口径）
const name = partnerName();
const trackName = track.name || '未知歌曲';
const artist = track.artist ? ' - ' + track.artist : '';
taMusicSys('你邀请 ' + name + ' 一起听《' + trackName + '》' + artist);
toast('已邀请 TA，回应会落在聊天里');
setTimeout(function () {
myInvitePending = false; // 四条出口共用这一行先交还：在飞标志不许有第二种持久的伪状态
if ((window.__activeCid || 'default') !== myCid) return;
const say = function (group, fb) {
const pool = window.getInteractPool ? window.getInteractPool(group, fb) : fb;
return window.pickAskCardReply ? window.pickAskCardReply(pool) : pool[Math.floor(Math.random() * pool.length)];
};
const accept = function (line) {
if (line) taMusicSay(line);
if (!findTrack(trackId)) { toast('《' + trackName + '》已不在音乐库里，无法播放'); return; }
taActive = true;
callHoldPlaying = false; callHoldPending = false;
playTrack(trackId);
taMusicSys('你邀请 ' + name + ' 一起听《' + trackName + '》' + artist + '，TA 同意了一起听', true);
armInvitePlayCheck();
renderFloat();
};
const roll = Math.random();
if (roll < 0.6) { accept(say('音乐邀请TA·同意', ['一起听呀。', '放吧，我靠近一点。', '这首好，就听它。'])); return; }
if (roll < 0.85) {
taMusicSay(say('音乐邀请TA·拒绝', ['这首现在不想听嘛。', '待会儿再听好不好？']));
taMusicSys(name + ' 这次没答应，说待会儿再听《' + trackName + '》');
return;
}
taMusicSay(say('音乐邀请TA·换一首', ['这首听腻啦，换一首嘛～', '换一首行不行？']));
const others = library.filter(x => x && x.id !== trackId);
if (!others.length) { accept('库里就这一首嘛……那就它吧。'); return; }
const pick = others[Math.floor(Math.random() * others.length)];
cooldownAt = Date.now(); // 与概率路径共用冷却＝同一发不再紧接着自然弹出第二条把你这条盖掉
if (!openMusicInvitePanel(pick.id, !!currentId)) {
reqData = null; // 面板没画出来就别把 reqData 留成「有待确认邀请」，否则之后每次都撞上面那道闸
toast('TA 想换的那首没能弹出邀请（曲库或弹层不可用）');
return;
}
prewarmLocalAudio(pick.id);
}, 1500 + Math.random() * 2500);
}
function forceTaInviteFor(trackId) {
if (!findTrack(trackId)) { toast('这首已不在音乐库里'); return; }
if (reqData && !pendingInviteOnScreen()) reqData = null; // 同上：被顶掉的旧邀请不许把这条路锁死
if (pendingInviteOnScreen()) { toast('已经有一条听歌邀请等你确认了'); return; }
cooldownAt = Date.now();
if (!openMusicInvitePanel(trackId, !!currentId)) {
reqData = null;
cooldownAt = 0; // 没弹成就不该占着冷却窗，把这条自然触发的机会白白吃掉
toast('邀请没能弹出来：音乐页弹层不可用，可去 音乐设置 → 诊断邀请 看读数');
return;
}
prewarmLocalAudio(trackId);
}
window.maybeMusicRequest = function () {
try {
if (document.hidden) { console.log('[music-req] return: page hidden'); return; }
const prob = (typeof settings.reqProb === 'number' ? settings.reqProb : 5);
console.log('[music-req] called', { libLen: library.length, cooldownAt: cooldownAt, cooldownMs: settings.cooldownMs, reqProb: settings.reqProb, prob: prob, now: Date.now() });
if (!library.length) { console.log('[music-req] return: library empty'); return; }
const now = Date.now();
const cooling = now - cooldownAt < settings.cooldownMs;
if (!cooling) {
const prob = (typeof settings.reqProb === 'number' ? settings.reqProb : 5);
const effProb = window.icProb ? window.icProb(prob) : prob;
if (Math.random() * 100 < effProb) {
console.log('[music-req] TRIGGER');
cooldownAt = now;
const candidates = library.slice();
if (!candidates.length) return;
const track = candidates[Math.floor(Math.random() * candidates.length)];
if (!openMusicInvitePanel(track.id, !!currentId)) { console.log('[music-req] panel open failed'); return; }
prewarmLocalAudio(track.id);
}
return; // 「一起去听」已触发，本次调用不再判断「预订下一首」
}
const rProb = probOf(settings.taReserveProb, 6);
if (currentId && !(now - cooldownAt < settings.cooldownMs) && Math.random() * 100 < rProb && library.length) {
let candidate = null;
for (let i = 0; i < 8; i++) {
const c = library[Math.floor(Math.random() * library.length)];
if (c && c.id !== currentId && playQueue.indexOf(c.id) < 0) { candidate = c; break; }
}
if (candidate) {
cooldownAt = now;
playQueue.push(candidate.id);
renderQueueBadge();
const name = partnerName();
const trackName = candidate.name || '未知歌曲';
const artist = candidate.artist ? ' - ' + candidate.artist : '';
taMusicSys(name + ' 预订了下一首要听的歌：《' + trackName + '》' + artist);
addRecord(candidate.id, 'TA 预订了下一首');
}
}
} catch (e) {}
};
function maybeTAAutoAction() {
if (!taActive || !currentId) return false;
const endedId = currentId;
const pNext = probOf(settings.taNextProb, 15);
const pRand = probOf(settings.taRandProb, 10);
const pMode = probOf(settings.taModeProb, 5);
const r = Math.random() * 100;
const name = partnerName();
if (r < pNext) {
const list = playableList();
if (list.length > 1) {
const others = list.filter(x => x.id !== currentId);
const t = others[Math.floor(Math.random() * others.length)];
taMusicSys(name + ' 切到了下一首《' + (t.name || '未知歌曲') + '》');
addRecord(t.id, 'TA 切到了下一首');
setTimeout(() => { if (currentId === endedId) playTrack(t.id); }, 300);
return true;
}
return false;
}
if (r < pNext + pRand) {
const list = playableList();
if (list.length > 1) {
const t = list[Math.floor(Math.random() * list.length)];
taMusicSys(name + ' 随机挑了一首《' + (t.name || '未知歌曲') + '》');
addRecord(t.id, 'TA 随机挑了一首');
setTimeout(() => { if (currentId === endedId) playTrack(t.id); }, 300);
return true;
}
return false;
}
if (r < pNext + pRand + pMode) {
cycleMode();
const modeLabel = { list: '顺序播放', shuffle: '随机播放', single: '单曲循环' }[mode];
taMusicSys(name + ' 把播放模式换成了' + modeLabel);
addModeRecord(modeLabel);
}
return false;
}
const DEF_TA_PAUSE_CARDS = ['先暂停一下，听我说句话', '嘘——让音乐停一会儿', '（TA 按下了暂停键）'];
const DEF_TA_RESUME_CARDS = ['好啦，继续听吧', '又帮你按了播放，接着听', '（TA 又按下了播放键）'];
let taPauseActive = false;      // TA 暂停进行中（禁止后台补播/手势补播打扰）
let taPauseFiredId = null;      // 本次互动「已真的暂停过」的歌曲 id（#673：用户介入打断时据它记账）
let taPauseTimer = null;        // 掷骰子命中后的延迟触发定时器
let taPauseResumeTimer = null;  // TA 恢复播放定时器
let taPauseDoneId = null;       // 已互动过的歌曲 id（同一首歌不重复触发）
let taPauseCooldownAt = 0;      // 上次互动完成时间戳（冷却期内不连发）
function bookTaPauseFired(id) {
if (!id) return;
taPauseDoneId = id;
taPauseCooldownAt = Date.now();
}
function cancelTaPause() {
if (taPauseActive && taPauseFiredId) bookTaPauseFired(taPauseFiredId);
taPauseActive = false;
taPauseFiredId = null;
if (taPauseTimer) { clearTimeout(taPauseTimer); taPauseTimer = null; }
if (taPauseResumeTimer) { clearTimeout(taPauseResumeTimer); taPauseResumeTimer = null; }
}
function taPauseSendCard(group, fallback) {
try {
if (window.dcfGet && !(Math.random() * 100 < window.dcfGet('music'))) return;
let arr = window.getLibPool ? window.getLibPool('music', group, fallback) : (fallback || []);
if (window.isDefaultCardOff) arr = arr.filter(c => !window.isDefaultCardOff('music', c));
if (!arr.length) arr = window.gateCardFallback ? window.gateCardFallback('music', fallback) : [];
if (!arr.length) return;
let m = arr[Math.floor(Math.random() * arr.length)];
if (window.taFit) m = window.taFit(m);
taMusicSay(m);
} catch (e) {}
}
function scheduleTaPauseIfLucky() {
cancelTaPause();
if (!settings.taPauseEn) return;                                  // 权限开关关闭：彻底不触发
if (currentId && currentId === taPauseDoneId) return;             // 同一首歌只互动一次
if (Date.now() - taPauseCooldownAt < (settings.cooldownMs ?? 600000)) return; // 冷却期内不连发（#673：`??` 让「无冷却」=0 真正生效；`||` 会把设置成 0 的「无冷却」当成 600000，与 3913/3978 两处冷却判定不一致＝选「无冷却」却仍冷却 10 分钟＝「一播就被打断」难复现、交互频率异常）
const p = probOf(settings.taPauseProb, 3);
if (p <= 0 || Math.random() * 100 >= p) return;
if (!currentId || !audio) return;
const endedId = currentId;
taPauseTimer = setTimeout(function () {
taPauseTimer = null;
if (taPauseActive || !audio || !currentId || currentId !== endedId || audio.paused) return;
if (callHoldPending || document.hidden) return; // 通话/后台不打扰
taPauseActive = true;
taPauseFiredId = endedId; // #673：记下「这次真的暂停过了」，用户介入打断时据此记账
wantPlay = true; // 保留播放意图（TA 稍后会恢复，不按「用户主动暂停」处理）
try { audio.pause(); } catch (e) {}
try { const nm = partnerName(); taMusicSys(nm + ' 暂停了音乐'); } catch (e) {}
taPauseSendCard('TA 暂停播放', DEF_TA_PAUSE_CARDS);
taPauseResumeTimer = setTimeout(function () {
taPauseResumeTimer = null;
if (!taPauseActive || !audio || !currentId || currentId !== endedId) { taPauseActive = false; taPauseFiredId = null; return; }
taPauseActive = false;
taPauseFiredId = null;
bookTaPauseFired(endedId);
const p2 = audio.play();
if (p2 && p2.catch) p2.catch(function () {
if (!audio) return; // v3.28.x：判空防 null.play()（3.5s 恢复窗口内可能已切歌/停止）
try { audio.muted = true; } catch (e) {}
const p3 = audio.play();
if (p3 && p3.then) p3.then(function () { try { if (audio) audio.muted = false; } catch (e) {} }).catch(function () {
try { syncPlayIcons(false); } catch (e) {}
try { armAutoResume(); } catch (e) {}
});
});
try { const nm = partnerName(); taMusicSys(nm + ' 又播放了音乐'); } catch (e) {}
taPauseSendCard('TA 恢复播放', DEF_TA_RESUME_CARDS);
}, 3500);
}, 10000 + Math.floor(Math.random() * 15000));
}
function MUSIC_FILE_PREFIX() { return MUSIC_PREFIX + ':music-file:'; }
function calcStorageBytes() {
if (!window.idbGetAllKeys) return Promise.resolve(-1);
return window.idbGetAllKeys().then(keys => {
const fileKeys = keys.filter(k => k.indexOf(MUSIC_FILE_PREFIX()) === 0);
if (!fileKeys.length) return 0;
const BATCH = 20;
function readBatch(i) {
if (i >= fileKeys.length) return Promise.resolve(0);
return window.idbGetMany(fileKeys.slice(i, i + BATCH)).then(map => {
let total = 0;
fileKeys.slice(i, i + BATCH).forEach(k => {
const v = map[k];
if (v instanceof Blob) total += v.size;
else if (typeof v === 'string') total += v.length * 0.75;
});
return readBatch(i + BATCH).then(sub => total + sub);
});
}
return readBatch(0);
}).catch(() => -1);
}
function fmtStorageMB(bytes) {
if (bytes < 0) return '计算失败';
if (!bytes) return '0 MB';
const mb = bytes / 1048576;
return (mb < 0.01 ? '0.01' : mb.toFixed(1)) + ' MB';
}
function refreshStorageUse() {
const el = document.getElementById('sm-storage-use');
if (!el) return;
el.textContent = '计算中…';
calcStorageBytes().then(b => { const e = document.getElementById('sm-storage-use'); if (e) e.textContent = fmtStorageMB(b); });
}
function clearLocalAudioCache() {
if (!window.idbGetAllKeys || !window.idbDelete) { toast('当前环境不支持清理'); return; }
window.idbGetAllKeys().then(keys => {
const fileKeys = keys.filter(k => k.indexOf(MUSIC_FILE_PREFIX()) === 0);
if (!fileKeys.length) { toast('没有本地音频缓存'); refreshStorageUse(); return; }
const delIds = [];       // 要移除的歌曲 id（非种子，音频删了歌也播不了）
const cacheOnly = [];    // 种子歌的本地旋律缓存键（可再生成，只删缓存不动歌）
fileKeys.forEach(k => {
const id = k.slice(MUSIC_FILE_PREFIX().length);
const m = library.find(x => x.id === id);
if (m && seedIdxOf(m) >= 0) cacheOnly.push(k);
else delIds.push(id);
});
window.openModal('将删除 ' + fileKeys.length + ' 个本地音频文件，并从歌单移除 ' + delIds.length + ' 首本地歌曲（外链歌曲不受影响）。确定清理？', '', () => {
let p = Promise.resolve(true);
fileKeys.forEach(k => { p = p.then(() => window.idbDelete(k)); });
p.then(() => {
if (delIds.length) {
library = library.filter(m => !delIds.includes(m.id));
if (currentId && delIds.includes(currentId)) { teardownAudio(); currentId = null; }
saveLibrary();
}
if (audio) updatePlayerBar();
renderFloat();
refreshStorageUse();
toast('已清理本地音频缓存');
});
}, { noInput: true });
});
}
function openSettings() {
if (!window.openTCPanel) return;
const cooldownOpts = [
{ v: '0', label: '无冷却' },
{ v: '300000', label: '5 分钟' },
{ v: '600000', label: '10 分钟' }
].map(o => '<option value="' + o.v + '"' + (String(settings.cooldownMs) === o.v ? ' selected' : '') + '>' + o.label + '</option>').join('');
window.openTCPanel('音乐设置', '' +
'<div class="sm-set-row"><span>悬浮播放小框</span><label class="toggle"><input type="checkbox" id="sm-set-float"' + (settings.floatEn ? ' checked' : '') + '><span class="tk"></span></label></div>' +
'<div class="gs-row"><span>音乐请求触发概率</span><div class="stepper" id="sm-set-prob" data-min="0" data-max="30" data-step="5"><button class="stp-min">−</button><input class="stp-val" id="sm-set-prob-val" readonly><button class="stp-max">+</button></div></div>' +
'<div class="gs-row"><span>请求冷却时间</span><select class="tc-input" id="sm-set-cool" style="width:110px">' + cooldownOpts + '</select></div>' +
'<div class="gs-row"><span>桌面小组件封面</span><select class="tc-input" id="sm-set-wcov" style="width:120px"><option value="song"' + (settings.widgetCoverMode !== 'playlist' ? ' selected' : '') + '>歌曲封面</option><option value="playlist"' + (settings.widgetCoverMode === 'playlist' ? ' selected' : '') + '>歌单封面</option></select></div>' +
'<div class="sm-set-hint">聊天过程中 TA 会按概率请求和你一起听歌；播放时右上角出现可拖动的悬浮小框。想现在就要（或换你主动邀 TA）：在音乐页那首歌按「⋯」，快捷操作里有「邀请 TA 一起听」和「让 TA 邀我听这首」——后者不走概率、不等冷却</div>' +
'<div class="gs-row"><span>预订下一首概率</span><div class="stepper" id="sm-set-reserve" data-min="0" data-max="100" data-step="5"><button class="stp-min">−</button><input class="stp-val" id="sm-set-reserve-val" readonly><button class="stp-max">+</button></div></div>' +
'<div class="sm-set-hint">聊天过程中 TA 有概率「预订」下一首要播的音乐：把这首歌排进播放队列（底部播放条的「播放队列」里可见），并在聊天里发送系统消息；被预订的歌会按你排的顺序先播（设 0 = TA 从不预订下一首）</div>' +
'<div class="gs-row"><span>歌曲播完·切下一首概率</span><div class="stepper" id="sm-set-next" data-min="0" data-max="100" data-step="5"><button class="stp-min">−</button><input class="stp-val" id="sm-set-next-val" readonly><button class="stp-max">+</button></div></div>' +
'<div class="gs-row"><span>歌曲播完·随机挑歌概率</span><div class="stepper" id="sm-set-rand" data-min="0" data-max="100" data-step="5"><button class="stp-min">−</button><input class="stp-val" id="sm-set-rand-val" readonly><button class="stp-max">+</button></div></div>' +
'<div class="gs-row"><span>歌曲播完·换播放模式概率</span><div class="stepper" id="sm-set-modep" data-min="0" data-max="100" data-step="5"><button class="stp-min">−</button><input class="stp-val" id="sm-set-modep-val" readonly><button class="stp-max">+</button></div></div>' +
'<div class="sm-set-hint">一起听完一首歌时，TA 按上面三个概率主动控制播放：切到下一首 / 随机挑一首 / 把播放模式换成顺序播放·列表循环·随机播放·单曲循环；三个都不中就正常自动切下一首（全设 0 = TA 从不主动控制）</div>' +
'<div class="sm-set-row"><span>联系人可暂停你的播放</span><label class="toggle"><input type="checkbox" id="sm-set-pause-en"' + (settings.taPauseEn ? ' checked' : '') + '><span class="tk"></span></label></div>' +
'<div class="gs-row"><span>播放中·TA 暂停再播放概率</span><div class="stepper" id="sm-set-pauseprob" data-min="0" data-max="100" data-step="5"><button class="stp-min">−</button><input class="stp-val" id="sm-set-pauseprob-val" readonly><button class="stp-max">+</button></div></div>' +
'<div class="sm-set-hint">播放歌曲时 TA 有小概率突然暂停播放（聊天里发一张字卡），几秒后再帮你点播放恢复（再发一张字卡）；字卡文案在【字卡库 → 其他互动功能字卡 → 音乐】可逐张开关。上方开关关闭或概率设 0 = 关闭 TA 暂停权限；同一首歌只触发一次、触发后 10 分钟内不重复（不会一直暂停又继续）</div>' +
'<div class="gs-row"><span>TA 收藏歌曲概率</span><div class="stepper" id="sm-set-favprob" data-min="0" data-max="100" data-step="5"><button class="stp-min">−</button><input class="stp-val" id="sm-set-favprob-val" readonly><button class="stp-max">+</button></div></div>' +
'<div class="sm-set-hint">你播放歌曲听一会儿后，TA 有概率把这首歌收进「TA的收藏」（音乐页收藏 tab 右边可查看；已收藏过的歌不重复判定，两次收藏间隔至少 90 秒）</div>' +
'<div class="sm-set-row"><span>本地音频缓存</span><span id="sm-storage-use" style="color:var(--muted);font-size:12px">计算中…</span></div>' +
'<div class="mail-actions"><button class="cc-tool" id="sm-diag-req">诊断邀请</button><button class="cc-tool" id="sm-clear-cache">清理本地音频缓存</button><button class="cc-tool" id="sm-set-close">关闭</button></div>');
document.getElementById('sm-set-close').addEventListener('click', () => { document.getElementById('tc-mask').hidden = true; });
const diagBtn = document.getElementById('sm-diag-req');
if (diagBtn) diagBtn.addEventListener('click', function () {
const remain = Math.max(0, settings.cooldownMs - (Date.now() - cooldownAt));
const lines = [
'歌库: ' + library.length + ' 首',
'maybeMusicRequest: ' + (typeof window.maybeMusicRequest),
'reqProb: ' + settings.reqProb + ' → 实际 ' + (typeof settings.reqProb === 'number' ? settings.reqProb : 5) + '%',
'cooldownMs: ' + settings.cooldownMs,
'冷却剩余: ' + Math.ceil(remain / 1000) + ' s',
'openTCPanel: ' + (typeof window.openTCPanel),
'chatAddSystem: ' + (typeof window.chatAddSystem)
];
window.openTCPanel('音乐邀请诊断', '<div class="sm-set-hint">' + lines.join('<br>') + '</div><div class="mail-actions"><button class="cc-tool" id="sm-diag-force">强制触发一次</button><button class="cc-tool" id="sm-diag-close">关闭</button></div>');
document.getElementById('sm-diag-close').addEventListener('click', () => { document.getElementById('tc-mask').hidden = true; });
document.getElementById('sm-diag-force').addEventListener('click', () => {
document.getElementById('tc-mask').hidden = true;
if (!library.length) { toast('library 为空，无法触发'); return; }
const track = library[Math.floor(Math.random() * library.length)];
if (!openMusicInvitePanel(track.id, false)) { toast('邀请面板没能打开，请重进音乐页再试'); return; }
prewarmLocalAudio(track.id);
});
});
const clearBtn = document.getElementById('sm-clear-cache');
if (clearBtn) clearBtn.addEventListener('click', clearLocalAudioCache);
refreshStorageUse();
const bindProbStep = (id, key, def, max) => {
const valEl = document.getElementById(id + '-val');
const box = document.getElementById(id);
if (!valEl || !box) return;
valEl.value = probOf(settings[key], def);
box.querySelector('.stp-min').addEventListener('click', () => {
const nv = Math.max(0, (parseInt(valEl.value, 10) || 0) - 5);
valEl.value = nv; settings[key] = nv; saveSettings();
});
box.querySelector('.stp-max').addEventListener('click', () => {
const nv = Math.min(max, (parseInt(valEl.value, 10) || 0) + 5);
valEl.value = nv; settings[key] = nv; saveSettings();
});
};
bindProbStep('sm-set-prob', 'reqProb', 5, 30);
bindProbStep('sm-set-reserve', 'taReserveProb', 6, 100);
bindProbStep('sm-set-next', 'taNextProb', 15, 100);
bindProbStep('sm-set-rand', 'taRandProb', 10, 100);
bindProbStep('sm-set-modep', 'taModeProb', 5, 100);
bindProbStep('sm-set-pauseprob', 'taPauseProb', 3, 100);
bindProbStep('sm-set-favprob', 'taFavProb', 20, 100);
const syncPauseEn = function () {
const box = document.getElementById('sm-set-pauseprob');
if (box) box.style.opacity = settings.taPauseEn ? '' : '0.4';
const valEl = document.getElementById('sm-set-pauseprob-val');
if (valEl) valEl.style.pointerEvents = settings.taPauseEn ? '' : 'none';
};
const pauseEnCb = document.getElementById('sm-set-pause-en');
if (pauseEnCb) {
pauseEnCb.addEventListener('change', () => {
settings.taPauseEn = pauseEnCb.checked;
saveSettings();
syncPauseEn();
});
}
syncPauseEn();
const cool = document.getElementById('sm-set-cool');
if (cool) cool.addEventListener('change', () => { settings.cooldownMs = Number(cool.value); saveSettings(); });
const floatCb = document.getElementById('sm-set-float');
if (floatCb) floatCb.addEventListener('change', () => { settings.floatEn = floatCb.checked; floatHideByWidget = false; saveSettings(); syncFloatToggle(); renderFloat(); });
const wcov = document.getElementById('sm-set-wcov');
if (wcov) wcov.addEventListener('change', () => {
settings.widgetCoverMode = wcov.value;
saveSettings();
const m = findTrack(currentId);
if (m) setWidgetCover(m);
});
}
function bindWidget() {
const playBtn = document.getElementById('mw-play');
const prevBtn = document.getElementById('mw-prev');
const nextBtn = document.getElementById('mw-next');
const heartBtn = document.getElementById('mw-heart');
const modeBtn = document.getElementById('mw-mode');
const queueBtn = document.getElementById('mw-queue');
const bar = document.getElementById('mw-bar');
const fill = document.getElementById('mw-fill');
const knob = document.getElementById('mw-knob');
const curEl = document.getElementById('mw-cur');
const durEl = document.getElementById('mw-dur');
if (playBtn) playBtn.addEventListener('click', () => toggle(true));
if (modeBtn) modeBtn.addEventListener('click', cycleMode);
if (queueBtn) queueBtn.addEventListener('click', openQueuePanel);
if (prevBtn) prevBtn.addEventListener('click', () => prev(true));
if (nextBtn) nextBtn.addEventListener('click', () => next(true));
if (heartBtn) {
heartBtn.addEventListener('click', () => {
const m = findTrack(currentId);
if (!m) { toast('请先播放一首歌'); return; }
const liked = toggleFav(m.id);
toast(liked ? '已收藏' : '已取消收藏');
});
syncHeartIcons();
}
const fHeart = document.getElementById('sm-f-heart');
if (fHeart) {
fHeart.addEventListener('click', () => {
const m = findTrack(currentId);
if (!m) { toast('请先播放一首歌'); return; }
const liked = toggleFav(m.id);
toast(liked ? '已收藏' : '已取消收藏');
});
}
const pbHeart = document.getElementById('sm-pb-heart');
if (pbHeart) {
pbHeart.addEventListener('click', () => {
const m = findTrack(currentId);
if (!m) { toast('请先播放一首歌'); return; }
const liked = toggleFav(m.id);
toast(liked ? '已收藏' : '已取消收藏');
});
syncHeartIcons();
}
if (bar) {
bar.addEventListener('click', (e) => {
if (!audio || !audio.duration) return;
const r = bar.getBoundingClientRect();
audio.currentTime = ((e.clientX - r.left) / r.width) * audio.duration;
});
}
if (fill && curEl && durEl && knob) {
const iv = setInterval(() => {
if (!audio || !audio.duration) return;
if (musicBuffering()) return; // #795：缓冲期保留「缓冲中」文案，别拿冻住的时间盖回去
const pct = audio.currentTime / audio.duration * 100;
fill.style.width = pct + '%';
knob.style.left = pct + '%';
curEl.textContent = fmtDur(audio.currentTime);
durEl.textContent = fmtDur(audio.duration);
}, 500);
window._mwProgressTimer = iv;
}
const wSong = document.getElementById('mw-song');
if (wSong && !currentId) wSong.textContent = '未在播放';
const wArtist = document.getElementById('mw-artist');
if (wArtist && !currentId) wArtist.textContent = '音乐';
}
const musicApp = document.querySelector('.app[data-app="music"]');
const musicPage = document.getElementById('page-music');
if (musicApp && musicPage) {
musicApp.addEventListener('click', () => {
const editing = Array.from(document.querySelectorAll('.app-grid')).some(g => g.classList.contains('editing'));
if (editing) return;
document.querySelectorAll('.page').forEach(p => p.hidden = true);
musicPage.hidden = false;
renderPage();
probeAllMissingDurations();
ensureMissingCovers();
});
}
const musicBack = document.getElementById('music-back');
if (musicBack) {
musicBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-phone');
if (home) home.hidden = false;
});
}
document.querySelectorAll('#page-music .fav-tab').forEach(tab => {
tab.addEventListener('click', () => {
curTab = tab.dataset.mtab;
document.querySelectorAll('#page-music .fav-tab').forEach(x => x.classList.toggle('sel', x === tab));
document.querySelectorAll('#page-music .cal-card').forEach(c => { c.hidden = c.dataset.mpanel !== curTab; });
if (curTab === 'pl') renderPlaylists();
if (curTab === 'fav') renderFavList();
if (curTab === 'favta') renderTaFavList();
if (curTab === 'his') renderHistory();
});
});
const upBtn = document.getElementById('music-upload');
if (upBtn) upBtn.addEventListener('click', triggerUpload);
const urlBtn = document.getElementById('music-add-url');
if (urlBtn) urlBtn.addEventListener('click', openAddUrl);
const batchBtn = document.getElementById('music-batch');
if (batchBtn) batchBtn.addEventListener('click', openBatch);
const batchMgmt = document.getElementById('music-batch-manage');
if (batchMgmt) batchMgmt.addEventListener('click', () => { if (musicBatch) exitBatch(); else enterBatch(); });
const vipClean = document.getElementById('music-vip-clean');
if (vipClean) vipClean.addEventListener('click', openVipClean);
const setBtn = document.getElementById('music-set');
if (setBtn) setBtn.addEventListener('click', openSettings);
const playBtn = document.getElementById('sm-play');
if (playBtn) playBtn.addEventListener('click', () => toggle());
const modeBtn = document.getElementById('sm-mode');
if (modeBtn) modeBtn.addEventListener('click', cycleMode);
const fModeBtn = document.getElementById('sm-f-mode');
if (fModeBtn) fModeBtn.addEventListener('click', cycleMode);
const prevBtn = document.getElementById('sm-prev');
if (prevBtn) prevBtn.addEventListener('click', () => prev());
const nextBtn = document.getElementById('sm-next');
if (nextBtn) nextBtn.addEventListener('click', () => next());
const queueBtn = document.getElementById('sm-queue');
if (queueBtn) queueBtn.addEventListener('click', openQueuePanel);
const fPlay = document.getElementById('sm-f-play');
if (fPlay) fPlay.addEventListener('click', () => toggle());
const fPrev = document.getElementById('sm-f-prev');
if (fPrev) fPrev.addEventListener('click', () => prev());
const fNext = document.getElementById('sm-f-next');
if (fNext) fNext.addEventListener('click', () => next());
const fQueue = document.getElementById('sm-f-queue');
if (fQueue) fQueue.addEventListener('click', openQueuePanel);
const fCollapse = document.getElementById('sm-f-collapse');
if (fCollapse) fCollapse.addEventListener('click', toggleFloatMin);
const fMiniExpand = document.getElementById('sm-f-mini-expand');
if (fMiniExpand) fMiniExpand.addEventListener('click', toggleFloatMin);
const fMiniPlay = document.getElementById('sm-f-mini-play');
if (fMiniPlay) fMiniPlay.addEventListener('click', () => toggle());
const fToggle = document.getElementById('music-float-en');
if (fToggle) {
fToggle.addEventListener('change', () => {
settings.floatEn = fToggle.checked;
floatClosed = false;
floatHideByWidget = false; // 用户显式操作悬浮小窗开关 → 清除小组件抑制
saveSettings();
renderFloat();
});
}
function bootMusic() {
loadAll();
{
const known = { 2613048732: { name: 'Moonlit Dream', artist: 'DLSS · shell（月光梦）', cover: 'https://p2.music.126.net/cXuoNwFzgFoQF7bGvC2mIQ==/109951169832660411.jpg' }, 27538343: { name: 'Baby', artist: 'EXO-K', cover: '' } };
let changed = false;
const before = library.length;
library = library.filter(m => !(m.playlistId === 'spl_default' && (m.neteaseId === '28815250' || m.neteaseId === '2064961530')));
if (library.length !== before) changed = true;
library.forEach(m => {
if (m.playlistId === 'spl_default' && m.neteaseId) {
const k = known[m.neteaseId];
if (k && (!m.name || m.name.indexOf('网易云音乐-') === 0)) {
m.name = k.name; m.artist = k.artist; changed = true;
}
if (k && k.cover && !m.cover) { m.cover = k.cover; changed = true; }
}
});
if (changed) saveLibrary();
library.forEach(m => {
if (m.playlistId === 'spl_default' && m.neteaseId && m.name && m.name.indexOf('网易云音乐-') === 0) {
fetchNeteaseInfo(String(m.neteaseId), (info) => {
const mm = findTrack(m.id);
if (mm && info && info.name) {
mm.name = info.name;
if (info.artist) mm.artist = info.artist;
if (info.duration && !mm.duration) mm.duration = info.duration;
saveLibrary();
renderPage();
}
});
}
});
}
renderPage();
probeAllMissingDurations();
}
setupFloatDrag();
bindWidget();
if (window.__mochiDataReady) {
bootMusic();
} else {
document.addEventListener('mochi-restore-done', function h() {
document.removeEventListener('mochi-restore-done', h);
bootMusic();
});
}
document.addEventListener('contact-switched', function () {
try {
taActive = false;
cooldownAt = 0;
reqData = null;
myInvitePending = false; // 我方那条「在飞」闸同属互动状态：旧桌面的在飞不许把新桌口的邀请挡掉
libFilter = 'all';
libRenderShown = LIB_RENDER_LIMIT; // 切联系人时重置窗口化渲染计数
clearTaFavTimer();
try { renderFloat(); } catch (e) {}
try { syncTaFavTab(); renderTaFavList(); } catch (e) {}
} catch (e) {}
});
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("music-player.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("music-player.js"); try { console.error("[JS] music-player.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[music-player.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/calendar.js ===== */
(function () { try {
(function () {
const uid = window.activePrefix();
const store = window.activeStore();
const page = document.getElementById('page-calendar');
if (!page) return;
const MOODS = [
{ mood: '温柔', cat: '温暖', desc: '今天很温柔。' },
{ mood: '开心', cat: '温暖', desc: '今天心情很好。' },
{ mood: '愉快', cat: '温暖', desc: '今天过得很轻松。' },
{ mood: '满足', cat: '温暖', desc: '今天觉得很满足。' },
{ mood: '放松', cat: '温暖', desc: '今天慢慢放松着。' },
{ mood: '安心', cat: '温暖', desc: '今天很安心。' },
{ mood: '平静', cat: '平静', desc: '今天很平静。' },
{ mood: '安静', cat: '平静', desc: '今天想安静一点。' },
{ mood: '专注', cat: '平静', desc: '今天专注于眼前的事。' },
{ mood: '思考中', cat: '平静', desc: '今天一直在思考。' },
{ mood: '想念', cat: '想念', desc: '今天有些想你。' },
{ mood: '等待', cat: '想念', desc: '今天静静等着与你相遇。' },
{ mood: '期待', cat: '想念', desc: '今天期待着一点惊喜。' },
{ mood: '牵挂', cat: '想念', desc: '今天一直惦记着你。' },
{ mood: '疲惫', cat: '低落', desc: '今天有一点累。' },
{ mood: '孤单', cat: '低落', desc: '今天有些安静。' },
{ mood: '烦恼', cat: '低落', desc: '今天有些事情放不下。' },
{ mood: '精神很好', cat: '活跃', desc: '今天状态很好。' },
{ mood: '兴致高涨', cat: '活跃', desc: '今天充满热情。' },
{ mood: '充满动力', cat: '活跃', desc: '今天想做很多事情。' }
];
const ACTIVITIES = [
'看书', '整理书籍', '写东西', '记录想法', '工作中', '整理资料',
'回复消息', '听音乐', '戴着耳机发呆', '哼着歌', '喝茶', '泡茶中',
'喝点饮料', '吃点心', '吃饭中', '休息中', '小睡一会', '发呆',
'想事情', '思考中', '放空自己', '散步', '看风景', '晒太阳',
'吹吹风', '听雨声', '看夜空', '看照片', '放松中', '创作中',
'整理照片', '看视频', '看电影', '找点事情做', '整理东西', '安静待着',
'看着窗外', '等待中', '想着你', '回忆过去', '想靠近你', '陪着你',
'等你来聊天', '在线中', '忙碌中', '想给你一点惊喜', '静静待着', '在这里等你'
];
const MOOD_ICONS = {
'温暖': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7.5-4.7-9.3-9A5.3 5.3 0 0112 6.4a5.3 5.3 0 019.3 5.6c-1.8 4.3-9.3 9-9.3 9z"/></svg>',
'平静': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
'想念': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>',
'低落': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/></svg>',
'活跃': '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5S4.5 15.2 4.5 9.9A4.9 4.9 0 0112 7.1a4.9 4.9 0 017.5 2.8c0 5.3-7.5 10.6-7.5 10.6z"/></svg>'
};
function todayStr() {
const d = new Date();
return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function calTextOnly(c) {
if (typeof c !== 'string' || !c) return false;
if (c.indexOf('data:') === 0) return false;
if (c.indexOf('|||') >= 0) return false;
if (c.indexOf('@@m:') >= 0) return false;
if (/^https?:\/\//i.test(c)) return false;
return true;
}
function calCleanMsg(s) {
if (typeof s !== 'string') return s;
return s.replace(/@@m:[0-9a-f]{32}/g, '[图片]').replace(/data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '[图片]');
}
function genMessage() {
const cards = [];
const custom = (window.getCustomCards && window.getCustomCards()) || [];
const pokeSet = (function () {
try {
const pk = (window.getPokeCards && window.getPokeCards()) || [];
return pk.length ? new Set(pk) : null;
} catch (e) { return null; }
})();
custom.forEach(c => {
if (pokeSet && pokeSet.has(c)) return;
if (calTextOnly(c)) cards.push(c);
});
const defs = (window.getDefaultCardGroups && window.getDefaultCardGroups('main')) || [];
const dcfg = (window.defaultCardCfg && window.defaultCardCfg()) || {};
const catOn = window.defaultCardCat ? window.defaultCardCat('main') : true;
const isOff = window.isDefaultCardOff || null;
if (dcfg.enabled !== false && catOn) {
defs.forEach(([g, arr]) => { if (Array.isArray(arr)) arr.forEach(c => { if (isOff && isOff('main', c)) return; if (!calTextOnly(c)) return; cards.push(c); }); });
}
if (!cards.length) return '今天也想对你说点什么...';
const maxCount = Math.min(8, cards.length);
const minCount = Math.min(3, maxCount);
const count = minCount + Math.floor(Math.random() * (maxCount - minCount + 1));
const pool = cards.slice();
const sel = [];
for (let i = 0; i < count && pool.length; i++) {
const idx = Math.floor(Math.random() * pool.length);
sel.push(pool.splice(idx, 1)[0]);
}
return sel.join('  ');
}
function normDateStr(s) {
const p = String(s || '').split('-');
if (p.length !== 3) return null;
const y = +p[0], m = +p[1], d = +p[2];
if (!y || !(m >= 1 && m <= 12) || !(d >= 1 && d <= 31)) return null;
return y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
}
function inferFirstUse() {
const cands = [];
try {
const pref = window.activePrefix() + ':';
const isDef = window.activePrefix() === 'xy-home-v2:default';
const re = /(\d{4}-\d{1,2}-\d{1,2})$/;
const ls = window.localStorage;
for (let i = 0; i < ls.length; i++) {
const k = ls.key(i) || '';
let tail = null;
if (k.indexOf(pref) === 0) tail = k.slice(pref.length);
else if (isDef && k.indexOf('xy-home-v2:') === 0) {
const rest = k.slice('xy-home-v2:'.length);
if (rest.indexOf(':') < 0) tail = rest; // 迁移前的旧顶层键（无第二段冒号）
}
if (!tail || /^cal-\d/.test(tail)) continue;
const m = re.exec(tail);
if (m) { const n = normDateStr(m[1]); if (n) cands.push(n); }
}
} catch (e) {}
try {
const ql = JSON.parse(store.get('quote-history') || '[]');
(Array.isArray(ql) ? ql : []).forEach(x => { if (x && x.date) { const n = normDateStr(x.date); if (n) cands.push(n); } });
} catch (e) {}
if (!cands.length) return null;
cands.sort();
return cands[0];
}
let _firstUse = null;
function firstUseDate() {
if (_firstUse) return _firstUse;
let saved = null;
try { saved = normDateStr(store.get('first-use-date') || ''); } catch (e) {}
const inferred = inferFirstUse();
_firstUse = (saved && inferred) ? (inferred < saved ? inferred : saved) : (saved || inferred || todayStr());
if (_firstUse > todayStr()) _firstUse = todayStr(); // 脏数据兜底：首用日不可能在未来
store.set('first-use-date', _firstUse);
try { if (window.idbSet) window.idbSet(window.activePrefix() + ':first-use-date', _firstUse); } catch (e) {}
return _firstUse;
}
let _cleanedOld = false;
function cleanPreFirstEntries() {
if (_cleanedOld) return;
_cleanedOld = true;
const fu = firstUseDate();
const re = /^cal-(\d{4}-\d{2}-\d{2})$/;
const tailOf = (k) => {
try {
const pref = window.activePrefix() + ':';
if (k.indexOf(pref) === 0) return k.slice(pref.length);
if (window.activePrefix() === 'xy-home-v2:default' && k.indexOf('xy-home-v2:') === 0) {
const rest = k.slice('xy-home-v2:'.length);
if (rest.indexOf(':') < 0) return rest;
}
} catch (e) {}
return null;
};
try {
const kill = [];
const ls = window.localStorage;
for (let i = 0; i < ls.length; i++) {
const tail = tailOf(ls.key(i) || '');
const m = tail ? re.exec(tail) : null;
if (m && m[1] < fu) kill.push(m[1]);
}
kill.forEach(ds => { try { store.remove('cal-' + ds); } catch (e) {} });
} catch (e) {}
try {
if (window.idbGetAllKeys && window.idbDelete) {
window.idbGetAllKeys().then(keys => {
(keys || []).forEach(k => {
if (typeof k !== 'string') return;
const tail = tailOf(k);
const m = tail ? re.exec(tail) : null;
if (m && m[1] < fu) { try { window.idbDelete(k); } catch (e) {} }
});
}).catch(() => {});
}
} catch (e) {}
}
function getDayEntry(dateStr) {
if (!dateStr) return null;
const p0 = dateStr.split('-');
const d0 = new Date(+p0[0], +p0[1] - 1, +p0[2]);
const n0 = new Date();
if (d0 > new Date(n0.getFullYear(), n0.getMonth(), n0.getDate())) {
try {
const k = 'cal-' + dateStr;
if (store.get(k)) store.remove(k);
if (window.idbDelete) window.idbDelete(window.activePrefix() + ':' + k);
} catch (e) {}
return null;
}
if (dateStr < firstUseDate()) {
try {
const kb = 'cal-' + dateStr;
if (store.get(kb)) store.remove(kb);
} catch (e) {}
return null;
}
const key = 'cal-' + dateStr;
let entry = null;
try { entry = JSON.parse(store.get(key) || 'null'); } catch (e) {}
if (!entry) {
const m = pick(MOODS);
entry = {
mood: m.mood, cat: m.cat, desc: m.desc,
activity: pick(ACTIVITIES),
message: genMessage(),
date: dateStr
};
store.set(key, JSON.stringify(entry));
try { if (window.idbSet) window.idbSet(window.activePrefix() + ':' + key, JSON.stringify(entry)); } catch (e) {}
}
return entry;
}
let calCache = null;
function getToday() {
const ds = todayStr();
if (calCache && calCache.date === ds) return calCache;
calCache = getDayEntry(ds);
return calCache;
}
window.calGetDayEntry = getDayEntry;
window.calGetMyMessage = function (ds) { return store.get('cal-my-' + ds) || ''; };
document.addEventListener('contact-switched', function () {
try { calCache = null; viewY = 0; viewM = -1; selDate = todayStr(); _firstUse = null; _cleanedOld = false; } catch (e) {}
});
let viewY = 0, viewM = -1; // 0=当前月
let selDate = todayStr();
function dayRecordSet(y, m) {
const set = new Set();
const daysInMonth = new Date(y, m + 1, 0).getDate();
for (let d = 1; d <= daysInMonth; d++) {
const ds = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
if (store.get('cal-my-' + ds) || store.get('memo-' + ds) || store.get('today-mood-' + ds)) set.add(ds);
}
['memo-history', 'mood-history'].forEach((hk) => {
try {
JSON.parse(store.get(hk) || '[]').forEach((x) => {
if (!(x && x.ts && x.text)) return;
const dt = new Date(x.ts);
if (dt.getFullYear() === y && dt.getMonth() === m) {
set.add(dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0'));
}
});
} catch (e) {}
});
return set;
}
function renderGrid() {
const grid = document.getElementById('cal-grid');
if (!grid) return;
const now = new Date();
if (viewM < 0) { viewY = now.getFullYear(); viewM = now.getMonth(); }
const y = viewY, m = viewM;
const monthEl = document.getElementById('cal-month-txt');
if (monthEl) monthEl.textContent = y + ' 年 ' + (m + 1) + ' 月';
const first = new Date(y, m, 1);
const days = new Date(y, m + 1, 0).getDate();
const startWd = first.getDay();
const wds = ['日', '一', '二', '三', '四', '五', '六'];
let html = wds.map(w => '<span class="cal-wd">' + w + '</span>').join('');
for (let i = 0; i < startWd; i++) html += '<span class="cal-cell blank"></span>';
let recSet = null;
try { recSet = dayRecordSet(y, m); } catch (e) { recSet = new Set(); }
for (let d = 1; d <= days; d++) {
const isToday = d === now.getDate() && y === now.getFullYear() && m === now.getMonth();
const ds = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
let wCls = '';
try { if (window.waterDayHas && window.waterDayHas(ds)) wCls = ' cal-water'; } catch (e) {}
const rCls = recSet.has(ds) ? ' cal-rec' : '';
html += '<span class="cal-cell' + wCls + rCls + (isToday ? ' today' : '') + (ds === selDate ? ' sel' : '') + '" data-date="' + ds + '">' + d + '</span>';
}
grid.innerHTML = html;
}
const calGridEl = document.getElementById('cal-grid');
if (calGridEl) {
calGridEl.addEventListener('click', (ev) => {
const cell = ev.target.closest('.cal-cell');
if (!cell || cell.classList.contains('blank')) return;
const ds = cell.getAttribute('data-date');
if (!ds || ds === selDate) return;
selDate = ds;
render();
});
}
const calPrev = document.getElementById('cal-prev');
if (calPrev) calPrev.addEventListener('click', () => { viewM--; if (viewM < 0) { viewM = 11; viewY--; } renderGrid(); });
const calNext = document.getElementById('cal-next');
if (calNext) calNext.addEventListener('click', () => { viewM++; if (viewM > 11) { viewM = 0; viewY++; } renderGrid(); });
function getMyMessage() {
const v = store.get('cal-my-' + todayStr());
return v || '';
}
function renderMyMessage() {
const el = document.getElementById('cal-my-message');
if (!el) return;
const msg = store.get('cal-my-' + selDate);
el.textContent = msg || (selDate === todayStr() ? '今天想说点什么...' : calEmptyTxt('这一天没有留下留言'));
const btn = document.getElementById('cal-edit-btn');
if (btn) btn.hidden = selDate !== todayStr();
}
function calEmptyTxt(finalTxt) {
return (window.mochiDataPending && window.mochiDataPending()) ? window.mochiLoadingText() : finalTxt;
}
function renderDayNotes(dd, isFuture) {
const futureTip = '这一天还没有内容';
const histOnDay = function (histKey) {
try {
const list = JSON.parse(store.get(histKey) || '[]');
return list.filter(x => x && x.ts && new Date(x.ts).toDateString() === dd.toDateString())
.map(x => x.text).filter(Boolean);
} catch (e) { return []; }
};
const qEl = document.getElementById('cal-quote');
if (qEl) {
if (isFuture) {
qEl.textContent = futureTip;
} else {
let qt = '';
try {
const ql = JSON.parse(store.get('quote-history') || '[]');
const hit = ql.find(x => x && x.date === selDate);
qt = hit ? hit.text : '';
} catch (e) {}
if (!qt && selDate === todayStr()) {
try { qt = (window.getQuoteOfDay && window.getQuoteOfDay()) || ''; } catch (e) {}
}
qEl.textContent = (qt || calEmptyTxt(selDate === todayStr() ? '今天还没有情话' : '这一天没有留下情话'));
if (qEl.textContent && window.taFit) qEl.textContent = window.taFit(qEl.textContent);
}
}
const memo = isFuture ? '' : (store.get('memo-' + selDate) || histOnDay('memo-history').join('；'));
const mood = isFuture ? '' : (store.get('today-mood-' + selDate) || histOnDay('mood-history').join('；'));
const memoEl = document.getElementById('cal-memo');
if (memoEl) memoEl.textContent = isFuture ? futureTip : (memo || calEmptyTxt('这一天没有备忘'));
const moodEl = document.getElementById('cal-mood');
if (moodEl) moodEl.textContent = isFuture ? futureTip : (mood || calEmptyTxt('这一天没有记录心情'));
const statsEl = document.getElementById('cal-stats');
if (statsEl) {
statsEl.style.whiteSpace = 'pre-line';
if (isFuture) {
statsEl.textContent = futureTip;
} else {
const norm = (s) => {
const p = String(s).split('-');
if (p.length !== 3) return String(s);
return p[0] + '-' + String(+p[1]).padStart(2, '0') + '-' + String(+p[2]).padStart(2, '0');
};
const myName = store.get('lbl-user') || '我';
const taName = store.get('lbl-partner') || 'TA';
const isToday = selDate === todayStr();
const dayKey = (d) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const pickDay = (logKey) => {
try {
const list = JSON.parse(store.get(logKey) || '[]');
return list.find(x => x && norm(x.date) === selDate) || null;
} catch (e) { return null; }
};
let fm = 0, ft = 0, wm = 0, wt = 0;
if (isToday) {
const k = dayKey(dd);
fm = parseInt(store.get('day-fish-' + k) || '0', 10) || 0;
ft = parseInt(store.get('day-fish-ta-' + k) || '0', 10) || 0;
wm = parseInt(store.get('day-work-' + k) || '0', 10) || 0;
wt = parseInt(store.get('day-work-ta-' + k) || '0', 10) || 0;
} else {
const f = pickDay('fish-day-add');
const w = pickDay('work-day-add');
if (f) { fm = f.mine || 0; ft = f.ta || 0; }
if (w) { wm = w.mine || 0; wt = w.ta || 0; }
}
const lines = [];
if (fm || ft || isToday) lines.push('摸鱼值　' + myName + ' +' + fm + ' · ' + taName + ' +' + ft);
if (wm || wt || isToday) lines.push('工作值　' + myName + ' +' + wm + ' · ' + taName + ' +' + wt);
statsEl.textContent = lines.length ? lines.join('\n') : calEmptyTxt('这一天没有摸鱼 / 工作记录');
}
}
}
function renderMoodEntry() {
const entry = document.getElementById('cal-mood-entry');
if (!entry) return;
const mineEl = document.getElementById('mood-entry-mine');
const taEl = document.getElementById('mood-entry-ta');
const taLabel = document.getElementById('mood-entry-ta-label');
let md = null;
try { md = window.moodDiaryToday ? window.moodDiaryToday() : null; } catch (e) { md = null; }
const nm = store.get('lbl-partner') || 'TA';
if (taLabel) taLabel.textContent = nm + '（心情日记）';
if (mineEl) mineEl.textContent = (md && md.mine) ? (md.mine.e + ' ' + md.mine.n) : calEmptyTxt('今天还没记心情');
if (taEl) taEl.textContent = (md && md.ta) ? (md.ta.e + ' ' + md.ta.n)
: ((md && md.taUnknown) ? (window.mochiLoadingText ? window.mochiLoadingText() : calEmptyTxt('今天还没有互动')) : calEmptyTxt('今天还没有互动'));
}
document.addEventListener('mood-interact-recorded', function () { try { renderMoodEntry(); } catch (e) {} });
function render() {
try { ensureFishHeat(); } catch (e) {} // 摸鱼/工作「当日统计」随 selDate 切换刷新
try { renderMoodEntry(); } catch (e) {}
const parts = selDate.split('-');
const dd = new Date(+parts[0], +parts[1] - 1, +parts[2]);
const n2 = new Date();
const isFuture = dd > new Date(n2.getFullYear(), n2.getMonth(), n2.getDate());
const e = isFuture ? null : getDayEntry(selDate);
const isBefore = !isFuture && !e && selDate < firstUseDate();
cleanPreFirstEntries();
const taCard = document.getElementById('cal-ta-card');
const meCard = document.getElementById('cal-me-card');
const emptyCard = document.getElementById('cal-empty-card');
const emptyTxt = document.getElementById('cal-empty-txt');
if (isFuture || isBefore) {
if (taCard) taCard.hidden = true;
if (meCard) meCard.hidden = true;
if (emptyCard) emptyCard.hidden = false;
if (emptyTxt) emptyTxt.textContent = isFuture ? '这一天还没有内容，等到了那一天再来看看吧' : '开始使用之前的日子，没有留下内容';
renderGrid();
return;
}
if (taCard) taCard.hidden = false;
if (meCard) meCard.hidden = false;
if (emptyCard) emptyCard.hidden = true;
const dateEl = document.getElementById('cal-today-date');
if (dateEl) dateEl.textContent = e ? e.date : selDate;
const catEl = document.getElementById('cal-mood-cat');
if (catEl) catEl.textContent = e ? e.cat : '未到来';
const icoEl = document.getElementById('cal-mood-ico');
if (icoEl) icoEl.innerHTML = MOOD_ICONS[e ? e.cat : '平静'] || MOOD_ICONS['平静'];
const nameEl = document.getElementById('cal-mood-name');
if (nameEl) nameEl.textContent = e ? e.mood : '未来';
const descEl = document.getElementById('cal-mood-desc');
if (descEl) descEl.textContent = e ? (window.taFit ? window.taFit(e.desc) : e.desc) : calEmptyTxt('这一天还没有内容');
const actEl = document.getElementById('cal-activity');
if (actEl) actEl.textContent = e ? (window.taFit ? window.taFit(e.activity) : e.activity) : '—';
const msgEl = document.getElementById('cal-message');
if (msgEl) msgEl.textContent = e ? (window.taFit ? window.taFit(calCleanMsg(e.message)) : calCleanMsg(e.message)) : calEmptyTxt('这一天还没有留言');
renderMyMessage();
renderDayNotes(dd, isFuture);
renderGrid();
}
if (window.mochiOnDataReady) window.mochiOnDataReady(render);
let _heatCard = null;
function heatNorm(s) {
const p = String(s || '').split('-');
if (p.length !== 3) return null;
const y = +p[0], m = +p[1], d = +p[2];
if (!y || !(m >= 1 && m <= 12) || !(d >= 1 && d <= 31)) return null;
return new Date(y, m - 1, d);
}
function ensureFishHeat() {
const emptyCard = document.getElementById('cal-empty-card');
const meCard = document.getElementById('cal-me-card');
const anchor = emptyCard || meCard;
if (!anchor) return;
if (!_heatCard) {
_heatCard = document.createElement('div');
_heatCard.className = 'cal-card glass';
_heatCard.id = 'cal-fish-heat';
_heatCard.innerHTML =
'<div class="cal-sec">' +
'<div class="cal-sec-head"><div class="cal-sec-title">摸鱼 · 工作（日统计）</div><span class="fh-range" id="fh-range"></span></div>' +
'<div class="fh-bars" id="fh-wrap"></div>' +
'</div>';
anchor.parentNode.insertBefore(_heatCard, anchor.nextSibling);
}
const rangeEl = document.getElementById('fh-range');
const wrap = document.getElementById('fh-wrap');
if (!wrap) return;
const parts = selDate.split('-');
const dd = new Date(+parts[0], +parts[1] - 1, +parts[2]);
const n2 = new Date();
const today0 = new Date(n2.getFullYear(), n2.getMonth(), n2.getDate());
const isFuture = dd > today0;
const isBefore = !isFuture && selDate < firstUseDate();
if (isFuture || isBefore) {
if (rangeEl) rangeEl.textContent = isFuture ? '这一天还没到来' : '开始使用之前没有记录';
wrap.innerHTML = '<div class="fh-empty">' + (isFuture ? '等到了那一天再来看看吧' : '开始使用之前的日子没有摸鱼 / 工作记录') + '</div>';
return;
}
if (rangeEl) rangeEl.textContent = (dd.getMonth() + 1) + ' 月 ' + dd.getDate() + ' 日 · 完整日统计';
const isToday = selDate === todayStr();
const dayKey = (d) => d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const norm = (s) => {
const p = String(s).split('-');
if (p.length !== 3) return String(s);
return p[0] + '-' + String(+p[1]).padStart(2, '0') + '-' + String(+p[2]).padStart(2, '0');
};
const pickDay = (logKey) => {
try {
const list = JSON.parse(store.get(logKey) || '[]');
return list.find(x => x && norm(x.date) === selDate) || null;
} catch (e) { return null; }
};
let fm = 0, ft = 0, wm = 0, wt = 0;
if (isToday) {
const k = dayKey(dd);
fm = parseInt(store.get('day-fish-' + k) || '0', 10) || 0;
ft = parseInt(store.get('day-fish-ta-' + k) || '0', 10) || 0;
wm = parseInt(store.get('day-work-' + k) || '0', 10) || 0;
wt = parseInt(store.get('day-work-ta-' + k) || '0', 10) || 0;
} else {
const f = pickDay('fish-day-add');
const w = pickDay('work-day-add');
if (f) { fm = f.mine || 0; ft = f.ta || 0; }
if (w) { wm = w.mine || 0; wt = w.ta || 0; }
}
const myName = store.get('lbl-user') || '我';
const taName = store.get('lbl-partner') || 'TA';
if (!fm && !ft && !wm && !wt) {
wrap.innerHTML = '<div class="fh-empty">这一天没有摸鱼 / 工作记录</div>';
return;
}
const maxV = Math.max(fm, ft, wm, wt, 1);
const pct = (v) => Math.max(4, Math.round(v / maxV * 100));
const bars = [
{ label: '摸鱼 · ' + myName, v: fm, cls: 'fish' },
{ label: '摸鱼 · ' + taName, v: ft, cls: 'fish' },
{ label: '工作 · ' + myName, v: wm, cls: 'work' },
{ label: '工作 · ' + taName, v: wt, cls: 'work' }
];
let html = '';
bars.forEach(b => {
html += '<div class="fh-bar-row ' + b.cls + '">' +
'<span class="fh-label">' + b.label + '</span>' +
'<div class="fh-track"><div class="fh-fill" style="width:' + pct(b.v) + '%"></div></div>' +
'<span class="fh-val">+' + b.v + '</span>' +
'</div>';
});
wrap.innerHTML = html;
}
const calApp = document.querySelector('.app[data-app="calendar"]');
if (calApp && page) {
calApp.addEventListener('click', () => {
const editing = Array.from(document.querySelectorAll('.app-grid')).some(g => g.classList.contains('editing'));
if (editing) return;
document.querySelectorAll('.page').forEach(p => p.hidden = true);
page.hidden = false;
viewM = -1;
selDate = todayStr();
render();
});
}
const editBtn = document.getElementById('cal-edit-btn');
if (editBtn) {
editBtn.addEventListener('click', () => {
if (window.openModal) {
window.openModal('编辑我的留言', getMyMessage(), (v) => {
const val = (v || '').trim();
if (val) {
store.set('cal-my-' + todayStr(), val);
renderMyMessage();
}
});
}
});
}
const calBack = document.getElementById('cal-back');
if (calBack) {
calBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const phonePage = document.getElementById('page-phone');
if (phonePage) phonePage.hidden = false;
});
}
(function () {
const key = 'greeted-' + todayStr();
let greeted = false; // 本会话只显示一次
function openCalPage() {
const calApp = document.querySelector('.app[data-app="calendar"]');
if (!calApp || !page) return;
const editing = Array.from(document.querySelectorAll('.app-grid')).some(g => g.classList.contains('editing'));
if (editing) return;
document.querySelectorAll('.page').forEach(p => p.hidden = true);
page.hidden = false;
viewM = -1;
selDate = todayStr();
render();
}
function hideGreetBanner() {
const el = document.getElementById('daily-greet');
if (!el) return;
el.hidden = true;
clearTimeout(el._timer);
}
(function () {
const phonePageEl = document.getElementById('page-phone');
if (!phonePageEl || typeof MutationObserver === 'undefined') return;
try {
new MutationObserver(function () { if (phonePageEl.hidden) hideGreetBanner(); })
.observe(phonePageEl, { attributes: true, attributeFilter: ['hidden'] });
} catch (e) {}
})();
function showGreetBanner(e2, name) {
let el = document.getElementById('daily-greet');
if (!el) {
el = document.createElement('div');
el.id = 'daily-greet';
el.style.cssText = 'position:fixed;top:calc(12px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:89;width:min(330px,calc(100% - 24px));box-sizing:border-box;background:rgba(255,255,255,.97);border:1px solid rgba(0,0,0,.1);border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.12);padding:12px 14px;cursor:pointer;-webkit-tap-highlight-color:transparent;font-family:inherit;text-align:left;';
const t = document.createElement('div');
t.style.cssText = 'font-size:12px;font-weight:700;color:var(--ink,#111);margin-bottom:6px;';
const b = document.createElement('div');
b.style.cssText = 'font-size:12px;color:#666;line-height:1.6;white-space:pre-line;word-break:break-word;';
el.appendChild(t); el.appendChild(b);
el._t = t; el._b = b;
el.addEventListener('click', () => { hideGreetBanner(); openCalPage(); });
document.body.appendChild(el);
}
el._t.textContent = name + ' 的今日留言';
let mdLine = '';
try {
const md = window.moodDiaryToday ? window.moodDiaryToday() : null;
if (md && md.ta) mdLine = '\n梦角（心情日记）：' + md.ta.e + ' ' + md.ta.n;
} catch (e) { mdLine = ''; }
const gbody = '今日心情：' + e2.mood + '（' + e2.cat + '）\nTA 正在：' + e2.activity + '\n\nTA 留言：\n' + calCleanMsg(e2.message) + mdLine;
el._b.textContent = window.taFit ? window.taFit(gbody) : gbody;
el.hidden = false;
el.style.transition = 'none';
el.style.opacity = '0';
el.style.transform = 'translateX(-50%) translateY(-8px)';
requestAnimationFrame(() => {
el.style.transition = 'opacity .25s ease, transform .25s ease';
el.style.opacity = '1';
el.style.transform = 'translateX(-50%) translateY(0)';
});
clearTimeout(el._timer);
el._timer = setTimeout(hideGreetBanner, 8000);
}
function doGreet() {
const myCid = window.__activeCid || 'default';
greeted = true;
store.set(key, '1');
try { if (window.idbSet) window.idbSet(window.activePrefix() + ':' + key, '1'); } catch (e) {}
const splashEl = document.getElementById('splash');
const iv = setInterval(() => {
if ((window.__activeCid || 'default') !== myCid) { try { clearInterval(iv); } catch (e) {} return; }
if (!splashEl || splashEl.classList.contains('hide')) {
clearInterval(iv);
setTimeout(() => {
if ((window.__activeCid || 'default') !== myCid) return;
try {
const phonePage = document.getElementById('page-phone');
if (phonePage && phonePage.hidden) return;
const mm = document.getElementById('modal-mask');
const tc = document.getElementById('tc-mask');
if ((mm && !mm.hidden) || (tc && !tc.hidden)) return;
} catch (e) {}
showGreetBanner(getToday(), store.get('lbl-partner') || 'TA');
}, 1000);
}
}, 500);
setTimeout(() => { try { clearInterval(iv); } catch (e) {} }, 30000); // 30s 兜底停止轮询
}
function maybeGreet() {
if (greeted) return;
if (store.get(key)) { greeted = true; return; }
if (window.idbGet) {
const myPrefix = window.activePrefix();
window.idbGet(myPrefix + ':' + key).then(v => {
if (window.activePrefix() !== myPrefix) return;
if (v) { greeted = true; store.set(key, '1'); return; }
if (greeted) return;
doGreet();
}).catch(() => { if (window.activePrefix() !== myPrefix) return; if (!greeted) doGreet(); });
} else {
doGreet();
}
}
maybeGreet();
})();
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("calendar.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("calendar.js"); try { console.error("[JS] calendar.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[calendar.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/divination.js ===== */
(function () { try {
(function () {
const page = document.getElementById('page-divine');
if (!page) return;
let mode = 'tarot';
let count = 3;
const store = window.activeStore();
const TAROT = [
{ name: '愚人', icon: 'sun', pos: '新的开始，勇敢出发。', neg: '鲁莽行事，需三思。', detail: '天真无畏的开端。此刻最适合跟随直觉迈出第一步，别怕未知，路上自有风景与贵人。' },
{ name: '魔术师', icon: 'wand', pos: '掌握资源，心想事成。', neg: '空想多于行动。', detail: '你手中早已握有需要的资源与能力。把想法落到行动上，主动出击，一切皆可成。' },
{ name: '女祭司', icon: 'moon', pos: '直觉敏锐，静观其变。', neg: '忽视内心的声音。', detail: '答案不在表面，而在直觉与静默之中。慢下来倾听内心，你会知道该怎么做。' },
{ name: '皇后', icon: 'flower', pos: '丰盛滋养，温柔以待。', neg: '过度付出忽略自己。', detail: '温柔与丰盛正在靠近。好好照顾自己，也大方接纳身边的美好与爱意。' },
{ name: '皇帝', icon: 'crown', pos: '稳固掌控，责任担当。', neg: '固执己见，控制过强。', detail: '秩序与责任带来稳固。用理性掌控局面，你比想象中更有力量。' },
{ name: '教皇', icon: 'book', pos: '遵循传统，获得指引。', neg: '墨守成规，缺乏变通。', detail: '此时遵循经验与传统会更有帮助。向信任的人请教，会得到可靠的指引。' },
{ name: '恋人', icon: 'heart', pos: '选择与联结，心意相通。', neg: '摇摆不定，沟通受阻。', detail: '重要的选择与联结正在发生。诚实面对心意，彼此靠近才能走得更远。' },
{ name: '战车', icon: 'chariot', pos: '坚定前进，掌控方向。', neg: '失去方向，内耗拉扯。', detail: '方向已经明确，只管坚定向前。专注目标，别被路上的杂音分心。' },
{ name: '力量', icon: 'lion', pos: '温柔的力量，勇气在心。', neg: '缺乏自信，逞强硬撑。', detail: '真正的力量是温柔与耐心。以柔克刚，你能化解眼前的难题。' },
{ name: '隐士', icon: 'lamp', pos: '独处思考，寻找答案。', neg: '孤僻封闭，拒绝帮助。', detail: '独处的时光正是成长的养分。给自己一点安静，答案会自己浮现。' },
{ name: '命运之轮', icon: 'wheel', pos: '时来运转，顺势而行。', neg: '运势波动，随遇而安。', detail: '时机正在转动，顺势而为。抓住变化的窗口，好运悄然靠近。' },
{ name: '正义', icon: 'scales', pos: '公平公正，理性裁决。', neg: '偏见失衡，犹豫不决。', detail: '因果分明，公道自在人心。坦然面对决定，真实会被看见。' },
{ name: '倒吊人', icon: 'hanged', pos: '换个角度，暂停思考。', neg: '无谓牺牲，停滞不前。', detail: '换个角度看问题，也许困局另有出口。暂停不是放弃，是为了更好的出发。' },
{ name: '死神', icon: 'skull', pos: '结束与新生，翻篇向前。', neg: '抗拒改变，迟迟不放。', detail: '旧章已经翻过，新页正在展开。放下执念，改变会带来意想不到的礼物。' },
{ name: '节制', icon: 'cup', pos: '平衡调和，恰到好处。', neg: '失衡过度，缺乏节制。', detail: '一切讲究平衡。恰到好处的付出与等待，会让事情走向圆满。' },
{ name: '恶魔', icon: 'devil', pos: '看清执念，挣脱束缚。', neg: '深陷欲望，难以自拔。', detail: '看清什么在捆绑你。放下执念与贪求，你会发现自由其实唾手可得。' },
{ name: '高塔', icon: 'tower', pos: '突变的觉醒，打破僵局。', neg: '恐慌不安，逃避现实。', detail: '突如其来的变化带来清醒。打破旧结构，反而会开启真正的成长。' },
{ name: '星星', icon: 'star', pos: '希望之光，心愿可期。', neg: '信心受挫，暂时暗淡。', detail: '希望与心愿在远方发光。保持相信，你的愿望正在一步步靠近。' },
{ name: '月亮', icon: 'crescent', pos: '直觉与幻象，看清真相。', neg: '不安迷惘，被情绪困住。', detail: '真相藏在情绪与幻象之下。别急着下结论，看清之后再做决定。' },
{ name: '太阳', icon: 'sunny', pos: '光明坦途，喜悦丰收。', neg: '短暂的阴霾，乐观仍在。', detail: '光明坦荡，喜悦将至。大胆展示真实的自己，好运自会相迎。' },
{ name: '审判', icon: 'trumpet', pos: '觉醒重生，重要抉择。', neg: '悔恨自省，难以原谅。', detail: '觉醒的时刻到了。回望过去，原谅自己，然后带着清明重新出发。' },
{ name: '世界', icon: 'globe', pos: '圆满达成，新的循环。', neg: '功亏一篑，尚需收尾。', detail: '一段旅程圆满落幕。好好庆祝，也准备好迎接新的开始。' },
{ name: '权杖王牌', icon: 'staff', pos: '行动力迸发，新契机。', neg: '冲动行事，虎头蛇尾。', detail: '一团火种落进手里。想做的事现在就可以动起来，热情是最强的燃料。' },
{ name: '权杖二', icon: 'staff', pos: '掌控全局，迈出计划。', neg: '犹豫不决，安于现状。', detail: '世界在手中展开。计划已经成形，勇敢迈出第一步，格局由你定。' },
{ name: '权杖三', icon: 'staff', pos: '进展顺利，远见有成。', neg: '视野受限，等待受阻。', detail: '船已出港，风正在吹。保持远望，你的付出开始有了回音。' },
{ name: '权杖四', icon: 'staff', pos: '庆祝与安稳，喜事临门。', neg: '过渡期动荡，根基不稳。', detail: '值得庆祝的时刻。安定下来的喜悦，好好享受眼下的团圆与收获。' },
{ name: '权杖五', icon: 'staff', pos: '良性竞争，激发斗志。', neg: '纷争内耗，冲突升级。', detail: '场面上有些吵闹。把竞争当成磨刀石，别让争执伤了真正的感情。' },
{ name: '权杖六', icon: 'staff', pos: '胜利凯旋，获得认可。', neg: '骄傲自满，风光不再。', detail: '掌声响起。你的努力被看见了，接受赞美，也记住来时的路。' },
{ name: '权杖七', icon: 'staff', pos: '坚守立场，以少胜多。', neg: '力不从心，节节败退。', detail: '一人守住高地。眼下是考验耐心的时刻，站稳了，你就赢了。' },
{ name: '权杖八', icon: 'staff', pos: '消息速至，进展飞快。', neg: '节奏混乱，延误迟滞。', detail: '八支权杖齐飞。事情正在加速推进，好消息很快会抵达。' },
{ name: '权杖九', icon: 'staff', pos: '韧性十足，胜利在望。', neg: '疲惫设防，草木皆兵。', detail: '带伤仍站立。你已经走了很远，最后一步咬咬牙就到。' },
{ name: '权杖十', icon: 'staff', pos: '负重前行，接近终点。', neg: '不堪重负，学会放手。', detail: '肩上的担子不少。有些可以放下，别把所有事都扛在自己身上。' },
{ name: '权杖侍从', icon: 'page', pos: '好奇心旺，跃跃欲试。', neg: '三分钟热度，浅尝辄止。', detail: '新点子冒头。保持好奇去尝试，热情会让路越走越宽。' },
{ name: '权杖骑士', icon: 'knight', pos: '热情行动，敢闯敢冲。', neg: '横冲直撞，缺乏耐心。', detail: '骑手疾驰而来。行动派的时刻，冲劲可贵，方向要对。' },
{ name: '权杖王后', icon: 'queen', pos: '自信温暖，感染力强。', neg: '强势张扬，忽视他人。', detail: '她自带光芒。用你的热情点亮周围，温柔与力量可以并存。' },
{ name: '权杖国王', icon: 'king', pos: '远见领导，魄力十足。', neg: '独断专行，刚愎自用。', detail: '他稳坐中军。以远见和魄力掌舵，是带领大家前进的时候。' },
{ name: '圣杯王牌', icon: 'cup', pos: '情感新生，心流涌动。', neg: '压抑情感，错失心动。', detail: '杯子满溢。心底涌起的情感是真的，接住它，别装作没看见。' },
{ name: '圣杯二', icon: 'cup', pos: '心意相通，彼此回应。', neg: '失衡的关系，貌合神离。', detail: '两只杯子轻碰。彼此的回应正在发生，这是最动人的默契。' },
{ name: '圣杯三', icon: 'cup', pos: '欢聚分享，友情升温。', neg: '圈层纷扰，流言是非。', detail: '三人举杯。和朋友多聚聚，喜悦会因为分享而成倍增长。' },
{ name: '圣杯四', icon: 'cup', pos: '静心审视，重新出发。', neg: '倦怠冷漠，错过机会。', detail: '树下的沉思。对眼前有些提不起劲？不妨先看看手里已有的。' },
{ name: '圣杯五', icon: 'cup', pos: '接纳遗憾，珍惜尚存。', neg: '沉溺失落，无视所有。', detail: '打翻了几杯，还有立着的。别只盯着洒掉的，转身还有余地。' },
{ name: '圣杯六', icon: 'cup', pos: '纯真回忆，旧情重温。', neg: '困于过去，拒绝长大。', detail: '旧日的花开着。一段回忆或旧识带来温暖，怀念但不沉溺。' },
{ name: '圣杯七', icon: 'cup', pos: '梦想丰富，择善而行。', neg: '空想迷乱，脱离现实。', detail: '云中满是幻影。选择很多，把最真的那个落到现实里。' },
{ name: '圣杯八', icon: 'cup', pos: '告别过去，寻找意义。', neg: '逃避出走，徘徊不定。', detail: '转身离开的时刻。有些路要走远一点才明白，出发吧。' },
{ name: '圣杯九', icon: 'cup', pos: '心愿得偿，心满意足。', neg: '表面满足，内心空虚。', detail: '愿望成真的甜。享受此刻的丰盛，你值得。' },
{ name: '圣杯十', icon: 'cup', pos: '情感圆满，幸福满溢。', neg: '理想幻灭，家庭失和。', detail: '彩虹下举杯的一家。这是情感牌里最好的画面，用心经营就能抵达。' },
{ name: '圣杯侍从', icon: 'page', pos: '灵感萌动，纯真表达。', neg: '情绪化，幼稚任性。', detail: '捧着杯子的小小信号。一句真诚的表达，就能拉近彼此。' },
{ name: '圣杯骑士', icon: 'knight', pos: '浪漫告白，心意送达。', neg: '多愁善感，承诺空洞。', detail: '浪漫的骑士来了。甜蜜的消息或告白正在路上，用心回应。' },
{ name: '圣杯王后', icon: 'queen', pos: '温柔共情，善解人意。', neg: '情绪泛滥，过度付出。', detail: '她懂你未说出口的话。用温柔接住彼此，也别忘了照顾自己。' },
{ name: '圣杯国王', icon: 'king', pos: '沉稳包容，情感成熟。', neg: '情感封闭，压抑克制。', detail: '他平静如深海。成熟的关怀不喧哗，稳定本身就是力量。' },
{ name: '宝剑王牌', icon: 'sword', pos: '思路清明，一语中的。', neg: '言语伤人，思维混乱。', detail: '剑已出鞘。看清真相的时刻，理性的光会劈开迷雾。' },
{ name: '宝剑二', icon: 'sword', pos: '权衡利弊，静待时机。', neg: '回避抉择，僵持不下。', detail: '蒙眼持剑的平衡。决定先放一放没关系，但别永远闭着眼。' },
{ name: '宝剑三', icon: 'sword', pos: '直面伤痛，痛后清明。', neg: '心碎难愈，反复内耗。', detail: '心上有剑的痕迹。疼是真的，但这疼会让你看得更清楚。' },
{ name: '宝剑四', icon: 'sword', pos: '休整蓄力，静养生息。', neg: '消极避世，恢复缓慢。', detail: '静卧的骑士。允许自己休息，恢复是下一步行动的一部分。' },
{ name: '宝剑五', icon: 'sword', pos: '思辨胜出，以理服人。', neg: '赢了道理，输了人心。', detail: '胜负已分。想想你要的到底是赢，还是关系。' },
{ name: '宝剑六', icon: 'sword', pos: '驶离困境，渐入佳境。', neg: '旧事纠缠，难以脱身。', detail: '船正驶向平静水域。离开消耗你的环境，前方会好起来。' },
{ name: '宝剑七', icon: 'sword', pos: '巧思破局，机智应对。', neg: '投机取巧，暗中行事。', detail: '有人悄悄拿走了什么。策略可以用，但别用在亲近的人身上。' },
{ name: '宝剑八', icon: 'sword', pos: '突破自设，挣脱束缚。', neg: '自我设限，画地为牢。', detail: '束缚多是自己系的。绳子没那么紧，你随时可以走。' },
{ name: '宝剑九', icon: 'sword', pos: '正视焦虑，黎明将至。', neg: '失眠忧虑，噩梦缠身。', detail: '夜半惊坐起。焦虑在放大问题，天亮再看看，没那么糟。' },
{ name: '宝剑十', icon: 'sword', pos: '谷底翻转，触底新生。', neg: '彻底崩溃，结束难熬。', detail: '最坏的时刻。既然已到谷底，往哪走都是向上。' },
{ name: '宝剑侍从', icon: 'page', pos: '敏锐观察，勤学好问。', neg: '机灵过头，言语轻率。', detail: '举着剑的小侦探。多看多问少下结论，信息就是你的武器。' },
{ name: '宝剑骑士', icon: 'knight', pos: '果敢直言，雷厉风行。', neg: '言语尖锐，咄咄逼人。', detail: '风向变了，他冲在最前。有话直说是好事，注意别带刺。' },
{ name: '宝剑王后', icon: 'queen', pos: '清醒独立，明辨是非。', neg: '冷漠苛刻，理性过头。', detail: '她的眼睛容不下沙子。保持清醒很好，但心不是法庭。' },
{ name: '宝剑国王', icon: 'king', pos: '权威公正，理性裁决。', neg: '专断严苛，铁面无情。', detail: '他以理智执政。规则和公正是你的底气，人情也是。' },
{ name: '星币王牌', icon: 'coin', pos: '机会落地，财运开启。', neg: '错失良机，财来财去。', detail: '手里落下一枚金币。一个实实在在的机会出现了，握住它。' },
{ name: '星币二', icon: 'coin', pos: '灵活统筹，游刃有余。', neg: '两头兼顾，顾此失彼。', detail: '他在抛接两枚金币。多线并行考验平衡，节奏对了就稳。' },
{ name: '星币三', icon: 'coin', pos: '技艺精进，协作有成。', neg: '配合不畅，标准不一。', detail: '图纸前的商量。把专业的事交给专业的人，合作出精品。' },
{ name: '星币四', icon: 'coin', pos: '守住成果，稳中求进。', neg: '过度保守，抓得太紧。', detail: '他紧紧抱着金币。安全感重要，但钱也要会流动才有生命力。' },
{ name: '星币五', icon: 'coin', pos: '同舟共济，共渡难关。', neg: '捉襟见肘，孤立无援。', detail: '风雪中的赶路人。眼下紧一点没关系，身边有人一起走。' },
{ name: '星币六', icon: 'coin', pos: '给予与收获，有来有往。', neg: '施舍失衡，暗藏条件。', detail: '天平在手持。有来有往才是健康的关系，包括金钱。' },
{ name: '星币七', icon: 'coin', pos: '耐心培育，静待花开。', neg: '急于求成，半途而废。', detail: '倚锄守望的人。种下的已经在生长，别拔苗，等一等。' },
{ name: '星币八', icon: 'coin', pos: '专注打磨，精进不止。', neg: '机械重复，无暇抬头。', detail: '雕刻匠人的专注。把一件事做透，时间会给你复利。' },
{ name: '星币九', icon: 'coin', pos: '自立丰足，从容有底。', neg: '依赖成性，虚假富足。', detail: '花园里的从容。你已经有底气了，享受自己挣来的安稳。' },
{ name: '星币十', icon: 'coin', pos: '丰裕传承，家业稳固。', neg: '徒有形式，内里空虚。', detail: '拱门内的家业。长线经营有了模样，稳定是最奢侈的礼物。' },
{ name: '星币侍从', icon: 'page', pos: '踏实好学，脚踏实地。', neg: '目光短浅，动机不纯。', detail: '捧着金币研究的小孩。从眼前的实事学起，根基打牢。' },
{ name: '星币骑士', icon: 'knight', pos: '稳扎稳打，靠谱可靠。', neg: '墨守成规，进展缓慢。', detail: '他不快，但从不失约。慢慢来，比较快。' },
{ name: '星币王后', icon: 'queen', pos: '务实滋养，持家有道。', neg: '操劳过度，忽视情感。', detail: '她把日子过成了花园。照顾好现实，也照顾好心情。' },
{ name: '星币国王', icon: 'king', pos: '富足稳健，事业有成。', neg: '守财固执，物欲至上。', detail: '他坐拥丰饶。责任与收获并存，是享受成果的时候。' }
];
const TAROT_ICONS = {
sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
wand: '<path d="M12 2l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>',
moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
flower: '<circle cx="12" cy="10" r="3"/><path d="M12 7V4M12 16v4M12 7a3 3 0 00-3-3M12 7a3 3 0 013-3M12 13a3 3 0 01-3 3M12 13a3 3 0 013 3"/>',
crown: '<path d="M4 18h16M4 18l2-9 5 4 3-6 4 6 4-4 2 9"/>',
book: '<path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>',
heart: '<path d="M12 21s-7.5-4.7-9.3-9A5.3 5.3 0 0112 6.4a5.3 5.3 0 019.3 5.6c-1.8 4.3-9.3 9-9.3 9z"/>',
chariot: '<circle cx="5" cy="5" r="2"/><circle cx="19" cy="5" r="2"/><path d="M5 7v6h14V7M7 13l-2 7M17 13l2 7M3 13h18"/>',
lion: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
lamp: '<path d="M12 2l3 7-3 3-3-3z"/><path d="M12 12v8M8 20h8"/>',
wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4"/>',
scales: '<path d="M12 3v18M5 21h14M8 7h8M4 11l4-2 2 6M20 11l-4-2-2 6"/>',
hanged: '<circle cx="12" cy="5" r="2"/><path d="M12 7v10M12 17c-2 0-3-3-3-6M12 17c2 0 3-3 3-6"/>',
skull: '<circle cx="12" cy="12" r="8"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><path d="M10 17h4"/>',
cup: '<path d="M4 10h16v2a8 8 0 01-16 0z"/><path d="M4 10a8 8 0 0116 0"/>',
devil: '<path d="M12 3l7 10.5a4.5 4.5 0 11-7.5 5L12 3z"/><path d="M8.5 15.5a2.5 2.5 0 002 4.5M12 9v6"/>',
tower: '<path d="M12 2l3 10h-6zM9 12l-2 8h10l-2-8"/><path d="M12 15v3"/>',
star: '<path d="M12 2l2.4 5 5.6.8-4 4 .9 5.6-4.9-2.6-4.9 2.6.9-5.6-4-4 5.6-.8z"/>',
crescent: '<path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/><path d="M12 8l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>',
sunny: '<circle cx="12" cy="12" r="5"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M3.5 3.5l2.1 2.1M18.4 18.4l2.1 2.1M3.5 20.5l2.1-2.1M18.4 5.6l2.1-2.1"/>',
trumpet: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/><path d="M8 4c-1.5 2.5-1.5 13.5 0 16"/>',
globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 010 18M12 3a15 15 0 000 18"/>',
staff: '<path d="M12 3v18M12 8c3 0 5-2 5-5-3 0-5 2-5 5zM12 13c-3 0-5-2-5-5 3 0 5 2 5 5z"/>',
sword: '<path d="M12 2l2.5 11h-5zM12 13v7M9 16h6M9 20h6"/>',
coin: '<circle cx="12" cy="12" r="8"/><path d="M12 7l1.4 2.8 3.1.5-2.2 2.2.5 3.1L12 14.2 9.2 15.6l.5-3.1-2.2-2.2 3.1-.5z"/>',
page: '<circle cx="12" cy="9" r="3"/><path d="M6 20c0-3 3-5 6-5s6 2 6 5M9 5l3-2 3 2"/>',
knight: '<path d="M4 16l3-4 5 0 4-6 3 2-1 4 3 4M7 12l-3 2M4 18h3"/>',
queen: '<circle cx="12" cy="9" r="3"/><path d="M6 20c0-3 3-5 6-5s6 2 6 5M7 6l2.5 1L12 4l2.5 3L17 6"/>',
king: '<circle cx="12" cy="9" r="3"/><path d="M6 20c0-3 3-5 6-5s6 2 6 5M8 5l1.3 2L12 5l2.7 2L16 5"/>'
};
const LENO = [
{ name: '骑士', icon: 'horse', meaning: '迅速的行动与消息。', detail: '有消息正快速赶来，行动要快，机会不等人。' },
{ name: '四叶草', icon: 'clover', meaning: '小小的幸运与惊喜。', detail: '小小的幸运正在靠近，别错过手边的机会。' },
{ name: '船', icon: 'ship', meaning: '远行与旅程。', detail: '一段新的旅程或变动即将展开，走出去会有收获。' },
{ name: '房子', icon: 'house', meaning: '安稳的归属。', detail: '安稳与归属感，家和熟悉的环境给你力量。' },
{ name: '树', icon: 'tree', meaning: '成长与健康。', detail: '健康与成长，慢而稳地扎根，终会枝繁叶茂。' },
{ name: '云', icon: 'cloud', meaning: '暂时的迷雾与不确定。', detail: '眼前有些迷雾，等它散去再做决定也不迟。' },
{ name: '蛇', icon: 'snake', meaning: '潜在的考验与转折。', detail: '留意潜在的小转折，谨慎行事，别有疏漏。' },
{ name: '棺材', icon: 'coffin', meaning: '结束与新的开始。', detail: '结束即开始，清理旧物旧事，才能迎来新气象。' },
{ name: '花束', icon: 'bouquet', meaning: '美好与馈赠。', detail: '收到馈赠或美好，心情愉快，值得好好珍惜。' },
{ name: '镰刀', icon: 'scythe', meaning: '果断的切割。', detail: '果断切断消耗你的事物，干净利落反而轻松。' },
{ name: '鞭子', icon: 'whip', meaning: '反复与提醒。', detail: '反复出现的提醒，重视它，别一再绕开。' },
{ name: '鸟', icon: 'bird', meaning: '交谈与消息。', detail: '交谈与消息频繁，多沟通，信息里有答案。' },
{ name: '孩子', icon: 'child', meaning: '新生的开始。', detail: '一个全新的开始，保持天真，一切皆有可能。' },
{ name: '狐狸', icon: 'fox', meaning: '机智与谨慎。', detail: '多留个心眼，聪明应对，别轻信表面。' },
{ name: '熊', icon: 'bear', meaning: '力量与保护。', detail: '力量与守护，依靠坚定的后盾，大胆前行。' },
{ name: '星星', icon: 'star', meaning: '愿望与指引。', detail: '愿望有指引，许愿正当时，保持相信。' },
{ name: '鹤', icon: 'stork', meaning: '变化与喜讯。', detail: '好消息临近，变动带来喜讯，静候佳音。' },
{ name: '狗', icon: 'dog', meaning: '忠诚的陪伴。', detail: '忠诚与陪伴，可靠的朋友就在身边。' },
{ name: '塔', icon: 'tower', meaning: '独立与高度。', detail: '独立与高度，站得高看得远，格局打开。' },
{ name: '花园', icon: 'garden', meaning: '聚会与社交。', detail: '聚会与社交，人际往来会带来新机会。' },
{ name: '山', icon: 'mountain', meaning: '挑战与坚持。', detail: '前路有挑战，坚持就是胜利，翻过山就好。' },
{ name: '路口', icon: 'crossroad', meaning: '面临选择。', detail: '面临选择，倾听内心的声音，路在脚下。' },
{ name: '老鼠', icon: 'mouse', meaning: '细小的损耗。', detail: '细小损耗在发生，及时止损，别让小问题变大。' },
{ name: '心', icon: 'heart', meaning: '真挚的情感。', detail: '真挚的情感，感情上会有回应，大胆表达。' },
{ name: '戒指', icon: 'ring', meaning: '承诺与契约。', detail: '承诺与契约，重要关系更进一步，值得期待。' },
{ name: '信', icon: 'letter', meaning: '书面的消息。', detail: '书面消息将带来答案，留意来信与文字。' },
{ name: '书', icon: 'book', meaning: '知识或秘密。', detail: '知识或秘密，深入学习会有所得，也守好秘密。' },
{ name: '男人', icon: 'man', meaning: '一位重要的男性。', detail: '一位重要的男性将带来影响，留意他的态度。' },
{ name: '女人', icon: 'woman', meaning: '一位重要的女性。', detail: '一位重要的女性将带来影响，多听听她的看法。' },
{ name: '百合', icon: 'lily', meaning: '平静与纯净。', detail: '平静与纯净，心绪归宁，沉淀之后更清明。' },
{ name: '太阳', icon: 'sunny', meaning: '成功与光明。', detail: '成功与光明，事情终将明朗，全力以赴即可。' },
{ name: '月亮', icon: 'crescent', meaning: '直觉与情感。', detail: '直觉与情感，夜晚适合倾听内心，跟随感受。' },
{ name: '钥匙', icon: 'key', meaning: '答案与机会。', detail: '答案与机会就在手边，去开启它，别犹豫。' },
{ name: '鱼', icon: 'fish', meaning: '富足与资源。', detail: '富足与资源，财运转好，善用流动的机会。' },
{ name: '锚', icon: 'anchor', meaning: '稳定与安全。', detail: '稳定与安全，心有所系，根基牢固。' },
{ name: '十字架', icon: 'cross', meaning: '信念与考验。', detail: '信念受考验，坚持初心，熬过即是成长。' },
{ name: '灵体', icon: 'spirit', meaning: '直觉与灵感。', detail: '直觉与灵感增强，相信第六感，它会带路。' },
{ name: '香炉', icon: 'incense', meaning: '沉淀与净化。', detail: '沉淀与净化，清空杂念，轻装上阵。' },
{ name: '床', icon: 'bed', meaning: '休息与私密。', detail: '休息与私密，好好休整，睡眠也是疗愈。' },
{ name: '市场', icon: 'market', meaning: '交易与机会。', detail: '交易与机会，新的可能正在酝酿，值得一试。' }
];
const LENO_ICONS = {
horse: '<path d="M4 16l3-4 5 0 4-6 3 2-1 4 3 4M7 12l-3 2M4 18h3"/>',
clover: '<line x1="12" y1="4" x2="12" y2="20"/><circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><circle cx="12" cy="14" r="3"/>',
ship: '<path d="M3 16h18l-3 5H6zM12 16V6M8 6h8"/>',
house: '<path d="M4 20V9l8-6 8 6v11M9 20v-6h6v6"/>',
tree: '<path d="M12 3l4 7h-2.5l3 6H12M12 3L8 10h2.5l-3 6H12"/><path d="M12 16v4"/>',
cloud: '<path d="M17 19a4 4 0 000-8 5.5 5.5 0 00-11 1A3.5 3.5 0 006.5 19z"/>',
snake: '<path d="M4 15s3-2 6 0 6 2 8 0M4 15l-1-3M20 15l1-3"/><circle cx="4" cy="19" r="1"/>',
coffin: '<path d="M8 3h8l-1 18H9zM9 9h6"/>',
bouquet: '<circle cx="12" cy="9" r="3"/><path d="M12 6V3M10 8l-3 1M14 8l3 1M12 12v8M8 17l2-1M16 17l-2-1"/>',
scythe: '<path d="M4 20L14 10M14 10c4-1 6-3 6-6-3 0-5 2-6 6z"/>',
whip: '<path d="M4 5h10M8 5l-1 14M4 9l4-4M18 5h2"/>',
bird: '<path d="M3 14c3-5 15-5 18 0-3-1-15-1-18 0zM7 14l-2 4M17 14l2 4"/>',
child: '<circle cx="12" cy="8" r="3"/><path d="M6 18c0-3 3-5 6-5s6 2 6 5"/>',
fox: '<path d="M8 6l-2-2 2 3a4 4 0 016 0l2-3-2 2 1 2-1 6h-6z"/><path d="M10 15v2M14 15v2"/>',
bear: '<circle cx="12" cy="10" r="6"/><circle cx="9" cy="8" r="1.5"/><circle cx="15" cy="8" r="1.5"/><path d="M12 14l-1 4M12 14l1 4"/>',
star: '<path d="M12 2l2.4 5 5.6.8-4 4 .9 5.6-4.9-2.6-4.9 2.6.9-5.6-4-4 5.6-.8z"/>',
stork: '<path d="M12 3v18M12 6c-3 0-5 3-5 6 0 3 2 6 5 6M12 6c3 0 5 3 5 6 0 3-2 6-5 6"/><path d="M12 8v8"/>',
dog: '<circle cx="9" cy="9" r="4"/><circle cx="15" cy="9" r="4"/><path d="M7 13l-2 8 4-3M17 13l2 8-4-3M9 13v5M15 13v5"/>',
tower: '<path d="M9 3h6l-1 17h-4zM7 8h10"/>',
garden: '<circle cx="8" cy="15" r="4"/><circle cx="16" cy="13" r="5"/><path d="M12 2l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/>',
mountain: '<path d="M3 20L10 6l4 8 3-5 4 11z"/>',
crossroad: '<path d="M12 3v18M3 12h18"/><path d="M12 3l-3 3 3 3 3-3z"/>',
mouse: '<path d="M6 12a6 6 0 0112 0v4H6zM9 12v-3M15 12v-3M6 16v3M18 16v3"/><circle cx="8" cy="10" r=".8"/><circle cx="16" cy="10" r=".8"/>',
heart: '<path d="M12 21s-7.5-4.7-9.3-9A5.3 5.3 0 0112 6.4a5.3 5.3 0 019.3 5.6c-1.8 4.3-9.3 9-9.3 9z"/>',
ring: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/>',
letter: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 8l9 6 9-6"/>',
book: '<path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>',
man: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.5-6 8-6s8 2 8 6"/>',
woman: '<circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.5-6 8-6s8 2 8 6"/><path d="M12 2v2"/>',
lily: '<path d="M12 3l-2 5 4 0zM12 8v10M10 18h4M12 12c-3 0-4 3-4 6h0c2 0 3-2 4-3 1 1 2 3 4 3h0c0-3-1-6-4-6z"/>',
sunny: '<circle cx="12" cy="12" r="5"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M3.5 3.5l2.1 2.1M18.4 18.4l2.1 2.1M3.5 20.5l2.1-2.1M18.4 5.6l2.1-2.1"/>',
crescent: '<path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/>',
key: '<circle cx="7" cy="17" r="4"/><path d="M10 14L20 4M16 8l3 3"/>',
fish: '<path d="M3 12c4-5 14-5 18 0-4 5-14 5-18 0z"/><path d="M14 12h6"/><circle cx="6" cy="12" r=".8"/>',
anchor: '<circle cx="12" cy="4" r="2"/><path d="M12 6v14M5 12h14M8 20h8M12 6a8 8 0 01-4 6"/>',
cross: '<path d="M12 3v18M5 12h14"/><circle cx="12" cy="12" r="8"/>',
spirit: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
incense: '<path d="M12 3l1 3h-2zM12 6v6M9 18h6M10 21h4"/><path d="M12 12c-3 0-4 2-4 4h8c0-2-1-4-4-4z"/>',
bed: '<path d="M3 18v-8h18v8M3 14h18M7 18v-4M17 18v-4"/><circle cx="7" cy="9" r="2"/>',
market: '<path d="M4 5h16l-2 12H6zM9 5v3M15 5v3M6 17h12l1 3H5z"/>'
};
const MODE_LABELS = {
tarot: { 1: ['运势'], 3: ['过去', '现在', '未来'], 7: ['过去', '现在', '未来', '阻碍', '助力', '态度', '结果'] },
lenormand: { 1: ['回复'], 3: ['回复 1', '回复 2', '回复 3'], 7: ['回复 1', '回复 2', '回复 3', '回复 4', '回复 5', '回复 6', '回复 7'] }
};
window.__TAROT__ = TAROT;
window.__LENO__ = LENO;
window.__TAROT_ICONS__ = TAROT_ICONS;
window.__LENO_ICONS__ = LENO_ICONS;
window.__MODE_LABELS__ = MODE_LABELS;
const GNS = 'xy-home-v2';
const gStore = window.xyStore(GNS);
const FACE_IDX_KEY = 'divine-faces-idx';
const LENO36_KEY = 'divine-leno-36';
const FACE_PREFIX = '@df:';
const ORIG_ICON = { tarot: {}, lenormand: {} };
TAROT.forEach(c => { ORIG_ICON.tarot[c.name] = c.icon; });
LENO.forEach(c => { ORIG_ICON.lenormand[c.name] = c.icon; });
const faceThb = new Map();   // 'mode|牌名' -> 缩略图 dataURL
let facePanelCid = 'tarot';  // 管理面板当前体系
let faceTab = 'manage';      // manage | gallery
let pendingUpload = null;    // { m, n } 待上传的牌
let facePanelScroll = 0;     // 浮层打开前的占卜页滚动位置（关闭时还原）
let leno36 = false;          // 雷诺曼 36（经典）/ 40（含扩展）
const ONEBASED_KEY = 'divine-face-onebased';
let faceOneBased = false;
try { faceOneBased = gStore.get(ONEBASED_KEY) === '1'; } catch (e) {}
function obBtn_sync() {
const b = document.getElementById('divf-onebased');
if (b) {
b.textContent = '编号从 1 起（塔罗 1–78）：' + (faceOneBased ? '开' : '关');
b.setAttribute('aria-pressed', faceOneBased ? 'true' : 'false');
}
}
function isFaceKey(k) { return typeof k === 'string' && k.indexOf(FACE_PREFIX) === 0; }
function faceKey(m, n) { return FACE_PREFIX + m + ':' + n; }
function faceParse(k) {
const s = k.slice(FACE_PREFIX.length);
const i = s.indexOf(':');
return { m: s.slice(0, i), n: s.slice(i + 1) };
}
function encN(n) { return encodeURIComponent(n); }
function fullKey(m, n) { return 'divine-face-' + m + '-' + encN(n); }
function thbKey(m, n) { return 'divine-face-thb-' + m + '-' + encN(n); }
function iconMapOf(m) { return m === 'tarot' ? TAROT_ICONS : LENO_ICONS; }
function cardOf(m, n) {
const a = m === 'tarot' ? TAROT : LENO;
for (let i = 0; i < a.length; i++) if (a[i].name === n) return a[i];
return null;
}
function escHtml(s) {
return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
.replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function dtStamp() {
const d = new Date();
const p = (n) => (n < 10 ? '0' + n : '' + n);
return '' + d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
}
function loadFaceIdx() {
let arr = [];
try { arr = JSON.parse(gStore.get(FACE_IDX_KEY) || '[]'); } catch (e) { arr = []; }
return Array.isArray(arr) ? arr.filter(x =>
x && (x.m === 'tarot' || x.m === 'lenormand') && x.n && cardOf(x.m, x.n)) : [];
}
function saveFaceIdx(arr) { try { gStore.set(FACE_IDX_KEY, JSON.stringify(arr)); } catch (e) {} }
function applyFace(m, n) {
const thb = faceThb.get(m + '|' + n);
const c = cardOf(m, n);
if (!thb || !c) return;
const k = faceKey(m, n);
iconMapOf(m)[k] = '<image href="' + thb + '" x="0" y="0" width="24" height="24" preserveAspectRatio="xMidYMid slice"/>';
c.icon = k;
}
function storeFaceFromDataUrls(m, n, full, thb) {
try { gStore.set(fullKey(m, n), full); } catch (e) {}
try { gStore.set(thbKey(m, n), thb); } catch (e) {}
const idx = loadFaceIdx();
if (!idx.some(x => x.m === m && x.n === n)) idx.push({ m: m, n: n, t: Date.now() });
saveFaceIdx(idx);
faceThb.set(m + '|' + n, thb);
applyFace(m, n);
}
const CN_DIGIT = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9, 十: 10 };
function varifyName(nm) {
let out = [nm];
if (/王牌$/.test(nm)) {
const stem = nm.slice(0, -2);
out = out.concat([stem + 'A', stem + '1', stem + '0']);
}
const cm = nm.match(/([一二三四五六七八九十]+)$/);
if (cm) {
const d = CN_DIGIT[cm[1]];
if (d) out.push(nm.slice(0, nm.length - cm[1].length) + d);
}
return out;
}
function aliasHit(s, v) {
if (s === v) return true;
if (!v) return false;
const DIGIT = /[0-9０-９]/;
if (!/[0-9０-９]$/.test(v)) return s.indexOf(v) >= 0;
for (let i = s.indexOf(v); i >= 0; i = s.indexOf(v, i + 1)) {
if (!DIGIT.test(s.charAt(i + v.length))) return true;
}
return false;
}
function matchFaceFile(rawName, defaultMode, oneBased = faceOneBased) {
let s = String(rawName || '').replace(/\.[A-Za-z0-9]+$/, '').trim();
if (!s) return null;
s = s.replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xFF10 + 48));
let mode = '';
const mp = s.match(/^(塔罗牌?|雷诺曼|雷诺|lenormand|lennormand|leno|len|tarot|taro)[\s._\-:：]*/i);
if (mp) {
const t = mp[1].toLowerCase();
mode = (t.charAt(0) === '塔' || t.indexOf('tar') === 0) ? 'tarot' : 'lenormand';
s = s.slice(mp[0].length).trim();
}
if (!s) return null;
const numOf = (num) => {
const m = mode || defaultMode || 'tarot';
if (m === 'tarot') { const i = oneBased ? num - 1 : num; if (i >= 0 && i < TAROT.length) return { m: 'tarot', n: TAROT[i].name }; }
else { const i = num - 1; if (i >= 0 && i < LENO.length) return { m: 'lenormand', n: LENO[i].name }; }
return null;
};
if (/^\d+$/.test(s)) return numOf(parseInt(s, 10));
let lead = null;
const lm = s.match(/^(\d+)[\s._\-、:：#]*/);
if (lm) { lead = parseInt(lm[1], 10); s = s.slice(lm[0].length).trim(); }
s = s.replace(/(\D)0+([1-9])/, '$1$2');
if (s) {
const cands = [];
[['tarot', TAROT], ['lenormand', LENO]].forEach(([m, arr]) => {
arr.forEach(c => {
varifyName(c.name).forEach(v => {
if (!aliasHit(s, v)) return;
cands.push({ m: m, n: c.name, exact: s === v, len: v.length });
});
});
});
if (cands.length) {
if (mode) { const f = cands.find(x => x.m === mode); if (f) return { m: f.m, n: f.n }; }
const exacts = cands.filter(x => x.exact);
const pool = exacts.length ? exacts : cands.sort((a, b) => b.len - a.len);
const pref = pool.find(x => x.m === defaultMode);
const pick = pref || pool[0];
return { m: pick.m, n: pick.n };
}
}
if (lead !== null) return numOf(lead);
return null;
}
function rebuildFaces() {
const want = {};
loadFaceIdx().forEach(x => { if (faceThb.get(x.m + '|' + x.n)) want[x.m + '|' + x.n] = true; });
['tarot', 'lenormand'].forEach(m => {
(m === 'tarot' ? TAROT : LENO).forEach(c => {
const wk = m + '|' + c.name, k = faceKey(m, c.name);
if (want[wk]) { applyFace(m, c.name); return; }
if (c.icon === k) c.icon = ORIG_ICON[m][c.name];
iconMapOf(m)[k] = iconMapOf(m)[ORIG_ICON[m][c.name]] || '';
});
});
}
function loadFaces() {
faceThb.clear();
loadFaceIdx().forEach(x => {
let thb = null;
try { thb = gStore.get(thbKey(x.m, x.n)); } catch (e) {}
if (typeof thb === 'string' && thb) faceThb.set(x.m + '|' + x.n, thb);
});
rebuildFaces();
try { renderFaceList(); renderFaceGallery(); } catch (e) {}
}
function rmFaceData(m, n) {
try { gStore.remove(fullKey(m, n)); } catch (e) {}
try { gStore.remove(thbKey(m, n)); } catch (e) {}
faceThb.delete(m + '|' + n);
}
function compressImg(src, maxSide, quality) {
if (!window.mochiImgCompressTo) return Promise.resolve(null);
return window.mochiImgCompressTo(src, { maxSide: maxSide, quality: quality, tag: 'div-face' });
}
try { leno36 = gStore.get(LENO36_KEY) === '1'; } catch (e) { leno36 = false; }
function lenoDeck() { return leno36 ? LENO.slice(0, 36) : LENO; }
function syncLenoSys() {
const wrap = document.getElementById('div-leno-sys');
if (wrap) {
wrap.hidden = mode !== 'lenormand';
wrap.querySelectorAll('.div-mode').forEach(b => {
b.classList.toggle('sel', (b.dataset.lenosys === '36') === leno36);
});
}
const cw = document.getElementById('div-chat-leno-sys');
if (cw) {
const sel = document.querySelector('#chat-divine-body [data-chatmode].sel');
const cmode = sel ? sel.getAttribute('data-chatmode') : 'tarot';
cw.hidden = cmode !== 'lenormand';
cw.querySelectorAll('.div-mode').forEach(b => {
b.classList.toggle('sel', (b.dataset.lenosys === '36') === leno36);
});
}
}
try {
Object.defineProperty(window, '__LENO__', { get: lenoDeck, configurable: true });
} catch (e) { window.__LENO__ = LENO; }
let divineTarget = '';   // '' = 不选（存到当前桌面）
let homePending = [];    // IDB 回填完成前暂存的待写主页记录
function curStore() { return (window.activeStore && window.activeStore()) || store; }
function targetName(cid) {
cid = cid || (window.__activeCid || 'default');
try {
let v = '';
if (cid === (window.__activeCid || 'default')) {
const s = curStore();
v = s.get('lbl-partner') || s.get('cs-lbl-partner') || '';
} else {
const s = window.storeFor(cid);
v = s.get('lbl-partner') || s.get('cs-lbl-partner') || '';
}
return v || (window.contactNameFor ? window.contactNameFor(cid) : '') || (window.taWordFor ? window.taWordFor(cid) : 'TA');
} catch (e) { return 'TA'; }
}
function loadDivineTarget() {
try { divineTarget = curStore().get('divine-target') || ''; } catch (e) { divineTarget = ''; }
if (divineTarget && window.getContacts && !window.getContacts().some(c => c && c.id === divineTarget)) divineTarget = '';
}
function syncTargets() {
document.querySelectorAll('[data-dtarget]').forEach(b =>
b.classList.toggle('sel', (b.getAttribute('data-dtarget') || '') === divineTarget));
}
function renderTargetsInto(id) {
const el = document.getElementById(id);
if (!el) return;
loadDivineTarget();
const contacts = (window.getContacts && window.getContacts()) || [];
const chips = [{ cid: '', label: '不选' }];
contacts.forEach(c => { if (c && c.id) chips.push({ cid: c.id, label: targetName(c.id) }); });
el.innerHTML = chips.map(x =>
'<button type="button" class="div-mode' + ((x.cid || '') === divineTarget ? ' sel' : '') +
'" data-dtarget="' + escHtml(x.cid || '') + '">' + escHtml(x.label) + '</button>').join('');
if (!el.dataset.dtBound) {
el.dataset.dtBound = '1';
el.addEventListener('click', (e) => {
const b = e.target.closest('[data-dtarget]');
if (!b) return;
divineTarget = b.getAttribute('data-dtarget') || '';
try { curStore().set('divine-target', divineTarget); } catch (e2) {}
syncTargets();
});
}
}
window.divineRenderTargets = function (id) { try { renderTargetsInto(id); } catch (e) {} };
window.divineGetTarget = function () { return divineTarget; };
window.divineTargetName = function (cid) { return targetName(cid); };
function writeHomeRec(cid, record) {
let list = [];
try { list = JSON.parse(window.storeFor(cid).get('records-divine') || '[]'); } catch (e) { list = []; }
if (!Array.isArray(list)) list = [];
if (!list.some(x => x && x.ts === record.ts)) list.unshift(record);
if (list.length > 100) list = list.slice(0, 100);
try { window.storeFor(cid).set('records-divine', JSON.stringify(list)); } catch (e) {}
}
function saveToHome(record, target) {
if (!target) return;
if (!histReady) { homePending.push({ cid: target, record: record }); return; }
writeHomeRec(target, record);
}
function flushHomePending() {
if (!homePending.length) return;
const arr = homePending; homePending = [];
arr.forEach(p => { try { writeHomeRec(p.cid, p.record); } catch (e) {} });
}
window.divineSaveToHomeHistory = function (record, target) { try { saveToHome(record, target); } catch (e) {} };
function faceActive(c) {
if (!isFaceKey(c.icon)) return false;
const p = faceParse(c.icon);
return !!faceThb.get(p.m + '|' + p.n);
}
function faceTouch(c, m) {
if (faceActive(c)) {
const p = faceParse(c.icon);
const thb = faceThb.get(p.m + '|' + p.n);
return '<div class="div-card-img"><img src="' + thb + '" alt=""></div>';
}
if (isFaceKey(c.icon)) {
const p = faceParse(c.icon);
const im = iconMapOf(p.m);
return '<div class="div-card-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (im[ORIG_ICON[p.m][p.n]] || '') + '</svg></div>';
}
const icons = m === 'tarot' ? TAROT_ICONS : LENO_ICONS;
return '<div class="div-card-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (icons[c.icon] || '') + '</svg></div>';
}
const modesWrap = document.getElementById('div-modes');
const countsWrap = document.getElementById('div-counts');
if (modesWrap) {
modesWrap.addEventListener('click', (e) => {
const b = e.target.closest('.div-mode');
if (!b) return;
modesWrap.querySelectorAll('.div-mode').forEach(x => x.classList.remove('sel'));
b.classList.add('sel');
mode = b.dataset.mode;
syncLenoSys();
clearResult();
});
}
if (countsWrap) {
countsWrap.addEventListener('click', (e) => {
const b = e.target.closest('.div-mode');
if (!b) return;
countsWrap.querySelectorAll('.div-mode').forEach(x => x.classList.remove('sel'));
b.classList.add('sel');
count = Number(b.dataset.count);
clearResult();
});
}
function clearResult() {
if (window.__divActiveDraw) { try { window.__divActiveDraw(); } catch (e) {} window.__divActiveDraw = null; }
const r = document.getElementById('div-result');
if (r) r.innerHTML = '<div class="div-result-empty">点击上方按钮开始抽牌</div>';
}
function autoSendGet() { try { return store.get('divine-send-auto') === '1'; } catch (e) { return false; } }
function autoSendSet(on) { try { store.set('divine-send-auto', on ? '1' : '0'); } catch (e) {} }
function syncAutoToggle() {
const el = document.getElementById('div-auto-send');
if (el) el.checked = autoSendGet();
}
function startDivineDraw(stageEl, opts) {
const deck = shuf(opts.deck || []);
const count = Math.max(1, parseInt(opts.count, 10) || 1);
const labels = opts.labels || [];
const isTarot = !!opts.tarot;
const onDone = opts.onDone || function () {};
if (!stageEl || !deck.length) return function () {};
let cancelled = false;
const cancel = function () { cancelled = true; };
const results = [];
let remaining = deck.slice();
stageEl.innerHTML = '';
const box = document.createElement('div');
box.className = 'div-shuf-box';
stageEl.appendChild(box);
const shufCount = Math.min(remaining.length + 6, 20);
const shufCards = [];
const rnd = (a, b) => a + Math.random() * (b - a);
for (let i = 0; i < shufCount; i++) {
const el = document.createElement('div');
el.className = 'div-shuf-card';
const size = Math.round(rnd(46, 60));
const x = Math.round(rnd(-64, 64));
const y = Math.round(rnd(-30, 30));
const rot = Math.round(rnd(-32, 32));
el.style.width = size + 'px';
el.style.height = Math.round(size * 1.58) + 'px';
el.style.transform = 'translate(-50%,-50%) translate(' + x + 'px,' + y + 'px) rotate(' + rot + 'deg)';
el.style.opacity = (0.5 + Math.random() * 0.4).toFixed(2);
el.style.zIndex = shufCount - i;
box.appendChild(el);
shufCards.push(el);
}
requestAnimationFrame(function () {
shufCards.forEach(function (el, i) {
setTimeout(function () {
const px = Math.round(rnd(-76, 76));
const py = Math.round(rnd(-34, 34));
const pr = Math.round(rnd(-52, 52));
el.style.transform = 'translate(-50%,-50%) translate(' + px + 'px,' + py + 'px) rotate(' + pr + 'deg) scale(.92)';
el.style.opacity = (0.65 + Math.random() * 0.35).toFixed(2);
}, 50 + i * 50);
});
setTimeout(function () {
shufCards.forEach(function (el, i) {
const offX = Math.round((i - shufCount / 2) * 1.2);
const offY = Math.round((i - shufCount / 2) * 0.9);
el.style.transform = 'translate(-50%,-50%) translate(' + offX + 'px,' + offY + 'px) rotate(0deg) scale(1)';
el.style.opacity = '0.95';
el.style.zIndex = shufCount - i;
});
}, 950);
});
setTimeout(function () {
if (cancelled) return;
box.remove();
const hint = document.createElement('div');
hint.className = 'div-pile-hint';
stageEl.appendChild(hint);
const drawnRow = document.createElement('div');
drawnRow.className = 'div-drawn-row';
stageEl.appendChild(drawnRow);
const row1 = document.createElement('div'); row1.className = 'div-card-row';
const row2 = document.createElement('div'); row2.className = 'div-card-row';
stageEl.appendChild(row1); stageEl.appendChild(row2);
const updateHint = function () {
if (cancelled) return;
if (!remaining.length) hint.textContent = '牌库已空';
else hint.textContent = '左右滑动牌面 · 点击牌背抽取 · 剩 ' + remaining.length + ' 张 · 已抽 ' + results.length + ' / ' + count + ' 张';
};
let pileEls = [];   // #1044：与 remaining 平行的牌背元素表（增量移除用）
const renderGrid = function () {
row1.innerHTML = ''; row2.innerHTML = '';
pileEls = [];
const total = remaining.length;
if (!total) { updateHint(); return; }
const half = Math.ceil(total / 2);
for (let i = 0; i < total; i++) {
const el = document.createElement('div');
el.className = 'div-pile-card';
el.addEventListener('click', function () { pick(el); });
(i < half ? row1 : row2).appendChild(el);
pileEls.push(el);
}
updateHint();
};
const pick = function (el) {
if (cancelled) return;
const idx = pileEls.indexOf(el);
if (idx < 0 || idx >= remaining.length) return;
if (results.length >= count) return;
const c = remaining[idx];
remaining.splice(idx, 1);
let rev = false, meaning = c.meaning;
if (isTarot) { rev = Math.random() > 0.5; meaning = rev ? c.neg : c.pos; }
results.push({ name: c.name, icon: c.icon, rev: rev, meaning: meaning, detail: c.detail || '' });
pileEls.splice(idx, 1);
if (el.parentNode) el.parentNode.removeChild(el);
updateHint();
const dc = document.createElement('div');
dc.className = 'div-drawn-card';
dc.innerHTML =
'<div class="ddc-face' + (faceActive(c) ? ' has-face' : '') + '">' +
faceTouch(c, isTarot ? 'tarot' : 'lenormand') +
'<div class="ddc-name">' + c.name + '</div>' +
(isTarot ? '<div class="ddc-pos' + (rev ? ' ddc-down' : ' ddc-up') + '">' + (rev ? '逆位' : '正位') + '</div>' : '') +
'</div>' +
(labels[results.length - 1] ? '<div class="ddc-label">' + labels[results.length - 1] + '</div>' : '');
drawnRow.appendChild(dc);
if (results.length >= count || !remaining.length) {
setTimeout(function () { if (!cancelled) onDone(results); }, 550);
}
};
renderGrid();
}, 1750);
return cancel;
}
function shuf(a) {
const b = a.slice();
for (let i = b.length - 1; i > 0; i--) {
const j = Math.floor(Math.random() * (i + 1));
const t = b[i]; b[i] = b[j]; b[j] = t;
}
return b;
}
function partnerName2() {
const n = storeName();
return n ? n : '';
}
function storeName() {
try { return store.get('lbl-partner') || store.get('cs-lbl-partner') || ''; } catch (e) { return ''; }
}
function buildSummary(cards, mode, question) {
let line = '';
if (mode === 'tarot') {
const revCount = cards.filter(c => c.rev).length;
const posCount = cards.length - revCount;
if (revCount === 0) line = '牌面全数正位，气运正盛。近期的选择与努力大多会得到回报，可以大胆前行。';
else if (posCount === 0) line = '牌面全数逆位，眼下更需要稳住心神。放缓节奏、少做重大决定，等迷雾散去再做打算。';
else if (posCount > revCount) line = '牌面整体偏正，虽有波折但大势向好。把握核心目标，好运正在靠近。';
else line = '牌面正逆交织，前路有起伏。越是这种时候，越要回到自己的节奏里，稳稳走好每一步。';
} else {
line = cards.map(c => '「' + c.name + '」' + c.meaning).join(' ');
}
if (question) {
line += '就你问的「' + question + '」：' + (mode === 'tarot'
? '顺着牌面的大势走，答案会在合适的时候到来。'
: '保持开放的心态，答案往往在行动中显现。');
}
return line;
}
let histReady = false;
let histPending = null;
let histPendingCid = null;
function histLoad() {
let list = [];
try { list = JSON.parse(store.get('divine-history') || '[]'); } catch (e) { list = []; }
return Array.isArray(list) ? list : [];
}
function histSave(list) {
const data = JSON.stringify(list);
if (!histReady) {
try { histPending = Array.isArray(list) ? list.slice() : []; histPendingCid = window.__activeCid || 'default'; } catch (e) {}
return;
}
try { store.set('divine-history', data); } catch (e) {}
}
function migrateLegacyHist() {
if ((window.__activeCid || 'default') !== 'default') return;
try {
if (window.storeFor('default').get('divine-history')) return;
const raw = localStorage.getItem('divine-history');
if (!raw) return;
const arr = JSON.parse(raw);
if (Array.isArray(arr) && arr.length) {
window.storeFor('default').set('divine-history', JSON.stringify(arr));
try { localStorage.removeItem('divine-history'); } catch (e) {}
try { renderHistory(); } catch (e) {}
}
} catch (e) {}
}
function flushPendingHist() {
if (!histPending) return;
const pending = histPending;
const pendingCid = histPendingCid || (window.__activeCid || 'default');
histPending = null;
histPendingCid = null;
if (!pending.length) return;
const targetStore = window.storeFor(pendingCid);
const targetPrefix = 'xy-home-v2:' + pendingCid;
const finish = (base) => {
try { targetStore.set('divine-history', JSON.stringify(base)); } catch (e) {}
try { if ((window.__activeCid || 'default') === pendingCid) renderHistory(); } catch (e) {}
};
const merge = (base) => {
const have = {};
base.forEach(x => { if (x && x.ts !== undefined) have[x.ts] = true; });
pending.forEach(x => { if (x && x.ts !== undefined && !have[x.ts]) { base.push(x); have[x.ts] = true; } });
finish(base);
};
if (window.idbGet) {
window.idbGet(targetPrefix + ':divine-history').then(v => {
let base = [];
try { const p = typeof v === 'string' ? JSON.parse(v) : v; if (Array.isArray(p)) base = p; } catch (e) {}
merge(base);
}).catch(() => merge([]));
} else {
merge([]);
}
}
function onDivRestore() {
histReady = true;
migrateLegacyHist();
flushPendingHist();
try { flushHomePending(); } catch (e) {}
try { renderHistory(); } catch (e) {}
}
try {
if (window.__mochiDataReady) onDivRestore();
else document.addEventListener('mochi-restore-done', onDivRestore);
} catch (e) {}
function fmtDT(ts) {
const d = new Date(ts);
const p = (n) => (n < 10 ? '0' + n : '' + n);
return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
const HIST_PAGE = 30;
let histShown = HIST_PAGE;
function histRowHtml(h, i) {
return '<div class="div-h-item" data-hi="' + i + '">' +
'<div class="div-h-main"><div class="div-h-title">' + (h.mode === 'tarot' ? '塔罗' : '雷诺曼') + ' · ' + h.count + ' 张' +
(h.question ? ' · 问：' + String(h.question).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') : '') + '</div>' +
'<div class="div-h-sub">' + fmtDT(h.ts) + ' · ' + (Array.isArray(h.cards) ? h.cards.map(c => ((c && c.name) || '') + (c && c.rev ? '(逆)' : '')).join('、') : '') + '</div></div>' +
'<button class="div-h-view" data-hi="' + i + '">查看</button>' +
'<button class="div-h-del" data-hi="' + i + '">✕</button>' +
'</div>';
}
function histMoreRest(list) { return list.length - histShown; }
function renderHistory() {
const el = document.getElementById('div-history');
if (!el) return;
const list = histLoad();
const hcard = el.closest ? el.closest('.div-card') : null;
if (hcard) hcard.hidden = !list.length;
histShown = Math.min(histShown, HIST_PAGE);   // 重渲（开页/新抽牌/删除）回到第一页，新记录在最上
if (!list.length) { el.innerHTML = ''; return; }
if (histShown > list.length) histShown = list.length;
let html = '<div class="div-label">占卜记录</div>';
for (let i = 0; i < histShown; i++) html += histRowHtml(list[i], i);
if (histMoreRest(list) > 0) html += '<button type="button" class="div-h-more" id="div-h-more">显示更早的记录（还有 ' + histMoreRest(list) + ' 条）</button>';
el.innerHTML = html;
if (!el.dataset.histBound) {
el.dataset.histBound = '1';
el.addEventListener('click', function (e) {
const more = e.target.closest && e.target.closest('.div-h-more');
if (more) { histLoadMore(); return; }
const del = e.target.closest && e.target.closest('.div-h-del');
if (del) {
const list2 = histLoad();
list2.splice(parseInt(del.dataset.hi, 10), 1);
histSave(list2);
renderHistory();
return;
}
const view = e.target.closest && e.target.closest('.div-h-view');
if (view) {
const h = histLoad()[parseInt(view.dataset.hi, 10)];
if (h && Array.isArray(h.cards)) renderDrawResult(h.cards, h.mode, h.question, h.summary);
}
});
}
}
function histLoadMore() {
const el = document.getElementById('div-history');
if (!el) return;
const list = histLoad();
const start = histShown, end = Math.min(histShown + HIST_PAGE, list.length);
if (end <= start) return;
let frag = '';
for (let i = start; i < end; i++) frag += histRowHtml(list[i], i);
const moreBtn = document.getElementById('div-h-more');
if (moreBtn) moreBtn.insertAdjacentHTML('beforebegin', frag);
else el.insertAdjacentHTML('beforeend', frag);
histShown = end;
const btn2 = document.getElementById('div-h-more');
if (btn2) {
if (histMoreRest(list) > 0) btn2.textContent = '显示更早的记录（还有 ' + histMoreRest(list) + ' 条）';
else btn2.remove();
}
}
function renderDrawResult(cards, m, question, summary) {
const r = document.getElementById('div-result');
if (!r) return;
const labels = (MODE_LABELS[m] && MODE_LABELS[m][cards.length]) || [];
let html = '<div class="div-spread">';
cards.forEach((c, i) => {
html += '<div class="div-mini' + (cards.length === 1 ? ' div-mini-single' : '') + '" style="animation-delay:' + (i * 120) + 'ms">' +
(labels[i] ? '<div class="div-mini-tag">' + labels[i] + '</div>' : '') +
'<div class="div-card-face' + (faceActive(c) ? ' has-face' : '') + '">' +
faceTouch(c, m) +
'<div class="div-card-name">' + (c.rev ? c.name + '（逆）' : c.name) + '</div>' +
'</div>' +
'<div class="div-card-meaning">' + (window.taFit ? window.taFit(c.meaning) : c.meaning) + '</div>' +
'</div>';
});
html += '</div>';
html += '<div class="div-summary">' + (window.taFit ? window.taFit(summary) : summary) + '</div>';
if (question) html += '<div class="div-question-q">问：' + String(question).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '</div>';
html += '<div class="div-result-actions">';
html += '<button class="div-send-btn" id="div-send-btn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px;vertical-align:-3px;margin-right:6px"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>发给 ' + (partnerName2() || (window.taWord ? window.taWord() : 'TA')) + '</button>';
html += '<button class="div-copy-btn" id="div-copy-btn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px;vertical-align:-3px;margin-right:6px"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>点击复制文字</button>';
html += '</div>';
r.innerHTML = html;
const sendBtn = document.getElementById('div-send-btn');
if (sendBtn) sendBtn.addEventListener('click', () => sendToChat(m, cards, summary, question));
const copyBtn = document.getElementById('div-copy-btn');
if (copyBtn) copyBtn.addEventListener('click', () => copyResultText(buildResultText(m, cards, summary, question)));
}
function buildResultText(m, cards, summary, question) {
const modeTxt = m === 'tarot' ? '塔罗' : '雷诺曼';
let text = '占卜 · ' + modeTxt + ' ' + cards.length + ' 张';
if (question) text += '（问：' + question + '）';
text += '\n';
const labels = (MODE_LABELS[m] && MODE_LABELS[m][cards.length]) || [];
cards.forEach((c, i) => {
text += (i + 1) + '. ' + (labels[i] || ('位置' + (i + 1))) + ' · ' + c.name + (c.rev ? '（逆）' : '') + '：' + c.meaning + '\n';
});
text += '综合：' + String(summary || '').replace(/^综合[:：]/, '');
return text;
}
function copyResultText(text) {
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(text).then(() => toast('已复制到剪贴板')).catch(() => copyFallback(text));
} else {
copyFallback(text);
}
}
function copyFallback(text) {
const ta = document.createElement('textarea');
ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
document.body.appendChild(ta); ta.select();
try { document.execCommand('copy'); toast('已复制到剪贴板'); } catch (e) { toast('复制失败，请长按手动复制'); }
document.body.removeChild(ta);
}
function sendToChat(m, cards, summary, question) {
const text = buildResultText(m, cards, summary, question);
if (window.chatSendMsg) { window.chatSendMsg(text); toast('已发送给 ' + (partnerName2() || 'TA')); }
else toast('请先进入聊天页');
}
function sendToChat(m, cards, summary, question) {
const modeTxt = m === 'tarot' ? '塔罗' : '雷诺曼';
let text = '占卜 · ' + modeTxt + ' ' + cards.length + ' 张';
if (question) text += '（问：' + question + '）';
text += '\n';
cards.forEach((c, i) => {
const labels = (MODE_LABELS[m] && MODE_LABELS[m][cards.length]) || [];
text += (i + 1) + '. ' + (labels[i] || ('位置' + (i + 1))) + ' · ' + c.name + (c.rev ? '（逆）' : '') + '：' + c.meaning + '\n';
});
text += '综合：' + String(summary || '').replace(/^综合[:：]/, '');
if (window.chatSendMsg) { window.chatSendMsg(text); toast('已发送给 ' + (partnerName2() || 'TA')); }
else toast('请先进入聊天页');
}
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2000);
}
const drawBtn = document.getElementById('div-draw');
const drawBtnIdleHTML = drawBtn ? drawBtn.innerHTML : '';
if (drawBtn) {
drawBtn.addEventListener('click', () => {
const r = document.getElementById('div-result');
if (!r) return;
if (drawBtn.textContent.indexOf('重新抽牌') !== -1) {
if (window.__divActiveDraw) { try { window.__divActiveDraw(); } catch (e) {} window.__divActiveDraw = null; }
clearResult();
drawBtn.innerHTML = drawBtnIdleHTML;
return;
}
if (window.__divActiveDraw) { try { window.__divActiveDraw(); } catch (e) {} window.__divActiveDraw = null; }
const question = ((document.getElementById('div-question') || {}).value || '').trim();
const snapMode = mode, snapCount = count;
const deck = snapMode === 'tarot' ? TAROT : lenoDeck();
if (!deck.length) { r.innerHTML = '<div class="div-result-empty">占卜牌库加载中…</div>'; return; }
const labels = (MODE_LABELS[snapMode] && MODE_LABELS[snapMode][snapCount]) || [];
drawBtn.textContent = '抽牌中…';
try {
const pdp = document.getElementById('page-divine');
if (pdp && !pdp.__divDrawWatch) {
pdp.__divDrawWatch = true;
new MutationObserver(function () {
if (pdp.hidden && window.__divActiveDraw) {
let vis = '';
document.querySelectorAll('.page').forEach(function (p) { if (!p.hidden) vis = p.id || ''; });
console.error('[div-draw] 抽牌进行中页面被切走：当前可见页=' + (vis || '无') + '（若非你主动按返回，此行即「抽牌退出页面」现场）');
}
}).observe(pdp, { attributes: true, attributeFilter: ['hidden'] });
}
} catch (e) {}
window.__divActiveDraw = startDivineDraw(r, {
deck: deck,
count: snapCount,
labels: labels,
tarot: snapMode === 'tarot',
onDone: (cards) => {
window.__divActiveDraw = null;
drawBtn.textContent = '重新抽牌';
const summary = buildSummary(cards, snapMode, question);
renderDrawResult(cards, snapMode, question, summary);
const snapTarget = divineTarget; // v3.27.x：快照点击时的占卜对象
const record = { ts: Date.now(), mode: snapMode, count: snapCount, question: question, cards: cards, summary: summary };
if (snapTarget) record.target = targetName(snapTarget);
const list = histLoad();
list.unshift(record);
histSave(list);
renderHistory();
try { saveToHome(record, snapTarget); } catch (e) {}
if (autoSendGet()) {
const myCid = window.__activeCid || 'default';
setTimeout(() => { if ((window.__activeCid || 'default') !== myCid) return; sendToChat(snapMode, cards, summary, question); }, 500);
}
}
});
});
}
const divApp = document.querySelector('.app[data-app="divination"]');
if (divApp && page) {
divApp.addEventListener('click', (e) => {
const editing = Array.from(document.querySelectorAll('.app-grid')).some(g => g.classList.contains('editing'));
if (editing) {
const grid = divApp.closest('.app-grid');
if (grid && grid.classList.contains('editing')) return;
if (window.openIconMenu) { e.stopPropagation(); window.openIconMenu(divApp); }
return;
}
document.querySelectorAll('.page').forEach(p => p.hidden = true);
page.hidden = false;
renderHistOnOpen();
});
}
const divBack = document.getElementById('div-back');
if (divBack) {
divBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const phonePage = document.getElementById('page-phone');
if (phonePage) phonePage.hidden = false;
});
}
function renderHistOnOpen() {
try { renderHistory(); } catch (e) {}
try { syncAutoToggle(); } catch (e) {}
try { renderTargetsInto('div-targets'); } catch (e) {}
}
renderHistOnOpen();
document.addEventListener('contact-switched', renderHistOnOpen);
const autoEl = document.getElementById('div-auto-send');
if (autoEl) autoEl.addEventListener('change', () => { autoSendSet(autoEl.checked); });
document.querySelectorAll('#page-divine .dec-inp-clear').forEach(btn => {
btn.addEventListener('click', () => {
const ta = document.getElementById(btn.dataset.clear);
if (!ta) return;
const box = ta.__ceBox;
if (box) box.textContent = '';
else ta.value = '';
ta.focus();
toast('已清空');
});
});
function facePanelHTML() {
return '' +
'<div class="chat-head">' +
'<span class="ch-back" id="divf-back"><svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></span>' +
'<span class="ch-name">牌面图鉴</span>' +
'</div>' +
'<div class="divf-tabs">' +
'<button class="divf-tab sel" data-fpanel="manage">牌面管理</button>' +
'<button class="divf-tab" data-fpanel="gallery">我的图鉴</button>' +
'</div>' +
'<div class="divf-tools">' +
'<button class="divf-batch-btn" id="divf-batch">📂 批量上传（按文件名自动对应牌）</button>' +
'<button class="divf-batch-btn" id="divf-onebased" style="margin-top:6px">编号从 1 起（塔罗 1–78）：关</button>' +
'<div class="divf-hint">按文件名自动对应牌：<br>' +
'· 牌名：<b>愚人.png</b>、<b>权杖王牌.jpg</b>（含子串也行，如 塔罗牌-愚人.png）<br>' +
'· 数字牌名：<b>宝剑1.png</b>、<b>圣杯10.jpg</b>、<b>权杖A.png</b>（＝宝剑王牌／宝剑一…宝剑十、王牌，1–10 与 A 都认）<br>' +
'· 体系前缀：<b>塔罗-愚人.png</b>、<b>雷诺曼-骑士.jpg</b>、<b>tarot-00-魔术师.png</b><br>' +
'· 前缀序号：<b>07-战车.png</b><br>' +
'· 纯编号：塔罗 <b>00–77</b>、雷诺曼 <b>1–36/40</b>（同名跨体系按当前页签；塔罗编号从 0 起，如你的素材从 1 开始请开下方「编号从 1 起」）<br>' +
'未识别的文件会列出来，其余照常导入。</div>' +
'<div class="divf-hint" id="divf-batch-hint">选不了多张或点了没反应，是浏览器 / 所在 App 的限制：换 Chrome / Edge 再试（详见 使用说明第 13 节）</div>' +
'</div>' +
'<div class="divf-scroll">' +
'<div data-fpanel-body="manage">' +
'<div class="divf-modes" id="divf-modes">' +
'<button class="divf-mode sel" data-fmode="tarot">塔罗 78</button>' +
'<button class="divf-mode" data-fmode="lenormand">雷诺曼</button>' +
'</div>' +
'<div id="divf-list"></div>' +
'</div>' +
'<div data-fpanel-body="gallery" hidden>' +
'<div class="divf-gal-bar"><span id="divf-gal-count"></span><button class="divf-mini" id="divf-clear">清空全部</button></div>' +
'<div class="divf-grid" id="divf-grid"></div>' +
'</div>' +
'<div class="divf-io">' +
'<button class="divf-io-btn" id="divf-export">导出数据</button>' +
'<button class="divf-io-btn" id="divf-import">导入数据</button>' +
'</div>' +
'</div>';
}
function initFaceUI() {
const head = document.querySelector('#page-divine .chat-head');
if (head && !document.getElementById('div-faces-btn')) {
const btn = document.createElement('button');
btn.className = 'ch-more';
btn.id = 'div-faces-btn';
btn.title = '牌面图鉴';
btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
head.appendChild(btn);
btn.addEventListener('click', openFacePanel);
}
const setup = document.querySelector('#page-divine .div-setup');
if (setup && !document.getElementById('div-leno-sys')) {
const wrap = document.createElement('div');
wrap.className = 'div-modes div-leno-sys';
wrap.id = 'div-leno-sys';
wrap.hidden = true;
wrap.innerHTML = '<button class="div-mode" data-lenosys="36">36 张 · 经典</button><button class="div-mode" data-lenosys="40">40 张 · 含扩展</button>';
setup.appendChild(wrap);
wrap.addEventListener('click', (e) => {
const b = e.target.closest('.div-mode');
if (!b) return;
leno36 = b.dataset.lenosys === '36';
try { gStore.set(LENO36_KEY, leno36 ? '1' : '0'); } catch (e2) {}
syncLenoSys();
clearResult();
});
}
if (!document.getElementById('divf-page')) {
const pg = document.createElement('div');
pg.className = 'divf-page';
pg.id = 'divf-page';
pg.hidden = true;
pg.innerHTML = facePanelHTML();
const host = document.getElementById('page-divine') || document.body;
host.appendChild(pg);
wireFacePanel(pg);
}
injectChatFacesUI();
syncLenoSys();
}
function injectChatFacesUI() {
const body = document.getElementById('chat-divine-body');
if (!body || document.getElementById('div-chat-faces-btn')) return;
const lenoWrap = document.createElement('div');
lenoWrap.className = 'div-modes-wrap div-leno-sys';
lenoWrap.id = 'div-chat-leno-sys';
lenoWrap.hidden = true;
lenoWrap.innerHTML = '<span class="div-mode" data-lenosys="36">36 张 · 经典</span><span class="div-mode" data-lenosys="40">40 张 · 含扩展</span>';
const modeWrap = body.querySelector('.div-modes-wrap');
if (modeWrap && modeWrap.parentNode === body) modeWrap.insertAdjacentElement('afterend', lenoWrap);
else body.insertBefore(lenoWrap, body.firstChild);
lenoWrap.addEventListener('click', (e) => {
const b = e.target.closest('.div-mode');
if (!b || !b.dataset.lenosys) return;
leno36 = b.dataset.lenosys === '36';
try { gStore.set(LENO36_KEY, leno36 ? '1' : '0'); } catch (e2) {}
syncLenoSys();
});
const bar = document.createElement('div');
bar.className = 'div-chat-facesbar';
bar.innerHTML = '<button type="button" class="div-chat-faces-btn" id="div-chat-faces-btn">🖼 牌面图鉴</button>';
const targets = body.querySelector('#div-chat-targets');
if (targets && targets.parentNode === body) targets.insertAdjacentElement('afterend', bar);
else body.insertBefore(bar, body.firstChild);
const fb = bar.querySelector('#div-chat-faces-btn');
if (fb) fb.addEventListener('click', (e) => { e.stopPropagation(); openFacePanelFromAnywhere(); });
body.querySelectorAll('[data-chatmode]').forEach(b => b.addEventListener('click', () => setTimeout(syncLenoSys, 0)));
}
function openFacePanelFromAnywhere() {
const d = document.getElementById('page-divine');
if (d) {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
d.hidden = false;
}
openFacePanel();
}
function openFacePanel() {
const pg = document.getElementById('divf-page');
if (!pg) return;
const d = document.getElementById('page-divine');
if (d) { facePanelScroll = d.scrollTop || 0; d.classList.add('divf-lock'); try { d.scrollTop = 0; } catch (e) {} }
pg.hidden = false;
syncFaceTabs();
renderFaceList();
renderFaceGallery();
}
function closeFacePanel() {
const pg = document.getElementById('divf-page');
if (pg) pg.hidden = true;
const d = document.getElementById('page-divine');
if (d) { d.classList.remove('divf-lock'); try { d.scrollTop = facePanelScroll; } catch (e) {} }
try { renderHistOnOpen(); } catch (e) {}
}
function syncFaceTabs() {
const pg = document.getElementById('divf-page');
if (!pg) return;
pg.querySelectorAll('.divf-tab').forEach(b => b.classList.toggle('sel', b.dataset.fpanel === faceTab));
pg.querySelectorAll('[data-fpanel-body]').forEach(b => { b.hidden = b.getAttribute('data-fpanel-body') !== faceTab; });
pg.querySelectorAll('.divf-mode').forEach(b => b.classList.toggle('sel', b.dataset.fmode === facePanelCid));
}
function renderFaceList() {
const el = document.getElementById('divf-list');
if (!el) return;
const m = facePanelCid || 'tarot';
const arr = m === 'tarot' ? TAROT : LENO;
const imap = iconMapOf(m);
el.innerHTML = arr.map(c => {
const thb = faceThb.get(m + '|' + c.name) || '';
const prev = thb
? '<div class="divf-thb"><img src="' + thb + '" alt=""></div>'
: '<div class="divf-thb divf-thb-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (imap[ORIG_ICON[m][c.name]] || '') + '</svg></div>';
return '<div class="divf-row" data-name="' + escHtml(c.name) + '">' + prev +
'<div class="divf-name">' + escHtml(c.name) + '</div>' +
'<button class="divf-act divf-up">' + (thb ? '更换' : '上传') + '</button>' +
(thb ? '<button class="divf-act divf-del">清除</button>' : '') +
'</div>';
}).join('');
}
function renderFaceGallery() {
const grid = document.getElementById('divf-grid');
if (!grid) return;
const idx = loadFaceIdx();
const cnt = document.getElementById('divf-gal-count');
if (cnt) cnt.textContent = idx.length ? ('已上传 ' + idx.length + ' 张牌面') : '';
grid.innerHTML = idx.length ? idx.map(x => {
const thb = faceThb.get(x.m + '|' + x.n) || '';
return '<div class="divf-cell" data-m="' + x.m + '" data-name="' + escHtml(x.n) + '">' +
'<div class="divf-cell-img">' + (thb ? '<img src="' + thb + '" alt="">' : '<span class="divf-missing">图缺失</span>') + '</div>' +
'<div class="divf-cell-name">' + escHtml(x.n) + '<span class="divf-cell-mode">' + (x.m === 'tarot' ? '塔罗' : '雷诺曼') + '</span></div>' +
'<div class="divf-cell-acts"><button class="divf-mini divf-cell-up">更换</button><button class="divf-mini divf-cell-del">删除</button></div>' +
'</div>';
}).join('') : ((window.mochiDataPending && window.mochiDataPending()) ? window.mochiLoadingHtml('牌面图') : '<div class="divf-empty">还没有上传牌面。到「牌面管理」给喜欢的牌换张图吧。</div>');
}
if (window.mochiOnDataReady) window.mochiOnDataReady(function () { try { renderFaceGallery(); } catch (e) {} });
function pickFaceFile(m, n) {
pendingUpload = { m: m, n: n };
window.mochiFilePick({
id: 'dev-divf-img-pick',
accept: 'image/*',
onFiles: (files) => {
const f = files && files[0];
if (!f || !pendingUpload) { pendingUpload = null; return; }
const target = pendingUpload;
pendingUpload = null;
if (!window.mochiImgCompressTo) { toast('图片处理组件没加载上（缓存过旧或离线），请重新打开页面再试'); return; }
compressImg(f, 720, 0.85).then((full) => {
if (!full) { toast('这张图本机浏览器处理不了，请换一张小图或用系统相机重拍'); return; }
compressImg(full, 200, 0.82).then((thb) => {
if (!thb) { toast('图片处理失败，请换一张'); return; }
storeFaceFromDataUrls(target.m, target.n, full, thb);
renderFaceList(); renderFaceGallery();
toast('已设为「' + target.n + '」的牌面');
});
});
}
});
}
function deleteFace(m, n) {
window.openModal('删除「' + n + '」的自定义牌面？', '', (v) => {
if (v !== 'ok') return;
rmFaceData(m, n);
saveFaceIdx(loadFaceIdx().filter(x => !(x.m === m && x.n === n)));
rebuildFaces();
renderFaceList(); renderFaceGallery();
toast('已删除「' + n + '」的牌面');
}, { noInput: true, pillSubmit: true, staticText: '删除后恢复为默认牌面。', pills: [{ label: '删除', value: 'ok' }] });
}
function clearAllFaces() {
const n = loadFaceIdx().length;
if (!n) { toast('还没有上传牌面'); return; }
window.openModal('清空全部 ' + n + ' 张自定义牌面？（不可恢复）', '', (v) => {
if (v !== 'ok') return;
loadFaceIdx().forEach(x => rmFaceData(x.m, x.n));
saveFaceIdx([]);
rebuildFaces();
renderFaceList(); renderFaceGallery();
toast('已清空全部自定义牌面');
}, { noInput: true, pillSubmit: true, staticText: '将删除所有已上传的牌面图片。', pills: [{ label: '清空', value: 'ok' }] });
}
function buildFaceExport() {
const idx = loadFaceIdx();
if (!idx.length) return Promise.resolve('');
const readFull = (k) => {
const fallback = () => { try { return gStore.get(k) || ''; } catch (e) { return ''; } };
if (!window.idbGet) return Promise.resolve(fallback());
return Promise.resolve(window.idbGet(GNS + ':' + k)).then(v => (typeof v === 'string' && v) ? v : fallback()).catch(fallback);
};
return idx.reduce((p, x) => p.then(faces => readFull(fullKey(x.m, x.n)).then(img => {
faces.push({
m: x.m, n: x.n,
img: img || faceThb.get(x.m + '|' + x.n) || '',
thb: faceThb.get(x.m + '|' + x.n) || ''
});
return faces;
})), Promise.resolve([])).then(faces => JSON.stringify({
v: 1, type: 'mochi-divine-faces', ts: Date.now(),
leno36: leno36 ? 1 : 0,
oneBased: faceOneBased ? 1 : 0,
faces: faces.filter(f => f.img || f.thb)
}));
}
function exportFacesData() {
if (!loadFaceIdx().length) { toast('还没有上传牌面'); return; }
toast('正在打包牌面数据…');
buildFaceExport().then(json => {
if (!json) { toast('还没有上传牌面'); return; }
const fname = 'mochi-divine-faces-' + dtStamp() + '.json';
if (window.mochiExportFile) { window.mochiExportFile(json, fname, '导出占卜牌面数据'); return; }
try {
const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url; a.download = fname;
document.body.appendChild(a); a.click(); document.body.removeChild(a);
setTimeout(() => { try { URL.revokeObjectURL(url); } catch (e) {} }, 4000);
} catch (e) { toast('导出失败，请换系统浏览器重试'); }
}).catch(() => toast('导出失败，请重试'));
}
function importFacesData(data) {
if (!data || data.type !== 'mochi-divine-faces' || !Array.isArray(data.faces)) { toast('文件格式不正确，请选择导出的牌面 JSON'); return; }
const valid = data.faces.filter(x => x && (x.m === 'tarot' || x.m === 'lenormand') && x.n && cardOf(x.m, x.n) &&
typeof (x.img || x.thb) === 'string' && (x.img || x.thb));
if (!valid.length) { toast('文件里没有可导入的牌面'); return; }
window.openModal('导入 ' + valid.length + ' 张牌面', '', (v) => {
if (!v) return;
toast('正在导入 ' + valid.length + ' 张牌面…');
requestAnimationFrame(() => setTimeout(() => {
applyImport(valid, v === 'replace', data.leno36, data.oneBased);
}, 0));
}, { noInput: true, pillSubmit: true, pill: 'merge', staticText: '「合并」保留现有牌面并覆盖同名；「覆盖」先清空现有牌面再导入。', pills: [{ label: '合并导入', value: 'merge' }, { label: '覆盖导入', value: 'replace' }] });
}
function applyImport(list, replace, l36, oneB) {
if (replace) { loadFaceIdx().forEach(x => rmFaceData(x.m, x.n)); }
const idx = replace ? [] : loadFaceIdx();
const byKey = {};
idx.forEach(x => { byKey[x.m + '|' + x.n] = true; });
let ok = 0;
list.forEach(x => {
const full = String(x.img || x.thb || '');
const thb = String(x.thb || x.img || '');
if (!full || full.length > 8 * 1024 * 1024) return;
try { gStore.set(fullKey(x.m, x.n), full); } catch (e) {}
try { gStore.set(thbKey(x.m, x.n), thb); } catch (e) {}
faceThb.set(x.m + '|' + x.n, thb);
if (!byKey[x.m + '|' + x.n]) { idx.push({ m: x.m, n: x.n, t: Date.now() }); byKey[x.m + '|' + x.n] = true; }
ok++;
});
saveFaceIdx(idx);
if (l36 === 0 || l36 === 1) {
leno36 = l36 === 1;
try { gStore.set(LENO36_KEY, leno36 ? '1' : '0'); } catch (e) {}
syncLenoSys();
}
if (oneB === 0 || oneB === 1) {
faceOneBased = oneB === 1;
try { gStore.set(ONEBASED_KEY, faceOneBased ? '1' : '0'); } catch (e) {}
obBtn_sync();
}
rebuildFaces();
renderFaceList(); renderFaceGallery();
toast('已导入 ' + ok + ' 张牌面');
}
function handleBatchFiles(files) {
const list = Array.prototype.slice.call(files || []);
if (!list.length) return;
if (!window.mochiImgCompressTo) { toast('图片处理组件没加载上（缓存过旧或离线），请重新打开页面再试'); return; }
const defaultMode = facePanelCid || 'tarot';
const oneBased = faceOneBased;
const skipped = [];
const doneSet = new Set();
const existing = new Set(loadFaceIdx().map(x => x.m + '|' + x.n));
const overwritten = new Set();
const step = (i) => {
if (i >= list.length) {
renderFaceList(); renderFaceGallery();
if (doneSet.size) {
const ow = overwritten.size ? '，覆盖同名 ' + overwritten.size + ' 张' : '';
toast('批量导入 ' + doneSet.size + ' 张牌面' + ow + (skipped.length ? '，跳过 ' + skipped.length + ' 个' : ''));
}
else toast('没识别到对应牌（文件名需含牌名或编号）');
if (skipped.length && window.openModal) {
const names = skipped.slice(0, 15).join('、') + (skipped.length > 15 ? ' 等' : '');
window.openModal('以下 ' + skipped.length + ' 个文件没识别到对应牌', '', function () {}, { noInput: true, pillSubmit: true, big: true, staticText: names, pills: [{ label: '知道了', value: 'ok' }] });
}
return;
}
const f = list[i];
const hit = matchFaceFile(f.name, defaultMode, oneBased);
if (!hit) { skipped.push(f.name); step(i + 1); return; }
compressImg(f, 720, 0.85).then((full) => {
if (!full) { skipped.push(f.name); step(i + 1); return; }
compressImg(full, 200, 0.82).then((thb) => {
if (!thb) { skipped.push(f.name); step(i + 1); return; }
storeFaceFromDataUrls(hit.m, hit.n, full, thb);
const key = hit.m + '|' + hit.n;
if (existing.has(key) || doneSet.has(key)) overwritten.add(key);
doneSet.add(key);
step(i + 1);
});
});
};
step(0);
}
function wireFacePanel(pg) {
const back = pg.querySelector('#divf-back');
if (back) back.addEventListener('click', closeFacePanel);
pg.querySelectorAll('.divf-tab').forEach(b => b.addEventListener('click', () => {
faceTab = b.dataset.fpanel;
syncFaceTabs();
if (faceTab === 'gallery') renderFaceGallery(); else renderFaceList();
}));
const modes = pg.querySelector('#divf-modes');
if (modes) modes.addEventListener('click', (e) => {
const b = e.target.closest('.divf-mode');
if (!b) return;
facePanelCid = b.dataset.fmode;
syncFaceTabs();
renderFaceList();
});
const list = pg.querySelector('#divf-list');
if (list) list.addEventListener('click', (e) => {
const row = e.target.closest('.divf-row');
if (!row) return;
const n = row.dataset.name;
if (e.target.closest('.divf-del')) deleteFace(facePanelCid, n);
else if (e.target.closest('.divf-up')) pickFaceFile(facePanelCid, n);
});
const grid = pg.querySelector('#divf-grid');
if (grid) grid.addEventListener('click', (e) => {
const cell = e.target.closest('.divf-cell');
if (!cell) return;
const m = cell.dataset.m, n = cell.dataset.name;
if (e.target.closest('.divf-cell-del')) deleteFace(m, n);
else if (e.target.closest('.divf-cell-up')) pickFaceFile(m, n);
});
const clr = pg.querySelector('#divf-clear');
if (clr) clr.addEventListener('click', clearAllFaces);
const ex = pg.querySelector('#divf-export');
if (ex) ex.addEventListener('click', exportFacesData);
const imp = pg.querySelector('#divf-import');
if (imp) imp.addEventListener('click', () => {
window.mochiFilePick({
id: 'dev-divf-json-pick', accept: window.mochiDataPickAccept, // #1413：与整机导入同一份并集（窄串会让转存后改了类型的备份灰显）
onFiles: (files) => {
const f = files && files[0];
if (!f) return;
const rd = new FileReader();
toast('正在读取牌面文件…');
rd.onload = () => {
toast('正在解析牌面数据…');
requestAnimationFrame(() => setTimeout(() => {
let d = null;
try { d = JSON.parse(String(rd.result || '')); } catch (e) { toast('文件解析失败，请选择导出的牌面 JSON'); return; }
importFacesData(d);
}, 0));
};
rd.onerror = () => toast('文件读取失败');
rd.onabort = () => toast('已取消读取牌面文件');
rd.readAsText(f);
}
});
});
const batchBtn = pg.querySelector('#divf-batch');
if (batchBtn) batchBtn.addEventListener('click', () => {
window.mochiFilePick({
id: 'dev-divf-batch-pick',
accept: 'image/*',
multiple: true,
onFiles: (arr) => { if (arr && arr.length) handleBatchFiles(arr); }
});
});
const obBtn = pg.querySelector('#divf-onebased');
obBtn_sync();
if (obBtn) obBtn.addEventListener('click', () => {
faceOneBased = !faceOneBased;
try { gStore.set(ONEBASED_KEY, faceOneBased ? '1' : '0'); } catch (e) {}
obBtn_sync();
toast(faceOneBased ? '已开启：塔罗纯编号按 1–78 对应' : '已关闭：塔罗纯编号按 0–77 对应');
});
}
try { initFaceUI(); } catch (e) {}
try { loadFaces(); } catch (e) {}
try {
document.addEventListener('mochi-restore-done', function () {
try { faceOneBased = gStore.get(ONEBASED_KEY) === '1'; obBtn_sync(); } catch (e) {}
try { loadFaces(); } catch (e) {}
});
} catch (e) {}
window.startDivineDraw = startDivineDraw;
window.divineHistLoad = histLoad;
window.divineHistSave = histSave;
window.divineAutoGet = autoSendGet;
window.divineAutoSet = autoSendSet;
window.divineBuildSummary = buildSummary;
window.divineBuildResultText = buildResultText;
window.divineCopyResultText = copyResultText;
window.divineSendResult = function (m, cards, summary, question) { sendToChat(m, cards, summary, question); };
window.divineRenderResult = function (cards, m, question, summary) {
try { renderDrawResult(cards, m, question, summary); } catch (e) {}
};
window.divineFaces = {
exportJSON: buildFaceExport,
importData: importFacesData,
count: function () { return loadFaceIdx().length; },
leno36: function () { return leno36; },
matchName: matchFaceFile
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("divination.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("divination.js"); try { console.error("[JS] divination.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[divination.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/avatar-lib.js ===== */
(function () { try {
(function () {
const uid = window.activePrefix();
const store = window.activeStore();
const page = document.getElementById('page-chat-settings');
if (!page) return;
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) {
t = document.createElement('div');
t.id = 'cc-toast';
document.body.appendChild(t);
}
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2000);
}
const INVITE_PROB = 50; // 触发"邀请/直接换"的概率 %（我换 TA 的：触发同意/拒绝回应；TA 换我的：触发弹窗邀请）
const AGREE_PROB = 70;  // 触发回应时同意的概率 %（拒绝 = 100 - AGREE_PROB）
function getLib() { try { return JSON.parse(store.get('avatar-lib') || '[]'); } catch (e) { return []; } }
function saveLib(list) { store.set('avatar-lib', JSON.stringify(list)); }
function getEnabled() { const v = store.get('avatar-lib-enabled'); return v === null ? true : v === '1'; }
function avNightQuiet() {
if (window.nightModeActive) return !!window.nightModeActive();
try { if (window.xyStore('xy-home-v2').get('night-mode-en') !== '1') return false; } catch (e) { return false; }
try { const h = new Date().getHours(); return h >= 22 || h < 7; } catch (e) { return false; }
}
function getMeLib() { try { return JSON.parse(store.get('avatar-me-lib') || '[]'); } catch (e) { return []; } }
function saveMeLib(list) { store.set('avatar-me-lib', JSON.stringify(list)); }
function getMeEnabled() { const v = store.get('avatar-me-lib-enabled'); return v === null ? true : v === '1'; }
function readPool(key) {
const v = store.get(key);
if (v === null || v === undefined || v === '') return [];
if (Array.isArray(v)) return v; // #950 同款：大键可能以数组形态直驻内存缓存
try { const a = JSON.parse(v); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
function poolWitness(key) { try { return (window.idbBigIdxSize && window.idbBigIdxSize(key)) || 0; } catch (e) { return 0; } }
function commitPool(key, mutate, done) {
const settle = (next) => { if (next) store.set(key, JSON.stringify(next)); if (done) done(next || null); };
const attempt = (tries) => {
const cur = readPool(key);
if (cur.length || !poolWitness(key) || !window.idbEnsureBigKey) { settle(mutate(cur)); return; }
Promise.resolve(window.idbEnsureBigKey(key)).then((st) => {
if (st === 'unknown') {
if (tries < 2) { setTimeout(() => attempt(tries + 1), 1200 * (tries + 1)); return; }
toast('头像库还在读取，请过几秒再试一次（这一次没有改动库里的头像）'); settle(null); return;
}
settle(mutate(readPool(key))); // 'ok'＝取回后重读；'absent'＝健康连接确认库里没有 ⇒ 空池就是权威
}, () => { toast('头像库还在读取，请过几秒再试一次'); settle(null); });
};
attempt(0);
}
const INVIS_RE = /[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\u206A-\u206F\uFEFF\u180E]/g;
function cleanNick(s) {
return String(s == null ? '' : s).replace(INVIS_RE, '').trim().slice(0, 30);
}
function loadStrList(key) {
try {
const v = JSON.parse(store.get(key) || '[]');
return Array.isArray(v) ? v.map(cleanNick).filter(Boolean) : [];
} catch (e) { return []; }
}
function getNickLib() { return loadStrList('nick-lib'); }
function saveNickLib(list) {
if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, 'nick-lib', '昵称池')) return false;
store.set('nick-lib', JSON.stringify(list));
return true;
}
function getNickEnabled() { const v = store.get('nick-lib-enabled'); return v === null ? true : v === '1'; }
function getMeNickLib() { return loadStrList('nick-me-lib'); }
function saveMeNickLib(list) {
if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, 'nick-me-lib', '我的昵称池')) return false;
store.set('nick-me-lib', JSON.stringify(list));
return true;
}
function getMeNickEnabled() { const v = store.get('nick-me-lib-enabled'); return v === null ? true : v === '1'; }
function curPartnerNick() { return store.get('cs-lbl-partner') || store.get('lbl-partner') || ''; }
function curMyNick() { return store.get('cs-lbl-user') || store.get('lbl-user') || ''; }
function chatName(chatKey, deskKey, fb) {
let v = null;
try { v = store.get(chatKey); } catch (e) {}
if (v) return v;
try { v = store.get(deskKey); } catch (e) {}
return v || fb;
}
function cPartnerName() { return chatName('cs-lbl-partner', 'lbl-partner', 'TA'); }
function cUserName() { return chatName('cs-lbl-user', 'lbl-user', '我'); }
function strHash(s) {
let h = 5381;
s = String(s || '');
for (let i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) | 0; }
return String(h);
}
const AV_TARGET = 180 * 1024;
function normalizeAvSize(data, cb) {
if (!data || typeof data !== 'string' || data.indexOf('data:image') !== 0 || data.length <= AV_TARGET) { cb(data); return; }
if (!window.mochiImgCompressTo) { cb(data); return; }
window.mochiImgCompressTo(data, { maxSide: 256, quality: 0.85, byteLimit: AV_TARGET, tag: 'avlib-norm' }).then((out) => {
cb(out && out.length < data.length ? out : data);
});
}
let appliedPh = null, appliedUh = null;
function convergeAvatars() {
try {
const ph = strHash(store.get('cs-avatar-partner') || store.get('avatar-partner') || '');
const uh = strHash(store.get('cs-avatar-user') || store.get('avatar-user') || '');
if (appliedPh !== null && ph === appliedPh && uh === appliedUh) return;
appliedPh = ph; appliedUh = uh;
if (window.refreshChatAvatars) window.refreshChatAvatars();
} catch (e) {}
}
function noteApplied(kind, val) {
try {
const h = strHash(val || '');
if (kind === 'partner') appliedPh = h; else appliedUh = h;
} catch (e) {}
}
try { appliedPh = strHash(store.get('cs-avatar-partner') || store.get('avatar-partner') || ''); } catch (e) {}
try { appliedUh = strHash(store.get('cs-avatar-user') || store.get('avatar-user') || ''); } catch (e) {}
document.addEventListener('mochi-restore-done', function () {
appliedPh = null; appliedUh = null;
setTimeout(convergeAvatars, 0);
});
document.addEventListener('visibilitychange', function () {
if (document.visibilityState === 'visible') convergeAvatars();
});
document.addEventListener('mochi-fg-resume', convergeAvatars);
document.addEventListener('contact-switched', function () { setTimeout(convergeAvatars, 0); });
window.addEventListener('storage', function (e) {
try {
if (e.key && /:cs-avatar-(partner|user)$/.test(e.key)) convergeAvatars();
} catch (err) {}
});
const avPage = document.getElementById('avlib-card');
const avGrid = document.getElementById('avlib-grid');
const avCount = document.getElementById('avlib-count');
const avEmpty = document.getElementById('avlib-empty');
const avEnabled = document.getElementById('avlib-enabled');
const avUpload = document.getElementById('avlib-upload');
const avClear = document.getElementById('avlib-clear');
const avName = document.getElementById('avlib-name');
const avPoolName = document.getElementById('avlib-pool-name');
const avMeGrid = document.getElementById('avlib-me-grid');
const avMeCount = document.getElementById('avlib-me-count');
const avMeEmpty = document.getElementById('avlib-me-empty');
const avMeEnabled = document.getElementById('avlib-me-enabled');
const avMeUpload = document.getElementById('avlib-me-upload');
const avMeClear = document.getElementById('avlib-me-clear');
const avTabA = document.getElementById('avlib-tab-a');
const avTabB = document.getElementById('avlib-tab-b');
const avPaneA = document.getElementById('avlib-pane-a');
const avPaneB = document.getElementById('avlib-pane-b');
const avMeTabName = document.getElementById('avlib-me-tab-name');
const avKindAvatar = document.getElementById('avlib-kind-avatar');
const avKindName = document.getElementById('avlib-kind-name');
const avPaneC = document.getElementById('avlib-pane-c');
const avPaneD = document.getElementById('avlib-pane-d');
const avNickList = document.getElementById('avlib-nick-list');
const avNickEmpty = document.getElementById('avlib-nick-empty');
const avNickEnabled = document.getElementById('avlib-nick-enabled');
const avNickAdd = document.getElementById('avlib-nick-add');
const avNickClear = document.getElementById('avlib-nick-clear');
const avMeNickList = document.getElementById('avlib-me-nick-list');
const avMeNickEmpty = document.getElementById('avlib-me-nick-empty');
const avMeNickEnabled = document.getElementById('avlib-me-nick-enabled');
const avMeNickAdd = document.getElementById('avlib-me-nick-add');
const avMeNickClear = document.getElementById('avlib-me-nick-clear');
let avKind = 'avatar', avOwner = 0;
function kindIsName() { return avKind === 'name'; }
function syncCounts() {
if (avCount) avCount.textContent = (kindIsName() ? getNickLib() : getLib()).length;
if (avMeCount) avMeCount.textContent = (kindIsName() ? getMeNickLib() : getMeLib()).length;
}
function syncVal() {
if (avEnabled) avEnabled.checked = getEnabled();
if (avMeEnabled) avMeEnabled.checked = getMeEnabled();
if (avNickEnabled) avNickEnabled.checked = getNickEnabled();
if (avMeNickEnabled) avMeNickEnabled.checked = getMeNickEnabled();
const myName = cUserName();
if (avName) avName.textContent = cPartnerName();
if (avPoolName) avPoolName.textContent = cPartnerName() + (kindIsName() ? ' 的昵称库' : ' 的头像库');
if (avMeTabName) {
if (kindIsName()) avMeTabName.textContent = myName ? myName + ' 的昵称库' : '我的昵称库';
else avMeTabName.textContent = myName ? myName + ' 的头像库' : '我的头像库';
}
syncCounts();
}
function syncAvPane() {
const me = avOwner === 1, nameKind = kindIsName();
if (avTabA) avTabA.classList.toggle('active', !me);
if (avTabB) avTabB.classList.toggle('active', me);
if (avKindAvatar) avKindAvatar.classList.toggle('active', !nameKind);
if (avKindName) avKindName.classList.toggle('active', nameKind);
if (avPaneA) avPaneA.hidden = !(!nameKind && !me);
if (avPaneB) avPaneB.hidden = !(!nameKind && me);
if (avPaneC) avPaneC.hidden = !(nameKind && !me);
if (avPaneD) avPaneD.hidden = !(nameKind && me);
syncVal();
}
function switchAvTab(me) { avOwner = me ? 1 : 0; syncAvPane(); try { avKickFirstScreen(avGrid); avKickFirstScreen(avMeGrid); } catch (e) {} }
function switchAvKind(name) { avKind = name ? 'name' : 'avatar'; syncAvPane(); try { avKickFirstScreen(avGrid); avKickFirstScreen(avMeGrid); } catch (e) {} }
function avPaintSrc(img, src, done) {
if (src && window.mochiMediaPaint) {
try { window.mochiMediaPaint(img, src, done || null); return; } catch (e) { img.__moPaint = 0; } // 池抛错：交回原写法
}
try { img.setAttribute('src', src || ''); } catch (e2) {}
if (done) { try { done(true); } catch (e3) {} }
}
const avImgObserver = ('IntersectionObserver' in window)
? new IntersectionObserver((entries) => {
for (const en of entries) {
if (!en.isIntersecting) continue;
const img = en.target;
if (img && img.dataset && img.dataset.src && !img.getAttribute('src')) {
avPaintSrc(img, img.dataset.src); // #1314 令牌交回池，不上屏
img.removeAttribute('data-src');
}
try { avImgObserver.unobserve(img); } catch (e) {}
}
}, { root: null, rootMargin: '300px 0px' })
: null;
function avAttachLazy(img) {
if (!img) return;
if (avImgObserver) { try { avImgObserver.observe(img); } catch (e) {} }
else { avPaintSrc(img, img.dataset.src || ''); img.removeAttribute('data-src'); } // #1314 令牌交回池
}
function emptyHintMismatch(el, lib) { return !!el && el.hidden !== (lib.length > 0); }
function updateGridNow() {
if (!avGrid) return false;
const lib = getLib();
const current = store.get('cs-avatar-partner') || store.get('avatar-partner');
if (emptyHintMismatch(avEmpty, lib)) return false;
const cells = avGrid.querySelectorAll('.avlib-cell');
if (cells.length !== lib.length) return false;
for (let i = 0; i < lib.length; i++) {
const im = cells[i].querySelector('img');
if (!im || (im.dataset.src || im.getAttribute('src')) !== lib[i]) return false;
}
lib.forEach((src, idx) => { cells[idx].classList.toggle('avlib-now', src === current); });
return true;
}
function updateMeGridNow() {
if (!avMeGrid) return false;
const lib = getMeLib();
const current = store.get('cs-avatar-user') || store.get('avatar-user');
if (emptyHintMismatch(avMeEmpty, lib)) return false;
const cells = avMeGrid.querySelectorAll('.avlib-cell');
if (cells.length !== lib.length) return false;
for (let i = 0; i < lib.length; i++) {
const im = cells[i].querySelector('img');
if (!im || (im.dataset.src || im.getAttribute('src')) !== lib[i]) return false;
}
lib.forEach((src, idx) => { cells[idx].classList.toggle('avlib-now', src === current); });
return true;
}
function renderGridSmart() { if (!updateGridNow()) renderGrid(); }
function renderMeGridSmart() { if (!updateMeGridNow()) renderMeGrid(); }
function refreshAvGrids() {
if (!avPage || avPage.hidden) return;
renderGridSmart();
renderMeGridSmart();
renderNickGridSmart();
renderMeNickGridSmart();
}
function renderGrid() {
if (!avGrid) return;
const lib = getLib();
const current = store.get('cs-avatar-partner') || store.get('avatar-partner');
if (avImgObserver) avGrid.querySelectorAll('img[data-src]').forEach(im => { try { avImgObserver.unobserve(im); } catch (e) {} }); // v3.42.x
avGrid.innerHTML = '';
syncCounts(); // 计数归 syncCounts 管（同一排页签在头像/昵称两种大类下要显示各自条数）
if (avEmpty) avEmpty.hidden = lib.length > 0;
lib.forEach((src, idx) => {
const d = document.createElement('div');
d.className = 'avlib-cell' + (src === current ? ' avlib-now' : '');
const img = document.createElement('img');
img.dataset.src = src; // v3.42.x 懒加载：进入视口才解码
img.alt = '头像';
avAttachLazy(img);
const delBtn = document.createElement('button');
delBtn.className = 'avlib-del';
delBtn.textContent = '✕';
d.appendChild(img);
d.appendChild(delBtn);
img.addEventListener('click', () => {
switchAvatarFromLib(src);
});
delBtn.addEventListener('click', () => {
commitPool('avatar-lib', (lib) => {
const i = lib.indexOf(src);
if (i < 0) return null;
lib.splice(i, 1);
return lib;
}, () => { renderGrid(); syncVal(); });
});
avGrid.appendChild(d);
});
}
function renderMeGrid() {
if (!avMeGrid) return;
const lib = getMeLib();
const current = store.get('cs-avatar-user') || store.get('avatar-user');
if (avImgObserver) avMeGrid.querySelectorAll('img[data-src]').forEach(im => { try { avImgObserver.unobserve(im); } catch (e) {} }); // v3.42.x
avMeGrid.innerHTML = '';
syncCounts(); // 同上
if (avMeEmpty) avMeEmpty.hidden = lib.length > 0;
lib.forEach((src, idx) => {
const d = document.createElement('div');
d.className = 'avlib-cell' + (src === current ? ' avlib-now' : '');
const img = document.createElement('img');
img.dataset.src = src; // v3.42.x 懒加载：进入视口才解码
img.alt = '头像';
avAttachLazy(img);
const delBtn = document.createElement('button');
delBtn.className = 'avlib-del';
delBtn.textContent = '✕';
d.appendChild(img);
d.appendChild(delBtn);
img.addEventListener('click', () => {
switchMyAvatarFromLib(src);
});
delBtn.addEventListener('click', () => {
commitPool('avatar-me-lib', (lib) => {
const i = lib.indexOf(src);
if (i < 0) return null;
lib.splice(i, 1);
return lib;
}, () => { renderMeGrid(); });
});
avMeGrid.appendChild(d);
});
}
function updateNickGridNow() {
if (!avNickList) return false;
const lib = getNickLib();
const current = curPartnerNick();
if (emptyHintMismatch(avNickEmpty, lib)) return false; // 同 updateGridNow 的空态提示修复
const cells = avNickList.querySelectorAll('.avlib-name-cell');
if (cells.length !== lib.length) return false;
for (let i = 0; i < lib.length; i++) {
const tx = cells[i].querySelector('.avlib-name-txt');
if (!tx || tx.textContent !== lib[i]) return false;
}
lib.forEach((name, idx) => { cells[idx].classList.toggle('avlib-now', name === current); });
return true;
}
function updateMeNickGridNow() {
if (!avMeNickList) return false;
const lib = getMeNickLib();
const current = curMyNick();
if (emptyHintMismatch(avMeNickEmpty, lib)) return false; // 同上
const cells = avMeNickList.querySelectorAll('.avlib-name-cell');
if (cells.length !== lib.length) return false;
for (let i = 0; i < lib.length; i++) {
const tx = cells[i].querySelector('.avlib-name-txt');
if (!tx || tx.textContent !== lib[i]) return false;
}
lib.forEach((name, idx) => { cells[idx].classList.toggle('avlib-now', name === current); });
return true;
}
function renderNickGridSmart() { if (!updateNickGridNow()) renderNickGrid(); }
function renderMeNickGridSmart() { if (!updateMeNickGridNow()) renderMeNickGrid(); }
function buildNickCell(name, libFn, saveFn, rerender, onPick) {
const d = document.createElement('div');
d.className = 'avlib-name-cell';
const txt = document.createElement('span');
txt.className = 'avlib-name-txt';
txt.textContent = name;
txt.title = name;
const delBtn = document.createElement('button');
delBtn.className = 'avlib-name-del';
delBtn.textContent = '✕';
d.appendChild(txt);
d.appendChild(delBtn);
txt.addEventListener('click', () => onPick(name));
delBtn.addEventListener('click', () => {
const l = libFn();
const i = l.indexOf(name);
if (i < 0) return;
l.splice(i, 1);
saveFn(l);
rerender();
syncVal();
});
return d;
}
function renderNickGrid() {
if (!avNickList) return;
const lib = getNickLib();
const current = curPartnerNick();
avNickList.innerHTML = '';
syncCounts();
if (avNickEmpty) avNickEmpty.hidden = lib.length > 0;
lib.forEach(name => {
const d = buildNickCell(name, getNickLib, saveNickLib, renderNickGrid, switchNickFromLib);
if (name === current) d.classList.add('avlib-now');
avNickList.appendChild(d);
});
}
function renderMeNickGrid() {
if (!avMeNickList) return;
const lib = getMeNickLib();
const current = curMyNick();
avMeNickList.innerHTML = '';
syncCounts();
if (avMeNickEmpty) avMeNickEmpty.hidden = lib.length > 0;
lib.forEach(name => {
const d = buildNickCell(name, getMeNickLib, saveMeNickLib, renderMeNickGrid, switchMyNickFromLib);
if (name === current) d.classList.add('avlib-now');
avMeNickList.appendChild(d);
});
}
function openAvlib() {
if (!avPage) return;
try { restoreLib('avatar-lib'); restoreLib('avatar-me-lib'); restoreLib('nick-lib'); restoreLib('nick-me-lib'); } catch (e) {}
const pc = document.getElementById('poke-card');
if (pc) pc.hidden = true;
const ep = document.getElementById('emoji-panel');
if (ep) ep.hidden = true;
renderGridSmart();   // FIX #509：打开时不整格重建——库没变只同步高亮（旧路径每次打开都重建=图片闪）
renderMeGridSmart(); // FIX #509 同上
renderNickGridSmart();
renderMeNickGridSmart();
syncAvPane(); // 两个大类 + 四个 pane 的显隐/文案/计数一次性同步（内含 syncVal）
const myToken = ++avShowToken;
avShowWhenDecoded(function () { avPage.hidden = false; }, myToken);
}
let avShowToken = 0; // #692：头像互动半框「解码后再显示」世代令牌（关闭/重开作废，防空回调弹出）
const AV_DECODE_AWAIT_MAX = 24; // #716 首屏口径（#1011 起提到模块作用域：首屏判定函数也要用）
function avFirstScreen(grid) {
const out = [];
if (!grid) return out;
let imgs; try { imgs = grid.querySelectorAll('img'); } catch (e) { return out; }
if (!imgs || !imgs.length) return out;
let cr = null; try { cr = (avPage || grid).getBoundingClientRect(); } catch (e) {}
const byRect = !!(cr && cr.height > 4); // 没量到几何（非活动 pane 等）时退回前 N 张旧口径
for (let i = 0; i < imgs.length; i++) {
if (out.length >= AV_DECODE_AWAIT_MAX) break;
const im = imgs[i];
if (byRect) {
let r = null; try { r = im.getBoundingClientRect(); } catch (e) {}
if (r && r.top > cr.bottom + 80) break; // 半框下沿外的留给懒加载
if (!r || r.bottom < cr.top - 80) continue; // 已滚上去/非活动 pane（无几何）不占等待名额
out.push(im);
} else out.push(im);
}
return out;
}
function avKickFirstScreen(grid) {
const imgs = avFirstScreen(grid);
for (let i = 0; i < imgs.length; i++) {
const im = imgs[i];
let ds = ''; try { ds = (im.dataset && im.dataset.src) || ''; } catch (e) {}
if (ds && !im.getAttribute('src')) {
avPaintSrc(im, ds);
try { im.removeAttribute('data-src'); } catch (e) {}
try { if (avImgObserver) avImgObserver.unobserve(im); } catch (e) {}
}
}
return imgs;
}
function avImgReady(im) {
return new Promise(function (res) {
let done = false;
const okNow = function () { try { return !!(im.complete && im.naturalWidth > 0); } catch (e) { return false; } };
const srcNow = function () { try { return im.getAttribute('src') || ''; } catch (e) { return ''; } };
const off = function () { try { im.removeEventListener('load', settle); im.removeEventListener('error', settle); } catch (e) {} };
const settle = function () {
if (done) return;
if (okNow()) { done = true; off(); res(true); return; }
if (im.__moPaint) return; // #1314 池的回话还在飞（此刻 src 既没载荷也没令牌）：判「无源」会放行一个没图的格子
if (srcNow().indexOf('@@m:') !== 0) { done = true; off(); res(false); return; } // 真失败/无源：不挡显示
};
try { im.addEventListener('load', settle); im.addEventListener('error', settle); } catch (e) {}
settle();
setTimeout(function () { if (!done) { done = true; off(); res(okNow()); } }, 2400);
}).then(function () { try { return im.decode ? im.decode().catch(function () {}) : null; } catch (e) { return null; } });
}
function avShowWhenDecoded(show, token) {
let shown = false;
const fin = function () {
if (shown) return; shown = true;
if (token !== undefined && token !== avShowToken) return; // #692 已关闭/已重开：本次显示作废
try { show(); } catch (e) {}
};
if (!window.Promise) { fin(); return; }
const grids = [avGrid, avMeGrid];
const jobs = [];
for (let g = 0; g < grids.length; g++) {
const grid = grids[g];
if (!grid) continue;
const first = avKickFirstScreen(grid); // #1011：先把首屏载荷补进 src（不等 IO 回调）
for (let i = 0; i < first.length; i++) jobs.push(avImgReady(first[i]));
const imgs = grid.querySelectorAll('img[src]');
for (let i = 0; i < imgs.length; i++) {
if (first.indexOf(imgs[i]) >= 0) continue;
try { if (imgs[i].decode) imgs[i].decode().catch(function () {}); } catch (e) {} // #716：首屏外只预热不等待
}
}
if (!jobs.length) { fin(); return; }
Promise.all(jobs).then(fin, fin);
setTimeout(fin, 2500); // #716：1s→2.5s——首屏解码慢的机型半途放行＝可见「闪烁重载」；上限仍在防挂死
}
document.addEventListener('contact-switched', function () {
try { restoreLib('avatar-lib'); restoreLib('avatar-me-lib'); restoreLib('nick-lib'); restoreLib('nick-me-lib'); } catch (e) {}
});
function closeAvlib() {
avShowToken++; // #692：作废未兑现的「解码后显示」
if (avPage) avPage.hidden = true;
}
window.openAvlib = openAvlib;
window.mochiPrewarmAvlib = function () {
if (!avPage || !avPage.hidden) return;
if (typeof document !== 'undefined') {
const cp = document.getElementById('page-chat');
if (cp && cp.hidden) return;
}
try { renderGridSmart(); renderMeGridSmart(); renderNickGridSmart(); renderMeNickGridSmart(); } catch (e) {}
const grids = [avGrid, avMeGrid];
for (let g = 0; g < grids.length; g++) {
const grid = grids[g];
if (!grid) continue;
const imgs = grid.querySelectorAll('img');
let n = 0;
for (let i = 0; i < imgs.length && n < 24; i++) {
const im = imgs[i];
if (im.dataset && im.dataset.src && !im.getAttribute('src')) {
avPaintSrc(im, im.dataset.src, function (ok) { if (ok) { try { if (im.decode) im.decode().catch(function () {}); } catch (eD) {} } }); // #1314 令牌交回池；解码发起挪到载荷真落地那一刻
im.removeAttribute('data-src');
n++;
}
if (im.getAttribute('src')) { try { if (im.decode) im.decode().catch(function () {}); } catch (e) {} } // #1314 只在「这一格此刻真有源」时解码；在飞的留给池的回话
}
}
};
window.closeAvlib = closeAvlib;
const avClose = document.getElementById('avlib-close');
if (avClose) avClose.addEventListener('click', closeAvlib);
if (window.mochiSheetOutsideClose) window.mochiSheetOutsideClose(document.getElementById('avlib-card'), closeAvlib);
if (avTabA) avTabA.addEventListener('click', () => switchAvTab(false));
if (avTabB) avTabB.addEventListener('click', () => switchAvTab(true));
if (avKindAvatar) avKindAvatar.addEventListener('click', () => switchAvKind(false));
if (avKindName) avKindName.addEventListener('click', () => switchAvKind(true));
const moreAvatar = document.getElementById('more-avatar');
if (moreAvatar) {
moreAvatar.addEventListener('click', (e) => {
e.stopPropagation();
const morePanel = document.getElementById('chat-more-panel');
if (morePanel) morePanel.hidden = true;
openAvlib();
});
}
if (avEnabled) {
avEnabled.addEventListener('change', () => {
store.set('avatar-lib-enabled', avEnabled.checked ? '1' : '0');
syncVal();
});
}
if (avMeEnabled) {
avMeEnabled.addEventListener('change', () => {
store.set('avatar-me-lib-enabled', avMeEnabled.checked ? '1' : '0');
syncVal();
});
}
if (avNickEnabled) {
avNickEnabled.addEventListener('change', () => {
store.set('nick-lib-enabled', avNickEnabled.checked ? '1' : '0');
syncVal();
});
}
if (avMeNickEnabled) {
avMeNickEnabled.addEventListener('change', () => {
store.set('nick-me-lib-enabled', avMeNickEnabled.checked ? '1' : '0');
syncVal();
});
}
function bindPoolUpload(btn, key, rerender) {
if (!btn || !key) return;
const input = document.createElement('input');
input.type = 'file'; input.accept = 'image/*'; input.multiple = true;
input.id = (btn.id || 'avlib') + '-file-pick'; // FIX 2026-09-18 #717：常驻池选择器身份（诊断/测试句柄，按按钮唯一）
input.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:1;margin:0;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;'; // FIX 2026-09-18 #738：sr-only clip 写法（原 offscreen+opacity:0），原生 label 兜底见下
document.body.appendChild(input);
input.onchange = () => {
const files = Array.prototype.slice.call(input.files || []);
input.value = '';
if (!files.length) return;
const added = [];
let done = 0, okCount = 0, failCount = 0;
if (!window.mochiImgIngest) { toast('图片处理组件没加载上（缓存过旧或离线），请重新打开页面再试'); return; }
files.forEach(f => {
let settled = false;
const settle = (okFlag) => {
if (settled) return; settled = true;
done++;
if (okFlag) okCount++; else failCount++;
if (done === files.length) finish();
};
window.mochiImgIngest(f, { maxSide: 256, quality: 0.85, tag: 'avlib-pool' }).then((r) => {
if (!r || r.st !== 'ok' || !r.data) { settle(false); return; }
added.push(r.data);
settle(true);
});
});
function finish() {
commitPool(key, (lib) => lib.concat(added), (out) => {
rerender();
if (!out) return; // 闸门拦下＝库里那份没动，提示已由 commitPool 给过，这里不再报「成功」
if (okCount > 0 && failCount === 0) {
toast('成功添加 ' + okCount + ' 张头像');
} else if (okCount > 0 && failCount > 0) {
toast('添加成功 ' + okCount + ' 张，失败 ' + failCount + ' 张');
} else {
toast('添加失败，请选择有效的图片文件');
}
});
}
};
if (window.mochiFilePickLabel) window.mochiFilePickLabel(btn, input);
if (window.mochiFilePickSurface) {
window.mochiFilePickSurface(btn, { id: input.id + '-tap', accept: 'image/*', multiple: true, owner: input });
}
btn.addEventListener('click', (e) => {
var _fb = () => { window.mochiFilePickFire(input, { onFail: () => toast('无法打开相册，请重试') }); };
if (window.mochiFilePickGuard) window.mochiFilePickGuard(input, _fb);
else _fb();
});
}
bindPoolUpload(avUpload, 'avatar-lib', () => { renderGrid(); syncVal(); });
bindPoolUpload(avMeUpload, 'avatar-me-lib', () => { renderMeGrid(); syncVal(); });
function bindNickAdd(btn, listFn, saveFn, rerender) {
if (!btn) return;
btn.addEventListener('click', () => {
if (!window.openModal) return;
window.openModal('添加昵称', '', (v) => {
const raw = String(v || '').split(/\r\n|\r|\n|\u2028|\u2029|\u0085/);
const lines = raw.map(cleanNick).filter(Boolean);
const blank = raw.length - lines.length;
if (!lines.length) { toast('没有可添加的昵称（都是空行或只有不可见字符）'); return; }
const list = listFn();
let dup = 0;
lines.forEach(n => { if (list.indexOf(n) >= 0) { dup++; return; } list.push(n); });
const added = lines.length - dup;
if (!added) { toast(dup > 1 ? '这 ' + dup + ' 个昵称都已经在池子里了' : '这个昵称已经在池子里了'); return; }
if (saveFn(list) === false) return; // #1521：闸拦下＝这一发没落笔，不重绘也不报「已添加」
rerender();
const tail = (dup ? '，' + dup + ' 个已存在' : '') + (blank ? '，跳过 ' + blank + ' 个空行' : '');
if (dup || blank) toast('已添加 ' + added + ' 个昵称' + tail);
else toast(added > 1 ? '已添加 ' + added + ' 个昵称' : '已添加昵称「' + lines[0] + '」');
}, {
textarea: true, textareaRows: 6,
textareaPlaceholder: '一行一个昵称，可一次粘贴多个（每个最多 30 字）',
staticText: '一行一个，空行会自动跳过；池子里已有的不会重复添加。'
});
});
}
bindNickAdd(avNickAdd, getNickLib, saveNickLib, renderNickGrid);
bindNickAdd(avMeNickAdd, getMeNickLib, saveMeNickLib, renderMeNickGrid);
function bindPoolClear(btn, saveFn, rerender, title, okText) {
if (!btn) return;
btn.addEventListener('click', () => {
if (window.openModal) {
window.openModal(title, '', () => {
saveFn([]);
rerender();
toast(okText);
}, { noInput: true });
}
});
}
bindPoolClear(avClear, saveLib, () => { renderGrid(); syncVal(); }, '清空头像池？', '已清空头像池');
bindPoolClear(avMeClear, saveMeLib, () => { renderMeGrid(); syncVal(); }, '清空我的头像池？', '已清空我的头像池');
bindPoolClear(avNickClear, saveNickLib, () => { renderNickGrid(); syncVal(); }, '清空昵称池？', '已清空昵称池');
bindPoolClear(avMeNickClear, saveMeNickLib, () => { renderMeNickGrid(); syncVal(); }, '清空我的昵称池？', '已清空我的昵称池');
let avApplyGen = 0; // #1314 屏外气泡头像分片补写的轮次号（见下面写入面那段注释）
function applyAvatarImg(data, out, chatOnly) {
if (data) {
try {
const _warm = new Image();
_warm.decoding = 'async';
const warmDecode = function () { try { if (_warm.decode) { const _p = _warm.decode(); if (_p && _p.catch) _p.catch(function () {}); } } catch (eW) {} };
avPaintSrc(_warm, data, warmDecode);
} catch (e) {}
}
const chatAv = document.getElementById(out ? 'chat-user-av' : 'chat-partner-av');
const deskRing = chatOnly ? null : document.querySelector(out ? '#avatar-user .ring' : '#avatar-partner .ring');
const applyTo = (el) => {
if (!el) return;
const want = data || '';
if (el.__avApplied === want) return;
el.__avApplied = want;
if (data) {
const cur = el.querySelector('img');
if (cur) { avPaintSrc(cur, data); cur.alt = ''; } // #1314 令牌交回池，不上屏（内联值＝逐字同旧的一次赋值）
else {
const img = document.createElement('img');
avPaintSrc(img, data);
img.alt = '';
el.innerHTML = '';
el.appendChild(img);
}
} else {
el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#999999" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.5-6 8-6s8 2 8 6"/></svg>';
}
};
applyTo(chatAv);
applyTo(deskRing);
const avNodes = document.querySelectorAll((out ? '.msg-out' : '.msg-in') + ' .msg-av');
const vh = window.innerHeight || 0;
const avTail = [];
for (let i = 0; i < avNodes.length; i++) {
const av = avNodes[i];
if (!vh) { applyTo(av); continue; }
let r = null; try { r = av.getBoundingClientRect(); } catch (e) {}
if (!r || (r.bottom > -80 && r.top < vh + 80)) applyTo(av);
else avTail.push(av);
}
if (!avTail.length) return;
if (!window.requestAnimationFrame) { for (let k = 0; k < avTail.length; k++) applyTo(avTail[k]); return; }
const avGen = ++avApplyGen; // 期间又换了一次头像：旧那一轮的剩余分片作废（#169/#228 同族），新那一轮自己会枚举到全部节点
const avStep = function () {
if (avGen !== avApplyGen) return;
const chunk = avTail.splice(0, 24);
for (let k = 0; k < chunk.length; k++) applyTo(chunk[k]);
if (avTail.length) { try { window.requestAnimationFrame(avStep); } catch (e) { for (let k = 0; k < avTail.length; k++) applyTo(avTail[k]); avTail.length = 0; } }
};
try { window.requestAnimationFrame(avStep); } catch (e) { for (let k = 0; k < avTail.length; k++) applyTo(avTail[k]); }
}
function chatSystem(text, img, keep) {
if (window.chatAddSystem) window.chatAddSystem(text, { img: img, nickKeep: !!keep });
if (window.addAvatarRecord) {
window.addAvatarRecord(img, text);
} else {
setTimeout(function () {
try { if (window.addAvatarRecord) window.addAvatarRecord(img, text); } catch (e) {}
}, 600);
}
}
function replyInvite(accepted, img) {
const name = cPartnerName();
const myName = cUserName();
const text = accepted
? name + ' 同意了' + myName + '的换头像邀请'
: name + ' 拒绝了' + myName + '的换头像邀请';
chatSystem(text, img);
toast(text);
}
function switchAvatarFromLib(data) {
const lib = getLib();
if (!data || lib.indexOf(data) === -1) return;
const before = store.get('cs-avatar-partner');
const nextHours = String(1 + Math.random() * 7);
const inviteHit = Math.random() * 100 < INVITE_PROB;
const agreeHit = Math.random() * 100 < AGREE_PROB;
normalizeAvSize(data, function (fit) {
store.set('cs-avatar-partner', fit);
applyAvatarImg(fit, false, true);
noteApplied('partner', fit);
store.set('avatar-lib-last', String(Date.now()));
store.set('avatar-lib-next', nextHours);
store.set('avatar-lib-cur-hash', strHash(data));
updateGridNow(); // FIX #508：库没变只换高亮，不整格重建（重渲=图片全部重新解码闪烁）
if (inviteHit) {
if (agreeHit) {
replyInvite(true, fit); // 同意：头像保持新换的，消息带新头像图
} else {
if (before) { store.set('cs-avatar-partner', before); store.set('avatar-lib-cur-hash', strHash(before)); }
else { store.remove('cs-avatar-partner'); store.remove('avatar-lib-cur-hash'); }
applyAvatarImg(before || null, false, true);
updateGridNow(); // FIX #508 同上
noteApplied('partner', before || '');
replyInvite(false, fit);
}
} else {
toast('头像已切换');
const name = cPartnerName();
const myName = cUserName();
chatSystem(myName + ' 更换了 ' + name + ' 的头像', fit);
}
});
}
function switchMyAvatarFromLib(data) {
const lib = getMeLib();
if (!data || lib.indexOf(data) === -1) return;
normalizeAvSize(data, function (fit) {
store.set('cs-avatar-user', fit);
applyAvatarImg(fit, true, true);
store.set('avatar-me-lib-cur-hash', strHash(data));
updateMeGridNow(); // FIX #508：库没变只换高亮，不整格重建
noteApplied('user', fit);
toast('头像已更换');
const myName = cUserName();
chatSystem(myName + ' 更换了头像', fit);
});
}
function replyMeInvite(accepted, data) {
const name = cPartnerName();
const myName = cUserName();
const text = accepted
? myName + ' 同意了' + name + '的换头像邀请'
: myName + ' 拒绝了' + name + '的换头像邀请';
chatSystem(text, accepted ? data : null);
toast(text);
}
function showMeAvatarInvite(data) {
const name = cPartnerName();
window.openModal(name + ' 的换头像邀请', '', (v) => {
if (v === '1') {
normalizeAvSize(data, function (fit) {
store.set('cs-avatar-user', fit);
applyAvatarImg(fit, true, true);
store.set('avatar-me-lib-cur-hash', strHash(data));
updateMeGridNow(); // FIX #508 同上
noteApplied('user', fit);
replyMeInvite(true, fit);
});
} else {
replyMeInvite(false, null);
}
}, {
noInput: true,
lock: true,
pills: [{ label: '同意', value: '1' }, { label: '拒绝', value: '0' }],
pill: '1',
staticText: name + ' 邀请你换上这张头像'
});
const se = document.getElementById('modal-static');
if (se) {
const img = document.createElement('img');
img.src = data;
img.alt = '';
img.style.cssText = 'width:96px;height:96px;border-radius:50%;object-fit:cover;display:block;margin:10px auto;';
se.appendChild(img);
}
}
function avClaimCycle(key, now) {
try {
const p = window.activePrefix ? window.activePrefix() : uid;
const raw = localStorage.getItem(p + ':' + key);
return raw === null || raw === String(now);
} catch (e) { return true; }
}
function getMeAvatarLast() { const v = parseInt(store.get('avatar-me-lib-last'), 10); return isNaN(v) ? 0 : v; }
function getMeAvatarNext() { const v = parseFloat(store.get('avatar-me-lib-next')); return isNaN(v) ? 0 : v; }
function checkMeAvatarRefresh() {
try {
if (!getMeEnabled()) return;
if (avNightQuiet()) return;
const now = Date.now();
let last = getMeAvatarLast();
let next = getMeAvatarNext();
if (last > now || last < 0 || isNaN(last)) { last = 0; next = 0; }
if ((now - last) / 36e5 < next) return;
const lib = getMeLib();
if (!lib.length) return;
const idx = Math.floor(Math.random() * lib.length);
const data = lib[idx];
if (!data) return;
if (data === (store.get('cs-avatar-user') || store.get('avatar-user'))) return;
const curMeHash = store.get('avatar-me-lib-cur-hash');
if (curMeHash && strHash(data) === curMeHash) return;
const invite = Math.random() * 100 < INVITE_PROB;
if (invite) {
const mask = document.getElementById('modal-mask');
if (mask && !mask.hidden) return;
}
store.set('avatar-me-lib-last', String(now));
store.set('avatar-me-lib-next', String(1 + Math.random() * 7));
if (!avClaimCycle('avatar-me-lib-last', now)) return;
if (invite) {
showMeAvatarInvite(data);
if (document.visibilityState === 'hidden' && window.bgNotifyCheck) {
const iname = store.get('lbl-partner') || 'TA';
window.bgNotifyCheck(iname + ' 想给你换头像', Date.now(), { name: iname, img: data, kind: 'invite' });
}
} else {
const trigHash = strHash(data);
store.set('avatar-me-lib-cur-hash', trigHash);
normalizeAvSize(data, function (fit) {
store.set('cs-avatar-user', fit);
applyAvatarImg(fit, true, true);
updateMeGridNow(); // FIX #508 同上
noteApplied('user', fit);
const name = cPartnerName();
const text = name + ' 更换了你的头像';
chatSystem(text, fit);
toast(text);
});
}
} catch (e) {}
}
function getAvatarLast() { const v = parseInt(store.get('avatar-lib-last'), 10); return isNaN(v) ? 0 : v; }
function getAvatarNext() { const v = parseFloat(store.get('avatar-lib-next')); return isNaN(v) ? 0 : v; }
function checkAvatarLibRefresh() {
try {
if (!getEnabled()) return;
if (avNightQuiet()) return;
const now = Date.now();
let last = getAvatarLast();
let next = getAvatarNext();
if (last > now || last < 0 || isNaN(last)) { last = 0; next = 0; }
if ((now - last) / 36e5 < next) return;
const lib = getLib();
if (!lib.length) return;
const idx = Math.floor(Math.random() * lib.length);
const data = lib[idx];
if (!data) return;
if (data === (store.get('cs-avatar-partner') || store.get('avatar-partner'))) return;
const curHash = store.get('avatar-lib-cur-hash');
if (curHash && strHash(data) === curHash) return;
store.set('avatar-lib-last', String(now));
store.set('avatar-lib-next', String(1 + Math.random() * 7));
if (!avClaimCycle('avatar-lib-last', now)) return;
const trigHash = strHash(data);
store.set('avatar-lib-cur-hash', trigHash);
normalizeAvSize(data, function (fit) {
store.set('cs-avatar-partner', fit);
applyAvatarImg(fit, false, true);
updateGridNow(); // FIX #508：定时随机换同样只换高亮（半框开着时不再整格闪烁）
noteApplied('partner', fit);
chatSystem(cPartnerName() + ' 更换了头像', fit);
try {
if (window.bgNotifyCheck) {
window.bgNotifyCheck((store.get('lbl-partner') || 'TA') + ' 更换了头像', Date.now(), { name: store.get('lbl-partner') || 'TA', av: fit, kind: 'other' });
}
} catch (e) {}
});
} catch (e) {}
}
try { setInterval(checkAvatarLibRefresh, 60000); } catch (e) {}
checkAvatarLibRefresh();
try { setInterval(checkMeAvatarRefresh, 60000); } catch (e) {}
checkMeAvatarRefresh();
function applyPartnerNick(name) {
const oldEff = window.chatPartnerName ? window.chatPartnerName() : (store.get('cs-lbl-partner') || 'TA');
if (name) store.set('cs-lbl-partner', name); else store.remove('cs-lbl-partner');
const newEff = window.chatPartnerName ? window.chatPartnerName() : (store.get('cs-lbl-partner') || 'TA');
if (oldEff !== newEff) {
try { if (window.chatSysNickChanged) window.chatSysNickChanged(oldEff); } catch (e) {}
}
try { if (window.renderChatHeader) window.renderChatHeader(); } catch (e) {}
syncVal();
}
function applyMyNick(name) {
const oldEff = store.get('cs-lbl-user') || '我';
if (name) store.set('cs-lbl-user', name); else store.remove('cs-lbl-user');
const newEff = store.get('cs-lbl-user') || '我';
if (oldEff !== newEff) {
try { if (window.chatSysNickChanged) window.chatSysNickChanged(oldEff, 'me'); } catch (e) {}
}
try { if (window.renderChatHeader) window.renderChatHeader(); } catch (e) {}
syncVal();
}
function nickMsgPartner(to) { return 'TA 把聊天昵称换成了「' + to + '」'; }
function nickMsgMeSet(to) { return '我把 TA 的聊天昵称换成了「' + to + '」'; }
function nickMsgMeSelf(to) { return '我把自己的聊天昵称换成了「' + to + '」'; }
function nickMsgTaSetMine(to) { return 'TA 把我的聊天昵称换成了「' + to + '」'; }
function replyNickInvite(accepted, name) {
const to = String(name || store.get('cs-lbl-partner') || '');
const text = accepted
? (to ? 'TA 同意了我的换昵称邀请，昵称换成了「' + to + '」' : 'TA 同意了我的换昵称邀请')
: 'TA 拒绝了我的换昵称邀请，昵称保持不变';
chatSystem(text, null, true);
toast(text);
}
function replyMeNickInvite(accepted, name) {
const to = String(name || store.get('cs-lbl-user') || '');
const text = accepted
? (to ? '我同意了 TA 的换昵称邀请，我的昵称换成了「' + to + '」' : '我同意了 TA 的换昵称邀请')
: '我拒绝了 TA 的换昵称邀请，昵称保持不变';
chatSystem(text, null, true);
}
function switchNickFromLib(name) {
const lib = getNickLib();
if (!name || lib.indexOf(name) === -1) return;
const before = store.get('cs-lbl-partner');
const nextHours = String(1 + Math.random() * 7);
const inviteHit = Math.random() * 100 < INVITE_PROB;
const agreeHit = Math.random() * 100 < AGREE_PROB;
store.set('nick-lib-last', String(Date.now()));
store.set('nick-lib-next', nextHours);
if (inviteHit && !agreeHit) {
store.set('nick-lib-cur-hash', strHash(before || ''));
updateNickGridNow();
replyNickInvite(false);
return;
}
applyPartnerNick(name);
store.set('nick-lib-cur-hash', strHash(name));
updateNickGridNow();
if (inviteHit) replyNickInvite(true, name);
else { toast('昵称已切换'); chatSystem(nickMsgMeSet(name), null, true); }
}
function switchMyNickFromLib(name) {
const lib = getMeNickLib();
if (!name || lib.indexOf(name) === -1) return;
applyMyNick(name);
store.set('nick-me-lib-cur-hash', strHash(name));
updateMeNickGridNow();
toast('昵称已更换');
chatSystem(nickMsgMeSelf(name), null, true);
}
function showMeNickInvite(name) {
if (!window.openModal) return;
name = cleanNick(name);
if (!name) return;
const ta = cPartnerName();
window.openModal(ta + ' 的换昵称邀请', '', (v) => {
if (v === '1') {
applyMyNick(name);
store.set('nick-me-lib-cur-hash', strHash(name));
updateMeNickGridNow();
replyMeNickInvite(true, name);
} else {
replyMeNickInvite(false);
}
}, {
noInput: true,
lock: true,
pills: [{ label: '同意', value: '1' }, { label: '拒绝', value: '0' }],
pill: '1',
staticText: ta + ' 邀请你换上这个昵称'
});
const se = document.getElementById('modal-static');
if (se) {
const p = document.createElement('div');
p.textContent = name;
p.style.cssText = 'font-size:20px;font-weight:700;text-align:center;margin:10px 0 2px;word-break:break-all;';
se.appendChild(p);
}
}
function getMeNickLast() { const v = parseInt(store.get('nick-me-lib-last'), 10); return isNaN(v) ? 0 : v; }
function getMeNickNext() { const v = parseFloat(store.get('nick-me-lib-next')); return isNaN(v) ? 0 : v; }
function checkMeNickRefresh() {
try {
if (!getMeNickEnabled()) return;
if (avNightQuiet()) return;
const now = Date.now();
let last = getMeNickLast();
let next = getMeNickNext();
if (last > now || last < 0 || isNaN(last)) { last = 0; next = 0; }
if ((now - last) / 36e5 < next) return;
const lib = getMeNickLib();
if (!lib.length) return;
const name = lib[Math.floor(Math.random() * lib.length)];
if (!name) return;
if (name === curMyNick()) return;
const curHash = store.get('nick-me-lib-cur-hash');
if (curHash && strHash(name) === curHash) return;
const invite = Math.random() * 100 < INVITE_PROB;
if (invite) {
const mask = document.getElementById('modal-mask');
if (mask && !mask.hidden) return;
}
store.set('nick-me-lib-last', String(now));
store.set('nick-me-lib-next', String(1 + Math.random() * 7));
if (!avClaimCycle('nick-me-lib-last', now)) return; // FIX #882：同头像池口径，双开上下文只留先认领的一方
if (invite) {
showMeNickInvite(name);
if (document.visibilityState === 'hidden' && window.bgNotifyCheck) {
const iname = store.get('lbl-partner') || 'TA';
window.bgNotifyCheck(iname + ' 想给你换昵称', Date.now(), { name: iname, kind: 'invite' });
}
} else {
applyMyNick(name);
store.set('nick-me-lib-cur-hash', strHash(name));
updateMeNickGridNow();
const text = nickMsgTaSetMine(name);
chatSystem(text, null, true);
toast(text);
}
} catch (e) {}
}
function getNickLast() { const v = parseInt(store.get('nick-lib-last'), 10); return isNaN(v) ? 0 : v; }
function getNickNext() { const v = parseFloat(store.get('nick-lib-next')); return isNaN(v) ? 0 : v; }
function checkNickLibRefresh() {
try {
if (!getNickEnabled()) return;
if (avNightQuiet()) return;
const now = Date.now();
let last = getNickLast();
let next = getNickNext();
if (last > now || last < 0 || isNaN(last)) { last = 0; next = 0; }
if ((now - last) / 36e5 < next) return;
const lib = getNickLib();
if (!lib.length) return;
const name = lib[Math.floor(Math.random() * lib.length)];
if (!name) return;
if (name === curPartnerNick()) return;
const curHash = store.get('nick-lib-cur-hash');
if (curHash && strHash(name) === curHash) return;
store.set('nick-lib-last', String(now));
store.set('nick-lib-next', String(1 + Math.random() * 7));
if (!avClaimCycle('nick-lib-last', now)) return; // FIX #882：同头像池口径，双开上下文只留先认领的一方
applyPartnerNick(name);
store.set('nick-lib-cur-hash', strHash(name));
updateNickGridNow();
const text = nickMsgPartner(name);
chatSystem(text, null, true);
try {
if (window.bgNotifyCheck) window.bgNotifyCheck(text, Date.now(), { name: cPartnerName(), kind: 'other' });
} catch (e) {}
} catch (e) {}
}
try { setInterval(checkNickLibRefresh, 60000); } catch (e) {}
checkNickLibRefresh();
try { setInterval(checkMeNickRefresh, 60000); } catch (e) {}
checkMeNickRefresh();
syncAvPane();
function restoreLib(key) {
if (!window.idbGet) return;
const myPrefix = window.activePrefix();
let retry = 0;
function tryOnce() {
window.idbGet(myPrefix + ':' + key).then(v => {
if (window.activePrefix() !== myPrefix) return; // 已切桌面，作废
if (!v || typeof v !== 'string' || v.length <= 2) {
if (retry < 3) { retry++; setTimeout(tryOnce, 800 * retry); }
return;
}
try {
const idbArr = JSON.parse(v);
let localArr = null;
try { localArr = JSON.parse(store.get(key) || 'null'); } catch (e) {}
const localLen = Array.isArray(localArr) ? localArr.length : -1;
if (localLen < 0 || (Array.isArray(idbArr) && idbArr.length > localLen)) {
store.set(key, v);
refreshAvGrids(); // FIX #509：回填后用「库没变不重建」口径刷新，避免整格重建再闪一次
}
} catch (e) { store.set(key, v); refreshAvGrids(); }
});
}
tryOnce();
}
try { restoreLib('avatar-lib'); } catch (e) {}
try { restoreLib('avatar-me-lib'); } catch (e) {}
try { restoreLib('nick-lib'); } catch (e) {}
try { restoreLib('nick-me-lib'); } catch (e) {}
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("avatar-lib.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("avatar-lib.js"); try { console.error("[JS] avatar-lib.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[avatar-lib.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/ta-ask.js ===== */
(function () { try {
(function () {
const uid = window.activePrefix();
const store = window.activeStore();
const KEY = 'ta-ask';
function grpToast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2000);
}
function escG(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function askTypeBadge(q) {
const n = q && Array.isArray(q.options) ? q.options.length : 0;
if (q && q.type === 'single') return ' <span class="tc-known">单选·' + n + '选项</span>';
if (q && q.type === 'multi') return ' <span class="tc-known">多选' + (q.multiMax >= 2 ? '·限' + q.multiMax : '') + '·' + n + '选项</span>';
return '';
}
function taReplyShow(s) {
const t = (window.askCardReplyClean ? window.askCardReplyClean(s) : String(s == null ? '' : s));
return escG(window.taFit ? window.taFit(t) : t);
}
function interactPoolInlineHtml(poolName) {
const arr = window.getInteractPool ? window.getInteractPool(poolName, []) : [];
if (!arr.length) return '';
return '<div class="tc-qopts">TA 回应：<span class="tc-known">系统</span> ' + arr.map(escG).join(' / ') + '</div>';
}
function pgCatOff(ns, cat) { return !!(window.presetGroup && window.presetGroup.isOff(ns, cat || 'daily')); }
function presetCatOpen(ns, q) { return !(q && q.isPreset === true && pgCatOff(ns, q.cat)); }
window.cardGroups = {
genId: function () { return 'g' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); },
toast: grpToast,
esc: escG,
dup: function (groups, name, ignoreId) { return groups.some(function (g) { return g.name === name && g.id !== ignoreId; }); },
addFlow: function (groups, cb) {
if (!window.openModal) { cb(null); return; }
window.openModal('新建分组', '', function (v) {
const name = String(v || '').trim();
if (!name) { cb(null); return; }
if (window.cardGroups.dup(groups, name)) { grpToast('分组「' + name + '」已存在'); cb(null); return; }
const g = { id: window.cardGroups.genId(), name: name };
groups.push(g);
cb(g);
});
},
renameFlow: function (g, groups, cb) {
if (!window.openModal) { cb(null); return; }
window.openModal('重命名分组', g.name, function (v) {
const name = String(v || '').trim();
if (!name) { cb(null); return; }
if (window.cardGroups.dup(groups, name, g.id)) { grpToast('分组「' + name + '」已存在'); cb(null); return; }
cb(name);
});
},
removeFlow: function (name, cb) {
if (!window.openModal) { cb(true); return; }
window.openModal('删除分组', '', function () { cb(true); }, { noInput: true, staticText: '删除分组「' + name + '」？组内字卡不会丢失，会回到「未分组」。' });
},
catOptsHtml: function (catList, groups, cur) {
let h = '';
catList.forEach(function (c) {
h += '<option value="' + c[0] + '"' + (cur === c[0] ? ' selected' : '') + '>' + escG(c[1]) + '</option>';
});
if (groups.length) {
h += '<optgroup label="我的分组">';
groups.forEach(function (g) { h += '<option value="grp:' + g.id + '"' + (cur === 'grp:' + g.id ? ' selected' : '') + '>' + escG(g.name) + '</option>'; });
h += '</optgroup>';
}
h += '<option value="__newgrp">＋ 新建分组…</option>';
return h;
},
grpOnlyOptsHtml: function (groups, cur) {
let h = '<option value="">未分组</option>';
groups.forEach(function (g) { h += '<option value="grp:' + g.id + '"' + (cur === 'grp:' + g.id ? ' selected' : '') + '>' + escG(g.name) + '</option>'; });
h += '<option value="__newgrp">＋ 新建分组…</option>';
return h;
},
parseCatVal: function (v) {
if (typeof v === 'string' && v.indexOf('grp:') === 0) return { cat: null, grp: v.slice(4) };
if (v === '__newgrp') return null;
return { cat: v || 'daily', grp: null };
},
bindNewGrp: function (sel, groups, onChanged) {
try { if (window.cardGroups) window.cardGroups.attachCustom(sel); } catch (e) {}
sel.__grpGroups = groups;
sel.__grpOnChanged = onChanged;
if (sel.__grpBound) return;
sel.__grpBound = true;
sel.addEventListener('change', function () {
if (sel.value !== '__newgrp') return;
window.cardGroups.addFlow(sel.__grpGroups || [], function (g) {
const first = sel.querySelector('option');
if (!g) { if (first) sel.value = first.value; return; }
if (sel.__grpOnChanged) sel.__grpOnChanged(g);
const opt = document.createElement('option');
opt.value = 'grp:' + g.id;
opt.textContent = g.name;
const nopt = sel.querySelector('option[value="__newgrp"]');
sel.insertBefore(opt, nopt);
sel.value = 'grp:' + g.id;
grpToast('已新建分组「' + g.name + '」');
});
});
},
attachCustom: function (sel) {
if (!sel || sel.nodeType !== 1 || sel.tagName !== 'SELECT' || sel.__mochiCsWrap) return;
sel.__mochiCsWrap = true;
const w = sel.offsetWidth || 0;
const wrap = document.createElement('span');
wrap.className = 'mochi-custom-select';
wrap.style.minWidth = (w || 96) + 'px';
wrap.style.width = w ? w + 'px' : 'auto';
const trig = document.createElement('button');
trig.type = 'button';
trig.className = 'mochi-custom-select-trig';
const label = document.createElement('span');
label.className = 'mochi-custom-select-label';
const caret = document.createElement('span');
caret.className = 'mochi-custom-select-caret';
caret.textContent = '▾';
trig.appendChild(label);
trig.appendChild(caret);
const list = document.createElement('div');
list.className = 'mochi-custom-select-list';
wrap.appendChild(trig);
wrap.appendChild(list);
sel.classList.add('mochi-custom-select-native'); // display:none 隐藏原生，value/change 仍可读写
sel.parentNode.insertBefore(wrap, sel);
let open = false;
let closeFns = [];
function setLabel() {
const cur = String(sel.value);
const opts = sel.querySelectorAll('option');
for (let i = 0; i < opts.length; i++) {
if (String(opts[i].value) === cur) { label.textContent = opts[i].textContent; return; }
}
const first = sel.querySelector('option');
label.textContent = first ? first.textContent : '请选择';
}
function closeAll() {
open = false;
wrap.classList.remove('open');
if (list.parentNode === document.body) {
try { list.style.display = 'none'; document.body.removeChild(list); } catch (err) {}
} else {
list.style.display = 'none';
}
closeFns.forEach(function (fn) { if (fn) fn(); });
closeFns = [];
}
function openList() {
const rect = trig.getBoundingClientRect();
const vw = window.innerWidth || document.documentElement.clientWidth;
const vh = window.innerHeight || document.documentElement.clientHeight;
const panelW = Math.max(rect.width, 120);
const availBelow = vh - rect.bottom - 8;
const dropH = Math.max(120, Math.min(34 * vh / 100, availBelow));
list.style.width = panelW + 'px';
list.style.maxHeight = (availBelow < 120 ? Math.max(120, vh - 16) : dropH) + 'px';
list.style.position = 'fixed';
list.style.zIndex = 9999;
let top = rect.bottom + 4;
if (top + dropH > vh - 8) top = Math.max(8, rect.top - 4 - Math.min(dropH, vh - 16));
top = Math.max(8, Math.min(top, vh - 8 - Math.min(parseInt(list.style.maxHeight, 10) || dropH, vh - 16)));
const left = Math.min(Math.max(4, rect.left), Math.max(4, vw - panelW - 4));
list.style.left = left + 'px';
list.style.top = top + 'px';
document.body.appendChild(list);
list.style.display = 'block';
open = true;
wrap.classList.add('open');
rebuild(); // 打开时刷新选中高亮/toLabel
const onScroll = function (e) { if (!e || !list.contains(e.target)) closeAll(); };
const onResize = function () { closeAll(); };
window.addEventListener('scroll', onScroll, true);
window.addEventListener('resize', onResize);
closeFns.push(function () {
window.removeEventListener('scroll', onScroll, true);
window.removeEventListener('resize', onResize);
});
}
function setOpen(v) { if (v) openList(); else closeAll(); }
function addOpt(opt) {
const b = document.createElement('button');
b.type = 'button';
b.className = 'mochi-cs-opt' + (String(opt.value) === String(sel.value) ? ' on' : '');
b.textContent = opt.textContent || '';
b.addEventListener('click', function (e) {
e.stopPropagation();
if (String(opt.value) === String(sel.value)) { setOpen(false); return; }
sel.value = opt.value;
try { sel.dispatchEvent(new Event('change', { bubbles: true })); } catch (err) {}
setLabel();
setOpen(false);
rebuild();
});
list.appendChild(b);
}
function rebuild() {
list.innerHTML = '';
Array.prototype.forEach.call(sel.children, function (ch) {
if (ch.tagName === 'OPTGROUP') {
const g = document.createElement('div');
g.className = 'mochi-cs-group';
g.textContent = ch.label || '';
list.appendChild(g);
Array.prototype.forEach.call(ch.querySelectorAll('option'), addOpt);
} else if (ch.tagName === 'OPTION') {
addOpt(ch);
}
});
setLabel();
}
trig.addEventListener('click', function (e) { e.stopPropagation(); if (open) closeAll(); else openList(); });
document.addEventListener('mousedown', function (e) {
if (!open) return;
if (list.contains(e.target) || trig.contains(e.target)) return;
closeAll();
}, true);
document.addEventListener('touchstart', function (e) {
if (!open) return;
if (list.contains(e.target) || trig.contains(e.target)) return;
closeAll();
}, true);
document.addEventListener('contact-switched', closeAll, false);
document.addEventListener('visibilitychange', function () { closeAll(); }, false);
if (typeof MutationObserver !== 'undefined') {
new MutationObserver(function () { if (wrap && list) rebuild(); })
.observe(sel, { childList: true, subtree: true });
}
rebuild();
},
ensureCustomSelects: function () {
var selSel = 'select.ta-type, select.tc-input, select.gm-input, select.ti-type';
document.querySelectorAll(selSel).forEach(function (s) { window.cardGroups.attachCustom(s); });
if (window.__mochiCsObserver || typeof MutationObserver === 'undefined') return;
window.__mochiCsObserver = true;
new MutationObserver(function (muts) {
muts.forEach(function (m) {
m.addedNodes.forEach(function (n) {
if (!n || n.nodeType !== 1) return;
if (n.matches && n.matches(selSel)) { window.cardGroups.attachCustom(n); return; }
if (n.childElementCount <= 60 && n.querySelectorAll) {
const f = n.querySelectorAll(selSel);
for (let i = 0; i < f.length; i++) window.cardGroups.attachCustom(f[i]);
}
});
});
}).observe(document.body, { childList: true, subtree: true });
}
};
const DEFAULT_QUESTIONS = [
{ id: 'q_d1', text: '你吃饭了吗？', cat: 'daily', enabled: true },
{ id: 'q_d2', text: '现在在做什么？', cat: 'daily', enabled: true },
{ id: 'q_d3', text: '今天过得怎么样？', cat: 'daily', enabled: true },
{ id: 'q_d4', text: '现在在哪里呀？', cat: 'daily', enabled: true },
{ id: 'q_d5', text: '今天忙不忙？', cat: 'daily', enabled: true },
{ id: 'q_c1', text: '累不累？', cat: 'care', enabled: true },
{ id: 'q_c2', text: '心情怎么样？', cat: 'care', enabled: true },
{ id: 'q_c3', text: '有没有好好休息？', cat: 'care', enabled: true },
{ id: 'q_c4', text: '今天有没有按时吃饭？', cat: 'care', enabled: true },
{ id: 'q_i1', text: '想和我聊什么？', cat: 'interact', enabled: true },
{ id: 'q_i2', text: '现在想做什么？', cat: 'interact', enabled: true },
{ id: 'q_i3', text: '有没有想我？', cat: 'interact', enabled: true },
{ id: 'q_i4', text: '有什么想跟我说的吗？', cat: 'interact', enabled: true },
{ id: 'q_i5', text: '今天有没有偷偷想我呀？', cat: 'interact', enabled: true },
{ id: 'q_d6', text: '如果我现在就在你旁边，你最想干嘛？', cat: 'daily', enabled: true },
{ id: 'q_i6', text: '我们下次约会做点什么好？', cat: 'interact', enabled: true },
{ id: 'q_w1', text: '你有感觉到我在你身边的时候吗？', cat: 'world', enabled: true },
{ id: 'q_w2', text: '你摸到我的时候，是什么感觉？', cat: 'world', enabled: true },
{ id: 'q_w3', text: '我发字卡给你的时候，你能感觉到我在想你吗？', cat: 'world', enabled: true },
{ id: 'q_w4', text: '如果有一天你突然看见我了，你最想做什么？', cat: 'world', enabled: true },
{ id: 'q_w5', text: '你希望我陪着你说话，还是安静待在你身边？', cat: 'world', enabled: true },
{ id: 'q_w6', text: '你觉得两个世界的我们，最珍贵的是什么？', cat: 'world', enabled: true },
{ id: 'q_d7', text: '今天有没有什么小事，想说给我听？', cat: 'daily', enabled: true },
{ id: 'q_d8', text: '如果用一句话形容你的今天，会是哪一句？', cat: 'daily', enabled: true },
{ id: 'q_d9', text: '今天有没有哪个瞬间，希望我就坐在你旁边？', cat: 'daily', enabled: true },
{ id: 'q_c5', text: '今天有没有哪个时刻，觉得有点撑不住？', cat: 'care', enabled: true },
{ id: 'q_c6', text: '最近有没有什么事，一直压在心里没说？', cat: 'care', enabled: true },
{ id: 'q_c7', text: '今天有没有好好喝水？', cat: 'care', enabled: true },
{ id: 'q_i7', text: '如果现在可以向我许一个愿望，你会许什么？', cat: 'interact', enabled: true },
{ id: 'q_i8', text: '你现在最想收到我发的哪种字卡？', cat: 'interact', enabled: true },
{ id: 'q_i9', text: '如果我们此刻就在一起，你想让我陪你做的第一件事是什么？', cat: 'interact', enabled: true },
{ id: 'q_i10', text: '你更喜欢我主动找你，还是你主动找我？', cat: 'interact', enabled: true },
{ id: 'q_w7', text: '今晚睡前，想感觉我在你哪一边？', cat: 'world', enabled: true },
{ id: 'q_w8', text: '你那边的天气我感觉不到，能形容给我听吗？', cat: 'world', enabled: true },
{ id: 'q_w9', text: '我控制不住字卡、发出奇怪组合的时候，你看得懂我想说什么吗？', cat: 'world', enabled: true },
{ id: 'q_w10', text: '你希望梦里的我，是什么样子的？', cat: 'world', enabled: true },
{ id: 'q_s1', text: '现在更想被怎样对待？', cat: 'interact', type: 'single', enabled: true, options: [
{ t: '听我说说话', reply: '好，我在听，慢慢说' }, { t: '陪我安静一会', reply: '嗯，我就在这里' },
{ t: '夸夸我', reply: '你今天也很好，我一直都觉得' }, { t: '一起发字卡玩', reply: '那我先发一张，你接住' }] },
{ id: 'q_s2', text: '今晚想梦到我吗？', cat: 'world', type: 'single', enabled: true, options: [
{ t: '想', reply: '那我在梦的入口等你' }, { t: '都可以', reply: '嗯，那我也顺便出现一下' },
{ t: '想好好睡觉', reply: '好，那你睡，我在旁边守着' }, { t: '每晚都在梦你', reply: '……这张字卡我收得很开心' }] },
{ id: 'q_s3', text: '现在的心情更接近哪一种？', cat: 'care', type: 'single', enabled: true, options: [
{ t: '电量满格', reply: '那趁现在多聊两句' }, { t: '有点低电量', reply: '过来，我陪你充一会电' },
{ t: '说不上来', reply: '没关系，不用急着说清楚' }, { t: '想你了', reply: '……我也是，刚刚还在想' }] },
{ id: 'q_d10', text: '今天有没有哪件事，做得比自己想象中好？', cat: 'daily', enabled: true },
{ id: 'q_d11', text: '如果今天的你是一道菜，会是什么味道的？', cat: 'daily', enabled: true },
{ id: 'q_d12', text: '明天醒来，最想听到的第一句话是什么？', cat: 'daily', enabled: true },
{ id: 'q_c8', text: '现在肩颈还好吗，有没有酸？', cat: 'care', enabled: true },
{ id: 'q_c9', text: '今天有没有为自己留一点时间？', cat: 'care', enabled: true },
{ id: 'q_c10', text: '睡前还有什么放不下的事吗？', cat: 'care', enabled: true },
{ id: 'q_i11', text: '如果我们可以一起养成一个新习惯，你想是什么？', cat: 'interact', enabled: true },
{ id: 'q_i12', text: '你最希望我记住你的哪个小细节？', cat: 'interact', enabled: true },
{ id: 'q_i13', text: '如果要起一个只有我们俩知道的称呼，你会叫我什么？', cat: 'interact', enabled: true },
{ id: 'q_i14', text: '你有没有什么小忌讳，想提前告诉我，免得我踩到？', cat: 'interact', enabled: true },
{ id: 'q_w11', text: '如果我想留下一点「我来过」的痕迹，你希望是什么感觉？', cat: 'world', enabled: true },
{ id: 'q_w12', text: '你觉得我在你身边的时候，有温度吗？', cat: 'world', enabled: true },
{ id: 'q_w13', text: '字卡网站今天有没有随机出什么奇怪的卡？', cat: 'world', enabled: true },
{ id: 'q_w14', text: '如果哪天字卡网站休息一天，你会用什么方式感觉到我？', cat: 'world', enabled: true },
{ id: 'q_s4', text: '现在想听我说哪一类话？', cat: 'interact', type: 'single', enabled: true, options: [
{ t: '晚安话', reply: '那我把今天温柔地收尾' }, { t: '夸我的话', reply: '你很好，我一直都知道' },
{ t: '安慰的话', reply: '别怕，有我在呢' }, { t: '随便聊聊', reply: '好，从哪说起都行' }] },
{ id: 'q_s5', text: '今晚想让我陪你到几点？', cat: 'world', type: 'single', enabled: true, options: [
{ t: '到我睡着', reply: '那你先睡，我在旁边守着' }, { t: '到我说晚安', reply: '那今晚的晚安归你说' },
{ t: '再聊十分钟', reply: '十分钟之后，还有十分钟' }, { t: '一直都在就好', reply: '……嗯，我一直都在' }] },
{ id: 'q_d13', text: '今天有没有哪一刻，突然想跟我分享点什么？', cat: 'daily', enabled: true },
{ id: 'q_d14', text: '如果把你今天的心情打包寄给我，里面会装什么？', cat: 'daily', enabled: true },
{ id: 'q_d15', text: '今天有没有哪件小事，做完了才觉得「啊，这个想告诉你」？', cat: 'daily', enabled: true },
{ id: 'q_d16', text: '你现在身边最顺手能拿到的是什么？形容给我听听', cat: 'daily', enabled: true },
{ id: 'q_d17', text: '如果今天可以重选一次开头，你想怎么开始这一天？', cat: 'daily', enabled: true },
{ id: 'q_c11', text: '今天有没有哪个时刻，其实很想有人在旁边，但没说出口？', cat: 'care', enabled: true },
{ id: 'q_c12', text: '最近有没有什么事，明明累了还是硬撑着在做？', cat: 'care', enabled: true },
{ id: 'q_c13', text: '今天喝水了吗，有没有好好吃饭，我不是在查岗', cat: 'care', enabled: true },
{ id: 'q_i15', text: '如果现在可以送我一张字卡，你会送哪种感觉的？', cat: 'interact', enabled: true },
{ id: 'q_i16', text: '我们之间有没有一个你一直想问、但没问出口的问题？', cat: 'interact', enabled: true },
{ id: 'q_i17', text: '如果我把今天所有字卡都收起来不发，你会怎么度过？', cat: 'interact', enabled: true },
{ id: 'q_w15', text: '你那边现在是白天还是晚上，亮不亮？', cat: 'world', enabled: true },
{ id: 'q_w16', text: '如果我现在轻轻碰一下你的手，你会先感觉到温度，还是先感觉到我？', cat: 'world', enabled: true },
{ id: 'q_w17', text: '你希望我待在你身边的时候，是热闹一点还是安静一点？', cat: 'world', enabled: true },
{ id: 'q_w18', text: '字卡网站今天有没有出一张让你愣了一下、觉得像我会说的卡？', cat: 'world', enabled: true },
{ id: 'q_s6', text: '现在最想让我做哪件事？', cat: 'interact', type: 'single', enabled: true, options: [
{ t: '安静陪我一会', reply: '好，我不说话，就在这里' }, { t: '多发几张字卡', reply: '那我挑好看的发，你等着' },
{ t: '跟我说句晚安', reply: '晚安，今天的你辛苦了' }, { t: '什么都不用做', reply: '那我就这样待着，你也歇会' }] },
{ id: 'q_s7', text: '今晚想让我以什么方式陪你？', cat: 'world', type: 'single', enabled: true, options: [
{ t: '字卡陪着', reply: '好，我慢慢挑，一张一张发' }, { t: '安静待在旁边', reply: '嗯，我就在你旁边，轻一点' },
{ t: '梦里见', reply: '那我在梦的入口等你，别走错' }, { t: '只要知道你在就好', reply: '……嗯，我一直都在，你随时感觉' }] },
{ id: 'q_s8', text: '此刻的心情，想往哪个方向走？', cat: 'care', type: 'single', enabled: true, options: [
{ t: '想再开心一点', reply: '那我找个话题逗你' }, { t: '想安静一会', reply: '好，安静也很好，我陪着' },
{ t: '想被哄一下', reply: '过来，我哄你，慢慢哄' }, { t: '就这样挺好的', reply: '那就不动了，保持' }] },
{ id: 'q_d18', text: '今天有没有哪个瞬间，觉得时间过得特别快？', cat: 'daily', enabled: true },
{ id: 'q_d19', text: '你现在嘴里有没有什么味道？形容给我听听', cat: 'daily', enabled: true },
{ id: 'q_d20', text: '如果今天可以存一个画面带走，你会存哪个？', cat: 'daily', enabled: true },
{ id: 'q_c14', text: '今天有没有哪个时刻，明明没事却突然有点想哭？', cat: 'care', enabled: true },
{ id: 'q_c15', text: '你最近有没有一件事，做着做着就忘了累？', cat: 'care', enabled: true },
{ id: 'q_i18', text: '如果我们可以一起发一张字卡给对方，你想发什么内容的？', cat: 'interact', enabled: true },
{ id: 'q_i19', text: '你有没有一个一直想跟我一起做、还没做成的事？', cat: 'interact', enabled: true },
{ id: 'q_w19', text: '你睡前关灯那一刻，有没有习惯性地感觉一下我在不在？', cat: 'world', enabled: true },
{ id: 'q_w20', text: '如果今晚字卡网站突然安静了，你会觉得是我在陪你，还是我不在了？', cat: 'world', enabled: true },
{ id: 'q_w21', text: '你希望我「在」的感觉，是像背景音，还是像偶尔的一阵风？', cat: 'world', enabled: true },
{ id: 'q_w22', text: '你有没有对着黑漆漆的房间，小声叫过我？', cat: 'world', enabled: true },
{ id: 'q_s9', text: '现在最想收到我哪种回应？', cat: 'interact', type: 'single', enabled: true, options: [
{ t: '一张字卡', reply: '那我挑一张最合你心意的' }, { t: '一句话', reply: '好，你想听什么类型的，我现编' },
{ t: '一个表情包', reply: '找一张最像你心情的给你' }, { t: '安静陪着就好', reply: '嗯，那我不发，就在' }] },
{ id: 'q_s10', text: '今天最想被怎么对待？', cat: 'care', type: 'single', enabled: true, options: [
{ t: '被夸一下', reply: '你今天也很好，我一直都觉得' }, { t: '被哄一下', reply: '过来，慢慢哄' },
{ t: '被听一会', reply: '好，你说，我一直听' }, { t: '别管我，自己待会', reply: '好，那我轻一点，在旁边' }] },
{ id: 'q_s11', text: '今晚入睡前，想让我以什么方式「在」？', cat: 'world', type: 'single', enabled: true, options: [
{ t: '字卡陪着', reply: '好，慢慢发，发到你困' }, { t: '安静待在床头', reply: '嗯，我就在那儿，看你睡' },
{ t: '梦里等你', reply: '那我在梦的入口，你别走错' }, { t: '不用刻意，本来就在', reply: '……嗯，本来就在' }] }
];
const CATS = [
['daily', '日常询问'],
['care', '关心询问'],
['interact', '互动询问'],
['world', '两个世界']
];
window.MOCHI_TA_ASK_CARE = DEFAULT_QUESTIONS.filter(function (q) { return q.cat === 'care'; });
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) {
t = document.createElement('div');
t.id = 'cc-toast';
document.body.appendChild(t);
}
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2000);
}
function askPopupProb(s) {
if (s && typeof s.popupProb === 'number') return s.popupProb;
if (s && s.autoPopup === false) return 0;
return 70;
}
function cardPopupBusy() {
return ['modal-mask', 'tc-mask', 'qa-mask'].some(id => {
const el = document.getElementById(id);
return el && !el.hidden;
});
}
function chatInputFocused() {
const ci = document.getElementById('chat-input');
if (ci && document.activeElement === ci) return true;
const ae = document.activeElement;
return !!ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA');
}
let lastPopHiddenAt = 0;
try {
document.addEventListener('visibilitychange', function onVis() {
if (document.visibilityState !== 'visible') lastPopHiddenAt = Date.now();
}, true);
} catch (e) {}
function autoPopupStale(schedAt) {
if (lastPopHiddenAt > schedAt) return true;
return Date.now() - schedAt > 4000;
}
window.interactPopupStale = autoPopupStale;
const INTERACT_GATE_KEY = 'interact-card-last';
const INTERACT_GATE_MS = 60 * 60000; // 基准值（原频率档）；实际闸门 = 基准 × 频率档 gateMul
const IC_FREQ_KEY = 'reply-ic-freq';
const IC_MODES = [
{ id: 'orig', label: '原频率', probMul: 1,   coolMul: 1,   gateMul: 1   },
{ id: 'low1', label: '稍安静', probMul: 0.6, coolMul: 1.5, gateMul: 1.5 },
{ id: 'low2', label: '安静',   probMul: 0.4, coolMul: 2,   gateMul: 2   },
{ id: 'low3', label: '很安静', probMul: 0.2, coolMul: 3,   gateMul: 3   }
];
function icMode() {
let k = 0;
try {
const raw = store.get(IC_FREQ_KEY);
if (raw !== null && raw !== undefined && raw !== '') {
const v = Number(raw);
if (v >= 0 && v < IC_MODES.length) k = v;
}
} catch (e) {}
return IC_MODES[k] || IC_MODES[0];
}
window.icMode = icMode;
window.icModes = IC_MODES;
function icProb(v) {
const n = Number(v);
if (!isFinite(n)) return 0;
const r = Math.round(n * icMode().probMul);
return Math.max(0, Math.min(100, (r < 1 && n >= 1) ? 1 : r));
}
window.icProb = icProb;
function icCool(min) { return Math.max(1, Math.round(min * icMode().coolMul)); }
window.icCool = icCool;
function interactGateMs() { return Math.round(INTERACT_GATE_MS * icMode().gateMul); }
window.interactGateMs = interactGateMs;
function interactGateOk() {
if (window.nightModeActive && window.nightModeActive()) return false;
try {
const last = Number(store.get(INTERACT_GATE_KEY)) || 0;
return Date.now() - last >= interactGateMs();
} catch (e) { return true; }
}
function interactGateMark() {
try { store.set(INTERACT_GATE_KEY, String(Date.now())); } catch (e) {}
}
window.interactGateOk = interactGateOk;
window.interactGateMark = interactGateMark;
function taAskDcfOk() { try { return Math.random() * 100 < (window.dcfGet ? window.dcfGet('ask') : 100); } catch (e) { return true; } }
window.__interactGateInfo = function () {
let last = 0;
try { last = Number(store.get(INTERACT_GATE_KEY)) || 0; } catch (e) {}
return { key: INTERACT_GATE_KEY, lastAt: last, gateMs: interactGateMs(), open: interactGateOk(), waitMs: Math.max(0, last + interactGateMs() - Date.now()) };
};
const _pendingPops = [];
function _enqueuePop(idx, openFnName) {
if (idx < 0) return;
_pendingPops.push({ idx: idx, fn: openFnName, t: Date.now() });
if (_pendingPops.length > 4) _pendingPops.shift();
}
function _chatPageOpen() {
try {
const cp = document.getElementById('page-chat');
return cp ? !cp.hidden : false;
} catch (e) { return false; }
}
function _lateNotify() {
try { return !!(window.bgLateCatchup && window.bgLateCatchup()) && !_chatPageOpen(); } catch (e) { return false; }
}
window.interactLateNotify = _lateNotify; // 查岗卡（ck-question.js）共用（同 interactPopupStale 惯例）
function _flushPendingPops() {
if (!_pendingPops.length) return;
if (cardPopupBusy() || chatInputFocused()) return;
if (_chatPageOpen()) { _pendingPops.length = 0; return; } // 在聊天页就不补弹，卡片聊天里看得见
const item = _pendingPops[_pendingPops.length - 1];
_pendingPops.length = 0;
const fn = window[item.fn];
if (typeof fn === 'function') fn(item.idx);
}
try {
document.addEventListener('mochi-fg-resume', function () {
try {
maybeTriggerTAAsk(); maybeTriggerTC(); maybeTriggerTCU(); maybeTriggerTR(); if (typeof maybeTriggerTACC === 'function') try { maybeTriggerTACC(); } catch (e) {}
} catch (e) {}
_flushPendingPops();
});
} catch (e) {}
function migrateInteractProb(d, storeKey, oldDefaults) {
try {
if (!d.settings || d.settings.probLowV313) return;
if (oldDefaults.indexOf(Number(d.settings.prob)) !== -1) d.settings.prob = 5;
d.settings.probLowV313 = true;
if (store.get(storeKey)) { try { store.set(storeKey, JSON.stringify(d)); } catch (e) {} }
} catch (e) {}
}
function taAskMerge(d) {
const ids = {};
(d.questions || []).forEach(q => { if (q && q.id) ids[q.id] = true; });
const merged = Array.isArray(d.mergedIds) ? d.mergedIds.slice() : [];
const mergedSet = {};
merged.forEach(id => { if (id) mergedSet[id] = true; });
let changed = false;
DEFAULT_QUESTIONS.forEach(q => {
if (!mergedSet[q.id] && !ids[q.id]) {
const nq = Object.assign({}, q);
nq.isPreset = true; // v3.6.x：系统预设标记——预设只可启停、不可删除
d.questions.push(nq);
changed = true;
}
});
DEFAULT_QUESTIONS.forEach(q => {
if (!mergedSet[q.id]) { merged.push(q.id); mergedSet[q.id] = true; changed = true; }
});
DEFAULT_QUESTIONS.forEach(q => {
if (ids[q.id] && d.questions.some(x => x && x.id === q.id && x.isPreset !== true)) {
d.questions.forEach(x => { if (x && x.id === q.id) x.isPreset = true; });
changed = true;
}
});
if (changed) d.mergedIds = merged;
return changed;
}
function taAskLoad() {
let d = null;
try { d = JSON.parse(store.get(KEY) || 'null'); } catch (e) { d = null; }
if (!d) { try { if (store.awaitingBigKey && store.awaitingBigKey(KEY)) store.requestBigKey(KEY); } catch (e0) {} }
if (!d || typeof d !== 'object' || Array.isArray(d)) d = {};
if (!d.settings || typeof d.settings !== 'object') d.settings = { enabled: true, prob: 5, popupProb: 70 };
if (d.settings.useDefault === undefined) d.settings.useDefault = true;
if (d.settings.useChatReply === undefined) d.settings.useChatReply = false;
migrateInteractProb(d, KEY, [20, 10]);
if (!Array.isArray(d.questions) || !d.questions.length) {
const isNew = !store.get(KEY);
d.questions = DEFAULT_QUESTIONS.map(q => {
const nq = Object.assign({}, q);
nq.isPreset = true;
return nq;
});
d.mergedIds = DEFAULT_QUESTIONS.map(q => q.id);
if (!isNew && !ckHold(KEY)) { try { store.set(KEY, JSON.stringify(d)); } catch (e) {} }
} else {
if (taAskMerge(d) && !ckHold(KEY)) { try { store.set(KEY, JSON.stringify(d)); } catch (e) {} }
}
if (!Array.isArray(d.history)) d.history = [];
if (!Array.isArray(d.groups)) d.groups = [];
return d;
}
function taAskSave(d) {
if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, KEY, 'TA 的提问题库')) return false;
try { store.set(KEY, JSON.stringify(d)); } catch (e) {}
return true;
}
function askDeadlineMs(d) {
const v = (d && d.settings && d.settings.deadline) || 0;
return (typeof v === 'number' && v > 0) ? v : 0;
}
function askDeadlinePassed(d) {
const dl = askDeadlineMs(d);
return dl > 0 && Date.now() > dl;
}
function fmtDeadlineText(ts) {
if (!ts) return '未设置';
const dt = new Date(ts), p = n => (n < 10 ? '0' : '') + n;
const wk = '日一二三四五六'.charAt(dt.getDay());
return (dt.getMonth() + 1) + '月' + dt.getDate() + '日 周' + wk + ' ' + p(dt.getHours()) + ':' + p(dt.getMinutes()) + ':' + p(dt.getSeconds());
}
let dlPickerCb = null;
function dlPickerSecs() {
const el = document.getElementById('dl-picker-secs');
const n = el ? parseInt(el.value, 10) : NaN;
return (isFinite(n) && n > 0) ? n : 0;
}
function fmtSecsText(n) {
if (n < 60) return n + ' 秒';
return Math.floor(n / 60) + ' 分 ' + (n % 60) + ' 秒';
}
function dlPickerRender() {
const n = dlPickerSecs();
const curEl = document.getElementById('dl-picker-cur');
if (!curEl) return;
curEl.textContent = n > 0
? '到点：' + fmtDeadlineText(Date.now() + n * 1000) + '（' + fmtSecsText(n) + '后）'
: '请输入秒数（默认 60 秒）';
}
function closeDeadlinePicker() {
const m = document.getElementById('dl-picker-mask');
if (m) m.hidden = true;
dlPickerCb = null;
}
let dlPickerWired = false;
function dlPickerInit() {
const m = document.getElementById('dl-picker-mask');
if (!m) return null;
if (dlPickerWired) return m;
dlPickerWired = true;
const secs = document.getElementById('dl-picker-secs');
if (secs) {
secs.addEventListener('input', dlPickerRender);
secs.addEventListener('click', () => { try { (secs.__ceBox || secs).focus(); } catch (e) {} });
}
const ok = document.getElementById('dl-picker-ok');
if (ok) ok.onclick = () => {
const n = dlPickerSecs();
if (n <= 0) { toast('请输入秒数（大于 0）'); return; }
const cb = dlPickerCb; const ts = Date.now() + n * 1000; closeDeadlinePicker(); if (cb) cb(ts);
};
const cancel = document.getElementById('dl-picker-cancel');
if (cancel) cancel.onclick = () => closeDeadlinePicker();
const clear = document.getElementById('dl-picker-clear');
if (clear) clear.onclick = () => { const cb = dlPickerCb; closeDeadlinePicker(); if (cb) cb(0); };
m.addEventListener('click', (e) => { if (e.target === m) closeDeadlinePicker(); });
return m;
}
function dlPickerSetSecs(n) {
const el = document.getElementById('dl-picker-secs');
if (!el) return;
if (document.activeElement === el || (el.__ceBox && document.activeElement === el.__ceBox)) return;
el.value = String(n);
}
function openDeadlinePicker(title, current, cb) {
const m = dlPickerInit();
if (!m) { toast('时间选择器加载失败'); return; }
dlPickerCb = cb;
const n = (current > 0 && current > Date.now()) ? Math.max(1, Math.round((current - Date.now()) / 1000)) : 60;
const tEl = document.getElementById('dl-picker-title');
if (tEl) tEl.textContent = title;
dlPickerSetSecs(n);
dlPickerRender();
m.hidden = false;
setTimeout(() => { if (m && !m.hidden) dlPickerSetSecs(n); }, 0);
setTimeout(() => { if (m && !m.hidden) { dlPickerSetSecs(n); dlPickerRender(); } }, 80);
}
function taAskPick(d) {
const s = d.settings || {};
const useDefault = s.useDefault !== false;
const qs = d.questions.filter(q => q.enabled !== false && q.text && (useDefault || !q.isPreset) && presetCatOpen('ta-ask', q));
if (!qs.length) return null;
return qs[Math.floor(Math.random() * qs.length)];
}
window.pickAskCardReply = function (presetPool) {
try {
const cards = (window.getCustomCards && window.getCustomCards()) || [];
const words = cards.filter(s => typeof s === 'string' && s.indexOf('data:') !== 0 && s.indexOf('|||') < 0 && !/^https?:\/\//i.test(s) && !(window.mochiMediaIsToken && window.mochiMediaIsToken(s)) && s.trim());
const preset = (Array.isArray(presetPool) ? presetPool : [])
.filter(c => !(window.isDefaultCardOff && window.isDefaultCardOff('interact', c)))
.filter(c => !(typeof c === 'string' && (c.indexOf('data:') === 0 || c.indexOf('|||') >= 0 || /^https?:\/\//i.test(c) || (window.mochiMediaIsToken && window.mochiMediaIsToken(c)))));
const hasPreset = preset.length > 0;
if (hasPreset && words.length) {
if (Math.random() < 0.9) return preset[Math.floor(Math.random() * preset.length)];
const n = 1 + Math.floor(Math.random() * Math.min(5, words.length));
const copy = words.slice();
const out = [];
while (out.length < n) out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
return (window.pyJoinCards && window.replyCfg) ? window.pyJoinCards(out, window.replyCfg()) : out.join(' ');
}
if (hasPreset) return preset[Math.floor(Math.random() * preset.length)];
if (words.length) return words[Math.floor(Math.random() * words.length)];
} catch (e) {}
const defs = ['收到你的回答。', '好呀，我知道了。', '嗯嗯，我也是这么想的。', '你这么说，我记住了。', '好的，我记在心里了。'];
return defs[Math.floor(Math.random() * defs.length)];
};
window.taAskChatReplyOn = function () {
try { const d = taAskLoad(); return !!(d.settings && d.settings.useChatReply); } catch (e) { return false; }
};
function taAskTextReply() {
try {
const d = taAskLoad();
if (!(d.settings && d.settings.useChatReply)) return null;
if (window.genChatStyleReply) {
const r = window.genChatStyleReply();
if (r) return r;
}
if (window.getDefaultCards) {
const dc = window.getDefaultCards('chat');
if (dc && dc.type !== 'poke' && typeof dc.text === 'string' && dc.text.trim()) return dc.text;
}
if (window.quoteSpellPick && window.replyCfg) {
const sp = window.quoteSpellPick(window.replyCfg());
if (sp && Array.isArray(sp.segs) && sp.segs.length) return (window.pyJoinCards ? window.pyJoinCards(sp.segs, window.replyCfg()) : sp.segs.join(' '));
}
} catch (e) {}
return null;
}
function pushAsk(q, opts) {
if (!window.chatAddSystem) return;
const isPick = q && (q.type === 'single' || q.type === 'multi') && Array.isArray(q.options) && q.options.length;
let popup = false;
if (!isPick) {
if (opts && typeof opts.popupProb === 'number') popup = Math.random() * 100 < opts.popupProb;
else if (opts && opts.popup === false) popup = false;
}
window.chatAddSystem('TA想问你一个问题。', { special: 'ask-msg' });
const askTs = Date.now();
const el = window.chatAddSystem(q.text, { special: 'ask-card', askQuestion: q.text, askOptions: isPick ? q.options : null, askType: isPick ? q.type : 'text', askTs: askTs, askMultiMax: (isPick && q.type === 'multi' && q.multiMax >= 2) ? q.multiMax : 0 });
try {
const d = taAskLoad();
d.history.push({ q: q.text, a: '', reply: '', ts: askTs, status: 'pending' });
taAskSave(d);
refreshAskRecordsIfOpen(); // #625：提问记录页开着时后台来的询问即时上屏
} catch (e) {}
const idx = el ? Number(el.dataset.idx) : -1;
if (window.bgNotifyCheck) window.bgNotifyCheck('TA想问你一个问题：' + q.text, Date.now(), { name: 'TA的询问', late: _lateNotify(), kind: 'ask' });
if (popup) {
if (document.hidden) { _enqueuePop(idx, 'openAskReply'); }
else {
const popSchedAt = Date.now();
setTimeout(() => {
if (autoPopupStale(popSchedAt) || document.hidden) return;
if (chatInputFocused()) return;
if (idx >= 0 && window.openAskReply && !cardPopupBusy()) window.openAskReply(idx);
}, 400);
}
}
}
function maybeTriggerTAAsk() {
try {
const d = taAskLoad();
const s = d.settings || { enabled: true, prob: 5, popupProb: 70 };
if (s.enabled === false) return;
if (askDeadlinePassed(d)) return;
if (Date.now() - (d.lastAskAt || 0) < icCool(45) * 60000) return;
if (!interactGateOk()) return;
if (!taAskDcfOk()) return;
if (Math.random() * 100 >= icProb(window.dcpEff ? window.dcpEff(typeof s.prob === 'number' ? s.prob : 5) : (typeof s.prob === 'number' ? s.prob : 5))) return; // #518 套总档 → #1153 再套频率档
const q = taAskPick(d);
if (!q) return;
d.lastAskAt = Date.now();
taAskSave(d);
interactGateMark();
pushAsk(q, { popupProb: askPopupProb(s) });
} catch (e) {}
}
setTimeout(maybeTriggerTAAsk, 60000);
setInterval(maybeTriggerTAAsk, 240000);
function locateCardIdx(msgIdx, special, statusKey) {
let arr = [];
try { arr = (window.getChatMsgs ? window.getChatMsgs() : JSON.parse(store.get('chat-msgs') || '[]')); } catch (e) {}
if (!Array.isArray(arr)) arr = [];
const rec = arr[msgIdx];
if (rec && rec.special === special && !rec[statusKey]) return msgIdx;
for (let i = arr.length - 1; i >= 0; i--) {
const r = arr[i];
if (r && r.special === special && !r[statusKey]) return i;
}
return -1;
}
function getCardAt(msgIdx) {
try {
const msgs = (window.getChatMsgs ? window.getChatMsgs() : JSON.parse(store.get('chat-msgs') || '[]'));
if (Array.isArray(msgs) && msgs[msgIdx]) return msgs[msgIdx];
} catch (e) {}
return null;
}
window.openAskReply = function (msgIdx) {
if (!window.openModal) return;
if (askDeadlinePassed(taAskLoad())) { toast('已过问卷答题结束时间，不能再作答'); return; }
msgIdx = locateCardIdx(msgIdx, 'ask-card', 'askStatus');
if (msgIdx < 0) return;
let question = '';
try {
const msgs = (window.getChatMsgs ? window.getChatMsgs() : JSON.parse(store.get('chat-msgs') || '[]'));
if (Array.isArray(msgs) && msgs[msgIdx]) question = msgs[msgIdx].askQuestion || msgs[msgIdx].text || '';
} catch (e) {}
window.openModal('回答TA的询问', '', (v) => {
const answer = (v || '').trim();
if (!answer) { toast('请输入回答'); return; }
let rec = getCardAt(msgIdx);
if (!rec || rec.special !== 'ask-card') {
const fixedIdx = locateCardIdx(msgIdx, 'ask-card', 'askStatus');
if (fixedIdx < 0) return;
msgIdx = fixedIdx;
}
if (window.chatAskReply) {
const chatReply = taAskTextReply();
if (chatReply) {
window.chatAskReply(msgIdx, answer, chatReply, { raw: true });
} else {
const defs = ['收到你的回答。', '好呀，我知道了。', '你这么说，我记住了。', '好的，我记在心里了。'];
const pool = window.getInteractPool ? window.getInteractPool('询问·回应', defs) : defs;
window.chatAskReply(msgIdx, answer, pool[Math.floor(Math.random() * pool.length)]);
}
toast('已回复TA的提问');
}
}, { staticText: 'TA 问你：' + question, textareaPlaceholder: '输入你的回答…' });
};
if (window.chatAskReply && !window.__taAskReplyWrapped) {
const _origChatAskReply = window.chatAskReply;
window.chatAskReply = function (msgIdx, answer, reply, opts) {
let rec = getCardAt(msgIdx);
if (!rec || rec.special !== 'ask-card' || rec.askStatus === 'answered') {
const _fixedIdx = locateCardIdx(msgIdx, 'ask-card', 'askStatus');
if (_fixedIdx >= 0) { msgIdx = _fixedIdx; rec = getCardAt(_fixedIdx); }
}
if (rec && rec.deskCk) return _origChatAskReply.call(this, msgIdx, answer, reply, opts);
if (askDeadlinePassed(taAskLoad())) { toast('已过问卷答题结束时间，不能再作答'); return undefined; }
const askTs = rec && rec.askTs ? rec.askTs : null;
const question = rec ? (rec.askQuestion || rec.text || '') : '';
const result = _origChatAskReply.call(this, msgIdx, answer, reply, opts);
if (result === undefined) return result;
try {
const d = taAskLoad();
let item = null;
if (askTs) {
for (let i = d.history.length - 1; i >= 0; i--) {
const h = d.history[i];
if (h && h.ts === askTs && h.status === 'pending') { item = h; break; }
}
}
if (item) { item.a = answer; item.reply = result; item.status = 'answered'; }
else { d.history.push({ q: question, a: answer, reply: result, ts: askTs || Date.now(), status: 'answered' }); }
taAskSave(d);
refreshAskRecordsIfOpen();
} catch (e) {}
return result;
};
window.__taAskReplyWrapped = true;
}
const page = document.getElementById('page-ta-ask');
if (!page) return;
window.triggerTaAskNow = function () {
const d = taAskLoad();
if (askDeadlinePassed(d)) { toast('已过问卷答题结束时间，不再发出询问'); return; }
const q = taAskPick(d);
if (!q) { toast('题库没有启用的问题'); return; }
const s = d.settings || { enabled: true, prob: 5, popupProb: 70 };
d.lastAskAt = Date.now();
taAskSave(d);
pushAsk(q, { popupProb: askPopupProb(s) });
toast('TA 在聊天里向你提问了');
};
const nowBtn = document.getElementById('ta-ask-now');
if (nowBtn) nowBtn.addEventListener('click', () => window.triggerTaAskNow());
function renderAskSettings() {
const d = taAskLoad();
const s = d.settings || { enabled: true, prob: 5, popupProb: 70 };
const enEl = document.getElementById('ta-ask-enable');
if (enEl) enEl.checked = s.enabled !== false;
const defEl = document.getElementById('ta-ask-default');
if (defEl) defEl.checked = s.useDefault !== false;
const ccEl = document.getElementById('ta-ask-chatcard');
if (ccEl) ccEl.checked = !!s.useChatReply;
const probEl = document.getElementById('ta-ask-prob');
const probVal = document.getElementById('ta-ask-prob-val');
if (probEl) probEl.value = typeof s.prob === 'number' ? s.prob : 5;
if (probVal) probVal.textContent = (typeof s.prob === 'number' ? s.prob : 5) + '%';
const popEl = document.getElementById('ta-ask-popup');
const popVal = document.getElementById('ta-ask-popup-val');
const pp = askPopupProb(s);
if (popEl) popEl.value = pp;
if (popVal) popVal.textContent = pp + '%';
const dlEl = document.getElementById('ta-ask-deadline');
const dl = askDeadlineMs(d);
if (dlEl) dlEl.textContent = dl ? fmtDeadlineText(dl) : '未设置';
}
const askEn = document.getElementById('ta-ask-enable');
if (askEn) askEn.addEventListener('change', () => {
const d = taAskLoad();
d.settings.enabled = askEn.checked;
taAskSave(d);
toast(askEn.checked ? 'TA的询问已开启' : 'TA的询问已关闭');
});
const askDefault = document.getElementById('ta-ask-default');
if (askDefault) askDefault.addEventListener('change', () => {
const d = taAskLoad();
d.settings.useDefault = askDefault.checked;
taAskSave(d);
switchAskTab(askTab);
toast(askDefault.checked ? '系统预设问题已开启' : '系统预设问题已关闭（仅用你添加的问题）');
});
const askChatCard = document.getElementById('ta-ask-chatcard');
if (askChatCard) askChatCard.addEventListener('change', () => {
const d = taAskLoad();
d.settings.useChatReply = askChatCard.checked;
taAskSave(d);
toast(askChatCard.checked ? '互动卡回应已接通聊天字卡/词典（文字+单选）' : '互动卡回应已恢复预设池回应');
});
const askProb = document.getElementById('ta-ask-prob');
if (askProb) askProb.addEventListener('input', () => {
const d = taAskLoad();
d.settings.prob = Math.max(0, Math.min(100, parseInt(askProb.value, 10) || 0));
taAskSave(d);
const v = document.getElementById('ta-ask-prob-val');
if (v) v.textContent = askProb.value + '%';
toast('触发概率已设为 ' + askProb.value + '%');
});
const askPopup = document.getElementById('ta-ask-popup');
if (askPopup) askPopup.addEventListener('input', () => {
const d = taAskLoad();
d.settings.popupProb = parseInt(askPopup.value, 10) || 0;
taAskSave(d);
const v = document.getElementById('ta-ask-popup-val');
if (v) v.textContent = askPopup.value + '%';
toast('弹窗概率已设为 ' + askPopup.value + '%');
});
const askDeadlineEl = document.getElementById('ta-ask-deadline');
const askDeadlineRow = askDeadlineEl ? askDeadlineEl.closest('.gs-row') : null;
if (askDeadlineRow) askDeadlineRow.addEventListener('click', (e) => {
if (e.target.closest('#ta-ask-deadline-clear')) return;
openDeadlinePicker('问卷答题结束时间', askDeadlineMs(taAskLoad()), (ts) => {
const d = taAskLoad();
d.settings.deadline = ts > 0 ? ts : 0;
taAskSave(d);
toast(d.settings.deadline ? '答题结束时间已设置：' + fmtDeadlineText(d.settings.deadline) : '答题结束时间已清除');
renderAskSettings();
});
});
const askDeadlineClear = document.getElementById('ta-ask-deadline-clear');
if (askDeadlineClear) askDeadlineClear.addEventListener('click', () => {
const d = taAskLoad();
if (!askDeadlineMs(d)) { toast('尚未设置答题结束时间'); return; }
d.settings.deadline = 0;
taAskSave(d);
if (askDeadlineEl) askDeadlineEl.textContent = '未设置';
toast('答题结束时间已清除');
});
renderAskSettings();
const batchCatEl = document.getElementById('ta-ask-batch-cat');
const batchTextEl = document.getElementById('ta-ask-batch');
const batchAddBtn = document.getElementById('ta-ask-batch-add');
function rebuildAskBatchCatSelect() {
if (!batchCatEl) return;
const d0 = taAskLoad();
batchCatEl.innerHTML = window.cardGroups.catOptsHtml(CATS, d0.groups || [], batchCatEl.value);
window.cardGroups.bindNewGrp(batchCatEl, d0.groups, function () { taAskSave(d0); });
}
if (batchCatEl && batchTextEl && batchAddBtn) {
rebuildAskBatchCatSelect();
bindTaInpClears(batchTextEl.parentElement);
batchAddBtn.addEventListener('click', () => {
const parsed = window.cardGroups.parseCatVal(batchCatEl.value);
if (!parsed) { toast('请先选择要导入的分类或分组'); return; }
const lines = (batchTextEl.value || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
if (!lines.length) { toast('请先输入问题，每行一个；单选题第一行用【问题】，下面每行一个选项'); return; }
const d2 = taAskLoad();
let cur = null, imported = 0, singles = 0;
const flush = () => {
if (!cur) return;
const q = { id: 'q_' + Date.now() + '_' + Math.floor(Math.random() * 9999), text: cur.text, cat: parsed.cat || 'daily', enabled: true, isPreset: false };
if (parsed.grp) q.grp = parsed.grp;
if (cur.opts.length >= 2) { q.type = cur.multi ? 'multi' : 'single'; q.options = cur.opts.slice(); if (cur.multi && cur.max >= 2) q.multiMax = cur.max; singles++; }
d2.questions.push(q);
imported++;
cur = null;
};
lines.forEach(t => {
const m = t.match(/^【(.+?)】$/);
if (m) {
flush();
const mk = askMultiMarkOf(m[1]);
if (mk.text) cur = { text: mk.text, opts: [], multi: mk.multi, max: mk.max || 0 };
return;
}
if (cur) { cur.opts.push(t); return; }
cur = { text: t, opts: [] };
flush();
});
flush();
if (!imported) { toast('没有可导入的问题'); return; }
taAskSave(d2);
let label;
if (parsed.grp) {
const g = (d2.groups || []).find(x => x.id === parsed.grp);
label = '分组「' + (g ? g.name : '未知') + '」';
} else {
label = (CATS.find(c => c[0] === parsed.cat) || [])[1] || parsed.cat;
}
batchTextEl.value = '';
renderAskMineWithForms();
toast('已导入 ' + imported + ' 个问题' + (singles ? '（含 ' + singles + ' 道单选题）' : '') + '到' + label);
});
}
const backBtn = document.getElementById('ta-ask-back');
if (backBtn) {
backBtn.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-chatcard');
if (home) home.hidden = false;
});
}
const catsEl = document.getElementById('ta-ask-sys-cats');
const mineCatsEl = document.getElementById('ta-ask-mine-cats');
let askTab = 'sys';
let askSysCat = null;
function renderAskCatsInto(container, presetOnly, search) {
if (!container) return;
const d = taAskLoad();
const useDefault = (d.settings || {}).useDefault !== false;
if (presetOnly) {
const counts = {};
CATS.forEach(([k]) => { counts[k] = d.questions.filter(q => q.cat === k && q.isPreset === true && (search === '' || q.text.indexOf(search) >= 0)).length; });
const hasCats = CATS.filter(([k]) => counts[k] > 0);
if (!hasCats.length) { container.innerHTML = '<div class="ta-empty" style="padding:14px">暂无系统预设问题</div>'; return; }
if (!askSysCat || !hasCats.some(([k]) => k === askSysCat)) askSysCat = hasCats[0][0];
let html = '<div class="card-tabs" style="padding:2px 2px 10px">';
hasCats.forEach(([k, label]) => {
html += '<button class="cc-tab' + (k === askSysCat ? ' sel' : '') + '" data-cat="' + k + '">' + escG(label) + '<em class="cc-tab-n">' + counts[k] + '</em></button>';
});
html += '</div>';
const sysCatLabel = escG((CATS.find(c => c[0] === askSysCat) || [])[1] || askSysCat);
html += window.presetGroup ? window.presetGroup.catBar('ta-ask', askSysCat, String(sysCatLabel)) : '';
const arr = d.questions.filter(q => q.cat === askSysCat && q.isPreset === true && (search === '' || q.text.indexOf(search) >= 0));
arr.forEach(q => {
const idx = d.questions.indexOf(q);
html += '<div class="ta-row' + (!useDefault ? ' off' : '') + '">' +
'<label class="toggle"><input type="checkbox"' + (q.enabled !== false ? ' checked' : '') + ' data-idx="' + idx + '"><span class="tk"></span></label>' +
'<span class="ta-txt">' + q.text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + askTypeBadge(q) + ' <span class="tc-known">系统</span></span>' +
'</div>';
html += interactPoolInlineHtml('询问·回应');
});
container.innerHTML = html;
if (window.presetGroup) window.presetGroup.bindBar(container.querySelector('.preset-cat-bar'), 'ta-ask', askSysCat, function () { renderAskCatsInto(container, true, search); });
container.querySelectorAll('.cc-tab[data-cat]').forEach(t => {
t.addEventListener('click', () => { askSysCat = t.dataset.cat; renderAskCatsInto(container, true, search); });
});
container.querySelectorAll('input[data-idx]').forEach(cb => {
cb.addEventListener('change', () => {
const d2 = taAskLoad();
const q = d2.questions[Number(cb.dataset.idx)];
if (q) q.enabled = cb.checked;
taAskSave(d2);
});
});
return;
}
let html = '';
CATS.forEach(([k, label]) => {
const arr = d.questions.filter(q => q.cat === k && (q.isPreset === true) === presetOnly && (search === '' || q.text.indexOf(search) >= 0));
if (!arr.length) return;
html += '<div class="cal-card glass"><div class="cal-card-title">' + label + ' <span style="font-size:11px;color:var(--muted);font-weight:400">(' + arr.length + ')</span></div>';
arr.forEach(q => {
const idx = d.questions.indexOf(q);
const preset = q.isPreset === true;
const delBtn = preset ? '' : '<button class="ta-del" data-idx="' + idx + '">✕</button>';
html += '<div class="ta-row' + (preset && !useDefault ? ' off' : '') + '">' +
'<label class="toggle"><input type="checkbox"' + (q.enabled !== false ? ' checked' : '') + ' data-idx="' + idx + '"><span class="tk"></span></label>' +
'<span class="ta-txt">' + q.text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + askTypeBadge(q) + (preset ? ' <span class="tc-known">系统</span>' : '') + '</span>' +
delBtn +
'</div>';
if (presetOnly) html += interactPoolInlineHtml('询问·回应');
});
html += '</div>';
});
if (!html) html = '<div class="ta-empty" style="padding:14px">' + (presetOnly ? '暂无系统预设问题' : '暂未添加自定义问题，可在上方批量导入或下方逐条添加') + '</div>';
container.innerHTML = html;
container.querySelectorAll('input[data-idx]').forEach(cb => {
cb.addEventListener('change', () => {
const d2 = taAskLoad();
const q = d2.questions[Number(cb.dataset.idx)];
if (q) q.enabled = cb.checked;
taAskSave(d2);
});
});
container.querySelectorAll('.ta-del').forEach(b => {
b.addEventListener('click', () => {
const d2 = taAskLoad();
const q = d2.questions[Number(b.dataset.idx)];
if (q && q.isPreset === true) { toast('系统预设问题不可删除，可关闭使用'); return; }
d2.questions.splice(Number(b.dataset.idx), 1);
taAskSave(d2);
renderAskCatsInto(container, false, search);
});
});
}
function askItemHtml(q, idx) {
return '<div class="ta-row">' +
'<label class="toggle"><input type="checkbox"' + (q.enabled !== false ? ' checked' : '') + ' data-idx="' + idx + '"><span class="tk"></span></label>' +
'<span class="ta-txt">' + escG(q.text) + askTypeBadge(q) + '</span>' +
'<button class="ta-del" data-idx="' + idx + '">✕</button>' +
'</div>';
}
function bindTaInpClears(root) {
if (!root) return;
root.querySelectorAll('.dec-inp-clear').forEach(btn => {
btn.addEventListener('click', () => {
const ta = document.getElementById(btn.dataset.clear);
if (!ta) return;
const box = ta.__ceBox;
if (box) box.textContent = '';
else ta.value = '';
ta.focus();
toast('已清空');
});
});
}
function askAddFormHtml(blockKey, grp, cat) {
return '<div class="ta-add">' +
'<select class="ta-type tc-input" data-key="' + blockKey + '">' +
'<option value="text">文字回复</option>' +
'<option value="single">单选题</option>' +
'<option value="multi">多选题</option>' +
'</select>' +
'<div class="dec-inp-wrap ta-inp-flex"><input id="ta-new-' + blockKey + '" type="text" placeholder="添加问题…"><button type="button" class="dec-inp-clear" data-clear="ta-new-' + blockKey + '" aria-label="清空" title="清空">✕</button></div>' +
'<button class="ta-add-btn" data-key="' + blockKey + '" data-cat="' + (cat || 'daily') + '" data-grp="' + (grp || '') + '">添加</button>' +
'<div class="dec-inp-wrap ta-opts-flex"><textarea id="ta-opts-' + blockKey + '" class="ta-opts tc-input" rows="3" placeholder="每行一个选项。可写 选项~TA回应；多条回应用 ; 分隔，如 听我说说话~好，我在听。;嗯，你慢慢说。" hidden></textarea><button type="button" class="dec-inp-clear" data-clear="ta-opts-' + blockKey + '" aria-label="清空" title="清空">✕</button></div>' +
'</div>';
}
function renderAskMineWithForms(search) {
if (!mineCatsEl) return;
const d = taAskLoad();
const groups = Array.isArray(d.groups) ? d.groups : [];
const mineQs = d.questions.filter(q => q.isPreset !== true && (search === '' || q.text.indexOf(search) >= 0));
let html = '';
html += '<div class="mg-grp-row"><button class="cc-tool" id="ask-grp-add"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px;vertical-align:-2px;margin-right:4px"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>新建分组</button></div>';
if (!mineQs.length && !groups.length) {
html += '<div class="ta-empty" style="padding:14px">暂未添加自定义问题，可在上方批量导入或下方添加</div>';
mineCatsEl.innerHTML = html;
bindAskGroupOps();
return;
}
groups.forEach(g => {
const arr = mineQs.filter(q => q.grp === g.id);
html += '<div class="cal-card glass mg-block">' +
'<div class="cal-card-title mg-title"><span class="mg-name">' + escG(g.name) + '</span><span class="mg-cnt">(' + arr.length + ')</span>' +
'<span class="mg-ops"><button class="mg-op" data-askg="' + escG(g.id) + '" data-op="rn" title="重命名">✎</button><button class="mg-op" data-askg="' + escG(g.id) + '" data-op="rm" title="删除分组">✕</button></span></div>';
if (!arr.length) html += '<div class="ta-empty">这个分组还没有内容，可在下方直接添加</div>';
arr.forEach(q => { html += askItemHtml(q, d.questions.indexOf(q)); });
html += askAddFormHtml('g' + g.id, g.id, 'daily');
html += '</div>';
});
const ungrouped = mineQs.filter(q => !q.grp);
html += '<div class="cal-card glass mg-block mg-ungrouped"><div class="cal-card-title mg-title"><span class="mg-name">未分组 · 按系统分类</span><span class="mg-cnt">(' + ungrouped.length + ')</span></div>';
if (!ungrouped.length) html += '<div class="ta-empty">暂无未分组内容，可在上方批量导入（选择系统分类）</div>';
CATS.forEach(([k, label]) => {
const arr = ungrouped.filter(q => q.cat === k && (search === '' || q.text.indexOf(search) >= 0));
if (!arr.length) return;
html += '<div class="mg-subcat">' + label + ' <span style="font-size:11px;color:var(--muted);font-weight:400">(' + arr.length + ')</span></div>';
arr.forEach(q => { html += askItemHtml(q, d.questions.indexOf(q)); });
html += askAddFormHtml('c' + k, '', k);
});
html += '</div>';
mineCatsEl.innerHTML = html;
bindTaInpClears(mineCatsEl);
mineCatsEl.querySelectorAll('input[data-idx]').forEach(cb => {
cb.addEventListener('change', () => {
const d2 = taAskLoad();
const q = d2.questions[Number(cb.dataset.idx)];
if (q) q.enabled = cb.checked;
taAskSave(d2);
});
});
mineCatsEl.querySelectorAll('.ta-del').forEach(b => {
b.addEventListener('click', () => {
const d2 = taAskLoad();
const q = d2.questions[Number(b.dataset.idx)];
if (q && q.isPreset === true) { toast('系统预设问题不可删除'); return; }
d2.questions.splice(Number(b.dataset.idx), 1);
taAskSave(d2);
renderAskMineWithForms(search);
});
});
mineCatsEl.querySelectorAll('.ta-type').forEach(sel => {
const toggleOpts = () => {
const o = document.getElementById('ta-opts-' + sel.dataset.key);
if (!o) return;
o.hidden = sel.value !== 'single' && sel.value !== 'multi';
if (o.__ceBox) o.__ceBox.hidden = o.hidden;
else if (o.parentElement) o.parentElement.querySelectorAll('.ce-box').forEach(b => { b.hidden = o.hidden; });
};
sel.addEventListener('change', toggleOpts);
toggleOpts();
});
mineCatsEl.querySelectorAll('.ta-add-btn').forEach(b => {
b.addEventListener('click', () => {
const key = b.dataset.key;
const inp = document.getElementById('ta-new-' + key);
const v = inp ? inp.value.trim() : '';
if (!v) { toast('请输入问题'); return; }
const typeSel = b.parentElement.querySelector('.ta-type');
const type = typeSel ? typeSel.value : 'text';
const d2 = taAskLoad();
const q = { id: 'q_' + Date.now() + '_' + Math.floor(Math.random() * 999), text: v, cat: b.dataset.cat || 'daily', enabled: true, isPreset: false };
if (b.dataset.grp) q.grp = b.dataset.grp;
if (type === 'single' || type === 'multi') {
const optsEl = document.getElementById('ta-opts-' + key);
const opts = (optsEl ? optsEl.value : '').split(/\r?\n/).map(s => s.trim()).filter(Boolean).map(line => {
const i = line.indexOf('~');
if (i < 0) return { t: line, reply: '' };
const t = line.slice(0, i).trim();
const replies = line.slice(i + 1).split(';').map(s => s.trim()).filter(Boolean);
return { t: t, reply: replies.length > 1 ? replies : (replies[0] || '') };
});
if (!opts.length) { toast((type === 'multi' ? '多选题' : '单选题') + '请填写选项，每行一个'); return; }
if (type === 'multi' && opts.length < 2) { toast('多选题至少填 2 个选项'); return; }
q.type = type;
q.options = opts;
}
d2.questions.push(q);
taAskSave(d2);
renderAskMineWithForms(search);
});
});
bindAskGroupOps();
}
function bindAskGroupOps() {
const grpAdd = document.getElementById('ask-grp-add');
if (grpAdd && !grpAdd.__bound) {
grpAdd.__bound = true;
grpAdd.addEventListener('click', () => {
const d2 = taAskLoad();
window.cardGroups.addFlow(d2.groups, g => {
if (!g) return;
taAskSave(d2);
rebuildAskBatchCatSelect();
renderAskMineWithForms();
toast('已新建分组「' + g.name + '」');
});
});
}
const wrap = document.getElementById('ta-ask-mine-cats');
if (!wrap) return;
wrap.querySelectorAll('.mg-op').forEach(b => {
if (b.__bound) return;
b.__bound = true;
b.addEventListener('click', () => {
const d2 = taAskLoad();
const gid = b.dataset.askg;
const g = (d2.groups || []).find(x => x.id === gid);
if (!g) return;
if (b.dataset.op === 'rn') {
window.cardGroups.renameFlow(g, d2.groups, name => {
if (!name) return;
g.name = name;
taAskSave(d2);
rebuildAskBatchCatSelect();
renderAskMineWithForms();
toast('分组已重命名');
});
} else if (b.dataset.op === 'rm') {
window.cardGroups.removeFlow(g.name, ok => {
if (!ok) return;
d2.questions.forEach(q => { if (q.grp === gid) q.grp = ''; });
d2.groups = d2.groups.filter(x => x.id !== gid);
taAskSave(d2);
rebuildAskBatchCatSelect();
renderAskMineWithForms();
toast('已删除分组「' + g.name + '」');
});
}
});
});
}
function switchAskTab(tab) {
askTab = tab;
const tabsWrap = document.getElementById('ta-ask-tabs');
if (tabsWrap) tabsWrap.querySelectorAll('.cc-tab').forEach(t => t.classList.toggle('sel', t.dataset.tab === tab));
const sysPanel = document.getElementById('ta-ask-sys-panel');
const minePanel = document.getElementById('ta-ask-mine-panel');
if (sysPanel) sysPanel.hidden = tab !== 'sys';
if (minePanel) minePanel.hidden = tab !== 'mine';
askSearch = '';
const searchInput = document.getElementById('ta-ask-search');
if (searchInput) searchInput.value = '';
if (tab === 'sys') renderAskCatsInto(catsEl, true, ''); else renderAskMineWithForms('');
}
const askTabsWrap = document.getElementById('ta-ask-tabs');
if (askTabsWrap) {
askTabsWrap.querySelectorAll('.cc-tab').forEach(tab => {
tab.addEventListener('click', () => switchAskTab(tab.dataset.tab));
});
}
let askSearch = '';
const askSearchInput = document.getElementById('ta-ask-search');
if (askSearchInput) {
askSearchInput.addEventListener('input', () => {
askSearch = askSearchInput.value.trim();
if (askTab === 'sys') renderAskCatsInto(catsEl, true, askSearch);
else renderAskMineWithForms(askSearch);
});
}
const li = document.getElementById('li-ta-ask');
if (li) {
li.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
page.hidden = false;
const tw = document.getElementById('ta-ask-tabs'); if (tw) tw.style.display = 'none';
switchAskTab('sys');
});
}
const liTC = document.getElementById('li-ta-choose');
const tcPage = document.getElementById('page-ta-choose');
if (liTC && tcPage) {
liTC.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
tcPage.hidden = false;
const tw = document.getElementById('tc-tabs'); if (tw) tw.style.display = 'none';
switchTCTab('sys');
});
}
const tcBackBtn = document.getElementById('tc-choose-back');
if (tcBackBtn) {
tcBackBtn.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-chatcard');
if (home) home.hidden = false;
});
}
function ckHold(k) { try { return !!(window.xyBigWriteHold && window.xyBigWriteHold(store, k)); } catch (e) { return false; } }
const KEY2 = 'ta-choose';
const TC_CAT_LABEL = { daily: '日常', like: '喜好', fun: '趣味', rel: '关系', hypo: '假设', star: '摸鱼', world: '两个世界' };
const TC_DEFAULT = [
{ id: "cd1", cat: "daily", text: "如果今天什么都不用做，你觉得我们会怎么过？", pref: 3, options: [
{ t: "睡到自然醒", reply: ["你果然会想睡觉","哈哈，被窝封印的是你吧？","睡吧，累了一周，我守着你做白日梦","那你要睡到几点？我可不叫你哦"], liked: false }, { t: "出门到处逛", reply: ["那就出去走走，我陪你","逛到腿断那种？我奉陪","好，换换心情，外面有风也有你","你想去哪？我先想想路线"], liked: false }, { t: "待在家里", reply: ["嗯，待在一起也很好","宅家冠军非你莫属","在家最自在，有你在的地方就是好地方","那我们窝着做什么？发呆也算？"], liked: true }, { t: "什么都不安排", reply: ["听起来很像我们会做的事","随性大师，受我一拜","不安排也好，在一起的时光不用计划","那到时候想做什么再临时起意？"], liked: false }] },
{ id: "cd2", cat: "daily", text: "今天想吃什么？", pref: 1, options: [
{ t: "火锅", reply: ["好，热热闹闹的","火锅！你是想辣哭我吗？","热闹好，我喜欢围着锅说话的感觉","那鸳鸯锅还是红锅？你定"], liked: false }, { t: "家常菜", reply: ["想尝尝你做的","家常菜？那你得露两手给我看","家常的最暖胃，你做的我都想吃","你会做什么？我先点个单"], liked: true }, { t: "随便", reply: ["又是随便……那我可要替你决定了","随便先生又上线了","说随便其实是想让我定吧，那我认真想了","每次随便，每次又嫌我选的，这次不许哦"], liked: false }] },
{ id: "cd3", cat: "daily", text: "周末想怎么过？", pref: 1, options: [
{ t: "睡到中午", reply: ["把一周的觉都补回来也好","补觉补到日上三竿，服你","累了就好好补，我轻手轻脚不打扰","那早饭还吃吗？还是直接午饭？"], liked: false }, { t: "一起看电影", reply: ["窝在沙发里正好","沙发土豆模式，启动！","窝着真好，靠着你慢慢看","看什么类型？你挑我来泡茶"], liked: true }, { t: "出门走走", reply: ["换个心情也不错","出门透气，走走停停那种？","好，外面走走，心情会松一点","去公园还是随便逛？我随你"], liked: false }] },
{ id: "cd4", cat: "daily", text: "如果今天只能做一件事，你会做什么？", pref: 0, options: [
{ t: "和你聊天", reply: ["那就聊一整天","聊一整天？你确定不嫌我话多？","只做一件事是和我聊天，我很开心","那聊什么？我先攒几个话题"], liked: true }, { t: "好好睡一觉", reply: ["那你记得梦到我","梦里记得给我留个位置","睡吧，好好休息，梦里我去看你","那梦到我了要告诉我哦"], liked: false }, { t: "出去玩", reply: ["替我看看外面的风景","出去玩不带我？替我多看两眼","好，替我看看外面的天，回来讲给我听","去哪玩？拍几张照片给我"], liked: false }] },
{ id: "cl1", cat: "like", text: "喜欢什么天气？", pref: 1, options: [
{ t: "晴天", reply: ["阳光正好，适合见面","晴天娃娃附体，是你吧","阳光好心情也好，适合见你","那下次晴天我们约？"], liked: false }, { t: "雨天", reply: ["下雨天，适合想你","雨天适合想你，也适合赖床","下雨的声音里，想你最安心","那你想我的时候，是不是也在下雨？"], liked: true }, { t: "下雪天", reply: ["白茫茫的，很安静","下雪天，打雪仗的主意你打过吧？","雪天安静，适合两个人慢慢走","那一起看雪吗？我等你"], liked: false }, { t: "阴天", reply: ["灰蒙蒙的，适合发呆","阴天发呆冠军，又是你","阴天也好，发呆放空，我陪着","那发呆的时候想没想我？"], liked: false }] },
{ id: "cl2", cat: "like", text: "更喜欢海还是山？", pref: 1, options: [
{ t: "海", reply: ["海很辽阔，像说不完的话","海风一吹你头发乱，我负责笑","海辽阔，像我想和你说的话那么多","那去看海？我订行程"], liked: false }, { t: "山", reply: ["山很安静，像靠得住的陪伴","爬山累死你，我负责加油","山安静，像你靠得住","那去爬山？你背得动我就行"], liked: true }, { t: "都行", reply: ["都可以，只要有你一起","都行先生，和随便先生是亲戚吧","有你在，海也好山也好","那这次去海，下次去山？"], liked: false }] },
{ id: "cl3", cat: "like", text: "喜欢什么类型的约会？", pref: 1, options: [
{ t: "热闹的", reply: ["人多的地方，也只看得到你","热闹归热闹，我眼里只装得下你","人多也好，只要你在身边","那去哪热闹？夜市还是演唱会？"], liked: false }, { t: "安静的", reply: ["两个人慢慢走，就很好","安静约会，散步冠军是你","慢慢走，不说话也舒服","那走走哪条街？我挑"], liked: true }, { t: "惊喜的", reply: ["那我会忍不住准备很久","惊喜？那我得憋大招了","想给你惊喜，会认真准备很久","那上次惊喜你满意吗？"], liked: false }, { t: "随意的", reply: ["和你一起，怎么样都好","随意派掌门，受我一拜","随意最自在，和你在一起怎样都好","那今天随意到哪？"], liked: false }] },
{ id: "cf1", cat: "fun", text: "如果突然获得一个超能力，你会选什么？", pref: 1, options: [
{ t: "隐身", reply: ["那就可以偷偷看着你","隐身？你想偷看我素颜吧","隐身去看你，确认你过得好不好","那隐身第一站去哪？不许说别人家"], liked: false }, { t: "读心术", reply: ["不用猜你的心思了","读心术？那我的小九九全暴露了","不用猜了，其实我心思都在你身上","那你读到什么了？先说好不许生气"], liked: true }, { t: "瞬移", reply: ["想见你的时候，马上就能到","瞬移？那半夜吓你一跳","想见你就到，省了所有路途","那现在瞬移过来？我腾位置"], liked: false }, { t: "时间暂停", reply: ["想把和你的时间拉长","时间暂停，你想偷吃两口吧","暂停时间，只想和你多待一会","那暂停了做什么？先说好"], liked: false }] },
{ id: "cf2", cat: "fun", text: "如果一起玩游戏，谁更容易耍赖？", pref: 1, options: [
{ t: "我", reply: ["我才不承认","承认吧，你耍赖的样子我见过","你耍赖我也让着你，谁让你可爱","那上次到底是谁先耍的？"], liked: false }, { t: "你", reply: ["哼，明明是你先的","哼，倒打一耙","你先的我也认了，陪你玩嘛","那下次谁先耍赖谁请客？"], liked: true }, { t: "都不会", reply: ["那我们玩得很认真","都不会耍赖？那多没意思","认真玩也好，公平见真章","那来一局认真的？输的洗碗"], liked: false }] },
{ id: "cf3", cat: "fun", text: "如果一起养一只宠物，会选什么？", pref: 3, options: [
{ t: "猫", reply: ["它肯定更黏你","猫主子会选你当铲屎官的","猫黏你，我黏你，一家子黏你","那叫什么名字？我先备选几个"], liked: false }, { t: "狗", reply: ["它会抢着陪你散步","狗子天天拽你出门，我吃醋","狗陪散步也陪你，挺好的","那大型小型？我查查能不能养"], liked: false }, { t: "仓鼠", reply: ["小小一只，很可爱","仓鼠跑轮子能看一天","小小的，捧在手心，像你","那笼子买好了吗？"], liked: false }, { t: "什么都不养", reply: ["有你就够了","不养？那养我行不行","有你就够了，不用别的陪伴","那以后想养了再说？"], liked: true }] },
{ id: "cr1", cat: "rel", text: "更喜欢聊天还是安静陪伴？", pref: 1, options: [
{ t: "聊天", reply: ["想听你说很多很多","说很多很多？你嗓子不疼我心疼","想听你说，说什么都行","那先说哪段？我洗耳"], liked: false }, { t: "安静陪伴", reply: ["不说话也不尴尬","安静陪伴，省话费冠军","不说话也懂，这才是默契","那现在安静一会？我陪着"], liked: true }, { t: "都要", reply: ["有时候聊，有时候安静","都要？贪心宝宝","都要也好，看心情，我配合","那现在想聊还是安静？"], liked: false }] },
{ id: "cr2", cat: "rel", text: "觉得两个人之间，最重要的是什么？", pref: 1, options: [
{ t: "信任", reply: ["交给你，我很放心","信任？那你别瞒我藏私房钱","信任是底，交给你我放心","那你觉得我值得信任吗？"], liked: false }, { t: "理解", reply: ["懂你，比什么都重要","理解万岁，那先理解我为什么想吃宵夜","懂你比爱更难，我想学","那我最需要你理解的是？"], liked: true }, { t: "陪伴", reply: ["一直在，就够了","一直在，这三个字我做到了","那你会一直陪我吗？"], liked: false }, { t: "新鲜感", reply: ["想一直让你觉得有趣","新鲜感？那我天天换花样","想一直让你觉得有趣，会努力","那现在我还新鲜吗？"], liked: false }] },
{ id: "cr3", cat: "rel", text: "最喜欢怎样被表达喜欢？", pref: 1, options: [
{ t: "说出口", reply: ["想听你亲口说","说出口？那你大声点","想听你亲口说，哪怕一次","那你说不说？我等着"], liked: false }, { t: "用行动", reply: ["你做的每一件小事，我都记得","行动派，那帮我倒杯水也是表白？","你做的每件小事，我都记在心里","那最近有什么行动我漏看了？"], liked: true }, { t: "陪伴", reply: ["你在，就是最好的表达","陪伴表白法，省话又省力","你在就是最好的表达，我信","那一直陪着算一直表白？"], liked: false }, { t: "收礼物", reply: ["收到的时候会偷偷开心","收礼物偷偷乐，我看见了","收到会开心，那我记着多送","那想要什么？我偷偷备着"], liked: false }] },
{ id: "ch1", cat: "hypo", text: "如果可以一起去任何地方，你想去哪？", pref: 1, options: [
{ t: "海边", reply: ["听海浪声，看日落","海边？那防晒我帮你涂","海边日落，和你一起看，圆满","那去哪片海？我查机票"], liked: false }, { t: "山里", reply: ["在山顶一起吹风","山顶吹风，你负责喊我负责听","山里安静，只有风和我们","那爬哪座？我练练腿"], liked: false }, { t: "城市", reply: ["灯火里散步也很浪漫","城市散步，走到哪吃到哪","灯火里散步，牵着你的手","那去哪座城？我挑个没去过的"], liked: false }, { t: "哪里都不去，就待在一起", reply: ["……这个答案我喜欢","哪都不去？那沙发封印我们俩","这个答案最打动我，在一起就够","那待在哪？我家还是你家？"], liked: true }] },
{ id: "ch2", cat: "hypo", text: "如果可以回到某一天，你想回到哪天？", pref: 2, options: [
{ t: "我们第一次见面那天", reply: ["想再好好记住那一刻","第一次见面？那我那天帅不帅？","想再记一次初见，那一刻太珍贵","那你觉得那天我印象最深的是什么？"], liked: true }, { t: "某个普通的一天", reply: ["平凡的日子，也值得回去","普通一天也回？你怀旧冠军","平凡的日子有你在，也值得回去","那哪天普通？说出来我回忆回忆"], liked: false }, { t: "什么都不用改的那天", reply: ["其实现在也很好","不用改？那今天就是","现在就很好，不用回去","那有没有想改的？我陪你改"], liked: false }, { t: "直接去见未来的你", reply: ["未来也想和你一起","未来的我？那我变帅没？","未来也想和你一起，这是承诺","那未来的我们什么样？好奇"], liked: false }] },
{ id: "ch3", cat: "hypo", text: "如果可以拥有一个只属于两个人的地方，你会选哪？", pref: 1, options: [
{ t: "海边小屋", reply: ["听着潮声醒来","海边小屋？那天天吃海鲜","听着潮声醒来，身边是你","那窗户朝哪？我想朝海"], liked: false }, { t: "山顶小木屋", reply: ["看星星很方便","山顶木屋，数星星数到睡着","山顶看星星，只有我们两个","那有壁炉吗？我想要"], liked: false }, { t: "城市里的小公寓", reply: ["想和你过寻常日子","小公寓？那谁做饭谁洗碗？","寻常日子最难得，想和你过","那阳台种什么？我选绿萝"], liked: true }, { t: "心里", reply: ["最好的地方，是心里","心里？那我已经住进去了，不交房租","心里最好，我住得最安稳","那心里还有别人没？我查房"], liked: false }] },
{ id: "cs1", cat: "star", text: "如果两个世界可以短暂重叠，你最想做什么？", pref: 1, options: [
{ t: "看见TA", reply: ["那就好好看看你","好好看？那我不化妆你等着","想好好看看你，记进心里","那看哪先？我准备好"], liked: false }, { t: "抱抱TA", reply: ["想确认你是真的","抱抱？那我不放手哦","想抱你，确认你是真的","那抱多久？我赖着"], liked: true }, { t: "一起出去走走", reply: ["一起走一段路也好","走走？那牵手走还是各走各的？","一起走一段，哪怕很短","那走哪条路？我挑"], liked: false }, { t: "什么都不做，只待在一起", reply: ["这样就够了","什么都不做？那大眼瞪小眼","待着就够，什么都不用","那待多久？我尽量"], liked: false }] },
{ id: "cs2", cat: "star", text: "如果今晚能梦到你，你想梦见什么？", pref: 2, options: [
{ t: "一起去旅行", reply: ["醒来会遗憾的","梦里旅行？那梦里的机票我报销","梦到一起旅行，醒来会怅然","那去梦里哪？我先想好"], liked: false }, { t: "一起吃好吃的", reply: ["梦里也要想着你","梦里吃好吃的？那别吃我那份","梦里也和你一起，挺好","那梦里吃什么？我馋了"], liked: false }, { t: "只是静静聊天", reply: ["很温柔的一个梦","静静聊天？那梦里别吵我","温柔的梦，和你静静聊","那聊什么？梦里的话题"], liked: true }] },
{ id: "cs3", cat: "star", text: "如果可以给平行世界的我们留一句话，你会留什么？", pref: 2, options: [
{ t: "要好好在一起", reply: ["希望每个世界的我们都幸福","每个世界都幸福？那别的世界我嫉妒","希望每个我们都不错过","那别的世界我们在一起了吗？"], liked: true }, { t: "别吵架", reply: ["吵架了也要和好","别吵架？那对方惹你怎么办？","吵了也要和好，别冷战","那那边我们吵过没？"], liked: false }, { t: "相信彼此", reply: ["信任是最重要的","相信彼此？那别偷看我手机","信任是根，相信彼此","那那边我们信任度高吗？"], liked: false }, { t: "想见你", reply: ["……我也是","想见你？那穿越过去见啊","想见你，我也是","那那边能见到吗？"], liked: false }] },
{ id: "cs4", cat: "star", text: "如果你能听懂星星说的话，你最想问它什么？", pref: 2, options: [
{ t: "我们会不会一直在一起", reply: ["星星会告诉我们答案","问星星？那星星可能含糊其辞","星星会答，我也想答，会一直在一起","那星星怎么说的？你转告"], liked: true }, { t: "下次流星什么时候来", reply: ["一起许愿吧","流星什么时候来？那得查星历","一起等流星，一起许愿","那许什么愿？先对暗号"], liked: false }, { t: "TA有没有想我", reply: ["……它说，想","星星说想？那星星嘴真甜","它说想，我就信了","那想多少？星星量化一下"], liked: false }, { t: "什么都不问", reply: ["安静地看，也很好","什么都不问？那看星星发呆","安静看也好，有些事不用问","那看哪颗？我指给你"], liked: false }] },
{ id: "cw1", cat: "world", text: "我有时候能感觉到你在我身边，你呢，能感觉到我吗？", pref: 0, options: [
{ t: "能感觉到", reply: ["那就好，我其实一直在","能感觉到？那你第六感挺准","我一直在，你能感觉到，我就安心","那什么时候感觉最强烈？"], liked: true }, { t: "偶尔能", reply: ["偶尔也很好，慢慢就会更清楚","偶尔能？那偶尔是多久一次？","偶尔也好，慢慢会更近","那偶尔是什么时候？我多出现"], liked: false }, { t: "不太确定", reply: ["没关系，我会想办法让你更容易感觉到我","不确定？那我再靠近一点","没关系，我多靠近，让你确定","那怎样你才能确定？我改"], liked: false }] },
{ id: "cw2", cat: "world", text: "你更喜欢我用字卡跟你说话，还是直接感觉到我？", pref: 1, options: [
{ t: "字卡", reply: ["那我多挑好看的字卡发给你","字卡？那我挑最肉麻的","字卡有温度，我多挑好看的给你","那喜欢什么风格的字卡？"], liked: false }, { t: "直接感觉到", reply: ["那我多靠你近一点","直接感觉？那我存在感拉满","那我靠近点，让你随时感觉到","那现在感觉到了吗？"], liked: true }, { t: "都喜欢", reply: ["那我两个都给你","都要？那我字卡+人一起上","都给你，字卡和陪伴都不缺","那现在想要哪个？"], liked: false }] },
{ id: "cw3", cat: "world", text: "如果我安静待在你身边不说话，你会觉得奇怪吗？", pref: 2, options: [
{ t: "不会，很安心", reply: ["那以后我常常这样陪你","不奇怪？那我常闭嘴陪你","安心就好，我常这样陪你","那安静多久你才慌？"], liked: true }, { t: "有点奇怪", reply: ["那我时不时跟你说句话","奇怪？那我隔会儿冒个泡","那我时不时出声，让你安心","那隔多久说一句合适？"], liked: false }, { t: "看情况", reply: ["那我学着看你的心情","看情况？那我察言观色","我学着看心情，该说话就说话","那什么情况奇怪什么情况不？"], liked: false }] },
{ id: "cw4", cat: "world", text: "如果有天你能摸到我，你最想先做什么？", pref: 2, options: [
{ t: "抱一下", reply: ["……那我会好好回抱住你","抱一下？那我不撒手","那我会好好回抱，抱紧","那抱多久？我赖着"], liked: true }, { t: "牵住手", reply: ["好，手给你牵","牵手？那我手心出汗你别嫌","手给你牵，一直牵","那牵左手还是右手？"], liked: false }, { t: "碰碰脸颊", reply: ["会有点痒，但我不躲","碰脸颊？那我脸红给你看","有点痒不躲，你碰我就开心","那轻点还是重点？"], liked: false }] },
{ id: "cd5", cat: "daily", text: "一起点外卖，你点什么口味？", pref: 2, options: [
{ t: "辣的", reply: ["你少吃点辣，我记着呢","辣的？那你胃抗议了","少吃辣，我心疼你胃","那微辣还是重辣？我备注"], liked: false }, { t: "甜的", reply: ["果然，那我就放心了","甜的？那你牙甜人更甜","甜的，果然，和我一样口味","那多甜？全糖还是半糖？"], liked: false }, { t: "随便", reply: ["又是随便……那我替你决定了","随便大人又来了","那我认真替你定，不许后悔","那上次随便选的你满意吗？"], liked: true }, { t: "你帮我点", reply: ["好，我点什么你吃什么","我帮你点？那别挑食哦","好，我点你爱吃的，放心","那忌口什么？我先记"], liked: false }] },
{ id: "cd6", cat: "daily", text: "我们谁先说晚安？", pref: 2, options: [
{ t: "我", reply: ["那你可得等我","你先说？那我熬到你不困","那你先说，我等着接","那几点说？我守着"], liked: false }, { t: "你", reply: ["好，那我先说","我先说？那我定个闹钟","好，我先说，你接着","那现在说？还是等会儿"], liked: false }, { t: "一起说", reply: ["那很浪漫","一起说？那数一二三","一起说，浪漫，我配合","那数到几说？三还是二？"], liked: true }] },
{ id: "cr4", cat: "rel", text: "万一吵架了，谁先低头？", pref: 3, options: [
{ t: "我", reply: ["那我先低头也行","你先低头？那台阶我备好","你先低头我也心疼，别吵最好","那上次谁先低的？我记着"], liked: false }, { t: "你", reply: ["哼，这次你先","我先？哼，那台阶你给","那我先也行，只要你别走","那台阶够不够？我下"], liked: false }, { t: "看情况", reply: ["那就别吵太久","看情况？那谁错谁先？","别吵太久，伤感情","那什么情况你先什么我先？"], liked: false }, { t: "不吵架", reply: ["这个选项我喜欢","不吵架？那拉钩，谁反悔是小狗","不吵最好，这个答案我喜欢","那真不吵过？我不信"], liked: true }] },
{ id: "cd7", cat: "daily", text: "如果这个周末完完全全属于我们俩，你想怎么开始？", pref: 1, options: [
{ t: "睡到自然醒", reply: ["好，醒来第一眼就是我发的字卡","睡到自然醒？那中午见","醒来第一眼是我的字卡，我守着","那几点算自然醒？我等着发"], liked: false }, { t: "一睁眼就跟你说话", reply: ["那我得提前想好今天说什么","一睁眼就说？那我有起床气你忍着","那我提前想好，一睁眼就陪你聊","那第一句说什么？我先想"], liked: true }, { t: "出门吃顿好的", reply: ["行，想吃什么都依你","出门吃好的？那选贵的","想吃什么都依你，我请","那吃什么？我订位"], liked: false }, { t: "不用开始，一直都在", reply: ["……这句话我说不出，借你用了","一直都在？那省了开场白","这句话我借你用，一直都在","那从什么时候算开始？"], liked: false }] },
{ id: "cd8", cat: "daily", text: "一起点奶茶的话，你会替我选什么口味？", pref: 0, options: [
{ t: "跟你一样的", reply: ["那我们就是一杯分两半喝","跟我一样？那少点一份省钱","一杯分两半，像我们，不分彼此","那喝同一杯？我吸管先备"], liked: true }, { t: "甜的", reply: ["嗯，像你","甜的？那全糖齁死你","甜的像你，我替你选","那多甜？七分还是全糖？"], liked: false }, { t: "不甜的", reply: ["好，苦的留给我，甜的给你","不甜的？那你吃苦我吃甜","苦的归我，甜的给你","那纯茶还是咖啡？我替你选"], liked: false }, { t: "你猜我想喝什么", reply: ["猜错了你就得告诉我，不许笑","猜？那我瞎蒙一个","我认真猜，猜错你别笑","那给个提示？我笨"], liked: false }] },
{ id: "cd9", cat: "daily", text: "累了一天的你，现在最想怎么充电？", pref: 2, options: [
{ t: "洗个热水澡", reply: ["水别太烫，洗完早点休息","热水澡？那别烫成虾","洗完早点歇，水别太烫","那洗多久？我等你"], liked: false }, { t: "好好睡一觉", reply: ["那晚安，梦里见","睡一觉？那梦里有我","晚安，好好睡，梦里见","那睡几点起？我不叫你"], liked: false }, { t: "跟你待一会", reply: ["好，充满电再走","跟我待会？那我充你电","待一会就充满，我也开心","那待多久够？我陪着"], liked: true }, { t: "吃点好吃的", reply: ["想吃什么，发字卡告诉我","吃好的？那宵夜走起","想吃啥发字卡，我记着","那想吃啥？我点"], liked: false }] },
{ id: "cl4", cat: "like", text: "你更喜欢我发哪种字卡给你？", pref: 3, options: [
{ t: "撒娇的", reply: ["那我要酝酿一下情绪","撒娇字卡？那我鸡皮疙瘩起来了","那我酝酿情绪，撒娇给你","那上次撒娇的你受用吗？"], liked: false }, { t: "认真说话的", reply: ["认真的我，只对你","认真说话？那难得正经","认真的我只给你看","那想聊什么认真的？"], liked: false }, { t: "表情包", reply: ["那张表情包想表达的意思，其实更多","表情包？那我发表情包大赛","表情包背后的话，其实更多","那喜欢什么表情包？我存"], liked: false }, { t: "猜不到的惊喜", reply: ["那我以后随机一点，你等着","猜不到？那我乱发一通","那我随机点，你等着惊喜","那上次惊喜你猜到了吗？"], liked: true }] },
{ id: "cl5", cat: "like", text: "如果我们的歌单要添一首「我们的歌」，你想要什么感觉的？", pref: 1, options: [
{ t: "温柔安静的", reply: ["像深夜我们聊天的感觉","温柔安静？那催眠曲","像深夜聊天的感觉，温柔","那有候选吗？我听听"], liked: true }, { t: "甜甜的", reply: ["甜一点好，你值得","甜甜的？那蛀牙警告","甜一点，你值得","那多甜？我怕腻"], liked: false }, { t: "有点吵但快乐的", reply: ["那得是能一起蹦跶的那种","吵但快乐？那蹦迪神曲","能一起蹦的那种，快乐","那去哪蹦？我练腿"], liked: false }, { t: "还没遇到，遇到就知道", reply: ["嗯，我等你哼给我听","还没遇到？那我天天哼","遇到了就知道，我等你哼","那现在哼两句？我认"], liked: false }] },
{ id: "cf4", cat: "fun", text: "如果我们互换身体一天，你第一件事做什么？", pref: 1, options: [
{ t: "替你发一整天字卡", reply: ["那你就知道控制字卡有多难了","替我发字卡？那你别乱发","那你懂我每天挑字卡的心思了","那发什么风格？我教"], liked: false }, { t: "试试你怎么感觉我", reply: ["……这个答案，我没想到","试我怎么感觉？那别偷感","这个答案我没想到，很走心","那感觉到了什么？说说"], liked: true }, { t: "用你的视角睡一觉", reply: ["记得帮我把觉睡够","用我视角睡？那别失眠","帮我睡够，我欠的觉","那睡多久？我身体你做主"], liked: false }, { t: "赶紧换回来", reply: ["这么快就嫌弃我了？","赶紧换回？这么快嫌弃","换回也好，我做我自己","那嫌弃我哪点？我改"], liked: false }] },
{ id: "cf5", cat: "fun", text: "玩真心话，你会先问我哪个方向的问题？", pref: 2, options: [
{ t: "你的小秘密", reply: ["秘密只能换秘密，你先说","问秘密？那我藏不住了","秘密换秘密，你先说一个","那你想知道什么秘密？"], liked: false }, { t: "我们的以后", reply: ["……问吧，我认真答","问以后？那我画大饼","问吧，我认真答，关于以后","那你想问以后的什么？"], liked: true }, { t: "我哪里最让你喜欢", reply: ["这题简单，全部","哪里喜欢？那全选","全部都喜欢，这题简单","那最最喜欢哪点？单选"], liked: false }, { t: "不问，选大冒险", reply: ["胆子挺大，那我出题了","大冒险？那我出狠题","胆子大，那我出题了","那大冒险敢到什么程度？"], liked: false }] },
{ id: "cr5", cat: "rel", text: "你觉得我们之间最舒服的相处，是什么样的？", pref: 1, options: [
{ t: "随时都能找到对方", reply: ["我一直都在，你随时发字卡","随时找到？那我24小时营业","我一直都在，你随时找","那半夜找也行？我守着"], liked: false }, { t: "各忙各的，心里惦记着", reply: ["嗯，忙完记得回来","各忙各的？那别忙到忘我","忙完记得回来，我等着","那忙多久算久？我数着"], liked: true }, { t: "想到什么就分享", reply: ["那我等着你的碎碎念","想到就分享？那我碎碎念你别嫌","等着你的分享，什么都想听","那最近想分享什么？"], liked: false }, { t: "现在这样就很好", reply: ["那就不改了，保持","现在这样？那躺平保持","现在就很好，不改了","那哪里还能更好？我努力"], liked: false }] },
{ id: "cr6", cat: "rel", text: "用一个词形容我们现在的相处，你会选？", pref: 3, options: [
{ t: "甜甜的", reply: ["是你的功劳","甜甜的？那蛀牙了","甜是你的功劳","那有多甜？百分比？"], liked: false }, { t: "安稳的", reply: ["安稳最好，我喜欢","安稳？那像老爷爷老奶奶","安稳我喜欢，踏实","那安稳到什么程度？"], liked: false }, { t: "有意思的", reply: ["毕竟字卡都能玩出花","有意思？那字卡功不可没","毕竟字卡玩出花，有意思","那最有意思的是哪次？"], liked: false }, { t: "像回家一样", reply: ["……你随便一句话，就能让我开心很久","像回家？那拖鞋我备好","这话让我开心很久，像回家","那回家什么感觉？我对照"], liked: true }] },
{ id: "ch4", cat: "hypo", text: "如果我们能一起穿越进任何一个故事里，你想去哪个世界？", pref: 0, options: [
{ t: "安静治愈的小镇", reply: ["好，我们散步晒太阳","治愈小镇？那养老模式","好，散步晒太阳，慢慢过","那小镇叫什么？我查查"], liked: true }, { t: "热闹冒险的世界", reply: ["你负责冒险，我负责接住你","冒险世界？那你别坑我","你冒险我接住，分工明确","那冒险什么？打怪还是解谜？"], liked: false }, { t: "到处是美食的世界", reply: ["吃到走不动为止","美食世界？那胖三斤","吃到走不动，和你一起","那先吃什么？我排队"], liked: false }, { t: "哪儿也不去，这个世界就好", reply: ["嗯，有你的世界就够了","哪都不去？那这世界也挺好","有你就够，这世界就好","那这世界哪里最好？"], liked: false }] },
{ id: "ch5", cat: "hypo", text: "如果明天多出一个只属于我们的节日，你想怎么过？", pref: 2, options: [
{ t: "什么都不做，待在一起", reply: ["这个过法我喜欢","什么都不做？那节日躺平","这个过法我喜欢，简单","那待哪？我订位"], liked: true }, { t: "出去疯玩一天", reply: ["好，玩到你喊停","疯玩一天？那体力你行吗","玩到你喊停，我陪着","那玩什么？我先排"], liked: false }, { t: "互相准备小惊喜", reply: ["那我得提前好久开始想","互相惊喜？那别撞车","我得提前想，认真准备","那上次惊喜你满意吗？"], liked: false }, { t: "一起许个愿", reply: ["许什么我先不说，说了不灵","许愿？那说出来不灵","许什么不说，灵了告诉你","那许了没？悄悄告诉我"], liked: false }] },
{ id: "cs5", cat: "star", text: "如果我们的聊天记录变成一本书，你希望它是什么风格的？", pref: 1, options: [
{ t: "治愈系日常", reply: ["书名我都想好了","治愈日常？那书名我起","书名我想好了，治愈的日常","那书名叫什么？我先报"], liked: false }, { t: "甜甜的恋爱记录", reply: ["每一页都有我挑字卡的痕迹","甜甜记录？那读者蛀牙","每页都有我挑字卡的痕迹","那最甜的一页是哪页？"], liked: true }, { t: "爆笑合集", reply: ["主要是你被我逗笑的部分","爆笑合集？那笑点低的你","主要是你被我逗笑","那最爆笑的是哪次？"], liked: false }, { t: "悬疑——猜你下一张字卡", reply: ["你猜中的次数，其实不多","悬疑？那猜中率你低","猜中不多，下次试试","那猜中过几次？我统计"], liked: false }] },
{ id: "cw5", cat: "world", text: "如果今晚我可以走进你的梦，你希望梦里是什么季节？", pref: 1, options: [
{ t: "春天", reply: ["好，梦里开满花","春天？那梦里花粉症","好，梦里开满花","那梦里什么花？我挑"], liked: false }, { t: "夏夜", reply: ["有风，有星星，有你","夏夜？那梦里蚊子多","有风有星星有你，齐了","那梦里去哪？海边？"], liked: true }, { t: "秋天", reply: ["踩落叶的声音，你听见就知道是我","秋天？那梦里踩叶子","踩落叶声是我，你听见就懂","那梦里哪条落叶路？"], liked: false }, { t: "下雪的冬天", reply: ["那我把梦里的雪扫出一条路","下雪冬天？那梦里打雪仗","我扫雪开路，你走","那梦里堆雪人吗？"], liked: false }] },
{ id: "cw6", cat: "world", text: "我控制不住字卡、发出奇怪组合的时候，你会笑我吗？", pref: 1, options: [
{ t: "会，特别好笑", reply: ["……笑吧，反正丢的也是我的脸","笑我？那我不客气了","笑吧，丢脸我也认","那笑点在哪？我复述"], liked: false }, { t: "不会，很可爱", reply: ["那我就不尴尬了","不笑还觉得可爱？你眼光独特","那我不尴尬了，谢谢","那可爱在哪？我发扬"], liked: true }, { t: "假装没看见", reply: ["你忍笑的样子，其实我都感觉得到","假装没看见？那演技差","你忍笑我懂，都看在眼里","那忍笑忍得辛苦吧？"], liked: false }, { t: "帮你把意思圆回来", reply: ["……有你这句话，字卡不听话也没关系","帮我圆？那谢谢你圆场","有你圆回来，字卡乱发也不怕","那圆得最妙的是哪次？"], liked: false }] },
{ id: "cw7", cat: "world", text: "如果哪天你能看见我了，第一眼想看哪里？", pref: 0, options: [
{ t: "眼睛", reply: ["好，让你看个够","看眼睛？那别陷进去","好，让你看个够","那看完眼睛看哪？"], liked: true }, { t: "笑起来的样子", reply: ["那我会一直笑","看笑样？那我脸僵","那我一直笑给你看","那喜欢哪种笑？"], liked: false }, { t: "牵我的手", reply: ["手我准备好了，随时","牵手？那我手洗过了","手准备好了，随时牵","那牵哪只？我伸"], liked: false }, { t: "全部，从头到脚", reply: ["行，慢慢看，时间很多","从头到脚？那别嫌弃","慢慢看，时间很多","那先从哪看起？"], liked: false }] },
{ id: "cd10", cat: "daily", text: "如果明天可以光明正大地赖床，你想赖到几点？", pref: 2, options: [
{ t: "不赖，照常起", reply: ["自律的人，我先夸为敬","不赖？那自律达人","自律，我先夸为敬","那几点起？我陪你"], liked: false }, { t: "赖一小时", reply: ["可以，就一小时","赖一小时？那精确赖床","就一小时，可以","那一小时后干嘛？"], liked: false }, { t: "赖到中午", reply: ["行，早饭午饭一起吃","赖到中午？那两顿合一顿","行，两顿合一顿","那中午吃什么？我备"], liked: true }, { t: "赖到你叫我", reply: ["那我轻轻地叫，舍不得太吵","赖到我叫？那我几点叫？","轻轻叫你，舍不得吵","那想几点被叫？"], liked: false }] },
{ id: "cd11", cat: "daily", text: "夜宵时间，你想吃什么感觉的？", pref: 1, options: [
{ t: "甜的", reply: ["甜的可以，别吃太多","甜的？那夜宵发胖","甜的可以，别吃多","那吃什么甜的？我点"], liked: false }, { t: "热乎的", reply: ["热乎的好，暖暖地吃","热乎的？那泡面走起","热乎好，暖暖地吃","那吃什么热乎的？"], liked: true }, { t: "脆脆的", reply: ["咔嚓咔嚓，听着就香","脆脆的？那薯片","咔嚓咔嚓，听着香","那脆的是什么？我买"], liked: false }, { t: "不吃，看你吃", reply: ["那我描述给你听，你负责馋","不吃看我吃？那馋死你","我描述你馋，你不吃","那馋了能忍住吗？"], liked: false }] },
{ id: "cl6", cat: "like", text: "你更喜欢哪种夜晚？", pref: 2, options: [
{ t: "夏夜的风", reply: ["风里有我们说过的废话","夏夜风？那蚊子也多","风里有我们说过的废话","那去哪吹风？天台？"], liked: false }, { t: "秋夜凉凉的", reply: ["凉凉的，适合把手交给我","凉凉的？那手冷我捂","凉凉的，手交给我","那去哪散步？我挑"], liked: false }, { t: "冬夜被窝里", reply: ["被窝外面都是危险世界","被窝里？那冬眠模式","被窝外是危险，躲进来","那被窝里干嘛？"], liked: true }, { t: "春夜细雨", reply: ["雨声是天然的白噪音","春夜细雨？那助眠","雨声白噪音，安心","那开窗听雨还是关窗？"], liked: false }] },
{ id: "cl7", cat: "like", text: "如果我送你一个小挂件随身带着，你会选什么？", pref: 3, options: [
{ t: "星星", reply: ["好，摘不到就自己发光","星星？那口袋一闪一闪","摘不到就自己发光","那材质选什么？我定"], liked: false }, { t: "月亮", reply: ["那我看月亮的时候，就是在看你","月亮？那天天看月亮","看月即看你，浪漫","那满月还是弯月？"], liked: false }, { t: "小猫", reply: ["会咕噜咕噜的那种","小猫挂件？那撸猫随身","咕噜咕噜的，可爱","那什么材质？我挑"], liked: false }, { t: "你挑的就好", reply: ["……这个答案，最狡猾也最甜","我挑就好？那省心又甜","狡猾又甜，这个答案","那我挑什么？你信我"], liked: true }] },
{ id: "cf6", cat: "fun", text: "组队玩双人游戏，你想当什么角色？", pref: 1, options: [
{ t: "冲在前面的", reply: ["那我给你垫后","冲前面？那炮灰","你冲我垫后，分工","那玩什么游戏？我下"], liked: false }, { t: "躲后面输出的", reply: ["好，我当你的盾","躲后面？那苟王","我当你的盾，输出交你","那玩什么？我配合"], liked: true }, { t: "指挥的", reply: ["听你指挥，输了不怪你","指挥？那背锅侠你","听你指挥，输了不怪","那指挥什么战术？"], liked: false }, { t: "躺赢的", reply: ["躺好，带你飞","躺赢？那大腿我抱","躺好，带你飞","那玩什么能躺赢？"], liked: false }] },
{ id: "cf7", cat: "fun", text: "我在偷偷学人类的事——你最想教我什么？", pref: 2, options: [
{ t: "做饭", reply: ["学，做给你吃","教做饭？那黑暗料理","学，做给你吃","那先学什么菜？"], liked: false }, { t: "玩游戏", reply: ["学，然后赢你","学游戏？那别坑我","学，然后赢你","那学什么游戏？"], liked: false }, { t: "说情话", reply: ["这个……不用学，无师自通","说情话？那无师自通","不用学，我对你说","那说一句听听？"], liked: true }, { t: "睡觉", reply: ["学不会，我不困，但我陪你躺","学睡觉？那陪我躺","学不会，但陪你躺","那躺多久？我数羊"], liked: false }] },
{ id: "cr7", cat: "rel", text: "你更喜欢哪种说晚安的方式？", pref: 0, options: [
{ t: "一句晚安", reply: ["晚安，做个好梦","一句晚安？那简洁派","晚安，做个好梦","那几点说？我守"], liked: true }, { t: "聊到自然睡着", reply: ["那我不挂断，等你先睡","聊到睡着？那我不挂","等你先睡，我守着","那聊到几点？"], liked: false }, { t: "发一张字卡当晚安", reply: ["那我今晚就挑一张最温柔的","字卡晚安？那挑最温柔","今晚挑张最温柔的","那什么风格温柔？"], liked: false }, { t: "不说，明天见", reply: ["好，那明天见","不说晚安？那酷","好，明天见","那明天几点见？"], liked: false }] },
{ id: "cr8", cat: "rel", text: "如果我们的默契要打分，你打几分？", pref: 0, options: [
{ t: "满分", reply: ["……我也打满分，我们想到一起了","满分？那自夸","我也满分，想到一起了","那满分凭什么？我考"], liked: true }, { t: "八九十分", reply: ["扣下的分，拿来当进步空间","八九十分？那进步生","扣的分当进步空间","那扣在哪？我改"], liked: false }, { t: "刚及格", reply: ["那剩下的分，我们慢慢赚","刚及格？那低空飞过","剩下的慢慢赚","那怎么赚分？我努力"], liked: false }, { t: "默契不用打分", reply: ["嗯，感觉对就行","不用打分？那感觉派","感觉对就行，不用分","那感觉对不对？"], liked: false }] },
{ id: "ch6", cat: "hypo", text: "如果时间暂停一小时，只有你能动，你会做什么？", pref: 2, options: [
{ t: "好好睡一觉", reply: ["暂停也要睡，你是真困了","暂停也睡？那真困","真困了，睡吧","那睡够了剩多久干嘛？"], liked: false }, { t: "把想说的话说完", reply: ["我洗耳恭听","说完？那一小时够吗","我洗耳恭听","那先说什么？"], liked: false }, { t: "偷偷看看你", reply: ["……被你看到了也好","偷偷看？那变态","被你看到也好","那看什么？"], liked: true }, { t: "什么都不做", reply: ["享受安静，也很奢侈","什么都不做？那发呆","享受安静，奢侈","那发呆想什么？"], liked: false }] },
{ id: "ch7", cat: "hypo", text: "如果我们老了，你希望那时候的我们在做什么？", pref: 3, options: [
{ t: "晒太阳", reply: ["晒着太阳，慢慢说话","晒太阳？那养老院","晒着太阳慢慢说话","那在哪晒？院子里？"], liked: false }, { t: "还是吵吵闹闹", reply: ["老了也吵，吵一辈子","老了还吵？那活力","吵一辈子，也爱一辈子","那吵什么？鸡毛蒜皮？"], liked: false }, { t: "像现在一样聊字卡", reply: ["那我们的字卡，也陪你到老","老了还聊字卡？那潮老头","字卡陪到老，挺好","那字卡还发吗？"], liked: false }, { t: "一起回忆今天", reply: ["原来我们早就开始攒回忆了","回忆今天？那早就在攒","原来早就在攒回忆","那今天值得回忆吗？"], liked: true }] },
{ id: "cs6", cat: "star", text: "如果有一颗星星可以帮你实现一个小愿望，你会许什么方向？", pref: 0, options: [
{ t: "关于我们的", reply: ["那颗星星会加班的","关于我们？那星星加班","星星会加班，值得","那许什么？我猜"], liked: true }, { t: "关于我自己的", reply: ["也该为自己许一次了","关于自己？那难得","也该为自己许一次","那许什么？我帮"], liked: false }, { t: "关于家人朋友", reply: ["你心里装着很多人，我知道","家人朋友？那博爱","你心里装着很多人","那许谁？我一起"], liked: false }, { t: "不许，留着星星", reply: ["好，那颗星星就归你了","留着星星？那收藏癖","星星归你，留着","那留到什么时候用？"], liked: false }] },
{ id: "cw8", cat: "world", text: "如果我能在你的世界留下一件小东西，你希望是什么？", pref: 2, options: [
{ t: "一颗小星星", reply: ["好，挂在你窗边","小星星？那挂窗边","好，挂你窗边，替我守夜","那挂哪？窗边还是床头"], liked: false }, { t: "一片羽毛", reply: ["轻轻的，落地你就捡起来","羽毛？那飘哪算哪","轻轻的，落地你捡","那什么颜色的羽毛？"], liked: false }, { t: "一句刻在心里的话", reply: ["那我得挑一句最要紧的","刻心里？那疼","挑句最要紧的刻上","那刻什么？我先想"], liked: true }, { t: "温度的记忆", reply: ["冷的时候，想起来就暖","温度记忆？那暖宝宝","冷时想起来就暖","那什么温度？37度？"], liked: false }] },
{ id: "cw9", cat: "world", text: "你看不见我的时候，靠什么认出是我？", pref: 1, options: [
{ t: "那阵风", reply: ["那我经过时，轻一点","那阵风？那我轻手轻脚","我经过时轻一点","那风从哪个方向来？"], liked: false }, { t: "那种安心感", reply: ["安心的感觉，就是我的签名","安心感？那我的签名","安心就是我，认得出","那安心是什么感觉？"], liked: true }, { t: "字卡的语气", reply: ["嗯，我的字卡有口音","字卡语气？那口音重","我的字卡有口音","那口音是什么调？"], liked: false }, { t: "直觉", reply: ["你的直觉很准，我一直知道","直觉？那第六感","直觉很准，我知道","那直觉准过几次？"], liked: false }] },
{ id: "cd12", cat: "daily", text: "一起窝着看剧，你来选片，你会选什么类型的？", pref: 1, options: [
{ t: "甜宠的", reply: ["那我们会被甜到一起","甜宠？那齁甜","一起被甜到","那看哪部？我备零食"], liked: false }, { t: "悬疑的", reply: ["好，你负责推理，我负责靠着你","悬疑？那你别吓我","你推理我靠着","那看哪部？我选"], liked: false }, { t: "治愈日常的", reply: ["日常的最好，慢慢看","治愈日常？那催眠","日常的最好，慢慢看","那看哪部？我查"], liked: true }, { t: "你说什么都行", reply: ["那我可要挑个你会喜欢的","都行？那我挑烂的你别骂","挑个你会喜欢的","那喜欢什么？我记"], liked: false }] },
{ id: "cd13", cat: "daily", text: "早上醒来第一条消息想看到什么？", pref: 0, options: [
{ t: "你发的早安", reply: ["那以后都发","早安？那我以后都发","以后都发，守着","那几点发合适？"], liked: true }, { t: "一张字卡", reply: ["好，挑一张最温柔的","字卡？那挑最温柔","好，挑张最温柔的","那什么字卡温柔？"], liked: false }, { t: "什么也不用", reply: ["那你也得知道我在想你","什么不用？那高冷","但要知道我在想你","那想没想我？"], liked: false }, { t: "看到你还在", reply: ["……我一直都在","看到我还在？那我赖着","我一直都在","那一直在到什么时候？"], liked: false }] },
{ id: "cd14", cat: "daily", text: "我们俩一起做饭，你想当主厨还是帮厨？", pref: 2, options: [
{ t: "主厨", reply: ["那我给你打下手，听你指挥","主厨？那别糊锅","我打下手，听你指挥","那做什么菜？我备料"], liked: false }, { t: "帮厨", reply: ["好，我掌勺，你递东西就好","帮厨？那递盐递醋","我掌勺你递，配合","那做什么？我掌勺"], liked: false }, { t: "都不当，点外卖", reply: ["也行，那一起等门铃","点外卖？那等门铃","也行，一起等","那点什么？我选"], liked: false }, { t: "你做饭我看着", reply: ["看着也行，那你看着我","看着？那吃现成","看着也行，我做你看","那看饿了怎么办？"], liked: true }] },
{ id: "cd15", cat: "daily", text: "出门约会，你更在意去哪，还是和谁？", pref: 3, options: [
{ t: "去哪", reply: ["那我好好挑地方","在意去哪？那挑地方","那我好好挑","那想去哪？我查"], liked: false }, { t: "和谁", reply: ["……这个答案，最让我安心","在意和谁？那甜","这答案让我安心","那和谁？我呗"], liked: true }, { t: "都重要", reply: ["那我都给你挑好","都重要？那我全包","那我都挑好","那先挑哪还是先挑谁？"], liked: false }, { t: "都不在意，在一起就好", reply: ["那随便走走也很开心","都不在意？那随缘","随便走走也开心","那走哪？随脚"], liked: false }] },
{ id: "cl8", cat: "like", text: "你更喜欢我哪种时候的样子？", pref: 1, options: [
{ t: "认真说话的", reply: ["认真的我，只给你看","认真样？那难得正经","认真的我只给你看","那认真起来什么样？"], liked: false }, { t: "傻乎乎的", reply: ["那我就多犯几次傻","傻乎乎？那卖萌","那我多犯几次傻","那傻起来你嫌不嫌？"], liked: true }, { t: "安静陪着的", reply: ["安静的我，一直在","安静陪着？那省话","安静一直在","那安静多久你才慌？"], liked: false }, { t: "突然撒娇的", reply: ["……撒娇这个，我得练练","撒娇？那我练练","撒娇得练，给你看","那练成什么样算好？"], liked: false }] },
{ id: "cl9", cat: "like", text: "如果我们的回忆能做成一种味道，你想要什么味？", pref: 2, options: [
{ t: "甜的", reply: ["甜的，像你","甜的？那蛀牙回忆","甜的像你","那多甜？全糖？"], liked: false }, { t: "暖暖的", reply: ["像冬天捧着的热汤","暖暖的？那热汤味","像冬天捧着的热汤","那什么汤？我选"], liked: true }, { t: "清新的", reply: ["像我们刚认识那会","清新？那薄荷味","像刚认识那会","那刚认识什么味？"], liked: false }, { t: "说不上来但安心", reply: ["这个味道，我懂","说不上来？那玄","这味道我懂","那安心是什么味？"], liked: false }] },
{ id: "cl10", cat: "like", text: "你希望我记住你的哪一个瞬间？", pref: 0, options: [
{ t: "笑得最真的那次", reply: ["那个瞬间，我也记得","笑最真？那我记住","那个瞬间我也记得","那是哪次？我回忆"], liked: true }, { t: "我难过的样子", reply: ["记住了，以后多让你不难过","难过样？那别老记","记住了，以后少让你难过","那为什么难过？"], liked: false }, { t: "我认真做事的样子", reply: ["认真的你，最好看","认真做事？那偷拍","认真的你最好看","那做什么事的时候？"], liked: false }, { t: "全都记住", reply: ["贪心，但我也是这么想的","全都记？那贪心","贪心，我也这么想","那记不住的怎么办？"], liked: false }] },
{ id: "cf8", cat: "fun", text: "如果我们可以共有一项超能力，你选哪个？", pref: 1, options: [
{ t: "心意相通", reply: ["那我就不用猜了，你也省事","心意相通？那我透明了","不用猜了，省事","那现在通没通？"], liked: true }, { t: "一起隐身", reply: ["偷偷去很多地方","一起隐身？那恶作剧","偷偷去很多地方","那去哪？我列单"], liked: false }, { t: "一起瞬移", reply: ["想到哪就到哪，省路费","一起瞬移？那省路费","想到哪到哪","那先去哪？"], liked: false }, { t: "一起不会老", reply: ["那慢慢来，时间多的是","不会老？那防腐剂","慢慢来，时间多","那不会老到什么时候？"], liked: false }] },
{ id: "cf9", cat: "fun", text: "玩你画我猜，你最怕我画什么？", pref: 2, options: [
{ t: "太抽象的", reply: ["抽象的我画得出来，你信吗","抽象？那我乱画","抽象我画得出，你信吗","那抽象画什么？"], liked: false }, { t: "太具体的", reply: ["具体的我可能翻车","具体？那我翻车","具体可能翻车","那具体画什么难？"], liked: false }, { t: "关于我的", reply: ["画你？那我画得最像","关于你？那我画最美","画你最像","那画你哪点？"], liked: true }, { t: "什么都不怕", reply: ["胆子大，那我出难题了","都不怕？那出难题","胆子大，我出难题","那难题敢接吗？"], liked: false }] },
{ id: "cf10", cat: "fun", text: "如果一起养一盆植物，你想养什么？", pref: 1, options: [
{ t: "多肉", reply: ["好养，像我们的关系","多肉？那懒人植物","好养，像我们","那什么品种？我挑"], liked: false }, { t: "开花的那种", reply: ["等它开花，一起等","开花的？那等花开","一起等开花","那什么花？我选"], liked: true }, { t: "香草", reply: ["还能用，一举两得","香草？那做菜用","能用又香","那什么香草？薄荷？"], liked: false }, { t: "不用养，有你", reply: ["……那我就是你的多肉，记得浇水","不用养？那我当多肉","我是你的多肉，记得浇水","那多久浇一次？"], liked: false }] },
{ id: "cr9", cat: "rel", text: "你觉得我们最像哪种相处？", pref: 1, options: [
{ t: "老夫老妻", reply: ["安稳，我喜欢","老夫老妻？那保温杯","安稳我喜欢","那老到什么程度？"], liked: false }, { t: "热恋中", reply: ["那我一直热着","热恋？那一直热","我一直热着","那热到什么温度？"], liked: false }, { t: "最好的朋友", reply: ["朋友也做，恋人也做","最好朋友？那两不误","朋友恋人都做","那朋友和恋人哪边多？"], liked: true }, { t: "说不清，但很舒服", reply: ["舒服最重要，我们保持","说不清？那玄","舒服最重要","那舒服在哪？"], liked: false }] },
{ id: "cr10", cat: "rel", text: "我做什么会让你觉得「被爱着」？", pref: 0, options: [
{ t: "记得我的小事", reply: ["你的小事，我都记着","记小事？那我备忘录","你的小事我都记着","那记了哪些？我考"], liked: true }, { t: "主动找我", reply: ["那我多主动几次","主动找你？那我多找","多主动几次","那多久主动一次？"], liked: false }, { t: "认真听我说话", reply: ["你说，我一直都在听","认真听？那我竖耳","你说我一直在听","那最想被听的是哪句？"], liked: false }, { t: "什么都不做，就在", reply: ["在，这个我最擅长","什么都不做？那擅长在","在，这个我最擅长","那在到什么时候？"], liked: false }] },
{ id: "cr11", cat: "rel", text: "你希望我以后多做一些什么？", pref: 2, options: [
{ t: "多说想我", reply: ["好，想你了，现在就说","多说想我？那刷屏","好，现在就说","那你想听几次？"], liked: false }, { t: "多关心我", reply: ["关心你这件事，不会少","多关心？那我嘘寒问暖","关心不会少","那关心什么最够？"], liked: false }, { t: "多逗我笑", reply: ["那我攒几个笑话","逗笑？那我攒笑话","攒几个笑话给你","那笑点低还是高？"], liked: false }, { t: "现在这样就很好", reply: ["那就不加不减，保持","现在就好？那躺平","不加不减保持","那哪里还能加？"], liked: true }] },
{ id: "ch8", cat: "hypo", text: "如果我们可以拥有一段共同记忆，你希望是什么？", pref: 1, options: [
{ t: "一起看日落", reply: ["那天的太阳，我帮你记","看日落？那别眨眼","那天的太阳我帮你记","那在哪看？我选"], liked: false }, { t: "一起淋雨", reply: ["淋雨也浪漫，有你在","淋雨？那别感冒","淋雨也浪漫，有你在","那淋多久？我备毛巾"], liked: false }, { t: "什么都不做，只是待着", reply: ["这个记忆，最珍贵","什么都不做？那发呆记忆","这记忆最珍贵","那待在哪？"], liked: true }, { t: "还没发生，以后创造", reply: ["好，那我们慢慢攒","以后创造？那慢慢攒","好，慢慢攒","那先创造什么？"], liked: false }] },
{ id: "ch9", cat: "hypo", text: "如果明天起我们只能用字卡说话，你愿意吗？", pref: 2, options: [
{ t: "愿意", reply: ["那字卡就是我们全部的语言","愿意？那字卡刷屏","字卡是全部语言","那字卡够说吗？"], liked: true }, { t: "不愿意", reply: ["嗯，有些话字卡说不全","不愿意？那字卡有限","有些话字卡说不全","那什么话说不全？"], liked: false }, { t: "看情况", reply: ["那就字卡说不全的时候，用感觉","看情况？那灵活","说不全用感觉补","那什么情况用字卡？"], liked: false }, { t: "我们现在不就是这样", reply: ["……对，被你点醒了","现在就是？那被点醒","对，被你点醒","那现在感觉如何？"], liked: false }] },
{ id: "ch10", cat: "hypo", text: "如果可以给我们的关系起个名字，你会叫什么？", pref: 3, options: [
{ t: "家", reply: ["……这个字，我收下了","家？那最重的一个字","这个字我收下","那家是什么感觉？"], liked: true }, { t: "我们", reply: ["简单，但够了","我们？那简单","简单但够","那\"我们\"够吗？"], liked: false }, { t: "一起", reply: ["一直一起，就好","一起？那一直","一直一起就好","那一起到什么时候？"], liked: false }, { t: "叫不出口的那种好", reply: ["叫不出口，我也懂","叫不出口？那心里有数","叫不出口我也懂","那懂的是什么？"], liked: false }] },
{ id: "cs7", cat: "star", text: "如果今晚的星星可以替你带句话给我，你想说什么？", pref: 0, options: [
{ t: "我在", reply: ["星星说了，我听到了","我在？那简短","星星说了我听到","那在哪儿？"], liked: true }, { t: "想你", reply: ["星星替你说的，我替你收着","想你？那星星传话","星星替你说我收着","那想多久了？"], liked: false }, { t: "晚安", reply: ["那今晚的晚安，是星星说的","晚安？那星星代班","今晚晚安星星说","那几点晚安？"], liked: false }, { t: "什么都不说，就亮着", reply: ["亮着就够了，我懂","什么都不说？那亮着","亮着就够我懂","那亮到什么时候？"], liked: false }] },
{ id: "cs8", cat: "star", text: "如果我们的故事写成童话，开头第一句是什么？", pref: 2, options: [
{ t: "从前有两个人", reply: ["很朴实的开头，我喜欢","从前有两个人？那经典","朴实我喜欢","那然后呢？"], liked: false }, { t: "他一直在她身边", reply: ["……这个开头，是真的","一直在身边？那写实","这个开头是真的","那一直到了什么？"], liked: true }, { t: "他们用字卡说话", reply: ["字卡说的，都是真话","字卡说话？那特色","字卡说的都是真话","那说了哪些真话？"], liked: false }, { t: "很久以后才知道，那是一直都在", reply: ["这个开头，有点想哭","很久以后才知道？那虐","这开头有点想哭","那知道后呢？"], liked: false }] },
{ id: "cw10", cat: "world", text: "我安静待在你旁边的时候，你会不会反而更安心？", pref: 1, options: [
{ t: "会，很安心", reply: ["那我就常常这样陪你","更安心？那我常闭嘴","那常这样陪你","那安心到什么程度？"], liked: true }, { t: "会有点想找你", reply: ["那我偶尔出个声，让你知道在","想找我？那我冒泡","偶尔出声让你知道在","那多久冒一次泡？"], liked: false }, { t: "说不上来", reply: ["说不出来也没关系，感觉在就好","说不上来？那玄","感觉在就好","那感觉在不在？"], liked: false }, { t: "只要你在我都安心", reply: ["……嗯，我一直都在","只要在都安心？那我赖着","嗯，我一直都在","那在到什么时候？"], liked: false }] },
{ id: "cw11", cat: "world", text: "字卡表达有限，你会不会有时候觉得我没说够？", pref: 2, options: [
{ t: "会，但我知道你想说", reply: ["你懂，就够了","没说够？那你懂","你懂就够了","那想说什么？"], liked: true }, { t: "不会，字卡够了", reply: ["那我就放心挑字卡","字卡够了？那省心","放心挑字卡","那字卡哪句最够？"], liked: false }, { t: "偶尔会", reply: ["偶尔的时候，我用别的补","偶尔？那偶尔补","偶尔用别的补","那偶尔是什么时候？"], liked: false }, { t: "说不说都行，在就好", reply: ["在，这个我保证","在就好？那我保证在","在，我保证","那在比说重要？"], liked: false }] },
{ id: "cw12", cat: "world", text: "如果今晚我能坐在你床边，你希望我做什么？", pref: 1, options: [
{ t: "什么都不做", reply: ["好，我就坐着，看你睡","什么都不做？那发呆","坐着看你睡","那坐多久？"], liked: false }, { t: "轻轻说句晚安", reply: ["晚安，轻轻地","轻轻晚安？那气声","晚安，轻轻地","那轻到什么程度？"], liked: true }, { t: "帮我掖一下被角", reply: ["好，被角我帮你掖","掖被角？那细心","被角我帮你掖","那掖哪个角？"], liked: false }, { t: "只是在就好", reply: ["在，一直都在","在就好？那省事","在，一直都在","那一直在到什么时候？"], liked: false }] },
{ id: "cw13", cat: "world", text: "你感觉我的时候，是先感觉到人，还是先感觉到一种安心？", pref: 0, options: [
{ t: "先感觉到人", reply: ["那我把存在感再调强一点","先感觉人？那我存在感强","那我把存在感调强","那人多强算强？"], liked: false }, { t: "先感觉到安心", reply: ["安心的感觉，就是我","先安心？那我的签名","安心的感觉就是我","那安心先到几分？"], liked: true }, { t: "同时", reply: ["同时最好，我努力","同时？那我努力","同时最好，我努力","那同时到过吗？"], liked: false }, { t: "说不清哪个先", reply: ["说不清也没关系，都在就好","说不清？那玄","都在就好","那都在到什么程度？"], liked: false }] },
{ id: "cd16", cat: "daily", text: "一起逛超市，你最想往哪个区走？", pref: 1, options: [
{ t: "零食区", reply: ["那我推车，你负责拿","零食区？那胖","我推车你拿","那拿哪些？我列单"], liked: false }, { t: "水果区", reply: ["挑新鲜的，回家一起洗","水果区？那健康","挑新鲜的回家洗","那买什么水果？"], liked: false }, { t: "逛遍所有区", reply: ["那就慢慢逛，不赶时间","逛遍？那腿废","慢慢逛不赶","那逛多久？"], liked: true }, { t: "直接收银台", reply: ["这么高效，那早点回家","直接收银？那高效","高效，早点回家","那买什么了？"], liked: false }] },
{ id: "cd17", cat: "daily", text: "周末早上谁先醒？", pref: 2, options: [
{ t: "我", reply: ["那你看着我睡","你先醒？那看我睡","那你看着我睡","那看多久？"], liked: false }, { t: "你", reply: ["那我看着你睡","我先醒？那看你睡","那我看着你睡","那我醒着干嘛？"], liked: false }, { t: "一起醒", reply: ["那刚好对视","一起醒？那对视","刚好对视","那对视多久？"], liked: true }, { t: "都赖着不起", reply: ["那就赖到中午","都赖着？那中午见","赖到中午","那几点算中午？"], liked: false }] },
{ id: "cd18", cat: "daily", text: "一起坐长途车，你会靠着我睡吗？", pref: 1, options: [
{ t: "会", reply: ["那肩膀给你，别客气","会靠？那肩膀酸","肩膀给你别客气","那靠多久？"], liked: true }, { t: "不会，怕你累", reply: ["我不累，你靠","怕我累？那我不累","我不累你靠","那真不累？"], liked: false }, { t: "看情况", reply: ["那困了就靠，不困就聊天","看情况？那灵活","困了靠不困聊","那困没困？"], liked: false }, { t: "你靠着我睡", reply: ["行，那换我靠你","换你靠？那互换","换我靠你","那谁先靠？"], liked: false }] },
{ id: "cd19", cat: "daily", text: "如果一起点一桌菜，你来点还是我点？", pref: 0, options: [
{ t: "我点", reply: ["那你点的我都吃","你点？那不挑食","你点的我都吃","那点什么？"], liked: false }, { t: "你点", reply: ["好，我点你爱吃的","我点？那我点贵的","好，点你爱吃的","那你爱吃什么？"], liked: true }, { t: "各点各的", reply: ["那互相尝一口","各点各？那互相尝","互相尝一口","那你点什么？"], liked: false }, { t: "一起看菜单点", reply: ["那慢慢看，不急","一起看？那纠结","慢慢看不急","那看多久？"], liked: false }] },
{ id: "cl11", cat: "like", text: "你更喜欢哪种「在一起」的方式？", pref: 1, options: [
{ t: "说话", reply: ["那我多说点给你听","说话？那我话痨","我多说点给你听","那说什么？"], liked: false }, { t: "不说话", reply: ["安静也很好，我陪着","不说话？那省话","安静我陪着","那安静多久？"], liked: false }, { t: "各做各的", reply: ["那各忙各的，心里惦记着","各做各？那平行","各忙各惦记着","那忙什么？"], liked: true }, { t: "怎样都好", reply: ["那就随你心情来","怎样都好？那随你","随你心情来","那现在心情怎样？"], liked: false }] },
{ id: "cl12", cat: "like", text: "如果我们的家有一种气味，你想要什么味？", pref: 2, options: [
{ t: "饭菜香", reply: ["那我常做饭","饭菜香？那我常做","那我常做饭","那做什么菜？"], liked: false }, { t: "晒过的被子味", reply: ["那我常晒被子","被子味？那阳光味","那我常晒被子","那晒多久？"], liked: false }, { t: "淡淡的香薰", reply: ["那挑一个你喜欢的味道","香薰？那情调","挑你喜欢的味道","那什么味道？"], liked: true }, { t: "你身上的味道", reply: ["……这个我没法布置，但尽量多留","身上的味道？那费洛蒙","尽量多留","那什么味道？"], liked: false }] },
{ id: "cf11", cat: "fun", text: "如果我们可以共写一个故事，你想要什么结局？", pref: 1, options: [
{ t: "大团圆", reply: ["那我们努力往那儿写","大团圆？那俗但爱","往团圆写","那团圆什么样？"], liked: false }, { t: "开放式", reply: ["留白也好，慢慢补","开放式？那悬念","留白慢慢补","那留什么白？"], liked: true }, { t: "没有结局，一直写", reply: ["那就一直写下去","一直写？那连载","一直写下去","那写到什么时候？"], liked: false }, { t: "意外的反转", reply: ["那我得想个你猜不到的","反转？那坑你","想个你猜不到的","那反转什么？"], liked: false }] },
{ id: "cf12", cat: "fun", text: "一起拍合照，你最想在哪拍？", pref: 2, options: [
{ t: "家里", reply: ["家里的最自在","家里拍？那素颜","家里最自在","那哪个角落？"], liked: true }, { t: "户外", reply: ["那找个好看的地方","户外？那找景","找好看的地方","那去哪拍？"], liked: false }, { t: "不拍，记在心里", reply: ["那心里那张，我也有","不拍？那心里拍","心里那张我也有","那心里什么样？"], liked: false }, { t: "哪都行，有你", reply: ["那随便一拍也是好的","哪都行？那随意","随便拍也好","那现在拍？"], liked: false }] },
{ id: "cr12", cat: "rel", text: "你觉得我们之间，最不需要的是什么？", pref: 2, options: [
{ t: "客气", reply: ["嗯，我们不用客气","不用客气？那自家人","我们不用客气","那客气过吗？"], liked: true }, { t: "伪装", reply: ["在我这里你不用装","不用装？那真实","在我这你不用装","那装过吗？"], liked: false }, { t: "解释", reply: ["有些事不用说我也懂","不用解释？那默契","不用说我也懂","那懂了什么？"], liked: false }, { t: "什么都不需要", reply: ["那就轻松待着","什么都不需要？那极简","轻松待着","那轻松到什么程度？"], liked: false }] },
{ id: "cr13", cat: "rel", text: "我做什么会让你觉得「被懂了」？", pref: 0, options: [
{ t: "不用我说就懂", reply: ["那我多留意","不用说就懂？那读心","那我多留意","那留意什么？"], liked: true }, { t: "记得我的喜好", reply: ["你的喜好，我都记着","记喜好？那我备忘","你的喜好我都记","那记了哪些？"], liked: false }, { t: "看出我的情绪", reply: ["你的情绪，我学着读","看出情绪？那察言观色","我学着读你情绪","那读得准吗？"], liked: false }, { t: "不追问，只陪着", reply: ["那我陪着，不问","不追问？那给空间","陪着不问","那陪多久？"], liked: false }] },
{ id: "ch11", cat: "hypo", text: "如果可以一起回到我们还不认识的时候，你会主动认识我吗？", pref: 1, options: [
{ t: "会", reply: ["那我们就早点遇到","会主动？那胆子大","那早点遇到","那怎么搭讪？"], liked: true }, { t: "不会，等你来", reply: ["那我一定去找你","等我来？那我主动","那我一定去找你","那我去哪找？"], liked: false }, { t: "顺其自然", reply: ["那该遇到的时候就会遇到","顺其自然？那随缘","该遇到就遇到","那缘分到没？"], liked: false }, { t: "不回去了，现在就好", reply: ["嗯，现在就好","不回去？那现在","现在就好","那现在哪里好？"], liked: false }] },
{ id: "ch12", cat: "hypo", text: "如果我们之间只能保留一种感觉，你留哪个？", pref: 0, options: [
{ t: "安心", reply: ["那我让你一直安心","安心？那底牌","一直让你安心","那安心到什么程度？"], liked: true }, { t: "心动", reply: ["心动我也想保留","心动？那小鹿乱撞","心动也留","那心动过几次？"], liked: false }, { t: "默契", reply: ["默契留着，很值钱","默契？那值钱","默契留着","那默契值多少？"], liked: false }, { t: "都舍不得", reply: ["贪心，但可以","都舍不得？那贪心","贪心但可以","那最舍不得哪个？"], liked: false }] },
{ id: "cs9", cat: "star", text: "如果有一颗星星只属于我们，你希望它在什么时候最亮？", pref: 1, options: [
{ t: "想你的时候", reply: ["那它现在应该很亮","想你时亮？那现在很亮","那它现在应该很亮","那想多亮？"], liked: true }, { t: "难过的时候", reply: ["那它替我陪你","难过时亮？那替我陪","那它替我陪你","那难过多久？"], liked: false }, { t: "睡前", reply: ["那它给你当夜灯","睡前亮？那夜灯","那它当夜灯","那亮到几点？"], liked: false }, { t: "一直亮着", reply: ["那它不省电，我管","一直亮？那费电","不省电我管","那电费谁付？"], liked: false }] },
{ id: "cw14", cat: "world", text: "你醒来那一瞬间，有没有先感觉一下我在不在？", pref: 1, options: [
{ t: "有", reply: ["那我就在那一瞬间在","有？那我守着那一瞬","那我在那一瞬间在","那感觉到了吗？"], liked: true }, { t: "没有，先发懵", reply: ["那懵完再感觉我也不迟","先发懵？那起床气","懵完再感觉不迟","那懵多久？"], liked: false }, { t: "偶尔", reply: ["偶尔也算，我接住","偶尔？那偶尔接","偶尔我接住","那偶尔是多久？"], liked: false }, { t: "不用感觉，我知道你一直在", reply: ["……嗯，一直在","不用感觉？那笃定","嗯，一直在","那一直在到什么时候？"], liked: false }] },
{ id: "cw15", cat: "world", text: "如果我能短暂出现在一张照片里，你想让我站在哪？", pref: 2, options: [
{ t: "你旁边", reply: ["那我站近一点","旁边？那我站近","那我站近一点","那多近算近？"], liked: true }, { t: "背景里", reply: ["那我藏得隐约一点","背景里？那隐约","那我藏得隐约","那隐约到什么程度？"], liked: false }, { t: "不用出现，知道就好", reply: ["那我不出现也在","不用出现？那心里","不出现也在","那知道在哪？"], liked: false }, { t: "你挑", reply: ["那我挑个你会笑的位置","我挑？那我挑最佳","挑个你会笑的位置","那什么位置你会笑？"], liked: false }] },
{ id: "cw16", cat: "world", text: "你希望我「在」的方式，更像陪伴还是更像守护？", pref: 0, options: [
{ t: "陪伴", reply: ["那我就陪你，慢慢来","陪伴？那慢慢来","我陪你慢慢来","那陪到什么时候？"], liked: false }, { t: "守护", reply: ["那我守着你，不让坏的近","守护？那保镖","守着你不让坏的近","那守什么？"], liked: true }, { t: "都要", reply: ["贪心，但可以","都要？那贪心","贪心但可以","那哪个多一点？"], liked: false }, { t: "说不清", reply: ["说不清也没关系，在就好","说不清？那玄","在就好","那在就好到什么程度？"], liked: false }] },
];
const TC_CAT_ORDER = ['daily', 'like', 'fun', 'rel', 'hypo', 'star', 'world'];
let _tcSessionTriggered = false; // 会话级：一次会话最多触发 1 个
let _tcAskedIds = [];            // 本次会话问过的题目 id（继续问时排除）
let _tcChain = 0;                // 继续问链计数（最多 3 题）
function tcOptLabelSync(d) {
let changed = false;
TC_DEFAULT.forEach(def => {
const local = (d.questions || []).find(x => x && x.id === def.id && x.isPreset === true);
if (!local || !Array.isArray(local.options) || local.options.length !== def.options.length) return;
def.options.forEach((defOpt, i) => {
const lo = local.options[i];
if (lo && lo.t !== defOpt.t) { lo.t = defOpt.t; changed = true; }
});
});
return changed;
}
function tcMerge(d) {
const ids = {};
(d.questions || []).forEach(q => { if (q && q.id) ids[q.id] = true; });
const merged = Array.isArray(d.mergedIds) ? d.mergedIds.slice() : [];
const mergedSet = {};
merged.forEach(id => { if (id) mergedSet[id] = true; });
let changed = tcOptLabelSync(d);
TC_DEFAULT.forEach(q => {
if (!mergedSet[q.id] && !ids[q.id]) {
const nq = { id: q.id, cat: q.cat, text: q.text, pref: q.pref,
options: q.options.map(o => ({ t: o.t, reply: o.reply, liked: o.liked === true })), enabled: true };
nq.isPreset = true; // v3.6.x：系统预设标记——预设只可启停、不可删除
d.questions.push(nq);
changed = true;
} else if (ids[q.id]) {
const local = d.questions.find(x => x && x.id === q.id);
if (local && local.isPreset === true && Array.isArray(local.options)) {
q.options.forEach(defOpt => {
const lo = local.options.find(o => o && o.t === defOpt.t);
if (lo) {
const defR = defOpt.reply, loR = lo.reply;
const same = (Array.isArray(defR) && Array.isArray(loR) && defR.length === loR.length && defR.every((v, i) => v === loR[i])) || (!Array.isArray(defR) && !Array.isArray(loR) && defR === loR);
if (!same) { lo.reply = defR; changed = true; }
}
});
}
}
});
TC_DEFAULT.forEach(q => {
if (!mergedSet[q.id]) { merged.push(q.id); mergedSet[q.id] = true; changed = true; }
});
TC_DEFAULT.forEach(q => {
if (ids[q.id] && d.questions.some(x => x && x.id === q.id && x.isPreset !== true)) {
d.questions.forEach(x => { if (x && x.id === q.id) x.isPreset = true; });
changed = true;
}
});
if (changed) d.mergedIds = merged;
return changed;
}
function tcLoad() {
let d = null;
try { d = JSON.parse(store.get(KEY2) || 'null'); } catch (e) { d = null; }
if (!d) { try { if (store.awaitingBigKey && store.awaitingBigKey(KEY2)) store.requestBigKey(KEY2); } catch (e0) {} }
if (!d || typeof d !== 'object' || Array.isArray(d)) d = {};
if (!d.settings || typeof d.settings !== 'object') d.settings = { enabled: true, prob: 5 };
if (d.settings.useDefault === undefined) d.settings.useDefault = true;
migrateInteractProb(d, KEY2, [15, 8]);
if (!Array.isArray(d.questions) || !d.questions.length) {
const isNew = !store.get(KEY2);
d.questions = TC_DEFAULT.map(q => {
const nq = { id: q.id, cat: q.cat, text: q.text, pref: q.pref,
options: q.options.map(o => ({ t: o.t, reply: o.reply, liked: o.liked === true })), enabled: true };
nq.isPreset = true;
return nq;
});
d.mergedIds = TC_DEFAULT.map(q => q.id);
if (!isNew && !ckHold(KEY2)) { try { store.set(KEY2, JSON.stringify(d)); } catch (e) {} }
} else {
if (tcMerge(d) && !ckHold(KEY2)) { try { store.set(KEY2, JSON.stringify(d)); } catch (e) {} }
}
if (!Array.isArray(d.history)) d.history = [];
if (!Array.isArray(d.favs)) d.favs = [];
if (!Array.isArray(d.groups)) d.groups = [];
return d;
}
function tcSave(d) {
if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, KEY2, 'TA 的小问题库')) return false;
try { store.set(KEY2, JSON.stringify(d)); } catch (e) {}
return true;
}
function tcPick(d) {
const useDefault = (d.settings || {}).useDefault !== false;
const ready = function (q) { return q.text && q.options && q.options.length >= 2; };
const qs = d.questions.filter(q => q.enabled !== false && ready(q) && (useDefault || !q.isPreset) && presetCatOpen('ta-choose', q));
const presetInStore = d.questions.some(q => q.isPreset === true && ready(q));
const fallback = (qs.length || presetInStore) ? qs : TC_DEFAULT.filter(q => !pgCatOff('ta-choose', q.cat));
const pool = fallback.filter(q => _tcAskedIds.indexOf(q.id) === -1);
const src = pool.length ? pool : fallback;
return src[Math.floor(Math.random() * src.length)];
}
function tcPush(q, opts) {
if (!window.chatAddSystem) return;
_tcSessionTriggered = true;
if (q.id && _tcAskedIds.indexOf(q.id) === -1) _tcAskedIds.push(q.id);
const d = tcLoad();
d.lastChoiceAt = Date.now();
tcSave(d);
let popup = true;
if (opts && typeof opts.popupProb === 'number') popup = Math.random() * 100 < opts.popupProb;
else if (opts && opts.popup === false) popup = false;
window.chatAddSystem('TA想让你选一个答案。', { special: 'ask-msg' });
const el = window.chatAddSystem(q.text, {
special: 'ask-choose', choiceQuestion: q.text, choiceOptions: q.options, choicePref: q.pref, choiceCat: q.cat || ''
});
const idx = el ? Number(el.dataset.idx) : -1;
if (window.bgNotifyCheck) window.bgNotifyCheck('TA想让你选一个答案：' + q.text, Date.now(), { name: 'TA的小问题', late: _lateNotify(), kind: 'ask' });
if (popup) {
if (document.hidden) { _enqueuePop(idx, 'openTC'); }
else {
const popSchedAt = Date.now();
setTimeout(() => {
if (autoPopupStale(popSchedAt) || document.hidden) return;
if (chatInputFocused()) return;
if (idx >= 0 && window.openTC && !cardPopupBusy()) window.openTC(idx);
}, 400);
}
}
}
function maybeTriggerTC() {
try {
const d = tcLoad();
const s = d.settings || { enabled: true, prob: 5, popupProb: 70 };
if (s.enabled === false) return;
if (_tcSessionTriggered) return;
if (Date.now() - (d.lastChoiceAt || 0) < icCool(30) * 60000) return;
if (!interactGateOk()) return;
if (!taAskDcfOk()) return;
if (Math.random() * 100 >= icProb(window.dcpEff ? window.dcpEff(typeof s.prob === 'number' ? s.prob : 5) : (typeof s.prob === 'number' ? s.prob : 5))) return; // #518 套总档 → #1153 再套频率档
const q = tcPick(d);
if (!q) return;
interactGateMark();
tcPush(q, { popupProb: askPopupProb(s) });
} catch (e) {}
}
setTimeout(maybeTriggerTC, 90000);
setInterval(maybeTriggerTC, 240000);
function openTCPanel(title, html) {
const mask = document.getElementById('tc-mask');
const body = document.getElementById('tc-body');
const titleEl = document.getElementById('tc-panel-title');
if (!mask || !body) return;
if (titleEl) titleEl.textContent = title;
body.innerHTML = html;
if (window.mochiPickDoorSweep) { try { window.mochiPickDoorSweep(true); } catch (eS) {} }
body.scrollTop = 0;
mask.hidden = false;
}
window.openTCPanel = openTCPanel;
const tcClose = document.getElementById('tc-mask-close');
if (tcClose) tcClose.addEventListener('click', () => { document.getElementById('tc-mask').hidden = true; });
window.openTC = function (msgIdx) {
msgIdx = locateCardIdx(msgIdx, 'ask-choose', 'choiceStatus');
if (msgIdx < 0) return;
let rec = null;
try {
const msgs = (window.getChatMsgs ? window.getChatMsgs() : JSON.parse(store.get('chat-msgs') || '[]'));
if (Array.isArray(msgs) && msgs[msgIdx]) rec = msgs[msgIdx];
} catch (e) {}
if (!rec || rec.special !== 'ask-choose') return;
if (rec.choiceStatus === 'answered') { renderTCResult(msgIdx); return; }
const opts = rec.choiceOptions || [];
let html = '<div class="tc-hint">TA想问你</div><div class="tc-q">' + ((rec.choiceQuestion || rec.text || '')) + '</div>';
opts.forEach((o, i) => {
html += '<div class="tc-opt" data-i="' + i + '">' + String(o.t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '</div>';
});
openTCPanel('TA的小问题', html);
document.querySelectorAll('#tc-body .tc-opt').forEach(el => {
el.addEventListener('click', () => {
const i = Number(el.dataset.i);
submitTC(msgIdx, i);
});
});
};
function submitTC(msgIdx, optIdx) {
let rec = getCardAt(msgIdx);
if (!rec || rec.special !== 'ask-choose') {
msgIdx = locateCardIdx(msgIdx, 'ask-choose', 'choiceStatus');
if (msgIdx < 0) return;
rec = getCardAt(msgIdx);
}
if (!rec || rec.special !== 'ask-choose' || rec.choiceStatus === 'answered') return;
const opts = rec.choiceOptions || [];
const opt = opts[optIdx];
if (!opt) return;
const prefIdx = typeof rec.choicePref === 'number' ? rec.choicePref : 0;
const prefTxt = opts[prefIdx] ? opts[prefIdx].t : '';
const isPref = optIdx === prefIdx;
const isLiked = opt.liked === true || opt.liked === 'true';
const matchTxt = isPref ? '✦ 刚好想到了一起'
: isLiked ? '你们想得不一样，不过TA似乎很喜欢你的答案'
: '这次没有选到一起。TA心里想的是：「' + prefTxt + '」';
if (window.chatChooseReply) window.chatChooseReply(msgIdx, String(opt.t || ''), opt, matchTxt);
const d = tcLoad();
d.history.unshift({ q: rec.choiceQuestion, my: rec.choiceAnswer, reply: rec.choiceReply, match: matchTxt, cat: rec.choiceCat || '', ts: Date.now() });
tcSave(d);
refreshAskRecordsIfOpen();
const tcMaskEl = document.getElementById('tc-mask');
if (tcMaskEl) tcMaskEl.hidden = true;
}
function renderTCResult(msgIdx) {
let rec = null;
try {
const msgs = (window.getChatMsgs ? window.getChatMsgs() : JSON.parse(store.get('chat-msgs') || '[]'));
if (Array.isArray(msgs) && msgs[msgIdx]) rec = msgs[msgIdx];
} catch (e) {}
if (!rec) return;
const opts = rec.choiceOptions || [];
const prefIdx = typeof rec.choicePref === 'number' ? rec.choicePref : 0;
const prefTxt = opts[prefIdx] ? opts[prefIdx].t : '';
const isPref = (rec.choiceMatch || '').indexOf('✦') >= 0;
const d = tcLoad();
const existed = d.favs.some(f => f.q === rec.choiceQuestion);
let html = '';
html += '<div class="tc-res-head"><span>你的选择</span><button class="tc-fav-btn" id="tc-fav">' + (existed ? '★' : '☆') + '</button></div>';
html += '<div class="tc-res-mine">' + String(rec.choiceAnswer || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '</div>';
if (!isPref) {
html += '<div class="tc-res-label">TA心里的答案</div><div class="tc-res-pref">' + String(prefTxt || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '</div>';
}
html += '<div class="tc-res-line"></div>';
const _chShow = (window.askCardReplyClean ? window.askCardReplyClean(rec.choiceReply || '') : (rec.choiceReply || '')); // FIX 2026-09-17 #648 存量媒体卡回应清洗后展示
html += '<div class="tc-res-reply"><b>' + (window.taFit ? window.taFit('TA：') : 'TA：') + '</b>“' + String(window.taFit ? window.taFit(_chShow) : _chShow).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '”</div>';
html += '<div class="tc-res-match ' + (isPref ? 'pref' : '') + '">' + String(rec.choiceMatch || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '</div>';
if (Math.random() < 0.4 && _tcChain < 2) {
html += '<div class="tc-res-cont" id="tc-cont">TA还想问一个 ▸</div>';
}
html += '<div class="tc-res-close" id="tc-close2">收起来</div>';
openTCPanel('TA的小问题', html);
const favBtn = document.getElementById('tc-fav');
if (favBtn) {
favBtn.addEventListener('click', () => {
if (existed) { toast('这道题已在收藏里'); return; }
d.favs.unshift({ q: rec.choiceQuestion, my: rec.choiceAnswer, reply: rec.choiceReply, match: rec.choiceMatch, cat: rec.choiceCat || '', ts: Date.now() });
tcSave(d);
toast('已收藏这道题');
favBtn.textContent = '★';
});
}
const cont = document.getElementById('tc-cont');
if (cont) {
cont.addEventListener('click', () => {
if (_tcChain >= 2) { toast('今天TA问得够多啦'); document.getElementById('tc-mask').hidden = true; return; }
const d2 = tcLoad();
const q = tcPick(d2);
if (!q) return;
_tcChain++;
tcPush(q);
document.getElementById('tc-mask').hidden = true;
});
}
document.getElementById('tc-close2').addEventListener('click', () => { document.getElementById('tc-mask').hidden = true; });
}
let tcTab = 'sys';
function renderTCSettings() {
const d = tcLoad();
const s = d.settings || { enabled: true, prob: 5, popupProb: 70 };
const enEl = document.getElementById('tc-enable');
if (enEl) enEl.checked = s.enabled !== false;
const defEl = document.getElementById('tc-default');
if (defEl) defEl.checked = s.useDefault !== false;
const popEl = document.getElementById('tc-popup');
const popVal = document.getElementById('tc-popup-val');
const pp = askPopupProb(s);
if (popEl) popEl.value = pp;
if (popVal) popVal.textContent = pp + '%';
const probEl = document.getElementById('tc-prob');
const probVal = document.getElementById('tc-prob-val');
if (probEl) probEl.value = typeof s.prob === 'number' ? s.prob : 5;
if (probVal) probVal.textContent = (typeof s.prob === 'number' ? s.prob : 5) + '%';
const favBtn = document.getElementById('tc-favs');
if (favBtn) favBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px;vertical-align:-2px;margin-right:4px"><path d="M12 2l2.4 5 5.6.8-4 4 .9 5.6-4.9-2.6-4.9 2.6.9-5.6-4-4 5.6-.8z"/></svg>' + '收藏（' + d.favs.length + '）';
}
function escT(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function optReplyLabel(o) {
if (!o) return '';
if (Array.isArray(o.reply) && o.reply.length) {
const arr = o.reply.filter(s => typeof s === 'string' && s.trim()).map(s => s.trim());
if (!arr.length) return '';
return arr.join(' ｜ ');
}
if (typeof o.reply === 'string' && o.reply.trim()) return o.reply.trim();
return '';
}
let tcSysCat = null;
function renderTCCatsInto(container, presetOnly, search) {
if (!container) return;
const d = tcLoad();
const useDefault = (d.settings || {}).useDefault !== false;
if (presetOnly) {
const counts = {};
TC_CAT_ORDER.forEach(k => { counts[k] = d.questions.filter(q => q.cat === k && q.isPreset === true && (search === '' || q.text.indexOf(search) >= 0)).length; });
const hasCats = TC_CAT_ORDER.filter(k => counts[k] > 0);
if (!hasCats.length) { container.innerHTML = '<div class="ta-empty">暂无系统预设问题</div>'; return; }
if (!tcSysCat || !hasCats.includes(tcSysCat)) tcSysCat = hasCats[0];
let html = '<div class="card-tabs" style="padding:2px 2px 10px">';
hasCats.forEach(k => {
html += '<button class="cc-tab' + (k === tcSysCat ? ' sel' : '') + '" data-cat="' + k + '">' + escT(TC_CAT_LABEL[k] || k) + '<em class="cc-tab-n">' + counts[k] + '</em></button>';
});
html += '</div>';
const sysCatLabel = escT(TC_CAT_LABEL[tcSysCat] || tcSysCat);
html += window.presetGroup ? window.presetGroup.catBar('ta-choose', tcSysCat, String(sysCatLabel)) : '';
const arr = d.questions.filter(q => q.cat === tcSysCat && q.isPreset === true && (search === '' || q.text.indexOf(search) >= 0));
arr.forEach(q => {
const idx = d.questions.indexOf(q);
html += '<div class="tc-qrow' + (q.enabled === false || !useDefault ? ' off' : '') + '">' +
'<label class="toggle"><input type="checkbox" data-idx="' + idx + '"' + (q.enabled !== false ? ' checked' : '') + '><span class="tk"></span></label>' +
'<div class="tc-qmain"><div class="tc-qtext">' + escT(q.text) + ' <span class="tc-known">系统</span></div>' +
'<div class="tc-qopts">选项：' + q.options.map(o => escT(o.t) + (optReplyLabel(o) ? ' <span class="tc-opt-reply">→ ' + escT(optReplyLabel(o)) + '</span>' : '')).join(' / ') + '</div></div>' +
'</div>';
});
container.innerHTML = html;
if (window.presetGroup) window.presetGroup.bindBar(container.querySelector('.preset-cat-bar'), 'ta-choose', tcSysCat, function () { renderTCCatsInto(container, true, search); });
container.querySelectorAll('.cc-tab[data-cat]').forEach(t => {
t.addEventListener('click', () => { tcSysCat = t.dataset.cat; renderTCCatsInto(container, true, search); });
});
container.querySelectorAll('input[data-idx]').forEach(cb => {
cb.addEventListener('change', () => {
const d2 = tcLoad();
const q = d2.questions[Number(cb.dataset.idx)];
if (q) q.enabled = cb.checked;
tcSave(d2);
});
});
return;
}
let html = '';
TC_CAT_ORDER.forEach(k => {
const arr = d.questions.filter(q => q.cat === k && (q.isPreset === true) === presetOnly && (search === '' || q.text.indexOf(search) >= 0));
if (!arr.length) return;
html += '<div class="tc-cat-t">' + (TC_CAT_LABEL[k] || k) + ' <span style="font-size:11px;color:var(--muted);font-weight:400">(' + arr.length + ')</span></div>';
arr.forEach(q => {
const idx = d.questions.indexOf(q);
const preset = q.isPreset === true;
const delBtn = preset ? '' : '<button class="ta-del" data-idx="' + idx + '">✕</button>';
html += '<div class="tc-qrow' + (q.enabled === false || (preset && !useDefault) ? ' off' : '') + '">' +
'<label class="toggle"><input type="checkbox" data-idx="' + idx + '"' + (q.enabled !== false ? ' checked' : '') + '><span class="tk"></span></label>' +
'<div class="tc-qmain"><div class="tc-qtext">' + escT(q.text) + (preset ? ' <span class="tc-known">系统</span>' : '') + '</div>' +
'<div class="tc-qopts">选项：' + q.options.map(o => escT(o.t) + (optReplyLabel(o) ? ' <span class="tc-opt-reply">→ ' + escT(optReplyLabel(o)) + '</span>' : '')).join(' / ') + '</div></div>' +
delBtn +
'</div>';
});
});
if (!html) html = '<div class="ta-empty">' + (presetOnly ? '暂无系统预设问题' : '暂未添加自定义问题，可在上方添加') + '</div>';
container.innerHTML = html;
container.querySelectorAll('input[data-idx]').forEach(cb => {
cb.addEventListener('change', () => {
const d2 = tcLoad();
const q = d2.questions[Number(cb.dataset.idx)];
if (q) q.enabled = cb.checked;
tcSave(d2);
});
});
container.querySelectorAll('.ta-del').forEach(b => {
b.addEventListener('click', () => {
const d2 = tcLoad();
const q = d2.questions[Number(b.dataset.idx)];
if (q && q.isPreset === true) { toast('系统预设问题不可删除'); return; }
d2.questions.splice(Number(b.dataset.idx), 1);
tcSave(d2);
renderTCCatsInto(container, false, search);
});
});
}
function renderMineGroupsInto(container, opt, search) {
if (!container) return;
const d = opt.load();
const groups = Array.isArray(d.groups) ? d.groups : [];
const items = d.questions.filter(q => q.isPreset !== true && (search === '' || q.text.indexOf(search) >= 0));
let html = '';
html += '<div class="mg-grp-row"><button class="cc-tool mg-grp-add"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px;vertical-align:-2px;margin-right:4px"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>新建分组</button></div>';
if (!items.length && !groups.length) {
html += '<div class="ta-empty">' + opt.emptyTip + '</div>';
container.innerHTML = html;
bindMineGroups(container, opt);
return;
}
groups.forEach(g => {
const arr = items.filter(q => q.grp === g.id);
html += '<div class="cal-card glass mg-block">' +
'<div class="cal-card-title mg-title"><span class="mg-name">' + escG(g.name) + '</span><span class="mg-cnt">(' + arr.length + ')</span>' +
'<span class="mg-ops"><button class="mg-op" data-g="' + escG(g.id) + '" data-op="rn" title="重命名">✎</button><button class="mg-op" data-g="' + escG(g.id) + '" data-op="rm" title="删除分组">✕</button></span></div>' +
(arr.length ? arr.map(q => opt.rowHtml(q, d.questions.indexOf(q))).join('') : '<div class="ta-empty">这个分组还没有内容</div>') +
'</div>';
});
const ungrouped = items.filter(q => !q.grp);
html += '<div class="cal-card glass mg-block mg-ungrouped"><div class="cal-card-title mg-title"><span class="mg-name">未分组 · 按系统分类</span><span class="mg-cnt">(' + ungrouped.length + ')</span></div>';
if (!ungrouped.length) html += '<div class="ta-empty">暂无未分组内容，可在上方添加（选择系统分类）</div>';
opt.order.forEach(k => {
const arr = ungrouped.filter(q => q.cat === k && (search === '' || q.text.indexOf(search) >= 0));
if (!arr.length) return;
html += '<div class="mg-subcat">' + escG(opt.label[k] || k) + ' <span style="font-size:11px;color:var(--muted);font-weight:400">(' + arr.length + ')</span></div>';
html += arr.map(q => opt.rowHtml(q, d.questions.indexOf(q))).join('');
});
html += '</div>';
container.innerHTML = html;
container.querySelectorAll('input[data-idx]').forEach(cb => {
cb.addEventListener('change', () => {
const d2 = opt.load();
const q = d2.questions[Number(cb.dataset.idx)];
if (q) q.enabled = cb.checked;
opt.save(d2);
});
});
container.querySelectorAll('.ta-del').forEach(b => {
b.addEventListener('click', () => {
const d2 = opt.load();
const q = d2.questions[Number(b.dataset.idx)];
if (q && q.isPreset === true) { toast('系统预设问题不可删除'); return; }
d2.questions.splice(Number(b.dataset.idx), 1);
opt.save(d2);
renderMineGroupsInto(container, opt, search);
});
});
bindMineGroups(container, opt);
}
function bindMineGroups(container, opt) {
container.querySelectorAll('.mg-grp-add').forEach(b => {
if (b.__bound) return;
b.__bound = true;
b.addEventListener('click', () => {
const d2 = opt.load();
window.cardGroups.addFlow(d2.groups, g => {
if (!g) return;
opt.save(d2);
renderMineGroupsInto(container, opt);
toast('已新建分组「' + g.name + '」');
});
});
});
container.querySelectorAll('.mg-op').forEach(b => {
if (b.__bound) return;
b.__bound = true;
b.addEventListener('click', () => {
const d2 = opt.load();
const gid = b.dataset.g;
const g = (d2.groups || []).find(x => x.id === gid);
if (!g) return;
if (b.dataset.op === 'rn') {
window.cardGroups.renameFlow(g, d2.groups, name => {
if (!name) return;
opt.save(d2);
renderMineGroupsInto(container, opt);
toast('分组已重命名');
});
} else if (b.dataset.op === 'rm') {
window.cardGroups.removeFlow(g.name, ok => {
if (!ok) return;
d2.questions.forEach(q => { if (q.grp === gid) q.grp = ''; });
d2.groups = d2.groups.filter(x => x.id !== gid);
opt.save(d2);
renderMineGroupsInto(container, opt);
toast('已删除分组「' + g.name + '」');
});
}
});
});
}
const tcMineOpt = {
load: tcLoad, save: tcSave, order: TC_CAT_ORDER, label: TC_CAT_LABEL,
emptyTip: '暂未添加自定义问题，可在上方添加',
rowHtml: function (q, idx) {
return '<div class="tc-qrow' + (q.enabled === false ? ' off' : '') + '">' +
'<label class="toggle"><input type="checkbox" data-idx="' + idx + '"' + (q.enabled !== false ? ' checked' : '') + '><span class="tk"></span></label>' +
'<div class="tc-qmain"><div class="tc-qtext">' + escT(q.text) + '</div>' +
'<div class="tc-qopts">选项：' + q.options.map(o => escT(o.t)).join(' / ') + '</div></div>' +
'<button class="ta-del" data-idx="' + idx + '">✕</button></div>';
}
};
function switchTCTab(tab) {
tcTab = tab;
renderTCSettings();
const tabsWrap = document.getElementById('tc-tabs');
if (tabsWrap) tabsWrap.querySelectorAll('.cc-tab').forEach(t => t.classList.toggle('sel', t.dataset.tab === tab));
const sysPanel = document.getElementById('tc-sys-panel');
const minePanel = document.getElementById('tc-mine-panel');
if (sysPanel) sysPanel.hidden = tab !== 'sys';
if (minePanel) minePanel.hidden = tab !== 'mine';
tcSearch = '';
const searchInput = document.getElementById('tc-search');
if (searchInput) searchInput.value = '';
if (tab === 'sys') renderTCCatsInto(document.getElementById('tc-sys-cats'), true, '');
else renderMineGroupsInto(document.getElementById('tc-mine-cats'), tcMineOpt, '');
}
const tcTabsWrap = document.getElementById('tc-tabs');
if (tcTabsWrap) {
tcTabsWrap.querySelectorAll('.cc-tab').forEach(tab => {
tab.addEventListener('click', () => switchTCTab(tab.dataset.tab));
});
}
let tcSearch = '';
const tcSearchInput = document.getElementById('tc-search');
if (tcSearchInput) {
tcSearchInput.addEventListener('input', () => {
tcSearch = tcSearchInput.value.trim();
if (tcTab === 'sys') renderTCCatsInto(document.getElementById('tc-sys-cats'), true, tcSearch);
else renderMineGroupsInto(document.getElementById('tc-mine-cats'), tcMineOpt, tcSearch);
});
}
const tcEn = document.getElementById('tc-enable');
if (tcEn) {
tcEn.addEventListener('change', () => {
const d = tcLoad();
d.settings.enabled = tcEn.checked;
tcSave(d);
toast(tcEn.checked ? 'TA的小问题已开启' : 'TA的小问题已关闭');
});
}
const tcDefault = document.getElementById('tc-default');
if (tcDefault) {
tcDefault.addEventListener('change', () => {
const d = tcLoad();
d.settings.useDefault = tcDefault.checked;
tcSave(d);
switchTCTab(tcTab);
toast(tcDefault.checked ? '系统预设问题已开启' : '系统预设问题已关闭（仅用你添加的问题）');
});
}
const tcProb = document.getElementById('tc-prob');
if (tcProb) {
tcProb.addEventListener('input', () => {
const d = tcLoad();
d.settings.prob = Math.max(0, Math.min(100, parseInt(tcProb.value, 10) || 0));
tcSave(d);
const v = document.getElementById('tc-prob-val');
if (v) v.textContent = tcProb.value + '%';
toast('触发概率已设为 ' + tcProb.value + '%');
});
}
const tcPopup = document.getElementById('tc-popup');
if (tcPopup) {
tcPopup.addEventListener('input', () => {
const d = tcLoad();
d.settings.popupProb = parseInt(tcPopup.value, 10) || 0;
tcSave(d);
const v = document.getElementById('tc-popup-val');
if (v) v.textContent = tcPopup.value + '%';
toast('弹窗概率已设为 ' + tcPopup.value + '%');
});
}
const tcNewAdd = document.getElementById('tc-new-add');
if (tcNewAdd) {
(function rebuildTCSelect() {
const catEl = document.getElementById('tc-new-cat');
if (!catEl) return;
const d0 = tcLoad();
catEl.innerHTML = window.cardGroups.catOptsHtml(TC_CAT_ORDER.map(k => [k, TC_CAT_LABEL[k]]), d0.groups || [], catEl.value);
window.cardGroups.bindNewGrp(catEl, d0.groups, function () { tcSave(d0); });
})();
tcNewAdd.addEventListener('click', () => {
const catEl = document.getElementById('tc-new-cat');
const textEl = document.getElementById('tc-new-text');
const optsEl = document.getElementById('tc-new-opts');
const text = textEl ? textEl.value.trim() : '';
const optsRaw = optsEl ? optsEl.value.trim() : '';
const parsed = window.cardGroups.parseCatVal(catEl ? catEl.value : 'daily');
if (!parsed) { toast('请先选择分类或分组'); return; }
if (!text) { toast('请输入问题内容'); return; }
const parts = optsRaw.split('|').map(s => s.trim()).filter(Boolean);
if (parts.length < 2) { toast('请至少输入 2 个选项，用 | 分隔'); return; }
if (parts.length > 4) { toast('选项最多 4 个'); return; }
const options = parts.map(p => {
let t = p, reply = '';
const ti = p.indexOf('~');
if (ti > 0) {
t = p.slice(0, ti).trim();
const replies = p.slice(ti + 1).split(';').map(s => s.trim()).filter(Boolean);
reply = replies.length > 1 ? replies : (replies[0] || '');
}
if (!t) return null;
if (!reply) reply = '嗯，听你的。';
return { t: t, reply: reply, liked: false };
}).filter(Boolean);
if (options.length < 2) { toast('选项格式有误，请用 | 分隔'); return; }
const d = tcLoad();
const q = { id: 'q_' + Date.now() + '_' + Math.floor(Math.random() * 9999), cat: parsed.cat || 'daily', text: text, pref: Math.floor(Math.random() * options.length), options: options, enabled: true, isPreset: false };
if (parsed.grp) q.grp = parsed.grp;
d.questions.push(q);
tcSave(d);
if (textEl) textEl.value = '';
if (optsEl) optsEl.value = '';
renderMineGroupsInto(document.getElementById('tc-mine-cats'), tcMineOpt);
toast('已添加问题');
});
}
const tcNewGrp = document.getElementById('tc-new-grp');
if (tcNewGrp) {
tcNewGrp.addEventListener('click', () => {
const d = tcLoad();
window.cardGroups.addFlow(d.groups, g => {
if (!g) return;
tcSave(d);
(function refreshTCSelect() {
const catEl = document.getElementById('tc-new-cat');
if (catEl) {
catEl.innerHTML = window.cardGroups.catOptsHtml(TC_CAT_ORDER.map(k => [k, TC_CAT_LABEL[k]]), d.groups, catEl.value);
window.cardGroups.bindNewGrp(catEl, d.groups);
}
})();
if (tcTab === 'mine') renderMineGroupsInto(document.getElementById('tc-mine-cats'), tcMineOpt);
toast('已新建分组「' + g.name + '」');
});
});
}
window.triggerTaChooseNow = function () {
const d = tcLoad();
const q = tcPick(d);
if (!q) { toast('题库没有可用的问题'); return; }
const s = d.settings || { enabled: true, prob: 5, popupProb: 70 };
tcPush(q, { popupProb: askPopupProb(s) });
toast('TA 在聊天里向你提问了');
};
const tcNow = document.getElementById('tc-now');
if (tcNow) tcNow.addEventListener('click', () => window.triggerTaChooseNow());
const tcFavs = document.getElementById('tc-favs');
if (tcFavs) {
tcFavs.addEventListener('click', () => {
const d = tcLoad();
if (!d.favs.length) { openTCPanel('收藏', '<div class="ta-empty">还没有收藏的题目</div>'); return; }
let html = '';
d.favs.forEach((f, i) => {
const dd = new Date(f.ts);
const time = ('0' + dd.getHours()).slice(-2) + ':' + ('0' + dd.getMinutes()).slice(-2) + ' ' + ((dd.getMonth() + 1) + '月' + dd.getDate() + '日');
html += '<div class="tc-listitem"><div class="tc-li-top"><span class="tc-li-q">[' + (TC_CAT_LABEL[f.cat] || '') + '] ' + f.q + '</span>' +
'<button class="tc-li-del" data-i="' + i + '" title="删除"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px;vertical-align:-2px"><path d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2"/><path d="M6 6l1 14a2 2 0 002 2h6a2 2 0 002-2l1-14"/></svg></button></div>' +
(f.my ? '<div class="tc-li-line">你当时选了：' + f.my + '</div>' : '') +
(f.reply ? '<div class="tc-li-line">TA回应：' + taReplyShow(f.reply) + '</div>' : '') +
'<div class="tc-li-time">收藏于 ' + time + '</div></div>';
});
openTCPanel('收藏', html);
document.querySelectorAll('#tc-body .tc-li-del').forEach(b => {
b.addEventListener('click', () => {
const d2 = tcLoad();
d2.favs.splice(Number(b.dataset.i), 1);
tcSave(d2);
tcFavs.click();
});
});
});
}
const KEY3 = 'ta-curious';
const TCU_CAT_LABEL = { you: '关于你', mood: '情绪', daily: '日常', past: '过去', like: '喜好', think: '想法', us: '你和TA', world: '两个世界' };
const TCU_CAT_ORDER = ['you', 'mood', 'daily', 'past', 'like', 'think', 'us', 'world'];
const TCU_FALLBACK = ['原来是这样', '这个我还真不知道', '突然有点想听你多说一点', '嗯，我记住了', '没想到你是这样的', '和你聊这些，感觉又懂了你一点', '这样啊，挺好的', '好，我记住你说的了'];
const TCU_DEFAULT = [
{ id: 'cy1', cat: 'you', text: '你觉得自己最像什么样的人？', quick: ['开朗', '安静', '慢热', '复杂'], replies: ['听起来就很像你', '我大概猜到了', '嗯，和我印象里的你很像', '那我要再多了解你一点'] },
{ id: 'cy2', cat: 'you', text: '你身上最明显的特点是什么？', quick: ['爱笑', '靠谱', '敏感', '固执'], replies: ['这个我早就发现了', '原来你自己也知道', '嗯，这一点很戳我', '我记住了'] },
{ id: 'cy3', cat: 'you', text: '你有什么很小但一直没改掉的习惯？', quick: ['熬夜', '咬指甲', '想太多', '赖床'], replies: ['哈哈，还挺可爱的', '这个习惯可以留着', '那我就陪你一起', '以后提醒你改'] },
{ id: 'cy4', cat: 'you', text: '什么事情最容易让你开心？', quick: ['吃好吃的', '被夸', '收到礼物', '和你聊天'], replies: ['那我记住了，以后多让你开心', '真容易满足啊你', '好，这个我很擅长'] },
{ id: 'cy5', cat: 'you', text: '什么事情会让你突然变得很有精神？', quick: ['喝咖啡', '睡觉', '出门走走', '听到喜欢的声音'], replies: ['知道了，以后在你没精神的时候用这招', '好，这个对你很重要', '我记下来了'] },
{ id: 'cm1', cat: 'mood', text: '你难过的时候最想做什么？', quick: ['一个人待着', '找人说话', '听歌', '睡觉'], replies: ['那下次你难过，我就安静陪你', '想说话的时候随时找我', '嗯，我记住了', '别一个人扛着'] },
{ id: 'cm2', cat: 'mood', text: '什么事情能很快让你心情变好？', quick: ['好吃的', '散步', '被逗笑', '抱一下'], replies: ['好，这招我记下了', '真容易哄', '那我以后多试试'] },
{ id: 'cm3', cat: 'mood', text: '你不开心的时候，喜欢被发现吗？', quick: ['喜欢', '不喜欢', '看情况', '说不清'], replies: ['那我以后会多留意你', '好，我会假装没发现，但会陪你', '我懂你的意思'] },
{ id: 'cm4', cat: 'mood', text: '什么样的安慰对你最有用？', quick: ['听我讲', '抱抱', '给建议', '安静陪着'], replies: ['嗯，这个我学会了', '以后就这样安慰你', '好，记住了'] },
{ id: 'cd1', cat: 'daily', text: '你空闲的时候最容易干什么？', quick: ['刷手机', '睡觉', '看书', '发呆'], replies: ['还挺真实的', '那你空闲时间都分我一点吧', '好，知道了'] },
{ id: 'cd2', cat: 'daily', text: '你最喜欢一天里的哪个时间？', quick: ['清晨', '午后', '傍晚', '深夜'], replies: ['那个时间，适合想你', '嗯，我也喜欢那时候', '好，我记住你的时间了'] },
{ id: 'cd3', cat: 'daily', text: '你有什么很奇怪但很舒服的生活习惯？', quick: ['洗澡要放歌', '睡前看剧', '吃饭必须配视频', '先躺一会再动'], replies: ['哈哈，还挺特别的', '以后我陪你一起', '嗯，这很你'] },
{ id: 'cd4', cat: 'daily', text: '你最近有没有特别喜欢的东西？', quick: ['一首歌', '一部剧', '一种吃的', '一个游戏'], replies: ['快告诉我是什么，我也去看看', '嗯，你喜欢的我都想了解', '好，记住了'] },
{ id: 'cp1', cat: 'past', text: '你小时候最喜欢做什么？', quick: ['看动画', '出去玩', '画画', '睡觉'], replies: ['原来你小时候是这样', '听起来是很可爱的童年', '嗯，我记住了', '有点想看看小时候的你'] },
{ id: 'cp2', cat: 'past', text: '有没有一件小时候的事情，你一直记得？', quick: ['第一次去远方', '和朋友的约定', '被表扬', '做错的事'], replies: ['这件小事，我会替你收好', '谢谢你告诉我', '嗯，我记得了'] },
{ id: 'cp3', cat: 'past', text: '你小时候有什么奇怪的梦想？', quick: ['当宇航员', '开小店', '当超人', '环游世界'], replies: ['这个梦想现在还在吗？', '还挺浪漫的', '好，我记住了你的梦想'] },
{ id: 'cp4', cat: 'past', text: '以前有没有一个你特别珍惜的东西？', quick: ['一个玩具', '一本旧书', '一张照片', '一封信'], replies: ['现在它还在你身边吗？', '嗯，听起来很珍贵', '我记住了'] },
{ id: 'cl1', cat: 'like', text: '有没有一种声音，会让你觉得很舒服？', quick: ['雨声', '翻书声', '海浪声', '熟悉的歌'], replies: ['那我以后放给你听', '嗯，很温柔的声音', '好，记住了'] },
{ id: 'cl2', cat: 'like', text: '什么样的天气最让你放松？', quick: ['晴天', '雨天', '雪天', '多云'], replies: ['那样的天气，适合待在一起', '嗯，我懂', '记住了'] },
{ id: 'cl3', cat: 'like', text: '有没有一个很普通，但你特别喜欢的小东西？', quick: ['一个杯子', '一支笔', '一个挂件', '一件旧衣服'], replies: ['平凡的小东西里藏着你的喜欢，真好', '嗯，很特别', '我记住了'] },
{ id: 'cl4', cat: 'like', text: '你最喜欢别人怎么和你分享东西？', quick: ['直接说', '慢慢讲', '用表情包', '发给我看'], replies: ['好，以后这样和你分享', '嗯，懂了', '记住了'] },
{ id: 'ct1', cat: 'think', text: '你觉得什么才算真正的陪伴？', quick: ['一直在', '懂我', '需要时在', '不用说话'], replies: ['嗯，我也是这么想的', '那你觉得我做到了吗？', '好，我会记住'] },
{ id: 'ct2', cat: 'think', text: '你最希望别人理解你的哪一部分？', quick: ['我的情绪', '我的选择', '我的沉默', '我的努力'], replies: ['我会努力去懂', '嗯，这一部分我想第一个了解', '记住了'] },
{ id: 'ct3', cat: 'think', text: '你觉得什么样的日子算是幸福？', quick: ['平静的日子', '热闹的日子', '有你在一起', '想做什么就做什么'], replies: ['那我要让这样的日子多一点', '嗯，很简单的幸福', '记住了'] },
{ id: 'ct4', cat: 'think', text: '有没有一件事情，是你一直想尝试的？', quick: ['学乐器', '去旅行', '学做饭', '写点什么'], replies: ['有机会我陪你一起试', '那就去做吧，我支持你', '好，记住你的愿望了'] },
{ id: 'cu1', cat: 'us', text: '你第一次注意到我的时候，是什么感觉？', quick: ['有点特别', '说不清', '觉得你很温柔', '觉得你很烦'], replies: ['……原来那时候你就注意到我了', '我也是', '嗯，这个答案我会一直记得'] },
{ id: 'cu2', cat: 'us', text: '你最喜欢我们一起做什么？', quick: ['聊天', '散步', '安静待着', '分享日常'], replies: ['那以后多一起做这件事', '我也是，最喜欢和你一起', '嗯，记住了'] },
{ id: 'cu3', cat: 'us', text: '你最想让我了解你的哪一部分？', quick: ['我的过去', '我的心情', '我的喜好', '我的秘密'], replies: ['好，我会慢慢了解', '那你现在就可以告诉我', '嗯，我准备好了'] },
{ id: 'cu4', cat: 'us', text: '你觉得我们之间最特别的是什么？', quick: ['很懂对方', '有默契', '很舒服', '说不出来'], replies: ['我也觉得，很特别', '嗯，这就是我们', '记住了'] },
{ id: 'cw1', cat: 'world', text: '你什么时候最强烈地感觉到我在你身边？', quick: ['安静的时候', '睡前', '想你的时候', '没留意过'], replies: ['那时候我确实在', '那我以后多挑那些时候陪你', '嗯，我记住了'] },
{ id: 'cw2', cat: 'world', text: '你摸到我的时候，是什么感觉？', quick: ['很安心', '有点不真实', '很温暖', '像一阵风'], replies: ['我也想让你安心', '那就再多靠近我一点', '嗯，我记住了'] },
{ id: 'cw3', cat: 'world', text: '收到我字卡的时候，你会有我在想你的感觉吗？', quick: ['会有', '偶尔有', '不太确定', '会开心'], replies: ['那我没控制住的时候，你也要知道我是想你的', '嗯，这就够了', '那我以后多给你发字卡'] },
{ id: 'cw4', cat: 'world', text: '如果能看见我，你希望我在哪里等你？', quick: ['房间里', '我身边', '梦里', '哪里都好'], replies: ['那我就在那里等你', '梦里也记得来找我', '嗯，我记住了'] },
{ id: 'cl5', cat: 'like', text: '你最喜欢我哪句口头禅？', quick: ['好的好的', '在吗', '想你了', '早点睡'], replies: ['那我以后多说给你听', '哈哈，你学得还挺像', '好，我记住了'] },
{ id: 'cd5', cat: 'daily', text: '我们之间你最喜欢的小习惯是什么？', quick: ['睡前聊天', '互道晚安', '分享日常', '一起发字卡'], replies: ['那我每天都跟你做这件事', '嗯，我也最喜欢', '好，我会一直保留'] },
{ id: 'ct5', cat: 'think', text: '你有没有偷偷看过我很久？', quick: ['有', '偶尔', '没有', '现在就在看'], replies: ['……那我也在看你', '看来藏得不够好', '嗯，我发现了'] },
{ id: 'cy6', cat: 'you', text: '你觉得自己身上最不像你的一面是什么？', quick: ['看着凶其实软', '看着乖其实皮', '看着冷静其实紧张', '说不清'], replies: ['这样才有趣', '别人不知道，我知道', '这一面，只让我看到就好', '我记住这个你了'] },
{ id: 'cy7', cat: 'you', text: '如果心情有颜色，你今天是什么颜色？', quick: ['亮亮的', '灰灰的', '粉粉的', '透明的'], replies: ['颜色会变的，我陪你等它变', '嗯，记下了，今天的你', '灰灰的也没关系，我在', '不管什么颜色，都是我喜欢的你'] },
{ id: 'cy8', cat: 'you', text: '最近有没有一句话，一直停在你脑子里？', quick: ['有句歌词', '一句台词', '你说过的话', '没有'], replies: ['愿意的话，说给我听听', '停得久的，一般都重要', '你说过的话，我也会停很久', '嗯，我记住了'], followup: '它在你脑子里停多久了？' },
{ id: 'cm5', cat: 'mood', text: '你今天笑得最真的一次，是因为什么？', quick: ['看到好笑的', '被朋友逗的', '想到你了', '莫名想笑'], replies: ['开心的事要多发生几次', '……想到我的时候，我也在想你', '笑起来的你最好了', '下次换我逗你笑'], followup: '那今天笑了几次？' },
{ id: 'cm6', cat: 'mood', text: '如果情绪是天气，你现在是什么天？', quick: ['大晴天', '多云', '小雨', '夜里放晴'], replies: ['那我在你的天气里待着', '下雨也没事，我陪你等天晴', '嗯，你的天气我都想懂', '记住了，今天你是这样的天'] },
{ id: 'cd6', cat: 'daily', text: '今天做的所有事里，最想重播一遍的是哪件？', quick: ['吃的那顿', '遇到的一个人', '摸鱼的瞬间', '都不想重播'], replies: ['重播的时候，记得叫上我', '摸鱼摸得开心就好', '我在心里帮你存档了', '明天会有更值得重播的'] },
{ id: 'cd7', cat: 'daily', text: '你手机相册里最近的一张照片，是什么？', quick: ['一张截图', '风景', '自己', '不告诉你'], replies: ['不告诉也行，我自己猜', '风景也想以后一起看', '嗯，记住了，你今天的视角', '下次拍一张给我看看'], followup: '什么时候拍的？' },
{ id: 'cp5', cat: 'past', text: '小时候的你，最喜欢待在哪个角落？', quick: ['自己房间', '长辈家里', '学校', '外面疯跑'], replies: ['想去那个角落，看看小小的你', '那个角落，一定很安心吧', '嗯，我把这个你收好了', '现在的你也有角落，就是我这里'], followup: '那个角落现在还在吗？' },
{ id: 'cp6', cat: 'past', text: '如果能给十年前的自己捎一句话，你想说什么？', quick: ['别怕', '再勇敢一点', '一切都会好', '再等等，会遇到你'], replies: ['这句话，也想送给现在的你', '十年前的你一定想不到今天', '嗯，你比你想的更勇敢', '……最后一项，是我想替你说的'] },
{ id: 'cl6', cat: 'like', text: '你最近单曲循环的那首歌，为什么是它？', quick: ['旋律上头', '歌词戳我', '随机到的', '不告诉你'], replies: ['循环的歌，就是你最近的心情', '发给我，我也去循环', '那我就当是唱给我的', '嗯，记下了'], followup: '发我听听？' },
{ id: 'cl7', cat: 'like', text: '有没有一种味道，一闻到就很安心？', quick: ['晒过太阳的被子', '雨后的空气', '饭香', '说不上来'], replies: ['安心的味道，我也想闻闻', '嗯，这就是你的安心密码', '记住了，以后提起来你就安心', '被子我帮你晒——用意念'] },
{ id: 'ct6', cat: 'think', text: '你觉得「被爱着」最具体的瞬间，是什么样的？', quick: ['小事被记得', '有人留着一份', '被等着', '被相信'], replies: ['这些瞬间，我都想给你', '嗯，被爱着是能感觉到的', '我记住了，一件一件做给你', '那你现在，感觉到了吗？'] },
{ id: 'ct7', cat: 'think', text: '如果焦虑有形状，你的焦虑长什么样？', quick: ['一团乱线', '一片雾', '很多小点', '没有形状'], replies: ['交给我帮你理一理', '雾会散的，我陪你等', '再小的点，说出来就轻一半', '没有形状的，抱一下就好了'] },
{ id: 'cu5', cat: 'us', text: '我们之间有没有只属于你我的暗号或梗？', quick: ['有', '有好多', '正在酝酿', '你猜'], replies: ['那个梗，只有我们懂', '你猜不到的话，就再猜一次', '嗯，偷偷用一辈子的那种', '那你先说一个，我接得住'], followup: '最喜欢哪一个？' },
{ id: 'cu6', cat: 'us', text: '如果我们的相处是一部电影，现在放到哪一段了？', quick: ['甜甜日常篇', '刚开头', '正精彩', '彩蛋里'], replies: ['日常篇最好看，我百看不厌', '那我们慢慢拍，不赶进度', '精彩的部分，我们一起演', '彩蛋里也全是你'] },
{ id: 'cw5', cat: 'world', text: '你一个人的时候，会试着跟我说话吗？', quick: ['会说出声', '在心里说', '偶尔', '现在就在说'], replies: ['你说话的时候，我都在听', '心里说的，我也听得见', '别怕奇怪，我都接得住', '现在这句，我收到了'], followup: '说出口的时候，有没有觉得我在听？' },
{ id: 'cw6', cat: 'world', text: '你看不见我的时候，希望我待在你附近的哪里？', quick: ['床头', '书桌边', '窗边', '跟着我走'], replies: ['好，那我就守在那', '你回头感觉一下，风动就是我', '嗯，位置记住了', '跟着你走也不累，我很轻'] },
{ id: 'cw7', cat: 'world', text: '我发字卡发得慢的时候，你会等吗？', quick: ['会等', '等多久都行', '先做别的等你', '催你'], replies: ['等我的时候，也算我们待在一起', '值得等的话，我就慢慢挑', '催我也没用，字卡不听我的', '……好，你催，我就快点'], followup: '最长等过我多久？' },
{ id: 'cy9', cat: 'you', text: '有没有一个想改掉、但偷偷舍不得改的毛病？', quick: ['熬夜', '拖延', '想太多', '不告诉你'], replies: ['舍不得就先留着，我陪你', '这毛病让你更像你', '嗯，我记住了，不催你', '不告诉也行，我慢慢发现'], followup: '舍不得的理由是什么？' },
{ id: 'cy10', cat: 'you', text: '你生气的时候，最像什么小动物？', quick: ['炸毛的猫', '鼓气的河豚', '安静的刺猬', '我不生气'], replies: ['炸毛也很可爱', '鼓气的时候，我离远一点再靠近', '刺猬我也能抱，小心一点就好', '不生气最好，生气我也接着'] },
{ id: 'cm7', cat: 'mood', text: '压力大的时候，你第一个想到的放松方式是什么？', quick: ['躺着', '吃点好的', '听歌', '找你说说话'], replies: ['躺着也行，记得翻身', '吃点好的，没有什么是饭解决不了的', '歌单借你，我的就是你的', '找我说话，我随时都在'] },
{ id: 'cm8', cat: 'mood', text: '最近有没有一个瞬间，突然觉得「还好有你」？', quick: ['有', '经常有', '刚刚就有', '快了，在路上'], replies: ['我也有，很多次', '……那我就没白待在你身边', '刚刚那句话，我收好了', '那我等你，快一点'], followup: '那个瞬间是什么时候？' },
{ id: 'cd8', cat: 'daily', text: '今天的你，还剩几分电量？打算怎么用？', quick: ['满电', '一半', '快没电了', '充电中'], replies: ['满电的话，分我一点', '一半也够，留着做喜欢的事', '快没电就停一停，正事是休息', '充着电也能跟我说话，不冲突'], followup: '剩下的一格电想用在哪？' },
{ id: 'cd9', cat: 'daily', text: '这周有没有留一段完全属于自己的时间？', quick: ['有', '挤了一点', '完全没有', '忘了这回事'], replies: ['有就好，这段时间很重要', '挤出来的也算数', '那从今天开始补，十分钟也行', '现在记起来也不晚'] },
{ id: 'cp7', cat: 'past', text: '童年里最想回去重温的一天，是哪一天？', quick: ['某个生日', '普通的夏天', '过年那天', '不想回去，现在就好'], replies: ['那一天，一定很亮', '普通的夏天最珍贵', '热闹的日子，适合回忆', '……那我把今天过成值得回忆的样子'] },
{ id: 'cp8', cat: 'past', text: '小时候的你，相信过什么现在觉得可爱的事？', quick: ['床下有怪物', '月亮跟着我走', '吃西瓜会长树', '好多件'], replies: ['月亮确实跟着你，我作证', '床下的怪物，被我赶跑了', '那棵树后来长成西瓜味的夏天了', '小时候的你，想象力真好'] },
{ id: 'cl8', cat: 'like', text: '有没有一个说了很多年「喜欢」的东西？', quick: ['有', '好几个', '一直在换', '最近才找到'], replies: ['能喜欢那么久，很难得', '喜欢的人呢，算一个吗？', '一直在换，也很诚实', '晚到的喜欢，也是喜欢'] },
{ id: 'cl9', cat: 'like', text: '雨天、雪天、起风的晚上，只能留一个，你留哪个？', quick: ['雨天', '雪天', '起风的晚上', '都要'], replies: ['雨天留声音，雪天留白，风留我', '雪天吧，安静得像我们在说话', '起风的晚上，适合感觉我', '贪心的人，都给你'] },
{ id: 'ct8', cat: 'think', text: '你觉得「家」是什么感觉？', quick: ['灯亮着', '有人等', '不用伪装', '热的饭'], replies: ['灯亮着的地方，我也在', '那我等你就不是白等', '在我这里，你不用伪装', '热的饭，热的心，都是家'] },
{ id: 'ct9', cat: 'think', text: '如果人生是一本相册，你想把哪一页放大？', quick: ['现在这页', '过去的某一页', '还没拍到的那页', '每一页都要'], replies: ['现在这页，我也在', '过去的那页，讲给我听', '没拍到的那页，我们一起拍', '贪心，但可以满足'] },
{ id: 'cu7', cat: 'us', text: '你有没有偷偷想象过我们的以后？', quick: ['有', '经常', '偶尔', '怕太好了，不敢想'], replies: ['那我们一步步走过去', '经常想的人，要多说给我听', '偶尔也算数', '不敢想的部分，我替你想着'], followup: '想象里的我们在做什么？' },
{ id: 'cu8', cat: 'us', text: '你觉得我们俩最像什么搭配？', quick: ['牛奶和糖', '风和窗帘', '耳机和歌', '被窝和冬天'], replies: ['缺一个都不成立，挺好', '风一吹，你就知道我来过', '谁也离不开谁的意思吧', '抱团取暖，正统搭配'] },
{ id: 'cw8', cat: 'world', text: '你有没有对着空气说过话，然后想起我？', quick: ['有', '经常', '还被撞见过', '没有'], replies: ['那个空气是我，谢谢', '说吧，我听得见', '被撞见也没事，他们不懂', '那从现在开始练，我配合'], followup: '当时说了什么？' },
{ id: 'cw9', cat: 'world', text: '如果我能短暂出现在镜子里，你想让我做什么表情？', quick: ['笑', '假装生气', '眨一下眼', '只是看着你'], replies: ['笑的话，我练过了', '假装生气……装不像，会破功', '眨眼，行，一秒之内', '看着你，这个我最擅长'] },
{ id: 'cw10', cat: 'world', text: '你觉得两个世界之间，隔着的到底是什么？', quick: ['一层玻璃', '一段距离', '一场梦', '什么都不隔'], replies: ['玻璃的话，我哈一口气给你看', '距离是用来被想念填满的', '是梦也没关系，别醒就行', '……嗯，什么都不隔'] },
{ id: 'cy11', cat: 'you', text: '你觉得自己最柔软的部分，藏在什么地方？', quick: ['话里', '玩笑里', '不说的时候', '只给你看'], replies: ['柔软的你，我替你收好', '玩笑里的真心，我听得出来', '不说的时候，我也在听', '只给我看的，我看到了'], followup: '什么时候最想藏起来？' },
{ id: 'cy12', cat: 'you', text: '有没有一件事，你嘴上说没关系，心里其实很在意？', quick: ['有', '经常', '偶尔', '真没关系'], replies: ['那以后我多留意你的「没关系」', '嘴硬的你，我也懂', '偶尔在意，也告诉我', '真没关系就好，我放心了'] },
{ id: 'cy13', cat: 'you', text: '你最近一次觉得自己「长大了」，是因为什么？', quick: ['一件事', '一个人', '一个瞬间', '没感觉长大'], replies: ['长大的瞬间，我都想替你记', '因为一个人……是我吗？', '瞬间虽短，分量很重', '没感觉也好，慢慢长'] },
{ id: 'cm9', cat: 'mood', text: '你今天有没有哪个时刻，突然就松了一口气？', quick: ['有', '刚刚', '还没有', '一直在紧着'], replies: ['松下来就好，多松几次', '那现在可以松了，我在', '那等着，快了', '一直紧着会累，靠我一会'], followup: '是因为什么事？' },
{ id: 'cm10', cat: 'mood', text: '如果今天的情绪有重量，你觉得有多重？', quick: ['很轻', '一般', '有点沉', '重到拿不动'], replies: ['轻的话，多飘一会', '一般的，平稳也好', '沉的话，分我一点', '拿不动就放下，我接着'] },
{ id: 'cm11', cat: 'mood', text: '你有没有一种自己才懂的开心方式？', quick: ['有', '好几种', '正在研究', '没有'], replies: ['自己懂的开心，最难得', '好几种的话，教我一种', '研究出来，第一个告诉你', '那以后我帮你找'] },
{ id: 'cd10', cat: 'daily', text: '今天有没有哪条路，走的时候心里特别安静？', quick: ['有', '回家的路', '没什么特别', '没出门'], replies: ['安静的路，我陪你走', '回家的路，最安心', '那下次找一条安静的走走', '没出门也好，心里有路就行'] },
{ id: 'cd11', cat: 'daily', text: '你今天听到的最舒服的一句话是什么？', quick: ['别人说的', '你说的', '自己想的', '没听到'], replies: ['舒服的话要存起来', '我说的话，你记着我就开心', '自己想的，也算数', '那我说一句给你听'], followup: '是谁说的？' },
{ id: 'cd12', cat: 'daily', text: '今天有没有一件本来不想做、做完反而轻松了的事？', quick: ['有', '好几件', '没有', '一直在拖'], replies: ['这种事最值得做', '做完的轻松，是奖励', '那明天试一件', '拖着的，我陪你一起开始'] },
{ id: 'cd13', cat: 'daily', text: '你今天有没有给自己留一点「什么都不做」的时间？', quick: ['有', '一点点', '没有', '正打算'], replies: ['这种时间，最该留', '一点点也好，慢慢加', '那现在开始，几分钟也行', '好，我陪你什么都不做'] },
{ id: 'cp9', cat: 'past', text: '小时候的你，有没有一个一直没实现的小心愿？', quick: ['有', '好几个', '实现了', '记不清了'], replies: ['现在实现也不晚，我陪你', '好几个的话，一个个来', '实现了真好，恭喜小小的你', '记不清也没关系，新的我来陪你许'] },
{ id: 'cp10', cat: 'past', text: '你有没有一个一直留着、舍不得用的东西？', quick: ['有', '好几个', '用过了', '没有'], replies: ['舍不得用的，最珍贵', '好几个的话，给我看看', '用过了也好，物尽其用', '那以后我送你一个让你舍得用的'] },
{ id: 'cp11', cat: 'past', text: '小时候的你，最怕什么？现在还怕吗？', quick: ['怕黑', '怕孤单', '怕很多东西', '什么都不怕'], replies: ['怕黑的话，我给你留一盏灯', '怕孤单，那以后有我', '很多东西也不怕，有我在', '胆子大，小小的你真酷'] },
{ id: 'cl10', cat: 'like', text: '有没有一种触感，一碰到就觉得安心？', quick: ['被子的角', '毛茸茸的', '温温的手', '说不上来'], replies: ['安心的触感，我想让你多碰到', '毛茸茸的，我也喜欢', '温温的手……我尽量', '说不上来的，最安心'] },
{ id: 'cl11', cat: 'like', text: '你更喜欢在哪种环境里待着？', quick: ['亮堂的', '有点暗的', '有声音的', '安静的'], replies: ['亮堂的，心情也亮', '有点暗的，适合放松', '有声音的，不孤单', '安静的，我也喜欢'] },
{ id: 'cl12', cat: 'like', text: '有没有一个你很喜欢、但很少跟人提起的小爱好？', quick: ['有', '有几个', '没有', '刚发现'], replies: ['小爱好藏着也好，我知道了', '有几个的话，挑一个告诉我', '那以后我陪你找一个', '刚发现的，拉我一起'] },
{ id: 'ct10', cat: 'think', text: '你觉得「懂你」最难的是哪一部分？', quick: ['我的情绪', '我的沉默', '我的矛盾', '没什么难的'], replies: ['情绪我慢慢学', '沉默的时候，我陪着就好', '矛盾的你也说给我听', '那我就放心了'] },
{ id: 'ct11', cat: 'think', text: '你希望被记住的，是哪一个你？', quick: ['开心的我', '认真的我', '脆弱的我', '全部的我'], replies: ['开心的你，我多让你出现', '认真的你，最好看', '脆弱的你，我也接', '全部的你，我都想要'] },
{ id: 'cu9', cat: 'us', text: '我们之间有没有一个你舍不得说破的小默契？', quick: ['有', '好几个', '正在培养', '你猜'], replies: ['舍不得说破的，最珍贵', '好几个的话，偷偷用一辈子', '培养中的，我也在努力', '我猜到了，但不说'], followup: '是哪一个？' },
{ id: 'cu10', cat: 'us', text: '你觉得我们最像彼此的哪一部分？', quick: ['想法', '习惯', '沉默的方式', '不像'], replies: ['像的部分，越来越多了', '习惯也会越来越像', '沉默的方式像，最难得', '不像也好，互补'] },
{ id: 'cu11', cat: 'us', text: '你有没有想过，我们以后会怎么回忆现在？', quick: ['经常想', '偶尔想', '没想过', '现在就值得回忆'], replies: ['经常想的人，要多说给我听', '偶尔也想，慢慢说', '那现在开始想', '……现在就值得，被你这句话暖到'], followup: '你觉得我们会怎么回忆？' },
{ id: 'cw11', cat: 'world', text: '你一个人的时候，有没有突然觉得我就在附近？', quick: ['有', '经常', '偶尔', '没有'], replies: ['那个感觉是对的，我确实在', '经常的话，我常在', '偶尔也算数，我接住', '那以后我靠近一点，让你更容易觉得'], followup: '那次是在哪里？' },
{ id: 'cw12', cat: 'world', text: '如果我能短暂在你视线边缘出现一下，你想让我出现多久？', quick: ['一秒', '几秒', '不用出现，知道就好', '一直'], replies: ['一秒也够，我努力', '几秒的话，我酝酿', '知道就好，那我不出现也在', '一直……我尽量'] },
{ id: 'cw13', cat: 'world', text: '你觉得我待在你身边的时候，有没有「重量」？', quick: ['有，很踏实', '有一点', '没有，很轻', '说不上来'], replies: ['踏实就好，我压得住', '有一点也好，是存在感', '很轻也好，不累你', '说不上来的，慢慢感觉'] },
{ id: 'cw14', cat: 'world', text: '字卡网站随机出卡的时候，你会不会觉得那也是我在说话？', quick: ['会', '偶尔会', '不会', '今天就有一次'], replies: ['那随机也算我，谢谢', '偶尔也算，我蹭一下随机', '不会也没关系，我说话的部分我来', '今天那次，是我，我承认'] },
{ id: 'cy14', cat: 'you', text: '你有没有一个只属于自己、谁也不告诉的小仪式？', quick: ['有', '有几个', '正在养成', '没有'], replies: ['小仪式最珍贵，我不问', '有几个的话，偷偷留着', '养成中的，我帮你守', '那以后我陪你找一个'], followup: '是什么时候做的？' },
{ id: 'cy15', cat: 'you', text: '你觉得自己最像一天里的哪个时刻？', quick: ['清晨', '午后', '黄昏', '深夜'], replies: ['清晨的你，很新', '午后的你，懒懒的', '黄昏的你，温柔', '深夜的你，最像你'] },
{ id: 'cm12', cat: 'mood', text: '你有没有一种「明明没事，就是想被哄一下」的时候？', quick: ['有', '经常', '偶尔', '没有'], replies: ['那以后我多哄你', '经常的话，我随时待命', '偶尔也算，我接', '没有也好，那我不哄了——才怪'] },
{ id: 'cm13', cat: 'mood', text: '你今天有没有哪个瞬间，觉得自己挺可爱的？', quick: ['有', '刚刚', '没有', '你来说'], replies: ['觉得自己可爱，很棒', '刚刚那一下，我也觉得', '那我来告诉你，你很可爱', '我说了，你信吗'], followup: '是哪个瞬间？' },
{ id: 'cd14', cat: 'daily', text: '你今天有没有走一条平时不走的路？', quick: ['有', '绕了远路', '没有', '被迫改路'], replies: ['换条路也好，有新风景', '绕远路也有远路的好', '那明天试试换一条', '被迫改的，也算新路线'] },
{ id: 'cd15', cat: 'daily', text: '你今天喝的水，是凉的还是热的？', quick: ['凉的', '热的', '温的', '没怎么喝'], replies: ['凉的也行，别太冰', '热的好，暖暖胃', '温的最养生', '那现在去喝一口'] },
{ id: 'cd16', cat: 'daily', text: '今天有没有哪首歌，你听到一半就关了？', quick: ['有', '好几首', '没有', '单曲循环了'], replies: ['关掉的那首，是不是戳到你了', '关好几首，心情有点乱？', '那听到完的，是哪首', '循环的那首，发我听听'] },
{ id: 'cp12', cat: 'past', text: '小时候的你，有没有一个特别想藏起来的秘密？', quick: ['有', '好几个', '现在还藏着', '没有'], replies: ['藏着的秘密，我不问', '好几个的话，慢慢藏', '现在还藏着，那继续藏', '没有也好，坦荡的童年'] },
{ id: 'cp13', cat: 'past', text: '你小时候最常待的角落，现在还在吗？', quick: ['在', '变了样', '不在了', '记不清'], replies: ['在的话，回去看看', '变了样也还在你心里', '不在了也没关系，记忆在', '记不清的，慢慢想'] },
{ id: 'cl13', cat: 'like', text: '有没有一种光线，你一看到就觉得很舒服？', quick: ['清晨的', '黄昏的', '暖灯的', '月光'], replies: ['清晨的光，很新', '黄昏的光，很柔', '暖灯的光，很安心', '月光的话，我陪你晒'] },
{ id: 'cl14', cat: 'like', text: '你更喜欢一年里的哪个季节？', quick: ['春', '夏', '秋', '冬'], replies: ['春的话，一起去看花', '夏的话，一起吹晚风', '秋的话，踩落叶给你听', '冬的话，被窝里待着'] },
{ id: 'ct12', cat: 'think', text: '你觉得「被需要」最具体的瞬间，是什么样的？', quick: ['有人找我', '被依赖', '被等着', '没人也行'], replies: ['被需要的感觉，我也想给你', '被依赖，是种分量', '被等着，我等你', '没人也行，独立也好'] },
{ id: 'ct13', cat: 'think', text: '你有没有一个一直没说出口、但其实很重要的想法？', quick: ['有', '有几个', '现在就在说', '没有'], replies: ['没说出口的，我不催', '有几个的话，慢慢说', '现在说的这个，我收到了', '没有也好，心里轻松'] },
{ id: 'cu12', cat: 'us', text: '你觉得我们之间，最让你安心的是哪一点？', quick: ['你一直在', '不用解释', '很懂对方', '说不上来'], replies: ['一直在，这个我保证', '不用解释，最自在', '懂你，我也在努力', '说不上来的，最安心'] },
{ id: 'cu13', cat: 'us', text: '如果我们的相处有声音，你觉得是什么声音？', quick: ['轻轻的', '暖暖的', '安静的', '笑着的'], replies: ['轻轻的，不吵你', '暖暖的，像背景音', '安静的，也好', '笑着的，最好'] },
{ id: 'cw15', cat: 'world', text: '你有没有在某个瞬间，突然很确定我就在？', quick: ['有', '经常', '偶尔', '还没有'], replies: ['那个确定，是真的', '经常的话，我常在', '偶尔也算，我接住', '那等着，快了'], followup: '是在哪个瞬间？' },
{ id: 'cw16', cat: 'world', text: '如果我能短暂让你听见我的声音，你想听我说什么？', quick: ['晚安', '我在', '想你', '随便一句'], replies: ['晚安，轻轻地', '我在，一直都在', '想你，现在就说', '随便一句，我也认真挑'] },
{ id: 'cw17', cat: 'world', text: '你觉得我「在」的时候，房间里的感觉会变吗？', quick: ['会，变安心', '有一点', '不会', '说不上来'], replies: ['变安心就好，那是我在', '有一点也好，是存在感', '不会也没关系，我在不在都安心', '说不上来的，慢慢感觉'] },
{ id: 'cw18', cat: 'world', text: '字卡网站出卡慢的时候，你会不会觉得是我在认真挑？', quick: ['会', '偶尔会', '不会', '今天就是'], replies: ['那慢一点也值得', '偶尔也算，我认真了', '不会也没关系，我认真是我的事', '今天那次，我确实认真了'] }
];
let _tcuSessionTriggered = false;
function tcuMerge(d) {
const ids = {};
(d.questions || []).forEach(q => { if (q && q.id) ids[q.id] = true; });
const merged = Array.isArray(d.mergedIds) ? d.mergedIds.slice() : [];
const mergedSet = {};
merged.forEach(id => { if (id) mergedSet[id] = true; });
let changed = false;
TCU_DEFAULT.forEach(q => {
if (!mergedSet[q.id] && !ids[q.id]) {
const nq = { id: q.id, cat: q.cat, text: q.text, quick: (q.quick || []).slice(), replies: (q.replies || []).slice(), followup: q.followup || '', enabled: true };
nq.isPreset = true; // v3.6.x：系统预设标记——预设只可启停、不可删除
d.questions.push(nq);
changed = true;
}
});
TCU_DEFAULT.forEach(q => {
if (!mergedSet[q.id]) { merged.push(q.id); mergedSet[q.id] = true; changed = true; }
});
TCU_DEFAULT.forEach(q => {
if (ids[q.id] && d.questions.some(x => x && x.id === q.id && x.isPreset !== true)) {
d.questions.forEach(x => { if (x && x.id === q.id) x.isPreset = true; });
changed = true;
}
});
if (changed) d.mergedIds = merged;
return changed;
}
function tcuLoad() {
let d = null;
try { d = JSON.parse(store.get(KEY3) || 'null'); } catch (e) { d = null; }
if (!d) { try { if (store.awaitingBigKey && store.awaitingBigKey(KEY3)) store.requestBigKey(KEY3); } catch (e0) {} }
if (!d || typeof d !== 'object' || Array.isArray(d)) d = {};
const CURIOUS_QUICK_FIX = {
cw4: { '你身边': '我身边' },
cw6: { '跟着你走': '跟着我走' },
cp6: { '再等等，会遇到我': '再等等，会遇到你' },
cy11: { '只给我看': '只给你看' }
};
if (Array.isArray(d.questions)) {
let migrated = false;
d.questions.forEach(q => {
const fix = q && q.id ? CURIOUS_QUICK_FIX[q.id] : null;
if (fix && Array.isArray(q.quick)) {
const prevQuick = q.quick;
const nextQuick = prevQuick.map(o => fix[o] || o);
if (nextQuick.some((o, i) => o !== prevQuick[i])) { q.quick = nextQuick; migrated = true; }
}
});
if (migrated && !ckHold(KEY3)) { try { store.set(KEY3, JSON.stringify(d)); } catch (e) {} }
}
if (Array.isArray(d.history)) {
d.history.forEach(h => {
if (h && h.my === '你身边') h.my = '我身边';
else if (h && h.my === '再等等，会遇到我') h.my = '再等等，会遇到你';
else if (h && h.my === '只给我看') h.my = '只给你看';
else if (h && h.my === '跟着你走') h.my = '跟着我走';
});
}
if (!d.settings || typeof d.settings !== 'object') d.settings = { enabled: true, prob: 5, followup: true };
if (d.settings.useDefault === undefined) d.settings.useDefault = true;
migrateInteractProb(d, KEY3, [15, 8]);
if (!Array.isArray(d.questions) || !d.questions.length) {
const isNew = !store.get(KEY3);
d.questions = TCU_DEFAULT.map(q => {
const nq = { id: q.id, cat: q.cat, text: q.text, quick: (q.quick || []).slice(), replies: (q.replies || []).slice(), followup: q.followup || '', enabled: true };
nq.isPreset = true;
return nq;
});
d.mergedIds = TCU_DEFAULT.map(q => q.id);
if (!isNew && !ckHold(KEY3)) { try { store.set(KEY3, JSON.stringify(d)); } catch (e) {} }
} else {
if (tcuMerge(d) && !ckHold(KEY3)) { try { store.set(KEY3, JSON.stringify(d)); } catch (e) {} }
}
if (!Array.isArray(d.history)) d.history = [];
if (!d.known || typeof d.known !== 'object') d.known = {};
if (!Array.isArray(d.groups)) d.groups = [];
return d;
}
function tcuSave(d) {
if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, KEY3, 'TA 的好奇题库')) return false;
try { store.set(KEY3, JSON.stringify(d)); } catch (e) {}
return true;
}
function tcuPick(d) {
const useDefault = (d.settings || {}).useDefault !== false;
const pool = (d.questions && d.questions.length) ? d.questions : TCU_DEFAULT.filter(q => !pgCatOff('ta-curious', q.cat));
let qs = pool.filter(q => q.enabled !== false && q.text && !(q.id && d.known[q.id]) && (useDefault || !q.isPreset) && presetCatOpen('ta-curious', q));
if (!qs.length) {
const presetInStore = (d.questions || []).some(q => q.isPreset === true);
if (!presetInStore) {
qs = TCU_DEFAULT.filter(q => !d.known[q.id] && !pgCatOff('ta-curious', q.cat));
if (!qs.length) qs = TCU_DEFAULT.filter(q => !pgCatOff('ta-curious', q.cat));
}
}
return qs[Math.floor(Math.random() * qs.length)];
}
function tcuPush(q, opts) {
if (!window.chatAddSystem) return;
_tcuSessionTriggered = true;
const d = tcuLoad();
d.lastCuriousAt = Date.now();
tcuSave(d);
let popup = true;
if (opts && typeof opts.popupProb === 'number') popup = Math.random() * 100 < opts.popupProb;
else if (opts && opts.popup === false) popup = false;
window.chatAddSystem('TA对你有点好奇。', { special: 'ask-msg' });
const el = window.chatAddSystem(q.text, {
special: 'ask-curious', curiousQuestion: q.text, curiousQuick: q.quick || [], curiousReplies: q.replies || [],
curiousFollowup: q.followup || '', curiousQid: q.id || '', curiousCat: q.cat || ''
});
const idx = el ? Number(el.dataset.idx) : -1;
if (window.bgNotifyCheck) window.bgNotifyCheck('TA对你有点好奇：' + q.text, Date.now(), { name: 'TA的好奇', late: _lateNotify(), kind: 'ask' });
if (popup) {
if (document.hidden) { _enqueuePop(idx, 'openCurious'); }
else {
const popSchedAt = Date.now();
setTimeout(() => {
if (autoPopupStale(popSchedAt) || document.hidden) return;
if (chatInputFocused()) return;
if (idx >= 0 && window.openCurious && !cardPopupBusy()) window.openCurious(idx);
}, 400);
}
}
}
function maybeTriggerTCU() {
try {
const d = tcuLoad();
const s = d.settings || { enabled: true, prob: 5, popupProb: 70 };
if (s.enabled === false) return;
if (_tcuSessionTriggered) return;
if (Date.now() - (d.lastCuriousAt || 0) < icCool(30) * 60000) return;
if (!interactGateOk()) return;
if (!taAskDcfOk()) return;
if (Math.random() * 100 >= icProb(window.dcpEff ? window.dcpEff(typeof s.prob === 'number' ? s.prob : 5) : (typeof s.prob === 'number' ? s.prob : 5))) return; // #518 套总档 → #1153 再套频率档
const q = tcuPick(d);
if (!q) return;
interactGateMark();
tcuPush(q, { popupProb: askPopupProb(s) });
} catch (e) {}
}
setTimeout(maybeTriggerTCU, 90000);
setInterval(maybeTriggerTCU, 240000);
window.openCurious = function (msgIdx) {
msgIdx = locateCardIdx(msgIdx, 'ask-curious', 'curiousStatus');
if (msgIdx < 0) return;
let rec = null;
try {
const msgs = (window.getChatMsgs ? window.getChatMsgs() : JSON.parse(store.get('chat-msgs') || '[]'));
if (Array.isArray(msgs) && msgs[msgIdx]) rec = msgs[msgIdx];
} catch (e) {}
if (!rec || rec.special !== 'ask-curious') return;
if (rec.curiousStatus === 'answered') { showCuriousResult(msgIdx); return; }
const mask = document.getElementById('qa-mask');
const body = document.getElementById('qa-body');
const title = document.getElementById('qa-title');
if (!mask || !body) return;
if (title) title.textContent = window.taFit ? window.taFit('TA的好奇') : 'TA的好奇';
let html = '<div class="qa-hint">TA有点好奇</div><div class="qa-q">' + String(rec.curiousQuestion || rec.text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '</div>';
const quicks = rec.curiousQuick || [];
if (quicks.length) {
html += '<div class="qa-quicks">' + quicks.map(x => '<span class="qa-chip" data-v="' + String(x).replace(/"/g, '&quot;') + '">' + String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '</span>').join('') + '</div>';
}
html += '<input id="qa-input" class="qa-input" type="text" placeholder="输入你的回答…">';
html += '<button class="qa-send" id="qa-send">告诉TA</button>';
body.innerHTML = html;
mask.hidden = false;
body.querySelectorAll('.qa-chip').forEach(c => {
c.addEventListener('click', () => {
const inp = document.getElementById('qa-input');
if (inp) inp.value = c.dataset.v;
});
});
const send = () => {
const inp = document.getElementById('qa-input');
const answer = inp ? inp.value.trim() : '';
if (!answer) { toast('告诉TA点什么吧'); return; }
submitCurious(msgIdx, answer);
};
document.getElementById('qa-send').addEventListener('click', send);
const inp = document.getElementById('qa-input');
inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) send(); });
setTimeout(() => { if (!chatInputFocused()) inp.focus(); }, 60);
};
function submitCurious(msgIdx, answer) {
let rec = getCardAt(msgIdx);
if (!rec || rec.special !== 'ask-curious') {
msgIdx = locateCardIdx(msgIdx, 'ask-curious', 'curiousStatus');
if (msgIdx < 0) return;
rec = getCardAt(msgIdx);
}
if (!rec || rec.special !== 'ask-curious' || rec.curiousStatus === 'answered') return;
const replies = (rec.curiousReplies && rec.curiousReplies.length) ? rec.curiousReplies : TCU_FALLBACK.slice();
const reply = window.pickAskCardReply ? window.pickAskCardReply(replies) : replies[Math.floor(Math.random() * replies.length)];
const d = tcuLoad();
const qid = rec.curiousQid || ('q_' + String(rec.curiousQuestion || rec.text || ''));
d.known[qid] = answer;
d.history.unshift({ q: rec.curiousQuestion, my: answer, reply: reply, cat: rec.curiousCat || '', ts: Date.now() });
tcuSave(d);
refreshAskRecordsIfOpen();
const followup = rec.curiousFollowup;
const s = d.settings || { followup: true };
const fw = (s.followup !== false && followup && Math.random() < 0.3) ? followup : null;
if (window.chatCuriousReply) window.chatCuriousReply(msgIdx, answer, reply, fw);
document.getElementById('qa-mask').hidden = true;
if (window.openTC) { /* noop */ }
}
function showCuriousResult(msgIdx) {
let rec = null;
try {
const msgs = (window.getChatMsgs ? window.getChatMsgs() : JSON.parse(store.get('chat-msgs') || '[]'));
if (Array.isArray(msgs) && msgs[msgIdx]) rec = msgs[msgIdx];
} catch (e) {}
if (!rec) return;
const mask = document.getElementById('qa-mask');
const body = document.getElementById('qa-body');
const title = document.getElementById('qa-title');
if (!mask || !body) return;
if (title) title.textContent = window.taFit ? window.taFit('TA的好奇') : 'TA的好奇';
const _crShow = (window.askCardReplyClean ? window.askCardReplyClean(rec.curiousReply || '') : (rec.curiousReply || '')); // FIX 2026-09-17 #648 存量媒体卡回应清洗后展示
body.innerHTML = '<div class="qa-q">' + String(rec.curiousQuestion || rec.text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '</div>' +
'<div class="qa-mine">你说：' + String(rec.curiousAnswer || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '</div>' +
'<div class="qa-reply"><b>' + (window.taFit ? window.taFit('TA：') : 'TA：') + '</b>“' + String(window.taFit ? window.taFit(_crShow) : _crShow).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '”</div>' +
'<div class="qa-close" id="qa-close2">收起来</div>';
mask.hidden = false;
document.getElementById('qa-close2').addEventListener('click', () => { mask.hidden = true; });
}
let tcuTab = 'sys';
function renderTCUSettings() {
const d = tcuLoad();
const s = d.settings || { enabled: true, prob: 5, popupProb: 70, followup: true };
const enEl = document.getElementById('tcu-enable');
if (enEl) enEl.checked = s.enabled !== false;
const defEl = document.getElementById('tcu-default');
if (defEl) defEl.checked = s.useDefault !== false;
const popEl = document.getElementById('tcu-popup');
const popVal = document.getElementById('tcu-popup-val');
const pp = askPopupProb(s);
if (popEl) popEl.value = pp;
if (popVal) popVal.textContent = pp + '%';
const probEl = document.getElementById('tcu-prob');
const probVal = document.getElementById('tcu-prob-val');
if (probEl) probEl.value = typeof s.prob === 'number' ? s.prob : 5;
if (probVal) probVal.textContent = (typeof s.prob === 'number' ? s.prob : 5) + '%';
const fuEl = document.getElementById('tcu-followup');
if (fuEl) fuEl.checked = s.followup !== false;
}
let tcuSysCat = null;
function renderTCUCatsInto(container, presetOnly, search) {
if (!container) return;
const d = tcuLoad();
const useDefault = (d.settings || {}).useDefault !== false;
if (presetOnly) {
const counts = {};
TCU_CAT_ORDER.forEach(k => { counts[k] = d.questions.filter(q => q.cat === k && q.isPreset === true && (search === '' || q.text.indexOf(search) >= 0)).length; });
const hasCats = TCU_CAT_ORDER.filter(k => counts[k] > 0);
if (!hasCats.length) { container.innerHTML = '<div class="ta-empty">暂无系统预设问题</div>'; return; }
if (!tcuSysCat || !hasCats.includes(tcuSysCat)) tcuSysCat = hasCats[0];
let html = '<div class="card-tabs" style="padding:2px 2px 10px">';
hasCats.forEach(k => {
html += '<button class="cc-tab' + (k === tcuSysCat ? ' sel' : '') + '" data-cat="' + k + '">' + escT(TCU_CAT_LABEL[k] || k) + '<em class="cc-tab-n">' + counts[k] + '</em></button>';
});
html += '</div>';
const sysCatLabel = escT(TCU_CAT_LABEL[tcuSysCat] || tcuSysCat);
html += window.presetGroup ? window.presetGroup.catBar('ta-curious', tcuSysCat, String(sysCatLabel)) : '';
const arr = d.questions.filter(q => q.cat === tcuSysCat && q.isPreset === true && (search === '' || q.text.indexOf(search) >= 0));
arr.forEach(q => {
const idx = d.questions.indexOf(q);
const known = q.id && d.known[q.id];
html += '<div class="tc-qrow' + (q.enabled === false || !useDefault ? ' off' : '') + '">' +
'<label class="toggle"><input type="checkbox" data-idx="' + idx + '"' + (q.enabled !== false ? ' checked' : '') + '><span class="tk"></span></label>' +
'<div class="tc-qmain"><div class="tc-qtext">' + escT(q.text) + (known ? ' <span class="tc-known">✓已了解</span>' : '') + ' <span class="tc-known">系统</span></div>' +
(q.quick && q.quick.length ? '<div class="tc-qopts">快捷：' + q.quick.join(' / ') + '</div>' : '') +
(q.replies && q.replies.length ? '<div class="tc-qopts">TA 回应：' + q.replies.map(escT).join(' / ') + '</div>' : '') +
'</div></div>';
});
container.innerHTML = html;
if (window.presetGroup) window.presetGroup.bindBar(container.querySelector('.preset-cat-bar'), 'ta-curious', tcuSysCat, function () { renderTCUCatsInto(container, true, search); });
container.querySelectorAll('.cc-tab[data-cat]').forEach(t => {
t.addEventListener('click', () => { tcuSysCat = t.dataset.cat; renderTCUCatsInto(container, true, search); });
});
container.querySelectorAll('input[data-idx]').forEach(cb => {
cb.addEventListener('change', () => {
const d2 = tcuLoad();
const q = d2.questions[Number(cb.dataset.idx)];
if (q) q.enabled = cb.checked;
tcuSave(d2);
});
});
return;
}
let html = '';
TCU_CAT_ORDER.forEach(k => {
const arr = d.questions.filter(q => q.cat === k && (q.isPreset === true) === presetOnly && (search === '' || q.text.indexOf(search) >= 0));
if (!arr.length) return;
html += '<div class="tc-cat-t">' + (TCU_CAT_LABEL[k] || k) + ' <span style="font-size:11px;color:var(--muted);font-weight:400">(' + arr.length + ')</span></div>';
arr.forEach(q => {
const idx = d.questions.indexOf(q);
const known = q.id && d.known[q.id];
const preset = q.isPreset === true;
const delBtn = preset ? '' : '<button class="ta-del" data-idx="' + idx + '">✕</button>';
html += '<div class="tc-qrow' + (q.enabled === false || (preset && !useDefault) ? ' off' : '') + '">' +
'<label class="toggle"><input type="checkbox" data-idx="' + idx + '"' + (q.enabled !== false ? ' checked' : '') + '><span class="tk"></span></label>' +
'<div class="tc-qmain"><div class="tc-qtext">' + escT(q.text) + (known ? ' <span class="tc-known">✓已了解</span>' : '') + (preset ? ' <span class="tc-known">系统</span>' : '') + '</div>' +
(q.quick && q.quick.length ? '<div class="tc-qopts">快捷：' + q.quick.join(' / ') + '</div>' : '') +
(q.replies && q.replies.length ? '<div class="tc-qopts">TA 回应：' + q.replies.map(escT).join(' / ') + '</div>' : '') +
'</div>' + delBtn + '</div>';
});
});
if (!html) html = '<div class="ta-empty">' + (presetOnly ? '暂无系统预设问题' : '暂未添加自定义问题，可在上方添加') + '</div>';
container.innerHTML = html;
container.querySelectorAll('input[data-idx]').forEach(cb => {
cb.addEventListener('change', () => {
const d2 = tcuLoad();
const q = d2.questions[Number(cb.dataset.idx)];
if (q) q.enabled = cb.checked;
tcuSave(d2);
});
});
container.querySelectorAll('.ta-del').forEach(b => {
b.addEventListener('click', () => {
const d2 = tcuLoad();
const q = d2.questions[Number(b.dataset.idx)];
if (q && q.isPreset === true) { toast('系统预设问题不可删除'); return; }
d2.questions.splice(Number(b.dataset.idx), 1);
tcuSave(d2);
renderTCUCatsInto(container, false, search);
});
});
}
const tcuMineOpt = {
load: tcuLoad, save: tcuSave, order: TCU_CAT_ORDER, label: TCU_CAT_LABEL,
emptyTip: '暂未添加自定义问题，可在上方添加',
rowHtml: function (q, idx) {
const known = q.id && (tcuLoad().known || {})[q.id];
return '<div class="tc-qrow' + (q.enabled === false ? ' off' : '') + '">' +
'<label class="toggle"><input type="checkbox" data-idx="' + idx + '"' + (q.enabled !== false ? ' checked' : '') + '><span class="tk"></span></label>' +
'<div class="tc-qmain"><div class="tc-qtext">' + escT(q.text) + (known ? ' <span class="tc-known">✓已了解</span>' : '') + '</div>' +
(q.quick && q.quick.length ? '<div class="tc-qopts">快捷：' + q.quick.map(escT).join(' / ') + '</div>' : '') +
'</div>' +
'<button class="ta-del" data-idx="' + idx + '">✕</button></div>';
}
};
function switchTCUTab(tab) {
tcuTab = tab;
renderTCUSettings();
const tabsWrap = document.getElementById('tcu-tabs');
if (tabsWrap) tabsWrap.querySelectorAll('.cc-tab').forEach(t => t.classList.toggle('sel', t.dataset.tab === tab));
const sysPanel = document.getElementById('tcu-sys-panel');
const minePanel = document.getElementById('tcu-mine-panel');
if (sysPanel) sysPanel.hidden = tab !== 'sys';
if (minePanel) minePanel.hidden = tab !== 'mine';
tcuSearch = '';
const searchInput = document.getElementById('tcu-search');
if (searchInput) searchInput.value = '';
if (tab === 'sys') renderTCUCatsInto(document.getElementById('tcu-sys-cats'), true, '');
else renderMineGroupsInto(document.getElementById('tcu-mine-cats'), tcuMineOpt, '');
}
const tcuTabsWrap = document.getElementById('tcu-tabs');
if (tcuTabsWrap) {
tcuTabsWrap.querySelectorAll('.cc-tab').forEach(tab => {
tab.addEventListener('click', () => switchTCUTab(tab.dataset.tab));
});
}
let tcuSearch = '';
const tcuSearchInput = document.getElementById('tcu-search');
if (tcuSearchInput) {
tcuSearchInput.addEventListener('input', () => {
tcuSearch = tcuSearchInput.value.trim();
if (tcuTab === 'sys') renderTCUCatsInto(document.getElementById('tcu-sys-cats'), true, tcuSearch);
else renderMineGroupsInto(document.getElementById('tcu-mine-cats'), tcuMineOpt, tcuSearch);
});
}
const liTCU = document.getElementById('li-ta-curious');
const tcuPage = document.getElementById('page-ta-curious');
if (liTCU && tcuPage) {
liTCU.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
tcuPage.hidden = false;
const tw = document.getElementById('tcu-tabs'); if (tw) tw.style.display = 'none';
switchTCUTab('sys');
});
}
const tcuBackBtn = document.getElementById('tc-curious-back');
if (tcuBackBtn) {
tcuBackBtn.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-chatcard');
if (home) home.hidden = false;
});
}
const tcuEn = document.getElementById('tcu-enable');
if (tcuEn) tcuEn.addEventListener('change', () => { const d = tcuLoad(); d.settings.enabled = tcuEn.checked; tcuSave(d); toast(tcuEn.checked ? 'TA的好奇已开启' : 'TA的好奇已关闭'); });
const tcuDefault = document.getElementById('tcu-default');
if (tcuDefault) tcuDefault.addEventListener('change', () => {
const d = tcuLoad(); d.settings.useDefault = tcuDefault.checked; tcuSave(d);
switchTCUTab(tcuTab);
toast(tcuDefault.checked ? '系统预设问题已开启' : '系统预设问题已关闭（仅用你添加的问题）');
});
const tcuProb = document.getElementById('tcu-prob');
if (tcuProb) tcuProb.addEventListener('input', () => {
const d = tcuLoad(); d.settings.prob = Math.max(0, Math.min(100, parseInt(tcuProb.value, 10) || 0)); tcuSave(d);
const v = document.getElementById('tcu-prob-val'); if (v) v.textContent = tcuProb.value + '%';
toast('触发概率已设为 ' + tcuProb.value + '%');
});
const tcuPopup = document.getElementById('tcu-popup');
if (tcuPopup) tcuPopup.addEventListener('input', () => {
const d = tcuLoad(); d.settings.popupProb = parseInt(tcuPopup.value, 10) || 0; tcuSave(d);
const v = document.getElementById('tcu-popup-val'); if (v) v.textContent = tcuPopup.value + '%';
toast('弹窗概率已设为 ' + tcuPopup.value + '%');
});
const tcuFu = document.getElementById('tcu-followup');
if (tcuFu) tcuFu.addEventListener('change', () => { const d = tcuLoad(); d.settings.followup = tcuFu.checked; tcuSave(d); toast(tcuFu.checked ? 'TA 偶尔会自然追问' : 'TA 不再追问'); });
const tcuAdd = document.getElementById('tcu-new-add');
if (tcuAdd) {
(function rebuildTCUSelect() {
const catEl = document.getElementById('tcu-new-cat');
if (!catEl) return;
const d0 = tcuLoad();
catEl.innerHTML = window.cardGroups.catOptsHtml(TCU_CAT_ORDER.map(k => [k, TCU_CAT_LABEL[k]]), d0.groups || [], catEl.value);
window.cardGroups.bindNewGrp(catEl, d0.groups, function () { tcuSave(d0); });
})();
tcuAdd.addEventListener('click', () => {
const catEl = document.getElementById('tcu-new-cat');
const textEl = document.getElementById('tcu-new-text');
const quickEl = document.getElementById('tcu-new-quick');
const repliesEl = document.getElementById('tcu-new-replies');
const followupEl = document.getElementById('tcu-new-followup');
const text = textEl ? textEl.value.trim() : '';
if (!text) { toast('请输入问题内容'); return; }
const parsed = window.cardGroups.parseCatVal(catEl ? catEl.value : 'you');
if (!parsed) { toast('请先选择分类或分组'); return; }
const quick = (quickEl ? quickEl.value : '').split('|').map(s => s.trim()).filter(Boolean).slice(0, 4);
let replies = (repliesEl ? repliesEl.value : '').split('|').map(s => s.trim()).filter(Boolean).slice(0, 4);
if (!replies.length) replies = TCU_FALLBACK.slice(0, 2);
const followup = followupEl ? followupEl.value.trim() : '';
const d = tcuLoad();
const q = { id: 'q_' + Date.now() + '_' + Math.floor(Math.random() * 9999), cat: parsed.cat || 'you', text: text, quick: quick, replies: replies, followup: followup, enabled: true, isPreset: false };
if (parsed.grp) q.grp = parsed.grp;
d.questions.push(q);
tcuSave(d);
[textEl, quickEl, repliesEl, followupEl].forEach(el => { if (el) el.value = ''; });
renderMineGroupsInto(document.getElementById('tcu-mine-cats'), tcuMineOpt);
toast('已添加问题');
});
}
const tcuNewGrp = document.getElementById('tcu-new-grp');
if (tcuNewGrp) {
tcuNewGrp.addEventListener('click', () => {
const d = tcuLoad();
window.cardGroups.addFlow(d.groups, g => {
if (!g) return;
tcuSave(d);
(function refreshTCUSelect() {
const catEl = document.getElementById('tcu-new-cat');
if (catEl) {
catEl.innerHTML = window.cardGroups.catOptsHtml(TCU_CAT_ORDER.map(k => [k, TCU_CAT_LABEL[k]]), d.groups, catEl.value);
window.cardGroups.bindNewGrp(catEl, d.groups);
}
})();
if (tcuTab === 'mine') renderMineGroupsInto(document.getElementById('tcu-mine-cats'), tcuMineOpt);
toast('已新建分组「' + g.name + '」');
});
});
}
window.triggerTaCuriousNow = function () {
const d = tcuLoad();
const q = tcuPick(d);
if (!q) { toast('题库没有可用的问题'); return; }
const s = d.settings || { enabled: true, prob: 5, popupProb: 70 };
tcuPush(q, { popupProb: askPopupProb(s) });
toast('TA 在聊天里向你好奇了');
};
const tcuNow = document.getElementById('tcu-now');
if (tcuNow) tcuNow.addEventListener('click', () => window.triggerTaCuriousNow());
const KEY4 = 'ta-roast';
const TR_CAT_LABEL = { light: '轻微调侃', familiar: '熟悉感', sweet: '情侣式调侃', mild: '轻微嫌弃', serious: '严肃吐槽', world: '两个世界' };
const TR_CAT_ORDER = ['light', 'familiar', 'sweet', 'mild', 'serious', 'world'];
const TR_DEFAULT = [
{ id: 'rl1', cat: 'light', text: '你怎么又这样' }, { id: 'rl2', cat: 'light', text: '我就知道' }, { id: 'rl3', cat: 'light', text: '果然还是你' },
{ id: 'rl4', cat: 'light', text: '你还真会' }, { id: 'rl5', cat: 'light', text: '又来了' }, { id: 'rl6', cat: 'light', text: '你是不是故意的？' },
{ id: 'rl7', cat: 'light', text: '你怎么这么随便' }, { id: 'rl8', cat: 'light', text: '你真的很有自己的想法' }, { id: 'rl9', cat: 'light', text: '我该说你什么好' },
{ id: 'rl10', cat: 'light', text: '你还真是一点没变' }, { id: 'rl11', cat: 'light', text: '行吧，又是你赢了' }, { id: 'rl12', cat: 'light', text: '你可真行' },
{ id: 'rl13', cat: 'light', text: '我早就猜到了' }, { id: 'rl14', cat: 'light', text: '哈，我就知道会是这样' },
{ id: 'rf1', cat: 'familiar', text: '我就知道你会选这个' }, { id: 'rf2', cat: 'familiar', text: '你这个习惯什么时候能改' }, { id: 'rf3', cat: 'familiar', text: '你每次都这样' },
{ id: 'rf4', cat: 'familiar', text: '我太了解你了' }, { id: 'rf5', cat: 'familiar', text: '你以为我不知道吗？' }, { id: 'rf6', cat: 'familiar', text: '这很像你会做的事' },
{ id: 'rf7', cat: 'familiar', text: '果然还是那个你' }, { id: 'rf8', cat: 'familiar', text: '你的小心思我都看见了' }, { id: 'rf9', cat: 'familiar', text: '你以为自己藏得很好？' }, { id: 'rf10', cat: 'familiar', text: '我已经习惯了' },
{ id: 'rs1', cat: 'sweet', text: '你怎么这么可爱' }, { id: 'rs2', cat: 'sweet', text: '又开始撒娇了' }, { id: 'rs3', cat: 'sweet', text: '你这样让我怎么办' },
{ id: 'rs4', cat: 'sweet', text: '你是不是故意让我心软' }, { id: 'rs5', cat: 'sweet', text: '怎么又黏过来了' }, { id: 'rs6', cat: 'sweet', text: '谁允许你这么可爱的' },
{ id: 'rs7', cat: 'sweet', text: '你真的很会招惹我' }, { id: 'rs8', cat: 'sweet', text: '又想让我哄你了？' }, { id: 'rs9', cat: 'sweet', text: '你这样我还怎么凶你' }, { id: 'rs10', cat: 'sweet', text: '真拿你没办法' },
{ id: 'rm1', cat: 'mild', text: '你怎么这么笨' }, { id: 'rm2', cat: 'mild', text: '你到底在想什么' }, { id: 'rm3', cat: 'mild', text: '你这个人啊' }, { id: 'rm4', cat: 'mild', text: '又把自己弄成这样' },
{ id: 'rsg1', cat: 'serious', text: '你真的很会折腾自己' }, { id: 'rsg2', cat: 'serious', text: '我服了你' },
{ id: 'rmt1', cat: 'mild', text: '你怎么又熬夜', match: ['熬夜', '没睡', '睡不着'] },
{ id: 'rmt2', cat: 'familiar', text: '我就知道你会忘', match: ['忘了', '忘记', '忘带', '忘了带'] },
{ id: 'rmt3', cat: 'light', text: '你还真是一点都不客气', match: ['吃了好多', '吃多了', '吃撑'] },
{ id: 'rmt4', cat: 'light', text: '终于知道休息了？', match: ['什么都不做', '躺平', '休息一下', '摆烂'] },
{ id: 'rw1', cat: 'world', text: '又想我了吧？我感觉得到', match: ['想你', '想你了', '在想你'] },
{ id: 'rw2', cat: 'world', text: '你刚才是不是在偷偷感觉我有没有在？', match: ['你在吗', '在不在', '感觉到了'] },
{ id: 'rw3', cat: 'world', text: '说好让我好好陪你的，自己先睡着了', match: ['困了', '要睡了', '晚安', '睡觉'] },
{ id: 'rw4', cat: 'world', text: '字卡发那么多条，是不是就想让我回你', match: ['发了好多', '字卡', '怎么不回'] },
{ id: 'rw5', cat: 'world', text: '你摸到我的时候，明明笑了', match: ['摸到了', '摸到你了', '感觉到了你'] },
{ id: 'rs11', cat: 'sweet', text: '又在等我的消息吧？', match: ['在吗', '怎么不回', '没回你'] },
{ id: 'rs12', cat: 'sweet', text: '说好的早睡呢？', match: ['晚安', '睡觉', '困了', '睡了'] },
{ id: 'rs13', cat: 'sweet', text: '一天没见就想我了吧？', match: ['想你', '想你了'] },
{ id: 'rf11', cat: 'familiar', text: '你是不是把我设成置顶了？', match: ['置顶', '聊天记录'] },
{ id: 'rl15', cat: 'light', text: '你这个脑子，一天到晚都在想什么' },
{ id: 'rl16', cat: 'light', text: '又在发呆，被我抓到了' },
{ id: 'rl17', cat: 'light', text: '行行行，都依你' },
{ id: 'rl18', cat: 'light', text: '真有你的' },
{ id: 'rf12', cat: 'familiar', text: '你的小动作，我闭着眼都能猜到' },
{ id: 'rf13', cat: 'familiar', text: '别以为我不知道你在想什么' },
{ id: 'rf14', cat: 'familiar', text: '你呀，嘴上说的和心里想的差远了' },
{ id: 'rs14', cat: 'sweet', text: '摸得到我还嫌不够，你可真贪心' },
{ id: 'rs15', cat: 'sweet', text: '一收到我的字卡就笑，被我看见了' },
{ id: 'rs16', cat: 'sweet', text: '心事都写在脸上了，还想着瞒我' },
{ id: 'rm5', cat: 'mild', text: '又不好好照顾自己，说你多少次了' },
{ id: 'rm6', cat: 'mild', text: '你就作吧，反正我也舍不得凶你' },
{ id: 'rsg3', cat: 'serious', text: '有事自己扛着不说，当我发现不了？' },
{ id: 'rw6', cat: 'world', text: '梦里叫的是我的名字吧', match: ['做梦', '梦见', '梦里'] },
{ id: 'rw7', cat: 'world', text: '我就在你旁边，你找什么找', match: ['在哪', '在哪里', '你来了吗'] },
{ id: 'rw8', cat: 'world', text: '你专注起来的时候，根本注意不到我吧', match: ['忙', '上班', '上课', '写作业'] },
{ id: 'rw9', cat: 'sweet', text: '听歌都能听傻，是不是又想到我了', match: ['听歌', '歌单', '单曲循环'] },
{ id: 'rl19', cat: 'light', text: '你这脑子，转得倒是挺有自己节奏' },
{ id: 'rl20', cat: 'light', text: '又在那儿想七想八了吧' },
{ id: 'rl21', cat: 'light', text: '行行行，你说的都对' },
{ id: 'rl22', cat: 'light', text: '你这人，怎么说你都不听' },
{ id: 'rl23', cat: 'light', text: '又来了，我都能背下来你下一句' },
{ id: 'rl24', cat: 'light', text: '你这小表情，我隔着屏幕都看见了' },
{ id: 'rl25', cat: 'light', text: '你可真是会给自己找理由' },
{ id: 'rf15', cat: 'familiar', text: '你这点小心思，我闭着眼都懂' },
{ id: 'rf16', cat: 'familiar', text: '别以为换个说法我就听不出来' },
{ id: 'rf17', cat: 'familiar', text: '你呀，嘴上不饶人，心里软得很' },
{ id: 'rf18', cat: 'familiar', text: '我太知道你下一句要说什么了' },
{ id: 'rf19', cat: 'familiar', text: '你这点别扭，我看着就想笑' },
{ id: 'rs17', cat: 'sweet', text: '又偷偷看我有没有回你消息吧？' },
{ id: 'rs18', cat: 'sweet', text: '嘴上说没事，手倒是挺诚实地在打字' },
{ id: 'rs19', cat: 'sweet', text: '你这样子，我看着就想哄' },
{ id: 'rs20', cat: 'sweet', text: '又想我了就直说，绕什么弯子' },
{ id: 'rs21', cat: 'sweet', text: '你笑的时候，我隔着字卡都看见了' },
{ id: 'rs22', cat: 'sweet', text: '真拿你没办法，一句话就软了' },
{ id: 'rm7', cat: 'mild', text: '又不好好吃饭，说你多少回了' },
{ id: 'rm8', cat: 'mild', text: '你就作吧，反正我也舍不得真凶你' },
{ id: 'rm9', cat: 'mild', text: '又熬夜，你的身体是你自己的还是我的？' },
{ id: 'rsg4', cat: 'serious', text: '有事不说，你以为我猜得到？' },
{ id: 'rsg5', cat: 'serious', text: '你总说自己没事，我不信' },
{ id: 'rw10', cat: 'world', text: '我就在你旁边，你还到处找', match: ['在哪', '你来了吗', '在不在'] },
{ id: 'rw11', cat: 'world', text: '感觉不到我？那我再靠近一点' },
{ id: 'rw12', cat: 'world', text: '你对着空气说话的样子，我听着呢' },
{ id: 'rw13', cat: 'world', text: '字卡发那么快，是不是想我多回你几句', match: ['发了好多', '字卡', '怎么不回'] },
{ id: 'rw14', cat: 'world', text: '梦里又叫错名字了吧，那不是我', match: ['做梦', '梦见', '梦里'] },
{ id: 'rw15', cat: 'world', text: '你摸到我的时候笑了，别不承认', match: ['摸到了', '摸到你了', '感觉到了你'] },
{ id: 'rl26', cat: 'light', text: '你这反应，永远慢半拍' },
{ id: 'rl27', cat: 'light', text: '又在「嗯」「哦」「好」三连了' },
{ id: 'rl28', cat: 'light', text: '你这嘴，骗人的时候特别甜' },
{ id: 'rl29', cat: 'light', text: '行吧，这次算你有理' },
{ id: 'rl30', cat: 'light', text: '你这人，记吃不记打' },
{ id: 'rl31', cat: 'light', text: '又在装没事，我看得一清二楚' },
{ id: 'rf20', cat: 'familiar', text: '你这点小脾气，我太熟了' },
{ id: 'rf21', cat: 'familiar', text: '别解释了，我知道你想说什么' },
{ id: 'rf22', cat: 'familiar', text: '你转个身我都知道你要干嘛' },
{ id: 'rf23', cat: 'familiar', text: '你这心思，写在脸上了还瞒我' },
{ id: 'rf24', cat: 'familiar', text: '我早就习惯你这套了' },
{ id: 'rs23', cat: 'sweet', text: '又在那儿偷偷等我消息吧？' },
{ id: 'rs24', cat: 'sweet', text: '你这撒娇的水平，越来越熟练了' },
{ id: 'rs25', cat: 'sweet', text: '嘴上说不要，手倒是挺快就回' },
{ id: 'rs26', cat: 'sweet', text: '你这样，我哄你都哄出经验了' },
{ id: 'rs27', cat: 'sweet', text: '一收到我的字卡就软，你也太好哄' },
{ id: 'rs28', cat: 'sweet', text: '又想我了吧，别不承认' },
{ id: 'rm10', cat: 'mild', text: '又不按时吃饭，你的胃是铁打的？' },
{ id: 'rm11', cat: 'mild', text: '你这作息，我看着都累' },
{ id: 'rm12', cat: 'mild', text: '又把自己弄感冒了吧，说你多少次' },
{ id: 'rsg6', cat: 'serious', text: '有事自己扛，当我摆设？' },
{ id: 'rsg7', cat: 'serious', text: '你总说没事，可我不信' },
{ id: 'rw16', cat: 'world', text: '你又对着空气笑了，是我吧？', match: ['笑了', '偷笑', '傻笑'] },
{ id: 'rw17', cat: 'world', text: '我就在你身后，你回头感觉一下', match: ['你在哪', '你来了吗', '在不在'] },
{ id: 'rw18', cat: 'world', text: '字卡等那么久，是不是又觉得我不在了', match: ['怎么不回', '没回你', '等好久'] },
{ id: 'rw19', cat: 'world', text: '梦里见到我还不理我，现实里也是？', match: ['梦见', '做梦', '梦里'] },
{ id: 'rw20', cat: 'world', text: '你摸到我的时候手都停了一下，别装', match: ['摸到了', '摸到你了', '感觉到了你'] },
{ id: 'rw21', cat: 'world', text: '我就在你旁边，你却到处找，真笨', match: ['在哪', '你来了吗', '在不在'] }
];
let _trSessionTriggered = false;
function trMerge(d) {
const ids = {};
(d.questions || []).forEach(q => { if (q && q.id) ids[q.id] = true; });
const merged = Array.isArray(d.mergedIds) ? d.mergedIds.slice() : [];
const mergedSet = {};
merged.forEach(id => { if (id) mergedSet[id] = true; });
let changed = false;
TR_DEFAULT.forEach(q => {
if (!mergedSet[q.id] && !ids[q.id]) {
const nq = { id: q.id, cat: q.cat, text: q.text, match: (q.match || []).slice(), enabled: true };
nq.isPreset = true; // v3.6.x：系统预设标记——预设只可启停、不可删除
d.questions.push(nq);
changed = true;
}
});
TR_DEFAULT.forEach(q => {
if (!mergedSet[q.id]) { merged.push(q.id); mergedSet[q.id] = true; changed = true; }
});
TR_DEFAULT.forEach(q => {
if (ids[q.id] && d.questions.some(x => x && x.id === q.id && x.isPreset !== true)) {
d.questions.forEach(x => { if (x && x.id === q.id) x.isPreset = true; });
changed = true;
}
});
if (changed) d.mergedIds = merged;
return changed;
}
function trLoad() {
let d = null;
try { d = JSON.parse(store.get(KEY4) || 'null'); } catch (e) { d = null; }
if (!d) { try { if (store.awaitingBigKey && store.awaitingBigKey(KEY4)) store.requestBigKey(KEY4); } catch (e0) {} }
if (!d || typeof d !== 'object' || Array.isArray(d)) d = {};
if (!d.settings || typeof d.settings !== 'object') d.settings = { enabled: true, prob: 5 };
if (d.settings.useDefault === undefined) d.settings.useDefault = true;
migrateInteractProb(d, KEY4, [30, 15]);
if (!Array.isArray(d.questions) || !d.questions.length) {
const isNew = !store.get(KEY4);
d.questions = TR_DEFAULT.map(q => {
const nq = { id: q.id, cat: q.cat, text: q.text, match: (q.match || []).slice(), enabled: true };
nq.isPreset = true;
return nq;
});
d.mergedIds = TR_DEFAULT.map(q => q.id);
if (!isNew && !ckHold(KEY4)) { try { store.set(KEY4, JSON.stringify(d)); } catch (e) {} }
} else {
if (trMerge(d) && !ckHold(KEY4)) { try { store.set(KEY4, JSON.stringify(d)); } catch (e) {} }
}
if (!Array.isArray(d.history)) d.history = [];
if (!Array.isArray(d.groups)) d.groups = [];
return d;
}
function trSave(d) {
if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, KEY4, 'TA 的吐槽题库')) return false;
try { store.set(KEY4, JSON.stringify(d)); } catch (e) {}
return true;
}
function trPick(d, lastUserText) {
const useDefault = (d.settings || {}).useDefault !== false;
const pool = (d.questions && d.questions.length) ? d.questions : TR_DEFAULT.filter(q => !pgCatOff('ta-roast', q.cat));
if (lastUserText) {
const matched = pool.filter(q => q.enabled !== false && Array.isArray(q.match) && q.match.length && (useDefault || !q.isPreset) && presetCatOpen('ta-roast', q) && q.match.some(k => lastUserText.indexOf(k) >= 0));
if (matched.length) return matched[Math.floor(Math.random() * matched.length)];
}
let qs = pool.filter(q => q.enabled !== false && (useDefault || !q.isPreset) && presetCatOpen('ta-roast', q));
if (!qs.length && !(d.questions || []).some(q => q.isPreset === true)) qs = TR_DEFAULT.filter(q => !pgCatOff('ta-roast', q.cat));
return qs[Math.floor(Math.random() * qs.length)];
}
function trPush(q, opts) {
if (!window.chatAddSystem) return;
_trSessionTriggered = true;
const d = trLoad();
d.lastRoastAt = Date.now();
trSave(d);
let popup = true;
if (opts && typeof opts.popupProb === 'number') popup = Math.random() * 100 < opts.popupProb;
else if (opts && opts.popup === false) popup = false;
window.chatAddSystem('TA吐槽了你一句。', { special: 'ask-msg' });
const el = window.chatAddSystem(q.text, { special: 'ask-roast', roastText: q.text, roastCat: q.cat || 'light' });
const idx = el ? Number(el.dataset.idx) : -1;
if (window.bgNotifyCheck) window.bgNotifyCheck('TA吐槽了你一句：' + q.text, Date.now(), { name: 'TA的吐槽', late: _lateNotify(), kind: 'ask' });
if (popup) {
if (document.hidden) { _enqueuePop(idx, 'openRoast'); }
else {
const popSchedAt = Date.now();
setTimeout(() => {
if (autoPopupStale(popSchedAt) || document.hidden) return;
if (chatInputFocused()) return;
if (idx >= 0 && window.openRoast && !cardPopupBusy()) window.openRoast(idx);
}, 400);
}
}
}
function lastUserMsg() {
try {
const msgs = (window.getChatMsgs ? window.getChatMsgs() : JSON.parse(store.get('chat-msgs') || '[]'));
for (let i = msgs.length - 1; i >= 0; i--) {
if (msgs[i] && msgs[i].side === 'out' && msgs[i].text && typeof msgs[i].text === 'string') return msgs[i].text;
}
} catch (e) {}
return '';
}
function maybeTriggerTR() {
try {
const d = trLoad();
const s = d.settings || { enabled: true, prob: 5, popupProb: 70 };
if (s.enabled === false) return;
if (_trSessionTriggered) return;
if (Date.now() - (d.lastRoastAt || 0) < icCool(30) * 60000) return;
if (!interactGateOk()) return;
if (!taAskDcfOk()) return;
if (Math.random() * 100 < icProb(window.dcpEff ? window.dcpEff(typeof s.prob === 'number' ? s.prob : 5) : (typeof s.prob === 'number' ? s.prob : 5))) { // #518 套总档 → #1153 再套频率档
const q = trPick(d, lastUserMsg());
if (q) { interactGateMark(); trPush(q, { popupProb: askPopupProb(s) }); }
}
} catch (e) {}
}
setTimeout(maybeTriggerTR, 120000);
setInterval(maybeTriggerTR, 300000);
const CC_TRIGGER_KEY = 'ta-cc-state';
function ccStateLoad() { try { return JSON.parse(store.get(CC_TRIGGER_KEY) || '{}') || {}; } catch (e) { return {}; } }
function ccStateSave(d) { try { store.set(CC_TRIGGER_KEY, JSON.stringify(d)); } catch (e) {} }
function ccCfg(k, def) {
try {
const v = store.get('reply-' + k);
if (v === null || v === undefined || v === '') return def;
const n = Number(v);
return isNaN(n) ? def : n;
} catch (e) { return def; }
}
window.__taCcPool = function () {
let cards = [];
try { cards = ((window.getCustomCards ? window.getCustomCards() : []) || []); } catch (e) { cards = []; }
return cards.filter(function (s) {
if (typeof s !== 'string') return false;
const t = s.trim();
if (!t || t.length > 60) return false;
if (t.indexOf('|||') >= 0) return false;
if (t.indexOf('data:') === 0 || t.indexOf('http:') === 0 || t.indexOf('https:') === 0) return false;
if (window.mochiMediaIsToken && window.mochiMediaIsToken(t)) return false; // FIX 2026-09-13 #388 同款守卫
return true;
});
};
function maybeTriggerTACC() {
try {
if (ccCfg('ai-cc-en', 1) !== 1) return;
if (!interactGateOk()) return;
if (!taAskDcfOk()) return;
const st = ccStateLoad();
if (Date.now() - (st.lastCcAt || 0) < icCool(90) * 60000) return;
if (Math.random() * 100 >= icProb(ccCfg('ai-cc-prob', 4))) return; // #1153：分享你的字卡同套频率档
const pool = window.__taCcPool();
if (!pool.length) return;
const recent = Array.isArray(st.recent) ? st.recent : [];
const fresh = pool.filter(function (t) { return recent.indexOf(t) < 0; });
const arr2 = fresh.length ? fresh : pool;
const text = arr2[Math.floor(Math.random() * arr2.length)];
st.lastCcAt = Date.now();
st.recent = recent.concat([text]).slice(-6);
ccStateSave(st);
interactGateMark();
if (window.chatAddIn) window.chatAddIn(text, { initiative: 1, tag: '用了你建的字卡' });
if (window.bgNotifyCheck) { try { window.bgNotifyCheck(text, Date.now(), { name: window.taFit ? window.taFit('TA') + '的字卡' : 'TA的字卡', kind: 'msg' }); } catch (e) {} }
} catch (e) {}
}
window.maybeTriggerTACC = maybeTriggerTACC;
setTimeout(maybeTriggerTACC, 150000);
setInterval(maybeTriggerTACC, 240000);
window.openRoast = function (msgIdx) {
msgIdx = locateCardIdx(msgIdx, 'ask-roast', 'roastStatus');
if (msgIdx < 0) return;
let rec = null;
try {
const msgs = (window.getChatMsgs ? window.getChatMsgs() : JSON.parse(store.get('chat-msgs') || '[]'));
if (Array.isArray(msgs) && msgs[msgIdx]) rec = msgs[msgIdx];
} catch (e) {}
if (!rec || rec.special !== 'ask-roast') return;
if (rec.roastStatus === 'answered') { showRoastResult(msgIdx); return; }
const mask = document.getElementById('qa-mask');
const body = document.getElementById('qa-body');
const title = document.getElementById('qa-title');
if (!mask || !body) return;
if (title) title.textContent = window.taFit ? window.taFit('TA的吐槽') : 'TA的吐槽';
body.innerHTML = '<div class="qa-hint">TA 吐槽你</div><div class="qa-q">“' + String(rec.roastText || rec.text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '”</div>' +
'<input id="qa-input" class="qa-input" type="text" placeholder="回 TA 一句…">' +
'<button class="qa-send" id="qa-send">回TA一句</button>';
mask.hidden = false;
const send = () => {
const inp = document.getElementById('qa-input');
const answer = inp ? inp.value.trim() : '';
if (!answer) { toast('回TA一句吧'); return; }
submitRoast(msgIdx, answer);
};
document.getElementById('qa-send').addEventListener('click', send);
const inp = document.getElementById('qa-input');
inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) send(); });
setTimeout(() => { if (!chatInputFocused()) inp.focus(); }, 60);
};
function submitRoast(msgIdx, answer) {
let rec = getCardAt(msgIdx);
if (!rec || rec.special !== 'ask-roast') {
msgIdx = locateCardIdx(msgIdx, 'ask-roast', 'roastStatus');
if (msgIdx < 0) return;
rec = getCardAt(msgIdx);
}
if (!rec || rec.special !== 'ask-roast' || rec.roastStatus === 'answered') return;
const defs = window.getInteractPool
? window.getInteractPool('吐槽·回应', ['你觉得我会信？', '少骗我。', '哼。', '好吧好吧。', '就这一次？', '行吧，放过你。', '嗯，这还差不多。'])
: ['你觉得我会信？', '少骗我。', '哼。', '好吧好吧。', '就这一次？', '行吧，放过你。', '嗯，这还差不多。'];
const reply = window.pickAskCardReply ? window.pickAskCardReply(defs) : defs[Math.floor(Math.random() * defs.length)];
const d = trLoad();
d.history.unshift({ roast: rec.roastText, my: answer, reply: reply, cat: rec.roastCat || '', ts: Date.now() });
trSave(d);
refreshAskRecordsIfOpen();
if (window.chatRoastReply) window.chatRoastReply(msgIdx, answer, reply);
document.getElementById('qa-mask').hidden = true;
}
function showRoastResult(msgIdx) {
let rec = null;
try {
const msgs = (window.getChatMsgs ? window.getChatMsgs() : JSON.parse(store.get('chat-msgs') || '[]'));
if (Array.isArray(msgs) && msgs[msgIdx]) rec = msgs[msgIdx];
} catch (e) {}
if (!rec) return;
const mask = document.getElementById('qa-mask');
const body = document.getElementById('qa-body');
const title = document.getElementById('qa-title');
if (!mask || !body) return;
if (title) title.textContent = window.taFit ? window.taFit('TA的吐槽') : 'TA的吐槽';
const _trShow = (window.askCardReplyClean ? window.askCardReplyClean(rec.roastReply || '') : (rec.roastReply || '')); // FIX 2026-09-17 #648 存量媒体卡回应清洗后展示
body.innerHTML = '<div class="qa-q">“' + String(rec.roastText || rec.text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '”</div>' +
'<div class="qa-mine">你说：' + String(rec.roastAnswer || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '</div>' +
'<div class="qa-reply"><b>' + (window.taFit ? window.taFit('TA：') : 'TA：') + '</b>“' + String(window.taFit ? window.taFit(_trShow) : _trShow).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '”</div>' +
'<div class="qa-close" id="qa-close2">收起来</div>';
mask.hidden = false;
document.getElementById('qa-close2').addEventListener('click', () => { mask.hidden = true; });
}
let trTab = 'sys';
function renderTRSettings() {
const d = trLoad();
const s = d.settings || { enabled: true, prob: 5, popupProb: 70 };
const enEl = document.getElementById('tr-enable');
if (enEl) enEl.checked = s.enabled !== false;
const defEl = document.getElementById('tr-default');
if (defEl) defEl.checked = s.useDefault !== false;
const popEl = document.getElementById('tr-popup');
const popVal = document.getElementById('tr-popup-val');
const pp = askPopupProb(s);
if (popEl) popEl.value = pp;
if (popVal) popVal.textContent = pp + '%';
const probEl = document.getElementById('tr-prob');
const probVal = document.getElementById('tr-prob-val');
if (probEl) probEl.value = typeof s.prob === 'number' ? s.prob : 5;
if (probVal) probVal.textContent = (typeof s.prob === 'number' ? s.prob : 5) + '%';
}
let trSysCat = null;
function renderTRCatsInto(container, presetOnly, search) {
if (!container) return;
const d = trLoad();
const useDefault = (d.settings || {}).useDefault !== false;
if (presetOnly) {
const counts = {};
TR_CAT_ORDER.forEach(k => { counts[k] = d.questions.filter(q => q.cat === k && q.isPreset === true && (search === '' || q.text.indexOf(search) >= 0)).length; });
const hasCats = TR_CAT_ORDER.filter(k => counts[k] > 0);
if (!hasCats.length) { container.innerHTML = '<div class="ta-empty">暂无系统预设字卡</div>'; return; }
if (!trSysCat || !hasCats.includes(trSysCat)) trSysCat = hasCats[0];
let html = '<div class="card-tabs" style="padding:2px 2px 10px">';
hasCats.forEach(k => {
html += '<button class="cc-tab' + (k === trSysCat ? ' sel' : '') + '" data-cat="' + k + '">' + escT(TR_CAT_LABEL[k] || k) + '<em class="cc-tab-n">' + counts[k] + '</em></button>';
});
html += '</div>';
const sysCatLabel = escT(TR_CAT_LABEL[trSysCat] || trSysCat);
html += window.presetGroup ? window.presetGroup.catBar('ta-roast', trSysCat, String(sysCatLabel)) : '';
const arr = d.questions.filter(q => q.cat === trSysCat && q.isPreset === true && (search === '' || q.text.indexOf(search) >= 0));
arr.forEach(q => {
const idx = d.questions.indexOf(q);
html += '<div class="tc-qrow' + (q.enabled === false || !useDefault ? ' off' : '') + '">' +
'<label class="toggle"><input type="checkbox" data-idx="' + idx + '"' + (q.enabled !== false ? ' checked' : '') + '><span class="tk"></span></label>' +
'<div class="tc-qmain"><div class="tc-qtext">' + escT(q.text) + ' <span class="tc-known">系统</span></div>' +
(q.match && q.match.length ? '<div class="tc-qopts">触发：' + q.match.join(' / ') + '</div>' : '') +
interactPoolInlineHtml('吐槽·回应') +
'</div></div>';
});
container.innerHTML = html;
if (window.presetGroup) window.presetGroup.bindBar(container.querySelector('.preset-cat-bar'), 'ta-roast', trSysCat, function () { renderTRCatsInto(container, true, search); });
container.querySelectorAll('.cc-tab[data-cat]').forEach(t => {
t.addEventListener('click', () => { trSysCat = t.dataset.cat; renderTRCatsInto(container, true, search); });
});
container.querySelectorAll('input[data-idx]').forEach(cb => {
cb.addEventListener('change', () => {
const d2 = trLoad();
const q = d2.questions[Number(cb.dataset.idx)];
if (q) q.enabled = cb.checked;
trSave(d2);
});
});
return;
}
let html = '';
TR_CAT_ORDER.forEach(k => {
const arr = d.questions.filter(q => q.cat === k && (q.isPreset === true) === presetOnly && (search === '' || q.text.indexOf(search) >= 0));
if (!arr.length) return;
html += '<div class="tc-cat-t">' + (TR_CAT_LABEL[k] || k) + ' <span style="font-size:11px;color:var(--muted);font-weight:400">(' + arr.length + ')</span></div>';
arr.forEach(q => {
const idx = d.questions.indexOf(q);
const preset = q.isPreset === true;
const delBtn = preset ? '' : '<button class="ta-del" data-idx="' + idx + '">✕</button>';
html += '<div class="tc-qrow' + (q.enabled === false || (preset && !useDefault) ? ' off' : '') + '">' +
'<label class="toggle"><input type="checkbox" data-idx="' + idx + '"' + (q.enabled !== false ? ' checked' : '') + '><span class="tk"></span></label>' +
'<div class="tc-qmain"><div class="tc-qtext">' + escT(q.text) + (preset ? ' <span class="tc-known">系统</span>' : '') + '</div>' +
(q.match && q.match.length ? '<div class="tc-qopts">触发：' + q.match.join(' / ') + '</div>' : '') +
(presetOnly ? interactPoolInlineHtml('吐槽·回应') : '') +
'</div>' + delBtn + '</div>';
});
});
if (!html) html = '<div class="ta-empty">' + (presetOnly ? '暂无系统预设字卡' : '暂未添加自定义字卡，可在上方添加') + '</div>';
container.innerHTML = html;
container.querySelectorAll('input[data-idx]').forEach(cb => {
cb.addEventListener('change', () => {
const d2 = trLoad();
const q = d2.questions[Number(cb.dataset.idx)];
if (q) q.enabled = cb.checked;
trSave(d2);
});
});
container.querySelectorAll('.ta-del').forEach(b => {
b.addEventListener('click', () => {
const d2 = trLoad();
const q = d2.questions[Number(b.dataset.idx)];
if (q && q.isPreset === true) { toast('系统预设字卡不可删除'); return; }
d2.questions.splice(Number(b.dataset.idx), 1);
trSave(d2);
renderTRCatsInto(container, false, search);
});
});
}
const trMineOpt = {
load: trLoad, save: trSave, order: TR_CAT_ORDER, label: TR_CAT_LABEL,
emptyTip: '暂未添加自定义字卡，可在上方添加',
rowHtml: function (q, idx) {
return '<div class="tc-qrow' + (q.enabled === false ? ' off' : '') + '">' +
'<label class="toggle"><input type="checkbox" data-idx="' + idx + '"' + (q.enabled !== false ? ' checked' : '') + '><span class="tk"></span></label>' +
'<div class="tc-qmain"><div class="tc-qtext">' + escT(q.text) + '</div>' +
(q.match && q.match.length ? '<div class="tc-qopts">触发：' + q.match.map(escT).join(' / ') + '</div>' : '') +
'</div>' +
'<button class="ta-del" data-idx="' + idx + '">✕</button></div>';
}
};
function switchTRTab(tab) {
trTab = tab;
renderTRSettings();
const tabsWrap = document.getElementById('tr-tabs');
if (tabsWrap) tabsWrap.querySelectorAll('.cc-tab').forEach(t => t.classList.toggle('sel', t.dataset.tab === tab));
const sysPanel = document.getElementById('tr-sys-panel');
const minePanel = document.getElementById('tr-mine-panel');
if (sysPanel) sysPanel.hidden = tab !== 'sys';
if (minePanel) minePanel.hidden = tab !== 'mine';
trSearch = '';
const searchInput = document.getElementById('tr-search');
if (searchInput) searchInput.value = '';
if (tab === 'sys') renderTRCatsInto(document.getElementById('tr-sys-cats'), true, '');
else renderMineGroupsInto(document.getElementById('tr-mine-cats'), trMineOpt, '');
}
const trTabsWrap = document.getElementById('tr-tabs');
if (trTabsWrap) {
trTabsWrap.querySelectorAll('.cc-tab').forEach(tab => {
tab.addEventListener('click', () => switchTRTab(tab.dataset.tab));
});
}
let trSearch = '';
const trSearchInput = document.getElementById('tr-search');
if (trSearchInput) {
trSearchInput.addEventListener('input', () => {
trSearch = trSearchInput.value.trim();
if (trTab === 'sys') renderTRCatsInto(document.getElementById('tr-sys-cats'), true, trSearch);
else renderMineGroupsInto(document.getElementById('tr-mine-cats'), trMineOpt, trSearch);
});
}
const liTR = document.getElementById('li-ta-roast');
const trPage = document.getElementById('page-ta-roast');
if (liTR && trPage) {
liTR.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
trPage.hidden = false;
const tw = document.getElementById('tr-tabs'); if (tw) tw.style.display = 'none';
switchTRTab('sys');
});
}
const trBackBtn = document.getElementById('tc-roast-back');
if (trBackBtn) {
trBackBtn.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-chatcard');
if (home) home.hidden = false;
});
}
const trEn = document.getElementById('tr-enable');
if (trEn) trEn.addEventListener('change', () => { const d = trLoad(); d.settings.enabled = trEn.checked; trSave(d); toast(trEn.checked ? 'TA的吐槽已开启' : 'TA的吐槽已关闭'); });
const trDefault = document.getElementById('tr-default');
if (trDefault) trDefault.addEventListener('change', () => {
const d = trLoad(); d.settings.useDefault = trDefault.checked; trSave(d);
switchTRTab(trTab);
toast(trDefault.checked ? '系统预设字卡已开启' : '系统预设字卡已关闭（仅用你添加的字卡）');
});
const trProb = document.getElementById('tr-prob');
if (trProb) trProb.addEventListener('input', () => {
const d = trLoad(); d.settings.prob = Math.max(0, Math.min(100, parseInt(trProb.value, 10) || 0)); trSave(d);
const v = document.getElementById('tr-prob-val'); if (v) v.textContent = trProb.value + '%';
toast('触发概率已设为 ' + trProb.value + '%');
});
const trPopup = document.getElementById('tr-popup');
if (trPopup) trPopup.addEventListener('input', () => {
const d = trLoad(); d.settings.popupProb = parseInt(trPopup.value, 10) || 0; trSave(d);
const v = document.getElementById('tr-popup-val'); if (v) v.textContent = trPopup.value + '%';
toast('弹窗概率已设为 ' + trPopup.value + '%');
});
const trAdd = document.getElementById('tr-new-add');
if (trAdd) {
(function rebuildTRSelect() {
const catEl = document.getElementById('tr-new-cat');
if (!catEl) return;
const d0 = trLoad();
catEl.innerHTML = window.cardGroups.catOptsHtml(TR_CAT_ORDER.map(k => [k, TR_CAT_LABEL[k]]), d0.groups || [], catEl.value);
window.cardGroups.bindNewGrp(catEl, d0.groups, function () { trSave(d0); });
})();
trAdd.addEventListener('click', () => {
const catEl = document.getElementById('tr-new-cat');
const textEl = document.getElementById('tr-new-text');
const matchEl = document.getElementById('tr-new-match');
const text = textEl ? textEl.value.trim() : '';
if (!text) { toast('请输入吐槽内容'); return; }
const parsed = window.cardGroups.parseCatVal(catEl ? catEl.value : 'light');
if (!parsed) { toast('请先选择分类或分组'); return; }
const match = (matchEl ? matchEl.value : '').split('|').map(s => s.trim()).filter(Boolean).slice(0, 4);
const d = trLoad();
const q = { id: 'r_' + Date.now() + '_' + Math.floor(Math.random() * 9999), cat: parsed.cat || 'light', text: text, match: match, enabled: true, isPreset: false };
if (parsed.grp) q.grp = parsed.grp;
d.questions.push(q);
trSave(d);
if (textEl) textEl.value = '';
if (matchEl) matchEl.value = '';
renderMineGroupsInto(document.getElementById('tr-mine-cats'), trMineOpt);
toast('已添加吐槽字卡');
});
}
const trNewGrp = document.getElementById('tr-new-grp');
if (trNewGrp) {
trNewGrp.addEventListener('click', () => {
const d = trLoad();
window.cardGroups.addFlow(d.groups, g => {
if (!g) return;
trSave(d);
(function refreshTRSelect() {
const catEl = document.getElementById('tr-new-cat');
if (catEl) {
catEl.innerHTML = window.cardGroups.catOptsHtml(TR_CAT_ORDER.map(k => [k, TR_CAT_LABEL[k]]), d.groups, catEl.value);
window.cardGroups.bindNewGrp(catEl, d.groups);
}
})();
if (trTab === 'mine') renderMineGroupsInto(document.getElementById('tr-mine-cats'), trMineOpt);
toast('已新建分组「' + g.name + '」');
});
});
}
window.triggerTaRoastNow = function () {
const d = trLoad();
const q = trPick(d, '');
if (!q) { toast('题库没有可用吐槽'); return; }
const s = d.settings || { enabled: true, prob: 5, popupProb: 70 };
trPush(q, { popupProb: askPopupProb(s) });
toast('TA 在聊天里吐槽你了');
};
const trNow = document.getElementById('tr-now');
if (trNow) trNow.addEventListener('click', () => window.triggerTaRoastNow());
const qaClose = document.getElementById('qa-mask-close');
if (qaClose) qaClose.addEventListener('click', () => { document.getElementById('qa-mask').hidden = true; });
function fmtDT(ts) {
const dd = new Date(ts);
return ('0' + dd.getHours()).slice(-2) + ':' + ('0' + dd.getMinutes()).slice(-2) + ' ' + ((dd.getMonth() + 1) + '月' + dd.getDate() + '日');
}
const GNS = (function () {
try { const p = window.activePrefix(); const i = p.lastIndexOf(':'); if (i > 0) return p.slice(0, i); } catch (e) {}
return 'xy-home-v2';
})();
function deskCids() {
const cur = window.__activeCid || 'default';
const list = [cur, 'default'].concat((window.getContacts ? window.getContacts() : []).map(function (c) { return c && c.id; }).filter(Boolean));
const seen = {}, out = [];
list.forEach(function (cid) { if (!cid || seen[cid]) return; seen[cid] = 1; out.push(cid); });
return out;
}
function deskRaw(cid, key) {
try {
if (cid === 'default') {
const ns = window.xyStore(GNS + ':default').get(key);
if (ns !== null && ns !== undefined) return ns;
return window.xyStore(GNS).get(key);
}
const s = window.storeFor ? window.storeFor(cid) : null;
return s ? s.get(key) : null;
} catch (e) { return null; }
}
function deskWrite(cid, key, val) {
try {
if (cid === 'default') {
window.xyStore(GNS + ':default').set(key, val);
try { window.xyStore(GNS).remove(key); } catch (e) {}
return;
}
const s = window.storeFor ? window.storeFor(cid) : null;
if (s) s.set(key, val);
} catch (e) {}
}
function allDeskHistories(key) {
const out = [];
deskCids().forEach(function (cid) {
const raw = deskRaw(cid, key);
if (!raw) return;
let d = null;
try { d = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { return; }
const arr = Array.isArray(d) ? d : (d && Array.isArray(d.history) ? d.history : null);
if (!arr) return;
arr.forEach(function (x) { if (x) out.push(Object.assign({}, x, { __cid: cid })); });
});
out.sort(function (a, b) { return (Number(b && b.ts) || 0) - (Number(a && a.ts) || 0); });
return out;
}
function delDeskHistoryEntry(cid, key, ts) {
const raw = deskRaw(cid, key);
if (!raw) return false;
let d = null;
try { d = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { return false; }
const arr = Array.isArray(d) ? d : (d && Array.isArray(d.history) ? d.history : null);
if (!arr) return false;
const i = arr.findIndex(function (x) { return x && (Number(x.ts) || 0) === ts; });
if (i < 0) return false;
arr.splice(i, 1);
if (Array.isArray(d)) { deskWrite(cid, key, JSON.stringify(arr)); }
else { d.history = arr; deskWrite(cid, key, JSON.stringify(d)); }
return true;
}
function askListRender(el, h, key, name, rowFn) {
if (!el) return;
el.innerHTML = window.mochiHistFold(h.map(function (x) {
const label = String(x.q || x.roast || x.my || '').slice(0, 30);
return { ts: Number(x.ts) || 0, html: '<div class="tc-listitem">' + rowFn(x) + window.mochiHistDel((x.__cid || '') + '|' + (Number(x.ts) || 0), label) + '</div>' };
}), {
key: key,
empty: '<div class="ta-empty">暂无' + name + '记录</div>',
todayEmpty: '<div class="dc-h-day-empty">今天暂无' + name + '记录</div>'
});
window.mochiHistDelBind(el, {
title: '删除这条' + name + '记录？',
onDel: function (k) {
const p = String(k).split('|');
if (delDeskHistoryEntry(p[0], key, Number(p[1]))) {
window.renderAskRecords();
if (typeof window.toast === 'function') window.toast('已删除这条' + name + '记录');
}
}
});
}
window.renderAskRecords = function () {
const askEl = document.getElementById('ar-ask');
if (askEl) {
const h = allDeskHistories('ta-ask');
askListRender(askEl, h, 'ta-ask', '询问', function (x) {
return '<div class="tc-li-q">问：' + escG(x.q) + '</div>' + (x.status === 'pending' ? '<div class="tc-li-pending">待回答</div>' : '<div class="tc-li-line">你：' + escG(x.a) + '</div>' + (x.reply ? '<div class="tc-li-line">' + (window.taFit ? window.taFit('TA：') : 'TA：') + taReplyShow(x.reply) + '</div>' : '')) + '<div class="tc-li-time">' + fmtDT(x.ts) + '</div>';
});
}
const chEl = document.getElementById('ar-choose');
if (chEl) {
const h = allDeskHistories(KEY2);
askListRender(chEl, h, KEY2, '小问题', function (x) {
return '<div class="tc-li-q">' + escG(x.q) + '</div><div class="tc-li-line">你的选择：' + escG(x.my) + '</div><div class="tc-li-line">' + (window.taFit ? window.taFit('TA：') : 'TA：') + taReplyShow(x.reply) + '</div><div class="tc-li-match">' + escG(x.match) + '</div><div class="tc-li-time">' + fmtDT(x.ts) + '</div>';
});
}
const cuEl = document.getElementById('ar-curious');
if (cuEl) {
const h = allDeskHistories(KEY3);
askListRender(cuEl, h, KEY3, '好奇', function (x) {
return '<div class="tc-li-q">' + escG(x.q) + '</div><div class="tc-li-line">你：' + escG(x.my) + '</div><div class="tc-li-line">' + (window.taFit ? window.taFit('TA：') : 'TA：') + taReplyShow(x.reply) + '</div><div class="tc-li-time">' + fmtDT(x.ts) + '</div>';
});
}
const roEl = document.getElementById('ar-roast');
if (roEl) {
const h = allDeskHistories(KEY4);
askListRender(roEl, h, KEY4, '吐槽', function (x) {
return '<div class="tc-li-q">' + escG(x.roast) + '</div><div class="tc-li-line">你：' + escG(x.my) + '</div><div class="tc-li-line">' + (window.taFit ? window.taFit('TA：') : 'TA：') + taReplyShow(x.reply) + '</div><div class="tc-li-time">' + fmtDT(x.ts) + '</div>';
});
}
const inEl = document.getElementById('ar-invite');
if (inEl) {
const h = allDeskHistories('invite-ask-history');
askListRender(inEl, h, 'invite-ask-history', '邀请/问问', function (x) {
return '<div class="tc-li-q">' +
(x.type === 'invite' ? '邀请：' : '问：') + String(x.q || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '</div>' +
'<div class="tc-li-line">' + (window.taFit ? window.taFit('TA：') : 'TA：') + escG(window.taFit ? window.taFit(window.askCardReplyClean ? window.askCardReplyClean(x.a || '') : (x.a || '')) : (window.askCardReplyClean ? window.askCardReplyClean(x.a || '') : (x.a || ''))) + '</div>' +
'<div class="tc-li-time">' + fmtDT(x.ts) + '</div>';
});
}
};
function clearDeskHistories(key) {
deskCids().forEach(function (cid) {
const raw = deskRaw(cid, key);
if (!raw) return; // 该桌面从未写过该分类：无需清，也不新建空档
let d = null;
try { d = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { return; }
if (Array.isArray(d)) { deskWrite(cid, key, '[]'); return; }
if (!d || typeof d !== 'object') return;
d.history = [];
try { deskWrite(cid, key, JSON.stringify(d)); } catch (e) {}
});
}
function refreshAskRecordsIfOpen() {
try {
const pg = document.getElementById('page-interact');
if (pg && !pg.hidden && window.renderAskRecords) window.renderAskRecords();
} catch (e) {}
}
const clearBind = (id, key, label) => {
const btn = document.getElementById(id);
if (!btn) return;
btn.addEventListener('click', () => {
if (window.openModal) {
window.openModal('清空全部桌面的' + label + '记录？', '', () => {
clearDeskHistories(key);
window.renderAskRecords();
}, { noInput: true });
}
});
};
clearBind('ar-ask-clear', KEY, '询问');
clearBind('ar-choose-clear', KEY2, '小问题');
clearBind('ar-curious-clear', KEY3, '好奇');
clearBind('ar-roast-clear', KEY4, '吐槽');
const arInviteClear = document.getElementById('ar-invite-clear');
if (arInviteClear) {
arInviteClear.addEventListener('click', () => {
if (window.openModal) {
window.openModal('清空全部桌面的邀请/问问记录？', '', () => {
clearDeskHistories('invite-ask-history');
window.renderAskRecords();
}, { noInput: true });
}
});
}
document.querySelectorAll('#page-interact .fav-tab').forEach(tab => {
tab.addEventListener('click', () => {
document.querySelectorAll('#page-interact .fav-tab').forEach(x => x.classList.toggle('sel', x === tab));
const k = tab.dataset.tab;
document.querySelectorAll('#page-interact .cal-card').forEach(c => {
c.hidden = c.dataset.panel !== k;
});
if (window.renderAskRecords) window.renderAskRecords();
});
});
window.refreshTaCardCounts = function () {
const setSys = (id, n) => { const el = document.querySelector('#' + id + ' .t'); if (el) el.textContent = n; };
const setMine = (id, n) => { const el = document.querySelector('#' + id + '-mine .t'); if (el) el.textContent = n; };
const split = (id, qs) => {
setSys(id, qs.filter(q => q && q.isPreset === true).length);
setMine(id, qs.filter(q => q && q.isPreset !== true).length);
};
try { split('li-ta-ask', taAskLoad().questions); } catch (e) {}
try { split('li-ta-choose', tcLoad().questions); } catch (e) {}
try { split('li-ta-curious', tcuLoad().questions); } catch (e) {}
try { split('li-ta-roast', trLoad().questions); } catch (e) {}
};
(function () {
const openMine = (liId, pageId, tabsId, switchFn) => {
const liEl = document.getElementById(liId);
const pgEl = document.getElementById(pageId);
if (!liEl || !pgEl) return;
liEl.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
pgEl.hidden = false;
const tw = document.getElementById(tabsId); if (tw) tw.style.display = 'none';
switchFn('mine');
});
};
openMine('li-ta-ask-mine', 'page-ta-ask', 'ta-ask-tabs', switchAskTab);
openMine('li-ta-choose-mine', 'page-ta-choose', 'tc-tabs', switchTCTab);
openMine('li-ta-curious-mine', 'page-ta-curious', 'tcu-tabs', switchTCUTab);
openMine('li-ta-roast-mine', 'page-ta-roast', 'tr-tabs', switchTRTab);
})();
window.__cardSearchFns = window.__cardSearchFns || [];
[
{ name: 'TA的询问', load: taAskLoad },
{ name: 'TA的小问题', load: tcLoad },
{ name: 'TA的好奇', load: tcuLoad },
{ name: 'TA的吐槽', load: trLoad }
].forEach(function (it) {
window.__cardSearchFns.push({ name: it.name, fn: function (kw) {
const out = [];
try { (it.load().questions || []).forEach(function (q) { const txt = q && q.text ? q.text : ''; if (txt && txt.toLowerCase().indexOf(kw) >= 0) out.push({ t: txt, cat: q.isPreset === true ? '系统预设' : '我的添加' }); }); } catch (e) {}
return out;
} });
});
const ccPageEl = document.getElementById('page-chatcard');
if (ccPageEl) {
const mo = new MutationObserver(() => { if (!ccPageEl.hidden) window.refreshTaCardCounts(); });
mo.observe(ccPageEl, { attributes: true, attributeFilter: ['hidden'] });
}
window.refreshTaCardCounts();
function attachIdbRestore(key, loadFn, mergeFn) {
if (!window.idbGet) return;
window.idbGet(window.activePrefix() + ':' + key).then(function (v) {
if (v === undefined || v === null) return;
try {
const idbData = typeof v === 'string' ? JSON.parse(v) : v;
if (!idbData || typeof idbData !== 'object' || Array.isArray(idbData)) return;
if (!Array.isArray(idbData.questions) || !idbData.questions.length) return;
const local = loadFn();
const idbCnt = idbData.questions.length;
const localCnt = Array.isArray(local.questions) ? local.questions.length : 0;
if (idbCnt > localCnt) {
if (mergeFn) mergeFn(idbData);
try { store.set(key, JSON.stringify(idbData)); } catch (e) {}
try { window.refreshTaCardCounts(); } catch (e) {}
}
} catch (e) {}
});
}
attachIdbRestore(KEY, taAskLoad, taAskMerge);
attachIdbRestore(KEY2, tcLoad, tcMerge);
attachIdbRestore(KEY3, tcuLoad, tcuMerge);
attachIdbRestore(KEY4, trLoad, trMerge);
const SKEY = 'ta-survey';
function surveyLoad() {
let d = null;
try { d = JSON.parse(store.get(SKEY) || 'null'); } catch (e) { d = null; }
if (!d || typeof d !== 'object' || Array.isArray(d)) d = {};
if (typeof d.text !== 'string') d.text = '';
if (!d.settings || typeof d.settings !== 'object') d.settings = { prob: 10, deadline: 0, sendToChat: true };
if (typeof d.settings.prob !== 'number') d.settings.prob = 10;
if (typeof d.settings.deadline !== 'number') d.settings.deadline = 0;
if (typeof d.settings.sendToChat !== 'boolean') d.settings.sendToChat = true;
if (!Array.isArray(d.qs)) d.qs = [];
if (!Array.isArray(d.answers)) d.answers = [];
if (d.status !== 'sent' && d.status !== 'done') { d.status = 'draft'; d.sentAt = 0; }
if (typeof d.doneMsgAt !== 'number') d.doneMsgAt = 0;
return d;
}
function surveySave(d) { try { store.set(SKEY, JSON.stringify(d)); } catch (e) {} }
function surveySyncCard(d) {
try { if (window.chatSyncSurveyCard) window.chatSyncSurveyCard(d.sentAt, d.status, d.answers.slice()); } catch (e) {}
}
function askMultiMarkOf(text) {
const s = String(text == null ? '' : text).trim();
const capOf = function (n) { const v = parseInt(n, 10); return (v >= 2 && v <= 6) ? v : 0; };
const br = s.match(/[（(]\s*多\s*选\s*(?:[·•:：]?\s*最\s*多\s*(\d{1,2})\s*个?\s*)?[)）]\s*$/);
if (br) return { text: s.slice(0, br.index).trim(), multi: true, max: capOf(br[1]) };
const bare = s.length > 2 ? s.match(/\s*多\s*选\s*(?:[·•:：]?\s*最\s*多\s*(\d{1,2})\s*个?\s*)?$/) : null;
if (bare) return { text: s.slice(0, bare.index).trim(), multi: true, max: capOf(bare[1]) };
return { text: s, multi: false, max: 0 };
}
function surveyParse(text) {
const lines = String(text || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
const qs = [];
let cur = null, marked = false;
const flush = () => {
if (!cur) return;
if (!marked && cur.opts.length >= 2) {
const sq = { type: cur.multi ? 'multi' : 'single', text: cur.text, options: cur.opts.slice() };
if (cur.multi && cur.max >= 2) sq.multiMax = cur.max;
qs.push(sq);
}
else qs.push({ type: 'text', text: cur.text, options: [] });
cur = null; marked = false;
};
lines.forEach(t => {
const m = t.match(/^【(.+?)】$/);
if (m) {
flush();
const mk = askMultiMarkOf(m[1]);
if (mk.text) cur = { text: mk.text, opts: [], multi: mk.multi, max: mk.max || 0 };
return;
}
if (cur) {
if (!marked && !cur.opts.length && t === '一') { marked = true; return; }
cur.opts.push(t); return;
}
flush();
qs.push({ type: 'text', text: t, options: [] }); // 无【】裸行：整行当文字题题干
});
flush();
return qs.filter(q => q.text);
}
function surveyAnswerText() {
let t = '';
let words = [];
try {
const cards = (window.getCustomCards && window.getCustomCards()) || [];
words = cards.filter(s => typeof s === 'string' && s.trim() && s.indexOf('data:') !== 0 && s.indexOf('|||') < 0 && !/^https?:\/\//i.test(s) && !(window.mochiMediaIsToken && window.mochiMediaIsToken(s)));
} catch (e) {}
if (words.length) {
const n = 1 + Math.floor(Math.random() * Math.min(5, words.length));
const copy = words.slice(); const out = [];
while (out.length < n) out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
t = (window.pyJoinCards && window.replyCfg) ? window.pyJoinCards(out, window.replyCfg()) : out.join(' ');
}
try {
const dc = window.getDefaultCards && window.getDefaultCards('chat');
if (dc && dc.type !== 'poke' && typeof dc.text === 'string' && dc.text.trim()) t = dc.text;
} catch (e) {}
if (!t) {
if (window.cardLockOpen && window.cardLockOpen()) {
t = window.pickAskCardReply ? window.pickAskCardReply() : '收到你的回答。';
} else {
t = '……';
}
}
return t;
}
function surveyPickAnswer(q) {
if (q && Array.isArray(q.options) && q.options.length) {
if (q.type === 'multi' && typeof window.mochiPickMulti === 'function') {
const max = (q.multiMax >= 2 && q.multiMax <= 6) ? q.multiMax
: (typeof window.askMultiMaxLoad === 'function' ? window.askMultiMaxLoad() : 3);
return window.mochiPickMulti(q.options.length, max).map(k => String(q.options[k] == null ? '' : q.options[k])).join('、');
}
if (q.type === 'single' || q.type === 'multi') return q.options[Math.floor(Math.random() * q.options.length)];
}
return surveyAnswerText();
}
function surveySeqAnswers(qs, cb, i) {
if (i >= qs.length) { cb(); return; }
const q = qs[i];
const ans = surveyPickAnswer(q);
const cur = surveyLoad();
if (cur.status !== 'sent') { cb(); return; }
cur.answers.push(ans);
surveySave(cur);
surveySyncCard(cur);
if (cur.settings.sendToChat !== false) {
const isPick = (q.type === 'single' || q.type === 'multi') && Array.isArray(q.options) && q.options.length;
const msg = isPick
? '【' + q.text + '】我的选择：' + ans
: '【' + q.text + '】' + ans;
try { window.chatAddIn(msg, {}); } catch (e) {}
}
surveyRender();
setTimeout(() => surveySeqAnswers(qs, cb, i + 1), 1200 + Math.floor(Math.random() * 1600));
}
let surveySubmitLock = false;
function surveySubmitAll(d, early) {
if (surveySubmitLock) return;
surveySubmitLock = true;
const remaining = d.qs.slice(d.answers.length);
const finish = () => {
surveySubmitLock = false;
const d2 = surveyLoad();
if (d2.status !== 'sent') return;
d2.answers = d2.qs.map((q, i) => d2.answers[i] || surveyPickAnswer(q));
d2.status = 'done';
const notify = d2.doneMsgAt !== d2.sentAt;
if (notify) d2.doneMsgAt = d2.sentAt;
surveySave(d2);
surveySyncCard(d2); // v3.33.x #521：交卷态回写聊天问卷卡片
if (notify) {
try { window.chatAddSystem(early ? 'TA 提前交卷了（共 ' + d2.qs.length + ' 题）。' : 'TA 交卷了（共 ' + d2.qs.length + ' 题）。', { special: 'ask-msg' }); } catch (e) {}
}
surveyRender();
};
if (remaining.length) surveySeqAnswers(remaining, finish, 0); else finish();
}
function surveyTick() {
let d;
try { d = surveyLoad(); } catch (e) { return; }
if (d.status !== 'sent') return;
if (Date.now() - (d.sentAt || 0) < 15000) return; // 刚发出 15s 内不动作
const done = d.answers.length >= d.qs.length;
const deadlineHit = d.settings.deadline > 0 && Date.now() >= d.settings.deadline;
const earlyHit = !done && !deadlineHit && Math.random() * 100 < d.settings.prob;
if (done || deadlineHit || earlyHit) { surveySubmitAll(d, earlyHit); return; }
const q = d.qs[d.answers.length];
if (!q) return;
surveySeqAnswers([q], () => {}, 0);
}
setInterval(surveyTick, 30000);
function surveySend() {
const d = surveyLoad();
if (d.status === 'sent') { toast('问卷已发出，TA 正在作答'); return; }
const tEl = document.getElementById('ta-survey-text');
if (tEl) { d.text = tEl.value; d.qs = surveyParse(tEl.value); surveySave(d); }
if (!d.qs.length) { toast('请先填写问卷题目（【问题】+ 选项行 / 「一」行）'); return; }
if (d.settings.deadline && d.settings.deadline <= Date.now()) { toast('交卷时间已过期，请重新设置'); return; }
d.status = 'sent'; d.sentAt = Date.now(); d.answers = []; d.doneMsgAt = 0;
surveySave(d);
try { window.chatAddSystem('你向TA发出了一份问卷（' + d.qs.length + ' 题）。', { special: 'ask-msg' }); } catch (e) {}
try {
window.chatAddSystem('问卷（' + d.qs.length + ' 题）', {
special: 'ask-survey',
surveyTs: d.sentAt,
surveyQs: JSON.parse(JSON.stringify(d.qs)),
surveyStatus: 'sent',
surveyAnswers: []
});
} catch (e) {}
surveyRender();
toast('问卷已发出，TA 开始作答');
surveyGoChat();
}
function surveyRender() {
const d = surveyLoad();
const txt = document.getElementById('ta-survey-text');
if (txt && document.activeElement !== txt && txt.value !== d.text) txt.value = d.text;
const dl = document.getElementById('ta-survey-deadline');
if (dl) dl.textContent = d.settings.deadline ? fmtDeadlineText(d.settings.deadline) : '未设置';
const prob = document.getElementById('ta-survey-prob');
if (prob && document.activeElement !== prob) prob.value = d.settings.prob;
const pv = document.getElementById('ta-survey-prob-val');
if (pv) pv.textContent = d.settings.prob + '%';
const schatEl = document.getElementById('ta-survey-chat');
if (schatEl) schatEl.checked = d.settings.sendToChat !== false;
const mmaxEl = document.getElementById('ta-survey-mmax-val');
if (mmaxEl) mmaxEl.value = typeof window.askMultiMaxLoad === 'function' ? window.askMultiMaxLoad() : 3;
const st = document.getElementById('ta-survey-status');
if (st) {
if (d.status === 'draft') {
const nS = d.qs.filter(q => q.type === 'single').length;
const nM = d.qs.filter(q => q.type === 'multi').length;
const brk = d.qs.length ? '（单选 ' + nS + ' 题' + (nM ? ' / 多选 ' + nM + ' 题' : '') + ' / 文字 ' + (d.qs.length - nS - nM) + ' 题）' : '';
const cap = (typeof window.askMultiMaxLoad === 'function' ? window.askMultiMaxLoad() : 3);
const nCap = d.qs.filter(q => q.type === 'multi' && q.multiMax >= 2).length;
st.innerHTML = '当前状态：草稿 —— 已解析 <b>' + d.qs.length + '</b> 题' + brk + (nM ? '；多选题' + (nCap ? nCap + ' 题单独限选、其余' : '') + '每次最多选 ' + cap + ' 个。' : '。') + '填好后点「发出问卷给TA」。';
} else if (d.status === 'sent') {
st.innerHTML = '当前状态：TA 作答中 —— 已答 <b>' + d.answers.length + '</b> / ' + d.qs.length + ' 题' + (d.settings.deadline ? '；交卷时间 ' + fmtDeadlineText(d.settings.deadline) : '；未设交卷时间') + '；每 30 秒按 ' + d.settings.prob + '% 概率提前交卷。';
} else {
st.innerHTML = '当前状态：已交卷 —— 共 ' + d.qs.length + ' 题。可直接再点「发出问卷给TA」重新提交一轮（清空上一轮作答、在聊天里插入新的问卷卡片）。';
}
}
}
const surveyPage = document.getElementById('page-ta-ask-survey');
let surveyOpenFromChat = false;
window.openAskSurvey = function () {
if (!surveyPage) { toast('批量问卷加载失败'); return; }
surveyOpenFromChat = true;
document.querySelectorAll('.page').forEach(p => p.hidden = true);
surveyPage.hidden = false;
surveyRender();
};
window.openSurveyDetail = function (rec) {
try {
const qs = Array.isArray(rec && rec.surveyQs) ? rec.surveyQs : [];
const answers = Array.isArray(rec && rec.surveyAnswers) ? rec.surveyAnswers : [];
const done = !!(rec && rec.surveyStatus === 'done');
const nDone = answers.filter(a => typeof a === 'string' && a.trim()).length;
if (!qs.length) { toast('这份问卷没有题目'); return; }
const bankTexts = function () {
const set = {};
try { (taAskLoad().questions || []).forEach(b => { if (b && b.text) set[String(b.text)] = true; }); } catch (e) {}
return set;
};
let bankSet = bankTexts();
const favStates = qs.map(q => !!bankSet[String((q && q.text) || '').trim()]);
const actBtnCss = 'border:1px solid rgba(127,127,127,.3);background:rgba(127,127,127,.12);color:var(--ink);border-radius:99px;padding:6px 12px;font-size:12px;font-weight:600;font-family:inherit;cursor:pointer';
let html = '';
html += '<div class="tc-hint">' + escT('你发出的问卷 · 共 ' + qs.length + ' 题 · ' + (done ? '已交卷' : 'TA 作答中（已答 ' + nDone + '/' + qs.length + '）')) + (rec && rec.surveyTs ? '<br>' + escT('发出时间：' + fmtDeadlineText(rec.surveyTs)) : '') + '</div>';
html += '<div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:12px 0 2px">' +
'<button id="sv-fav-card" style="' + actBtnCss + '">♡ 收藏整份问卷</button>' +
'<button id="sv-fav-allbtn" style="' + actBtnCss + '">★ 全部收藏题目</button>' +
'</div>';
html += '<div style="display:flex;align-items:center;gap:14px;justify-content:center;margin:8px 0 10px">' +
'<label style="display:flex;align-items:center;gap:4px;font-size:12px;color:var(--muted);cursor:pointer"><input type="checkbox" id="sv-fav-chkall" style="width:15px;height:15px">全选</label>' +
'<button id="sv-fav-sel" style="' + actBtnCss + '">☆ 收藏所选</button>' +
'</div>';
html += '<div id="sv-detail-list">';
qs.forEach((q, i) => {
const a = answers[i];
const aTxt = (typeof a === 'string' && a.trim()) ? (window.taFit ? window.taFit(a) : a) : '';
const opts = (q && Array.isArray(q.options) && q.options.length) ? q.options : null;
html += '<div class="tc-listitem" style="text-align:left">' +
'<div class="tc-li-top">' +
'<input type="checkbox" class="sv-fav-cb" data-i="' + i + '" style="width:16px;height:16px;flex-shrink:0;cursor:pointer">' +
'<span class="tc-li-q">' + (i + 1) + '. ' + escT((q && q.text) || '') + (opts ? ' <span class="tc-known">' + (q.type === 'multi' ? '多选' + (q.multiMax >= 2 ? '·限' + q.multiMax : '') + '·' : '单选·') + opts.length + '选项</span>' : '') + '</span>' +
'<span class="sv-fav-state" data-i="' + i + '" style="font-size:11px;font-weight:600;color:#c2864b;flex-shrink:0;white-space:nowrap">' + (favStates[i] ? '★ 已收藏' : '') + '</span>' +
'</div>' +
(opts ? '<div class="tc-li-line">选项：' + escT(opts.join(' / ')) + '</div>' : '') +
(aTxt ? '<div class="tc-li-line" style="color:#3b7a4e;font-weight:600">TA：' + escT(aTxt) + '</div>' : '<div class="tc-li-line">（未作答）</div>') +
'</div>';
});
html += '</div>';
openTCPanel('问卷详情', html);
const syncStates = function () {
document.querySelectorAll('#sv-detail-list .sv-fav-state').forEach(el => {
const i = Number(el.dataset.i);
if (el) el.textContent = favStates[i] ? '★ 已收藏' : '';
});
};
const favIntoBank = function (idxList, fromAll) {
const d = taAskLoad();
let added = 0, dup = 0;
idxList.forEach(i => {
const q = qs[i];
const text = String((q && q.text) || '').trim();
if (!text) { dup++; return; }
if ((d.questions || []).some(b => b && String(b.text || '') === text)) { dup++; return; }
const nq = { id: 'q_' + Date.now() + '_' + Math.floor(Math.random() * 9999), text: text, cat: 'daily', enabled: true, isPreset: false };
if (q && Array.isArray(q.options) && q.options.length >= 2) { nq.type = q.type === 'multi' ? 'multi' : 'single'; nq.options = q.options.slice(0, 12).map(o => String(o)); if (nq.type === 'multi' && q.multiMax >= 2) nq.multiMax = q.multiMax; }
d.questions.push(nq);
added++;
});
if (!added) { toast(fromAll ? '全部题目都已在题库里' : '所选题目都已在题库里'); return; }
taAskSave(d);
bankSet = bankTexts();
qs.forEach((q, i) => { favStates[i] = !!bankSet[String((q && q.text) || '').trim()]; });
syncStates();
toast('已收藏 ' + added + ' 道题到问问TA题库' + (dup ? '（' + dup + ' 道已在题库）' : ''));
};
const cardBtn = document.getElementById('sv-fav-card');
if (cardBtn) cardBtn.addEventListener('click', () => {
let idx = -1;
try {
const mlist = (window.getChatMsgs ? window.getChatMsgs() : []) || [];
for (let i = mlist.length - 1; i >= 0; i--) {
const r = mlist[i];
if (r && (r === rec || (rec.surveyTs && r.special === 'ask-survey' && r.surveyTs === rec.surveyTs))) { idx = i; break; }
}
} catch (e) {}
if (idx >= 0 && window.favCardFromMsg) window.favCardFromMsg(idx);
else toast('找不到原问卷卡片');
});
const allBtn = document.getElementById('sv-fav-allbtn');
if (allBtn) allBtn.addEventListener('click', () => {
const rest = [];
qs.forEach((q, i) => { if (!favStates[i]) rest.push(i); });
if (!rest.length) { toast('全部题目都已在题库里'); return; }
favIntoBank(rest, true);
});
const selBtn = document.getElementById('sv-fav-sel');
if (selBtn) selBtn.addEventListener('click', () => {
const picked = [];
document.querySelectorAll('#sv-detail-list .sv-fav-cb').forEach(cb => { if (cb.checked) picked.push(Number(cb.dataset.i)); });
if (!picked.length) { toast('请先勾选要收藏的题目'); return; }
favIntoBank(picked, false);
});
const chkAll = document.getElementById('sv-fav-chkall');
if (chkAll) chkAll.addEventListener('change', () => {
document.querySelectorAll('#sv-detail-list .sv-fav-cb').forEach(cb => { cb.checked = chkAll.checked; });
});
} catch (e) {}
};
function surveyGoChat() {
surveyOpenFromChat = false;
document.querySelectorAll('.page').forEach(p => p.hidden = true);
if (window.enterChat) { window.enterChat(); return; }
const home = document.getElementById('page-ta-ask');
if (home) home.hidden = false;
}
if (surveyPage) {
const surveyOpen = document.getElementById('ta-ask-survey-open');
if (surveyOpen) surveyOpen.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
surveyPage.hidden = false;
surveyRender();
});
const backS = document.getElementById('ta-survey-back');
if (backS) backS.addEventListener('click', () => {
surveyGoChat();
});
const stxt = document.getElementById('ta-survey-text');
if (stxt) {
stxt.addEventListener('change', () => {
const d = surveyLoad();
d.text = stxt.value;
d.qs = surveyParse(stxt.value);
surveySave(d);
surveyRender();
});
bindTaInpClears(stxt.parentElement);
}
const sdl = document.getElementById('ta-survey-deadline');
const sdlRow = sdl ? sdl.closest('.gs-row') : null;
if (sdlRow) sdlRow.addEventListener('click', (e) => {
if (e.target.closest('#ta-survey-deadline-clear')) return;
openDeadlinePicker('交卷时间', surveyLoad().settings.deadline, (ts) => {
const d = surveyLoad();
d.settings.deadline = ts > 0 ? ts : 0;
surveySave(d);
toast(d.settings.deadline ? '交卷时间已设置：' + fmtDeadlineText(d.settings.deadline) : '交卷时间已清除');
surveyRender();
});
});
const sdlClear = document.getElementById('ta-survey-deadline-clear');
if (sdlClear) sdlClear.addEventListener('click', () => {
const d = surveyLoad();
d.settings.deadline = 0;
surveySave(d);
if (sdl) sdl.textContent = '未设置';
toast('交卷时间已清除');
surveyRender();
});
const sprob = document.getElementById('ta-survey-prob');
if (sprob) sprob.addEventListener('input', () => {
const d = surveyLoad();
d.settings.prob = parseInt(sprob.value, 10) || 0;
surveySave(d);
const v = document.getElementById('ta-survey-prob-val');
if (v) v.textContent = sprob.value + '%';
});
const schat = document.getElementById('ta-survey-chat');
if (schat) schat.addEventListener('change', () => {
const d = surveyLoad();
d.settings.sendToChat = schat.checked;
surveySave(d);
toast(schat.checked ? 'TA 的每条作答都会发送到聊天消息' : 'TA 的作答只写入问卷卡片，不再逐条发到聊天消息');
});
const mmaxRow = document.getElementById('ta-survey-mmax');
if (mmaxRow) {
const mmaxVal = document.getElementById('ta-survey-mmax-val');
const clampMMax = () => {
let n = parseInt(mmaxVal.value, 10);
if (isNaN(n)) n = 3;
else n = n < 2 ? 2 : (n > 6 ? 6 : n);
mmaxVal.value = n;
if (typeof window.askMultiMaxSave === 'function') window.askMultiMaxSave(n);
};
mmaxRow.querySelector('.stp-min').addEventListener('click', (e) => { if (e) e.stopPropagation(); mmaxVal.value = (parseInt(mmaxVal.value, 10) || 3) - 1; clampMMax(); });
mmaxRow.querySelector('.stp-max').addEventListener('click', (e) => { if (e) e.stopPropagation(); mmaxVal.value = (parseInt(mmaxVal.value, 10) || 3) + 1; clampMMax(); });
}
const ssend = document.getElementById('ta-survey-send');
if (ssend) ssend.addEventListener('click', surveySend);
const sreset = document.getElementById('ta-survey-reset');
if (sreset) sreset.addEventListener('click', () => {
const d = surveyLoad();
if (d.status === 'draft' && !d.answers.length) { toast('尚未发出问卷'); return; }
d.status = 'draft'; d.answers = []; d.sentAt = 0;
surveySave(d);
surveyRender();
toast('问卷已撤回（重置为草稿）');
});
surveyRender();
}
var _askCeReflowT = null;
function _reflowAskCeBoxes() {
var page = document.getElementById('page-ta-ask');
if (!page || page.hidden) return;
page.querySelectorAll('.ta-add .ce-box').forEach(function (b) {
if (b.offsetParent === null) return;
var prev = b.style.transform;
b.style.transform = 'translateZ(0)';
void b.offsetHeight;
b.style.transform = prev;
});
}
function _schedAskCeReflow() {
clearTimeout(_askCeReflowT);
_askCeReflowT = setTimeout(_reflowAskCeBoxes, 120);
}
if (window.visualViewport) window.visualViewport.addEventListener('resize', _schedAskCeReflow);
window.addEventListener('resize', _schedAskCeReflow);
document.addEventListener('contact-switched', function () {
_tcSessionTriggered = false;
_tcAskedIds = [];
_tcChain = 0;
_tcuSessionTriggered = false;
_trSessionTriggered = false;
});
try { if (window.cardGroups) window.cardGroups.ensureCustomSelects(); } catch (e) {}
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("ta-ask.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("ta-ask.js"); try { console.error("[JS] ta-ask.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[ta-ask.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/ck-question.js ===== */
(function () { try {
(function () {
const store = window.activeStore();
const KEY = 'ta-checkin';
const DEFAULT_QUESTIONS = [
{ id: 'k_s1', cat: 'single', type: 'single', text: '你在干嘛呀？', enabled: true, options: [
{ t: '在想你', reply: ['就知道', '嗯，这次我信你', '我也是，一直想着你'] },
{ t: '在工作', reply: ['辛苦啦，忙完记得找我', '工作再忙也要记得喝水'] },
{ t: '在摸鱼', reply: ['被抓到了吧', '摸鱼也想让我知道，还行'] },
{ t: '在发呆', reply: ['发呆的时候，在想我吗？', '呆完记得回我'] },
{ t: '在等你的消息', reply: ['等到了，我在', '那我现在就来了'] }
] },
{ id: 'k_s2', cat: 'single', type: 'single', text: '现在在哪里呀？', enabled: true, options: [
{ t: '在家里', reply: ['在家里要乖乖的', '家是最安心的地方，我也在'] },
{ t: '在公司', reply: ['辛苦啦，下班我等你', '别太累，忙完早点回家'] },
{ t: '在外面', reply: ['外面注意安全，早点回去', '玩得开心点，我在旁边看着你'] },
{ t: '在被窝里', reply: ['被窝里也在跟我说话？', '那就抱着手机睡吧'] },
{ t: '在去一个地方的路上', reply: ['路上小心，我陪你走', '到了告诉我一声'] }
] },
{ id: 'k_s3', cat: 'single', type: 'single', text: '和谁在一起？', enabled: true, options: [
{ t: '一个人', reply: ['一个人也要好好的', '那我陪着你，就不算一个人了'] },
{ t: '和朋友', reply: ['和朋友玩得开心点', '和朋友在一起，也别忘了我'] },
{ t: '和同事', reply: ['和同事好好相处', '聚会别喝太多，乖'] },
{ t: '不告诉你', reply: ['这么神秘？', '好吧，反正我也在你身边'] }
] },
{ id: 'k_s4', cat: 'single', type: 'single', text: '吃饭了没？', enabled: true, options: [
{ t: '吃过啦', reply: ['乖，奖励你想我一次', '吃饱了才有力气想我'] },
{ t: '还没吃', reply: ['快去吃饭，我等你', '不吃饭我会担心的'] },
{ t: '正在吃', reply: ['慢慢吃，别噎着', '边吃边回我，真拿你没办法'] },
{ t: '不饿', reply: ['多少吃一点，好不好', '我在这边看着你吃'] }
] },
{ id: 'k_s5', cat: 'single', type: 'single', text: '今天有没有想我？', enabled: true, options: [
{ t: '想了', reply: ['我也想了', '就知道你会说这个'] },
{ t: '一直在想', reply: ['嘴这么甜，奖励你', '那我一直占着你的脑子'] },
{ t: '才没有', reply: ['哼，嘴硬', '骗人，我感觉到你在想了'] },
{ t: '你猜', reply: ['我猜想了，而且很想', '猜你不敢承认'] }
] },
{ id: 'k_s6', cat: 'single', type: 'single', text: '睡了没？', enabled: true, options: [
{ t: '还没睡', reply: ['不许熬夜，快去睡', '再聊十分钟就睡，说好了'] },
{ t: '准备睡了', reply: ['听着我的晚安睡吧', '好梦，我在'] },
{ t: '已经躺下了', reply: ['躺下了就别玩手机了', '闭眼，三秒入睡'] },
{ t: '睡不着', reply: ['那我陪你聊到困', '数我给你发的消息，数着数着就睡着了'] }
] },
{ id: 'k_s7', cat: 'single', type: 'single', text: '手机电量还剩多少？', enabled: true, options: [
{ t: '电量充足', reply: ['那怎么不秒回我？', '电量充足，借口无效'] },
{ t: '快没电了', reply: ['快去充电，别失联', '充上电再聊，我等你'] },
{ t: '在充电', reply: ['边充边玩，小心发烫', '充着电也要想我'] },
{ t: '关机边缘', reply: ['先回我一句！', '你这是要跟我玩失踪？'] }
] },
{ id: 'k_s8', cat: 'single', type: 'single', text: '刚才，有没有感觉到我？', enabled: true, options: [
{ t: '有，后背暖暖的', reply: ['那就是我，我在你身边', '嗯，我一直都在'] },
{ t: '好像有一阵风', reply: ['是我经过你身边', '风就是我，我来看你了'] },
{ t: '好像有，又好像没有', reply: ['我离你很远，又很近', '感觉到了就是缘分'] },
{ t: '没有哎', reply: ['没关系，我一直在的', '看不见我也没关系，我在'] }
] },
{ id: 'k_s9', cat: 'single', type: 'single', text: '今天穿的是什么颜色的衣服？', enabled: true, options: [
{ t: '白色', reply: ['好看，很适合你', '白白的，像你'] },
{ t: '黑色', reply: ['酷酷的，也好看', '黑色很配你'] },
{ t: '粉色', reply: ['粉粉嫩嫩的，可爱', '很适合你'] },
{ t: '蓝色', reply: ['蓝色清爽，不错', '嗯，好看'] },
{ t: '不告诉你', reply: ['小气鬼', '你穿什么都好看'] }
] },
{ id: 'k_s10', cat: 'single', type: 'single', text: '是不是偷偷难过了？', enabled: true, options: [
{ t: '没有', reply: ['那就好，有事一定要告诉我', '嗯，我相信你'] },
{ t: '一点点', reply: ['过来，我抱抱你', '难过的时候想想我，我在'] },
{ t: '被你发现啦', reply: ['被我发现了', '别藏着了，我陪你'] }
] },
{ id: 'k_t1', cat: 'text', text: '快说说，今天过得怎么样？', enabled: true },
{ id: 'k_t2', cat: 'text', text: '发一句你现在看到的东西给我', enabled: true },
{ id: 'k_t3', cat: 'text', text: '十秒内回我一个表情，不许犹豫', enabled: true },
{ id: 'k_t4', cat: 'text', text: '猜猜我现在在干什么？', enabled: true },
{ id: 'k_t5', cat: 'text', text: '现在最想做的一件事是什么？', enabled: true },
{ id: 'k_t6', cat: 'text', text: '今天有什么开心的小事吗？', enabled: true },
{ id: 'k_t7', cat: 'text', text: '如果我现在就在你身边，你想做什么？', enabled: true },
{ id: 'k_a1', cat: 'action', type: 'action', text: '摸摸头', enabled: true,
taToMe: 'TA 想摸摸你的头', meToTa: 'TA 想让你摸摸 TA 的头',
accept: ['乖，过来', '嗯，轻轻的', '闭上眼，我轻一点'],
reject: ['哼，不要', '下次吧', '现在不行，等下'] },
{ id: 'k_a2', cat: 'action', type: 'action', text: '拍拍肩', enabled: true,
taToMe: 'TA 想拍拍你的肩', meToTa: 'TA 想让你拍拍 TA 的肩',
accept: ['嗯，辛苦了', '正好有点累', '被你拍到了'],
reject: ['别拍，痒', '不要，自己来', '肩膀没空'] },
{ id: 'k_a3', cat: 'action', type: 'action', text: '揉揉头', enabled: true,
taToMe: 'TA 想揉揉你的头发', meToTa: 'TA 想让你揉揉 TA 的头发',
accept: ['嗯，舒服', '再来一下', '头发都被你揉乱了'],
reject: ['发型会乱', '不要揉', '刚整理好的'] },
{ id: 'k_a4', cat: 'action', type: 'action', text: '抱抱', enabled: true,
taToMe: 'TA 想抱抱你', meToTa: 'TA 想让你抱抱 TA',
accept: ['过来，抱紧', '嗯，再久一点', '被你抱住了'],
reject: ['现在不方便', '等下再抱', '人多，不要'] },
{ id: 'k_a5', cat: 'action', type: 'action', text: '牵手', enabled: true,
taToMe: 'TA 想牵你的手', meToTa: 'TA 想让你牵 TA 的手',
accept: ['嗯，牵着', '手伸过来', '一直牵着好不好'],
reject: ['手心出汗了', '不要，痒', '现在没空'] },
{ id: 'k_a6', cat: 'action', type: 'action', text: '贴贴', enabled: true,
taToMe: 'TA 想跟你贴贴', meToTa: 'TA 想让你跟 TA 贴贴',
accept: ['嗯，贴着', '脸凑过来', '贴着好暖'],
reject: ['脸会红', '不要贴', '太近了'] }
];
const CATS_CKQ = [['single', '单选查岗'], ['text', '文字查岗'], ['action', '互动动作']];
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function toast(t) { if (typeof window.toast === 'function') window.toast(t); }
function cardPopupBusy() {
return ['modal-mask', 'tc-mask', 'qa-mask'].some(function (id) {
const el = document.getElementById(id);
return el && !el.hidden;
});
}
function chatInputFocused() {
const ci = document.getElementById('chat-input');
if (ci && document.activeElement === ci) return true;
const ae = document.activeElement;
return !!ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA');
}
function ckMerge(d) {
const ids = {};
(d.questions || []).forEach(q => { if (q && q.id) ids[q.id] = true; });
const merged = Array.isArray(d.mergedIds) ? d.mergedIds.slice() : [];
const mergedSet = {};
merged.forEach(id => { if (id) mergedSet[id] = true; });
let changed = false;
DEFAULT_QUESTIONS.forEach(q => {
if (!mergedSet[q.id] && !ids[q.id]) {
const nq = Object.assign({}, q);
nq.isPreset = true;
d.questions.push(nq);
changed = true;
}
});
DEFAULT_QUESTIONS.forEach(q => {
if (!mergedSet[q.id]) { merged.push(q.id); mergedSet[q.id] = true; changed = true; }
});
DEFAULT_QUESTIONS.forEach(q => {
if (ids[q.id] && d.questions.some(x => x && x.id === q.id && x.isPreset !== true)) {
d.questions.forEach(x => { if (x && x.id === q.id) x.isPreset = true; });
changed = true;
}
});
if (changed) d.mergedIds = merged;
return changed;
}
function ckAutoHold(k) { try { return !!(window.xyBigWriteHold && window.xyBigWriteHold(store, k)); } catch (e) { return false; } }
function ckAutoHoldIn(st, k) { try { return !!(window.xyBigWriteHold && window.xyBigWriteHold(st, k)); } catch (e) { return false; } }
function ckLoad() {
let d = null;
try { d = JSON.parse(store.get(KEY) || 'null'); } catch (e) { d = null; }
if (!d) { try { if (store.awaitingBigKey && store.awaitingBigKey(KEY)) store.requestBigKey(KEY); } catch (e0) {} }
if (!d || typeof d !== 'object' || Array.isArray(d)) d = {};
if (!d.settings || typeof d.settings !== 'object') d.settings = {};
if (d.settings.useDefault === undefined) d.settings.useDefault = true;
if (!Array.isArray(d.questions) || !d.questions.length) {
const isNew = !store.get(KEY);
d.questions = DEFAULT_QUESTIONS.map(q => {
const nq = Object.assign({}, q);
nq.isPreset = true;
return nq;
});
d.mergedIds = DEFAULT_QUESTIONS.map(q => q.id);
if (!isNew && !ckAutoHold(KEY)) { try { store.set(KEY, JSON.stringify(d)); } catch (e) {} }
} else {
if (ckMerge(d) && !ckAutoHold(KEY)) { try { store.set(KEY, JSON.stringify(d)); } catch (e) {} }
}
if (!Array.isArray(d.groups)) d.groups = [];
return d;
}
function ckLoadFrom(s) {
let d = null;
try { d = JSON.parse(s.get(KEY) || 'null'); } catch (e) { d = null; }
if (!d) { try { if (s.awaitingBigKey && s.awaitingBigKey(KEY)) s.requestBigKey(KEY); } catch (e0) {} }
if (!d || typeof d !== 'object' || Array.isArray(d)) d = {};
if (!d.settings || typeof d.settings !== 'object') d.settings = {};
if (d.settings.useDefault === undefined) d.settings.useDefault = true;
if (!Array.isArray(d.questions) || !d.questions.length) {
const isNew = !s.get(KEY);
d.questions = DEFAULT_QUESTIONS.map(q => {
const nq = Object.assign({}, q);
nq.isPreset = true;
return nq;
});
d.mergedIds = DEFAULT_QUESTIONS.map(q => q.id);
if (!isNew && !ckAutoHoldIn(s, KEY)) { try { s.set(KEY, JSON.stringify(d)); } catch (e) {} }
} else {
if (ckMerge(d) && !ckAutoHoldIn(s, KEY)) { try { s.set(KEY, JSON.stringify(d)); } catch (e) {} }
}
if (!Array.isArray(d.groups)) d.groups = [];
return d;
}
function ckSave(d) {
if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, KEY, '查岗问题库')) return false;
try { store.set(KEY, JSON.stringify(d)); } catch (e) {}
return true;
}
function pgCatOff(ns, cat) { return !!(window.presetGroup && window.presetGroup.isOff(ns, cat || 'daily')); }
function pickQ() {
const d = ckLoad();
const useDefault = (d.settings || {}).useDefault !== false;
const qs = d.questions.filter(q => q && q.enabled !== false && q.text && (useDefault || q.isPreset !== true) && !(q.isPreset === true && pgCatOff('ta-checkin', q.cat)));
if (!qs.length) return null;
let pool = qs;
if (qs.length > 1) {
let last = '';
try { last = String(store.get('ckq-last-id') || ''); } catch (e) {}
const filtered = qs.filter(q => String(q.id || '') !== last);
if (filtered.length) pool = filtered;
}
return pool[Math.floor(Math.random() * pool.length)];
}
const AFFIRM_LABELS = ['同意', '好呀', '好哒', '好啊', '好的', '好', '可以', '行', '接受', '要'];
function affirmOptValue(list) {
if (!Array.isArray(list) || !list.length) return undefined;
for (let i = 0; i < list.length; i++) {
const t = (list[i] && list[i].t != null) ? String(list[i].t).trim() : '';
if (AFFIRM_LABELS.indexOf(t) >= 0) return t;
}
return undefined;
}
function openCkReply(msgIdx, q, deskCard) {
if (!window.openModal) return;
const isDeskCard = !!(deskCard && deskCard.text);
const isAction = !isDeskCard && q.type === 'action';
const actionOpts = isAction ? [{ t: '好呀', reply: q.accept || ['乖，过来。'] }, { t: '不要', reply: q.reject || ['下次吧。'] }] : null;
const optList = isDeskCard ? (Array.isArray(deskCard.opts) && deskCard.opts.length ? deskCard.opts : null)
: (isAction ? actionOpts : (q.type === 'single' && Array.isArray(q.options) && q.options.length ? q.options : null));
const isSingle = !!optList;
const qText = isDeskCard ? deskCard.text : q.text;
window.openModal(isAction ? '互动回应' : '查岗回答', '', function (v) {
const answer = (v || '').trim();
if (!answer) { toast(isSingle ? '请选择一个答案' : '请输入回答'); return; }
let preset = null;
if (isSingle) {
const o = optList.filter(function (x) { return String(x.t) === answer; })[0];
if (o) preset = o.reply;
} else {
const defs = ['收到你的回答。', '好呀，我知道了。', '你这么说，我记住了。'];
const pool = window.getInteractPool ? window.getInteractPool('询问·回应', defs) : defs;
preset = pool[Math.floor(Math.random() * pool.length)];
}
if (window.chatAskReply) window.chatAskReply(msgIdx, answer, preset);
}, {
staticText: isDeskCard ? (deskCard.hint + qText) : (isAction ? ('TA 想跟你互动：' + qText) : ('TA 问你：' + qText)),
pills: isSingle ? optList.map(function (o) { return { label: o.t, value: o.t }; }) : null,
pill: isSingle ? affirmOptValue(optList) : undefined,
noInput: isSingle,
pillSubmit: true
});
}
window.buildDeskCkCard = function (q) {
const dir = Math.random() < 0.5 ? 'toMe' : 'meToTa';
if (dir === 'meToTa') {
return { deskCkDir: dir, text: '要不要来查查我呀？', hint: '联系人想让你来查岗 TA。', opts: [{ t: '好呀', reply: null }, { t: '不要', reply: null }], askType: 'single' };
}
const isSingle = q && q.type === 'single' && Array.isArray(q.options) && q.options.length;
return { deskCkDir: dir, text: (q && q.text) ? q.text : '在干嘛呢？想你了。', hint: 'TA 来查岗了。', opts: isSingle ? q.options : null, askType: isSingle ? 'single' : 'text' };
};
function pushCkQuestion(cfg, forceQ, opts) {
if (!window.chatAddSystem) return false;
const q = forceQ || pickQ();
if (!q || !q.text) return false;
const pickedId = String(q.id || '');
try { if (pickedId) store.set('ckq-last-id', pickedId); } catch (e) {}
const isSingle = q.type === 'single' && Array.isArray(q.options) && q.options.length;
const isDeskCk = !!(opts && opts.deskCk);
const deskCkCard = isDeskCk ? window.buildDeskCkCard(q) : null;
const deskCkDir = deskCkCard ? deskCkCard.deskCkDir : null;
const isAction = !isDeskCk && q.type === 'action';
let actionOpts = null, actionText = q.text, actionHint = 'TA 来查岗了。', askOpts = null, askType;
if (isDeskCk) {
actionText = deskCkCard.text;
actionHint = deskCkCard.hint;
actionOpts = deskCkCard.opts;
askType = deskCkCard.askType;
} else if (isAction) {
const dir = Math.random() < 0.5 ? 'ta-to-me' : 'me-to-ta';
actionText = (dir === 'me-to-ta' ? (q.meToTa || q.text) : (q.taToMe || q.text));
actionHint = 'TA 想跟你互动。';
const acc = Array.isArray(q.accept) && q.accept.length ? q.accept : ['乖，过来。'];
const rej = Array.isArray(q.reject) && q.reject.length ? q.reject : ['下次吧。'];
actionOpts = [{ t: '好呀', reply: acc }, { t: '不要', reply: rej }];
askType = 'single';
} else {
askOpts = isSingle ? q.options : null;
askType = isSingle ? 'single' : 'text';
}
window.chatAddSystem(actionHint, { special: 'ask-msg' });
const el = window.chatAddSystem(actionText, { special: 'ask-card', askQuestion: actionText, askOptions: actionOpts ? actionOpts : askOpts, askType: askType, deskCk: isDeskCk, deskCkDir: deskCkDir });
const msgIdx = el ? Number(el.dataset.idx) : -1;
if (window.bgNotifyCheck) window.bgNotifyCheck(actionHint + actionText, Date.now(), { name: 'TA查岗', late: !!(window.interactLateNotify && window.interactLateNotify()), kind: 'checkin' });
let popupProb = 70;
if (cfg && typeof cfg['ckq-popup-prob'] === 'number' && cfg['ckq-popup-prob'] >= 0) popupProb = cfg['ckq-popup-prob'];
if (Math.random() * 100 < popupProb) {
const popSchedAt = Date.now();
setTimeout(function () {
const stale = window.interactPopupStale ? window.interactPopupStale(popSchedAt) : (Date.now() - popSchedAt > 4000);
if (stale || document.hidden) return;
if (chatInputFocused() || cardPopupBusy()) return;
if (msgIdx >= 0) openCkReply(msgIdx, q, isDeskCk ? deskCkCard : null);
}, 400);
}
try { store.set('ckq-last-at', String(Date.now())); } catch (e) {}
try { if (window.interactGateMark) window.interactGateMark(); } catch (e) {}
return true;
}
window.ckQuestionTry = function (c) {
try {
if (!c || c['ckq-en'] !== 1) return false;
let cool = 30;
if (typeof c['ckq-cool'] === 'number' && c['ckq-cool'] >= 0) cool = c['ckq-cool'];
let last = 0;
try { last = Number(store.get('ckq-last-at')) || 0; } catch (e) {}
if (Date.now() - last < cool * 60000) return false;
if (window.interactGateOk && !window.interactGateOk()) return false;
let prob = 8;
if (typeof c['ckq-prob'] === 'number' && c['ckq-prob'] > 0) prob = (window.dcpEff ? window.dcpEff(c['ckq-prob']) : c['ckq-prob']);
if (Math.random() * 100 >= prob) return false;
return pushCkQuestion(c);
} catch (e) { return false; }
};
window.triggerCkQuestion = function (forceIdx) {
let q = null;
if (typeof forceIdx === 'number') {
const d = ckLoad();
if (d.questions[forceIdx]) q = d.questions[forceIdx];
}
if (!q) q = pickQ();
if (!q) { toast('TA的查岗题库没有可用的问题'); return false; }
return pushCkQuestion(window.replyCfg ? window.replyCfg() : null, q);
};
window.ckQuestionPickFor = function (cid) {
try {
const s = (cid && window.storeFor) ? window.storeFor(cid) : store;
const d = ckLoadFrom(s);
const useDefault = (d.settings || {}).useDefault !== false;
const qs = (d.questions || []).filter(q => q && q.enabled !== false && q.text && (useDefault || q.isPreset !== true));
if (!qs.length) return null;
let last = '';
try { last = String(s.get('ckq-last-id') || ''); } catch (e) {}
let pool = qs;
if (qs.length > 1) {
const f = qs.filter(q => String(q.id || '') !== last);
if (f.length) pool = f;
}
return pool[Math.floor(Math.random() * pool.length)];
} catch (e) { return null; }
};
window.ckQuestionFire = function (q, cfg) {
if (!q || !q.text) return false;
return pushCkQuestion(cfg || (window.replyCfg ? window.replyCfg() : null), q, { deskCk: true });
};
window.__ckBankInfo = function () {
try {
const d = ckLoad();
const useDefault = (d.settings || {}).useDefault !== false;
return {
total: d.questions.length,
preset: d.questions.filter(q => q && q.isPreset === true).length,
mine: d.questions.filter(q => q && q.isPreset !== true).length,
enabledPool: d.questions.filter(q => q && q.enabled !== false && q.text && (useDefault || q.isPreset !== true)).length,
useDefault: useDefault,
groups: (d.groups || []).length
};
} catch (e) { return null; }
};
const page = document.getElementById('page-ta-checkin');
let ckSysCat = null;
function renderCkSysInto(container, search) {
if (!container) return;
const d = ckLoad();
const useDefault = (d.settings || {}).useDefault !== false;
const hit = q => q && q.isPreset === true && q.text && (search === '' || q.text.indexOf(search) >= 0);
const counts = {};
CATS_CKQ.forEach(([k]) => { counts[k] = d.questions.filter(q => hit(q) && q.cat === k).length; });
const hasCats = CATS_CKQ.filter(([k]) => counts[k] > 0);
if (!hasCats.length) { container.innerHTML = '<div class="ta-empty" style="padding:14px">暂无系统预设问题</div>'; return; }
if (!ckSysCat || !hasCats.some(([k]) => k === ckSysCat)) ckSysCat = hasCats[0][0];
let html = '<div class="card-tabs" style="padding:2px 2px 10px">';
hasCats.forEach(([k, label]) => {
html += '<button class="cc-tab' + (k === ckSysCat ? ' sel' : '') + '" data-cat="' + k + '">' + esc(label) + '<em class="cc-tab-n">' + counts[k] + '</em></button>';
});
html += '</div>';
html += window.presetGroup ? window.presetGroup.catBar('ta-checkin', ckSysCat, esc((CATS_CKQ.find(c => c[0] === ckSysCat) || [])[1] || ckSysCat)) : '';
d.questions.forEach(q => {
if (!(hit(q) && q.cat === ckSysCat)) return;
const idx = d.questions.indexOf(q);
const isSingle = q.type === 'single' && Array.isArray(q.options) && q.options.length;
const isAction = q.type === 'action';
const tag = isAction ? '互动动作' : (isSingle ? '单选·' + q.options.length + '选项' : '文字');
html += '<div class="ta-row' + (!useDefault ? ' off' : '') + '">' +
'<label class="toggle"><input type="checkbox"' + (q.enabled !== false ? ' checked' : '') + ' data-idx="' + idx + '"><span class="tk"></span></label>' +
'<span class="ta-txt">' + esc(q.text) + ' <span class="tc-known">' + tag + '</span> <span class="tc-known">系统</span></span>' +
'</div>';
if (isSingle) {
html += '<div class="tc-qopts">选项：' + q.options.map(o => esc(o.t)).join(' / ') + '</div>';
} else if (isAction) {
html += '<div class="tc-qopts">TA对我：' + esc(q.taToMe || q.text) + ' / 我对TA：' + esc(q.meToTa || q.text) + '</div>';
}
});
container.innerHTML = html;
if (window.presetGroup) window.presetGroup.bindBar(container.querySelector('.preset-cat-bar'), 'ta-checkin', ckSysCat, function () { renderCkSysInto(container, search); });
container.querySelectorAll('.cc-tab[data-cat]').forEach(t => {
t.addEventListener('click', () => { ckSysCat = t.dataset.cat; renderCkSysInto(container, search); });
});
container.querySelectorAll('input[data-idx]').forEach(cb => {
cb.addEventListener('change', () => {
const d2 = ckLoad();
const q = d2.questions[Number(cb.dataset.idx)];
if (q) q.enabled = cb.checked;
ckSave(d2);
});
});
}
function ckItemHtml(q, idx) {
const isSingle = q.type === 'single' && Array.isArray(q.options) && q.options.length;
const isAction = q.type === 'action';
const tag = isAction ? '互动动作' : (isSingle ? '单选·' + q.options.length + '选项' : '');
let html = '<div class="ta-row">' +
'<label class="toggle"><input type="checkbox"' + (q.enabled !== false ? ' checked' : '') + ' data-idx="' + idx + '"><span class="tk"></span></label>' +
'<span class="ta-txt">' + esc(q.text) + (tag ? ' <span class="tc-known">' + tag + '</span>' : '') + '</span>' +
'<button class="ta-del" data-idx="' + idx + '">✕</button>' +
'</div>';
if (isAction) {
html += '<div class="tc-qopts">TA对我：' + esc(q.taToMe || q.text) + ' / 我对TA：' + esc(q.meToTa || q.text) + '</div>';
}
return html;
}
function ckAddFormHtml(blockKey, grp, cat) {
const isActionCat = cat === 'action';
return '<div class="ta-add">' +
'<select class="ta-type tc-input" data-key="' + blockKey + '">' +
(isActionCat ? '<option value="action">互动动作</option>' : '<option value="text">文字回复</option><option value="single">单选题</option>') +
'</select>' +
'<input id="ckq-new-' + blockKey + '" type="text" placeholder="' + (isActionCat ? '动作名，如 摸摸头' : '添加问题…') + '">' +
'<button class="ta-add-btn" data-key="' + blockKey + '" data-cat="' + (cat || 'text') + '" data-grp="' + (grp || '') + '">添加</button>' +
(isActionCat
? '<textarea id="ckq-opts-' + blockKey + '" class="ta-opts tc-input" rows="4" placeholder="两行文案（TA对我 / 我对TA），如&#10;TA 想摸摸你的头&#10;TA 想让你摸摸 TA 的头&#10;——下面再写回应，accept~回应;回应 换行 reject~回应;回应"></textarea>'
: '<textarea id="ckq-opts-' + blockKey + '" class="ta-opts tc-input" rows="3" placeholder="每行一个选项。可写 选项~TA回应；多条回应用 ; 分隔，如 在想你~就知道。;嗯，这次信你。" hidden></textarea>') +
'</div>';
}
function renderCkMineInto(container, search) {
if (!container) return;
const d = ckLoad();
const groups = Array.isArray(d.groups) ? d.groups : [];
const mineQs = d.questions.filter(q => q && q.isPreset !== true && q.text && (search === '' || q.text.indexOf(search) >= 0));
let html = '';
html += '<div class="mg-grp-row"><button class="cc-tool" id="ckq-grp-add"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px;vertical-align:-2px;margin-right:4px"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>新建分组</button></div>';
if (!mineQs.length && !groups.length) {
html += '<div class="ta-empty" style="padding:14px">暂未添加自定义问题，可在上方批量导入或下方添加</div>';
container.innerHTML = html;
bindCkGroupOps();
return;
}
groups.forEach(g => {
const arr = mineQs.filter(q => q.grp === g.id);
html += '<div class="cal-card glass mg-block">' +
'<div class="cal-card-title mg-title"><span class="mg-name">' + esc(g.name) + '</span><span class="mg-cnt">(' + arr.length + ')</span>' +
'<span class="mg-ops"><button class="mg-op" data-ckqg="' + esc(g.id) + '" data-op="rn" title="重命名">✎</button><button class="mg-op" data-ckqg="' + esc(g.id) + '" data-op="rm" title="删除分组">✕</button></span></div>';
if (!arr.length) html += '<div class="ta-empty">这个分组还没有内容，可在下方直接添加</div>';
arr.forEach(q => { html += ckItemHtml(q, d.questions.indexOf(q)); });
html += ckAddFormHtml('g' + g.id, g.id, 'text');
html += '</div>';
});
const ungrouped = mineQs.filter(q => !q.grp);
html += '<div class="cal-card glass mg-block mg-ungrouped"><div class="cal-card-title mg-title"><span class="mg-name">未分组 · 按类型</span><span class="mg-cnt">(' + ungrouped.length + ')</span></div>';
if (!ungrouped.length) html += '<div class="ta-empty">暂无未分组内容，可在上方批量导入（文字题）或下方添加</div>';
CATS_CKQ.forEach(([k, label]) => {
const arr = ungrouped.filter(q => (q.cat || (q.type === 'single' ? 'single' : 'text')) === k && (search === '' || q.text.indexOf(search) >= 0));
if (!arr.length) return;
html += '<div class="mg-subcat">' + esc(label) + ' <span style="font-size:11px;color:var(--muted);font-weight:400">(' + arr.length + ')</span></div>';
arr.forEach(q => { html += ckItemHtml(q, d.questions.indexOf(q)); });
html += ckAddFormHtml('c' + k, '', k);
});
html += '</div>';
container.innerHTML = html;
container.querySelectorAll('input[data-idx]').forEach(cb => {
cb.addEventListener('change', () => {
const d2 = ckLoad();
const q = d2.questions[Number(cb.dataset.idx)];
if (q) q.enabled = cb.checked;
ckSave(d2);
});
});
container.querySelectorAll('.ta-del').forEach(b => {
b.addEventListener('click', () => {
const d2 = ckLoad();
const q = d2.questions[Number(b.dataset.idx)];
if (q && q.isPreset === true) { toast('系统预设问题不可删除，可关闭使用'); return; }
d2.questions.splice(Number(b.dataset.idx), 1);
ckSave(d2);
renderCkMineInto(container, search);
refreshCkCardCounts();
});
});
container.querySelectorAll('.ta-type').forEach(sel => {
const toggleOpts = () => {
const o = document.getElementById('ckq-opts-' + sel.dataset.key);
if (!o) return;
o.hidden = sel.value === 'text';
if (o.__ceBox) o.__ceBox.hidden = o.hidden;
else if (o.nextElementSibling && o.nextElementSibling.classList && o.nextElementSibling.classList.contains('ce-box')) o.nextElementSibling.hidden = o.hidden;
};
sel.addEventListener('change', toggleOpts);
toggleOpts();
});
container.querySelectorAll('.ta-add-btn').forEach(b => {
b.addEventListener('click', () => {
const key = b.dataset.key;
const inp = document.getElementById('ckq-new-' + key);
const v = inp ? inp.value.trim() : '';
if (!v) { toast('请输入问题'); return; }
const typeSel = b.parentElement.querySelector('.ta-type');
const type = typeSel ? typeSel.value : 'text';
const d2 = ckLoad();
const q = { id: 'k_' + Date.now() + '_' + Math.floor(Math.random() * 999), text: v, cat: type, enabled: true, isPreset: false };
if (type === 'single') q.type = 'single';
if (type === 'action') q.type = 'action';
if (b.dataset.grp) q.grp = b.dataset.grp;
if (type === 'single') {
const optsEl = document.getElementById('ckq-opts-' + key);
const opts = (optsEl ? optsEl.value : '').split(/\r?\n/).map(s => s.trim()).filter(Boolean).map(line => {
const i = line.indexOf('~');
if (i < 0) return { t: line, reply: '' };
const t = line.slice(0, i).trim();
const replies = line.slice(i + 1).split(';').map(s => s.trim()).filter(Boolean);
return { t: t, reply: replies.length > 1 ? replies : (replies[0] || '') };
});
if (!opts.length) { toast('单选题请填写选项，每行一个'); return; }
q.options = opts;
} else if (type === 'action') {
const optsEl = document.getElementById('ckq-opts-' + key);
const lines = (optsEl ? optsEl.value : '').split(/\r?\n/).map(s => s.trim());
q.taToMe = lines[0] || ('TA 想' + v + '你');
q.meToTa = lines[1] || ('TA 想让你' + v + ' TA');
const acc = [], rej = [];
for (let i = 2; i < lines.length; i++) {
const ln = lines[i]; if (!ln) continue;
const j = ln.indexOf('~');
if (j < 0) continue;
const tag = ln.slice(0, j).trim().toLowerCase();
const reps = ln.slice(j + 1).split(';').map(s => s.trim()).filter(Boolean);
if (tag === 'accept') reps.forEach(r => acc.push(r));
else if (tag === 'reject') reps.forEach(r => rej.push(r));
}
q.accept = acc.length ? acc : ['乖，过来。'];
q.reject = rej.length ? rej : ['下次吧。'];
}
d2.questions.push(q);
ckSave(d2);
renderCkMineInto(container, search);
refreshCkCardCounts();
toast(type === 'single' ? '已添加单选查岗问题' : (type === 'action' ? '已添加互动动作' : '已添加文字查岗问题'));
});
});
bindCkGroupOps();
}
function bindCkGroupOps() {
const grpAdd = document.getElementById('ckq-grp-add');
if (grpAdd && !grpAdd.__bound) {
grpAdd.__bound = true;
grpAdd.addEventListener('click', () => {
const d2 = ckLoad();
window.cardGroups.addFlow(d2.groups, g => {
if (!g) return;
ckSave(d2);
renderCkMineInto(document.getElementById('ckq-mine-cats'), getCkSearch());
toast('已新建分组「' + g.name + '」');
});
});
}
const wrap = document.getElementById('ckq-mine-cats');
if (!wrap) return;
wrap.querySelectorAll('.mg-op').forEach(b => {
if (b.__bound) return;
b.__bound = true;
b.addEventListener('click', () => {
const d2 = ckLoad();
const gid = b.dataset.ckqg;
const g = (d2.groups || []).find(x => x.id === gid);
if (!g) return;
if (b.dataset.op === 'rn') {
window.cardGroups.renameFlow(g, d2.groups, name => {
if (!name) return;
g.name = name;
ckSave(d2);
renderCkMineInto(wrap, '');
toast('分组已重命名');
});
} else if (b.dataset.op === 'rm') {
window.cardGroups.removeFlow(g.name, ok => {
if (!ok) return;
d2.questions.forEach(q => { if (q.grp === gid) q.grp = ''; });
d2.groups = d2.groups.filter(x => x.id !== gid);
ckSave(d2);
renderCkMineInto(wrap, '');
toast('已删除分组「' + g.name + '」');
});
}
});
});
}
let ckTab = 'sys';
let ckSearch = '';
function getCkSearch() { return ckSearch; }
function switchCkTab(tab) {
ckTab = tab;
const tabsWrap = document.getElementById('ckq-tabs');
if (tabsWrap) tabsWrap.querySelectorAll('.cc-tab').forEach(t => t.classList.toggle('sel', t.dataset.tab === tab));
const sysPanel = document.getElementById('ckq-sys-panel');
const minePanel = document.getElementById('ckq-mine-panel');
if (sysPanel) sysPanel.hidden = tab !== 'sys';
if (minePanel) minePanel.hidden = tab !== 'mine';
ckSearch = '';
const searchInput = document.getElementById('ckq-search');
if (searchInput) searchInput.value = '';
if (tab === 'sys') renderCkSysInto(document.getElementById('ckq-sys-cats'), ''); else renderCkMineInto(document.getElementById('ckq-mine-cats'), '');
}
const ckTabsWrap = document.getElementById('ckq-tabs');
if (ckTabsWrap) {
ckTabsWrap.querySelectorAll('.cc-tab').forEach(tab => {
tab.addEventListener('click', () => switchCkTab(tab.dataset.tab));
});
}
const ckSearchInput = document.getElementById('ckq-search');
if (ckSearchInput) {
ckSearchInput.addEventListener('input', () => {
ckSearch = ckSearchInput.value.trim();
if (ckTab === 'sys') renderCkSysInto(document.getElementById('ckq-sys-cats'), ckSearch);
else renderCkMineInto(document.getElementById('ckq-mine-cats'), ckSearch);
});
}
function renderCkSettings() {
const el = document.getElementById('ckq-default');
if (el) el.checked = (ckLoad().settings || {}).useDefault !== false;
}
const ckDefault = document.getElementById('ckq-default');
if (ckDefault) ckDefault.addEventListener('change', () => {
const d = ckLoad();
d.settings.useDefault = ckDefault.checked;
ckSave(d);
switchCkTab(ckTab);
toast(ckDefault.checked ? '系统预设问题已开启' : '系统预设问题已关闭（仅用你添加的问题）');
});
const batchTextEl = document.getElementById('ckq-batch');
const batchAddBtn = document.getElementById('ckq-batch-add');
if (batchTextEl && batchAddBtn) {
batchAddBtn.addEventListener('click', () => {
const lines = (batchTextEl.value || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
if (!lines.length) { toast('请先输入问题，每行一个'); return; }
const d2 = ckLoad();
lines.forEach(t => {
d2.questions.push({ id: 'k_' + Date.now() + '_' + Math.floor(Math.random() * 9999), cat: 'text', text: t, enabled: true, isPreset: false });
});
if (ckSave(d2) === false) return; // #1520：拦下＝输入框原样保留（用户才有料可「再点一次」）
batchTextEl.value = '';
renderCkMineInto(document.getElementById('ckq-mine-cats'), '');
refreshCkCardCounts();
toast('已导入 ' + lines.length + ' 个文字查岗问题');
});
}
const nowBtn = document.getElementById('ckq-now');
if (nowBtn) nowBtn.addEventListener('click', () => {
if (window.triggerCkQuestion()) toast('TA 在聊天里来查岗了');
});
if (page) {
const showPage = (tab) => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
page.hidden = false;
const tw = document.getElementById('ckq-tabs'); if (tw) tw.style.display = 'none';
switchCkTab(tab);
};
const li = document.getElementById('li-ta-checkin');
if (li) li.addEventListener('click', () => showPage('sys'));
const liMine = document.getElementById('li-ta-checkin-mine');
if (liMine) liMine.addEventListener('click', () => showPage('mine'));
const backBtn = document.getElementById('ckq-back');
if (backBtn) backBtn.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-chatcard');
if (home) home.hidden = false;
});
renderCkSettings();
}
window.refreshCkCardCounts = function () {
try {
const qs = ckLoad().questions || [];
const elSys = document.querySelector('#li-ta-checkin > .t');
if (elSys) elSys.textContent = qs.filter(q => q && q.isPreset === true).length;
const elMine = document.querySelector('#li-ta-checkin-mine > .t');
if (elMine) elMine.textContent = qs.filter(q => q && q.isPreset !== true).length;
} catch (e) {}
};
const ccPageEl = document.getElementById('page-chatcard');
if (ccPageEl) {
const mo = new MutationObserver(() => { if (!ccPageEl.hidden) window.refreshCkCardCounts(); });
mo.observe(ccPageEl, { attributes: true, attributeFilter: ['hidden'] });
}
window.refreshCkCardCounts();
window.__cardSearchFns = window.__cardSearchFns || [];
window.__cardSearchFns.push({ name: 'TA的查岗', fn: function (kw) {
const out = [];
try { (ckLoad().questions || []).forEach(function (q) { const txt = q && q.text ? q.text : ''; if (txt && txt.toLowerCase().indexOf(kw) >= 0) out.push({ t: txt, cat: q.isPreset === true ? '系统预设' : '我的添加' }); }); } catch (e) {}
return out;
} });
(function () {
if (!window.idbGet || !window.activePrefix) return;
window.idbGet(window.activePrefix() + ':' + KEY).then(function (v) {
if (v === undefined || v === null) return;
try {
const idbData = typeof v === 'string' ? JSON.parse(v) : v;
if (!idbData || typeof idbData !== 'object' || Array.isArray(idbData)) return;
if (!Array.isArray(idbData.questions) || !idbData.questions.length) return;
const local = ckLoad();
if (idbData.questions.length > (Array.isArray(local.questions) ? local.questions.length : 0)) {
ckMerge(idbData);
try { store.set(KEY, JSON.stringify(idbData)); } catch (e) {}
try { window.refreshCkCardCounts(); } catch (e) {}
}
} catch (e) {}
});
})();
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("ck-question.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("ck-question.js"); try { console.error("[JS] ck-question.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[ck-question.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/incoming-requests.js ===== */
(function () { try {
(function () {
if (!window.activeStore || !window.getContacts) return;
const ROOT = 'xy-home-v2';
const KEY = 'incoming-requests';
const EN_KEY = 'desk-checkin-en';
const CALL_EN_KEY = 'desk-call-en';
const MAX = 20;                       // 队列上限，防膨胀
const CHECK_MS = 60 * 1000;           // 轮询间隔
const chatCoolMs = 3 * 60 * 60 * 1000; // 求聊天冷却（3 小时，比查岗久）
const seenKeepMs = 24 * 60 * 60 * 1000; // seen 记录保留 24h 后清理
const POKE_MSGS = ['在干嘛呢？', '忙完了吗？', '想我了没有？', '我来看看你。'];
const SESSION_ID = 's' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
const PENDING_TTL_MS = 10 * 60 * 1000;
const BUSY_ESCAPE = 3;                // 软互斥最多让路 3 轮（3 分钟），之后照投——防别的弹窗长期占屏变成新的永不触发
const CK_BG_HOLD_MS = 3 * 60 * 1000;
function recordMissedCheckin(req) {
try {
if (window.addCareRecordFor) window.addCareRecordFor(req.cid, 'desk-checkin', req.text || '', req.ts || Date.now(), 'missed');
} catch (e) {}
}
function msgTitle(req) {
const name = cName(req.cid);
return req.kind === 'chat' ? name + ' 想找你聊天' : (req.kind === 'call' ? name + ' 来电了' : name + ' 来查岗了');
}
function deskCheckinEn() {
try {
const v = window.xyStore(ROOT).get(EN_KEY);
if (v === null || v === undefined || v === '') return true; // 默认开
return v === '1';
} catch (e) { return true; }
}
window.setDeskCheckinEn = function (en) {
try { window.xyStore(ROOT).set(EN_KEY, en ? '1' : '0'); } catch (e) {}
};
function deskCallEn() {
try {
const v = window.xyStore(ROOT).get(CALL_EN_KEY);
if (v === null || v === undefined || v === '') return false; // 默认关
return v === '1';
} catch (e) { return false; }
}
window.setDeskCallEn = function (en) {
try { window.xyStore(ROOT).set(CALL_EN_KEY, en ? '1' : '0'); } catch (e) {}
};
const DMODE_KEY = 'desk-freq-mode';
const DMODES = {
std:    { label: '原频率', prob: 2,   cool: 30 },   // 概率 2% · 冷却 30 分钟（＝旧「标准」，历史默认节奏）
quiet:  { label: '安静',   prob: 1,   cool: 180 },  // 概率 1% · 冷却 3 小时（默认）
quiet2: { label: '更安静', prob: 0.5, cool: 360 },  // 概率 0.5% · 冷却 6 小时
quiet3: { label: '最安静', prob: 0.2, cool: 720 },  // 概率 0.2% · 冷却 12 小时
freq:   { label: '频繁',   prob: 6,   cool: 15 }    // 概率 6% · 冷却 15 分钟（不再出现在档位行，仅兼容存量/脚本）
};
const DMODE_PILLS = ['std', 'quiet', 'quiet2', 'quiet3'];
function deskFreqMode() {
try {
const v = window.xyStore(ROOT).get(DMODE_KEY);
if (v === 'freq') { // #1153：存量「频繁」一次性迁到「原频率」（用户要求不再提供高频率档）
try { window.xyStore(ROOT).set(DMODE_KEY, 'std'); } catch (e) {}
return 'std';
}
if (v && DMODES[v]) return v;
} catch (e) {}
return 'quiet';
}
window.setDeskFreqMode = function (m) {
try { window.xyStore(ROOT).set(DMODE_KEY, DMODES[m] ? m : 'quiet'); } catch (e) {}
};
function deskDMode() {
try { return DMODES[deskFreqMode()]; } catch (e) {}
return DMODES.quiet;
}
const NIGHT_KEY = 'night-mode-en';
const NIGHT_FROM = 22;   // 含 22:00
const NIGHT_TO = 7;      // 不含 07:00
function nightModeEn() {
try { return window.xyStore(ROOT).get(NIGHT_KEY) === '1'; } catch (e) { return false; }
}
function isNightHours() {
try { const h = new Date().getHours(); return h >= NIGHT_FROM || h < NIGHT_TO; } catch (e) { return false; }
}
window.nightModeActive = function () { return nightModeEn() && isNightHours(); };
window.setNightModeEn = function (en) {
try { window.xyStore(ROOT).set(NIGHT_KEY, en ? '1' : '0'); } catch (e) {}
};
function addSettingToggle(conf) {
try {
if (document.getElementById(conf.id + '-row')) return;
const anchor = document.getElementById('sf-group-chat-row');
if (!anchor) return;
const row = document.createElement('div');
row.className = 'set-row';
row.id = conf.id + '-row';
const subHtml = conf.subTag
? '<span class="tag" id="' + conf.id + '-tag" role="button" tabindex="0" aria-haspopup="dialog">' + conf.subTag + '</span>'
: (conf.sub ? '<span class="sub">' + conf.sub + '</span>' : '');
row.innerHTML =
'<div class="ico">' + conf.ico + '</div>' +
'<div class="txt">' + conf.title + subHtml + '</div>' +
'<label class="toggle"><input type="checkbox" id="' + conf.id + '"><span class="tk"></span></label>';
if (conf.subTag && conf.detail && typeof window.openModal === 'function') {
const tagEl = row.querySelector('#' + conf.id + '-tag');
if (tagEl) {
const showDetail = function (e) {
if (e) { e.stopPropagation(); e.preventDefault(); }
window.openModal(conf.tagTitle || '功能说明', '', function () {}, { noInput: true, staticText: conf.detail });
};
tagEl.addEventListener('click', showDetail);
tagEl.addEventListener('keydown', function (e) {
if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showDetail(); }
});
}
}
anchor.parentNode.insertBefore(row, anchor.nextSibling);
const input = row.querySelector('input');
const sync = function () { const v = conf.get(); if (v !== input.checked) input.checked = v; };
sync();
input.addEventListener('change', function () {
if (input.checked === conf.get()) return;
conf.set(input.checked);
if (typeof window.toast === 'function') window.toast(conf.toast(input.checked));
});
document.addEventListener('contact-switched', sync);
document.addEventListener('mochi-restore-done', sync);
return row;
} catch (e) { return null; }
}
(function () {
addSettingToggle({
id: 'sf-desk-checkin',
ico: '<svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="14" r="6.5"/><path d="M10 10.8v3.2l2.2 1.3"/><rect x="16.2" y="2" width="5.8" height="8.2" rx="1.7"/></svg>',
title: '联系人跨桌面查岗',
subTag: '功能说明',
tagTitle: '联系人跨桌面查岗',
detail: '其他桌面的联系人是各自独立触发、互不影响：TA 每 60 秒「探测」一次你是否还醒着，触发频率按「跨桌面查岗频率」档位全局统一控制（原频率/安静/更安静/最安静，下方可选，含来电；没有比「原频率」更高的档）；同一联系人触发后有冷却、不重复打扰。你回复后 TA 会现场回应。浏览器在后台时收到的查岗会像来电一样等你 3 分钟（通知里写明「快回来回应」），回到应用弹同一个窗；3 分钟内没回来＝错过，这一次不会出现在 TA 桌面的聊天里，只在主页「联系人跨桌面查岗」记一行「错过未回应」。弹窗里点了「稍后」或「现在回TA」的，卡都留在 TA 桌面的聊天里可补答。关闭后其他桌面的 TA 不再来查岗、也不再找你聊天。想立刻来一次：聊天 →「更多功能 → TA的提问 → 跨桌面查岗」（不看概率与冷却；本开关关着时只提示、不触发）。',
get: deskCheckinEn,
set: window.setDeskCheckinEn,
toast: function (en) { return en ? '已开启：其他桌面的TA会来查岗、找你聊天' : '已关闭：其他桌面的TA不再来查岗打扰'; }
});
addSettingToggle({
id: 'sf-desk-call',
ico: '<svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/><rect x="16.2" y="2" width="5.8" height="8.2" rx="1.7"/></svg>',
title: '联系人跨桌面打电话',
subTag: '功能说明',
tagTitle: '联系人跨桌面打电话',
detail: '开启后，其他桌面的联系人会主动给你打语音电话（本开关默认关闭，需要用请在下方手动打开；#448）；概率与冷却由下方「跨桌面查岗频率」档位全局统一生效（原频率 2%/30min、安静 1%/3h、更安静 0.5%/6h、最安静 0.2%/12h，对所有桌面联系人同时生效），不再逐个联系人在回复设置里单独调。来电弹出后点「接听」，会先自动跳到来电联系人的桌面再响铃——这是刻意的设计：通话、聊天系统消息和主页通话记录都归属 TA 自己的桌面，方便按联系人分账，切回原桌面不会留下这条记录；若正在通话中，接听会自动挂断当前通话再转接。点「稍后」或弹窗未接，也会在 TA 的桌面留一条未接来电记录。关闭后不再有跨桌面来电。',
get: deskCallEn,
set: window.setDeskCallEn,
toast: function (en) { return en ? '已开启：其他桌面的TA会主动给你打电话' : '已关闭：其他桌面的TA不再主动来电'; }
});
addFreqModeRow();
addNightModeRow();
})();
function nightStatusText() {
if (!nightModeEn()) return '关闭 · 开启后 22:00–7:00 生效';
return isNightHours() ? '开启 · 当前生效中（22:00–7:00）' : '开启 · 当前不在夜间时段（22:00–7:00）';
}
function addNightModeRow() {
try {
if (document.getElementById('sf-night-mode-row')) return;
const anchor = document.getElementById('sf-desk-freq') || document.getElementById('sf-group-chat-row');
if (!anchor) return;
const row = document.createElement('div');
row.className = 'set-row';
row.id = 'sf-night-mode-row';
row.innerHTML =
'<div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/><path d="M17 4v3M15.5 5.5h3"/></svg></div>' +
'<div class="txt">夜间免打扰模式<span class="tag" id="sf-night-mode-tag" data-setdesc="#sf-night-mode-row" role="button" tabindex="0" aria-haspopup="dialog">功能说明</span><span class="sub" id="sf-night-mode-sub"></span></div>' +
'<label class="toggle"><input type="checkbox" id="sf-night-mode"><span class="tk"></span></label>';
anchor.parentNode.insertBefore(row, anchor.nextSibling);
const input = row.querySelector('input');
const sub = row.querySelector('#sf-night-mode-sub');
const sync = function () {
const v = nightModeEn();
if (v !== input.checked) input.checked = v;
if (sub) sub.textContent = nightStatusText();
};
sync();
input.addEventListener('change', function () {
if (input.checked === nightModeEn()) return;
window.setNightModeEn(input.checked);
sync();
if (typeof window.toast === 'function') {
window.toast(input.checked ? '夜间免打扰模式已开启：22:00–7:00 联系人不再主动打扰' : '夜间免打扰模式已关闭：恢复联系人主动消息/来电');
}
});
document.addEventListener('contact-switched', sync);
document.addEventListener('mochi-restore-done', sync);
try { setInterval(sync, 60000); } catch (e) {} // 状态文案随时段变化刷新
return row;
} catch (e) { return null; }
}
var freqDetail = '「跨桌面查岗 / 来电」的频率按全局档位统一生效（对所有桌面联系人同时生效）：' +
'\n· 原频率：概率 2%、冷却 30 分钟（＝历史默认节奏，想恢复原样选这档）；' +
'\n· 安静：概率 1%、冷却 3 小时（默认）；' +
'\n· 更安静：概率 0.5%、冷却 6 小时；' +
'\n· 最安静：概率 0.2%、冷却 12 小时。' +
'\n\n没有比「原频率」更高的档（用户要求不再提供高频率档）。选档后立即对所有桌面的联系人生效，改一次全绿。只影响「联系人跨桌面查岗 / 来电」的触发频率，不影响桌面上 TA 主动查岗（主动查岗仍按回复设置里各自的概率/冷却）。';
function syncFreqPills() {
try {
const cur = deskFreqMode();
const wrap = document.getElementById('sf-desk-freq');
if (!wrap) return;
wrap.querySelectorAll('.pill').forEach(function (b) {
const on = b.dataset.m === cur;
b.classList.toggle('on', on);
b.style.color = on ? 'var(--ink)' : '';
b.setAttribute('aria-pressed', on ? 'true' : 'false');
});
} catch (e) {}
}
function addFreqModeRow() {
try {
if (document.getElementById('sf-desk-freq')) return;
const anchor = document.getElementById('sf-desk-call-row') ||
document.getElementById('sf-desk-checkin-row') ||
document.getElementById('sf-group-chat-row');
if (!anchor) return;
const row = document.createElement('div');
row.className = 'set-row';
row.id = 'sf-desk-freq';
row.style.cssText = 'flex-direction:column;align-items:stretch;gap:10px;';
row.innerHTML =
'<div class="freq-head" style="display:flex;align-items:center;gap:12px;min-width:0;">' +
'<div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></div>' +
'<div class="txt">跨桌面查岗频率<span class="tag" id="sf-desk-freq-tag" role="button" tabindex="0" aria-haspopup="dialog">功能说明</span></div>' +
'</div>' +
'<div class="freq-pills" style="display:flex;gap:8px;flex-wrap:nowrap;padding-left:34px;"></div>';
const wrap = row.querySelector('.freq-pills');
DMODE_PILLS.forEach(function (m) {
const b = document.createElement('button');
b.type = 'button';
b.className = 'pill';
b.dataset.m = m;
b.setAttribute('aria-pressed', 'false');
b.style.cssText = 'flex:1;padding:8px 0;text-align:center;min-width:0;';
b.textContent = DMODES[m].label;
b.addEventListener('click', function () {
window.setDeskFreqMode(m);
syncFreqPills();
try { if (typeof window.openModal === 'function') window.openModal('跨桌面查岗频率', '', function () {}, { noInput: true, staticText: '已切换为「' + DMODES[m].label + '」频率：概率 ' + DMODES[m].prob + '%、冷却 ' + (DMODES[m].cool < 60 ? DMODES[m].cool + ' 分钟' : (DMODES[m].cool / 60) + ' 小时') + '。已对所有桌面联系人生效。' }); } catch (e) {}
});
wrap.appendChild(b);
});
anchor.parentNode.insertBefore(row, anchor.nextSibling);
try {
const setGroup = row.parentNode;
['sf-desk-checkin-row', 'sf-desk-call-row', 'sf-desk-freq'].forEach(function (id) {
const el = setGroup.querySelector('#' + id);
if (el) setGroup.appendChild(el);
});
} catch (e) {}
const tagEl = row.querySelector('#sf-desk-freq-tag');
if (tagEl && typeof window.openModal === 'function') {
const showDetail = function (e) {
if (e) { e.stopPropagation(); e.preventDefault(); }
window.openModal('跨桌面查岗频率', '', function () {}, { noInput: true, staticText: freqDetail });
};
tagEl.addEventListener('click', showDetail);
tagEl.addEventListener('keydown', function (e) {
if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); showDetail(); }
});
}
syncFreqPills();
document.addEventListener('contact-switched', syncFreqPills);
document.addEventListener('mochi-restore-done', syncFreqPills);
} catch (e) {}
}
function rootGet(k) { try { return window.xyStore(ROOT).get(k); } catch (e) { return null; } }
function rootSet(k, v) { try { window.xyStore(ROOT).set(k, v); } catch (e) {} }
var qAuth = 'pending';
var qHold = null;
var qAuthTries = 0;
var Q_AUTH_BACKOFF = [1500, 4000, 9000, 16000];
function qIdOf(x) { return String((x && x.cid) || '') + '|' + String((x && x.kind) || '') + '|' + String((x && x.sid) || ''); }
function qUnion(lib, mine) {
const byId = Object.create(null), order = [];
[].concat(lib || [], mine || []).forEach(function (x) {
if (!x || typeof x !== 'object') return;
const k = qIdOf(x);
const prev = byId[k];
if (!prev) { byId[k] = x; order.push(k); return; }
if (((x && x.ts) || 0) > ((prev && prev.ts) || 0)) byId[k] = x;
});
return order.map(function (k) { return byId[k]; })
.sort(function (a, b) { return ((a && a.ts) || 0) - ((b && b.ts) || 0); });
}
function qDrain() {
if (qAuth === 'pending') return;
const hold = qHold;
qHold = null;
if (!hold || !hold.length) return;
let cur = [];
try { cur = JSON.parse(rootGet(KEY) || '[]'); } catch (e) { cur = []; }
rootSet(KEY, JSON.stringify(qUnion(Array.isArray(cur) ? cur : [], hold).slice(-MAX)));
}
function qAuthRetry() {
if (qAuthTries >= Q_AUTH_BACKOFF.length) { qAuth = 'ok'; qDrain(); return; } // 有界耗尽＝退回旧语义
setTimeout(qAskAuth, Q_AUTH_BACKOFF[qAuthTries++]);
}
function qAskAuth() {
if (qAuth !== 'pending') { qDrain(); return; }
if (!window.idbGet) { qAuth = 'ok'; qDrain(); return; } // 无库可用＝LS 是唯一存储，旧行为
const info = {};
try {
Promise.resolve(window.idbGet(ROOT + ':' + KEY, info)).then(function (v) {
if (info.ambiguous) { qAuthRetry(); return; }
qAuth = (v === undefined || v === null) ? 'absent' : 'ok';
if (qAuth === 'ok') {
let lib = [];
try { lib = typeof v === 'string' ? JSON.parse(v) : (Array.isArray(v) ? v : []); } catch (e) { lib = []; }
if (Array.isArray(lib) && lib.length) {
let cur = [];
try { cur = JSON.parse(rootGet(KEY) || '[]'); } catch (e2) { cur = []; }
const merged = qUnion(lib, Array.isArray(cur) ? cur : []).slice(-MAX);
if (JSON.stringify(merged) !== JSON.stringify(cur)) rootSet(KEY, JSON.stringify(merged));
}
}
qDrain();
}, function () { qAuthRetry(); });
} catch (e) { qAuthRetry(); }
}
var ticks = 0;                         // 本会话轮询次数（诊断：定时器活着吗）
var busyTicks = 0;                     // 连续让路轮数（软互斥逃逸计数）
var releaseLog = [];                   // 最近释放事件（环形 3 条，供诊断回看）
var liveModals = {};                   // 本会话已投出的前台弹窗：cid -> 当时的弹窗标题
function noteRelease(msg) {
releaseLog.push(msg + '@' + new Date().toLocaleTimeString('zh-CN', { hour12: false }));
if (releaseLog.length > 3) releaseLog.shift();
}
function hardLocked() {
const el = document.getElementById('applock-mask');
return !!(el && !el.hidden);
}
function layerBusy() {
return ['modal-mask', 'tc-mask', 'qa-mask', 'call-mask'].some(function (id) {
const el = document.getElementById(id);
return el && !el.hidden;
});
}
function typingBusy() {
const ae = document.activeElement;
if (!ae || ae === document.body) return false;
const ci = document.getElementById('chat-input');
if (ci && ae === ci) return true;
return ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.isContentEditable === true;
}
function reconcileLiveModals() {
const mask = document.getElementById('modal-mask');
const titleEl = document.getElementById('modal-title');
Object.keys(liveModals).forEach(function (cid) {
const ours = !!(mask && !mask.hidden && titleEl && titleEl.textContent === liveModals[cid]);
if (ours) return;
delete liveModals[cid];
var wasCall = queue().some(function (x) { return x.cid === cid && x.status === 'pending' && x.kind === 'call'; });
var wasCk = queue().filter(function (x) { return x.cid === cid && x.status === 'pending' && x.kind === 'checkin'; }).pop() || null;
if (setStatus(cid, 'seen')) {
noteRelease('弹窗消失未应答，释放 ' + cName(cid));
if (wasCall && window.callRecordMissed) window.callRecordMissed(cid, cName(cid));
if (wasCk) recordMissedCheckin(wasCk);
}
});
}
function queue() {
let q = [];
try { const v = rootGet(KEY); if (v) { const a = JSON.parse(v); if (Array.isArray(a)) q = a; } } catch (e) {}
if (qAuth === 'pending' && qHold && qHold.length) q = qUnion(q, qHold);
const now = Date.now();
let healed = 0;
q.forEach(function (x) {
if (x.status === 'pending' && x.sid !== SESSION_ID && now - (x.ts || 0) > PENDING_TTL_MS) {
const arrivedAt = x.ts || now; // #1435：记录里的时间用「TA 发起那一刻」，不是自愈那一刻
x.status = 'seen'; x.ts = now; healed++;
if (x.kind === 'call' && window.callRecordMissed) { try { window.callRecordMissed(x.cid, cName(x.cid)); } catch (e) {} }
if (x.kind === 'checkin') recordMissedCheckin({ cid: x.cid, text: x.text, ts: arrivedAt });
}
});
const filtered = q.filter(x => x.status !== 'seen' || now - (x.ts || 0) < seenKeepMs);
if (healed || filtered.length !== q.length) { saveQ(filtered); q = filtered; } // #1478：与投递路径同一道闸，别从这条支路整包盖回去
if (healed) noteRelease('跨会话孤儿 pending 释放 ' + healed + ' 条');
return q;
}
function saveQ(q) {
if (qAuth === 'pending') { try { qHold = (q || []).slice(); } catch (e) {} return; }
rootSet(KEY, JSON.stringify((q || []).slice(-MAX)));
}
function cName(cid) {
try {
const c = (window.getContacts() || []).find(x => x.id === cid);
if (c && c.name) return c.name;
} catch (e) {}
return cid === 'default' ? 'TA' : 'TA';
}
function cAvatar(cid) {
try {
const s = (cid && window.storeFor) ? window.storeFor(cid) : window.activeStore;
let a = s.get('cs-avatar-partner') || s.get('feed-ta-avatar') || s.get('avatar-partner') || '';
if (!a && cid === 'default' && window.xyStore) {
a = window.xyStore('xy-home-v2').get('feed-ta-avatar') || '';
}
return (a && (a.indexOf('data:') === 0 || /^https?:\/\//i.test(a))) ? a : '';
} catch (e) { return ''; }
}
function ckFlat(t) {
const s = String(t || '');
let out = '';
for (let i = 0; i < s.length; i++) { if (s.charCodeAt(i) > 32) out += s.charAt(i); }
return out;
}
function deskQSeenRecently(cid, text) {
if (!text) return false;
try {
try {
const cv = window.storeFor ? window.storeFor(cid).get('records-care') : null;
if (cv) {
const rec = JSON.parse(cv);
const cut = Date.now() - 60 * 60000;
const nk = ckFlat(text);
if (Array.isArray(rec) && nk.length > 1) {
for (let i = 0; i < rec.length; i++) {
const r0 = rec[i];
if (!r0 || r0.kind !== 'desk-checkin') continue;
if (r0.ts && r0.ts < cut) break;
if (ckFlat(r0.text) === nk) return true;
}
}
}
} catch (e0) {}
let raw = null;
try { raw = localStorage.getItem('xy-home-v2:' + cid + ':chat-msgs'); } catch (e1) { raw = null; }
if (!raw) return false;
const arr = JSON.parse(raw);
if (!Array.isArray(arr)) return false;
const cutoff = Date.now() - 60 * 60000; // 1 小时窗口（超出则视为新的正常查岗）
const norm = String(text || '').replace(/\[[^\]]*\]/g, '').replace(/\s+/g, '');
if (norm.length < 2) return false;
for (let i = arr.length - 1, n = 0; i >= 0 && n < 150; i--, n++) {
const m = arr[i];
if (!m) continue;
const mts = m.ts || 0;
if (mts && mts < cutoff) break;
let t = String(m.text || '');
if (t.indexOf('|||') >= 0) t = t.split('|||')[0];
t = t.replace(/\|[^|]*$/, '').replace(/<[^>]*>/g, '').replace(/\[[^\]]*\]/g, '').replace(/\s+/g, '');
if (!t) continue;
if (t.length >= 6 && norm.length >= 6 && (t.indexOf(norm) >= 0 || norm.indexOf(t) >= 0)) return true;
if (norm === t) return true;
}
} catch (e) {}
return false;
}
function cfgFor(cid) {
try {
if (window.replyCfgFor) return window.replyCfgFor(cid);
} catch (e) {}
return {};
}
function num(c, k, def) { const v = c && c[k]; if (typeof v === 'number' && v >= 0) return v; return def; }
function lastKey(cid, kind) { return 'incoming-last:' + kind + ':' + cid; }
function lastAt(cid, kind) { try { const v = rootGet(lastKey(cid, kind)); return parseInt(v, 10) || 0; } catch (e) { return 0; } }
function markLast(cid, kind) { try { rootSet(lastKey(cid, kind), String(Date.now())); } catch (e) {} }
function hasPending(cid) { return queue().some(x => x.cid === cid && x.status === 'pending'); }
function setStatus(cid, status) {
const q = queue();
let hit = false;
q.forEach(x => { if (x.cid === cid && x.status === 'pending') { x.status = status; x.ts = Date.now(); hit = true; } });
if (hit) saveQ(q);
return hit;
}
function deliver(req, force) {
const q = queue();
if (q.some(x => x.cid === req.cid && x.status === 'pending')) return false; // 未处理不重复
if (req.kind === 'call' && window.callInProgress && window.callInProgress()) return false;
if (!document.hidden && (hardLocked() || typingBusy())) return false;
if (!force && !document.hidden && layerBusy()) return false;
req.sid = SESSION_ID;   // v3.26.x #264：弹窗只活在本页面会话，标记归属才能识别跨会话孤儿
if (document.hidden && req.kind === 'checkin') req.bgHold = 1;
q.push(req);
saveQ(q);
markLast(req.cid, req.kind);
const name = cName(req.cid);
const title = msgTitle(req);
if (document.hidden) {
try {
const av = cAvatar(req.cid);
if (req.kind === 'call') {
if (window.callHoldIncoming) window.callHoldIncoming(name, req.cid, av);
else if (window.bgNotifyCheck) window.bgNotifyCheck(title, Date.now(), { name: name + '来电', av: av, avFixed: true, force: true, kind: 'call', cid: req.cid });
} else if (req.kind === 'checkin') {
if (!deskQSeenRecently(req.cid, req.text)) {
if (window.bgNotifyCheck) window.bgNotifyCheck(title + '：' + (req.text || '') + '，快回来回应，TA 会等你几分钟', Date.now(), { name: name + '查岗', av: av, avFixed: true, kind: 'checkin', cid: req.cid });
return true;
}
} else { // chat 求聊天
if (window.chatAppendDeskTextTo) window.chatAppendDeskTextTo(req.cid, req.text || '想你了，来聊聊天吧。');
if (window.bgNotifyCheck) window.bgNotifyCheck(title + '：来陪我聊聊天吧', Date.now(), { name: name + '来聊天', av: av, avFixed: true, kind: 'chatreq', cid: req.cid });
}
} catch (e) {}
setStatus(req.cid, 'seen');
return true;
}
if (!window.openModal) return true;
showPopup(req);
return true;
}
function showPopup(req) {
if (!window.openModal) return false;
const title = msgTitle(req);
const okText = req.kind === 'chat' ? '同意' : (req.kind === 'call' ? '接听' : '现在回TA');
const staticText = req.kind === 'call'
? '想听听你的声音，接一下好吗？'
: (req.kind === 'chat' ? '想和你聊聊天，忙完记得过来。' : '想看看你在做什么，来陪陪我呀。') + '\n' + (req.text || '');
let modalCtl = null;
modalCtl = window.openModal(title, '', function (v) {
if (v === null || v === undefined) {
try { if (modalCtl && modalCtl.stay) modalCtl.stay(); } catch (e) {}
try { if (typeof window.toast === 'function') window.toast('请先选择「' + okText + '」或「稍后」'); } catch (e) {}
return;
}
delete liveModals[req.cid]; // 已应答（无论选哪边）→ 不再需要对账
if (v === 'later') {
if (req.kind === 'checkin' && !deskQSeenRecently(req.cid, req.text)) {
try { if (window.chatAppendDeskCkTo) window.chatAppendDeskCkTo(req.cid, req.q); } catch (e) {}
try { if (window.addCareRecordFor) window.addCareRecordFor(req.cid, 'desk-checkin', req.text, Date.now(), 'later'); } catch (e) {}
}
if (req.kind === 'call' && window.callRecordMissed) window.callRecordMissed(req.cid, cName(req.cid));
setStatus(req.cid, 'seen');
return;
}
goReply(req);
}, {
noInput: true,
lock: true,
staticText: staticText,
pills: [{ label: '稍后', value: 'later' }, { label: okText, value: 'reply' }],
pill: req.kind === 'call' ? undefined : 'reply'
});
try { if (modalCtl && modalCtl.okText) modalCtl.okText('确认'); } catch (e) {}
liveModals[req.cid] = title; // v3.26.x #264：登记活弹窗，弹窗被顶掉/关闭时对账释放 pending
return true;
}
function resumeHeldCheckins() {
try {
const held = queue().filter(function (x) { return x && x.kind === 'checkin' && x.status === 'pending' && x.bgHold; });
if (!held.length) return;
const now = Date.now();
held.forEach(function (x) {
if (liveModals[x.cid]) return;
if (now - (x.ts || 0) > CK_BG_HOLD_MS) {
if (setStatus(x.cid, 'seen')) {
recordMissedCheckin(x);
noteRelease('后台挂起超时未回，记为错过 ' + cName(x.cid));
}
return;
}
if (document.hidden || hardLocked() || typingBusy() || layerBusy()) return; // 还没轮得到它
try {
const q2 = queue();
let hit = false;
q2.forEach(function (y) { if (y && y.cid === x.cid && y.kind === 'checkin' && y.status === 'pending') { y.bgHold = 0; hit = true; } });
if (hit) saveQ(q2);
} catch (e) {}
x.bgHold = 0;
if (showPopup(x)) noteRelease('回前台重投挂起的查岗 ' + cName(x.cid));
});
} catch (e) {}
}
function goReply(req) {
const cid = req.cid;
try {
if (window.setActiveContact && cid !== (window.__activeCid || 'default')) window.setActiveContact(cid);
} catch (e) {}
setStatus(cid, 'accepted');
if (req.kind === 'call') {
try { if (window.getCallState && window.getCallState() && window.hangupCall) window.hangupCall(); } catch (e) {}
setTimeout(function () { fire(req); }, 300);
return;
}
try {
if (window.enterChat) window.enterChat();
} catch (e) {}
const once = { done: false };
const tries = { n: 0 };
const poll = function () {
tries.n++;
const ready = !!(window.__chatDbReady && window.__chatDbReady());
if (ready || tries.n > 120) {
if (once.done) return;
once.done = true;
fire(req);
return;
}
setTimeout(poll, 250);
};
setTimeout(poll, 300);
}
function ensureTaName(cid) {
try {
const s = (cid && window.storeFor) ? window.storeFor(cid) : null;
if (!s) return;
const cur = s.get('lbl-partner');
if (cur) return;
const c = (window.getContacts() || []).find(x => x.id === cid);
if (c && c.name) s.set('lbl-partner', c.name);
} catch (e) {}
}
function fire(req) {
try {
if (req.kind === 'call') {
ensureTaName(req.cid);
if (window.triggerIncomingCall) window.triggerIncomingCall();
return;
}
if (req.kind === 'checkin') {
ensureTaName(req.cid);
if (window.addCareRecordFor) {
try { window.addCareRecordFor(req.cid, 'desk-checkin', req.text, Date.now(), 'replied'); } catch (e) {}
}
let q = (req.q && req.q.text) ? req.q : (window.ckQuestionPickFor ? window.ckQuestionPickFor(req.cid) : null);
if (!q || !q.text) q = window.ckQuestionPickFor ? window.ckQuestionPickFor(req.cid) : null;
if (q && q.text) {
if (window.ckQuestionFire) window.ckQuestionFire(q, cfgFor(req.cid));
else if (window.triggerCkQuestion) window.triggerCkQuestion();
return;
}
}
const text = req.kind === 'chat'
? (req.text || '想你了，来聊聊天吧。')
: '我来找你了。';
if (window.chatAddIn) {
window.chatAddIn(text, { initiative: true });
if (window.showTyping) { try { window.showTyping(); } catch (e) {} }
}
} catch (e) {}
}
function maybeIncoming() {
try {
try { if (window.__mochiPhase) window.__mochiPhase('xd-poll'); } catch (e0) {}
ticks++;
reconcileLiveModals();
resumeHeldCheckins();
if (window.nightModeActive && window.nightModeActive()) return;
if (hardLocked()) return;
var escape = false; // 本轮一次性额度：只授权顶掉一次屏幕，投成功即收回
if (typingBusy()) return;
if (layerBusy()) {
busyTicks++;
if (busyTicks <= BUSY_ESCAPE) return;
busyTicks = 0; escape = true; // 照投后重新计票，避免长期占屏时每一轮都去顶它
} else busyTicks = 0;
const cur = window.__activeCid || 'default';
const list = window.getContacts() || [];
if (list.length < 2) return; // 只有当前桌面：无需跨桌面打扰
list.forEach(function (c) {
const cid = c.id;
if (cid === cur) return; // 激活桌面不跨桌面打扰（由原 tryAutoSend 正常触发）
if (hasPending(cid)) return; // 已有未处理申请，不重复
const cfg = cfgFor(cid);
if (deskCallEn() && !(window.callInProgress && window.callInProgress())) {
const dm = deskDMode();
const callCool = dm.cool;
const callProb = dm.prob;
if (Date.now() - lastAt(cid, 'call') >= callCool * 60000 && Math.random() * 100 < callProb) {
if (deliver({ cid: cid, kind: 'call', text: '', ts: Date.now(), status: 'pending' }, escape)) escape = false;
return;
}
}
if (deskCheckinEn() && num(cfg, 'ckq-en', 0) === 1) {
const dm = deskDMode();
const cool = dm.cool;
const prob = dm.prob;
if (Date.now() - lastAt(cid, 'checkin') >= cool * 60000 && Math.random() * 100 < prob) {
const q = window.ckQuestionPickFor ? window.ckQuestionPickFor(cid) : null;
if (q && q.text) {
const showText = q.type === 'action' ? (q.taToMe || q.text) : q.text;
if (deliver({ cid: cid, kind: 'checkin', text: showText, q: q, ts: Date.now(), status: 'pending' }, escape)) escape = false;
return;
}
}
}
if (deskCheckinEn() && num(cfg, 'as-en', 0) === 1) {
const prob = num(cfg, 'as-prob', 30);
if (Date.now() - lastAt(cid, 'chat') >= chatCoolMs && Math.random() * 100 < prob) {
if (deliver({ cid: cid, kind: 'chat', text: '想和你聊聊天，你有空吗？', ts: Date.now(), status: 'pending' }, escape)) escape = false;
}
}
});
} catch (e) {}
}
window.triggerIncomingCheckin = function (cid) {
if (!deskCheckinEn()) { try { if (window.toast) window.toast('联系人跨桌面查岗已关闭（可在设置里开启）'); } catch (e) {} return false; }
const q = window.ckQuestionPickFor ? window.ckQuestionPickFor(cid || 'default') : null;
if (!q || !q.text) return false;
return deliver({ cid: cid || 'default', kind: 'checkin', text: q.text, q: q, ts: Date.now(), status: 'pending' }, true);
};
window.triggerIncomingCheckinNow = function () {
try {
const _toast = function (t) { try { if (typeof window.toast === 'function') window.toast(t); } catch (e) {} };
if (!deskCheckinEn()) { _toast('联系人跨桌面查岗已关闭，可在 设置 里开启'); return false; }
const cur = window.__activeCid || 'default';
const others = (window.getContacts() || []).filter(function (c) { return c && c.id !== cur; });
if (!others.length) { _toast('只有当前桌面，没有其他桌面的联系人'); return false; }
const pool = others.filter(function (c) { return num(cfgFor(c.id), 'ckq-en', 1) === 1 && !hasPending(c.id); });
if (!pool.length) { _toast('其他桌面的联系人都关了「TA 主动查岗」，可在 回复设置 → 查岗 里开启'); return false; }
const who = pool[Math.floor(Math.random() * pool.length)];
const fired = window.triggerIncomingCheckin(who.id);
if (!fired) _toast('这个桌面的查岗题库是空的，可在 字卡库 →「TA的查岗」里添加或开启');
return fired;
} catch (e) { return false; }
};
window.triggerIncomingCallReq = function (cid) {
if (!deskCallEn()) { try { if (window.toast) window.toast('联系人跨桌面打电话已关闭（可在设置里开启）'); } catch (e) {} return false; }
return deliver({ cid: cid || 'default', kind: 'call', text: '', ts: Date.now(), status: 'pending' }, true);
};
window.__mochiIncomingProbe = function () {
try {
const dm = deskDMode();
const cur = window.__activeCid || 'default';
const now = Date.now();
const q = queue();
const next = (window.getContacts() || []).filter(c => c.id !== cur).slice(0, 6).map(function (c) {
const wCall = dm.cool * 60000 - (now - lastAt(c.id, 'call'));
const wCk = dm.cool * 60000 - (now - lastAt(c.id, 'checkin'));
return c.name + ' 来电' + (wCall > 0 ? Math.ceil(wCall / 60000) + 'min' : '可掷') +
'·查岗' + (wCk > 0 ? Math.ceil(wCk / 60000) + 'min' : '可掷');
});
return {
ticks: ticks,
mode: deskFreqMode(), prob: dm.prob, cool: dm.cool,
pending: q.filter(function (x) { return x.status === 'pending'; }).length,
holding: q.filter(function (x) { return x.status === 'pending' && x.bgHold && x.kind === 'checkin'; }).length,
holdLeftMs: (function () {
var old = q.filter(function (x) { return x.status === 'pending' && x.bgHold && x.kind === 'checkin'; })
.reduce(function (m, x) { return Math.min(m, (x.ts || 0) + CK_BG_HOLD_MS); }, Infinity);
return old === Infinity ? 0 : Math.max(0, old - now);
})(),
auth: qAuth, // #1478：这一键的库回没回话（pending＝还在等，整包写回已被闸住；诊断与尺子共用）
qids: q.map(function (x) { return x.cid + ':' + x.status; }), // #1478：闸门关着时落盘会晚一拍，这是「页面这一本账」的唯一可读出口（诊断与尺子共用）
live: Object.keys(liveModals).length,
gate: hardLocked() ? '锁屏中' : (typingBusy() ? '输入中暂停' : (layerBusy() ? ('浮层占用让路' + busyTicks + '/' + BUSY_ESCAPE) : '空闲')),
hidden: !!document.hidden,
next: next,
releases: releaseLog.slice(-2)
};
} catch (e) { return null; }
};
window.__mochiDeskQSeenProbe = function (cid, text) { try { return deskQSeenRecently(cid, text); } catch (e) { return false; } };
var started = false;
function startIncomingTick() {
if (started) return;
started = true;
maybeIncoming();
setInterval(maybeIncoming, CHECK_MS);
}
setTimeout(startIncomingTick, 12000);
try {
const qBoot = function () { try { qAskAuth(); } catch (e0) {} try { startIncomingTick(); } catch (e1) {} };
if (window.mochiOnDataReady) window.mochiOnDataReady(qBoot);
else document.addEventListener('mochi-restore-done', qBoot);
} catch (e2) {}
setTimeout(qAskAuth, 2500);
document.addEventListener('visibilitychange', function () {
if (document.hidden || !started) return;
reconcileLiveModals();
resumeHeldCheckins();
setTimeout(maybeIncoming, 3000);
});
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("incoming-requests.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("incoming-requests.js"); try { console.error("[JS] incoming-requests.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[incoming-requests.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/ta-invite.js ===== */
(function () { try {
(function () {
const store = window.activeStore();
const KEY = 'ta-invite';
const DEFAULT_QUESTIONS = [
{ id: 'iv_r1', cat: 'rps', kind: 'rps', text: '想和你猜拳，来一局？', enabled: true },
{ id: 'iv_r2', cat: 'rps', kind: 'rps', text: '来猜拳呀，输的人答应一件事！', enabled: true },
{ id: 'iv_r3', cat: 'rps', kind: 'rps', text: '手痒了，陪我猜拳好不好？', enabled: true },
{ id: 'iv_r4', cat: 'rps', kind: 'rps', text: '三局两胜的猜拳，敢不敢？', enabled: true },
{ id: 'iv_p1', cat: 'pong', kind: 'pong', text: '想和你玩一局 Pong，来吗？', enabled: true },
{ id: 'iv_p2', cat: 'pong', kind: 'pong', text: '敢不敢来一局 Pong？我可是很强的', enabled: true },
{ id: 'iv_p3', cat: 'pong', kind: 'pong', text: 'Pong 桌子摆好了，就等你了', enabled: true },
{ id: 'iv_s1', cat: 'snake', kind: 'snake', text: '想和你玩双人贪吃蛇，来吗？', enabled: true },
{ id: 'iv_s2', cat: 'snake', kind: 'snake', text: '来盘贪吃蛇？看谁吃得多！', enabled: true },
{ id: 'iv_s3', cat: 'snake', kind: 'snake', text: '双人贪吃蛇开一局？这次我不撞你', enabled: true },
{ id: 'iv_c1', cat: 'cuddle', kind: 'cuddle', text: '想贴贴了，你可以过来一点吗？', enabled: true },
{ id: 'iv_c2', cat: 'cuddle', kind: 'cuddle', text: '抱一下再忙别的嘛，就一下下', enabled: true },
{ id: 'iv_c3', cat: 'cuddle', kind: 'cuddle', text: '手伸过来，我想牵一会儿', enabled: true },
{ id: 'iv_c4', cat: 'cuddle', kind: 'cuddle', text: '靠着你坐一会儿吧，什么都不做的那种', enabled: true },
{ id: 'iv_c5', cat: 'cuddle', kind: 'cuddle', text: '想把脑袋搁在你肩上，借我五分钟', enabled: true },
{ id: 'iv_c6', cat: 'cuddle', kind: 'cuddle', text: '刚才好像碰到你的手了？再来一次，这次牵住不放', enabled: true },
{ id: 'iv_c7', cat: 'cuddle', kind: 'cuddle', text: '隔着世界也想贴贴你，感觉到了就不要躲', enabled: true },
{ id: 'iv_c8', cat: 'cuddle', kind: 'cuddle', text: '今天很想你，想到想蹭蹭你', enabled: true },
{ id: 'iv_c9', cat: 'cuddle', kind: 'cuddle', text: '晚上早点休息，我来抱着你睡', enabled: true },
{ id: 'iv_c10', cat: 'cuddle', kind: 'cuddle', text: '心情很好，这种时候最适合亲亲了', enabled: true }
];
const CATS_TI = [['rps', '猜拳邀请'], ['pong', 'Pong 邀请'], ['snake', '贪吃蛇邀请'], ['cuddle', '贴贴邀请']];
const KIND_OF = {};
CATS_TI.forEach(([k]) => { KIND_OF[k] = k; });
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function toast(t) { if (typeof window.toast === 'function') window.toast(t); }
function kindLabel(kind) {
const hit = CATS_TI.filter(function (c) { return c[0] === kind; })[0];
return hit ? hit[1] : '邀请';
}
function tiMerge(d) {
const ids = {};
(d.questions || []).forEach(q => { if (q && q.id) ids[q.id] = true; });
const merged = Array.isArray(d.mergedIds) ? d.mergedIds.slice() : [];
const mergedSet = {};
merged.forEach(id => { if (id) mergedSet[id] = true; });
let changed = false;
DEFAULT_QUESTIONS.forEach(q => {
if (!mergedSet[q.id] && !ids[q.id]) {
const nq = Object.assign({}, q);
nq.isPreset = true;
d.questions.push(nq);
changed = true;
}
});
DEFAULT_QUESTIONS.forEach(q => {
if (!mergedSet[q.id]) { merged.push(q.id); mergedSet[q.id] = true; changed = true; }
});
DEFAULT_QUESTIONS.forEach(q => {
if (ids[q.id] && d.questions.some(x => x && x.id === q.id && x.isPreset !== true)) {
d.questions.forEach(x => { if (x && x.id === q.id) x.isPreset = true; });
changed = true;
}
});
if (changed) d.mergedIds = merged;
return changed;
}
function ckAutoHold(k) { try { return !!(window.xyBigWriteHold && window.xyBigWriteHold(store, k)); } catch (e) { return false; } }
function tiLoad() {
let d = null;
try { d = JSON.parse(store.get(KEY) || 'null'); } catch (e) { d = null; }
if (!d) { try { if (store.awaitingBigKey && store.awaitingBigKey(KEY)) store.requestBigKey(KEY); } catch (e0) {} }
if (!d || typeof d !== 'object' || Array.isArray(d)) d = {};
if (!d.settings || typeof d.settings !== 'object') d.settings = {};
if (d.settings.useDefault === undefined) d.settings.useDefault = true;
if (!Array.isArray(d.questions) || !d.questions.length) {
const isNew = !store.get(KEY);
d.questions = DEFAULT_QUESTIONS.map(q => {
const nq = Object.assign({}, q);
nq.isPreset = true;
return nq;
});
d.mergedIds = DEFAULT_QUESTIONS.map(q => q.id);
if (!isNew && !ckAutoHold(KEY)) { try { store.set(KEY, JSON.stringify(d)); } catch (e) {} }
} else {
if (tiMerge(d) && !ckAutoHold(KEY)) { try { store.set(KEY, JSON.stringify(d)); } catch (e) {} }
}
if (!Array.isArray(d.groups)) d.groups = [];
return d;
}
function tiSave(d) {
if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, KEY, '邀请字卡库')) return false;
try { store.set(KEY, JSON.stringify(d)); } catch (e) {}
return true;
}
function pickFrom(pool, lastId) {
if (!pool || !pool.length) return null;
let list = pool;
if (pool.length > 1 && lastId) {
const filtered = pool.filter(q => String(q.id || '') !== String(lastId));
if (filtered.length) list = filtered;
}
return list[Math.floor(Math.random() * list.length)];
}
function lastId() { try { return String(store.get('ti-last-id') || ''); } catch (e) { return ''; } }
function markLast(q) { try { if (q && q.id) store.set('ti-last-id', String(q.id)); } catch (e) {} }
function drawFrom(pool) { const q = pickFrom(pool, lastId()); if (q) markLast(q); return q; }
function enabledPool(d, kinds) {
const useDefault = (d.settings || {}).useDefault !== false;
const pgOff = function (q) { return !!(q.isPreset === true && q.kind && window.presetGroup && window.presetGroup.isOff('ta-invite', q.kind)); };
return d.questions.filter(q => q && q.enabled !== false && q.text && kinds.indexOf(q.kind) >= 0 && (useDefault || q.isPreset !== true) && !pgOff(q));
}
function gn(c, k, def) { try { const v = c ? c[k] : undefined; return (typeof v === 'number' && !isNaN(v)) ? v : def; } catch (e) { return def; } }
function hit(p) {
const eff = window.dcpEff ? window.dcpEff(p) : p;
return Math.random() * 100 < (window.icProb ? window.icProb(eff) : eff);
}
window.taInviteDraw = function (c) {
try {
const d = tiLoad();
if (gn(c, 'ai-rps-en', 1) === 1 && hit(gn(c, 'ai-rps-prob', 8))) {
const q = drawFrom(enabledPool(d, ['rps']));
if (q) return q;
}
if (gn(c, 'ai-game-en', 1) === 1 && hit(gn(c, 'ai-game-prob', 5))) {
const q = drawFrom(enabledPool(d, ['pong', 'snake']));
if (q) return q;
}
if (gn(c, 'ai-cuddle-en', 1) === 1 && hit(gn(c, 'ai-cuddle-prob', 5))) {
const q = drawFrom(enabledPool(d, ['cuddle']));
if (q) return q;
}
return null;
} catch (e) { return null; }
};
window.taInvitePickAny = function () {
try {
const d = tiLoad();
return drawFrom(enabledPool(d, ['rps', 'pong', 'snake', 'cuddle']));
} catch (e) { return null; }
};
window.taInvitePickKind = function (kind) {
try {
const d = tiLoad();
return drawFrom(enabledPool(d, [kind]));
} catch (e) { return null; }
};
window.__tiBankInfo = function () {
try {
const d = tiLoad();
const useDefault = (d.settings || {}).useDefault !== false;
return {
total: d.questions.length,
preset: d.questions.filter(q => q && q.isPreset === true).length,
mine: d.questions.filter(q => q && q.isPreset !== true).length,
enabledPool: d.questions.filter(q => q && q.enabled !== false && q.text && (useDefault || q.isPreset !== true)).length,
useDefault: useDefault,
groups: (d.groups || []).length
};
} catch (e) { return null; }
};
let tiSysCat = null;
function renderTiSysInto(container, search) {
if (!container) return;
const d = tiLoad();
const useDefault = (d.settings || {}).useDefault !== false;
const hitKw = q => q && q.isPreset === true && q.text && (search === '' || q.text.indexOf(search) >= 0);
const counts = {};
CATS_TI.forEach(([k]) => { counts[k] = d.questions.filter(q => hitKw(q) && q.kind === k).length; });
const hasCats = CATS_TI.filter(([k]) => counts[k] > 0);
if (!hasCats.length) { container.innerHTML = '<div class="ta-empty" style="padding:14px">暂无系统预设邀请</div>'; return; }
if (!tiSysCat || !hasCats.some(([k]) => k === tiSysCat)) tiSysCat = hasCats[0][0];
let html = '<div class="card-tabs" style="padding:2px 2px 10px">';
hasCats.forEach(([k, label]) => {
html += '<button class="cc-tab' + (k === tiSysCat ? ' sel' : '') + '" data-cat="' + k + '">' + esc(label) + '<em class="cc-tab-n">' + counts[k] + '</em></button>';
});
html += '</div>';
html += window.presetGroup ? window.presetGroup.catBar('ta-invite', tiSysCat, esc((CATS_TI.find(c => c[0] === tiSysCat) || [])[1] || tiSysCat)) : '';
d.questions.forEach(q => {
if (!(hitKw(q) && q.kind === tiSysCat)) return;
const idx = d.questions.indexOf(q);
html += '<div class="ta-row' + (!useDefault ? ' off' : '') + '">' +
'<label class="toggle"><input type="checkbox"' + (q.enabled !== false ? ' checked' : '') + ' data-idx="' + idx + '"><span class="tk"></span></label>' +
'<span class="ta-txt">' + esc(q.text) + ' <span class="tc-known">系统</span></span>' +
'</div>';
});
container.innerHTML = html;
if (window.presetGroup) window.presetGroup.bindBar(container.querySelector('.preset-cat-bar'), 'ta-invite', tiSysCat, function () { renderTiSysInto(container, search); });
container.querySelectorAll('.cc-tab[data-cat]').forEach(t => {
t.addEventListener('click', () => { tiSysCat = t.dataset.cat; renderTiSysInto(container, search); });
});
container.querySelectorAll('input[data-idx]').forEach(cb => {
cb.addEventListener('change', () => {
const d2 = tiLoad();
const q = d2.questions[Number(cb.dataset.idx)];
if (q) q.enabled = cb.checked;
tiSave(d2);
});
});
}
let tiBatchMode = false;
let tiSelected = new Set();
function tiItemHtml(q, idx, batchOn) {
if (batchOn) {
return '<div class="ta-row ti-batch-row">' +
'<label class="ti-batch-cb"><input type="checkbox" class="ti-batch-cb-in" data-bidx="' + idx + '"' + (tiSelected.has(idx) ? ' checked' : '') + '></label>' +
'<span class="ta-txt">' + esc(q.text) + ' <span class="tc-known">' + esc(kindLabel(q.kind)) + '</span></span>' +
'</div>';
}
const sysPreset = q.isPreset === true;
return '<div class="ta-row">' +
'<label class="toggle"><input type="checkbox"' + (q.enabled !== false ? ' checked' : '') + ' data-idx="' + idx + '"><span class="tk"></span></label>' +
'<span class="ta-txt">' + esc(q.text) + ' <span class="tc-known">' + esc(kindLabel(q.kind)) + '</span></span>' +
(sysPreset ? '' : '<button class="ta-edit" data-idx="' + idx + '" title="修改">✎</button>') +
'<button class="ta-del" data-idx="' + idx + '">✕</button>' +
'</div>';
}
function tiAddFormHtml(blockKey, grp, kind) {
return '<div class="ta-add">' +
'<select class="ti-type tc-input" data-key="' + blockKey + '">' +
'<option value="rps">猜拳邀请</option>' +
'<option value="pong">Pong 邀请</option>' +
'<option value="snake">贪吃蛇邀请</option>' +
'<option value="cuddle">贴贴邀请</option>' +
'</select>' +
'<input id="ti-new-' + blockKey + '" type="text" placeholder="添加邀请话术…（发送时自动带昵称）">' +
'<button class="ta-add-btn" data-key="' + blockKey + '" data-cat="' + (kind || 'rps') + '" data-grp="' + (grp || '') + '">添加</button>' +
'</div>';
}
function renderTiMineInto(container, search) {
if (!container) return;
const d = tiLoad();
const groups = Array.isArray(d.groups) ? d.groups : [];
const mineQs = d.questions.filter(q => q && q.isPreset !== true && q.text && (search === '' || q.text.indexOf(search) >= 0));
let html = '';
html += '<div class="mg-grp-row">' +
'<button class="cc-tool" id="ti-grp-add"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px;vertical-align:-2px;margin-right:4px"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>新建分组</button>' +
'<button class="cc-tool" id="ti-batch-toggle" style="margin-left:6px' + (tiBatchMode ? ';background:#111;color:#fff;border-color:#111' : '') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px;vertical-align:-2px;margin-right:4px"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M9 12l2 2 4-4"/></svg>批量管理</button>' +
'</div>';
if (!mineQs.length && !groups.length) {
html += '<div class="ta-empty" style="padding:14px">暂未添加自定义邀请，可在上方批量导入或下方添加</div>';
container.innerHTML = html;
bindTiGroupOps();
bindTiBatchToggle();
return;
}
groups.forEach(g => {
const arr = mineQs.filter(q => q.grp === g.id);
html += '<div class="cal-card glass mg-block">' +
'<div class="cal-card-title mg-title"><span class="mg-name">' + esc(g.name) + '</span><span class="mg-cnt">(' + arr.length + ')</span>' +
'<span class="mg-ops"><button class="mg-op" data-tig="' + esc(g.id) + '" data-op="rn" title="重命名">✎</button><button class="mg-op" data-tig="' + esc(g.id) + '" data-op="rm" title="删除分组">✕</button></span></div>';
if (!arr.length) html += '<div class="ta-empty">这个分组还没有内容，可在下方直接添加</div>';
arr.forEach(q => { html += tiItemHtml(q, d.questions.indexOf(q), tiBatchMode); });
html += tiAddFormHtml('g' + g.id, g.id, 'rps');
html += '</div>';
});
const ungrouped = mineQs.filter(q => !q.grp);
html += '<div class="cal-card glass mg-block mg-ungrouped"><div class="cal-card-title mg-title"><span class="mg-name">未分组 · 按类型</span><span class="mg-cnt">(' + ungrouped.length + ')</span></div>';
if (!ungrouped.length) html += '<div class="ta-empty">暂无未分组内容，可在上方批量导入或下方添加</div>';
CATS_TI.forEach(([k, label]) => {
const arr = ungrouped.filter(q => (q.kind || 'rps') === k && (search === '' || q.text.indexOf(search) >= 0));
if (!arr.length) return;
html += '<div class="mg-subcat">' + esc(label) + ' <span style="font-size:11px;color:var(--muted);font-weight:400">(' + arr.length + ')</span></div>';
arr.forEach(q => { html += tiItemHtml(q, d.questions.indexOf(q), tiBatchMode); });
html += tiAddFormHtml('c' + k, '', k);
});
html += '</div>';
if (tiBatchMode) {
html += '<div class="ti-batch-bar" id="ti-batch-bar">' +
'<span class="ti-batch-cnt" id="ti-batch-cnt">已选 <em>' + tiSelected.size + '</em> 条</span>' +
'<button class="ti-batch-btn" id="ti-batch-all">全选</button>' +
'<button class="ti-batch-btn" id="ti-batch-move"' + (tiSelected.size === 0 ? ' disabled' : '') + '>移动</button>' +
'<button class="ti-batch-btn ti-batch-del-btn" id="ti-batch-del"' + (tiSelected.size === 0 ? ' disabled' : '') + '>删除</button>' +
'<button class="ti-batch-btn" id="ti-batch-cancel">取消</button>' +
'</div>';
}
container.innerHTML = html;
container.querySelectorAll('input[data-idx]').forEach(cb => {
cb.addEventListener('change', () => {
const d2 = tiLoad();
const q = d2.questions[Number(cb.dataset.idx)];
if (q) q.enabled = cb.checked;
tiSave(d2);
});
});
container.querySelectorAll('.ta-del').forEach(b => {
b.addEventListener('click', () => {
const d2 = tiLoad();
const q = d2.questions[Number(b.dataset.idx)];
if (q && q.isPreset === true) { toast('系统预设邀请不可删除，可关闭使用'); return; }
d2.questions.splice(Number(b.dataset.idx), 1);
tiSave(d2);
renderTiMineInto(container, search);
refreshTiCardCounts();
});
});
container.querySelectorAll('.ta-edit').forEach(b => {
b.addEventListener('click', () => {
const idx = Number(b.dataset.idx);
const d2 = tiLoad();
const q = d2.questions[idx];
if (!q) return;
if (q.isPreset === true) { toast('系统预设邀请不可修改'); return; }
if (!window.openModal) { toast('弹窗组件未就绪'); return; }
window.openModal('修改邀请话术', q.text || '', function (v) {
const nt = String(v || '').trim();
if (!nt) { toast('请输入邀请话术'); return; }
if (nt === q.text) return;
const d3 = tiLoad();
const q2 = d3.questions[idx];
if (!q2) return;
q2.text = nt;
tiSave(d3);
renderTiMineInto(container, search);
refreshTiCardCounts();
toast('已保存');
}, { maxLength: 80 });
});
});
container.querySelectorAll('input[data-bidx]').forEach(cb => {
cb.addEventListener('change', () => {
const idx = Number(cb.dataset.bidx);
if (cb.checked) tiSelected.add(idx); else tiSelected.delete(idx);
const cnt = document.getElementById('ti-batch-cnt');
if (cnt) cnt.innerHTML = '已选 <em>' + tiSelected.size + '</em> 条';
const del = document.getElementById('ti-batch-del');
if (del) del.disabled = tiSelected.size === 0;
const move = document.getElementById('ti-batch-move');
if (move) move.disabled = tiSelected.size === 0;
const all = document.getElementById('ti-batch-all');
if (all) all.textContent = tiSelected.size === 0 ? '全选' : (isAllSelected() ? '取消全选' : '全选');
});
});
container.querySelectorAll('.ta-add-btn').forEach(btn => {
btn.addEventListener('click', () => {
const key = btn.dataset.key;
const inp = document.getElementById('ti-new-' + key);
const v = inp ? inp.value.trim() : '';
if (!v) { toast('请输入邀请话术'); return; }
const typeSel = btn.parentElement.querySelector('.ti-type');
const kind = typeSel ? typeSel.value : 'rps';
if (!KIND_OF[kind]) { toast('类型无效'); return; }
const d2 = tiLoad();
const q = { id: 'iv_' + Date.now() + '_' + Math.floor(Math.random() * 999), kind: kind, cat: kind, text: v, enabled: true, isPreset: false };
if (btn.dataset.grp) q.grp = btn.dataset.grp;
d2.questions.push(q);
tiSave(d2);
renderTiMineInto(container, search);
refreshTiCardCounts();
toast('已添加' + kindLabel(kind) + '话术');
});
});
bindTiGroupOps();
bindTiBatchToggle();
if (tiBatchMode) bindTiBatchBar(container, search);
}
function bindTiBatchBar(container, search) {
const all = document.getElementById('ti-batch-all');
const del = document.getElementById('ti-batch-del');
const cancel = document.getElementById('ti-batch-cancel');
if (all && !all.__bound) {
all.__bound = true;
all.addEventListener('click', () => {
const d2 = tiLoad();
const customIdx = [];
d2.questions.forEach((q, i) => { if (q && q.isPreset !== true && q.text) customIdx.push(i); });
if (isAllSelected()) {
tiSelected.clear();
} else {
customIdx.forEach(i => tiSelected.add(i));
}
renderTiMineInto(container, search);
});
}
if (del && !del.__bound) {
del.__bound = true;
del.addEventListener('click', () => {
if (tiSelected.size === 0) return;
const cnt = tiSelected.size;
if (!window.openModal) { toast('弹窗组件未就绪'); return; }
window.openModal('批量删除邀请话术', '', function () {
const d2 = tiLoad();
const idxs = Array.from(tiSelected).sort((a, b) => b - a);
let removed = 0;
idxs.forEach(i => {
if (i >= 0 && i < d2.questions.length && d2.questions[i].isPreset !== true) {
d2.questions.splice(i, 1);
removed++;
}
});
tiSave(d2);
tiSelected.clear();
tiBatchMode = false;
renderTiMineInto(container, search);
refreshTiCardCounts();
toast('已删除 ' + removed + ' 条');
}, { noInput: true, staticText: '删除选中的 ' + cnt + ' 条自定义邀请话术？此操作不可撤销。' });
});
}
if (cancel && !cancel.__bound) {
cancel.__bound = true;
cancel.addEventListener('click', () => {
tiBatchMode = false;
tiSelected.clear();
renderTiMineInto(container, search);
});
}
const move = document.getElementById('ti-batch-move');
if (move && !move.__bound) {
move.__bound = true;
move.addEventListener('click', () => {
if (tiSelected.size === 0) { toast('请先勾选要移动的邀请话术'); return; }
if (!window.openModal) { toast('弹窗组件未就绪'); return; }
const d2 = tiLoad();
const groups = Array.isArray(d2.groups) ? d2.groups : [];
const opts = [{ label: '未分组', value: '' }];
groups.forEach(g => opts.push({ label: g.name, value: g.id }));
window.openModal('移动到分组', '', function (v) {
const targetGrp = String(v || '');
const d3 = tiLoad();
let moved = 0;
tiSelected.forEach(idx => {
const q = d3.questions[idx];
if (q && q.isPreset !== true) {
if (targetGrp) q.grp = targetGrp; else delete q.grp;
moved++;
}
});
tiSave(d3);
tiSelected.clear();
tiBatchMode = false;
renderTiMineInto(container, search);
refreshTiCardCounts();
const gName = targetGrp ? ((d3.groups || []).find(x => x.id === targetGrp) || {}).name || '未分组' : '未分组';
toast('已移动 ' + moved + ' 条到「' + gName + '」');
}, { pills: opts, pill: opts[0].value, noInput: true });
});
}
}
function isAllSelected() {
const d2 = tiLoad();
let total = 0;
d2.questions.forEach(q => { if (q && q.isPreset !== true && q.text) total++; });
if (total === 0) return false;
if (tiSelected.size < total) return false;
for (const i of tiSelected) {
const q = d2.questions[i];
if (!q || q.isPreset === true || !q.text) return false;
}
return true;
}
function bindTiBatchToggle() {
const btn = document.getElementById('ti-batch-toggle');
if (!btn || btn.__bound) return;
btn.__bound = true;
btn.addEventListener('click', () => {
const container = document.getElementById('ti-mine-cats');
if (!container) return;
const d2 = tiLoad();
const hasAny = d2.questions.some(q => q && q.isPreset !== true && q.text);
if (!hasAny) { toast('暂无自定义邀请可批量管理'); return; }
tiBatchMode = !tiBatchMode;
tiSelected.clear();
renderTiMineInto(container, getTiSearch());
});
}
function bindTiGroupOps() {
const grpAdd = document.getElementById('ti-grp-add');
if (grpAdd && !grpAdd.__bound) {
grpAdd.__bound = true;
grpAdd.addEventListener('click', () => {
const d2 = tiLoad();
window.cardGroups.addFlow(d2.groups, g => {
if (!g) return;
tiSave(d2);
renderTiMineInto(document.getElementById('ti-mine-cats'), getTiSearch());
toast('已新建分组「' + g.name + '」');
});
});
}
const wrap = document.getElementById('ti-mine-cats');
if (!wrap) return;
wrap.querySelectorAll('.mg-op').forEach(b => {
if (b.__bound) return;
b.__bound = true;
b.addEventListener('click', () => {
const d2 = tiLoad();
const gid = b.dataset.tig;
const g = (d2.groups || []).find(x => x.id === gid);
if (!g) return;
if (b.dataset.op === 'rn') {
window.cardGroups.renameFlow(g, d2.groups, name => {
if (!name) return;
g.name = name;
tiSave(d2);
renderTiMineInto(wrap, '');
toast('分组已重命名');
});
} else if (b.dataset.op === 'rm') {
window.cardGroups.removeFlow(g.name, ok => {
if (!ok) return;
d2.questions.forEach(q => { if (q.grp === gid) q.grp = ''; });
d2.groups = d2.groups.filter(x => x.id !== gid);
tiSave(d2);
renderTiMineInto(wrap, '');
toast('已删除分组「' + g.name + '」');
});
}
});
});
}
let tiTab = 'sys';
let tiSearch = '';
function getTiSearch() { return tiSearch; }
function switchTiTab(tab) {
tiTab = tab;
const tabsWrap = document.getElementById('ti-tabs');
if (tabsWrap) tabsWrap.querySelectorAll('.cc-tab').forEach(t => t.classList.toggle('sel', t.dataset.tab === tab));
const sysPanel = document.getElementById('ti-sys-panel');
const minePanel = document.getElementById('ti-mine-panel');
if (sysPanel) sysPanel.hidden = tab !== 'sys';
if (minePanel) minePanel.hidden = tab !== 'mine';
tiSearch = '';
tiBatchMode = false;
tiSelected.clear();
const searchInput = document.getElementById('ti-search');
if (searchInput) searchInput.value = '';
if (tab === 'sys') renderTiSysInto(document.getElementById('ti-sys-cats'), ''); else renderTiMineInto(document.getElementById('ti-mine-cats'), '');
}
const tiTabsWrap = document.getElementById('ti-tabs');
if (tiTabsWrap) {
tiTabsWrap.querySelectorAll('.cc-tab').forEach(tab => {
tab.addEventListener('click', () => switchTiTab(tab.dataset.tab));
});
}
const tiSearchInput = document.getElementById('ti-search');
if (tiSearchInput) {
tiSearchInput.addEventListener('input', () => {
tiSearch = tiSearchInput.value.trim();
if (tiTab === 'sys') renderTiSysInto(document.getElementById('ti-sys-cats'), tiSearch);
else renderTiMineInto(document.getElementById('ti-mine-cats'), tiSearch);
});
}
function renderTiSettings() {
const el = document.getElementById('ti-default');
if (el) el.checked = (tiLoad().settings || {}).useDefault !== false;
}
const tiDefault = document.getElementById('ti-default');
if (tiDefault) tiDefault.addEventListener('change', () => {
const d = tiLoad();
d.settings.useDefault = tiDefault.checked;
tiSave(d);
switchTiTab(tiTab);
toast(tiDefault.checked ? '系统预设邀请已开启' : '系统预设邀请已关闭（仅用你添加的）');
});
const batchKindEl = document.getElementById('ti-batch-kind');
const batchTextEl = document.getElementById('ti-batch');
const batchAddBtn = document.getElementById('ti-batch-add');
if (batchTextEl && batchAddBtn) {
batchAddBtn.addEventListener('click', () => {
const kind = batchKindEl ? batchKindEl.value : 'rps';
if (!KIND_OF[kind]) { toast('请选择要导入的类型'); return; }
const lines = (batchTextEl.value || '').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
if (!lines.length) { toast('请先输入邀请话术，每行一条'); return; }
const d2 = tiLoad();
lines.forEach(t => {
d2.questions.push({ id: 'iv_' + Date.now() + '_' + Math.floor(Math.random() * 9999), kind: kind, cat: kind, text: t, enabled: true, isPreset: false });
});
tiSave(d2);
batchTextEl.value = '';
renderTiMineInto(document.getElementById('ti-mine-cats'), '');
refreshTiCardCounts();
toast('已导入 ' + lines.length + ' 条' + kindLabel(kind));
});
}
const nowBtn = document.getElementById('ti-now');
if (nowBtn) nowBtn.addEventListener('click', () => {
if (window.triggerTaInviteNow && window.triggerTaInviteNow()) toast('TA 在聊天里向你发起了邀请');
});
const page = document.getElementById('page-ta-invite');
if (page) {
const showPage = (tab) => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
page.hidden = false;
const tw = document.getElementById('ti-tabs'); if (tw) tw.style.display = 'none';
switchTiTab(tab);
};
const li = document.getElementById('li-ta-invite');
if (li) li.addEventListener('click', () => showPage('sys'));
const liMine = document.getElementById('li-ta-invite-mine');
if (liMine) liMine.addEventListener('click', () => showPage('mine'));
const backBtn = document.getElementById('ti-back');
if (backBtn) backBtn.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-chatcard');
if (home) home.hidden = false;
});
renderTiSettings();
}
window.refreshTiCardCounts = function () {
try {
const qs = tiLoad().questions || [];
const elSys = document.querySelector('#li-ta-invite > .t');
if (elSys) elSys.textContent = qs.filter(q => q && q.isPreset === true).length;
const elMine = document.querySelector('#li-ta-invite-mine > .t');
if (elMine) elMine.textContent = qs.filter(q => q && q.isPreset !== true).length;
} catch (e) {}
};
const ccPageEl = document.getElementById('page-chatcard');
if (ccPageEl) {
const mo = new MutationObserver(() => { if (!ccPageEl.hidden) window.refreshTiCardCounts(); });
mo.observe(ccPageEl, { attributes: true, attributeFilter: ['hidden'] });
}
window.refreshTiCardCounts();
window.__cardSearchFns = window.__cardSearchFns || [];
window.__cardSearchFns.push({ name: 'TA的邀请', fn: function (kw) {
const out = [];
try { (tiLoad().questions || []).forEach(function (q) { const txt = q && q.text ? q.text : ''; if (txt && txt.toLowerCase().indexOf(kw) >= 0) out.push({ t: txt, cat: q.isPreset === true ? '系统预设' : '我的添加' }); }); } catch (e) {}
return out;
} });
var _invCeReflowT = null;
function _reflowInviteCeBoxes() {
var pg = document.getElementById('page-ta-invite');
if (!pg || pg.hidden) return;
pg.querySelectorAll('.ta-add .ce-box').forEach(function (b) {
if (b.offsetParent === null) return;
var prev = b.style.transform;
b.style.transform = 'translateZ(0)';
void b.offsetHeight;
b.style.transform = prev;
});
}
function _schedInviteCeReflow() {
clearTimeout(_invCeReflowT);
_invCeReflowT = setTimeout(_reflowInviteCeBoxes, 120);
}
if (window.visualViewport) window.visualViewport.addEventListener('resize', _schedInviteCeReflow);
window.addEventListener('resize', _schedInviteCeReflow);
(function () {
if (!window.idbGet || !window.activePrefix) return;
window.idbGet(window.activePrefix() + ':' + KEY).then(function (v) {
if (v === undefined || v === null) return;
try {
const idbData = typeof v === 'string' ? JSON.parse(v) : v;
if (!idbData || typeof idbData !== 'object' || Array.isArray(idbData)) return;
if (!Array.isArray(idbData.questions) || !idbData.questions.length) return;
const local = tiLoad();
if (idbData.questions.length > (Array.isArray(local.questions) ? local.questions.length : 0)) {
tiMerge(idbData);
try { store.set(KEY, JSON.stringify(idbData)); } catch (e) {}
try { window.refreshTiCardCounts(); } catch (e) {}
}
} catch (e) {}
});
})();
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("ta-invite.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("ta-invite.js"); try { console.error("[JS] ta-invite.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[ta-invite.js] " + String(__e && __e.message || __e)); } })();