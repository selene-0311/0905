/* 传讯 · 脚本包 1/8 —— 按 index.html 原引用顺序拼接，内含：idb.js / contacts.js / applock.js / card-lock.js / dcp-master.js / media-pool.js / storage-slim.js / perf-check.js / energy-check.js / flash-check.js / img-compress.js / img-ingest.js / clock.js / entry-quiz.js / entry-rules.js / tabs.js / desktop-slider.js / quote-cards.js / personalize.js */

/* ===== js/idb.js ===== */
(function () { try {
(function () {
const DB_NAME = 'mochi-db';
const DB_VERSION = 1;
const STORE = 'kv';
let dbPromise = null;
function open() {
if (dbPromise) return dbPromise;
const self = new Promise((resolve, reject) => {
let settled = false;
let hangFired = false;
try {
if (!window.indexedDB) { settled = true; reject(new Error('no idb')); return; }
const req = indexedDB.open(DB_NAME, DB_VERSION);
req.onupgradeneeded = () => {
const db = req.result;
if (!db.objectStoreNames.contains(STORE)) {
db.createObjectStore(STORE);
}
};
req.onblocked = () => {
settled = true;
reject(new Error('idb open blocked'));
};
req.onsuccess = () => {
settled = true;
if (hangFired) { try { req.result.close(); } catch (e0) {} return; }
resolve(req.result);
};
req.onerror = () => { settled = true; reject(req.error); };
} catch (e) { settled = true; reject(e); }
setTimeout(function () {
if (settled) return; // #1227：请求已落地＝本计时器作废，绝不拆健康连接的缓存
hangFired = true;
reject(new Error('idb open hang'));
}, 8000);
});
self.catch(() => { if (dbPromise === self) dbPromise = null; });
dbPromise = self;
return dbPromise;
}
function connLost(e) {
try {
if (!e) return false;
const n = e.name;
if (n === 'InvalidStateError' || n === 'UnknownError' || n === 'InternalError' || n === 'TransactionInactiveError') return true;
const m = String((e && e.message) || e);
return /connection\s+(is\s+)?(closed|lost|closing)|server\s+lost|database\s+connection|indexed\s+database/i.test(m);
} catch (err) { return false; }
}
function armFgIdbReset() {
try {
if (typeof document === 'undefined' || !document.addEventListener) return;
if (!((window.mochiDevice || {}).isIOS)) return;
const resetNow = function () {
try {
if (!dbPromise) return;
dbPromise = null;
open().catch(function () {});
} catch (e) {}
};
document.addEventListener('visibilitychange', function () {
try { if (document.visibilityState === 'visible') resetNow(); } catch (e) {}
});
if (window.addEventListener) window.addEventListener('focus', resetNow);
} catch (e) {}
}
armFgIdbReset();
let _idbFailCnt = 0;
let _idbFailAlerted = false;
let _idbFailLastErr = '';
function _idbFailNotify() {
_idbFailCnt++;
if (_idbFailCnt < 5 || _idbFailAlerted) return;
_idbFailAlerted = true;
try { console.warn('[mochi] IDB 写入连续失败 ' + _idbFailCnt + ' 次（最后错误: ' + (_idbFailLastErr || '超时/挂起') + '），建议立即导出备份'); } catch (e) {}
try {
if (window.openModal) {
const md = window.mochiDevice || {};
const platTip = md.isIOS
? 'iOS 存储紧张时系统可能清空网站数据，且无痕模式下数据不落盘——定期导出是唯一防线。'
: (md.isAndroid ? '安卓的写入配额与手机系统存储挂钩，请确保系统存储有足够剩余空间。' : '');
const ctl = window.openModal('存储异常', '', null, {
noInput: true,
staticText: '近期数据多次写入失败（最后一次内核回执：' + (_idbFailLastErr || '事务超时未落地') + '），数据可能没有存上。建议按顺序处理：\n\n'
+ '① 先导出一份备份（下方「去导出备份」直达；数据量大可改选「只备份文字」，文件更小）\n'
+ '② 查看存储占用并瘦身（下方「查看存储」直达：字卡图去重 / 图片压缩 / 清理本地音乐）\n'
+ (platTip ? '③ ' + platTip + '\n' : '')
+ (platTip ? '④' : '③') + ' 若每次打开都弹：设置 → 设备兼容诊断，一键复制报告反馈',
copyBtn: { label: '去导出备份', fn: function (c) { idbFailAct('#row-export', c, '设置 → 导出数据'); } },
exportBtn: { label: '查看存储', fn: function (c) { idbFailAct('#row-storage-view', c, '设置 → 查看存储'); } }
});
try { if (ctl && ctl.okText) ctl.okText('知道了'); } catch (e0) {}
}
} catch (e) {}
}
function idbFailAct(rowSel, ctl, fallbackTip) {
try {
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
const sp = document.getElementById('page-setting');
if (sp) sp.hidden = false;
const el = document.querySelector(rowSel);
if (!el) throw new Error('row missing');
const sec = el.closest ? el.closest('.them-sec') : null;
if (sec && sec.dataset && sec.dataset.sec) {
const tab = document.querySelector('#set-tabs .them-tab[data-tab="' + sec.dataset.sec + '"]');
if (tab) tab.click();
}
try { el.scrollIntoView({ block: 'center' }); } catch (e1) {}
if (ctl && ctl.close) ctl.close();
} catch (e) {
try { if (ctl && ctl.hint) ctl.hint('入口暂不可达，请手动前往：' + fallbackTip); } catch (e2) {}
}
}
window.idbSet = function (key, value) {
let lateReceipt = null; // Promise<true|false|null>：上一次超时尝试的最终内核回执（null=等满放弃）
function tryOnce() {
const wait = lateReceipt || Promise.resolve(null);
lateReceipt = null;
return wait.then((lateOk) => {
if (lateOk === true) return true; // 上一事务最终写成功＝本值已落盘，不重复排队
return open().then(db => new Promise((resolve) => {
let done = false;
let lateRes = null; // 超时落地后置为回执投递器
let lim = 4000;
try {
let est = 0;
if (typeof value === 'string') est = value.length;
else if (Array.isArray(value)) {
const est950 = (v, d) => {
if (typeof v === 'string') return v.length;
if (!v || typeof v !== 'object') return 32;
if (d > 4) return 64;
let n = 0;
if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) n += est950(v[i], d + 1); return n + 16; }
if (typeof v.text === 'string') n += v.text.length;
if (typeof v.img === 'string') n += v.img.length;
if (typeof v.voice === 'string') n += v.voice.length;
if (Array.isArray(v.parts)) { for (let j = 0; j < v.parts.length; j++) { const p = v.parts[j]; if (p && typeof p.v === 'string') n += p.v.length; } }
return n + 64;
};
for (let i = 0; i < value.length; i++) est += est950(value[i], 0);
}
if (est > 262144) lim = 4000 + Math.min(26000, Math.ceil(est / 262144) * 2000);
} catch (e) {}
const t = setTimeout(function () {
if (done) return; done = true;
dbPromise = null; // 连接疑似挂起，下次 open 重建
lateReceipt = new Promise((res) => {
lateRes = res;
setTimeout(() => res(null), lim); // #1227：再等一个 lim 仍无回执＝按挂起处理（真我/荣耀 Edge 形态）
});
resolve(false);
}, lim);
const deliverLate = (v) => { if (lateRes) { const r = lateRes; lateRes = null; if (v) _idbFailCnt = 0; r(v); } };
try {
const tx = db.transaction(STORE, 'readwrite');
tx.objectStore(STORE).put(value, key);
tx.oncomplete = () => { if (done) { deliverLate(true); return; } done = true; clearTimeout(t); resolve(true); };
tx.onerror = () => { _idbFailLastErr = (tx.error && tx.error.name) || 'error'; if (connLost(tx.error)) dbPromise = null; if (done) { deliverLate(false); return; } done = true; clearTimeout(t); resolve(false); };
tx.onabort = () => { _idbFailLastErr = (tx.error && tx.error.name) || 'abort'; if (connLost(tx.error)) dbPromise = null; if (done) { deliverLate(false); return; } done = true; clearTimeout(t); resolve(false); };
} catch (e) { if (done) return; done = true; clearTimeout(t); _idbFailLastErr = (e && e.name) || 'error'; if (connLost(e)) dbPromise = null; resolve(false); }
})).catch(() => false);
});
}
return (async () => {
let ok = await tryOnce();
if (!ok) { await new Promise(r => setTimeout(r, 100)); ok = await tryOnce(); }
if (!ok) { await new Promise(r => setTimeout(r, 100)); ok = await tryOnce(); }
if (ok) { _idbFailCnt = 0; return true; } // v3.26.x：成功即清零——只对连续失败告警
_idbFailNotify();
return false;
})();
};
window.idbSetAll = function (pairs) {
if (!pairs || !pairs.length) return Promise.resolve(true);
return open().then(db => new Promise((resolve) => {
let done = false;
let est = 0;
try { pairs.forEach(p => { const v = p && p.v; est += (typeof v === 'string' ? v.length : 64); }); } catch (e0) {}
const lim = 4000 + (est > 262144 ? Math.min(26000, Math.ceil(est / 262144) * 2000) : 0);
const t = setTimeout(function () {
if (done) return; done = true;
dbPromise = null; // 事务疑似挂起，连接重建交给下一次调用
resolve(false);
}, lim);
try {
const tx = db.transaction(STORE, 'readwrite');
const os = tx.objectStore(STORE);
pairs.forEach(p => { os.put(p.v, p.k); });
tx.oncomplete = () => { if (done) return; done = true; clearTimeout(t); resolve(true); };
tx.onerror = () => { if (done) return; done = true; clearTimeout(t); _idbFailLastErr = (tx.error && tx.error.name) || 'error'; if (connLost(tx.error)) dbPromise = null; resolve(false); };
tx.onabort = () => { if (done) return; done = true; clearTimeout(t); _idbFailLastErr = (tx.error && tx.error.name) || 'abort'; if (connLost(tx.error)) dbPromise = null; resolve(false); };
} catch (e) { if (done) return; done = true; clearTimeout(t); resolve(false); }
})).catch(() => false);
};
try { window.__xyIdbBrokeN = window.__xyIdbBrokeN || 0; } catch (e0) {} // #1466：只读计数启动即置 0（诊断单打印用）
function reqResultSafe(rq) {
try { return { ok: true, v: rq.result }; }
catch (eBroke) {
try { window.__xyIdbBrokeN = (window.__xyIdbBrokeN || 0) + 1; } catch (e0) {}
return { ok: false, e: eBroke };
}
}
window.idbGet = function (key, info) {
const ambiable = (info && typeof info === 'object') ? info : null;
const amb = () => { if (ambiable) ambiable.ambiguous = true; };
const LATE_READ_MAX_MS = 180000;
const _late = {};
function lateTake(k, v) {
const e = _late[k];
if (!e || e.done) return;
e.done = true; delete _late[k];
try { e.res(v); } catch (err) {}
}
function lateArm(k, rq) {
const e = _late[k];
if (!e || e.done || !rq || typeof rq.addEventListener !== 'function') return;
try { rq.addEventListener('success', function () { let v; try { v = rq.result; } catch (err2) { v = undefined; } lateTake(k, v); }); } catch (err) {}
try { rq.addEventListener('error', function () { lateTake(k, undefined); }); } catch (err) {}
try { rq.addEventListener('abort', function () { lateTake(k, undefined); }); } catch (err) {}
}
function lateGiveUp(k, rq) {
if (!_late[k]) {
let res;
const pr = new Promise(function (r) { res = r; });
_late[k] = { p: pr, res: res, done: false };
}
lateArm(k, rq);
setTimeout(function () { lateTake(k, undefined); }, LATE_READ_MAX_MS);
}
window.idbLateRead = function (key) {
const e = _late[key];
return (e && !e.done) ? e.p : undefined;
};
const minWait = (ambiable && typeof ambiable.minWaitMs === 'number' && ambiable.minWaitMs > 4000) ? Math.min(60000, ambiable.minWaitMs) : 4000;
return open().then(db => new Promise((resolve) => {
let done = false;
let timer = null;
function finish(val) { if (done) return; done = true; if (timer) clearTimeout(timer); resolve(val); }
function run() {
try {
const tx = db.transaction(STORE, 'readonly');
const prev = req;
req = tx.objectStore(STORE).get(key); // #1360：这发请求提到外层，放弃等待窗之后还要给它加落地监听
if (prev) { try { prev.onsuccess = null; prev.onerror = null; } catch (ePrev) {} }
req.onsuccess = () => {
const _rG = reqResultSafe(req);
if (!_rG.ok) {
if (connLost(_rG.e)) dbPromise = null;
amb();
if (!retried) {
retried = true;
dbPromise = null;
open().then(function (db2) { db = db2; run(); }).catch(function () { finish(undefined); });
return;
}
finish(undefined);
return;
}
finish(_rG.v);
};
req.onerror = () => { if (connLost(req.error)) dbPromise = null; amb(); finish(undefined); };
} catch (e) { if (connLost(e)) dbPromise = null; amb(); finish(undefined); }
}
let req = null; // #1360
let retried = false;
timer = setTimeout(function () {
if (done) return;
if (!retried) {
retried = true;
lateGiveUp(key, req); // #1360：第一次到点也登记这一发（它才是跑得最久的那次）；重试的新事务只是加第二个证人
dbPromise = null;
open().then(function (db2) {
db = db2;
run();
timer = setTimeout(function () { dbPromise = null; amb(); lateGiveUp(key, req); finish(undefined); }, minWait);
}).catch(function () { amb(); finish(undefined); });
return;
}
dbPromise = null;
amb();
lateGiveUp(key, req); // #1360：这一发不再等人，但结果照旧登记，还挂着的人能拿到
finish(undefined);
}, minWait);
run();
})).catch(() => { amb(); return undefined; });
};
window.idbGetMany = function (keys) {
const list = (keys || []).filter(Boolean);
if (!list.length) return Promise.resolve({});
return open().then(db => new Promise((resolve) => {
const out = {};
let done = false;
let timer = null;
let retried = false;
const finish = () => { if (!done) { done = true; if (timer) clearTimeout(timer); resolve(out); } };
function run(ks) {
try {
const tx = db.transaction(STORE, 'readonly');
const os = tx.objectStore(STORE);
let pending = ks.length;
ks.forEach(k => {
const req = os.get(k);
req.onsuccess = () => { const _rM = reqResultSafe(req); if (_rM.ok) out[k] = _rM.v; if (--pending <= 0) finish(); }; // #1466：被打穿的那格按「未返回」处理，交给既有重试腿补读
req.onerror = () => { if (connLost(req.error)) dbPromise = null; if (--pending <= 0) finish(); };
});
tx.onerror = () => { if (connLost(tx.error)) dbPromise = null; finish(); };
tx.onabort = () => { if (connLost(tx.error)) dbPromise = null; finish(); };
} catch (e) { if (connLost(e)) dbPromise = null; finish(); }
}
timer = setTimeout(function () {
if (done) return;
if (!retried) {
retried = true;
const miss = list.filter(k => !(k in out));
if (!miss.length) { finish(); return; }
run(miss);
timer = setTimeout(function () { dbPromise = null; finish(); }, 4000);
return;
}
dbPromise = null;
finish();
}, 4000);
run(list);
})).catch(() => ({}));
};
const IDB_LIST_FAILED = null;
function idbProbe(run) {
return open().then(db => new Promise((resolve) => {
let done = false;
let timer = null;
let retried = false;
function finish(val) { if (done) return; done = true; if (timer) clearTimeout(timer); resolve(val); }
function attempt(conn) {
try { run(conn, finish); } catch (e) { if (connLost(e)) dbPromise = null; finish(IDB_LIST_FAILED); }
}
timer = setTimeout(function () {
if (done) return;
if (!retried) {
retried = true;
dbPromise = null;
open().then(function (db2) {
timer = setTimeout(function () { dbPromise = null; finish(IDB_LIST_FAILED); }, 8000);
attempt(db2);
}).catch(function () { finish(IDB_LIST_FAILED); });
return;
}
dbPromise = null;
finish(IDB_LIST_FAILED);
}, 4000);
attempt(db);
})).catch(() => IDB_LIST_FAILED);
}
window.idbListKeys = function () {
return idbProbe(function (db, finish) {
const tx = db.transaction(STORE, 'readonly');
const req = tx.objectStore(STORE).getAllKeys();
req.onsuccess = () => { const _rL = reqResultSafe(req); finish(_rL.ok ? (_rL.v || []) : IDB_LIST_FAILED); }; // #1466：抛了照 onerror 口径＝「这次没读到」，三态语义不变
req.onerror = () => { if (connLost(req.error)) dbPromise = null; finish(IDB_LIST_FAILED); };
tx.onabort = () => { if (connLost(tx.error)) dbPromise = null; finish(IDB_LIST_FAILED); };
});
};
window.idbHasKey = function (key) {
if (!key) return Promise.resolve(IDB_LIST_FAILED);
return idbProbe(function (db, finish) {
const tx = db.transaction(STORE, 'readonly');
const req = tx.objectStore(STORE).count(key);
req.onsuccess = () => { const _rH = reqResultSafe(req); finish(_rH.ok ? ((_rH.v || 0) > 0) : IDB_LIST_FAILED); }; // #1466：同上，存在性三态不变
req.onerror = () => { if (connLost(req.error)) dbPromise = null; finish(IDB_LIST_FAILED); };
tx.onabort = () => { if (connLost(tx.error)) dbPromise = null; finish(IDB_LIST_FAILED); };
});
};
window.idbGetAllKeys = function () {
return window.idbListKeys().then(function (keys) { return keys || []; });
};
window.idbDelete = function (key) {
function tryOnce() {
return open().then(db => new Promise((resolve) => {
let done = false;
const t = setTimeout(function () {
if (done) return; done = true;
dbPromise = null;
resolve(false);
}, 4000);
try {
const tx = db.transaction(STORE, 'readwrite');
tx.objectStore(STORE).delete(key);
tx.oncomplete = () => { if (done) return; done = true; clearTimeout(t); resolve(true); };
tx.onerror = () => { if (done) return; done = true; clearTimeout(t); if (connLost(tx.error)) dbPromise = null; resolve(false); };
tx.onabort = () => { if (done) return; done = true; clearTimeout(t); if (connLost(tx.error)) dbPromise = null; resolve(false); };
} catch (e) { if (done) return; done = true; clearTimeout(t); if (connLost(e)) dbPromise = null; resolve(false); }
})).catch(() => false);
}
return (async () => {
let ok = await tryOnce();
if (!ok) { await new Promise(r => setTimeout(r, 100)); ok = await tryOnce(); }
if (!ok) { await new Promise(r => setTimeout(r, 100)); ok = await tryOnce(); }
return ok;
})();
};
window.idbClearAll = function () {
return open().then(db => new Promise((resolve) => {
try {
const tx = db.transaction(STORE, 'readwrite');
tx.objectStore(STORE).clear();
tx.oncomplete = () => resolve(true);
tx.onerror = () => { if (connLost(tx.error)) dbPromise = null; resolve(false); };
tx.onabort = () => { if (connLost(tx.error)) dbPromise = null; resolve(false); };
} catch (e) { resolve(false); }
})).catch(() => false);
};
window.idbDestroy = function () {
return new Promise((resolve) => {
let settled = false;
const fin = (ok) => { if (settled) return; settled = true; resolve(ok); };
try {
if (dbPromise) {
dbPromise.then(d => { try { d.close(); } catch (e1) {} }).catch(() => {});
dbPromise = null;
}
if (!window.indexedDB) { fin(false); return; }
const req = indexedDB.deleteDatabase(DB_NAME);
req.onsuccess = () => fin(true);
req.onerror = () => fin(false);
req.onblocked = () => {};
setTimeout(() => fin(false), 6000);
} catch (e) { fin(false); }
});
};
window.idbReplaceAll = function (entries) {
const list = (entries || []).filter(e => e && e.k !== undefined && e.k !== null);
if (!list.length) return window.idbClearAll();
return open().then(db => new Promise((resolve) => {
try {
const tx = db.transaction(STORE, 'readwrite');
const os = tx.objectStore(STORE);
let bad = false;
os.clear();
try {
list.forEach(e => { os.put(e.v, e.k); });
} catch (e) {
bad = true;
try { tx.abort(); } catch (e2) {}
}
tx.oncomplete = () => resolve(!bad);
tx.onerror = () => { if (connLost(tx.error)) dbPromise = null; resolve(false); };
tx.onabort = () => { if (connLost(tx.error)) dbPromise = null; resolve(false); };
} catch (e) { resolve(false); }
})).catch(() => false);
};
const LS_BIG_LIMIT = 200 * 1024;
let memoryCache = null;
const BIG_IDX_KEY = 'xy-home-v2:__big-idx';
function bigIdxLoad() {
try { return JSON.parse(localStorage.getItem(BIG_IDX_KEY) || '{}') || {}; } catch (e) { return {}; }
}
let _bigIdx = bigIdxLoad();
try {
Object.keys(_bigIdx).forEach(function (k) {
try { if (localStorage.getItem(k) !== null) localStorage.removeItem(k); } catch (e) {}
});
} catch (e) {}
let _bigIdxSaveTimer = null;
function bigIdxSave() {
if (_bigIdxSaveTimer) return;
_bigIdxSaveTimer = setTimeout(function () {
_bigIdxSaveTimer = null;
try { localStorage.setItem(BIG_IDX_KEY, JSON.stringify(_bigIdx)); } catch (e) {}
}, 300);
}
function bigIdxTrack(key, v) {
const big = typeof v === 'string' && v.length > LS_BIG_LIMIT;
if (big) {
if (_bigIdx[key] !== v.length) { _bigIdx[key] = v.length; bigIdxSave(); }
} else if (_bigIdx[key] !== undefined) {
delete _bigIdx[key]; bigIdxSave();
}
}
window.idbMemoSet = function (key, value) {
if (!key) return;
if (!memoryCache) memoryCache = {};
memoryCache[key] = value;
try {
let n;
if (typeof value === 'string') n = value.length;
else {
const est = (v, d) => {
if (typeof v === 'string') return v.length;
if (!v || typeof v !== 'object') return 32;
if (d > 4) return 64;
let s = 0;
if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) s += est(v[i], d + 1); return s + 16; }
for (const kk in v) { try { s += est(v[kk], d + 1); } catch (e2) {} }
return s + 64;
};
n = est(value, 0);
}
if (n > LS_BIG_LIMIT) { if (_bigIdx[key] !== n) { _bigIdx[key] = n; bigIdxSave(); } }
else if (_bigIdx[key] !== undefined) { delete _bigIdx[key]; bigIdxSave(); }
} catch (e) {}
};
let _lsWriteDead = null;
function lsWriteDead() {
if (_lsWriteDead !== null) return _lsWriteDead;
_lsWriteDead = false;
const pk = 'xy-home-v2:__ls-alive-probe';
try { localStorage.setItem(pk, 'mochi-ls-alive-probe-1'); } catch (e) { _lsWriteDead = true; }
try { localStorage.removeItem(pk); } catch (e2) {}
return _lsWriteDead;
}
function lsWriteDeadReset() { _lsWriteDead = null; } // #1443c：剥完残留腾出配额后让下一问重新试写
function lsUntrusted(k) {
if (lsWriteDead()) return true;
return !!(_lsDirtyKeys && _lsDirtyKeys.has(k));
}
window.xyLsWriteDead = lsWriteDead; // 只读探针：诊断单与清扫侧共用这一把尺
const LS_DIRTY_KEY = 'xy-home-v2:__ls-dirty';
let _lsDirtyKeys = null;
try {
const s = sessionStorage.getItem(LS_DIRTY_KEY);
if (s) { const arr = JSON.parse(s); if (Array.isArray(arr)) _lsDirtyKeys = new Set(arr); }
} catch (e) {}
function lsDirtySave() {
const arr = _lsDirtyKeys ? Array.from(_lsDirtyKeys) : [];
try { sessionStorage.setItem(LS_DIRTY_KEY, JSON.stringify(arr)); } catch (e) {}
try { if (window.idbSet) window.idbSet(LS_DIRTY_KEY, JSON.stringify(arr)); } catch (e) {}
}
function lsDirtyAdd(k) {
if (!_lsDirtyKeys) _lsDirtyKeys = new Set();
_lsDirtyKeys.add(k);
lsDirtySave();
}
function lsDirtyDel(k) {
if (_lsDirtyKeys && _lsDirtyKeys.delete(k)) lsDirtySave();
}
var _memoBlind = {};            // 键 -> true＝在册待问 / 'fly'＝已踢一趟，不叠发
function bigMissRehydrate(key) {
if (_memoBlind[key] === 'fly') return;
_memoBlind[key] = 'fly';
try {
bigHydAsk(key).then(function (st) {
if (st === 'unknown') delete _memoBlind[key];
}, function () { delete _memoBlind[key]; });
} catch (e) { delete _memoBlind[key]; }
}
const bigHydAbsent = {};     // 完整键名 -> 健康连接确认库里确实没有（本会话不再空读）#1469t：搬到此处的 _memoBlind 之前，同模块内先声明再问，不留 TDZ
function bigKeyBlind(key) { return !!_memoBlind[key] && !bigHydAbsent[key]; }
function bigReadUnconfirmed(key) {
if (memoryCache && (key in memoryCache)) return false;
try { if (localStorage.getItem(key) !== null) return false; } catch (e) { return true; }
if (bigKeyBlind(key)) return true;
var di = window.__xyIdbDeferredKeys;
if (Array.isArray(di) && di.indexOf(key) >= 0) return true;
if (typeof _bigIdx[key] === 'number' && _bigIdx[key] > LS_BIG_LIMIT && !bigHydAbsent[key]) return true;
if (window.mochiDataPending && window.mochiDataPending()) return true;
return false;
}
window.xyBigWriteBlocked = function (store, key, what, forced) {
try {
if (!forced && (!store || typeof store.awaitingBigKey !== 'function' || !store.awaitingBigKey(key))) return false;
} catch (e) { return false; }
try { if (store.requestBigKey) store.requestBigKey(key); } catch (e3) {}
if (window.toast) { try { window.toast((what || '这份数据') + '这次没读全（存储正忙）：等几秒再点一次即可，不需要重新设置'); } catch (e2) {} }
return true;
};
window.xyBigWriteHold = function (store, key) {
try {
if (!store || typeof store.awaitingBigKey !== 'function' || !store.awaitingBigKey(key)) return false;
} catch (e) { return false; }
try { if (store.requestBigKey) store.requestBigKey(key); } catch (e3) {}
return true;
};
window.xyPackageEmptyRead = function (store, key) {
try { return !!store && store.get(key) === null; } catch (e) { return true; }
};
window.__xyBigReadDiag = function () {
try {
var blind = 0, fly = 0;
for (var bk in _memoBlind) {
if (!Object.prototype.hasOwnProperty.call(_memoBlind, bk)) continue;
if (_memoBlind[bk] === 'fly') fly++; else blind++;
}
var di = Array.isArray(window.__xyIdbDeferredKeys) ? window.__xyIdbDeferredKeys.length : -1;
var un = 0;
for (var uk in _memoBlind) {
if (Object.prototype.hasOwnProperty.call(_memoBlind, uk) && bigReadUnconfirmed(uk)) un++;
}
return { blind: blind, asked: fly, deferred: di, unconfirmed: un };
} catch (e) { return null; }
};
window.xyStore = function (prefix) {
return {
get(k) {
const key = prefix + ':' + k;
if (memoryCache && key in memoryCache) return memoryCache[key];
try { const v = localStorage.getItem(key); if (v !== null) return v; } catch (e) {}
if (bigKeyBlind(key)) bigMissRehydrate(key);
return null;
},
awaitingBigKey(k) { return bigReadUnconfirmed(prefix + ':' + k); },
lsStale(k) { return !!(_lsDirtyKeys && _lsDirtyKeys.has(prefix + ':' + k)); },
requestBigKey(k) { try { bigMissRehydrate(prefix + ':' + k); } catch (e) {} },
whenBigKeyBack(k, cb) {
const full = prefix + ':' + k;
let unconfirmed = true;
try { unconfirmed = bigReadUnconfirmed(full); } catch (e) { unconfirmed = false; }
if (!unconfirmed) {
try { if (cb) cb(); } catch (e1) {}
return;
}
try { bigMissRehydrate(full); } catch (e2) {}
try {
Promise.resolve(bigHydAsk(full)).then(function (st) {
if (st !== 'ok') return;
try { if (cb) cb(); } catch (e3) {}
}, function () {});
} catch (e4) {}
},
set(k, v) {
const key = prefix + ':' + k;
if (!memoryCache) memoryCache = {};
memoryCache[key] = v;
try { delete _wrjReplayed[key]; } catch (e0) {}
try { bigIdxTrack(key, v); } catch (e) {}
let _wrjT = null; // FIX 2026-09-25 #1257c：标记不再随写同步落——值事务提交回执到点才补记（见下方 idbSet 处与 wrjRecord 尾注）
try { _wrjT = wrjRecord(key, v); } catch (e) {}
const big = typeof v === 'string' && v.length > LS_BIG_LIMIT;
if (!big) {
try {
localStorage.setItem(key, v);
lsDirtyDel(key); // 写成功 → 清除脏标记
} catch (e) {
lsDirtyAdd(key); // 写失败 → 标记：回填时该键以 IDB 为准
}
} else {
try { if (window.__mochiPhase) window.__mochiPhase('idb-big:' + String(k).slice(0, 18)); } catch (e0) {}
try { localStorage.removeItem(key); } catch (e) {}
}
try {
if (window.idbSet) {
const _p = window.idbSet(key, v);
if (_wrjT && _p && _p.then) _p.then(function (ok) { if (ok) wrjMark(key, _wrjT); }, function () {});
else if (_wrjT) wrjMark(key, _wrjT);
}
} catch (e) {}
},
remove(k) {
const key = prefix + ':' + k;
if (memoryCache) delete memoryCache[key];
try { localStorage.removeItem(key); } catch (e) {}
try { wrjForget(key); } catch (e) {}
if (_bigIdx[key] !== undefined) { delete _bigIdx[key]; bigIdxSave(); }
try { if (window.idbDelete) window.idbDelete(key); } catch (e) {}
}
};
};
window.idbMemoStats = function (topN) {
try {
if (!memoryCache) return { n: 0, bytes: 0, top: [] };
const arr = Object.keys(memoryCache).map(function (k) {
const v = memoryCache[k];
const len = typeof v === 'string' ? v.length : (_bigIdx[k] || -1);
return { k: k, len: len };
});
let total = 0;
arr.forEach(function (e) { if (e.len > 0) total += e.len; });
arr.sort(function (a, b) { return b.len - a.len; });
return { n: arr.length, bytes: total, top: arr.slice(0, topN || 6) };
} catch (e) { return { n: 0, bytes: 0, top: [] }; }
};
window.idbMemoDrop = function (key) {
try {
if (memoryCache) delete memoryCache[key];
if (_bigIdx[key] !== undefined) { delete _bigIdx[key]; bigIdxSave(); }
} catch (e) {}
};
var MEMO_BG_DROP_BYTES = 256 * 1024; // 单键 ≥256KB 即在切后台时放掉；与 lsBig 同一量级
window.idbMemoReleaseBig = function (minBytes) {
try {
if (!memoryCache) return 0;
var lim = (typeof minBytes === 'number' && minBytes > 0) ? minBytes : MEMO_BG_DROP_BYTES;
var dropped = 0;
for (var k in memoryCache) {
if (!Object.prototype.hasOwnProperty.call(memoryCache, k)) continue;
var v = memoryCache[k];
var len = (typeof v === 'string') ? v.length : (_bigIdx[k] || -1);
if (len > 0 && len >= lim) { delete memoryCache[k]; _memoBlind[k] = true; dropped++; }
}
return dropped;
} catch (e) { return 0; }
};
(function () {
var onBg = function () { try { if (window.idbMemoReleaseBig) window.idbMemoReleaseBig(); } catch (e1) {} };
try { document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') onBg(); }); } catch (e2) {}
try { window.addEventListener('pagehide', onBg); } catch (e3) {}
})();
window.idbGetCached = function (key) {
if (memoryCache && Object.prototype.hasOwnProperty.call(memoryCache, key)) return memoryCache[key];
return undefined;
};
function isChatMsgsKey(k) {
if (!k || typeof k !== 'string') return false;
if (k.indexOf('xy-home-v2:') !== 0) return false;
const tail = k.slice('xy-home-v2:'.length);
if (tail === 'chat-arch' || /^[^:]+:chat-arch$/.test(tail)) return true;
return tail === 'chat-msgs' || /^[^:]+:chat-msgs$/.test(tail);
}
function isGroupMsgsKey(k) {
if (!k || typeof k !== 'string') return false;
return k === 'xy-home-v2:group-chat-msgs' || /^xy-home-v2:gc-msgs-.+$/.test(k);
}
const DATA_PENDING_CEILING_MS = 120000;
window.mochiDataState = function () {
if (window.__mochiDataReady) return 'ready';
try {
if (window.__mochiLoadT && Date.now() - window.__mochiLoadT > DATA_PENDING_CEILING_MS) return 'timeout';
} catch (e) {}
try { if (window.__mochiDataSlow) return 'slow'; } catch (e) {}
return 'loading';
};
window.mochiDataPending = function () {
const s = window.mochiDataState();
return s === 'loading' || s === 'slow';
};
window.mochiLoadingText = function () { return '正在读取…'; };
window.mochiLoadingHtml = function (what) {
return '<div class="mochi-data-loading">' + (what || '内容') + '还在读取，稍候会自动刷新</div>';
};
const HIST_FOLD_OPEN = {};
function histFoldRemember(e) {
try {
const el = e.target;
if (!el || el.tagName !== 'DETAILS' || !el.getAttribute) return;
const fk = el.getAttribute('data-hist-fold');
if (!fk) return;
HIST_FOLD_OPEN[fk] = el.open ? 1 : 0;
} catch (err) {}
}
if (!window.__mochiHistFoldBound) {
window.__mochiHistFoldBound = 1;
try { document.addEventListener('toggle', histFoldRemember, true); } catch (err) {}
}
window.mochiHistFold = function (items, opts) {
const o = opts || {};
const list = (Array.isArray(items) ? items : []).filter(x => x && typeof x.html === 'string');
if (!list.length) return o.empty || '';
const dayKey = (t) => { const d = new Date(t); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const today = dayKey(Date.now());
const todayItems = [], months = {}, monthKeys = [];
list.slice().sort((a, b) => (b.ts || 0) - (a.ts || 0)).forEach(x => {
const dk = x.ts ? dayKey(x.ts) : '';
if (dk === today) { todayItems.push(x); return; }
const d = x.ts ? new Date(x.ts) : null;
const mk = d ? d.getFullYear() + '-' + (d.getMonth() + 1) : 'none';
if (!months[mk]) { months[mk] = { label: d ? d.getFullYear() + '年' + (d.getMonth() + 1) + '月' : '更早', rank: d ? d.getFullYear() * 12 + d.getMonth() : -1, days: {}, dayKeys: [] }; monthKeys.push(mk); }
const m = months[mk], key = dk || 'none';
if (!m.days[key]) { m.days[key] = { label: d ? mochiHistDayLabel(d) : '更早', items: [] }; m.dayKeys.push(key); }
m.days[key].items.push(x);
});
monthKeys.sort((a, b) => months[b].rank - months[a].rank);
let html = todayItems.length ? todayItems.map(x => x.html).join('') : (o.todayEmpty || '');
const fkBase = (typeof o.key === 'string' && o.key) ? o.key : 'hist';
return html + monthKeys.map(mk => {
const m = months[mk];
const cnt = m.dayKeys.reduce((n, k) => n + m.days[k].items.length, 0);
const fk = fkBase + '|' + mk;
return '<details class="dc-h-more"' + (HIST_FOLD_OPEN[fk] ? ' open' : '') + ' data-hist-fold="' + fk + '"><summary class="dc-h-more-sum">' + m.label + '<span class="dc-h-more-cnt">' + cnt + ' 条</span></summary><div class="dc-h-more-body">' +
m.dayKeys.map(dk => '<div class="dc-h-day"><div class="dc-h-day-label">' + m.days[dk].label + '</div>' + m.days[dk].items.map(x => x.html).join('') + '</div>').join('') +
'</div></details>';
}).join('');
};
function mochiHistDayLabel(d) {
const now = new Date(), t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const one = 864e5, d0 = new Date(d.getFullYear(), d.getMonth(), d.getDate());
const diff = Math.round((t - d0) / one);
if (diff === 1) return '昨天';
if (diff === 2) return '前天';
const md = (d.getMonth() + 1) + '月' + d.getDate() + '日';
return d.getFullYear() === now.getFullYear() ? md : d.getFullYear() + '年' + md;
}
window.mochiHistDel = function (key, label) {
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
return '<button type="button" class="hist-del" data-hist-del="' + esc(key) + '" data-hist-label="' + esc(label) + '"' +
' style="float:right;margin:0 0 2px 8px;border:0;background:none;color:inherit;opacity:.42;font-size:11px;font-weight:400;padding:2px 2px;cursor:pointer">删除</button>';
};
window.mochiHistDelBind = function (el, opts) {
const o = opts || {};
if (!el || el.__mochiHistDelBound || typeof o.onDel !== 'function') return;
el.__mochiHistDelBound = 1;
el.addEventListener('click', function (e) {
const btn = e.target && e.target.closest ? e.target.closest('.hist-del') : null;
if (!btn || !el.contains(btn)) return;
e.preventDefault(); e.stopPropagation();
const key = btn.getAttribute('data-hist-del') || '';
const label = btn.getAttribute('data-hist-label') || '';
if (typeof window.mochiDataPending === 'function' && window.mochiDataPending()) {
try { if (typeof window.toast === 'function') window.toast('记录还在读取，稍等一下再删'); } catch (er) {}
return;
}
if (typeof window.openModal !== 'function') { try { o.onDel(key); } catch (er) {} return; }
window.openModal(o.title || '删除这条记录？', '', function (v) {
if (v === 'ok') { try { o.onDel(key); } catch (er) {} }
}, { noInput: true, staticText: label ? ('「' + label + '」') : (o.what || '这一条') });
}, true); // 捕获阶段：心意柜这类「整行本身可点开详情」的列表，必须抢在行自己的 click 之前拦下，
};
window.mochiOnDataReady = function (fn) {
if (window.mochiDataState() === 'ready') {
try { setTimeout(function () { try { fn(); } catch (e) {} }, 0); } catch (e) {}
}
try {
document.addEventListener('mochi-restore-done', function () { try { fn(); } catch (e) {} });
} catch (e) {}
};
window.idbRestore = function (uidPrefix) {
let readySent = false;
const sendReady = function () {
if (readySent) return;
readySent = true;
try { window.__mochiDataReady = true; } catch (e) {}
try { document.dispatchEvent(new Event('mochi-restore-done')); } catch (e) {}
};
let finished = false;
const finish = function () {
if (finished) return;
finished = true;
clearTimeout(safety);
sendReady();
};
const safety = setTimeout(function () {
if (finished) return;
try { window.__mochiDataSlow = true; } catch (e) {}
try { document.dispatchEvent(new Event('mochi-restore-slow')); } catch (e) {}
}, 12000);
let listTries = 0;
const LIST_BACKOFF = [4000, 10000, 20000, 40000, 70000];
const readKeyList = function () {
return window.idbListKeys().then(function (keys) {
if (keys !== null) return keys;
if (finished || listTries >= LIST_BACKOFF.length) return null;
const wait = LIST_BACKOFF[listTries++];
try { if (window.__mochiPhase) window.__mochiPhase('restore-list-retry:' + listTries); } catch (e) {}
return new Promise(function (r) { setTimeout(r, wait); }).then(readKeyList);
});
};
Promise.all([readKeyList(), window.idbGet(LS_DIRTY_KEY)]).then(res => {
const keys = res[0];
try {
const arr = JSON.parse(res[1] || '[]');
if (Array.isArray(arr) && arr.length) {
if (!_lsDirtyKeys) _lsDirtyKeys = new Set();
arr.forEach(k => { if (k) _lsDirtyKeys.add(k); });
try { sessionStorage.setItem(LS_DIRTY_KEY, JSON.stringify(Array.from(_lsDirtyKeys))); } catch (e) {}
}
} catch (e) {}
if (keys === null) return;
if (!keys.length) { finish(); return; }
const need = (keys || []).filter(k =>
k.indexOf(uidPrefix) === 0 &&
k !== LS_DIRTY_KEY && // 脏键索引自身不回填
k.indexOf(uidPrefix + 'music-file:') !== 0 &&
k.indexOf(uidPrefix + 'media:') !== 0 &&
!isChatMsgsKey(k) &&
!isGroupMsgsKey(k) &&
k !== 'xy-home-v2:__auto-backup-snapshot' &&
k.indexOf('__wr-j:') < 0 &&
k !== 'xy-home-v2:call-active' &&
k !== BIG_IDX_KEY);
if (!need.length) { finish(); return; }
const deviceGB = (function () { try { return navigator.deviceMemory || 8; } catch (e) { return 8; } })();
const BIG_BUDGET = (deviceGB <= 4 ? 12 : 24) * 1024 * 1024;
let bigBudgetUsed = 0;
let budgetWarned = false;
window.__xyIdbDeferredKeys = [];
const neverRead = [], knownBig = [], rest = [];
need.forEach(function (k) {
const sz = _bigIdx[k];
if (typeof sz === 'number' && sz > LS_BIG_LIMIT) {
if (sz > BIG_BUDGET) neverRead.push(k);
else knownBig.push(k);
} else rest.push(k);
});
if (neverRead.length) {
budgetWarned = true;
neverRead.forEach(function (k) { window.__xyIdbDeferredKeys.push(k); });
try { console.info('[mochi] 启动回填：' + neverRead.length + ' 个超大键跳过加载（单键超 ' + Math.round(BIG_BUDGET / 1048576) + 'MB 预算），需要时可用 idbHydrateKey(键名) 按需取回'); } catch (e) {}
}
function retainValue(k, v) {
if (v === undefined || v === null) return false;
if (memoryCache && (k in memoryCache)) {
if (!wrjReplayOverride(k)) return false;
}
if (typeof v !== 'string') {
const estObj = (x, d) => {
if (typeof x === 'string') return x.length;
if (!x || typeof x !== 'object') return 32;
if (d > 4) return 64;
let s = 0;
if (Array.isArray(x)) { for (let i = 0; i < x.length; i++) s += estObj(x[i], d + 1); return s + 16; }
for (const kk in x) { try { s += estObj(x[kk], d + 1); } catch (e2) {} }
return s + 64;
};
const nObj = estObj(v, 0);
if (nObj > LS_BIG_LIMIT) {
try { if (_bigIdx[k] !== nObj) { _bigIdx[k] = nObj; bigIdxSave(); } } catch (e0) {}
if (nObj > BIG_BUDGET || bigBudgetUsed + nObj > BIG_BUDGET) {
window.__xyIdbDeferredKeys.push(k);
if (!budgetWarned) { budgetWarned = true; try { console.info('[mochi] 启动回填：大键驻留超预算(' + Math.round(BIG_BUDGET / 1048576) + 'MB)，超出部分本会话挂起，可随时 idbHydrateKey(键名) 按需取回'); } catch (e0) {} }
return false;
}
bigBudgetUsed += nObj;
if (!memoryCache) memoryCache = {};
memoryCache[k] = v;
return true;
}
}
let str = typeof v === 'string' ? v : JSON.stringify(v);
let lsVal = null;
try { lsVal = localStorage.getItem(k); } catch (e) {}
if (lsVal !== null && !lsUntrusted(k)) {
str = lsVal;
}
try { if (str.length > LS_BIG_LIMIT) { if (_bigIdx[k] !== str.length) { _bigIdx[k] = str.length; bigIdxSave(); } } else if (_bigIdx[k] !== undefined) { delete _bigIdx[k]; bigIdxSave(); } } catch (e) {}
if (str.length > LS_BIG_LIMIT) {
if (str.length > BIG_BUDGET || bigBudgetUsed + str.length > BIG_BUDGET) {
window.__xyIdbDeferredKeys.push(k);
if (!budgetWarned) {
budgetWarned = true;
try { console.info('[mochi] 启动回填：大键驻留超预算(' + Math.round(BIG_BUDGET / 1048576) + 'MB)，超出部分本会话挂起，可随时 idbHydrateKey(键名) 按需取回'); } catch (e) {}
}
return false;
}
bigBudgetUsed += str.length;
}
if (!memoryCache) memoryCache = {};
memoryCache[k] = str;
if (str.length > LS_BIG_LIMIT) return true;
try {
if (!localStorage.getItem(k)) localStorage.setItem(k, str);
} catch (e) {}
return true;
}
const soloQueue = knownBig.map(function (k) { return [k]; });
let restIdx = 0;
let curBatch = 1;
let smallStreak = 0;
function takeUnit() {
if (soloQueue.length) return soloQueue.shift();
if (restIdx >= rest.length) return null;
const u = rest.slice(restIdx, restIdx + curBatch);
restIdx += u.length;
return u;
}
function processBatch() {
if (finished) return;
const unit = takeUnit();
if (!unit) { finish(); return; }
window.idbGetMany(unit).then(map => {
let bytes = 0, allSmall = true;
unit.forEach(k => { const v = map[k]; if (typeof v === 'string') { bytes += v.length; if (v.length > 65536) allSmall = false; } });
try { unit.forEach(function (k) { if (!(k in map) && window.__xyIdbDeferredKeys.indexOf(k) < 0) window.__xyIdbDeferredKeys.push(k); }); } catch (e0) {}
unit.forEach(k => { retainValue(k, map[k]); map[k] = null; });
if (bytes > 2 * 1048576) { curBatch = 1; smallStreak = 0; }
else if (allSmall && ++smallStreak >= 10 && curBatch === 1) { curBatch = 4; smallStreak = 0; }
setTimeout(processBatch, 0); // 让出主线程，下一批
}).catch(() => {
try { unit.forEach(function (k) { if (window.__xyIdbDeferredKeys.indexOf(k) < 0) window.__xyIdbDeferredKeys.push(k); }); } catch (e0) {}
setTimeout(processBatch, 0);
});
}
setTimeout(processBatch, 0);
}).catch(() => { finish(); });
};
window.idbHydrateKey = function (key) {
return open().then(db => new Promise((resolve) => {
let done = false;
let timer = null;
function finish(val) { if (done) return; done = true; if (timer) clearTimeout(timer); resolve(val); }
function run() {
try {
const tx = db.transaction(STORE, 'readonly');
const req = tx.objectStore(STORE).get(key);
req.onsuccess = () => {
const _rK = reqResultSafe(req);
if (!_rK.ok) {
if (connLost(_rK.e)) dbPromise = null;
if (!retried) {
retried = true;
dbPromise = null;
open().then(function (db2) { db = db2; run(); }).catch(function () { finish(undefined); });
return;
}
finish(undefined);
return;
}
finish(_rK.v === undefined ? null : _rK.v);
};
req.onerror = () => { if (connLost(req.error)) dbPromise = null; finish(undefined); };
} catch (e) { if (connLost(e)) dbPromise = null; finish(undefined); }
}
let retried = false;
timer = setTimeout(function () {
if (done) return;
if (!retried) {
retried = true;
dbPromise = null;
open().then(function (db2) { db = db2; run(); timer = setTimeout(function () { dbPromise = null; finish(undefined); }, 8000); }).catch(function () { finish(undefined); });
return;
}
dbPromise = null;
finish(undefined);
}, 6000);
run();
})).then(v => {
if (v === null) return null;
if (v === undefined) return false;
if (!(memoryCache && (key in memoryCache)) || wrjReplayUnvouched(key)) {
if (typeof v !== 'string') {
const estObj = (x, d) => {
if (typeof x === 'string') return x.length;
if (!x || typeof x !== 'object') return 32;
if (d > 4) return 64;
let s = 0;
if (Array.isArray(x)) { for (let i = 0; i < x.length; i++) s += estObj(x[i], d + 1); return s + 16; }
for (const kk in x) { try { s += estObj(x[kk], d + 1); } catch (e2) {} }
return s + 64;
};
const nObj = estObj(v, 0);
if (nObj > LS_BIG_LIMIT) {
if (!memoryCache) memoryCache = {};
memoryCache[key] = v;
try { if (_bigIdx[key] !== nObj) { _bigIdx[key] = nObj; bigIdxSave(); } } catch (e0) {}
const di0 = window.__xyIdbDeferredKeys;
if (Array.isArray(di0)) { const i0 = di0.indexOf(key); if (i0 >= 0) di0.splice(i0, 1); }
return true;
}
}
let str = typeof v === 'string' ? v : JSON.stringify(v);
let lsVal = null;
try { lsVal = localStorage.getItem(key); } catch (e) {}
if (lsVal !== null && !lsUntrusted(key)) {
str = lsVal;
}
if (!memoryCache) memoryCache = {};
memoryCache[key] = str;
try { if (str.length > LS_BIG_LIMIT) { if (_bigIdx[key] !== str.length) { _bigIdx[key] = str.length; bigIdxSave(); } } } catch (e) {}
if (str.length <= LS_BIG_LIMIT) { try { if (!localStorage.getItem(key)) localStorage.setItem(key, str); } catch (e) {} }
}
const di = window.__xyIdbDeferredKeys;
if (Array.isArray(di)) { const i = di.indexOf(key); if (i >= 0) di.splice(i, 1); }
return true;
}).catch(() => false);
};
const bigHydInflight = {};   // 完整键名 -> 进行中的取回（同键并发合流，不重复读 MB 级值）
function bigHydAsk(full) {
if (bigHydInflight[full]) return bigHydInflight[full];
if (typeof window.idbHydrateKey !== 'function') return Promise.resolve('unknown');
bigHydInflight[full] = Promise.resolve(window.idbHydrateKey(full)).then((v) => {
delete bigHydInflight[full];
if (v === true) return 'ok';
if (v === null) { bigHydAbsent[full] = true; return 'absent'; }
return 'unknown';
}).catch(() => { delete bigHydInflight[full]; return 'unknown'; });
return bigHydInflight[full];
}
window.idbBigKeyCandidates = function (relKey) {
if (typeof relKey === 'string' && relKey.indexOf('xy-home-v2:') === 0) return [relKey];
let prefix = 'xy-home-v2:default';
try { if (window.activePrefix) prefix = window.activePrefix() || prefix; } catch (e) {}
const out = [prefix + ':' + relKey];
try {
const legacy = 'xy-home-v2:' + relKey;
if ((!window.__activeCid || window.__activeCid === 'default') && out.indexOf(legacy) < 0) out.push(legacy);
} catch (e) {}
return out;
};
window.idbBigIdxSize = function (relKey) {
if (typeof relKey !== 'string' || !relKey) return undefined;
let cands = [];
try { cands = window.idbBigKeyCandidates(relKey) || []; } catch (e) {}
for (let i = 0; i < cands.length; i++) {
const n = _bigIdx[cands[i]];
if (typeof n === 'number' && n > 0) return n;
}
return undefined;
};
window.idbEnsureBigKey = function (relKey) {
if (typeof relKey !== 'string' || !relKey) return Promise.resolve('unknown');
const hyd = window.idbHydrateKey;
if (typeof hyd !== 'function') return Promise.resolve('unknown');
const cands = window.idbBigKeyCandidates(relKey);
let sawAbsent = false, sawUnknown = false;
const step = (i) => {
if (i >= cands.length) return Promise.resolve(sawAbsent && !sawUnknown ? 'absent' : 'unknown');
const full = cands[i];
if (bigHydAbsent[full]) { sawAbsent = true; return step(i + 1); }
const settle = (r) => {
if (r === 'ok') return 'ok';
if (r === 'absent') sawAbsent = true; else sawUnknown = true;
return step(i + 1);
};
if (bigHydInflight[full]) return bigHydInflight[full].then(settle);
return bigHydAsk(full).then(settle);
};
return step(0);
};
window.idbResetBigKeyProbe = function () {
try { for (const k in bigHydAbsent) delete bigHydAbsent[k]; } catch (e) {}
try { for (const k in bigHydInflight) delete bigHydInflight[k]; } catch (e) {}
};
window.idbBigKeyLanded = function (relKey, gap) {
if (typeof relKey !== 'string' || !relKey || typeof window.idbHasKey !== 'function') return Promise.resolve('unknown');
let full = '';
try { full = (window.idbBigKeyCandidates(relKey) || [])[0] || ''; } catch (e) {}
if (!full) return Promise.resolve('unknown');
const lsHeld = (() => {
try { return _bigIdx[full] === undefined && localStorage.getItem(full) !== null && !(_lsDirtyKeys && _lsDirtyKeys.has(full)); } catch (e) { return false; }
})();
if (lsHeld) return Promise.resolve('landed');
const once = () => Promise.resolve(window.idbHasKey(full)).then(
(h) => (h === true ? 'landed' : (h === false ? 'missing' : 'unknown')), () => 'unknown');
return once().then((r) => {
if (r !== 'missing') return r;
return new Promise((res) => { setTimeout(() => res(once()), gap || 1200); });
});
};
const WRJ_KEY = 'xy-home-v2:__wr-journal';
const WRJ_MARK = 'xy-home-v2:__wr-j:';
const WRJ_MAX = 24;              // 条数上限（#960：40→24，覆盖窗口仍远大于 IDB 标记 150ms 冲刷节奏）
const WRJ_BUDGET = 64 * 1024;    // 值+键字符总量上限（#960：128→64KB 且预算计入键名/结构开销——原口径漏算键名，实测「128KB 预算」产出 183.7KB 包；每次小键写入都整包 stringify+同步写 LS，包越大人越容易掉帧）
const WRJ_VAL_LIMIT = 64 * 1024; // 单值超过不记录（大键有自己的恢复路径）
let _wrj = null;                 // [{k, v, t}]，按 key 去重、最新在前
let _wrjTimes = {};              // key -> 最近一次已知写入时间（回放/合并/本会话写入共用）
let _wrjMerged = false;
let _wrjStranded = false;        // 日志这一路落盘被拒过＝这本账冻结了，不再充当权威
let _wrjStrandedN = 0;           // 被拒次数（只给诊断单看现场）
const _wrjReplayed = {};         // key -> true：memoryCache 里这一键来自冻结日志的回放（不是本会话写的）
function wrjReplayUnvouched(key) { return !!(_wrjStranded && _wrjReplayed[key]); }
function wrjReplayOverride(key) {
if (!wrjReplayUnvouched(key)) return false;
delete _wrjReplayed[key]; // 库里的权威值已经接管这一键
return true;
}
window.__wrjDiag = function () {
let n = 0; for (const k in _wrjReplayed) n++;
return { stranded: _wrjStranded, rej: _wrjStrandedN, replayed: n };
};
function wrjLoad(raw) {
try {
const a = JSON.parse(raw || '[]');
return Array.isArray(a) ? a.filter(function (e) { return e && typeof e.k === 'string' && typeof e.v === 'string' && typeof e.t === 'number'; }) : [];
} catch (e) { return []; }
}
function wrjLsRaw() { try { return localStorage.getItem(WRJ_KEY); } catch (e) { return null; } }
let _wrjPersistT = null;
const WRJ_FLUSH_MS = 200, WRJ_BUSY_CAP = 1200;
let _wrjDue = 0, _wrjCap = 0;
function wrjBusy() {
try { return !!(window.__mochiInteracting && window.__mochiInteracting()); } catch (e) { return false; }
}
let _wrjLanded = null;             // 上一次真的写进 localStorage 的那份序列化串
function wrjPersistFlush() {
if (_wrjPersistT) { clearTimeout(_wrjPersistT); _wrjPersistT = null; }
_wrjDue = 0; _wrjCap = 0; // #1206 回看/落盘一并作废，下一次排程重新起表
let s;
try { s = JSON.stringify(_wrj || []); } catch (e0) { return; }
if (s === _wrjLanded) return;    // 内容没变＝库里那份就是它，不必再同步重写一整本
try { if (window.__mochiPhase) window.__mochiPhase('wrj-journal'); } catch (e1) {}
try { localStorage.setItem(WRJ_KEY, s); _wrjLanded = s; } catch (e2) {}
if (_wrjLanded !== s) { _wrjStranded = true; _wrjStrandedN++; }
}
function wrjPersistAt() {
_wrjPersistT = null;
const now = Date.now();
if (wrjBusy() && now < _wrjCap) { _wrjPersistT = setTimeout(wrjPersistAt, 150); return; }
wrjPersistFlush();
}
function wrjPersist() {
if (_wrjPersistT) return;
const now = Date.now();
if (!_wrjDue) _wrjDue = now + WRJ_FLUSH_MS;
if (!_wrjCap) _wrjCap = now + WRJ_BUSY_CAP;
_wrjPersistT = setTimeout(wrjPersistAt, Math.max(0, Math.min(_wrjDue, _wrjCap) - now));
}
const WRJ_MARK_FLUSH_MS = 150;
let _wrjMarkBuf = new Map(); // 完整标记键 -> t
let _wrjMarkT = null;
let _wrjMarkDue = 0, _wrjMarkCap = 0; // #1206 让路用的到期点/硬上限（0＝未排程）
function wrjMarkFlush() {
if (_wrjMarkT) { clearTimeout(_wrjMarkT); _wrjMarkT = null; }
_wrjMarkDue = 0; _wrjMarkCap = 0;
if (!_wrjMarkBuf.size) return;
const pairs = [];
_wrjMarkBuf.forEach(function (t, k) { pairs.push({ k: k, v: t }); });
_wrjMarkBuf.clear();
try {
if (window.idbSetAll) {
window.idbSetAll(pairs).then(function (ok) {
if (ok) return;
pairs.forEach(function (p) { try { if (window.idbSet) window.idbSet(p.k, p.v); } catch (e2) {} });
}).catch(function () {});
return;
}
} catch (e) {}
pairs.forEach(function (p) { try { if (window.idbSet) window.idbSet(p.k, p.v); } catch (e2) {} });
}
function wrjMarkSchedule() {
if (_wrjMarkT) return;
const now = Date.now();
if (!_wrjMarkDue) _wrjMarkDue = now + WRJ_MARK_FLUSH_MS;
if (!_wrjMarkCap) _wrjMarkCap = now + WRJ_BUSY_CAP;
_wrjMarkT = setTimeout(wrjMarkAt, Math.max(0, Math.min(_wrjMarkDue, _wrjMarkCap) - now));
}
function wrjMarkAt() {
_wrjMarkT = null;
const now = Date.now();
if (wrjBusy() && now < _wrjMarkCap) { _wrjMarkT = setTimeout(wrjMarkAt, 150); return; }
wrjMarkFlush();
}
function wrjMark(key, t) {
_wrjMarkBuf.set(WRJ_MARK + key, t);
wrjMarkSchedule();
}
function wrjUnmark(key) {
_wrjMarkBuf.delete(WRJ_MARK + key); // 还没落库的标记直接撤销，省一个删除事务
try { if (window.idbDelete) window.idbDelete(WRJ_MARK + key); } catch (e) {}
}
function wrjRecord(key, v) {
if (!key || key === WRJ_KEY || key.indexOf('__') >= 0) return;
if (isChatMsgsKey(key) || /:chat-meta$/.test(key) || key.indexOf('music-file:') >= 0) return;
if (typeof v === 'string' && v.length > WRJ_VAL_LIMIT) { wrjForget(key); return; }
if (typeof v !== 'string') return;
if (!_wrj) _wrj = wrjLoad(wrjLsRaw());
const t = Date.now();
_wrj = _wrj.filter(function (e) { return e.k !== key; });
_wrj.unshift({ k: key, v: v, t: t });
let chars = 0, cut = _wrj.length;
for (let i = 0; i < _wrj.length; i++) {
chars += _wrj[i].v.length + _wrj[i].k.length + 24; // #960：键名+结构开销一并计入，预算才真实约束产物大小
if (i >= WRJ_MAX || chars > WRJ_BUDGET) { cut = i; break; }
}
if (cut < _wrj.length) _wrj.length = cut;
_wrjTimes[key] = t;
wrjPersist();
return t; // FIX 2026-09-25 #1257b：只报时间戳、不再当场 wrjMark——标记由调用方在值事务提交回执后补记（见 xyStore.set）；删掉这层交接＝「旧值+新标记」自愈反噬复发
}
function wrjForget(key) {
if (!_wrj) _wrj = wrjLoad(wrjLsRaw());
const before = _wrj.length;
_wrj = _wrj.filter(function (e) { return e.k !== key; });
_wrjTimes[key] = Date.now();
if (_wrj.length !== before) wrjPersist();
wrjUnmark(key);
}
try {
document.addEventListener('visibilitychange', function () {
try { if (document.visibilityState === 'hidden') { wrjMarkFlush(); wrjPersistFlush(); } } catch (e) {}
});
} catch (e) {}
try { if (window.addEventListener) window.addEventListener('pagehide', function () { try { wrjMarkFlush(); wrjPersistFlush(); } catch (e) {} }); } catch (e) {}
function wrjReplay(entries) {
if (!entries || !entries.length) return 0;
if (!memoryCache) memoryCache = {};
let n = 0;
let _wrjDirtyTouched = false;
entries.forEach(function (e) {
if ((_wrjTimes[e.k] || 0) >= e.t) return;
_wrjTimes[e.k] = e.t;
if (memoryCache[e.k] === e.v) return;
memoryCache[e.k] = e.v;
if (_wrjStranded) {
_wrjReplayed[e.k] = true;
try {
if (!_lsDirtyKeys) _lsDirtyKeys = new Set();
if (!_lsDirtyKeys.has(e.k)) { _lsDirtyKeys.add(e.k); _wrjDirtyTouched = true; }
} catch (e3) {}
} else {
try { if (e.v.length <= LS_BIG_LIMIT) localStorage.setItem(e.k, e.v); } catch (e2) {}
}
if (!WRJ_REPLAY_NO_IDB) { try { if (window.idbSet) window.idbSet(e.k, e.v); } catch (e2) {} }
n++;
});
if (_wrjDirtyTouched) { try { lsDirtySave(); } catch (e4) {} } // #1335g：整场回放只落一次盘
return n;
}
var WRJ_REPLAY_NO_IDB = true;
function wrjBootCommitProbe() {
const entries = wrjLoad(wrjLsRaw());
_wrj = entries;
let payload = '';
try { payload = JSON.stringify(entries); } catch (e) { return entries; }
if (!payload || payload === '[]') return entries; // 空账本无所谓落不落盘
try {
localStorage.setItem(WRJ_KEY + ':probe', payload);
localStorage.removeItem(WRJ_KEY + ':probe');
} catch (e) { _wrjStranded = true; _wrjStrandedN++; try { localStorage.removeItem(WRJ_KEY + ':probe'); } catch (e2) {} }
return entries;
}
try { wrjReplay(wrjBootCommitProbe()); } catch (e) {}
let _wrjMergeTries = 0;
let _wrjMergeBusy = false;
function wrjMergeRetry() {
_wrjMergeBusy = false; // 各失败路径统一在此解锁，重试才能重新进入
if (_wrjMerged || _wrjMergeTries >= 5) return;
_wrjMergeTries++;
setTimeout(function () { try { wrjMergeFromIdb(); } catch (e) {} }, 10000);
}
function wrjMergeFromIdb() {
if (_wrjMerged || _wrjMergeBusy) return;
if (!window.idbListKeys || !window.idbGetMany) return;
_wrjMergeBusy = true;
window.idbListKeys().then(function (keys) {
if (!keys) { wrjMergeRetry(); return; }
const marked = keys.filter(function (k) { return String(k).indexOf(WRJ_MARK) === 0; });
if (!marked.length) { _wrjMergeBusy = false; _wrjMerged = true; return; }
window.idbGetMany(marked).then(function (marks) {
const cand = marked.filter(function (mk) {
const t = marks[mk];
const full = String(mk).slice(WRJ_MARK.length);
return typeof t === 'number' && t > (_wrjTimes[full] || 0);
});
if (!cand.length) {
const anyTs = marked.some(function (mk) { return typeof marks[mk] === 'number'; });
if (!anyTs) { wrjMergeRetry(); return; } // 有标记却全读不到数值＝这轮没读到，不是真没有
_wrjMergeBusy = false; _wrjMerged = true; // 标记都在但都不比已知写入新＝确实无可修
return;
}
_wrjMergeBusy = false; _wrjMerged = true;
window.idbGetMany(cand.map(function (mk) { return String(mk).slice(WRJ_MARK.length); })).then(function (vals) {
if (!memoryCache) memoryCache = {};
let healed = 0;
cand.forEach(function (mk) {
const full = String(mk).slice(WRJ_MARK.length);
const v = vals[full];
if (typeof v !== 'string' || v.length > WRJ_VAL_LIMIT) return;
_wrjTimes[full] = marks[mk];
if (memoryCache[full] === v) return;
memoryCache[full] = v;
try { if (v.length <= LS_BIG_LIMIT) localStorage.setItem(full, v); } catch (e2) {}
healed++;
});
if (healed > 0) {
try { document.dispatchEvent(new Event('mochi-wrj-heal')); } catch (e2) {}
}
});
});
}).catch(function () { wrjMergeRetry(); });
}
document.addEventListener('mochi-restore-done', wrjMergeFromIdb);
setTimeout(wrjMergeFromIdb, 15000); // restore 整体挂起时的兜底（正常走 mochi-restore-done，_wrjMerged 防重入）
window.__mochiLoadT = Date.now();
try { window.idbRestore('xy-home-v2:'); } catch (e) {}
try {
if (!sessionStorage.getItem('xy-ls-big-migrated')) {
let moved = 0;
const bigKeys = [];
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (!k || k.indexOf('xy-home-v2:') !== 0) continue;
if (isChatMsgsKey(k)) continue;
if (isGroupMsgsKey(k)) continue;
if (k === 'xy-home-v2:__auto-backup-snapshot') continue;
const v = localStorage.getItem(k);
if (v && v.length > LS_BIG_LIMIT) bigKeys.push(k);
}
(async () => {
let moved = 0;
for (const k of bigKeys) {
const v = localStorage.getItem(k);
if (!v) continue;
try {
const ok = await window.idbSet(k, v);
if (ok) {
if (!memoryCache) memoryCache = {};
memoryCache[k] = v;
try { localStorage.removeItem(k); } catch (e) {}
moved++;
} else {
setTimeout(async function () {
try {
const v2 = localStorage.getItem(k);
if (!v2) return;
const ok2 = await window.idbSet(k, v2);
if (ok2) {
if (!memoryCache) memoryCache = {};
memoryCache[k] = v2;
try { localStorage.removeItem(k); } catch (e) {}
}
} catch (e) {}
}, 5000);
}
} catch (e) {}
}
if (moved > 0) { try { sessionStorage.setItem('xy-ls-big-migrated', '1'); } catch (e) {} }
})();
}
} catch (e) {}
window.idbBigSize = function (key) {
try { const s = _bigIdx[key]; return typeof s === 'number' ? s : null; } catch (e) { return null; }
};
let _lsSweepDone = false;
let _lsSweepFail = false;
let _lsSweepTries = 0;
function lsResidueSweep() {
if (_lsSweepDone) return;
_lsSweepDone = true;
_lsSweepFail = false;
if (!window.idbGet || !window.idbSet) return;
const markFail = function () { _lsSweepFail = true; };
let names = [];
try { names = Object.keys(localStorage); } catch (e) { return; }
const cands = names.filter(function (k) {
if (typeof k !== 'string' || k.indexOf('xy-home-v2:') !== 0) return false;
if (isChatMsgsKey(k)) return false;                  // 聊天 LS 快照是唯一备份，绝不动
if (k.indexOf('music-file:') >= 0) return false;     // 音频有专属迁移路径
if (k === BIG_IDX_KEY || k === LS_DIRTY_KEY || k === WRJ_KEY || k.indexOf('__wr-j:') === 0) return false;
if (k === 'xy-home-v2:__auto-backup-snapshot') return false;
let v = null;
try { v = localStorage.getItem(k); } catch (e) { return false; }
const minBytes = lsWriteDead() ? 32 * 1024 : LS_BIG_LIMIT;
return typeof v === 'string' && v.length > minBytes;
});
let i = 0;
(function step() {
if (i >= cands.length) {
try { lsWriteDeadReset(); } catch (eR) {}
if (_lsSweepFail && _lsSweepTries < 2) {
_lsSweepTries++;
_lsSweepDone = false;
setTimeout(lsResidueSweep, 60000);
}
return;
}
const k = cands[i++];
let lsVal = null;
try { lsVal = localStorage.getItem(k); } catch (e) {}
if (typeof lsVal !== 'string' || lsVal.length <= (lsWriteDead() ? 32 * 1024 : LS_BIG_LIMIT)) { setTimeout(step, 0); return; }
window.idbGet(k).then(function (idbVal) {
const next = function () { setTimeout(step, 0); };
if (idbVal && typeof idbVal !== 'string') { next(); return; }
if (typeof idbVal === 'string' && idbVal === lsVal) {
try { if (localStorage.getItem(k) === lsVal) localStorage.removeItem(k); } catch (e) {}
next(); return;
}
if (lsWriteDead()) {
if (typeof idbVal === 'string' && idbVal.length >= lsVal.length) {
if (!memoryCache) memoryCache = {};
if (!(k in memoryCache)) memoryCache[k] = idbVal;
try { if (localStorage.getItem(k) === lsVal) localStorage.removeItem(k); } catch (e0) {}
}
next(); return;
}
window.idbSet(k, lsVal).then(function (ok) {
if (ok) {
let cur = null;
try { cur = localStorage.getItem(k); } catch (e) {}
if (cur === lsVal) {
if (!memoryCache) memoryCache = {};
if (!(k in memoryCache)) memoryCache[k] = lsVal;
try { localStorage.removeItem(k); } catch (e) {}
}
} else { markFail(); } // #721 追平写失败（配额满/事务挂了）：这轮没清掉，稍后重试
next();
}).catch(function () { markFail(); next(); });
}).catch(function () { markFail(); setTimeout(step, 0); });
})();
}
document.addEventListener('mochi-restore-done', function () { setTimeout(lsResidueSweep, 20000); });
setTimeout(lsResidueSweep, 45000); // restore 挂起/事件丢失兜底（_lsSweepDone 防重入）
window.idbLsResidueSweep = lsResidueSweep;
window.addEventListener('storage', function (e) {
try {
if (e && e.key && memoryCache && e.key in memoryCache) delete memoryCache[e.key];
} catch (err) {}
});
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("idb.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("idb.js"); try { console.error("[JS] idb.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[idb.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/contacts.js ===== */
(function () { try {
(function () {
const G = 'xy-home-v2';
const EXCLUDE = ['contacts', 'active-contact', 'feed-posts', 'migrated-v1', 'js-errors', 'theme-mode', 'accent-color',
'fish-log', 'fish-log-global-migrated',
'age-confirmed', 'storage-guide-shown',
'incoming-requests', 'desk-checkin-en', 'desk-call-en', 'desk-freq-mode', 'call-hold',
'night-mode-en',
'group-chat-msgs',
'bg-keepalive', 'bg-notify', 'bg-notify-nodedup',
'gift-wallet', 'wallet-global-migrated',
'gc-profiles', 'gc-beauty', 'group-chat-enabled',
'__last-backup', '__last-backup-remind', '__onboard-done', '__guide-done', '__edge-backup-hint-done', '__auto-backup-snapshot',
'__ka-hb',
'period-records', 'period-cfg', 'period-daily', 'period-notify', 'period-migrated',
'cc-groups-public', 'cc-groups-public-off', 'cc-scope-migrated', 'cc-media-names-public',
'cc-scope-notice-done',
'my-emoji-groups', 'mye-global-migrated',
'emoji-recent',
'emoji-recent-kaomoji', 'emoji-recent-emoji',
'__coach-seen',
'media-auto-check',
'piggy-log', 'piggy-goal-name', 'piggy-goal-amt', 'piggy-cards', 'piggy-last-visit',
'piggy-goals', 'piggy-goal-cur', 'piggy-coin-log', 'piggy-coin-goals', 'piggy-coin-goal-cur', 'piggy-coin-last-visit',
'piggy-coin-prob',
'market-custom', 'market-migrated',
'market-migrated-v2', 'market-migrated-v3',
'cjian-roster', 'cjian-state', 'cjian-seeded', 'cjian-rehome-v1',
'cjian-belong-v2',
'feed-notices', 'feed-app-unread', 'feed-cover-bg', 'feed-ta-cover',
'feed-ta-name', 'feed-ta-avatar', 'feed-user-name', 'feed-user-avatar',
'feed-last', 'feed-next', 'feed-day-count',
'psync-snap', 'psync-queue', 'psync-en',
'decision-history', 'decision-settings', 'dec-global-migrated',
'gdec-members', 'gdec-history', 'gdec-settings', 'gdec-global-migrated',
'pomo-cfg', 'pomo-today', 'pomo-total', 'pomo-msgs', 'pomo-send-chat', 'pomo-bell',
'pomo-companion', 'pomo-companion-log', 'pomo-cmp-usecards',
'memo-app-items', 'memo-app-send', 'memo-app-global-migrated', 'memo-app-remind',
'beauty-schemes', 'chat-beauty-schemes', 'hide-ta-sticker',
'hide-tab-kaomoji', 'hide-tab-emoji',
'chat-textcard-direct',
'chat-panel-prewarm',
'full-beauty-schemes', 'beauty-undo-stack', 'ver-update-ack-ts', 'ver-update-notify',
'call-active',
'applock-en', 'applock-pin', 'applock-qa',
'applock-qa-en', 'applock-qalist', 'applock-qaskip',
'entry-quiz-pass',
'rules-notice-pass',
'update-remind-force',
'cardlock-state',
'cs-font',
'sfx-unified',
'entry-cjian-first', 'entry-default-contact', 'entry-show-list',
'battery-check-run', 'battery-check-last', 'heat-check-last',
'flash-check-last',
'ver-retry',
'fhub-freq', 'fhub-seen',
'splash-folded', 'age-confirmed'];
function isExcluded(k) {
const r = k.slice(G.length + 1);
if (r.indexOf('__') === 0) return true;
if (EXCLUDE.indexOf(r) >= 0) return true;
if (r.indexOf('splash-seen:') === 0) return true;
if (r.indexOf('reply-gc-') === 0) return true;
if (r.indexOf('music-file:') === 0) return true;
if (r.indexOf('font-blob-') === 0) return true;
if (r.indexOf('narc-') === 0) return true;
if (r.indexOf('myarc') === 0) return true;
if (r.indexOf('screen-adj-') === 0) return true;
const m = r.match(/^([^:]+):/);
if (m) {
const head = m[1];
if (head === 'default' || /^c[0-9a-z]{5,}$/.test(head)) return true;
const bizPrefix = ['dc-off', 'rc-off', 'mc-off', 'ck-off', 'quote-off', 'day-fish', 'greeted', 'cal'];
if (bizPrefix.some(p => head.indexOf(p) === 0)) return false;
return true;
}
return false;
}
let _cid = 'default';
try {
const a = window.xyStore ? window.xyStore(G).get('active-contact') : localStorage.getItem(G + ':active-contact');
if (a) _cid = a;
} catch (e) {}
window.__activeCid = _cid;
window.activePrefix = function () { return G + ':' + (window.__activeCid || 'default'); };
function defaultStore() {
const ns = G + ':default';
return {
get(k) {
let v = null;
try { v = window.xyStore(ns).get(k); } catch (e) {}
if (v !== null) return v;
try { v = window.xyStore(G).get(k); } catch (e) {}
return v;
},
set(k, v) {
window.xyStore(ns).set(k, v);
try { window.xyStore(G).remove(k); } catch (e) {}
},
awaitingBigKey(k) {
try { if (window.xyStore(ns).get(k) !== null) return false; } catch (e3) {}
try { if (window.xyStore(G).get(k) !== null) return false; } catch (e4) {}
try { return window.xyStore(ns).awaitingBigKey(k); } catch (e) { return false; }
},
requestBigKey(k) {
try { window.xyStore(ns).requestBigKey(k); } catch (e) {}
try { window.xyStore(G).requestBigKey(k); } catch (e2) {}
},
whenBigKeyBack(k, cb) {
try {
const s = window.xyStore(ns);
if (s && s.whenBigKeyBack) { s.whenBigKeyBack(k, cb); return; }
} catch (e) {}
try { const r = window.xyStore(G); if (r && r.whenBigKeyBack) { r.whenBigKeyBack(k, cb); return; } } catch (e2) {}
try { if (cb) cb(); } catch (e3) {}
},
remove(k) {
window.xyStore(ns).remove(k);
try { window.xyStore(G).remove(k); } catch (e) {}
}
};
}
window.activeStore = function () {
const dyn = function () {
const cid = window.__activeCid || 'default';
return cid === 'default' ? defaultStore() : window.xyStore(G + ':' + cid);
};
return {
get: (k) => dyn().get(k),
set: (k, v) => dyn().set(k, v),
remove: (k) => dyn().remove(k),
awaitingBigKey: (k) => { const d = dyn(); return !!(d.awaitingBigKey && d.awaitingBigKey(k)); },
requestBigKey: (k) => { const d = dyn(); try { if (d.requestBigKey) d.requestBigKey(k); } catch (e) {} },
whenBigKeyBack: (k, cb) => {
const d = dyn();
if (d.whenBigKeyBack) { d.whenBigKeyBack(k, cb); return; }
try { if (cb) cb(); } catch (e2) {}
}
};
};
window.storeFor = function (cid) { return window.xyStore(G + ':' + cid); };
window.storeForCid = function (cid) { return cid === 'default' ? defaultStore() : window.xyStore(G + ':' + cid); };
window.partnerGenderFor = function (cid) {
try { return window.xyStore(G + ':' + (cid || 'default')).get('partner-gender') || ''; } catch (e) { return ''; }
};
window.taWordFor = function (cid) {
const g = window.partnerGenderFor(cid);
if (g === 'he') return '他';
if (g === 'she') return '她';
return 'TA';
};
window.taWord = function () { return window.taWordFor(window.__activeCid || 'default'); };
window.contactNameFor = function (cid) {
try {
const c = getContacts().find(x => x.id === (cid || 'default'));
return (c && c.name) || '';
} catch (e) { return ''; }
};
window.taFit = function (text, cid) {
if (text === null || text === undefined) return text;
const s = String(text);
if (s.indexOf('他') < 0 && s.indexOf('TA') < 0 && s.indexOf('ta') < 0) return s;
const w = window.taWordFor(cid || window.__activeCid || 'default');
const taw = w === 'TA' ? 'ta' : w;
const segs = s.split(/(<svg[\s\S]*?<\/svg>)/);
for (let i = 0; i < segs.length; i += 2) {
const parts = segs[i].split(/(data:[a-zA-Z0-9.+-]+\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+)/);
for (let j = 0; j < parts.length; j += 2) {
let p = parts[j].split('其他').join('\u0001').split('TA').join(w).split('他').join(w);
if (taw !== 'ta') p = p.replace(/\bta\b/g, taw);
parts[j] = p.split('\u0001').join('其他');
}
segs[i] = parts.join('');
}
return segs.join('');
};
function regStore() { return window.xyStore(G); }
function getContacts() {
try {
const v = regStore().get('contacts');
if (v) { const a = JSON.parse(v); if (Array.isArray(a) && a.length) return a; }
} catch (e) {}
return [{ id: 'default', name: '默认' }];
}
window.getContacts = getContacts;
window.getActiveContact = function () { return window.__activeCid || 'default'; };
window.createContact = function (name) {
const list = getContacts();
const id = 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
const nm = name || ('联系人' + (list.length));
list.push({ id: id, name: nm });
regStore().set('contacts', JSON.stringify(list));
try { window.xyStore(G + ':' + id).set('lbl-partner', nm); } catch (e) {}
return id;
};
window.renameContact = function (id, name) {
const list = getContacts(); const c = list.find(x => x.id === id);
if (c) {
const oldName = c.name;
c.name = name || c.name;
regStore().set('contacts', JSON.stringify(list));
try {
const s = window.xyStore(G + ':' + id);
const cur = s.get('lbl-partner');
const csLbl = s.get('cs-lbl-partner');
const taWordId = window.taWordFor ? window.taWordFor(id) : 'TA';
const oldEff = csLbl || oldName || taWordId;
if (!cur || cur === oldName) s.set('lbl-partner', c.name);
const newEff = csLbl || c.name || taWordId;
if (newEff !== oldEff) {
if (id === (window.__activeCid || 'default') && window.chatSysNickChanged) {
try { window.chatSysNickChanged(oldEff); } catch (e) {}
} else {
let h = [];
try { const v = JSON.parse(s.get('sysmsg-nick-hist') || '[]'); if (Array.isArray(v)) h = v; } catch (e) {}
if (h.indexOf(oldEff) < 0) { h.push(oldEff); s.set('sysmsg-nick-hist', JSON.stringify(h)); }
}
}
} catch (e) {}
try { document.dispatchEvent(new CustomEvent('contact-renamed', { detail: { id, name: c.name, oldName } })); } catch (e) {}
}
};
window.deleteContact = function (id) {
if (id === 'default') return false;
const list = getContacts().filter(x => x.id !== id);
regStore().set('contacts', JSON.stringify(list));
const prefix = G + ':' + id + ':';
const del = function (k) { try { window.xyStore(prefix).remove(k.slice(prefix.length)); } catch (e) {} };
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (k && k.indexOf(prefix) === 0) del(k);
}
if (window.idbGetAllKeys) {
window.idbGetAllKeys().then(keys => {
(keys || []).forEach(k => { if (typeof k === 'string' && k.indexOf(prefix) === 0) del(k); });
}).catch(() => {});
}
if (window.__activeCid === id) window.setActiveContact('default');
return true;
};
let autoFixingCid = false;   // true=正在执行自动校正，不算用户手动切换
let cidUserSwitched = false; // 本会话用户手动切过桌面 → 校正不再干预
window.setActiveContact = function (id) {
if (id === (window.__activeCid || 'default')) return;
if (!autoFixingCid) cidUserSwitched = true;
try { if (window.chatFlushSave) window.chatFlushSave(); } catch (e) {}
try { if (window.ccFlushSave) window.ccFlushSave(); } catch (e) {}
window.__activeCid = id;
try { regStore().set('active-contact', id); } catch (e) {
try { localStorage.setItem(G + ':active-contact', id); } catch (e2) {}
try { if (window.idbSet) window.idbSet(G + ':active-contact', id); } catch (e3) {}
}
if (window.refreshActiveContactUI) window.refreshActiveContactUI();
try { document.dispatchEvent(new Event('contact-switched')); } catch (e) {}
try {
document.querySelectorAll('.page').forEach(p => { if (!p.hidden) p.hidden = true; }); // FIX #338 同值写也发 mutation（Blink 实测同值 3 连写=3 条记录），44 页全扫=唤醒全部页面观察器
const home = document.getElementById('page-phone'); if (home) home.hidden = false;
} catch (e) {}
};
window.switchContact = window.setActiveContact;
let cidAutoFixTries = 0;   // 已尝试次数（回填挂起时首次可能读不到值，不能一次定死）
function autoFixMomentSafe() {
try {
const sp = document.getElementById('splash');
if (sp && !sp.classList.contains('hide')) return true;
const home = document.getElementById('page-phone');
if (!home || home.hidden) return false;
const pages = document.querySelectorAll('.page');
for (let i = 0; i < pages.length; i++) {
if (pages[i] !== home && !pages[i].hidden) return false;
}
return true;
} catch (e) { return false; }
}
function applyCidCorrection(saved) {
if (!saved || saved === (window.__activeCid || 'default')) return;
if (saved !== 'default') {
let known = false;
try { known = getContacts().some(c => c && c.id === saved); } catch (e) {}
if (!known) return;
}
cidAutoFixTries = 99; // 已生效 → 本会话不再校正
autoFixingCid = true;
try { window.setActiveContact(saved); } catch (e) {}
autoFixingCid = false;
try { console.info('[mochi] 启动校正：localStorage 无 active-contact，已按 IndexedDB 权威值切回桌面 ' + saved); } catch (e) {}
}
function correctCidFromIdb() {
if (cidUserSwitched || cidAutoFixTries >= 3) return;
if (!window.xyStore || !autoFixMomentSafe()) return;
let saved = null;
try { saved = window.xyStore(G).get('active-contact'); } catch (e) { return; }
saved = (saved == null ? '' : String(saved)).trim();
if (!saved && window.idbGet) {
try {
window.idbGet(G + ':active-contact').then(function (v) {
cidAutoFixTries++;
const s = (v == null ? '' : String(v)).trim();
if (!s || cidUserSwitched || cidAutoFixTries > 3) return;
if (!autoFixMomentSafe()) return;
applyCidCorrection(s);
}).catch(function () { cidAutoFixTries++; });
} catch (e) {}
return;
}
cidAutoFixTries++;
applyCidCorrection(saved);
}
try {
if (window.__mochiDataReady) setTimeout(correctCidFromIdb, 0);
else {
document.addEventListener('mochi-restore-done', function h() {
document.removeEventListener('mochi-restore-done', h);
correctCidFromIdb();
});
}
document.addEventListener('mochi-wrj-heal', function () { correctCidFromIdb(); });
setTimeout(correctCidFromIdb, 16000);
} catch (e) {}
window.refreshActiveContactUI = function () {
try { if (window.applyAvatars) window.applyAvatars(); } catch (e) {}
try { if (window.renderChatHeader) window.renderChatHeader(); } catch (e) {}
};
function migrateLegacy() {
const def = window.xyStore(G + ':default');
const root = window.xyStore(G);
try {
['bg-keepalive', 'bg-notify', 'bg-notify-nodedup', 'group-chat-enabled'].forEach(function (k) {
const v = def.get(k);
if (v !== null && v !== undefined && v !== '') {
try { if (root.get(k) === null || root.get(k) === undefined) root.set(k, v); } catch (e) {}
try { def.remove(k); } catch (e) {}
}
});
const gcKeys = [];
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (k && k.indexOf(G + ':default:reply-gc-') === 0) gcKeys.push(k.slice((G + ':default:').length));
}
gcKeys.forEach(function (k) {
const v = def.get(k);
if (v !== null && v !== undefined && v !== '') {
try { if (root.get(k) === null || root.get(k) === undefined) root.set(k, v); } catch (e) {}
try { def.remove(k); } catch (e) {}
}
});
} catch (e) {}
['pomo-cfg', 'pomo-today', 'pomo-total', 'pomo-msgs', 'pomo-send-chat', 'pomo-bell',
'pomo-companion', 'pomo-companion-log', 'pomo-cmp-usecards',
'beauty-schemes', 'chat-beauty-schemes', 'hide-ta-sticker', 'desk-freq-mode',
'full-beauty-schemes', 'fhub-freq', 'fhub-seen',
'screen-adj-top', 'screen-adj-bottom', 'screen-adj-h', 'screen-adj-desk',
'screen-adj-shift', 'screen-adj-text', 'screen-adj-side'].forEach(function (k) {
const v = def.get(k);
if (v !== null && v !== undefined && v !== '') {
try { if (root.get(k) === null || root.get(k) === undefined) root.set(k, v); } catch (e) {}
try { def.remove(k); } catch (e) {}
}
});
['age-confirmed', 'storage-guide-shown'].forEach(function (k) {
const v = def.get(k);
if (v !== null && v !== undefined && v !== '') {
try { if (root.get(k) === null || root.get(k) === undefined) root.set(k, v); } catch (e) {}
try { def.remove(k); } catch (e) {}
}
});
try {
const stale = [];
for (let i = 0; i < localStorage.length; i++) {
const kk = localStorage.key(i);
if (kk && kk.indexOf(G + ':default:splash-seen:') === 0) stale.push(kk);
}
stale.forEach(function (kk) { try { localStorage.removeItem(kk); } catch (e2) {} });
} catch (e) {}
const old = [];
const garbage = [];
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (!k) continue;
if (k.indexOf(G + ':default:default:') === 0) garbage.push(k);
}
garbage.forEach(k => {
try { localStorage.removeItem(k); } catch (e) {}
if (window.idbDelete) try { window.idbDelete(k); } catch (e) {}
});
const sysGarbage = [];
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (!k) continue;
if (k.indexOf(G + ':default:__') === 0) sysGarbage.push(k);
}
sysGarbage.forEach(k => {
try { localStorage.removeItem(k); } catch (e) {}
if (window.idbDelete) try { window.idbDelete(k); } catch (e) {}
});
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (k && k.indexOf(G + ':') === 0 && !isExcluded(k)) old.push(k);
}
const finish = function () {
try {
if (!regStore().get('contacts')) {
let name = '默认';
try { const n = window.xyStore(G + ':default').get('lbl-partner'); if (n) name = n; } catch (e) {
try { const n = localStorage.getItem(G + ':default:lbl-partner'); if (n) name = n; } catch (e2) {}
}
regStore().set('contacts', JSON.stringify([{ id: 'default', name: name }]));
}
if (!regStore().get('active-contact')) {
const acWrite = function () {
try { if (!regStore().get('active-contact')) regStore().set('active-contact', 'default'); } catch (e) {}
};
if (window.idbHasKey) {
try {
window.idbHasKey(G + ':active-contact').then(function (has) {
if (has === false) acWrite();
}).catch(acWrite);
} catch (e) { acWrite(); }
} else acWrite();
}
localStorage.setItem(G + ':migrated-v1', '1');
} catch (e) {}
window.__contactsMigrated = true;
window.__activeCid = window.__activeCid || 'default';
};
if (!old.length) { finish(); return; }
const step = function (i) {
if (i >= old.length) { finish(); return; }
const k = old[i];
const rest = k.slice(G.length + 1);
const newKey = G + ':default:' + rest;
const next = function () { step(i + 1); };
const isChat = (function () {
const tail = k.slice(G.length + 1);
return tail === 'chat-msgs' || /^[^:]+:chat-msgs$/.test(tail);
})();
const cleanupOld = function () {
try { localStorage.removeItem(k); } catch (e) {}
if (isChat && window.idbDelete) { try { window.idbDelete(k); } catch (e) {} }
};
const settle = function (payload) {
try { window.xyStore(G + ':default').set(rest, payload); } catch (e) {}
const landed = function (durable) { if (durable) cleanupOld(); next(); };
try { if (localStorage.getItem(newKey) !== null) { landed(true); return; } } catch (e) {}
if (window.idbHasKey) {
Promise.resolve(window.idbHasKey(newKey)).then(function (has) {
landed(has === true);
}).catch(function () { landed(false); });
} else landed(false);
};
let v = null; try { v = localStorage.getItem(k); } catch (e) {}
if (v !== null) {
const hasNew = window.xyStore(G + ':default').get(rest);
if (hasNew) { cleanupOld(); next(); return; }
if (window.idbGet) {
window.idbGet(newKey).then(function (existing) {
if (existing) { cleanupOld(); next(); return; }
settle(v);
}).catch(function () { settle(v); });
} else settle(v);
} else if (window.idbGet) {
window.idbGet(k).then(r => {
if (r !== undefined && r !== null) {
const hasNew = window.xyStore(G + ':default').get(rest);
if (hasNew) { cleanupOld(); next(); return; }
window.idbGet(newKey).then(function (existing) {
if (existing) { cleanupOld(); next(); return; }
settle(r);
}).catch(function () { settle(r); });
} else {
cleanupOld();
next();
}
}).catch(next);
} else next();
};
if (window.idbGetAllKeys) {
window.idbGetAllKeys().then(keys => {
(keys || []).forEach(k => {
if (typeof k === 'string' && k.indexOf(G + ':') === 0 && !isExcluded(k) && old.indexOf(k) < 0) old.push(k);
});
step(0);
}).catch(() => step(0));
} else step(0);
}
function runMigrateWhenReady() {
if (window.__mochiDataReady) { migrateLegacy(); return; }
try {
document.addEventListener('mochi-restore-done', function h() {
document.removeEventListener('mochi-restore-done', h);
migrateLegacy();
});
} catch (e) { migrateLegacy(); }
}
runMigrateWhenReady();
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function showContactModal(m) { m.style.display = 'flex'; m.hidden = false; }
function hideContactModal(m) { m.style.display = 'none'; m.hidden = true; }
function ensureModal() {
let m = document.getElementById('contact-manager');
if (!m) {
m = el('div'); m.id = 'contact-manager'; m.hidden = true;
m.style.cssText = 'position:fixed;inset:0;z-index:89;align-items:center;justify-content:center;background:rgba(0,0,0,.4)';
document.body.appendChild(m);
m.addEventListener('click', (e) => { if (e.target === m) hideContactModal(m); });
}
if (!document.getElementById('cm-scrollbar-hide')) {
const st = document.createElement('style'); st.id = 'cm-scrollbar-hide';
st.textContent = '.cm-list{scrollbar-width:none;-ms-overflow-style:none}.cm-list::-webkit-scrollbar{display:none}' +
'#cm-fn-explain{display:inline-block;margin-left:4px;font-size:11px;color:var(--muted,#888);font-weight:400;letter-spacing:.2px;border:1px solid rgba(0,0,0,.08);background:rgba(0,0,0,.03);border-radius:9px;padding:2px 9px;cursor:pointer;line-height:1.4}' +
'#cm-fn-explain:hover,#cm-fn-explain:focus-visible{background:rgba(0,0,0,.06);border-color:rgba(0,0,0,.12);outline:none}' +
'[data-theme="dark"] #cm-fn-explain{color:#aaa;border-color:rgba(255,255,255,.14);background:rgba(255,255,255,.06)}' +
'[data-theme="dark"] #cm-fn-explain:hover,[data-theme="dark"] #cm-fn-explain:focus-visible{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.2)}';
document.head.appendChild(st);
}
return m;
}
window.openContactManager = function () {
const m = ensureModal();
m.innerHTML = '';
const box = el('div');
box.style.cssText = 'width:min(92vw,420px);max-height:80vh;display:flex;flex-direction:column;background:var(--card-bg,#fff);color:var(--ink,#111);border-radius:16px;padding:18px;box-shadow:0 8px 30px rgba(0,0,0,.2)';
box.appendChild(el('div', '', '<div style="font-size:16px;font-weight:600;margin-bottom:4px">联系人 / 桌面</div><div style="font-size:12px;color:var(--muted,#888);margin-bottom:12px">每个联系人数据独立；除朋友圈外，还有部分功能数据在所有桌面共用。<b id="cm-fn-explain">【功能说明】</b><br>「称呼」可设置消息里 TA 的性别叫法（他 / 她 / 不设置）</div>'));
const list = el('div', 'cm-list'); list.style.cssText = 'display:flex;flex-direction:column;gap:8px;margin-bottom:12px;overflow-y:auto;overflow-x:hidden;flex:1;min-height:0';
getContacts().forEach(c => {
const row = el('div');
row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:10px;border:1px solid var(--card-border,#eee);border-radius:10px';
const dot = el('div');
dot.style.cssText = 'width:10px;height:10px;border-radius:50%;background:' + (c.id === window.__activeCid ? 'var(--ink,#111)' : '#ccc');
const gw = window.taWordFor(c.id);
const gLabel = gw === 'TA' ? '' : (' · 称呼：' + gw);
const nm = el('div', '', '<div style="font-size:14px;font-weight:500">' + (c.name || c.id) + '</div><div style="font-size:11px;color:var(--muted,#999)">' + (c.id === window.__activeCid ? '当前桌面' : '点击切换') + gLabel + '</div>');
nm.style.flex = '1';
row.appendChild(dot); row.appendChild(nm);
if (c.id !== window.__activeCid) {
row.style.cursor = 'pointer';
row.addEventListener('click', () => { window.setActiveContact(c.id); hideContactModal(m); });
}
const acts = el('div'); acts.style.cssText = 'display:flex;gap:6px';
const gen = el('button', '', '称呼');
gen.style.cssText = 'font-size:12px;padding:4px 8px;border:1px solid var(--pill-border,#ddd);border-radius:8px;background:var(--static-bg,#fafafa);color:var(--ink,#111)';
gen.addEventListener('click', (e) => {
e.stopPropagation();
openGenderModal(c, m);
});
acts.appendChild(gen);
const ren = el('button', '', '改名');
ren.style.cssText = 'font-size:12px;padding:4px 8px;border:1px solid var(--pill-border,#ddd);border-radius:8px;background:var(--static-bg,#fafafa);color:var(--ink,#111)';
ren.addEventListener('click', (e) => {
e.stopPropagation();
if (window.openModal) window.openModal('改名', c.name || '', (v) => {
if (v && v.trim()) { window.renameContact(c.id, v.trim()); window.openContactManager(); }
else { try { if (window.toast) window.toast('没有读到名字——请再试一次；反复出现请到设置→关于/诊断导出诊断单报障'); } catch (e0) {} }
});
});
acts.appendChild(ren);
if (c.id !== 'default') {
const del = el('button', '', '删除');
del.style.cssText = 'font-size:12px;padding:4px 8px;border:1px solid rgba(163,45,45,.35);border-radius:8px;background:var(--danger-soft,#fff5f5);color:var(--danger-ink,#a32d2d)';
del.addEventListener('click', (e) => { e.stopPropagation(); confirmDelete(c, m); });
acts.appendChild(del);
}
row.appendChild(acts);
list.appendChild(row);
});
box.appendChild(list);
const add = el('button', '', '+ 添加联系人 / 桌面');
add.style.cssText = 'width:100%;padding:12px;border:none;border-radius:10px;background:var(--ink,#111);color:var(--bg-b,#fff);font-size:14px;font-weight:600';
add.addEventListener('click', () => {
if (window.openModal) window.openModal('新建联系人', '', (v) => {
const name = (v || '').trim();
if (!name) { try { if (window.toast) window.toast('还没有输入名字——先点输入框打一个名字'); } catch (e0) {} return; }
const id = window.createContact(name); window.setActiveContact(id); hideContactModal(m);
try { if (window.toast) window.toast('已创建「' + name + '」的桌面，已为你切换'); } catch (e) {}
});
});
box.appendChild(add);
const close = el('button', '', '关闭');
close.style.cssText = 'width:100%;margin-top:8px;padding:10px;border:1px solid var(--card-border,#eee);border-radius:10px;background:var(--btn-cancel-bg,#fafafa);color:var(--btn-cancel-ink,#555)';
close.addEventListener('click', () => { hideContactModal(m); });
box.appendChild(close);
m.appendChild(box);
document.getElementById('cm-fn-explain') && document.getElementById('cm-fn-explain').addEventListener('click', function (e) { e.stopPropagation(); if (window.openFuncExplain) window.openFuncExplain(); });
showContactModal(m);
};
window.openFuncExplain = function () {
const m = ensureModal();
m.innerHTML = '';
const box = el('div');
box.style.cssText = 'width:min(92vw,420px);max-height:80vh;display:flex;flex-direction:column;background:var(--card-bg,#fff);color:var(--ink,#111);border-radius:16px;padding:18px;box-shadow:0 8px 30px rgba(0,0,0,.2);overflow-y:auto';;
const txt =
'<div style="font-size:16px;font-weight:600;margin-bottom:8px">数据互通说明</div>' +
'<div style="font-size:13px;font-weight:600;color:var(--danger-ink,#a32d2d);margin-bottom:6px">所有桌面共用的数据</div>' +
'<ul style="margin:0;padding-left:18px;font-size:12px;line-height:1.9;color:var(--muted,#666)">' +
'<li>朋友圈（动态、通知、双方昵称/头像/封面）</li>' +
'<li>群聊（消息、成员形象、美化、回复设置、开关）</li>' +
'<li>存钱罐（金额与存钱目标，两人共同金库）</li>' +
'<li>心意币 / 红包 / 市集余额</li>' +
'<li>心意市集自定义商品</li>' +
'<li>我的表情包</li>' +
'<li>字卡库公用字卡</li>' +
'<li>经期记录、摸鱼天数</li>' +
'<li>帮我决定 / 多人决定（历史与设置）</li>' +
'<li>梦角世界·此间（名单与状态）、梦角档案 / 我的档案</li>' +
'<li>音乐文件、后台保活、通知、离线消息提醒</li>' +
'<li>跨桌面「来消息」（查岗 / 来电申请与开关）</li>' +
'</ul>' +
'<div style="font-size:13px;font-weight:600;color:#1a8a5f;margin:12px 0 6px">按桌面独立的数据</div>' +
'<ul style="margin:0;padding-left:18px;font-size:12px;line-height:1.9;color:var(--muted,#666)">' +
'<li>聊天记录与未读数</li>' +
'<li>字卡库专属字卡 / 专属回复 / 收藏</li>' +
'<li>桌面布局与美化（壁纸 / 气泡 / 字号等）</li>' +
'<li>称呼性别（TA / 他 / 她）</li>' +
'<li>日历、信箱、备忘录</li>' +
'<li>占卜、记录、收藏、统计、记账</li>' +
'</ul>' +
'<div style="font-size:12px;color:var(--muted,#999);margin-top:12px;line-height:1.7">「共用」指切换桌面后数据仍延续；「独立」指各桌面各留一份、互不影响。</div>';
box.appendChild(el('div', '', txt));
const close = el('button', '', '关闭');
close.style.cssText = 'width:100%;margin-top:14px;padding:10px;border:1px solid var(--card-border,#eee);border-radius:10px;background:var(--btn-cancel-bg,#fafafa);color:var(--btn-cancel-ink,#555)';
close.addEventListener('click', () => { hideContactModal(m); });
box.appendChild(close);
m.appendChild(box);
showContactModal(m);
};
function openGenderModal(c, m) {
if (!window.openModal) return;
const cur = window.partnerGenderFor(c.id);
window.openModal('称呼设置 · ' + (c.name || c.id), '', function (v) {
if (v !== 'he' && v !== 'she' && v !== '') return;
try { window.xyStore(G + ':' + c.id).set('partner-gender', v); } catch (e) {}
try { document.dispatchEvent(new CustomEvent('ta-word-changed', { detail: { id: c.id } })); } catch (e) {}
if ((window.__activeCid || 'default') === c.id && window.refreshActiveContactUI) window.refreshActiveContactUI();
hideContactModal(m);
}, {
noInput: true,
pill: cur,
staticText: '小字说明：设置后，桌面浮字、聊天、朋友圈、信箱等消息里的「TA／他」会跟随显示为「他」或「她」；选「不设置」则保持默认「TA」。该设置为每个联系人独立保存，只改显示方式，不会改动已保存的消息原文。',
pills: [
{ label: '他（男生）', value: 'he' },
{ label: '她（女生）', value: 'she' },
{ label: '不设置（默认 TA）', value: '' }
]
});
}
function confirmDelete(c, m) {
const m2 = ensureModal();
m2.innerHTML = '';
const box = el('div');
box.style.cssText = 'width:min(88vw,340px);background:var(--card-bg,#fff);color:var(--ink,#111);border-radius:16px;padding:18px;text-align:center';
box.appendChild(el('div', '', '<div style="font-size:15px;font-weight:600;margin-bottom:6px">删除「' + (c.name || c.id) + '」？</div><div style="font-size:12px;color:var(--danger-ink,#a32d2d);margin-bottom:14px">该联系人的全部数据将清空，且不可恢复</div>'));
const row = el('div'); row.style.cssText = 'display:flex;gap:10px';
const ok = el('button', '', '删除');
ok.style.cssText = 'flex:1;padding:10px;border:none;border-radius:10px;background:#a32d2d;color:#fff;font-weight:600';
ok.addEventListener('click', () => { window.deleteContact(c.id); hideContactModal(m2); hideContactModal(m); window.openContactManager(); });
const no = el('button', '', '取消');
no.style.cssText = 'flex:1;padding:10px;border:1px solid var(--card-border,#eee);border-radius:10px;background:var(--btn-cancel-bg,#fafafa);color:var(--btn-cancel-ink,#555)';
no.addEventListener('click', () => { hideContactModal(m2); });
row.appendChild(ok); row.appendChild(no); box.appendChild(row);
m2.appendChild(box); showContactModal(m2);
}
function entryCjianFirstOn() {
try { return regStore().get('entry-cjian-first') === '1'; } catch (e) { return false; }
}
function entryShowListOn() {
try { return regStore().get('entry-show-list') === '1'; } catch (e) { return false; }
}
function entryDefaultCid() {
let id = '';
try { id = regStore().get('entry-default-contact') || ''; } catch (e) {}
if (!id) return '';
try { return getContacts().some(c => c && c.id === id) ? id : ''; } catch (e) { return ''; }
}
function closeEntryPicker() {
const ov = document.getElementById('entry-picker');
if (ov) { ov.style.display = 'none'; ov.hidden = true; }
}
function ensureEntryPicker() {
let ov = document.getElementById('entry-picker');
if (!ov) {
ov = el('div'); ov.id = 'entry-picker'; ov.hidden = true;
ov.style.cssText = 'position:fixed;inset:0;z-index:10060;display:none;flex-direction:column;background:var(--bg-b,#fff);color:var(--ink,#111)';
document.body.appendChild(ov);
}
return ov;
}
function openContactPicker(opts) {
opts = opts || {};
const mode = opts.mode === 'setDefault' ? 'setDefault' : 'entry';
const ov = ensureEntryPicker();
const curDef = entryDefaultCid();
ov.innerHTML = '';
const head = el('div'); head.style.cssText = 'padding:22px 20px 6px;font-size:20px;font-weight:700';
head.textContent = mode === 'entry' ? '选择本次进入的桌面' : '默认进入的桌面';
ov.appendChild(head);
const sub = el('div'); sub.style.cssText = 'padding:0 20px 14px;font-size:12px;color:var(--muted,#888);line-height:1.6';
sub.textContent = mode === 'entry'
? (opts.sub || '看完此间了，选一个联系人桌面进入吧。')
: '开启后，每次打开应用直接进入所选桌面；选「关闭」即不设置。';
ov.appendChild(sub);
const wrap = el('div'); wrap.style.cssText = 'flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;padding:2px 16px 18px;display:flex;flex-direction:column;gap:10px';
const mkCard = function (title, tagText, isCurrent, tagOn) {
const card = el('div');
card.style.cssText = 'display:flex;align-items:center;gap:10px;padding:14px;border:1px solid var(--card-border,#eee);border-radius:14px;background:var(--card-bg,#fff);cursor:pointer';
const nm = el('div', '', '<div style="font-size:15px;font-weight:600">' + title + '</div>' +
(isCurrent ? '<div style="font-size:11px;color:var(--muted,#999)">当前桌面</div>' : ''));
nm.style.flex = '1';
card.appendChild(nm);
if (tagText) {
const tag = el('div', '', tagText);
tag.style.cssText = 'font-size:11px;padding:2px 9px;border-radius:9px;border:1px solid ' +
(tagOn ? 'rgba(26,138,95,.4);color:#1a8a5f;background:rgba(26,138,95,.08)' : 'rgba(0,0,0,.08);color:var(--muted,#888)');
card.appendChild(tag);
}
return card;
};
if (mode === 'setDefault') {
const off = mkCard('关闭（不设置）', '', false, false);
off.addEventListener('click', function () {
try { regStore().set('entry-default-contact', ''); } catch (e) {}
closeEntryPicker();
if (opts.onDone) opts.onDone();
});
wrap.appendChild(off);
}
getContacts().forEach(function (c) {
const isCurrent = c.id === (window.__activeCid || 'default');
const isDef = c.id === curDef;
const card = mkCard(c.name || c.id, (mode === 'entry' && isDef) ? '默认' : '', isCurrent, false);
card.addEventListener('click', function () {
if (mode === 'setDefault') {
try { regStore().set('entry-default-contact', c.id); } catch (e) {}
closeEntryPicker();
if (opts.onDone) opts.onDone();
} else {
closeEntryPicker();
try { if (c.id !== (window.__activeCid || 'default')) window.setActiveContact(c.id); } catch (e) {}
}
});
wrap.appendChild(card);
});
ov.appendChild(wrap);
if (mode === 'setDefault') {
const cancel = el('button', '', '取消');
cancel.style.cssText = 'margin:0 16px 18px;padding:11px;border:1px solid var(--card-border,#eee);border-radius:12px;background:var(--btn-cancel-bg,#fafafa);color:var(--btn-cancel-ink,#555);font-size:14px';
cancel.addEventListener('click', function () { closeEntryPicker(); if (opts.onDone) opts.onDone(); });
ov.appendChild(cancel);
}
ov.hidden = false; ov.style.display = 'flex';
}
window.__openContactPicker = openContactPicker;
function removeCjianHint() {
const h = document.getElementById('entry-cjian-hint');
if (h && h.parentNode) h.parentNode.removeChild(h);
}
function showCjianHint() {
removeCjianHint();
const page = document.getElementById('page-cjian');
if (!page) return;
const hint = el('div', '', '点每位梦角的【去找TA】直接进入 TA 的桌面；点左上角返回，则选择本次进入哪个桌面。若某位梦角没有状态显示，点下方【感知此间】看看 TA 此刻在哪、在做什么。');
hint.id = 'entry-cjian-hint';
hint.style.cssText = 'margin:8px 12px 0;padding:9px 12px;border-radius:10px;font-size:12px;line-height:1.6;color:var(--muted,#666);background:rgba(127,106,216,.08);border:1px solid rgba(127,106,216,.2)';
const head = page.querySelector('.chat-head');
if (head && head.parentNode === page) page.insertBefore(hint, head.nextSibling);
else page.insertBefore(hint, page.firstChild);
}
window.mochiContactEntryFlow = function () {
if (window.__mochiEntryFlowDone) return;
window.__mochiEntryFlowDone = true;
const def = entryDefaultCid();
if (def && def !== (window.__activeCid || 'default')) {
try { window.setActiveContact(def); } catch (e) {}
}
if (!entryCjianFirstOn()) {
if (entryShowListOn()) openContactPicker({ mode: 'entry', sub: '选一个联系人桌面进入吧。' });
return;
}
if (!window.openCjian) { openContactPicker({ mode: 'entry' }); return; }
let page = null;
try { page = document.getElementById('page-cjian'); } catch (e) {}
if (!page) { openContactPicker({ mode: 'entry' }); return; }
let fired = false;
const obs = new MutationObserver(function () {
if (!page.hidden || fired) return;
fired = true;
try { obs.disconnect(); } catch (e) {}
removeCjianHint();
const chat = document.getElementById('page-chat');
if (chat && !chat.hidden) return;
setTimeout(function () { openContactPicker({ mode: 'entry' }); }, 0);
});
try { obs.observe(page, { attributes: true, attributeFilter: ['hidden'] }); } catch (e) {}
try {
window.__cjianFrom = '';
window.openCjian();
showCjianHint();
const chips = document.querySelectorAll('#cj-groups .cj-gchip');
for (let i = 0; i < chips.length; i++) {
if (chips[i].textContent === '全部') { chips[i].click(); break; }
}
} catch (e) {
try { obs.disconnect(); } catch (e2) {}
removeCjianHint();
openContactPicker({ mode: 'entry' });
}
};
function syncEntryModes() {
const hasDef = !!entryDefaultCid();
const cbC = document.getElementById('entry-cjian-first');
const cbL = document.getElementById('entry-show-list');
if (hasDef) {
try {
if (regStore().get('entry-cjian-first') === '1') regStore().set('entry-cjian-first', '0');
if (regStore().get('entry-show-list') === '1') regStore().set('entry-show-list', '0');
} catch (e) {}
if (cbC) cbC.checked = false;
if (cbL) cbL.checked = false;
}
if (cbC) cbC.disabled = hasDef;
if (cbL) cbL.disabled = hasDef;
const rowC = document.getElementById('row-entry-cjian-first');
const rowL = document.getElementById('row-entry-show-list');
if (rowC) rowC.style.opacity = hasDef ? '.5' : '';
if (rowL) rowL.style.opacity = hasDef ? '.5' : '';
let tip = document.getElementById('entry-cjian-first-tip');
if (hasDef) {
if (!tip && rowC && rowC.parentNode) {
tip = el('div', 'gs-sub', '已由「默认进入的桌面」取代：每次打开直接进入所选桌面，不再先进入此间或显示联系人列表。要恢复，请把上面的默认桌面设为「关闭」。');
tip.id = 'entry-cjian-first-tip';
rowC.parentNode.insertBefore(tip, rowC.nextSibling);
}
} else if (tip && tip.parentNode) {
tip.parentNode.removeChild(tip);
}
}
const efCjian = document.getElementById('entry-cjian-first');
if (efCjian) {
try { efCjian.checked = entryCjianFirstOn(); } catch (e) {}
efCjian.addEventListener('change', function () {
const on = efCjian.checked;
try { regStore().set('entry-cjian-first', on ? '1' : '0'); }
catch (e) { efCjian.checked = !on; toastEntry('设置没能保存，请重试'); return; }
toastEntry(on ? '打开时先进入此间 已开启：下次打开应用先进此间'
: '打开时先进入此间 已关闭：下次打开应用不再先进此间');
});
}
const efList = document.getElementById('entry-show-list');
if (efList) {
try { efList.checked = entryShowListOn(); } catch (e) {}
efList.addEventListener('change', function () {
const on = efList.checked;
try { regStore().set('entry-show-list', on ? '1' : '0'); }
catch (e) { efList.checked = !on; toastEntry('设置没能保存，请重试'); return; }
toastEntry(on ? '打开时显示联系人列表 已开启：下次打开应用先列出全部联系人'
: '打开时显示联系人列表 已关闭：下次打开应用不再列出联系人');
});
}
const efDefRow = document.getElementById('row-entry-default-contact');
function refreshEntryDefVal() {
const val = document.getElementById('entry-default-contact-val');
if (!val) return;
const id = entryDefaultCid();
const c = id ? getContacts().find(x => x.id === id) : null;
val.textContent = c ? (c.name || c.id) : '关闭';
}
if (efDefRow) {
refreshEntryDefVal();
efDefRow.addEventListener('click', function () {
openContactPicker({ mode: 'setDefault', onDone: function () { refreshEntryDefVal(); syncEntryModes(); } });
});
}
function toastEntry(msg) { try { if (typeof window.toast === 'function') window.toast(msg); } catch (e) {} }
function syncEntryToggles() {
const cbC = document.getElementById('entry-cjian-first');
if (cbC && !cbC.disabled) cbC.checked = entryCjianFirstOn();
const cbL = document.getElementById('entry-show-list');
if (cbL && !cbL.disabled) cbL.checked = entryShowListOn();
}
function syncEntryUI() {
try { syncEntryModes(); } catch (e) {}
try { syncEntryToggles(); } catch (e) {}
try { refreshEntryDefVal(); } catch (e) {}
}
document.addEventListener('mochi-restore-done', syncEntryUI);
syncEntryModes();
document.addEventListener('contact-switched', syncEntryUI);
const row = document.getElementById('row-contacts');
if (row) {
row.addEventListener('click', () => window.openContactManager());
function refreshContactsVal() {
const val = document.getElementById('contacts-val');
if (!val) return;
const c = getContacts().find(x => x.id === (window.__activeCid || 'default'));
val.textContent = c ? (c.name || c.id) : '';
}
refreshContactsVal();
document.addEventListener('contact-switched', refreshContactsVal);
}
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("contacts.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("contacts.js"); try { console.error("[JS] contacts.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[contacts.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/applock.js ===== */
(function () { try {
/* ===== 功能：应用锁（隐私防护·防偷看） =====
归属：系统/全局（AI-B 域）。build.mjs jsFiles 插在 contacts.js 之后加载。
入口：设置页「应用锁」组（template.html #applock-en / #applock-sub）。
数据：全局根键 xy-home-v2:applock-en / applock-pin / applock-qa（已进 contacts.js EXCLUDE，
绝不被 migrateLegacy 当旧顶层键迁进 default 并删根键）。
解锁态：sessionStorage 'mochi-applock-ok'——数字密码锁本会话解过一次即可，刷新同一标签不重锁；
冷启动/新开标签页/新窗口需重新输密码（对应「仅打开时锁」，切后台不锁）。
开屏问答门（v3.32.x）：不吃上述会话豁免——未输暗号（applock-qaskip≠1）时每次页面加载都重答全部题目，
无取消入口，只能答对或输暗号（暗号不上屏，见 QA_SKIP_CODE）。
忘记密码：靠设密码时绑定的安全问答重设；无问答时只能清除本站数据（锁屏内已说明）。
安全边界：纯前端本地锁，挡日常偷看；懂技术者可直读本机 localStorage/IndexedDB，
无服务端不可能绝对防御。密码/答案仅存 cyrb53 摘要（防一眼读出，非加密）。
UI：#applock-mask 全屏遮罩（已注册进 mobile-adapt FLOAT_SELECTORS，背景滚动锁归它统一管）。
全部交互自绘（数字键盘/文本输入/说明屏），不依赖 openModal——openModal 取消不回调，
流程会卡死；且其层级(99999)低于本遮罩(999999)。
====================================================== */
(function () {
'use strict';
const G = 'xy-home-v2';
const K_EN = 'applock-en';
const K_PIN = 'applock-pin';
const K_QA = 'applock-qa';
const SESS = 'mochi-applock-ok';
const K_QA_EN = 'applock-qa-en';
const K_QA_SKIP = 'applock-qaskip';
const K_PIN_HINT = 'applock-pinhint';
function gGet(k) {
try { const v = window.xyStore ? window.xyStore(G).get(k) : null; if (v !== null && v !== undefined) return v; } catch (e) {}
try { return localStorage.getItem(G + ':' + k); } catch (e2) { return null; }
}
function gSet(k, v) {
try { if (window.xyStore) window.xyStore(G).set(k, v); else localStorage.setItem(G + ':' + k, v); }
catch (e) { try { localStorage.setItem(G + ':' + k, v); } catch (e2) {} }
}
function h53(str) {
const s = String(str);
let h1 = 0xdeadbeef ^ 0, h2 = 0x41c6ce57 ^ 0;
for (let i = 0; i < s.length; i++) {
const ch = s.charCodeAt(i);
h1 = Math.imul(h1 ^ ch, 2654435761);
h2 = Math.imul(h2 ^ ch, 1597334677);
}
h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
return (h2 >>> 0).toString(16) + (h1 >>> 0).toString(16);
}
function pinHash() { return gGet(K_PIN) || ''; }
function qaGet() {
try {
const v = gGet(K_QA);
if (v && typeof v === 'string') {
const o = JSON.parse(v);
if (o && o.q && o.h) return o;
}
} catch (e) {}
return null;
}
function enabled() { return gGet(K_EN) === '1'; }
function setEn(v) { gSet(K_EN, v ? '1' : '0'); }
function savePin(pin) { gSet(K_PIN, h53(pin)); }
function saveQa(q, h) { gSet(K_QA, JSON.stringify({ q: String(q), h: String(h) })); }
const QA_SKIP_CODE = '990815';
function normCode(v) {
return String(v == null ? '' : v)
.replace(/\s+/g, '')
.replace(/[０-９]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 65248); });
}
const DEFAULT_QA = [
{ q: 'mj 是什么意思？（提示：答案为【两个字】）', a: '梦角' },
{ q: '是否已知晓：全站为随机代码运行，不含任何 AI，请不要添加负面字卡吓唬自己？（提示：答案为【一个字】）', a: '是' }
];
function qaList() {
return DEFAULT_QA.map(function (it) { return { q: it.q, h: h53(String(it.a).trim()) }; });
}
const IS_AUTOMATION = (typeof navigator !== 'undefined') &&
(navigator.webdriver === true || /Headless/i.test(String(navigator.userAgent)));
function qaEnabled() {
const v = gGet(K_QA_EN);
if (v === '1') return true;
if (v === '0') return false;
return !IS_AUTOMATION;   // 未设置：真机默认开，无头默认关
}
function qaSetEn(v) { gSet(K_QA_EN, v ? '1' : '0'); }
function qaSkipped() { return gGet(K_QA_SKIP) === '1'; }  // 本机已输暗号 → 永久跳过问答层
function qaSkipSet(v) { gSet(K_QA_SKIP, v ? '1' : '0'); }
function pinHintThen(next) {
if (pinHash() || gGet(K_PIN_HINT) === '1') { if (next) next(); return; }
gSet(K_PIN_HINT, '1');
padOpen({
kind: 'info', title: '小提醒：应用锁', ico: ICON_SHIELD, okLabel: '知道了',
sub: '新增了【应用锁】的自定义锁屏密码功能，可用于防止被人偷看手机聊天记录。问答层只拦「不知道答案的人」，开启数字密码后每次打开还需输密码，更稳妥。可在 设置 → 应用锁 里开启。',
onPrimary: function () { if (next) next(); }
});
}
function qaAnswerOk(v, h) { return h53(String(v == null ? '' : v).trim()) === h; }
function sessOk() { try { return sessionStorage.getItem(SESS) === '1'; } catch (e) { return false; } }
function sessMark() { try { sessionStorage.setItem(SESS, '1'); } catch (e) {} }
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(function () { t.className = 'cc-toast'; }, 2200);
}
const ICON_LOCK = '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 018 0v3"/><circle cx="12" cy="15.5" r="1.5" fill="currentColor"/><path d="M12 17v1.5"/></svg>';
const ICON_SHIELD = '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l8 3.5V11c0 5-3.4 9.4-8 11-4.6-1.6-8-6-8-11V5.5z"/></svg>';
let MASK = null;
function maskEl() {
if (!MASK) {
MASK = document.createElement('div');
MASK.id = 'applock-mask';
MASK.className = 'applock-mask';   // CSS 全用 .applock-mask 类选择器，id 仅供脚本/测试定位
MASK.hidden = true;
MASK.addEventListener('click', onMaskClick);
document.body.appendChild(MASK);
}
return MASK;
}
let cur = null;   // 当前面板配置
let buf = '';     // pad 输入缓冲
function render() {
const m = maskEl();
const o = cur;
let inner = '<div class="applock-box">' +
'<div class="applock-ico">' + (o.ico || ICON_LOCK) + '</div>' +
'<div class="applock-title">' + (o.title || '') + '</div>' +
(o.sub ? '<div class="applock-sub">' + o.sub + '</div>' : '');
if (o.kind === 'text') {
inner += '<input class="applock-txt" type="text" id="applock-txt" maxlength="' + (o.maxlen || 60) + '"' +
(o.value != null ? ' value="' + String(o.value).replace(/"/g, '&quot;') + '"' : '') +
(o.placeholder ? ' placeholder="' + o.placeholder + '"' : '') + ' autocomplete="off">' +
'<div class="applock-err" id="applock-err"></div>' +
'<div class="applock-btns">' +
(o.cancel !== false ? '<button type="button" class="al-ghost" data-link="cancel">' + (o.cancelLabel || '取消') + '</button>' : '') +
'<button type="button" class="al-primary" data-submit="1">' + (o.okLabel || '确定') + '</button>' +
'</div>' +
(o.links && o.links.length ? '<div class="applock-links">' + o.links.map(function (l) {
return '<button data-link="' + l.act + '">' + l.label + '</button>';
}).join('') + '</div>' : '');
} else if (o.kind === 'info') {
inner += '<div class="applock-btns" style="margin-top:6px">' +
(o.secondary ? '<button type="button" class="al-ghost" data-link="' + o.secondary.act + '">' + o.secondary.label + '</button>' : '') +
'<button type="button" class="al-primary" data-ok="1">' + (o.okLabel || '知道了') + '</button>' +
'</div>';
} else { // pad
let dots = '';
for (let i = 0; i < o.max; i++) dots += '<i></i>';
const keyLabels = { C: 'C', b: '⌫' };
let kh = '';
['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'b'].forEach(function (k) {
kh += '<button class="applock-key' + (/^\d$/.test(k) ? '' : ' dim') + '" data-k="' + k + '">' + (keyLabels[k] || k) + '</button>';
});
inner += '<div class="applock-dots" id="applock-dots">' + dots + '</div>' +
'<div class="applock-err" id="applock-err"></div>' +
'<div class="applock-keys">' + kh + '</div>' +
'<button class="applock-ok" id="applock-ok" disabled>' + (o.confirm || '确定') + '</button>' +
(o.links && o.links.length ? '<div class="applock-links">' + o.links.map(function (l) {
return '<button data-link="' + l.act + '">' + l.label + '</button>';
}).join('') + '</div>' : '');
}
inner += '</div>';
m.innerHTML = inner;
if (o.kind === 'text') {
try {
const inp = document.getElementById('applock-txt');
if (inp) setTimeout(function () { try { inp.focus(); } catch (e) {} }, 60);
} catch (e) {}
}
syncPad();
}
function box() { const m = maskEl(); return m.firstElementChild; }
function shake() {
const b = box();
if (!b) return;
b.classList.remove('applock-shake');
void b.offsetWidth;
b.classList.add('applock-shake');
}
function showErr(msg) {
const e = box() ? box().querySelector('#applock-err') : null;
if (e) e.textContent = msg || '';
if (msg) shake();
}
function syncPad() {
if (!cur || cur.kind !== 'pad') return;
const b = box();
if (!b) return;
const dots = b.querySelector('#applock-dots');
if (dots) Array.prototype.forEach.call(dots.children, function (d, i) {
d.className = i < buf.length ? 'on' : '';
});
const ok = b.querySelector('#applock-ok');
if (ok) ok.disabled = buf.length < (cur.min || 1);
}
function padAdd(d) {
showErr('');
if (buf.length >= cur.max) return;
buf += d;
syncPad();
if (buf.length >= cur.max) padTry();
}
function padTry() {
if (!cur || cur.kind !== 'pad') return;
if (buf.length < (cur.min || 1)) return;
const pin = buf;
if (cur.check && !cur.check(pin)) return; // check 失败时内部已提示+清空
const cb = cur.onOk;
cur = null; buf = '';
const m = maskEl(); m.hidden = true;
if (cb) cb(pin);
}
function close(cb) {
const oc = cur ? (cur.onCancel || null) : null;
cur = null; buf = '';
maskEl().hidden = true;
if (cb) cb(); else if (oc) oc();
}
function padOpen(o) {
cur = Object.assign({}, o);
if (o.kind !== 'text' && o.kind !== 'info') { cur.kind = 'pad'; if (!cur.max) cur.max = 6; if (cur.min == null) cur.min = 1; }
buf = '';
render();
maskEl().hidden = false;
}
function onMaskClick(e) {
const t = e.target;
if (!t || !t.closest) return;
const key = t.closest('.applock-key');
if (key) {
const k = key.getAttribute('data-k');
if (k === 'C') { buf = ''; syncPad(); return; }
if (k === 'b') { buf = buf.slice(0, -1); syncPad(); return; }
if (/^\d$/.test(k)) { padAdd(k); return; }
return;
}
if (t.closest('#applock-ok')) { padTry(); return; }
if (t.closest('[data-ok]')) {
if (!cur || cur.kind !== 'info') return;
const oc = cur.onPrimary;
cur = null; buf = '';
maskEl().hidden = true;
if (oc) oc();
return;
}
if (t.closest('[data-submit]')) {
if (!cur || cur.kind !== 'text') return;
const inp = document.getElementById('applock-txt');
const v = inp ? String(inp.value || '').trim() : '';
if (cur.onSubmit) cur.onSubmit(v);
return;
}
if (t.closest('[data-link]')) {
const act = t.closest('[data-link]').getAttribute('data-link');
if (!cur) return;
if (act === 'cancel') { const oc = cur.onCancel || null; cur = null; buf = ''; maskEl().hidden = true; if (oc) oc(); return; }
if (cur.onLink) { cur.onLink(act); return; }
}
}
function pinOk(pin) { return pinHash() !== '' && pinHash() === h53(pin); }
function flowNewPin(cfg) {
padOpen({
title: cfg.t1, sub: cfg.s1, min: 4, max: 6, confirm: '确定', ico: ICON_LOCK,
cancelLabel: '取消',
links: [{ act: 'cancel', label: '取消' }],
check: function (pin) {
if (!/^\d{4,6}$/.test(pin)) { showErr('密码需为 4-6 位数字'); buf = ''; syncPad(); return false; }
return true;
},
onOk: function (pin) {
padOpen({
title: cfg.t2, sub: cfg.s2, min: 4, max: 6, confirm: '确定', ico: ICON_LOCK,
links: [{ act: 'cancel', label: '取消' }],
check: function (p2) {
if (p2 !== pin) { showErr('两次输入不一致，请重输'); buf = ''; syncPad(); return false; }
return true;
},
onOk: function () { if (cfg.done) cfg.done(pin); },
onCancel: function () { if (cfg.cancel) cfg.cancel(); else close(); }
});
},
onCancel: function () { if (cfg.cancel) cfg.cancel(); else close(); }
});
}
function textAsk(o) {
padOpen(Object.assign({ kind: 'text' }, o));
}
function askQa(ok, cancel) {
const qa = qaGet();
if (!qa) { if (cancel) cancel(); return; }
textAsk({
title: '安全问题', sub: qa.q, placeholder: '输入答案（原样输入，区分大小写）',
maxlen: 60, cancelLabel: '取消',
onSubmit: function (v) {
if (!v) { showErr('请输入答案'); return; }
if (qa.h === h53(v)) { if (ok) ok(); }
else { const inp = document.getElementById('applock-txt'); if (inp) inp.value = ''; showErr('答案不正确，请重试'); }
},
onCancel: function () { if (cancel) cancel(); }
});
}
function askQaSetup(done) {
textAsk({
title: '设置安全问题', sub: '忘记密码时，回答正确即可重设。请输入一个问题：',
placeholder: '例如：我们第一次见面的城市？', maxlen: 40, okLabel: '下一步',
onSubmit: function (q) {
if (!q) { showErr('问题不能为空'); return; }
textAsk({
title: '设置答案', sub: '请牢记答案（原样输入，区分大小写），忘记密码时回答它即可重设：',
placeholder: '安全问题的答案', maxlen: 60, okLabel: '完成',
onSubmit: function (a) {
if (!a) { showErr('答案不能为空'); return; }
if (done) done(q, a);
cur = null; buf = '';
maskEl().hidden = true;
},
onCancel: function () { if (cur) close(); }
});
},
onCancel: function () { if (cur) close(); }
});
}
function showLock() {
padOpen({
title: '应用锁已开启', sub: '输入密码解锁本站',
min: 1, max: 6, confirm: '解锁', ico: ICON_LOCK,
links: [{ act: 'forget', label: '忘记密码？' }],
check: function (pin) {
if (pinOk(pin)) return true;
showErr('密码不正确'); buf = ''; syncPad();
return false;
},
onOk: function () { sessMark(); maskEl().hidden = true; },
onLink: function (act) {
if (act === 'forget') lockForget();
}
});
}
function ownerDisableByCode(after, onBack) {
textAsk({
title: '输暗号关闭应用锁', sub: '本机未设安全问题，无法用问答重置。机主可输入暗号直接关闭应用锁。暗号一共 6 位数字：前两位是 99，后 4 位是 mochi 字卡生日的字面数字（把生日日期原样写成 4 位数），生日就在开屏第一页的章节目录里（点开第一页顶部的「目录」，逐章翻一下就能找到）；第一页的章节目录里和第二页最顶那张时间线卡都写着——日期一直是很简单的字面意思，不是隐藏答案；开屏最底下的部署时间不算：',
placeholder: '暗号', maxlen: 12, okLabel: '关闭应用锁', cancelLabel: '返回',
onSubmit: function (v) {
if (normCode(v) === QA_SKIP_CODE) { setEn(false); sessMark(); toast('应用锁已关闭'); maskEl().hidden = true; if (after) after(); }
else { const inp = document.getElementById('applock-txt'); if (inp) inp.value = ''; showErr('暗号不对'); }
},
onCancel: onBack
});
}
function lockForget() {
const qa = qaGet();
if (!qa) {
padOpen({
kind: 'info', title: '无法重置', ico: ICON_SHIELD, okLabel: '返回锁屏',
secondary: { act: 'owner-escape', label: '输暗号关闭应用锁' },
onPrimary: showLock,
onLink: function (act) { if (act === 'owner-escape') ownerDisableByCode(null, showLock); },
sub: '设置密码时未设置安全问题，无法通过问答找回。机主可输暗号直接关闭应用锁（关闭即解锁进入）；否则只能清除本站数据后重来（聊天记录会丢失，建议先在有数据的设备上导出备份）。'
});
return;
}
maskEl().hidden = true;   // 问答文本屏本身也是 mask 屏，无需先隐藏
askQa(function () {
flowNewPin({
t1: '重设密码', s1: '设置 4-6 位新数字密码', t2: '再输入一次确认', s2: '请再输入一次新密码',
done: function (pin) {
savePin(pin); sessMark();
toast('已重设密码并解锁');
maskEl().hidden = true;
},
cancel: function () { showLock(); }
});
}, function () { showLock(); });
}
function padVerify(opts) {
const links = [{ act: 'cancel', label: '取消' }];
if (opts.forget) links.push({ act: 'forget', label: '忘记密码？' });
padOpen({
title: opts.title || '验证密码', sub: opts.sub || '请输入当前密码',
min: 1, max: 6, confirm: '确定', ico: ICON_LOCK,
links: links,
check: function (pin) {
if (pinOk(pin)) return true;
showErr('密码不正确'); buf = ''; syncPad();
return false;
},
onOk: function (pin) {
maskEl().hidden = true;
if (opts.onOk) opts.onOk(pin);
},
onCancel: function () { if (opts.onCancel) opts.onCancel(); else close(); },
onLink: function (act) {
if (act === 'cancel') { const oc = opts.onCancel || null; maskEl().hidden = true; cur = null; buf = ''; if (oc) oc(); return; }
if (act === 'forget') verifyForget(opts);
}
});
}
function verifyForget(opts) {
const qa = qaGet();
if (!qa) {
padOpen({
kind: 'info', title: '无法用问答重置', ico: ICON_SHIELD, okLabel: '返回',
secondary: { act: 'owner-escape', label: '输暗号关闭应用锁' },
onPrimary: function () { padVerify(opts); },
onLink: function (act) { if (act === 'owner-escape') ownerDisableByCode(function () { syncUi(); syncQaUi(); }, function () { padVerify(opts); }); },
sub: '设置密码时未设置安全问题。机主可输暗号直接关闭应用锁；否则忘记密码只能清除本站数据后重来（聊天记录会丢失）。'
});
return;
}
askQa(function () {
flowNewPin({
t1: '重设密码', s1: '设置 4-6 位新数字密码', t2: '再输入一次确认', s2: '请再输入一次新密码',
done: function (pin) {
savePin(pin); sessMark();
if (opts.onForgetDone) { opts.onForgetDone(); }
else { maskEl().hidden = true; toast('密码已重设'); }
if (opts.afterReset) opts.afterReset();
},
cancel: function () { padVerify(opts); }
});
}, function () { padVerify(opts); });
}
function qaStart(afterAll) {
const items = qaList();
qaAsk(items, 0, afterAll);
}
function qaAsk(items, i, afterAll) {
if (i >= items.length) { if (afterAll) afterAll(); return; }
const mask = maskEl();
mask.hidden = false;
let rows = '';
items.forEach(function (it, idx) {
rows += '<div style="margin:14px 0 0;text-align:left">' +
'<div class="splash-mandatory-sub" style="margin:0 0 6px;text-align:left;letter-spacing:0">' + (idx + 1) + '、' + it.q + '</div>' +
'<input class="applock-txt" type="text" id="qa-ans-' + idx + '" maxlength="60" placeholder="输入答案（原样输入，区分大小写）" autocomplete="off" style="width:100%">' +
'</div>';
});
mask.innerHTML = '<div class="splash-mandatory">' +
'<div class="splash-mandatory-scroll">' +
'<div class="splash-mandatory-head">' +
'<div class="splash-mandatory-title">开屏问答 · 进入前请作答</div>' +
'<div class="splash-mandatory-sub">本站禁止未满 18 周岁的未成年人使用；两题都答对才能进入。答对一次，本机以后不再问答；也可输暗号直接跳过。</div>' +
'</div>' + rows +
'<div class="applock-err" id="applock-err" style="text-align:left;margin-top:10px"></div>' +
'<div style="margin-top:16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap">' +
'<button class="applock-ok" id="qa-page-ok" type="button" data-submit="1">提交答案</button>' +
'<button type="button" data-link="skipqa" id="qa-skip-link" style="background:transparent;border:none;color:var(--muted,#999);font-size:11px;text-decoration:underline;padding:6px;cursor:pointer">输暗号跳过问答（本机永久）</button>' +
'</div>' +
'</div></div>';
const submit = function () {
let firstBad = -1;
items.forEach(function (it, idx) {
const inp = document.getElementById('qa-ans-' + idx);
const v = inp ? inp.value : '';
if (!qaAnswerOk(v, it.h)) { if (firstBad < 0) firstBad = idx; if (inp) inp.value = ''; }
});
const errEl = document.getElementById('applock-err');
if (firstBad >= 0) {
if (errEl) errEl.textContent = '第 ' + (firstBad + 1) + ' 题答案不对，再想想～（两题都要答对才能进入）';
return;
}
if (errEl) errEl.textContent = '';
qaSkipSet(true);
try { if (window.toast) window.toast('已解锁：本机以后不再问答'); } catch (e) {}
if (afterAll) afterAll();
};
const okBtn = document.getElementById('qa-page-ok');
if (okBtn) okBtn.addEventListener('click', submit);
items.forEach(function (it, idx) {
const inp = document.getElementById('qa-ans-' + idx);
if (inp) inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
});
const skip = document.getElementById('qa-skip-link');
if (skip) skip.addEventListener('click', function () { qaSkipAsk(items, 0, afterAll); });
}
function qaSkipAsk(items, i, afterAll) {
textAsk({
title: '跳过开屏问答', sub: '暗号一共 6 位数字：前两位是 99，后 4 位是 mochi 字卡生日的字面数字（把生日日期原样写成 4 位数）。mochi 字卡的生日写在开屏第一页的章节目录里（点开第一页顶部的「目录」逐章翻一下就能找到）——第一页的章节目录里和第二页最顶那张时间线卡都写着——日期一直是很简单的字面意思，不是隐藏答案；开屏最底下的部署时间不算（那只是用来判断有没有更新到新版本）。输入暗号后，这台设备以后每次打开都不再问答（不再显示问答层）。警告：一旦有人把密码二传（告诉别人），发现后密码就会被重新设置，请不要外传。不输入暗号也不影响正常使用。这个暗号与开屏公告区「防未成年人·内置字卡锁定」卡的二级验证密码是同一个（同一串 6 位数字）：在那张卡点「输入密码解锁」用的也是它。',
placeholder: '输暗号', maxlen: 12, okLabel: '确定', cancelLabel: '返回',
onSubmit: function (v) {
if (normCode(v) === QA_SKIP_CODE) {
qaSkipSet(true);
toast('已跳过：本机以后不再问答');
qaAsk(items, items.length, afterAll);   // 直接进下一层（密码锁 或 解锁完成）
} else {
const inp = document.getElementById('applock-txt'); if (inp) inp.value = '';
showErr('暗号不对');
}
},
onCancel: function () { qaAsk(items, i, afterAll); }
});
}
function evalLock() {
if (MASK && !MASK.hidden) return;   // 已锁屏中
if (enabled() && !pinHash()) { selfHealChecked(); return; }
const needPin = enabled() && !!pinHash();
const needQa = false; // 传讯版：开屏问答门整层移除，打开即用
if (!needPin && !needQa) return;
if (needQa) {
qaStart(function () {
pinHintThen(function () {
if (needPin && !sessOk()) showLock();
else { sessMark(); maskEl().hidden = true; }
});
});
return;
}
if (sessOk()) return;               // 数字密码锁：本会话已解过 → 同标签刷新不重锁
showLock();
}
function selfHealChecked() {
const key = G + ':' + K_PIN;
try {
if (window.idbGet) {
window.idbGet(key).then(function (v) {
if (v) { gSet(K_PIN, v); evalLock(); }   // IDB 有密码：回填本机后重新评估锁屏
else { setEn(false); }                     // 双端都无密码：真异常态，关锁防卡死
}).catch(function () { setEn(false); });
return;
}
} catch (e) {}
setEn(false);   // 无 idbGet 兜底，按原行为自愈关闭
}
function enEl() { return document.getElementById('applock-en'); }
function subEl() { return document.getElementById('applock-sub'); }
function qaEl() { return document.getElementById('applock-qa-en'); }
function qaSubEl() { return document.getElementById('applock-qa-sub'); }
function syncUi() {
const c = enEl();
const s = subEl();
if (!c || !s) return;
const on = enabled() && !!pinHash();
c.checked = on;
let html;
if (on) {
html = '<span>已开启：每次打开本站都需要输入密码，防止别人偷看聊天记录。</span>' +
actsHtml([{ act: 'modify', label: '修改密码' }, { act: 'qa', label: '修改安全问题' }]);
} else if (pinHash()) {
html = '<span>已设过密码（当前关闭），拨动开关即可重新开启。</span>' +
actsHtml([{ act: 'modify', label: '修改密码' }, { act: 'qa', label: '修改安全问题' }]);
} else {
html = '<span>未开启。开启后每次打开本站都要输入密码；可再设一个安全问题，忘记密码时用它重置。</span>';
}
s.innerHTML = html;
Array.prototype.forEach.call(s.querySelectorAll('[data-aa]'), function (b) {
b.addEventListener('click', function () {
const act = b.getAttribute('data-aa');
if (act === 'modify') flowModify();
else if (act === 'qa') flowQaEdit();
});
});
}
function actsHtml(acts) {
if (!acts || !acts.length) return '';
return '<span class="applock-acts">' + acts.map(function (a) {
return '<button type="button" data-aa="' + a.act + '">' + a.label + '</button>';
}).join('') + '</span>';
}
function flowModify() {
if (!pinHash()) { toast('请先开启应用锁'); return; }
padVerify({
title: '修改密码', sub: '先输入当前密码', forget: true,
onOk: function () {
flowNewPin({
t1: '设置新密码', s1: '设置 4-6 位新数字密码', t2: '再输入一次确认', s2: '请再输入一次新密码',
done: function (pin) { savePin(pin); toast('密码已更新'); syncUi(); },
cancel: function () { syncUi(); }
});
},
onForgetDone: function () { toast('密码已重设'); syncUi(); },
onCancel: function () { syncUi(); }
});
}
function flowQaEdit() {
if (!pinHash()) { toast('请先开启应用锁'); return; }
padVerify({
title: '修改安全问题', sub: '先输入当前密码', forget: true,
onOk: function () {
askQaSetup(function (q, a) {
saveQa(q, h53(a)); toast('安全问题已更新'); syncUi();
});
},
onForgetDone: function () { toast('密码已重设（如需再改安全问题请再次进入）'); syncUi(); },
onCancel: function () { syncUi(); }
});
}
function qaGuard(next, cancel) {
const onCancel = function () { if (cancel) cancel(); else { syncQaUi(); syncUi(); } };
if (pinHash()) {
padVerify({
title: '验证身份', sub: '先输入当前密码', forget: true,
onOk: function () { next(); },
onForgetDone: function () { toast('密码已重设'); next(); },
onCancel: onCancel
});
return;
}
textAsk({
title: '验证身份', sub: '本机未设数字密码，请输入开屏问答的暗号继续。暗号一共 6 位数字：前两位是 99，后 4 位是 mochi 字卡生日的字面数字（把生日日期原样写成 4 位数），生日就在开屏第一页的章节目录里（点开第一页顶部的「目录」，逐章翻一下就能找到）；第一页的章节目录里和第二页最顶那张时间线卡都写着——日期一直是很简单的字面意思，不是隐藏答案；开屏最底下的部署时间不算：',
placeholder: '暗号', maxlen: 12, okLabel: '确定', cancelLabel: '取消',
onSubmit: function (v) {
if (normCode(v) === QA_SKIP_CODE) { next(); }
else {
const inp = document.getElementById('applock-txt'); if (inp) inp.value = '';
showErr('暗号不对');
}
},
onCancel: onCancel
});
}
function syncQaUi() {
const c = qaEl();
const s = qaSubEl();
if (!c || !s) return;
const on = qaEnabled();
c.checked = on;
const n = qaList().length;
let html;
if (on) {
const acts = qaSkipped() ? [{ act: 'qa-unskip', label: '恢复本机问答' }] : [];
html = '<span>已开启：首次进入时答对 <b>' + n + '</b> 道固定问答题，本机即永久放行（不再重复问答）' +
(enabled() && !!pinHash() ? '，再输入数字密码' : '') + '。' +
(qaSkipped() ? '本机已输暗号跳过问答（当前不再询问）。' : '答对一次后本机即永久放行；也可点「输暗号」直接跳过。') +
'</span>' + actsHtml(acts);
} else {
html = '<span>未开启。首次答对固定问答题后本机永久放行（不再重复询问）；可不设上方数字密码锁单独使用。也可输暗号直接永久跳过问答层。</span>';
}
s.innerHTML = html;
Array.prototype.forEach.call(s.querySelectorAll('[data-aa]'), function (b) {
b.addEventListener('click', function () {
const act = b.getAttribute('data-aa');
if (act === 'qa-unskip') { qaSkipSet(false); toast('已恢复：本机再次打开会询问问答'); syncQaUi(); }
});
});
}
function bindQaSettings() {
const c = qaEl();
const s = qaSubEl();
if (!c || !s) return;
syncQaUi();
c.addEventListener('change', function () {
const wantOn = c.checked;
c.disabled = true;
const done = function () { c.disabled = false; syncQaUi(); syncUi(); };
if (wantOn) {
qaSetEn(true);
done();
toast('开屏问答已开启');
} else {
qaGuard(function () {
qaSetEn(false);
done();
toast('开屏问答已关闭');
}, function () {
c.disabled = false;
c.checked = true;    // 验证未通过 → 保持开启
syncQaUi(); syncUi();
});
}
});
}
function bindSettings() {
const c = enEl();
const s = subEl();
if (!c || !s) return;
syncUi();
c.addEventListener('change', function () {
const wantOn = c.checked;
c.disabled = true;
const done = function () { c.disabled = false; syncUi(); syncQaUi(); };
if (wantOn) {
if (pinHash()) { setEn(true); done(); toast('应用锁已开启'); return; }
flowNewPin({
t1: '设置解锁密码', s1: '设置 4-6 位数字密码', t2: '再输入一次确认', s2: '请再输入一次',
done: function (pin) {
savePin(pin);
setEn(true);
done();
toast('应用锁已开启');
if (!qaGet()) {   // 顺手引导设置安全问题（可跳过，跳过即无问答重置途径）
setTimeout(function () {
askQaSetup(function (q, a) {
saveQa(q, h53(a)); toast('安全问题已记录'); syncUi();
});
}, 300);
}
},
cancel: done
});
} else {
padVerify({
title: '关闭应用锁', sub: '输入当前密码确认关闭（防止旁人随手关掉锁）',
forget: true,
onOk: function () { setEn(false); toast('应用锁已关闭'); done(); },
onForgetDone: function () { setEn(false); toast('已重设密码并关闭应用锁'); done(); },
onCancel: function () { done(); }
});
}
});
}
function fireLock() { try { evalLock(); } catch (e) {} }
function init() {
bindSettings();
bindQaSettings();
if (IS_AUTOMATION) { fireLock(); return; }
let tries = 0;
const waitSplash = function () {
if (!document.getElementById('splash')) { fireLock(); return; }
if (++tries > 60) { fireLock(); return; }   // 最多等 ~30s，开屏异常不隐藏时兜底
setTimeout(waitSplash, 500);
};
setTimeout(waitSplash, 400);   // 让开屏先完成首帧
document.addEventListener('mochi-restore-done', function () {
if (IS_AUTOMATION) { fireLock(); return; }
if (!document.getElementById('splash')) { fireLock(); }
});
}
if (document.body) init();
else document.addEventListener('DOMContentLoaded', init);
window.__applockReady = true;
window.__applockQaTest = {
getList: function () { return qaList(); }
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("applock.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("applock.js"); try { console.error("[JS] applock.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[applock.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/card-lock.js ===== */
(function () { try {
(function () {
window.mochiPresetSizeTip = '字卡太多不用全开：「默认聊天字卡」和「聊天默认字卡·词典」都是很大的池子（词典还含扩展常用词，是数量最多的一类）。抽卡按分组随机，字卡多 ≠ 回复更好用——量太大反而更容易抽到生僻、重复或不合适的内容。如果你不常用词典拼字 / 拼句玩法，建议把词典关掉：到「字卡库 → 聊天默认字卡·词典」页点「使用的全部关闭」，或按分组「整组停用」、逐张关闭，只留常用的语录。关闭不影响其他任何功能，需要时随时可以再打开。';
const GNS = 'xy-home-v2';
const STATE_SHORT = 'cardlock-state';
const LS_KEY = 'xy-home-v2:cardlock-state'; // 'locked' | 'open'（#1497 起仅作诊断留痕）
const PW_HASH = '4240701628';
function normCode(v) {
return String(v == null ? '' : v)
.replace(/\s+/g, '')
.replace(/[０-９]/g, function (d) { return String.fromCharCode(d.charCodeAt(0) - 65248); });
}
function fnv1a(s) {
let h = 0x811c9dc5;
for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 0x01000193) >>> 0; }
return String(h >>> 0);
}
function stGet() {
try {
if (window.xyStore) {
const v = window.xyStore(GNS).get(STATE_SHORT);
if (v !== null && v !== undefined) return v;
}
} catch (e) {}
try { return localStorage.getItem(LS_KEY); } catch (e) { return null; }
}
function stSet(v) {
try { if (window.xyStore) { window.xyStore(GNS).set(STATE_SHORT, v); return; } } catch (e) {}
try { localStorage.setItem(LS_KEY, v); } catch (e) {}
}
/* 传讯版：私人自用部署，内置字卡默认解锁（未设置过锁定状态时视为 open）。
   如需重新上锁：设置里可再次锁定，或把 cardlock-state 写为 'locked'。 */
function isOpen() {
try {
const v = stGet();
if (v === null || v === undefined || v === '') return true;
return v === 'open';
} catch (e) { return true; }
}
(function healMigrated() {
try {
if (localStorage.getItem(LS_KEY)) return;
const moved = localStorage.getItem('xy-home-v2:default:cardlock-state');
if (moved === 'open') stSet('open');
} catch (e) {}
})();
let lastOpen = isOpen();
window.cardLockOpen = isOpen;
document.addEventListener('mochi-wrj-heal', function () {
try {
const open = isOpen();
if (open !== lastOpen) {
lastOpen = open;
document.dispatchEvent(new Event(open ? 'mochi-cardlock-open' : 'mochi-cardlock-locked'));
}
} catch (e) {}
});
document.addEventListener('mochi-restore-done', function () {
try {
const open = isOpen();
if (open !== lastOpen) {
lastOpen = open;
document.dispatchEvent(new Event(open ? 'mochi-cardlock-open' : 'mochi-cardlock-locked'));
}
} catch (e) {}
});
let fails = 0, failUntil = 0;
window.cardLockTryUnlock = function (pw) {
const now = Date.now();
if (now < failUntil) return { ok: false, msg: '尝试太频繁，请 ' + Math.ceil((failUntil - now) / 1000) + ' 秒后再试' };
if (fnv1a('mochi#' + normCode(pw)) === PW_HASH) {
fails = 0;
stSet('open');
lastOpen = true;
document.dispatchEvent(new Event('mochi-cardlock-open'));
return { ok: true };
}
fails++;
if (fails >= 5) { failUntil = now + 60000; fails = 0; return { ok: false, msg: '错误次数过多，请 1 分钟后再试' }; }
return { ok: false, msg: '密码不对（还剩 ' + (5 - fails) + ' 次机会）' };
};
window.cardLockRelock = function () {
stSet('locked');
lastOpen = false;
document.dispatchEvent(new Event('mochi-cardlock-locked'));
};
window.cardLockConfirmPersisted = function (expect, cb) {
let tries = 0;
(function poll() {
try {
if (window.idbGet) {
window.idbGet(LS_KEY).then(function (v) {
if (v === expect || ++tries > 15) { cb(); return; }
setTimeout(poll, 200);
}).catch(cb);
} else { cb(); }
} catch (e) { cb(); }
})();
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("card-lock.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("card-lock.js"); try { console.error("[JS] card-lock.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[card-lock.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/dcp-master.js ===== */
(function () { try {
(function () {
function dcpAll(st) {
try {
const s = st || window.activeStore();
const v = s.get('reply-dcp-all');
if (v === null || v === undefined || v === '') return 100;
const n = Number(v);
if (isNaN(n)) return 100;
return Math.max(0, Math.min(100, n));
} catch (e) { return 100; }
}
function dcpEff(v, st) {
const n = Number(v);
if (!isFinite(n)) return 0;
let a = 100;
try { a = dcpAll(st); } catch (e) { a = 100; }
if (a >= 100) return Math.max(0, Math.min(100, n));
return Math.max(0, Math.min(100, Math.round(n * a / 100)));
}
window.dcpAll = dcpAll;
window.dcpEff = dcpEff;
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("dcp-master.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("dcp-master.js"); try { console.error("[JS] dcp-master.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[dcp-master.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/media-pool.js ===== */
(function () { try {
(function () {
const FULL = 'xy-home-v2:media:';
const TOK = '@@m:';
const TOKEN_RE = /^@@m:([0-9a-f]{32})$/;
const OK = typeof crypto !== 'undefined' && crypto.subtle && window.idbGet && window.idbGetMany && window.idbSetAll;
window.mochiMediaExpand = function (s) { return null; };
window.mochiMediaExpandAsync = function (s, cb) { try { cb(null); } catch (e) {} };
window.mochiMediaIsToken = function (s) { return typeof s === 'string' && TOKEN_RE.test(s); };
var KIND_HEAD_RE = /^data:([a-z0-9.+-]+)\/([a-z0-9.+-]+)[;,]/i;
var NOMIME_RE = /^data:;base64,/i;
var B64A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function noMimeImgMime(t) {
const comma = t.indexOf(',');
const b64 = comma >= 0 ? t.slice(comma + 1, comma + 1 + 48) : '';
const out = [];
for (let i = 0; i + 3 < b64.length && out.length < 12; i += 4) {
const a = B64A.indexOf(b64.charAt(i)), b2 = B64A.indexOf(b64.charAt(i + 1));
const c = B64A.indexOf(b64.charAt(i + 2)), d = B64A.indexOf(b64.charAt(i + 3));
if (a < 0 || b2 < 0 || c < 0 || d < 0) break;
out.push((a << 2) | (b2 >> 4), ((b2 & 15) << 4) | (c >> 2), ((c & 3) << 6) | d);
}
if (out.length >= 3 && out[0] === 0xFF && out[1] === 0xD8) return 'image/jpeg';
if (out.length >= 4 && out[0] === 0x89 && out[1] === 0x50 && out[2] === 0x4E && out[3] === 0x47) return 'image/png';
if (out.length >= 3 && out[0] === 0x47 && out[1] === 0x49 && out[2] === 0x46) return 'image/gif';
if (out.length >= 12 && out[0] === 0x52 && out[1] === 0x49 && out[2] === 0x46 && out[3] === 0x46 && out[8] === 0x57 && out[9] === 0x45 && out[10] === 0x42 && out[11] === 0x50) return 'image/webp';
if (out.length >= 2 && out[0] === 0x42 && out[1] === 0x4D) return 'image/bmp';
return '';
}
function mediaPayloadKind(s) {
if (typeof s !== 'string' || !s) return '';
if (window.chatIsDataImgLikeSrc) {
if (window.chatIsDataAudioSrc && window.chatIsDataAudioSrc(s)) return 'audio';
return window.chatIsDataImgLikeSrc(s) ? 'image' : '';
}
let t = s;
for (let i = 0; i < t.length; i++) {
const ch = t.charAt(i);
if (ch !== ' ' && ch !== '\t' && ch !== '\n' && ch !== '\r' && ch !== '\f') { t = t.slice(i); break; }
}
const head = t.length > 64 ? t.slice(0, 64) : t;
if (NOMIME_RE.test(head)) return (window.chatB64ImgMime ? window.chatB64ImgMime(s) : noMimeImgMime(head)) ? 'image' : '';
const m = KIND_HEAD_RE.exec(head);
if (!m) return '';
const k = m[1].toLowerCase();
return k === 'audio' ? 'audio' : (k === 'video' ? '' : 'image');
}
if (!OK) return;
const map = new Map();            // hash -> dataURL（已解析/已落池内容，渲染热缓存）
const missing = new Set();        // hash -> true（idbGet 确认池缺失）
let missReads = 0;
const MISS_READ_MAX = 8;
const TOK_WATCH_MS = 15000;
let missPumpT = null;
function missRetryPump() {
if (missPumpT) return;
missPumpT = setTimeout(function () {
missPumpT = null;
if (missReads >= MISS_READ_MAX) return;
try { scanRoot(document); } catch (e) {}
}, 300);
}
window.mochiMediaTokenMissing = function (s) { const m = TOKEN_RE.exec(s || ''); return !!(m && missing.has(m[1])); };
const markQueue = new Set();
let markT = null;
const MISS_PLACEHOLDER = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="90"><rect width="100%" height="100%" fill="#ececec"/><text x="50%" y="50%" font-size="14" fill="#9a9a9a" text-anchor="middle" dominant-baseline="middle">图片缺失</text></svg>');
function flushMissingMarks() {
markT = null;
if (!markQueue.size) return;
const list = Array.from(markQueue); markQueue.clear();
let nodes;
try { nodes = document.querySelectorAll('img[src^="' + TOK + '"]'); } catch (e) { nodes = []; }
Array.prototype.forEach.call(nodes, function (el) {
let m; try { m = TOKEN_RE.exec(el.getAttribute('src') || ''); } catch (e2) { m = null; }
if (!m || list.indexOf(m[1]) < 0) return;
try { el.classList.add('media-tok-missing'); el.alt = '图片缺失'; el.src = MISS_PLACEHOLDER; } catch (e3) {}
});
}
function markMissing(h) {
markQueue.add(h);
if (markT) return;
markT = setTimeout(flushMissingMarks, 120);
}
const phReg = new Map();          // hash -> [占位 span（.__mochiImg=原 img）]
window.mochiMediaPhRegister = function (h, ph, img) {
if (!ph || !ph.nodeType || !TOKEN_RE.test(TOK + h)) return;
let list = phReg.get(h);
if (!list) { list = []; phReg.set(h, list); }
if (list.indexOf(ph) < 0) { ph.__mochiImg = img || null; list.push(ph); }
};
window.mochiMediaPhRestore = function (h, v) {
const list = phReg.get(h);
if (!list || typeof v !== 'string' || mediaPayloadKind(v) !== 'image') return; // FIX #948 判据大小写/空白不敏感
phReg.delete(h);
list.forEach(function (ph) {
try {
const im = ph.__mochiImg;
if (im) {
try { ph.replaceWith(im); } catch (e2) {}
im.classList.remove('media-tok-missing');
im.removeAttribute('alt');
im.src = v;
}
} catch (e) {}
});
};
const inflight = {};              // hash -> true（渲染侧单飞取回）
const phImgs = new Map();         // hash -> Set<img>（正显示软占位、待池读回后原位换回）
const softTry = new Map();        // hash -> 已用重试次数
const SOFT_RETRY_MS = [1200, 4000, 10000];
function restorePhImgs(h, v) {
const set = phImgs.get(h);
if (!set) return;
phImgs.delete(h);
set.forEach(function (el) {
try { el.classList.remove('media-tok-missing'); el.removeAttribute('alt'); el.src = v; } catch (e) {}
});
}
function softMissImg(img, h) {
if (img) {
try { img.classList.add('media-tok-missing'); img.alt = '图片缺失'; img.src = MISS_PLACEHOLDER; } catch (e) {}
let set = phImgs.get(h);
if (!set) { set = new Set(); phImgs.set(h, set); }
set.add(img);
}
const n = softTry.get(h) || 0;
if (n >= SOFT_RETRY_MS.length) return;   // 预算用尽：保持占位，等重渲染/下次会话再试
softTry.set(h, n + 1);
setTimeout(function () {
const info = {};
let p;
try { p = window.idbGet(FULL + h, info); } catch (e) { p = null; }
if (!p || !p.then) return;
p.then(function (v) {
if (typeof v === 'string' && mediaPayloadKind(v) === 'image') { // FIX #948
softTry.delete(h);
missing.delete(h);
if (!map.has(h)) map.set(h, v);
restorePhImgs(h, v);
return;
}
if (info.ambiguous) { softMissImg(null, h); return; }   // 仍是读失败：预算内再试
missing.add(h);                                        // 这回读到了「确实没有」→ 原缺失语义
markMissing(h);
}).catch(function () {});
}, SOFT_RETRY_MS[n]);
}
let writeBuf = [];                // 待落池 [{k,v}]
let flushT = null;
window.mochiMediaExpand = function (s) {
const m = TOKEN_RE.exec(s || '');
return m ? (map.get(m[1]) || null) : null;
};
window.mochiMediaExpandAsync = function (s, cb) {
const done = function (v) { try { cb(v); } catch (e) {} };
const m = TOKEN_RE.exec(String(s || ''));
if (!m) { done(null); return; }
const c = map.get(m[1]);
if (typeof c === 'string' && c.indexOf('data:audio/') === 0) { done(c); return; }
window.idbGet(FULL + m[1]).then(function (v) {
done(typeof v === 'string' && v.indexOf('data:audio/') === 0 ? v : null);
}).catch(function () { done(null); });
};
window.mochiMediaResolve = function (s) {
const m = TOKEN_RE.exec(String(s || ''));
if (!m) return Promise.resolve(null);
const c = map.get(m[1]);
if (typeof c === 'string' && c) return Promise.resolve(c);
return window.idbGet(FULL + m[1]).then(function (v) {
return (typeof v === 'string' && v) ? v : null;
}).catch(function () { return null; });
};
const paintWait = new Map();          // hash -> [{ el, done }]
const PAINT_WAIT_MS = 1200;
function paintFinish(el, done, ok) {
try { el.__moPaint = 0; } catch (eC) {}
try { if (done) done(ok); } catch (eD) {}
}
function paintDeliver(h, payload) {
const list = paintWait.get(h);
if (!list) return;
paintWait.delete(h);
for (let i = 0; i < list.length; i++) {
const it = list[i], el = it.el;
let cur = '';
try { cur = el.getAttribute('src') || ''; } catch (eG) {}
if (cur) { paintFinish(el, it.done, false); continue; } // 已被上好图/已被换掉：不插手
try { el.setAttribute('src', payload || (TOK + h)); } catch (eS) {} // 有载荷写真载荷，确缺才写令牌
paintFinish(el, it.done, !!payload);
}
}
window.mochiMediaPaint = function (el, val, done) {
const v = String(val || '');
if (!el || !v) { try { if (done) done(false); } catch (e0) {} return; }
const m = TOKEN_RE.exec(v);
if (!m) {
try { el.setAttribute('src', v); } catch (e1) {}
paintFinish(el, done, true);
return;
}
const h = m[1];
const c = map.get(h);
if (typeof c === 'string' && c) { // 热缓存命中（本会话刚落过池/已预热）＝一次赋值、一发请求都不发
try { el.setAttribute('src', c); } catch (e3) {}
paintFinish(el, done, true);
return;
}
if (missing.has(h)) { // 本会话已确认缺失：当场交回令牌，#397 占位那一路立刻接手（旧语义）
try { el.setAttribute('src', v); } catch (e5) {}
paintFinish(el, done, false);
return;
}
let list = paintWait.get(h);
if (!list) {
list = [];
paintWait.set(h, list);
setTimeout(function () { paintDeliver(h, map.get(h) || null); }, PAINT_WAIT_MS); // 纪律②上限兜底
}
try { el.__moPaint = 1; } catch (eF) {} // 在飞＝这一格此刻既没载荷也没令牌，面板「等图 ready」闸读它
list.push({ el: el, done: done });
if (window.mochiMediaWarmTokens) { try { window.mochiMediaWarmTokens([h]); } catch (eW) {} } // 纪律③
};
window.mochiMediaReplace = function (hash, dataUrl) {
const h = String(hash || '');
if (!TOKEN_RE.test(TOK + h)) return Promise.resolve(false);
if (typeof dataUrl !== 'string' || dataUrl.indexOf('data:') !== 0) return Promise.resolve(false);
try { writeBuf = writeBuf.filter(function (p) { return !(p && p.k === FULL + h); }); } catch (e0) {}
return window.idbSet(FULL + h, dataUrl).then(function (ok) {
if (!ok) return false;
map.set(h, dataUrl);
paintDeliver(h, dataUrl); // #1314 在等这一哈希的格子当场拿新载荷（不经令牌那一趟）
missing.delete(h);
try { window.mochiMediaPhRestore(h, dataUrl); } catch (ePH) {} // #439 原位换回自愈
let nodes;
try { nodes = document.querySelectorAll('img[src="' + TOK + h + '"]'); } catch (e2) { nodes = []; }
Array.prototype.forEach.call(nodes, function (el) { el.src = dataUrl; });
return true;
}).catch(function () { return false; });
};
async function sha256Hex(str) {
const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
const arr = new Uint8Array(buf);
let out = '';
for (let i = 0; i < arr.length; i++) out += arr[i].toString(16).padStart(2, '0');
return out.slice(0, 32); // 128 位十六进制前缀——实际内容寻址撞库概率为 0，键长可控
}
window.mochiMediaFlush = function () {
if (flushT) { clearTimeout(flushT); flushT = null; }
if (!writeBuf.length) return Promise.resolve(true);
const buf = writeBuf.splice(0);
return window.idbSetAll(buf).then(function (ok) {
if (!ok) { writeBuf = buf.concat(writeBuf); scheduleFlush(); }
return ok;
}).catch(function () { writeBuf = buf.concat(writeBuf); scheduleFlush(); return false; });
};
function scheduleFlush() { if (!flushT) flushT = setTimeout(function () { flushT = null; window.mochiMediaFlush(); }, 300); }
try {
document.addEventListener('visibilitychange', function () {
if (document.visibilityState === 'hidden') window.mochiMediaFlush();
});
} catch (e) {}
const lookupQueue = new Map();    // hash -> { data, cbs:[] }
let lookupT = null;
window.mochiMediaTokenize = function (dataUrl, opts) {
return new Promise(function (resolve) {
if (typeof dataUrl !== 'string') { resolve(null); return; }
var payload = dataUrl.trim();
if (payload.length < 1024) { resolve(null); return; }
if (!mediaPayloadKind(payload)) { resolve(null); return; }
sha256Hex(payload).then(function (h) {
if (map.has(h)) { resolve(TOK + h); return; }
let q = lookupQueue.get(h);
if (!q) { q = { data: payload, cbs: [], nc: !!(opts && opts.noCache) }; lookupQueue.set(h, q); }
q.cbs.push(resolve);
if (!lookupT) lookupT = setTimeout(runLookups, 60);
}).catch(function () { resolve(null); });
});
};
async function runLookups() {
lookupT = null;
if (!lookupQueue.size) return;
const entries = Array.from(lookupQueue.entries());
lookupQueue.clear();
let dirty = false;
for (let i = 0; i < entries.length; i += 40) {
const slice = entries.slice(i, i + 40);
let vals = {};
try { vals = (await window.idbGetMany(slice.map(function (e) { return FULL + e[0]; }))) || {}; } catch (e) { vals = {}; }
slice.forEach(function (e) {
const v = vals[FULL + e[0]];
const isImg = mediaPayloadKind(e[1].data) === 'image';
const nc = !!e[1].nc;
if (typeof v === 'string') { if (isImg && !nc) map.set(e[0], v); }          // 池里已有（跨会话/桌面重复）→ 不重写
else { if (isImg && !nc) map.set(e[0], e[1].data); writeBuf.push({ k: FULL + e[0], v: e[1].data }); dirty = true; }
e[1].cbs.forEach(function (cb) { try { cb(TOK + e[0]); } catch (e2) {} });
});
await new Promise(function (r) { setTimeout(r, 0); }); // 分批让出主线程
}
if (dirty) scheduleFlush();
}
function resolveImg(img) {
const m = TOKEN_RE.exec(img.getAttribute('src') || '');
if (!m) return;
const h = m[1];
const v = map.get(h);
if (v) { img.src = v; return; }
if (inflight[h]) return;
try { if (img.dataset && img.dataset.tokTried === h) return; } catch (e) {}
if (missReads >= MISS_READ_MAX) { missRetryPump(); return; }
try { if (img.dataset) img.dataset.tokTried = h; } catch (e) {}
inflight[h] = true;
missReads++;
const __tokSt = { settled: false };
const __tokSettle = function () {
if (__tokSt.settled) return;
__tokSt.settled = true;
clearTimeout(__tokWatch);
delete inflight[h];
missReads = Math.max(0, missReads - 1);
missRetryPump();
};
const __tokWatch = setTimeout(function () { __tokSettle(); }, TOK_WATCH_MS);
const info = {};                 // #665d：idbGet 读失败（超时/连接丢失）→ info.ambiguous
window.idbGet(FULL + h, info).then(function (v2) {
__tokSettle();
if (typeof v2 !== 'string' || mediaPayloadKind(v2) !== 'image') {
let pending = false;
for (let wi = 0; wi < writeBuf.length; wi++) { if (writeBuf[wi] && writeBuf[wi].k === FULL + h) { pending = true; break; } }
if (pending) {
try { if (img.dataset && img.dataset.tokTried === h) delete img.dataset.tokTried; } catch (eTT) {}
missRetryPump();
return;
}
if (info.ambiguous) { softMissImg(img, h); return; }
paintDeliver(h, null); // #1314 确缺＝把令牌交回在等的格子，让观察器＋#397 占位那一路接手（下一行 #387 的语义一字未动）
missing.add(h); markMissing(h); return;
}
missing.delete(h); // 后续读到有效值＝池已补回（导入完整备份等），解除剔除/占位
map.set(h, v2);
try { window.mochiMediaPhRestore(h, v2); } catch (ePH) {} // #439 已换文字占位的原位换回自愈
restorePhImgs(h, v2); // #665d 软占位（读失败）的 img 原位换回真图
softTry.delete(h);
let nodes;
try { nodes = document.querySelectorAll('img[src="' + TOK + h + '"]'); } catch (e) { nodes = []; }
Array.prototype.forEach.call(nodes, function (el) { el.src = v2; });
paintDeliver(h, v2); // #1314 同哈希在登记的格子（src 还空着）一并上好图
}).catch(function () { __tokSettle(); });
}
function scanRoot(root) {
if (!root) return;
let nodes;
try { nodes = root.querySelectorAll ? root.querySelectorAll('img[src^="' + TOK + '"]') : null; } catch (e) { return; }
if (nodes) Array.prototype.forEach.call(nodes, resolveImg);
if (root.tagName === 'IMG') resolveImg(root);
}
try {
const obs = new MutationObserver(function (muts) {
for (let i = 0; i < muts.length; i++) {
const mu = muts[i];
if (mu.type === 'attributes' && mu.target && mu.target.tagName === 'IMG') resolveImg(mu.target);
else if (mu.type === 'childList') {
for (let j = 0; j < mu.addedNodes.length; j++) scanRoot(mu.addedNodes[j]);
}
}
});
obs.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
} catch (e) {}
try {
document.addEventListener('mochi-restore-done', function () { missing.clear(); });
} catch (e) {}
function bootScan() { scanRoot(document); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootScan);
else bootScan();
const warmSeen = new Set();
const warmQueue = [];
let warmT = null;
function warmPump() {
warmT = null;
const batch = warmQueue.splice(0, 8);
if (!batch.length) return;
window.idbGetMany(batch.map(function (h) { return FULL + h; })).then(function (vals) {
vals = vals || {};
batch.forEach(function (h) {
delete inflight[h];
const v = vals[FULL + h];
if (typeof v !== 'string' || mediaPayloadKind(v) !== 'image') return; // 脏值/缺失：不进 map 不占位（FIX #948 判据大小写/空白不敏感）
missing.delete(h);
if (!map.has(h)) map.set(h, v);
let nodes;
try { nodes = document.querySelectorAll('img[src="' + TOK + h + '"]'); } catch (e) { nodes = []; }
Array.prototype.forEach.call(nodes, function (el) { el.src = v; });
paintDeliver(h, v); // #1314 同上：预热回来先喂登记处，别让格子靠「src 里躺着令牌」才被捞到
});
if (warmQueue.length) warmT = setTimeout(warmPump, 0);
}).catch(function () {
batch.forEach(function (h) { delete inflight[h]; }); // 整批失败：放行观察器原路径自愈
});
}
window.mochiMediaWarmTokens = function (hashes) {
if (!Array.isArray(hashes)) return;
for (let i = 0; i < hashes.length; i++) {
const h = String(hashes[i] || '');
if (!/^[0-9a-f]{32}$/.test(h) || warmSeen.has(h)) continue;
warmSeen.add(h);
if (map.has(h) || missing.has(h) || inflight[h]) continue;
inflight[h] = true;
warmQueue.push(h);
}
if (warmQueue.length && !warmT) warmT = setTimeout(warmPump, 0);
};
window.mochiMediaGC = function () {
const prog = typeof arguments[0] === 'function' ? arguments[0] : null;
return (async function () {
const out = { ok: false, reason: '', orphans: [], bytes: 0, poolN: 0, refN: 0 };
if (!window.idbListKeys || !window.idbGet || !window.idbGetMany) { out.reason = '接口不可用（需安全上下文）'; return out; }
try { await window.mochiMediaFlush(); } catch (e) {}
const keys = await window.idbListKeys();
if (!keys) { out.reason = '键清单读取失败（存储繁忙），本次不清理'; return out; }
const SCAN_RE = /@@m:([0-9a-f]{32})/g;
const keep = new Set();
map.forEach(function (_v, h) { keep.add(h); });
writeBuf.forEach(function (p) { keep.add(String(p.k).slice(FULL.length)); });
Object.keys(inflight).forEach(function (h) { keep.add(h); });
const REFS = /(?:^|:)(?:chat-msgs|chat-blk-idx|chat-blk-[0-9]+|fav-msgs|group-chat-msgs|gc-msgs-[0-9A-Za-z_-]+|chat-tail|cc-groups(?:-public)?|feed-posts(?:-snap)?|chat-arch)$/;
const refKeys = keys.filter(function (k) { return REFS.test(String(k)); });
try {
for (let li = 0; li < localStorage.length; li++) {
const lk = localStorage.key(li);
if (lk && REFS.test(lk)) refKeys.push('__ls__' + lk);
}
} catch (lErr) { out.reason = 'localStorage 读取失败（存储繁忙），为安全起见本次不清理'; return out; }
out.refN = refKeys.length;
const yieldUI = function () { return new Promise(function (r) { setTimeout(r, 0); }); };
const scanKeep = function (s) { SCAN_RE.lastIndex = 0; let m; while ((m = SCAN_RE.exec(s))) keep.add(m[1]); };
for (let i = 0; i < refKeys.length; i++) {
let v;
if (refKeys[i].indexOf('__ls__') === 0) {
try { v = localStorage.getItem(refKeys[i].slice(6)); } catch (e2) { v = undefined; }
if (v === undefined || v === null) continue; // 该 LS 键刚好被清＝无引用可标，不构成放弃条件
} else {
v = await window.idbGet(refKeys[i]);
if (v === undefined || v === null) { out.reason = '有聊天记录/收藏没读到（存储繁忙？），为安全起见本次不清理'; return out; }
}
try { if (prog) prog(i + 1, refKeys.length, '读取引用'); } catch (eP1) {}
if (typeof v === 'string') { scanKeep(v); }
else if (Array.isArray(v)) {
for (let j = 0; j < v.length; j++) {
const mi = v[j];
let s = '';
try { s = typeof mi === 'string' ? mi : (mi && typeof mi === 'object' ? JSON.stringify(mi) : ''); } catch (e8) { out.reason = '引用数据序列化失败，本次不清理'; return out; }
if (s) scanKeep(s);
if ((j & 127) === 127) await yieldUI();
}
} else {
try { scanKeep(JSON.stringify(v) || ''); } catch (e9) { out.reason = '引用数据序列化失败，本次不清理'; return out; }
}
await yieldUI();
}
const poolKeys = keys.filter(function (k) { return String(k).indexOf(FULL) === 0; });
out.poolN = poolKeys.length;
const orphans = [];
for (let i = 0; i < poolKeys.length; i++) {
if (!keep.has(String(poolKeys[i]).slice(FULL.length))) orphans.push(String(poolKeys[i]));
}
let bytes = 0;
for (let i = 0; i < orphans.length; i += 16) {
const batch = orphans.slice(i, i + 16);
let vals = {};
try { vals = (await window.idbGetMany(batch)) || {}; } catch (e3) {}
batch.forEach(function (k) { const v = vals[k]; if (typeof v === 'string') bytes += v.length * 2; });
}
out.orphans = orphans;
out.bytes = bytes;
out.ok = true;
return out;
})().catch(function (e) { return { ok: false, reason: '扫描异常：' + ((e && e.message) || e), orphans: [], bytes: 0, poolN: 0, refN: 0 }; });
};
window.mochiMediaGCApply = function (orphans) {
return (async function () {
const list = (orphans || []).map(String);
let n = 0;
for (let i = 0; i < list.length; i++) {
let ok = false;
try { ok = await window.idbDelete(list[i]); } catch (e) { ok = false; }
if (ok) { map.delete(list[i].slice(FULL.length)); n++; }
}
return n;
})();
};
window.mochiMediaCoverage = function () {
const prog = typeof arguments[0] === 'function' ? arguments[0] : null;
return (async function () {
const out = { ok: false, reason: '', referenced: 0, inPool: 0, missing: 0, missingSamples: [] };
if (!window.idbListKeys || !window.idbGet || !window.idbGetMany) { out.reason = '接口不可用（需安全上下文/IDB）'; return out; }
const REFS = /(?:^|:)(?:chat-msgs|chat-blk-idx|chat-blk-[0-9]+|fav-msgs|group-chat-msgs|gc-msgs-[0-9A-Za-z_-]+|chat-tail|cc-groups(?:-public)?|feed-posts(?:-snap)?|chat-arch)$/;
const SCAN_RE = /@@m:([0-9a-f]{32})/g;
let keys;
try { keys = await window.idbListKeys(); } catch (e) { out.reason = '键清单读取失败'; return out; }
if (!Array.isArray(keys)) { out.reason = '键清单非法'; return out; }
const refKeys = keys.filter(function (k) { return REFS.test(String(k)); });
try { for (let i = 0; i < localStorage.length; i++) { const lk = localStorage.key(i); if (lk && REFS.test(lk)) refKeys.push('__ls__' + lk); } } catch (e) {}
const refs = new Set();
const yieldUI = function () { return new Promise(function (r) { setTimeout(r, 0); }); };
const scanTokens = function (s) { SCAN_RE.lastIndex = 0; let m; while ((m = SCAN_RE.exec(s))) refs.add(m[1]); };
for (let i = 0; i < refKeys.length; i++) {
let v;
const rk = refKeys[i]; const isLs = rk.indexOf('__ls__') === 0;
try { if (prog) prog(i + 1, refKeys.length, isLs ? '本地快照' : '聊天/收藏'); } catch (eP2) {}
if (isLs) { try { v = localStorage.getItem(rk.slice(6)); } catch (e2) { v = undefined; } }
else { try { v = await window.idbGet(rk); } catch (e2) { v = undefined; } }
if (v === undefined || v === null) continue;
if (typeof v === 'string') { scanTokens(v); }
else if (Array.isArray(v)) {
for (let j = 0; j < v.length; j++) {
const mg = v[j];
let s = '';
try { s = typeof mg === 'string' ? mg : (mg && typeof mg === 'object' ? JSON.stringify(mg) : ''); } catch (e3) { continue; }
if (s) scanTokens(s);
if ((j & 255) === 255) await yieldUI();
}
} else {
try { scanTokens(JSON.stringify(v) || ''); } catch (e4) {}
}
await yieldUI();
}
const uniq = Array.from(refs);
out.referenced = uniq.length;
const bad = [];
for (let i = 0; i < uniq.length; i += 40) {
const batch = uniq.slice(i, i + 40);
let vals = {};
try { vals = (await window.idbGetMany(batch.map(function (h) { return FULL + h; }))) || {}; } catch (e3) { vals = {}; }
batch.forEach(function (h) { const v = vals[FULL + h]; if (typeof v !== 'string' || v.indexOf('data:') !== 0) bad.push(h); });
}
out.inPool = uniq.length - bad.length;
out.missing = bad.length;
out.missingSamples = bad.slice(0, 8);
out.ok = true;
return out;
})().catch(function (e) { return { ok: false, reason: '扫描异常：' + ((e && e.message) || e), referenced: 0, inPool: 0, missing: 0, missingSamples: [] }; });
};
window.mochiMediaRebuild = function () {
const prog = typeof arguments[0] === 'function' ? arguments[0] : null;
return (async function () {
const out = { ok: false, reason: '', poolN: 0, validN: 0, brokenN: 0, foundN: 0, written: 0, alreadyOk: 0, writeFail: 0, bytes: 0 };
const yieldUI = function () { return new Promise(function (r) { setTimeout(r, 0); }); }; // #441 阶段间让出主线程
if (!window.idbListKeys || !window.idbGet || !window.idbGetMany || !window.idbSetAll || !window.idbSet) { out.reason = '接口不可用（需安全上下文/IDB）'; return out; }
try { await window.mochiMediaFlush(); } catch (e) {}
let keys;
try { keys = await window.idbListKeys(); } catch (e) { out.reason = '键清单读取失败'; return out; }
if (!Array.isArray(keys)) { out.reason = '键清单非法'; return out; }
const POOL_RE = /^xy-home-v2:media:[0-9a-f]{32}$/;
const poolKeys = keys.filter(function (k) { return POOL_RE.test(String(k)); });
out.poolN = poolKeys.length;
const valid = new Set();
for (let i = 0; i < poolKeys.length; i += 40) {
const batch = poolKeys.slice(i, i + 40);
let vals = {};
try { vals = (await window.idbGetMany(batch)) || {}; } catch (e) { vals = {}; }
batch.forEach(function (k) {
const v = vals[k];
if (typeof v === 'string' && mediaPayloadKind(v)) valid.add(String(k).slice(FULL.length)); // FIX #948 同口径
});
try { if (prog) prog(Math.min(poolKeys.length, i + 40), poolKeys.length, '核对池内条目'); } catch (eP3) {}
await yieldUI(); // #441 批间让出主线程（池 741+ 条×大值，连读会冻结 UI）
}
out.validN = valid.size;
out.brokenN = poolKeys.length - valid.size;
const DATA_RE = /data:image\/[a-zA-Z0-9+.-]+;base64,[A-Za-z0-9+/=]{1024,}/g;
const found = new Map();
let foundBytes = 0;
function scanString(s) {
if (typeof s !== 'string' || s.length < 1100) return;
DATA_RE.lastIndex = 0;
let m;
while ((m = DATA_RE.exec(s))) {
const d = m[0];
if (!found.has(d)) { found.set(d, true); foundBytes += d.length * 2; }
}
}
function scanValue(v) {
if (typeof v === 'string') { scanString(v); return; }
if (Array.isArray(v)) { // 聊天记录 IDB 直存数组——浅层扫字段（与 device.js sizeOf 同口径）
for (let i = 0; i < v.length; i++) {
const m = v[i];
if (typeof m === 'string') { scanString(m); continue; }
if (!m || typeof m !== 'object') continue;
if (typeof m.text === 'string') scanString(m.text);
if (typeof m.img === 'string') scanString(m.img);
if (typeof m.voice === 'string') scanString(m.voice);
const ps = m.parts;
if (Array.isArray(ps)) { for (let j = 0; j < ps.length; j++) { const p = ps[j]; if (p && typeof p.v === 'string') scanString(p.v); } }
}
}
}
try {
for (let i = 0; i < localStorage.length; i++) {
const lk = localStorage.key(i);
if (!lk) continue;
let v = null;
try { v = localStorage.getItem(lk); } catch (e2) { v = null; }
if (v) scanString(v);
}
} catch (e) { out.reason = 'localStorage 读取失败（存储繁忙），本次只扫了部分来源'; }
const srcKeys = keys.filter(function (k) {
k = String(k);
return !POOL_RE.test(k) && k.indexOf(':music-file:') < 0 && k.indexOf('__wr-j:') < 0;
});
for (let i = 0; i < srcKeys.length; i += 4) { // 批 4 读、逐个扫完即弃（峰值≈4×最大单键）
try { if (prog) prog(i, srcKeys.length, '扫描本机副本'); } catch (eP4) {}
const batch = srcKeys.slice(i, i + 4);
let vals = {};
try { vals = (await window.idbGetMany(batch)) || {}; } catch (e3) { vals = {}; }
batch.forEach(function (k) { scanValue(vals[k]); vals[k] = null; });
await yieldUI(); // #441 批间让出主线程防冻结
}
out.foundN = found.size;
out.bytes = foundBytes;
const fill = [];
const dataList = Array.from(found.keys());
for (let i = 0; i < dataList.length; i++) {
try { if (prog) prog(i, dataList.length, '校验哈希'); } catch (eP5) {}
let h = '';
try { h = await sha256Hex(dataList[i]); } catch (e4) { continue; }
if (valid.has(h)) { out.alreadyOk++; continue; }
fill.push({ k: FULL + h, v: dataList[i] });
if ((i & 15) === 15) await new Promise(function (r) { setTimeout(r, 0); }); // 让出主线程
}
for (let i = 0; i < fill.length; i += 40) {
const batch = fill.slice(i, i + 40);
let ok = false;
try { ok = await window.idbSetAll(batch); } catch (e5) { ok = false; }
if (ok !== true) { // 整批失败退回逐键（idbSet 自带重试）
for (let j = 0; j < batch.length; j++) {
let ok1 = false;
try { ok1 = await window.idbSet(batch[j].k, batch[j].v); } catch (e6) { ok1 = false; }
if (ok1) heal(batch[j]); else out.writeFail++;
}
} else {
batch.forEach(function (p) { heal(p); });
}
}
function heal(p) {
const h = String(p.k).slice(FULL.length);
valid.add(h);
if (mediaPayloadKind(p.v) === 'image') { map.set(h, p.v); try { window.mochiMediaPhRestore(h, p.v); } catch (ePH2) {} } // 音频不进热缓存（#283 内存纪律）；#439 占位原位换回
missing.delete(h);
out.written++;
}
if (out.written) {
try {
const nodes = document.querySelectorAll('img[src^="' + TOK + '"]');
Array.prototype.forEach.call(nodes, function (el) {
const m = TOKEN_RE.exec(el.getAttribute('src') || '');
if (!m) return;
const v = map.get(m[1]);
if (!v) return;
try { el.classList.remove('media-tok-missing'); el.removeAttribute('alt'); } catch (e7) {}
el.src = v;
});
} catch (e8) {}
}
out.ok = true;
return out;
})().catch(function (e) { return { ok: false, reason: '重建异常：' + ((e && e.message) || e), poolN: 0, validN: 0, brokenN: 0, foundN: 0, written: 0, alreadyOk: 0, writeFail: 0, bytes: 0 }; });
};
const AC_KEY = 'media-auto-check';
function acWrite(o) { try { if (window.xyStore) window.xyStore('xy-home-v2').set(AC_KEY, JSON.stringify(o)); } catch (e) {} }
window.mochiMediaAutoShouldRun = function (st, now) {
if (!st || typeof st !== 'object') return true;
if (st.snooze && now < st.snooze) return false;
return !(typeof st.t === 'number' && (now - st.t) < 86400000);
};
window.mochiMediaAutoCheck = function () {
return (async function () {
const out = { ran: false, skipped: '', missing: 0, repaired: 0 };
const now = Date.now();
let st = null;
try { st = JSON.parse((window.xyStore && window.xyStore('xy-home-v2').get(AC_KEY)) || 'null'); } catch (e) { st = null; }
if (!window.mochiMediaAutoShouldRun(st, now)) { out.skipped = '24h节流/免打扰中'; return out; }
if (!window.mochiMediaCoverage || !window.mochiMediaRebuild) { out.skipped = '接口不可用'; return out; }
const rep = await window.mochiMediaCoverage();
if (!rep || !rep.ok) { acWrite({ t: now, missing: -1, snooze: 0 }); out.skipped = '体检未完成：' + ((rep && rep.reason) || ''); return out; }
acWrite({ t: now, missing: rep.missing, snooze: 0 });
out.ran = true;
out.missing = rep.missing;
if (!rep.missing || !window.openModal) return out;
acWrite({ t: now, missing: rep.missing, snooze: now + 72 * 3600000 });
await new Promise(function (res) {
window.openModal('发现 ' + rep.missing + ' 张图片数据缺失', '', function () { res(); }, {
noInput: true, okText: '一键修复',
staticText: '聊天/收藏/字卡库里有 ' + rep.missing + ' 张引用的图片不在媒体池里，会显示「图片丢失」。\n\n现在扫描本机还留存的原图副本（字卡库/收藏/表情分组/头像库/壁纸/备份快照等）自动补回缺失的池条目：\n· 只补缺失/空串条目，不改任何其他数据，不删除任何数据；\n· 补得回多少取决于本机还留有多少原图副本；\n· 扫描需通读本机数据，请保持页面打开。'
});
});
try { if (typeof toast === 'function') toast('正在重建媒体池，请稍候…'); } catch (e) {}
const rb = await window.mochiMediaRebuild();
if (!rb || !rb.ok) {
if (window.openModal) window.openModal('修复未完成', '', null, { noInput: true, staticText: ((rb && rb.reason) || '未知原因') + '\n\n没有改动任何数据，稍后存储空闲时可到 设置→查看存储→媒体池 再试。' });
return out;
}
acWrite({ t: Date.now(), missing: Math.max(0, rep.missing - rb.written), snooze: 0 });
out.repaired = rb.written;
const tpl = rb.written > 0
? ['已修复 ' + rb.written + ' 张！聊天/字卡库里的图片会自动恢复（当前页面的占位图已即时刷新）。']
: ['本机没有可补回的原图副本。'];
if (rb.written === 0) tpl.push('这些图片只能从还有它们的设备上导出「完整备份」（不要选「只备份文字」），再在本机导入恢复。');
if (window.openModal) window.openModal('修复完成', '', null, { noInput: true, staticText: tpl.join('\n') });
return out;
})().catch(function () { return { ran: false, skipped: '异常', missing: 0, repaired: 0 }; });
};
(function acKick(tries) {
if (typeof document === 'undefined') return;
if (!window.__mochiDataReady || document.getElementById('splash')) {
if ((tries || 0) < 600) setTimeout(function () { acKick((tries || 0) + 1); }, 1000);
return;
}
setTimeout(function () {
const go = function () { try { window.mochiMediaAutoCheck(); } catch (e) {} };
if (document.visibilityState !== 'visible') {
const once = function () { document.removeEventListener('visibilitychange', once); go(); };
document.addEventListener('visibilitychange', once);
return;
}
if (document.querySelector('.modal')) {
let n = 0;
const t = setInterval(function () { n++; if (n > 3 || !document.querySelector('.modal')) { clearInterval(t); if (n <= 3) go(); } }, 60000);
return;
}
go();
}, 20000);
})();
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("media-pool.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("media-pool.js"); try { console.error("[JS] media-pool.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[media-pool.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/storage-slim.js ===== */
(function () { try {
(function () {
const G = 'xy-home-v2:';
function libs() {
const out = [{ prefix: G, key: 'cc-groups-public', label: '公用字卡库' }];
try {
(window.getContacts ? window.getContacts() : []).forEach(function (c) {
if (c && c.id) out.push({ prefix: G + c.id + ':', key: 'cc-groups', label: (c.name || c.id) + ' · 专属' });
});
} catch (e) {}
out.push({ prefix: G, key: 'cc-groups', label: '旧版顶层字卡库（残留）' });
return out;
}
function parseLib(raw) {
try {
const s = typeof raw === 'string' ? raw : JSON.stringify(raw);
const g = JSON.parse(s || 'null');
if (g && typeof g === 'object' && g.text) return g;
} catch (e) {}
return null;
}
window.mochiCcSlimScan = function () {
return (async function () {
const out = { ok: false, reason: '', libs: [], groups: [], totalBytes: 0 };
if (!window.idbListKeys || !window.idbGet) { out.reason = '接口不可用'; return out; }
const keys = await window.idbListKeys();
if (!keys) { out.reason = '键清单读取失败（存储繁忙），稍后再试'; return out; }
const keySet = {};
keys.forEach(function (k) { keySet[String(k)] = true; });
const list = libs().filter(function (L) { return keySet[L.prefix + L.key]; });
for (let i = 0; i < list.length; i++) {
const L = list[i];
const raw = await window.idbGet(L.prefix + L.key);
if (raw === undefined || raw === null) { out.reason = '字卡库「' + L.label + '」没读到（存储繁忙），结果可能不全'; continue; }
const g = parseLib(raw);
if (!g) continue;
let libBytes = 0;
Object.keys(g).forEach(function (cat) {
const arr = g[cat];
if (!Array.isArray(arr)) return;
arr.forEach(function (tu) {
if (!Array.isArray(tu) || typeof tu[0] !== 'string') return; // 非二元组结构不认，宁可少列不误删
let bytes = 0;
try { bytes = JSON.stringify(tu).length * 2; } catch (e) { return; }
libBytes += bytes;
out.groups.push({ prefix: L.prefix, key: L.key, label: L.label, cat: cat, name: tu[0], cards: Array.isArray(tu[1]) ? tu[1].length : 0, bytes: bytes });
});
});
out.libs.push({ label: L.label, bytes: libBytes });
out.totalBytes += libBytes;
}
out.groups.sort(function (a, b) { return b.bytes - a.bytes; });
out.ok = true;
return out;
})().catch(function (e) { return { ok: false, reason: '扫描异常：' + ((e && e.message) || e), libs: [], groups: [], totalBytes: 0 }; });
};
window.mochiCcSlimDeleteGroup = function (prefix, key, cat, name) {
return (async function () {
if (!window.idbGet || !window.xyStore) return false;
const pStore = String(prefix).replace(/:$/, '');
let raw = await window.idbGet(prefix + key);
if (raw === undefined || raw === null) return false;
const g = parseLib(raw);
if (!g || !Array.isArray(g[cat])) return false;
const before = g[cat].length;
g[cat] = g[cat].filter(function (tu) { return !(Array.isArray(tu) && tu[0] === name); });
if (g[cat].length === before) return false; // 组名没匹配到 → 不动
let s = '';
try { s = JSON.stringify(g); } catch (e) { return false; }
try { window.xyStore(pStore).set(key, s); } catch (e) { return false; }
try { await window.idbSet(pStore + ':' + key, s); } catch (e2) {}
return true;
})();
};
})();
(function () {
window.mochiPerfLevel = function (totalBytes, bigGroups) {
const mb = (Number(totalBytes) || 0) / 1048576;
const bg = Number(bigGroups) || 0;
if (mb > 16 || bg >= 6) return '重';
if (mb > 5 || bg >= 2) return '中';
return '轻';
};
window.mochiPerfAgg = function (rep) {
const agg = { ok: !!(rep && rep.ok), level: '轻', libs: 0, totalBytes: 0, biggestBytes: 0, bigGroups: 0, reason: (rep && rep.reason) || '' };
if (!rep || !rep.ok) return agg;
((rep.libs) || []).forEach(function (l) { agg.libs += 1; agg.totalBytes += (l.bytes || 0); });
((rep.groups) || []).forEach(function (g) {
const b = g.bytes || 0;
if (b > agg.biggestBytes) agg.biggestBytes = b;
if (b > 1048576) agg.bigGroups += 1; // 单分组 >1MB 通常是整组大图/动图媒体
});
agg.level = window.mochiPerfLevel(agg.totalBytes, agg.bigGroups);
return agg;
};
window.mochiPerfHeal = function (prog) {
return (async function () {
const out = { ok: false, hydrated: 0, warmed: 0, reason: '' };
const step = function (pct, label) { if (typeof prog === 'function') { try { prog(pct, label); } catch (e) {} } };
try {
if (window.hydrateLibScopes) {
try {
step(10, '取回大键库（读取本机存储）…');
await window.hydrateLibScopes(['public', 'own']);
out.hydrated = 2;
step(40, '取回完成');
}
catch (e) { out.reason = '取回:' + ((e && e.message) || e); }
} else { step(40, ''); }
if (window.getCustomCards) {
try {
step(45, '预热回复池（大库需稍等片刻）…');
const cards = window.getCustomCards();
out.warmed = Array.isArray(cards) ? cards.length : 0;
step(100, '预热完成');
}
catch (e) { out.reason = (out.reason ? out.reason + '；' : '') + '预热:' + ((e && e.message) || e); }
} else { step(100, ''); }
out.ok = true;
return out;
} catch (e) { out.reason = (out.reason ? out.reason + '；' : '') + '自愈:' + ((e && e.message) || e); return out; }
})();
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("storage-slim.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("storage-slim.js"); try { console.error("[JS] storage-slim.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[storage-slim.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/perf-check.js ===== */
(function () { try {
(function () {
'use strict';
if (window.mochiPerfCheck) return;
var LAST_KEY = 'xy-home-v2:perf-check-last';
var BG_GAP = 250;    // >250ms 间隙＋确有隐藏期＝切后台/锁屏冻结帧，剔除不计（#707 同款教训：后台 144s 间隙会被误判成超级卡顿）；#934 起「无隐藏期的 >250ms」＝亮屏下主线程被卡住＝前台冻结，照常计入
var BG_HARD = 60000; // 无隐藏期的超长间隙兜底：>60s 不可能是前台阻塞（老内核不派发 visibilitychange 时仍按后台剔除，保 #707 防线）
var MIN_JANK = 24;   // 自适应掉帧阈值下限 ms（60Hz 算出 ≈33ms≈旧 32ms；高刷屏收紧；自适应刷新率降档时靠下限不误报）
var MAX_JANK = 34;   // 自适应掉帧阈值上限 ms（持续掉帧会把实测周期抬高，上限兜住不漏判幻灯片式卡顿）
var SEVERE_MS = 100; // >100ms ＝ 严重卡顿
var KB_RATIO = 0.85; // 可视高度 < 视口高度 85% ＝ 键盘弹出期（iOS 键盘期视口变形掉帧常见）
var PAGE_CN = { main: '手机桌面', chat: '聊天', 'group-chat': '群聊', home: '桌面二页', mail: '信箱', feed: '朋友圈', calendar: '日历', memory: '纪念', divination: '占卜', note: '备忘录', p2: '功能页', music: '音乐', records: '记录', garden: '花园', room: '房间', 'drift-bottle': '漂流瓶' };
var PAGE_ID_CN = { phone: '手机桌面', chat: '聊天', 'group-chat': '群聊', home: '桌面二页', mail: '信箱', 'mail-write': '写信箱', 'mail-reply': '回信箱', feed: '朋友圈', calendar: '日历', memory: '纪念', divine: '占卜', music: '音乐', stats: '统计', interact: '互动', checkin: '打卡', 'checkin-cards': '打卡字卡', garden: '花园', room: '房间', drift: '漂流瓶', period: '经期', accounting: '记账', theme: '主题', setting: '设置', storage: '查看存储', 'card-audit': '字卡自检', chatcard: '字卡库', featurehub: '功能中心', 'feature-data': '功能数据', deskcheck: '屏幕适配诊断', guide: '功能介绍', about: '关于', 'chat-settings': '聊天设置', 'reply-settings': '回复设置', 'call-settings': '通话设置', 'sfx-settings': '音效设置', 'custom-cards': '自定义字卡', 'default-cards': '默认字卡', 'dict-cards': '词典字卡', 'fun-cards': '趣味字卡', 'quote-cards': '语录字卡', 'loc-cards': '定位字卡', 'mood-cards': '心情字卡', 'reply-cards': '回复字卡', fav: '收藏', 'fav-settings': '收藏设置' };
var _running = false;
var _finish = null;
var minD = 0; // 窗口内实测刷新周期 ≈ 反复出现的最小帧间隔（模块级：jankThr 要读；_running 保证同一时间只有一个窗口在写）
var gapHist = {}; // 帧间隔直方图（取整 ms → 出现次数）
var gapFrames = 0; // 进直方图的样本数（周期估计的分母）
function pageName(key) { return PAGE_ID_CN[key] || PAGE_CN[key] || key; }
function curPage() {
try {
var pages = document.querySelectorAll('.page:not([hidden])');
var best = null, bestZ = -1;
for (var i = 0; i < pages.length; i++) {
var z = 0;
try { z = parseInt(getComputedStyle(pages[i]).zIndex, 10) || 0; } catch (e1) {}
if (z >= bestZ) { bestZ = z; best = pages[i]; }
}
if (!best) return '?';
var id = best.id || '';
if (id === 'page-phone') return 'main';
return pageName(id.replace(/^page-/, ''));
} catch (e) { return '?'; }
}
function kbOn() {
try {
var vv = window.visualViewport;
return !!(vv && window.innerHeight && vv.height < window.innerHeight * KB_RATIO);
} catch (e) { return false; }
}
function pct(n, d) { return d > 0 ? Math.round(n / d * 1000) / 10 : 0; }
function verdictOf(jankPct, severe) {
if (jankPct >= 20 || severe >= 10) return '重度';
if (jankPct >= 8) return '中度';
if (jankPct >= 2) return '轻度';
return '流畅';
}
function concOk(r) {
if (r.janky < 3 || !r.topPage) return false;
var pf = r.pageFrames[r.topPage] || 0, pj = r.pages[r.topPage] || 0;
if (pf < 30 || pj < 3) return false;
var of = r.frames - pf, oj = r.janky - pj;
if (of < 30) return true;
return (pj / pf) >= 2 * (oj / of);
}
function jankThr() { return Math.min(Math.max(minD * 2, MIN_JANK), MAX_JANK); } // #770：阈值随实测刷新周期自适应
function ltNoneLine(r) {
var cav = r.fz > 0 ? '（但窗内有 ' + r.fz + ' 次前台冻结未被长任务观测覆盖，以「前台冻结／冻结类型」两行为准）' : '';
return r.ltCap ? '· 长任务（>50ms）：窗口内无' + cav
: '· 长任务：这台内核没有 longtask 观测通道（按 PerformanceObserver 能力表判定，与机型无关），已改用帧间隔＋主线程探针等效判定' + cav;
}
function periodEst() {
var anyMin = 0, repMin = 0, repN = 0;
for (var k in gapHist) {
var v = +k, n = gapHist[k];
if (!anyMin || v < anyMin) anyMin = v;
if (n >= 3 && (!repN || n > repN || (n === repN && v < repMin))) { repN = n; repMin = v; }
}
minD = repMin || anyMin;
}
function storageAgg() {
try {
if (!window.mochiCcSlimScan || !window.mochiPerfAgg || !window.mochiPerfLevel) return null;
var agg = window.mochiPerfAgg(window.mochiCcSlimScan());
return (agg && agg.ok) ? agg : null;
} catch (e) { return null; }
}
function start(ms, onTick) {
return new Promise(function (resolve) {
if (_running) return resolve(null);
_running = true;
ms = Math.max(3000, Math.min(300000, Number(ms) || 30000));
onTick = typeof onTick === 'function' ? onTick : function () {};
var rep = { t: Date.now(), ms: ms, spanMs: 0, stopped: 0, frames: 0, janky: 0, severe: 0, worst: 0, hid: 0,
kbFrames: 0, kbJanky: 0, pages: {}, pageFrames: {}, jankMs: 0, period: 0, fps: 0, lt: null,
int: null, scene: [], lp: false, bgMs: 0, effMs: 0, fz: 0, fzWorst: 0, topCnt: '',
fzJs: 0, fzPaint: 0, ltCap: false };
var last = performance.now(), t0 = last, raf = 0, done = false, endTimer = 0;
_finish = function () { finish(1); };
try { endTimer = setTimeout(function () { finish(0); }, ms + 200); } catch (e0) {}
var bgMs = 0, hiddenAt = -1, hidPending = 0;
function onVis() {
var now = performance.now();
if (document.hidden) { hiddenAt = now; hidPending = 1; }
else if (hiddenAt >= 0) { bgMs += now - hiddenAt; hiddenAt = -1; prLag = 0; } // #1226④：挂起期定时器被系统掐到秒级，回前台第一帧别把整段挂起算成主线程占用
}
try { document.addEventListener('visibilitychange', onVis, { passive: true }); } catch (e) {}
var lt = { ok: false, n: 0, worst: 0, bgN: 0, top: [], agg: {} }, po = null, ltCap = false;
try {
ltCap = !!window.PerformanceObserver &&
Array.prototype.indexOf.call(PerformanceObserver.supportedEntryTypes || [], 'longtask') >= 0;
} catch (e) {}
if (ltCap) try {
po = new PerformanceObserver(function (list) {
try {
var es = list.getEntries() || [];
for (var i = 0; i < es.length; i++) {
if (es[i] && es[i].duration >= 50) {
lt.n++;
var dms = Math.round(es[i].duration);
if (dms > lt.worst) lt.worst = dms;
var ltBg = document.hidden ? 1 : 0;
if (ltBg) lt.bgN++;
if (!ltBg) { var _ltP = curPage(), _ag = lt.agg[_ltP] || (lt.agg[_ltP] = { n: 0, ms: 0 }); _ag.n++; _ag.ms += dms; }
lt.top.push({ at: Math.round((es[i].startTime - t0) / 100) / 10, ms: dms, pg: curPage(), bg: ltBg, kb: kbOn() ? 1 : 0, sw: (performance.now() - swAt) <= 500 ? 1 : 0 });
lt.top.sort(function (a, b) { return b.ms - a.ms; });
if (lt.top.length > 3) lt.top.length = 3;
}
}
} catch (e2) {}
});
po.observe({ type: 'longtask' }); lt.ok = true;
} catch (e) {}
var lastDown = -1, intArr = [], intWorst = -1, intWorstPg = '';
var swAt = -1e9, lastPgSeen = '', scene = [];
var downEv = window.PointerEvent ? 'pointerdown' : 'mousedown';
function onDown() { lastDown = performance.now(); }
try { document.addEventListener(downEv, onDown, { passive: true }); } catch (e) {}
minD = 0; gapHist = {}; gapFrames = 0;
var pgCache = '?', pgDirty = true, pgMo = null;
function pageCached() {
if (!pgMo) return curPage();
if (pgDirty) { pgCache = curPage(); pgDirty = false; }
return pgCache;
}
try {
pgMo = new MutationObserver(function () { pgDirty = true; });
var pgEls = document.querySelectorAll('.page');
for (var pgi = 0; pgi < pgEls.length; pgi++) {
pgMo.observe(pgEls[pgi], { attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
}
if (!pgEls.length) { try { pgMo.disconnect(); } catch (e0) {} pgMo = null; } // 一个页节点都没有＝没东西可跟，退回每帧直查
if (!pgEls.length) pgMo = null; // 一个页节点都没挂着＝缓存无从失效，退回每帧直查
} catch (e) { pgMo = null; }
var prArm = 0, prLag = 0, prTimer = 0;
function probe() {
if (done) return;
var t = performance.now();
prLag = t - prArm > 0 ? Math.round(t - prArm) : 0;
prArm = t;
prTimer = setTimeout(probe, 0);
}
prArm = performance.now();
try { prTimer = setTimeout(probe, 0); } catch (e) {}
var first = true;
function finish(byStop) {
if (done) return;
done = true;
_finish = null; // #1412⑨ 把手交回（_running 保证同一时间只有一个窗口，不会误清下一轮）
try { if (po) po.disconnect(); } catch (e) {}
try { if (pgMo) pgMo.disconnect(); } catch (e) {} // #1226③ 页归因观察器随窗拆除（零常驻）
try { clearTimeout(prTimer); } catch (e) {} // #1226④ 主线程探针链随窗拆除
try { clearTimeout(endTimer); } catch (e) {} // #1412⑧ 兜底定时器随窗拆除（零常驻）
try { document.removeEventListener(downEv, onDown); } catch (e) {} // #818 响应监听随窗拆除
try { document.removeEventListener('visibilitychange', onVis); } catch (e) {} // #934 可见性监听随窗拆除
if (hiddenAt >= 0) { bgMs += performance.now() - hiddenAt; hiddenAt = -1; } // 窗口在后台里结束的尾段
rep.spanMs = Math.max(0, Math.round(performance.now() - t0));
rep.stopped = byStop ? 1 : 0;
rep.bgMs = Math.round(bgMs);
rep.effMs = Math.max(0, rep.spanMs - rep.bgMs); // 前台有效时长（fps 的分母与报告展示都按它）
rep.lt = lt.ok ? lt : null;
rep.ltCap = ltCap; // #1226①：报告要分清「真没有长任务」与「这台内核没给观测通道」
rep.jankMs = Math.round(jankThr());
rep.period = Math.round(minD * 10) / 10;
rep.fps = rep.effMs >= 1000 ? Math.round(rep.frames * 10000 / rep.effMs) / 10 : 0;
if (intArr.length) {
var sorted = intArr.slice().sort(function (a, b) { return a - b; });
var slowN = 0;
for (var si = 0; si < intArr.length; si++) { if (intArr[si] >= 100) slowN++; }
rep.int = { n: intArr.length, med: Math.round(sorted[Math.floor(sorted.length / 2)]), worst: Math.round(intWorst), slow: slowN, worstPg: intWorstPg };
}
rep.scene = scene;
rep.lp = minD >= 28;
rep.jankPct = pct(rep.janky, rep.frames);
rep.kbPct = pct(rep.kbJanky, rep.janky);     // 掉帧里键盘期占比
rep.kbShare = pct(rep.kbFrames, rep.frames); // 全部帧里键盘期占比
var top = '', topRate = -1, cnt = '', cntN = 0, tot = 0;
for (var k in rep.pages) {
tot += rep.pages[k];
if (rep.pages[k] > cntN) { cnt = k; cntN = rep.pages[k]; }
var pkF = rep.pageFrames[k] || 0;
if (pkF >= 30) {
var pkR = rep.pages[k] / pkF;
if (pkR > topRate) { topRate = pkR; top = k; }
}
}
rep.topPage = tot > 0 ? (top || cnt) : '';
rep.topCnt = cnt;
rep.verdict = verdictOf(rep.jankPct, rep.severe);
setTimeout(function () {
var agg = storageAgg();
rep.storage = agg ? { level: window.mochiPerfLevel(agg.totalBytes, agg.bigGroups), libs: agg.libs, mb: Math.round((agg.totalBytes || 0) / 104857) / 10 } : null;
var prev = null;
try { prev = JSON.parse(localStorage.getItem(LAST_KEY) || 'null'); } catch (e3) {}
rep.prev = (prev && typeof prev === 'object') ? prev : null;
rep.text = buildText(rep);
try { localStorage.setItem(LAST_KEY, JSON.stringify({ t: rep.t, verdict: rep.verdict, jankPct: rep.jankPct, ms: rep.ms, frames: rep.frames, janky: rep.janky, worst: rep.worst, fz: rep.fz, fzWorst: rep.fzWorst, fps: rep.fps, ltN: rep.lt ? rep.lt.n : undefined, ltWorst: rep.lt ? rep.lt.worst : undefined })); } catch (e2) {}
_running = false;
resolve(rep);
}, 50);
}
function frame(now) {
if (done) return;
var d = now - last, prevLast = last; last = now;
var wasBg = hidPending; hidPending = 0; // #934：自上一帧以来是否真发生过隐藏（visibilitychange 实报）
if (document.hidden) {
rep.hid++; // 帧回调落到隐藏期（兜底），不计入样本
} else if (d > BG_GAP && (wasBg || d > BG_HARD)) {
rep.hid++; // 后台/锁屏冻结段剔除：隐藏时长已由 visibilitychange 计入 bgMs，不重复累计
} else {
rep.frames++;
var pg = pageCached(); // #1226③：读缓存的页归因（旧写法每帧直查 DOM＋强制样式重算）
rep.curPg = pg; // #906：当前所在页（进度浮条实时显示，让用户知道采样在跟着走）
rep.pageFrames[pg] = (rep.pageFrames[pg] || 0) + 1;
if (pg !== lastPgSeen) { lastPgSeen = pg; swAt = now; } // #818 切页时刻（最慢帧现场归因用）
if (lastDown >= 0) { // #818 点按→下一帧结算响应延迟（含主线程拥堵；≥2s 视为切后台噪声丢弃）
var lat = now - lastDown; lastDown = -1;
if (lat >= 0 && lat < 2000) {
intArr.push(lat);
if (lat > intWorst) { intWorst = lat; intWorstPg = pg; }
}
}
if (first) { first = false; } // 首帧间隔是启动延迟，只计样本、不进周期/掉帧判定
else {
if (d >= 4 && d <= BG_GAP) { var _g = Math.round(d); gapHist[_g] = (gapHist[_g] || 0) + 1; gapFrames++; periodEst(); }
var kb = kbOn();
if (kb) rep.kbFrames++;
if (d > jankThr()) {
var fz = d > BG_GAP ? 1 : 0;
if (fz) {
rep.fz++; if (d > rep.fzWorst) rep.fzWorst = Math.round(d);
if (prLag * 2 >= d) rep.fzJs++; else rep.fzPaint++;
try {
var _pl = window.__mochiPhaseLog || [], _hit = '(无标记)', _dl = -1;
var _startWall = Date.now() - Math.round(d);
for (var _pi = _pl.length - 1; _pi >= 0; _pi--) {
if (_pl[_pi].t <= _startWall) { _hit = _pl[_pi].tag; _dl = _startWall - _pl[_pi].t; break; }
}
if (!rep.fzBy) rep.fzBy = {};
rep.fzBy[_hit] = (rep.fzBy[_hit] || 0) + 1;
if (_dl >= 0) { if (!rep.fzD) rep.fzD = {}; (rep.fzD[_hit] = rep.fzD[_hit] || []).push(_dl); if (rep.fzD[_hit].length > 60) rep.fzD[_hit].shift(); }
} catch (e7) {}
}
rep.janky++;
if (kb) rep.kbJanky++;
if (d > SEVERE_MS) rep.severe++;
if (d > rep.worst) rep.worst = Math.round(d);
rep.pages[pg] = (rep.pages[pg] || 0) + 1;
scene.push({ at: Math.round((now - t0) / 100) / 10, ms: Math.round(d), pg: pg, kb: kb ? 1 : 0, sw: (now - swAt) <= 500 ? 1 : 0, fz: fz });
scene.sort(function (a, b) { return b.ms - a.ms; });
if (scene.length > 3) scene.length = 3;
}
}
}
if (now - t0 >= ms) return finish();
raf = requestAnimationFrame(frame);
}
raf = requestAnimationFrame(frame);
var tick = setInterval(function () {
if (done) { clearInterval(tick); return; }
onTick({ left: Math.max(0, Math.ceil((ms - (performance.now() - t0)) / 1000)), frames: rep.frames, janky: rep.janky, hid: rep.hid, pg: pageName(rep.curPg || '?') });
}, 500);
});
}
function buildText(r) {
var L = [];
var concl;
if (r.verdict === '流畅') concl = r.janky > 0 ? '（掉帧率 ' + r.jankPct + '%，可忽略）' : '（本窗口未捕获掉帧）';
else concl = '（掉帧率 ' + r.jankPct + '%）';
L.push('结论：' + r.verdict + concl);
var per = r.period > 0 ? '，正常帧间隔约 ' + r.period + 'ms' : '';
var eff = r.effMs == null ? r.ms : r.effMs;
var core = eff >= 1000 ? '平均 ' + r.fps + 'fps' + per : '前台时间不足 1 秒，未计 fps';
var _span = r.spanMs || r.ms;
var _spanTxt = '采样 ' + Math.round(_span / 1000) + ' 秒';
if (r.stopped) _spanTxt += '（提前结束，所选 ' + Math.round(r.ms / 1000) + ' 秒档，下面所有数字只按已测到的这段算）';
else if (Math.abs(_span - r.ms) > 3000) _spanTxt += '（所选 ' + Math.round(r.ms / 1000) + ' 秒档，实跑这么多；差值＝页面不可见／出帧迟到）';
L.push(_spanTxt + ' / 有效帧 ' + r.frames + '（' + core + '；前台约 ' + Math.round(eff / 1000) + ' 秒，后台/锁屏 ' + Math.round((r.bgMs || 0) / 1000) + ' 秒已剔除）');
if (r.lp) L.push('· 实测刷新周期约 ' + r.period + 'ms（≈30fps 档）：iOS 低电量模式会把帧率减半，属系统行为——开了低电量请关闭后复测对照');
if (r.prev && typeof r.prev.janky === 'number') {
var pv = r.prev, _meta = [], _cp = ['掉帧 ' + pv.janky + '→' + r.janky + ' 帧'];
if (typeof pv.t === 'number' && pv.t > 0) {
var _dg = Date.now() - pv.t;
_meta.push(_dg < 60000 ? '刚刚' : _dg < 3600000 ? '约 ' + Math.round(_dg / 60000) + ' 分钟前' : _dg < 172800000 ? '约 ' + Math.round(_dg / 3600000) + ' 小时前' : Math.round(_dg / 86400000) + ' 天前');
}
if (typeof pv.ms === 'number' && pv.ms !== r.ms) _meta.push('上次为 ' + Math.round(pv.ms / 1000) + ' 秒档，时长不同仅供粗略对照');
if (typeof pv.fps === 'number' && pv.fps > 0 && r.fps > 0) _cp.push('平均帧率 ' + pv.fps + '→' + r.fps + 'fps');
if (pv.worst > 0 || r.worst > 0) _cp.push('最慢 ' + (pv.worst || 0) + '→' + r.worst + 'ms');
if ((pv.fz || 0) > 0 || r.fz > 0) _cp.push('前台冻结 ' + (pv.fz || 0) + '→' + r.fz + ' 次');
if (typeof pv.ltN === 'number' && r.lt) _cp.push('长任务 ' + pv.ltN + '→' + r.lt.n + ' 次');
L.push('· 与上次对比' + (_meta.length ? '（' + _meta.join('；') + '）' : '') + '：' + _cp.join('、'));
}
var majors = [];
for (var pk in r.pageFrames) { if (pk !== '?' && r.pageFrames[pk] > 0) majors.push([pk, r.pageFrames[pk]]); }
majors.sort(function (a, b) { return b[1] - a[1]; });
var mtxt = majors.slice(0, 2).map(function (m) { return pageName(m[0]) + ' ' + pct(m[1], r.frames) + '%'; }).join('、');
if (mtxt) L.push('· 采样期间主要在：' + mtxt);
if (r.frames < 120) L.push('· 有效样本偏少（可能大部分时间在后台），建议亮屏状态下重测');
var _fgMs = Math.max(0, (_span || r.ms || 0) - (r.bgMs || 0));
if ((_span || r.ms) > 0 && _fgMs < (_span || r.ms) * 0.2) L.push('· ⚠ 本次窗口前台有效时间仅 ' + Math.round(_fgMs / 1000) + ' 秒（其余在后台/被系统挂起），**结论不可用**——请保持亮屏、留在本站里操作时重测；想测「从后台切回来那一下」，请在切回来之后再开一轮，一进场就做那个动作');
if (r.frames > 0 && r.bgMs > _span * 0.5) L.push('· 采样期间约 ' + Math.min(100, pct(r.bgMs, _span)) + '% 时间在后台/锁屏（已剔除、不影响判定）；想测刚才的卡，建议亮屏状态下重测');
try {
var _kp3 = (typeof window.__kaProbe === 'function') ? window.__kaProbe() : null;
var _diedN = (_kp3 && _kp3.ev) ? (_kp3.ev.died || 0) : 0;
if (_diedN >= 3) L.push('· 本页已被系统回收过 ' + _diedN + ' 次（手机内存不够时 iOS 会直接关掉页面，切回来白屏/重载就是它、不是网站坏了、不丢数据）：先做两件事——①设置→系统 关掉「后台保活」②设置→工具→「查看存储」清掉最占地方的一项（表情包大图/旧聊天记录，删前先导出备份）');
} catch (e6) {}
if (r.janky > 0) {
L.push('· 掉帧 ' + r.janky + ' 帧（间隔>' + r.jankMs + 'ms），其中严重 ' + r.severe + ' 帧（>100ms），最慢一帧 ' + r.worst + 'ms');
if (r.fz > 0) L.push('· 前台冻结 ' + r.fz + ' 次（亮屏下帧间隔 >' + BG_GAP + 'ms 且无隐藏期，最长 ' + r.fzWorst + 'ms）——卡在哪一侧见下方「冻结类型」实测，现场见下方「最慢帧现场」的前台冻结标记');
if (r.fz > 0 && (r.fzJs || r.fzPaint)) {
L.push('· 冻结类型（主线程探针实测）：主线程被任务占住 ' + (r.fzJs || 0) + ' 次、主线程空闲而出帧跟不上 ' + (r.fzPaint || 0) + ' 次'
+ (r.fzPaint > r.fzJs ? '——以「出帧跟不上」为主：卡的是画不出来（该页的大图层/模糊壁纸/超长列表图片解码），不是脚本跑不完；对着「掉帧集中」那页查图与 blur，落盘那条先放一放'
: '——以「主线程被占住」为主：卡的是任务本身（大键落盘/图片解码/整页重渲），对着上面「冻结前序操作」那行找真凶'));
}
if (r.fzBy) {
var _fk = Object.keys(r.fzBy).sort(function (a, b) { return r.fzBy[b] - r.fzBy[a]; }).slice(0, 4);
if (_fk.length && r.fzBy[_fk[0]] > 0) {
L.push('· 冻结前序操作（取证）：' + _fk.map(function (k) {
var ds = (r.fzD && r.fzD[k]) || [];
var med = '';
if (ds.length) {
var sd = ds.slice().sort(function (a, b) { return a - b; });
med = '（距冻结起点中位 ' + sd[Math.floor(sd.length / 2)] + 'ms' + (sd[Math.floor(sd.length / 2)] <= 150 ? '·紧邻＝高危' : '·较远＝仅是最后一条标记') + '）';
}
return k + ' ×' + r.fzBy[k] + med;
}).join('、'));
L.push('  （判读：中位差值 ≤150ms 才说明冻结紧跟该操作＝真凶；差几秒的只是高频标记恰好排在最后）');
}
}
if (concOk(r)) {
var _of = r.frames - (r.pageFrames[r.topPage] || 0), _oj = r.janky - (r.pages[r.topPage] || 0);
L.push('· 掉帧集中：' + pageName(r.topPage) + '（掉帧 ' + r.pages[r.topPage] + '/' + (r.pageFrames[r.topPage] || 0) + ' 帧，该页 ' + pct(r.pages[r.topPage], r.pageFrames[r.topPage]) + '% ' + (_of >= 30 ? 'vs 其余页 ' + pct(_oj, _of) + '%' : '，本窗口其余页样本不足）'));
} else if (r.topCnt) {
L.push('· 掉帧分散：最多的 ' + pageName(r.topCnt) + ' 也才 ' + r.pages[r.topCnt] + '/' + (r.pageFrames[r.topCnt] || 0) + ' 帧（' + pct(r.pages[r.topCnt], r.pageFrames[r.topCnt]) + '%），没有哪一页明显高于其余页——不是某一页特有的问题，重点看长任务与下方建议');
}
try {
var ka = (typeof window.__kaProbe === 'function') ? window.__kaProbe() : null;
if (ka && ka.keep) L.push('· 「后台保活」开着：页面会在后台一直跑，更耗电、发热、掉帧更明显——不用时到 设置→系统 关掉再对照测一轮');
} catch (e4) {}
if (r.kbJanky > 0) L.push('· 其中键盘弹出期 ' + r.kbJanky + ' 帧（键盘期视口变形 iOS 上常见；收起键盘对照可分辨）');
if (r.scene && r.scene.length) {
var ss = [], _mk = {};
for (var i2 = 0; i2 < r.scene.length; i2++) {
var sc = r.scene[i2];
if (sc.fz) _mk.fz = 1;
if (sc.kb) _mk.kb = 1;
if (sc.sw) _mk.sw = 1;
ss.push('第' + sc.at + '秒 ' + pageName(sc.pg) + ' ' + sc.ms + 'ms' + (sc.fz ? '·前台冻结' : '') + (sc.kb ? '·键盘期' : '') + (sc.sw ? '·切页后' : ''));
}
var _lg = [];
if (_mk.sw) _lg.push('「切页后」＝紧跟页面切换 0.5s 内，多为打开该页的一次性渲染成本');
if (_mk.kb) _lg.push('「键盘期」＝键盘弹出期（视口被压缩的变形帧，iOS 上常见）');
if (_mk.fz) _lg.push('「前台冻结」＝亮屏下帧间隔 >' + BG_GAP + 'ms 且无隐藏期（是主线程被占住还是出帧跟不上，看上面「冻结类型」那行）');
L.push('· 最慢帧现场：' + ss.join('；') + (_lg.length ? '（' + _lg.join('；') + '）' : ''));
}
}
if (r.lt) {
if (r.lt.n > 0) {
var ltTxt = '· 长任务（>50ms 主线程阻塞）窗口内 ' + r.lt.n + ' 次' + (r.lt.bgN ? '（其中 ' + r.lt.bgN + ' 次在后台/锁屏期）' : '') + '，最长 ' + r.lt.worst + 'ms';
if (r.lt.top && r.lt.top.length) {
var t3 = [];
for (var i3 = 0; i3 < r.lt.top.length; i3++) {
var e3 = r.lt.top[i3];
t3.push('第' + e3.at + '秒 ' + pageName(e3.pg) + ' ' + e3.ms + 'ms' + (e3.bg ? '·后台期' : '') + (e3.sw ? '·切页后' : '') + (e3.kb ? '·键盘期' : ''));
}
ltTxt += '；最长的 ' + t3.length + ' 次：' + t3.join('；');
}
L.push(ltTxt);
var _ag = r.lt.agg || {}, _agList = [], _agN = 0;
for (var _ap in _ag) { if (_ag[_ap].n > 0) { _agList.push([pageName(_ap), _ag[_ap].n, _ag[_ap].ms]); _agN += _ag[_ap].n; } }
if (_agN >= 2) {
_agList.sort(function (a, b) { return b[2] - a[2]; });
var _agTxt = _agList.slice(0, 3).map(function (x) { return x[0] + ' ' + x[1] + ' 次共 ' + x[2] + 'ms'; }).join('、');
if (_agList.length > 3) _agTxt += ' 等 ' + _agList.length + ' 页';
L.push('· 长任务按页面：' + _agTxt + (r.lt.bgN ? '（前台任务归总；另有 ' + r.lt.bgN + ' 次发生在后台/锁屏期，未计入）' : ''));
}
} else {
L.push(ltNoneLine(r)); // #1226①
}
} else {
L.push(ltNoneLine(r)); // #1226①：没掉帧也不等于「内核不支持观测」，两种口径分开说
}
if (r.int) {
L.push('· 点按响应：采样 ' + r.int.n + ' 次，中位 ' + r.int.med + 'ms、最慢 ' + r.int.worst + 'ms（最慢在' + pageName(r.int.worstPg) + '）' + (r.int.slow > 0 ? '；' + r.int.slow + ' 次超过 100ms＝「点了隔一下才动」体感的直接来源' : ''));
}
if (r.storage) {
L.push('· 本地数据画像：字卡库 ' + r.storage.libs + ' 个作用域 约 ' + r.storage.mb + ' MB（' + (r.storage.level === '重' ? '较重' : r.storage.level === '中' ? '中度' : '轻量') + '）');
}
L.push('');
var _ds = null;
try { if (window.__mochiDeskScene) _ds = window.__mochiDeskScene(); } catch (e) {}
if (_ds && _ds.txt !== '读数失败') L.push('· 桌面现场（出报告这一刻）：' + _ds.txt);
L.push('建议：');
var adv = [];
if (r.storage && r.storage.level === '重') adv.push('本地数据过大（字卡库等）是本应用最常见的间歇卡顿主因——先做旁边「卡顿自检 · 一键优化」（不删数据）');
if (r.janky === 0) adv.push('本窗口未捕获掉帧；若体感仍卡，在卡顿出现的当下立即复测，更容易抓到现场');
else if (r.verdict === '流畅') {
var _fzN = r.fz || 0, _ltN = (r.lt && r.lt.n) || 0;
if (_fzN > 0 || _ltN > 0) {
var _w = [];
if (_fzN > 0) _w.push('前台冻结 ' + _fzN + ' 次（最长 ' + r.fzWorst + 'ms）');
if (_ltN > 0) _w.push('长任务 ' + _ltN + ' 次（最长 ' + r.lt.worst + 'ms）');
adv.push('掉帧本身零星（' + r.janky + ' 帧、最慢 ' + r.worst + 'ms），但窗口内有' + _w.join('、') + '——偶发卡顿更可能来自它们，按上面的现场与归因复测一轮');
} else adv.push('仅零星掉帧（' + r.janky + ' 帧、最慢 ' + r.worst + 'ms），属正常波动，无需处理');
}
if (concOk(r)) adv.push('掉帧集中在「' + pageName(r.topPage) + '」——该页操作时最明显，可对照排查最近往该页存过的大图/长内容');
if (r.int && r.int.slow > 0) adv.push('点按响应最慢 ' + r.int.worst + 'ms（在「' + pageName(r.int.worstPg) + '」）：掉帧集中在操作瞬间，优先排查该页的大图/长列表/数据落盘时机');
if (r.lp && r.verdict === '流畅') adv.push('本机在约 30fps 档运行＝iOS 低电量模式减半帧率（系统行为），关闭低电量模式即可恢复，无需其他处理');
if (r.kbJanky > 0 && r.kbPct >= 30) adv.push('掉帧多发生在键盘弹出期（iOS 视口变形属系统行为）：收起键盘复测对照，若明显好转则无需处理');
if (r.janky > 0 && _ds) {
if (_ds.blurCss) adv.push('背景模糊正走「整层 CSS 滤镜」兜底档（小纹理烘焙失败，毛玻璃每帧都在重新合成）——去美化里关掉「背景模糊」或重选一次壁纸让它重烘，复测对照');
if (_ds.texKB >= 3072) adv.push('桌面壁纸纹理约 ' + (_ds.texKB / 1024).toFixed(1) + 'MB（每次换壁纸/重烘都要主线程重解码一遍）——换小图或把「放大」退回 100% 复测对照');
if (_ds.zoom > 1.02) adv.push('壁纸「放大」在 ×' + _ds.zoom + ' 档（外扩图层盒让纹理栅格化面积按比例变大）——退回 100% 复测对照');
if (_ds.tabBlur) adv.push('标签栏毛玻璃开着：关掉复测可分辨「屏幕底部常驻合成开销」是否来自它');
}
if (r.verdict !== '流畅' && (!r.storage || r.storage.level !== '重')) adv.push('可按 设置→「手机卡顿说明」的顺序清一遍存量（先「查看存储」看哪项最大）；别用「清除本地数据」治卡顿');
if (!adv.length) adv.push('保持现状即可');
adv.forEach(function (a, i) { L.push((i + 1) + '. ' + a); });
L.push('');
L.push('（采样只在本机进行、不上传任何数据；掉帧＝帧间隔>' + r.jankMs + 'ms ≈ 2 倍实测刷新周期，后台/锁屏冻结帧已剔除）');
return L.join('\n');
}
window.mochiPerfCheck = {
start: start,
stop: function () { if (_finish) { _finish(); return true; } return false; },
running: function () { return _running; },
LAST_KEY: LAST_KEY
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("perf-check.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("perf-check.js"); try { console.error("[JS] perf-check.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[perf-check.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/energy-check.js ===== */
(function () { try {
(function () {
'use strict';
if (window.mochiEnergyCheck) return;
var BAT_LAST_KEY = 'xy-home-v2:battery-check-last';
var HEAT_LAST_KEY = 'xy-home-v2:heat-check-last';
var BAT_RUN_KEY = 'xy-home-v2:battery-check-run';
var CALL_KEY = 'xy-home-v2:call-active';
var BAT_MIN_MS = 10000;           // 下限 10 秒（无头验证/快速复核；UI 档位最小 15 分钟）
var BAT_MAX_MS = 8 * 3600 * 1000; // 上限 8 小时（过夜档）
var SAMPLE_MIN = 2000, SAMPLE_MAX = 30000;
var SEG_MIN_MS = 5 * 60 * 1000;   // 单段 ≥5 分钟才进结论；不足 5 分钟只给「粗测」值
var SEG_SHOW_MS = 10000;          // 单段 <10 秒不给数字（样本太少，纯噪声）
var FG_WARN = 18, FG_BAD = 35;    // 前台使用 %/小时 参考带
var BG_WARN = 3, BG_BAD = 8;      // 后台段（页面仍在跑）%/小时 参考带
var GAP_WARN = 2, GAP_BAD = 6;    // 未运行段（页面没在跑）参考带——只作对照，不进结论
var HEAT_DURS = { '10': 10000, '60': 60000, '180': 180000, '300': 300000 };
var HEAT_API_MS = 10000;          // 模块 API 不传时长时按 10 秒跑（无头验证/快速复核；UI 永远显式传档位）
var HEAT_IDLE_MS = 3000;          // 负载前静置：量基准帧率
var HEAT_TAIL_MS = 3000;          // 负载后静置：量恢复帧率（同一台机器前后对照）
var HEAT_SLICE_MS = 60;           // 每片固定工作量（首片现场校准到 ~60ms）
var HEAT_WARMUP = 5;              // 前 5 片只作 JIT 预热，不进统计
var HEAT_MIN_JUDGE_MS = 60000;    // 负载不足 60 秒只算快测（热不起来，判不了「越跑越慢」）
var HEAT_BINS = 6;                // 趋势分箱数
var HEAT_TICK_MS = 500;           // 进度浮条刷新间隔（3 分钟窗口下每 0.5 秒一次足够）
var HEAT_PILLS = [{ label: '10 秒·快测', value: '10' }, { label: '1 分钟', value: '60' }, { label: '3 分钟', value: '180' }, { label: '5 分钟', value: '300' }];
var SLOW_BAD = 0.25, SLOW_MILD = 0.10; // 末段比开头慢的判定阈值（发热降频的共用阈值）
var BAT_DURS = { '15': 900000, '30': 1800000, '60': 3600000, '180': 10800000, '480': 28800000 };
var BAT_PILLS = [{ label: '15 分钟·粗测', value: '15' }, { label: '30 分钟·粗测', value: '30' }, { label: '1 小时', value: '60' }, { label: '3 小时', value: '180' }, { label: '过夜 8 小时', value: '480' }];
var BAT_REF_MS = 3600000;         // 不足 1 小时的窗口：结论里标明「属粗测」
var SEG_COARSE_MS = 15 * 60 * 1000; // 单段 5~15 分钟也标粗测（旧版只把 <5 分钟标粗测，6 分钟的段看着和 1 小时的段一样正式）
var _heatSink = 1;                // 见下方 ②（原先与 _heatRunning 同声明，本批拆开）
function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
function lsSet(k, o) { try { localStorage.setItem(k, JSON.stringify(o)); return true; } catch (e) { return false; } }
function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
function mins(ms) {
var m = Math.round(Math.max(0, ms) / 60000);
if (m < 60) return m + ' 分钟';
var h = Math.round(m / 6) / 10;
return (h % 1 === 0 ? h : h.toFixed(1)) + ' 小时';
}
function leftTxt(run) { return mins(run.t0 + run.ms - Date.now()); }
function rate(drop, ms) { return ms > 0 ? Math.round(drop / (ms / 3600000) * 10) / 10 : 0; }
function bandOf(r, warn, bad) { return r >= bad ? '异常' : (r >= warn ? '偏高' : '正常'); }
function med(a) {
if (!a.length) return 0;
var s = a.slice().sort(function (x, y) { return x - y; });
var m = s.length >> 1;
return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}
function pad2(n) { return (n < 10 ? '0' : '') + n; }
function dtTxt(ts) {
try { var d = new Date(ts); return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
catch (e) { return ''; }
}
function callActive() {
try {
var raw = sessionStorage.getItem(CALL_KEY) || localStorage.getItem(CALL_KEY);
var info = raw ? JSON.parse(raw) : null;
return !!(info && info.status && info.status !== 'ended' && info.ts && (Date.now() - info.ts) < 90000);
} catch (e) { return false; }
}
function factorLines() {
var out = [];
var ka = null;
try { ka = (typeof window.__kaProbe === 'function') ? window.__kaProbe() : null; } catch (e) { ka = null; }
if (ka) {
out.push('后台保活=' + (ka.keep ? '开（页面在后台持续运行，最常见的耗电/发热源）' : '关'));
out.push('后台通知=' + (ka.notify ? '开' : '关'));
var mu = ka.music || null;
var playing = !!(mu && (mu.strict || (mu.flag && mu.paused === false)));
out.push('音乐=' + (playing ? '播放中（持续放音＝正常发热源）' : '未播放'));
} else {
out.push('保活/通知状态：未能读取（页面较早版本或被裁剪）');
}
out.push('通话=' + (callActive() ? '通话中（持续放音＝正常发热源）' : '不在通话'));
return out;
}
function battLine(bm) {
if (!bm) return null;
try { return Math.round(Number(bm.level) * 100) + '% · ' + (bm.charging ? '充电中' : '未充电'); } catch (e) { return null; }
}
function getBm() {
return new Promise(function (resolve) {
try {
if (typeof navigator.getBattery !== 'function') return resolve(null);
navigator.getBattery().then(function (bm) { resolve(bm || null); }, function () { resolve(null); });
} catch (e) { resolve(null); }
});
}
function wasDiscarded() { try { return !!document.wasDiscarded; } catch (e) { return false; } }
function stalledSeg(run) {
if (run.lastSt === 'chg') return 'chg'; // 充电段本整段剔除，不必猜原因
if (_freshReload || wasDiscarded() || run.lastSt === 'fg') return 'gap';
return 'unk';
}
function reportModal(title, rep, expPrefix, shareTitle, okLabel, onOk) {
if (!window.openModal) return;
var ctl = window.openModal(title, rep.text, function () { if (typeof onOk === 'function') onOk(); }, {
noInput: true, textarea: true, textareaRows: 16, big: true,
staticText: '报告只在本机采样、不上传；可【复制】或【导出docx】留档。',
copyBtn: {
label: '复制',
fn: function (c) {
var txt = c ? c.text() : rep.text;
var hint = function (s) { if (c && c.hint) c.hint(s); };
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(txt).then(function () { hint('已复制到剪贴板'); }, function () { hint('复制失败，请长按选字手动复制'); });
} else {
hint('当前内核不支持一键复制，请长按文本手动复制（或用【导出docx】）');
}
}
},
exportBtn: {
label: '导出docx',
fn: function (c) {
var txt = c ? c.text() : rep.text;
if (typeof window.mochiDiagExportDocx === 'function') window.mochiDiagExportDocx(txt, expPrefix, null, null, shareTitle);
else if (c && c.hint) c.hint('导出组件未就绪，请用【复制】或长按手选复制');
}
}
});
try { if (ctl && ctl.okText) ctl.okText(okLabel || '再测一次'); } catch (e) {}
}
function deliver(kind, rep) {
var key = kind === 'battery' ? BAT_LAST_KEY : HEAT_LAST_KEY;
if (document.hidden) {
var last = lsGet(key, null) || {};
last.pending = 1; last.text = rep.text; last.t = rep.t; last.verdict = rep.verdict;
lsSet(key, last);
return;
}
popReport(kind, rep);
}
function popReport(kind, rep) {
if (kind === 'battery') reportModal('电量消耗自测报告', rep, 'mochi-batterycheck-', 'mochi 电量消耗自测报告', '再测一次', askBattery);
else reportModal('发烫自测报告', rep, 'mochi-heatcheck-', 'mochi 发烫自测报告', '再测一次', runHeatUI);
}
function popPending() {
if (document.hidden) return;
var lb = lsGet(BAT_LAST_KEY, null);
if (lb && lb.pending && lb.text) { lb.pending = 0; lsSet(BAT_LAST_KEY, lb); updateBatSub(); popReport('battery', { text: lb.text, verdict: lb.verdict, t: lb.t }); return; }
var lh = lsGet(HEAT_LAST_KEY, null);
if (lh && lh.pending && lh.text) { lh.pending = 0; lsSet(HEAT_LAST_KEY, lh); updateHeatSub(); popReport('heat', { text: lh.text, verdict: lh.verdict, t: lh.t }); }
}
function splashGone() {
var el = null;
try { el = document.querySelector('.splash'); } catch (e) {}
return !el || el.classList.contains('hide');
}
function popPendingAtBoot() {
var tries = 0;
(function poll() {
if (splashGone()) { popPending(); return; }
if (++tries > 600) return; // 用户一直停在开屏＝不打扰，pending 留着下次再补
setTimeout(poll, 500);
})();
}
var barEl = null, barTimer = null;
function bar(txt, autoHideMs) {
try {
if (!barEl) {
barEl = document.createElement('div');
barEl.id = 'energy-check-bar';
barEl.style.cssText = 'position:fixed;top:max(14px,env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);max-width:88%;z-index:99999;background:rgba(18,18,28,.94);color:#fff;padding:8px 14px;border-radius:999px;font-size:12px;line-height:1.45;text-align:center;pointer-events:none;box-shadow:0 2px 12px rgba(0,0,0,.35);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
document.body.appendChild(barEl);
}
barEl.textContent = txt;
if (barTimer) { clearTimeout(barTimer); barTimer = null; }
if (autoHideMs) barTimer = setTimeout(hideBar, autoHideMs);
} catch (e) {}
}
function hideBar() { try { if (barEl && barEl.parentNode) barEl.parentNode.removeChild(barEl); } catch (e) {} barEl = null; if (barTimer) { clearTimeout(barTimer); barTimer = null; } }
var _batRun = null, _batTimer = null, _batBm = null, _batResolve = null, _batTick = null, _batStarting = false, _freshReload = false;
function writeRun(run) { lsSet(BAT_RUN_KEY, run); }
function stopBatTimer() { if (_batTimer) { clearInterval(_batTimer); _batTimer = null; } }
function createRun(bm, ms) {
var now = Date.now();
var lv = 0;
try { lv = Number(bm.level) || 0; } catch (e) {}
return {
t0: now, ms: ms, iv: clamp(Math.round(ms / 40), SAMPLE_MIN, SAMPLE_MAX),
last: now, lastLv: lv, lastSt: (bm.charging ? 'chg' : (document.hidden ? 'bg' : 'fg')),
fgMs: 0, bgMs: 0, gapMs: 0, unkMs: 0, chgMs: 0, fgDrop: 0, bgDrop: 0, gapDrop: 0, unkDrop: 0, net: 0,
lv0: lv, lvEnd: lv, n: 0
};
}
function sampleOnce(run, bm) {
var lv;
try { lv = Number(bm.level); } catch (e) { return; }
if (!isFinite(lv)) return;
var ch = false;
try { ch = !!bm.charging; } catch (e) {}
var now = Date.now();
var dt = now - run.last;
if (dt < 500) { run.last = now; run.lastSt = ch ? 'chg' : (document.hidden ? 'bg' : 'fg'); return; }
var dLv = (run.lastLv - lv) * 100; // 电量百分点（下降为正；回升为负，只进 net 不进各段掉电）
var st = (dt > run.iv * 2.5) ? stalledSeg(run) : run.lastSt;
if (st === 'chg') { run.chgMs += dt; }
else {
run.net += dLv;
if (st === 'unk') { run.unkMs += dt; if (dLv > 0) run.unkDrop += dLv; }
else if (st === 'gap') { run.gapMs += dt; if (dLv > 0) run.gapDrop += dLv; }
else if (st === 'bg') { run.bgMs += dt; if (dLv > 0) run.bgDrop += dLv; }
else { run.fgMs += dt; if (dLv > 0) run.fgDrop += dLv; }
}
run.last = now; run.lastLv = lv; run.lvEnd = lv; run.n++;
run.lastSt = ch ? 'chg' : (document.hidden ? 'bg' : 'fg');
_freshReload = false; // 停摆证据只在重开后的第一个采样有用
}
function batTick() {
var r = _batRun;
if (!r) return;
if (_batBm) { try { sampleOnce(r, _batBm); } catch (e) {} }
writeRun(r);
if (Date.now() >= r.t0 + r.ms) { endBatRun(); return; }
if (typeof _batTick === 'function') _batTick({ left: Math.max(0, Math.ceil((r.t0 + r.ms - Date.now()) / 1000)), fgMin: Math.round(r.fgMs / 60000), bgMin: Math.round(r.bgMs / 60000) });
updateBatSub();
}
function startBatLoop(run) {
stopBatTimer();
_batTimer = setInterval(batTick, run.iv);
}
function endBatRun() {
var run = _batRun;
if (!run) return null;
_batRun = null; stopBatTimer(); _batBm = null; _batTick = null;
lsDel(BAT_RUN_KEY);
var rep = buildBat(run);
var last = lsGet(BAT_LAST_KEY, null) || {};
last.t = rep.t; last.verdict = rep.verdict; last.rateTxt = rep.rateTxt; last.text = rep.text; last.pending = 0;
lsSet(BAT_LAST_KEY, last);
updateBatSub();
if (typeof _batResolve === 'function') { var f = _batResolve; _batResolve = null; f(rep); }
else deliver('battery', rep); // 续测路径没有 promise 挂靠，由模块自己交付（可见即弹、不可见挂起）
return rep;
}
function startBattery(ms, onTick) {
return new Promise(function (resolve) {
if (_batRun || _batStarting) return resolve(null);
ms = clamp(Number(ms) || BAT_DURS['30'], BAT_MIN_MS, BAT_MAX_MS);
_batStarting = true;
getBm().then(function (bm) {
_batStarting = false;
if (!bm) return resolve(batUnsupported());
_batBm = bm;
_batTick = typeof onTick === 'function' ? onTick : null;
_batRun = createRun(bm, ms);
_batResolve = resolve;
writeRun(_batRun);
startBatLoop(_batRun);
updateBatSub();
});
});
}
function segTxt(name, ms, drop, warn, bad) {
if (ms < SEG_SHOW_MS) return null;
var rt = rate(drop, ms);
var tier = ms < SEG_MIN_MS ? '不足 5 分钟' : (ms < SEG_COARSE_MS ? '不足 15 分钟' : '');
return '· ' + name + '：约 ' + rt + '%/小时' + (tier
? '（' + tier + '，粗测、仅供参考）'
: '（参考：≤' + warn + ' 正常 / ' + warn + '~' + bad + ' 偏高 / >' + bad + ' 异常）');
}
function batUnsupported() {
var rep = { t: Date.now(), verdict: '测不了', text: '' };
rep.text = [
'结论：本机浏览器不提供电量接口，测不了（不是应用坏了）',
'说明：电量自测依赖浏览器提供的 Battery 状态接口（navigator.getBattery）。iPhone / iPad 的 Safari 全系没有这个接口（系统限制），部分国产浏览器也没有——换安卓 Chrome / Edge 系打开本站即可测。',
'替代路径：iPhone 可到 系统设置 → 电池 看「过去 24 小时」各应用耗电与屏幕时间，对照本站在其中的占比；安卓多数浏览器（Chrome / Edge 系）支持本自测。',
'· 旁边「发烫自测」不依赖电量接口，任何设备都能跑，可以先测那个。',
'',
'（本报告只在本机生成、不上传任何数据）'
].join('\n');
lsSet(BAT_LAST_KEY, { t: rep.t, verdict: rep.verdict, rateTxt: '', text: rep.text, pending: 0 });
updateBatSub();
return rep;
}
function buildBat(run) {
var L = [];
var unkMs = run.unkMs || 0;
var totalMs = run.fgMs + run.bgMs + run.gapMs + unkMs;
var wallMs = totalMs + run.chgMs;
var liveMs = run.fgMs + run.bgMs + unkMs + run.chgMs;
var avgIv = run.n > 0 ? liveMs / run.n : 0;
var fgD = run.fgDrop, bgD = run.bgDrop, gapD = run.gapDrop, unkD = run.unkDrop || 0;
var gross = fgD + bgD + gapD + unkD;
var hasNet = typeof run.net === 'number';
var net = hasNet ? run.net : 0;
var jitter = 0;
if (hasNet && gross > net + 0.001) {
var allow = Math.max(0, net);
var k = allow / gross;
jitter = gross - allow;
fgD *= k; bgD *= k; gapD *= k; unkD *= k;
}
var rFg = rate(fgD, run.fgMs), rBg = rate(bgD, run.bgMs);
var cands = [];
if (run.fgMs >= SEG_COARSE_MS) cands.push({ n: '前台使用', r: rFg, b: bandOf(rFg, FG_WARN, FG_BAD) });
if (run.bgMs >= SEG_COARSE_MS) cands.push({ n: '后台页面自身', r: rBg, b: bandOf(rBg, BG_WARN, BG_BAD) });
var order = { '正常': 0, '偏高': 1, '异常': 2 };
var worst = null;
cands.forEach(function (c) { if (!worst || order[c.b] > order[worst.b]) worst = c; });
var verdict = worst ? worst.b : '数据不足';
var rateTxt = worst ? (worst.n + ' ' + worst.r + '%/小时') : '';
var winMs = run.ms || totalMs;
L.push('结论：' + verdict + (worst ? '（' + worst.n + '约 ' + worst.r + '%/小时）' : totalMs < SEG_MIN_MS ? '（窗口太短/掉电小于 1%，看下方粗测值）' : '（各段样本都不足 15 分钟，看下方粗测值）') + (winMs < BAT_REF_MS ? '· 窗口不足 1 小时，属粗测' : ''));
L.push('窗口 ' + mins(totalMs) + '：前台 ' + mins(run.fgMs) + ' / 后台（页面仍在跑）' + mins(run.bgMs) + ' / 页面未运行 ' + mins(run.gapMs) + (unkMs > 0 ? ' / 不确定 ' + mins(unkMs) : '') + (run.chgMs > 0 ? ' / 充电中 ' + mins(run.chgMs) : ''));
L.push('电量 ' + Math.round(run.lv0 * 100) + '% → ' + Math.round(run.lvEnd * 100) + '%（采样 ' + run.n + ' 次，设计每 ' + Math.round(run.iv / 1000) + ' 秒、实测平均每 ' + Math.round(avgIv / 1000) + ' 秒）');
if (jitter > 0) L.push('· 电量计抖动 ' + (Math.round(jitter * 10) / 10) + ' 个百分点（掉了又回升），下方各段速率已按实测净掉电 ' + (Math.round(Math.max(0, net) * 10) / 10) + '% 等比折算');
var s1 = segTxt('前台使用（屏幕亮着用本站）', run.fgMs, fgD, FG_WARN, FG_BAD);
if (s1) L.push(s1);
var s2 = segTxt('后台页面自身（切出去了、页面还在跑，多与「后台保活」相关）', run.bgMs, bgD, BG_WARN, BG_BAD);
if (s2) L.push(s2);
var s3 = segTxt('页面未运行（有重开/被回收的证据，本站当时没在跑）', run.gapMs, gapD, GAP_WARN, GAP_BAD);
if (s3) L.push(s3 + '——这段掉电与本站无关，只作对照');
var s4 = segTxt('不确定（心跳停了，分不清是被系统冻结还是被内核节流）', unkMs, unkD, GAP_WARN, GAP_BAD);
if (s4) L.push(s4 + '——两种归因方向相反，本工具不替系统猜：这段不计入结论，也不并进上面「与本站无关」的对照段');
if (avgIv > run.iv * 2) L.push('· 心跳被限制：设计每 ' + Math.round(run.iv / 1000) + ' 秒一次、实测平均每 ' + Math.round(avgIv / 1000) + ' 秒一次——内核把本页面的定时器节流了（切后台/省电模式下常见），采样越稀分段越不可信');
if (run.chgMs > 0) L.push('· 充电中 ' + mins(run.chgMs) + '：整段剔除不计（充电时电量不降反升，混进来会把耗电算成 0）');
L.push('· 电量颗粒度是 1%：窗口越短数字越粗，15 分钟档只能看趋势，1 小时以上才有参考价值，夜里放着跑（过夜档）最准');
L.push('· 发热/耗电相关因素：' + factorLines().join('；'));
L.push('');
L.push('建议：');
var adv = [];
if (verdict === '异常') adv.push('耗电明显偏高：先到 设置→系统 关掉「后台保活」再跑一轮对照（后台段速率应明显下降）；若前台段也异常，把本报告 + 设置→工具→「设备兼容诊断」的环境信息一起留档比对');
else if (verdict === '偏高') adv.push('偏高：对照系统设置里的电池统计（过去 24 小时本站占比）一起看；不用后台通知时把「后台保活」关掉再复测一轮，对比后台段速率');
if (run.bgMs >= SEG_MIN_MS && bgD > 0) adv.push('后台段有 ' + rBg + '%/小时：这段就是「页面留在后台继续跑」的代价（保活音频 + 定时器），不用后台消息时关掉「后台保活」最省电');
if (run.gapMs > 0) adv.push('窗口内有 ' + mins(run.gapMs) + ' 页面未运行（重开过/被系统回收过）：想让后台也一直跑，靠「后台保活」；不想耗电就别开，两者取一');
if (unkMs >= SEG_MIN_MS) adv.push('有 ' + mins(unkMs) + ' 落在「不确定」段（心跳停了但说不清原因）：开着「后台保活」再跑一轮对照——保活开着时页面不被冻结，这段应明显缩短；缩不了就是内核在节流，那部分耗电本来就归本站');
if (fgD <= 0 && bgD <= 0 && gapD <= 0 && unkD <= 0 && run.chgMs === 0) adv.push('窗口内电量没有下降：要么耗电极低、要么时间还太短（电量 1% 一跳）——想抓异常请跑 1 小时以上或过夜档');
if (run.chgMs > 0) adv.push('测的时候有 ' + mins(run.chgMs) + ' 在充电：充电本身发热/进电，想测准请拔掉充电器重跑一轮');
if (!adv.length) adv.push('本窗口未见异常。要复现「耗电快」的现场，就在你觉得掉电快的时段随时点本行再测一轮，报告对比着看');
adv.forEach(function (a, i) { L.push((i + 1) + '. ' + a); });
L.push('');
L.push('（电量数据由浏览器接口读取，只在本机统计、不上传；前台/后台/未运行/不确定四段分开算，充电段剔除）');
var rep = { t: Date.now(), verdict: verdict, rateTxt: rateTxt, run: { fgMs: run.fgMs, bgMs: run.bgMs, gapMs: run.gapMs, unkMs: unkMs, chgMs: run.chgMs, n: run.n, net: net, jitter: jitter }, text: L.join('\n') };
return rep;
}
var _heatRunning = false, _heatStop = false, _heatProg = null;
var LT_RING_KEY = 'xy-home-v2:__diag-lt', LT_RING_CAP = 8;
function snapLtRing() {
var arr = lsGet(LT_RING_KEY, null);
return Array.isArray(arr) ? arr : [];
}
function sealLtRing(snap, fromWall) {
try {
var cur = lsGet(LT_RING_KEY, null);
if (!Array.isArray(cur)) cur = [];
var seen = {}, keep = [];
snap.concat(cur).forEach(function (x) {
if (x && typeof x.t === 'number' && x.t < fromWall && !seen[x.t]) { seen[x.t] = 1; keep.push(x); }
});
keep.sort(function (a, b) { return a.t - b.t; });
if (keep.length > LT_RING_CAP) keep = keep.slice(keep.length - LT_RING_CAP);
if (!keep.length && !snap.length && !cur.length) return; // 本来就没账＝不无中生有写一个空数组
lsSet(LT_RING_KEY, keep);
} catch (e) {}
}
function heatWork(n) {
var x = _heatSink | 1;
for (var i = 0; i < n; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; x = (x + i) | 0; }
_heatSink = x;
return x;
}
function timeWork(n) { var t = performance.now(); heatWork(n); return performance.now() - t; }
function heatVerdict(slow) {
if (slow >= SLOW_BAD) return '明显降频';
if (slow >= SLOW_MILD) return '轻度降频';
return '未见降频';
}
function durTxt(ms) {
var s = Math.round(Math.max(0, ms) / 1000);
if (s < 60) return s + ' 秒';
var m = Math.round(s / 60 * 10) / 10;
return (m % 1 === 0 ? m : m.toFixed(1)) + ' 分钟';
}
function binMeds(arr, k) {
var out = [], n = arr.length, i, a, b;
if (!n) return out;
for (i = 0; i < k; i++) {
a = Math.floor(i * n / k); b = Math.floor((i + 1) * n / k);
if (b <= a) b = a + 1;
out.push(med(arr.slice(a, b)));
}
return out;
}
function heatText(rep) {
var L = [];
var r = rep.slices || [];
var loadMs = rep.loadMs || 0;
var warm = r.length > HEAT_WARMUP ? r.slice(HEAT_WARMUP) : r;
var n10 = Math.max(3, Math.floor(warm.length / 10));
var early = warm.length ? med(warm.slice(0, n10)) : 0;
var late = warm.length ? med(warm.slice(warm.length - n10)) : 0;
var slow = early > 0 ? (late - early) / early : 0;
var bins = binMeds(r, HEAT_BINS);
var enough = r.length >= (HEAT_WARMUP + 12);
var verdict = enough ? heatVerdict(slow) : '数据不足';
var short = loadMs < HEAT_MIN_JUDGE_MS;
rep.verdict = verdict; rep.early = Math.round(early); rep.late = Math.round(late);
rep.slow = slow; rep.bins = bins; rep.short = short;
L.push('结论：' + verdict
+ (enough ? '（末段比开头' + (slow >= 0 ? '慢 ' : '快 ') + Math.abs(Math.round(slow * 1000) / 10) + '%）' : '（负载样本不足）')
+ (short ? '· 本次是 ' + durTxt(loadMs) + '快测：只说明「此刻有没有被限速」，测不出不代表不烫' : ''));
L.push('采样 ' + Math.round((rep.totalMs || 0) / 1000) + ' 秒：静置 ' + durTxt(HEAT_IDLE_MS) + ' 量基准帧率 → 固定负载 ' + durTxt(loadMs)
+ '（' + r.length + ' 片、每片实测算 ' + (r.length ? Math.round(med(r) * 10) / 10 : 0) + 'ms × ' + Math.round((rep.workN || 0) / 10000) + ' 万次运算，按本机速度现场校准）→ 再静置 ' + durTxt(HEAT_TAIL_MS) + ' 看帧率恢复'
+ (rep.pauseMs >= 1000 ? '（中途页面不可见 ' + durTxt(rep.pauseMs) + ' 已暂停、不计入负载）' : ''));
if (bins.length >= 2) L.push('· 负载耗时趋势（整窗按时间分成 ' + bins.length + ' 段的中位）：' + bins.map(function (b) { return Math.round(b * 10) / 10; }).join(' → ') + ' ms');
if (enough) L.push('· 开头 10% 中位 ' + Math.round(early) + 'ms → 最后 10% 中位 ' + Math.round(late) + 'ms（' + (slow >= 0 ? '+' : '') + Math.round(slow * 1000) / 10 + '%；判级：<10% 未见降频 / 10~25% 轻度 / ≥25% 明显降频）');
if (enough && slow <= -0.15) L.push('· 注意：末段比开头快 ' + Math.abs(Math.round(slow * 1000) / 10) + '%——固定负载不该变快，多半是校准时主频/JIT 还没稳定（或后台任务刚结束），这一轮的降频判定不可靠，建议重跑一轮');
var sliceMed = warm.length ? med(warm) : 0;
rep.thr = (rep.workN > 0 && sliceMed > 0) ? Math.round(rep.workN / sliceMed / 10 * 10) / 10 : 0;
if (rep.thr > 0) L.push('· 本机单核吞吐 ≈ ' + rep.thr + ' 万次运算/秒（每片运算量 ÷ 每片中位耗时；与时长档无关，专门用来跟上次比）');
var pv = rep.prev;
if (pv && pv.thr > 0 && rep.thr > 0) {
var chg = Math.round((rep.thr - pv.thr) / pv.thr * 1000) / 10;
var dg = Date.now() - (pv.t || 0);
var pm = [dg < 60000 ? '刚刚' : dg < 3600000 ? '约 ' + Math.round(dg / 60000) + ' 分钟前' : dg < 172800000 ? '约 ' + Math.round(dg / 3600000) + ' 小时前' : Math.round(dg / 86400000) + ' 天前'];
if (pv.verdict) pm.push('上次判级 ' + pv.verdict);
if (pv.loadMs > 0 && Math.abs(pv.loadMs - (rep.loadMs || 0)) > 5000) pm.push('上次负载 ' + durTxt(pv.loadMs) + '（负载长短不影响这个比值）');
L.push('· 与上次对比（' + pm.join('；') + '）：单核吞吐 ' + pv.thr + ' → ' + rep.thr + ' 万次/秒（' + (chg >= 0 ? '+' : '') + chg + '%）');
if (chg <= -10) L.push('  · 重点在这一行：这台机器现在比上次慢 ' + Math.abs(chg) + '%＝跨轮的绝对变化，跟「本轮内漂了多少」是两件事；常见原因是省电/低电量模式、正在发热、或系统长期限制性能，请对照上次那一刻的状态再复测一轮');
}
var idleFps = rep.idleMs > 0 ? Math.round(rep.idleFrames * 1000 / rep.idleMs) : 0;
var tailFps = rep.tailMs > 0 ? Math.round(rep.tailFrames * 1000 / rep.tailMs) : 0;
var idleTxt = (rep.idleMs > 0 && rep.idleFrames >= 5)
? ('负载前静置约 ' + idleFps + 'fps' + (rep.idleWorst > 50 ? '（最慢帧 ' + rep.idleWorst + 'ms）' : ''))
: '负载前静置：未测到（那段页面不可见）';
var tailTxt = rep.tailHid
? '负载后静置：未测到（那段页面不可见）'
: ((rep.tailMs > 0 && rep.tailFrames >= 5)
? ('负载后静置约 ' + tailFps + 'fps' + (rep.tailWorst > 50 ? '（最慢帧 ' + rep.tailWorst + 'ms）' : ''))
: '负载后静置：未测到（本次提前结束）');
L.push('· 帧率：' + idleTxt + ' → ' + tailTxt + '；负载期本测故意占满 CPU，掉帧 ' + rep.workJank + ' 帧属预期，只作对照');
if (rep.batt) L.push('· 电池：' + rep.batt);
L.push('· 发热相关因素：' + factorLines().join('；'));
L.push('· 说明：浏览器读不到手机温度（系统不提供这个接口），本自测测的是「发烫的后果」——主频被系统压低后，同样的活越干越慢。手机从冷到热要 1 分钟以上，所以短档只答「此刻有没有被限速」，要看「越跑越慢」请用 3 分钟档；测出「明显降频」＝手机很可能正在烫并限速（或开着省电/低电量模式，两者表现一样）；没测出也不代表不烫（可能还没到限频阈值）。');
if (rep.stopped) L.push('· 本次提前结束：负载只跑了 ' + durTxt(loadMs) + '，结论按已测到的部分给。');
L.push('');
L.push('建议：');
var adv = [];
if (verdict === '明显降频') adv.push('先把手机放凉几分钟再测一轮对照：凉机也「明显降频」＝多半是开了省电/低电量模式或系统长期限制性能，不是发烫；热机才降频＝就是发烫引起的');
if (verdict === '轻度降频') adv.push('轻度降频：对照手摸温度，若确实烫＝按下方因素逐条排除；不烫则可能是系统温控偏保守，属正常波动');
if (short) adv.push('这次只跑了 ' + durTxt(loadMs) + '（快测）：手机还没热起来就结束了，测不出「越跑越慢」是正常的——要判断发烫降频，请用 3 分钟档再跑一轮（跑完让手机凉一会儿）');
if (enough && slow <= -0.15) adv.push('本轮末段比开头快（固定负载不该变快）＝测量基准不稳，请重跑一轮再下结论；连跑两轮都「越跑越快」，把两份报告一起留档比对');
if (pv && pv.thr > 0 && rep.thr > 0 && (rep.thr - pv.thr) / pv.thr <= -0.1) adv.push('跨轮对照：本机单核吞吐比上次低 ' + Math.abs(Math.round((rep.thr - pv.thr) / pv.thr * 1000) / 10) + '%（上次 ' + pv.thr + ' → 这次 ' + rep.thr + ' 万次/秒）——这种「一直慢」上面那个「结论」看不见（它只比本轮首尾），请对照上次那一刻是否在充电/开着省电模式/更烫，选同一时长档再跑一轮');
var keepOn = false;
try { var ka = (typeof window.__kaProbe === 'function') ? window.__kaProbe() : null; keepOn = !!(ka && ka.keep); } catch (e) {}
if (keepOn) adv.push('「后台保活」开着：页面在后台持续运行＝最常见的发热源，不用后台通知时到 设置→系统 关掉，几分钟后再测一轮对照');
if (rep.batt && rep.batt.indexOf('充电中') >= 0) adv.push('测试时正在充电：充电本身发热，建议拔掉充电器、等几分钟再测一轮对照');
if (verdict === '未见降频' && !adv.length) adv.push('本窗口未见降频迹象。若手机确实烫，按 设置→工具 下方「手机发烫怎么改善」逐条排查（保活/边充边用/长时间放声音），并可在发烫的当下立刻再测一轮');
adv.forEach(function (a, i) { L.push((i + 1) + '. ' + a); });
L.push('');
L.push('（测试负载固定、只在本机进行、不上传任何数据；「固定负载」按本机速度现场校准，各机型同一口径）');
rep.text = L.join('\n');
return rep;
}
function runHeat(onTick, ms) {
return new Promise(function (resolve) {
if (_heatRunning) return resolve(null);
_heatRunning = true; _heatStop = false;
onTick = typeof onTick === 'function' ? onTick : function () {};
ms = clamp(Number(ms) || HEAT_API_MS, HEAT_DURS['10'], HEAT_DURS['300']);
var rep = { t: Date.now(), slices: [], idleFrames: 0, idleMs: 0, idleWorst: 0, tailFrames: 0, tailMs: 0, tailWorst: 0, workFrames: 0, workWorst: 0, workJank: 0, workN: 0, batt: null, totalMs: 0, loadMs: 0, pauseMs: 0, stopped: 0 };
var t0 = performance.now(), last = t0, phase = 'idle', raf = 0, done = false;
var actMs = 0, actAt = 0, hidAt = 0, lastTick = 0, tailAt = 0, idleAt = performance.now();
var ltSnap = snapLtRing(), ltWall = Date.now(); // #1412⑦ 常驻长任务账本的底：开测这一刻照一张，finish 时封回
function frame(now) {        if (done) return;
var d = now - last; last = now;
if (phase === 'idle') { if (d < 250) { rep.idleFrames++; if (d > rep.idleWorst) rep.idleWorst = Math.round(d); } }
else if (phase === 'load') { if (d < 250) rep.workFrames++; if (d > rep.workWorst) rep.workWorst = Math.round(d); if (d > 34) rep.workJank++; }
else if (phase === 'tail') { if (document.hidden) rep.tailHid = 1; if (d < 250) { rep.tailFrames++; if (d > rep.tailWorst) rep.tailWorst = Math.round(d); } }
raf = requestAnimationFrame(frame);
}
raf = requestAnimationFrame(frame);
function onHid() {
if (done) return;
if (document.hidden) { if (!hidAt) hidAt = performance.now(); }
else if (hidAt) {
var pauseDt = performance.now() - hidAt;
rep.pauseMs += pauseDt; hidAt = 0;
if (phase === 'load') actAt = performance.now();
else if (phase === 'tail') tailAt += pauseDt;
}
}
try { document.addEventListener('visibilitychange', onHid, { passive: true }); } catch (e) {}
getBm().then(function (bm) { rep.batt = battLine(bm); });
function tick(name) {
_heatProg = { phase: name, left: Math.max(0, Math.ceil((ms - actMs + HEAT_TAIL_MS) / 1000)) };
onTick(_heatProg);
}
function finish() {
if (done) return;
done = true;
try { cancelAnimationFrame(raf); } catch (e) {}
try { document.removeEventListener('visibilitychange', onHid); } catch (e) {} // #1412o 可见性监听随窗拆除（零常驻）
rep.totalMs = performance.now() - t0;
if (hidAt) { rep.pauseMs += performance.now() - hidAt; hidAt = 0; }
rep.tailMs = tailAt > 0 ? Math.max(0, performance.now() - tailAt) : 0;
_heatRunning = false; _heatProg = null;
sealLtRing(ltSnap, ltWall); // #1412⑦ 把本轮自测灌进常驻账本的负载片收走，测前的条目原样还回
var prevRec = lsGet(HEAT_LAST_KEY, null) || {};
rep.prev = (prevRec.t > 0 && typeof prevRec.thr === 'number' && prevRec.thr > 0) ? prevRec : null;
var out = heatText(rep);
var lastRec = prevRec;
lastRec.t = out.t; lastRec.verdict = out.verdict; lastRec.pending = 0; lastRec.text = out.text;
lastRec.thr = out.thr; lastRec.loadMs = Math.round(out.loadMs || 0);
lastRec.slow = Math.round((out.slow || 0) * 1000) / 1000;
lsSet(HEAT_LAST_KEY, lastRec);
updateHeatSub();
resolve(out);
}
function slice() {
if (done) return;
if (document.hidden) {
if (!hidAt) hidAt = performance.now();
setTimeout(slice, 250);
return;
}
if (hidAt) { rep.pauseMs += performance.now() - hidAt; hidAt = 0; actAt = performance.now(); }
if (_heatStop) { rep.stopped = 1; return finish(); }
var t = performance.now();
heatWork(rep.workN);
var dur = performance.now() - t;
rep.slices.push(dur);
actMs += dur;
rep.loadMs = actMs;
actAt = performance.now();
if (actMs >= ms) { phase = 'tail'; tailAt = performance.now(); tick('tail'); setTimeout(finish, HEAT_TAIL_MS); return; }
if (actMs - lastTick >= HEAT_TICK_MS) { lastTick = actMs; tick('load'); }
setTimeout(slice, 0);
}
function loadPhase() {
phase = 'load'; actAt = performance.now();
var calN = 200000; // 校准样本大些：performance.now 分辨率下量得准，且各机型同口径
for (var wm = 0; wm < 3; wm++) { timeWork(Math.max(calN >> 2, 20000)); }
var unit = med([timeWork(calN), timeWork(calN), timeWork(calN)]) || timeWork(calN);
rep.workN = clamp(Math.round(calN * HEAT_SLICE_MS / Math.max(unit, 0.1)), 500, 400000000);
tick('load');
slice();
}
function idleDone() {
if (document.hidden) {
if (!hidAt) hidAt = performance.now();   // 顺延的这段时间同样是暂停，报告里要如实标出
rep.idleFrames = 0; rep.idleWorst = 0; idleAt = performance.now();
setTimeout(idleDone, 250);
return;
}
rep.idleMs = performance.now() - idleAt;
loadPhase();
}
setTimeout(idleDone, HEAT_IDLE_MS);
});
}
function stopHeat() { if (_heatRunning) { _heatStop = true; return true; } return false; }
var batSubEl = null, batSubDefault = '', heatSubEl = null, heatSubDefault = '';
function updateBatSub() {
if (!batSubEl) return;
var t = '';
if (_batRun) t = '自测进行中：剩 ' + leftTxt(_batRun) + '（切去忙别的也算，时间到自动出报告）';
else {
var last = lsGet(BAT_LAST_KEY, null);
if (last && last.t) t = '上次：' + last.verdict + (last.rateTxt ? '（' + last.rateTxt + '）' : '') + ' · ' + dtTxt(last.t) + (last.pending ? ' · 有未读报告' : '');
}
batSubEl.textContent = t || batSubDefault;
}
function updateHeatSub() {
if (!heatSubEl) return;
var last = lsGet(HEAT_LAST_KEY, null);
heatSubEl.textContent = (last && last.t) ? ('上次：' + last.verdict + ' · ' + dtTxt(last.t) + (last.pending ? ' · 有未读报告' : '')) : heatSubDefault;
}
function askBattery() {
if (!window.openModal || _batStarting) return;
if (_batRun) {
var ctlR = window.openModal('电量消耗自测进行中', '', function () { endBatRun(); }, {
noInput: true,
staticText: '正在测（剩 ' + leftTxt(_batRun) + '）：前台/后台/页面未运行分开计时，充电段自动剔除。\n点「结束并出报告」＝立即结算已测到的部分（剩余时长放弃）；点「取消」＝继续测，什么都不发生。'
});
try { if (ctlR && ctlR.okText) ctlR.okText('结束并出报告'); } catch (e) {}
return;
}
var ctl = window.openModal('电量消耗自测', '', function (v) {
var ms = BAT_DURS[String(v)] || BAT_DURS['60'];
startBattery(ms, function (p) { bar('电量自测中…剩 ' + mins(p.left * 1000) + '（前台 ' + p.fgMin + ' 分 / 后台 ' + p.bgMin + ' 分）', 0); updateBatSub(); })
.then(function (rep) { hideBar(); if (rep) deliver('battery', rep); });
}, {
noInput: true,
warn: true, staticEmph: true,
pills: BAT_PILLS,
pill: '60',
staticText: '**⚠ 15 / 30 分钟只能看趋势**——电量计只有 1% 一格，窗口太短数字粗得没意义；抓耗电异常请用 **1 小时档（已设为默认）**，最准是夜里放着跑**过夜档**。\n\n测法：确认后开始分段计时——前台用 / 切出去放着 / 页面被系统关掉，分开算 %/小时，充电段自动剔除；期间可以正常用手机、也可以去忙别的，时间到自动出报告（中途刷新、被系统杀进程重开都会续测）。想提前收工就再点一次本行 →「结束并出报告」，已测到的部分当场结算。\n建议拔掉充电器：充电中电量不降反升，测不出耗电。\n电量接口只有部分浏览器提供（安卓 Chrome/Edge 系有；iPhone 上任何浏览器都没有，属系统限制——那时本行会如实告知并给替代路径）。'
});
try { if (ctl && ctl.okText) ctl.okText('开始测'); } catch (e) {}
}
function runHeatUI() {
if (!window.openModal) return;
if (_heatRunning) {
var ctlR = window.openModal('发烫自测进行中', '', function () { stopHeat(); }, {
noInput: true,
staticText: '正在跑固定负载' + (_heatProg ? '（剩约 ' + durTxt(_heatProg.left * 1000) + '）' : '') + '：负载切成小片连跑，界面不会卡死、但会明显变慢。\n点「提前结束并出报告」＝立刻结算已测到的部分；点「取消」＝继续跑（手机请放在一边、别操作屏幕）。\n（负载跑满整档才看得出「越跑越慢」；提前结束只能看已测那段，报告里会标明。）'
});
try { if (ctlR && ctlR.okText) ctlR.okText('提前结束并出报告'); } catch (e) {}
return;
}
var ctl = window.openModal('发烫自测', '', function (v) {
var ms = HEAT_DURS[String(v)] || HEAT_DURS['180'];
runHeat(function (p) { bar('发烫自测中…剩 ' + p.left + ' 秒（' + (p.phase === 'load' ? '固定负载' : '静置对照') + '，请别操作屏幕）', 0); }, ms)
.then(function (rep) { hideBar(); if (rep) deliver('heat', rep); });
}, {
noInput: true,
warn: true, staticEmph: true,
pills: HEAT_PILLS,
pill: '180',
staticText: '**⚠ 10 秒档只能答「此刻有没有被限速」**——手机从冷到热要 1 分钟以上，要看「越跑越慢」请用 **3 分钟档（已设为默认）**。\n\n做法：先静置 3 秒量基准帧率，再持续跑固定工作量 N 分钟（切成小片连跑、片间让出主线程：界面不会卡死、可中途【提前结束】出报告，但负载期手机会明显变慢，尽量别操作），最后再静置 3 秒看帧率是否恢复；比对整窗趋势＝手机被系统压慢了多少（这就是「降频」）。\n说明：浏览器读不到手机温度（系统没有这个接口），所以本测的是「发烫的后果」而不是温度本身；测出「明显降频」＝手机很可能已经在烫（或开着省电/低电量模式，两者表现一样），没测出也不代表不烫。\n开始后把手机放手边、不要操作屏幕（点按与切页会干扰测量），顶部浮条倒数，结束自动出报告。'
});
try { if (ctl && ctl.okText) ctl.okText('开始（可中途结束）'); } catch (e) {}
}
function restoreRun() {
var run = lsGet(BAT_RUN_KEY, null);
if (!run || !(run.t0 > 0) || !(run.ms > 0) || !(run.iv > 0)) return;
if (Date.now() >= run.t0 + run.ms) {
var rep = buildBat(run);
lsDel(BAT_RUN_KEY);
var last = lsGet(BAT_LAST_KEY, null) || {};
last.t = rep.t; last.verdict = rep.verdict; last.rateTxt = rep.rateTxt; last.text = rep.text; last.pending = 0;
lsSet(BAT_LAST_KEY, last);
updateBatSub();
deliver('battery', rep);
return;
}
getBm().then(function (bm) {
if (!bm) { lsDel(BAT_RUN_KEY); updateBatSub(); return; }
_batBm = bm;
_freshReload = true; // 带着旧记录重开＝上一个采样到这次之间页面确实没在跑（有证据，归未运行段）
_batRun = run;
startBatLoop(run);
updateBatSub();
bar('电量自测续测中…剩 ' + leftTxt(run) + '（时间到自动出报告）', 8000);
});
}
function boot() {
var rowB = document.getElementById('row-battery-check');
if (rowB) {
batSubEl = rowB.querySelector('.sub');
if (batSubEl) batSubDefault = batSubEl.textContent;
rowB.addEventListener('click', askBattery);
updateBatSub();
}
var rowH = document.getElementById('row-heat-check');
if (rowH) {
heatSubEl = rowH.querySelector('.sub');
if (heatSubEl) heatSubDefault = heatSubEl.textContent;
rowH.addEventListener('click', runHeatUI);
updateHeatSub();
}
try {
document.addEventListener('visibilitychange', function () {
if (_batRun && _batBm) {
try { sampleOnce(_batRun, _batBm); writeRun(_batRun); } catch (e) {}
updateBatSub();
if (_batRun && Date.now() >= _batRun.t0 + _batRun.ms) endBatRun();
}
popPending();
});
} catch (e) {}
whenModalReady(function () { restoreRun(); popPendingAtBoot(); });
}
function whenModalReady(fn) {
if (typeof window.openModal === 'function') return fn();
if (document.readyState === 'loading' || document.readyState === 'interactive') document.addEventListener('DOMContentLoaded', fn, { once: true });
else fn();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
window.mochiEnergyCheck = {
startBattery: startBattery,
startHeat: runHeat,
stopHeat: stopHeat,
heatProg: function () { return _heatProg; },
HEAT_DURS: HEAT_DURS,
batteryRunning: function () { return !!_batRun; },
heatRunning: function () { return _heatRunning; },
restoreRun: restoreRun,
BAT_LAST_KEY: BAT_LAST_KEY,
HEAT_LAST_KEY: HEAT_LAST_KEY,
BAT_RUN_KEY: BAT_RUN_KEY
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("energy-check.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("energy-check.js"); try { console.error("[JS] energy-check.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[energy-check.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/flash-check.js ===== */
(function () { try {
(function () {
'use strict';
if (window.mochiFlashCheck) return;
var LAST_KEY = 'xy-home-v2:flash-check-last';
var VAR_NS = /^(--msg-|--chat-|--typing-|--send-|--cs-)/;
var GAP_MS = 400;      // 一次点击往后收 400ms 的写入事件（同一记点击的同步写入与随后微任务里的计数）
var TAIL_MS = 700;     // 一次点击往后收 700ms 的帧（点击后的重排/重合成都落在这段）
var MAX_OPS = 8;
var JANK_MS = 50;      // 手机 60fps 下 >50ms 视为肉眼可见的跳帧
var WIN_DURS = { '0': 0, '60': 60000, '180': 180000, '300': 300000 };
var WIN_ACT_MS = 400;       // 「无操作翻动」判据：翻动时刻距最近一次用户事件 ≥400ms
var WIN_CLUSTER_MS = 1500;  // 同一记闪的连续几次翻动聚成一条（否则一条闪会刷成一屏）
var WIN_PILLS = [{ label: '点 4 下（精确对照）', value: '0' }, { label: '1 分钟', value: '60' }, { label: '3 分钟', value: '180' }, { label: '5 分钟', value: '300' }];
var _on = false;
var _clicks = [], _ev = [], _flips = [], _frames = [];
var _styleHooks = [], _obs = [], _origRemove = null, _chip = null, _onClick = null;
var _seen = 0, _seenIn = 0;   // #966：屏幕点击总数 / 其中落在抽屉内的次数（报障时区分「没点」与「点错地方」）
var _winMs = 0, _winT0 = 0, _winTimer = null, _acts = [], _actHandler = null, _actEvs = [];
var _jankTotal = 0, _worst = [];
var _winSnap = null, _visReset = false, _visHandler = null;
function now() { try { return performance.now(); } catch (e) { return Date.now(); } }
function appVer() {
try { var el = document.getElementById('about-ver-val'); var t = el && String(el.textContent || '').trim(); if (t && t.indexOf('__') < 0) return t; } catch (e) {}
try { return String(window.APP_VERSION || '未知'); } catch (e2) { return '未知'; }
}
function mark(kind, name) { if (_on) _ev.push({ t: now(), k: kind, n: name || '' }); }
function flip(where) { if (_on) { var ft = now(); _flips.push({ t: ft, w: where, idle: msSinceAct(ft) >= WIN_ACT_MS }); } }
var _other = 0;
function getVal(s, n) { try { return s.getPropertyValue(n); } catch (e) { return ''; } }
function hookStyle(el, tag) {
if (!el || !el.style) return;
var s = el.style, _set = s.setProperty, _del = s.removeProperty;
s.setProperty = function (n, v) {
if (_on) {
try {
var name = String(n);
if (VAR_NS.test(name)) {
if (getVal(s, name) === String(v)) mark('n');       // 同值白写
else mark('w', tag + ':' + name);                    // 必要写入
}
} catch (e) {}
}
return _set.apply(s, arguments);
};
s.removeProperty = function (n) {
if (_on) {
try { if (VAR_NS.test(String(n)) && getVal(s, String(n)) === '') mark('dn'); } catch (e) {}
}
return _del.apply(s, arguments);
};
_styleHooks.push({ s: s, set: _set, del: _del });
}
function arm() {
var root = document.documentElement;
hookStyle(root, 'root');
var hosts = [];
for (var h = 0; h < HOSTS.length; h++) {
var el = document.getElementById(HOSTS[h]);
if (el) { hookStyle(el, HOSTS[h]); hosts.push(el); }
}
var mo = new MutationObserver(function (ms) {
for (var i = 0; i < ms.length; i++) {
var m = ms[i];
if (m.type !== 'attributes' || m.attributeName !== 'style') continue;
flip(m.target === root ? 'root' : String(m.target.id || 'chat'));
}
});
mo.observe(root, { attributes: true, attributeFilter: ['style'] });
for (var j = 0; j < hosts.length; j++) mo.observe(hosts[j], { attributes: true, attributeFilter: ['style'] });
_obs.push(mo);
var mo2 = new MutationObserver(function (ms) {
for (var i = 0; i < ms.length; i++) {
var bump = function (list) {
for (var k = 0; k < list.length; k++) {
var nd = list[k];
if (nd.nodeName === 'STYLE' && String(nd.id || '').indexOf('cs-') === 0) mark('ss');
}
};
bump(ms[i].addedNodes); bump(ms[i].removedNodes);
}
});
mo2.observe(document.head, { childList: true });
_obs.push(mo2);
_origRemove = DOMTokenList.prototype.remove;
DOMTokenList.prototype.remove = function () {
if (_on) {
for (var i = 0; i < arguments.length; i++) {
var c = String(arguments[i]);
if (c.indexOf('cs-') === 0 && !this.contains(c)) mark('cn');
}
}
return _origRemove.apply(this, arguments);
};
_onClick = function (e) {
if (!_on) return;
var t = now();
var hit = drawerHit(e.target);
_seen++;
if (hit) _seenIn++;
if (_clicks.length >= MAX_OPS * 6) _clicks.shift();
_clicks.push({ t: t, in: hit });
};
document.addEventListener('click', _onClick, true);
_actEvs = ['click', 'pointerdown', 'touchstart', 'keydown', 'input', 'scroll', 'pointermove', 'touchmove', 'wheel'];
_actHandler = function () { if (_on) { _acts.push(now()); if (_acts.length > 400) _acts.splice(0, 200); } };
for (var av = 0; av < _actEvs.length; av++) { try { document.addEventListener(_actEvs[av], _actHandler, { capture: true, passive: true }); } catch (e) {} }
_visHandler = function () { _visReset = true; };
try { document.addEventListener('visibilitychange', _visHandler, true); } catch (e) {}
(function frames() {
var last = now();
requestAnimationFrame(function tick() {
if (!_on) return;
var t = now();
if (_visReset) { _visReset = false; last = t; requestAnimationFrame(tick); return; }
var gap = t - last;
_frames.push({ t: t, gap: gap });
if (gap > JANK_MS) {
_jankTotal++;
if (_winMs) {
_worst.push({ off: Math.round((t - _winT0) / 1000), pg: pageName(), ms: Math.round(gap) });
_worst.sort(function (x, y) { return y.ms - x.ms; });
if (_worst.length > 3) _worst.length = 3;
}
}
last = t;
if (_frames.length > 6000) _frames.splice(0, 3000);
requestAnimationFrame(tick);
});
})();
}
var DRAWERS = ['chat-beauty-drawer', 'gc-beauty-drawer'];
var HOSTS = ['page-chat', 'page-group-chat'];
var DRAWER_NAME = { 'chat-beauty-drawer': '单聊', 'gc-beauty-drawer': '群聊' };
function drawerHit(el) {
if (!el) return '';
for (var i = 0; i < DRAWERS.length; i++) {
var d = document.getElementById(DRAWERS[i]);
if (!d) continue;
try { if (d.contains(el)) return DRAWERS[i]; } catch (e) {}
}
return '';
}
function pageName() {
try {
var p = document.querySelector('.page:not([hidden])');
if (!p) return '桌面';
var id = String(p.id || '').replace(/^page-/, '');
return id || '桌面';
} catch (e) { return '?'; }
}
function msSinceAct(t) {
for (var i = _acts.length - 1; i >= 0; i--) { if (_acts[i] <= t) return t - _acts[i]; }
return Infinity;
}
function clusterFlips(list) {
var out = [];
for (var i = 0; i < list.length; i++) {
var f = list[i];
var pg = f.w === 'root' ? '全局(:root)' : (f.w === 'page-group-chat' ? '群聊页' : '聊天页');
var last = out[out.length - 1];
if (last && f.t - last.t <= WIN_CLUSTER_MS) { last.n++; last.t = f.t; }
else out.push({ t: f.t, n: 1, pg: pg });
}
return out;
}
function winStats() {
if (_winSnap) return _winSnap;
return winCompute();
}
function winCompute() {
if (!_winMs) return null;
var t0 = _winT0, t1 = t0 + _winMs, i;
var flips = 0, fr = 0, fc = 0, fg = 0, waste = 0;
for (i = 0; i < _flips.length; i++) {          // _flips/_ev 都是按时刻递增压入的
var f = _flips[i]; if (f.t < t0) continue; if (f.t > t1) break;
flips++; if (f.w === 'root') fr++; else if (f.w === 'page-group-chat') fg++; else fc++;
}
for (i = 0; i < _ev.length; i++) {
var e = _ev[i]; if (e.t < t0) continue; if (e.t > t1) break;
if (e.k === 'n' || e.k === 'dn' || e.k === 'cn' || e.k === 'ss') waste++;
}
var idle = [];
for (i = 0; i < _flips.length; i++) {
var fl = _flips[i]; if (fl.t < t0) continue; if (fl.t > t1) break;
if (fl.idle) idle.push(fl);
}
var cl = clusterFlips(idle);
return { ms: _winMs, flips: flips, flipRoot: fr, flipChat: fc, flipGc: fg, waste: waste, jank: _jankTotal,
idle: idle.length, clusters: cl.slice(0, 3), worst: _worst.slice() };
}
function fmtLeft(sec) {
var m = Math.floor(sec / 60), s = sec % 60;
return m > 0 ? (m + ':' + (s < 10 ? '0' : '') + s) : (s + ' 秒');
}
function winTick() {
_winTimer = null;
if (!_on || !_winMs) return;
var left = Math.max(0, Math.ceil((_winT0 + _winMs - now()) / 1000));
if (left <= 0) { chipSay('时间到，正在出报告…'); finishWin(); return; }
var w = winStats();
chipSay('边用边测中…剩 ' + fmtLeft(left) + '｜翻动 ' + (w ? w.flips : 0) + ' · 白写 ' + (w ? w.waste : 0) + ' · 掉帧 ' + (w ? w.jank : 0));
_winTimer = setTimeout(winTick, 1000);
}
function finishWin() {
if (_winTimer) { clearTimeout(_winTimer); _winTimer = null; }
showReport();
stop();
}
function collect() {
var list = [];
for (var i = 0; i < _clicks.length && list.length < MAX_OPS; i++) { if (_clicks[i].in) list.push({ t: _clicks[i].t, d: _clicks[i].in, o: newOp(_clicks[i].t) }); }
var owner = function (t) {
var best = -1;
for (var i = 0; i < list.length; i++) { if (t >= list[i].t - 2 && t - list[i].t <= GAP_MS) best = i; }
return best;
};
var other = 0;
for (var e = 0; e < _ev.length; e++) {
var k = owner(_ev[e].t); if (k < 0) { other++; continue; }
var o = list[k].o, kind = _ev[e].k;
if (kind === 'w') { o.writes++; if (_ev[e].n) o.names[_ev[e].n] = 1; }
else if (kind === 'n') o.noop++;
else if (kind === 'dn') o.delNoop++;
else if (kind === 'cn') o.clsNoop++;
else if (kind === 'ss') o.swap++;
}
for (var f = 0; f < _flips.length; f++) {
var kk = owner(_flips[f].t); if (kk < 0) { other++; continue; }
var w = _flips[f].w;
if (w === 'root') list[kk].o.flipRoot++;
else if (w === 'page-group-chat') list[kk].o.flipGc++;
else list[kk].o.flipChat++;
}
_other = other;
for (var j = 0; j < list.length; j++) {
var t0 = list[j].t, t1 = t0 + TAIL_MS;
if (j + 1 < list.length && list[j + 1].t < t1) t1 = list[j + 1].t;
var o = list[j].o, gaps = [], sorted = [], jank = 0;
for (var m = 0; m < _frames.length; m++) { if (_frames[m].t >= t0 && _frames[m].t <= t1) gaps.push(_frames[m].gap); }
sorted = gaps.slice().sort(function (a, b) { return a - b; });
o.frames = gaps.length;
o.maxGap = sorted.length ? Math.round(sorted[sorted.length - 1]) : 0;
for (var g = 0; g < gaps.length; g++) { if (gaps[g] > JANK_MS) jank++; }
o.jank = jank;
}
var ops = [];
for (var q = 0; q < list.length; q++) { var od = done(list[q].o); od.drawer = DRAWER_NAME[list[q].d] || ''; ops.push(od); }
return ops;
}
function newOp(t) {
return { t0: t, writes: 0, noop: 0, delNoop: 0, clsNoop: 0, swap: 0, flipRoot: 0, flipChat: 0, flipGc: 0, frames: 0, maxGap: 0, jank: 0, names: {} };
}
function done(o) { o.changed = Object.keys(o.names).join(' '); delete o.names; return o; }
function chip() {
if (_chip) return _chip;
var d = document.createElement('div');
d.id = 'fc-chip';
d.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);top:calc(6px + env(safe-area-inset-top,0px));z-index:88;display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:20px;background:rgba(17,17,17,.86);color:#fff;font-size:12px;line-height:1.4;box-shadow:0 4px 14px rgba(0,0,0,.28)';
var txt = document.createElement('span');
txt.id = 'fc-chip-txt';
txt.textContent = '去点 4 下：宽松 → 再点宽松 → 紧凑 → 标准';
var b1 = document.createElement('button');
b1.id = 'fc-chip-view';
b1.type = 'button';
b1.textContent = '看结果';
b1.style.cssText = 'border:0;border-radius:12px;padding:4px 10px;background:#ffd43b;color:#111;font-size:12px;flex:none';
var b2 = document.createElement('button');
b2.id = 'fc-chip-stop';
b2.type = 'button';
b2.textContent = '结束';
b2.style.cssText = 'border:1px solid rgba(255,255,255,.5);border-radius:12px;padding:4px 10px;background:transparent;color:#fff;font-size:12px;flex:none';
b1.addEventListener('click', function () { showReport(); });
b2.addEventListener('click', function () { if (_winMs) finishWin(); else stop(); });
d.appendChild(txt); d.appendChild(b1); d.appendChild(b2);
document.body.appendChild(d);
_chip = d;
return d;
}
function chipSay(s) {
if (!_chip) return;
var t = _chip.querySelector('#fc-chip-txt');
if (t) t.textContent = s;
}
function wasteOf(o) { return o.noop + o.delNoop + o.clsNoop + (o.writes ? 0 : o.swap); }
function opLine(o, i) {
return '操作 ' + (i + 1) + (o.drawer ? '（' + o.drawer + '抽屉）' : '') + '｜' + (o.writes ? '值真变了（必要写 ' + o.writes + ' 条' + (o.changed ? '：' + o.changed : '') + '）' : '值没变（重复点同一档／切回刚点过的档）')
+ '\n  全站样式翻动 ' + (o.flipRoot + o.flipChat + o.flipGc) + ' 次（:root ' + o.flipRoot + '／聊天页 ' + o.flipChat + '／群聊页 ' + o.flipGc + '）｜白写 ' + wasteOf(o) + ' 条（同值重写 ' + o.noop + '／空删变量 ' + o.delNoop + '／空摘 cs-* 类 ' + o.clsNoop + '／样式表拆建 ' + o.swap + '）'
+ '\n  帧 ' + o.frames + ' 个｜最慢帧 ' + o.maxGap + 'ms｜>' + JANK_MS + 'ms 掉帧 ' + o.jank + ' 帧';
}
function buildReport() {
var ops = collect();
var win = winStats();
var lines = ['闪屏自测' + (win ? '（长窗口 ' + Math.round(win.ms / 1000) + ' 秒）' : '（聊天美化·边看边调）') + ' · ' + appVer(), '设备：' + String(navigator.userAgent || '').slice(0, 100), ''];
if (!ops.length && !win) {
if (!_seen) lines.push('没有采到任何屏幕点击：请点【开始】后回到 聊天设置/群聊设置 → 美化 → 边看边调 点档位（第 2 下重复点同一个档）。');
else if (!_seenIn) lines.push('没有采到「抽屉里」的点击：这段时间共采到 ' + _seen + ' 次屏幕点击，但都不在 边看边调 的底部抽屉里。请确认点的是「聊天设置/群聊设置 → 美化 → 边看边调」打开的那条底部抽屉里的档位按钮（抽屉里可点的档位＝宽松/标准/紧凑这类胶囊）。');
else lines.push('没有采到抽屉里的点击：请点【开始】后到 聊天设置/群聊设置 → 美化 → 边看边调 点档位（第 2 下重复点同一个档）。');
}
if (!win) for (var i = 0; i < ops.length; i++) lines.push(opLine(ops[i], i));
var noopOps = ops.filter(function (o) { return !o.writes; });
var wasteAll = 0, jankAll = 0, worst = 0, flipAll = 0;
for (var k = 0; k < noopOps.length; k++) {
wasteAll += wasteOf(noopOps[k]);
flipAll += noopOps[k].flipRoot + noopOps[k].flipChat + noopOps[k].flipGc;
jankAll += noopOps[k].jank;
if (noopOps[k].maxGap > worst) worst = noopOps[k].maxGap;
}
lines.push('');
if (ops.length && !win) {
lines.push('');
if (!noopOps.length) lines.push('结论：没采到「值没变」的那一下——照提示把同一个档点两次（第 2 下就是），再点【看结果】。');
else if (flipAll === 0 && wasteAll === 0 && jankAll === 0) lines.push('结论：值没变时全站样式翻动 0 次、白写 0 条、不掉帧（最慢帧 ' + worst + 'ms）＝未见闪屏来源（#938 修复在跑）。');
else if (flipAll === 0 && wasteAll === 0) lines.push('结论：值没变时样式一字没写（翻动 0／白写 0），但那一下掉了 ' + jankAll + ' 帧（最慢帧 ' + worst + 'ms）＝闪的来源不在这里，多见于图片解码、字卡库体积或后台保活；把这份报告发回来。');
else lines.push('结论：值没变仍然惊动了全站样式（真翻动 ' + flipAll + ' 次、白写 ' + wasteAll + ' 条，那一下掉帧 ' + jankAll + ' 帧、最慢帧 ' + worst + 'ms）＝#938 那型根因仍在。请先确认已更新到最新版（设置 → 关于 看版本与部署时间，顶部有「检测到新版本」就点它）；仍复现就把这份报告发回来。');
}
if (_other && !win) lines.push('附：另测到 ' + _other + ' 次与本抽屉无关的全站样式改写（不计入上面结论，仅供参考）。');
if (win) {
lines.push('');
lines.push('—— 长窗口观测（' + Math.round(win.ms / 1000) + ' 秒）——');
lines.push('· 全站样式翻动 ' + win.flips + ' 次（:root ' + win.flipRoot + '／聊天页 ' + win.flipChat + '／群聊页 ' + win.flipGc + '）｜白写 ' + win.waste + ' 条（同值重写／空删变量／空摘 cs-* 类／样式表拆建）｜掉帧 ' + win.jank + ' 帧（>' + JANK_MS + 'ms）');
if (win.idle) {
lines.push('· 无操作翻动 ' + win.idle + ' 次：那一下的前 ' + (WIN_ACT_MS / 1000) + ' 秒里没有任何点击/按键/输入/滚动＝最可疑的「自己闪」（也可能是某个模块的定时刷新，按下面对照）：');
for (var ci = 0; ci < win.clusters.length; ci++) lines.push('   ' + (ci + 1) + '. 第 ' + Math.round((win.clusters[ci].t - _winT0) / 1000) + ' 秒 · ' + win.clusters[ci].pg + ' · 连着翻动 ' + win.clusters[ci].n + ' 次');
} else {
lines.push('· 无操作翻动 0 次：窗口内每一次全站样式改写都发生在你操作之后的 ' + (WIN_ACT_MS / 1000) + ' 秒内＝没有「自己闪」的证据（注：新消息自动跟底这类「本网页自己触发的滚动」也会记成有操作，所以「0 次」不等于绝对没有自闪）');
}
if (win.worst.length) lines.push('· 最慢的帧：' + win.worst.map(function (x) { return '第 ' + x.off + ' 秒 ' + x.pg + ' ' + x.ms + 'ms'; }).join('｜'));
var wc = '';
if (win.idle) wc = '抓到 ' + win.idle + ' 次「无操作翻动」（时刻见上）＝可能仍在闪；请把当时在做什么（打字／切页／上滑／什么都没动）和机型一起发回来。';
else if (win.flips === 0) wc = '窗口内连一次全站样式改写都没有（连你操作后的必要写入也没有）——要么这段时间没触发会改样式的功能（换个页面、聊几句再测一轮），要么探针没生效（先确认已更新到最新版）。';
else wc = '样式改写全部发生在你操作之后 ' + (WIN_ACT_MS / 1000) + ' 秒内＝这段时间没有可归因的闪源（未见闪屏来源）。';
lines.push('结论（长窗口）：' + wc);
lines.push('');
lines.push('用法：时间越长越撞得上「用一会儿才闪」的现场——1 分钟能看出有没有，抓偶发请用 3 / 5 分钟档，期间正常聊天、打字、切页、开抽屉即可。');
}
return { text: lines.join('\n'), ops: ops, noopOps: noopOps.length, wasteAll: wasteAll, flipAll: flipAll, jankAll: jankAll, worstGap: worst, win: win };
}
function showReport() {
var rep = buildReport();
chipSay(rep.win
? ('长窗口 ' + Math.round(rep.win.ms / 1000) + ' 秒：翻动 ' + rep.win.flips + '／白写 ' + rep.win.waste + '／掉帧 ' + rep.win.jank + (rep.win.idle ? '（无操作翻动 ' + rep.win.idle + ' 次）' : '（无操作翻动 0 次）'))
: ('已记录 ' + rep.ops.length + ' 次点击 · 值没变那一下：翻动 ' + rep.flipAll + '／白写 ' + rep.wasteAll + '／掉帧 ' + rep.jankAll));
if (!window.openModal) return rep;
try { localStorage.setItem(LAST_KEY, JSON.stringify({ ts: Date.now(), ver: appVer(), text: rep.text, wasteAll: rep.wasteAll, flipAll: rep.flipAll, jankAll: rep.jankAll })); } catch (e) {}
var ctl = window.openModal('闪屏自测结果', rep.text, function () {}, {
noInput: true, textarea: true, textareaRows: 16, big: true,
staticText: '只在本机采样、不上传；可【复制】留档。看「值没变」那一下的【全站样式翻动／白写】＝0 才算修好。',
copyBtn: {
label: '复制',
fn: function (c) {
var txt = c && c.text ? c.text() : rep.text;
var hint = function (s) { if (c && c.hint) c.hint(s); };
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(txt).then(function () { hint('已复制到剪贴板'); }, function () { hint('复制失败，请长按文本手动选中复制'); });
} else hint('当前内核不支持一键复制，请长按文本手动复制');
}
}
});
if (ctl && ctl.okText) ctl.okText('知道了');
return rep;
}
function stop() {
if (!_on) return false;
_on = false;
if (_onClick) { try { document.removeEventListener('click', _onClick, true); } catch (e) {} _onClick = null; }
for (var i = 0; i < _obs.length; i++) { try { _obs[i].disconnect(); } catch (e) {} }
_obs.length = 0;
for (var j = 0; j < _styleHooks.length; j++) {
var h = _styleHooks[j];
try { h.s.setProperty = h.set; h.s.removeProperty = h.del; } catch (e) {}
}
_styleHooks.length = 0;
if (_origRemove) { try { DOMTokenList.prototype.remove = _origRemove; } catch (e) {} _origRemove = null; }
if (_winMs && !_winSnap) { try { _winSnap = winCompute(); } catch (e) {} }
if (_winTimer) { clearTimeout(_winTimer); _winTimer = null; }
if (_visHandler) { try { document.removeEventListener('visibilitychange', _visHandler, true); } catch (e) {} _visHandler = null; }
if (_actHandler) {
for (var ak = 0; ak < _actEvs.length; ak++) { try { document.removeEventListener(_actEvs[ak], _actHandler, true); } catch (e) {} }
_actHandler = null;
}
if (_chip && _chip.parentNode) _chip.parentNode.removeChild(_chip);
_chip = null;
_clicks.length = 0; _ev.length = 0; _flips.length = 0; _frames.length = 0;
return true;
}
function start(winMs) {
if (_on || !window.openModal) return false;
_on = true; _other = 0; _seen = 0; _seenIn = 0;
_clicks = []; _ev = []; _flips = []; _frames = [];
_winMs = 0; _winT0 = 0; _acts = []; _jankTotal = 0; _worst = []; _winSnap = null; _visReset = false;
if (_winTimer) { clearTimeout(_winTimer); _winTimer = null; }
arm();
chip();
var ms = Number(winMs) || 0;
if (ms > 0) {
_winMs = Math.max(1000, Math.min(600000, ms));
_winT0 = now();
chipSay('边用边测中…剩 ' + fmtLeft(Math.round(_winMs / 1000)) + '｜正常使用本站即可');
_winTimer = setTimeout(winTick, 1000);
}
return true;
}
function ask() {
if (_on) { showReport(); return; }
var ctl = window.openModal('闪屏自测（全站闪屏 / 聊天美化）', '', function (v) {
start(WIN_DURS[String(v)] || 0);
}, {
noInput: true,
warn: true, staticEmph: true,
pills: WIN_PILLS,
pill: '60',
staticText: '**⚠ 只点 4 下只能量到那 4 下的 0.7 秒**——打字闪、切页闪、用一会儿才闪的现场它不在场；要抓这类请用 **1 分钟档（已设为默认）**：点【开始】后照常使用本站，到点自动出报告。\n\n【1 / 3 / 5 分钟】＝边用边测：正常聊天、打字、切页、开抽屉都行，报告会数「全站样式翻动几次／白写几条／掉帧几帧」，并单独挑出「没有任何操作却自己翻动」的时刻（最可疑的闪源，带第几秒与所在页）。\n【点 4 下】＝精确对照：去 聊天设置（或 群聊设置）→ 美化 → 边看边调，按屏幕顶部提示点 4 下（①气泡框大小选 宽松 ②再点一次 宽松＝值没变那一下 ③紧凑 ④标准），点完点浮条【看结果】。\n\n机制：只读采样——数每次改写让整篇文档的样式重解析了几次、其中几次是「值没变的白写」，并用 rAF 量真实帧间隔。不改你的任何设置、不写业务数据，点【结束】即摘掉全部探针。'
});
if (ctl && ctl.okText) ctl.okText('开始');
}
function boot() {
var row = document.getElementById('row-flash-check');
if (row && !row.__fc) {
row.__fc = 1;
row.addEventListener('click', ask);
}
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
window.mochiFlashCheck = {
start: start,
stop: stop,
report: buildReport,
showReport: showReport,
running: function () { return _on; },
ops: function () { return collect(); },
winStats: winStats,
WIN_DURS: WIN_DURS,
LAST_KEY: LAST_KEY,
VAR_NS: VAR_NS
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("flash-check.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("flash-check.js"); try { console.error("[JS] flash-check.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[flash-check.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/img-compress.js ===== */
(function () { try {
(function () {
const G = 'xy-home-v2:';
const MEDIA_PREFIX = G + 'media:';
const TOKEN_RE = /^@@m:([0-9a-f]{32})$/;
const KIND = {
'cc-img': { maxSide: 720,  format: 'image/jpeg', quality: 0.85, thr: 100 * 1024 }, // 字卡·图片分类
'cc-stk': { maxSide: 480,  format: 'image/png',  quality: 0.85, thr: 100 * 1024 }, // 字卡·表情包分类
wall:     { maxSide: 2880, format: 'image/jpeg', quality: 0.85, thr: 400 * 1024 }, // 手机壁纸/页面背景/聊天壁纸
card:     { maxSide: 1000, format: 'image/jpeg', quality: 0.85, thr: 150 * 1024 }, // 卡片背景
desk:     { maxSide: 1280, format: 'image/jpeg', quality: 0.85, thr: 200 * 1024 }, // 桌面图片组件
avatar:   { maxSide: 256,  format: 'image/jpeg', quality: 0.85, thr: 80 * 1024 },  // 头像/头像库
media:    { maxSide: 720,  format: 'image/jpeg', quality: 0.85, thr: 100 * 1024 }
};
const BEAUTY_RE = /(?:^|:)(?:phone-bg|phone-bg-item-(?!thb-)[A-Za-z0-9_-]+|page-bg-[0-9]+|card-bg-(?!mask-)[A-Za-z0-9_-]+|desk-image-src-[A-Za-z0-9_-]+|cs-bg|cs-bg-item-(?!thb-)[A-Za-z0-9_-]+|cs-avatar-(?:partner|user)|avatar-(?:partner|user))$/;
function kindOf(key) {
const k = String(key);
if (k.indexOf('avatar') >= 0) return 'avatar';
if (k.indexOf('desk-image-src') >= 0) return 'desk';
if (k.indexOf('card-bg') >= 0) return 'card';
if (k.indexOf('phone-bg') >= 0 || k.indexOf('page-bg') >= 0 || k.indexOf('cs-bg') >= 0) return 'wall';
return null;
}
function tokenHash(s) { const m = TOKEN_RE.exec(typeof s === 'string' ? s : ''); return m ? m[1] : null; }
function desktopIds(keys) {
const seen = {}, out = [];
const add = function (cid) { const c = String(cid || ''); if (!c || seen[c]) return; seen[c] = 1; out.push(c); };
try { (window.getContacts ? window.getContacts() : []).forEach(function (c) { if (c && c.id) add(c.id); }); } catch (e) {}
(keys || []).forEach(function (k) {
const m = /^xy-home-v2:([^:]+):(?:cc-groups|avatar-lib|avatar-me-lib)$/.exec(String(k));
if (m) add(m[1]);
});
return out;
}
function nameMap() {
const nm = {};
try { (window.getContacts ? window.getContacts() : []).forEach(function (c) { if (c && c.id) nm[String(c.id)] = c.name || String(c.id); }); } catch (e) {}
return nm;
}
function ccLibs(ids, nm) {
const out = [{ prefix: G, key: 'cc-groups-public', label: '公用字卡库' }];
ids.forEach(function (cid) {
out.push({ prefix: G + cid + ':', key: 'cc-groups', label: (nm[cid] || cid) + ' · 专属' });
});
out.push({ prefix: G, key: 'cc-groups', label: '旧版顶层字卡库（残留）' });
return out;
}
function avatarLibs(ids, nm) {
const out = [];
ids.forEach(function (cid) {
const label = nm[cid] || cid;
out.push({ prefix: G + cid + ':', key: 'avatar-lib', label: label + ' · 头像库' });
out.push({ prefix: G + cid + ':', key: 'avatar-me-lib', label: label + ' · 我的头像库' });
});
out.push({ prefix: G, key: 'avatar-lib', label: '旧版顶层头像库（残留）' });
out.push({ prefix: G, key: 'avatar-me-lib', label: '旧版顶层我的头像库（残留）' });
return out;
}
function parseCc(raw) {
try {
const s = typeof raw === 'string' ? raw : JSON.stringify(raw);
const g = JSON.parse(s || 'null');
if (g && typeof g === 'object' && g.text) return g;
} catch (e) {}
return null;
}
function parseList(raw) {
try {
const a = JSON.parse(typeof raw === 'string' ? raw : JSON.stringify(raw) || 'null');
return Array.isArray(a) ? a : null;
} catch (e) { return null; }
}
function compressible(dataUrl, kind) {
if (typeof dataUrl !== 'string') return false;
if (dataUrl.indexOf('@@m:') === 0) return false;        // 令牌本身不是图；真身由池条目路径单独处理
if (dataUrl.indexOf('data:image/') !== 0) return false; // 只处理本地 base64 图（远程链接/语音不碰）
if (/^data:image\/gif/i.test(dataUrl)) return false;    // 动图重压会丢动画
if (/^data:image\/svg/i.test(dataUrl)) return false;    // SVG 占位/图标走位图重压会失真（且可能变大）
if (dataUrl.length > 8 * 1024 * 1024) return false;     // 超大全站不解码（iOS 解码崩溃红线）
const kd = KIND[kind];
if (!kd) return false;
return dataUrl.length > kd.thr;
}
const CC_CATS = [['image', 'cc-img'], ['sticker', 'cc-stk']];
function walkCcLib(g, onCard) {
CC_CATS.forEach(function (p) {
const arr = g[p[0]];
if (!Array.isArray(arr)) return;
arr.forEach(function (tu) {
if (!Array.isArray(tu) || !Array.isArray(tu[1])) return;
tu[1].forEach(function (card, idx) { onCard(card, p[1], tu[1], idx); });
});
});
}
function ccTargets(g, keySet) {
const inline = [];
const hashes = {};
walkCcLib(g, function (card, kind, arr, idx) {
if (typeof card !== 'string') return;
const h = tokenHash(card);
if (h) { if (keySet[MEDIA_PREFIX + h]) hashes[h] = true; return; }
if (compressible(card, kind)) inline.push({ card: card, kind: kind, arr: arr, idx: idx });
});
return { inline: inline, hashes: hashes };
}
let __webpOk = null;
function webpSupported() {
if (__webpOk !== null) return __webpOk;
try {
const c = document.createElement('canvas');
c.width = 1; c.height = 1;
__webpOk = c.toDataURL('image/webp', 0.8).indexOf('data:image/webp') === 0;
} catch (e) { __webpOk = false; }
return __webpOk;
}
function compressOne(dataUrl, kind) {
return new Promise(function (resolve) {
const kd = KIND[kind];
if (!compressible(dataUrl, kind)) { resolve({ data: null, skip: 'not' }); return; }
const img = new Image();
img.onload = function () {
try {
if (img.width * img.height > 26000000) { resolve({ data: null, skip: 'pixels' }); return; }
const scale = Math.min(1, kd.maxSide / Math.max(img.width, img.height));
const w = Math.max(1, Math.round(img.width * scale));
const h = Math.max(1, Math.round(img.height * scale));
const keepPng = kind === 'cc-stk' || (/^data:image\/png/i.test(dataUrl) && kd.format === 'image/jpeg');
let format = keepPng ? 'image/png' : kd.format;
if (format === 'image/jpeg' && webpSupported()) format = 'image/webp';
const c = document.createElement('canvas');
c.width = w; c.height = h;
const ctx = c.getContext('2d');
if (format === 'image/jpeg' || format === 'image/webp') { ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h); }
ctx.drawImage(img, 0, 0, w, h);
const out = c.toDataURL(format, kd.quality);
resolve(out ? { data: out, skip: 'ok' } : { data: null, skip: 'encode' });
} catch (e) { resolve({ data: null, skip: 'err' }); }
};
img.onerror = function () { resolve({ data: null, skip: 'decode' }); };
img.src = dataUrl;
});
}
function writeBack(prefix, key, val) {
const p = String(prefix).charAt(String(prefix).length - 1) === ':' ? String(prefix).slice(0, -1) : String(prefix);
window.xyStore(p).set(key, val);
}
function emptyScan() { return { ok: false, reason: '', cc: { n: 0, bytes: 0, pool: 0 }, beauty: { n: 0, bytes: 0 }, avatar: { n: 0, bytes: 0 }, desksN: 0, detail: [] }; }
window.mochiImgScan = function () {
return (async function () {
const out = emptyScan();
if (!window.idbListKeys || !window.idbGet) { out.reason = '接口不可用'; return out; }
const keys = await window.idbListKeys();
if (!keys) { out.reason = '键清单读取失败（存储繁忙），稍后再试'; return out; }
const keySet = {};
keys.forEach(function (k) { keySet[String(k)] = true; });
const ids = desktopIds(keys);
const nm = nameMap();
out.desksN = ids.length;
const poolHashes = {};
const libs = ccLibs(ids, nm).filter(function (L) { return keySet[L.prefix + L.key]; });
for (let i = 0; i < libs.length; i++) {
const L = libs[i];
const raw = await window.idbGet(L.prefix + L.key);
if (raw === undefined || raw === null) {
out.detail.push({ label: L.label, skip: true });
out.reason = out.reason || '字卡库「' + L.label + '」没读到（存储繁忙），结果可能不全';
continue;
}
const g = parseCc(raw);
if (!g) { out.detail.push({ label: L.label, n: 0, bytes: 0, pool: 0 }); continue; }
const t = ccTargets(g, keySet);
let n = 0, bytes = 0;
t.inline.forEach(function (x) { n++; bytes += x.card.length * 2; });
const hs = Object.keys(t.hashes);
hs.forEach(function (h) { poolHashes[h] = true; });
out.cc.n += n; out.cc.bytes += bytes;
out.detail.push({ label: L.label, n: n, bytes: bytes, pool: hs.length });
}
const phList = Object.keys(poolHashes);
for (let i = 0; i < phList.length; i++) {
const v = await window.idbGet(MEDIA_PREFIX + phList[i]);
if (typeof v === 'string' && compressible(v, 'media')) { out.cc.n++; out.cc.bytes += v.length * 2; out.cc.pool++; }
}
const avLibs = avatarLibs(ids, nm).filter(function (L) { return keySet[L.prefix + L.key]; });
for (let i = 0; i < avLibs.length; i++) {
const L = avLibs[i];
const raw = await window.idbGet(L.prefix + L.key);
if (raw === undefined || raw === null) { out.detail.push({ label: L.label, skip: true }); continue; }
const list = parseList(raw);
if (!list) { out.detail.push({ label: L.label, n: 0, bytes: 0 }); continue; }
let n = 0, bytes = 0;
list.forEach(function (u) { if (compressible(u, 'avatar')) { n++; bytes += u.length * 2; } });
out.avatar.n += n; out.avatar.bytes += bytes;
out.detail.push({ label: L.label, n: n, bytes: bytes });
}
let bn = 0, bb = 0;
const beautyKeys = keys.filter(function (k) { return BEAUTY_RE.test(String(k)); });
for (let i = 0; i < beautyKeys.length; i++) {
const k = String(beautyKeys[i]);
const kind = kindOf(k);
if (!kind) continue;
const v = await window.idbGet(k);
if (typeof v !== 'string' || !compressible(v, kind)) continue;
bn++; bb += v.length * 2;
}
out.beauty.n = bn; out.beauty.bytes = bb;
out.ok = true;
return out;
})().catch(function (e) {
const o = emptyScan();
o.reason = '扫描异常：' + ((e && e.message) || e);
return o;
});
};
window.mochiImgCompress = function (source) {
return (async function () {
const out = { ok: false, reason: '', source: source, processed: 0, saved: 0, skipped: 0 };
if (!window.idbListKeys || !window.idbGet || !window.xyStore) { out.reason = '接口不可用'; return out; }
const keys = await window.idbListKeys();
if (!keys) { out.reason = '键清单读取失败（存储繁忙），本次未压缩'; return out; }
const keySet = {};
keys.forEach(function (k) { keySet[String(k)] = true; });
const ids = desktopIds(keys);
const nm = nameMap();
const tick = function () { return new Promise(function (r) { setTimeout(r, 0); }); };
const reasons = [];
if (source === 'all' || source === 'cc') {
const poolHashes = {};
const libs = ccLibs(ids, nm).filter(function (L) { return keySet[L.prefix + L.key]; });
for (let i = 0; i < libs.length; i++) {
const L = libs[i];
const raw = await window.idbGet(L.prefix + L.key);
if (raw === undefined || raw === null) { reasons.push('字卡库「' + L.label + '」没读到，跳过'); continue; }
const g = parseCc(raw);
if (!g) continue;
const t = ccTargets(g, keySet);
Object.keys(t.hashes).forEach(function (h) { poolHashes[h] = true; });
let changed = false;
for (let k = 0; k < t.inline.length; k++) {
const x = t.inline[k];
const r = await compressOne(x.card, x.kind);
if (!r.data) { out.skipped++; continue; }
const oldLen = x.card.length;
const newLen = r.data.length;
if (newLen < oldLen * 0.9) { // 产物至少小 10% 才替换，绝不变大/变糊
x.arr[x.idx] = r.data;
changed = true;
out.processed++;
out.saved += (oldLen - newLen) * 2;
} else { out.skipped++; }
await tick();
}
if (changed) {
let s = '';
try { s = JSON.stringify(g); } catch (e) { reasons.push('字卡库「' + L.label + '」写回序列化失败，跳过'); continue; }
try { writeBack(L.prefix, L.key, s); }
catch (e) { reasons.push('字卡库「' + L.label + '」写回失败：' + ((e && e.message) || e)); }
}
await tick();
}
const phList = Object.keys(poolHashes);
for (let i = 0; i < phList.length; i++) {
const h = phList[i];
const v = await window.idbGet(MEDIA_PREFIX + h);
if (typeof v !== 'string' || !compressible(v, 'media')) { continue; }
const r = await compressOne(v, 'media');
if (!r.data) { out.skipped++; continue; }
if (r.data.length < v.length * 0.9) {
if (!window.mochiMediaReplace) { out.skipped++; reasons.push('媒体池替换接口不可用，池内图片跳过'); }
else {
let ok = false;
try { ok = await window.mochiMediaReplace(h, r.data); } catch (e) { ok = false; }
if (ok) { out.processed++; out.saved += (v.length - r.data.length) * 2; }
else { out.skipped++; reasons.push('媒体池条目写回失败（' + h.slice(0, 8) + '…）'); }
}
} else { out.skipped++; }
await tick();
}
}
if (source === 'all' || source === 'beauty') {
const avLibs = avatarLibs(ids, nm).filter(function (L) { return keySet[L.prefix + L.key]; });
for (let i = 0; i < avLibs.length; i++) {
const L = avLibs[i];
const raw = await window.idbGet(L.prefix + L.key);
if (raw === undefined || raw === null) { reasons.push('头像库「' + L.label + '」没读到，跳过'); continue; }
const list = parseList(raw);
if (!list) continue;
let changed = false;
for (let j = 0; j < list.length; j++) {
const u = list[j];
if (!compressible(u, 'avatar')) continue;
const r = await compressOne(u, 'avatar');
if (!r.data) { out.skipped++; continue; }
if (r.data.length < u.length * 0.9) {
list[j] = r.data;
changed = true;
out.processed++;
out.saved += (u.length - r.data.length) * 2;
} else { out.skipped++; }
await tick();
}
if (changed) {
let s = '';
try { s = JSON.stringify(list); } catch (e) { reasons.push('头像库「' + L.label + '」写回序列化失败，跳过'); continue; }
try { writeBack(L.prefix, L.key, s); }
catch (e) { reasons.push('头像库「' + L.label + '」写回失败：' + ((e && e.message) || e)); }
}
await tick();
}
const beautyKeys = keys.filter(function (k) { return BEAUTY_RE.test(String(k)); });
for (let i = 0; i < beautyKeys.length; i++) {
const k = String(beautyKeys[i]);
const kind = kindOf(k);
if (!kind) continue;
const v = await window.idbGet(k);
if (typeof v !== 'string' || !compressible(v, kind)) continue;
const r = await compressOne(v, kind);
if (!r.data) { out.skipped++; continue; }
const oldLen = v.length;
const newLen = r.data.length;
if (newLen < oldLen * 0.9) {
const k0 = k.slice(0, k.lastIndexOf(':')); // 去尾冒号：xyStore 会自己拼 ':' + bare
const bare = k.slice(k.lastIndexOf(':') + 1);
try { window.xyStore(k0).set(bare, r.data); out.processed++; out.saved += (oldLen - newLen) * 2; }
catch (e) { reasons.push('美化图片「' + bare + '」写回失败：' + ((e && e.message) || e)); }
} else { out.skipped++; }
await tick();
}
}
if (reasons.length) out.reason = reasons.join('；');
out.ok = true;
return out;
})().catch(function (e) { return { ok: false, reason: '压缩异常：' + ((e && e.message) || e), source: source, processed: 0, saved: 0, skipped: 0 }; });
};
function fmtBytes(n) {
n = Number(n) || 0;
if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
if (n >= 1024) return (n / 1024).toFixed(1) + ' KB';
return n + ' B';
}
function toast(msg) {
try {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg; t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._icT); t._icT = setTimeout(function () { t.className = 'cc-toast'; }, 3600);
} catch (e) {}
}
function totals(rep) {
const cc = (rep && rep.cc) || {}, b = (rep && rep.beauty) || {}, a = (rep && rep.avatar) || {};
return { n: (cc.n || 0) + (b.n || 0) + (a.n || 0), bytes: (cc.bytes || 0) + (b.bytes || 0) + (a.bytes || 0) };
}
function refreshRow(rep) {
const el = document.getElementById('st-img-compress');
if (!el || !rep) return;
const t = totals(rep);
const cc = rep.cc || {}, b = rep.beauty || {}, a = rep.avatar || {};
el.textContent = t.n ? ('字卡库 ' + (cc.n || 0) + ' 张 · 头像库 ' + (a.n || 0) + ' 张 · 美化 ' + (b.n || 0) + ' 张，共约 ' + fmtBytes(t.bytes)) : '无（未发现偏大图片）';
}
function refreshRowAfter(res, source) {
const el = document.getElementById('st-img-compress');
if (!el || !res) return;
const s = source === 'cc' ? '字卡库' : source === 'beauty' ? '头像库+美化' : '字卡库+头像库+美化';
el.textContent = '已压缩 ' + res.processed + ' 张（' + s + '），释放约 ' + fmtBytes(res.saved) + '，可重新扫描';
}
function runCompress(source) {
if (!window.mochiImgCompress) return;
toast('正在压缩图片（图片较多时较慢，请勿离开本页）…');
window.mochiImgCompress(source).then(function (res) {
if (!res || !res.ok) { toast('压缩未完成：' + ((res && res.reason) || '未知原因')); return; }
toast('已压缩 ' + res.processed + ' 张，释放约 ' + fmtBytes(res.saved) + (res.skipped ? '（跳过 ' + res.skipped + ' 张：动图/已较小/压缩后不更小则不替换）' : ''));
refreshRowAfter(res, source);
try { if (window.ccReloadGroupsAfterExternalWrite) window.ccReloadGroupsAfterExternalWrite(); } catch (e) {}
try { document.dispatchEvent(new CustomEvent('mochi-img-compressed')); } catch (e) {}
}).catch(function () { toast('压缩异常，请稍后重试'); });
}
function detailLines(rep) {
const d = (rep && rep.detail) || [];
if (!d.length) return [];
const lines = ['已扫描的来源（含 0 张，用于核对每个桌面都扫到了）：'];
const max = 12;
d.slice(0, max).forEach(function (x) {
if (x.skip) { lines.push('· ' + x.label + '：没读到（存储繁忙），本次结果可能不全'); return; }
const extra = x.pool ? '，另有媒体池引用 ' + x.pool + ' 张' : '';
lines.push('· ' + x.label + '：' + (x.n || 0) + ' 张' + extra);
});
if (d.length > max) lines.push('· 其余 ' + (d.length - max) + ' 个来源略（多为 0 张）');
return lines;
}
function scanThenModal() {
if (!window.mochiImgScan || !window.mochiImgCompress || !window.openModal) { toast('当前环境不支持，请在支持 IndexedDB 的设备上使用'); return; }
toast('正在扫描图片（大库较慢，请稍候）…');
window.mochiImgScan().then(function (rep) {
if (!rep || !rep.ok) {
if (window.openModal) window.openModal('扫描未完成', '', null, { noInput: true, staticText: ((rep && rep.reason) || '未知原因') + '\n\n没有改动任何数据，稍后存储空闲时可再试。' });
return;
}
refreshRow(rep);
const cc = rep.cc || {}, b = rep.beauty || {}, a = rep.avatar || {};
const t = totals(rep);
if (!t.n) {
if (window.openModal) window.openModal('压缩图片', '', null, { noInput: true, staticText: '没有可压缩的图片。\n\n已扫描 ' + (rep.desksN || 1) + ' 个桌面（公用字卡库 + 各桌面专属字卡库 + 各桌面头像库 + 美化图片）。\n\n只压缩「明显偏大」的存量图（字卡图片/表情约 >100KB、头像库约 >80KB、壁纸/背景约 >400KB、桌面图片约 >200KB 等）。动图（GIF）、已较小的图、库内图片真身所在的媒体池条目（按聊天发图同标准 720px）都会在别的入口处理。' });
return;
}
const lines = [
'扫描结果（已扫 ' + (rep.desksN || 1) + ' 个桌面）：',
'· 字卡库上传的图片：' + (cc.n || 0) + ' 张，约 ' + fmtBytes(cc.bytes || 0) + (cc.pool ? '（其中媒体池去重条目 ' + cc.pool + ' 张）' : ''),
'· 头像互动的头像库：' + (a.n || 0) + ' 张，约 ' + fmtBytes(a.bytes || 0),
'· 美化里上传的图片：' + (b.n || 0) + ' 张，约 ' + fmtBytes(b.bytes || 0),
'',
'压缩规则：把偏大的存量图按「新上传」相同的清晰标准重压（字卡图片/媒体池图 最长边 720px、表情包 480px、壁纸/背景 2880px、卡片背景 1000px、桌面图片 1280px、头像 256px，质量 0.85）。支持 WebP 的浏览器照片类自动改存 WebP，同清晰度体积更小；表情包仍为 PNG。压缩产物不小于原图时不替换；动图（GIF）与 SVG 图标不动，超大原图（>8MB）为防崩溃不解码。',
'',
'⚠️ 压缩会覆盖原图（替换成更小的版本），原图不留底、不可撤销。建议先导出备份：设置 → 数据备份 → 导出（或云端备份），备份里保留压缩前的原图。',
'',
'压缩后图片依旧清晰，存储占用明显变小；「查看存储」的总占用会同步刷新。',
''
];
lines.push.apply(lines, detailLines(rep));
lines.push('', '选择压缩范围：');
if (window.openModal) window.openModal('压缩图片', '', function (v) {
runCompress(v || 'all');
}, { noInput: true, staticText: lines.join('\n'), pills: [
{ label: '全部压缩', value: 'all' },
{ label: '仅字卡库图片', value: 'cc' },
{ label: '仅头像库+美化', value: 'beauty' }
], pill: 'all' });
}).catch(function () { toast('扫描异常，请稍后重试'); });
}
const row = document.getElementById('row-img-compress');
if (row) row.addEventListener('click', scanThenModal);
const btn = document.getElementById('st-img-compress-btn');
if (btn) btn.addEventListener('click', scanThenModal);
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("img-compress.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("img-compress.js"); try { console.error("[JS] img-compress.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[img-compress.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/img-ingest.js ===== */
(function () { try {
(function () {
'use strict';
const FULL_DECODE_PIXELS = 26000000; // 允许一次整幅解码的像素预算（与 #351 桌面壁纸同口径）
const PROBE_BYTES = 64 * 1024;        // 头部嗅探取样字节数：JPEG 的 SOF 段通常在 EXIF 缩略图之后几十 KB 内
const DECODE_WATCHDOG_MS = 20000;     // #1036 解码看门狗：不回调的内核按失败收口，不让 Promise 悬空
const FIT_MIN_SIDE = 320;             // 字节收敛的最低边长（与 compressImageFit 同口径）
const FIT_MAX_STEP = 6;               // 字节收敛最多降 6 档，压到达标仍超限就交最小一版
const ring = [];                      // 最近 8 笔导入取证（诊断【图片导入】读它）
let subCapable = null;                // 本内核是否尊重 createImageBitmap 的 resize 参数
function nowMs() { return (window.performance && performance.now) ? performance.now() : 0; }
function dataUrlToBlob(dataUrl) {
const i = dataUrl.indexOf(',');
if (i < 0 || dataUrl.indexOf(';base64') < 0) return null;
try {
const bin = atob(dataUrl.slice(i + 1));
const bytes = new Uint8Array(bin.length);
for (let k = 0; k < bin.length; k++) bytes[k] = bin.charCodeAt(k);
return new Blob([bytes], { type: dataUrl.slice(5, i).split(';')[0] || 'image/jpeg' });
} catch (e) { return null; }
}
function asBlob(src) {
if (!src) return null;
if (typeof src === 'string') return dataUrlToBlob(src);
if (typeof Blob !== 'undefined' && src instanceof Blob) return src;
return src && src.size > 0 ? src : null; // File 就是 Blob 的子类，个别内核 instanceof 判不准时按体积认
}
function u16(b, i) { return (b[i] << 8) | b[i + 1]; }
function u24(b, i) { return b[i] | (b[i + 1] << 8) | (b[i + 2] << 16); }
function u32(b, i) { return ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0; }
async function probePixels(blob) {
try {
if (!blob || !blob.slice || typeof blob.arrayBuffer !== 'function') return null;
const b = new Uint8Array(await blob.slice(0, PROBE_BYTES).arrayBuffer());
if (b.length < 30) return null;
if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && u32(b, 12) === 0x49484452) {
return { fmt: 'png', w: u32(b, 16), h: u32(b, 20) };
}
if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) {
return { fmt: 'gif', w: b[6] | (b[7] << 8), h: b[8] | (b[9] << 8) };
}
if (b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && u32(b, 8) === 0x57454250) {
const four = u32(b, 12);
if (four === 0x56503858) return { fmt: 'webp', w: u24(b, 24) + 1, h: u24(b, 27) + 1 };
if (four === 0x56503820 && b[23] === 0x9d && b[24] === 0x01 && b[25] === 0x2a) {
return { fmt: 'webp', w: u16(b, 26) & 0x3fff, h: u16(b, 28) & 0x3fff };
}
return null; // VP8L 的宽高按位打包在标志位后，不值得为它加一条位流解码
}
if (b[0] === 0xff && b[1] === 0xd8) {
let i = 2;
while (i + 9 < b.length) {
if (b[i] !== 0xff) { i++; continue; }
const m = b[i + 1];
if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) {
return { fmt: 'jpeg', h: u16(b, i + 5), w: u16(b, i + 7) };
}
if (m === 0x01 || m === 0xd8 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
i += 2 + u16(b, i + 2);
}
return null;
}
} catch (e) {}
return null;
}
function encodeCanvas(draw, w, h, mime, quality, opaque) {
const c = document.createElement('canvas');
c.width = w; c.height = h;
try {
const x = c.getContext('2d');
if (opaque && mime === 'image/jpeg') { x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h); }
draw(x);
const data = mime === 'image/png' ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', quality);
return data && data.length > 32 && data !== 'data:,' ? data : null;
} catch (e) { return null; } finally { c.width = c.height = 0; }
}
async function subsampleCapable() {
if (subCapable === true || subCapable === false) return subCapable;
if (typeof createImageBitmap !== 'function' || typeof Blob === 'undefined') { subCapable = false; return false; }
try {
const c = document.createElement('canvas');
c.width = 32; c.height = 16;
const x = c.getContext('2d');
x.fillStyle = '#123456'; x.fillRect(0, 0, 32, 16);
const url = c.toDataURL('image/png');
c.width = c.height = 0;
const blob = dataUrlToBlob(url);
const tryOne = (opts) => createImageBitmap(blob, opts);
const bm = await tryOne({ resizeWidth: 8, resizeHeight: 4, resizeQuality: 'high' })
.catch(() => tryOne({ resizeWidth: 8, resizeHeight: 4 }).catch(() => null));
subCapable = !!(bm && bm.width === 8 && bm.height === 4);
if (bm && bm.close) { try { bm.close(); } catch (e) {} }
} catch (e) { subCapable = false; }
return subCapable;
}
async function bitmapAt(blob, tw, th, mime, quality, opaque) {
let bm = null;
try {
bm = await createImageBitmap(blob, { resizeWidth: tw, resizeHeight: th, resizeQuality: 'high' });
} catch (e) {
try { bm = await createImageBitmap(blob, { resizeWidth: tw, resizeHeight: th }); } catch (e2) { bm = null; }
}
if (!bm) return null;
try {
if (bm.width !== tw || bm.height !== th) return null;
return encodeCanvas((x) => x.drawImage(bm, 0, 0, tw, th), tw, th, mime, quality, opaque);
} finally { if (bm.close) { try { bm.close(); } catch (e3) {} } }
}
function imageDecoded(srcUrl) {
return new Promise((resolve) => {
let settled = false;
const once = (v) => { if (settled) return; settled = true; clearTimeout(timer); resolve(v); };
const timer = setTimeout(() => once({ st: 'decode-timeout' }), DECODE_WATCHDOG_MS);
const img = new Image();
img.onload = () => once({ img: img });
img.onerror = () => once({ st: 'decode-failed' });
img.src = srcUrl;
});
}
function fitSides(w, h, maxSide) {
const s = Math.min(1, maxSide / Math.max(w, h));
return { w: Math.max(1, Math.round(w * s)), h: Math.max(1, Math.round(h * s)) };
}
function noteOut(r, t0, blob, tag) {
r.ms = Math.round(nowMs() - t0);
if (blob) r.inKB = Math.round((blob.size || 0) / 1024);
if (r.data) r.outKB = Math.round(r.data.length / 1024);
try {
ring.unshift({ t: Date.now(), tag: tag || '', st: r.st, path: r.path || '', srcPx: r.srcPx || '', inKB: r.inKB || 0, outKB: r.outKB || 0, ms: r.ms });
if (ring.length > 8) ring.pop();
} catch (e) {}
return r;
}
window.mochiImgIngest = function (src, opts) {
const o = opts || {};
const maxSide = Math.max(32, Math.round(o.maxSide > 0 ? o.maxSide : 1280));
const mime = o.mime === 'image/png' ? 'image/png' : 'image/jpeg';
const quality = typeof o.quality === 'number' ? o.quality : 0.85;
const byteLimit = o.byteLimit > 0 ? o.byteLimit : 0;
const opaque = o.opaque === true;
const budget = o.maxPixels > 0 ? o.maxPixels : FULL_DECODE_PIXELS;
const t0 = nowMs();
return (async function () {
const blob = asBlob(src);
if (!blob) return noteOut({ st: 'read-failed' }, t0, null, o.tag);
const px = await probePixels(blob);
if (px && px.w > 0 && px.h > 0 && px.w * px.h > budget) {
if (!(await subsampleCapable())) {
return noteOut({ st: 'too-big', srcPx: px.w + 'x' + px.h, path: 'none' }, t0, blob, o.tag);
}
let side = fitSides(px.w, px.h, maxSide);
let last = null;
for (let i = 0; i < FIT_MAX_STEP; i++) {
const data = await bitmapAt(blob, side.w, side.h, mime, quality, opaque);
if (!data) return noteOut({ st: 'decode-failed', srcPx: px.w + 'x' + px.h, path: 'sub' }, t0, blob, o.tag);
last = data;
if (!byteLimit || data.length <= byteLimit || side.w <= FIT_MIN_SIDE) {
return noteOut({ st: 'ok', data: data, srcPx: px.w + 'x' + px.h, path: 'sub', side: side.w + 'x' + side.h }, t0, blob, o.tag);
}
side = fitSides(px.w, px.h, Math.max(FIT_MIN_SIDE, Math.round(side.w * 0.75)));
}
return noteOut({ st: 'ok', data: last, srcPx: px.w + 'x' + px.h, path: 'sub-fit-min', side: side.w + 'x' + side.h }, t0, blob, o.tag);
}
const objectUrl = typeof src === 'string' ? src : (typeof URL !== 'undefined' && URL.createObjectURL ? URL.createObjectURL(blob) : null);
if (!objectUrl) return noteOut({ st: 'read-failed', srcPx: px ? px.w + 'x' + px.h : '?' }, t0, blob, o.tag);
const dec = await imageDecoded(objectUrl);
if (typeof src !== 'string') { try { URL.revokeObjectURL(objectUrl); } catch (e) {} }
if (!dec.img) return noteOut({ st: dec.st, srcPx: px ? px.w + 'x' + px.h : '?' }, t0, blob, o.tag);
const img = dec.img;
const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
const srcPx = w + 'x' + h;
if (!px && w * h > budget) return noteOut({ st: 'too-big', srcPx: srcPx, path: 'full' }, t0, blob, o.tag);
let side = fitSides(w, h, maxSide);
let last = null;
for (let i = 0; i < FIT_MAX_STEP; i++) {
const data = encodeCanvas((x) => x.drawImage(img, 0, 0, side.w, side.h), side.w, side.h, mime, quality, opaque);
if (!data) return noteOut({ st: 'decode-failed', srcPx: srcPx, path: 'full' }, t0, blob, o.tag);
last = data;
if (!byteLimit || data.length <= byteLimit || side.w <= FIT_MIN_SIDE) {
return noteOut({ st: 'ok', data: data, srcPx: srcPx, path: 'full', side: side.w + 'x' + side.h }, t0, blob, o.tag);
}
side = fitSides(w, h, Math.max(FIT_MIN_SIDE, Math.round(side.w * 0.75)));
}
return noteOut({ st: 'ok', data: last, srcPx: srcPx, path: 'full-fit-min', side: side.w + 'x' + side.h }, t0, blob, o.tag);
})().catch(() => noteOut({ st: 'read-failed' }, t0, null, o.tag)); // 闸本身永不 reject：调用方只认回执 st，任何意外都要变成一个能说出口的失败
};
window.mochiImgCompressTo = function (src, opts) {
return window.mochiImgIngest(src, opts).then((r) => (r && r.st === 'ok' ? r.data : null));
};
window.mochiImgIngestMiss = function (r, what) {
const st = r && r.st;
if (st === 'too-big') return (what || '图片') + '太大（' + ((r && r.srcPx) || '未知尺寸') + '），本机浏览器无法安全处理，请换一张小图或用系统相机默认尺寸重拍';
if (st === 'decode-timeout') return (what || '图片') + '读取超时（存储或解码正忙），请稍后再点一次，不需要换图';
if (st === 'read-failed') return (what || '图片') + '没能读出来，请重新选一次';
return (what || '图片') + '格式不支持或本机解码失败，请换一张';
};
window.mochiImgIngestLog = function () { return ring.slice(0); };
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("img-ingest.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("img-ingest.js"); try { console.error("[JS] img-ingest.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[img-ingest.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/clock.js ===== */
(function () { try {
(function () {
const el = document.getElementById('clock');
if (!el) return;
const pad = (n) => (n < 10 ? '0' + n : '' + n);
function update() {
const d = new Date();
el.textContent = pad(d.getHours()) + ':' + pad(d.getMinutes());
}
update();
setInterval(update, 15000); // 每 15 秒校准一次
})();
(function () {
const OFFICIAL_NOTICE = 'https://yanxu233.github.io/jinzhierchuan/notice.json'; // 2026-10-30 作者换仓库：旧 ling233330-star.github.io/mochi 已失效
const MARK_KEY = '小红书@言序（1842523578）';
const POLICY_ANCHOR = '禁止二传链接';
const BARS = [
{ tag: '1', title: '免费 · 署名 · 防倒卖', keys: ['alert', 'alert2'],
marks: ['免费', '诈骗', '署名', '倒卖', MARK_KEY] }
];
const texts = {}; // notice 字段 -> 当前权威文案（先本地兜底，官方拉取后覆盖）
texts['alert'] = '本站完全免费，没有收过任何人一分钱，个人出资和花费时间搭建的。开源可学、私人二改随意，但禁止以盈利为目的。Mochi字卡网站完全免费。作者只有两个账号：小红书@言序（1842523578）和抖音@言序（58334080131）。作者以前不常看抖音（最近看了才发现 mochi 的二传范围和影响远比想象中大，之前低估了），是看到有人想花钱求网站才开的号，主要用于发布本站链接。本站不收取任何费用，如有出现任何收费情况，均为诈骗，注意防止被骗。2026.10.30 起本站禁止二传链接：本站链接与代码库链接都算，任何形式的传播都算二传，链接只能自己留着、自己用，需要链接请到作者主页简介里拿：抖音 @言序（58334080131）、小红书 @言序（1842523578）。';
texts['alert2'] = '2026.10.30 起，本站禁止二传链接：任何形式的传播都算二传，包括把链接分享到抖音、小红书等公开平台、转发到群聊或给第三人。链接请自己留着、自己用；从作者本人主页拿链接、自己收藏，都不违反这一条。需要链接请到作者主页简介里拿：抖音 @言序（58334080131）、小红书 @言序（1842523578）。截图、分享网站里的聊天记录是正常使用，随意；把字卡内容整理打包发到别处仍须标注作者署名（小红书 @言序 1842523578）。禁止删除或修改署名。严禁冒为自己制作、删除篡改署名，或以任何形式收费倒卖本站链接、安装包——本站完全免费，收费即诈骗。如果你是花钱买来的链接：你被骗了，请拒付退款并举报卖家。为什么这么改：链接被大范围公开二传、很多二传连作者署名都不标；还有人做过入站问卷、明知违规仍继续，甚至拿本站去引流。二传的人太多，大量圈外人误入、站点被迫扩圈——作者最近看了抖音，才发现影响远比想象中大。所以链接只能自己留着用，需要链接请到作者主页简介里拿：抖音 @言序（58334080131）、小红书 @言序（1842523578）。';
function barText(bar) { return bar.keys.map(function (k) { return texts[k] || ''; }).filter(Boolean).join(' '); }
function marked(box, bar) {
const t = (box.textContent || '').replace(/\s+/g, '');
const title = bar.title.replace(/\s+/g, '');
return t.indexOf(title) > -1 && bar.marks.every(function (m) { return t.indexOf(m) > -1; });
}
function splashHost() {
return document.getElementById('splash-mustread') || document.getElementById('splash-notice');
}
function splashScope() {
return document.getElementById('splash-box') || document;
}
function ensureBar(bar, refNode) {
const host = splashHost();
if (!host) return null;
const scope = splashScope();
let box = scope.querySelector('.splash-alert[data-anti-scam="' + bar.tag + '"]');
if (!box) {
const heads = scope.querySelectorAll('.splash-alert .splash-alert-t');
for (let i = 0; i < heads.length; i++) {
if (heads[i].textContent.trim() === bar.title) { box = heads[i].parentNode; break; }
}
}
if (!box) {
box = document.createElement('div');
box.className = 'splash-alert';
host.insertBefore(box, refNode || host.firstChild);
}
box.setAttribute('data-anti-scam', bar.tag);
if (!marked(box, bar)) { // 缺失或被改 → 重建/改写回官方文案
box.innerHTML = '<div class="splash-alert-t"></div><p></p>';
box.querySelector('.splash-alert-t').textContent = bar.title;
box.querySelector('p').textContent = barText(bar);
}
return box;
}
function ensureSettings() {
const page = document.getElementById('page-setting');
if (!page) return;
let box = page.querySelector('.set-alert');
const st = box ? (box.textContent || '') : '';
if (box && MARK_KEY && st.indexOf(MARK_KEY) > -1 && st.indexOf('免费') > -1 && st.indexOf('倒卖') > -1) return;
if (!box) {
box = document.createElement('div');
const anchor = page.querySelector('.ver-credit') || null;
page.insertBefore(box, anchor ? anchor.nextSibling : null);
}
box.className = 'set-alert';
box.setAttribute('data-anti-scam', 's');
box.innerHTML = '<b></b>';
box.querySelector('b').textContent = texts['alert'];
box.appendChild(document.createTextNode(' ' + texts['alert2']));
}
let bulletin = null;
function ensureBulletin() {
const host = splashHost(); // #976：与置顶声明卡同一宿主（必读卡组，回退公告卡）
if (!host) return;
const scope = splashScope();
let box = scope.querySelector('.splash-alert[data-anti-scam="3"]');
const active = !!(bulletin && typeof bulletin.text === 'string' && bulletin.text.trim()
&& (!bulletin.until || Date.now() < bulletin.until));
if (!active) { if (box) box.remove(); return; }
const want = bulletin.text.trim();
if (!box) {
box = document.createElement('div');
box.className = 'splash-alert';
const b1 = scope.querySelector('.splash-alert[data-anti-scam="1"]');
host.insertBefore(box, b1 ? b1.nextSibling : host.firstChild);
}
box.setAttribute('data-anti-scam', '3');
if (box.textContent !== '公告' + want) { // 内容变化 → 重写（标题固定「公告」）
box.innerHTML = '<div class="splash-alert-t"></div><p></p>';
box.querySelector('.splash-alert-t').textContent = '公告';
box.querySelector('p').textContent = want;
}
}
function run() {
ensureBar(BARS[0], null);
ensureSettings();
ensureBulletin();
setupCardLockCard();
}
function cardLockStateKnown() {
try { return typeof window.cardLockOpen === 'function' ? !!window.cardLockOpen() : false; } catch (e) { return false; }
}
function cardLockTap(el, fn) {
if (window.mochiTapOn && window.mochiTapOn(el, fn)) return;
el.addEventListener('click', fn);
}
let cardLockFixTimer = null;
document.addEventListener('click', function (e) {
try {
const t = e.target;
if (!t || !t.closest) return;
const btn = t.closest('.cardlock-btn');
if (!btn || !btn.closest('#splash-cardlock-actions')) return;
const mk = document.getElementById('modal-mask');
if (mk && !mk.hidden) return;   // 已有弹窗在前：不叠加
if (String(btn.textContent || '').indexOf('输入密码解锁') === 0) promptCardUnlock();
} catch (err) {}
}, true);
let cardLockMissMsg = '';
function cardLockReady() { return !!(window.cardLockTryUnlock && window.openModal); }
function cardLockMissingNote(miss, okState) {
let host = okState;
if (!host) {
const actions = document.getElementById('splash-cardlock-actions');
if (actions) {
host = actions.querySelector('.cardlock-state');
if (!host) { host = document.createElement('div'); host.className = 'cardlock-state'; actions.appendChild(host); }
}
}
const msg = '解锁要用的 ' + miss + ' 这次没加载成功（不是密码不对）——顶部若出现「点此重试」点它，或重开一次页面；组件一到位这里自己恢复。';
cardLockMissMsg = msg;
if (host) host.textContent = msg;
else if (window.toast) window.toast(msg); // 开屏已隐藏（进入后的提醒弹窗那条路）时至少给一句真话
if (cardLockFixTimer) return;
let waited = 0;
cardLockFixTimer = setInterval(function () {
waited += 1200;
if (window.cardLockOpen && window.cardLockTryUnlock && window.openModal) {
clearInterval(cardLockFixTimer); cardLockFixTimer = null;
cardLockMissMsg = '';
setupCardLockCard(); // 整卡重渲染＝按钮接回真流程，状态行随之消失
return;
}
if (waited >= 20000) { clearInterval(cardLockFixTimer); cardLockFixTimer = null; }
}, 1200);
}
function setupCardLockCard() {
const card = document.getElementById('splash-cardlock');
if (!card) return;
const tip = document.getElementById('splash-cardlock-tip');
const actions = document.getElementById('splash-cardlock-actions');
if (!actions) return;
const open = cardLockStateKnown();
if (tip) tip.textContent = open
? '系统内置字卡已解锁（成年人验证已通过）。如需恢复未成年人保护，可重新上锁。'
: '系统内置字卡已全部锁定，这是面向未成年人的保护措施，不是 bug。锁定影响：默认聊天字卡、词典（含词典拼字）、其他系统预设互动字卡全部停用；你自建的字卡与情绪 / 心意 / 意图字卡不受影响。豁免说明：聊天情绪字卡、TA 的心情、聊天回应字卡这三大互动链不受锁定影响，未解锁也照常触发与抽取。所以若发现「某功能开关都开了却没效果」，先看是不是锁定中。不输密码也能正常使用全部功能，密码只管两件事：解锁系统内置字卡、跳过开屏的 2 个问答。注意：锁定时若自定义字卡（含 mj 字卡）一张都没添加，回复会更单薄（情绪/回应字卡仍在，但少了系统预设内容），自己在自定义字卡里添加几张即可。密码一共 6 位数字：前两位是 99，后 4 位是 mochi 字卡生日的字面数字（把生日日期原样写成 4 位数），生日写在开屏第一页的章节目录里（点开第一页顶部的「目录」逐章翻一下就能找到）——第一页的章节目录里和第二页最顶那张时间线卡都写着——日期一直是很简单的字面意思，不是隐藏答案；开屏最底下的部署时间不算（那只是用来判断有没有更新到新版本）。这个密码与开屏问答页的「暗号」是同一个。解开密码请勿二传（不要告诉别人），一旦有人二传，密码就会被重新设置。';
actions.innerHTML = '';
const state = document.createElement('div');
state.className = 'cardlock-state';
if (open) {
const relock = document.createElement('button');
relock.className = 'cardlock-btn cardlock-btn-ghost';
relock.type = 'button';
relock.textContent = '重新上锁';
cardLockTap(relock, function () {
window.cardLockRelock();
state.textContent = '已重新上锁，页面即将刷新…';
const goReloadAfterPersist = function () { setTimeout(function () { location.reload(); }, 300); };
if (window.cardLockConfirmPersisted) window.cardLockConfirmPersisted('locked', goReloadAfterPersist);
else setTimeout(function () { location.reload(); }, 900);
});
actions.appendChild(relock);
} else {
const unlock = document.createElement('button');
unlock.className = 'cardlock-btn';
unlock.type = 'button';
unlock.textContent = '输入密码解锁';
cardLockTap(unlock, function () {
promptCardUnlock(state);
});
actions.appendChild(unlock);
cardLockTap(actions, function () { promptCardUnlock(state); });
const ph = function (tag) { try { if (window.__mochiPhase) window.__mochiPhase(tag); } catch (e) {} };
['touchstart', 'pointerdown', 'click'].forEach(function (evName) {
actions.addEventListener(evName, function () { ph('锁卡' + evName); }, { capture: true, passive: true });
});
}
actions.appendChild(state);
if (cardLockMissMsg && !cardLockReady()) state.textContent = cardLockMissMsg;
}
function promptCardUnlock(okState) {
const miss = !window.cardLockTryUnlock ? 'js/card-lock.js' : (!window.openModal ? 'js/personalize.js' : '');
if (miss) { cardLockMissingNote(miss, okState); return; }
const exMask = document.getElementById('modal-mask');
if (exMask && !exMask.hidden) {
const ti = exMask.querySelector('.modal-t') || exMask.querySelector('.modal-title');
if (ti && String(ti.textContent || '').indexOf('二级验证') === 0) return;
}
const splash = document.getElementById('splash');
const mask = document.getElementById('modal-mask');
const splashVisible = splash && !splash.classList.contains('hide');
if (splashVisible) splash.classList.add('under-modal');
let mo = null;
if (splashVisible && mask && 'MutationObserver' in window) {
mo = new MutationObserver(function () { if (mask.hidden) { splash.classList.remove('under-modal'); } });
mo.observe(mask, { attributes: true, attributeFilter: ['hidden'] });
}
const ctl = window.openModal('二级验证 · 输入解锁密码', '', function (v) {
const r = window.cardLockTryUnlock(String(v == null ? '' : v).trim());
if (!r.ok) { ctl.hint(r.msg || '密码不对'); ctl.stay(); return; }
if (okState) okState.textContent = '验证通过';
if (mo) { try { mo.disconnect(); } catch (e) {} }
const sizeTip = window.mochiPresetSizeTip;
if (sizeTip && window.openModal) {
const ctl2 = window.openModal('解锁成功 · 字卡使用提醒', '', function () {
}, { noInput: true, big: true, warn: true, lock: true, staticText: '系统内置字卡已解锁，聊天与各功能可以正常取用。\n\n' + sizeTip });
if (ctl2 && ctl2.okText) ctl2.okText('知道了');
}
}, { inputmode: 'numeric', placeholder: '输入二级验证密码', staticText: '密码一共 6 位数字：前两位是 99，后 4 位是 mochi 字卡生日的字面数字（把生日日期原样写成 4 位数），生日就在开屏第一页的章节目录里（点开顶部的「目录」逐章翻一下就能找到）——第一页的章节目录里和第二页最顶那张时间线卡都写着——日期一直是很简单的字面意思，不是隐藏答案；开屏最底下的部署时间不算（那只是用来判断有没有更新到新版本）。解开密码请勿二传（不要告诉别人），一旦有人二传，密码就会被重新设置。这个密码与开屏问答页的「暗号」是同一个（同一串 6 位数字）：在开屏问答页点「输暗号跳过问答」用的也是它。' });
}
document.addEventListener('mochi-cardlock-open', setupCardLockCard);
document.addEventListener('mochi-cardlock-locked', setupCardLockCard);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
else run();
fetch(OFFICIAL_NOTICE, { cache: 'no-store' })
.then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
.then(function (d) {
let dirty = false;
['alert', 'alert2'].forEach(function (k) {
if (d && typeof d[k] === 'string' && d[k].trim() && d[k].trim() !== texts[k]) {
if (d[k].indexOf(POLICY_ANCHOR) < 0) return;
texts[k] = d[k].trim();
dirty = true;
}
});
if (d && typeof d.bulletin === 'object' && d.bulletin) {
const nb = { text: String(d.bulletin.text || ''), until: Number(d.bulletin.until) || 0 };
if (nb.text && (!bulletin || bulletin.text !== nb.text || bulletin.until !== nb.until)) {
bulletin = nb;
dirty = true;
} else if (!nb.text && bulletin) {
bulletin = null;
dirty = true;
}
}
if (dirty) run(); // 强刷回写
})
.catch(function () { /* 保留本地兜底 */ });
})();
(function () {
const splash = document.getElementById('splash');
if (!splash) return;
/* FIX 2026-10-22 #1584：把开屏高度钉到【实测可视高】（base.css 的 .splash 消费 --mochi-vv-h）。
为什么：#1584 报障「开屏完全看不见底部的【我已阅读并知晓】」——.splash 是 position:fixed;inset:0，
在内嵌浏览器 / Android 15+ 边缘到边形态上按布局视口定高（底部一条被系统手势条/浏览器工具条盖住），
按钮正好落在被盖住的那一条里，而开屏整页没有滚动路径 ⇒ 永远点不到。
只写一个根变量、不改任何门控与滚动判定（那些仍读 .splash-box）；不认 dvh 的老内核由它顶替。
键盘期 visualViewport 会缩，但开屏/须知页/24 题问卷都没有输入框，不存在被键盘压矮的场景。 */
(function syncSplashVvH() {
function apply() {
try {
const vv = window.visualViewport;
const h = Math.round((vv && vv.height) || window.innerHeight || 0);
if (h > 200) document.documentElement.style.setProperty('--mochi-vv-h', h + 'px');
} catch (e) {}
}
apply();
window.addEventListener('resize', apply);
window.addEventListener('orientationchange', apply);
try { if (window.visualViewport) window.visualViewport.addEventListener('resize', apply); } catch (e) {}
})();
const hide = () => {
if (splash.classList.contains('hide')) return;
splash.classList.add('hide');
setTimeout(() => { if (splash.parentNode) splash.parentNode.removeChild(splash); }, 400);
};
const ready = () => !!(window.__mochiDataReady);
const today = (function () {
const d = new Date(), p = (n) => (n < 10 ? '0' + n : '' + n);
return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
})();
const seenKey = 'xy-home-v2:splash-seen:' + today;
let seenToday = false;
try { seenToday = localStorage.getItem(seenKey) === '1'; } catch (e) {}
window.__splashForceExpand = !seenToday;
const enterEl = document.getElementById('splash-enter');
const loadingEl = document.getElementById('splash-loading');
const loadingSubEl = document.getElementById('splash-loading-sub');
const hintEl = document.getElementById('splash-enter-hint');
const AGE_KEY = 'xy-home-v2:age-confirmed';
const AGE_VER = '2026-09-30';
const FOLD_KEY = 'xy-home-v2:splash-folded';
let ageOk = false;
try {
const raw = localStorage.getItem(AGE_KEY);
let obj = null;
try { obj = raw && raw.charAt(0) === '{' ? JSON.parse(raw) : null; } catch (e2) {}
ageOk = !!(obj && obj.v === AGE_VER);
} catch (e) {}
const ageRow = document.getElementById('splash-age-row');
const ageCheck = document.getElementById('splash-age-check');
if (ageRow && ageCheck) {
ageCheck.checked = ageOk; // 本版声明已确认过的自动勾上；改版后首次进入＝未勾，重新确认一次
ageRow.hidden = false;
ageCheck.addEventListener('change', function () {
ageOk = !!ageCheck.checked;
try { if (ageOk) localStorage.setItem(AGE_KEY, JSON.stringify({ t: Date.now(), v: AGE_VER })); } catch (e) {}
applyFoldState(); // #1567：勾上＝按上次选择回填折叠态；取消勾选＝回到全文展开
updateEnterState();
});
}
const ageView = document.getElementById('splash-age-view');
if (ageView) {
ageView.addEventListener('click', function (ev) {
const card = document.getElementById('splash-disclaimer');
if (!card) return;
ev.preventDefault();
card.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
}
const forceEnterEl = document.getElementById('splash-force-enter');
const foldToggleEl = document.getElementById('splash-fold-toggle');
let slow = false;
try { if (window.__mochiDataSlow) slow = true; } catch (e) {} // 事件先于监听派发时兜底
let windowLoaded = false;
const loaded = () => windowLoaded || (typeof document !== 'undefined' && document.readyState === 'complete');
const splashBox = document.getElementById('splash-box');
function applyFoldState() {
if (!splashBox || !foldToggleEl) return;
let folded = false;
try { folded = localStorage.getItem(FOLD_KEY) === '1'; } catch (e) {}
if (!ageOk) folded = false;
splashBox.classList.toggle('splash-folded', folded);
foldToggleEl.textContent = folded ? '展开公告详情' : '折叠公告详情';
}
applyFoldState();
const mandEl = document.getElementById('splash-mandatory');
const mandScroll = document.getElementById('splash-mandatory-scroll');
const mandEnter = document.getElementById('splash-mandatory-enter');
const mandHint = document.getElementById('splash-mandatory-hint');
let mandBottom = false;
function updateMandState() {
if (mandHint) mandHint.hidden = !!mandBottom;
if (mandEnter) mandEnter.classList.toggle('is-disabled', !mandBottom);
}
function checkMandScrolled() {
if (!mandScroll) return;
const b = mandScroll.scrollHeight - mandScroll.scrollTop - mandScroll.clientHeight <= 8;
if (b !== mandBottom) { mandBottom = b; updateMandState(); }
}
function showMandatory() {
if (splash.classList.contains('hide')) return;
// 传讯版：公告已在开屏页读完，这里不再强制二次阅读，直接进入
finishEnter(); return;
if (!mandEl) { finishEnter(); return; } // 锚点缺失兜底：不卡死进入入口
mandEl.hidden = false;
if (mandScroll) mandScroll.scrollTop = 0;
mandBottom = false;
updateMandState();
checkMandScrolled();
}
function showDataPendingBanner() {
if (document.getElementById('mochi-data-banner')) return;
const bar = document.createElement('div');
bar.id = 'mochi-data-banner';
bar.className = 'ver-update-bar';
bar.innerHTML =
'<span class="vub-txt">数据仍在后台加载，部分内容暂时看不到…</span>' +
'<span class="vub-act vub-close" id="mochi-data-banner-close" style="background:transparent;color:#ccc;border:1px solid rgba(255,255,255,.3)">隐藏</span>';
document.body.appendChild(bar);
let gone = false;
let fuse = 0;
const off = function () {
if (gone) return;
gone = true;
document.removeEventListener('mochi-restore-done', off);
clearTimeout(fuse);
if (bar.parentNode) bar.parentNode.removeChild(bar);
};
fuse = setTimeout(off, 120000);
document.addEventListener('mochi-restore-done', off);
const closeBtn = document.getElementById('mochi-data-banner-close');
if (closeBtn) closeBtn.addEventListener('click', function (e) { e.stopPropagation(); off(); });
}
function finishEnter() {
if (splash.classList.contains('hide')) return;
try {
if (window.mochiEntryQuizGate && !window.mochiEntryQuizPassed()) {
window.mochiEntryQuizGate(finishEnter);
return;
}
} catch (e) {}
if (!seenToday) {
try { localStorage.setItem(seenKey, '1'); seenToday = true; } catch (e) {}
}
hide();
if (!ready()) {
try { showDataPendingBanner(); } catch (e) {}
try {
if (window.openModal) {
window.openModal('数据仍在加载', '数据较多仍在后台加载，部分内容（字卡 / 图片 / 聊天记录等）可能暂时看不见，建议稍后刷新页面。', null);
}
} catch (e) {}
return;
}
try {
const dgb = (typeof navigator !== 'undefined' && navigator.deviceMemory) || 8;
if (dgb > 4 && window.hydrateLibScopes) {
setTimeout(function () {
try { window.hydrateLibScopes(['own']).catch(function () {}); } catch (e) {}
}, 1500);
}
} catch (e) {}
try { if (window.mochiContactEntryFlow) window.mochiContactEntryFlow(); } catch (e) {}
}
let scrolledBottom = false;
function checkScrolled() {
let bottom = true;
if (splashBox) {
bottom = splashBox.scrollHeight - splashBox.scrollTop - splashBox.clientHeight <= 8;
}
if (bottom !== scrolledBottom) { scrolledBottom = bottom; updateEnterState(); }
}
let readyForced = false;
function updateEnterState() {
const r = ready() || readyForced;
const ok = r && ageOk; // 传讯版：只保留年龄确认，不再要求滑到公告底部
if (loadingEl) {
loadingEl.hidden = r && loaded();
loadingEl.textContent = (!ready() && slow) ? '数据较多，仍在加载…' : (r ? '正在加载页面…' : '正在加载数据…');
}
if (loadingSubEl) {
const loadingShown = loadingEl ? !loadingEl.hidden : false;
loadingSubEl.hidden = !(loadingShown && ((!ready() && slow) || (r && !loaded())));
}
if (hintEl) hintEl.hidden = !r || !loaded() || ok;
if (enterEl) {
enterEl.hidden = !r || !loaded();
enterEl.classList.toggle('is-disabled', !ok); // div 上设 disabled 属性不落 DOM，用 class 控制置灰
}
if (forceEnterEl) forceEnterEl.hidden = ready() || readyForced || !slow || !loaded() || !ageOk;
if (foldToggleEl) foldToggleEl.hidden = !ageOk;
}
const enter = () => {
if (splash.classList.contains('hide')) return;
if (!ready()) {
if (readyForced) { showMandatory(); }
return; // 数据未就绪且未硬放行：禁止进入（原有门控）
}
if (!loaded() || !ageOk) return; // 传讯版：页面加载完 + 已确认年龄即可进入
if (!seenToday) {
try { localStorage.setItem(seenKey, '1'); seenToday = true; } catch (e) {}
}
showMandatory();
};
const forceEnter = () => {
if (splash.classList.contains('hide')) return;
if (!ageOk) return; // #315c：逃生口同样要求先勾选年龄确认
if (!seenToday) {
try { localStorage.setItem(seenKey, '1'); seenToday = true; } catch (e) {}
}
showMandatory();
};
updateEnterState();
if (splashBox) splashBox.addEventListener('scroll', checkScrolled, { passive: true });
if (enterEl) enterEl.addEventListener('click', (e) => { e.stopPropagation(); enter(); });
if (forceEnterEl) forceEnterEl.addEventListener('click', (e) => { e.stopPropagation(); forceEnter(); });
if (foldToggleEl) foldToggleEl.addEventListener('click', function (e) {
e.stopPropagation();
if (!splashBox) return;
const folded = splashBox.classList.toggle('splash-folded');
foldToggleEl.textContent = folded ? '展开公告详情' : '折叠公告详情';
try { localStorage.setItem(FOLD_KEY, folded ? '1' : '0'); } catch (e) {}
});
if (mandEnter) mandEnter.addEventListener('click', (e) => { e.stopPropagation(); if (mandBottom) finishEnter(); });
if (mandScroll) mandScroll.addEventListener('scroll', checkMandScrolled, { passive: true });
window.addEventListener('resize', checkMandScrolled);
window.addEventListener('load', function () { windowLoaded = true; updateEnterState(); });
setTimeout(function () { if (!windowLoaded) { windowLoaded = true; updateEnterState(); } }, 30000);
document.addEventListener('mochi-restore-done', updateEnterState);
document.addEventListener('mochi-restore-slow', function () { slow = true; updateEnterState(); });
document.addEventListener('mochi-notice-rendered', checkScrolled);
const readyPoll = setInterval(() => {
if (ready() && scrolledBottom) { clearInterval(readyPoll); return; }
updateEnterState();
checkScrolled();
}, 300);
setTimeout(() => {
if (!ready()) {
slow = true;
readyForced = true;
updateEnterState();
}
}, 20000);
})();
function renderSplashSections(container, sections, opt) {
if (!container || !Array.isArray(sections)) return;
const collapsible = !!(opt && opt.collapsible);
const forceExpand = !!(opt && opt.expandFirst) && !!window.__splashForceExpand;
sections.forEach(function (sec) {
const wrap = document.createElement('div');
wrap.className = 'splash-sec-wrap'
+ (collapsible ? ' splash-sec-collapsible' : '')
+ (collapsible && !forceExpand ? ' is-collapsed' : '');
let h = null;
if (sec && sec.h) {
h = document.createElement('p');
h.className = 'splash-sec';
h.textContent = String(sec.h);
wrap.appendChild(h);
}
if (sec && Array.isArray(sec.p)) {
const body = collapsible ? document.createElement('div') : null;
if (body) { body.className = 'splash-sec-content'; }
sec.p.forEach(function (it) {
const p = document.createElement('p');
if (it && typeof it === 'object') {
if (it.h !== undefined) { p.className = 'splash-sub'; p.textContent = String(it.h); }
else if (it.b !== undefined) { p.className = 'splash-bullet'; p.textContent = String(it.b); }
else if (it.hl !== undefined) { p.className = 'splash-item splash-hl'; p.textContent = String(it.hl); }
else { p.className = 'splash-item'; p.textContent = String(it.t !== undefined ? it.t : ''); }
} else {
p.className = 'splash-item';
p.textContent = String(it);
}
if (body) body.appendChild(p); else wrap.appendChild(p);
});
if (body) wrap.appendChild(body);
}
container.appendChild(wrap);
});
}
function buildSplashToc(list) {
if (!list) return;
if (list.querySelector('.splash-toc')) return; // 已注入则跳过（防重复）
const headers = list.querySelectorAll('.splash-sec-wrap .splash-sec');
if (!headers.length) return;
const toc = document.createElement('div');
toc.className = 'splash-toc';
const head = document.createElement('button');
head.type = 'button';
head.className = 'splash-toc-head';
head.setAttribute('aria-expanded', 'false');
const headText = document.createElement('span');
headText.className = 'splash-toc-head-text';
headText.textContent = '目录（' + headers.length + ' 章）';
const chevron = document.createElement('span');
chevron.className = 'splash-toc-chev';
chevron.textContent = '▾';
head.appendChild(headText);
head.appendChild(chevron);
head.addEventListener('click', function () {
toc.classList.toggle('open');
head.setAttribute('aria-expanded', String(toc.classList.contains('open')));
});
toc.appendChild(head);
const body = document.createElement('div');
body.className = 'splash-toc-body';
headers.forEach(function (h) {
const wrap = h.parentNode; // .splash-sec-wrap
let label = String(h.textContent).replace(/^【|】$/g, '').trim() || '章节';
if (label.length > 18) label = label.slice(0, 18) + '…';
const chip = document.createElement('button');
chip.type = 'button';
chip.className = 'splash-toc-chip';
chip.textContent = label;
chip.addEventListener('click', function (e) {
e.stopPropagation();
toc.classList.remove('open');
head.setAttribute('aria-expanded', 'false');
Array.prototype.forEach.call(body.children, function (c) { c.classList.remove('active'); });
chip.classList.add('active');
if (wrap.classList.contains('is-collapsed')) wrap.classList.remove('is-collapsed');
wrap.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
body.appendChild(chip);
});
toc.appendChild(body);
list.insertBefore(toc, list.firstChild);
}
(function () {
const notice = document.getElementById('splash-notice');
if (!notice) return;
if (location.protocol === 'file:') return;
fetch('./notice.json?v=' + Date.now(), { cache: 'no-store' })
.then(function (r) { if (!r.ok) throw new Error('notice fetch ' + r.status); return r.json(); })
.then(function (data) {
if (!data || typeof data !== 'object') return;
const title = notice.querySelector('.splash-notice-title');
const sub = notice.querySelector('.splash-notice-sub');
const list = notice.querySelector('.splash-notice-list');
if (data.title !== undefined && title) title.textContent = String(data.title);
if (data.sub !== undefined && sub) sub.textContent = String(data.sub);
if (Array.isArray(data.sections)) {
if (!data.sections.length || data.hide) { notice.style.display = 'none'; return; }
if (list) {
list.innerHTML = '';
renderSplashSections(list, data.sections, { collapsible: true, expandFirst: true });
buildSplashToc(list);
}
} else if (Array.isArray(data.list)) {
if (!data.list.length || data.hide) { notice.style.display = 'none'; return; }
if (list) {
list.innerHTML = '';
data.list.forEach(function (t) {
const p = document.createElement('p');
p.className = 'splash-item';
p.textContent = String(t);
list.appendChild(p);
});
}
} else if (data.hide) {
notice.style.display = 'none';
}
document.dispatchEvent(new Event('mochi-notice-rendered'));
})
.catch(function () { /* 失败：保留模板默认公告 */ });
})();
window.addEventListener('DOMContentLoaded', function () {
const nl = document.querySelector('.splash-notice-list');
if (!nl) return;
Array.prototype.forEach.call(nl.querySelectorAll('.splash-sec-wrap'), function (wrap) {
if (wrap.classList.contains('splash-sec-collapsible')) return; // 在线已处理
const head = wrap.querySelector(':scope > .splash-sec');
if (!head) return;
wrap.classList.add('splash-sec-collapsible');
if (!window.__splashForceExpand) wrap.classList.add('is-collapsed');
let content = wrap.querySelector(':scope > .splash-sec-content');
if (!content) {
content = document.createElement('div');
content.className = 'splash-sec-content';
wrap.appendChild(content);
}
while (head.nextSibling && !content.contains(head.nextSibling)) content.appendChild(head.nextSibling);
});
nl.addEventListener('click', function (e) {
var t = e.target;
while (t && t !== nl && !(t.classList && t.classList.contains('splash-sec'))) t = t.parentNode;
if (!t || t === nl || !t.parentNode) return;
const wrap = t.parentNode;
if (wrap.classList && wrap.classList.contains('splash-sec-collapsible')) {
wrap.classList.toggle('is-collapsed');
}
});
buildSplashToc(nl);
document.dispatchEvent(new Event('mochi-notice-rendered'));
});
if (window.__mochiLoaded) window.__mochiLoaded.push("clock.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("clock.js"); try { console.error("[JS] clock.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[clock.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/entry-quiz.js ===== */
/* 传讯版：入站问答已移除
   原站 entry-quiz.js 的「入站氛围确认」（24 题库抽 8 题）整段拿掉，
   这里只保留原模块对外暴露的两个接口，让开屏流程照旧走通。 */
(function () {
  'use strict';

  // 视为始终已通过：clock.js 的 finishEnter 不会再弹问答题
  window.mochiEntryQuizPassed = function () { return true; };

  // 闸门直通：调用即继续下一步
  window.mochiEntryQuizGate = function (next) {
    try { if (typeof next === 'function') next(); } catch (e) {}
  };

  window.__entryQuizReady = true;
  window.__entryQuizRemoved = true;

  try {
    if (window.__mochiLoaded) window.__mochiLoaded.push('entry-quiz.js');
  } catch (e) {}
})();


/* ===== js/entry-rules.js ===== */
/* 传讯版：入站须知页已移除
   原站 entry-rules.js 的「本站入站须知」（规则两段 + 8 题 + 最终确认）整段拿掉。
   它原本在开屏前盖一层整页，本版直接放行，公告照常显示。 */
(function () {
  'use strict';

  var G = 'xy-home-v2';
  var K_PASS = 'rules-notice-pass';
  var RULES_VER = '2026-10-30b';

  // 写入放行记录，防止其它模块读到「未通过」再弹一层
  try {
    var val = JSON.stringify({ t: Date.now(), v: RULES_VER });
    if (window.xyStore) window.xyStore(G).set(K_PASS, val);
    else localStorage.setItem(G + ':' + K_PASS, val);
  } catch (e) {}

  window.__entryRulesReady = true;
  window.__entryRulesRemoved = true;

  try {
    if (window.__mochiLoaded) window.__mochiLoaded.push('entry-rules.js');
  } catch (e) {}
})();


/* ===== js/tabs.js ===== */
(function () { try {
(function () {
const tabs = document.querySelectorAll('.tab');
const pages = document.querySelectorAll('.page');
const sdLeaveSnap = () => { try { if (window.__mochiLeaveSnap) window.__mochiLeaveSnap('switch'); } catch (e) {} };
let _lastVisId = '', _healAt = 0, _healRaf = 0;
let _blurPh = null;
try { window.__mochiBlankHeal = window.__mochiBlankHeal || { n: 0, at: 0, last: '' }; } catch (e0) {}
function liveVisiblePage() {
const live = document.querySelectorAll('.page');
for (let i = 0; i < live.length; i++) if (!live[i].hidden) return live[i];
return null;
}
function healBlank() {
if (_healRaf) return;
_healRaf = requestAnimationFrame(() => {
_healRaf = 0;
try {
if (liveVisiblePage()) return; // 正常中间态：已经有人把页显出来了
const sp = document.getElementById('splash');
if (sp && !sp.classList.contains('hide')) return;
if (!window.__mochiDataReady) return;
const now = Date.now();
if (now - _healAt < 800) return;
const back = document.getElementById(_lastVisId) || document.getElementById('page-phone');
if (!back) return;
_healAt = now;
back.hidden = false;
const h = window.__mochiBlankHeal;
h.n++; h.at = now; h.last = back.id;
try { if (window.__jsErrors) window.__jsErrors.push('整屏空白自愈 ' + h.n + ' 次：切页后无任何可见页面，已补回 ' + back.id + '（最后可见页 ' + (_lastVisId || '?') + '）'); } catch (e1) {}
} catch (e2) {}
});
}
function hideAllPages() {
document.querySelectorAll('.page').forEach(p => { if (!p.hidden) p.hidden = true; }); // 同值不写：#336/#338 不唤醒无关页观察器
}
tabs.forEach(tab => {
tab.addEventListener('click', () => {
sdLeaveSnap();
const target = document.getElementById(tab.dataset.page || '');
if (!target) {
try { if (window.__jsErrors) window.__jsErrors.push('底部 tab 目标页缺失（data-page=' + (tab.dataset.page || '?') + '），已放弃本次切页'); } catch (e3) {}
return;
}
tabs.forEach(t => t.classList.remove('active'));
tab.classList.add('active');
hideAllPages();
target.hidden = false;
try {
const ph = _blurPh || (_blurPh = document.querySelector('.phone'));
if (ph && ph.classList.contains('desk-blur-on')) {
document.documentElement.classList.add('desk-swiping');
clearTimeout(window.__mochiBlurT);
window.__mochiBlurT = setTimeout(function () { document.documentElement.classList.remove('desk-swiping'); }, 400);
}
} catch (e0) {}
});
});
const FULL_PAGES = ['page-chat', 'page-group-chat', 'page-chat-settings', 'page-custom-cards', 'page-default-cards', 'page-fun-cards', 'page-mood-cards', 'page-reply-cards', 'page-theme', 'page-fav', 'page-fav-settings', 'page-memory', 'page-calendar', 'page-period', 'page-accounting', 'page-garden', 'page-divine', 'page-music', 'page-stats', 'page-interact', 'page-checkin', 'page-ta-ask', 'page-ta-ask-survey', 'page-ta-choose', 'page-ta-curious', 'page-ta-roast', 'page-ta-checkin', 'page-ta-invite', 'page-checkin-cards', 'page-quote-cards', 'page-home', 'page-mail', 'page-mail-write', 'page-mail-reply', 'page-feed', 'page-feed-all', 'page-feed-friends', 'page-license', 'page-about', 'page-guide', 'page-featurehub', 'page-reply-settings', 'page-call-settings', 'page-sfx-settings', 'page-memo-arc', 'page-cjian', 'page-room', 'page-drift', 'page-my-arc', 'page-mood'];
let _scPhone = null, _scTabbar = null, _scLastSig = null;
function syncChrome() {
let visible = null;
for (let i = 0; i < pages.length; i++) { if (!pages[i].hidden) { visible = pages[i]; break; } }
if (!visible) visible = liveVisiblePage();
if (visible) _lastVisId = visible.id;
else healBlank();
const isFull = visible ? FULL_PAGES.indexOf(visible.id) >= 0 : false;
const sig = (visible ? visible.id : '') + '|' + (isFull ? '1' : '0');
if (sig === _scLastSig) return;
_scLastSig = sig;
const phone = _scPhone || (_scPhone = document.querySelector('.phone'));
const tabbar = _scTabbar || (_scTabbar = document.querySelector('.tabbar'));
if (tabbar) tabbar.hidden = isFull;
if (phone) phone.classList.toggle('no-statusbar', isFull);
if (visible) visible.classList.toggle('full', isFull);
try {
const ae = document.activeElement;
if (ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.isContentEditable)) ae.blur();
} catch (e) {}
}
document.querySelectorAll('.page').forEach(p => {
const mo = new MutationObserver(syncChrome);
mo.observe(p, { attributes: true, attributeFilter: ['hidden'] });
});
syncChrome();
const appearanceRow = document.getElementById('row-appearance');
const themePage = document.getElementById('page-theme');
const themeBack = document.getElementById('theme-back');
if (appearanceRow && themePage) {
appearanceRow.addEventListener('click', () => {
sdLeaveSnap();
hideAllPages(); // FIX #815：实时清单，运行中才建的 .page 也一并关掉
themePage.hidden = false;
});
}
if (themeBack) {
themeBack.addEventListener('click', () => {
sdLeaveSnap();
const setPage = document.getElementById('page-setting');
if (!setPage) { hideAllPages(); themePage.hidden = false; return; } // FIX #815：兜底退回主题页，不留零可见页
hideAllPages();
setPage.hidden = false;
});
}
})();
(function () {
const inPwa = window.matchMedia && window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
if (!inPwa) return;
const PAGES = Array.from(document.querySelectorAll('.page'));
function visiblePage() { return PAGES.find(p => !p.hidden); }
const first = visiblePage();
if (first) history.replaceState({ page: first.id }, '');
let stack = [];
if (first) stack.push(first.id);
const mo = new MutationObserver(() => {
const v = visiblePage();
if (!v) return;
const last = stack.length ? stack[stack.length - 1] : null;
if (last !== v.id) {
stack.push(v.id);
history.pushState({ page: v.id }, '');
}
});
PAGES.forEach(p => mo.observe(p, { attributes: true, attributeFilter: ['hidden'] }));
window.addEventListener('popstate', () => {
const layers = ['img-view-mask', 'modal-mask', 'qa-mask', 'tc-mask', 'poke-card', 'emoji-panel',
'chat-more-panel', 'chat-search', 'chat-decision-panel', 'chat-divine-panel', 'chat-snake-panel',
'avlib-card', 'ck-panel', 'feed-notice-panel', 'desk-msg', 'chat-ask-panel', 'msg-actions',
'pc-sheet-mask',
'screen-adj-panel'];
for (const id of layers) {
const el = document.getElementById(id);
if (el && !el.hidden) { el.hidden = true; return; }
}
const mg = document.querySelector('.mg-mask:not([hidden])');
if (mg) { mg.hidden = true; return; }
const callMask = document.getElementById('call-mask');
if (callMask && !callMask.hidden) {
const reject = document.getElementById('call-reject-btn');
if (reject && !reject.hidden) { reject.click(); return; }
const hang = document.getElementById('call-hang-btn');
if (hang && !hang.hidden) { hang.click(); return; }
callMask.hidden = true;
return;
}
if (stack.length <= 1) return;
stack.pop();
const target = stack[stack.length - 1];
try { if (window.__mochiLeaveSnap) window.__mochiLeaveSnap('switch'); } catch (e) {}
PAGES.forEach(p => { p.hidden = p.id !== target; });
try {
if (window.exitDecor) window.exitDecor();
} catch (e) {}
history.pushState({ page: target }, '');
});
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("tabs.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("tabs.js"); try { console.error("[JS] tabs.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[tabs.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/desktop-slider.js ===== */
(function () { try {
(function () {
const pages = document.getElementById('desktop-pages');
if (!pages) return;
function getSlides() { return Array.prototype.slice.call(pages.querySelectorAll('.page-slide')); }
function getDots() { return Array.prototype.slice.call(document.querySelectorAll('#desktop-dots .dot')); }
let idx = 0;
let lastUserSwipeTs = 0;   // 最近一次真实用户翻页动作（touchstart/圆点跳页）
let swipeWarmTimer = null; // #1466：滑动期临时提层的收尾计时
function deskIdxKey() {
try {
const p = (typeof window.activePrefix === 'function') ? window.activePrefix() : '';
return p ? (p + ':desk-page-idx') : '';
} catch (e) { return ''; }
}
function deskIdxSave() {
try { const k = deskIdxKey(); if (k) localStorage.setItem(k, String(idx)); } catch (e) {}
}
function deskIdxSaved() {
try {
const k = deskIdxKey(); if (!k) return 0;
const v = parseInt(localStorage.getItem(k), 10);
return isNaN(v) ? 0 : v;
} catch (e) { return 0; }
}
function swipeWarm() {
try {
if (!pages.classList.contains('swipe-warm')) pages.classList.add('swipe-warm');
clearTimeout(swipeWarmTimer);
swipeWarmTimer = setTimeout(function () { pages.classList.remove('swipe-warm'); }, 150);
} catch (e) {}
}
let dotsCache = [];
let gapCache = null;
function refreshCache() {
dotsCache = getDots();
}
function pageStep() {
if (gapCache === null) gapCache = parseFloat(getComputedStyle(pages).columnGap) || 0;
return pages.clientWidth + gapCache;
}
function snapToIdx() {
const want = idx * pageStep();
if (Math.abs(pages.scrollLeft - want) > 1) pages.scrollLeft = want;
}
function paint(cur) {
if (cur === idx) return;
idx = cur;
deskIdxSave(); // #1466：页码落定即持久化（回收重载后回到这一页）
for (let k = 0; k < dotsCache.length; k++) dotsCache[k].classList.toggle('active', k === idx);
}
function sync() {
if (!pages.clientWidth) return;
const step = pageStep();
if (!(step > 0)) return;
const max = Math.max(dotsCache.length - 1, 0);
paint(Math.max(0, Math.min(max, Math.round(pages.scrollLeft / step))));
}
function go(i) {
refreshCache(); // 圆点可能刚被重建过（点击落在 deskRebuild 之后的首帧）
const slides = getSlides();
idx = Math.max(0, Math.min(slides.length - 1, i));
lastUserSwipeTs = Date.now(); // #1466：圆点点击/外部跳页也是真实翻页动作（恢复闸记账；touchstart 管手势）
deskIdxSave(); // #1466：圆点点击/外部跳页同口径持久化
if (!pages.clientWidth) return;
snapToIdx();
for (let k = 0; k < dotsCache.length; k++) dotsCache[k].classList.toggle('active', k === idx);
}
const PERF_KEY = 'xy-home-v2:__diag-deskperf';
const PERF_FRAMES = 60;
let awayEdge = false;
try { document.addEventListener('visibilitychange', function () { if (document.hidden) awayEdge = true; }); } catch (e) {}
function awayGap() { if (!awayEdge) return false; awayEdge = false; return true; }
function sampleWitness() {
const w = { sc: '', ph: '' };
try { if (window.__mochiDeskScene) w.sc = window.__mochiDeskScene().txt.slice(0, 160); } catch (e) {}
try {
const l = window.__mochiPhaseLog || [], o = [];
for (let i = Math.max(1, l.length - 6); i < l.length; i++) o.push(l[i].tag + '+' + (l[i].t - l[i - 1].t) + 'ms');
w.ph = o.join('|').slice(0, 220);
} catch (e) {}
return w;
}
let perfOn = false;
let perfScrollAt = 0; // #1467：最近一条翻页 scroll 的时刻＝「手势还活着」的心跳，截短判据用它
function perfSample() {
perfScrollAt = Date.now(); // #1467：每条 scroll 都刷新（本函数只在 scroll 里被调）
if (perfOn) return;
perfOn = true;
const gaps = [];
let last = 0;
let hid = 0;
const finish = () => {
perfOn = false;
gaps.sort((a, b) => a - b);
const sum = gaps.reduce((a, b) => a + b, 0);
try {
const _w690 = sampleWitness();
localStorage.setItem(PERF_KEY, JSON.stringify({
t: Date.now(), n: gaps.length, hid: hid,
mean: Math.round(sum / gaps.length),
p90: Math.round(gaps[Math.floor(gaps.length * 0.9)]),
worst: Math.round(gaps[gaps.length - 1]),
cut: gaps.length < PERF_FRAMES ? 1 : 0, // #1467：1＝翻页已停提前收笔（未采满 60 帧）
pages: dotsCache.length, // 圆点数＝桌面页数（随手可得，不额外查 DOM）
sc: _w690.sc, ph: _w690.ph // #1295 现场快照（诊断行随帧耗时一并读出）
}));
} catch (e) {}
};
const tick = (now) => {
if (awayGap()) { hid++; last = 0; requestAnimationFrame(tick); return; } // #1324：跨挂起边界的那一差不算一帧
if (typeof document !== 'undefined' && document.hidden) {
hid++;
last = 0;
requestAnimationFrame(tick);
return;
}
if (gaps.length && Date.now() - perfScrollAt > 500) { finish(); return; }
if (last) gaps.push(now - last);
last = now;
if (gaps.length < PERF_FRAMES) { requestAnimationFrame(tick); return; }
finish();
};
requestAnimationFrame(tick);
}
const pageScrollGuard = (function () {
function inkBottom(sl, pageTop) {
const stopAt = sl.clientHeight + 1; // 与调用方那句比较共用同一阈值，早退才等价
let maxB = 0;
const all = sl.querySelectorAll('*');
for (let i = 0; i < all.length; i++) {
const el = all[i];
if (el.firstElementChild) continue;
const r = el.getBoundingClientRect();
const b = r.bottom - pageTop;
if (r.height <= 0 || b <= maxB) continue;
const c = getComputedStyle(el);
if (c.display === 'none' || c.visibility === 'hidden') continue;
if (c.position === 'absolute' || c.position === 'fixed') continue;
maxB = b;
if (maxB > stopAt) return maxB; // 已经证明「有看得见的内容越过可视底」＝不用再扫
}
return maxB;
}
const verdicts = new WeakMap();
let timer = null, retries = 0, forceQueued = false;
function later(ms, force) {
if (force) forceQueued = true;
clearTimeout(timer);
timer = setTimeout(function () { const f = forceQueued; forceQueued = false; run(f); }, ms);
}
function run(force) {
const slides = getSlides();
let skipped = false;
for (let i = 0; i < slides.length; i++) {
const sl = slides[i];
if (!sl.clientHeight || getComputedStyle(sl).visibility === 'hidden') { skipped = true; continue; }
const sh = sl.scrollHeight, ch = sl.clientHeight, over = sh - ch;
const seen = verdicts.get(sl);
let blind;
if (!force && seen && seen.sh === sh && seen.ch === ch) {
blind = seen.blind; // 几何没变＝裁决没变，省掉整棵子树
} else {
try { if (window.__mochiPhase) window.__mochiPhase('desk-guard'); } catch (e0) {}
blind = over > 0 && inkBottom(sl, sl.getBoundingClientRect().top - sl.scrollTop) <= sl.clientHeight + 1;
verdicts.set(sl, { sh: sh, ch: ch, blind: blind });
}
if (blind) {
if (sl.style.overflowY !== 'hidden') sl.style.overflowY = 'hidden';
if (sl.scrollTop) sl.scrollTop = 0;
} else {
if (sl.style.overflowY) sl.style.overflowY = '';   // 回落到 CSS 的 auto
if (over <= 0 && sl.scrollTop) sl.scrollTop = 0;
}
}
if (skipped && retries < 8) { retries++; later(800); } else if (!skipped) retries = 0;
}
return { run: run, later: later };
})();
pageScrollGuard.run(true);
pages.addEventListener('scroll', () => pageScrollGuard.later(300), true);
pages.addEventListener('load', () => pageScrollGuard.later(400), true);
window.addEventListener('resize', () => pageScrollGuard.later(120, true));
document.addEventListener('visibilitychange', () => { if (!document.hidden) pageScrollGuard.later(80); });
const textOnlyChurn = function (muts) {
if (!muts || !muts.length) return false;
for (let i = 0; i < muts.length; i++) {
const m = muts[i];
for (let j = 0; j < m.addedNodes.length; j++) if (m.addedNodes[j].nodeType !== 3) return false;
for (let j = 0; j < m.removedNodes.length; j++) if (m.removedNodes[j].nodeType !== 3) return false;
}
return true;
};
try {
new MutationObserver((muts) => pageScrollGuard.later(400, !textOnlyChurn(muts))).observe(pages, { childList: true, subtree: true });
} catch (e) {}
try { document.addEventListener('mochi-restore-done', () => pageScrollGuard.later(400, true)); } catch (e) {}
pageScrollGuard.later(900, true);
setTimeout(() => pageScrollGuard.run(true), 2600);
const SW_KEY = 'xy-home-v2:__diag-swperf';
const SW_FRAMES = 30;
function swSample() {
if (swOn) return;
const now943 = Date.now();
if (now943 - (swSample.last || 0) < 300000) return;
swSample.last = now943;
swOn = true;
const gaps = [];
let last = 0, hid = 0;
const swT0 = Date.now(); // #1467：切回桌面的墙钟起点
const finish = () => {
swOn = false;
gaps.sort((a, b) => a - b);
const sum = gaps.reduce((a, b) => a + b, 0);
const _w884 = sampleWitness();
try {
localStorage.setItem(SW_KEY, JSON.stringify({
t: Date.now(), n: gaps.length, hid: hid,
mean: Math.round(sum / gaps.length),
p90: Math.round(gaps[Math.floor(gaps.length * 0.9)]),
worst: Math.round(gaps[gaps.length - 1]),
cut: gaps.length < SW_FRAMES ? 1 : 0, // #1467：1＝切页窗口已过提前收笔
sc: _w884.sc, ph: _w884.ph // #1295 现场快照（切回桌面那一刀当时壁纸/模糊/近操作是什么）
}));
} catch (e) {}
};
const tick = (now) => {
if (document.hidden || awayGap()) { hid++; last = 0; requestAnimationFrame(tick); return; } // #1324：同上，挂起期那一段不记进样本
if (gaps.length && Date.now() - swT0 > 2500) { finish(); return; }
if (last) gaps.push(now - last);
last = now;
if (gaps.length < SW_FRAMES) { requestAnimationFrame(tick); return; }
finish();
};
requestAnimationFrame(tick);
}
let swOn = false;
let rafId = 0;
let settleTimer = null;
let swipeBlurTimer = null; // #976：滑页暂停壁纸模糊的收尾计时
let _swBlurPh = null;
function syncFrame() {
rafId = 0;
sync();
}  pages.addEventListener('scroll', () => {
if (!rafId) rafId = requestAnimationFrame(syncFrame);
perfSample(); // #690：翻页现场记一段帧耗时（静止时不跑）
try {
const bph = _swBlurPh || (_swBlurPh = document.querySelector('.phone'));
if (bph && bph.classList.contains('desk-blur-on')) {
document.documentElement.classList.add('desk-swiping');
clearTimeout(swipeBlurTimer);
swipeBlurTimer = setTimeout(function () { document.documentElement.classList.remove('desk-swiping'); }, 150);
}
} catch (e0) {}
clearTimeout(settleTimer);
settleTimer = setTimeout(sync, 80);
}, { passive: true });
pages.addEventListener('touchstart', function () { lastUserSwipeTs = Date.now(); swipeWarm(); }, { passive: true });
document.getElementById('desktop-dots').addEventListener('click', (e) => {
const dot = e.target.closest('.dot');
if (!dot) return;
go(getDots().indexOf(dot));
});
window.addEventListener('resize', () => {
refreshCache();
gapCache = null; // #1301：作废点从 refreshCache 挪到这里——视口变了页宽与媒体查询都可能变
if (pages.clientWidth) snapToIdx();
});
const DESK_COLD_MS = 60000;
let deskColdT = 0;
function setDeskCold(on) {
let cur = false;
try { cur = document.documentElement.classList.contains('desk-layer-cold'); } catch (e0) { return; }
if (cur === !!on) return;
try { document.documentElement.classList.toggle('desk-layer-cold', !!on); } catch (e1) {}
try { if (window.__mochiPhase) window.__mochiPhase(on ? 'desk-layer-cold' : 'desk-layer-warm'); } catch (e2) {}
}
function deskColdArm(arm) {
if (deskColdT) { clearTimeout(deskColdT); deskColdT = 0; }
if (!arm) { setDeskCold(false); return; }
if (typeof document !== 'undefined' && document.hidden) return; // 后台期不计时（见上）
deskColdT = setTimeout(function () { deskColdT = 0; setDeskCold(true); }, DESK_COLD_MS);
}
const phonePage = document.getElementById('page-phone');
if (phonePage) {
const mo = new MutationObserver(() => {
if (phonePage.hidden) { deskColdArm(true); return; }
deskColdArm(false);
if (pages.clientWidth) {
refreshCache();
sync(); // #1466：先按真实落点校正 idx 再落位——回桌面那一刻若 idx 因滚动事件被节流而陈旧，旧序会照陈旧值把 scrollLeft 写回别的页＝「自己弹回去」；sync 只切圆点不写滚动位，先它一步零成本
snapToIdx(); // #1301：已经在位就不写（旧写法每次切回桌面必写一次＝把同步布局压进这一帧）
sync();
pageScrollGuard.later(60); // #989：回桌面复核一次（残留滚动量在进桌面当帧就修掉）
swSample(); // #884：从聊天/其他页切回桌面那一刻现场采一段帧耗时
}
});
mo.observe(phonePage, { attributes: true, attributeFilter: ['hidden'] });
document.addEventListener('visibilitychange', function () {
if (document.hidden) return;
if (phonePage.hidden) deskColdArm(true); else deskColdArm(false);
});
deskColdArm(!!phonePage.hidden);
}
window.deskRebuild = function () {
const slides = getSlides();
if (slides.length && !(lastUserSwipeTs && Date.now() - lastUserSwipeTs < 1200)) {
const want1466 = Math.max(0, Math.min(slides.length - 1, deskIdxSaved()));
if (want1466 !== idx) idx = want1466;
}
idx = Math.max(0, Math.min(Math.max(slides.length - 1, 0), idx));
const dotsBox = document.getElementById('desktop-dots');
if (dotsBox) {
dotsBox.innerHTML = '';
for (let i = 0; i < slides.length; i++) {
const d = document.createElement('span');
d.className = 'dot' + (i === idx ? ' active' : '');
dotsBox.appendChild(d);
}
}
refreshCache();
gapCache = null; // #1301：增删页＝结构性变更点，gap 在此作废（refreshCache 已不再顺手清）
if (pages.clientWidth) {
pages.scrollLeft = idx * pageStep();
sync();
}
};
refreshCache();
sync();
window.deskGo = go;
window.deskIdx = function () { return idx; };
window.__deskSlideDiag = function () {
return { idx: idx, n: Math.max(dotsCache.length, getSlides().length), sl: pages.scrollLeft, warm: pages.classList.contains('swipe-warm') };
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("desktop-slider.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("desktop-slider.js"); try { console.error("[JS] desktop-slider.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[desktop-slider.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/quote-cards.js ===== */
(function () { try {
(function () {
const uid = window.activePrefix();
const store = window.activeStore();
const KEY = 'quote-cards';
const DEF_KEY = 'quote-cards-default';
function getUseDefault() {
const v = store.get(DEF_KEY);
return v === null ? true : v === '1';
}
function isQuoteOff(q) { return store.get('quote-off:' + q) === '1'; }
function setQuoteOff(q, off) { store.set('quote-off:' + q, off ? '1' : '0'); }
const DEFAULT_QUOTES = [
'我偏爱你', '我只对你这样', '过来，让我抱一下', '别走，再陪我一会儿',
'你是我的例外', '今天也很喜欢你', '你在，我就安心', '我舍不得你',
'我想和你待久一点', '你是我想留下的人', '我想把你留在身边', '你可以一直依赖我',
'不用猜，我就是喜欢你', '你对我很重要', '来我身边', '我想一直站在你这边',
'你可以多依赖我一点', '我喜欢你看着我的时候', '我喜欢你待在我身边', '你来了，我就不想走了',
'再靠近一点', '让我抱抱你', '今天也想见你', '我想陪着你',
'我希望你一直在', '你可以把我当成你的归处', '我想成为你最先想到的人', '我想把我的偏爱都给你',
'你不用和任何人比较', '在我这里，你一直是特别的', '我怎么可能舍得丢下你', '你回来，我就高兴',
'我等你，不是因为没事做', '我只是想陪你', '我喜欢你需要我的样子', '你不用一个人撑着',
'累了就来找我', '不管什么时候，你都可以来找我', '我想听你多说一会儿', '我还想和你聊很久',
'今天也想把时间留给你', '我有很多话想告诉你', '其实我一直都在想你', '你不在的时候，我会想你',
'我喜欢你在我身边的感觉', '只要是你，久一点也没关系'
];
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2000);
}
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
(function cleanLegacyPresetInCustom() {
try {
const MK = 'quote-mine-clean-v1';
if (store.get(MK) === '1') return;
let raw = null;
try { raw = JSON.parse(store.get(KEY) || 'null'); } catch (e) { raw = null; }
if (Array.isArray(raw)) {
const cleaned = raw.filter(x => {
const t = x && typeof x === 'object' ? x.t : x;
return !(t != null && DEFAULT_QUOTES.indexOf(String(t)) >= 0);
});
if (cleaned.length !== raw.length) store.set(KEY, JSON.stringify(cleaned));
}
store.set(MK, '1');
} catch (e) {}
})();
const GRP_KEY = 'quote-cards-groups';
function getGroups() {
try {
const v = JSON.parse(store.get(GRP_KEY) || 'null');
if (Array.isArray(v)) return v;
} catch (e) {}
return [];
}
function saveGroups(groups) { store.set(GRP_KEY, JSON.stringify(groups)); }
function hasCustom() {
try {
const v = JSON.parse(store.get(KEY) || 'null');
return Array.isArray(v) && v.length > 0;
} catch (e) { return false; }
}
function getQuotes() {
try {
const v = JSON.parse(store.get(KEY) || 'null');
if (Array.isArray(v) && v.length) return v.map(x => typeof x === 'string' ? x : (x && x.t != null ? String(x.t) : null)).filter(Boolean);
} catch (e) {}
return DEFAULT_QUOTES.slice();
}
function getCustom() {
try {
const v = JSON.parse(store.get(KEY) || 'null');
if (Array.isArray(v)) return v.map(x => typeof x === 'string' ? { t: x } : (x && typeof x === 'object' && x.t != null ? x : null)).filter(Boolean);
} catch (e) {}
return [];
}
let qcQueue = [], qcBusy = false, qcTry = 0, qcAuth = false;
function qcFullKey() { return (window.activePrefix ? window.activePrefix() : 'xy-home-v2:default') + ':' + KEY; }
function qcRun() {
const ops = qcQueue; qcQueue = [];
let out = getCustom();
try { ops.forEach(op => { const r = op(out); if (Array.isArray(r)) out = r; }); } catch (e) { return false; }
store.set(KEY, JSON.stringify(out));
try { renderMineList(); updateEntryCount(); } catch (e) {}
return true;
}
function qcFlush() {
if (qcBusy || !qcQueue.length) return;
if (!window.xyPackageEmptyRead || !window.xyPackageEmptyRead(store, KEY) || qcAuth) { qcRun(); return; }
if (!window.idbHydrateKey) { qcRun(); return; } // 没有 IDB 这一层＝同步层就是全部真相
qcBusy = true;
window.idbHydrateKey(qcFullKey()).then(ok => {
qcBusy = false;
if (ok === false) {
if (qcTry < 4) {
qcTry++;
try { window.__qcBlindHold = (window.__qcBlindHold || 0) + 1; } catch (e) {}
setTimeout(qcFlush, 1500 * qcTry);
} else { qcQueue = []; try { window.__qcBlindDrop = (window.__qcBlindDrop || 0) + 1; } catch (e2) {} }
return;
}
qcAuth = true; // true＝库里那一本已灌回同步层；null＝健康连接确认没有——两者之后「空」才是答案
qcTry = 0; qcFlush();
}, () => {
qcBusy = false;
if (qcTry < 4) {
qcTry++;
try { window.__qcBlindHold = (window.__qcBlindHold || 0) + 1; } catch (e) {}
setTimeout(qcFlush, 1500 * qcTry);
} else { qcQueue = []; try { window.__qcBlindDrop = (window.__qcBlindDrop || 0) + 1; } catch (e2) {} }
});
}
function qcWrite(op) {
qcQueue.push(op);
qcFlush();
return !qcQueue.length;
}
window.getQuoteOfDay = function () {
const useDefault = getUseDefault();
const custom = getCustom();
let quotes = null;
if (useDefault) quotes = (custom.length ? custom.map(c => c.t) : DEFAULT_QUOTES.filter(q => !isQuoteOff(q))).filter(q => !isQuoteOff(q));
else quotes = custom.map(c => c.t).filter(q => !isQuoteOff(q)); // 只用自己的
if (!quotes.length) return '';
const d = new Date();
const today = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
const seedBase = today + '|' + (window.activePrefix ? window.activePrefix() : 'default');
let hash = 0;
for (let i = 0; i < seedBase.length; i++) hash = (hash * 31 + seedBase.charCodeAt(i)) >>> 0;
return quotes[hash % quotes.length];
};
window.quoteCardCount = function () { return getQuotes().length; };
function isDefaultQuote(q) { return DEFAULT_QUOTES.indexOf(q) >= 0; }
function updateEntryCount() {
const useDefault = getUseDefault();
const custom = getCustom();
const sysN = useDefault ? DEFAULT_QUOTES.filter(q => !isQuoteOff(q)).length : 0;
const cnt = document.getElementById('cc-quote-count');
if (cnt) cnt.textContent = sysN;
const cntM = document.getElementById('cc-quote-count-mine');
if (cntM) cntM.textContent = custom.length;
}
window.quoteCardsRefreshCounts = updateEntryCount;
function renderSysList() {
const el = document.getElementById('cq-sys-list');
if (!el) return;
const useDefault = getUseDefault();
const defEl = document.getElementById('cq-default');
if (defEl) defEl.checked = useDefault;
el.innerHTML = '';
if (!useDefault) {
const tip = document.createElement('div');
tip.className = 'ta-empty';
tip.textContent = '系统预设情话已关闭（桌面今日情话只从「我的添加」里抽取）。开启上方开关即可恢复使用。';
el.appendChild(tip);
return;
}
DEFAULT_QUOTES.forEach(q => {
const off = isQuoteOff(q);
const row = document.createElement('div');
row.className = 'tc-qrow' + (off ? ' off' : '');
row.innerHTML = '<div class="tc-qmain"><div class="tc-qtext">' + esc(q) + ' <span class="tc-known">系统</span></div></div>';
const lab = document.createElement('label');
lab.className = 'toggle ccard-toggle';
lab.innerHTML = '<input type="checkbox"' + (off ? '' : ' checked') + '><span class="tk"></span>';
lab.querySelector('input').addEventListener('change', () => {
const nowOff = !lab.querySelector('input').checked;
setQuoteOff(q, nowOff);
renderSysList();
updateEntryCount();
const s = String(q == null ? '' : q);
toast((nowOff ? '已关闭：' : '已开启：') + (s.length > 18 ? s.slice(0, 18) + '…' : s));
});
row.appendChild(lab);
el.appendChild(row);
});
}
function renderMineList() {
const el = document.getElementById('cq-mine-list');
if (!el) return;
const groups = getGroups();
const custom = getCustom();
let html = '';
html += '<div class="mg-grp-row"><button class="cc-tool mg-grp-add"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px;vertical-align:-2px;margin-right:4px"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>新建分组</button></div>';
if (!custom.length && !groups.length) {
html += '<div class="ta-empty">暂未添加自定义情话，可在上方批量输入（每行一句）。</div>';
el.innerHTML = html;
bindCqGroupOps();
return;
}
groups.forEach(g => {
const arr = custom.filter(x => x.grp === g.id);
html += '<div class="cal-card glass mg-block">' +
'<div class="cal-card-title mg-title"><span class="mg-name">' + esc(g.name) + '</span><span class="mg-cnt">(' + arr.length + ')</span>' +
'<span class="mg-ops"><button class="mg-op" data-g="' + esc(g.id) + '" data-op="rn" title="重命名">✎</button><button class="mg-op" data-g="' + esc(g.id) + '" data-op="rm" title="删除分组">✕</button></span></div>' +
(arr.length ? arr.map(x => cqItemHtml(x, custom.indexOf(x))).join('') : '<div class="ta-empty">这个分组还没有内容</div>') +
'</div>';
});
const ungrouped = custom.filter(x => !x.grp);
html += '<div class="cal-card glass mg-block mg-ungrouped"><div class="cal-card-title mg-title"><span class="mg-name">未分组</span><span class="mg-cnt">(' + ungrouped.length + ')</span></div>';
if (!ungrouped.length) html += '<div class="ta-empty">暂无未分组情话，可在上方批量输入</div>';
html += ungrouped.map(x => cqItemHtml(x, custom.indexOf(x))).join('');
html += '</div>';
el.innerHTML = html;
el.querySelectorAll('.ta-del').forEach(b => {
b.addEventListener('click', () => {
const target = getCustom()[Number(b.dataset.idx)];
if (!target) return;
const landed = qcWrite(function (arr) {
let gone = false;
return arr.filter(x => {
if (!gone && x.t === target.t && String(x.grp || '') === String(target.grp || '')) { gone = true; return false; }
return true;
});
});
toast(landed ? '已删除' : '正在取回本地库存，稍等会自动删除');
});
});
bindCqGroupOps();
}
function cqItemHtml(x, idx) {
return '<div class="tc-qrow"><div class="tc-qmain"><div class="tc-qtext">' + esc(x.t) + '</div></div>' +
'<button class="ta-del" data-idx="' + idx + '">✕</button></div>';
}
function bindCqGroupOps() {
const wrap = document.getElementById('cq-mine-list');
if (!wrap) return;
wrap.querySelectorAll('.mg-grp-add').forEach(b => {
if (b.__bound) return;
b.__bound = true;
b.addEventListener('click', () => {
const groups = getGroups();
window.cardGroups.addFlow(groups, g => {
if (!g) return;
saveGroups(groups);
refreshGrpSelect();
renderMineList();
toast('已新建分组「' + g.name + '」');
});
});
});
wrap.querySelectorAll('.mg-op').forEach(b => {
if (b.__bound) return;
b.__bound = true;
b.addEventListener('click', () => {
const groups = getGroups();
const gid = b.dataset.g;
const g = groups.find(x => x.id === gid);
if (!g) return;
if (b.dataset.op === 'rn') {
window.cardGroups.renameFlow(g, groups, name => {
if (!name) return;
saveGroups(groups);
refreshGrpSelect();
renderMineList();
toast('分组已重命名');
});
} else if (b.dataset.op === 'rm') {
window.cardGroups.removeFlow(g.name, ok => {
if (!ok) return;
const landed = qcWrite(function (arr) {
arr.forEach(x => { if (x.grp === gid) x.grp = ''; });
return arr;
});
saveGroups(groups.filter(x => x.id !== gid));
refreshGrpSelect();
if (!landed) toast('正在取回本地库存，稍等会自动清除该组内容');
renderMineList();
toast('已删除分组「' + g.name + '」');
});
}
});
});
}
function refreshGrpSelect() {
if (!window.cardGroups) { setTimeout(refreshGrpSelect, 50); return; }
const grpSel = document.getElementById('cq-batch-grp');
if (!grpSel) return;
const groups = getGroups();
grpSel.innerHTML = window.cardGroups.grpOnlyOptsHtml(groups, grpSel.value);
window.cardGroups.bindNewGrp(grpSel, groups, function () { saveGroups(groups); });
}
let curTab = 'sys';
function switchTab(tab) {
curTab = tab;
const tabsWrap = document.getElementById('cq-tabs');
if (tabsWrap) tabsWrap.querySelectorAll('.cc-tab').forEach(t => t.classList.toggle('sel', t.dataset.tab === tab));
const sysPanel = document.getElementById('cq-sys-panel');
const minePanel = document.getElementById('cq-mine-panel');
if (sysPanel) sysPanel.hidden = tab !== 'sys';
if (minePanel) minePanel.hidden = tab !== 'mine';
if (tab === 'sys') renderSysList(); else renderMineList();
}
const batchAdd = document.getElementById('cq-batch-add');
if (batchAdd) {
refreshGrpSelect();
batchAdd.addEventListener('click', () => {
const ta = document.getElementById('cq-batch');
const raw = ta ? ta.value : '';
const items = raw.split('\n').map(s => s.trim()).filter(Boolean);
if (!items.length) { toast('请输入内容，每行一句'); return; }
const grpSel = document.getElementById('cq-batch-grp');
const parsed = window.cardGroups.parseCatVal(grpSel ? grpSel.value : '');
if (!parsed) { toast('请先选择分组'); return; }
const landed = qcWrite(function (arr) {
items.forEach(it => {
const x = { t: it };
if (parsed.grp) x.grp = parsed.grp;
arr.push(x);
});
return arr;
});
if (ta) ta.value = '';
renderMineList();
updateEntryCount();
toast(landed ? '已添加 ' + items.length + ' 句今日情话' : '正在取回本地库存，稍等会自动添加 ' + items.length + ' 句');
});
}
const cqNewGrp = document.getElementById('cq-new-grp');
if (cqNewGrp) {
cqNewGrp.addEventListener('click', () => {
const groups = getGroups();
window.cardGroups.addFlow(groups, g => {
if (!g) return;
saveGroups(groups);
refreshGrpSelect();
renderMineList();
toast('已新建分组「' + g.name + '」');
});
});
}
const cqDefault = document.getElementById('cq-default');
if (cqDefault) {
cqDefault.addEventListener('change', () => {
store.set(DEF_KEY, cqDefault.checked ? '1' : '0');
renderSysList();
updateEntryCount();
toast(cqDefault.checked ? '系统预设情话已开启' : '系统预设情话已关闭（仅用你添加的情话）');
});
}
const tabsWrap = document.getElementById('cq-tabs');
if (tabsWrap) {
tabsWrap.querySelectorAll('.cc-tab').forEach(tab => {
tab.addEventListener('click', () => switchTab(tab.dataset.tab));
});
}
const liQuote = document.getElementById('li-quote-cards');
const quotePage = document.getElementById('page-quote-cards');
if (liQuote && quotePage) {
liQuote.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
quotePage.hidden = false;
const tw = document.getElementById('cq-tabs'); if (tw) tw.style.display = 'none';
switchTab('sys');
});
}
const liQuoteMine = document.getElementById('li-quote-cards-mine');
if (liQuoteMine && quotePage) {
liQuoteMine.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
quotePage.hidden = false;
const tw = document.getElementById('cq-tabs'); if (tw) tw.style.display = 'none';
switchTab('mine');
});
}
const quoteBack = document.getElementById('quote-cards-back');
if (quoteBack) {
quoteBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-chatcard');
if (home) home.hidden = false;
});
}
switchTab('sys');
updateEntryCount();
window.__cardSearchFns = window.__cardSearchFns || [];
window.__cardSearchFns.push({ name: '桌面今日情话', fn: function (kw) {
const out = [];
try {
(DEFAULT_QUOTES || []).forEach(function (q) { if (q && String(q).toLowerCase().indexOf(kw) >= 0) out.push({ t: String(q), cat: '系统预设' }); });
(getCustom() || []).forEach(function (x) { const txt = x && x.t ? x.t : ''; if (txt && txt.toLowerCase().indexOf(kw) >= 0) out.push({ t: txt, cat: '我的添加' }); });
} catch (e) {}
return out;
} });
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("quote-cards.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("quote-cards.js"); try { console.error("[JS] quote-cards.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[quote-cards.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/personalize.js ===== */
(function () { try {
(function () {
const uid = window.activePrefix();
const store = window.activeStore();
const gStore = window.xyStore('xy-home-v2'); // v3.9.x：fish-log 全局累计（跨所有联系人按自然日去重）
const DESK_IMG_SIZES = { s: 40, m: 70, l: 100 };
let viewerBound = false;
const syncPageHint = (slide) => {
if (!slide) return;
const hint = slide.querySelector('.desk-page-hint');
if (!hint) return;
const hasContent = Array.prototype.slice.call(slide.querySelectorAll('[data-desk-widget]')).some(n => !(n.classList.contains('app-grid') && !n.querySelector('.app'))) ||
!!slide.querySelector('[data-desk-image]') || !!slide.querySelector('[data-desk-text]') || !!slide.querySelector('[data-desk-countdown]');
hint.style.display = hasContent ? 'none' : '';
};
const ingestTo = (src, opts) => (window.mochiImgCompressTo ? window.mochiImgCompressTo(src, opts)
: (toast('图片处理组件没加载上（缓存过旧或离线），请重新打开页面再试'), Promise.resolve(null)));
function compressImage(src, maxSide) {
return ingestTo(src, { maxSide: maxSide, tag: 'pz-' + maxSide });
}
function compressImageFit(src, maxSide, limit) {
return ingestTo(src, { maxSide: maxSide, byteLimit: limit, tag: 'pzfit-' + maxSide });
}
function phoneBgMaxSide() {
const dpr = Math.max(1, window.devicePixelRatio || 1);
const h = (window.screen && window.screen.height) || 1920;
return Math.min(2880, Math.max(2160, Math.round(h * dpr)));
}
const BG_SAFE_LIMIT = 6 * 1024 * 1024;
const IMG_SAFE_LIMIT = 500 * 1024;
const BG_HARD_LIMIT = 12 * 1024 * 1024;
const sanitizeBg = (key, limit) => {
const v = store.get(key);
if (v && typeof v === 'string' && v.length > limit) {
if (v.length > BG_HARD_LIMIT) { try { store.remove(key); } catch (e) {} }
return null;
}
return v;
};
function applyAvatar(id, key) {
const box = document.getElementById(id);
if (!box) return;
const ring = box.querySelector('.ring');
let saved = store.get(key);
if (saved && saved.length > 500 * 1024) {
try { if (saved.length > 12 * 1024 * 1024) store.remove(key); } catch (e) {}
saved = null;
}
if (saved && ring) {
ring.innerHTML = '';
const img = document.createElement('img');
img.src = saved;
img.alt = '';
ring.appendChild(img);
} else if (ring) {
ring.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.5-6 8-6s8 2 8 6"/></svg>';
}
}
let avatarPickCb = null;
const avatarPickInput = document.createElement('input');
avatarPickInput.type = 'file'; avatarPickInput.accept = 'image/*';
avatarPickInput.id = 'mochi-avatar-pick';
avatarPickInput.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:1;margin:0;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;';
document.body.appendChild(avatarPickInput);
function avatarPickFile(f, cb) {
if (!f) return;
const reader = new FileReader();
reader.onload = () => {
compressImage(reader.result, 256).then(data => {
if (!data) { toast('图片过大、格式不支持或读取超时，请换一张小图'); return; }
if (cb) cb(data);
});
};
reader.onerror = () => toast('图片读取失败，请重试');
reader.readAsDataURL(f);
}
avatarPickInput.onchange = () => {
const f = avatarPickInput.files && avatarPickInput.files[0];
avatarPickInput.value = ''; // 允许重选同一文件
if (!f) return;
const cb = avatarPickCb; avatarPickCb = null;
avatarPickFile(f, cb);
};
function bindAvatar(id, key) {
const box = document.getElementById(id);
if (!box) return;
applyAvatar(id, key);
if (window.mochiFilePickLabel) window.mochiFilePickLabel(box, avatarPickInput);
const applyData = (data) => {
const ring = box.querySelector('.ring');
if (ring) {
ring.innerHTML = '';
const img = document.createElement('img');
img.src = data;
img.alt = '';
ring.appendChild(img);
}
store.set(key, data);
};
if (window.mochiFilePickSurface) {
window.mochiFilePickSurface(box, {
id: 'mochi-avatar-tap-' + id,
accept: 'image/*',
onFiles: (files) => { avatarPickFile(files && files[0], applyData); }
});
}
box.addEventListener('click', (e) => {
e.stopPropagation();
avatarPickCb = applyData;
var _fallback = () => { window.mochiFilePickFire(avatarPickInput, { onFail: () => { avatarPickCb = null; toast('无法打开相册，请重试'); } }); };
if (window.mochiFilePickGuard) window.mochiFilePickGuard(avatarPickInput, _fallback);
else _fallback();
});
}
bindAvatar('avatar-user', 'avatar-user');
bindAvatar('avatar-partner', 'avatar-partner');
window.applyAvatars = function () {
applyAvatar('avatar-user', 'avatar-user');
applyAvatar('avatar-partner', 'avatar-partner');
try {
if (window.fillAvatar) {
window.fillAvatar('chat-user-av', 'cs-avatar-user');
window.fillAvatar('chat-partner-av', 'cs-avatar-partner');
}
} catch (e) {}
};
try {
document.addEventListener('mochi-restore-done', function () {
window.applyAvatars();
try { syncFishUI(); } catch (e) {}
try { if (!gStore.get('fish-log-global-migrated')) migrateFishLogGlobal(true); } catch (e) {}
try { updateFishDays(); } catch (e) {}
try { restoreAppIcons(); } catch (e) {}
try { restoreTabbarIcons(); } catch (e) {} // #769h1 回填后重绘底部栏
try { restoreAppIconOrder(); } catch (e) {}
try { applyBgVisibility(); } catch (e) {}
try { refreshDeskVisuals(); } catch (e) {}
try { rescueDeskVisuals(); } catch (e) {}
try { paintDeskNames(); } catch (e) {} // #1358a 这一行在「回填完成后重绘」清单里：删掉它＝库里那一份昵称整场不上屏
setTimeout(function () {
try { refreshDeskVisuals(); } catch (e) {}
}, 1800);
});
} catch (e) {}
window.mochiParsePastedJSON = function (raw) {
const t0 = String(raw == null ? '' : raw);
let lastErr = null;
const ok = (s) => {
try {
const d = JSON.parse(s);
if (d && typeof d === 'object' && !Array.isArray(d)) return d;
lastErr = new Error('内容不是方案对象');
} catch (e) { lastErr = e; }
return null;
};
let d = ok(t0); if (d) return d;
const t1 = t0.replace(/[\uFEFF\u200B-\u200F\u2060\u202A-\u202E]/g, '').replace(/\u00A0/g, ' ').trim();
d = ok(t1); if (d) return d;
const a = t1.indexOf('{'), b = t1.lastIndexOf('}');
if (a >= 0 && b > a) { d = ok(t1.slice(a, b + 1)); if (d) return d; }
const scanNorm = (s) => {
let out = '', inStr = false, esc = false;
for (let i = 0; i < s.length; i++) {
let c = s[i];
if (inStr) {
out += c;
if (esc) esc = false;
else if (c === '\\') esc = true;
else if (c === '"') inStr = false;
} else {
if (c === '"') { inStr = true; out += c; continue; }
if (c === '，' || c === '、') c = ',';
else if (c === '：') c = ':';
else if (c === '｛') c = '{';
else if (c === '｝') c = '}';
else if (c === '［') c = '[';
else if (c === '］') c = ']';
if (c === ',') {
let j = i + 1;
while (j < s.length && /\s/.test(s[j])) j++;
if (j < s.length && (s[j] === '}' || s[j] === ']' || s[j] === '｝' || s[j] === '］')) continue;
}
out += c;
}
}
return out;
};
const hasDq = t1.indexOf('"') >= 0;
const variants = hasDq ? [t1] : [t1.replace(/[“”＂‟〝〞]/g, '"'), t1];
for (let k = 0; k < variants.length; k++) {
d = ok(scanNorm(variants[k])); if (d) return d;
const a2 = variants[k].indexOf('{'), b2 = variants[k].lastIndexOf('}');
if (a2 >= 0 && b2 > a2) { d = ok(scanNorm(variants[k].slice(a2, b2 + 1))); if (d) return d; }
}
const htmlLike = /<!doctype\s*html|<html[\s>]|<body[\s>]|<textarea[\s>]/i.test(t1);
if (htmlLike) {
const ent = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0*39;|&apos;/g, "'").replace(/&amp;/g, '&');
const ladder = (s) => {
if (!s || s.indexOf('{') < 0) return null;
let x = ok(s); if (x) return x;
const c1 = ent(s.replace(/[\uFEFF\u200B-\u200F\u2060\u202A-\u202E]/g, '').replace(/\u00A0/g, ' ').trim());
x = ok(c1); if (x) return x;
const a3 = c1.indexOf('{'), b3 = c1.lastIndexOf('}');
if (a3 >= 0 && b3 > a3) { x = ok(c1.slice(a3, b3 + 1)); if (x) return x; }
const v2 = c1.indexOf('"') >= 0 ? [c1] : [c1.replace(/[“”＂‟〝〞]/g, '"'), c1];
for (let k2 = 0; k2 < v2.length; k2++) {
x = ok(scanNorm(v2[k2])); if (x) return x;
const a4 = v2[k2].indexOf('{'), b4 = v2[k2].lastIndexOf('}');
if (a4 >= 0 && b4 > a4) { x = ok(scanNorm(v2[k2].slice(a4, b4 + 1))); if (x) return x; }
}
return null;
};
try {
const re = /<(textarea|pre|script)([^>]*)>([\s\S]*?)<\/\1>/gi;
let mm, bags = [];
while ((mm = re.exec(t1)) !== null) {
if (/^(textarea|pre)$/.test(mm[1].toLowerCase()) || /application\/json/i.test(mm[2])) bags.push(ent(mm[3]));
}
for (let bi = 0; bi < bags.length; bi++) { d = ladder(bags[bi]); if (d) return d; }
} catch (e) {}
try {
const spans = [];
let inStr = false, esc = false, depth = 0, st = -1;
for (let i = 0; i < t1.length; i++) {
const c = t1[i];
if (inStr) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') inStr = false; continue; }
if (c === '"') { inStr = true; continue; }
if (c === '{') { if (depth === 0) st = i; depth++; }
else if (c === '}') { if (depth > 0) { depth--; if (depth === 0 && st >= 0) { if (i - st >= 40) spans.push(t1.slice(st, i + 1)); st = -1; } } }
}
if (spans.length > 1) spans.sort((p, q) => q.length - p.length);
const cap = Math.min(spans.length, 60);
for (let pi = 0; pi < cap; pi++) { d = ladder(spans[pi]); if (d) return d; }
} catch (e) {}
lastErr = new Error('粘贴的是网页不是方案文本：没能从中提取出方案代码。请打开原文件，只复制 { 开头、} 结尾的方案代码（或让对方重新导出 .json 文件）再粘贴');
}
throw (lastErr || new Error('不是有效的方案 JSON'));
};
(function () {
const mask = document.getElementById('modal-mask');
let _modalOpts = null;
const modalBox = mask ? mask.querySelector('.modal') : null;
const title = document.getElementById('modal-title');
const staticEl = document.getElementById('modal-static');
const input = document.getElementById('modal-input');
const textarea = document.getElementById('modal-textarea');
const swatches = document.getElementById('modal-swatches');
const pillsEl = document.getElementById('modal-pills');
const sliderRow = document.getElementById('modal-slider');
const sliderLabel = document.getElementById('modal-slider-label');
const sliderVal = document.getElementById('modal-slider-val');
const sliderRange = document.getElementById('modal-slider-range');
const sliderPreview = document.getElementById('modal-slider-preview');
const sliderPreviewIco = document.getElementById('modal-slider-preview-ico');
const colorInput = document.getElementById('modal-color');
const customBtn = document.getElementById('modal-custom');
const selectEl = document.getElementById('modal-select');
const groupChipsEl = document.getElementById('modal-group-chips');
const fileBtn = document.getElementById('modal-file');
const okBtn = document.getElementById('modal-ok');
const cancelBtn = document.getElementById('modal-cancel');
const copyBtn = document.getElementById('modal-copy');
const exportBtn = document.getElementById('modal-export');
if (!mask || !input) return;
function ceBoxOf(el) {
try {
if (el.__ceBox) return el.__ceBox;
if (el.parentNode) return el.parentNode.querySelector('.ce-box[data-for="' + (el.id || '') + '"]');
} catch (e) {}
return null;
}
function readModalVal(el) {
try { const v = el.value; if (v != null && String(v).length) return String(v); } catch (e) {}
const box = ceBoxOf(el);
if (box) { try { const t = (box.innerText !== undefined ? box.innerText : box.textContent) || ''; if (t.length) return t; } catch (e) {} }
try { return el.value || ''; } catch (e) { return ''; }
}
let cb = null;
let pillList = [];
function buildPills(list, initVal) {
pillClicked = false;
pillVal = initVal !== undefined ? initVal : null;
pillList = (list && list.length) ? list : [];
pillsEl.hidden = !(list && list.length);
pillsEl.innerHTML = '';
if (list && list.length) {
list.forEach(p => {
const b = document.createElement('button');
b.className = 'pill' + (p.value === pillVal ? ' on' : '');
b.textContent = p.label;
b.addEventListener('click', () => {
Array.prototype.forEach.call(pillsEl.children, c => c.classList.remove('on'));
b.classList.add('on');
pillVal = p.value;
pillClicked = true;
if (pillSubmit) {
const _s = _openSeq;
setTimeout(function () { try { fire(); } finally { if (_openSeq === _s) close(); } }, 0);
}
});
pillsEl.appendChild(b);
});
}
}
let pillsOnOk = null;
let pillSubmit = false;
let noInput = false;
let picked = -1;
let customVal = null;
let pillVal = null;
let selectedGroup = null;
let lock = false;
let stayOnce = false;
let sliderCfg = null;
let sliderInitPill = null;
let _openSeq = 0;
let _openedAt = 0;
let pillClicked = false;
window.openModal = function (t, v, fn, opts) {
opts = opts || {};
_modalOpts = opts;
_openSeq++;
_openedAt = Date.now();
if (modalBox) modalBox.classList.toggle('modal--big', !!opts.big);
if (modalBox) modalBox.classList.toggle('modal--warn', !!opts.warn);
if (okBtn) okBtn.textContent = '确定';
stayOnce = false;
pillsOnOk = opts.pillsOnOk || null;
pillSubmit = !!(opts.pillSubmit);
noInput = !!(opts.noInput);
pillClicked = false;
lock = !!(opts.lock);
if (cancelBtn) cancelBtn.hidden = lock;
title.textContent = t;
if (staticEl) {
staticEl.hidden = !opts.staticText;
if (opts.staticEmph) {
const segs = String(opts.staticText || '').split('**');
staticEl.textContent = '';
for (let i = 0; i < segs.length; i++) {
if (!segs[i]) continue;
if (i % 2) {
const key = document.createElement('b');
key.className = 'modal-static-key';
key.textContent = segs[i];
staticEl.appendChild(key);
} else staticEl.appendChild(document.createTextNode(segs[i]));
}
} else staticEl.textContent = opts.staticText || '';
}
input.hidden = noInput || !!opts.textarea;
input.value = v || '';
if (opts.maxlength) input.maxLength = opts.maxlength;
else input.removeAttribute('maxlength');
if ('placeholder' in opts) { try { input.placeholder = opts.placeholder || ''; } catch (e) {} }
var _im = ('inputmode' in opts) ? (opts.inputmode || '') : '';
try { if (_im) input.setAttribute('inputmode', _im); else input.removeAttribute('inputmode'); } catch (e) {}
try { const _b = ceBoxOf(input); if (_b) { if (_im) _b.setAttribute('inputmode', _im); else _b.removeAttribute('inputmode'); } } catch (e) {}
if (textarea) {
textarea.hidden = !opts.textarea;
if (opts.textarea) {
textarea.value = v || '';
textarea.placeholder = opts.textareaPlaceholder || '多行内容';
if (opts.textareaRows) { try { textarea.rows = opts.textareaRows; } catch (e) {} }
}
}
if (selectEl) selectEl.hidden = true;
selectedGroup = null;
if (groupChipsEl) {
groupChipsEl.hidden = !(opts.groups && opts.groups.length);
groupChipsEl.innerHTML = '';
if (opts.groups && opts.groups.length) {
const mk = (value, label) => {
const b = document.createElement('button');
b.type = 'button';
b.className = 'pill' + (value === selectedGroup ? ' on' : '');
b.textContent = label;
b.addEventListener('click', () => {
Array.prototype.forEach.call(groupChipsEl.children, c => c.classList.remove('on'));
b.classList.add('on');
selectedGroup = value;
});
return b;
};
groupChipsEl.appendChild(mk(null, '导入到新分组（按【组名】识别）'));
opts.groups.forEach(g => groupChipsEl.appendChild(mk(g, g)));
}
}
if (fileBtn) {
fileBtn.hidden = !opts.txtImport;
fileBtn.onclick = () => {
window.mochiFilePick({
id: 'dev-modal-file-pick',
accept: window.mochiDataPickAccept + ',.txt', // #1413：由单一来源派生（原来手抄那份少 octet-stream＝转存后丢类型的方案文件会灰显）
onFiles: (files) => readTxtInto(files && files[0])
});
};
}
swatches.hidden = !(opts.swatches && opts.swatches.length);
swatches.innerHTML = '';
picked = -1;
customVal = null;
if (opts.swatches && opts.swatches.length) {
opts.swatches.forEach((label, i) => {
const s = document.createElement('span');
s.className = 'sw' + (i === opts.pick ? ' on' : '');
s.style.background = label.color;
s.title = label.label;
s.addEventListener('click', () => {
Array.prototype.forEach.call(swatches.children, c => c.classList.remove('on'));
s.classList.add('on');
picked = i;
customBtn.classList.remove('on');
});
swatches.appendChild(s);
});
}
buildPills(opts.pills, opts.pill);
customBtn.hidden = !opts.colorPicker;
customBtn.classList.remove('on');
if (opts.colorPicker && opts.pick === -2) customBtn.classList.add('on');
if (opts.color) colorInput.value = opts.color;
sliderCfg = (opts.slider && typeof opts.slider === 'object') ? opts.slider : null;
sliderInitPill = pillVal;
if (sliderRow) {
sliderRow.hidden = !sliderCfg;
if (sliderCfg) {
const min = sliderCfg.min != null ? sliderCfg.min : 0;
const max = sliderCfg.max != null ? sliderCfg.max : 100;
const step = sliderCfg.step != null ? sliderCfg.step : 1;
const val = sliderCfg.value != null ? sliderCfg.value : min;
sliderRange.min = min; sliderRange.max = max; sliderRange.step = step;
sliderRange.value = val;
if (sliderLabel) sliderLabel.textContent = sliderCfg.label || '';
if (sliderVal) sliderVal.textContent = val + (sliderCfg.unit || '');
if (sliderPreview) {
sliderPreview.hidden = !sliderCfg.preview;
if (sliderCfg.preview && sliderPreviewIco) sliderPreviewIco.style.borderRadius = val + 'px';
}
if (sliderCfg.onChange) { try { sliderCfg.onChange(val); } catch (e) {} }
}
}
cb = fn;
mask.hidden = false;
if (window.mochiModalPickOkClear) { try { window.mochiModalPickOkClear(); } catch (eP) {} }
const pillPickOf = (v) => {
try {
const list = pillList || [];
for (let i = 0; i < list.length; i++) {
const p = list[i];
if (p && p.pick && p.value === v) return p.pick;
}
} catch (e) {}
return null;
};
const armModalPickLayer = () => {
const byOpts = !!(opts.pickOk && okBtn && window.mochiModalPickOk);
if (!okBtn || !window.mochiModalPickOk) return;
if (window.mochiModalPickOkClear) { try { window.mochiModalPickOkClear(); } catch (eC) {} }
let cfg = byOpts ? opts.pickOk : null;
if (!cfg) {
let first = null;
try { (pillList || []).forEach(p => { if (!first && p && p.pick) first = p.pick; }); } catch (e) {}
if (!first) return;
cfg = {
accept: typeof first.accept === 'string' ? first.accept : 'image/*', // #1413：胶囊给了空串就按空串铺（与 device.js 那两处同一判据）
multiple: !!first.multiple,
entry: first.entry || '',
skipWhen: (v) => !pillPickOf(v),
onFiles: (files, v) => { const pk = pillPickOf(v); if (pk && typeof pk.onFiles === 'function') pk.onFiles(files); }
};
}
try {
window.mochiModalPickOk({
okBtn: okBtn,
accept: cfg.accept || '',
multiple: !!cfg.multiple,
entry: cfg.entry || '',
mode: function () { return pillVal; },
skipWhen: cfg.skipWhen,
onFiles: cfg.onFiles
});
} catch (eP2) {}
};
armModalPickLayer();
setTimeout(() => {
if (noInput) return;
const target = (opts.textarea && textarea) ? textarea : input;
if (!target) return;
const box = ceBoxOf(target);
try { if (box) { box.focus(); return; } } catch (e) {}
try { target.focus(); } catch (e) {}
}, 60);
const ctl = {
stay: function () { stayOnce = true; },
title: function (s) { title.textContent = String(s == null ? '' : s); },
hint: function (s) { if (staticEl) { staticEl.hidden = !s; staticEl.textContent = s || ''; } },
text: function (s) {
if (arguments.length === 0) {
try {
if (textarea && !textarea.hidden) return textarea.value;
if (!input.hidden) return input.value;
} catch (e) {}
return '';
}
try { input.value = s || ''; } catch (e) {}
},
maxLen: function (n) { try { if (n) input.maxLength = n; else input.removeAttribute('maxlength'); } catch (e) {} },
ph: function (s) { try { input.placeholder = s || ''; } catch (e) {} },
okText: function (s) { if (okBtn) okBtn.textContent = s || '确定'; },
focus: function () {
setTimeout(function () {
if (noInput) return;
const b3 = ceBoxOf(input);
try { if (b3) { b3.focus(); return; } } catch (e) {}
try { input.focus(); } catch (e) {}
}, 60);
},
input: function (show) {
noInput = !show;
input.hidden = !show;
if (show) ctl.focus();
},
pills: function (list, initVal) { buildPills(list, initVal); try { armModalPickLayer(); } catch (e) {} },
close: function () { try { close(); } catch (e) {} }
};
if (copyBtn) {
const cfg = opts.copyBtn || null;
copyBtn.hidden = !cfg;
copyBtn.onclick = null;
if (cfg) {
if (cfg.label) copyBtn.textContent = cfg.label;
if (typeof cfg.fn === 'function') {
copyBtn.onclick = function () { try { cfg.fn(ctl); } catch (e) {} };
}
}
}
if (exportBtn) {
const cfg2 = opts.exportBtn || null;
exportBtn.hidden = !cfg2;
exportBtn.onclick = null;
if (cfg2) {
if (cfg2.label) exportBtn.textContent = cfg2.label;
if (typeof cfg2.fn === 'function') {
exportBtn.onclick = function () { try { cfg2.fn(ctl); } catch (e) {} };
}
}
}
const extraBtnEl = document.getElementById('modal-extra');
if (extraBtnEl) {
const cfg3 = opts.extraBtn || null;
extraBtnEl.hidden = !cfg3;
extraBtnEl.onclick = null;
if (cfg3) {
if (cfg3.label) extraBtnEl.textContent = cfg3.label;
if (typeof cfg3.fn === 'function') {
extraBtnEl.onclick = function () { try { cfg3.fn(ctl); } catch (e) {} };
}
}
}
return ctl;
};
customBtn.addEventListener('click', function () {
if (!colorInput) return;
colorInput.hidden = false;
colorInput.style.cssText = 'position:fixed;left:-9999px;top:0;width:40px;height:30px;opacity:0;pointer-events:none;z-index:-1;';
void colorInput.offsetWidth; // 强制回流，确保 iOS 判定该元素已渲染
try { colorInput.click(); } catch (e) { try { colorInput.hidden = true; colorInput.style.cssText = ''; } catch (e2) {} }
});
if (sliderRange) {
sliderRange.addEventListener('input', () => {
if (!sliderCfg) return;
const val = parseInt(sliderRange.value, 10);
if (sliderVal) sliderVal.textContent = val + (sliderCfg.unit || '');
if (sliderPreviewIco) sliderPreviewIco.style.borderRadius = val + 'px';
if (sliderCfg.onChange) { try { sliderCfg.onChange(val); } catch (e) {} }
});
}
colorInput.addEventListener('change', () => {
customVal = colorInput.value;
Array.prototype.forEach.call(swatches.children, c => c.classList.remove('on'));
customBtn.classList.add('on');
picked = -2;
try { colorInput.hidden = true; colorInput.style.cssText = ''; } catch (e) {}
});
function close() {
if (stayOnce) { stayOnce = false; return; } // ctl.stay()：本次确定不关闭，cb 已就地切到下一阶段
try {
var _ae = document.activeElement;
if (_ae && (_ae.tagName === 'INPUT' || _ae.tagName === 'TEXTAREA' || _ae.isContentEditable)
&& mask.contains(_ae)) {
try { _ae.blur(); } catch (eB) {}
}
if (window.mochiKbDismiss) { try { window.mochiKbDismiss(); } catch (eD) {} }
} catch (eC0) {}
mask.hidden = true; cb = null;
if (window.mochiModalPickOkClear) { try { window.mochiModalPickOkClear(); } catch (eP3) {} }
}
function fire() {
try {
const ae = document.activeElement;
if (ae && ae.isContentEditable && mask.contains(ae)) ae.blur();
} catch (e) {}
if (!cb) return;
if (swatches && !swatches.hidden && (picked === -2 || picked >= 0)) {
if (picked === -2 && customVal) { cb(customVal); return; }
if (picked >= 0) { cb(picked); return; }
}
if (sliderRow && !sliderRow.hidden && sliderCfg) {
if (pillsEl && !pillsEl.hidden && pillVal !== sliderInitPill) {
if (pillsOnOk) pillsOnOk(pillVal);
cb(pillVal);
return;
}
cb(parseInt(sliderRange.value, 10));
return;
}
if (pillsEl && !pillsEl.hidden && (pillClicked || noInput)) {
if (pillsOnOk) pillsOnOk(pillVal);
cb(pillVal);
return;
}
if (textarea && !textarea.hidden) { cb(readModalVal(textarea), selectedGroup); return; }
if (swatches.hidden) cb(noInput ? 'ok' : readModalVal(input));
else if (picked === -2 && customVal) cb(customVal);
else if (picked >= 0) cb(picked);
}
if (selectEl) {
selectEl.addEventListener('change', () => { selectedGroup = selectEl.value || null; });
}
function readTxtInto(f) {
if (!f) return;
const reader = new FileReader();
reader.onload = () => {
let txt = '';
try {
const buf = reader.result;
if (buf) {
try {
txt = new TextDecoder('utf-8', { fatal: true }).decode(buf);
} catch (e) {
try {
txt = new TextDecoder('gb18030').decode(buf);
} catch (e2) {
txt = new TextDecoder('utf-8').decode(buf); // 兜底
}
}
}
} catch (e) { txt = String(reader.result || ''); }
if (textarea) textarea.value = txt;
if (_modalOpts && _modalOpts.txtImportAuto) {
try { if (cb) cb(txt); } catch (e) {}
try { close(); } catch (e) {}
}
};
reader.onerror = () => { try { window.toast && window.toast('文件读取失败'); } catch (e) {} };
reader.readAsArrayBuffer(f);
}
okBtn.addEventListener('click', () => {
const _s = _openSeq;
try { fire(); } finally { if (_openSeq === _s) close(); }
});
cancelBtn.addEventListener('click', close);
mask.addEventListener('click', (e) => {
if (e.target !== mask || lock) return;
if (Date.now() - _openedAt < 350) return;
close();
});
input.addEventListener('keydown', (e) => {
if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) {
const _s = _openSeq;
try { fire(); } finally { if (_openSeq === _s) close(); }
}
});
})();
function deskNameText(key) {
const v = store.get(key);
if (v) return v;
return key === 'lbl-partner' ? (window.taWord ? window.taWord() : 'TA') : '我';
}
function paintDeskNames() {
const lu = document.getElementById('lbl-user');
if (lu) lu.textContent = deskNameText('lbl-user');
const lp = document.getElementById('lbl-partner');
if (lp) lp.textContent = deskNameText('lbl-partner');
}
function bindLabel(id, key) {
const el = document.getElementById(id);
if (!el) return;
paintDeskNames();
el.addEventListener('click', (e) => {
e.stopPropagation();
if (window.openModal) {
window.openModal('修改昵称', el.textContent, (v) => {
const val = (v || '').trim();
if (val) {
let oldEff = '';
if (key === 'lbl-partner') oldEff = store.get('cs-lbl-partner') || store.get('lbl-partner') || 'TA';
el.textContent = val;
store.set(key, val);
if (key === 'lbl-partner') {
if (window.renderChatHeader) { try { window.renderChatHeader(); } catch (e) {} }
else { const pname = document.getElementById('chat-partner-name'); if (pname) pname.textContent = val; }
const newEff = store.get('cs-lbl-partner') || store.get('lbl-partner') || 'TA';
if (newEff !== oldEff) { try { if (window.chatSysNickChanged) window.chatSysNickChanged(oldEff); } catch (e) {} }
}
}
}, { maxlength: 12 });
}
});
}
bindLabel('lbl-user', 'lbl-user');
bindLabel('lbl-partner', 'lbl-partner');
try {
document.addEventListener('ta-word-changed', function (ev) {
const id = ev && ev.detail && ev.detail.id;
if (id && id !== (window.__activeCid || 'default')) return;
try { paintDeskNames(); } catch (e) {}
});
} catch (e) {}
const phoneEl = document.querySelector('.phone');
const bgRow = document.getElementById('row-bg-upload');
const bgVal = document.getElementById('bg-val');
const bgRemove = document.getElementById('row-bg-remove');
const bgHome = document.getElementById('page-phone');
const isDesktopFrame = () => !!(window.matchMedia && window.matchMedia('(min-width: 901px)').matches);
const applyBodyBg = (data) => {
try {
const b = document.body;
if (!isDesktopFrame()) { b.style.backgroundImage = ''; return; }
if (data) {
b.style.backgroundImage = 'url("' + data + '")';
b.style.backgroundSize = 'cover';
b.style.backgroundPosition = 'center';
b.style.backgroundAttachment = 'scroll';
} else {
b.style.backgroundImage = '';
b.style.backgroundSize = '';
b.style.backgroundPosition = '';
b.style.backgroundAttachment = '';
}
} catch (e) {}
};
const bgPosOf = () => ({ x: store.get('phone-bg-pos-x') || '50', y: store.get('phone-bg-pos-y') || '50', s: store.get('phone-bg-size') || 'cover' });
let deskBlurPx = 0;           // 当前模糊半径（0~20，bg-blur 键原值）
let deskWallSrc = null;       // 壁纸原图 dataURL（null＝渐变/纯色预设/无壁纸 → 旧滤镜路径）
let deskLayerMode = 'none';   // 图层当前内容形态：'img' 原图壁纸 / 'css' 预设 / 'none'
let deskBlurBaked = null;     // 最近一次烘焙结果（已模糊小图 dataURL）
let deskBlurBakedFor = null;  // 烘焙结果对应的原图（=== 当前 deskWallSrc 才可用）
let deskBlurFallback = false; // true＝当前壁纸烘焙失败 → 维持旧 CSS filter（.desk-blur-on）
let deskBlurBakeSeq = 0;      // 烘焙序号：滑杆连改/换图时迟到的旧结果一律丢弃
let deskBlurTimer = null;
let _sdBlurPh = null; // #1467：.phone 静态锚（template.html 静态节点，#338 同款假设），不再每次开关都全文档查一遍
const setDeskBlurClass = (on) => {
const ph = _sdBlurPh || (_sdBlurPh = document.querySelector('.phone'));
if (ph) ph.classList.toggle('desk-blur-on', !!on);
};
const deskBlurReady = () => deskBlurPx > 0 && deskLayerMode === 'img' && !deskBlurFallback && !!deskBlurBaked && deskBlurBakedFor === deskWallSrc;
const deskBlurRender = () => {
if (deskLayerMode !== 'img') { setDeskBlurClass(deskBlurPx > 0); return; } // 预设/空：旧滤镜路径
setDeskBlurClass(deskBlurPx > 0 && !deskBlurReady()); // 未烘好前原图＋旧滤镜＝始终有糊，不闪清晰裸图
paintBgLayerImage(deskBlurReady() ? deskBlurBaked : deskWallSrc);
};
const deskBlurSchedule = () => {
if (deskBlurTimer) { clearTimeout(deskBlurTimer); deskBlurTimer = null; }
deskBlurRender();
if (deskBlurPx > 0 && deskLayerMode === 'img' && deskWallSrc && deskBlurBakedFor !== deskWallSrc) {
deskBlurTimer = setTimeout(() => { deskBlurTimer = null; deskBlurBake(deskWallSrc, deskBlurPx); }, 120); // 滑杆防抖：逐步触发合并烘焙
}
};
const deskBlurBake = (src, px) => {
const seq = ++deskBlurBakeSeq;
let done = false;
const once = (out) => {
if (done) return; done = true;
if (seq !== deskBlurBakeSeq) return; // 更新的一次改动已发出，本结果作废（由新一轮处理）
if (out && src === deskWallSrc) { deskBlurBaked = out; deskBlurBakedFor = src; deskBlurFallback = false; }
else {
deskBlurBaked = null; deskBlurBakedFor = null; deskBlurFallback = true;
try { if (window.__mochiPhase) window.__mochiPhase('bg-blur-fallback'); } catch (e0) {}
}
deskBlurRender();
};
try {
const img = new Image();
img.onload = () => { try { once(deskBlurCanvas(img, px)); } catch (e) { once(null); } };
img.onerror = () => once(null);
setTimeout(() => once(null), 5000); // 解码挂起（异常内核/巨型 dataURL）→ 判烘焙不可用，回旧路径
img.src = src;
} catch (e) { once(null); }
};
const deskBlurCanvas = (img, px) => {
const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
if (!iw || !ih || !(px > 0)) return null;
const cw = Math.max(6, Math.min(iw, Math.round(950 / px)));
const ch = Math.max(4, Math.round(ih * cw / iw));
const c = document.createElement('canvas'); c.width = cw; c.height = ch;
const g = c.getContext('2d'); if (!g) return null;
g.fillStyle = '#ffffff'; g.fillRect(0, 0, cw, ch); // jpeg 输出：透明 PNG 壁纸白底（全屏背景语义不变）
const m = Math.min(0.12, (px * 1.2) / 380);
g.imageSmoothingEnabled = true;
try { g.imageSmoothingQuality = 'high'; } catch (e) {}
try { if ('filter' in g) g.filter = 'blur(' + (190 / cw).toFixed(2) + 'px)'; } catch (e) {} // 小尺度再轻抹一道去马赛克感（老内核无 ctx.filter 则仅靠降采样，仍成立）
g.drawImage(img, iw * m, ih * m, iw * (1 - 2 * m), ih * (1 - 2 * m), 0, 0, cw, ch);
const out = c.toDataURL('image/jpeg', 0.85);
return out && out.indexOf('data:image') === 0 ? out : null;
};
let bgLayer = null;
const ensureBgLayer = () => {
if (bgLayer || !phoneEl) return bgLayer;
bgLayer = document.createElement('div');
bgLayer.id = 'phone-bg-layer';
bgLayer.style.cssText = 'position:absolute;inset:0;top:0;right:0;bottom:0;left:0;width:100%;height:100%;z-index:1;pointer-events:none;opacity:0;';
phoneEl.insertBefore(bgLayer, phoneEl.firstChild);
return bgLayer;
};
const bgLayerGeom = (l, k) => {
const set = (p, v, imp) => { try { if (imp) l.style.setProperty(p, v, 'important'); else l.style[p] = v; } catch (e) {} };
const ext = deskBlurPx > 0 ? 24 : 0;
if (k > 1) {
const half = ((1 - k) * 50).toFixed(3) + '%';
set('top', ext ? 'calc(' + half + ' - ' + ext + 'px)' : half, true);
set('left', ext ? 'calc(' + half + ' - ' + ext + 'px)' : half, true);
set('width', ext ? 'calc(' + (k * 100).toFixed(3) + '% + ' + ext * 2 + 'px)' : (k * 100).toFixed(3) + '%', true);
set('height', ext ? 'calc(' + (k * 100).toFixed(3) + '% + ' + ext * 2 + 'px)' : (k * 100).toFixed(3) + '%', true);
return;
}
set('top', '0');
set('left', '0');
set('width', '100%');
set('height', '100%');
};
const paintBgLayerImage = (data) => {
const l = ensureBgLayer(); if (!l) return;
const want = data ? 'url("' + data + '")' : '';
if (l.style.backgroundImage !== want) {
if (data && data.indexOf('data:') === 0) { try { if (window.__mochiPhase) window.__mochiPhase('bg-paint~' + Math.round(data.length / 1024) + 'KB'); } catch (e0) {} }
l.style.backgroundImage = want;
}
if (!data) return;
const pos = bgPosOf();
const zoomed = parseInt(pos.s, 10);
const szWanted = 'cover'; // #1285：尺寸恒交 CSS 关键字，放大改由图层盒承担（见 bgLayerGeom）
const psWanted = pos.x + '% ' + pos.y + '%';
if (l.style.backgroundSize !== szWanted) l.style.backgroundSize = szWanted;
if (l.style.backgroundPosition !== psWanted) l.style.backgroundPosition = psWanted;
bgLayerGeom(l, zoomed > 100 ? zoomed / 100 : 1);
};
const setBgLayerImage = (data) => {
deskWallSrc = data || null;
deskLayerMode = data ? 'img' : 'none';
deskBlurSchedule();
};
const setBgLayerPreset = (css) => {
deskWallSrc = null;
deskLayerMode = 'css';
if (deskBlurTimer) { clearTimeout(deskBlurTimer); deskBlurTimer = null; }
const l = ensureBgLayer(); if (!l) return;
if (l.style.backgroundImage !== css) {
l.style.backgroundImage = css;
l.style.backgroundSize = 'cover';
l.style.backgroundPosition = 'center';
}
bgLayerGeom(l, 1); // #1285：预设渐变/纯色没有「放大」一档，把上一张图留下的外扩盒收回来
setDeskBlurClass(deskBlurPx > 0);
};
const setBgLayerVisible = (on) => {
const l = ensureBgLayer(); if (!l) return;
const v = on ? '1' : '0';
if (l.style.opacity !== v) l.style.opacity = v;
};
const applyPhoneBg = (data) => {
if (!phoneEl) return;
setBgLayerImage(data);
applyBodyBg(data);
if (bgHome) {
bgHome.classList.add('has-bg');
bgHome.style.backgroundImage = 'none';
}
};
const syncBgUI = () => {
const has = !!store.get('phone-bg');
if (bgVal) bgVal.textContent = has ? '已设置' : '';
try { const gl = pbgList(); if (bgVal && gl.length) bgVal.textContent = has ? '已设置 · 库 ' + gl.length + ' 张' : '库 ' + gl.length + ' 张'; } catch (e) {}
if (bgRemove) bgRemove.hidden = !has;
};
const clearPhoneBg = () => {
setBgLayerImage(null);
setBgLayerVisible(false);
if (phoneEl) phoneEl.style.backgroundImage = ''; // 旧会话残留清理
applyBodyBg(null);
if (bgHome) {
bgHome.classList.remove('has-bg');
bgHome.style.backgroundImage = '';
}
store.remove('phone-bg');
store.remove('phone-bg-preset');
store.remove('phone-bg-solid');
store.remove('phone-bg-pos-x');
store.remove('phone-bg-pos-y');
store.remove('phone-bg-size');
try { store.remove(PBG_ACTIVE); } catch (e) {}
syncBgUI();
const pv = document.getElementById('bg-preset-val'); if (pv) pv.textContent = '默认';
};
const BG_PRESETS = [
{ name: '晨曦', css: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' },
{ name: '暮色', css: 'linear-gradient(135deg, #2c3e50 0%, #4a67a4 100%)' },
{ name: '森林', css: 'linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)' },
{ name: '暖阳', css: 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)' },
{ name: '极简', css: 'linear-gradient(135deg, #f5f5f5 0%, #e0e0e0 100%)' },
{ name: '星空', css: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' },
{ name: '樱花', css: 'linear-gradient(135deg, #ffdde1 0%, #ee9ca7 100%)' },
{ name: '海洋', css: 'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)' },
];
const bgPresetRow = document.getElementById('row-bg-preset');
const bgPresetVal = document.getElementById('bg-preset-val');
const applyPhoneBgPreset = (css) => {
if (!phoneEl) return;
setBgLayerPreset(css);
if (isDesktopFrame()) {
document.body.style.backgroundImage = css;
document.body.style.backgroundSize = 'cover';
document.body.style.backgroundPosition = 'center';
}
if (bgHome) { bgHome.classList.add('has-bg'); bgHome.style.backgroundImage = 'none'; }
};
const getBgPresetName = () => store.get('phone-bg-preset') || '';
const syncBgPresetUI = () => { if (bgPresetVal) bgPresetVal.textContent = getBgPresetName() || '默认'; };
{ const savedPreset = getBgPresetName(); if (savedPreset) { const p = BG_PRESETS.find(b => b.name === savedPreset); if (p) applyPhoneBgPreset(p.css); } syncBgPresetUI(); }
const openBgPanel = () => {
let m = document.getElementById('bg-preset-panel');
if (!m) { m = document.createElement('div'); m.id = 'bg-preset-panel'; m.style.cssText = 'position:fixed;inset:0;z-index:90;align-items:center;justify-content:center;background:rgba(0,0,0,.4);display:none'; document.body.appendChild(m); m.addEventListener('click', (e) => { if (e.target === m) m.style.display = 'none'; }); }
const wrap = document.createElement('div');
wrap.style.cssText = 'width:min(88vw,380px);max-height:84vh;overflow-y:auto;background:var(--card-bg,#fff);color:var(--ink,#111);border-radius:16px;padding:16px;box-shadow:0 14px 40px rgba(0,0,0,.25)';
const hd = document.createElement('div'); hd.style.cssText = 'font-size:15px;font-weight:700;margin-bottom:12px'; hd.textContent = '壁纸选择'; wrap.appendChild(hd);
const curPreset = getBgPresetName();
const curSolid = store.get('phone-bg-solid') || '';
const sec1 = document.createElement('div'); sec1.style.cssText = 'font-size:12px;color:var(--muted,#888);margin-bottom:6px'; sec1.textContent = '渐变预设'; wrap.appendChild(sec1);
const grid1 = document.createElement('div'); grid1.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px';
BG_PRESETS.forEach((p) => {
const card = document.createElement('button');
card.style.cssText = 'height:54px;border-radius:10px;border:2px solid ' + (curPreset === p.name ? 'var(--ink,#111)' : 'rgba(0,0,0,.08)') + ';background:' + p.css + ';background-size:cover;cursor:pointer;padding:0;position:relative;overflow:hidden';
const lb = document.createElement('span'); lb.style.cssText = 'position:absolute;bottom:3px;left:0;right:0;font-size:10px;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.7);text-align:center'; lb.textContent = p.name; card.appendChild(lb);
card.addEventListener('click', () => { clearPhoneBg(); store.set('phone-bg-preset', p.name); applyPhoneBgPreset(p.css); syncBgPresetUI(); toast('已切换为「' + p.name + '」壁纸'); m.style.display = 'none'; });
grid1.appendChild(card);
});
wrap.appendChild(grid1);
const sec2 = document.createElement('div'); sec2.style.cssText = 'font-size:12px;color:var(--muted,#888);margin-bottom:6px'; sec2.textContent = '纯色壁纸'; wrap.appendChild(sec2);
const solidColors = ['#ffffff','#f5f5f5','#e8e8e8','#1c1c1e','#111111','#e05555','#3a7bd5','#4a9d5e'];
const grid2 = document.createElement('div'); grid2.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:10px';
solidColors.forEach((c) => {
const card = document.createElement('button');
card.style.cssText = 'height:40px;border-radius:10px;border:2px solid ' + (curSolid === c ? 'var(--ink,#111)' : 'rgba(0,0,0,.08)') + ';background:' + c + ';cursor:pointer;padding:0';
card.addEventListener('click', () => { clearPhoneBg(); store.set('phone-bg-solid', c); applyPhoneBgPreset(c); syncBgPresetUI(); toast('已切换为纯色壁纸'); m.style.display = 'none'; });
grid2.appendChild(card);
});
wrap.appendChild(grid2);
const pickerRow = document.createElement('div'); pickerRow.style.cssText = 'display:flex;align-items:center;gap:8px;margin-bottom:14px';
const pickerLabel = document.createElement('span'); pickerLabel.style.cssText = 'font-size:12px;color:var(--muted,#888)'; pickerLabel.textContent = '自定义纯色：'; pickerRow.appendChild(pickerLabel);
const picker = document.createElement('input'); picker.type = 'color'; picker.value = curSolid || '#ffffff'; picker.style.cssText = 'width:40px;height:32px;border:1px solid var(--card-border,#ddd);border-radius:8px;cursor:pointer;background:none';
picker.addEventListener('input', () => { clearPhoneBg(); store.set('phone-bg-solid', picker.value); applyPhoneBgPreset(picker.value); syncBgPresetUI(); });
pickerRow.appendChild(picker);
const pickerHex = document.createElement('button'); pickerHex.textContent = '手输色值'; pickerHex.style.cssText = 'font-size:12px;padding:5px 10px;border:1px solid var(--card-border,#ddd);border-radius:8px;background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111)';
pickerHex.addEventListener('click', () => {
openHexColorModal('输入纯色色值', (store.get('phone-bg-solid') || '#ffffff'), (c) => {
clearPhoneBg(); store.set('phone-bg-solid', c); applyPhoneBgPreset(c); syncBgPresetUI();
try { picker.value = c; } catch (e) {}
toast('已应用纯色 ' + c.toUpperCase());
});
});
pickerRow.appendChild(pickerHex);
const pickerOk = document.createElement('button'); pickerOk.textContent = '应用'; pickerOk.style.cssText = 'font-size:12px;padding:5px 12px;border:none;border-radius:8px;background:var(--ink,#111);color:#fff';
pickerOk.addEventListener('click', () => { toast('已应用自定义纯色'); m.style.display = 'none'; });
pickerRow.appendChild(pickerOk);
wrap.appendChild(pickerRow);
const clearBtn = document.createElement('button'); clearBtn.textContent = '清除壁纸'; clearBtn.style.cssText = 'width:100%;padding:10px;border:1px solid rgba(163,45,45,.35);border-radius:10px;background:var(--danger-soft,#fff5f5);color:var(--danger-ink,#a32d2d);font-size:13px';
clearBtn.addEventListener('click', () => { clearPhoneBg(); m.style.display = 'none'; toast('已清除壁纸'); });
wrap.appendChild(clearBtn);
m.innerHTML = ''; m.appendChild(wrap); m.style.display = 'flex';
};
if (bgPresetRow) {
bgPresetRow.addEventListener('click', openBgPanel);
}
const ensureBigKey = (k) => (window.idbEnsureBigKey ? window.idbEnsureBigKey(k) : Promise.resolve('unknown'));
const bigKeyReady = (k) => { try { return !!store.get(k); } catch (e) { return false; } };
const readBigKey = (k) => ensureBigKey(k).then((st) => {
let v = '';
try { v = store.get(k) || ''; } catch (e) {}
return { v: v, st: v ? 'ready' : st };
});
const bigKeyMissToast = (st, what) => toast(st === 'absent'
? what + '的原图库里已经查不到了（可能被浏览器清理），请重新上传'
: what + '的原图这次没读出来（存储正忙），稍后再点一次即可，不需要重新上传');
const confirmBigKeys = (keys, what) => {
if (!window.idbBigKeyLanded) return;
try {
Promise.all(keys.map((k) => window.idbBigKeyLanded(k))).then((sts) => {
if (sts.indexOf('missing') < 0) return;
toast(what + '没能存进本机存储（存储空间可能已满）：现在能看见，重开就没了。请先去「设置 → 数据备份」导出备份，删掉一些数据后再传一次');
}).catch(() => {});
} catch (e) {}
};
const PBG_GLIST = 'phone-bg-glist';
const PBG_MAX = 12; // 图库容量上限
const pbgList = () => {
try { const v = JSON.parse(store.get(PBG_GLIST) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
};
const pbgSaveList = (arr) => store.set(PBG_GLIST, JSON.stringify(arr));
const PBG_ACTIVE = 'phone-bg-active-id';
const pbgActiveId = () => store.get(PBG_ACTIVE) || '';
function pbgReconcileActive() {
const list = pbgList();
const cur = store.get('phone-bg');
if (!cur) return '';
const aid = pbgActiveId();
if (aid && list.indexOf(aid) >= 0 && store.get('phone-bg-item-' + aid) === cur) return aid;
for (let i = 0; i < list.length; i++) {
if (store.get('phone-bg-item-' + list[i]) === cur) { store.set(PBG_ACTIVE, list[i]); return list[i]; }
}
return '';
}
const pbgEnsureSeed = () => {
if (store.get('phone-bg') && !pbgList().length) {
const seed = store.get('phone-bg');
const id = 'g' + Date.now().toString(36);
pbgSaveList([id]);
store.set('phone-bg-item-' + id, seed);
store.set(PBG_ACTIVE, id);
compressImage(seed, 240).then(th => { if (th) store.set('phone-bg-item-thb-' + id, th); });
}
};
const pbgAdd = (dataRaw) => compressImageFit(dataRaw, phoneBgMaxSide(), 4.5 * 1024 * 1024).then((data) => {
if (!data) return null;
if (pbgList().length >= PBG_MAX) { toast('图库已满（' + PBG_MAX + ' 张），请先删除几张'); return null; }
const id = 'i' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const list = pbgList();
list.push(id);
pbgSaveList(list);
store.set('phone-bg-item-' + id, data);
compressImage(data, 240).then(th => { if (th) store.set('phone-bg-item-thb-' + id, th); });
applyPhoneBg(data);
store.set('phone-bg', data);
store.set(PBG_ACTIVE, id);
store.remove('phone-bg-preset');
syncBgUI();
syncBgPresetUI();
applyBgVisibility();
confirmBigKeys(['phone-bg-item-' + id, 'phone-bg'], '这张壁纸');
return id;
});
const openPhoneBgPanel = () => {
pbgEnsureSeed();
let m = document.getElementById('phone-bg-gallery-panel');
if (!m) { m = document.createElement('div'); m.id = 'phone-bg-gallery-panel'; m.style.cssText = 'position:fixed;inset:0;z-index:90;align-items:center;justify-content:center;background:rgba(0,0,0,.4);display:none'; document.body.appendChild(m); m.addEventListener('click', (e) => { if (e.target === m) m.style.display = 'none'; }); }
m.innerHTML = '';
const wrap = document.createElement('div');
wrap.style.cssText = 'width:min(90vw,400px);max-height:84vh;overflow-y:auto;background:var(--card-bg,#fff);color:var(--ink,#111);border-radius:16px;padding:16px;box-shadow:0 14px 40px rgba(0,0,0,.25)';
const hd = document.createElement('div');
hd.innerHTML = '<div style="font-size:15px;font-weight:700">我的壁纸图库</div><div style="font-size:12px;color:var(--muted,#888);margin-top:4px">可存多张壁纸，点缩略图即切换；误删 5 秒内可撤销</div>';
wrap.appendChild(hd);
const grid = document.createElement('div');
grid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0';
const cur = store.get('phone-bg') || '';
const aid = pbgReconcileActive();
const list = pbgList();
if (!list.length) {
const empty = document.createElement('div');
empty.style.cssText = 'grid-column:1/-1;font-size:13px;color:var(--muted,#999);text-align:center;padding:24px 0';
empty.textContent = '图库还是空的，点下方「上传新图」加入';
grid.appendChild(empty);
}
list.forEach((id) => {
const cell = document.createElement('div');
cell.style.cssText = 'position:relative;border-radius:10px;overflow:hidden;border:2px solid transparent;cursor:pointer;aspect-ratio:9/19;background:var(--bg-b,#f2f2f2)';
const thb = store.get('phone-bg-item-thb-' + id);
if (id === aid) cell.style.borderColor = 'var(--btn-bg,#111)';
const im = document.createElement('img');
im.alt = '';
im.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block';
const paintThb = (full) => {
if (!full) return;
compressImage(full, 240).then((th) => { if (th) { store.set('phone-bg-item-thb-' + id, th); im.src = th; cell.style.background = ''; } });
};
if (thb) { im.src = thb; }
else {
im.src = 'data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=';
cell.style.background = 'var(--muted,#888)';
const full0 = store.get('phone-bg-item-' + id);
if (full0) paintThb(full0);
else readBigKey('phone-bg-item-' + id).then((r) => { paintThb(r.v); });
}
cell.appendChild(im);
cell.addEventListener('click', () => {
const useFull = (full) => {
applyPhoneBg(full);
store.set('phone-bg', full);
store.set(PBG_ACTIVE, id);
store.remove('phone-bg-preset');
syncBgUI();
syncBgPresetUI();
applyBgVisibility();
toast('已切换壁纸');
m.style.display = 'none';
};
const full = store.get('phone-bg-item-' + id);
if (full) { useFull(full); return; }
readBigKey('phone-bg-item-' + id).then((r) => {
if (r.v) { useFull(r.v); return; }
bigKeyMissToast(r.st, '这张壁纸');
});
});
const del = document.createElement('div');
del.textContent = '×';
del.style.cssText = 'position:absolute;top:2px;right:2px;width:20px;height:20px;line-height:18px;text-align:center;border-radius:50%;background:rgba(0,0,0,.55);color:#fff;font-size:14px';
del.addEventListener('click', (e) => {
e.stopPropagation();
const doDelete = (full) => {
const thb2 = store.get('phone-bg-item-thb-' + id);
const wasActive = id === aid;
pbgSaveList(pbgList().filter(x => x !== id));
store.remove('phone-bg-item-' + id);
store.remove('phone-bg-item-thb-' + id);
if (wasActive) { clearPhoneBg(); store.remove('phone-bg-pos-x'); store.remove('phone-bg-pos-y'); store.remove('phone-bg-size'); }
if (full) {
m.__undoItem = { id, full, thb: thb2, wasActive };
if (m.__undoTimer) clearTimeout(m.__undoTimer);
m.__undoTimer = setTimeout(() => { m.__undoItem = null; if (m.style.display === 'flex') openPhoneBgPanel(); }, 5000);
}
toast('已删除，5 秒内可撤销');
openPhoneBgPanel();
};
const has = store.get('phone-bg-item-' + id);
if (has) { doDelete(has); return; }
readBigKey('phone-bg-item-' + id).then((r) => { doDelete(r.v); });
});
cell.appendChild(del);
grid.appendChild(cell);
});
wrap.appendChild(grid);
if (m.__undoItem) {
const strip = document.createElement('div');
strip.style.cssText = 'display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:10px;background:var(--bg-b,#f6f6f6);margin-bottom:8px';
const st = document.createElement('span'); st.style.cssText = 'flex:1;font-size:12px;color:var(--muted,#888)'; st.textContent = '刚删除了 1 张壁纸，可撤销'; strip.appendChild(st);
const ub = document.createElement('button'); ub.textContent = '撤销'; ub.style.cssText = 'padding:5px 14px;border:none;border-radius:8px;background:var(--ink,#111);color:#fff;font-size:12px;font-weight:600';
ub.addEventListener('click', () => {
const u = m.__undoItem;
m.__undoItem = null;
if (m.__undoTimer) { clearTimeout(m.__undoTimer); m.__undoTimer = null; }
if (u && u.full) {
pbgSaveList(pbgList().concat([u.id]));
store.set('phone-bg-item-' + u.id, u.full);
if (u.thb) store.set('phone-bg-item-thb-' + u.id, u.thb);
if (u.wasActive) {
applyPhoneBg(u.full);
store.set('phone-bg', u.full);
store.set(PBG_ACTIVE, u.id);
store.remove('phone-bg-preset');
syncBgUI(); syncBgPresetUI(); applyBgVisibility();
}
toast('已撤销删除');
}
openPhoneBgPanel();
});
strip.appendChild(ub);
wrap.appendChild(strip);
}
const upBtn = document.createElement('button');
upBtn.textContent = '＋ 上传新图（可多选）';
upBtn.style.cssText = 'width:100%;padding:11px;border:none;border-radius:10px;background:var(--ink,#111);color:var(--bg-b,#fff);font-size:14px;font-weight:600;margin-bottom:8px';
if (window.mochiFilePickSurface) window.mochiFilePickSurface(upBtn, { id: 'phone-bg-up-tap', accept: 'image/*', multiple: true, owner: 'mochi-phonebg-gallery-pick' });
upBtn.addEventListener('click', () => {
window.mochiFilePick({
id: 'mochi-phonebg-gallery-pick', accept: 'image/*', multiple: true, btn: upBtn,
onFiles: (fs) => {
if (!fs.length) { toast('没有取到图片，请再选一次'); return; }
let ok = 0, fail = 0;
toast('正在处理 ' + fs.length + ' 张图片…');
let chain = Promise.resolve();
fs.forEach((f) => {
chain = chain.then(() => new Promise((res) => {
const reader = new FileReader();
reader.onload = () => { pbgAdd(reader.result).then((id) => { if (id) ok++; else fail++; res(); }); };
reader.onerror = () => { fail++; res(); };
reader.readAsDataURL(f);
}));
});
chain.then(() => {
if (ok) toast('已加入 ' + ok + ' 张壁纸' + (fail ? '，' + fail + ' 张失败（太大/格式不支持/读取超时）' : ''));
else if (fail) toast('图片太大、格式不支持或读取超时，没能加入，请换一张重试');
if (document.getElementById('phone-bg-gallery-panel') && document.getElementById('phone-bg-gallery-panel').style.display === 'flex') openPhoneBgPanel();
});
}
});
});
wrap.appendChild(upBtn);
const bgHint = document.createElement('div');
bgHint.id = 'phonebg-upload-hint';
bgHint.style.cssText = 'font-size:11px;line-height:1.6;color:var(--muted);margin:2px 0 8px';
bgHint.textContent = '选不了多张或点了没反应，是浏览器 / 所在 App 的限制：换 Chrome / Edge 再试（详见 使用说明第 13 节）';
wrap.appendChild(bgHint);
if (cur) {
const rmBtn = document.createElement('button');
rmBtn.textContent = '清除当前壁纸（图库保留）';
rmBtn.style.cssText = 'width:100%;padding:10px;border:1px solid rgba(163,45,45,.35);border-radius:10px;background:var(--danger-soft,#fff5f5);color:var(--danger-ink,#a32d2d);font-size:13px;margin-bottom:8px';
rmBtn.addEventListener('click', () => { clearPhoneBg(); store.remove('phone-bg-pos-x'); store.remove('phone-bg-pos-y'); store.remove('phone-bg-size'); toast('已清除，图库里的图还在'); openPhoneBgPanel(); });
wrap.appendChild(rmBtn);
}
if (list.length && window.getContacts && window.xyStore && window.openModal) {
const syncBtn = document.createElement('button');
syncBtn.textContent = '把壁纸和图库同步到全部联系人';
syncBtn.style.cssText = 'width:100%;padding:10px;border:1px solid var(--card-border,#ddd);border-radius:10px;background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);font-size:13px;margin-bottom:8px';
syncBtn.addEventListener('click', () => {
const me = window.getActiveContact ? window.getActiveContact() : 'default';
const others = window.getContacts().filter(c => c.id && c.id !== me);
if (!others.length) { toast('现在只有这一个联系人，无需同步'); return; }
window.openModal('同步到全部联系人', '', (v) => {
if (v !== '__yes__') return;
const fullNow = store.get('phone-bg');
const glist = pbgList();
const aidNow = pbgActiveId();
const pos = { x: store.get('phone-bg-pos-x'), y: store.get('phone-bg-pos-y'), s: store.get('phone-bg-size') };
let n = 0;
others.forEach((c) => {
try {
const st = window.xyStore('xy-home-v2:' + c.id);
glist.forEach((gid) => {
const f = store.get('phone-bg-item-' + gid); if (f) st.set('phone-bg-item-' + gid, f);
const t = store.get('phone-bg-item-thb-' + gid); if (t) st.set('phone-bg-item-thb-' + gid, t);
});
st.set('phone-bg-glist', JSON.stringify(glist));
if (aidNow) st.set('phone-bg-active-id', aidNow); else st.remove('phone-bg-active-id');
if (fullNow) {
st.set('phone-bg', fullNow);
st.remove('phone-bg-preset');
st.remove('phone-bg-solid');
if (pos.x) st.set('phone-bg-pos-x', pos.x); else st.remove('phone-bg-pos-x');
if (pos.y) st.set('phone-bg-pos-y', pos.y); else st.remove('phone-bg-pos-y');
if (pos.s) st.set('phone-bg-size', pos.s); else st.remove('phone-bg-size');
} else st.remove('phone-bg');
n++;
} catch (e) {}
});
toast('已同步到 ' + n + ' 个联系人（切到对应桌面即可看到）');
}, { noInput: true, pills: [{ label: '确认同步（覆盖对方的桌面壁纸）', value: '__yes__' }, { label: '取消', value: '__no__' }] });
});
wrap.appendChild(syncBtn);
}
const closeBtn = document.createElement('button');
closeBtn.textContent = '关闭';
closeBtn.style.cssText = 'width:100%;padding:10px;border:1px solid var(--card-border,#eee);border-radius:10px;background:var(--btn-cancel-bg,#fafafa);color:var(--btn-cancel-ink,#555);font-size:13px';
closeBtn.addEventListener('click', () => { m.style.display = 'none'; });
wrap.appendChild(closeBtn);
m.innerHTML = ''; m.appendChild(wrap); m.style.display = 'flex';
};
if (bgRow) {
const savedBg = sanitizeBg('phone-bg', BG_SAFE_LIMIT);
if (savedBg) applyPhoneBg(savedBg);
syncBgUI();
bgRow.addEventListener('click', openPhoneBgPanel);
}
if (bgRemove) {
bgRemove.addEventListener('click', () => clearPhoneBg());
}
const bgAdjustRow = document.getElementById('row-bg-adjust');
if (bgAdjustRow) {
bgAdjustRow.addEventListener('click', () => {
if (!store.get('phone-bg')) {
try { if (pbgList().length) { toast('请先在图库里选一张壁纸'); openPhoneBgPanel(); return; } } catch (e) {}
toast('请先上传背景图片');
return;
}
let m = document.getElementById('bg-adjust-panel');
if (!m) { m = document.createElement('div'); m.id = 'bg-adjust-panel'; m.style.cssText = 'position:fixed;inset:0;z-index:90;align-items:center;justify-content:center;background:rgba(0,0,0,.4);display:none'; document.body.appendChild(m); m.addEventListener('click', (e) => { if (e.target === m) { m.style.display = 'none'; } }); }
const pos = bgPosOf();
const sx = parseInt(pos.x, 10), sy = parseInt(pos.y, 10), ss = pos.s === 'cover' ? 100 : parseInt(pos.s, 10);
const wrap = document.createElement('div');
wrap.style.cssText = 'width:min(86vw,360px);background:var(--card-bg,#fff);color:var(--ink,#111);border-radius:16px;padding:16px;box-shadow:0 14px 40px rgba(0,0,0,.25)';
const hd = document.createElement('div'); hd.style.cssText = 'font-size:15px;font-weight:700;margin-bottom:12px'; hd.textContent = '壁纸定位与缩放'; wrap.appendChild(hd);
const mkSlider = (label, val, min, max, on) => {
const r = document.createElement('div'); r.style.cssText = 'margin-bottom:12px';
const lb = document.createElement('div'); lb.style.cssText = 'font-size:12px;color:var(--muted,#888);margin-bottom:4px'; lb.textContent = label; r.appendChild(lb);
const inp = document.createElement('input'); inp.type = 'range'; inp.min = min; inp.max = max; inp.value = val; inp.style.cssText = 'width:100%';
const vv = document.createElement('span'); vv.style.cssText = 'font-size:11px;color:var(--muted,#999);margin-left:6px'; vv.textContent = val + (label.indexOf('缩放') >= 0 ? '%' : '%');
inp.addEventListener('input', () => { vv.textContent = inp.value + '%'; on(parseInt(inp.value, 10)); });
const row = document.createElement('div'); row.style.cssText = 'display:flex;align-items:center'; row.appendChild(inp); row.appendChild(vv);
r.appendChild(row); return r;
};
const applyBgPos = (x, y, sz) => { store.set('phone-bg-pos-x', String(x)); store.set('phone-bg-pos-y', String(y)); store.set('phone-bg-size', sz === 100 ? 'cover' : String(sz)); const d = bgData(); if (d) applyPhoneBg(d); };
let cx = sx, cy = sy, cs = ss;
wrap.appendChild(mkSlider('水平位置', sx, 0, 100, (v) => { cx = v; applyBgPos(cx, cy, cs); }));
wrap.appendChild(mkSlider('垂直位置', sy, 0, 100, (v) => { cy = v; applyBgPos(cx, cy, cs); }));
wrap.appendChild(mkSlider('缩放（铺满后放大）', ss, 100, 300, (v) => { cs = v; applyBgPos(cx, cy, cs); }));
const zoomHint = document.createElement('div');
zoomHint.style.cssText = 'font-size:11px;color:var(--muted,#888);line-height:1.5;margin:-4px 0 12px';
zoomHint.textContent = '100%＝铺满裁剪；往大拖＝在铺满的基础上放大裁切，不会露出底色';
wrap.appendChild(zoomHint);
const act = document.createElement('div'); act.style.cssText = 'display:flex;gap:8px;margin-top:8px';
const reset = document.createElement('button'); reset.textContent = '重置'; reset.style.cssText = 'flex:1;padding:9px;border:1px solid var(--card-border,#eee);border-radius:9px;background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111)';
reset.addEventListener('click', () => { store.remove('phone-bg-pos-x'); store.remove('phone-bg-pos-y'); store.remove('phone-bg-size'); const d = bgData(); if (d) applyPhoneBg(d); m.style.display = 'none'; toast('已重置为居中铺满'); });
const ok = document.createElement('button'); ok.textContent = '完成'; ok.style.cssText = 'flex:1;padding:9px;border:none;border-radius:9px;background:var(--ink,#111);color:#fff';
ok.addEventListener('click', () => { m.style.display = 'none'; toast('已应用'); });
act.appendChild(reset); act.appendChild(ok); wrap.appendChild(act);
m.innerHTML = ''; m.appendChild(wrap); m.style.display = 'flex';
});
}
const bgData = () => sanitizeBg('phone-bg', BG_SAFE_LIMIT);
const bgPresetCss = () => {
const n = getBgPresetName();
if (!n) return '';
const p = BG_PRESETS.find(b => b.name === n);
return p ? p.css : '';
};
let pbgBgHydrating = false;
const pbgExpectBg = () => { try { const aid = pbgActiveId(); return !!aid && pbgList().indexOf(aid) >= 0; } catch (e) { return false; } };
const pbgHydrateBgOnce = () => {
if (pbgBgHydrating || !window.idbEnsureBigKey || bigKeyReady('phone-bg')) return false;
pbgBgHydrating = true;
readBigKey('phone-bg').then((r) => {
pbgBgHydrating = false;
if (r.v) { applyBgVisibility(); return; }
if (r.st === 'absent') { try { store.remove(PBG_ACTIVE); } catch (e) {} }
}).catch(() => { pbgBgHydrating = false; });
return true;
};
const applyBgVisibility = () => {
if (!phoneEl) return;
const home = document.getElementById('page-phone');
const show = home && !home.hidden;
if (!show) {
setBgLayerVisible(false);
applyBodyBg(null);
return;
}
const customBg = bgData();
const solidCss = store.get('phone-bg-solid') || '';
const solidOk = !!solidCss && /^#[0-9a-fA-F]{6}$/.test(solidCss);
const presetCss = bgPresetCss();
let waitBg = false;
if (customBg) applyPhoneBg(customBg);
else if (solidOk) applyPhoneBgPreset(solidCss);
else if (presetCss) applyPhoneBgPreset(presetCss);
else { waitBg = pbgExpectBg() && pbgHydrateBgOnce(); if (!waitBg) setBgLayerImage(null); }
setBgLayerVisible(!!(customBg || solidOk || presetCss || waitBg));
if (!customBg && !solidOk && !presetCss && !waitBg) applyBodyBg(null);
if (!customBg && pbgActiveId()) pbgHydrateBgOnce();
};
document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', applyBgVisibility));
document.querySelectorAll('.app[data-app="chat"]').forEach(a => a.addEventListener('click', applyBgVisibility));
document.getElementById('chat-back') && document.getElementById('chat-back').addEventListener('click', applyBgVisibility);
const homePage = document.getElementById('page-phone');
if (homePage) {
const mo = new MutationObserver(applyBgVisibility);
mo.observe(homePage, { attributes: true, attributeFilter: ['hidden'] });
}
applyBgVisibility();
try {
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') applyBgVisibility(); });
document.addEventListener('mochi-fg-resume', applyBgVisibility);
} catch (e) {}
const HELD_BG_LAYERS = [['phone-bg-layer', 'page-phone'], ['cs-bg-layer', 'page-chat']];
const heldBgArmed = {};
function armHeldBgPaint() {
for (let i = 0; i < HELD_BG_LAYERS.length; i++) {
const lid = HELD_BG_LAYERS[i][0];
const l = document.getElementById(lid);
const pg = document.getElementById(HELD_BG_LAYERS[i][1]);
if (!l || !pg || pg.hidden || !l.style.backgroundImage) continue;
if (l.style.opacity === '0' || l.style.display === 'none') continue; // 这一层此刻根本没在屏上画（桌面那层 opacity 0／聊天那层 display none）＝它不是壁纸的画布，别动
l.style.transform = 'none'; // ① 收回提升：这一帧壁纸改由页面自己的绘制缓冲画（回场必然重栅格）
if (heldBgArmed[lid]) continue; // 还原已经排上了＝同一轮只重建一次合成层（写在收回之后：快速连着两次回前台，第二次仍要把提升收回，不许被这一发去重吞掉）
heldBgArmed[lid] = 1;
const back = function () {
if (!heldBgArmed[lid]) return;
heldBgArmed[lid] = 0;
l.style.transform = ''; // ② 交还给 CSS（#765d/#765a 的 translateZ(0) 原样回来，稳态成本一字未改）
};
if (window.requestAnimationFrame) requestAnimationFrame(back);
setTimeout(back, 120);
}
}
try {
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') armHeldBgPaint(); });
document.addEventListener('mochi-fg-resume', armHeldBgPaint);
} catch (e) {}
pbgHydrateBgOnce();
try {
document.addEventListener('mochi-restore-done', () => {
try { if (window.idbResetBigKeyProbe) window.idbResetBigKeyProbe(); } catch (e) {}
pbgBgHydrating = false;
pbgHydrateBgOnce();
});
} catch (e) {}
const grids = document.querySelectorAll('.app-grid');
const ICON_HOME_GRID = {};
document.querySelectorAll('.app-grid').forEach(g => {
const gid = g.dataset.app;
if (!gid) return;
g.querySelectorAll('.app').forEach(a => { if (a.dataset.app) ICON_HOME_GRID[a.dataset.app] = gid; });
});
document.querySelectorAll('.app .app-ico').forEach(ico => {
if (!ico.dataset.orig) ico.dataset.orig = ico.innerHTML;
});
const applyAppIconOpacity = (app, pct) => {
const img = app.querySelector('.app-ico img');
if (!img) return;
const op = Math.max(0, Math.min(100, pct)) / 100;
img.style.opacity = String(op);
};
const applyAppIconFit = (app) => {
const ico = app.querySelector('.app-ico');
if (!ico) return;
const img = ico.querySelector('img');
if (!img) { ico.style.overflow = ''; return; }
const key = app.dataset.app;
const clamp100 = (v, d) => {
if (v === null || v === undefined || v === '') return d;
const n = parseInt(v, 10);
return isNaN(n) ? d : Math.max(0, Math.min(100, n));
};
const zRaw = parseInt(store.get('app-icon-zoom-' + key) || '100', 10);
const z = (isNaN(zRaw) || zRaw < 100) ? 100 : Math.min(300, zRaw);
const x = clamp100(store.get('app-icon-pos-x-' + key), 50);
const y = clamp100(store.get('app-icon-pos-y-' + key), 50);
const zoomed = z > 100;
ico.style.overflow = (zoomed || x !== 50 || y !== 50) ? 'hidden' : '';
if (zoomed) {
const tx = -Math.round(((x - 50) / 50) * ((z - 100) / 2) * 100) / 100;
const ty = -Math.round(((y - 50) / 50) * ((z - 100) / 2) * 100) / 100;
if (img.style.objectPosition) img.style.objectPosition = '';
img.style.transform = 'translate(' + tx + '%, ' + ty + '%) scale(' + (z / 100) + ')';
} else {
if (img.style.transform) img.style.transform = '';
img.style.objectPosition = (x === 50 && y === 50) ? '' : (x + '% ' + y + '%');
}
};
const applyAppIconLook = (app) => {
const op = store.get('app-icon-opacity-' + app.dataset.app);
if (op) applyAppIconOpacity(app, parseInt(op, 10));
applyAppIconFit(app);
};
const restoreAppIcons = () => {
document.querySelectorAll('.app').forEach(app => {
let saved = store.get('app-icon-' + app.dataset.app);
const ico = app.querySelector('.app-ico');
if (saved && saved.length > 500 * 1024) {
try { if (saved.length > 12 * 1024 * 1024) store.remove('app-icon-' + app.dataset.app); } catch (e) {}
saved = null;
}
if (saved) {
if (ico) {
const cur = ico.querySelector('img');
if (cur && cur.src === saved) {
applyAppIconLook(app);
return;
}
ico.innerHTML = '';
const img = document.createElement('img');
img.src = saved;
img.alt = '';
ico.appendChild(img);
applyAppIconLook(app);
}
} else if (ico && ico.dataset.orig) {
if (ico.innerHTML === ico.dataset.orig) return;
ico.innerHTML = ico.dataset.orig;
applyAppIconFit(app);
}
});
};
restoreAppIcons();
const TABBAR_PAGES = ['page-phone', 'page-chatcard', 'page-setting'];
const TABBAR_PAGE_NAMES = { 'page-phone': '首页', 'page-chatcard': '字卡', 'page-setting': '设置' };
const tabbarNum = (key, def, min, max) => {
const n = parseInt(store.get(key), 10);
return isNaN(n) ? def : Math.max(min, Math.min(max, n));
};
const applyTabbarStyle = () => {
const bar = document.querySelector('.tabbar');
const rs = document.documentElement.style;
const bgOp = tabbarNum('tabbar-bg-op', 100, 0, 100);
const wholeOp = tabbarNum('tabbar-whole-op', 100, 0, 100);
const bgA = Math.round(bgOp * wholeOp) / 10000; // 背景＝两根滑杆叠乘
const icoA = Math.max(wholeOp, 12) / 100;       // 图标层整栏透明度 12% 下限
['--tabbar-bg-a', '--tabbar-ico-a', '--tabbar-bg-color', '--tabbar-radius', '--tabbar-blur', '--tabbar-ico-size'].forEach(p => rs.removeProperty(p));
if (bgA < 1) rs.setProperty('--tabbar-bg-a', String(bgA));
if (icoA < 1) rs.setProperty('--tabbar-ico-a', String(icoA));
const bgc = store.get('tabbar-bg-color');
if (bgc) rs.setProperty('--tabbar-bg-color', bgc);
const rad = tabbarNum('tabbar-radius', 22, 0, 30);
if (rad !== 22) rs.setProperty('--tabbar-radius', rad + 'px');
const blur = tabbarNum('tabbar-blur', 0, 0, 20);
if (blur > 0) rs.setProperty('--tabbar-blur', blur + 'px');
const isz = tabbarNum('tabbar-icon-size', 23, 18, 34);
if (isz !== 23) rs.setProperty('--tabbar-ico-size', isz + 'px');
if (!bar) return;
bar.classList.toggle('tabbar-blur-on', blur > 0);
bar.classList.toggle('tabbar-faint', bgOp < 50 || wholeOp < 50);
};
const applyTabIconLook = (tab) => {
const img = tab.querySelector('img');
if (!img) return;
img.style.opacity = String(tabbarNum('tab-icon-opacity', 100, 0, 100) / 100);
};
const paintTabIcon = (tab, data) => {
const svg = tab.querySelector('svg');
if (svg) svg.style.display = data ? 'none' : '';
let img = tab.querySelector('img');
if (data) {
if (!img) { img = document.createElement('img'); img.alt = ''; tab.appendChild(img); }
else if (img.src === data) { applyTabIconLook(tab); return; } // #249 恒等跳过：同源不重解码
img.src = data;
} else if (img) img.remove();
applyTabIconLook(tab);
};
const restoreTabbarIcons = () => {
document.querySelectorAll('.tabbar .tab').forEach(tab => {
const key = tab.dataset.page;
if (!key) return;
let saved = store.get('tab-icon-' + key);
if (saved && saved.length > 500 * 1024) {
try { if (saved.length > 12 * 1024 * 1024) store.remove('tab-icon-' + key); } catch (e) {}
saved = null;
}
paintTabIcon(tab, saved);
});
applyTabbarStyle();
};
const tabIconMenu = (pageKey) => {
const name = TABBAR_PAGE_NAMES[pageKey] || pageKey;
const tabOf = () => document.querySelector('.tabbar .tab[data-page="' + pageKey + '"]');
const pick = () => {
window.mochiFilePick({
id: 'mochi-tabicon-pick', accept: 'image/*',
onFiles: (files) => {
const f = files && files[0];
if (!f) { toast('没有取到图片，请再选一次'); return; }
const reader = new FileReader();
reader.onload = () => {
toast('正在处理图片…');
setTimeout(() => { // 让出当前帧使 toast 先渲染（app-icon 上传同口径，防主线程同步压缩假死）
compressImage(reader.result, 256).then((data) => {
if (!data) { toast('图片过大或格式不支持，请换一张小图'); return; }
store.set('tab-icon-' + pageKey, data);
const tab = tabOf();
if (tab) paintTabIcon(tab, data);
toast('「' + name + '」按钮图标已更新');
});
}, 80);
};
reader.onerror = () => toast('读取图片失败，请重试');
reader.readAsDataURL(f);
}
});
};
if (store.get('tab-icon-' + pageKey)) {
window.openModal('「' + name + '」按钮图标', '', (v) => {
if (v === 'clear') {
store.remove('tab-icon-' + pageKey);
const tab = tabOf();
if (tab) paintTabIcon(tab, null);
toast('「' + name + '」按钮已恢复默认图标');
} else if (v === 'pick') pick();
}, {
noInput: true, staticText: '该按钮正在使用自定义图片：',
pills: [{ label: '更换图片', value: 'pick' }, { label: '移除恢复默认', value: 'clear' }]
});
} else pick();
};
const resetTabbarBeauty = () => {
TABBAR_PAGES.forEach(pk => store.remove('tab-icon-' + pk));
['tab-icon-opacity', 'tabbar-bg-op', 'tabbar-whole-op', 'tabbar-bg-color', 'tabbar-radius', 'tabbar-blur', 'tabbar-icon-size'].forEach(k => store.remove(k));
restoreTabbarIcons();
};
restoreTabbarIcons();
const restoreAppIconOrder = () => {
const allGrids = Array.prototype.slice.call(document.querySelectorAll('.app-grid'));
const byKey = {};
allGrids.forEach(g => {
g.querySelectorAll('.app').forEach(a => { if (a.dataset.app) byKey[a.dataset.app] = a; });
});
const arrays = {};
allGrids.forEach(grid => {
const gid = grid.dataset.app;
if (!gid) return;
try { const v = store.get('app-icon-order-' + gid); if (v) { const p = JSON.parse(v); if (Array.isArray(p)) arrays[gid] = p; } } catch (e) {}
});
const owner = {};
allGrids.forEach(grid => {
const gid = grid.dataset.app;
const arr = arrays[gid];
if (!arr) return;
arr.forEach(k => {
if (!byKey[k]) return;
if (!owner[k] || (owner[k] === ICON_HOME_GRID[k] && gid !== ICON_HOME_GRID[k])) owner[k] = gid;
});
});
allGrids.forEach(grid => {
const gid = grid.dataset.app;
const order = arrays[gid];
if (!order || !order.length) return;
order.forEach((k, i) => {
if (owner[k] !== gid) return;
const node = byKey[k];
if (!node) return;
if (node.parentNode !== grid) grid.appendChild(node); // 跨网格认领：先搬入再定位
const ref = grid.children[i];
if (ref && ref !== node) grid.insertBefore(node, ref);
});
const cleaned = order.filter(k => !byKey[k] || owner[k] === gid);
if (cleaned.length !== order.length) {
try { store.set('app-icon-order-' + gid, JSON.stringify(cleaned)); } catch (e) {}
}
});
};
restoreAppIconOrder();
const getHiddenIcons = () => {
try { return JSON.parse(store.get('hidden-icons') || '[]'); } catch (e) { return []; }
};
const setHiddenIcons = (arr) => {
store.set('hidden-icons', JSON.stringify(arr));
};
const applyHiddenIcons = () => {
const hidden = getHiddenIcons();
const ckOff = typeof window.checkinDeskOff === 'function' && window.checkinDeskOff();
document.querySelectorAll('.app').forEach(app => {
const key = app.dataset.app;
if (hidden.indexOf(key) >= 0 || (ckOff && key === 'checkin')) app.style.display = 'none';
else app.style.display = '';
});
};
applyHiddenIcons();
try {
if (window.idbGetAllKeys) {
const iconPfx = window.activePrefix() + ':';
window.idbGetAllKeys().then(keys => {
const iconKeys = (keys || []).filter(k => k.indexOf(iconPfx + 'app-icon-') === 0);
if (!iconKeys.length) return;
return Promise.all(iconKeys.map(k =>
window.idbGet(k).then(v => {
const rel = k.slice(iconPfx.length);
if (store.get(rel) !== null) return;
if (v && typeof v === 'string' && v.length > 2) store.set(rel, v);
}).catch(function () {})
)).then(() => { restoreAppIcons(); restoreAppIconOrder(); });
}).catch(function () {});
}
} catch (e) {}
window.openIconMenu = function (app) {
if (window.__iconFitPanelOpen) { openIconFitPanel(app); return; }
if (window.__iconAdjustPick) {
window.__iconAdjustPick = false;
if (app && app.dataset.app && store.get('app-icon-' + app.dataset.app)) { openIconFitPanel(app); return; }
toast('这个图标还没有自定义图片，先上传一张');
}
if (window.__iconBatchQ && window.__iconBatchQ.length) {
const bData = window.__iconBatchQ.shift();
const bKey = app.dataset.app;
;(window.__iconBatchUndo = window.__iconBatchUndo || []).push({ key: bKey, prev: store.get('app-icon-' + bKey) || null });
const bIcon = app.querySelector('.app-ico');
if (bIcon) {
bIcon.innerHTML = '';
const bImg = document.createElement('img');
bImg.src = bData; bImg.alt = '';
bIcon.appendChild(bImg);
}
store.set('app-icon-' + bKey, bData);
applyAppIconLook(app);
const bLeft = window.__iconBatchQ.length;
if (bLeft) toast('已换上，还剩 ' + bLeft + ' 张——继续点下一个图标');
else { toast('批量换图完成，共 ' + (window.__iconBatchTotal || '?') + ' 张'); window.__iconBatchQ = null; }
return;
}
const grid = app.closest('.app-grid');
const key = app.dataset.app;
const ico = app.querySelector('.app-ico');
const hasCustom = !!store.get('app-icon-' + key);
const pickInto = (files) => {
const f = files && files[0];
if (!f) { toast('没有取到图片，请再选一次'); return; }
const reader = new FileReader();
reader.onload = () => {
toast('正在处理图片…');
setTimeout(() => {
compressImage(reader.result, 256).then(data => {
if (!data) { toast('图片过大或格式不支持，请换一张小图'); return; }
if (ico) {
ico.innerHTML = '';
const img = document.createElement('img');
img.src = data;
img.alt = '';
ico.appendChild(img);
}
store.set('app-icon-' + key, data);
applyAppIconLook(app);
toast('图标已更新');
});
}, 80);
};
reader.readAsDataURL(f);
};
const appIconPick = { accept: 'image/*', entry: 'app-icon-' + key, onFiles: pickInto };
const pickFile = () => {
window.mochiFilePick({ id: 'mochi-appicon-pick', accept: 'image/*', onFiles: pickInto });
};
const moveApp = (dir) => {
if (!grid) return;
const apps = Array.prototype.slice.call(grid.querySelectorAll('.app'));
const idx = apps.indexOf(app);
if (dir === 'up' && idx > 0) grid.insertBefore(app, apps[idx - 1]);
else if (dir === 'down' && idx < apps.length - 1) grid.insertBefore(apps[idx + 1], app);
const order = Array.prototype.slice.call(grid.querySelectorAll('.app')).map(a => a.dataset.app);
store.set('app-icon-order-' + grid.dataset.app, JSON.stringify(order));
toast(dir === 'up' ? '已上移' : '已下移');
};
const pills = [];
pills.push({ label: hasCustom ? '更换图片' : '上传图片', value: '1', pick: appIconPick });
if (hasCustom) pills.push({ label: '清除图片', value: '2' });
if (hasCustom) pills.push({ label: '调整图片位置', value: 'fit' });
if (hasCustom) pills.push({ label: '同图应用到全部图标', value: 'all' });
if (hasCustom) pills.push({ label: '图标透明度', value: 'opacity' });
if (grid) { pills.push({ label: '上移', value: 'up' }); pills.push({ label: '下移', value: 'down' }); }
pills.push({ label: '隐藏图标', value: 'hide' });
if (window.openModal) {
window.openModal('图标设置', '', (v) => {
if (v === '1') pickFile();
else if (v === 'fit' && hasCustom) openIconFitPanel(app);
else if (v === '2' && hasCustom) {
store.remove('app-icon-' + key);
if (ico && ico.dataset.orig) ico.innerHTML = ico.dataset.orig;
store.remove('app-icon-zoom-' + key);
store.remove('app-icon-pos-x-' + key);
store.remove('app-icon-pos-y-' + key);
applyAppIconFit(app);
toast('已恢复默认图标');
} else if (v === 'all' && hasCustom) {
const srcData = store.get('app-icon-' + key);
if (!srcData) { toast('读取图标失败，请重试'); return; }
let n = 0;
document.querySelectorAll('.app').forEach((a2) => {
const k2 = a2.dataset.app;
if (!k2) return;
store.set('app-icon-' + k2, srcData);
const ico2 = a2.querySelector('.app-ico');
if (ico2) {
ico2.innerHTML = '';
const im2 = document.createElement('img');
im2.src = srcData; im2.alt = '';
ico2.appendChild(im2);
}
const op2 = store.get('app-icon-opacity-' + k2);
if (op2) applyAppIconOpacity(a2, parseInt(op2, 10));
applyAppIconFit(a2);
n++;
});
toast('已把同图应用到 ' + n + ' 个图标（可在装修模式逐个改回）');
} else if (v === 'opacity' && hasCustom) {
const curOp = parseInt(store.get('app-icon-opacity-' + key) || '100', 10);
window.openModal('图标透明度', '', (vv) => {
const pct = parseInt(vv, 10);
if (isNaN(pct) || pct < 0 || pct > 100) { toast('请输入 0-100 的数字'); return; }
if (pct === 100) store.remove('app-icon-opacity-' + key);
else store.set('app-icon-opacity-' + key, String(pct));
applyAppIconOpacity(app, pct);
}, {
noInput: true,
slider: {
min: 0, max: 100, step: 1, value: curOp, label: '拖动调整图标透明度', unit: '%',
onChange: (val) => { applyAppIconOpacity(app, val); },
},
pills: [
{ label: '100%', value: '100' },
{ label: '80%', value: '80' },
{ label: '60%', value: '60' },
{ label: '40%', value: '40' },
{ label: '20%', value: '20' },
],
});
} else if (v === 'up') moveApp('up');
else if (v === 'down') moveApp('down');
else if (v === 'hide') {
const hidden = getHiddenIcons();
if (hidden.indexOf(key) < 0) hidden.push(key);
setHiddenIcons(hidden);
app.style.display = 'none';
toast('已隐藏，可在装修栏恢复');
}
}, { noInput: true, pills: pills });
} else {
pickFile();
}
};
const iconFitSlider = (label, min, max, step, val, unit, onInput) => {
const row = document.createElement('div');
row.style.cssText = 'display:flex;align-items:center;gap:8px';
const lb = document.createElement('span');
lb.textContent = label;
lb.style.cssText = 'font-size:11.5px;color:var(--muted,#888);flex:none;width:74px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
const inp = document.createElement('input');
inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step || 1;
inp.value = String(val);
inp.style.cssText = 'flex:1;min-width:0';
const vv = document.createElement('span');
vv.style.cssText = 'font-size:11px;color:var(--muted,#999);flex:none;width:40px;text-align:right';
vv.textContent = inp.value + unit;
inp.addEventListener('input', () => { vv.textContent = inp.value + unit; onInput(inp.value); });
row.appendChild(lb); row.appendChild(inp); row.appendChild(vv);
row.__input = inp; row.__val = vv; row.__unit = unit;
return row;
};
const iconFitVals = (key) => {
const zRaw = parseInt(store.get('app-icon-zoom-' + key) || '100', 10);
const g = (k, d) => { const v = store.get(k); if (v === null || v === undefined || v === '') return d; const n = parseInt(v, 10); return isNaN(n) ? d : n; };
return {
z: (isNaN(zRaw) || zRaw < 100) ? 100 : Math.min(300, zRaw),
x: g('app-icon-pos-x-' + key, 50),
y: g('app-icon-pos-y-' + key, 50),
};
};
let iconFitHi = null;
const iconFitHighlight = (app) => {
if (iconFitHi && iconFitHi !== app) { try { iconFitHi.style.boxShadow = ''; } catch (e) {} }
iconFitHi = app || null;
if (iconFitHi) { try { iconFitHi.style.boxShadow = '0 0 0 3px rgba(47,111,208,.85)'; } catch (e) {} }
};
const openIconFitPanel = (app) => {
window.__iconAdjustPick = false;
if (!app || !app.dataset.app || !store.get('app-icon-' + app.dataset.app)) {
toast('这个图标还没有自定义图片，先上传一张');
return;
}
const key = app.dataset.app;
let p = document.getElementById('icon-fit-panel');
if (!p) {
p = document.createElement('div');
p.id = 'icon-fit-panel';
p.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:96;background:var(--card-bg,#fff);background:color-mix(in srgb, var(--card-bg,#fff) 82%, transparent);color:var(--ink,#111);box-shadow:0 -6px 24px rgba(0,0,0,.18);border-radius:16px 16px 0 0;overflow-y:auto;overflow-x:hidden;padding:0 12px calc(10px + var(--mochi-safe-bottom,env(safe-area-inset-bottom,0px)));box-sizing:border-box;display:none;flex-direction:column;gap:8px';
document.body.appendChild(p);
}
const nameEl = app.querySelector('.app-name');
const name = (nameEl && nameEl.textContent.trim()) || key;
const cur = iconFitVals(key);
p.innerHTML = '';
const grip = document.createElement('div');
grip.style.cssText = 'width:36px;height:4px;border-radius:2px;background:var(--card-border,#ddd);margin:7px auto 0;flex:none';
p.appendChild(grip);
const hd = document.createElement('div');
hd.style.cssText = 'display:flex;align-items:center;gap:8px;flex:none';
const hdTxt = document.createElement('span');
hdTxt.textContent = '调整「' + name + '」的图片位置';
hdTxt.style.cssText = 'font-size:13px;font-weight:700;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
const mkMini = (label, fn, cssExtra) => {
const b = document.createElement('button');
b.textContent = label;
b.style.cssText = 'flex:none;border:1px solid var(--card-border,#ddd);background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);font-size:11.5px;border-radius:8px;padding:4px 9px;cursor:pointer' + (cssExtra || '');
b.addEventListener('click', fn);
return b;
};
const closePanel = () => { p.style.display = 'none'; window.__iconFitPanelOpen = false; iconFitHighlight(null); };
const closeBtn = mkMini('\u2715', closePanel, ';padding:4px 8px');
hd.appendChild(hdTxt); hd.appendChild(closeBtn);
p.appendChild(hd);
const setFit = (patch) => {
const next = Object.assign({}, iconFitVals(key), patch);
if (next.z === 100) store.remove('app-icon-zoom-' + key); else store.set('app-icon-zoom-' + key, String(next.z));
if (next.x === 50) store.remove('app-icon-pos-x-' + key); else store.set('app-icon-pos-x-' + key, String(next.x));
if (next.y === 50) store.remove('app-icon-pos-y-' + key); else store.set('app-icon-pos-y-' + key, String(next.y));
applyAppIconFit(app);
hint.textContent = next.z === 100
? '先放大一点，再拖「水平/垂直位置」——不放大时只有原图被裁掉的部分能移动'
: '图片即时生效：放大后可水平/垂直移动到任意部位';
};
const hint = document.createElement('div');
hint.style.cssText = 'font-size:10.5px;color:var(--muted,#999);line-height:1.5;flex:none';
const zRow = iconFitSlider('缩放', 100, 300, 5, cur.z, '%', (v) => setFit({ z: parseInt(v, 10) }));
const xRow = iconFitSlider('水平位置', 0, 100, 1, cur.x, '%', (v) => setFit({ x: parseInt(v, 10) }));
const yRow = iconFitSlider('垂直位置', 0, 100, 1, cur.y, '%', (v) => setFit({ y: parseInt(v, 10) }));
p.appendChild(zRow); p.appendChild(xRow); p.appendChild(yRow);
p.appendChild(hint);
const btns = document.createElement('div');
btns.style.cssText = 'display:flex;gap:8px;flex:none;padding-bottom:2px';
const resetBtn = mkMini('重置为默认', () => {
store.remove('app-icon-zoom-' + key);
store.remove('app-icon-pos-x-' + key);
store.remove('app-icon-pos-y-' + key);
applyAppIconFit(app);
const v0 = iconFitVals(key);
zRow.__input.value = String(v0.z); zRow.__val.textContent = v0.z + zRow.__unit;
xRow.__input.value = String(v0.x); xRow.__val.textContent = v0.x + xRow.__unit;
yRow.__input.value = String(v0.y); yRow.__val.textContent = v0.y + yRow.__unit;
hint.textContent = '已重置：图片按默认居中铺满';
toast('已重置图片位置');
}, ';flex:1;padding:7px;font-size:12px');
const doneBtn = mkMini('完成', () => {
closePanel();
toast('图标图片已保存，刷新后仍是这个位置');
}, ';flex:1;padding:7px;font-size:12px;font-weight:700');
btns.appendChild(resetBtn); btns.appendChild(doneBtn);
p.appendChild(btns);
hint.textContent = cur.z === 100
? '先放大一点，再拖「水平/垂直位置」——不放大时只有原图被裁掉的部分能移动'
: '图片即时生效：放大后可水平/垂直移动到任意部位';
iconFitHighlight(app);
p.style.display = 'flex';
window.__iconFitPanelOpen = true;
};
window.mochiIconFitPanel = openIconFitPanel;
grids.forEach(grid => {
grid.addEventListener('click', (e) => {
if (!grid.classList.contains('editing')) return;
const app = e.target.closest('.app');
if (!app) return;
e.stopPropagation();
window.openIconMenu(app);
});
});
document.addEventListener('click', (e) => {
const grid = e.target.closest ? e.target.closest('.app-grid') : null;
if (!grid || !grid.classList.contains('editing')) return;
const app = e.target.closest('.app');
if (!app) return;
window.openIconMenu(app);
});
const phoneDecorEl = document.getElementById('page-phone');
if (phoneDecorEl) {
phoneDecorEl.addEventListener('click', (e) => {
if (!phoneDecorEl.classList.contains('decor-on')) return;
if (e.target.closest('.desk-lib') || e.target.closest('.decor-bar') || e.target.closest('.desk-page-add')) return;
const app = e.target.closest('.app');
if (!app) return;
const grid = app.closest('.app-grid');
if (grid && grid.classList.contains('editing')) return;
e.stopPropagation();
window.openIconMenu(app);
});
}
const iconRow = document.getElementById('row-custom-icon');
const enterDecor = () => {
document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
const phoneTab = document.querySelector('.tab[data-page="page-phone"]');
if (phoneTab) phoneTab.classList.add('active');
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const phonePage = document.getElementById('page-phone');
if (phonePage) phonePage.hidden = false;
document.querySelectorAll('.app-grid').forEach(g => g.classList.add('editing'));
const phone = document.getElementById('page-phone');
if (phone) phone.classList.add('decor-on');
const bar = document.getElementById('decor-bar');
if (bar) bar.hidden = false;
};
if (iconRow) {
iconRow.addEventListener('click', enterDecor);
}
const iconBatchRow = document.getElementById('row-icon-batch');
if (iconBatchRow) {
iconBatchRow.addEventListener('click', () => {
if (window.__iconBatchQ && window.__iconBatchQ.length) { window.__iconBatchQ = null; toast('已取消批量换图'); return; }
const doBatchUndo = () => {
const stack = window.__iconBatchUndo || [];
if (!stack.length) { toast('没有可撤销的批量换图'); return; }
stack.forEach((it) => {
if (it.prev) store.set('app-icon-' + it.key, it.prev);
else store.remove('app-icon-' + it.key);
});
window.__iconBatchUndo = [];
try { restoreAppIcons(); } catch (e) {}
toast('已撤销，' + stack.length + ' 个图标恢复原样');
};
if ((window.__iconBatchUndo || []).length && window.openModal) {
window.openModal('批量上传图标', '', (v) => {
if (v === 'undo') doBatchUndo();
else if (v === 'new') startPick();
}, { noInput: true, pills: [{ label: '选择图片，开始新批量', value: 'new' }, { label: '撤销上次批量换图', value: 'undo' }] });
return;
}
function startPick() {
window.mochiFilePick({
id: 'mochi-icon-batch-pick', accept: 'image/*', multiple: true,
onFiles: (fs) => {
if (!fs.length) { toast('没有取到图片，请再选一次'); return; }
toast('正在处理 ' + fs.length + ' 张图片…');
const imgs = [];
let chain = Promise.resolve();
fs.forEach((f) => {
chain = chain.then(() => new Promise((res) => {
const r = new FileReader();
r.onload = () => {
compressImage(r.result, 256).then((d) => { if (d) imgs.push(d); res(); });
};
r.onerror = () => res();
r.readAsDataURL(f);
}));
});
chain.then(() => {
if (!imgs.length) { toast('图片过大或格式不支持，请换小图'); return; }
window.__iconBatchQ = imgs;
window.__iconBatchTotal = imgs.length;
window.__iconBatchUndo = []; // 撤销栈只保最近一次批量
enterDecor();
toast('已载入 ' + imgs.length + ' 张——到桌面按顺序点图标，每点一个换一张');
});
}
});
}
startPick();
});
}
const iconFitRow = document.getElementById('row-icon-fit');
if (iconFitRow) {
iconFitRow.addEventListener('click', () => {
try { enterDecor(); } catch (e) {}
window.__iconAdjustPick = true;
toast('点桌面上要调整的图标，就能调它的图片位置');
});
}
const tabbarStyleRow = document.getElementById('row-tabbar-beauty');
if (tabbarStyleRow) {
tabbarStyleRow.addEventListener('click', () => openBeautyDrawer('tabbar'));
}
const tabbarIconRow = document.getElementById('row-tabbar-icons');
if (tabbarIconRow) {
tabbarIconRow.addEventListener('click', () => {
window.openModal('上传底部栏按钮图片', '', (v) => { if (v) tabIconMenu(v); }, {
noInput: true, staticText: '要换哪个按钮？（屏幕底部一行，从左到右）',
pills: TABBAR_PAGES.map(pk => ({ label: TABBAR_PAGE_NAMES[pk], value: pk }))
});
});
}
(function bindQuickPanel() {
const bind = (id, targetId) => { const b = document.getElementById(id); const t = document.getElementById(targetId); if (b && t) b.addEventListener('click', () => t.click()); };
bind('dq-accent', 'row-accent-color');
bind('dq-bg', 'row-bg-preset');
bind('dq-radius', 'row-desk-card-radius');
bind('dq-tabbar', 'row-tabbar-beauty'); // #769：底部栏直达
bind('dq-icon', 'row-custom-icon'); // #1516：图标自定义直达（row-custom-icon 即进装修模式）
})();
let beautyDockBot = null;
function beautyDrawerReserve() {
try {
const tb = document.querySelector('.tabbar');
const t = tb && tb.getBoundingClientRect();
if (t && t.height && t.top > 0) return Math.max(14, Math.round(window.innerHeight - t.top + 8));
} catch (e) {}
return 14;
}
function beautyDrawerApplyBottom() {
const d = document.getElementById('beauty-drawer');
if (!d) return;
d.style.bottom = (beautyDockBot == null ? beautyDrawerReserve() : beautyDockBot) + 'px';
}
let beautyDockObs = null;
function watchBeautyDockPages() {
if (beautyDockObs || !('MutationObserver' in window)) return;
try {
beautyDockObs = new MutationObserver(function () { if (beautyDockBot == null) beautyDrawerApplyBottom(); });
document.querySelectorAll('.page').forEach(function (p) { beautyDockObs.observe(p, { attributes: true, attributeFilter: ['hidden'] }); });
} catch (e) { beautyDockObs = null; }
}
const openBeautyDrawer = (secKey) => {
document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
const phoneTab = document.querySelector('.tab[data-page="page-phone"]');
if (phoneTab) phoneTab.classList.add('active');
document.querySelectorAll('.page').forEach(pg => pg.hidden = true);
const phonePage = document.getElementById('page-phone');
if (phonePage) phonePage.hidden = false;
let d = document.getElementById('beauty-drawer');
if (!d) {
d = document.createElement('div');
d.id = 'beauty-drawer';
document.body.appendChild(d);
}
d.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:95;max-height:40vh;transition:bottom .16s ease;background:var(--card-bg,#fff);background:color-mix(in srgb, var(--card-bg,#fff) 72%, transparent);color:var(--ink,#111);box-shadow:0 -6px 24px rgba(0,0,0,.18);border-radius:16px 16px 0 0;overflow-y:auto;overflow-x:hidden;padding:0 12px calc(10px + var(--mochi-safe-bottom,env(safe-area-inset-bottom,0px)));box-sizing:border-box;display:flex;flex-direction:column;gap:8px';
d.innerHTML = '';
const grip = document.createElement('div');
grip.style.cssText = 'width:36px;height:4px;border-radius:2px;background:var(--card-border,#ddd);margin:7px auto 0;flex:none';
d.appendChild(grip);
const mkMini = (label, fn, cssExtra) => {
const b = document.createElement('button');
b.textContent = label;
b.style.cssText = 'flex:none;border:1px solid var(--card-border,#ddd);background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);font-size:11.5px;border-radius:8px;padding:4px 9px;cursor:pointer' + (cssExtra || '');
b.addEventListener('click', fn);
return b;
};
const hd = document.createElement('div');
hd.style.cssText = 'display:flex;align-items:center;gap:8px;flex:none';
const hdTxt = document.createElement('span');
hdTxt.textContent = '边看边调（即时生效）';
hdTxt.style.cssText = 'font-size:13px;font-weight:700;flex:none';
const hdHint = document.createElement('span');
hdHint.textContent = '按住标题行上下拖 · 让开看桌面';
hdHint.style.cssText = 'font-size:11px;color:var(--muted,#888);flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
const panelBody = document.createElement('div');
panelBody.style.cssText = 'display:flex;flex-direction:column;gap:8px;flex:none';
const body = document.createElement('div');
body.style.cssText = 'display:flex;flex-direction:column;gap:8px;flex:none';
const foldBtn = mkMini('收起', () => {
const willFold = panelBody.style.display !== 'none';
panelBody.style.display = willFold ? 'none' : 'flex';
foldBtn.textContent = willFold ? '展开' : '收起';
});
const closeBtn = mkMini('\u2715', () => { d.style.display = 'none'; showThemePage(); }, ';padding:4px 8px');
hd.appendChild(hdTxt); hd.appendChild(hdHint); hd.appendChild(foldBtn); hd.appendChild(closeBtn);
d.appendChild(hd);
const bindDrawerDrag = (el) => {
el.style.touchAction = 'none';
el.style.cursor = 'grab';
let sy = 0, sb = 0, drag = false;
el.addEventListener('pointerdown', (e) => {
if (e.target.closest('button')) return;
if (e.pointerType === 'mouse' && e.button !== 0) return;
drag = true; sy = e.clientY;
sb = beautyDockBot == null ? beautyDrawerReserve() : beautyDockBot;
d.style.transition = 'none';
try { el.setPointerCapture(e.pointerId); } catch (er) {}
e.preventDefault();
});
el.addEventListener('pointermove', (e) => {
if (!drag) return;
beautyDockBot = Math.max(0, Math.min(Math.round(window.innerHeight * 0.6), Math.round(sb + sy - e.clientY)));
beautyDrawerApplyBottom();
e.preventDefault();
});
const up = () => {
if (!drag) return;
drag = false;
d.style.transition = 'bottom .16s ease';
if ((beautyDockBot || 0) <= beautyDrawerReserve() + 6) beautyDockBot = null; // 拖回自动位＝吸附复位
beautyDrawerApplyBottom();
};
el.addEventListener('pointerup', up);
el.addEventListener('pointercancel', up);
};
bindDrawerDrag(grip);
bindDrawerDrag(hd); // grip 只有 4px 高，标题行才是主拖拽把手
const chipsRow = document.createElement('div');
chipsRow.style.cssText = 'display:flex;gap:6px;flex:none';
panelBody.appendChild(chipsRow);
panelBody.appendChild(body);
d.appendChild(panelBody);
let undoArmed = false;
const armUndo = () => { if (undoArmed) return; undoArmed = true; try { pushBeautyUndo(); } catch (e) {} };
const mkSlider = (label, key, varName, min, max, step, unit, defVal, apply, persist) => {
const row = document.createElement('div');
row.style.cssText = 'display:flex;align-items:center;gap:8px';
const lb = document.createElement('span');
lb.textContent = label;
lb.style.cssText = 'font-size:11.5px;color:var(--muted,#888);flex:none;width:74px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
const inp = document.createElement('input');
inp.type = 'range'; inp.min = min; inp.max = max; inp.step = step || 1;
const cur = store.get(key);
inp.value = (cur !== null && cur !== undefined && cur !== '') ? cur : String(defVal != null ? defVal : Math.round((min + max) / 2));
inp.style.cssText = 'flex:1;min-width:0';
const vv = document.createElement('span');
vv.style.cssText = 'font-size:11px;color:var(--muted,#999);flex:none;width:40px;text-align:right';
vv.textContent = inp.value + unit;
const doApply = apply || ((v) => { document.documentElement.style.setProperty(varName, v + unit); });
const doPersist = persist || ((v) => store.set(key, v));
inp.addEventListener('input', () => { vv.textContent = inp.value + unit; armUndo(); doApply(inp.value); });
inp.addEventListener('change', () => { doPersist(inp.value); });
row.appendChild(lb); row.appendChild(inp); row.appendChild(vv);
return row;
};
const mkAdjRow = (label, axis, varName, min, max, hint) => {
const row = document.createElement('div');
row.style.cssText = 'display:flex;align-items:center;gap:8px';
const lb = document.createElement('span');
lb.textContent = label;
lb.style.cssText = 'font-size:11.5px;color:var(--muted,#888);flex:none;width:74px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
const inp = document.createElement('input');
inp.type = 'range'; inp.min = min; inp.max = max; inp.step = 1;
let cur = 0;
try { cur = (window.mochiScreenAdj && window.mochiScreenAdj.all()[axis]) || 0; } catch (e) {}
inp.value = String(cur);
inp.style.cssText = 'flex:1;min-width:0';
const vv = document.createElement('span');
vv.style.cssText = 'font-size:11px;color:var(--muted,#999);flex:none;width:40px;text-align:right';
vv.textContent = cur + 'px';
inp.addEventListener('input', () => {
vv.textContent = inp.value + 'px';
try { document.documentElement.style.setProperty(varName, parseInt(inp.value, 10) + 'px'); } catch (e) {}
});
inp.addEventListener('change', () => { try { window.mochiScreenAdj && window.mochiScreenAdj.set(axis, inp.value); } catch (e) {} });
const hp = document.createElement('div');
hp.style.cssText = 'font-size:10.5px;color:var(--muted,#999);line-height:1.5';
hp.textContent = hint;
row.appendChild(lb); row.appendChild(inp); row.appendChild(vv);
const box = document.createElement('div');
box.style.cssText = 'display:flex;flex-direction:column;gap:3px';
box.appendChild(row); box.appendChild(hp);
return box;
};
const PALETTE = ['#111111', '#ffffff', '#e05555', '#ff8800', '#ffd54f', '#4a9d5e', '#3a7bd5', '#8e5bd5', '#e055a0', '#8a8a8a'];
let colorItems = [];
let paletteHost = null;
const mkColorItem = (label, key, varName, isGlobal, onSet) => {
const el = document.createElement('div');
el.style.cssText = 'display:flex;align-items:center;gap:7px;padding:6px 8px;border:1px solid var(--card-border,#ddd);border-radius:9px;cursor:pointer;min-width:0';
const sw = document.createElement('span');
sw.style.cssText = 'width:18px;height:18px;border-radius:5px;border:1px solid var(--card-border,#ddd);flex:none;background:#fff';
const tx = document.createElement('span');
tx.textContent = label;
tx.style.cssText = 'font-size:11.5px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
el.appendChild(sw); el.appendChild(tx);
const curGet = () => { try { return (isGlobal ? localStorage.getItem(key) : store.get(key)) || ''; } catch (e) { return ''; } };
const paint = () => {
let c = curGet();
if (!c) { try { c = String(getComputedStyle(document.documentElement).getPropertyValue(varName) || '').trim(); } catch (e) {} }
sw.style.background = c || '#ffffff';
};
const curSet = (v) => {
armUndo();
if (onSet) { try { onSet(v); } catch (e) {} paint(); return; }
if (v === null) {
try { if (isGlobal) localStorage.removeItem(key); else store.remove(key); } catch (e) {}
document.documentElement.style.removeProperty(varName);
} else {
document.documentElement.style.setProperty(varName, v);
if (isGlobal) { try { localStorage.setItem(key, v); } catch (e) {} } else store.set(key, v);
}
paint();
};
const item = { el, label, curGet, curSet, paint };
el.addEventListener('click', () => {
colorItems.forEach(it => { it.el.style.borderColor = 'var(--card-border,#ddd)'; });
el.style.borderColor = 'var(--ink,#111)';
renderPalette(item);
});
paint();
colorItems.push(item);
return el;
};
const renderPalette = (item) => {
if (!paletteHost) return;
paletteHost.innerHTML = '';
const strip = document.createElement('div');
strip.style.cssText = 'display:flex;align-items:center;gap:6px;flex-wrap:wrap';
const cur = item.curGet();
PALETTE.forEach(c => {
const dot = document.createElement('span');
dot.style.cssText = 'width:23px;height:23px;border-radius:7px;border:1px solid var(--card-border,#ddd);cursor:pointer;flex:none;background:' + c;
if (cur && String(cur).toLowerCase() === c.toLowerCase()) dot.style.borderColor = 'var(--ink,#111)';
dot.addEventListener('click', () => item.curSet(c));
strip.appendChild(dot);
});
const def = document.createElement('button');
def.textContent = '默认';
def.style.cssText = 'font-size:11px;padding:3px 8px;border:1px solid var(--card-border,#ddd);border-radius:8px;background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);cursor:pointer';
def.addEventListener('click', () => item.curSet(null));
strip.appendChild(def);
paletteHost.appendChild(strip);
const tip = document.createElement('div');
tip.style.cssText = 'font-size:10.5px;color:var(--muted,#999);margin-top:5px;display:flex;align-items:center;gap:6px;flex-wrap:wrap';
const tipTx = document.createElement('span');
tipTx.textContent = '正在调「' + item.label + '」，点色块即时生效';
const hexBtn = document.createElement('button');
hexBtn.textContent = '手输色值';
hexBtn.style.cssText = 'font-size:11px;padding:3px 8px;border:1px solid var(--card-border,#ddd);border-radius:8px;background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);cursor:pointer';
hexBtn.addEventListener('click', () => {
openHexColorModal('输入' + item.label + '色值', item.curGet() || '#111111', (c) => { item.curSet(c); toast(item.label + '已设为 ' + String(c).toUpperCase()); });
});
tip.appendChild(tipTx); tip.appendChild(hexBtn);
paletteHost.appendChild(tip);
};
const zoomWorks = !(window.matchMedia && window.matchMedia('(max-width: 900px)').matches) && !document.documentElement.classList.contains('force-mobile');
const SECS = [
{ key: 'color', label: '颜色', build: () => {
const wrap = document.createElement('div');
wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px';
const grid = document.createElement('div');
grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px';
grid.appendChild(mkColorItem('主题色', 'xy-home-v2:accent-color', '--btn-bg', true, (v) => {
try { if (v) localStorage.setItem(ACCENT_KEY, v); else localStorage.removeItem(ACCENT_KEY); } catch (e) {}
try { applyAccentColor(v || ''); } catch (e) {}
}));
grid.appendChild(mkColorItem('组件背景', 'widget-bg-color', '--widget-bg', false));
grid.appendChild(mkColorItem('边框', 'widget-border-color', '--widget-border', false));
grid.appendChild(mkColorItem('按钮', 'widget-btn-color', '--widget-btn', false));
grid.appendChild(mkColorItem('按钮文字', 'widget-btn-text-color', '--widget-btn-text', false));
grid.appendChild(mkColorItem('爱心外框', 'widget-heart-color', '--widget-heart', false));
paletteHost = document.createElement('div');
wrap.appendChild(grid);
wrap.appendChild(paletteHost);
const txBtn = document.createElement('button');
txBtn.textContent = '改桌面文字颜色（进装修模式点文字）';
txBtn.style.cssText = 'padding:7px;border:1px solid var(--card-border,#ddd);border-radius:9px;background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);font-size:11.5px;cursor:pointer';
txBtn.addEventListener('click', () => { d.style.display = 'none'; try { enterDecor(); } catch (e) {} });
wrap.appendChild(txBtn);
wrap.appendChild(mkSlider('透明度', 'widget-opacity', '--widget-opacity', 40, 100, 5, '%', 100, (v) => {
applyWidgetOpacity(parseInt(v, 10)); // 复用设置页 applier：写 --widget-opacity + 同步标签
}));
return wrap;
} },
{ key: 'size', label: '尺寸', build: () => {
const wrap = document.createElement('div');
wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px';
wrap.appendChild(mkSlider('组件圆角', 'desk-card-radius', '--desk-card-radius', 0, 30, 1, 'px', 20, (v) => {
applyCardRadius(parseInt(v, 10)); // 复用设置页 applier（写 var + 「默认」文案）
}, (v) => { const n = parseInt(v, 10); if (n === 20) store.remove('desk-card-radius'); else store.set('desk-card-radius', String(n)); }));
wrap.appendChild(mkSlider('图标圆角', 'ico-radius', '--app-ico-radius', 0, 30, 1, 'px', 18, (v) => {
applyIcoRadius(parseInt(v, 10));
}));
if (zoomWorks) {
wrap.appendChild(mkSlider('桌面字号', 'desk-font-size', '--desk-font-scale', 85, 120, 1, '%', 100, (v) => {
document.documentElement.style.setProperty('--desk-font-scale', String(parseInt(v, 10) / 100));
syncDeskZoomClass(); // #707：值≠1 才挂缩放类（见 applyDeskFontPct 同编号注释）
}));
wrap.appendChild(mkSlider('卡片大小', 'desk-card-scale', '--desk-card-scale', 80, 120, 1, '%', 100, (v) => {
document.documentElement.style.setProperty('--desk-card-scale', String(parseInt(v, 10) / 100));
syncDeskZoomClass(); // #707
}));
} else {
const nt = document.createElement('div');
nt.style.cssText = 'font-size:10.5px;color:var(--muted,#999);line-height:1.5';
nt.textContent = '桌面字号 / 卡片大小仅电脑端（大屏）生效，手机端为性能保持默认。';
wrap.appendChild(nt);
}
return wrap;
} },
{ key: 'bg', label: '背景', build: () => {
const wrap = document.createElement('div');
wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px';
wrap.appendChild(mkSlider('背景模糊', 'bg-blur', '--desk-bg-blur', 0, 20, 1, 'px', 0, (v) => {
applyBgBlur(parseInt(v, 10)); // 写 --desk-bg-blur + toggle .desk-blur-on（旧代码写死变量名 --bg-blur 无人消费＝调了没反应）
}, (v) => { const n = parseInt(v, 10); if (n > 0) store.set('bg-blur', String(n)); else store.remove('bg-blur'); }));
wrap.appendChild(mkSlider('背景遮罩', 'bg-mask-op', '--desk-bg-mask-op', 0, 80, 5, '%', 0, (v) => {
applyBgMaskOp(parseInt(v, 10)); // 写 --desk-bg-mask-op（旧代码写死 --bg-mask-op 无人消费）
}, (v) => { const n = parseInt(v, 10); if (n > 0) store.set('bg-mask-op', String(n)); else store.remove('bg-mask-op'); }));
wrap.appendChild(mkAdjRow('图标区上下', 'desk', '--mochi-desk-adj', -60, 60, '开全屏后桌面图标整体偏上＝往正拖下移；只影响桌面页，本机保存'));
const bgZoomRow = document.createElement('button');
bgZoomRow.textContent = '壁纸缩放 / 定位（铺满后放大，不露底色）';
bgZoomRow.style.cssText = 'padding:8px;border:1px solid var(--card-border,#ddd);border-radius:9px;background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);font-size:11.5px;cursor:pointer';
bgZoomRow.addEventListener('click', () => {
const row = document.getElementById('row-bg-adjust');
if (!row) { try { window.toast && window.toast('请先在壁纸图库里选一张壁纸'); } catch (e) {} return; }
d.style.display = 'none'; row.click();
});
wrap.appendChild(bgZoomRow);
const bgBtn = document.createElement('button');
bgBtn.textContent = '更换壁纸 / 内置预设 / 上传图片';
bgBtn.style.cssText = 'padding:8px;border:1px solid var(--card-border,#ddd);border-radius:9px;background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);font-size:11.5px;cursor:pointer';
bgBtn.addEventListener('click', () => {
d.style.display = 'none'; showThemePage();
const row = document.getElementById('row-bg-preset');
if (row) row.click();
});
wrap.appendChild(bgBtn);
return wrap;
} },
{ key: 'icon', label: '图标', build: () => {
const wrap = document.createElement('div');
wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px';
const mkAct = (label, fn) => {
const b = document.createElement('button');
b.textContent = label;
b.style.cssText = 'padding:8px;border:1px solid var(--card-border,#ddd);border-radius:9px;background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);font-size:11.5px;cursor:pointer';
b.addEventListener('click', fn);
return b;
};
wrap.appendChild(mkAct('上传单个图标图片（点图标）', () => {
d.style.display = 'none';
try { enterDecor(); } catch (e) {}
window.__iconAdjustPick = false;
toast('点桌面上要换图的图标，选「上传图片」');
}));
wrap.appendChild(mkAct('批量上传桌面图标图片（可多选）', () => {
d.style.display = 'none';
const row = document.getElementById('row-icon-batch');
if (row) row.click(); else toast('入口暂不可达，请到设置 → 手机桌面美化 → 批量上传图标图片');
}));
const fitBtn = mkAct('调整图标图片位置（点图标）', () => {
d.style.display = 'none';
try { enterDecor(); } catch (e) {}
window.__iconAdjustPick = true;
toast('点桌面上要调整的图标，就能调它的图片位置');
});
fitBtn.style.fontWeight = '600';
wrap.appendChild(fitBtn);
const note = document.createElement('div');
note.style.cssText = 'font-size:10.5px;color:var(--muted,#999);line-height:1.5';
note.textContent = '换单个图标＝点「上传单个图标图片」后点桌面图标选「上传图片」；换一批用批量上传。上传过的图片可单独调「缩放 / 水平位置 / 垂直位置」，即时生效、不用重新上传。';
wrap.appendChild(note);
return wrap;
} },
{ key: 'tabbar', label: '底部栏', build: () => {
const wrap = document.createElement('div');
wrap.style.cssText = 'display:flex;flex-direction:column;gap:8px';
const upRow = document.createElement('div');
upRow.style.cssText = 'display:flex;gap:6px';
TABBAR_PAGES.forEach(pk => {
const b = document.createElement('button');
b.textContent = TABBAR_PAGE_NAMES[pk] + '按钮图片';
b.style.cssText = 'flex:1;font-size:11.5px;padding:7px 0;border:1px solid var(--card-border,#ddd);border-radius:9px;background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);cursor:pointer';
b.addEventListener('click', () => tabIconMenu(pk));
upRow.appendChild(b);
});
wrap.appendChild(upRow);
const setBarVar = (name, v) => { if (v === null || v === undefined || v === '') document.documentElement.style.removeProperty(name); else document.documentElement.style.setProperty(name, v); };
wrap.appendChild(mkSlider('图片透明度', 'tab-icon-opacity', '', 20, 100, 5, '%', 100, (v) => {
document.querySelectorAll('.tabbar .tab img').forEach(im => { im.style.opacity = String(parseInt(v, 10) / 100); });
}, (v) => { const n = parseInt(v, 10); if (n >= 100) store.remove('tab-icon-opacity'); else store.set('tab-icon-opacity', String(n)); }));
wrap.appendChild(mkSlider('背景透明度', 'tabbar-bg-op', '', 0, 100, 5, '%', 100, (v) => {
const w = tabbarNum('tabbar-whole-op', 100, 0, 100);
setBarVar('--tabbar-bg-a', (parseInt(v, 10) * w) >= 10000 ? null : String(Math.round(parseInt(v, 10) * w) / 10000));
}, (v) => { const n = parseInt(v, 10); if (n >= 100) store.remove('tabbar-bg-op'); else store.set('tabbar-bg-op', String(n)); applyTabbarStyle(); }));
wrap.appendChild(mkSlider('整栏透明度', 'tabbar-whole-op', '', 0, 100, 5, '%', 100, (v) => {
const n = parseInt(v, 10);
const bg = tabbarNum('tabbar-bg-op', 100, 0, 100);
setBarVar('--tabbar-bg-a', (n * bg) >= 10000 ? null : String(Math.round(n * bg) / 10000));
setBarVar('--tabbar-ico-a', String(Math.max(n, 12) / 100)); // 12% 图标下限：背景可全透，图标永远留一丝影
const bar = document.querySelector('.tabbar');
if (bar) bar.classList.toggle('tabbar-faint', bg < 50 || n < 50);
}, (v) => { const n = parseInt(v, 10); if (n >= 100) store.remove('tabbar-whole-op'); else store.set('tabbar-whole-op', String(n)); applyTabbarStyle(); }));
wrap.appendChild(mkSlider('栏圆角', 'tabbar-radius', '--tabbar-radius', 0, 30, 1, 'px', 22, null, (v) => { const n = parseInt(v, 10); if (n === 22) store.remove('tabbar-radius'); else store.set('tabbar-radius', String(n)); }));
wrap.appendChild(mkSlider('背景模糊', 'tabbar-blur', '', 0, 20, 1, 'px', 0, (v) => {
const n = parseInt(v, 10);
setBarVar('--tabbar-blur', n > 0 ? n + 'px' : null);
const bar = document.querySelector('.tabbar');
if (bar) bar.classList.toggle('tabbar-blur-on', n > 0);
}, (v) => { const n = parseInt(v, 10); if (n > 0) store.set('tabbar-blur', String(n)); else store.remove('tabbar-blur'); }));
wrap.appendChild(mkSlider('图标大小', 'tabbar-icon-size', '--tabbar-ico-size', 18, 34, 1, 'px', 23, null, (v) => { const n = parseInt(v, 10); if (n === 23) store.remove('tabbar-icon-size'); else store.set('tabbar-icon-size', String(n)); }));
paletteHost = document.createElement('div');
const cgrid = document.createElement('div');
cgrid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px';
cgrid.appendChild(mkColorItem('栏背景色', 'tabbar-bg-color', '--tabbar-bg-color', false));
wrap.appendChild(cgrid);
wrap.appendChild(paletteHost);
const rst = document.createElement('button');
rst.textContent = '恢复底部栏默认';
rst.style.cssText = 'padding:8px;border:1px solid var(--card-border,#ddd);border-radius:9px;background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);font-size:11.5px;cursor:pointer';
rst.addEventListener('click', () => { armUndo(); resetTabbarBeauty(); renderSec('tabbar'); toast('底部栏已恢复默认'); });
wrap.appendChild(rst);
const nt = document.createElement('div');
nt.style.cssText = 'font-size:10.5px;color:var(--muted,#999);line-height:1.5';
nt.textContent = '「背景透明度」只稀释底色；「整栏透明度」连图标一起淡出——图标保底 12%、按屏下瞬间显形，不会消失找不回。按钮图片点上面三个按钮上传（已传过可选更换/移除）。';
wrap.appendChild(nt);
return wrap;
} }
];
let activeSec = 'color';
const paintChips = (key) => {
Array.prototype.forEach.call(chipsRow.children, c => {
const on = c.dataset.sec === key;
const bg = on ? 'var(--ink,#111)' : 'var(--btn-cancel-bg,#fafafa)';
if (c.style.background !== bg) c.style.background = bg;
const fg = on ? 'var(--bg-b,#fff)' : 'var(--ink,#111)';
if (c.style.color !== fg) c.style.color = fg;
const bd = on ? 'var(--ink,#111)' : 'var(--card-border,#ddd)';
if (c.style.borderColor !== bd) c.style.borderColor = bd;
});
};
const renderSec = (key) => {
activeSec = key;
paintChips(key);
body.innerHTML = '';
paletteHost = null;
colorItems = [];
const sec = SECS.filter(s => s.key === key)[0];
if (sec) body.appendChild(sec.build());
};
SECS.forEach(s => {
const c = document.createElement('button');
c.textContent = s.label;
c.dataset.sec = s.key;
c.style.cssText = 'flex:1;font-size:11.5px;padding:5px 0;border:1px solid var(--card-border,#ddd);border-radius:8px;background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);cursor:pointer';
c.addEventListener('click', () => renderSec(s.key));
chipsRow.appendChild(c);
});
renderSec(activeSec);
if (secKey) renderSec(secKey);
beautyDrawerApplyBottom();
d.style.display = 'flex';
watchBeautyDockPages();
if (window.requestAnimationFrame) requestAnimationFrame(() => { if (beautyDockBot == null) beautyDrawerApplyBottom(); });
};
try {
window.addEventListener('resize', () => { if (beautyDockBot == null) beautyDrawerApplyBottom(); });
if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { if (beautyDockBot == null) beautyDrawerApplyBottom(); });
} catch (e) {}
const showThemePage = () => {
try {
document.querySelectorAll('.page').forEach(pg => pg.hidden = true);
const pg = document.getElementById('page-theme');
if (pg) pg.hidden = false;
document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
const setTab = document.querySelector('.tab[data-page="page-setting"]');
if (setTab) setTab.classList.add('active');
} catch (e) {}
};
const dqDrawer = document.getElementById('dq-drawer');
if (dqDrawer) dqDrawer.addEventListener('click', openBeautyDrawer);
(function bindLongPressDecor() {
let timer = null;
const clear = () => { if (timer) { clearTimeout(timer); timer = null; } };
grids.forEach(g => {
const start = (e) => {
const phone = document.getElementById('page-phone');
if (!phone || phone.hidden) return;
if (e.target.closest('.app')) return;
clear();
timer = setTimeout(() => { timer = null; try { enterDecor(); } catch (er) {} }, 500);
};
g.addEventListener('touchstart', start, { passive: true });
g.addEventListener('mousedown', start);
g.addEventListener('touchend', clear);
g.addEventListener('touchmove', clear, { passive: true });
g.addEventListener('mouseup', clear);
g.addEventListener('mouseleave', clear);
});
})();
(function bindThemeSearch() {
const inp = document.getElementById('theme-search-input');
const page = document.getElementById('page-theme');
if (!inp || !page) return;
inp.addEventListener('input', () => {
const q = inp.value.trim().toLowerCase();
const secs = page.querySelectorAll('.them-sec');
const rows = page.querySelectorAll('.set-row');
if (!q) {
rows.forEach(r => r.style.display = '');
const activeTab = page.querySelector('.them-tab.active');
if (activeTab) activeTab.click();
return;
}
secs.forEach(sec => sec.hidden = false);
rows.forEach(r => {
const txtEl = r.querySelector('.txt');
const txt = (txtEl ? txtEl.textContent : '').toLowerCase();
r.style.display = txt.indexOf(q) >= 0 ? '' : 'none';
});
});
})();
(function bindSettingsSearch() {
const inp = document.getElementById('set-search-input');
const page = document.getElementById('page-setting');
if (!inp || !page) return;
const jump = document.createElement('div');
jump.hidden = true;
jump.style.cssText = 'padding:7px 12px 0';
const jumpBtn = document.createElement('div');
jumpBtn.style.cssText = 'display:inline-block;padding:7px 12px;border-radius:9px;background:rgba(47,111,208,.12);color:#2f6fd0;font-size:13px;font-weight:700;cursor:pointer;-webkit-tap-highlight-color:transparent';
jump.appendChild(jumpBtn);
if (inp.parentNode) inp.parentNode.insertBefore(jump, inp.nextSibling);
jumpBtn.addEventListener('click', () => {
const kw = inp.value.trim();
if (!kw) return;
if (typeof window.mochiFeatureHubOpen === 'function') window.mochiFeatureHubOpen(kw);
});
const SEC_NAME = { basic: '通用', chat: '聊天', system: '系统', tools: '工具', diag: '信息诊断', about: '关于' };
const KW = {
'联系人 / 桌面': '切换桌面 多桌面 独立 称呼',
'开启群聊': '多人聊天 群',
'跨桌面查岗': '定位 位置 远程',
'查岗频率': '次数',
'打电话': '拨打 通话',
'深色模式': '夜间模式 暗色模式 黑暗模式 夜间 暗色 黑暗 黑色 主题 dark mode',
'手机桌面美化': '壁纸 主题 图标 字体 字号 圆角 装修 装扮 小组件 桌面美化 底部栏 底栏 导航栏 tabbar',
'回复设置': '概率 回复速度 拍一拍 撤回 已读 触发 自动回复 聊天',
'通话设置': '来电 挂断 通话背景 铃声',
'音效设置': '声音 铃声 提示音 静音',
'功能大全': '索引 直达 查找',
'应用锁': '密码 锁 隐私',
'开屏问答门': '问答 暗号 验证 提问',
'手机布局': '布局 适配 模式',
'离线消息提醒': '通知 推送 通知提醒 新消息 安卓 电脑 主屏幕 iPhone Chrome Edge',
'使用说明': '教程 帮助 常见问题 安装',
'导出数据': '备份 保存 导出',
'导入数据': '恢复 还原 迁移 换机',
'修改摸鱼天数': '恢复 找回 补回 归零 重来 已摸鱼',
'设备兼容诊断': '诊断 兼容 报错 环境',
'顶部避让修正': '安全区 白带 重叠 刘海 添加到主屏幕 独立应用 电脑',
'屏幕适配诊断': '适配 屏幕 空白 裁切',
'屏幕适配微调': '微调 字号 文字大小 放大 变小 偏移 遮挡 裁切 留白 白带 状态栏 手势条 屏幕错位 位置',
'功能诊断': '检测 测试',
'查看存储': '空间 清理 占用',
'压缩图片': '图片 瘦身',
'卡顿自检': '卡顿 优化 流畅',
'字卡使用状态自检': '字卡 自检 可用',
'清除本地数据': '清空 重置 删除',
'新手引导': '教程 上手 入门',
'功能介绍': '介绍 许可 版权 二传'
};
const PY = {
'联系人 / 桌面': 'lxrzm', '开启群聊': 'kqql', '跨桌面查岗': 'kzmcg', '查岗频率': 'cgpl', '打电话': 'dh',
'深色模式': 'ssms', '手机桌面美化': 'sjzmmh', '回复设置': 'hfsz', '通话设置': 'thsz', '音效设置': 'yxsz',
'功能大全': 'gndq', '应用锁': 'yys', '开屏问答门': 'kpwdm', '手机布局': 'sjbj', '离线消息提醒': 'lxxtx',
'使用说明': 'sysm', '导出数据': 'dcsj', '导入数据': 'drsj', '修改摸鱼天数': 'xgmyts', '设备兼容诊断': 'sbjrzd', '顶部避让修正': 'dbbrxz',
'屏幕适配诊断': 'pmspzd', '屏幕适配微调': 'pmspwt', '功能诊断': 'gnzd', '查看存储': 'ckcc', '压缩图片': 'ystp', '卡顿自检': 'kdzj',
'字卡使用状态自检': 'zksyztzj', '清除本地数据': 'qcbdsj', '新手引导': 'xsyd', '功能介绍': 'gnjs'
};
const rowHay = (r) => {
const t = r.querySelector('.txt');
if (!t) return '';
const c = t.cloneNode(true);
c.querySelectorAll('.tag').forEach(x => x.remove());
const base = c.textContent.replace(/\s+/g, ' ').trim();
const sec = r.closest('.them-sec');
let extra = ' ' + (SEC_NAME[sec && sec.dataset.sec] || '');
const tagEl = t.querySelector('[data-setdesc]');
const help = (tagEl && window.__settingsHelpDesc) ? window.__settingsHelpDesc[tagEl.getAttribute('data-setdesc')] : null;
if (help) extra += ' ' + (help.name || '') + ' ' + (help.d || '');
for (const k in KW) { if (base.indexOf(k) >= 0) { extra += ' ' + KW[k]; if (PY[k]) extra += ' ' + PY[k]; } }
return (base + extra).toLowerCase();
};
const emptyTip = document.createElement('div');
emptyTip.id = 'set-search-empty-tip';
emptyTip.hidden = true;
emptyTip.style.cssText = 'padding:14px 12px 4px;text-align:center;font-size:13px;color:var(--muted,#888)';
emptyTip.textContent = '没有匹配的设置项，可换个词试试，或用上方按钮去「功能大全」搜索';
if (jump.parentNode) jump.parentNode.insertBefore(emptyTip, jump.nextSibling);
inp.addEventListener('input', () => {
const q = inp.value.trim().toLowerCase();
const secs = page.querySelectorAll('.them-sec');
const rows = page.querySelectorAll('.set-row');
if (!q) {
jump.hidden = true;
rows.forEach(r => r.style.display = '');
page.querySelectorAll('.set-group').forEach(g => g.style.display = '');
emptyTip.hidden = true;
const activeTab = page.querySelector('.them-tab.active');
if (activeTab) activeTab.click();
return;
}
jump.hidden = false;
jumpBtn.textContent = '在「功能大全」中搜索“' + inp.value.trim() + '” →';
const terms = q.split(/\s+/);
let hits = 0;
rows.forEach(r => {
const hay = rowHay(r);
const ok = terms.every(w => hay.indexOf(w) >= 0);
r.style.display = ok ? '' : 'none';
if (ok) hits++;
});
secs.forEach(sec => {
sec.querySelectorAll('.set-group').forEach(g => {
const rs = g.querySelectorAll('.set-row');
const any = Array.prototype.some.call(rs, x => x.style.display !== 'none');
g.style.display = (rs.length > 0 && !any) ? 'none' : '';
});
sec.hidden = !Array.prototype.some.call(sec.querySelectorAll('.set-row'), x => x.style.display !== 'none');
});
emptyTip.hidden = hits > 0;
});
})();
function paintBeautyVal(el, color, defaultColor, defaultLabel) {
if (!el) return;
const isDefault = !color || color === defaultColor;
el.textContent = isDefault ? (defaultLabel || '默认') : String(color).toUpperCase();
const row = el.closest ? el.closest('.set-row') : null;
if (!row) return;
let chip = row.querySelector('.bfy-val-chip');
if (isDefault) { if (chip) chip.remove(); return; }
if (!chip) {
chip = document.createElement('span');
chip.className = 'bfy-val-chip';
chip.style.cssText = 'width:14px;height:14px;border-radius:4px;border:1px solid var(--card-border,#ddd);flex:none;margin-right:6px;display:inline-block;vertical-align:middle';
el.parentNode.insertBefore(chip, el);
}
chip.style.background = color;
}
const WIDGET_BG_SWATCHES = [
{ color: '#ffffff', label: '默认白' },
{ color: '#f5f0eb', label: '暖米白' },
{ color: '#fff0f0', label: '樱花粉' },
{ color: '#f0f4ff', label: '雾霭蓝' },
{ color: '#f0fff0', label: '薄荷绿' },
{ color: '#fff5e6', label: '奶油黄' },
{ color: '#f5e6ff', label: '淡紫' },
{ color: '#fff0e0', label: '暖橘' },
{ color: '#e6f7f5', label: '薄青' },
{ color: '#fff8dc', label: '米黄' },
{ color: '#fce4ec', label: '粉桃' },
{ color: '#e8eaf6', label: '淡靛' },
{ color: '#f1f8e9', label: '嫩绿' },
{ color: '#fafafa', label: '银灰' },
{ color: '#f0f0f0', label: '浅灰' },
{ color: '#d4d4d4', label: '中灰' },
{ color: '#111111', label: '深黑' },
{ color: '#e8b4b8', label: '玫瑰' },
{ color: '#b8d4e8', label: '天蓝' },
{ color: '#c8e6c9', label: '森绿' },
];
const widgetColorRow = document.getElementById('row-widget-color');
const widgetColorVal = document.getElementById('widget-color-val');
const applyWidgetColor = (color) => {
document.documentElement.style.setProperty('--widget-bg', color);
paintBeautyVal(widgetColorVal, color, '#ffffff', '默认白');
};
const savedWidgetColor = store.get('widget-bg-color');
if (savedWidgetColor) applyWidgetColor(savedWidgetColor);
if (widgetColorRow) {
const syncWidgetColorUI = () => {
const c = store.get('widget-bg-color') || '#ffffff';
paintBeautyVal(widgetColorVal, c, '#ffffff', '默认白');
};
syncWidgetColorUI();
widgetColorRow.addEventListener('click', () => {
if (!window.openModal) return;
const current = store.get('widget-bg-color') || '#ffffff';
const swatchList = WIDGET_BG_SWATCHES;
window.openModal('小组件颜色', '', (v) => {
const color = (typeof v === 'number' && swatchList[v]) ? swatchList[v].color : v;
if (!color) return;
if (color === '__reset__') {
store.remove('widget-bg-color');
applyWidgetColor('#ffffff');
syncWidgetColorUI();
return;
}
store.set('widget-bg-color', color);
applyWidgetColor(color);
syncWidgetColorUI();
}, {
colorPicker: true,
noInput: true,
color: current,
swatches: swatchList,
pills: [{ label: '恢复默认', value: '__reset__' }],
});
});
}
const widgetBorderRow = document.getElementById('row-widget-border');
const widgetBorderVal = document.getElementById('widget-border-val');
const applyWidgetBorder = (color) => {
document.documentElement.style.setProperty('--widget-border', color);
paintBeautyVal(widgetBorderVal, color, 'rgba(0,0,0,.1)', '默认');
};
const savedWidgetBorder = store.get('widget-border-color');
if (savedWidgetBorder) applyWidgetBorder(savedWidgetBorder);
if (widgetBorderRow) {
const syncWidgetBorderUI = () => {
const c = store.get('widget-border-color') || 'rgba(0,0,0,.1)';
paintBeautyVal(widgetBorderVal, c, 'rgba(0,0,0,.1)', '默认');
};
syncWidgetBorderUI();
const borderSwatches = [
{ color: 'rgba(0,0,0,.1)', label: '默认' },
{ color: 'rgba(0,0,0,.15)', label: '浅灰' },
{ color: 'rgba(0,0,0,.25)', label: '中灰' },
{ color: 'rgba(0,0,0,.4)', label: '深灰' },
{ color: '#111111', label: '纯黑' },
{ color: '#ffffff', label: '纯白' },
{ color: '#e05555', label: '樱花粉' },
{ color: '#5555cc', label: '雾霭蓝' },
{ color: '#55aa55', label: '薄荷绿' },
{ color: '#d4a017', label: '暖橘黄' },
{ color: '#cc55cc', label: '淡紫' },
{ color: '#cc6622', label: '暖橘' },
{ color: '#e8b4b8', label: '玫瑰' },
{ color: '#b8d4e8', label: '天蓝' },
{ color: '#c8e6c9', label: '森绿' },
{ color: '#ffd54f', label: '明黄' },
];
widgetBorderRow.addEventListener('click', () => {
if (!window.openModal) return;
const current = store.get('widget-border-color') || 'rgba(0,0,0,.1)';
window.openModal('小组件边框颜色', '', (v) => {
const color = (typeof v === 'number' && borderSwatches[v]) ? borderSwatches[v].color : v;
if (!color) return;
if (color === '__reset__') {
store.remove('widget-border-color');
applyWidgetBorder('rgba(0,0,0,.1)');
syncWidgetBorderUI();
return;
}
store.set('widget-border-color', color);
applyWidgetBorder(color);
syncWidgetBorderUI();
}, {
colorPicker: true,
noInput: true,
color: current,
swatches: borderSwatches,
pills: [{ label: '恢复默认', value: '__reset__' }],
});
});
}
const widgetBtnRow = document.getElementById('row-widget-btn');
const widgetBtnVal = document.getElementById('widget-btn-val');
const applyWidgetBtn = (color) => {
document.documentElement.style.setProperty('--widget-btn', color);
paintBeautyVal(widgetBtnVal, color, '#111111', '跟随主题色');
};
const savedWidgetBtn = store.get('widget-btn-color');
if (savedWidgetBtn) applyWidgetBtn(savedWidgetBtn);
if (widgetBtnRow) {
const syncWidgetBtnUI = () => {
const c = store.get('widget-btn-color') || '#111111';
paintBeautyVal(widgetBtnVal, c, '#111111', '跟随主题色');
};
syncWidgetBtnUI();
const btnSwatches = [
{ color: '#111111', label: '默认黑' },
{ color: '#222222', label: '深灰' },
{ color: '#444444', label: '中深' },
{ color: '#666666', label: '中灰' },
{ color: '#888888', label: '灰' },
{ color: '#aaaaaa', label: '浅灰' },
{ color: '#ffffff', label: '白' },
{ color: '#e05555', label: '樱花粉' },
{ color: '#5555cc', label: '雾霭蓝' },
{ color: '#55aa55', label: '薄荷绿' },
{ color: '#d4a017', label: '暖橘黄' },
{ color: '#cc55cc', label: '淡紫' },
{ color: '#cc6622', label: '暖橘' },
{ color: '#e8b4b8', label: '玫瑰' },
{ color: '#b8d4e8', label: '天蓝' },
{ color: '#c8e6c9', label: '森绿' },
];
widgetBtnRow.addEventListener('click', () => {
if (!window.openModal) return;
const current = store.get('widget-btn-color') || '#111111';
window.openModal('按钮颜色', '', (v) => {
const color = (typeof v === 'number' && btnSwatches[v]) ? btnSwatches[v].color : v;
if (!color) return;
if (color === '__reset__') {
store.remove('widget-btn-color');
document.documentElement.style.removeProperty('--widget-btn');
syncWidgetBtnUI();
return;
}
store.set('widget-btn-color', color);
applyWidgetBtn(color);
syncWidgetBtnUI();
}, {
colorPicker: true,
noInput: true,
color: current,
swatches: btnSwatches,
pills: [{ label: '恢复默认', value: '__reset__' }],
});
});
}
const widgetBtnTextRow = document.getElementById('row-widget-btn-text');
const widgetBtnTextVal = document.getElementById('widget-btn-text-val');
const applyWidgetBtnText = (color) => {
document.documentElement.style.setProperty('--widget-btn-text', color);
paintBeautyVal(widgetBtnTextVal, color, '#ffffff', '跟随主题色');
};
const savedWidgetBtnText = store.get('widget-btn-text-color');
if (savedWidgetBtnText) applyWidgetBtnText(savedWidgetBtnText);
if (widgetBtnTextRow) {
const syncWidgetBtnTextUI = () => {
const c = store.get('widget-btn-text-color') || '#ffffff';
paintBeautyVal(widgetBtnTextVal, c, '#ffffff', '跟随主题色');
};
syncWidgetBtnTextUI();
const btnTextSwatches = [
{ color: '#ffffff', label: '默认白' },
{ color: '#f2f2f2', label: '亮白' },
{ color: '#dddddd', label: '浅灰' },
{ color: '#bbbbbb', label: '中浅灰' },
{ color: '#999999', label: '中灰' },
{ color: '#777777', label: '深灰' },
{ color: '#555555', label: '更深灰' },
{ color: '#111111', label: '纯黑' },
{ color: '#e05555', label: '樱花粉' },
{ color: '#5555cc', label: '雾霭蓝' },
{ color: '#2e8b57', label: '薄荷绿' },
{ color: '#d4a017', label: '暖橘黄' },
{ color: '#cc55cc', label: '淡紫' },
{ color: '#cc6622', label: '暖橘' },
{ color: '#e8b4b8', label: '玫瑰' },
{ color: '#b8d4e8', label: '天蓝' },
];
widgetBtnTextRow.addEventListener('click', () => {
if (!window.openModal) return;
const current = store.get('widget-btn-text-color') || '#ffffff';
window.openModal('按钮文字颜色', '', (v) => {
const color = (typeof v === 'number' && btnTextSwatches[v]) ? btnTextSwatches[v].color : v;
if (!color) return;
if (color === '__reset__') {
store.remove('widget-btn-text-color');
document.documentElement.style.removeProperty('--widget-btn-text');
syncWidgetBtnTextUI();
return;
}
store.set('widget-btn-text-color', color);
applyWidgetBtnText(color);
syncWidgetBtnTextUI();
}, {
colorPicker: true,
noInput: true,
color: current,
swatches: btnTextSwatches,
pills: [{ label: '恢复默认', value: '__reset__' }],
});
});
}
const appNameColorRow = document.getElementById('row-app-name-color');
const appNameColorVal = document.getElementById('app-name-color-val');
const APP_NAME_COLOR_KEY = 'app-name-color';
const appNameColorValOf = () => { try { return store.get(APP_NAME_COLOR_KEY) || ''; } catch (e) { return ''; } };
function applyAppNameColor() {
const old = document.getElementById('app-name-color-style');
if (old) old.remove();
const c = appNameColorValOf();
if (appNameColorVal) appNameColorVal.textContent = c === 'auto' ? '自动' : (c ? c.toUpperCase() : '默认');
document.documentElement.style.setProperty('--app-name-color', c && /^#[0-9a-fA-F]{6}$/.test(c) ? c : '');
if (!c) return;
const st = document.createElement('style');
st.id = 'app-name-color-style';
if (c === 'auto') {
st.textContent = '.app .app-name{color:#111111 !important;}[data-theme="dark"] .app .app-name{color:#ffffff !important;}';
} else if (/^#[0-9a-fA-F]{6}$/.test(c)) {
st.textContent = '.app .app-name{color:' + c + ' !important;}';
} else return;
document.head.appendChild(st);
}
applyAppNameColor();
if (appNameColorRow) {
const appNameSwatches = [
{ color: '#111111', label: '默认黑' },
{ color: '#333333', label: '深灰' },
{ color: '#555555', label: '中灰' },
{ color: '#777777', label: '浅中灰' },
{ color: '#999999', label: '中浅灰' },
{ color: '#bbbbbb', label: '浅灰' },
{ color: '#ffffff', label: '纯白' },
{ color: '#e05555', label: '樱花粉' },
{ color: '#cc5555', label: '珊瑚红' },
{ color: '#e8753a', label: '暖橘' },
{ color: '#f0a020', label: '琥珀金' },
{ color: '#2e8b57', label: '薄荷绿' },
{ color: '#4a9d5e', label: '森绿' },
{ color: '#3a7bd5', label: '天蓝' },
{ color: '#7b5fd6', label: '紫罗兰' },
{ color: '#d6459d', label: '玫红' },
];
appNameColorRow.addEventListener('click', () => {
if (!window.openModal) return;
const current = appNameColorValOf();
window.openModal('图标文字颜色', '', (v) => {
if (v === '__reset__') { store.remove(APP_NAME_COLOR_KEY); applyAppNameColor(); return; }
if (v === 'auto') { store.set(APP_NAME_COLOR_KEY, 'auto'); applyAppNameColor(); return; }
const color = (typeof v === 'number' && appNameSwatches[v]) ? appNameSwatches[v].color : v;
if (!color || !/^#[0-9a-fA-F]{6}$/.test(color)) return;
store.set(APP_NAME_COLOR_KEY, color);
applyAppNameColor();
}, {
colorPicker: true,
noInput: true,
color: current,
swatches: appNameSwatches,
pills: [{ label: '自动跟随深色', value: 'auto' }, { label: '恢复默认', value: '__reset__' }],
});
});
}
document.addEventListener('contact-switched', applyAppNameColor);
if (!document.getElementById('desk-cp-style')) {
const cpStyle = document.createElement('style');
cpStyle.id = 'desk-cp-style';
cpStyle.textContent = '.desk-cp{margin:0 0 14px;padding:12px;border-radius:14px;background:var(--card-bg);border:1px solid var(--card-border);}' +
'.desk-cp-phone{display:flex;flex-direction:column;gap:10px;padding:10px;border-radius:12px;background:linear-gradient(180deg,var(--phone-bg-a),var(--phone-bg-b));}' +
'.desk-cp-apps{display:flex;gap:18px;justify-content:center;}' +
'.desk-cp-app{display:flex;flex-direction:column;align-items:center;gap:4px;}' +
'.desk-cp-ico{width:30px;height:30px;border-radius:9px;background:var(--ink);opacity:.85;}' +
'.desk-cp-name{font-size:10px;color:var(--app-name-color,var(--ink));letter-spacing:.5px;}' +
'.desk-cp-card{padding:8px 10px;border-radius:10px;background:var(--widget-bg,var(--card-bg));border:1.5px solid var(--widget-border,var(--card-border));opacity:var(--widget-opacity,1);display:flex;align-items:center;gap:8px;flex-wrap:wrap;}' +
'.desk-cp-card-title{font-size:11px;color:var(--ink);font-weight:600;}' +
'.desk-cp-btn{padding:4px 10px;border-radius:8px;border:none;background:var(--widget-btn,var(--btn-bg));color:var(--widget-btn-text,var(--btn-ink));font-size:10px;font-weight:600;}' +
'.desk-cp-heart{color:var(--widget-heart,#e05555);font-size:15px;line-height:1;}' +
'.desk-cp-theme{padding:4px 12px;border-radius:8px;border:none;background:var(--btn-bg);color:var(--btn-ink);font-size:10px;font-weight:600;align-self:flex-start;cursor:default;}' +
'.desk-cp-legend{margin-top:10px;font-size:10.5px;color:var(--muted);line-height:1.6;}' +
'.desk-cp-legend b{color:var(--ink);font-weight:600;}';
document.head.appendChild(cpStyle);
}
const widgetHeartRow = document.getElementById('row-widget-heart');
const widgetHeartVal = document.getElementById('widget-heart-val');
const applyWidgetHeart = (color) => {
document.documentElement.style.setProperty('--widget-heart', color);
paintBeautyVal(widgetHeartVal, color, '#111111', '默认黑');
};
const savedWidgetHeart = store.get('widget-heart-color');
if (savedWidgetHeart) applyWidgetHeart(savedWidgetHeart);
if (widgetHeartRow) {
const syncWidgetHeartUI = () => {
const c = store.get('widget-heart-color') || '#111111';
paintBeautyVal(widgetHeartVal, c, '#111111', '默认黑');
};
syncWidgetHeartUI();
const heartSwatches = [
{ color: '#111111', label: '默认黑' },
{ color: '#222222', label: '深灰' },
{ color: '#444444', label: '中深' },
{ color: '#666666', label: '中灰' },
{ color: '#888888', label: '灰' },
{ color: '#aaaaaa', label: '浅灰' },
{ color: '#e05555', label: '樱花粉' },
{ color: '#5555cc', label: '雾霭蓝' },
{ color: '#2e8b57', label: '薄荷绿' },
{ color: '#d4a017', label: '暖橘黄' },
{ color: '#cc55cc', label: '淡紫' },
{ color: '#cc6622', label: '暖橘' },
{ color: '#e8b4b8', label: '玫瑰' },
{ color: '#b8d4e8', label: '天蓝' },
{ color: '#c8e6c9', label: '森绿' },
{ color: '#ffd54f', label: '明黄' },
];
widgetHeartRow.addEventListener('click', () => {
if (!window.openModal) return;
const current = store.get('widget-heart-color') || '#111111';
window.openModal('爱心外框颜色', '', (v) => {
const color = (typeof v === 'number' && heartSwatches[v]) ? heartSwatches[v].color : v;
if (!color) return;
if (color === '__reset__') {
store.remove('widget-heart-color');
applyWidgetHeart('#111111');
syncWidgetHeartUI();
return;
}
store.set('widget-heart-color', color);
applyWidgetHeart(color);
syncWidgetHeartUI();
}, {
colorPicker: true,
noInput: true,
color: current,
swatches: heartSwatches,
pills: [{ label: '恢复默认', value: '__reset__' }],
});
});
}
const opacityRawToPct = (raw) => { const f = parseFloat(raw); if (isNaN(f)) return NaN; if (f <= 1) return Math.round(f * 100); return Math.round(f); };
const widgetOpacityRow = document.getElementById('row-widget-opacity');
const widgetOpacityVal = document.getElementById('widget-opacity-val');
const applyWidgetOpacity = (pct) => {
const op = Math.max(0, Math.min(100, pct)) / 100;
document.documentElement.style.setProperty('--widget-opacity', String(op));
if (widgetOpacityVal) widgetOpacityVal.textContent = (pct === 100 ? '不透明' : pct + '%');
};
const savedWidgetOpacity = store.get('widget-opacity');
if (savedWidgetOpacity) {
const opPct0 = opacityRawToPct(savedWidgetOpacity);
if (!isNaN(opPct0)) {
try { if (String(opPct0) !== String(savedWidgetOpacity)) store.set('widget-opacity', String(opPct0)); } catch (e) {} // #146：历史小数脏值改写为百分比存储
applyWidgetOpacity(opPct0);
}
}
if (widgetOpacityRow) {
const syncWidgetOpacityUI = () => {
const v = store.get('widget-opacity');
if (widgetOpacityVal) widgetOpacityVal.textContent = (!v || v === '100') ? '不透明' : v + '%';
};
syncWidgetOpacityUI();
widgetOpacityRow.addEventListener('click', () => {
if (!window.openModal) return;
const current = store.get('widget-opacity') || '100';
window.openModal('小组件透明度（0-100）', current, (v) => {
const pct = parseInt(v, 10);
if (isNaN(pct) || pct < 0 || pct > 100) { toast('请输入 0-100 的数字'); return; }
if (pct === 100) store.remove('widget-opacity');
else store.set('widget-opacity', String(pct));
applyWidgetOpacity(pct);
syncWidgetOpacityUI();
}, {
maxlength: 3,
pills: [
{ label: '100%', value: '100' },
{ label: '80%', value: '80' },
{ label: '60%', value: '60' },
{ label: '40%', value: '40' },
{ label: '20%', value: '20' },
],
});
});
}
const bgBlurRow = document.getElementById('row-bg-blur');
const bgBlurVal = document.getElementById('bg-blur-val');
const getBgBlur = () => { const v = store.get('bg-blur'); if (v) { const n = parseInt(v, 10); if (!isNaN(n)) return Math.max(0, Math.min(20, n)); } return 0; };
const applyBgBlur = (px) => {
deskBlurPx = px;
document.documentElement.style.setProperty('--desk-bg-blur', px + 'px');
if (bgBlurVal) bgBlurVal.textContent = px === 0 ? '关闭' : px + 'px';
deskBlurSchedule();
};
applyBgBlur(getBgBlur());
if (bgBlurRow) {
bgBlurRow.addEventListener('click', () => {
if (!window.openModal) return;
const current = getBgBlur();
window.openModal('背景模糊', '', (v) => {
if (v === '__reset__') { store.remove('bg-blur'); applyBgBlur(0); return; }
const px = parseInt(v, 10); if (isNaN(px)) return;
if (px === 0) store.remove('bg-blur'); else store.set('bg-blur', String(px));
applyBgBlur(px);
}, {
noInput: true,
slider: { min: 0, max: 20, step: 1, value: current, label: '拖动调整背景模糊', unit: 'px',
onChange: (val) => { applyBgBlur(val); } },
pills: [{ label: '关闭', value: '__reset__' }],
});
});
}
const bgMaskOpRow = document.getElementById('row-bg-mask-op');
const bgMaskOpVal = document.getElementById('bg-mask-op-val');
const getBgMaskOp = () => { const v = store.get('bg-mask-op'); if (v) { const n = parseInt(v, 10); if (!isNaN(n)) return Math.max(0, Math.min(80, n)); } return 0; };
const applyBgMaskOp = (pct) => {
document.documentElement.style.setProperty('--desk-bg-mask-op', String(pct / 100));
if (bgMaskOpVal) bgMaskOpVal.textContent = pct === 0 ? '关闭' : pct + '%';
};
applyBgMaskOp(getBgMaskOp());
if (bgMaskOpRow) {
bgMaskOpRow.addEventListener('click', () => {
if (!window.openModal) return;
const current = getBgMaskOp();
window.openModal('背景遮罩', '', (v) => {
if (v === '__reset__') { store.remove('bg-mask-op'); applyBgMaskOp(0); return; }
const pct = parseInt(v, 10); if (isNaN(pct)) return;
if (pct === 0) store.remove('bg-mask-op'); else store.set('bg-mask-op', String(pct));
applyBgMaskOp(pct);
}, {
noInput: true,
slider: { min: 0, max: 80, step: 5, value: current, label: '白色遮罩让背景变淡', unit: '%',
onChange: (val) => { document.documentElement.style.setProperty('--desk-bg-mask-op', String(val / 100)); } },
pills: [{ label: '关闭', value: '__reset__' }],
});
});
}
const cardRadiusRow = document.getElementById('row-desk-card-radius');
const cardRadiusVal = document.getElementById('desk-card-radius-val');
const CARD_RADIUS_DEFAULT = 20;
const getCardRadius = () => { const v = store.get('desk-card-radius'); if (v) { const n = parseInt(v, 10); if (!isNaN(n)) return Math.max(0, Math.min(30, n)); } return CARD_RADIUS_DEFAULT; };
const applyCardRadius = (px) => {
document.documentElement.style.setProperty('--desk-card-radius', px + 'px');
if (cardRadiusVal) cardRadiusVal.textContent = px === CARD_RADIUS_DEFAULT ? '默认' : px + 'px';
};
applyCardRadius(getCardRadius());
if (cardRadiusRow) {
cardRadiusRow.addEventListener('click', () => {
if (!window.openModal) return;
const current = getCardRadius();
window.openModal('组件圆角', '', (v) => {
if (v === '__reset__') { store.remove('desk-card-radius'); applyCardRadius(CARD_RADIUS_DEFAULT); return; }
const px = parseInt(v, 10); if (isNaN(px)) return;
if (px === CARD_RADIUS_DEFAULT) store.remove('desk-card-radius'); else store.set('desk-card-radius', String(px));
applyCardRadius(px);
}, {
noInput: true,
slider: { min: 0, max: 30, step: 1, value: current, label: '拖动调整组件圆角', unit: 'px',
onChange: (val) => { document.documentElement.style.setProperty('--desk-card-radius', val + 'px'); } },
pills: [{ label: '恢复默认', value: '__reset__' }],
});
});
}
const icoShapeRow = document.getElementById('row-ico-shape');
const icoShapeVal = document.getElementById('ico-shape-val');
const ICO_RADIUS_DEFAULT = 18;
const getIcoRadius = () => {
const v = store.get('ico-radius');
if (v !== null && v !== undefined && v !== '') {
const n = parseInt(v, 10);
if (!isNaN(n)) return Math.max(0, Math.min(30, n));
}
const old = store.get('ico-shape');
if (old === 'circle') return 30;
if (old === 'square') return 0;
return ICO_RADIUS_DEFAULT;
};
const applyIcoRadius = (px) => {
document.documentElement.style.setProperty('--app-ico-radius', px + 'px');
if (icoShapeVal) icoShapeVal.textContent = px === ICO_RADIUS_DEFAULT ? '18px（默认）' : px + 'px';
};
applyIcoRadius(getIcoRadius());
if (icoShapeRow) {
const syncIcoShapeUI = () => {
const px = getIcoRadius();
if (icoShapeVal) icoShapeVal.textContent = px === ICO_RADIUS_DEFAULT ? '18px（默认）' : px + 'px';
};
syncIcoShapeUI();
icoShapeRow.addEventListener('click', () => {
if (!window.openModal) return;
const current = getIcoRadius();
window.openModal('图标圆角', '', (v) => {
if (v === '__reset__') {
store.remove('ico-radius');
store.remove('ico-shape');
applyIcoRadius(ICO_RADIUS_DEFAULT);
syncIcoShapeUI();
return;
}
const px = parseInt(v, 10);
if (isNaN(px)) return;
store.set('ico-radius', String(px));
applyIcoRadius(px);
syncIcoShapeUI();
}, {
noInput: true,
slider: {
min: 0, max: 30, step: 1, value: current, label: '拖动调整图标圆角', unit: 'px',
preview: true,
onChange: (val) => { document.documentElement.style.setProperty('--app-ico-radius', val + 'px'); },
},
pills: [{ label: '恢复默认', value: '__reset__' }],
});
});
}
const BEAUTY_KEYS = [
'phone-bg', 'phone-bg-preset', 'phone-bg-solid', 'phone-bg-pos-x', 'phone-bg-pos-y', 'phone-bg-size',
'bg-blur', 'bg-mask-op',
'desk-font-size', 'desk-card-scale', 'desk-card-radius',
'widget-opacity', 'ico-radius', 'ico-shape',
'widget-bg-color', 'widget-border-color', 'widget-btn-color', 'widget-btn-text-color', 'widget-heart-color',
'app-name-color',
'tabbar-bg-op', 'tabbar-whole-op', 'tabbar-bg-color', 'tabbar-radius', 'tabbar-blur', 'tabbar-icon-size',
'tab-icon-opacity',
'desk-layout', 'desk-page-count',
'desk-images', 'desk-texts', 'desk-countdowns',
];
['deco','quote','fish','checkin','music','memo','mood','week','weekend'].forEach(function(t) {
BEAUTY_KEYS.push('card-bg-' + t, 'card-bg-mask-' + t);
});
['deco','quote','fish','checkin','music','memo','mood','week','weekend','desk-period','desk-clock','desk-calendar','desk-timer','desk-anniv'].forEach(function(t) {
BEAUTY_KEYS.push('widget-bg-' + t, 'widget-opacity-' + t);
});
for (var _i = 0; _i < 5; _i++) BEAUTY_KEYS.push('page-bg-' + _i);
['deco','quote','fish','checkin','music','memo','mood','week','weekend','desk-clock','desk-calendar','desk-timer','desk-anniv'].forEach(function(t) {
['lbl','days','date','title','body','heart','txt','btn','tag','song','artist','times','sub','val','time','disp','mode','label','name'].forEach(function(k) {
BEAUTY_KEYS.push('widget-text-' + t + '-' + k);
});
});
const collectBeauty = () => {
const data = {};
BEAUTY_KEYS.forEach(k => { const v = store.get(k); if (v !== null && v !== undefined) data[k] = v; });
try {
document.querySelectorAll('.app').forEach(app => {
const k = 'app-icon-' + app.dataset.app;
const v = store.get(k);
if (v) data[k] = v;
const ok = 'app-icon-opacity-' + app.dataset.app;
const ov = store.get(ok);
if (ov) data[ok] = ov;
['app-icon-zoom-', 'app-icon-pos-x-', 'app-icon-pos-y-'].forEach(pfx => {
const fk = pfx + app.dataset.app;
const fv = store.get(fk);
if (fv !== null && fv !== undefined && fv !== '') data[fk] = fv;
});
});
document.querySelectorAll('.app-grid').forEach(grid => {
const k = 'app-icon-order-' + grid.dataset.app;
const v = store.get(k);
if (v) data[k] = v;
});
TABBAR_PAGES.forEach(pk => {
const v = store.get('tab-icon-' + pk);
if (v) data['tab-icon-' + pk] = v;
});
} catch (e) {}
try {
const imgs = JSON.parse(store.get('desk-images') || '[]');
if (Array.isArray(imgs)) imgs.forEach(m => {
const v = store.get('desk-image-src-' + m.id);
if (v) data['desk-image-src-' + m.id] = v;
});
} catch (e) {}
return data;
};
const downloadBeautyFile = (json) => {
try {
const blob = new Blob([json], { type: 'application/json' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = 'mochi美化方案-' + new Date().toISOString().slice(0, 10) + '.json';
document.body.appendChild(a);
a.click();
setTimeout(() => { try { document.body.removeChild(a); URL.revokeObjectURL(url); } catch (e) {} }, 1000);
toast('已导出美化方案文件');
} catch (e) { toast('导出文件失败'); }
};
const beautyFileLocalDate = () => {
const d = new Date(); const p = (n) => (n < 10 ? '0' : '') + n;
return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
};
const startBeautyExport = (data) => {
const json = JSON.stringify(data);
if (json.length > 64 * 1024 * 1024) { toast('方案过大，导出失败'); return; }
const fname = 'mochi美化方案-' + beautyFileLocalDate() + '.json';
const doExportFile = () => {
if (window.mochiExportFile) { window.mochiExportFile(json, fname, 'mochi美化方案'); return; }
downloadBeautyFile(json);
};
const doCopy = () => {
if (json.length > 3 * 1024 * 1024) { toast('方案过大（含图片），复制可能被截断，请用「导出文件」'); return; }
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(json).then(() => toast('已复制到剪贴板，发给对方粘贴导入')).catch(() => toast('复制失败，请改用导出文件'));
} else { toast('剪贴板不可用，请改用导出文件'); }
};
if (!window.openModal) { doExportFile(); return; }
window.openModal('导出美化方案', '', (v) => {
if (v === 'copy') { doCopy(); return; }
doExportFile();
}, {
noInput: true,
staticText: '选择导出方式：\n· 导出文件：自动弹分享/保存框（iPhone 主屏安装到桌面时用这个），不支持时确认后下载\n· 复制文字：方案较小时可发给对方粘贴导入',
pills: [
{ label: '导出文件', value: 'file' },
{ label: '复制文字', value: 'copy' },
],
});
};
const beautyExportRow = document.getElementById('row-beauty-export');
if (beautyExportRow) {
beautyExportRow.addEventListener('click', () => {
const schemes = getSchemes();
if (!schemes.length || !window.openModal) { startBeautyExport(collectBeautyFull()); return; }
const pills = [{ label: '当前设置', value: 'current' }]
.concat(schemes.map((s, i) => ({ label: s.name || ('方案' + (i + 1)), value: 'sch_' + i })));
window.openModal('导出美化方案', '', (v) => {
let data;
if (v && v.indexOf('sch_') === 0) {
const i = parseInt(String(v).slice(4), 10);
const s = schemes[i];
if (!s) { toast('未找到该方案'); return; }
data = s.data || {};
} else {
data = collectBeautyFull();
}
startBeautyExport(data);
}, {
noInput: true,
staticText: '选择要导出的美化方案，将生成 .json 文件：\n· 当前设置：导出当前正在使用的美化\n· 已保存方案：导出对应方案（含其壁纸/配色）',
pills: pills,
});
});
}
const SCOPE_COLOR_KEYS = ['widget-bg-color','widget-border-color','widget-btn-color','widget-btn-text-color','widget-heart-color','app-name-color','widget-opacity','desk-card-radius','ico-radius','ico-shape','desk-font-size','desk-card-scale'];
const SCOPE_BG_KEYS = ['phone-bg','phone-bg-preset','phone-bg-solid','phone-bg-pos-x','phone-bg-pos-y','phone-bg-size','bg-blur','bg-mask-op'];
const SCOPE_LAYOUT_KEYS = ['desk-layout','desk-page-count','desk-images','desk-texts','desk-countdowns'];
const applyBeautyData = (data, scope) => {
scope = scope || 'all';
let n = 0;
const allow = (k) => {
if (scope === 'all') return true;
if (scope === 'color') return SCOPE_COLOR_KEYS.indexOf(k) >= 0 || k === '__accent__' || k === '__theme__';
if (scope === 'bg') return SCOPE_BG_KEYS.indexOf(k) >= 0 || /^page-bg-/.test(k);
if (scope === 'layout') return SCOPE_LAYOUT_KEYS.indexOf(k) >= 0 || k.indexOf('app-icon-') === 0 || k.indexOf('desk-image-src-') === 0 || k.indexOf('tab-icon-') === 0 || k === 'hidden-icons';
return true;
};
BEAUTY_KEYS.forEach(k => { if (data[k] !== undefined && allow(k)) { store.set(k, data[k]); n++; } });
Object.keys(data).forEach(k => {
if ((k.indexOf('app-icon-') === 0 || k.indexOf('desk-image-src-') === 0 || k.indexOf('tab-icon-') === 0) && data[k] !== undefined && allow(k)) {
store.set(k, data[k]); n++;
}
});
if (data['__accent__'] && allow('__accent__')) { try { localStorage.setItem('xy-home-v2:accent-color', data['__accent__']); } catch (e) {} n++; }
if (data['__theme__'] && allow('__theme__')) { try { localStorage.setItem('xy-home-v2:theme-mode', data['__theme__']); } catch (e) {} n++; }
return n;
};
const BEAUTY_KIND = 'mochi-desk-beauty';
const BEAUTY_FMT = 2;
const beautyKindMismatch = (data) => {
const k = data && data['__kind__'];
return !!k && k !== BEAUTY_KIND;
};
const recognizeBeauty = (data) => {
let n = 0;
if (!data || typeof data !== 'object') return 0;
BEAUTY_KEYS.forEach(k => { if (data[k] !== undefined) n++; });
Object.keys(data).forEach(k => {
if ((k.indexOf('app-icon-') === 0 || k.indexOf('desk-image-src-') === 0) && data[k] !== undefined) n++;
});
if (data['__accent__']) n++;
if (data['__theme__']) n++;
return n;
};
const BEAUTY_LS_BIG = 200 * 1024;
const beautyBigKeyCandidates = () => {
const ks = BEAUTY_KEYS.slice();
try {
JSON.parse(store.get('desk-images') || '[]').forEach(m => { if (m && m.id) ks.push('desk-image-src-' + m.id); });
} catch (e) {}
return ks;
};
const flushBeautyIdb = () => {
try {
if (!window.idbSet) return Promise.resolve(false);
const pre = window.activePrefix();
const jobs = [];
beautyBigKeyCandidates().forEach((k) => {
let v = null;
try { v = store.get(k); } catch (e) {}
if (typeof v === 'string' && v.length > BEAUTY_LS_BIG) jobs.push(window.idbSet(pre + ':' + k, v));
});
return jobs.length ? Promise.all(jobs) : Promise.resolve(false);
} catch (e) { return Promise.resolve(false); }
};
const reloadAfterBeautyWrite = () => {
let done = false;
const go = () => { if (done) return; done = true; try { location.reload(); } catch (e) {} };
const RE_MIN = 800, RE_MAX = 2500;
const t0 = Date.now();
const afterFlush = () => setTimeout(go, Math.max(0, RE_MIN - (Date.now() - t0)));
try { Promise.resolve(flushBeautyIdb()).then(afterFlush, afterFlush); } catch (e) { setTimeout(go, RE_MIN); }
setTimeout(go, RE_MAX);
};
const beautyImportRow = document.getElementById('row-beauty-import');
if (beautyImportRow) {
beautyImportRow.addEventListener('click', () => {
if (!window.openModal) return;
window.openModal('导入美化方案', '', (v) => {
if (!v || !v.trim()) { toast('请先粘贴方案文本，或点「从文件导入」选择 .json 文件'); return; }
try {
const data = window.mochiParsePastedJSON(v);
if (beautyKindMismatch(data)) {
toast('这份方案不是桌面美化方案（' + data.__kind__ + '），请到对应页面导入');
return;
}
const hit = recognizeBeauty(data);
if (!hit) {
toast('这份数据里没有识别到桌面美化项，请确认是桌面美化方案');
return;
}
let backupName = '';
try {
const cur = collectBeautyFull();
if (cur && Object.keys(cur).length > 0) {
const d = new Date();
const p = (n) => (n < 10 ? '0' : '') + n;
const name = '导入前备份 ' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
let list = getSchemes();
const autos = list.filter(s => s && typeof s.name === 'string' && s.name.indexOf('导入前备份') === 0);
if (autos.length >= 5) {
const drop = new Set(autos.slice(0, autos.length - 4).map(s => s.time));
list = list.filter(s => !(s && drop.has(s.time) && typeof s.name === 'string' && s.name.indexOf('导入前备份') === 0));
}
list.push({ name, time: Date.now(), data: cur });
const wroteBackup = saveSchemesList(list);
const back = wroteBackup ? getSchemes() : [];
const saved = back.some(s => s && s.name === name);
if (saved) { backupName = name; toast('已自动保存原美化 → 方案「' + name + '」'); }
else { toast('原美化备份失败（可能存储空间不足），建议先导出备份再导入'); }
}
} catch (e) {
toast('原美化备份失败：' + ((e && e.message) || '未知原因') + '，建议先导出备份再导入');
}
try { pushBeautyUndo(); } catch (e) {}
const applied = applyBeautyData(data);
toast('已导入 ' + applied + ' 项，刷新生效');
reloadAfterBeautyWrite();
} catch (e) {
const _sv = String(v || '');
try { if (window.__jsErrors) window.__jsErrors.push('[美化导入] ' + ((e && e.message) || e) + ' | 收到长度=' + _sv.length + ' | 开头: ' + _sv.replace(/[\uFEFF\u200B-\u200F]/g, '').slice(0, 100)); } catch (e1) {}
toast('解析失败：' + ((e && e.message) || '请检查文本内容'));
}
}, { textarea: true, textareaPlaceholder: '粘贴美化方案文本（JSON），或点下方「从文件导入」选择 .json 文件', txtImport: true, txtImportAuto: true, staticText: '导入前会自动把当前美化保存为「导入前备份」方案（最多保留 5 份）；支持粘贴文本或从文件导入（选完文件自动应用）' });
});
}
const SCHEMES_KEY = 'beauty-schemes';
const getSchemes = () => {
try { const a = JSON.parse(gStore.get(SCHEMES_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
};
const schemesWriteBlocked = (store, key, what) => {
try { return !!(window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, key, what)); } catch (e) { return false; }
};
const saveSchemesList = (arr) => {
if (schemesWriteBlocked(gStore, SCHEMES_KEY, '美化方案')) return false;
try { gStore.set(SCHEMES_KEY, JSON.stringify(arr)); return true; } catch (e) { return false; }
};
const BUILTIN_SCHEMES = [
{ name: '情侣粉', builtin: true, data: { '__accent__': '#e05555', '__theme__': 'light', 'widget-bg-color': '#fff0f0', 'widget-border-color': '#ffd0d0', 'widget-btn-color': '#e05555', 'widget-btn-text-color': '#ffffff', 'widget-heart-color': '#e05555', 'phone-bg-preset': '樱花' } },
{ name: '极简黑白', builtin: true, data: { '__accent__': '#111111', '__theme__': 'light', 'widget-bg-color': '#ffffff', 'widget-border-color': 'rgba(0,0,0,.1)', 'widget-btn-color': '#111111', 'widget-btn-text-color': '#ffffff', 'widget-heart-color': '#111111' } },
{ name: '森系', builtin: true, data: { '__accent__': '#4a9d5e', '__theme__': 'light', 'widget-bg-color': '#f0fff0', 'widget-border-color': '#c8e6c9', 'widget-btn-color': '#4a9d5e', 'widget-btn-text-color': '#ffffff', 'widget-heart-color': '#4a9d5e', 'phone-bg-preset': '森林' } },
{ name: '海洋', builtin: true, data: { '__accent__': '#3a7bd5', '__theme__': 'light', 'widget-bg-color': '#f0f4ff', 'widget-border-color': '#b8d4e8', 'widget-btn-color': '#3a7bd5', 'widget-btn-text-color': '#ffffff', 'widget-heart-color': '#3a7bd5', 'phone-bg-preset': '海洋' } },
{ name: '暮色', builtin: true, data: { '__accent__': '#d6459d', '__theme__': 'dark', 'widget-bg-color': '#1c1c1e', 'widget-border-color': 'rgba(255,255,255,.12)', 'widget-btn-color': '#d6459d', 'widget-btn-text-color': '#ffffff', 'widget-heart-color': '#d6459d', 'phone-bg-preset': '星空' } },
/* 传讯：把 milk 与 mochi 两个站原来那套色调搬过来，像两页不同的纸 */
{ name: '传讯·墨（mochi 黑白）', builtin: true, data: { '__accent__': '#111111', '__theme__': 'light', 'widget-bg-color': '#ffffff', 'widget-border-color': 'rgba(0,0,0,.1)', 'widget-btn-color': '#111111', 'widget-btn-text-color': '#ffffff', 'widget-heart-color': '#111111' } },
{ name: '传讯·米（milk 信纸）', builtin: true, data: { '__accent__': '#8a6a4a', '__theme__': 'light', 'widget-bg-color': '#fbf6ec', 'widget-border-color': '#e6dcc8', 'widget-btn-color': '#8a6a4a', 'widget-btn-text-color': '#fffaf2', 'widget-heart-color': '#b03a3a' } },
{ name: '传讯·雾紫（mochi 淡紫）', builtin: true, data: { '__accent__': '#5a4a80', '__theme__': 'light', 'widget-bg-color': '#f4f0fb', 'widget-border-color': '#ded5ee', 'widget-btn-color': '#5a4a80', 'widget-btn-text-color': '#f7f3fb', 'widget-heart-color': '#b4799a' } },
];
const collectBeautyFull = () => {
const data = collectBeauty();
try { const ac = localStorage.getItem('xy-home-v2:accent-color'); if (ac) data['__accent__'] = ac; } catch (e) {}
try { const tm = localStorage.getItem('xy-home-v2:theme-mode'); if (tm) data['__theme__'] = tm; } catch (e) {}
data['__kind__'] = BEAUTY_KIND;
data['__v__'] = BEAUTY_FMT;
return data;
};
function desktopSchemeThumb(data) {
data = data || {};
const dark = data['__theme__'] === 'dark';
const accent = data['__accent__'] || (dark ? '#ffffff' : '#111111');
const pgBg = data['page-bg-0'] || (dark ? '#1c1c1e' : '#f2f3f5');
const ink = dark ? '#ffffff' : '#111111';
const soft = dark ? 'rgba(255,255,255,.6)' : 'rgba(0,0,0,.45)';
let wallStyle = 'background:' + pgBg;
const bgv = data['phone-bg'];
if (bgv && typeof bgv === 'string' && (bgv.indexOf('data:') === 0 || bgv.indexOf('http') === 0)) {
wallStyle += ';background-image:url(&quot;' + bgv + '&quot;);background-size:cover;background-position:center';
} else if (bgv && typeof bgv === 'string') {
wallStyle += ';background:' + bgv;
}
let dots = '';
for (let _d = 0; _d < 4; _d++) dots += '<div style="flex:1;height:9px;border-radius:4px;background:' + soft + ';opacity:.7"></div>';
return '' +
'<div style="position:relative;width:100%;height:74px;border-radius:9px;overflow:hidden;background:#e6e9ee;display:flex;align-items:center;justify-content:center;box-sizing:border-box">' +
'<div style="position:relative;width:58px;height:100%;border-radius:8px;overflow:hidden;border:1.5px solid ' + ink + ';box-sizing:border-box;background:#fff">' +
'<div style="height:10px;background:' + accent + '"></div>' +
'<div style="height:16px;display:flex;align-items:center;padding:0 5px;box-sizing:border-box"><div style="flex:1;height:5px;border-radius:3px;background:' + ink + '"></div><div style="width:5px;height:5px;border-radius:2px;background:' + accent + ';margin-left:2px"></div></div>' +
'<div style="height:35px;' + wallStyle + ';display:flex;align-items:center;justify-content:center;gap:4px;padding:0 5px;box-sizing:border-box">' + dots + '</div>' +
'<div style="height:9px;background:' + accent + ';opacity:.85"></div>' +
'</div>' +
'</div>';
}
function desktopBeautySummary(data) {
data = data || {};
const out = [];
out.push('主题 ' + (data['__theme__'] === 'dark' ? '深色' : '浅色'));
if (data['__accent__']) out.push('强调色 ' + data['__accent__']);
if (data['phone-bg'] || data['phone-bg-preset']) out.push('壁纸');
if (data['page-bg-0']) out.push('页面配色已设');
const fs = data['desk-font-size'];
if (fs) out.push('桌面字号 ' + fs);
const is = data['ico-shape'];
if (is) out.push('图标 ' + ({ square: '方形', circle: '圆形', round: '圆角' }[is] || is));
const rad = data['desk-card-radius'];
if (rad) out.push('卡片圆角 ' + rad);
return out;
}
function beautySaveModalEl() {
let m = document.getElementById('beauty-save-modal');
if (!m) {
m = document.createElement('div'); m.id = 'beauty-save-modal'; m.hidden = true;
m.style.cssText = 'position:fixed;inset:0;z-index:90;align-items:center;justify-content:center;background:rgba(0,0,0,.4);display:none';
document.body.appendChild(m);
m.addEventListener('click', (e) => { if (e.target === m) { m.style.display = 'none'; m.hidden = true; } });
}
return m;
}
window.saveBeautyScheme = function () {
const x = beautySaveModalEl();
x.innerHTML = '';
const wrap = document.createElement('div');
wrap.style.cssText = 'box-sizing:border-box;width:min(84vw,340px);max-height:84vh;overflow-y:auto;background:var(--card-bg,#fff);color:var(--ink,#111);border-radius:16px;padding:16px;box-shadow:0 14px 40px rgba(0,0,0,.25)';
const hd = document.createElement('div');
hd.style.cssText = 'font-size:15px;font-weight:700;text-align:center;margin-bottom:12px';
hd.textContent = '保存当前为桌面美化方案';
const data = collectBeautyFull();
const pv = document.createElement('div');
pv.innerHTML = desktopSchemeThumb(data);
const sub = document.createElement('div');
sub.style.cssText = 'font-size:10.5px;color:var(--muted,#999);margin:8px 0 6px';
sub.textContent = '正在保存的当前设置：';
const sum = document.createElement('div');
sum.style.cssText = 'display:flex;flex-wrap:wrap;gap:5px;margin-bottom:12px';
const chips = desktopBeautySummary(data);
chips.forEach(c => { const el = document.createElement('span'); el.textContent = c; el.style.cssText = 'font-size:10.5px;color:var(--muted,#666);background:var(--card-soft,#f2f3f5);border:1px solid var(--card-border,#eee);padding:2px 8px;border-radius:999px'; sum.appendChild(el); });
const inp = document.createElement('input');
inp.placeholder = '例如：情侣粉、简约黑白…'; inp.maxLength = 20;
inp.style.cssText = 'width:100%;box-sizing:border-box;padding:9px 11px;font-size:13px;border:1px solid var(--card-border,#ddd);border-radius:9px;background:var(--bg-b,#fff);color:var(--ink,#111)';
const act = document.createElement('div');
act.style.cssText = 'display:flex;gap:8px;margin-top:13px;justify-content:flex-end';
const cancel = mkBtn('取消', 'font-size:12.5px;padding:7px 14px;border:1px solid var(--card-border,#eee);border-radius:9px;background:var(--btn-cancel-bg,#fafafa);color:var(--btn-cancel-ink,#555)', () => { x.style.display = 'none'; x.hidden = true; });
const ok = mkBtn('保存方案', 'font-size:12.5px;padding:7px 14px;border:none;border-radius:9px;background:var(--ink,#111);color:#fff', () => {
const name = (inp.value || '').trim();
if (!name) { inp.style.borderColor = '#e05a5a'; return; }
const list = getSchemes();
list.push({ name, time: Date.now(), data });
if (!saveSchemesList(list)) return;   // #1342h：没读全这一本账时不写、也不谎报「已保存」
x.style.display = 'none'; x.hidden = true;
toast('已保存方案「' + name + '」，所有桌面通用');
const m = document.getElementById('beauty-scheme-manager');
if (m && !m.hidden) window.openBeautySchemes();
});
act.appendChild(cancel); act.appendChild(ok);
wrap.appendChild(hd); wrap.appendChild(pv); wrap.appendChild(sub); wrap.appendChild(sum); wrap.appendChild(inp); wrap.appendChild(act);
x.appendChild(wrap);
x.style.display = 'flex'; x.hidden = false;
setTimeout(() => { try { inp.focus(); } catch (e) {} }, 60);
};
function schemeModalEl() {
let m = document.getElementById('beauty-scheme-manager');
if (!m) {
m = document.createElement('div'); m.id = 'beauty-scheme-manager'; m.hidden = true;
m.style.cssText = 'position:fixed;inset:0;z-index:89;align-items:center;justify-content:center;background:rgba(0,0,0,.4)';
document.body.appendChild(m);
m.addEventListener('click', (e) => { if (e.target === m) hideSchemeModal(m); });
}
return m;
}
function showSchemeModal(m) { m.style.display = 'flex'; m.hidden = false; }
function hideSchemeModal(m) { m.style.display = 'none'; m.hidden = true; }
function applyScheme(idx, m) {
const s = getSchemes()[idx];
if (!s || !window.openModal) return;
const scopePills = [
{ label: '应用全部', value: 'all' },
{ label: '仅配色', value: 'color' },
{ label: '仅壁纸', value: 'bg' },
{ label: '仅布局', value: 'layout' },
];
const scopeLabel = { all: '全部', color: '配色', bg: '壁纸', layout: '布局' };
const ctl = window.openModal('应用方案「' + s.name + '」', '', (v) => {
const scope = (!v || v === 'ok') ? 'all' : v;
if (!scopePills.some(p => p.value === scope)) return;
try { pushBeautyUndo(); } catch (e) {}
applyBeautyData(s.data || {}, scope);
hideSchemeModal(m);
toast('已应用「' + s.name + '」(' + (scopeLabel[scope] || scope) + ')，刷新生效');
reloadAfterBeautyWrite();
}, { noInput: true, pillSubmit: true, staticText: '选择应用范围：点 pill 直接应用该范围，或点确定应用全部', pills: scopePills });
if (ctl && ctl.pills) ctl.pills(scopePills, 'all');
}
function deleteScheme(idx, m) {
const s = getSchemes()[idx];
if (!s || !window.openModal) return;
const ctl = window.openModal('删除方案「' + s.name + '」？', '', (v) => {
if (v !== 'ok') return;
const list = getSchemes();
list.splice(idx, 1);
if (!saveSchemesList(list)) return;   // #1342h
toast('已删除方案');
window.openBeautySchemes();
}, { noInput: true, pillSubmit: true, staticText: '删除后不可恢复', pills: [{ label: '删除', value: 'ok' }] });
if (ctl && ctl.pills) ctl.pills([{ label: '删除', value: 'ok' }], 'ok');
}
window.openBeautySchemes = function () {
const m = schemeModalEl();
m.innerHTML = '';
const box = document.createElement('div');
box.style.cssText = 'width:min(92vw,420px);max-height:80vh;display:flex;flex-direction:column;background:var(--card-bg,#fff);color:var(--ink,#111);border-radius:16px;padding:18px;box-shadow:0 8px 30px rgba(0,0,0,.2)';
const head = document.createElement('div');
head.innerHTML = '<div style="font-size:16px;font-weight:600;margin-bottom:4px">美化方案</div><div style="font-size:12px;color:var(--muted,#888);margin-bottom:12px">方案在所有联系人桌面通用，点「应用」一键切换当前桌面外观</div>';
box.appendChild(head);
const list = document.createElement('div'); list.className = 'cm-list';
list.style.cssText = 'display:flex;flex-direction:column;gap:8px;margin-bottom:12px;overflow-y:auto;overflow-x:hidden;flex:1;min-height:0';
const schemes = getSchemes();
BUILTIN_SCHEMES.forEach((s) => {
const row = document.createElement('div');
row.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--card-border,#eee);border-radius:10px;background:var(--card-soft,rgba(0,0,0,.02))';
const th = document.createElement('div');
th.innerHTML = desktopSchemeThumb(s.data || {});
row.appendChild(th);
const nm = document.createElement('div');
nm.innerHTML = '<div style="display:flex;align-items:center;gap:6px"><span style="font-size:14px;font-weight:600">' + s.name + '</span><span style="font-size:10px;color:#fff;background:var(--ink,#111);padding:1px 6px;border-radius:999px">内置</span></div>';
row.appendChild(nm);
const btns = document.createElement('div');
btns.style.cssText = 'display:flex;align-items:center;gap:7px;flex-wrap:wrap';
btns.appendChild(mkBtn('预览', 'font-size:12px;padding:4px 10px;border:1px solid var(--card-border,#ddd);border-radius:8px;background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111)', () => desktopStartPreview(s, m)));
btns.appendChild(mkBtn('套用', 'font-size:12px;padding:4px 10px;border:none;border-radius:8px;background:var(--ink,#111);color:var(--bg-b,#fff)', () => {
const applyBuiltin = () => { applyBeautyData(s.data || {}); hideSchemeModal(m); toast('已应用「' + s.name + '」，刷新生效'); reloadAfterBeautyWrite(); };
if (!window.openModal) { applyBuiltin(); return; }
const ctl = window.openModal('应用内置方案「' + s.name + '」？', '', (v) => { if (v !== 'ok') return; applyBuiltin(); }, { noInput: true, pillSubmit: true, staticText: '将覆盖当前桌面的美化设置，刷新生效', pills: [{ label: '应用', value: 'ok' }] });
if (ctl && ctl.pills) ctl.pills([{ label: '应用', value: 'ok' }], 'ok');
}));
row.appendChild(btns);
list.appendChild(row);
});
if (!schemes.length) {
const empty = document.createElement('div');
empty.innerHTML = '<div style="font-size:13px;color:var(--muted,#999);text-align:center;padding:20px 0">还没有保存的方案<br>先点下方「保存当前为方案」</div>';
list.appendChild(empty);
}
schemes.forEach((s, i) => {
const row = document.createElement('div');
row.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--card-border,#eee);border-radius:10px';
const th = document.createElement('div');
th.innerHTML = desktopSchemeThumb(s.data || {});
row.appendChild(th);
const nm = document.createElement('div');
const t = new Date(s.time || Date.now());
const ds = (t.getMonth() + 1) + '-' + t.getDate();
nm.innerHTML = '<div style="font-size:14px;font-weight:600;word-break:break-all">' + s.name + '</div><div style="font-size:11px;color:var(--muted,#999)">保存于 ' + ds + '</div>';
row.appendChild(nm);
const btns = document.createElement('div');
btns.style.cssText = 'display:flex;align-items:center;gap:7px;flex-wrap:wrap';
btns.appendChild(mkBtn('预览', 'font-size:12px;padding:4px 10px;border:1px solid var(--card-border,#ddd);border-radius:8px;background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111)', () => desktopStartPreview(s, m)));
btns.appendChild(mkBtn('应用', 'font-size:12px;padding:4px 10px;border:none;border-radius:8px;background:var(--ink,#111);color:var(--bg-b,#fff)', () => applyScheme(i, m)));
btns.appendChild(mkBtn('改名', 'font-size:12px;padding:4px 10px;border:1px solid var(--card-border,#ddd);border-radius:8px;background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111)', () => renameScheme(i, m)));
btns.appendChild(mkBtn('删除', 'font-size:12px;padding:4px 10px;border:1px solid rgba(163,45,45,.35);border-radius:8px;background:var(--danger-soft,#fff5f5);color:var(--danger-ink,#a32d2d)', () => deleteScheme(i, m)));
row.appendChild(btns);
list.appendChild(row);
});
box.appendChild(list);
const save = document.createElement('button');
save.textContent = '+ 保存当前为方案';
save.style.cssText = 'width:100%;padding:12px;border:none;border-radius:10px;background:var(--ink,#111);color:var(--bg-b,#fff);font-size:14px;font-weight:600';
save.addEventListener('click', () => { window.saveBeautyScheme(); });
box.appendChild(save);
const close = document.createElement('button');
close.textContent = '关闭';
close.style.cssText = 'width:100%;margin-top:8px;padding:10px;border:1px solid var(--card-border,#eee);border-radius:10px;background:var(--btn-cancel-bg,#fafafa);color:var(--btn-cancel-ink,#555)';
close.addEventListener('click', () => hideSchemeModal(m));
box.appendChild(close);
m.appendChild(box);
showSchemeModal(m);
};
const beautySaveRow = document.getElementById('row-beauty-save');
if (beautySaveRow) beautySaveRow.addEventListener('click', () => window.saveBeautyScheme());
const beautySchemesRow = document.getElementById('row-beauty-schemes');
if (beautySchemesRow) beautySchemesRow.addEventListener('click', () => window.openBeautySchemes());
const UNDO_KEY = 'beauty-undo-stack';
const getUndoStack = () => {
try {
const a = JSON.parse(store.get(UNDO_KEY) || '[]');
if (Array.isArray(a) && a.length) return a;
} catch (e) {}
try { const a = JSON.parse(gStore.get(UNDO_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
};
const setUndoStack = (st) => { try { store.set(UNDO_KEY, JSON.stringify(st)); } catch (e) {} };
const pushBeautyUndo = () => { try { const st = getUndoStack(); st.push({ time: Date.now(), data: collectBeautyFull() }); while (st.length > 10) st.shift(); setUndoStack(st); } catch (e) {} };
const popBeautyUndo = () => { const st = getUndoStack(); if (!st.length) { toast('没有可撤销的改动了'); return null; } const it = st.pop(); setUndoStack(st); return it; };
const beautyUndoRow = document.getElementById('row-beauty-undo');
if (beautyUndoRow) {
beautyUndoRow.addEventListener('click', () => {
const it = popBeautyUndo();
if (!it) return;
const n = applyBeautyData(it.data || {}, 'all');
toast('已撤销最近一次改动（恢复 ' + n + ' 项），刷新生效');
reloadAfterBeautyWrite();
});
}
const resetAllBeautyRow = document.getElementById('row-beauty-reset-all');
if (resetAllBeautyRow) {
resetAllBeautyRow.addEventListener('click', () => {
const ctl = window.openModal('恢复全部默认美化', '将清空所有美化设置（颜色/壁纸/字号/圆角/布局/图标自定义等），恢复为系统默认。已保存的美化方案不受影响。确定继续？', (v) => {
if (v !== '1') return;
try { pushBeautyUndo(); } catch (e) {}
try {
BEAUTY_KEYS.forEach(k => store.remove(k));
['app-name-color','phone-bg-solid','phone-bg-pos-x','phone-bg-pos-y','phone-bg-size'].forEach(k => store.remove(k));
document.querySelectorAll('.app').forEach(app => { if (app.dataset.app) store.remove('app-icon-' + app.dataset.app); });
document.querySelectorAll('.app').forEach(app => {
const k = app.dataset.app;
if (!k) return;
store.remove('app-icon-zoom-' + k);
store.remove('app-icon-pos-x-' + k);
store.remove('app-icon-pos-y-' + k);
});
document.querySelectorAll('.app-grid').forEach(g => { if (g.dataset.app) store.remove('app-icon-order-' + g.dataset.app); });
TABBAR_PAGES.forEach(pk => store.remove('tab-icon-' + pk));
try { localStorage.removeItem('xy-home-v2:accent-color'); } catch (e) {}
try { localStorage.removeItem('xy-home-v2:theme-mode'); } catch (e) {}
} catch (e) {}
toast('已恢复全部默认美化，刷新生效');
reloadAfterBeautyWrite();
}, { noInput: true, pillSubmit: true, pills: [{ label: '确定恢复全部默认', value: '1' }] });
if (ctl && ctl.pills) ctl.pills([{ label: '确定恢复全部默认', value: '1' }], '1');
});
}
const SHARE_URL_MAX = 16000;
const SHARE_URL_WARN = 4000;
const isBeautyImageKey = (k) => /^(phone-bg|page-bg-|card-bg-|desk-image-src-|phone-bg-item-)/.test(k);
const shareBeautyLink = () => {
try {
if (!/^https?:$/.test(location.protocol)) {
toast('当前以本地文件方式打开，生成的链接对方打不开。请改用「导出美化方案」把方案文件发给对方');
return;
}
const full = collectBeautyFull();
const data = {};
Object.keys(full).forEach(k => {
if (k === '__theme__') return;
const v = full[k];
const bigImg = typeof v === 'string' && v.indexOf('data:') === 0;
if (k === 'desk-images' || bigImg || (isBeautyImageKey(k) && typeof v === 'string' && v.length > 2048)) { return; }
data[k] = v;
});
let json = JSON.stringify(data);
let b64 = btoa(unescape(encodeURIComponent(json)));
let url = location.origin + location.pathname + '#beauty=' + b64;
if (url.length > SHARE_URL_MAX) {
toast('这份美化太大，无法生成分享链接，请改用「导出美化方案」发文件');
return;
}
const scopeNote = '只同步配色/尺寸/圆角/内置壁纸/布局等小项，不含图片，也不改对方深色模式';
const longNote = url.length > SHARE_URL_WARN ? '；链接较长，个别聊天软件可能截断，若对方提示链接损坏请改用「导出美化方案」发文件' : '';
const note = '分享链接已复制，发给对方打开即可导入（不含图片，也不改对方深色模式）' + longNote;
const copyFrom = (text) => new Promise((resolve) => {
try {
const ta = document.createElement('textarea');
ta.value = text; ta.setAttribute('readonly', '');
ta.style.cssText = 'position:fixed;left:-9999px;top:0;width:10px;height:10px;opacity:0;';
document.body.appendChild(ta);
try { ta.select(); } catch (e) {}
let ok = false;
try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
setTimeout(() => { try { document.body.removeChild(ta); } catch (e) {} }, 800);
if (ok) { resolve(true); return; }
} catch (e) {}
let done = false;
const fin = (v) => { if (done) return; done = true; resolve(v); };
try { setTimeout(() => fin(false), 1200); } catch (e) {}
try {
if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => fin(true), () => fin(false));
else fin(false);
} catch (e) { fin(false); }
});
const showShareLink = () => {
if (!window.openModal) { toast('已生成链接（见控制台）'); try { console.log(url); } catch (e) {} return; }
window.openModal('分享链接', '', () => {}, {
noInput: true,
staticText: '自动复制未成功，请长按下面的链接复制后发给对方：\n\n' + url + '\n\n' + scopeNote + longNote,
copyBtn: { label: '复制链接', fn: function () { copyFrom(url).then((ok) => toast(ok ? '已复制到剪贴板' : '复制失败，请长按上面链接手动复制')); } }
});
};
copyFrom(url).then((ok) => { if (ok) toast(note); else showShareLink(); });
} catch (e) { toast('生成链接失败：' + ((e && e.message) || '未知原因')); }
};
const beautyShareRow = document.getElementById('row-beauty-share');
if (beautyShareRow) beautyShareRow.addEventListener('click', shareBeautyLink);
(function handleSharedBeauty() {
if (!location.hash || location.hash.indexOf('#beauty=') !== 0) return;
const cleanHash = () => { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} };
let data = null;
try {
const b64 = decodeURIComponent(location.hash.slice(8)).replace(/-/g, '+').replace(/_/g, '/');
data = JSON.parse(decodeURIComponent(escape(atob(b64))));
} catch (e) {
cleanHash();
const msg = '这条分享链接不完整或已损坏（多半被聊天软件截断了）。请让 TA 用「导出美化方案」把方案文件发给你，或重新发送完整链接。';
if (window.openModal) window.openModal('分享链接无法读取', '', () => {}, { noInput: true, pillSubmit: true, staticText: msg, pills: [{ label: '知道了', value: 'ok' }] });
else toast(msg);
return;
}
if (data && typeof data === 'object') delete data['__theme__'];
if (!window.openModal || typeof data !== 'object' || !data) return;
if (beautyKindMismatch(data)) { cleanHash(); return; }
const shareHit = recognizeBeauty(data);
if (!shareHit) { cleanHash(); toast('这条链接里没有可导入的桌面美化项'); return; }
let opened = false;
const openImport = () => {
if (opened) return; opened = true;
const ctl = window.openModal('导入分享的美化方案？', '', (v) => {
if (v !== 'ok') { cleanHash(); return; }
try { pushBeautyUndo(); } catch (e) {}
const applied = applyBeautyData(data, 'all');
cleanHash();
toast('已导入 ' + applied + ' 项，刷新生效');
reloadAfterBeautyWrite();
}, { noInput: true, pillSubmit: true, staticText: '从分享链接导入美化方案，将覆盖当前桌面美化（不含图片，也不会改动深色模式）', pills: [{ label: '导入', value: 'ok' }] });
if (ctl && ctl.pills) ctl.pills([{ label: '导入', value: 'ok' }], 'ok');
};
let quietMs = 0;
const timer = setInterval(() => {
if (opened) { clearInterval(timer); return; }
const splash = document.getElementById('splash');
const splashGone = !splash || splash.classList.contains('hide') || splash.hidden;
const mask = document.getElementById('modal-mask');
const modalOpen = !!(mask && !mask.hidden);
if (splashGone && !modalOpen) { quietMs += 250; if (quietMs >= 800) { clearInterval(timer); openImport(); } }
else quietMs = 0;
}, 250);
setTimeout(() => { try { clearInterval(timer); openImport(); } catch (e) {} }, 30000);
})();
const FULL_SCHEMES_KEY = 'full-beauty-schemes';
const getFullSchemes = () => { try { const a = JSON.parse(gStore.get(FULL_SCHEMES_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
const saveFullSchemesList = (arr) => { if (schemesWriteBlocked(gStore, FULL_SCHEMES_KEY, '完整外观方案')) return false; try { gStore.set(FULL_SCHEMES_KEY, JSON.stringify(arr)); return true; } catch (e) { return false; } };
const collectFullBeauty = () => { const data = { desk: collectBeautyFull() }; try { if (window.collectChatBeauty) data.chat = window.collectChatBeauty(); } catch (e) {} return data; };
const applyFullBeautyData = (data) => { try { applyBeautyData(data.desk || {}, 'all'); } catch (e) {} try { if (window.applyChatBeautyData && data.chat) window.applyChatBeautyData(data.chat); } catch (e) {} };
const openFullBeautySchemes = () => {
let m = document.getElementById('full-beauty-scheme-manager');
if (!m) { m = document.createElement('div'); m.id = 'full-beauty-scheme-manager'; m.hidden = true; m.style.cssText = 'position:fixed;inset:0;z-index:89;align-items:center;justify-content:center;background:rgba(0,0,0,.4);display:none'; document.body.appendChild(m); m.addEventListener('click', (e) => { if (e.target === m) { m.style.display = 'none'; m.hidden = true; } }); }
m.innerHTML = ''; m.hidden = false; m.style.display = 'flex';
const box = document.createElement('div');
box.style.cssText = 'width:min(92vw,420px);max-height:80vh;display:flex;flex-direction:column;background:var(--card-bg,#fff);color:var(--ink,#111);border-radius:16px;padding:18px;box-shadow:0 8px 30px rgba(0,0,0,.2)';
const head = document.createElement('div');
head.innerHTML = '<div style="font-size:16px;font-weight:600;margin-bottom:4px">完整外观方案</div><div style="font-size:12px;color:var(--muted,#888);margin-bottom:12px">桌面+聊天美化合并保存，一键切换完整外观</div>';
box.appendChild(head);
const list = document.createElement('div'); list.style.cssText = 'display:flex;flex-direction:column;gap:8px;margin-bottom:12px;overflow-y:auto;flex:1;min-height:0';
const schemes = getFullSchemes();
if (!schemes.length) { const empty = document.createElement('div'); empty.innerHTML = '<div style="font-size:13px;color:var(--muted,#999);text-align:center;padding:20px 0">还没有保存的完整方案<br>先点下方「保存当前为完整方案」</div>'; list.appendChild(empty); }
schemes.forEach((s, i) => {
const row = document.createElement('div'); row.style.cssText = 'display:flex;flex-direction:column;gap:6px;padding:10px;border:1px solid var(--card-border,#eee);border-radius:10px';
const t = new Date(s.time || Date.now()); const ds = (t.getMonth()+1) + '-' + t.getDate();
row.innerHTML = '<div style="font-size:14px;font-weight:600">' + s.name + '</div><div style="font-size:11px;color:var(--muted,#999)">保存于 ' + ds + '</div>';
const btns = document.createElement('div'); btns.style.cssText = 'display:flex;gap:7px;flex-wrap:wrap';
const apply = document.createElement('button'); apply.textContent = '应用'; apply.style.cssText = 'font-size:12px;padding:4px 10px;border:none;border-radius:8px;background:var(--ink,#111);color:#fff';
apply.addEventListener('click', () => {
const ctl = window.openModal('应用完整方案「' + s.name + '」？', '', (v) => {
if (v !== 'ok') return;
try { pushBeautyUndo(); } catch (e) {}
applyFullBeautyData(s.data || {});
m.style.display = 'none'; m.hidden = true;
toast('已应用「' + s.name + '」，刷新生效');
reloadAfterBeautyWrite();
}, { noInput: true, pillSubmit: true, staticText: '将覆盖当前桌面+聊天美化，刷新生效', pills: [{ label: '应用', value: 'ok' }] });
if (ctl && ctl.pills) ctl.pills([{ label: '应用', value: 'ok' }], 'ok');
});
const del = document.createElement('button'); del.textContent = '删除'; del.style.cssText = 'font-size:12px;padding:4px 10px;border:1px solid rgba(163,45,45,.35);border-radius:8px;background:var(--danger-soft,#fff5f5);color:var(--danger-ink,#a32d2d)';
del.addEventListener('click', () => { const l2 = getFullSchemes(); l2.splice(i, 1); if (!saveFullSchemesList(l2)) return; toast('已删除'); openFullBeautySchemes(); });
btns.appendChild(apply); btns.appendChild(del); row.appendChild(btns); list.appendChild(row);
});
box.appendChild(list);
const save = document.createElement('button'); save.textContent = '+ 保存当前为完整方案'; save.style.cssText = 'width:100%;padding:12px;border:none;border-radius:10px;background:var(--ink,#111);color:#fff;font-size:14px;font-weight:600';
save.addEventListener('click', () => {
if (!window.openModal) return;
const ctl = window.openModal('保存完整方案', '', (name) => {
name = (name || '').trim(); if (!name) { ctl.hint('名称不能为空'); ctl.stay(); return; }
const l2 = getFullSchemes(); l2.push({ name, time: Date.now(), data: collectFullBeauty() }); if (!saveFullSchemesList(l2)) { ctl.stay(); return; }
toast('已保存完整方案「' + name + '」'); openFullBeautySchemes();
}, { maxlength: 20, placeholder: '例如：情侣粉全套' });
});
box.appendChild(save);
const close = document.createElement('button'); close.textContent = '关闭'; close.style.cssText = 'width:100%;margin-top:8px;padding:10px;border:1px solid var(--card-border,#eee);border-radius:10px;background:var(--btn-cancel-bg,#fafafa);color:var(--btn-cancel-ink,#555)';
close.addEventListener('click', () => { m.style.display = 'none'; m.hidden = true; });
box.appendChild(close);
m.appendChild(box);
};
const fullBeautySchemesRow = document.getElementById('row-full-beauty-schemes');
if (fullBeautySchemesRow) fullBeautySchemesRow.addEventListener('click', openFullBeautySchemes);
const PREVIEW_BACKUP_KEY = 'beauty-preview-backup';
const PREVIEW_NAME_KEY = 'beauty-preview-name';
function mkBtn(label, css, fn) {
const b = document.createElement('button');
b.textContent = label;
b.style.cssText = css;
b.addEventListener('click', fn);
return b;
}
function beautyPreviewBarEl() {
let bar = document.getElementById('beauty-preview-bar');
if (!bar) {
bar = document.createElement('div'); bar.id = 'beauty-preview-bar';
bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:96;margin:12px;padding:12px 14px;background:var(--card-bg,#fff);color:var(--ink,#111);border:1px solid var(--card-border,#eee);border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.25);display:none;align-items:center;gap:10px';
document.body.appendChild(bar);
}
return bar;
}
function desktopStartPreview(s, m) {
if (!s) return;
try {
localStorage.setItem(PREVIEW_BACKUP_KEY, JSON.stringify({ data: collectBeautyFull() }));
localStorage.setItem(PREVIEW_NAME_KEY, s.name);
} catch (e) {}
hideSchemeModal(m);
applyBeautyData(s.data || {});
toast('正在预览「' + s.name + '」…');
setTimeout(() => location.reload(), 350);
}
function renameScheme(idx, m) {
const list = getSchemes();
const s = list[idx];
if (!s || !window.openModal) return;
const ctl = window.openModal('编辑方案名称', s.name, (name) => {
name = (name || '').trim();
if (!name) { ctl.hint('名称不能为空'); ctl.stay(); return; }
s.name = name; if (!saveSchemesList(list)) { ctl.stay(); return; }   // #1342h：没读全这账就不整本写回
toast('已重命名');
window.openBeautySchemes();
}, { maxlength: 20, placeholder: '输入方案名称' });
}
(function initBeautyPreview() {
let backup = null, name = '';
try { backup = JSON.parse(localStorage.getItem(PREVIEW_BACKUP_KEY) || 'null'); } catch (e) {}
try { name = localStorage.getItem(PREVIEW_NAME_KEY) || ''; } catch (e) {}
if (!backup || !backup.data || !name) return;
const bar = beautyPreviewBarEl();
bar.innerHTML = '';
const tx = document.createElement('div'); tx.style.flex = '1'; tx.style.fontSize = '13px';
tx.innerHTML = '正在预览「<b>' + name + '</b>」<div style="font-size:11px;color:var(--muted,#999)">点「使用」保存 / 「还原」恢复</div>';
const clearP = () => { try { localStorage.removeItem(PREVIEW_BACKUP_KEY); localStorage.removeItem(PREVIEW_NAME_KEY); } catch (e) {} };
const re = mkBtn('还原', 'font-size:12px;padding:6px 12px;border:1px solid var(--card-border,#eee);border-radius:8px;background:var(--btn-cancel-bg,#fafafa);color:var(--btn-cancel-ink,#555)', () => {
clearP(); applyBeautyData(backup.data); bar.style.display = 'none'; toast('已还原'); setTimeout(() => location.reload(), 350);
});
const keep = mkBtn('使用这个方案', 'font-size:12px;padding:6px 12px;border:none;border-radius:8px;background:var(--ink,#111);color:var(--bg-b,#fff)', () => {
clearP(); bar.style.display = 'none'; toast('已应用「' + name + '」');
});
bar.appendChild(tx); bar.appendChild(re); bar.appendChild(keep);
bar.style.display = 'flex';
})();
(function initThemeTabs() {
const tabsEl = document.getElementById('them-tabs');
const page = document.getElementById('page-theme');
if (!tabsEl || !page) return;
const tabs = tabsEl.querySelectorAll('.them-tab');
const secs = page.querySelectorAll('.them-sec');
function show(name) {
secs.forEach(s => { s.hidden = (s.dataset.sec !== name); });
tabs.forEach(t => { t.classList.toggle('active', t.dataset.tab === name); });
}
tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.tab)));
show(tabs[0] ? tabs[0].dataset.tab : 'color');
})();
(function initSettingsTabs() {
const tabsEl = document.getElementById('set-tabs');
const page = document.getElementById('page-setting');
if (!tabsEl || !page) return;
const tabs = tabsEl.querySelectorAll('.them-tab');
const secs = page.querySelectorAll('.them-sec');
function show(name) {
secs.forEach(s => { s.hidden = (s.dataset.sec !== name); });
tabs.forEach(t => { t.classList.toggle('active', t.dataset.tab === name); });
}
tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.tab)));
show(tabs[0] ? tabs[0].dataset.tab : 'basic');
})();
(function initUseMark() {
const page = document.getElementById('page-setting');
if (!page) return;
const d = window.mochiDevice || {};
const isIOS = function () { return d.isIOS === true; };
const hasNotify = function () { try { return 'Notification' in window; } catch (e) { return false; } };
const isIosStandalone = function () {
if (!isIOS()) return false;
if (document.documentElement.classList.contains('ios-pwa-standalone')) return true;
try {
return navigator.standalone === true ||
!!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
} catch (e) { return false; }
};
const RULES = [
{ input: 'bg-notify', off: function () {
if (hasNotify()) return null; // 能力在场＝本机可用，不加任何标记（iPhone 从桌面图标打开走的这一支）
if (isIOS()) return { text: '本机是 iPhone / iPad 的 Safari 标签页：没有网页通知能力。到 Safari「添加到主屏幕」，之后从桌面图标打开本站再回来开这个开关；期间可先用应用内横幅「桌面消息弹窗」。', go: '#desk-msg-en', goText: '去开启' };
return { text: '本机浏览器没有通知能力（小米 / vivo / OPPO 等自带浏览器、UC、夸克常见如此）：请改用 Chrome / Edge 打开本站，安卓或电脑都行。' };
} },
{ input: 'safe-top-force', off: function () {
if (isIosStandalone()) return null; // 本机就是它要修的形态
if (isIOS()) return { text: '本项只在「添加到主屏幕」后打开（独立应用形态）才生效：浏览器里直接打开时开关无效果，顶部遮挡 / 底部裁切请用「屏幕适配微调」。', go: '#row-screen-adj', goText: '去调整' };
return { text: '本项只修 iPhone / iPad 独立应用形态的顶部避让（安卓没有这个形态）：安卓要调顶部遮挡 / 底部裁切请用「屏幕适配微调」。', go: '#row-screen-adj', goText: '去调整' };
} }
];
function jumpTo(sel) {
const target = document.querySelector(sel);
if (!target) return;
const row = (target.closest && target.closest('.set-row, .gs-row')) || target;
const si = document.getElementById('set-search-input');
if (si && si.value) {
si.value = '';
try { si.dispatchEvent(new Event('input')); } catch (e) {}
}
const sec = row.closest ? row.closest('.them-sec') : null;
if (sec && sec.hidden) {
const tab = document.querySelector('#set-tabs .them-tab[data-tab="' + (sec.dataset.sec || '') + '"]');
if (tab) tab.click();
}
try { row.scrollIntoView({ block: 'center' }); } catch (e) {}
row.classList.add('plat-flash');
setTimeout(function () { row.classList.remove('plat-flash'); }, 1500);
}
RULES.forEach(function (rule) {
const inp = document.getElementById(rule.input);
if (!inp) return;
const row = inp.closest('.set-row, .gs-row');
if (!row) return;
let alt = null;
try { alt = rule.off(); } catch (e) { alt = null; }
if (!alt) return;
row.classList.add('plat-off');
const hint = document.createElement('div');
hint.className = 'gs-sub plat-hint';
hint.textContent = alt.text;
if (alt.go) {
const go = document.createElement('span');
go.className = 'plat-go';
go.setAttribute('role', 'button');
go.setAttribute('tabindex', '0');
go.textContent = alt.goText || '去设置';
const fire = function (e) { if (e) { e.preventDefault(); e.stopPropagation(); } jumpTo(alt.go); };
go.addEventListener('click', fire);
go.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') fire(e); });
hint.appendChild(go);
}
if (row.parentNode) row.parentNode.insertBefore(hint, row.nextSibling);
});
})();
(function initGuideNav() {
const page = document.getElementById('page-guide');
const row = document.getElementById('row-guide');
if (row) {
row.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => { p.hidden = true; });
if (page) {
page.hidden = false;
try { const sc = page.querySelector('.cal-scroll'); if (sc) sc.scrollTop = 0; } catch (e) {}
}
});
}
const back = document.getElementById('guide-back');
if (back) {
back.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => { p.hidden = true; });
const setPage = document.getElementById('page-setting');
if (setPage) setPage.hidden = false;
});
}
const input = document.getElementById('guide-search');
if (!page || !input) return;
const hero = document.getElementById('guide-hero');
const empty = document.getElementById('guide-empty');
const groups = Array.prototype.slice.call(page.querySelectorAll('.lic-grp'));
const baseOpen = groups.map(g => !!g.open); // 记原始展开态（首个默认 open）
function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ''); }
function apply() {
const q = norm(input.value);
if (!q) {
if (hero) hero.hidden = false;
if (empty) empty.hidden = true;
groups.forEach((g, i) => {
g.hidden = false;
g.open = baseOpen[i];
Array.prototype.forEach.call(g.querySelectorAll('.lic-li'), li => { li.style.display = ''; });
});
return;
}
if (hero) hero.hidden = true;
let hits = 0;
groups.forEach(g => {
const nameEl = g.querySelector('.lg-name');
const titleHit = norm(nameEl && nameEl.textContent).indexOf(q) >= 0;
let gHit = 0;
Array.prototype.forEach.call(g.querySelectorAll('.lic-li'), li => {
const show = titleHit || norm(li.textContent).indexOf(q) >= 0;
li.style.display = show ? '' : 'none';
if (show) gHit++;
});
g.hidden = gHit === 0;
if (gHit > 0) { g.open = true; hits += gHit; }
});
if (empty) empty.hidden = hits > 0;
}
input.addEventListener('input', apply);
apply();
})();
const THEME_KEY = 'xy-home-v2:theme-mode';
const themeModeRow = document.getElementById('row-theme-mode');
const themeModeVal = document.getElementById('theme-mode-val');
const getThemeMode = () => { try { const v = localStorage.getItem(THEME_KEY); return (v === 'dark' || v === 'auto') ? v : 'light'; } catch (e) { return 'light'; } };
const sysPrefersDark = () => !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
const applyThemeMode = (mode) => {
const eff = (mode === 'auto') ? (sysPrefersDark() ? 'dark' : 'light') : mode;
if (eff === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
else document.documentElement.removeAttribute('data-theme');
if (themeModeVal) themeModeVal.textContent = mode === 'auto' ? '跟随系统' : (mode === 'dark' ? '已开启' : '关闭');
try {
const bg = getComputedStyle(document.documentElement).getPropertyValue('--page-bg').trim();
const meta = document.querySelector('meta[name="theme-color"]');
if (bg && meta) meta.setAttribute('content', bg);
} catch (e) {}
};
applyThemeMode(getThemeMode());
try {
const mql = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)');
if (mql && typeof mql.addEventListener === 'function') mql.addEventListener('change', () => { if (getThemeMode() === 'auto') applyThemeMode('auto'); });
else if (mql && typeof mql.addListener === 'function') mql.addListener(() => { if (getThemeMode() === 'auto') applyThemeMode('auto'); });
} catch (e) {}
if (themeModeRow) {
themeModeRow.addEventListener('click', () => {
if (!window.openModal) {
const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
applyThemeMode(next);
return;
}
const cur = getThemeMode();
const threePills = [
{ label: '跟随系统', value: 'auto' },
{ label: '浅色', value: 'light' },
{ label: '深色', value: 'dark' },
];
const ctl = window.openModal('深色模式', '', (v) => {
if (v !== 'auto' && v !== 'light' && v !== 'dark') return;
try { localStorage.setItem(THEME_KEY, v); } catch (e) {}
applyThemeMode(v);
}, { noInput: true, pillSubmit: true, pill: cur, pills: threePills, staticText: '选择主题模式：跟随系统会按设备深色设置自动切换' });
if (ctl && ctl.pills) ctl.pills(threePills, cur);
});
}
const ACCENT_KEY = 'xy-home-v2:accent-color';
const openHexColorModal = (title, cur, apply) => {
if (!window.openModal) return;
const ctl = window.openModal(title, (cur || '').toUpperCase(), (v) => {
let c = (v || '').trim().toLowerCase();
if (c && c.charAt(0) !== '#') c = '#' + c; // 容错：允许不带 # 直接输 6 位
if (!/^#[0-9a-f]{6}$/.test(c)) { ctl.hint('格式不对：# + 6 位十六进制（0-9 / a-f），如 #e05555'); ctl.stay(); return; }
apply(c);
}, { maxlength: 7, placeholder: '#RRGGBB，如 #e05555' });
};
function sampleWallpaperColor(dataUrl) {
return new Promise((resolve) => {
if (typeof dataUrl !== 'string' || dataUrl.length > 50 * 1024 * 1024) { resolve(null); return; }
const img = new Image();
img.onload = () => {
try {
const N = 24;
const c = document.createElement('canvas'); c.width = N; c.height = N;
const ctx = c.getContext('2d');
ctx.drawImage(img, 0, 0, N, N);
const d = ctx.getImageData(0, 0, N, N).data;
const buckets = {};
for (let i = 0; i < d.length; i += 4) {
const r = d[i], g = d[i + 1], b = d[i + 2];
const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
if (mx > 250 && mn > 235) continue; // 纯白留白
if (mx < 18) continue;              // 纯黑暗角
const sat = mx === 0 ? 0 : (mx - mn) / mx;
const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
if (!buckets[key]) buckets[key] = { n: 0, r: 0, g: 0, b: 0, sat: 0 };
const bk = buckets[key];
bk.n++; bk.r += r; bk.g += g; bk.b += b; bk.sat += sat;
}
let best = null, bestScore = 0;
Object.keys(buckets).forEach((k) => {
const bk = buckets[k];
const score = bk.n * (0.25 + bk.sat / bk.n);
if (score > bestScore) { bestScore = score; best = bk; }
});
if (!best) { resolve(null); return; }
const hx = (v) => ('0' + Math.round(v).toString(16)).slice(-2);
resolve('#' + hx(best.r / best.n) + hx(best.g / best.n) + hx(best.b / best.n));
} catch (e) { resolve(null); }
};
img.onerror = () => resolve(null);
img.src = dataUrl;
});
}
const applyAccentFromWallpaper = () => {
const src = store.get('phone-bg') || store.get('cs-bg'); // 优先桌面壁纸，其次聊天壁纸
if (!src) { toast('请先在桌面美化或聊天美化里设置一张壁纸'); return; }
toast('正在从壁纸取色…');
sampleWallpaperColor(src).then((c) => {
if (!c || !/^#[0-9a-fA-F]{6}$/.test(c)) { toast('取色失败，请改用「手动输入色值」'); return; }
try { localStorage.setItem(ACCENT_KEY, c); } catch (e) {}
applyAccentColor(c);
toast('已从壁纸取色 ' + c.toUpperCase() + '（不满意可再点色块微调）');
});
};
const accentRow = document.getElementById('row-accent-color');
const accentVal = document.getElementById('accent-color-val');
const ACCENT_PRESETS = [
{ color: '#111111', label: '经典黑' },
{ color: '#e05555', label: '珊瑚红' },
{ color: '#e8753a', label: '暖橘' },
{ color: '#f0a020', label: '琥珀金' },
{ color: '#4a9d5e', label: '森绿' },
{ color: '#3a7bd5', label: '天蓝' },
{ color: '#7b5fd6', label: '紫罗兰' },
{ color: '#d6459d', label: '玫红' },
];
const accentLuminance = (hex) => {
const r = parseInt(hex.slice(1, 3), 16) / 255, g = parseInt(hex.slice(3, 5), 16) / 255, b = parseInt(hex.slice(5, 7), 16) / 255;
return 0.299 * r + 0.587 * g + 0.114 * b;
};
const getAccentColor = () => { try { return localStorage.getItem(ACCENT_KEY) || ''; } catch (e) { return ''; } };
const applyAccentColor = (color) => {
if (color && /^#[0-9a-fA-F]{6}$/.test(color)) {
document.documentElement.style.setProperty('--btn-bg', color);
document.documentElement.style.setProperty('--btn-ink', accentLuminance(color) > 0.55 ? '#111111' : '#ffffff');
if (accentVal) accentVal.textContent = color.toUpperCase() === '#111111' ? '默认' : '已设置';
} else {
document.documentElement.style.removeProperty('--btn-bg');
document.documentElement.style.removeProperty('--btn-ink');
if (accentVal) accentVal.textContent = '默认';
}
};
applyAccentColor(getAccentColor());
if (accentRow) {
accentRow.addEventListener('click', () => {
if (!window.openModal) return;
const current = getAccentColor();
window.openModal('主题色', '', (v) => {
if (v === '__reset__') { try { localStorage.removeItem(ACCENT_KEY); } catch (e) {} applyAccentColor(''); return; }
if (v === '__pick_wall__') { applyAccentFromWallpaper(); return; }
if (v === '__hex__') {
openHexColorModal('手动输入主题色', current || '#e05555', (c) => {
try { localStorage.setItem(ACCENT_KEY, c); } catch (e) {}
applyAccentColor(c);
toast('主题色已设置 ' + c.toUpperCase());
});
return;
}
const color = (typeof v === 'number' && ACCENT_PRESETS[v]) ? ACCENT_PRESETS[v].color : v;
if (!color || !/^#[0-9a-fA-F]{6}$/.test(color)) return;
try { localStorage.setItem(ACCENT_KEY, color); } catch (e) {}
applyAccentColor(color);
}, {
noInput: true,
colorPicker: true,
color: current,
swatches: ACCENT_PRESETS,
staticText: '点色块=一键选用，最简单可靠。「从壁纸取色」自动挑壁纸主色配成主题色。「自定义颜色」调起手机系统取色器，部分手机（内置浏览器/APP内打开）不支持、点了没反应——请改用「手动输入色值」，填 6 位色值如 #e05555（网上搜「颜色代码」可查任意颜色的色值）。',
pills: [
{ label: '从壁纸取色', value: '__pick_wall__' },
{ label: '手动输入色值', value: '__hex__' },
{ label: '恢复默认', value: '__reset__' },
],
});
});
}
(function bindBeautyColorResets() {
const rows = [
['row-accent-color', () => { try { localStorage.removeItem(ACCENT_KEY); } catch (e) {} applyAccentColor(''); }],
['row-widget-color', () => { store.remove('widget-bg-color'); document.documentElement.style.removeProperty('--widget-bg'); paintBeautyVal(widgetColorVal, '', '#ffffff', '默认白'); }],
['row-widget-border', () => { store.remove('widget-border-color'); document.documentElement.style.removeProperty('--widget-border'); paintBeautyVal(widgetBorderVal, '', 'rgba(0,0,0,.1)', '默认'); }],
['row-widget-btn', () => { store.remove('widget-btn-color'); document.documentElement.style.removeProperty('--widget-btn'); paintBeautyVal(widgetBtnVal, '', '#111111', '默认黑'); }],
['row-widget-btn-text', () => { store.remove('widget-btn-text-color'); document.documentElement.style.removeProperty('--widget-btn-text'); paintBeautyVal(widgetBtnTextVal, '', '#ffffff', '默认白'); }],
['row-app-name-color', () => { store.remove(APP_NAME_COLOR_KEY); applyAppNameColor(); }],
['row-widget-heart', () => { store.remove('widget-heart-color'); document.documentElement.style.removeProperty('--widget-heart'); paintBeautyVal(widgetHeartVal, '', '#111111', '默认黑'); }]
];
rows.forEach(function (pair) {
const row = document.getElementById(pair[0]);
if (!row || row.querySelector('.bfy-reset-btn')) return;
const btn = document.createElement('button');
btn.type = 'button';
btn.className = 'bfy-reset-btn';
btn.textContent = '默认';
btn.title = '恢复该项默认颜色';
btn.style.cssText = 'flex:none;margin-left:8px;padding:3px 9px;font-size:11px;line-height:1.4;border:1px solid var(--card-border,#ddd);border-radius:8px;background:var(--btn-cancel-bg,#fafafa);color:var(--muted,#888);cursor:pointer';
btn.addEventListener('click', function (e) {
e.stopPropagation(); // 别触发该行的弹窗
try { pair[1](); } catch (err) {}
try { if (typeof toast === 'function') toast('已恢复默认'); } catch (err) {}
});
row.appendChild(btn);
});
})();
const deskCsFontRow = document.getElementById('row-desk-cs-font');
const deskCsFontVal = document.getElementById('desk-cs-font-val');
const CS_FONT_KEY = 'cs-font';
const deskCsFontValOf = () => { try { return store.get(CS_FONT_KEY) || ''; } catch (e) { return ''; } };
function deskCsFontResolved() {
const v = deskCsFontValOf();
if (v.indexOf('@@font:') !== 0) return v;
try { return window.xyStore('xy-home-v2').get('font-blob-' + v.slice(7)) || ''; } catch (e) { return ''; }
}
function applyDeskCsFont(keepPending) {
const v = deskCsFontResolved();
const raw = deskCsFontValOf();
if (deskCsFontVal) deskCsFontVal.textContent = raw ? ((raw.indexOf('data:') === 0 || raw.indexOf('@@font:') === 0) ? '已上传' : raw) : '默认';
if (!v && raw.indexOf('@@font:') === 0 && keepPending) return;
const old = document.getElementById('cs-font-style');
if (old && old.__fontVal === v) return;
if (old) old.remove();
if (!v) {
if (document.body.style.fontFamily || document.documentElement.style.fontFamily) {
document.body.style.fontFamily = '';
document.documentElement.style.fontFamily = '';
}
return;
}
if (v.indexOf('data:') === 0) {
const st = document.createElement('style');
st.id = 'cs-font-style';
st.__fontVal = v;
st.textContent = '@font-face{font-family:"cs-custom-font";src:url("' + v + '");font-display:swap;}' +
'body,html{font-family:"cs-custom-font",sans-serif !important;}';
document.head.appendChild(st);
document.body.style.fontFamily = '';
document.documentElement.style.fontFamily = '';
return;
}
document.body.style.fontFamily = '"' + v + '",sans-serif';
document.documentElement.style.fontFamily = '"' + v + '",sans-serif';
}
document.addEventListener('cs-font-changed', () => applyDeskCsFont(false));
applyDeskCsFont(true);
if (deskCsFontRow) {
deskCsFontRow.addEventListener('click', () => {
if (!window.openTCPanel) return;
const cur = deskCsFontValOf();
const curName = (cur && cur.indexOf('@@font:') === 0) ? '' : cur;
window.openTCPanel('全局字体', '' +
'<div class="sm-fld"><label>上传本地字体（ttf / otf / woff / woff2），应用后本桌面全部页面生效</label>' +
'<input class="tc-input" id="cs-font-name" placeholder="也可直接输入字体名或链接，如 Microsoft YaHei"' + (curName && curName.indexOf('data:') !== 0 && curName.indexOf('http') !== 0 ? ' value="' + String(curName).replace(/"/g, '&quot;').replace(/</g, '&lt;') + '"' : '') + '></div>' +
'<div class="mail-actions"><button class="cc-tool" id="cs-font-upload">上传字体</button><button class="cc-tool" id="cs-font-clear">恢复默认</button><button class="cc-tool" id="cs-font-ok">应用</button></div>' +
'<div class="sm-fld" style="margin-top:10px"><label>其它桌面也要用这个字体？</label>' +
'<button id="cs-font-sync" style="width:100%;padding:10px;border:1px solid var(--card-border,#ddd);border-radius:10px;background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);font-size:13px">同步到全部桌面</button></div>');
document.getElementById('cs-font-upload').addEventListener('click', () => {
window.mochiFilePick({
id: 'mochi-deskcs-font-pick', accept: '.ttf,.otf,.woff,.woff2',
onFiles: (files) => {
const f = files && files[0];
if (!f) { toast('没有取到字体文件，请再选一次'); return; }
toast('正在读取字体文件…');
const reader = new FileReader();
reader.onload = () => {
if (window.csFontStoreData) window.csFontStoreData(reader.result); // #642：全局唯一份 + 引用
else store.set(CS_FONT_KEY, reader.result);
document.getElementById('tc-mask').hidden = true;
applyDeskCsFont();
try { document.dispatchEvent(new Event('cs-font-changed')); } catch (e) {}
toast('字体已应用到本桌面');
};
reader.onerror = () => { toast('字体文件读取失败，请重试'); };
reader.readAsDataURL(f);
}
});
});
document.getElementById('cs-font-sync').addEventListener('click', () => {
if (window.csFontSyncAllDesks) window.csFontSyncAllDesks();
else toast('同步入口未就绪，请稍后重试');
});
document.getElementById('cs-font-clear').addEventListener('click', () => {
try { store.remove(CS_FONT_KEY); } catch (e) {}
document.getElementById('tc-mask').hidden = true;
applyDeskCsFont();
try { document.dispatchEvent(new Event('cs-font-changed')); } catch (e) {}
toast('已恢复默认字体');
});
document.getElementById('cs-font-ok').addEventListener('click', () => {
const name = (document.getElementById('cs-font-name').value || '').trim();
if (!name) { toast('请输入字体名或链接'); return; }
if (/^https?:\/\/.+\.(ttf|otf|woff|woff2)$/i.test(name)) {
toast('正在下载字体，请稍候…');
fetch(name, { mode: 'cors' }).then(r => {
if (!r.ok) throw new Error('HTTP ' + r.status);
return r.blob();
}).then(blob => {
const rd = new FileReader();
rd.onload = () => {
if (window.csFontStoreData) window.csFontStoreData(rd.result); // #642：全局唯一份 + 引用
else store.set(CS_FONT_KEY, rd.result);
document.getElementById('tc-mask').hidden = true;
applyDeskCsFont();
try { document.dispatchEvent(new Event('cs-font-changed')); } catch (e) {}
toast('字体下载并应用成功');
};
rd.onerror = () => {
store.set(CS_FONT_KEY, name);
document.getElementById('tc-mask').hidden = true;
applyDeskCsFont();
try { document.dispatchEvent(new Event('cs-font-changed')); } catch (e) {}
toast('字体读取失败，已按字体名应用');
};
rd.readAsDataURL(blob);
}).catch(() => {
store.set(CS_FONT_KEY, name);
document.getElementById('tc-mask').hidden = true;
applyDeskCsFont();
try { document.dispatchEvent(new Event('cs-font-changed')); } catch (e) {}
toast('链接下载失败，已按字体名应用');
});
return;
}
store.set(CS_FONT_KEY, name);
document.getElementById('tc-mask').hidden = true;
applyDeskCsFont();
try { document.dispatchEvent(new Event('cs-font-changed')); } catch (e) {}
toast('字体已应用到本桌面');
});
});
}
document.addEventListener('contact-switched', () => applyDeskCsFont(true));
function syncDeskZoomClass() {
try {
const d = document.documentElement;
const wide = !!(window.matchMedia && window.matchMedia('(min-width: 901px)').matches);
const tab = !!(window.mochiDevice && window.mochiDevice.isTablet);
const fs = parseFloat(d.style.getPropertyValue('--desk-font-scale'));
const cs = parseFloat(d.style.getPropertyValue('--desk-card-scale'));
const onF = wide && !tab && fs > 0 && Math.abs(fs - 1) > 0.001;
const onC = wide && !tab && cs > 0 && Math.abs(cs - 1) > 0.001;
if (onF !== d.classList.contains('desk-zoom-font')) d.classList.toggle('desk-zoom-font', onF);
if (onC !== d.classList.contains('desk-zoom-card')) d.classList.toggle('desk-zoom-card', onC);
} catch (e) {}
}
const deskFontRow = document.getElementById('row-desk-font-size');
const deskFontVal = document.getElementById('desk-font-size-val');
const DESK_FONT_DEFAULT = 100;
const getDeskFontPct = () => {
const v = store.get('desk-font-size');
if (v !== null && v !== undefined && v !== '') { const n = parseInt(v, 10); if (!isNaN(n)) return Math.max(85, Math.min(120, n)); }
return DESK_FONT_DEFAULT;
};
const applyDeskFontPct = (pct) => {
document.documentElement.style.setProperty('--desk-font-scale', String(pct / 100));
if (deskFontVal) deskFontVal.textContent = pct === DESK_FONT_DEFAULT ? '默认' : pct + '%';
syncDeskZoomClass();
};
applyDeskFontPct(getDeskFontPct());
if (deskFontRow) {
const syncDeskFontUI = () => { const pct = getDeskFontPct(); if (deskFontVal) deskFontVal.textContent = pct === DESK_FONT_DEFAULT ? '默认' : pct + '%'; };
syncDeskFontUI();
deskFontRow.addEventListener('click', () => {
if (!window.openModal) return;
const current = getDeskFontPct();
window.openModal('桌面字号', '', (v) => {
if (v === '__reset__') { store.remove('desk-font-size'); applyDeskFontPct(DESK_FONT_DEFAULT); syncDeskFontUI(); return; }
const pct = parseInt(v, 10); if (isNaN(pct)) return;
store.set('desk-font-size', String(pct)); applyDeskFontPct(pct); syncDeskFontUI();
}, {
noInput: true,
slider: { min: 85, max: 120, step: 1, value: current, label: '拖动调整桌面字号', unit: '%',
onChange: (val) => { document.documentElement.style.setProperty('--desk-font-scale', String(val / 100)); syncDeskZoomClass(); } },
pills: [{ label: '恢复默认', value: '__reset__' }],
});
});
}
const deskCardRow = document.getElementById('row-desk-card-scale');
const deskCardVal = document.getElementById('desk-card-scale-val');
const DESK_CARD_DEFAULT = 100;
const getDeskCardPct = () => {
const v = store.get('desk-card-scale');
if (v !== null && v !== undefined && v !== '') { const n = parseInt(v, 10); if (!isNaN(n)) return Math.max(80, Math.min(120, n)); }
return DESK_CARD_DEFAULT;
};
const applyDeskCardPct = (pct) => {
document.documentElement.style.setProperty('--desk-card-scale', String(pct / 100));
if (deskCardVal) deskCardVal.textContent = pct === DESK_CARD_DEFAULT ? '默认' : pct + '%';
syncDeskZoomClass();
};
applyDeskCardPct(getDeskCardPct());
if (deskCardRow) {
const syncDeskCardUI = () => { const pct = getDeskCardPct(); if (deskCardVal) deskCardVal.textContent = pct === DESK_CARD_DEFAULT ? '默认' : pct + '%'; };
syncDeskCardUI();
deskCardRow.addEventListener('click', () => {
if (!window.openModal) return;
const current = getDeskCardPct();
window.openModal('卡片大小', '', (v) => {
if (v === '__reset__') { store.remove('desk-card-scale'); applyDeskCardPct(DESK_CARD_DEFAULT); syncDeskCardUI(); return; }
const pct = parseInt(v, 10); if (isNaN(pct)) return;
store.set('desk-card-scale', String(pct)); applyDeskCardPct(pct); syncDeskCardUI();
}, {
noInput: true,
slider: { min: 80, max: 120, step: 1, value: current, label: '拖动调整卡片大小', unit: '%',
onChange: (val) => { document.documentElement.style.setProperty('--desk-card-scale', String(val / 100)); syncDeskZoomClass(); } },
pills: [{ label: '恢复默认', value: '__reset__' }],
});
});
}
const CARD_BG_TYPES = [
{ type: 'deco', name: '纪念日卡', sel: '[data-card-bg="deco"]' },
{ type: 'quote', name: '今日情话卡', sel: '[data-card-bg="quote"]' },
{ type: 'fish', name: '已摸鱼卡', sel: '[data-card-bg="fish"]' },
{ type: 'checkin', name: '打卡横幅', sel: '[data-card-bg="checkin"]' },
{ type: 'music', name: '音乐播放器', sel: '[data-card-bg="music"]' },
{ type: 'memo', name: '今日备忘卡', sel: '[data-card-bg="memo"]' },
{ type: 'mood', name: '今天的心情卡', sel: '[data-card-bg="mood"]' },
{ type: 'week', name: '本周日常卡', sel: '[data-card-bg="week"]' },
{ type: 'weekend', name: '周末倒计时卡', sel: '[data-card-bg="weekend"]' },
];
const cardBgSel = (type) => {
const def = CARD_BG_TYPES.find(c => c.type === type);
return def ? def.sel : '[data-card-bg="' + type + '"]';
};
const cardBgAllTypes = () => {
const seen = {};
CARD_BG_TYPES.forEach(c => { seen[c.type] = 1; });
document.querySelectorAll('[data-card-bg]').forEach(el => {
const t = el.getAttribute('data-card-bg');
if (t) seen[t] = 1;
});
return Object.keys(seen);
};
const WIDGET_TEXT_PARTS = {
'deco': [
{ key: 'lbl', label: '昵称', sel: '[data-card-bg="deco"] .lbl' },
{ key: 'days', label: '纪念天数', sel: '#love-days' },
{ key: 'date', label: '纪念日期', sel: '#love-date' },
],
'quote': [
{ key: 'title', label: '标题', sel: '[data-card-bg="quote"] .mc-top' },
{ key: 'body', label: '今日情话内容', sel: '#love-quote' },
],
'fish': [
{ key: 'title', label: '标题', sel: '[data-card-bg="fish"] .mc-top' },
{ key: 'body', label: '摸鱼天数', sel: '[data-card-bg="fish"] .mc-b' },
],
'checkin': [
{ key: 'heart', label: '爱心', sel: '[data-card-bg="checkin"] .ck-heart' },
{ key: 'txt', label: '打卡文案', sel: '[data-card-bg="checkin"] .ck-txt' },
{ key: 'btn', label: '打卡按钮', sel: '[data-card-bg="checkin"] .ck-btn' },
],
'music': [
{ key: 'tag', label: '正在播放标签', sel: '[data-card-bg="music"] .mw-tag' },
{ key: 'song', label: '歌名', sel: '#mw-song' },
{ key: 'artist', label: '歌手', sel: '#mw-artist' },
{ key: 'times', label: '播放时间', sel: '[data-card-bg="music"] .mw-times' },
],
'memo': [
{ key: 'title', label: '标题', sel: '[data-card-bg="memo"] .mc-top' },
{ key: 'body', label: '备忘内容', sel: '#memo-text' },
],
'mood': [
{ key: 'title', label: '标题', sel: '[data-card-bg="mood"] .mc-top' },
{ key: 'body', label: '心情内容', sel: '#today-mood-text' },
],
'week': [
{ key: 'title', label: '标题', sel: '[data-card-bg="week"] .mc-top' },
{ key: 'days', label: '日期格', sel: '[data-card-bg="week"] .week-day:not(.today), [data-card-bg="week"] .week-day:not(.today) b' },
],
'weekend': [
{ key: 'days', label: '标题', sel: '#weekend-days' },
{ key: 'sub', label: '副标题', sel: '[data-card-bg="weekend"] .we-sub' },
{ key: 'val', label: '摸鱼/工作值', sel: '[data-card-bg="weekend"] .we-ta, [data-card-bg="weekend"] .we-ta b' },
{ key: 'btn', label: '摸鱼按钮', sel: '#weekend-fish' },
],
'desk-clock': [
{ key: 'time', label: '时间', sel: '#dc-time' },
{ key: 'date', label: '日期', sel: '#dc-date' },
],
'desk-calendar': [
{ key: 'title', label: '月份标题', sel: '#dcal-title' },
],
'desk-timer': [
{ key: 'disp', label: '计时显示', sel: '#dt-disp' },
{ key: 'mode', label: '模式标签', sel: '#dt-mode-label' },
{ key: 'btn', label: '按钮文字', sel: '.desk-timer .dt-btn' },
],
'desk-anniv': [
{ key: 'label', label: '标签', sel: '[data-card-bg="desk-anniv"] .da-label' },
{ key: 'days', label: '天数', sel: '#da-days' },
{ key: 'name', label: '纪念日名', sel: '#da-name' },
],
};
const textColorSwatches = [
{ color: '#111111', label: '默认黑' },
{ color: '#333333', label: '深灰' },
{ color: '#555555', label: '中灰' },
{ color: '#777777', label: '灰' },
{ color: '#999999', label: '浅灰' },
{ color: '#bbbbbb', label: '中浅灰' },
{ color: '#dddddd', label: '浅白' },
{ color: '#ffffff', label: '纯白' },
{ color: '#e05555', label: '樱花粉' },
{ color: '#d65c7a', label: '玫瑰' },
{ color: '#5555cc', label: '雾霭蓝' },
{ color: '#2e8b57', label: '薄荷绿' },
{ color: '#d4a017', label: '暖橘黄' },
{ color: '#8e44ad', label: '淡紫' },
{ color: '#cc6622', label: '暖橘' },
{ color: '#b8d4e8', label: '天蓝' },
];
const widgetTextKey = (type, key) => 'widget-text-' + type + '-' + key;
const applyWidgetText = (type, part, color) => {
try {
const els = document.querySelectorAll(part.sel);
els.forEach(el => { if (el) el.style.color = color || ''; });
} catch (e) {}
};
const applyAllWidgetTexts = () => {
Object.keys(WIDGET_TEXT_PARTS).forEach(type => {
WIDGET_TEXT_PARTS[type].forEach(part => {
const c = store.get(widgetTextKey(type, part.key));
if (c) applyWidgetText(type, part, c);
});
});
};
const widgetOpKey = (type) => 'widget-opacity-' + type;
const widgetOpacitySel = (type) => '[data-card-bg="' + type + '"]';
const applyWidgetOpacityOf = (type, pct) => {
try {
const els = document.querySelectorAll(widgetOpacitySel(type));
els.forEach(el => { if (el) el.style.opacity = (pct >= 100 ? '' : String(Math.max(0, pct) / 100)); });
} catch (e) {}
};
const applyAllWidgetOpacities = () => {
const seen = {};
document.querySelectorAll('[data-card-bg]').forEach(el => {
const t = el.getAttribute('data-card-bg');
if (!t || seen[t]) return;
seen[t] = 1;
const v = store.get(widgetOpKey(t));
if (v !== null && v !== undefined && v !== '') {
const p = opacityRawToPct(v); // #146 同族：兼容历史小数脏值
if (!isNaN(p)) applyWidgetOpacityOf(t, Math.max(0, Math.min(100, p)));
}
});
};
const widgetBgKey = (type) => 'widget-bg-' + type;
const applyWidgetBgOf = (type, color) => {
try {
const els = document.querySelectorAll('[data-card-bg="' + type + '"]');
els.forEach(el => { if (el) el.style.backgroundColor = color || ''; });
} catch (e) {}
};
const applyAllWidgetBgs = () => {
const seen = {};
document.querySelectorAll('[data-card-bg]').forEach(el => {
const t = el.getAttribute('data-card-bg');
if (!t || seen[t]) return;
seen[t] = 1;
const c = store.get(widgetBgKey(t));
if (c) applyWidgetBgOf(t, c);
});
};
const MASK_ALPHA_LEGACY = { off: 0, light: 30, mid: 50, strong: 72, on: 50 };
const maskAlphaOf = (type) => {
const v = store.get('card-bg-mask-' + type);
if (v === null || v === undefined || v === '') return 0.5;
if (MASK_ALPHA_LEGACY[v] !== undefined) return MASK_ALPHA_LEGACY[v] / 100;
const n = parseFloat(v);
if (!isNaN(n)) return Math.max(0, Math.min(85, n)) / 100;
return 0.5;
};
const maskPctOf = (type) => Math.round(maskAlphaOf(type) * 100);
const deskBgHydrating = {};
const deskBgMissed = {};
const hydrateDeskBgOnce = (key, el, after) => {
if (!window.idbEnsureBigKey) return false;
if (!el || !el.style.backgroundImage) return false;
if (deskBgHydrating[key]) return true; // 同键的在途取回已在跑：这一帧同样先不拆
if (store.get(key)) { delete deskBgMissed[key]; return false; }
if (deskBgMissed[key]) return false;
deskBgHydrating[key] = 1;
readBigKey(key).then((r) => {
delete deskBgHydrating[key];
const v = (r && r.v) || '';
if (v.length > BG_HARD_LIMIT) { try { store.remove(key); } catch (e) {} }
if (!v && r && r.st === 'unknown') return;
if (!v) deskBgMissed[key] = 1;
try { after(); } catch (e) {}
}).catch(() => { delete deskBgHydrating[key]; });
return true;
};
const applyCardBg = (type) => {
const sel = cardBgSel(type);
if (!sel) return;
const els = document.querySelectorAll(sel);
const img = sanitizeBg('card-bg-' + type, IMG_SAFE_LIMIT);
const a = maskAlphaOf(type);
els.forEach(el => {
if (!el) return;
if (img && typeof img === 'string' && img.length > 2) {
const next = a > 0
? 'linear-gradient(rgba(255,255,255,' + a + '), rgba(255,255,255,' + a + ')), url("' + img + '")'
: 'url("' + img + '")';
if (el.style.backgroundImage === next) return;
el.style.backgroundImage = next;
el.style.backgroundSize = 'cover';
el.style.backgroundPosition = 'center';
el.style.backgroundRepeat = 'no-repeat';
} else {
if (hydrateDeskBgOnce('card-bg-' + type, el, () => applyCardBg(type))) return;
if (!el.style.backgroundImage) return;
el.style.backgroundImage = '';
el.style.backgroundSize = '';
el.style.backgroundPosition = '';
el.style.backgroundRepeat = '';
}
});
};
const applyAllCardBgs = () => cardBgAllTypes().forEach(t => applyCardBg(t));
function rescueDeskVisuals() {
if (!window.idbGet) return;
let pfx; try { pfx = window.activePrefix(); } catch (e) { return; }
const keys = ['avatar-user', 'avatar-partner'];
cardBgAllTypes().forEach(t => keys.push('card-bg-' + t));
try { for (let i = 0; i < deskPageCount(); i++) keys.push('page-bg-' + i); } catch (e) {}
const miss = keys.filter(k => !store.get(k));
if (!miss.length) return;
let left = miss.length, refreshed = false;
const done = () => { if (!refreshed) { refreshed = true; try { whenDeskVisible(refreshDeskVisuals); } catch (e) {} } };
miss.forEach(k => {
window.idbGet(pfx + ':' + k).then(v => {
if (v && typeof v === 'string' && v.length > 2 && !store.get(k)) {
store.set(k, v);
}
if (--left <= 0) done();
}).catch(() => { if (--left <= 0) done(); });
});
}
function refreshDeskVisuals() {
try { window.applyAvatars(); } catch (e) {}
try { applyAllCardBgs(); } catch (e) {}
try { applyPageBgs(); } catch (e) {}
const rest = [applyAllWidgetTexts, applyAllWidgetOpacities, applyAllWidgetBgs, renderDeskImages, syncBgUI];
let rest943 = 0;
const step943 = function () {
while (rest943 < rest.length) {
try { rest[rest943](); } catch (e) {}
rest943++;
if (!document.hidden && rest943 < rest.length) { requestAnimationFrame(step943); return; }
}
};
if (document.hidden) step943();
else requestAnimationFrame(step943);
}
const deskVisualJobs = new Set();   // 待补跑的桌面视觉重应用（去重＝同一个重应用函数只排一次）
let deskVisualWatch = null;         // 主页显示触发器（只建一次）
const homeVisibleNow = () => {
const home = document.getElementById('page-phone');
return !!home && !home.hidden;
};
function flushDeskVisualJobs() {
if (!deskVisualJobs.size) return;
const jobs = Array.from(deskVisualJobs);
deskVisualJobs.clear();
jobs.forEach(function (fn) { try { fn(); } catch (e) {} });
}
function ensureDeskVisualWatch() {
if (deskVisualWatch || !window.MutationObserver) return;
const home = document.getElementById('page-phone');
if (!home) return;
try {
deskVisualWatch = new MutationObserver(function () { if (homeVisibleNow()) flushDeskVisualJobs(); });
deskVisualWatch.observe(home, { attributes: true, attributeFilter: ['hidden'] });
} catch (e) { deskVisualWatch = null; }
}
function whenDeskVisible(fn) {
if (homeVisibleNow()) { try { fn(); } catch (e) {} return false; }
deskVisualJobs.add(fn);
ensureDeskVisualWatch();
Promise.resolve().then(function () { if (homeVisibleNow()) flushDeskVisualJobs(); });
return true;
}
applyAllCardBgs();
applyAllWidgetTexts();
applyAllWidgetOpacities();
applyAllWidgetBgs(); // #1516：组件独立背景颜色
const openCardBgMenu = (type, name, anchorEl) => {
const img = store.get('card-bg-' + type);
const widgetEl = anchorEl ? anchorEl.closest('[data-desk-widget]') : null;
const pickInto = (files) => {
const f = files && files[0];
if (!f) { toast('没有取到图片，请再选一次'); return; }
const reader = new FileReader();
reader.onload = () => {
compressImageFit(reader.result, 1000, 450 * 1024).then(data => {
if (!data) { toast('图片过大或格式不支持，请换一张小图'); return; }
store.set('card-bg-' + type, data);
applyCardBg(type);
syncCardBgUIs();
toast(name + '背景已设置');
confirmBigKeys(['card-bg-' + type], name + '背景');
});
};
reader.onerror = () => toast('图片读取失败，请换一张再试');
reader.readAsDataURL(f);
};
const cardBgPick = { accept: 'image/*', entry: 'card-bg-' + type, onFiles: pickInto };
const pickFile = () => {
window.mochiFilePick({ id: 'mochi-card-bg-pick', accept: 'image/*', onFiles: pickInto });
};
const moveWidget = (dir) => {
if (!widgetEl || !widgetEl.parentNode) return;
if (dir === 'up') {
const prev = widgetEl.previousElementSibling;
if (prev) widgetEl.parentNode.insertBefore(widgetEl, prev);
} else if (dir === 'down') {
const next = widgetEl.nextElementSibling;
if (next) widgetEl.parentNode.insertBefore(next, widgetEl);
}
saveDeskLayout();
toast(dir === 'up' ? '已上移' : '已下移');
};
const openCardMenuNext = (t, v, fn, opts) => {
setTimeout(() => { if (window.openModal) window.openModal(t, v, fn, opts); }, 0);
};
const pills = [];
pills.push({ label: img ? '更换图片' : '上传图片', value: '1', pick: cardBgPick });
if (img) pills.push({ label: '清除图片', value: '2' });
if (img) pills.push({ label: '遮罩浓度', value: 'mask' });
if (img) pills.push({ label: maskPctOf(type) === 0 ? '原图直出 ✓' : '原图直出', value: 'origin' });
pills.push({ label: '组件透明度', value: 'opacity' });
pills.push({ label: '组件颜色', value: 'wcolor' }); // #1516 独立背景颜色（与背景图片分两层：颜色垫底、图片在上）
if (WIDGET_TEXT_PARTS[type]) pills.push({ label: '文字颜色', value: 'text' });
if (widgetEl) {
pills.push({ label: '上移', value: 'up' });
pills.push({ label: '下移', value: 'down' });
pills.push({ label: '移出此页', value: 'out' });
}
if (!img && !widgetEl) { pickFile(); return; }
if (!window.openModal) return;
window.openModal(name + '设置', '', (v) => {
if (v === '1') pickFile();
else if (v === '2') {
store.remove('card-bg-' + type);
applyCardBg(type);
syncCardBgUIs();
toast('已恢复默认');
} else if (v === 'mask') {
const cur = maskPctOf(type);
openCardMenuNext('遮罩浓度', '', (sv) => {
if (sv === '__reset__') { store.set('card-bg-mask-' + type, '50'); applyCardBg(type); syncCardBgUIs(); toast('已恢复默认 50%'); return; }
const pct = parseInt(sv, 10);
if (isNaN(pct)) return;
store.set('card-bg-mask-' + type, String(pct));
applyCardBg(type);
syncCardBgUIs();
toast(pct === 0 ? '已切换为原图直出' : '遮罩浓度 ' + pct + '%');
}, {
noInput: true,
slider: {
min: 0, max: 85, step: 1, value: cur, label: '拖动调整遮罩浓度（0 为原图直出）', unit: '%',
onChange: (val) => {
const a = val / 100;
const els2 = document.querySelectorAll(cardBgSel(type));
els2.forEach(el => {
if (!el || !img) return;
el.style.backgroundImage = a > 0
? 'linear-gradient(rgba(255,255,255,' + a + '), rgba(255,255,255,' + a + ')), url("' + img + '")'
: 'url("' + img + '")';
});
},
},
pills: [
{ label: '原图直出', value: '0' },
{ label: '恢复默认', value: '__reset__' },
],
});
} else if (v === 'origin') {
store.set('card-bg-mask-' + type, '0');
applyCardBg(type);
syncCardBgUIs();
toast('已切换为原图直出');
} else if (v === 'opacity') {
const opKey = widgetOpKey(type);
const savedOp = store.get(opKey);
const opN = savedOp !== null && savedOp !== undefined && savedOp !== '' ? opacityRawToPct(savedOp) : NaN;
const curOp = !isNaN(opN) ? Math.max(0, Math.min(100, opN)) : 100;
let sliderVal = curOp;
openCardMenuNext('组件透明度（' + name + '）', '', (sv) => {
if (sv === '__all__') {
const pct = Math.max(0, Math.min(100, sliderVal));
const types = {};
document.querySelectorAll('[data-card-bg]').forEach(el => { const t = el.getAttribute('data-card-bg'); if (t && !types[t]) { types[t] = 1; store.set(widgetOpKey(t), String(pct)); applyWidgetOpacityOf(t, pct); } });
toast('已应用到全部小组件 ' + pct + '%');
return;
}
if (sv === '__reset__') { store.remove(opKey); applyWidgetOpacityOf(type, 100); toast(name + '已恢复，跟随全局透明度'); return; }
const pct = parseInt(sv, 10);
if (isNaN(pct)) return;
store.set(opKey, String(pct));
applyWidgetOpacityOf(type, pct);
toast(name + '透明度 ' + pct + '%');
}, {
noInput: true,
slider: {
min: 0, max: 100, step: 1, value: curOp, label: '拖动调整本组件透明度（只对' + name + '生效）', unit: '%',
onChange: (val) => { sliderVal = val; applyWidgetOpacityOf(type, val); },
},
pills: [
{ label: '应用到全部小组件', value: '__all__' },
{ label: '恢复默认（跟随全局）', value: '__reset__' },
],
});
} else if (v === 'wcolor') {
const bgKey = widgetBgKey(type);
const curBg = store.get(bgKey) || store.get('widget-bg-color') || '#ffffff';
const bgApply = (target, color) => {
if (target === 'all') {
const seen2 = {};
document.querySelectorAll('[data-card-bg]').forEach(el => { const t = el.getAttribute('data-card-bg'); if (t && !seen2[t]) { seen2[t] = 1; store.set(widgetBgKey(t), color); applyWidgetBgOf(t, color); } });
toast('全部小组件颜色已统一');
} else {
store.set(bgKey, color);
applyWidgetBgOf(type, color);
toast(name + '颜色已设置');
}
};
openCardMenuNext('组件颜色（' + name + '）', '', (sv) => {
if (sv === 'one' || sv === 'all') {
window.openModal(sv === 'all' ? '全部小组件颜色' : name + '颜色', '', (cv) => {
const color = (typeof cv === 'number' && WIDGET_BG_SWATCHES[cv]) ? WIDGET_BG_SWATCHES[cv].color : cv;
if (!color) return;
bgApply(sv, color);
}, {
colorPicker: true,
noInput: true,
color: curBg,
swatches: WIDGET_BG_SWATCHES,
});
return;
}
if (sv === '__reset__') { store.remove(bgKey); applyWidgetBgOf(type, ''); toast(name + '已恢复，跟随全局小组件颜色'); }
}, {
noInput: true,
staticText: '改这一个还是全部小组件？选范围再选颜色，选完即生效',
pills: [
{ label: '只改「' + name + '」', value: 'one' },
{ label: '应用到全部小组件', value: 'all' },
{ label: '恢复默认（跟随全局）', value: '__reset__' },
],
});
} else if (v === 'text') {
const parts = WIDGET_TEXT_PARTS[type] || [];
if (!parts.length) return;
openCardMenuNext('文字颜色', '', (sv) => {
const part = parts.find(p => p.key === sv);
if (!part) return;
const storeKey = widgetTextKey(type, part.key);
const current = store.get(storeKey) || '#111111';
window.openModal(part.label + '颜色', '', (cv) => {
const color = (typeof cv === 'number' && textColorSwatches[cv]) ? textColorSwatches[cv].color : cv;
if (!color) return;
if (color === '__reset__') {
store.remove(storeKey);
applyWidgetText(type, part, '');
toast(part.label + '已恢复默认颜色');
return;
}
store.set(storeKey, color);
applyWidgetText(type, part, color);
toast(part.label + '颜色已设置');
}, {
colorPicker: true,
noInput: true,
color: current,
swatches: textColorSwatches,
pills: [{ label: '恢复默认', value: '__reset__' }],
});
}, {
noInput: true,
staticText: '选择要改颜色的文字部位，再选择颜色',
pills: parts.map(p => ({ label: p.label + (store.get(widgetTextKey(type, p.key)) ? ' · 已设色' : ''), value: p.key })),
});
} else if (v === 'up') moveWidget('up');
else if (v === 'down') moveWidget('down');
else if (v === 'out') {
const fromSlide = widgetEl.closest('.page-slide');
if (widgetEl.getAttribute('data-desk-widget') === 'desk-period') {
try { store.set('desk-period-removed', '1'); } catch (e) {}
}
ensureWidgetPool().appendChild(widgetEl);
saveDeskLayout();
syncPageHint(fromSlide);
toast('已移出此页（可在其他页「添加卡片」找回）');
}
}, {
noInput: true,
pills: pills,
});
};
const syncCardBgUIs = () => {
CARD_BG_TYPES.forEach(c => {
const val = document.getElementById('card-bg-val-' + c.type);
if (!val) return;
const img = store.get('card-bg-' + c.type);
const pct = maskPctOf(c.type);
const maskTxt = pct === 0 ? '原图' : '遮罩' + pct + '%';
val.textContent = img ? '已设置 · ' + maskTxt : '';
});
};
CARD_BG_TYPES.forEach(c => {
const row = document.getElementById('row-card-bg-' + c.type);
if (!row) return;
syncCardBgUIs();
row.addEventListener('click', () => openCardBgMenu(c.type, c.name));
});
const phonePageEl = document.getElementById('page-phone');
if (phonePageEl) {
phonePageEl.addEventListener('click', (e) => {
if (!phonePageEl.classList.contains('decor-on')) return;
if (e.target.closest('.desk-lib') || e.target.closest('.decor-bar') || e.target.closest('.desk-page-add')) return;
if (e.target.closest('.deco-avatar')) return;
const card = e.target.closest('[data-card-bg]');
if (!card) return;
e.preventDefault();
e.stopPropagation();
const type = card.getAttribute('data-card-bg');
const def = CARD_BG_TYPES.find(c => c.type === type);
openCardBgMenu(type, def ? def.name : type, card);
}, true);
}
const pagesBox = document.getElementById('desktop-pages');
const TEMPLATE_DESK_ARR = (() => {
const arr = [];
try {
pagesBox.querySelectorAll('.page-slide').forEach((s, pi) => {
Array.prototype.forEach.call(s.children, (n) => {
if (n.hasAttribute && n.hasAttribute('data-desk-widget')) arr.push({ wid: n.getAttribute('data-desk-widget'), page: pi });
});
});
document.querySelectorAll('#desk-widget-pool [data-desk-widget]').forEach((n) => {
arr.push({ wid: n.getAttribute('data-desk-widget'), pool: true });
});
} catch (e) {}
return arr;
})();
const restoreTemplateDesk = () => {
if (!pagesBox) return;
const slides = pagesBox.querySelectorAll('.page-slide');
const pool = ensureWidgetPool();
const byPage = {};
TEMPLATE_DESK_ARR.forEach((it) => {
if (it.pool) return;
(byPage[it.page] = byPage[it.page] || []).push(it.wid);
});
Object.keys(byPage).forEach((pi) => {
const slide = slides[pi];
if (!slide) return;
const nodes = byPage[pi].map(wid => document.querySelector('[data-desk-widget="' + wid + '"]')).filter(Boolean);
if (!nodes.length) return;
const orderOk = nodes.every((n, i) => {
if (n.parentNode !== slide) return false;
const idx = Array.prototype.indexOf.call(slide.children, n);
return i === 0 || idx > Array.prototype.indexOf.call(slide.children, nodes[i - 1]);
});
if (orderOk) return;
const addBtn = slide.querySelector('.desk-page-add');
nodes.forEach((n) => {
if (addBtn) slide.insertBefore(n, addBtn); else slide.appendChild(n);
});
});
TEMPLATE_DESK_ARR.forEach((it) => {
if (!it.pool) return;
const node = document.querySelector('[data-desk-widget="' + it.wid + '"]');
if (node && node.parentNode !== pool) pool.appendChild(node);
});
};
const pagesVal = document.getElementById('desk-pages-val');
const delPageRow = document.getElementById('row-desk-del-page');
const pageBgsBox = document.getElementById('desk-page-bgs');
const DESK_PAGE_MAX = 5;
const DESK_PAGE_MIN = 2;
const deskPageCount = () => {
const v = parseInt(store.get('desk-page-count'), 10);
return isNaN(v) || v < DESK_PAGE_MIN ? DESK_PAGE_MIN : Math.min(v, DESK_PAGE_MAX);
};
const applyPageBgs = () => {
if (!pagesBox) return;
const slides = pagesBox.querySelectorAll('.page-slide');
const n = Math.min(slides.length, deskPageCount());
for (let i = 0; i < n; i++) {
const s = slides[i];
if (!s) continue;
const bg = sanitizeBg('page-bg-' + i, BG_SAFE_LIMIT);
if (bg && typeof bg === 'string' && bg.length > 2) {
const want = 'url("' + bg + '")';
if (s.style.backgroundImage === want) continue;
s.style.backgroundImage = want;
s.style.backgroundSize = 'cover';
s.style.backgroundPosition = 'center';
} else {
if (hydrateDeskBgOnce('page-bg-' + i, s, applyPageBgs)) continue;
if (!s.style.backgroundImage) continue;
s.style.backgroundImage = '';
s.style.backgroundSize = '';
s.style.backgroundPosition = '';
}
}
var anyPageBg = false;
for (var j = 0; j < slides.length; j++) { if (slides[j] && slides[j].style.backgroundImage) { anyPageBg = true; break; } }
if (pagesBox.classList.contains('has-page-bg') !== anyPageBg) pagesBox.classList.toggle('has-page-bg', anyPageBg);
};
const resumeDeskBgJob = () => {
try { applyAllCardBgs(); } catch (e) {}
try { applyPageBgs(); } catch (e) {}
};
const resumeDeskBgWatch = () => { try { whenDeskVisible(resumeDeskBgJob); } catch (e) {} };
try {
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') resumeDeskBgWatch(); });
document.addEventListener('mochi-fg-resume', resumeDeskBgWatch);
} catch (e) {}
const deskLayout = () => {
let a = null;
try {
const v = store.get('desk-layout');
if (v) { const p = JSON.parse(v); if (Array.isArray(p)) a = p; }
} catch (e) {}
if (!a) return null;
const seen = {};
const ok = a.length >= DESK_PAGE_MIN && a.length <= DESK_PAGE_MAX &&
a.some(function (page) { return Array.isArray(page) && page.length > 0; }) &&
a.every(function (page) { return Array.isArray(page) && page.every(function (w) { return typeof w === 'string'; }); }) &&
a.every(function (page) { return (page || []).every(function (w) { if (seen[w]) return false; seen[w] = 1; return true; }); });
if (!ok) {
try { console.info('[mochi] desk-layout 校验失败（损坏/空壳），忽略并清除'); } catch (e) {}
try { store.remove('desk-layout'); } catch (e) {}
return null;
}
return a;
};
const DESK_SEL_ALL = '[data-desk-widget],[data-desk-text],[data-desk-image],[data-desk-countdown]';
const deskNodeById = (wid) => {
if (!wid) return null;
return document.querySelector('[data-desk-widget="' + wid + '"],[data-desk-text="' + wid + '"],[data-desk-image="' + wid + '"],[data-desk-countdown="' + wid + '"]');
};
const deskWidOf = (n) => {
if (!n) return null;
return n.getAttribute('data-desk-widget') || n.getAttribute('data-desk-text') ||
n.getAttribute('data-desk-image') || n.getAttribute('data-desk-countdown');
};
const insertDeskNodeByLayout = (slide, node, id, pageArr) => {
const addBtn = slide.querySelector('.desk-page-add');
let ref = null;
if (pageArr) {
const pos = pageArr.indexOf(id);
if (pos >= 0) {
for (let i = pos + 1; i < pageArr.length; i++) {
const rn = deskNodeById(pageArr[i]);
if (rn && rn.parentNode === slide) { ref = rn; break; }
}
if (ref) { slide.insertBefore(node, ref); return; }
for (let i = pos - 1; i >= 0; i--) {
const rn = deskNodeById(pageArr[i]);
if (rn && rn.parentNode === slide) { ref = rn; break; }
}
if (ref) { slide.insertBefore(node, ref.nextSibling); return; }
}
}
if (addBtn) slide.insertBefore(node, addBtn);
else slide.appendChild(node);
};
const syncDeskLayout = (addArr, removeArr) => {
const lay = deskLayout();
if (!lay) return;
let changed = false;
(removeArr || []).forEach(id => {
lay.forEach(page => {
const i = page.indexOf(id);
if (i >= 0) { page.splice(i, 1); changed = true; }
});
});
(addArr || []).forEach(it => {
const page = lay[it.page];
if (page && page.indexOf(it.id) < 0) { page.push(it.id); changed = true; }
});
if (changed) { try { store.set('desk-layout', JSON.stringify(lay)); } catch (e) {} }
};
const buildDeskPages = () => {
if (!pagesBox) return;
const target = deskPageCount();
const slides = Array.prototype.slice.call(pagesBox.querySelectorAll('.page-slide'));
while (slides.length > target) {
const delIdx = slides.length - 1;
const s = slides.pop();
if (s && s.parentNode) {
const pgG = s.querySelector('.app-grid[data-desk-widget^="pg"]');
if (pgG && pgG.dataset.app) {
const homeGrids = {};
Array.prototype.slice.call(pagesBox.querySelectorAll('.page-slide')).forEach(ps => {
const hg = ps.querySelector('.app-grid');
if (hg && hg.dataset.app && hg !== pgG) homeGrids[hg.dataset.app] = hg;
});
Array.prototype.slice.call(pgG.querySelectorAll('.app')).forEach(a => {
const key = a.dataset.app;
if (!key) return;
let dest = homeGrids[ICON_HOME_GRID[key]] || document.querySelector('.app-grid[data-desk-widget="apps"]');
if (dest && dest !== pgG) {
dest.appendChild(a);
const dOrder = Array.prototype.slice.call(dest.querySelectorAll('.app')).map(x => x.dataset.app);
try { store.set('app-icon-order-' + dest.dataset.app, JSON.stringify(dOrder)); } catch (e) {}
}
});
try { store.remove('app-icon-order-' + pgG.dataset.app); } catch (e) {}
}
const pool = ensureWidgetPool();
const widgetNodes = Array.prototype.slice.call(s.querySelectorAll('[data-desk-widget]'));
widgetNodes.forEach(node => {
let parent = node.parentElement, nested = false;
while (parent && parent !== s) {
if (parent.hasAttribute && parent.hasAttribute('data-desk-widget')) { nested = true; break; }
parent = parent.parentElement;
}
if (!nested) pool.appendChild(node);
});
removeDeskImagesOnPage(delIdx);
removeDeskTextsOnPage(delIdx);
removeDeskCountdownsOnPage(delIdx);
s.parentNode.removeChild(s);
try { if (deskLayout() && !deskSwitchBuild) saveDeskLayout(); } catch (e) {}
}
}
for (let i = slides.length; i < target; i++) {
const s = document.createElement('div');
s.className = 'page-slide desk-page';
s.dataset.desk = String(i);
const pgGrid = document.createElement('div');
pgGrid.className = 'app-grid';
pgGrid.dataset.app = 'pg' + i;
pgGrid.setAttribute('data-desk-widget', 'pg' + i);
const hint = document.createElement('div');
hint.className = 'desk-page-hint';
hint.textContent = '空白主页 · 可上传整页背景图';
const addBtn = document.createElement('div');
addBtn.className = 'desk-page-add';
addBtn.textContent = '+ 添加卡片';
addBtn.addEventListener('click', (e) => {
e.stopPropagation();
const curIdx = Array.prototype.indexOf.call(pagesBox.querySelectorAll('.page-slide'), s);
openDeskLib(s, curIdx);
});
s.appendChild(pgGrid);
s.appendChild(hint);
s.appendChild(addBtn);
pagesBox.appendChild(s);
slides.push(s);
}
whenDeskVisible(applyPageBgs);
if (window.deskRebuild) window.deskRebuild();
syncPagesUI();
setTimeout(function () { if (window.ensureP3) window.ensureP3(); }, 50);
};
const syncPagesUI = () => {
const n = deskPageCount();
if (pagesVal) pagesVal.textContent = '共 ' + n + ' 页';
if (delPageRow) delPageRow.hidden = n <= 1;
if (!pageBgsBox) return;
pageBgsBox.innerHTML = '';
for (let i = 0; i < n; i++) {
const row = document.createElement('div');
row.className = 'set-row' + (i >= 2 ? '' : '');
const ico = document.createElement('div');
ico.className = 'ico';
ico.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 21V9"/></svg>';
const txt = document.createElement('div');
txt.className = 'txt';
txt.textContent = (i === 0 ? '首页' : '第 ' + (i + 1) + ' 页') + '背景图';
const val = document.createElement('div');
val.className = 'val';
val.id = 'page-bg-val-' + i;
const syncRowUI = () => {
const bg = store.get('page-bg-' + i);
val.textContent = bg ? '已设置' : '';
};
syncRowUI();
row.appendChild(ico); row.appendChild(txt); row.appendChild(val);
if (window.mochiFilePickSurface) window.mochiFilePickSurface(row, { id: 'page-bg-tap-' + i, accept: 'image/*', owner: 'mochi-page-bg-pick' });
row.addEventListener('click', () => {
const bg = store.get('page-bg-' + i);
const pickPageBg = () => {
window.mochiFilePick({
id: 'mochi-page-bg-pick', accept: 'image/*',
onFiles: (files) => {
const f = files && files[0];
if (!f) { toast('没有取到图片，请再选一次'); return; }
const reader = new FileReader();
reader.onload = () => {
compressImageFit(reader.result, phoneBgMaxSide(), 4.5 * 1024 * 1024).then(data => {
if (!data) { toast('图片过大或格式不支持，请换一张小图'); return; }
store.set('page-bg-' + i, data);
buildDeskPages();
syncRowUI();
toast((i === 0 ? '首页' : '第 ' + (i + 1) + ' 页') + '背景已设置');
});
};
reader.onerror = () => toast('图片读取失败，请换一张再试');
reader.readAsDataURL(f);
}
});
};
if (bg && window.openModal) {
window.openModal((i === 0 ? '首页' : '第 ' + (i + 1) + ' 页') + '背景图', '', (v) => {
if (v === '1') pickPageBg();
else if (v === '2') {
store.remove('page-bg-' + i);
buildDeskPages();
syncRowUI();
toast('已恢复默认');
}
}, { noInput: true, pills: [{ label: '更换图片', value: '1' }, { label: '清除图片', value: '2' }] });
} else {
pickPageBg();
}
});
pageBgsBox.appendChild(row);
}
};
const addPageRow = document.getElementById('row-desk-add-page');
if (addPageRow) {
addPageRow.addEventListener('click', () => {
const n = deskPageCount();
if (n >= DESK_PAGE_MAX) { toast('最多 ' + DESK_PAGE_MAX + ' 页'); return; }
store.set('desk-page-count', String(n + 1));
buildDeskPages();
toast('已新增第 ' + (n + 1) + ' 页');
});
}
if (delPageRow) {
delPageRow.addEventListener('click', () => {
const n = deskPageCount();
if (n <= DESK_PAGE_MIN) { toast('核心页不可删除'); return; }
if (window.openModal) {
window.openModal('删除最后一页？', '', (v) => {
if (v === 'ok') {
store.remove('page-bg-' + (n - 1));
store.set('desk-page-count', String(n - 1));
buildDeskPages();
toast('已删除');
}
}, { noInput: true, staticText: '第 ' + n + ' 页上的卡片会移回隐藏池，可随时在其他页「添加卡片」找回' });
} else {
store.remove('page-bg-' + (n - 1));
store.set('desk-page-count', String(n - 1));
buildDeskPages();
}
});
}
const resetDeskRow = document.getElementById('row-desk-reset');
if (resetDeskRow) {
resetDeskRow.addEventListener('click', () => {
const ctl = window.openModal('恢复默认桌面', '将恢复桌面卡片布局与页数，桌面恢复为默认三页（每页已设置的背景图与图标不受影响）。确定继续？', (v) => {
if (v !== '1') return;
let dels = [];
try {
store.remove('desk-layout');
store.set('desk-page-count', '3');
document.querySelectorAll('.app-grid').forEach(function (g) {
if (g.dataset.app) store.remove('app-icon-order-' + g.dataset.app);
});
store.remove('hidden-icons');
if (window.idbDelete) {
const P = (window.activePrefix ? window.activePrefix() : 'xy-home-v2:default');
dels.push(window.idbDelete(P + ':desk-layout'));
dels.push(window.idbDelete(P + ':hidden-icons'));
document.querySelectorAll('.app-grid').forEach(function (g) {
if (g.dataset.app) dels.push(window.idbDelete(P + ':app-icon-order-' + g.dataset.app));
});
}
} catch (e) {}
toast('已恢复默认桌面');
Promise.all(dels.map(function (p) {
return Promise.race([p, new Promise(function (r) { setTimeout(r, 3000); })]);
})).then(function () {
try { location.reload(); } catch (e) {}
});
}, { noInput: true, pillSubmit: true, pills: [{ label: '确定恢复默认', value: '1' }] });
if (ctl && ctl.pills) ctl.pills([{ label: '确定恢复默认', value: '1' }], '1');
});
}
let deskSwitchBuild = false;
buildDeskPages();
window.__deskIconDebug = { restoreAppIconOrder: restoreAppIconOrder, buildDeskPages: buildDeskPages };
document.addEventListener('contact-switched', () => { deskSwitchBuild = true; try { buildDeskPages(); } finally { deskSwitchBuild = false; } });
const rebuildDeskWhenReady = () => {
try { buildDeskPages(); } catch (e) {}
try { if (window.applyDeskLayout) window.applyDeskLayout(); } catch (e) {}
};
if (window.__mochiDataReady) rebuildDeskWhenReady();
else {
try {
document.addEventListener('mochi-restore-done', function h() {
document.removeEventListener('mochi-restore-done', h);
rebuildDeskWhenReady();
});
} catch (e) { rebuildDeskWhenReady(); }
}
renderDeskImages();
setupDeskImageClick();
setupDeskImageViewerClose();
document.addEventListener('contact-switched', renderDeskImages);
renderDeskTexts();
setupDeskTextClick();
renderDeskCountdowns();
setupDeskCountdownClick();
document.addEventListener('contact-switched', renderDeskTexts);
document.addEventListener('contact-switched', renderDeskCountdowns);
const WIDGET_IDS = ['deco', 'quote-row', 'checkin', 'apps', 'music', 'p2apps', 'memo-row', 'week', 'weekend', 'desk-clock', 'desk-calendar', 'desk-timer', 'desk-anniv', 'desk-period',
'app-chat', 'app-group-chat', 'app-home', 'app-mail', 'app-feed', 'app-calendar', 'app-memory', 'app-divination', 'app-note', 'app-music', 'app-stats', 'app-interact', 'app-checkin', 'p3apps', 'app-period', 'app-accounting', 'app-garden',     'app-tongpin', 'app-shenshou', 'app-water', 'app-eat', 'app-pomo', 'app-cjian', 'app-memo-arc', 'app-my-arc', 'app-room', 'app-piggy', 'app-memo'];
const WIDGET_NAMES = {
deco: '纪念日卡', 'quote-row': '今日情话 / 已摸鱼', checkin: '打卡横幅', apps: '功能图标(整组)',
music: '音乐播放器', p2apps: '第二页功能图标(整组)', 'memo-row': '今日备忘 / 心情', week: '本周日常', weekend: '摸鱼倒计时（周末）',
'desk-clock': '时钟', 'desk-calendar': '月历', 'desk-timer': '计时器', 'desk-anniv': '纪念日倒计时', 'desk-period': '经期倒计时',
'app-chat': '聊天图标', 'app-group-chat': '群聊图标', 'app-home': '主页图标', 'app-mail': '信箱图标', 'app-feed': '朋友圈图标',
'app-calendar': '日历图标', 'app-memory': '纪念图标', 'app-divination': '占卜图标', 'app-note': '收藏图标',
'app-music': '音乐图标', 'app-stats': '聊天统计图标', 'app-interact': '提问记录图标', 'app-checkin': '寻踪图标',
'p3apps': '第三页功能图标(整组)', 'app-period': '经期记录图标', 'app-accounting': '记账图标', 'app-garden': '花园图标',     'app-tongpin': '同频图标', 'app-shenshou': '伸手图标', 'app-water': '喝水图标', 'app-eat': '吃什么图标', 'app-pomo': '番茄钟图标',
'app-cjian': '此间图标', 'app-memo-arc': '梦角档案图标', 'app-my-arc': '我的档案图标', 'app-room': '房间图标', 'app-piggy': '存钱罐图标', 'app-memo': '备忘录图标',
};
const PREV_BOX = 'display:flex;align-items:center;justify-content:center;width:78px;height:58px;border-radius:10px;background:linear-gradient(135deg,#fff,#f6f6f6);border:1px solid rgba(0,0,0,.07);box-shadow:0 1px 3px rgba(0,0,0,.06);flex-shrink:0;overflow:hidden;padding:4px;box-sizing:border-box';
const _av = '<span style="width:15px;height:15px;border-radius:50%;background:#f2f2f2;display:flex;align-items:center;justify-content:center"><svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#bbb" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.5-6 8-6s8 2 8 6"/></svg></span>';
const _card = (top) => '<span style="width:26px;height:34px;border-radius:6px;background:#fff;border:1px solid rgba(0,0,0,.07);display:flex;flex-direction:column;padding:4px 3px;gap:2px;box-sizing:border-box"><span style="font-size:6px;color:#bbb;font-weight:600">' + top + '</span><span style="height:3px;border-radius:2px;background:#e0e0e0;width:70%"></span><span style="height:3px;border-radius:2px;background:#eee;width:55%"></span></span>';
const _ico = (svg) => '<span style="display:flex;align-items:center;justify-content:center">' + svg + '</span>';
const _appIcoPrev = (label) => '<span style="display:flex;flex-direction:column;align-items:center;gap:3px"><span style="width:26px;height:26px;border-radius:8px;background:#f4f4f4;display:flex;align-items:center;justify-content:center"><span style="width:14px;height:14px;border-radius:4px;background:#ddd"></span></span><span style="font-size:6px;color:#999">' + label + '</span></span>';
const _appIcos = [
'<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>',
'<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 11.5L12 4l8.5 7.5"/><path d="M5.5 10v10h13V10"/></svg>',
'<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13.5" rx="2.5"/><path d="M3.5 7.5L12 13l8.5-5.5"/></svg>',
'<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="1.8"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></svg>',
'<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.5h17M8 3v3.5M16 3v3.5"/></svg>',
'<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5S4.5 15.2 4.5 9.9A4.9 4.9 0 0112 7.1a4.9 4.9 0 017.5 2.8c0 5.3-7.5 10.6-7.5 10.6z"/></svg>',
'<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M12 8.5l1.15 2.4 2.4 1.15-2.4 1.15L12 15.6l-1.15-2.4-2.4-1.15 2.4-1.15z"/></svg>',
'<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 3.5h11a1 1 0 011 1v16l-6.5-4-6.5 4v-16a1 1 0 011-1z"/></svg>',
'<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
];
const WIDGET_PREV_HTML = {
deco: '<span style="display:flex;gap:3px;align-items:center">' + _av + '<svg width="10" height="10" viewBox="0 0 24 24" fill="#ccc"><path d="M12 21s-7-4.5-9-8.5a4.5 4.5 0 019-3 4.5 4.5 0 019 3c-2 4-9 8.5-9 8.5z"/></svg>' + _av + '</span>',
'quote-row': '<span style="display:flex;gap:4px">' + _card('情话') + _card('摸鱼') + '</span>',
checkin: '<span style="display:flex;align-items:center;gap:4px;width:64px;height:22px;padding:0 6px;border-radius:11px;background:#fff;border:1px solid rgba(0,0,0,.07);box-sizing:border-box"><svg width="9" height="9" viewBox="0 0 24 24" fill="#ccc"><path d="M12 21s-7-4.5-9-8.5a4.5 4.5 0 019-3 4.5 4.5 0 019 3c-2 4-9 8.5-9 8.5z"/></svg><span style="flex:1;font-size:6px;color:#999">一起摸鱼</span><span style="font-size:6px;color:#fff;background:#111;padding:1px 5px;border-radius:5px">打卡</span></span>',
apps: '<span style="display:grid;grid-template-columns:repeat(3,14px);gap:4px">' + _appIcos.map(_ico).join('') + '</span>',
music: '<span style="display:flex;gap:5px;align-items:center;width:64px"><span style="width:26px;height:26px;border-radius:7px;background:#f4f4f4;display:flex;align-items:center;justify-content:center;flex-shrink:0"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#666" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg></span><span style="flex:1;display:flex;flex-direction:column;gap:3px"><span style="height:3px;border-radius:2px;background:#ccc;width:90%"></span><span style="height:3px;border-radius:2px;background:#eee;width:60%"></span><span style="height:2px;border-radius:1px;background:#111;width:40%"></span></span></span>',
p2apps: '<span style="display:grid;grid-template-columns:repeat(2,16px);gap:4px">' + _appIcos.slice(0, 4).map(_ico).join('') + '</span>',
'memo-row': '<span style="display:flex;gap:4px">' + _card('备忘') + _card('心情') + '</span>',
week: '<span style="display:flex;gap:3px;align-items:center">' + ['日','一','二','三','四','五','六'].map((d, i) => '<span style="width:7px;height:7px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:5px;' + (i === 3 ? 'background:#111;color:#fff;font-weight:700' : 'background:#f0f0f0;color:#bbb') + '">' + d + '</span>').join('') + '</span>',
weekend: '<span style="display:flex;flex-direction:column;align-items:center;justify-content:center;width:56px;height:38px;border-radius:8px;background:#fff;border:1px solid rgba(0,0,0,.07);gap:1px"><span style="font-size:7px;color:#bbb">离周末还有</span><span style="font-size:13px;font-weight:700;color:#333">3 天</span></span>',
'desk-clock': '<span style="display:flex;flex-direction:column;align-items:center;gap:2px"><span style="font-size:18px;font-weight:700;color:#222;letter-spacing:1px;font-variant-numeric:tabular-nums">12:30</span><span style="font-size:7px;color:#aaa">星期一 · 8 月 19 日</span></span>',
'desk-calendar': '<span style="display:grid;grid-template-columns:repeat(7,6px);gap:2px">' + Array.from({ length: 21 }, (_, i) => '<span style="width:6px;height:6px;border-radius:2px;' + (i === 10 ? 'background:#111' : 'background:#eee') + '"></span>').join('') + '</span>',
'desk-timer': '<span style="display:flex;flex-direction:column;align-items:center;gap:3px"><span style="font-size:14px;font-weight:700;color:#222;font-variant-numeric:tabular-nums">00:00.0</span><span style="display:flex;gap:3px"><span style="font-size:5px;color:#666;background:#f0f0f0;padding:1px 4px;border-radius:4px">开始</span><span style="font-size:5px;color:#666;background:#f0f0f0;padding:1px 4px;border-radius:4px">重置</span></span></span>',
'desk-anniv': '<span style="display:flex;flex-direction:column;align-items:center;gap:1px"><span style="font-size:7px;color:#bbb">距下一个纪念日</span><span style="font-size:15px;font-weight:700;color:#333">30 天</span><span style="font-size:6px;color:#999">生日 · 9 月 18 日</span></span>',
'desk-period': '<span style="display:flex;flex-direction:column;align-items:center;gap:1px"><span style="font-size:7px;color:#e85a8f">距下次经期</span><span style="font-size:15px;font-weight:700;color:#e85a8f">5 天</span><span style="font-size:6px;color:#999">周期第 23 天</span></span>',
'app-chat': _appIcoPrev('聊天'), 'app-group-chat': _appIcoPrev('群聊'), 'app-home': _appIcoPrev('主页'), 'app-mail': _appIcoPrev('信箱'), 'app-feed': _appIcoPrev('朋友圈'),
'app-calendar': _appIcoPrev('日历'), 'app-memory': _appIcoPrev('纪念'), 'app-divination': _appIcoPrev('占卜'), 'app-note': _appIcoPrev('收藏'),
'app-music': _appIcoPrev('音乐'), 'app-stats': _appIcoPrev('统计'), 'app-interact': _appIcoPrev('提问'), 'app-checkin': _appIcoPrev('寻踪'),
'app-period': _appIcoPrev('经期'), 'app-accounting': _appIcoPrev('记账'), 'app-garden': _appIcoPrev('花园'),     'app-tongpin': _appIcoPrev('同频'), 'app-shenshou': _appIcoPrev('伸手'), 'app-water': _appIcoPrev('喝水'), 'app-eat': _appIcoPrev('吃什么'), 'app-pomo': _appIcoPrev('番茄钟'), 'p3apps': _appIcoPrev('经期'),
'app-cjian': _appIcoPrev('此间'), 'app-memo-arc': _appIcoPrev('梦角档案'), 'app-my-arc': _appIcoPrev('我的档案'), 'app-room': _appIcoPrev('房间'), 'app-piggy': _appIcoPrev('存钱罐'), 'app-memo': _appIcoPrev('备忘录'),
};
function ensureWidgetPool() {
let pool = document.getElementById('desk-widget-pool');
if (!pool) {
pool = document.createElement('div');
pool.id = 'desk-widget-pool';
pool.style.display = 'none';
document.body.appendChild(pool);
}
return pool;
}
const saveDeskLayout = () => {
const slides = Array.prototype.slice.call(pagesBox.querySelectorAll('.page-slide'));
const lay = slides.map(s => Array.prototype.slice.call(s.querySelectorAll(DESK_SEL_ALL)).map(n => deskWidOf(n)).filter(Boolean));
try {
const seen = {};
const ok = Array.isArray(lay) && lay.length >= DESK_PAGE_MIN && lay.length <= DESK_PAGE_MAX &&
lay.every(function (page) { return Array.isArray(page) && page.every(function (w) { return typeof w === 'string' && !seen[w] && (seen[w] = 1); }); });
if (!ok) { try { store.remove('desk-layout'); } catch (e) {} return lay; }
} catch (e) {}
store.set('desk-layout', JSON.stringify(lay));
return lay;
};
const applyDeskLayout = () => {
const lay = deskLayout();
if (!lay) { restoreTemplateDesk(); return; }
const slides = Array.prototype.slice.call(pagesBox.querySelectorAll('.page-slide'));
const inGrid = (wid) => {
if (wid.indexOf('app-') === 0) {
const n = deskNodeById(wid);
return !!(n && n.closest('.app-grid'));
}
return false;
};
lay.forEach((pageWidgets, pi) => {
const slide = slides[pi];
if (!slide) return;
const wids = pageWidgets || [];
wids.forEach(wid => {
if (inGrid(wid)) return;
const node = deskNodeById(wid);
if (!node || node.parentNode === slide) return;
const addBtn = slide.querySelector('.desk-page-add');
if (addBtn) slide.insertBefore(node, addBtn);
else slide.appendChild(node);
});
const want = wids.filter(wid => {
if (inGrid(wid)) return false;
const n = deskNodeById(wid);
return !!(n && n.parentNode === slide);
});
const cur = Array.prototype.slice.call(slide.querySelectorAll(DESK_SEL_ALL))
.map(n => deskWidOf(n))
.filter(w => want.indexOf(w) >= 0);
if (cur.join('|') !== want.join('|') && want.length) {
const addBtn = slide.querySelector('.desk-page-add');
want.forEach(wid => {
const node = deskNodeById(wid);
if (!node) return;
if (addBtn) slide.insertBefore(node, addBtn);
else slide.appendChild(node);
});
}
syncPageHint(slide);
});
const pool = ensureWidgetPool();
const inAnyPage = {};
lay.forEach(function (page) { (page || []).forEach(function (w) { inAnyPage[w] = 1; }); });
WIDGET_IDS.forEach(wid => {
if (wid === 'apps' || wid === 'p2apps' || wid === 'p3apps') return;
const node = document.querySelector('[data-desk-widget="' + wid + '"]');
if (!node) return;
if (wid.indexOf('app-') === 0 && node.closest('.app-grid')) return;
if (inAnyPage[wid]) return; // 布局里有名（哪怕页已不存在）→ 不进池
const inLay = lay.some(page => (page || []).indexOf(wid) >= 0);
if (!inLay && node.parentNode !== pool) pool.appendChild(node);
});
try { applyGroupChatMode(); } catch (e) {}
if (window.deskRebuild) window.deskRebuild();
try { renderDeskWidgets(); } catch (e) {}
};
applyDeskLayout();
window.applyDeskLayout = function () { try { applyDeskLayout(); } finally { try { applyHiddenIcons(); } catch (e) {} } };
document.addEventListener('contact-switched', applyDeskLayout);
function ensureDeskPeriod() {
const lay = deskLayout();
const node = document.querySelector('[data-desk-widget="desk-period"]');
if (!node) return;
if (!lay) {
const slides = pagesBox.querySelectorAll('.page-slide');
const p3 = slides[2];
if (p3 && node.parentNode !== p3) {
const p3apps = p3.querySelector('[data-desk-widget="p3apps"]');
if (p3apps) p3.insertBefore(node, p3apps);
else p3.appendChild(node);
try { renderDeskWidgets(); } catch (e) {}
}
return;
}
if (lay.some(page => (page || []).indexOf('desk-period') >= 0)) return; // 已含
let dpRemoved = false;
try { dpRemoved = store.get('desk-period-removed') === '1'; } catch (e) {}
if (dpRemoved) return;
if (deskPageCount() >= DESK_PAGE_MAX) return; // 达上限不加页
store.set('desk-page-count', String(deskPageCount() + 1));
buildDeskPages();
const slides = pagesBox.querySelectorAll('.page-slide');
const newSlide = slides[slides.length - 1];
if (!newSlide) return;
const addBtn = newSlide.querySelector('.desk-page-add');
if (addBtn) newSlide.insertBefore(node, addBtn);
else newSlide.appendChild(node);
const newLay = lay.slice();
while (newLay.length < slides.length - 1) newLay.push([]);
newLay.push(['desk-period']);
store.set('desk-layout', JSON.stringify(newLay));
if (window.deskRebuild) window.deskRebuild();
try { renderDeskWidgets(); } catch (e) {}
}
ensureDeskPeriod();
function ensureDeskPeriodP3Order() {
ensureDeskPeriod();
try {
if (deskLayout()) return;
const p3 = pagesBox.querySelectorAll('.page-slide')[2];
if (!p3) return;
const dp = p3.querySelector('[data-desk-widget="desk-period"]');
const mr = p3.querySelector('[data-desk-widget="memo-row"]');
if (dp && mr && Array.prototype.indexOf.call(p3.children, dp) > Array.prototype.indexOf.call(p3.children, mr)) {
p3.insertBefore(dp, mr);
}
} catch (e) {}
}
setTimeout(ensureDeskPeriodP3Order, 200);
setTimeout(ensureDeskPeriodP3Order, 600);
document.addEventListener('contact-switched', ensureDeskPeriod);
function ensureMemoRowP3() {
const node = document.querySelector('[data-desk-widget="memo-row"]');
if (!node || !pagesBox) return;
const slides = Array.prototype.slice.call(pagesBox.querySelectorAll('.page-slide'));
const p3 = slides[2];
if (!p3) return;
const lay = deskLayout();
const placeUnderPeriod = () => {
const dp = p3.querySelector('[data-desk-widget="desk-period"]');
if (dp && dp.parentNode === p3) p3.insertBefore(node, dp.nextSibling);
else {
const grid = p3.querySelector('[data-desk-widget="p3apps"]');
if (grid && grid.parentNode === p3) p3.insertBefore(node, grid);
else p3.appendChild(node);
}
};
if (lay) return;
if (node.closest('.page-slide') !== p3) placeUnderPeriod();
}
ensureMemoRowP3();
setTimeout(ensureMemoRowP3, 150); // 等 buildDeskPages 的 setTimeout(ensureP3) 补齐第三页后兜底一次
document.addEventListener('contact-switched', ensureMemoRowP3);
function ensureP2SecondRowIcons() {
if (store.get('p2icons-p3-mig') === '1') return;
store.set('p2icons-p3-mig', '1');
const p2g = document.querySelector('.app-grid.p2-grid');
const p3g = document.querySelector('.app-grid.p3-grid');
if (!p2g) return;
let moved = false;
['app-tongpin', 'app-shenshou', 'app-garden'].forEach(wid => {
const n = document.querySelector('[data-desk-widget="' + wid + '"]');
if (!n || !p3g || n.parentNode !== p3g) return;
p2g.appendChild(n); moved = true;
});
if (!moved) return;
['app-garden', 'app-cjian', 'app-tongpin', 'app-shenshou'].forEach(wid => {
const n = document.querySelector('[data-desk-widget="' + wid + '"]');
if (n && n.parentNode === p2g) p2g.appendChild(n);
});
}
function ensureP2AppsBelowWeekend() {
const node = document.querySelector('[data-desk-widget="p2apps"]');
const we = document.querySelector('[data-desk-widget="weekend"]');
ensureP2SecondRowIcons();
if (!node || !we) return;
const domBefore = (() => {
const s1 = node.closest('.page-slide');
return !!(s1 && s1 === we.closest('.page-slide') &&
Array.prototype.indexOf.call(s1.children, node) < Array.prototype.indexOf.call(s1.children, we));
})();
const lay = deskLayout();
if (!lay) {
if (domBefore) node.parentNode.insertBefore(node, we.nextSibling);
return;
}
const pi = lay.findIndex(page => (page || []).indexOf('weekend') >= 0);
const pj = lay.findIndex(page => (page || []).indexOf('p2apps') >= 0);
if (pi < 0 || pj !== pi) return; // weekend 不在任何页(已移除)或两组不在同一页：尊重现状
const pw = lay[pi] || [];
const p2migDone = store.get('p2apps-order-mig') === '1';
if (!p2migDone) store.set('p2apps-order-mig', '1');
const wi = pw.indexOf('weekend'), ni = pw.indexOf('p2apps');
if (ni < 0 || wi < 0 || ni > wi) {
if (domBefore) node.parentNode.insertBefore(node, we.nextSibling);
return;
}
if (p2migDone) return;
lay[pi] = pw.filter(w => w !== 'p2apps');
lay[pi].splice((lay[pi].indexOf('weekend')) + 1, 0, 'p2apps');
store.set('desk-layout', JSON.stringify(lay));
if (domBefore || node.closest('.page-slide') !== we.closest('.page-slide')) {
we.parentNode.insertBefore(node, we.nextSibling);
}
try { window.applyDeskLayout(); } catch (e) {} // 重跑一次布局应用刷新各页提示与顺序
}
ensureP2AppsBelowWeekend();
setTimeout(ensureP2AppsBelowWeekend, 150); // 等 buildDeskPages/ensureP3 收尾后兜底一次
window.ensureP2AppsBelowWeekend = ensureP2AppsBelowWeekend;
window.ensureP2SecondRowIcons = ensureP2SecondRowIcons;
document.addEventListener('contact-switched', () => { try { ensureP2AppsBelowWeekend(); } catch (e) {} });
document.addEventListener('contact-switched', () => { applyDeskFontPct(getDeskFontPct()); applyDeskCardPct(getDeskCardPct()); });
document.addEventListener('contact-switched', () => { const sp = getBgPresetName(); if (sp) { const p = BG_PRESETS.find(b => b.name === sp); if (p) applyPhoneBgPreset(p.css); else clearPhoneBg(); } syncBgPresetUI(); });
const reapplyDeskAfterRestore = () => {
try {
ensureMemoRowP3();
ensureP2AppsBelowWeekend();
} catch (e) {}
try { window.applyDeskLayout(); } catch (e) {}
try { if (window.ensureP2SecondRowIcons) window.ensureP2SecondRowIcons(); } catch (e) {}
};
let _reapplyScheduled = false;
document.addEventListener('mochi-restore-done', () => {
if (_reapplyScheduled) return;
_reapplyScheduled = true;
[0, 120, 400].forEach(del => setTimeout(reapplyDeskAfterRestore, del));
setTimeout(() => { _reapplyScheduled = false; }, 2000);
});
function applyGroupChatMode() {
try {
let en = false;
try { const v = window.xyStore ? window.xyStore('xy-home-v2').get('group-chat-enabled') : null; if (v !== null && v !== undefined) en = v === '1'; else en = store.get('group-chat-enabled') === '1'; } catch (e) {}
let divPin = false;
try { divPin = store.get('divination-desk-pin') === '1'; } catch (e) {}
let gcPin = false;
try { gcPin = store.get('group-chat-desk-pin') === '1'; } catch (e) {}
const mainGrid = document.querySelector('.app-grid[data-app="main"]');
const pool = ensureWidgetPool();
const chatBtn = document.querySelector('.app[data-app="chat"]');
const gcBtn = document.querySelector('.app[data-app="group-chat"]');
const divBtn = document.querySelector('.app[data-app="divination"]');
const memBtn = document.querySelector('.app[data-app="memory"]');
if (en) {
if (gcBtn) {
if (!gcPin) {
if (mainGrid && chatBtn && gcBtn.parentNode !== mainGrid) {
mainGrid.insertBefore(gcBtn, chatBtn.nextSibling);
} else if (mainGrid && chatBtn && gcBtn.previousElementSibling !== chatBtn) {
mainGrid.insertBefore(gcBtn, chatBtn.nextSibling);
}
}
gcBtn.hidden = false;
}
if (divBtn && divBtn.parentNode !== pool && !divPin) {
pool.appendChild(divBtn);
}
} else {
if (divPin) { try { store.set('divination-desk-pin', '0'); } catch (e) {} }
if (gcPin) { try { store.set('group-chat-desk-pin', '0'); } catch (e) {} }
if (gcBtn && gcBtn.parentNode !== pool) {
pool.appendChild(gcBtn);
}
if (divBtn && divBtn.parentNode === pool && mainGrid) {
if (memBtn) mainGrid.insertBefore(divBtn, memBtn.nextSibling);
else mainGrid.appendChild(divBtn);
}
}
} catch (e) {}
}
applyGroupChatMode();
document.addEventListener('contact-switched', applyGroupChatMode);
document.addEventListener('group-chat-mode-changed', applyGroupChatMode);
document.addEventListener('decor-exited', applyGroupChatMode);
if (window.__mochiDataReady) applyGroupChatMode();
else document.addEventListener('mochi-restore-done', applyGroupChatMode);
(function () {
const row = document.getElementById('row-open-divination');
if (!row) return;
const sub = document.getElementById('open-divination-sub');
const SUB_ON = '群聊模式开启中：桌面占卜图标已收起，点这里直接打开（与点桌面图标等效，历史记录照常）';
const SUB_OFF = '塔罗 78 张 / 雷诺曼 40 张，三种牌阵；与点桌面【占卜】图标等效';
function openDivinePage() {
const icon = document.querySelector('.app[data-app="divination"]');
if (icon) { try { icon.click(); return; } catch (e) {} }
document.querySelectorAll('.page').forEach(p => { p.hidden = true; });
const dp = document.getElementById('page-divine');
if (dp) dp.hidden = false;
}
function groupChatOn() {
try {
const v = window.xyStore ? window.xyStore('xy-home-v2').get('group-chat-enabled') : null;
if (v !== null && v !== undefined) return v === '1';
} catch (e) {}
try { return store.get('group-chat-enabled') === '1'; } catch (e) { return false; }
}
function deskIconHidden() {
if (!groupChatOn()) return false;
try { return store.get('divination-desk-pin') !== '1'; } catch (e) { return true; }
}
function syncSub() { if (sub) sub.textContent = deskIconHidden() ? SUB_ON : SUB_OFF; }
row.addEventListener('click', openDivinePage);
syncSub();
document.addEventListener('group-chat-mode-changed', syncSub);
document.addEventListener('contact-switched', syncSub);
document.addEventListener('decor-exited', syncSub);
if (window.__mochiDataReady) syncSub();
else document.addEventListener('mochi-restore-done', syncSub);
})();
function openDeskLib(pageSlide, pageIdx) {
const lib = document.createElement('div');
lib.className = 'desk-lib';
lib.addEventListener('click', (e) => { if (e.target === lib) lib.remove(); });
const box = document.createElement('div');
box.className = 'desk-lib-box';
const title = document.createElement('div');
title.className = 'desk-lib-title';
title.textContent = '添加卡片到' + (pageIdx + 1 <= 2 ? (pageIdx === 0 ? '首页' : '第 ' + (pageIdx + 1) + ' 页') : '第 ' + (pageIdx + 1) + ' 页');
const sub = document.createElement('div');
sub.className = 'desk-lib-sub';
sub.textContent = '组件全局唯一：选择后会从原位置移动过来';
box.appendChild(title); box.appendChild(sub);
const tabWrap = document.createElement('div');
tabWrap.className = 'desk-lib-tabs';
const groups = [ { key: 'widget', label: '小组件' }, { key: 'icon', label: '图标' } ];
const panels = {};
groups.forEach((g, gi) => {
const tab = document.createElement('button');
tab.type = 'button';
tab.className = 'desk-lib-tab' + (gi === 0 ? ' on' : '');
tab.textContent = g.label;
tab.addEventListener('click', () => {
tabWrap.querySelectorAll('.desk-lib-tab').forEach(t => t.classList.remove('on'));
tab.classList.add('on');
groups.forEach(x => { const p = panels[x.key]; if (p) p.style.display = (x.key === g.key) ? '' : 'none'; });
});
tabWrap.appendChild(tab);
});
box.appendChild(tabWrap);
let iconSearch = null, iconGrid = null;
groups.forEach(g => {
const p = document.createElement('div');
p.className = 'desk-lib-panel';
p.style.display = (g.key === 'widget') ? '' : 'none';
if (g.key === 'icon') {
const search = document.createElement('input');
search.type = 'text';
search.className = 'desk-lib-search';
search.placeholder = '搜索图标名…';
p.appendChild(search);
const grid = document.createElement('div');
grid.className = 'desk-lib-grid';
p.appendChild(grid);
iconSearch = search; iconGrid = grid;
}
box.appendChild(p);
panels[g.key] = p;
});
const addWidgetToPage = (wid) => {
const node = document.querySelector('[data-desk-widget="' + wid + '"]');
if (!node) return;
if (wid.indexOf('app-') === 0) {
const grid = pageSlide.querySelector('.app-grid');
if (grid && grid.dataset.app) {
const srcGrid = node.closest('.app-grid');
grid.appendChild(node);
document.querySelectorAll('.app-grid').forEach(g => {
const gid = g.dataset.app;
if (!gid || g === grid) return;
let arr = [];
try { arr = JSON.parse(store.get('app-icon-order-' + gid) || '[]'); } catch (e) {}
const cleaned = arr.filter(k => k !== wid);
if (cleaned.length !== arr.length) store.set('app-icon-order-' + gid, JSON.stringify(cleaned));
});
const order = Array.prototype.slice.call(grid.querySelectorAll('.app')).map(a => a.dataset.app);
store.set('app-icon-order-' + grid.dataset.app, JSON.stringify(order));
if (srcGrid && srcGrid !== grid) try { syncPageHint(srcGrid.closest('.page-slide')); } catch (e) {}
} else {
const addBtn = pageSlide.querySelector('.desk-page-add');
if (addBtn) pageSlide.insertBefore(node, addBtn);
else pageSlide.appendChild(node);
}
} else {
const addBtn = pageSlide.querySelector('.desk-page-add');
if (addBtn) pageSlide.insertBefore(node, addBtn);
else pageSlide.appendChild(node);
}
if (wid === 'app-divination') { try { store.set('divination-desk-pin', '1'); } catch (e) {} }
else if (wid === 'app-group-chat') { try { store.set('group-chat-desk-pin', '1'); } catch (e) {} }
else if (wid === 'desk-period') { try { store.set('desk-period-removed', '0'); } catch (e) {} }
syncPageHint(pageSlide);
saveDeskLayout();
if (window.deskRebuild) window.deskRebuild();
lib.remove();
toast('已添加到本页');
};
WIDGET_IDS.forEach(wid => {
if (wid.indexOf('app-') === 0) {
const node = document.querySelector('[data-desk-widget="' + wid + '"]');
const curPage = node && node.closest('.page-slide') ? Array.prototype.indexOf.call(pagesBox.querySelectorAll('.page-slide'), node.closest('.page-slide')) : -1;
const nm = WIDGET_NAMES[wid] || wid;
const tile = document.createElement('div');
tile.className = 'desk-lib-icon' + (curPage === pageIdx ? ' on' : '');
tile.dataset.iconName = nm;
const iprev = document.createElement('div');
iprev.className = 'dli-prev';
const letter = document.createElement('span');
letter.className = 'dli-letter';
letter.textContent = nm.charAt(0) || '?';
iprev.appendChild(letter);
const iname = document.createElement('div');
iname.className = 'dli-name';
iname.textContent = nm.replace(/图标$/, '');
tile.appendChild(iprev); tile.appendChild(iname);
tile.addEventListener('click', () => {
if (curPage === pageIdx) { toast('已在本页'); return; }
addWidgetToPage(wid);
});
iconGrid.appendChild(tile);
return;
}
const item = document.createElement('div');
item.className = 'desk-lib-item';
const prev = document.createElement('div');
prev.className = 'dl-prev';
prev.style.cssText = PREV_BOX;
prev.innerHTML = WIDGET_PREV_HTML[wid] || '';
const meta = document.createElement('div');
meta.className = 'dl-meta';
const name = document.createElement('div');
name.className = 'dl-name';
name.textContent = WIDGET_NAMES[wid] || wid;
const wnode = document.querySelector('[data-desk-widget="' + wid + '"]');
const wcurPage = wnode && wnode.closest('.page-slide') ? Array.prototype.indexOf.call(pagesBox.querySelectorAll('.page-slide'), wnode.closest('.page-slide')) : -1;
const where = document.createElement('div');
where.className = 'dl-where';
where.textContent = wcurPage < 0 ? '已隐藏' : (wcurPage === pageIdx ? '已在本页' : (wcurPage === 0 ? '首页' : '第 ' + (wcurPage + 1) + ' 页'));
const btn = document.createElement('button');
btn.className = 'dl-btn';
btn.textContent = wcurPage === pageIdx ? '已在' : '添加到此页';
btn.disabled = wcurPage === pageIdx;
btn.addEventListener('click', () => addWidgetToPage(wid));
meta.appendChild(name); meta.appendChild(where);
item.appendChild(prev); item.appendChild(meta); item.appendChild(btn);
panels.widget.appendChild(item);
});
if (iconSearch && iconGrid) {
iconSearch.addEventListener('input', () => {
const q = (iconSearch.value || '').trim().toLowerCase();
Array.prototype.slice.call(iconGrid.children).forEach(t => {
const nm = (t.dataset.iconName || '').toLowerCase();
t.style.display = (!q || nm.indexOf(q) >= 0) ? '' : 'none';
});
});
}
const imgItem = document.createElement('div');
imgItem.className = 'desk-lib-item';
const imgPrev = document.createElement('div');
imgPrev.className = 'dl-prev';
imgPrev.style.cssText = PREV_BOX;
imgPrev.innerHTML = '<span style="width:40px;height:30px;border-radius:6px;background:#f4f4f4;display:flex;align-items:center;justify-content:center;border:1px solid rgba(0,0,0,.06)"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.5" cy="10" r="1.8"/><path d="M5.5 17l4-4 3 3 2.5-2.5L19 17"/></svg></span>';
const imgMeta = document.createElement('div');
imgMeta.className = 'dl-meta';
const imgName = document.createElement('div');
imgName.className = 'dl-name';
imgName.textContent = '图片（上传新图片）';
const imgWhere = document.createElement('div');
imgWhere.className = 'dl-where';
imgWhere.textContent = '可多个';
const imgBtn = document.createElement('button');
imgBtn.className = 'dl-btn';
imgBtn.textContent = '上传并添加';
imgBtn.addEventListener('click', () => { addDeskImage(pageIdx); lib.remove(); });
imgMeta.appendChild(imgName); imgMeta.appendChild(imgWhere);
imgItem.appendChild(imgPrev); imgItem.appendChild(imgMeta); imgItem.appendChild(imgBtn);
panels.widget.appendChild(imgItem);
const textItem = document.createElement('div');
textItem.className = 'desk-lib-item';
const textPrev = document.createElement('div');
textPrev.className = 'dl-prev';
textPrev.style.cssText = PREV_BOX;
textPrev.innerHTML = '<span style="font-size:10px;color:#333;font-weight:600;line-height:1.3;text-align:center;padding:2px 6px">愿你<br>温柔且自由</span>';
const textMeta = document.createElement('div');
textMeta.className = 'dl-meta';
const textName = document.createElement('div');
textName.className = 'dl-name';
textName.textContent = '文字（自定义一句话）';
const textWhere = document.createElement('div');
textWhere.className = 'dl-where';
textWhere.textContent = '可多个';
const textBtn = document.createElement('button');
textBtn.className = 'dl-btn';
textBtn.textContent = '添加文字';
textBtn.addEventListener('click', () => { addDeskText(pageIdx); lib.remove(); });
textMeta.appendChild(textName); textMeta.appendChild(textWhere);
textItem.appendChild(textPrev); textItem.appendChild(textMeta); textItem.appendChild(textBtn);
panels.widget.appendChild(textItem);
const cdItem = document.createElement('div');
cdItem.className = 'desk-lib-item';
const cdPrev = document.createElement('div');
cdPrev.className = 'dl-prev';
cdPrev.style.cssText = PREV_BOX;
cdPrev.innerHTML = '<span style="display:flex;flex-direction:column;align-items:center;gap:1px"><span style="font-size:6px;color:#bbb">距出差</span><span style="font-size:14px;font-weight:700;color:#333">28 天</span><span style="font-size:5px;color:#999">9 月 16 日</span></span>';
const cdMeta = document.createElement('div');
cdMeta.className = 'dl-meta';
const cdName = document.createElement('div');
cdName.className = 'dl-name';
cdName.textContent = '倒计时（自定义事件）';
const cdWhere = document.createElement('div');
cdWhere.className = 'dl-where';
cdWhere.textContent = '可多个';
const cdBtn = document.createElement('button');
cdBtn.className = 'dl-btn';
cdBtn.textContent = '添加倒计时';
cdBtn.addEventListener('click', () => { addDeskCountdown(pageIdx); lib.remove(); });
cdMeta.appendChild(cdName); cdMeta.appendChild(cdWhere);
cdItem.appendChild(cdPrev); cdItem.appendChild(cdMeta); cdItem.appendChild(cdBtn);
panels.widget.appendChild(cdItem);
const close = document.createElement('button');
close.textContent = '关闭';
close.style.cssText = 'width:100%;margin-top:8px;padding:10px;border:1px solid #eee;border-radius:10px;background:#fafafa;font-size:13px;cursor:pointer;font-family:inherit';
close.addEventListener('click', () => lib.remove());
box.appendChild(close);
lib.appendChild(box);
document.body.appendChild(lib);
}
function loadDeskImagesMeta() {
try { const v = JSON.parse(store.get('desk-images') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function saveDeskImagesMeta(arr) { store.set('desk-images', JSON.stringify(arr)); }
function renderDeskImages() {
if (!pagesBox) return;
pagesBox.querySelectorAll('[data-desk-image]').forEach(n => n.remove());
const meta = loadDeskImagesMeta();
const lay = deskLayout();
const slides = pagesBox.querySelectorAll('.page-slide');
meta.forEach(m => {
let pageIdx = m.page, pageArr = null;
if (lay) {
for (let pi = 0; pi < lay.length; pi++) {
if (lay[pi] && lay[pi].indexOf(m.id) >= 0) { pageIdx = pi; pageArr = lay[pi]; break; }
}
}
const slide = slides[pageIdx] || slides[m.page];
if (!slide) return;
const node = document.createElement('div');
node.className = 'desk-image-widget';
node.dataset.deskImage = m.id;
const w = DESK_IMG_SIZES.l;
const wv = (m.w === DESK_IMG_SIZES.s || m.w === DESK_IMG_SIZES.m) ? m.w : w;
node.style.width = wv + '%';
if (wv < 100) node.style.alignSelf = m.align === 'c' ? 'center' : (m.align === 'r' ? 'flex-end' : 'flex-start');
const img = document.createElement('img');
node.appendChild(img);
insertDeskNodeByLayout(slide, node, m.id, pageArr);
const srcKey = window.activePrefix() + ':desk-image-src-' + m.id;
if (window.idbGet) {
window.idbGet(srcKey).then(src => { if (src && node.dataset.deskImage === m.id) img.src = src; });
} else {
const src = store.get('desk-image-src-' + m.id);
if (src) img.src = src;
}
});
for (let i = 0; i < slides.length; i++) syncPageHint(slides[i]);
}
function moveDeskImage(id, dir) {
const lay = deskLayout();
if (lay) {
for (const page of lay) {
const i = page.indexOf(id);
if (i >= 0) {
const j = dir === 'up' ? i - 1 : i + 1;
if (j < 0 || j >= page.length) { toast(dir === 'up' ? '已在最前' : '已在最后'); return; }
const t = page[i]; page[i] = page[j]; page[j] = t;
try { store.set('desk-layout', JSON.stringify(lay)); } catch (e) {}
renderDeskImages();
try { window.applyDeskLayout(); } catch (e) {}
toast(dir === 'up' ? '已上移' : '已下移');
return;
}
}
}
const meta = loadDeskImagesMeta();
const idx = meta.findIndex(x => x.id === id);
if (idx < 0) return;
const same = [];
meta.forEach((x, i) => { if (x.page === meta[idx].page) same.push(i); });
const pos = same.indexOf(idx);
if (dir === 'up' && pos > 0) {
const a = same[pos - 1];
const t = meta[a]; meta[a] = meta[idx]; meta[idx] = t;
} else if (dir === 'down' && pos < same.length - 1) {
const a = same[pos + 1];
const t = meta[a]; meta[a] = meta[idx]; meta[idx] = t;
} else { toast(dir === 'up' ? '已在最前' : '已在最后'); return; }
saveDeskImagesMeta(meta);
renderDeskImages();
try { saveDeskLayout(); } catch (e) {}
toast(dir === 'up' ? '已上移' : '已下移');
}
function addDeskImage(pageIdx) {
window.mochiFilePick({
id: 'mochi-desk-img-add-pick', accept: 'image/*',
onFiles: (files) => {
const f = files && files[0];
if (!f) { toast('没有取到图片，请再选一次'); return; }
const reader = new FileReader();
reader.onload = () => {
compressImage(reader.result, 1280).then(data => {
if (!data) { toast('图片过大或格式不支持，请换一张'); return; }
const id = 'img_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
const meta = loadDeskImagesMeta();
meta.push({ id: id, page: pageIdx, addedAt: Date.now() });
saveDeskImagesMeta(meta);
syncDeskLayout([{ id: id, page: pageIdx }]);
const srcKey = window.activePrefix() + ':desk-image-src-' + id;
if (window.idbSet) window.idbSet(srcKey, data); else store.set('desk-image-src-' + id, data);
renderDeskImages();
toast('已添加图片');
});
};
reader.onerror = () => toast('图片读取失败，请换一张再试');
reader.readAsDataURL(f);
}
});
}
function changeDeskImage(id) {
window.mochiFilePick({
id: 'mochi-desk-img-pick', accept: 'image/*',
onFiles: (files) => {
const f = files && files[0];
if (!f) { toast('没有取到图片，请再选一次'); return; }
const reader = new FileReader();
reader.onload = () => {
compressImage(reader.result, 1280).then(data => {
if (!data) { toast('图片过大或格式不支持'); return; }
const srcKey = window.activePrefix() + ':desk-image-src-' + id;
if (window.idbSet) window.idbSet(srcKey, data); else store.set('desk-image-src-' + id, data);
renderDeskImages();
toast('已更换图片');
});
};
reader.onerror = () => toast('图片读取失败，请换一张再试');
reader.readAsDataURL(f);
}
});
}
function removeDeskImage(id) {
const meta = loadDeskImagesMeta().filter(m => m.id !== id);
saveDeskImagesMeta(meta);
syncDeskLayout(null, [id]);
try { if (window.idbDelete) window.idbDelete(window.activePrefix() + ':desk-image-src-' + id); } catch (e) {}
try { store.remove('desk-image-src-' + id); } catch (e) {}
renderDeskImages();
toast('已删除图片');
}
function removeDeskImagesOnPage(pageIdx) {
const meta = loadDeskImagesMeta();
const toRemove = meta.filter(m => m.page === pageIdx);
const remain = meta.filter(m => m.page !== pageIdx);
saveDeskImagesMeta(remain);
syncDeskLayout(null, toRemove.map(m => m.id));
toRemove.forEach(m => {
try { if (window.idbDelete) window.idbDelete(window.activePrefix() + ':desk-image-src-' + m.id); } catch (e) {}
try { store.remove('desk-image-src-' + m.id); } catch (e) {}
});
}
function setupDeskImageClick() {
if (!pagesBox) return;
pagesBox.addEventListener('click', (e) => {
const widget = e.target.closest('[data-desk-image]');
if (!widget) return;
const id = widget.dataset.deskImage;
const phone = document.getElementById('page-phone');
const isDecor = phone && phone.classList.contains('decor-on');
if (isDecor) {
e.stopPropagation();
if (!window.openModal) return;
const cur = (loadDeskImagesMeta().find(x => x.id === id) || {}).w || DESK_IMG_SIZES.l;
const sizePill = (label, val, w) => ({ label: label + (cur === w ? ' ✓' : ''), value: val });
const openMoveMenu = () => {
const m = loadDeskImagesMeta().find(x => x.id === id) || {};
const al = m.align || 'l';
const alPill = (label, val) => ({ label: label + (al === val ? ' ✓' : ''), value: val });
const opts = {
noInput: true,
pills: [
{ label: '上移', value: 'up' },
{ label: '下移', value: 'down' },
alPill('靠左', 'al'),
alPill('居中', 'ac'),
alPill('靠右', 'ar'),
],
};
setTimeout(() => { if (window.openModal) window.openModal('图片移动', '', (v2) => {
if (v2 === 'up' || v2 === 'down') moveDeskImage(id, v2);
else if (v2 === 'al' || v2 === 'ac' || v2 === 'ar') {
const meta = loadDeskImagesMeta();
const mm = meta.find(x => x.id === id);
if (mm) {
mm.align = v2 === 'ac' ? 'c' : v2 === 'ar' ? 'r' : 'l';
saveDeskImagesMeta(meta);
renderDeskImages();
toast(v2 === 'al' ? '已靠左' : v2 === 'ac' ? '已居中' : '已靠右');
}
}
}, opts); }, 0);
};
window.openModal('图片组件', '', (v) => {
if (v === '1') changeDeskImage(id);
else if (v === '2') removeDeskImage(id);
else if (v === 'move') openMoveMenu();
else if (v === 's' || v === 'm' || v === 'l') {
const w = DESK_IMG_SIZES[v];
const meta = loadDeskImagesMeta();
const m = meta.find(x => x.id === id);
if (m) {
m.w = w;
saveDeskImagesMeta(meta);
renderDeskImages();
toast(v === 's' ? '已设为小尺寸' : v === 'm' ? '已设为中尺寸' : '已设为大尺寸');
}
}
}, {
noInput: true,
pills: [
{ label: '更换图片', value: '1' },
sizePill('尺寸：小', 's', DESK_IMG_SIZES.s),
sizePill('尺寸：中', 'm', DESK_IMG_SIZES.m),
sizePill('尺寸：大', 'l', DESK_IMG_SIZES.l),
{ label: '移动', value: 'move' },
{ label: '删除图片', value: '2' },
],
});
} else {
const img = widget.querySelector('img');
if (!img || !img.src) return;
setupDeskImageViewerClose();
const viewer = document.getElementById('desk-image-viewer');
const viewerImg = document.getElementById('desk-image-viewer-img');
if (viewer && viewerImg) { viewerImg.src = img.src; viewer.hidden = false; }
}
});
}
function setupDeskImageViewerClose() {
const viewer = document.getElementById('desk-image-viewer');
if (!viewer) return;
if (viewerBound) return;
viewerBound = true;
const closeBtn = document.getElementById('desk-image-viewer-close');
const close = () => { viewer.hidden = true; const vi = document.getElementById('desk-image-viewer-img'); if (vi) vi.src = ''; };
if (closeBtn) closeBtn.addEventListener('click', close);
viewer.addEventListener('click', (e) => { if (e.target === viewer) close(); });
}
function loadDeskTextsMeta() {
try { const v = JSON.parse(store.get('desk-texts') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function saveDeskTextsMeta(arr) { store.set('desk-texts', JSON.stringify(arr)); }
function renderDeskTexts() {
if (!pagesBox) return;
pagesBox.querySelectorAll('[data-desk-text]').forEach(n => n.remove());
const meta = loadDeskTextsMeta();
const lay = deskLayout();
const slides = pagesBox.querySelectorAll('.page-slide');
meta.forEach(m => {
let pageIdx = m.page, pageArr = null;
if (lay) {
for (let pi = 0; pi < lay.length; pi++) {
if (lay[pi] && lay[pi].indexOf(m.id) >= 0) { pageIdx = pi; pageArr = lay[pi]; break; }
}
}
const slide = slides[pageIdx] || slides[m.page];
if (!slide) return;
const node = document.createElement('div');
node.className = 'desk-text-widget';
node.dataset.deskText = m.id;
const p = document.createElement('p');
p.textContent = m.text || '点击编辑文字';
p.style.fontSize = (m.size || 15) + 'px';
p.style.color = m.color || '#333';
node.appendChild(p);
insertDeskNodeByLayout(slide, node, m.id, pageArr);
});
for (let i = 0; i < slides.length; i++) syncPageHint(slides[i]);
}
function addDeskText(pageIdx) {
if (!window.openModal) return;
window.openModal('添加文字', '', (v) => {
if (!v || !v.trim()) return;
const id = 'txt_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
const meta = loadDeskTextsMeta();
meta.push({ id: id, page: pageIdx, text: v.trim(), size: 15, color: '#333' });
saveDeskTextsMeta(meta);
syncDeskLayout([{ id: id, page: pageIdx }]);
renderDeskTexts();
toast('已添加文字');
}, { placeholder: '输入要显示的文字' });
}
function removeDeskText(id) {
saveDeskTextsMeta(loadDeskTextsMeta().filter(m => m.id !== id));
syncDeskLayout(null, [id]);
renderDeskTexts();
toast('已删除');
}
function moveDeskText(id, dir) {
const lay = deskLayout();
if (lay) {
for (const page of lay) {
const i = page.indexOf(id);
if (i >= 0) {
const j = dir === 'up' ? i - 1 : i + 1;
if (j < 0 || j >= page.length) { toast(dir === 'up' ? '已在最前' : '已在最后'); return; }
const t = page[i]; page[i] = page[j]; page[j] = t;
try { store.set('desk-layout', JSON.stringify(lay)); } catch (e) {}
renderDeskTexts();
try { window.applyDeskLayout(); } catch (e) {}
toast(dir === 'up' ? '已上移' : '已下移');
return;
}
}
}
const meta = loadDeskTextsMeta();
const idx = meta.findIndex(x => x.id === id);
if (idx < 0) return;
const same = [];
meta.forEach((x, i) => { if (x.page === meta[idx].page) same.push(i); });
const pos = same.indexOf(idx);
if (dir === 'up' && pos > 0) {
const a = same[pos - 1];
const t = meta[a]; meta[a] = meta[idx]; meta[idx] = t;
} else if (dir === 'down' && pos < same.length - 1) {
const a = same[pos + 1];
const t = meta[a]; meta[a] = meta[idx]; meta[idx] = t;
} else { toast(dir === 'up' ? '已在最前' : '已在最后'); return; }
saveDeskTextsMeta(meta);
renderDeskTexts();
try { saveDeskLayout(); } catch (e) {}
toast(dir === 'up' ? '已上移' : '已下移');
}
function removeDeskTextsOnPage(pageIdx) {
const all = loadDeskTextsMeta();
saveDeskTextsMeta(all.filter(m => m.page !== pageIdx));
syncDeskLayout(null, all.filter(m => m.page === pageIdx).map(m => m.id));
}
function setupDeskTextClick() {
if (!pagesBox) return;
pagesBox.addEventListener('click', (e) => {
const widget = e.target.closest('[data-desk-text]');
if (!widget) return;
const id = widget.dataset.deskText;
const phone = document.getElementById('page-phone');
const isDecor = phone && phone.classList.contains('decor-on');
if (!isDecor) return;
e.stopPropagation();
if (!window.openModal) return;
const meta = loadDeskTextsMeta();
const m = meta.find(x => x.id === id);
if (!m) return;
window.openModal('编辑文字', m.text, (v) => {
if (v === '__sizeup__') {
m.size = Math.min(30, (m.size || 15) + 2);
saveDeskTextsMeta(meta); renderDeskTexts(); toast('字号 ' + m.size + 'px');
} else if (v === '__sizedn__') {
m.size = Math.max(10, (m.size || 15) - 2);
saveDeskTextsMeta(meta); renderDeskTexts(); toast('字号 ' + m.size + 'px');
} else if (v === '__color__') {
const colors = ['#333', '#666', '#999', '#e05555', '#3a7bd5', '#4a9d5e', '#d6459d', '#f0a020'];
const ci = colors.indexOf(m.color || '#333');
m.color = colors[(ci + 1) % colors.length];
saveDeskTextsMeta(meta); renderDeskTexts(); toast('已换颜色');
} else if (v === '__moveup__') {
moveDeskText(id, 'up');
} else if (v === '__movedn__') {
moveDeskText(id, 'down');
} else if (v === '__del__') {
removeDeskText(id);
} else if (v && v.trim()) {
m.text = v.trim();
saveDeskTextsMeta(meta); renderDeskTexts();
}
}, {
placeholder: '输入文字',
pills: [
{ label: '字号+', value: '__sizeup__' },
{ label: '字号-', value: '__sizedn__' },
{ label: '换颜色', value: '__color__' },
{ label: '上移', value: '__moveup__' },
{ label: '下移', value: '__movedn__' },
{ label: '删除', value: '__del__' },
],
});
});
}
function loadDeskCountdownsMeta() {
try { const v = JSON.parse(store.get('desk-countdowns') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function saveDeskCountdownsMeta(arr) { store.set('desk-countdowns', JSON.stringify(arr)); }
function renderDeskCountdowns() {
if (!pagesBox) return;
pagesBox.querySelectorAll('[data-desk-countdown]').forEach(n => n.remove());
const meta = loadDeskCountdownsMeta();
const lay = deskLayout();
const slides = pagesBox.querySelectorAll('.page-slide');
meta.forEach(m => {
let pageIdx = m.page, pageArr = null;
if (lay) {
for (let pi = 0; pi < lay.length; pi++) {
if (lay[pi] && lay[pi].indexOf(m.id) >= 0) { pageIdx = pi; pageArr = lay[pi]; break; }
}
}
const slide = slides[pageIdx] || slides[m.page];
if (!slide) return;
const node = document.createElement('div');
node.className = 'desk-countdown-widget';
node.dataset.deskCountdown = m.id;
const target = new Date(m.date + 'T00:00:00');
const today = new Date(); today.setHours(0, 0, 0, 0);
const days = Math.round((target - today) / 86400000);
node.innerHTML = '<div class="dcd-label">距' + (m.title || '事件') + '</div>' +
'<div class="dcd-days">' + (days >= 0 ? days : '已过') + (days >= 0 ? ' 天' : '') + '</div>' +
'<div class="dcd-date">' + m.date + '</div>';
insertDeskNodeByLayout(slide, node, m.id, pageArr);
});
for (let i = 0; i < slides.length; i++) syncPageHint(slides[i]);
}
function addDeskCountdown(pageIdx) {
if (!window.openModal) return;
const today = new Date().toISOString().slice(0, 10);
window.openModal('添加倒计时', '', (v) => {
if (!v || !v.trim()) return;
const parts = v.split('|');
const title = (parts[0] || '').trim();
const date = (parts[1] || '').trim();
if (!title || !date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) { toast('格式：标题|日期，如 出差|2026-09-16'); return; }
const id = 'cd_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
const meta = loadDeskCountdownsMeta();
meta.push({ id: id, page: pageIdx, title: title, date: date });
saveDeskCountdownsMeta(meta);
syncDeskLayout([{ id: id, page: pageIdx }]);
renderDeskCountdowns();
toast('已添加倒计时');
}, { placeholder: '标题|日期，如 出差|2026-09-16', value: '|' + today });
}
function removeDeskCountdown(id) {
saveDeskCountdownsMeta(loadDeskCountdownsMeta().filter(m => m.id !== id));
syncDeskLayout(null, [id]);
renderDeskCountdowns();
toast('已删除');
}
function moveDeskCountdown(id, dir) {
const lay = deskLayout();
if (lay) {
for (const page of lay) {
const i = page.indexOf(id);
if (i >= 0) {
const j = dir === 'up' ? i - 1 : i + 1;
if (j < 0 || j >= page.length) { toast(dir === 'up' ? '已在最前' : '已在最后'); return; }
const t = page[i]; page[i] = page[j]; page[j] = t;
try { store.set('desk-layout', JSON.stringify(lay)); } catch (e) {}
renderDeskCountdowns();
try { window.applyDeskLayout(); } catch (e) {}
toast(dir === 'up' ? '已上移' : '已下移');
return;
}
}
}
const meta = loadDeskCountdownsMeta();
const idx = meta.findIndex(x => x.id === id);
if (idx < 0) return;
const same = [];
meta.forEach((x, i) => { if (x.page === meta[idx].page) same.push(i); });
const pos = same.indexOf(idx);
if (dir === 'up' && pos > 0) {
const a = same[pos - 1];
const t = meta[a]; meta[a] = meta[idx]; meta[idx] = t;
} else if (dir === 'down' && pos < same.length - 1) {
const a = same[pos + 1];
const t = meta[a]; meta[a] = meta[idx]; meta[idx] = t;
} else { toast(dir === 'up' ? '已在最前' : '已在最后'); return; }
saveDeskCountdownsMeta(meta);
renderDeskCountdowns();
try { saveDeskLayout(); } catch (e) {}
toast(dir === 'up' ? '已上移' : '已下移');
}
function removeDeskCountdownsOnPage(pageIdx) {
const all = loadDeskCountdownsMeta();
saveDeskCountdownsMeta(all.filter(m => m.page !== pageIdx));
syncDeskLayout(null, all.filter(m => m.page === pageIdx).map(m => m.id));
}
function setupDeskCountdownClick() {
if (!pagesBox) return;
pagesBox.addEventListener('click', (e) => {
const widget = e.target.closest('[data-desk-countdown]');
if (!widget) return;
const id = widget.dataset.deskCountdown;
const phone = document.getElementById('page-phone');
const isDecor = phone && phone.classList.contains('decor-on');
if (!isDecor) return;
e.stopPropagation();
if (!window.openModal) return;
const meta = loadDeskCountdownsMeta();
const m = meta.find(x => x.id === id);
if (!m) return;
window.openModal('编辑倒计时', m.title + '|' + m.date, (v) => {
if (v === '__del__') { removeDeskCountdown(id); return; }
if (v === '__moveup__') { moveDeskCountdown(id, 'up'); return; }
if (v === '__movedn__') { moveDeskCountdown(id, 'down'); return; }
if (!v || !v.trim()) return;
const parts = v.split('|');
const title = (parts[0] || '').trim();
const date = (parts[1] || '').trim();
if (!title || !date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) { toast('格式：标题|日期'); return; }
m.title = title; m.date = date;
saveDeskCountdownsMeta(meta);
renderDeskCountdowns();
}, {
placeholder: '标题|日期，如 出差|2026-09-16',
pills: [
{ label: '上移', value: '__moveup__' },
{ label: '下移', value: '__movedn__' },
{ label: '删除', value: '__del__' },
],
});
});
}
const decorAddBtn = document.getElementById('decor-add-widget');
if (decorAddBtn) {
decorAddBtn.addEventListener('click', (e) => {
e.stopPropagation();
if (!pagesBox) return;
const slides = Array.prototype.slice.call(pagesBox.querySelectorAll('.page-slide'));
if (!slides.length) return;
let curIdx = 0;
if (pagesBox.clientWidth) {
curIdx = Math.max(0, Math.min(slides.length - 1, Math.round(pagesBox.scrollLeft / pagesBox.clientWidth)));
}
openDeskLib(slides[curIdx], curIdx);
});
}
function exitDecor() {
document.querySelectorAll('.app-grid').forEach(g => g.classList.remove('editing')); // FIX 2026-09-12 #351 动态查询含 pg* 网格
const phone = document.getElementById('page-phone');
if (phone) phone.classList.remove('decor-on');
const bar = document.getElementById('decor-bar');
if (bar) bar.hidden = true;
if (window.__iconBatchQ && window.__iconBatchQ.length) { window.__iconBatchQ = null; toast('批量换图未点完，已作废'); }
window.__iconAdjustPick = false;
const fitPanelEl = document.getElementById('icon-fit-panel');
if (fitPanelEl && fitPanelEl.style.display !== 'none') { try { fitPanelEl.style.display = 'none'; } catch (e) {} }
window.__iconFitPanelOpen = false;
iconFitHighlight(null);
try { document.dispatchEvent(new Event('decor-exited')); } catch (e) {}
}
window.exitDecor = exitDecor;
const decorDone = document.getElementById('decor-done');
if (decorDone) {
decorDone.addEventListener('click', exitDecor);
}
const decorRestoreIcon = document.getElementById('decor-restore-icon');
if (decorRestoreIcon) {
decorRestoreIcon.addEventListener('click', () => {
const hidden = getHiddenIcons();
if (!hidden.length) { toast('没有已隐藏的图标'); return; }
if (!window.openModal) return;
const items = [];
document.querySelectorAll('.app').forEach(app => {
if (hidden.indexOf(app.dataset.app) >= 0) {
const lbl = app.querySelector('.app-name');
items.push({ key: app.dataset.app, label: lbl ? lbl.textContent : app.dataset.app });
}
});
if (!items.length) { toast('没有已隐藏的图标'); return; }
const pills = items.map(it => ({ label: '恢复「' + it.label + '」', value: it.key }));
pills.push({ label: '全部恢复', value: '__all__' });
window.openModal('恢复隐藏图标', '', (v) => {
if (!v) return;
if (v === '__all__') {
setHiddenIcons([]);
applyHiddenIcons();
toast('已恢复全部图标');
return;
}
const arr = getHiddenIcons().filter(k => k !== v);
setHiddenIcons(arr);
applyHiddenIcons();
toast('已恢复');
}, { noInput: true, pills: pills });
});
}
document.addEventListener('contact-switched', applyHiddenIcons);
document.addEventListener('contact-switched', restoreAppIconOrder);
const tabbar = document.querySelector('.tabbar');
if (tabbar && grids.length) {
tabbar.addEventListener('click', () => {
document.querySelectorAll('.app-grid').forEach(g => g.classList.remove('editing')); // FIX 2026-09-12 #351 动态查询含 pg* 网格
const phone = document.getElementById('page-phone');
if (phone) phone.classList.remove('decor-on');
const bar = document.getElementById('decor-bar');
if (bar) bar.hidden = true;
});
}
{
const phone = document.getElementById('page-phone');
const MOVE_DELAY = 350, EDGE = 44, EDGE_DELAY = 300;
let inMoveMode = false, dragging = false;
const enterMoveMode = () => {
if (inMoveMode) return;
inMoveMode = true;
enterDecor();
if (phone) phone.classList.add('desk-move-mode');
const span = document.querySelector('#decor-bar span');
if (span) span.textContent = '移动模式 · 短按图标拖动换位 · 完成退出';
try { const _sel = window.getSelection(); if (_sel && _sel.removeAllRanges) _sel.removeAllRanges(); } catch (e) {}
if (navigator.vibrate) try { navigator.vibrate(20); } catch (e) {}
};
const editLayoutBtn = document.getElementById('decor-edit-layout');
if (editLayoutBtn) editLayoutBtn.addEventListener('click', enterMoveMode);
const resetMoveMode = () => {
inMoveMode = false;
dragging = false;
if (phone) phone.classList.remove('desk-move-mode');
document.querySelectorAll('.desk-drag-clone, .desk-edge-hint, .desk-drop-line').forEach(n => n.remove());
document.querySelectorAll('.desk-dragging').forEach(n => n.classList.remove('desk-dragging'));
};
document.addEventListener('decor-exited', resetMoveMode);
const _tabbar = document.querySelector('.tabbar');
if (_tabbar) _tabbar.addEventListener('click', resetMoveMode);
if (phone) phone.addEventListener('contextmenu', (e) => e.preventDefault());
pagesBox.addEventListener('touchstart', (e) => {
if (!inMoveMode) return;
if (e.target.closest('.desk-lib, .desk-page-add, .decor-bar')) return;
if (!e.target.closest(DESK_SEL_ALL + ', .app')) return;
e.preventDefault();
}, { capture: true, passive: false });
pagesBox.addEventListener('touchmove', (e) => {
if (!inMoveMode) return;
if (e.target.closest('.desk-lib, .desk-page-add, .decor-bar')) return;
if (!e.target.closest(DESK_SEL_ALL + ', .app')) return;
e.preventDefault();
}, { capture: true, passive: false });
pagesBox.addEventListener('pointerdown', (e) => {
if (e.button !== 0 && e.pointerType === 'mouse') return;
if (e.target.closest('.desk-lib, .desk-page-add, .decor-bar')) return;
const target = e.target.closest(DESK_SEL_ALL + ', .app');
if (!target) return;
if (!inMoveMode) return;
const t = target;
t._swipeX = e.clientX; t._swipeY = e.clientY;
t._swipeT = Date.now();
t._swiping = null;
return; // 等 pointermove 判定方向
});
pagesBox.addEventListener('pointermove', (e) => {
if (inMoveMode && !dragging) {
const t = e.target.closest ? e.target.closest(DESK_SEL_ALL + ', .app') : null;
if (t && t._swiping !== undefined && t._swiping === null) {
const dx = e.clientX - t._swipeX, dy = e.clientY - t._swipeY;
if (Date.now() - t._swipeT > MOVE_DELAY) {
t._swiping = 'v';
startDeskDrag(e, t);
return;
}
if (Math.abs(dx) > 12 || Math.abs(dy) > 12) {
t._swiping = 'v';
startDeskDrag(e, t);
}
}
}
});
const clearSwipe = (e) => {
const t = e.target.closest ? e.target.closest(DESK_SEL_ALL + ', .app') : null;
if (t) { t._swiping = undefined; t._swipeX = undefined; t._swipeY = undefined; }
};
pagesBox.addEventListener('pointerup', clearSwipe);
pagesBox.addEventListener('pointercancel', clearSwipe);
let _tapStart = null;
pagesBox.addEventListener('touchstart', (e) => {
if (inMoveMode || dragging) { _tapStart = null; return; }
if (e.touches.length !== 1) { _tapStart = null; return; }
const t = e.touches[0];
_tapStart = { x: t.clientX, y: t.clientY, time: Date.now() };
}, { capture: true, passive: true });
pagesBox.addEventListener('touchend', (e) => {
const s = _tapStart; _tapStart = null;
if (!s || inMoveMode || dragging) return;
if (e.changedTouches.length !== 1) return;
const c = e.changedTouches[0];
if (Math.abs(c.clientX - s.x) > 10 || Math.abs(c.clientY - s.y) > 10) return;
if (Date.now() - s.time > 500) return;
const btn = e.target.closest && e.target.closest('.app');
if (!btn) return;
let clicked = false;
const once = () => { clicked = true; btn.removeEventListener('click', once, true); };
btn.addEventListener('click', once, true);
setTimeout(() => {
btn.removeEventListener('click', once, true);
if (!clicked) { try { btn.click(); } catch (e2) {} }
}, 120);
}, { capture: true, passive: true });
let dropLine = null;
const clearDropLine = () => { if (dropLine) { dropLine.remove(); dropLine = null; } };
function startDeskDrag(e, el) {
if (dragging) return; // 多指触摸守卫：拖拽中忽略第二指
dragging = true;
const rect = el.getBoundingClientRect();
const offsetX = e.clientX - rect.left, offsetY = e.clientY - rect.top;
const clone = el.cloneNode(true);
clone.classList.add('desk-drag-clone');
clone.classList.remove('desk-dragging');
clone.style.left = rect.left + 'px';
clone.style.top = rect.top + 'px';
clone.style.width = rect.width + 'px';
clone.style.height = rect.height + 'px';
document.body.appendChild(clone);
el.classList.add('desk-dragging');
let captured = false;
if (e.pointerId !== undefined && el.setPointerCapture) {
try { el.setPointerCapture(e.pointerId); captured = true; } catch (er) {}
}
if (navigator.vibrate) try { navigator.vibrate(12); } catch (er) {}
let dropInfo = null, edgeTimer = null, edgeDir = 0;
const edgeL = document.createElement('div'); edgeL.className = 'desk-edge-hint left';
const edgeR = document.createElement('div'); edgeR.className = 'desk-edge-hint right';
document.body.appendChild(edgeL); document.body.appendChild(edgeR);
const clearEdge = () => {
if (edgeTimer) { clearTimeout(edgeTimer); edgeTimer = null; }
edgeL.classList.remove('show'); edgeR.classList.remove('show'); edgeDir = 0;
};
const onMove = (ev) => {
ev.preventDefault();
clone.style.left = (ev.clientX - offsetX) + 'px';
clone.style.top = (ev.clientY - offsetY) + 'px';
const w = window.innerWidth;
const slides = pagesBox.querySelectorAll('.page-slide').length;
const cur = window.deskIdx ? window.deskIdx() : 0;
if (ev.clientX < EDGE && cur > 0) {
edgeL.classList.add('show');
if (edgeDir !== -1) { edgeDir = -1; if (edgeTimer) clearTimeout(edgeTimer); edgeTimer = setTimeout(() => { if (window.deskGo) window.deskGo(cur - 1); }, EDGE_DELAY); }
} else if (ev.clientX > w - EDGE && cur < slides - 1) {
edgeR.classList.add('show');
if (edgeDir !== 1) { edgeDir = 1; if (edgeTimer) clearTimeout(edgeTimer); edgeTimer = setTimeout(() => { if (window.deskGo) window.deskGo(cur + 1); }, EDGE_DELAY); }
} else { clearEdge(); }
dropInfo = computeDrop(el, ev.clientX, ev.clientY);
updateDropLine(dropInfo);
};
const onUp = () => {
document.removeEventListener('pointermove', onMove);
document.removeEventListener('pointerup', onUp);
document.removeEventListener('pointercancel', onUp);
if (captured && el.releasePointerCapture) { try { el.releasePointerCapture(e.pointerId); } catch (er) {} }
dragging = false;
clone.remove();
el.classList.remove('desk-dragging');
clearDropLine();
clearEdge();
edgeL.remove(); edgeR.remove();
if (dropInfo) doDrop(el, dropInfo);
};
document.addEventListener('pointermove', onMove, { passive: false });
document.addEventListener('pointerup', onUp);
document.addEventListener('pointercancel', onUp);
}
function gridDropInfo(grid, dragged, clientX, clientY) {
const apps = Array.prototype.slice.call(grid.querySelectorAll('.app'))
.filter(a => a !== dragged && a.style.display !== 'none' && !a.hidden);
for (const a of apps) {
const r = a.getBoundingClientRect();
if (clientX < r.left + r.width / 2 && clientY < r.top + r.height / 2) {
return { type: 'grid', grid: grid, ref: a, before: true };
}
}
for (const a of apps) {
const r = a.getBoundingClientRect();
if (clientY < r.bottom) return { type: 'grid', grid: grid, ref: a, before: false };
}
if (apps.length) return { type: 'grid', grid: grid, ref: apps[apps.length - 1], before: false };
return { type: 'grid', grid: grid, ref: null, before: false };
}
function computeDrop(dragged, clientX, clientY) {
if (dragged.classList && dragged.classList.contains('app-grid')) return null;
const inGrid = !!dragged.closest('.app-grid');
if (inGrid) {
const grid = dragged.closest('.app-grid');
const slides = Array.prototype.slice.call(pagesBox.querySelectorAll('.page-slide'));
const curIdx = Math.max(0, Math.min(slides.length - 1, window.deskIdx ? window.deskIdx() : 0));
const curGrid = slides[curIdx] ? slides[curIdx].querySelector('.app-grid') : null;
if (curGrid && curGrid !== grid) return gridDropInfo(curGrid, dragged, clientX, clientY);
return gridDropInfo(grid, dragged, clientX, clientY);
}
const slides = Array.prototype.slice.call(pagesBox.querySelectorAll('.page-slide'));
let curIdx = window.deskIdx ? window.deskIdx() : 0;
curIdx = Math.max(0, Math.min(slides.length - 1, curIdx));
const slide = slides[curIdx];
if (!slide) return null;
const curGrid = slide.querySelector('.app-grid');
if (curGrid) {
const gr = curGrid.getBoundingClientRect();
if (clientX >= gr.left && clientX <= gr.right && clientY >= gr.top && clientY <= gr.bottom) {
return gridDropInfo(curGrid, dragged, clientX, clientY);
}
}
const items = Array.prototype.slice.call(slide.querySelectorAll(DESK_SEL_ALL)).filter(n => {
if (n === dragged) return false;
const p = n.parentElement;
if (p === slide) return true;
if (p && p.closest('[data-desk-widget]')) return false;
return true;
});
for (const n of items) {
const r = n.getBoundingClientRect();
if (clientY < r.top + r.height / 2) return { type: 'slide', slide: slide, ref: n, before: true };
}
if (items.length) return { type: 'slide', slide: slide, ref: items[items.length - 1], before: false };
return { type: 'slide', slide: slide, ref: null, before: false };
}
function updateDropLine(info) {
if (!info || !info.ref) { clearDropLine(); return; }
const r = info.ref.getBoundingClientRect();
const cls = 'desk-drop-line ' + (info.type === 'grid' ? 'vert' : 'horiz');
if (!dropLine) { dropLine = document.createElement('div'); document.body.appendChild(dropLine); }
if (dropLine.className !== cls) dropLine.className = cls;
if (info.type === 'grid') {
dropLine.style.width = '';
dropLine.style.height = r.height + 'px';
dropLine.style.top = r.top + 'px';
dropLine.style.left = (info.before ? r.left : r.right) + 'px';
} else {
dropLine.style.height = '';
dropLine.style.width = r.width + 'px';
dropLine.style.left = r.left + 'px';
dropLine.style.top = (info.before ? r.top : r.bottom) + 'px';
}
}
function doDrop(dragged, info) {
if (info.type === 'grid') {
if (info.ref && dragged.contains(info.ref)) return;
const srcGrid = dragged.closest('.app-grid');
if (dragged.parentNode !== info.grid) info.grid.appendChild(dragged);
if (info.ref && dragged !== info.ref) {
if (info.before) info.grid.insertBefore(dragged, info.ref);
else info.grid.insertBefore(dragged, info.ref.nextSibling);
}
const order = Array.prototype.slice.call(info.grid.querySelectorAll('.app')).map(a => a.dataset.app);
store.set('app-icon-order-' + info.grid.dataset.app, JSON.stringify(order));
if (srcGrid && srcGrid !== info.grid && srcGrid.dataset.app) {
let srcOrder = [];
try { srcOrder = JSON.parse(store.get('app-icon-order-' + srcGrid.dataset.app) || '[]'); } catch (e) {}
const key = dragged.dataset.app;
const cleaned = srcOrder.filter(k => k !== key);
if (cleaned.length !== srcOrder.length) {
store.set('app-icon-order-' + srcGrid.dataset.app, JSON.stringify(cleaned));
}
}
} else {
const slides = Array.prototype.slice.call(pagesBox.querySelectorAll('.page-slide'));
const targetIdx = slides.indexOf(info.slide);
if (dragged.parentNode !== info.slide) {
const addBtn = info.slide.querySelector('.desk-page-add');
if (addBtn) info.slide.insertBefore(dragged, addBtn);
else info.slide.appendChild(dragged);
}
if (info.ref && dragged !== info.ref) {
if (info.before) info.slide.insertBefore(dragged, info.ref);
else info.slide.insertBefore(dragged, info.ref.nextSibling);
}
try { saveDeskLayout(); } catch (e) {}
Array.prototype.slice.call(pagesBox.querySelectorAll('.page-slide')).forEach(s => { try { syncPageHint(s); } catch (e) {} });
if (targetIdx >= 0 && window.deskGo) window.deskGo(targetIdx); // 跨页后停在目标页
}
if (window.deskRebuild) window.deskRebuild();
if (navigator.vibrate) try { navigator.vibrate(10); } catch (e) {}
}
pagesBox.addEventListener('click', (e) => {
if (!inMoveMode) return;
if (e.target.closest(DESK_SEL_ALL + ', .app, .desk-page-add, .desk-lib, .decor-bar')) return;
if (window.exitDecor) window.exitDecor();
}, true);
}
function fishToday() {
const d = new Date();
return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function getFishLog() {
try { return JSON.parse(gStore.get('fish-log') || '[]'); } catch (e) { return []; }
}
function normalizeFishLog() {
const seen = new Set();
const clean = getFishLog().filter(d =>
typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !seen.has(d) && seen.add(d));
const old = getFishLog();
if (old.length !== clean.length || old.some((d, i) => d !== clean[i])) {
gStore.set('fish-log', JSON.stringify(clean));
}
return clean;
}
function logFish() {
const list = normalizeFishLog();
const t = fishToday();
if (list.indexOf(t) === -1) {
list.push(t);
gStore.set('fish-log', JSON.stringify(list));
}
updateFishDays();
}
function updateFishDays() {
const el = document.getElementById('fish-days');
if (el) el.textContent = normalizeFishLog().length || 0;
}
window.logFish = logFish; // 供聊天页调用
function migrateFishLogGlobal(setMark) {
try {
const all = new Set();
try { JSON.parse(gStore.get('fish-log') || '[]').forEach(d => all.add(d)); } catch (e) {}
const contacts = window.getContacts ? window.getContacts() : [{ id: 'default' }];
contacts.forEach(c => {
try {
const s = window.xyStore('xy-home-v2:' + c.id);
JSON.parse(s.get('fish-log') || '[]').forEach(d => all.add(d));
} catch (e) {}
});
if (all.size) gStore.set('fish-log', JSON.stringify(Array.from(all).sort()));
if (setMark) gStore.set('fish-log-global-migrated', '1');
} catch (e) {}
}
migrateFishLogGlobal(false); // 模块加载时先合并 LS 已有的
updateFishDays();
try {
function fishLogHeal() {
try { migrateFishLogGlobal(false); normalizeFishLog(); updateFishDays(); } catch (e) {}
}
document.addEventListener('mochi-restore-done', fishLogHeal);
document.addEventListener('mochi-wrj-heal', fishLogHeal);
} catch (e) {}
(function () {
const ck = store.get('checkin');
if (ck) {
const d = ck === '1' ? fishToday() : ck; // 旧格式 '1' -> 今天；新格式为日期
const list = getFishLog();
if (list.indexOf(d) === -1) {
list.push(d);
gStore.set('fish-log', JSON.stringify(list));
updateFishDays();
}
}
})();
(function () {
const row = document.getElementById('row-fish-days');
if (!row || typeof window.openModal !== 'function') return;
const fmtDate = (dt) =>
dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0') + '-' + String(dt.getDate()).padStart(2, '0');
function fishToast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2000);
}
row.addEventListener('click', function () {
const cur = normalizeFishLog().length;
const HINT = '当前已摸鱼 ' + cur + ' 天。摸鱼天数＝使用网站的累计天数：当天在站内聊天、打卡或有互动就记 1 天（同一天不重复计）。数据丢失后天数会从 0 重新开始，输入原来的天数即可改回；改回后照常每天 +1。';
const ctl = window.openModal('修改摸鱼天数', cur ? String(cur) : '', function (v) {
const sv = String(v == null ? '' : v).trim();
if (!/^\d+$/.test(sv)) { ctl.hint('请输入 0 起的整数天数'); ctl.stay(); return; }
const n = parseInt(sv, 10);
if (n > 36500) { ctl.hint('最多 36500 天（约 100 年），别填太大'); ctl.stay(); return; }
const list = normalizeFishLog().slice().sort();
if (n === list.length) { ctl.hint('现在就是 ' + n + ' 天，没有变化'); ctl.stay(); return; }
let out;
if (n < list.length) {
out = list.slice(list.length - n); // 收缩：丢最旧的，最近 n 天（含今天）不动
} else {
out = list.slice();
let d;
if (out.length) {
const p = out[0].split('-').map(Number);
d = new Date(p[0], p[1] - 1, p[2]); // 非空：在最早一天之前回补，真实打卡日全保留
} else {
const now = new Date();
d = new Date(now.getFullYear(), now.getMonth(), now.getDate()); // 空日志（数据丢失场景）：从今天往回补
d.setDate(d.getDate() + 1); // 循环先自减再入组，起点设明天＝首个入组日期是今天
}
for (let i = n - out.length; i > 0; i--) { d.setDate(d.getDate() - 1); out.unshift(fmtDate(d)); }
}
gStore.set('fish-log', JSON.stringify(out));
updateFishDays();
fishToast('已改为「已摸鱼 ' + n + ' 天」');
}, {
inputmode: 'numeric',
maxlength: 6,
placeholder: cur ? ('当前 ' + cur + ' 天，输入新天数') : '输入目标天数',
staticText: HINT
});
});
})();
(function () {
const AXES = [
{ k: 'top', name: '顶部', min: -80, max: 80, group: 'pos', hint: '顶部内容被状态栏遮挡=往正拖；离得太远=往负拖' },
{ k: 'bottom', name: '底部', min: -80, max: 80, group: 'pos', hint: '底部被手势条裁掉=往正拖；悬空离底太远=往负拖' },
{ k: 'h', name: '页面高度', min: -80, max: 80, group: 'pos', hint: '页面底部留白=往正撑满；内容超出屏幕被裁=往负收短' },
{ k: 'shift', name: '整体位移', min: -60, max: 60, group: 'pos', hint: '整页位置偏了：正=整页下移、负=上移' },
{ k: 'side', name: '左右安全边', min: 0, max: 12, group: 'pos', hint: '曲面屏/瀑布屏内容贴到屏幕弧边=往正加（两侧同时内收）；0=默认' },
{ k: 'kbgap', name: '键盘间隙', min: -240, max: 240, group: 'pos', hint: '键盘弹出后输入栏离键盘还悬空一块=往正拖（往下压向键盘）；反而被键盘盖住一条=往负拖（抬回来）；只在键盘弹出期间生效。量程 ±240：键盘完全不报信号的机型（Edge 系）只能按固定比例猜高度，实测空隙常常超过 80px，用下面的 ±10 / ±1 微调键收尾' },
{ k: 'desk', name: '桌面图标区', min: -60, max: 60, group: 'desk', hint: '全屏时桌面图标/按钮整体偏上=往正拉回（只影响桌面页）' },
{ k: 'text', name: '文字大小', min: 0, max: 12, group: 'text', hint: '聊天气泡/输入框/设置列表等正文文字整体加大（只放大文字组，非整页缩放）；0=默认' }
];
const AXIS_GROUPS = {
pos: '通用位置轴（桌面 / 聊天 / 设置都生效）',
desk: '只影响「桌面页」',
text: '只影响「聊天页」正文文字（气泡 / 输入框）'
};
function groupIsCurrent(g) {
const nm = adjPageName();
if (g === 'desk') return nm === '桌面';
if (g === 'text') return nm === '聊天' || nm === '群聊';
return false;
}
let panel = null;
let elGrip = null, elHead = null, elBody = null, elMini = null; // 面板四块（收起态只留胶囊）
let adjMini = false;   // true＝收起态小胶囊
let adjBottom = null;  // null＝自动让开底部操作区；否则＝距视口底 px（用户拖过的位置）
const toast = (msg) => { if (typeof window.toast === 'function') window.toast(msg); };
function adjPageName() {
const vis = (id) => { const e = document.getElementById(id); return !!e && !e.hidden; };
if (vis('page-chat')) return '聊天';
if (vis('page-group-chat')) return '群聊';
if (vis('page-phone')) return '桌面';
if (vis('page-setting')) return '设置';
return '本页';
}
function bottomReserve() {
let gap = 14;
try {
const chat = document.getElementById('page-chat');
const gc = document.getElementById('page-group-chat');
const host = (chat && !chat.hidden) ? chat : ((gc && !gc.hidden) ? gc : null);
if (host) {
const row = host.querySelector('.chat-input-row, .gc-input-row');
const r = row && row.getBoundingClientRect();
if (r && r.height) return Math.max(gap, Math.round(window.innerHeight - r.top + 8));
return gap;
}
const tb = document.querySelector('.tabbar');
const t = tb && tb.getBoundingClientRect();
if (t && t.height && t.top > 0) gap = Math.max(gap, Math.round(window.innerHeight - t.top + 8));
} catch (e) {}
return gap;
}
function applyAdjPos() { if (panel) panel.style.bottom = (adjBottom == null ? bottomReserve() : adjBottom) + 'px'; }
function syncMiniLabel() {
if (!panel) return;
const nm = adjPageName();
const pg = panel.querySelector('[data-adj-page]');
if (pg) pg.textContent = nm;
const ctx = panel.querySelector('[data-adj-ctx]');
if (ctx) ctx.textContent = '正在调：' + nm;
syncPageSeg();
}
function syncPageSeg() {
if (!panel) return;
const nm = adjPageName();
panel.querySelectorAll('[data-adj-goto]').forEach(function (b) {
const on = (b.getAttribute('data-adj-goto') === 'chat') ? (nm === '聊天' || nm === '群聊') : (nm === '桌面');
b.setAttribute('aria-pressed', on ? 'true' : 'false');
b.style.background = on ? '#111' : 'var(--btn-cancel-bg,#fafafa)';
b.style.color = on ? '#fff' : 'var(--ink,#111)';
b.style.borderColor = on ? '#111' : 'var(--card-border,#ddd)';
b.style.fontWeight = on ? '800' : '600';
});
panel.querySelectorAll('[data-adj-group]').forEach(function (h) {
const mk = h.querySelector('[data-adj-group-mine]');
if (mk) mk.style.display = groupIsCurrent(h.getAttribute('data-adj-group')) ? 'inline-block' : 'none';
});
const ch = panel.querySelector('[data-adj-ctxhint]');
if (ch) {
if (nm === '桌面') ch.textContent = '反色高亮的「桌面」＝你现在正在调的页面；点「聊天」就切到聊天页看现场（面板自动收成小胶囊）。';
else if (nm === '聊天' || nm === '群聊') ch.textContent = '反色高亮的「聊天」＝你现在正在调的页面；点「桌面」就切到桌面页看现场（面板自动收成小胶囊）。';
else ch.textContent = '当前不在桌面/聊天页（' + nm + '）：点「桌面」或「聊天」切过去看现场（面板自动收成小胶囊），调完点胶囊展开继续。';
}
}
function setMini(on) {
if (!panel) return;
adjMini = !!on;
panel.style.left = '0'; panel.style.right = '0';
if (adjMini) {
panel.style.width = 'max-content'; panel.style.maxWidth = '80vw'; panel.style.margin = '0 auto';
panel.style.borderRadius = '99px';
panel.style.padding = '8px 14px';
panel.style.overflow = 'visible';
panel.style.boxShadow = '0 6px 20px rgba(0,0,0,.22)';
panel.style.border = '1px solid var(--card-border,#ddd)';
panel.style.background = 'var(--card-bg,#fff)';
panel.style.display = 'block';
} else {
panel.style.width = ''; panel.style.maxWidth = ''; panel.style.margin = '';
panel.style.borderRadius = '16px 16px 0 0';
panel.style.padding = '0 14px calc(14px + var(--mochi-safe-bottom,env(safe-area-inset-bottom,0px)))';
panel.style.overflow = 'hidden auto';
panel.style.boxShadow = '0 -6px 24px rgba(0,0,0,.18)';
panel.style.border = 'none';
panel.style.background = 'var(--card-bg,#fff)';
panel.style.background = 'color-mix(in srgb, var(--card-bg,#fff) 72%, transparent)';
panel.style.display = 'flex';
}
if (elGrip) elGrip.style.display = adjMini ? 'none' : 'block';
if (elHead) elHead.style.display = adjMini ? 'none' : 'flex';
if (elBody) elBody.style.display = adjMini ? 'none' : 'flex';
if (elMini) elMini.style.display = adjMini ? 'flex' : 'none';
syncMiniLabel();
applyAdjPos();
}
let adjObs = null;
function watchAdjPages() {
if (adjObs || !('MutationObserver' in window)) return;
try {
adjObs = new MutationObserver(function () { applyAdjPos(); syncMiniLabel(); });
document.querySelectorAll('.page').forEach(function (p) { adjObs.observe(p, { attributes: true, attributeFilter: ['hidden'] }); });
} catch (e) { adjObs = null; }
}
function unwindAdjPages() { try { if (adjObs) adjObs.disconnect(); } catch (e) {} adjObs = null; }
function bindAdjDrag(el, tapToOpen) {
el.style.touchAction = 'none';
let sy = 0, sb = 0, drag = false, moved = false;
el.addEventListener('pointerdown', (e) => {
if (!tapToOpen && adjMini) return; // 展开态把手：胶囊态下不参与
if (!tapToOpen && e.target.closest('button')) return; // header 里的按钮不参与拖动
if (e.target.closest('input,select,textarea')) return; // #1534：滑块是本面板的主角，绝不能被拖面板劫持
if (e.pointerType === 'mouse' && e.button !== 0) return;
drag = true; moved = false; sy = e.clientY;
sb = parseFloat(panel.style.bottom) || bottomReserve();
panel.style.transition = 'none'; // #1008：拖动期间关掉 bottom 过渡，保证跟手
try { el.setPointerCapture(e.pointerId); } catch (er) {}
e.preventDefault();
});
el.addEventListener('pointermove', (e) => {
if (!drag) return;
if (Math.abs(e.clientY - sy) > 6) moved = true;
if (!moved) return;
adjBottom = Math.max(0, Math.min(Math.round(window.innerHeight * 0.7), Math.round(sb + sy - e.clientY)));
applyAdjPos();
});
const up = () => {
if (!drag) return;
drag = false;
panel.style.transition = 'bottom .16s ease'; // #1008：松手恢复过渡（吸附/回自动位都是动画）
if (tapToOpen && !moved) { setMini(false); return; } // 胶囊：点一下＝展开
if (adjBottom != null && adjBottom <= bottomReserve() + 6) adjBottom = null; // 拖回自动位＝吸附复位
applyAdjPos();
};
el.addEventListener('pointerup', up);
el.addEventListener('pointercancel', () => { drag = false; });
el.style.cursor = 'grab';
}
function valElOf(k) { return panel ? panel.querySelector('[data-adj-val="' + k + '"]') : null; }
function sliderOf(k) { return panel ? panel.querySelector('[data-adj-slider="' + k + '"]') : null; }
function refreshVals() {
if (!panel || !window.mochiScreenAdj) return;
const cur = window.mochiScreenAdj.all();
AXES.forEach(ax => {
const el = valElOf(ax.k);
if (el) el.textContent = (cur[ax.k] > 0 ? '+' : '') + (cur[ax.k] || 0) + 'px';
const sl = sliderOf(ax.k);
if (sl) sl.value = cur[ax.k] || 0;
});
}
function applyAxis(ax, nv, silent) {
if (!window.mochiScreenAdj || !window.mochiScreenAdj.set(ax.k, nv)) return;
refreshVals();
if (!silent) toast(ax.name + ' ' + (nv > 0 ? '+' : '') + nv + 'px');
}
function buildPanel() {
panel = document.createElement('div');
panel.id = 'screen-adj-panel';
panel.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:96;max-height:40vh;background:var(--card-bg,#fff);background:color-mix(in srgb, var(--card-bg,#fff) 72%, transparent);color:var(--ink,#111);box-shadow:0 -6px 24px rgba(0,0,0,.18);border-radius:16px 16px 0 0;overflow-y:auto;overflow-x:hidden;padding:0 14px calc(14px + var(--mochi-safe-bottom,env(safe-area-inset-bottom,0px)));box-sizing:border-box;display:flex;flex-direction:column;gap:6px;transition:bottom .16s ease';
const grip = document.createElement('div');
grip.style.cssText = 'width:100%;height:20px;margin:2px 0 0;flex:none;background:linear-gradient(transparent 8px,var(--card-border,#ddd) 8px,var(--card-border,#ddd) 12px,transparent 12px)'; // #1534：触控区从 36×4 加大到整行 20px 高（手机上 4px 细条点不中＝用户感知「拖不动」），视觉细条仍居中
panel.appendChild(grip);
bindAdjDrag(grip, false);
elGrip = grip;
const head = document.createElement('div');
head.style.cssText = 'display:flex;flex-direction:column;gap:5px;flex:none;padding:2px 0 4px';
const headTop = document.createElement('div');
headTop.style.cssText = 'display:flex;align-items:center;gap:8px';
headTop.innerHTML = '<b style="font-size:14px;flex:1;min-width:0">屏幕适配微调</b><span style="font-size:11px;color:#666;flex:none">本机永久保存</span>';
head.appendChild(headTop);
bindAdjDrag(headTop, false); // #1534：拖标题行移动面板（与桌面美化「边看边调」同口径）
const headTool = document.createElement('div');
headTool.style.cssText = 'display:flex;align-items:center;gap:8px';
head.appendChild(headTool);
const headHint = document.createElement('span');
headHint.setAttribute('data-adj-draghint', '');
headHint.style.cssText = 'font-size:11px;color:#666;flex:1;min-width:0;line-height:1.3';
headHint.textContent = '按住这行标题上下拖＝把面板挪开';
headTool.appendChild(headHint);
const done = document.createElement('button');
done.textContent = '完成';
done.style.cssText = 'flex:none;border:none;background:#111;color:#fff;font-size:12px;font-weight:700;border-radius:99px;padding:6px 16px;cursor:pointer';
done.addEventListener('click', closePanel);
headTop.appendChild(done);
const holdBtn = document.createElement('button');
holdBtn.textContent = '按住看默认';
holdBtn.style.cssText = 'flex:none;border:1px solid var(--card-border,#ddd);background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);font-size:12px;border-radius:99px;padding:6px 12px;cursor:pointer';
let heldSnap = null;
const holdOn = function () {
if (heldSnap || !window.mochiScreenAdj) return;
heldSnap = window.mochiScreenAdj.all();
AXES.forEach(function (ax) { applyAxis(ax, 0, true); });
holdBtn.textContent = '松手恢复';
};
const holdOff = function () {
if (!heldSnap) return;
const snap = heldSnap; heldSnap = null;
AXES.forEach(function (ax) { applyAxis(ax, snap[ax.k] || 0, true); });
holdBtn.textContent = '按住看默认';
refreshVals();
};
holdBtn.addEventListener('pointerdown', holdOn);
['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { holdBtn.addEventListener(ev, holdOff); });
headTool.insertBefore(holdBtn, headHint);
const foldBtn = document.createElement('button');
foldBtn.textContent = '收起';
foldBtn.title = '收成一枚小胶囊（不挡底部导航/输入栏），切到桌面或聊天继续调';
foldBtn.style.cssText = 'flex:none;border:1px solid var(--card-border,#ddd);background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);font-size:12px;border-radius:99px;padding:6px 12px;cursor:pointer';
const adjBody = document.createElement('div');
adjBody.style.cssText = 'display:flex;flex-direction:column;gap:6px;flex:none';
elBody = adjBody;
foldBtn.addEventListener('click', () => { setMini(true); });
headTool.insertBefore(foldBtn, holdBtn);
panel.appendChild(head);
elHead = head;
bindAdjDrag(head, false); // grip 只有 4px 高，标题行才是主拖拽把手
const mini = document.createElement('div');
mini.setAttribute('data-adj-mini', '');
mini.style.cssText = 'display:none;align-items:center;gap:8px;font-size:13px;font-weight:700;white-space:nowrap';
mini.innerHTML = '<span style="font-size:13px;font-weight:800">适配</span><span data-adj-page style="font-weight:600;color:#888">桌面</span><span style="font-weight:500;font-size:11px;color:#999">点开调 ›</span>';
bindAdjDrag(mini, true);
panel.appendChild(mini);
elMini = mini;
const tip = document.createElement('div');
tip.setAttribute('data-adj-usage', '');
tip.style.cssText = 'font-size:11px;color:#666;flex:none;line-height:1.5';
tip.textContent = '想调哪一页，就点「正在调」旁边那一枚页签——切过去看现场（面板自动收成小胶囊）。下面滑杆按「哪一页生效」分三组，标着「你正在这一页」的那组才是当前页要调的；拖动当场生效、双击滑杆回默认 0。';
adjBody.appendChild(tip);
const ctx = document.createElement('div');
ctx.style.cssText = 'flex:none;display:flex;align-items:center;gap:8px;border:1px solid var(--card-border,#eee);border-radius:10px;padding:7px 10px;font-size:12px';
const ctxTxt = document.createElement('span');
ctxTxt.setAttribute('data-adj-ctx', '');
ctxTxt.style.cssText = 'flex:1;min-width:0;font-weight:600';
ctxTxt.textContent = '正在调：' + adjPageName();
ctx.appendChild(ctxTxt);
[['page-phone', '桌面'], ['chat', '聊天']].forEach(function (pair) {
const pb = document.createElement('button');
pb.setAttribute('data-adj-goto', pair[0]);
pb.setAttribute('aria-pressed', 'false');
pb.title = '切到「' + pair[1] + '」页看现场（面板自动收成小胶囊）';
pb.textContent = pair[1];
pb.style.cssText = 'flex:none;border:1px solid var(--card-border,#ddd);background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);font-size:12px;font-weight:600;border-radius:99px;padding:5px 14px;cursor:pointer';
pb.addEventListener('click', function () { goPage(pair[0]); });
ctx.appendChild(pb);
});
adjBody.appendChild(ctx);
const ctxHint = document.createElement('div');
ctxHint.setAttribute('data-adj-ctxhint', '');
ctxHint.style.cssText = 'font-size:11px;color:#666;flex:none;line-height:1.4;margin-top:-2px';
ctxHint.textContent = '点「桌面」或「聊天」切过去看现场（面板自动收成小胶囊），调完点胶囊展开继续。'; // syncPageSeg 随后按当前页改写
adjBody.appendChild(ctxHint);
try {
const sug = (window.mochiScreenFixSuggest ? window.mochiScreenFixSuggest() : []) || [];
if (sug.length) {
const srow = document.createElement('div');
srow.style.cssText = 'flex:none;display:flex;align-items:center;gap:8px;border:1px solid #d9a400;background:#fff8e0;color:#6b5200;font-size:11.5px;line-height:1.5;border-radius:10px;padding:8px 10px';
const stxt = document.createElement('span');
stxt.style.cssText = 'flex:1;min-width:0';
stxt.textContent = '诊断发现：' + sug.map(function (s) { return s.why; }).join('、');
srow.appendChild(stxt);
const sbtn = document.createElement('button');
sbtn.textContent = '一键修正';
sbtn.style.cssText = 'flex:none;border:none;background:#8a6d00;color:#fff;font-size:11.5px;font-weight:700;border-radius:99px;padding:5px 12px;cursor:pointer';
sbtn.addEventListener('click', function () {
let n = 0;
sug.forEach(function (s) { try { if (window.mochiScreenAdj.set(s.axis, s.delta)) n++; } catch (e) {} });
toast(n ? ('已按诊断应用 ' + n + ' 项修正') : '没有可应用的修正');
refreshVals();
if (srow.parentNode) srow.remove();
});
srow.appendChild(sbtn);
adjBody.appendChild(srow);
}
} catch (eSug) {}
const cur0 = window.mochiScreenAdj ? window.mochiScreenAdj.all() : {};
let lastGroup = '';
AXES.forEach(ax => {
if (ax.group !== lastGroup) {
lastGroup = ax.group;
const gh = document.createElement('div');
gh.setAttribute('data-adj-group', ax.group);
gh.style.cssText = 'flex:none;display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11px;font-weight:800;color:#444;padding-top:7px';
gh.textContent = AXIS_GROUPS[ax.group] || '';
const mine = document.createElement('span');
mine.setAttribute('data-adj-group-mine', '');
mine.style.cssText = 'display:none;background:#111;color:#fff;font-size:10px;font-weight:700;border-radius:99px;padding:1px 7px';
mine.textContent = '你正在这一页';
gh.appendChild(mine);
adjBody.appendChild(gh);
}
const row = document.createElement('div');
row.style.cssText = 'flex:none;border-top:1px solid var(--card-border,#eee);padding:7px 0';
const line = document.createElement('div');
line.style.cssText = 'display:flex;align-items:center;gap:8px';
const lbl = document.createElement('div');
lbl.style.cssText = 'flex:1;min-width:0;font-size:13px;font-weight:600';
lbl.innerHTML = ax.name + ' <span style="font-weight:400;color:#888;font-size:11px">（' + ax.min + '~' + ax.max + 'px）</span>';
line.appendChild(lbl);
const val = document.createElement('span');
val.setAttribute('data-adj-val', ax.k);
val.style.cssText = 'flex:none;min-width:52px;text-align:right;font-size:13px;font-weight:700;font-variant-numeric:tabular-nums';
line.appendChild(val);
row.appendChild(line);
const sub = document.createElement('div');
sub.style.cssText = 'font-size:10.5px;color:#999;line-height:1.4;margin:1px 0 3px';
sub.textContent = ax.hint;
if (ax.k === "h" && (function () { try { var md = window.mochiDevice; return !!(md && md.isAndroid && !md.isIOS); } catch (ePT) { return false; } })()) {
const ptag = document.createElement("span");
ptag.textContent = "iOS 专用（安卓上此轴无落点，拖了无变化属正常）";
ptag.style.cssText = "display:inline-block;margin-left:6px;font-size:10px;font-weight:700;color:#888;background:var(--card-border,#e9e9e9);border-radius:6px;padding:1px 6px;vertical-align:middle";
sub.appendChild(ptag);
}
row.appendChild(sub);
const rng = document.createElement('input');
rng.type = 'range';
rng.setAttribute('data-adj-slider', ax.k);
rng.min = ax.min; rng.max = ax.max; rng.step = 1;
rng.value = cur0[ax.k] || 0;
rng.style.cssText = 'width:100%;margin:0;accent-color:#111';
rng.addEventListener('input', () => {
applyAxis(ax, parseInt(rng.value, 10) || 0, true);
});
rng.addEventListener('dblclick', () => { applyAxis(ax, 0); });
row.appendChild(rng);
if (ax.k === 'kbgap') { // #1527：量程放到 ±240 后需要粗调/细调两档，否则小屏上一条长滑块很难落到某个整像素
const pad = document.createElement('div');
pad.style.cssText = 'display:flex;gap:6px;margin-top:4px';
[['-10', -10], ['-1', -1], ['+1', 1], ['+10', 10]].forEach(function (btn) {
const b2 = document.createElement('button');
b2.type = 'button'; b2.textContent = btn[0];
b2.style.cssText = 'flex:1;min-width:44px;padding:5px 0;border:1px solid var(--card-border,#ddd);background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);border-radius:6px;font-size:12px';
b2.addEventListener('click', function () {
const curV = parseInt(rng.value, 10) || 0;
const nv = Math.max(ax.min, Math.min(ax.max, curV + btn[1]));
applyAxis(ax, nv, true);
rng.value = nv;
});
pad.appendChild(b2);
});
row.appendChild(pad);
}
adjBody.appendChild(row);
});
const reset = document.createElement('button');
reset.textContent = '全部恢复默认（各轴归零）';
reset.style.cssText = 'flex:none;margin-top:6px;border:1px solid var(--card-border,#ddd);background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);font-size:12px;font-weight:600;border-radius:99px;padding:8px 0;cursor:pointer';
reset.addEventListener('click', () => {
AXES.forEach(ax => applyAxis(ax, 0, true));
toast('屏幕适配微调已全部恢复默认');
});
adjBody.appendChild(reset);
const MOCHI_ADJ_TAG = 'MCADJ1:';
const ADJ_CODE_MAP = { t: 'top', b: 'bottom', h: 'h', d: 'desk', s: 'shift', x: 'text', e: 'side' };
function adjCodeExport() {
const a = window.mochiScreenAdj ? window.mochiScreenAdj.all() : {};
const o = {};
Object.keys(ADJ_CODE_MAP).forEach(function (k) { o[k] = a[ADJ_CODE_MAP[k]] || 0; });
return MOCHI_ADJ_TAG + JSON.stringify(o);
}
function adjCodeImport(str) {
str = String(str || '');
const at = str.indexOf(MOCHI_ADJ_TAG);
if (at < 0) return -1;
const b0 = str.indexOf('{', at);
const b1 = str.lastIndexOf('}');
if (b0 < 0 || b1 <= b0) return -1;
let o = null;
try { o = JSON.parse(str.slice(b0, b1 + 1)); } catch (e) { return -1; }
if (!o || typeof o !== 'object') return -1;
let n = 0;
Object.keys(ADJ_CODE_MAP).forEach(function (k) {
if (o[k] !== undefined && window.mochiScreenAdj.set(ADJ_CODE_MAP[k], o[k])) n++;
});
return n;
}
const codeRow = document.createElement('div');
codeRow.style.cssText = 'flex:none;display:flex;gap:8px;margin-top:6px';
const expBtn = document.createElement('button');
expBtn.textContent = '复制适配码';
expBtn.style.cssText = 'flex:1;border:1px solid var(--card-border,#ddd);background:var(--btn-cancel-bg,#fafafa);color:var(--ink,#111);font-size:12px;font-weight:600;border-radius:99px;padding:8px 0;cursor:pointer';
expBtn.addEventListener('click', function () {
const code = adjCodeExport();
let settled = false;
const fin = function (ok) {
if (settled) return; settled = true;
toast(ok ? '适配码已复制，发给对方在本面板「导入适配码」粘贴' : '复制失败，请手动抄录：' + code);
};
try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(code).then(function () { fin(true); }, function () { fin(false); }); return; } } catch (e1) {}
try {
const ta = document.createElement('textarea');
ta.value = code;
ta.setAttribute('readonly', '');
ta.style.cssText = 'position:fixed;left:-9999px;top:0;width:10px;height:10px;opacity:0;';
document.body.appendChild(ta);
ta.select();
const ok2 = document.execCommand('copy');
window.mochiKillCopySelection && window.mochiKillCopySelection(ta);
document.body.removeChild(ta);
fin(!!ok2);
} catch (e2) { fin(false); }
});
codeRow.appendChild(expBtn);
const impBtn = document.createElement('button');
impBtn.textContent = '导入适配码';
impBtn.style.cssText = expBtn.style.cssText;
impBtn.addEventListener('click', function () {
window.openModal('导入适配码', '', function (v) {
const n = adjCodeImport(v);
if (n < 0) { toast('适配码无法识别——请让对方在「屏幕适配微调」里点「复制适配码」后整段发来'); return; }
refreshVals();
toast(n ? ('已应用对方适配码（' + n + ' 项生效）') : '适配码与本机现状一致，无需改动');
});
});
codeRow.appendChild(impBtn);
adjBody.appendChild(codeRow);
panel.appendChild(adjBody);
document.body.appendChild(panel);
setMini(false); // 每次新建都从展开态起步（落位自动摆到底部操作区之上）
watchAdjPages();
}
function closePanel() { if (panel) { panel.remove(); panel = null; unwindAdjPages(); } }
function gotoDeskTab() {
try { const t = document.querySelector('.tab[data-page="page-phone"]'); if (t) t.click(); } catch (e) {}
}
function goPage(which) {
try {
if (which === 'chat') { if (typeof window.enterChat === 'function') window.enterChat(); }
else gotoDeskTab();
} catch (e) {}
setMini(true);
applyAdjPos();
syncMiniLabel();
}
function openAdjPanel() {
if (!panel || !panel.isConnected) { panel = null; buildPanel(); }
else panel.hidden = false; // 安卓返回键走 tabs.js 只置 hidden，重开要显回来（防 zombie 面板）
applyAdjPos();
refreshVals();
syncMiniLabel();
}
window.mochiOpenScreenAdj = openAdjPanel;
const entry = document.getElementById('row-screen-adj');
if (entry) entry.addEventListener('click', function () { openAdjPanel(); gotoDeskTab(); });
const chatSetEntry = document.getElementById('cs-screen-adj');
if (chatSetEntry) chatSetEntry.addEventListener('click', openAdjPanel);
const decorEntry = document.getElementById('decor-fit');
if (decorEntry) decorEntry.addEventListener('click', () => {
try { if (window.exitDecor) window.exitDecor(); } catch (e) {} // 先退出装修模式再开面板，避免两层叠着看不清
openAdjPanel();
});
try {
window.addEventListener('resize', () => { applyAdjPos(); });
if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { if (panel) applyAdjPos(); });
} catch (e) {}
})();
function renderQuoteOfDay() {
const el = document.getElementById('love-quote');
if (!el) return;
const text = (window.getQuoteOfDay && window.getQuoteOfDay()) || '我偏爱你。';
el.textContent = window.taFit ? window.taFit(text) : text;
requestAnimationFrame(function () {
var fs = 13;
el.style.fontSize = fs + 'px';
while (el.scrollHeight > el.clientHeight + 1 && fs > 10) {
fs -= 0.5;
el.style.fontSize = fs + 'px';
}
});
try {
if (!window.xyBigWriteHold || !window.xyBigWriteHold(store, 'quote-history')) {
const today = fishToday();
const list = JSON.parse(store.get('quote-history') || '[]');
if (!list.length || list[0].date !== today) {
list.unshift({ date: today, text: text, ts: Date.now() });
store.set('quote-history', JSON.stringify(list));
}
}
} catch (e) {}
}
renderQuoteOfDay();
function relCat() {
const v = store.get('rel-cat');
return v === 'family' || v === 'friend' ? v : 'love';
}
function relRole() {
return (store.get('rel-role') || '').trim();
}
function relLabel() {
const c = relCat();
return c === 'family' ? '亲情纪念日' : c === 'friend' ? '友情纪念日' : '恋爱纪念日';
}
function updateLove() {
const start = normDateStr(store.get('love-start'));
const daysEl = document.getElementById('love-days');
const dateEl = document.getElementById('love-date');
const mDays = document.getElementById('mem-love-days');
const mDate = document.getElementById('mem-love-date');
const mNext = document.getElementById('mem-next');
const label = relLabel();
if (!start) {
if (daysEl) daysEl.textContent = '';
if (dateEl) dateEl.textContent = '';
if (mDays) mDays.textContent = '—';
if (mDate) mDate.textContent = '';
if (mNext) mNext.textContent = '请先设置' + label;
return;
}
const d = new Date(start + 'T00:00:00');
if (isNaN(d.getTime())) return;
const days = Math.max(1, Math.floor((new Date() - d) / 864e5));
const fmt = start.split('-').join('.');
const role = relRole();
const who = role ? '和' + role : '我们';
const tog = relCat() === 'love' ? '在一起' : '相识';
const base = fmt + ' 起 · ' + who + tog;
if (daysEl) daysEl.textContent = days + ' 天';
if (dateEl) dateEl.textContent = base;
if (mDays) mDays.textContent = days;
if (mDate) mDate.textContent = base;
const now = new Date();
const ann = new Date(now.getFullYear(), d.getMonth(), d.getDate());
if (ann.getTime() < now.getTime()) ann.setFullYear(ann.getFullYear() + 1);
const cd = Math.ceil((ann - now) / 864e5);
if (mNext) mNext.textContent = '还有 ' + cd + ' 天 · ' + (ann.getMonth() + 1) + ' 月 ' + ann.getDate() + ' 日';
}
updateLove();
const dateBtnTxt = document.getElementById('love-date-btn-txt');
const dateBtn = document.getElementById('love-date-btn');
function normDateStr(v) {
const s = String(v == null ? '' : v).trim();
let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(s);
if (!m) m = /^(\d{4})(\d{2})(\d{2})$/.exec(s);
if (!m) m = /^(\d{4})[./](\d{1,2})[./](\d{1,2})$/.exec(s);
if (!m) return '';
const y = +m[1], mo = +m[2], d = +m[3];
if (y < 1900 || y > 2999 || mo < 1 || mo > 12 || d < 1 || d > 31) return '';
const dt = new Date(y, mo - 1, d);
if (dt.getFullYear() !== y || dt.getMonth() !== mo - 1 || dt.getDate() !== d) return '';
return y + '-' + pad2(mo) + '-' + pad2(d);
}
function setLoveStart(v) {
const ds = normDateStr(v);
if (!ds) return false;
store.set('love-start', ds);
syncLoveDateBtn(ds);
updateLove();
try { renderDeskAnniv(); } catch (e) {}
return true;
}
function syncLoveDateBtn(val) {
if (!dateBtnTxt || !dateBtn) return;
const ds = normDateStr(val);
if (ds) {
const parts = ds.split('-');
dateBtnTxt.textContent = parts[0] + ' 年 ' + parts[1] + ' 月 ' + parts[2] + ' 日';
dateBtn.setAttribute('data-set', '1');
} else {
dateBtnTxt.textContent = '点击设置日期';
dateBtn.setAttribute('data-set', '0');
}
}
syncLoveDateBtn(store.get('love-start'));
if (dateBtn) dateBtn.addEventListener('click', openLoveDateModal);
const REL_ICONS = {
love: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7.5-4.7-9.3-9A5.3 5.3 0 0112 6.4a5.3 5.3 0 019.3 5.6c-1.8 4.3-9.3 9-9.3 9z"/></svg>',
family: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><path d="M9 22V12h6v10"/></svg>',
friend: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>'
};
function renderDeskRelIcon() {
const el = document.getElementById('deco-heart');
if (el) el.innerHTML = REL_ICONS[relCat()] || REL_ICONS.love;
}
function syncRelUI() {
const labelEl = document.getElementById('mem-love-label');
if (labelEl) labelEl.textContent = relLabel();
const row = document.getElementById('rel-type-row');
if (row) {
row.querySelectorAll('.mem-type-pill').forEach(b => {
b.classList.toggle('sel', b.getAttribute('data-rel') === relCat());
});
}
const roleInput = document.getElementById('rel-role-input');
if (roleInput && roleInput.value !== (store.get('rel-role') || '')) roleInput.value = store.get('rel-role') || '';
renderDeskRelIcon();
}
const relRow = document.getElementById('rel-type-row');
if (relRow) {
relRow.addEventListener('click', (e) => {
const b = e.target.closest('.mem-type-pill');
if (!b) return;
store.set('rel-cat', b.getAttribute('data-rel'));
syncRelUI();
updateLove();
renderDeskAnniv();
});
}
const roleInput = document.getElementById('rel-role-input');
if (roleInput) {
let roleTimer = null;
const saveRole = () => {
store.set('rel-role', (roleInput.value || '').trim());
updateLove();
};
roleInput.addEventListener('change', saveRole);
roleInput.addEventListener('input', () => {
clearTimeout(roleTimer);
roleTimer = setTimeout(saveRole, 400);
});
}
syncRelUI();
function getExtras() {
try { return JSON.parse(store.get('mem-extras') || '[]'); } catch (e) { return []; }
}
function saveExtras(list) { store.set('mem-extras', JSON.stringify(list)); }
function renderExtras() {
const list = document.getElementById('mem-extra-list');
if (!list) return;
const extras = getExtras();
list.innerHTML = '';
extras.forEach((it, i) => {
const d = document.createElement('div');
d.className = 'mem-extra';
const target = new Date(it.date + 'T00:00:00');
if (isNaN(target.getTime())) return;
const diff = Math.round((target.getTime() - Date.now()) / 864e5);
const isCount = it.type === 'count' || diff > 0;
const label = isCount
? (diff > 0 ? '还有 ' + diff + ' 天' : '就是今天')
: '已 ' + Math.abs(diff) + ' 天';
const fmt = it.date.split('-').join('.');
d.innerHTML =
'<span class="me-name">' + it.name + '</span>' +
'<span class="me-date">' + fmt + '</span>' +
'<span class="me-days' + (isCount ? ' count' : '') + '">' + label + '</span>' +
'<button class="me-del">✕</button>';
d.querySelector('.me-del').addEventListener('click', () => {
const ex = getExtras();
ex.splice(i, 1);
saveExtras(ex);
renderExtras();
});
list.appendChild(d);
});
}
const memAdd = document.getElementById('mem-add');
if (memAdd) {
memAdd.addEventListener('click', openMemAddModal);
}
let memMask = null;      // 添加纪念日弹层单例
let memSelDate = '';     // 选中日期 'YYYY-MM-DD'
let memSelType = 'auto'; // auto/ann/count
const mvYM = { y: 0, m: -1 }; // 弹层当前查看的年/月（m=-1 表示「本月」，首帧落到当前年月）
function pad2(n) { return n < 10 ? '0' + n : '' + n; }
function memToday() {
const d = new Date();
return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}
const MEM_CAL_NAV_HTML =
'<div class="mem-cal-nav">' +
'<button class="mem-cal-btn" data-nav="-12" title="上一年"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px"><path d="M11 17l-5-5 5-5"/><path d="M18 17l-5-5 5-5"/></svg></button>' +
'<button class="mem-cal-btn" data-nav="-1" title="上个月"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px"><path d="M15 18l-6-6 6-6"/></svg></button>' +
'<span class="mem-cal-title"></span>' +
'<button class="mem-cal-btn" data-nav="1" title="下个月"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px"><path d="M9 18l6-6-6-6"/></svg></button>' +
'<button class="mem-cal-btn" data-nav="12" title="下一年"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px"><path d="M13 7l5 5-5 5"/><path d="M6 7l5 5-5 5"/></svg></button>' +
'</div>';
function memCalPaint(panel, ym, selDate, onPick) {
while (ym.m < 0) { ym.m += 12; ym.y--; }
while (ym.m > 11) { ym.m -= 12; ym.y++; }
const title = panel.querySelector('.mem-cal-title');
const grid = panel.querySelector('.mem-cal-grid');
if (!title || !grid) return;
title.textContent = ym.y + ' 年 ' + (ym.m + 1) + ' 月';
const days = new Date(ym.y, ym.m + 1, 0).getDate();
const startWd = new Date(ym.y, ym.m, 1).getDay();
const wds = ['日', '一', '二', '三', '四', '五', '六'];
const t = memToday();
let html = wds.map(w => '<span class="mem-cal-wd">' + w + '</span>').join('');
for (let i = 0; i < startWd; i++) html += '<span class="mem-cal-cell blank"></span>';
for (let d = 1; d <= days; d++) {
const ds = ym.y + '-' + pad2(ym.m + 1) + '-' + pad2(d);
html += '<span class="mem-cal-cell' + (ds === t ? ' today' : '') + (ds === selDate ? ' sel' : '') + '" data-d="' + ds + '">' + d + '</span>';
}
grid.innerHTML = html;
grid.querySelectorAll('.mem-cal-cell[data-d]').forEach(cell => {
cell.addEventListener('click', () => { onPick(cell.getAttribute('data-d')); });
});
}
function memCalNavBind(panel, ym, onChange) {
panel.querySelectorAll('.mem-cal-btn').forEach(b => b.addEventListener('click', () => {
ym.m += parseInt(b.getAttribute('data-nav'), 10) || 0;
while (ym.m < 0) { ym.m += 12; ym.y--; }
while (ym.m > 11) { ym.m -= 12; ym.y++; }
onChange();
}));
}
function renderMemCal() {
if (!memMask) return;
if (mvYM.m < 0) { const now = new Date(); mvYM.y = now.getFullYear(); mvYM.m = now.getMonth(); }
memCalPaint(memMask, mvYM, memSelDate, (d) => { memSelDate = d; renderMemCal(); });
}
function closeMemAdd() {
if (memMask) memMask.hidden = true;
}
function openMemAddModal() {
if (!memMask) {
memMask = document.createElement('div');
memMask.id = 'mem-add-mask';
memMask.className = 'mg-mask';
memMask.innerHTML =
'<div class="mg-panel mem-add-panel">' +
'<div class="mg-head"><span>添加纪念日 / 倒数日</span><button class="mg-close">✕</button></div>' +
'<input type="text" class="mem-add-input" placeholder="名称（如：在一起一周年 / 生日）" maxlength="24">' +
'<div class="mem-cal">' + MEM_CAL_NAV_HTML + '<div class="mem-cal-grid"></div></div>' +
'<div class="mem-type-row">' +
'<button class="mem-type-pill sel" data-type="auto">自动</button>' +
'<button class="mem-type-pill" data-type="ann">纪念日</button>' +
'<button class="mem-type-pill" data-type="count">倒数日</button>' +
'</div>' +
'<div class="mem-type-hint">未来日期自动按倒数日显示，过去日期按纪念日显示</div>' +
'<div class="mem-add-foot">' +
'<button class="mem-add-cancel">取消</button>' +
'<button class="mem-add-ok">添加</button>' +
'</div>' +
'</div>';
document.body.appendChild(memMask);
memMask.querySelector('.mg-close').addEventListener('click', closeMemAdd);
memMask.addEventListener('click', (e) => { if (e.target === memMask) closeMemAdd(); });
memMask.querySelector('.mem-add-cancel').addEventListener('click', closeMemAdd);
memCalNavBind(memMask, mvYM, renderMemCal);
memMask.querySelectorAll('.mem-type-pill').forEach(b => b.addEventListener('click', () => {
memSelType = b.getAttribute('data-type');
memMask.querySelectorAll('.mem-type-pill').forEach(x => x.classList.toggle('sel', x === b));
}));
memMask.querySelector('.mem-add-ok').addEventListener('click', () => {
const nameInput = memMask.querySelector('input.mem-add-input');
const name = (nameInput.value || '').trim();
if (!name) { nameInput.focus(); toast('请填写名称'); return; }
if (!memSelDate) { toast('请选择日期'); return; }
const type = memSelType === 'auto'
? (new Date(memSelDate + 'T00:00:00').getTime() > Date.now() ? 'count' : 'ann')
: memSelType;
const ex = getExtras();
ex.push({ name: name, date: memSelDate, type: type });
saveExtras(ex);
renderExtras();
closeMemAdd();
});
}
memMask.hidden = false;
memSelDate = memToday();
memSelType = 'auto';
const nameInput = memMask.querySelector('input.mem-add-input');
nameInput.value = '';
memMask.querySelectorAll('.mem-type-pill').forEach(x => x.classList.toggle('sel', x.getAttribute('data-type') === 'auto'));
mvYM.y = 0; mvYM.m = -1;
renderMemCal();
setTimeout(() => nameInput.focus(), 80);
}
let memDateMask = null;
let mdSel = '';
const mdYM = { y: 0, m: 0 };
function renderMemDateCal() {
if (!memDateMask) return;
memCalPaint(memDateMask, mdYM, mdSel, (d) => { mdSel = d; renderMemDateCal(); });
}
function closeMemDateModal() { if (memDateMask) memDateMask.hidden = true; }
function openLoveDateModal() {
if (!memDateMask) {
memDateMask = document.createElement('div');
memDateMask.id = 'mem-date-mask';
memDateMask.className = 'mg-mask';
memDateMask.innerHTML =
'<div class="mg-panel mem-add-panel">' +
'<div class="mg-head"><span>选择日期</span><button class="mg-close">✕</button></div>' +
'<div class="mem-cal">' + MEM_CAL_NAV_HTML + '<div class="mem-cal-grid"></div></div>' +
'<div class="mem-type-hint">‹ › 按月换，‹‹ ›› 按年换；点日期选中后按「确定」</div>' +
'<div class="mem-add-foot">' +
'<button class="mem-add-cancel">取消</button>' +
'<button class="mem-add-ok">确定</button>' +
'</div>' +
'</div>';
document.body.appendChild(memDateMask);
memCalNavBind(memDateMask, mdYM, renderMemDateCal);
memDateMask.querySelector('.mg-close').addEventListener('click', closeMemDateModal);
memDateMask.addEventListener('click', (e) => { if (e.target === memDateMask) closeMemDateModal(); });
memDateMask.querySelector('.mem-add-cancel').addEventListener('click', closeMemDateModal);
memDateMask.querySelector('.mem-add-ok').addEventListener('click', () => {
if (!setLoveStart(mdSel)) { toast('日期没选上，请再点一次'); return; }
closeMemDateModal();
});
}
const cur = normDateStr(store.get('love-start')) || memToday();
mdSel = cur;
const cp = cur.split('-');
mdYM.y = +cp[0]; mdYM.m = +cp[1] - 1;
memDateMask.hidden = false;
renderMemDateCal();
}
const memApp = document.querySelector('.app[data-app="memory"]');
const memPage = document.getElementById('page-memory');
if (memApp && memPage) {
memApp.addEventListener('click', () => {
const editing = Array.from(document.querySelectorAll('.app-grid')).some(g => g.classList.contains('editing'));
if (editing) return;
updateLove();
renderExtras();
document.querySelectorAll('.page').forEach(p => p.hidden = true);
memPage.hidden = false;
});
}
const memBack = document.getElementById('mem-back');
if (memBack) {
memBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const phonePage = document.getElementById('page-phone');
if (phonePage) phonePage.hidden = false;
});
}
const resetRow = document.getElementById('row-reset');
if (resetRow) {
resetRow.addEventListener('click', () => {
if (window.openModal) {
window.openModal('确认清除所有本地数据？（头像、昵称、背景、图标、纪念日、打卡、聊天记录、字卡、音乐、设置）', '', () => {
try { window.__resetting = true; } catch (e) {}
const BARE_KEYS = ['divine-history', 'xy-home-v2:age-confirmed'];
const wipeAppKeys = function () {
try {
Object.keys(localStorage)
.filter(k => k.indexOf('xy-home-v2:') === 0 || BARE_KEYS.indexOf(k) >= 0)
.forEach(k => localStorage.removeItem(k));
} catch (e) {}
};
wipeAppKeys();
try { sessionStorage.removeItem('xy-ls-big-migrated'); } catch (e) {}
const idbClear = function () {
const destroy = (window.idbDestroy && window.idbDestroy()) || Promise.resolve(false);
return destroy.then(ok => ok ? true : ((window.idbClearAll && window.idbClearAll()) || Promise.resolve(false)));
};
const idbDone = idbClear();
if (window.caches && caches.keys) {
try {
caches.keys().then(ks => Promise.all(ks.map(k => caches.delete(k)))).catch(() => {});
} catch (e) {}
}
idbDone.then(() => { wipeAppKeys(); try { location.reload(); } catch (e) {} });
}, { noInput: true });
}
});
}
const checkin = document.querySelector('.checkin');
if (checkin) {
const btn = checkin.querySelector('.ck-btn');
function syncCheckinBtn() {
if (store.get('checkin') === fishToday()) {
btn.textContent = '✓ 已打卡';
btn.classList.add('done');
} else {
btn.textContent = '打卡';
btn.classList.remove('done');
}
}
syncCheckinBtn();
try {
document.addEventListener('mochi-restore-done', function () { try { syncCheckinBtn(); updateFishDays(); } catch (e) {} });
document.addEventListener('mochi-wrj-heal', function () { try { syncCheckinBtn(); updateFishDays(); } catch (e) {} });
} catch (e) {}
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
checkin.addEventListener('click', () => {
if (btn.classList.contains('done')) {
toast('今天已经打过卡啦');
return;
}
btn.textContent = '✓ 已打卡';
btn.classList.add('done');
store.set('checkin', fishToday()); // 存日期，便于识别是哪天打的卡
logFish();
const days = getFishLog().length;
toast('打卡成功！已摸鱼 ' + days + ' 天');
});
}
const weDays = document.getElementById('weekend-days');
const weCount = document.getElementById('weekend-count');
const weFish = document.getElementById('weekend-fish');
if (weDays) {
const day = new Date().getDay(); // 0=日 6=六
let daysTo = (6 - day + 7) % 7;   // 距周六
if (day === 6 || day === 0) {
weDays.textContent = '今天是周末';
} else {
weDays.textContent = '离周末还有 ' + daysTo + ' 天';
}
}
function fishDayKey() {
const d = new Date();
return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}
function fishDayLog() {
try { return JSON.parse(store.get('fish-day-add') || '[]'); } catch (e) { return []; }
}
function saveFishDayLog(list) { store.set('fish-day-add', JSON.stringify(list)); }
function dayVal(k) { return parseInt(store.get(k) || '0', 10) || 0; }
function todayMine() { return dayVal('day-fish-' + fishDayKey()); }
function todayTa() { return dayVal('day-fish-ta-' + fishDayKey()); }
function fishWorkOn(key) {
try {
const v = window.replyCfg ? window.replyCfg()[key] : undefined;
return v === undefined ? true : v === 1;
} catch (e) { return true; }
}
function addFish(addMine, addTa) {
if (!fishWorkOn('fish-en')) return;
const key = fishDayKey();
if (addMine) {
store.set('day-fish-' + key, String(todayMine() + addMine));
store.set('fish-total', String((dayVal('fish-total') || 0) + addMine));
}
if (addTa) {
store.set('day-fish-ta-' + key, String(todayTa() + addTa));
store.set('fish-total-ta', String((dayVal('fish-total-ta') || 0) + addTa));
}
const list = fishDayLog();
const ex = list.find(x => x.date === key);
if (ex) { ex.mine += addMine || 0; ex.ta += addTa || 0; }
else list.push({ date: key, mine: addMine || 0, ta: addTa || 0 });
if (list.length > 365) list.splice(0, list.length - 365);
saveFishDayLog(list);
}
window.addFishPts = function (addMine, addTa) {
try { addFish(addMine || 0, addTa || 0); } catch (e) {}
try { syncFishUI(); } catch (e) {}
};
(function () {
if (store.get('fish-migrated')) return;
try {
const oldMine = parseInt(store.get('weekend-fish') || '0', 10) || 0;
const oldTa = parseInt(store.get('weekend-fish-ta') || '0', 10) || 0;
if (!store.get('fish-total') && oldMine) store.set('fish-total', String(oldMine));
if (!store.get('fish-total-ta') && oldTa) store.set('fish-total-ta', String(oldTa));
let oldLog = [];
try { oldLog = JSON.parse(store.get('fish-day-log') || '[]'); } catch (e) {}
if (Array.isArray(oldLog) && oldLog.length) {
const days = [];
let prevMine = 0, prevTa = 0;
const parseDay = (s) => {
const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s || ''));
if (!m) return NaN;
return Date.parse(m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) + 'T00:00:00');
};
const byDate = (a, b) => (parseDay(a.date) || 0) - (parseDay(b.date) || 0);
oldLog.slice().sort(byDate).forEach(x => {
const m = parseInt(x.mine || '0', 10) || 0;
const t = parseInt(x.ta || '0', 10) || 0;
days.push({ date: x.date, mine: Math.max(0, m - prevMine), ta: Math.max(0, t - prevTa) });
prevMine = m; prevTa = t;
});
const list = fishDayLog(); // 新格式（迁移前为空）
const map = {};
list.forEach(x => { map[x.date] = x; });
days.forEach(x => {
if (map[x.date]) { map[x.date].mine += x.mine; map[x.date].ta += x.ta; }
else map[x.date] = x;
});
const merged = Object.keys(map).map(k => map[k]).sort((a, b) => (parseDay(a.date) || 0) - (parseDay(b.date) || 0)).slice(-365);
saveFishDayLog(merged);
const key = fishDayKey();
const today = merged.find(x => x.date === key);
if (today) {
store.set('day-fish-' + key, String(dayVal('day-fish-' + key) + (today.mine || 0)));
store.set('day-fish-ta-' + key, String(dayVal('day-fish-ta-' + key) + (today.ta || 0)));
}
} else {
const key = fishDayKey();
if (oldMine) store.set('day-fish-' + key, String(oldMine));
if (oldTa) store.set('day-fish-ta-' + key, String(oldTa));
}
store.set('fish-migrated', '1');
} catch (e) {}
})();
function workDayLog() {
try { return JSON.parse(store.get('work-day-add') || '[]'); } catch (e) { return []; }
}
function saveWorkDayLog(list) { store.set('work-day-add', JSON.stringify(list)); }
function todayWorkMine() { return dayVal('day-work-' + fishDayKey()); }
function todayWorkTa() { return dayVal('day-work-ta-' + fishDayKey()); }
function addWork(addMine, addTa) {
if (!fishWorkOn('work-en')) return;
const key = fishDayKey();
if (addMine) {
store.set('day-work-' + key, String(todayWorkMine() + addMine));
store.set('work-total', String((dayVal('work-total') || 0) + addMine));
}
if (addTa) {
store.set('day-work-ta-' + key, String(todayWorkTa() + addTa));
store.set('work-total-ta', String((dayVal('work-total-ta') || 0) + addTa));
}
const list = workDayLog();
const ex = list.find(x => x.date === key);
if (ex) { ex.mine += addMine || 0; ex.ta += addTa || 0; }
else list.push({ date: key, mine: addMine || 0, ta: addTa || 0 });
if (list.length > 365) list.splice(0, list.length - 365);
saveWorkDayLog(list);
}
const weMineEl = document.getElementById('weekend-mine');
const weMineName = document.getElementById('weekend-mine-name');
if (weMineName) {
const myName = store.get('lbl-user') || '我';
const lab = weMineName.querySelectorAll('.pair i');
if (lab.length >= 2) { lab[0].textContent = myName + ' 摸鱼值'; lab[1].textContent = myName + ' 工作值'; }
}
if (weMineEl) {
weMineEl.textContent = todayMine();
}
if (weFish) {
const COMBO_WIN = 2500;
let comboLast = 0, comboRun = 0, runMax = 0, runTimer = null;
let recent = []; // 最近点击时间戳（反向抓包判定）
let weComboEl = null;
function comboBest() {
try {
const o = JSON.parse(store.get('fish-combo-best') || 'null');
const dk = fishDayKey();
if (o && o.d === dk) return { today: o.t || 0, best: o.b || 0 };
return { today: 0, best: (o && o.b) || 0 };
} catch (e) { return { today: 0, best: 0 }; }
}
function comboBestSave(today, best) {
store.set('fish-combo-best', JSON.stringify({ d: fishDayKey(), t: today, b: best }));
}
function comboShow(n) {
if (!n) { if (weComboEl) weComboEl.classList.remove('on'); return; }
if (!weComboEl) {
weComboEl = document.createElement('span');
weComboEl.className = 'we-combo';
weFish.parentNode.appendChild(weComboEl);
}
weComboEl.textContent = '连击 ×' + n;
weComboEl.classList.add('on');
}
function runEnd() {
if (runMax >= 3) {
const cb = comboBest();
if (runMax > cb.best) {
comboBestSave(Math.max(runMax, cb.today), runMax);
toast('连击新纪录 ×' + runMax + '！');
if (window.renderFishHistory) window.renderFishHistory();
}
}
comboRun = 0; runMax = 0; comboShow(0);
}
window.getFishComboBest = function () { return comboBest(); };
weFish.addEventListener('click', () => {
const now = Date.now();
recent = recent.filter(t => now - t < 90 * 1000);
recent.push(now);
let caughtCd = 0;
try { caughtCd = parseInt(store.get('fish-caught-me:last') || '0', 10) || 0; } catch (e) {}
if (recent.length >= 8 && now - caughtCd > 10 * 60 * 1000 && Math.random() < 0.45 && window.openModal) {
store.set('fish-caught-me:last', String(now));
recent = [];
comboRun = 0; runMax = 0; comboShow(0);
addWork(1, 0); // 被抓包：这次算打工，不进摸鱼
syncFishUI();
const taName = store.get('lbl-partner') || 'TA';
const tease = [
'点这么快，老板就在身后吧？这次给你记成工作值啦。',
'被抓包了！摸鱼太频繁会被发现的——这条先算打工。',
'『你刚才是不是在疯狂点？』——嗯，被看见了。这次记工作值。',
'摸鱼要有节奏感。连续猛点会被抓的，这条算你打工。'
][Math.floor(Math.random() * 4)];
if (window.addFishCatchRecord) {
try { window.addFishCatchRecord('ta', tease); } catch (e) {}
}
window.openModal('被 ' + taName + ' 抓包了！', '', () => {}, {
noInput: true,
staticText: (window.taFit ? window.taFit(tease) : tease) + '\n\n本次点击已改为 工作值 +1'
});
return;
}
comboRun = (now - comboLast <= COMBO_WIN) ? comboRun + 1 : 1;
comboLast = now;
runMax = Math.max(runMax, comboRun);
const pts = comboRun >= 3 ? 2 : 1; // 第 3 连起翻倍
addFish(pts, 0);
comboShow(comboRun);
clearTimeout(runTimer);
runTimer = setTimeout(runEnd, COMBO_WIN + 100);
if (weCount) weCount.textContent = todayMine();
if (weMineEl) weMineEl.textContent = todayMine();
if (window.logFish) window.logFish();
});
}
const weTaEl = document.getElementById('weekend-ta');
const weTaName = document.getElementById('weekend-ta-name');
if (weTaName) {
const name = store.get('lbl-partner') || 'TA';
const lab = weTaName.querySelectorAll('.pair i');
if (lab.length >= 2) { lab[0].textContent = name + ' 摸鱼值'; lab[1].textContent = name + ' 工作值'; }
}
function syncFishUI() {
const mine = todayMine();
const ta = todayTa();
if (weMineEl) weMineEl.textContent = mine;
if (weTaEl) weTaEl.textContent = ta;
if (weCount) weCount.textContent = mine;
const wMine = todayWorkMine();
const wTa = todayWorkTa();
const weWorkMine = document.getElementById('weekend-work');
const weWorkTa = document.getElementById('weekend-work-ta');
if (weWorkMine) weWorkMine.textContent = wMine;
if (weWorkTa) weWorkTa.textContent = wTa;
const myName = store.get('lbl-user') || '我';
const taName = store.get('lbl-partner') || 'TA';
if (weMineName) {
const lm = weMineName.querySelectorAll('.pair i');
if (lm.length >= 2) { lm[0].textContent = myName + ' 摸鱼值'; lm[1].textContent = myName + ' 工作值'; }
}
if (weTaName) {
const lt = weTaName.querySelectorAll('.pair i');
if (lt.length >= 2) { lt[0].textContent = taName + ' 摸鱼值'; lt[1].textContent = taName + ' 工作值'; }
}
if (window.renderFishHistory) window.renderFishHistory();
if (window.renderWorkHistory) window.renderWorkHistory();
}
if (weTaEl) {
syncFishUI();
setInterval(() => {
try {
if (document.hidden) return; // v3.5.127：后台不累计摸鱼/打工值
if (window.pomoFocusActive && window.pomoFocusActive()) {
let awm = 0, awt = 0;
if (Math.random() * 100 < 60) awm = 1 + Math.floor(Math.random() * 10);
if (Math.random() * 100 < 60) awt = 1 + Math.floor(Math.random() * 10);
if (awm || awt) { addWork(awm, awt); syncFishUI(); }
return;
}
let addMine = 0, addTa = 0, addWM = 0, addWT = 0;
if (Math.random() * 100 < 60) addTa = 1 + Math.floor(Math.random() * 10);
if (Math.random() * 100 < 60) addMine = 1 + Math.floor(Math.random() * 10);
if (Math.random() * 100 < 60) addWT = 1 + Math.floor(Math.random() * 10);
if (Math.random() * 100 < 60) addWM = 1 + Math.floor(Math.random() * 10);
if (addMine || addTa) addFish(addMine, addTa);
if (addWM || addWT) addWork(addWM, addWT);
syncFishUI();
} catch (e) {}
}, 60000);
}
window.getFishHistory = function () { return fishDayLog().slice().reverse(); };
window.getFishTotals = function () {
return { mine: dayVal('fish-total'), ta: dayVal('fish-total-ta') };
};
window.getWorkHistory = function () { return workDayLog().slice().reverse(); };
window.getWorkTotals = function () {
return { mine: dayVal('work-total'), ta: dayVal('work-total-ta') };
};
const licRow = document.getElementById('row-license');
if (licRow) {
licRow.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const licPage = document.getElementById('page-license');
if (licPage) licPage.hidden = false;
});
}
const licBack = document.getElementById('lic-back');
if (licBack) {
licBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const setPage = document.getElementById('page-setting');
if (setPage) setPage.hidden = false;
});
}
const aboutRow = document.getElementById('row-about');
if (aboutRow) {
aboutRow.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const aboutPage = document.getElementById('page-about');
if (aboutPage) aboutPage.hidden = false;
});
}
const aboutBack = document.getElementById('about-back');
if (aboutBack) {
aboutBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const setPage = document.getElementById('page-setting');
if (setPage) setPage.hidden = false;
});
}
(function initAboutInfo() {
const bind = (id, fn) => {
const el = document.getElementById(id);
if (el) el.addEventListener('click', fn);
};
const open = (title, text, opts, cb) => {
if (!window.openModal) return;
window.openModal(title, '', cb || function () {}, Object.assign({ noInput: true, staticText: text }, opts || {}));
};
bind('row-changelog', () => {
const el = document.getElementById('about-ver-val');
const ver = (el && el.textContent.trim()) || '（未知）';
open('版本与更新',
'当前版本：' + ver + '\n\n有新版本时会自动换到（切后台/重开时生效），也可点下方按钮立即检查并刷新到最新。\n\n更新只替换程序文件，本机的聊天记录、字卡、头像、壁纸、音乐等数据全部保留，不会被清除。\n\n作者已决定月底停更：之后不再维护更新（详见开屏公告）。\n\n本次更新了哪些内容：以开屏公告为准（公告可在线更新，每次上线会写在里面）。',
{ okText: '知道了', pills: [{ label: '检查更新（刷新到最新）', value: 'ok' }], pillSubmit: true },
(v) => { if (v === 'ok' && typeof window.mochiRefreshNow === 'function') window.mochiRefreshNow(); });
});
bind('row-opensource', () => {
document.querySelectorAll('.page').forEach(p => { p.hidden = true; });
const aboutPage = document.getElementById('page-about');
if (aboutPage) aboutPage.hidden = false;
});
bind('row-privacy', () => {
open('隐私与数据安全',
'本站是纯本地应用：无后端、无账号、无需联网，你的聊天记录、字卡、头像、壁纸、音乐等全部数据只保存在本机浏览器存储里（localStorage + IndexedDB），作者看不到、也不会收集或上传。\n\n请留意：卸载应用或清除浏览器数据会一并删除本机数据且无法找回——唯一可靠的防线是定期「导出数据」完整备份。\n\niOS Safari 等可能被系统自动清空存储，建议常导出完整备份。\n\n「应用锁」「开屏问答门」用于防旁人日常偷看；数据存于本机，懂技术的人仍可读取本机数据。');
});
bind('row-contact', () => {
open('联系作者 / 反馈',
'作者只有两个账号：小红书 @言序（1842523578）、抖音 @言序（58334080131）。\n\n作者以前不常看抖音（最近开始看），账号主要用于发布本站链接；2026.10.30 起本站链接与代码库链接禁止二传，只能从作者本人主页获取。本站完全免费，任何收费均为诈骗。\n\n作者已决定月底停更：之后不再答疑、不再帮看 bug；网站仍开源免费，代码可自行下载修改。\n\n遇到问题建议先看「使用说明」，并用 信息诊断 →「设备兼容诊断」一键复制本机环境信息再反馈。');
});
bind('row-faq-app', () => {
open('关于“会不会做成 App”',
'不会做。原因：网站功能非常多——如果功能少还好说，功能太多的情况下，做成 App 可能出现的 Bug 只会更多，而且和设备、浏览器一样存在适配问题：不同手机的屏幕、系统、性能都不一样，要做到所有手机都适配，Bug 可能需要全部重写一遍。更何况本站已永久停更，不会再有开发，我也没有这种精力和金钱。');
});
bind('row-faq-app2', () => {
open('关于“自己转 App 使用”',
'类似“一个木函”那种链接转应用的方式，没有我的原代码，本质是浏览器套壳，不是真正的 App，反而可能出现非常多的适配问题。所以不如直接浏览器使用，体验更稳定。\n\n替代方案：「浏览器 → 安装快捷方式到手机桌面」是可以正常使用的（PWA 方式，还能开全屏，效果最接近真正的 App）。');
});
bind('row-faq-addcard', () => {
open('怎么添加字卡',
'本站的系统预设字卡都是补充类和小功能衍生字卡，关于个人使用得根据个人情况添加 mj 聊天字卡。\n\n聊天、写信、朋友圈 添加 自定义字卡里的【公用字卡】和【专享字卡】即可。');
});
bind('row-faq-fullscreen', () => {
open('全屏模式失效',
'如果你是把浏览器切到后台，再切回来，全屏会失效——这是浏览器限制，只能手动重新开全屏。\n\n或者可以使用“浏览器安装快捷方式到手机桌面”的方式使用，这样可以全屏。\n\n但注意：手机自身顶部栏是手机系统限制，需要自己手动开全屏模式隐藏，且切到后台后同样会失效。');
});
bind('row-faq-preset', () => {
open('系统预设字卡与功能设置',
'建议打开使用。（我自己用是默认全开）\n\n初衷就是为了不限制梦角表达，如果关掉，反而限制了它，和基础传讯网站没什么差别——正是因为以前接触的字卡传讯类型太简单才做的。\n\n建议先全部打开使用，再根据个人适应情况调整。');
});
bind('row-faq-noacct', () => {
open('关于「没有账号、不会自动同步」',
'本站没有账号系统（不用注册、不用登录），也没有云端——你的数据只存在【这台手机 + 这个浏览器】的本地存储里。两个直接后果：\n① 两台手机（或两个浏览器）之间不会自动同步，A 上的聊天记录不会出现在 B 上；\n② 换机 / 换浏览器时数据不会自己跟过去，必须靠「导出数据」→ 在新设备「导入数据」搬运一次。\n\n想换设备：先在旧设备 设置 → 通用 →「导出数据」导出完整备份，再在新设备 设置 → 通用 →「导入数据」导入。\n\n同一台手机上，浏览器直接打开 和「添加到桌面」后的图标也各自独立（见「浏览器和桌面图标是两份数据」）。');
});
bind('row-faq-twostore', () => {
open('浏览器和桌面图标是两份数据',
'「浏览器直接打开本站」和「添加到主屏幕 / 桌面后从图标打开」是两份彼此独立的存储：在一个入口存的数据，另一个入口看不到——这不是数据丢了。\n\n常见表现：装到桌面后打开发现是空的 / 两个入口聊天记录对不上。\n\n原因：iPhone 的主屏幕应用与 Safari、部分安卓浏览器（如 Edge）与它的桌面应用，各用各自的存储空间，互不相通。\n\n怎么处理：\n① 固定用一个入口，不要换来换去；\n② 想换入口：先在旧入口 设置 → 通用 →「导出数据」导出，再到新入口 设置 → 通用 →「导入数据」导入；\n③ iPhone 推荐「添加到主屏幕」后用桌面图标（不受 Safari 7 天清空规则限制，见关于段顶部提示）。');
});
bind('row-faq-notify', () => {
open('锁屏 / 后台收不到消息、通知不弹？',
'本站是网页、不是原生 App，消息与通知受浏览器 / 系统限制，不是网站坏了。按下面查：\n\n① 页面完全关掉后，普通网页无法自己醒来——需要到 设置 → 系统 打开「后台保活」并开启「离线消息提醒」；仅部分安卓浏览器（Chromium 系，如 Chrome / Edge）支持「离线消息提醒」，且要允许「通知」权限。\n② iPhone：Safari / 网页拿不到系统通知，关掉页面后不会再弹——可改用应用内的「桌面消息弹窗」横幅（需页面开着）。\n③ 省电 / 电池优化 / 后台限制会冻结网页导致不弹：把浏览器加入电池优化白名单、允许后台运行。\n④ 通知权限被拒：到系统设置里给浏览器打开「通知」权限。\n\n结论：想尽量稳定收到——安卓用 Chrome / Edge 并打开「后台保活」＋「后台弹窗」；iPhone 别指望关掉页面还能收通知（系统限制）。完整排查步骤见 设置 → 系统 →「后台弹窗」行的「功能说明」，或点该行右侧「测试」一键体检。');
});
bind('row-faq-st-lose', () => {
open('数据为什么会自己没（先看这条）',
'先把最重要的话说在前面：本站没有服务器、没有云端账号，你的全部数据（聊天记录、字卡、头像、壁纸、音乐、设置）只保存在【这台手机 + 这个浏览器】的本地存储里。所以浏览器或系统清理数据时，本站会跟着一起被清——这是所有网页共同的设备限制，不是本站坏了，也不是有人删了你的数据。\n\n常见的会清掉数据的操作（都属正常机制）：\n① 手动「清除浏览器数据 / 清理缓存」：勾选了「网站数据 / Cookie」就会把本站一起删掉；\n② 手机管家 / 安全中心的「一键清理」「清理加速」「释放空间」：很多手机会把浏览器存的网站数据当垃圾扫掉；\n③ 浏览器自己的自动清理：设了「退出时清除浏览数据」或「定期自动移除网站数据」（iPhone Safari 有类似选项）；存储空间紧张时，浏览器也会优先清掉不常用网站的数据；\n④ iPhone 的 Safari：网站数据可能被系统回收清空；长时间（约 7 天以上）完全不打开，系统也有权自动清——所以 iPhone 要定期打开用一用 + 定期备份；\n⑤ 卸载 / 重装浏览器、手机恢复出厂或系统大更新、换机换浏览器——本地数据跟着没。\n\n没做上面任何操作却突然丢、还高频反复丢，才需要怀疑是 bug（见「丢数据了，怎么判断是不是 bug」）。防丢的唯一办法＝定期导出备份（见「怎么备份与恢复」）。');
});
bind('row-faq-st-perm', () => {
open('浏览器的存储权限与设置怎么开',
'浏览器要被允许「保存网站数据」，本站才能存东西；同时要关掉一切「自动清除」类开关。逐项检查（不同浏览器版本名称略有差异）：\n\n【iPhone · Safari】手机设置 → Safari →「网站数据」保持允许；若看到「30 天后自动移除网站数据」类开关请关闭；不要用无痕浏览常驻。\n\n【安卓 · Chrome / Edge】浏览器 设置 → 网站设置 → 存储 / 网站数据：保持允许，不要选「退出时清除」类选项。\n\n【安卓 · 国产自带浏览器（小米 / 华为 / OPPO / vivo / 夸克等）】本就不建议用（兼容问题多，见开屏「浏览器兼容提醒」）；一定要用的话，进浏览器设置找到「清除浏览数据 / 自动清理」相关项，关掉「退出时 / 定期自动清除」。\n\n【手机清理类 App（清理管家 / 安全中心等）】把浏览器加入清理白名单，或关掉对浏览器的自动清理——否则每次「一键清理」都可能把数据当垃圾扫掉。\n\n一句话总结：允许网站保存数据 + 关掉所有「自动清除 / 定期清除」开关。\n\n自查方法：本站能记住你的设置、刷新后聊天记录还在，就说明存储权限是通的。');
});
bind('row-faq-st-incog', () => {
open('为什么不能用无痕模式',
'无痕模式（有的浏览器叫「隐私模式」「隐身模式」「InPrivate」）的设计就是【关掉就全部清空】：关掉无痕窗口的那一刻，你在里面产生的所有网站数据——聊天记录、字卡、设置——被浏览器全部删除，一样不留，也无法找回。\n\n所以：\n① 绝对不要用无痕 / 隐私模式打开本站；\n② 每次进入本站时看一眼浏览器顶部——无痕模式的窗口是深色的，Chrome / Safari 都有明显的「无痕 / 隐私」标识；\n③ 在无痕模式里用过的数据关掉就没，这是浏览器的正常设计，不是 bug，也找不回。\n\n正确做法：用正常（普通）模式打开本站 + 定期导出备份。');
});
bind('row-faq-st-backup', () => {
open('怎么备份与恢复（唯一防线）',
'备份＝把全部数据导出成一个文件，存到浏览器清不到的地方。这是防丢的唯一可靠防线，其它都没用（本机不保留任何自动备份副本）。\n\n【怎么做】设置 → 通用 →「导出数据」→ 选「完整备份」→ 把文件保存好。\n\n【存到哪】不要只留在浏览器的下载记录里——发送到微信收藏 / 文件夹 / 云盘 / 电脑，至少一份存在浏览器外面；文件不要改名弄丢后缀。\n\n【多久一次】建议每周一次；大量聊天 / 加了很多字卡之后；以及每次看到「有新版本」要刷新之前，都先导一次。\n\n【怎么恢复】换机或数据丢失后：装好本站 → 设置 → 通用 →「导入数据」→ 选备份文件 → 按完整备份覆盖恢复，等恢复完成提示后再操作。\n\n【换设备 / 换浏览器】数据不会自动跟过去（本站无云端不同步），全靠备份文件搬家：新设备导入一次即可。\n\n【两个入口不互通】浏览器直接打开 和 桌面快捷方式，是两份独立存储——固定用一个入口；非要换，先在旧入口导出、再到新入口导入。');
});
bind('row-faq-st-bug', () => {
open('丢数据了，怎么判断是不是 bug',
'先自查——数据丢失最常见的原因不是 bug，是设备限制（详见「数据为什么会自己没」）。按顺序自查：\n\n① 想一想最近有没有：清过浏览器数据 / 缓存、用过手机管家一键清理、开过无痕模式、卸载重装过浏览器、恢复出厂 / 系统大更新、换过手机或浏览器、把手机给别人动过；\n② 打开其它常用网站，看登录状态还在不在：其它网站也被退出 / 被清了＝浏览器数据被清过，不是本站 bug；\n③ 看丢的范围：全部没了多半是浏览器层被清；只有个别消息或个别功能不对，才更像程序问题；\n④ 换过入口吗：浏览器打开和桌面快捷方式数据不互通，另一个入口里可能还在。\n\n都排除了、且是高频反复丢，才按疑似 bug 处理。');
});
})();
(function () {
const page = document.getElementById('page-storage');
if (!page) return;
const row = document.getElementById('row-storage-view');
const back = document.getElementById('storage-back');
const G = 'xy-home-v2:';
const CAT_MEDIA = '媒体池（图片去重）';
const DIAG_KEYS = [
'xy-home-v2:__diag-errs',
'xy-home-v2:__diag-errs-seen',
'xy-home-v2:__diag-env',
'xy-home-v2:__diag-lt',
'xy-home-v2:__diag-net',
'xy-home-v2:__diag-tap',
'xy-home-v2:__diag-deskperf'
];
function fmtBytes(n) {
if (n == null || isNaN(n)) return '(未知)';
if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
if (n >= 1024) return (n / 1024).toFixed(1) + ' KB';
return n + ' B';
}
function deskNames() {
const map = {};
try {
(window.getContacts ? window.getContacts() : []).forEach(function (c) {
if (c && c.id) map[c.id] = c.name || c.id;
});
} catch (e) {}
return map;
}
function labelKey(k, names) {
const tail = String(k).slice(G.length);
const i = tail.indexOf(':');
if (i > 0) {
const cid = tail.slice(0, i);
if (names[cid]) return names[cid] + ' · ' + (tail.slice(i + 1) || cid);
}
return tail || String(k);
}
function catOf(tail) {
if (!tail) return '其他';
if (tail.indexOf('__diag-') === 0) return '错误诊断记录';
if (tail.indexOf('music-file:') >= 0) return '本地音乐';
if (/^media:[0-9a-f]{32}$/.test(tail)) return CAT_MEDIA;
if (tail.indexOf('__last-backup') >= 0 || tail.indexOf('__last-backup-remind') >= 0) return '系统设置';
if (tail.indexOf('psync-') >= 0) return '后台同步缓存';
if (tail.indexOf('__big-idx') >= 0 || tail.indexOf('__ls-dirty') >= 0) return '数据索引';
if (/^(__layout-pref|ver-update-ack-ts|__edge-backup-hint-done|__quota_probe__)$/.test(tail)) return '系统设置';
if (/^(contacts|active-contact|migrated-v1)$/.test(tail)) return '联系人/桌面';
if (/^incoming-last:/.test(tail)) return '查岗/TA互动';
const m = /^(?:[^:]+:)?(.*)$/.exec(tail);
const base = m ? m[1] : tail;
if (base === 'chat-msgs') return '聊天记录';
if (base === 'group-chat-msgs') return '群聊记录';
if (/^memo-app-/.test(base)) return '备忘录';
if (base === 'reply-settings' || base === 'chat-settings') return '聊天设置';
if (/^(ta-checkin|checkin-|ckq-|incoming-|desk-checkin-en|desk-call-en|desk-freq-mode|ta-ask|ta-invite|ti-last-id|ta-cc-state|interact-card-last|invite-ask-history|reply-gc-)/.test(base)) return '查岗/TA互动';
if (/^(loc-|loc-lib-|loc-sense)/.test(base)) return '定位/轨迹';
if (/^(cal-|first-use-date|quote-history|memo-|today-mood-|mood-history|memo-history|day-fish-|day-work-)/.test(base)) return '日历/每日留言';
if (/^(cc-groups|cc-groups-public|default-cards|quote-cards|reply-|fav-|ta-mood|poke-|emoji-|my-emoji-groups|rps-score|mh-|rc-enabled|mc-enabled|chat-count)/.test(base)) return '字卡/回复/收藏';
if (/^divine-/.test(base)) return '占卜';
if (/^mail-/.test(base)) return '信箱';
if (/^feed-/.test(base)) return '朋友圈';
if (/^(records-|anniversary|myarc|myarc-cur)/.test(base)) return '纪念/统计/档案';
if (/^(decision-|gdec-)/.test(base)) return '帮我决定';
if (/^accounting-/.test(base)) return '记账';
if (/^period-/.test(base)) return '经期';
if (/^(garden-|plant-)/.test(base)) return '花园';
if (base === 'room-data') return '房间';
if (/^drift-/.test(base)) return '漂流瓶';
if (/^(gift-|giftbox|rp-|market-|wallet)/.test(base)) return '礼物/红包';
if (/^cjian-/.test(base)) return '梦角档案';
if (/^fishing-/.test(base)) return '钓鱼';
if (/^(brick-|c4-|ms-|ml2_coin|pong-|snake-|memory-|breakout-)/.test(base)) return '小游戏';
if (/^music-/.test(base)) return '音乐';
if (/^(avatar-|cs-avatar-|lbl-)/.test(base)) return '头像/昵称';
if (/^(cs-|sysmsg-|more-|desk-msg-en|chat-unread|hide-ta-sticker)/.test(base)) return '聊天设置';
if (/^(phone-bg|page-bg|card-bg|desk-bg|desk-image-src-|chat-bg|wallpaper|widget-|bg-blur|bg-mask-op|beauty-|chat-beauty-schemes|theme-mode|accent-color|desk-images|desk-texts|desk-countdowns)/.test(base)) return '桌面美化/壁纸';
if (/^(call-|sfx-)/.test(base)) return '通话/音效';
if (/^(fullscreen-|fs-edge-guard)/.test(base)) return '全屏';
if (/^(bg-keepalive|bg-notify)/.test(base)) return '后台保持/通知';
return '设置与其他';
}
function lsStats() {
const cats = {};
let total = 0, count = 0, otherSize = 0, otherCount = 0;
try {
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (!k) continue;
const mine = k.indexOf(G) === 0;
const sz = (k.length + String(localStorage.getItem(k) || '').length) * 2;
if (!mine) { otherSize += sz; otherCount++; continue; }
total += sz; count++;
const c = catOf(k.slice(G.length));
if (!cats[c]) cats[c] = { n: 0, size: 0, keys: [] };
cats[c].n++; cats[c].size += sz;
if (cats[c].keys.length < 20) cats[c].keys.push(k);
}
} catch (e) {}
return { cats: cats, total: total, count: count, otherSize: otherSize, otherCount: otherCount };
}
function idbStats(onProgress, cb) {
const listFn = window.idbListKeys || window.idbGetAllKeys;
if (!listFn) { cb(null); return; }
Promise.resolve(listFn()).then(function (keys) {
if (keys === null || keys === undefined) { cb(null); return; }
const cats = {};
const list = (keys || []).filter(function (k) { return String(k || '').indexOf(G) === 0; });
list.forEach(function (k) {
const c = catOf(String(k).slice(G.length));
if (!cats[c]) cats[c] = { n: 0, size: 0, keys: [] };
cats[c].n++;
if (cats[c].keys.length < 20) cats[c].keys.push(String(k));
});
const measure = function (v) {
let sz = 0;
try {
if (v instanceof Blob) sz = v.size;
else if (v instanceof ArrayBuffer) sz = v.byteLength;
else if (typeof v === 'string') sz = v.length * 2;
else if (v !== undefined && v !== null) sz = JSON.stringify(v).length * 2;
} catch (e) { sz = 0; }
return sz;
};
if (!window.idbGetMany) { cb({ cats: cats, count: list.length, total: 0 }); return; }
const BATCH = 80;
let pos = 0, total = 0, done = 0;
function nextBatch() {
if (pos >= list.length) { cb({ cats: cats, count: list.length, total: total }); return; }
const batch = list.slice(pos, pos + BATCH);
pos += batch.length;
window.idbGetMany(batch).then(function (map) {
batch.forEach(function (k) {
const sz = measure(map[k]);
const c = catOf(String(k).slice(G.length));
if (cats[c]) cats[c].size += sz;
total += sz;
});
done += batch.length;
try { if (onProgress) onProgress(done, list.length); } catch (e) {}
setTimeout(nextBatch, 0);
}).catch(function () { done += batch.length; setTimeout(nextBatch, 0); });
}
setTimeout(nextBatch, 0);
}).catch(function () { cb(null); });
}
function pctOf(size, total) {
if (!total) return '0%';
const p = size / total * 100;
if (p >= 10) return Math.round(p) + '%';
if (p >= 0.1) return p.toFixed(1) + '%';
return '<0.1%';
}
function renderCatTable(lsCats, idbCats, idbFailed) {
const el = document.getElementById('st-cat');
if (!el) return;
const all = {};
const add = function (map) {
if (!map) return;
Object.keys(map).forEach(function (c) {
if (!all[c]) all[c] = { n: 0, size: 0, keys: [] };
all[c].n += map[c].n; all[c].size += map[c].size;
(map[c].keys || []).forEach(function (kk) { if (all[c].keys.length < 20) all[c].keys.push(kk); });
});
};
add(lsCats); add(idbCats);
const rows = Object.keys(all).map(function (c) {
return { name: c, n: all[c].n, size: all[c].size, keys: all[c].keys };
}).sort(function (a, b) { return b.size - a.size; });
el.innerHTML = '';
if (idbFailed) {
const w = document.createElement('div');
w.className = 'storage-cat-warn';
w.textContent = '⚠ IndexedDB 键清单这次没读到（是读不到，不是库里没有），下面只统计了 localStorage，重进本页面可再试一次。';
el.appendChild(w);
}
if (!rows.length) {
const h = document.createElement('div');
h.className = 'storage-hint';
h.textContent = '暂未统计到数据。';
el.appendChild(h);
return;
}
const names = deskNames();
const total = rows.reduce(function (s, r) { return s + r.size; }, 0);
const max = rows[0].size || 1;
const mkRow = function (name, n, size, subText, noBar) {
const d = document.createElement('div');
d.className = 'storage-cat-row' + (subText ? ' has-keys' : '');
d.innerHTML = '<div class="storage-cat-line"><span class="storage-cat-name"></span><span class="storage-cat-num"></span><span class="storage-cat-size"></span></div>' +
(noBar ? '' : '<div class="storage-cat-bar"><i></i></div>');
d.querySelector('.storage-cat-name').textContent = name;
d.querySelector('.storage-cat-num').textContent = n + ' 键 · ' + pctOf(size, total);
d.querySelector('.storage-cat-size').textContent = fmtBytes(size);
if (!noBar) d.querySelector('.storage-cat-bar i').style.width = Math.max(1.5, Math.round(Math.sqrt(size / max) * 100)) + '%';
if (subText) {
const sub = document.createElement('div');
sub.className = 'storage-cat-keys';
sub.textContent = subText;
d.appendChild(sub);
}
return d;
};
const top = rows.slice(0, 5);
const rest = rows.slice(5);
top.forEach(function (r) {
const listed = (r.keys || []).length;
let subText = listed ? r.keys.map(function (k) { return labelKey(k, names); }).join('、') : '';
if (r.n > listed) subText += (subText ? '｜' : '') + '共 ' + r.n + ' 个键，仅列前 ' + listed + ' 个';
el.appendChild(mkRow(r.name, r.n, r.size, subText));
});
if (rest.length) {
const rn = rest.reduce(function (s, r) { return s + r.n; }, 0);
const rs = rest.reduce(function (s, r) { return s + r.size; }, 0);
el.appendChild(mkRow('其他 ' + rest.length + ' 项合计', rn, rs,
rest.map(function (r) { return r.name + ' ' + fmtBytes(r.size); }).join('、'), true));
}
}
function diagSummary() {
let items = 0, bytes = 0, errs = 0;
try {
DIAG_KEYS.forEach(function (k) {
const v = localStorage.getItem(k);
if (v) { items++; bytes += (k.length + v.length) * 2; }
});
const o = JSON.parse(localStorage.getItem(DIAG_KEYS[0]) || '[]');
if (Array.isArray(o)) errs = o.length;
} catch (e) {}
return { items: items, bytes: bytes, errs: errs };
}
function renderDiagCount() {
const el = document.getElementById('st-err');
if (!el) return;
const d = diagSummary();
el.textContent = (d.items ? d.items + ' 项缓存' : '无缓存') + (d.errs ? ' · ' + d.errs + ' 条错误' : '') + (d.items ? ' · 约 ' + fmtBytes(d.bytes) : '');
}
function renderStorage() {
const quotaEl = document.getElementById('st-quota');
let quotaInfo = null;
const idbState = { total: undefined, count: 0 };
if (quotaEl && navigator.storage && navigator.storage.estimate) {
navigator.storage.estimate().then(function (r) {
quotaInfo = { usage: (r && r.usage) || 0, quota: (r && r.quota) || 0 };
if (quotaEl) quotaEl.textContent = fmtBytes(quotaInfo.usage) + ' / ' + fmtBytes(quotaInfo.quota) +
(quotaInfo.quota ? '（占 ' + pctOf(quotaInfo.usage, quotaInfo.quota) + '）' : '');
renderSelf();
}).catch(function () { if (quotaEl) quotaEl.textContent = '读取失败'; });
} else if (quotaEl) quotaEl.textContent = '接口不可用';
const ls = lsStats();
const lsEl = document.getElementById('st-ls');
if (lsEl) lsEl.textContent = fmtBytes(ls.total) + '（' + ls.count + ' 键）';
const musicEl = document.getElementById('st-music');
if (musicEl) musicEl.textContent = '统计中…（IndexedDB）';
const mediaEl = document.getElementById('st-media');
if (mediaEl) mediaEl.textContent = '统计中…（IndexedDB）';
const otherEl = document.getElementById('st-other');
if (otherEl) otherEl.textContent = ls.otherCount ? fmtBytes(ls.otherSize) + '（' + ls.otherCount + ' 键）' : '无';
const selfEl = document.getElementById('st-self');
const renderSelf = function () {
if (!selfEl) return;
const t = idbState.total;
if (t === undefined) { selfEl.textContent = fmtBytes(ls.total) + '（IndexedDB 统计中…）'; return; }
if (t === null) { selfEl.textContent = fmtBytes(ls.total) + '（不含 IndexedDB，见下方告警）'; return; }
selfEl.textContent = fmtBytes(ls.total + t) + '（' + ls.count + ' + ' + idbState.count + ' 键' +
(quotaInfo && quotaInfo.quota ? '，占浏览器配额 ' + pctOf(ls.total + t, quotaInfo.quota) : '') + '）';
};
renderSelf();
const idbEl = document.getElementById('st-idb');
if (idbEl) idbEl.textContent = '统计中…';
renderCatTable(ls.cats, null, false);
idbStats(function (done, totalN) {
if (idbEl) idbEl.textContent = '统计中…（' + done + '/' + totalN + '）';
}, function (res) {
if (idbEl) idbEl.textContent = res ? fmtBytes(res.total) + '（' + res.count + ' 键）' : '读取失败（未计入合计）';
idbState.total = res ? res.total : null;
idbState.count = res ? res.count : 0;
renderSelf();
renderCatTable(ls.cats, res ? res.cats : null, !res);
if (musicEl) {
const m = (res && res.cats && res.cats['本地音乐']) ? res.cats['本地音乐'].size : 0;
musicEl.textContent = res ? fmtBytes(m) : '读取失败（未计入）';
}
if (mediaEl) {
const mc = (res && res.cats && res.cats[CAT_MEDIA]) ? res.cats[CAT_MEDIA] : null;
mediaEl.textContent = res ? (mc ? fmtBytes(mc.size) + '（' + mc.n + ' 条）' : '空') : '读取失败（未计入）';
}
});
renderDiagCount();
renderPersist();
renderOtherSlim();
}
function clearDiag() {
DIAG_KEYS.forEach(function (k) {
try { localStorage.removeItem(k); } catch (e) {}
try { if (window.idbDelete) window.idbDelete(k); } catch (e) {}
});
try { if (window.mochiRefreshDiagBadge) window.mochiRefreshDiagBadge(); } catch (e) {}
renderDiagCount();
try { if (typeof toast === 'function') toast('错误诊断记录已清理'); } catch (e) {}
}
const clearBtn = document.getElementById('st-clear-err');
if (clearBtn) {
clearBtn.addEventListener('click', function () {
if (window.openModal) {
window.openModal('确认清理错误诊断记录？', '', function () {
clearDiag();
}, {
noInput: true,
staticText: '将删除最近错误、环境变化、长任务卡顿、网络失败、交互轨迹等诊断缓存（__diag-*）。清理后诊断角标归零，不影响聊天、字卡、头像、音乐等任何业务数据。'
});
} else {
clearDiag();
}
});
}
const goMusicBtn = document.getElementById('st-goto-music');
if (goMusicBtn) {
goMusicBtn.addEventListener('click', function () {
const app = document.querySelector('.app[data-app="music"]');
if (app) {
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
try { app.click(); } catch (e) {}
} else {
if (window.openModal) window.openModal('找不到音乐入口', '', null, { noInput: true, staticText: '请回到桌面，点右上角「音乐」进入播放器，再点 ⚙ 设置 → 清理本地音频缓存。' });
}
});
}
const gcBtn = document.getElementById('st-media-gc');
if (gcBtn) {
gcBtn.addEventListener('click', function () {
const orphanEl = document.getElementById('st-media-orphan');
if (!window.mochiMediaGC || !window.mochiMediaGCApply) {
if (window.openModal) window.openModal('本环境不支持', '', null, { noInput: true, staticText: '媒体池扫描需要安全上下文（HTTPS）与 IndexedDB 支持，当前环境不可用。' });
return;
}
const oldTxt = gcBtn.textContent;
gcBtn.disabled = true;
gcBtn.textContent = '扫描中… 0/?';
try { if (typeof toast === 'function') toast('开始扫描：需通读聊天记录，大库约需一两分钟，请留在本页'); } catch (eT0) {}
window.mochiMediaGC(function (done, total) {
gcBtn.textContent = '扫描中… ' + done + '/' + total;
}).then(function (rep) {
gcBtn.disabled = false;
gcBtn.textContent = oldTxt;
if (orphanEl) orphanEl.textContent = (rep && rep.ok) ? (rep.orphans.length ? fmtBytes(rep.bytes) + '（' + rep.orphans.length + ' 条）' : '无孤儿，池很干净') : ((rep && rep.reason) || '扫描失败');
if (!rep || !rep.ok) {
if (window.openModal) window.openModal('扫描未完成', '', null, { noInput: true, staticText: (rep && rep.reason || '未知原因') + '\n\n没有删除任何内容，稍后存储空闲时可再试。' });
return;
}
if (!rep.orphans.length) { if (typeof toast === 'function') toast('没有孤儿媒体，无需清理'); return; }
if (window.openModal) {
window.openModal('删除孤儿媒体？', '', function () {
gcBtn.disabled = true;
window.mochiMediaGCApply(rep.orphans).then(function (n) {
gcBtn.disabled = false;
if (orphanEl) orphanEl.textContent = '已清理 ' + n + ' 条，可重新扫描核对';
if (typeof toast === 'function') toast('已清理 ' + n + ' 条孤儿媒体，释放约 ' + fmtBytes(rep.bytes));
}).catch(function () { gcBtn.disabled = false; });
}, {
noInput: true,
staticText: '扫描到 ' + rep.orphans.length + ' 条不再被任何聊天记录/收藏引用的池内图片（约 ' + fmtBytes(rep.bytes) + '）。删除只影响媒体池副本，聊天记录与收藏本身不动；删除不可撤销，建议先导出备份。'
});
}
}).catch(function () {
gcBtn.disabled = false;
gcBtn.textContent = oldTxt;
if (orphanEl) orphanEl.textContent = '扫描异常';
if (window.openModal) window.openModal('扫描异常', '', null, { noInput: true, staticText: '孤儿媒体扫描中途出错，没有删除任何内容。\n\n可稍后重试；若反复出现请到「关于/诊断」导出诊断信息报障。' });
});
});
}
const covBtn = document.getElementById('st-media-cov-btn');
if (covBtn) {
covBtn.addEventListener('click', function () {
const covEl = document.getElementById('st-media-cov');
if (!window.mochiMediaCoverage) {
if (window.openModal) window.openModal('本环境不支持', '', null, { noInput: true, staticText: '图片核对需要安全上下文（HTTPS）与 IndexedDB 支持，当前环境不可用。' });
return;
}
const oldTxt = covBtn.textContent;
covBtn.disabled = true;
covBtn.textContent = '核对中… 0/?';
try { if (typeof toast === 'function') toast('开始核对：需通读聊天记录，大库约需一两分钟，请留在本页'); } catch (eT1) {}
window.mochiMediaCoverage(function (done, total, label) {
covBtn.textContent = '核对中… ' + done + '/' + total + (label ? '（' + label + '）' : '');
}).then(function (rep) {
covBtn.disabled = false;
covBtn.textContent = oldTxt;
if (!rep || !rep.ok) {
if (covEl) covEl.textContent = '核对失败';
if (window.openModal) window.openModal('核对未完成', '', null, { noInput: true, staticText: ((rep && rep.reason) || '未知原因') + '\n\n没有改动任何数据，稍后存储空闲时可再试。' });
return;
}
if (covEl) covEl.textContent = rep.referenced + ' 张图 / 池内 ' + rep.inPool + (rep.missing ? '（缺 ' + rep.missing + '）' : '');
const tpl = [];
if (!rep.missing) {
tpl.push('聊天/收藏/群聊引用的 ' + rep.referenced + ' 张图全部在池内，数据链完好。');
tpl.push('若界面上仍有「图片缺失」占位，通常是渲染缓存问题：返回聊天页让图片重新渲染即可自愈；仍不显示可重启页面（关掉再打开）。');
} else if (rep.inPool === 0) {
tpl.push('当前设备媒体池里没有任何图片数据——聊天里引用的 ' + rep.referenced + ' 张图全部缺失。');
tpl.push('这几乎可以断定是导入的备份未包含图片数据（旧「只备份文字」或源头设备本就没池数据）。恢复办法：找一台还有这些图片的源头设备，在它上面导出「完整备份」（导出时选完整/全部，不要选「只备份文字」），再在本机导入。');
} else {
tpl.push('聊天/收藏/群聊引用 ' + rep.referenced + ' 张图，媒体池里只有 ' + rep.inPool + ' 张，缺失 ' + rep.missing + ' 张。');
tpl.push('说明本机池数据不完整。可先点下方「重建媒体池（图片自愈）」：用本机还留存的原图副本（字卡库/收藏/头像库/备份快照等）按内容哈希把缺失池条目补回；补不回的图片才需要从有完整图片的源头设备重新导出「完整备份」（不要选「只备份文字」）再导入。');
}
tpl.push('提示：图片数据本身无法在手机上凭空生成，代码只能保证「备份带全图→导入后自愈」的链路可靠。');
if (window.openModal) {
window.openModal('图片核对结果', '', null, { noInput: true, staticText: tpl.join('\n') });
}
}).catch(function () {
covBtn.disabled = false;
covBtn.textContent = oldTxt;
if (covEl) covEl.textContent = '核对异常';
if (window.openModal) window.openModal('核对异常', '', null, { noInput: true, staticText: '图片核对中途出错，没有改动任何数据。\n\n可稍后重试；若反复出现请到「关于/诊断」导出诊断信息报障。' });
});
});
}
const rbBtn = document.getElementById('st-media-rebuild-btn');
if (rbBtn) {
rbBtn.addEventListener('click', function () {
const rbEl = document.getElementById('st-media-rebuild');
if (!window.mochiMediaRebuild) {
if (window.openModal) window.openModal('本环境不支持', '', null, { noInput: true, staticText: '媒体池重建需要安全上下文（HTTPS）与 IndexedDB 支持，当前环境不可用。' });
return;
}
const oldTxt = rbBtn.textContent;
const doRebuild = function () {
rbBtn.disabled = true;
rbBtn.textContent = '重建中… 准备';
try { if (typeof toast === 'function') toast('开始重建：扫描+哈希校验，大库约需几分钟，请留在本页'); } catch (eT2) {}
window.mochiMediaRebuild(function (done, total, label) {
rbBtn.textContent = '重建中… ' + (label || '准备') + (total ? ' ' + done + '/' + total : '');
}).then(function (rep) {
rbBtn.disabled = false;
rbBtn.textContent = oldTxt;
if (!rep || !rep.ok) {
if (rbEl) rbEl.textContent = '重建失败';
if (window.openModal) window.openModal('重建未完成', '', null, { noInput: true, staticText: ((rep && rep.reason) || '未知原因') + '\n\n没有改动任何数据，稍后存储空闲时可再试。' });
return;
}
if (rbEl) rbEl.textContent = '补回 ' + rep.written + ' 张' + (rep.writeFail ? '（' + rep.writeFail + ' 张写失败）' : '');
const tpl = [];
tpl.push('本机池内原有 ' + rep.poolN + ' 条（有效 ' + rep.validN + '、缺失/空串 ' + rep.brokenN + '）。');
tpl.push('本机扫描到 ' + rep.foundN + ' 张存留原图（约 ' + fmtBytes(rep.bytes) + '），其中 ' + rep.alreadyOk + ' 张池里本来就有，新补回 ' + rep.written + ' 条池条目' + (rep.writeFail ? '，' + rep.writeFail + ' 条写入失败（存储繁忙，可稍后再点一次重建）' : '') + '。');
if (rep.written > 0) {
tpl.push('已补回的部分：回到聊天/字卡库即可看到图片恢复（当前页面会自动刷新占位图）。');
} else {
tpl.push('没有可补回的条目——本机池本身完整，或存留原图与缺失令牌对不上。');
}
tpl.push('仍显示「图片丢失」的图 = 本机已没有任何该图副本，只能从有完整图片的源头设备导出「完整备份」（不要选「只备份文字」）再导入恢复。');
if (window.openModal) window.openModal('媒体池重建结果', '', null, { noInput: true, staticText: tpl.join('\n') });
}).catch(function () {
rbBtn.disabled = false;
rbBtn.textContent = oldTxt;
if (rbEl) rbEl.textContent = '重建异常';
if (window.openModal) window.openModal('重建异常', '', null, { noInput: true, staticText: '媒体池重建中途出错，没有改动任何数据。\n\n可稍后重试；若反复出现请到「关于/诊断」导出诊断信息报障。' });
});
};
if (window.openModal) {
window.openModal('重建媒体池（图片自愈）？', '', function () {
doRebuild();
}, {
noInput: true, okText: '开始重建',
staticText: '本机聊天/收藏里的图片以「令牌」引用媒体池（IndexedDB）。若池条目缺失或被旧备份剥成空串，图片会显示「图片丢失」。\n\n重建 = 扫描本机还留存的原图副本（字卡库/收藏/表情分组/头像库/壁纸/备份快照等），按内容哈希把缺失的池条目补回。\n\n· 只补缺失/空串条目，不覆盖任何有效数据，不删除任何数据；\n· 补得回多少取决于本机还留有多少原图副本；补不回的仍需源头设备完整备份；\n· 大库扫描需要一些时间，期间请保持页面打开。'
});
} else {
doRebuild();
}
});
}
function scanOtherLS() {
const rows = [];
let size = 0;
try {
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (!k || k.indexOf(G) === 0) continue;
const sz = (k.length + String(localStorage.getItem(k) || '').length) * 2;
rows.push({ k: k, sz: sz });
size += sz;
}
} catch (e) {}
rows.sort(function (a, b) { return b.sz - a.sz; });
return { rows: rows, size: size };
}
function renderOtherSlim() {
const el = document.getElementById('st-other-slim');
const btn = document.getElementById('st-slim-other');
const lst = document.getElementById('st-other-slim-list');
if (!el) return;
const o = scanOtherLS();
el.textContent = o.rows.length ? fmtBytes(o.size) + '（' + o.rows.length + ' 键）' : '无';
btn.hidden = !o.rows.length;
btn.textContent = o.rows.length ? '一键清理（' + fmtBytes(o.size) + '，仅删其他站点）' : '无需清理';
if (lst) lst.textContent = o.rows.length ? '占用最多：' + o.rows.slice(0, 8).map(function (r) { return r.k + ' ' + fmtBytes(r.sz); }).join('、') : '';
}
const slimBtn = document.getElementById('st-slim-other');
if (slimBtn) {
slimBtn.addEventListener('click', function () {
const o = scanOtherLS();
if (!o.rows.length) { if (typeof toast === 'function') toast('没有可清理的同域其他站点数据'); return; }
const list = o.rows.slice(0, 12).map(function (r) { return r.k + ' ' + fmtBytes(r.sz); }).join('\n');
if (window.openModal) {
window.openModal('清理同域其他站点数据？', '', function () {
let n = 0;
o.rows.forEach(function (it) {
try { localStorage.removeItem(it.k); n++; } catch (e) {}
});
try { if (typeof toast === 'function') toast('已清理 ' + n + ' 键（约 ' + fmtBytes(o.size) + '）'); } catch (e) {}
renderOtherSlim();
renderStorage();
}, {
noInput: true,
staticText: '将删除存储里「非本应用」前缀的所有键（共 ' + o.rows.length + ' 键，约 ' + fmtBytes(o.size) + '）——通常来自同域名下的其他项目/应用（如 ml2_*），本应用的数据（xy-home-v2: 开头）完全不动。删除不可撤销，若你同时在用那些站点，可能影响它们。\n\n占用最多：\n' + list
});
}
});
}
function renderPersist() {
const el = document.getElementById('st-persist');
const btn = document.getElementById('st-persist-btn');
if (!el) return;
if (!(navigator.storage && navigator.storage.persisted && navigator.storage.persist)) {
el.textContent = '接口不可用';
if (btn) btn.hidden = true;
return;
}
navigator.storage.persisted().then(function (p) {
el.textContent = p ? '已持久化（浏览器承诺不自动清理）' : '未持久化（空间紧张时可能被浏览器自动清理）';
if (btn) btn.hidden = !!p;
}).catch(function () { el.textContent = '读取失败'; if (btn) btn.hidden = true; });
}
const persistBtn = document.getElementById('st-persist-btn');
if (persistBtn) {
persistBtn.addEventListener('click', function () {
if (!(navigator.storage && navigator.storage.persist)) return;
navigator.storage.persist().then(function (ok) {
if (typeof toast === 'function') toast(ok ? '已获得持久存储' : '浏览器暂未授予：多访问、多使用本应用后再试');
renderPersist();
}).catch(function () { renderPersist(); });
});
}
const ccScanBtn = document.getElementById('st-cc-scan');
if (ccScanBtn) {
const ccListEl = document.getElementById('st-cc-list');
const CC_CAT_CN = { text: '文字', kaomoji: '颜文字', emoji: '表情', sticker: '表情包', image: '图片', poke: '拍一拍', voice: '语音' };
const runCcScan = function () {
if (!window.mochiCcSlimScan || !window.mochiCcSlimDeleteGroup) {
if (window.openModal) window.openModal('本环境不支持', '', null, { noInput: true, staticText: '字卡库扫描需要 IndexedDB 支持，当前环境不可用。' });
return Promise.resolve(null);
}
const ccEl = document.getElementById('st-cc');
ccScanBtn.disabled = true;
if (ccEl) ccEl.textContent = '扫描中…（大库较慢，勿离开本页）';
if (ccListEl) ccListEl.innerHTML = '';
return window.mochiCcSlimScan().then(function (rep) {
ccScanBtn.disabled = false;
if (!rep || !rep.ok) {
if (ccEl) ccEl.textContent = (rep && rep.reason) || '扫描失败';
return rep;
}
if (ccEl) ccEl.textContent = rep.libs.length ? rep.libs.map(function (l) { return l.label + ' ' + fmtBytes(l.bytes); }).join(' · ') : '未发现字卡库';
if (rep.reason && typeof toast === 'function') toast(rep.reason);
if (ccListEl) {
const tops = rep.groups.slice(0, 12);
if (!tops.length) {
const h = document.createElement('div');
h.className = 'storage-hint';
h.textContent = '没有扫到可列的分组。';
ccListEl.appendChild(h);
}
tops.forEach(function (gdata) {
const row = document.createElement('div');
row.className = 'storage-row';
const sp = document.createElement('span');
sp.textContent = gdata.label + ' · ' + (CC_CAT_CN[gdata.cat] || gdata.cat) + '「' + gdata.name + '」· ' + gdata.cards + ' 张';
const bb = document.createElement('b');
bb.textContent = fmtBytes(gdata.bytes);
row.appendChild(sp);
row.appendChild(bb);
ccListEl.appendChild(row);
const btn = document.createElement('button');
btn.className = 'storage-clear';
btn.type = 'button';
btn.textContent = '删除「' + gdata.name + '」整组';
btn.addEventListener('click', function () {
if (!window.openModal) return;
window.openModal('删除整组字卡？', '', function () {
btn.disabled = true;
window.mochiCcSlimDeleteGroup(gdata.prefix, gdata.key, gdata.cat, gdata.name).then(function (done) {
if (typeof toast === 'function') toast(done ? '已删除「' + gdata.name + '」整组' : '删除未生效（组可能刚被改过），已重新扫描');
runCcScan();
}).catch(function () { btn.disabled = false; });
}, {
noInput: true,
staticText: '将删除 ' + gdata.label + ' · ' + (CC_CAT_CN[gdata.cat] || gdata.cat) + ' 分组「' + gdata.name + '」（' + gdata.cards + ' 张，约 ' + fmtBytes(gdata.bytes) + '）。与在字卡管理页删掉该组效果相同，不可撤销，建议先导出备份。'
});
});
ccListEl.appendChild(btn);
});
}
return rep;
}).catch(function () {
ccScanBtn.disabled = false;
const ccEl2 = document.getElementById('st-cc');
if (ccEl2) ccEl2.textContent = '扫描异常';
return null;
});
};
ccScanBtn.addEventListener('click', runCcScan);
}
const ccTokBtn = document.getElementById('st-cc-tokbtn');
if (ccTokBtn) {
const tokEl = document.getElementById('st-cc-tok');
ccTokBtn.addEventListener('click', function () {
if (!window.mochiCcPersistTokenize) {
if (window.openModal) window.openModal('本环境不支持', '', null, { noInput: true, staticText: '字卡图去重需要安全上下文（HTTPS/localhost）+ IndexedDB，当前环境不可用。' });
return;
}
if (ccTokBtn.disabled) return;
if (!window.openModal) { if (typeof toast === 'function') toast('当前环境缺少弹窗组件'); return; }
window.openModal('字卡图去重入库？', '', function () {
ccTokBtn.disabled = true;
if (tokEl) tokEl.textContent = '处理中…';
window.mochiCcPersistTokenize(function (label, done, total) {
if (tokEl) tokEl.textContent = '处理中：' + label + ' ' + done + '/' + total;
}).then(function (rep) {
ccTokBtn.disabled = false;
if (!rep || !rep.ok) {
if (tokEl) tokEl.textContent = '未处理';
if (typeof toast === 'function') toast('去重未执行：' + ((rep && rep.reason) || '未知原因'));
return;
}
const msg = rep.written
? '已处理 ' + rep.images + ' 张内联图（唯一 ' + rep.uniq + ' 张），库键共缩小约 ' + fmtBytes(rep.saved) + '，写回 ' + rep.written + ' 个库'
: '没有需要去重的内联大图（可能已处理过，或图片都在阈值以下）';
if (tokEl) tokEl.textContent = rep.written ? ('已去重：缩小约 ' + fmtBytes(rep.saved)) : '无内联大图';
try { if (typeof renderStorage === 'function') renderStorage(); } catch (eR) {}
window.openModal('字卡图去重完成', '', null, { noInput: true, staticText: msg + '\n\n图片显示/发送不变；「导出数据」会自动还原成完整图片。' });
}).catch(function (e) {
ccTokBtn.disabled = false;
if (tokEl) tokEl.textContent = '未处理';
if (typeof toast === 'function') toast('去重异常：' + ((e && e.message) || e));
});
}, {
noInput: true,
staticText: '把字卡库里的内联图片转成媒体池令牌（与聊天图片同机制）：同一张贴图在公用库+各专属库里只存一份，库键大幅缩小；图片显示/发送不变，「导出数据」自动还原完整图片。处理不可逆，建议先导出备份留底。'
});
});
}
if (row) {
row.addEventListener('click', function () {
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
page.hidden = false;
renderStorage();
});
}
document.addEventListener('mochi-img-compressed', function () {
if (!page.hidden) renderStorage();
});
if (back) {
back.addEventListener('click', function () {
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
const setPage = document.getElementById('page-setting');
if (setPage) setPage.hidden = false;
});
}
const stCat = document.getElementById('st-cat');
if (stCat) {
stCat.addEventListener('click', function (ev) {
const row = ev.target && ev.target.closest ? ev.target.closest('.storage-cat-row.has-keys') : null;
if (!row) return;
row.classList.toggle('open');
});
}
})();
(function () {
const row = document.getElementById('row-perf-check');
if (!row || !window.mochiPerfCheck) return;
const sub = row.querySelector('.sub');
function echoLast() {
try {
const r = JSON.parse(localStorage.getItem(window.mochiPerfCheck.LAST_KEY) || 'null');
if (r && r.verdict && sub) sub.textContent = '上次：' + r.verdict + '（掉帧 ' + r.jankPct + '%）· ' + new Date(r.t).toLocaleString().replace(/^\d+\/\d+\/\d+\s*/, '');
} catch (e) {}
}
echoLast();
let bar = null;
let lastProg = null; // #1412⑨ 最近一次 onTick 读数，供「进行中」弹窗报出还剩多久／已采多少
function showBar(txt) {
try {
if (!bar) {
bar = document.createElement('div');
bar.id = 'perf-check-bar';
bar.style.cssText = 'position:fixed;top:max(14px,env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);max-width:88%;z-index:99999;background:rgba(18,18,28,.94);color:#fff;padding:8px 14px;border-radius:999px;font-size:12px;line-height:1.45;text-align:center;pointer-events:none;box-shadow:0 2px 12px rgba(0,0,0,.35);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
document.body.appendChild(bar);
}
bar.textContent = txt;
} catch (e) {}
}
function hideBar() { try { if (bar && bar.parentNode) bar.parentNode.removeChild(bar); } catch (e) {} bar = null; }
row.addEventListener('click', function () {
if (!window.openModal) return;
if (window.mochiPerfCheck.running()) {
var ctlRun = window.openModal('卡顿自检进行中', '', function () { window.mochiPerfCheck.stop(); }, {
noInput: true,
staticText: '正在实测' + (lastProg ? '（剩约 ' + lastProg.left + ' 秒｜已采 ' + lastProg.frames + ' 帧 · 掉帧 ' + lastProg.janky + '）' : '') + '。\n点「结束并出报告」＝立刻结算已测到的部分（剩余时长放弃，报告一律按实际跑到的时长算）；点「取消」＝继续测，什么都不发生。'
});
try { if (ctlRun && ctlRun.okText) ctlRun.okText('结束并出报告'); } catch (e9) {}
return;
}
function runTest(durMs) {
window.mochiPerfCheck.start(durMs, function (p) {
var hidRatio = (p.frames + p.hid) > 0 ? p.hid / (p.frames + p.hid) : 0;
lastProg = p; // #1412⑨
showBar('卡顿实测中…剩 ' + p.left + ' 秒｜' + (p.pg && p.pg !== '?' ? p.pg + '｜' : '') + '已采 ' + p.frames + ' 帧 · 掉帧 ' + p.janky + (hidRatio > 0.3 ? '（锁屏/切后台的时间不算数）' : ''));
}).then(function (r) {
hideBar();
if (!r) return;
echoLast();
var ctlR = window.openModal('卡顿自检报告', r.text, function () { runTest(durMs); }, {
noInput: true, textarea: true, textareaRows: 16, big: true,
staticText: '点「再测一次」＝用同样时长马上再来一轮（对照测）；「取消」仅关闭本报告。',
copyBtn: {
label: '复制',
fn: function (c) {
var txt = c ? c.text() : r.text;
var hint = function (s) { if (c && c.hint) c.hint(s); };
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(txt).then(function () { hint('已复制到剪贴板'); }, function () { hint('复制失败，请长按选字手动复制'); });
} else {
hint('当前内核不支持一键复制，请长按文本手动复制（或用【导出docx】）');
}
}
},
exportBtn: {
label: '导出docx',
fn: function (c) {
var txt = c ? c.text() : r.text;
if (typeof window.mochiDiagExportDocx === 'function') {
window.mochiDiagExportDocx(txt, 'mochi-perfcheck-', null, null, 'mochi 卡顿自检报告');
} else {
if (c && c.hint) c.hint('导出组件未就绪，请用【复制】或长按手选复制');
}
}
}
});
try { if (ctlR && ctlR.okText) ctlR.okText('再测一次'); } catch (e5) {}
});
}
window.openModal('卡顿自检（渲染层实测）', '', function (v) {
var durMs = { 10: 10000, 30: 30000, 60: 60000, 120: 120000, 300: 300000 }[String(v)] || 30000;
runTest(durMs);
}, {
staticText: '**⚠ 时长太短没用！**10 秒 / 30 秒只能看「此刻顺不顺」，抓卡顿请用 **2 分钟档（已设为默认）**，卡得少就用 **5 分钟**——切页面卡、用一会儿才卡、玩一阵才掉帧这类，时间越长越撞得上。\n\n点「确定」开始后（弹窗会关）请**留在本站前台**操作：去感觉卡的地方打字、滑动、切页、翻字卡库；顶部浮条实时倒数和显示当前页，结束自动弹报告，中途想收工就再点一次这一行 →「结束并出报告」，可【复制】或【导出docx】留档。\n要看「从后台切回来那一下」：切回来**之后**再开一轮、一进场就做那个动作——锁屏／切去别的应用那段时间会被整段剔除，剔得太多这一轮直接判「结论不可用」（那段时间本来就读不到本站）。采样只在本机、不上传。',
noInput: true,
warn: true,
staticEmph: true,
pills: [{ label: '10 秒', value: '10' }, { label: '30 秒', value: '30' }, { label: '60 秒', value: '60' }, { label: '2 分钟', value: '120' }, { label: '5 分钟', value: '300' }],
pill: '120'
});
});
})();
(function () {
const row = document.getElementById('row-perf-optimize');
if (!row) return;
function pfmt(n) {
n = Number(n) || 0;
if (n >= 1048576) return (n / 1048576).toFixed(1) + ' MB';
if (n >= 1024) return (n / 1024).toFixed(1) + ' KB';
return n + ' B';
}
const LEVEL_CN = { 轻: '轻量', 中: '中度', 重: '较重' };
function perfToast(msg) {
try {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg; t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._pT); t._pT = setTimeout(function () { t.className = 'cc-toast'; }, 3200);
} catch (e) {}
}
function promptHeal(agg) {
if (!window.openModal || !window.mochiPerfHeal) { perfToast('当前环境不支持，请在支持 IndexedDB 的设备上使用'); return; }
const mb = (agg.totalBytes || 0) / 1048576;
let lines = [];
if (agg.ok) {
lines.push('扫描结果：字卡库共 ' + agg.libs + ' 个作用域，占用约 ' + pfmt(agg.totalBytes) + '（' + LEVEL_CN[agg.level] + '）。');
if (mb > 5) lines.push('其中最大分组约 ' + pfmt(agg.biggestBytes) + '，大分组 ' + agg.bigGroups + ' 个——这是切换/打开聊天卡顿的大头。');
} else {
lines.push('扫描未完成：' + ((agg && agg.reason) || '未知原因') + '。');
}
lines.push('「一键优化」会：取回被挂起的大库 + 预热回复池，把耗时移到这次点击里完成，之后的聊天/回复会明显顺滑。');
lines.push('（不删除任何字卡/表情/图片数据，纯优化）');
window.openModal('卡顿自检 · 一键优化', '', function () {
perfToast('正在优化（字卡库较大会稍等片刻）…');
let done = false;
const bar = document.createElement('div');
bar.id = 'perf-heal-bar';
bar.style.cssText = 'position:fixed;left:12px;right:12px;bottom:max(16px,env(safe-area-inset-bottom,0px));z-index:99999;background:rgba(18,18,28,.94);color:#fff;padding:12px 14px;border-radius:10px;font-size:13px;line-height:1.5;text-align:center;pointer-events:none;box-shadow:0 2px 12px rgba(0,0,0,.35);'; /* #718 env 补 ,0px：老内核不支持 env 时整条 max() 失效＝提示条贴出屏 */
bar.textContent = '正在准备…';
(document.body || document.documentElement).appendChild(bar);
function showProg(pct, label) {
if (done) return;
const p = (typeof pct === 'number') ? ' ' + Math.max(0, Math.min(100, pct | 0)) + '%' : '';
bar.textContent = (label || '正在优化') + p;
}
function hideBar() {
try { if (bar.parentNode) bar.parentNode.removeChild(bar); } catch (e2) {}
}
const wd = setTimeout(function () {
if (done) return;
performPerfEnd('优化长时间未完成：本机存储繁忙（大库设备常见）。没有改动任何数据，可稍后重试；期间如仍卡顿，多为字卡库总量过大，可到字卡库清理最大的表情/图片分组后重试。');
}, 90000);
function performPerfEnd(msg) {
if (done) return;
done = true;
clearTimeout(wd);
hideBar();
if (window.openModal) window.openModal('卡顿自检 · 优化结果', '', null, { noInput: true, staticText: msg });
else perfToast(msg);
}
Promise.resolve(window.mochiPerfHeal(showProg)).then(function (res) {
performPerfEnd((res && res.ok)
? '优化完成：已预热字卡池' + (res.warmed ? ' ' + res.warmed + ' 张' : '') + (res.reason ? '（部分：' + res.reason + '）' : '') + '。之后的聊天/回复会明显顺滑。'
: '优化未完全生效：' + ((res && res.reason) || '未知') + '，可稍后重试。');
}).catch(function (e) {
performPerfEnd('优化过程出错：' + ((e && e.message) || e) + '。没有改动任何数据，可稍后重试。');
});
}, { noInput: true, staticText: lines.join('\n') });
}
row.addEventListener('click', function () {
if (!window.mochiCcSlimScan) { perfToast('当前环境不支持，请在支持 IndexedDB 的设备上使用'); return; }
perfToast('正在扫描字卡库（较大会稍等）…');
window.mochiCcSlimScan().then(function (rep) {
const agg = window.mochiPerfAgg ? window.mochiPerfAgg(rep) : null;
promptHeal(agg || rep || {});
}).catch(function () { perfToast('扫描异常，请稍后重试'); });
});
const PERF_REMIND_KEY = 'xy-home-v2:perf-opt-remind';
function perfRemindRead(cb) {
let lsV = 0;
try { lsV = Number(localStorage.getItem(PERF_REMIND_KEY)) || 0; } catch (e) {}
if (window.idbGet) {
try {
window.idbGet(PERF_REMIND_KEY).then(function (v) {
const iv = Number(v) || 0;
cb(iv > lsV ? iv : lsV);
}).catch(function () { cb(lsV); });
return;
} catch (e) {}
}
cb(lsV);
}
function perfRemindWrite(t) {
try { localStorage.setItem(PERF_REMIND_KEY, String(t)); } catch (e) {}
try { if (window.idbSet) window.idbSet(PERF_REMIND_KEY, String(t)); } catch (e) {}
}
function maybePerfPrompt() {
try {
perfRemindRead(function (last) {
if (Date.now() - last < 3 * 864e5) return;
setTimeout(function () {
if (!window.idbListKeys || !window.idbBigSize || !window.mochiPerfLevel) return;
window.idbListKeys().then(function (keys) {
if (!keys) return; // 清单读失败＝本轮不判（绝不为启动提示去读大值）
const re = /^xy-home-v2:(?:[^:]+:)?cc-groups(?:-public)?$/;
let libs = 0, totalBytes = 0, biggest = 0, bigGroups = 0;
(keys || []).forEach(function (k) {
k = String(k);
if (!re.test(k)) return;
const sz = window.idbBigSize(k);
if (typeof sz !== 'number') return; // ≤200KB 小库不构成卡顿源，忽略
libs++; totalBytes += sz;
if (sz > biggest) biggest = sz;
if (sz > 1048576) bigGroups++;
});
if (!libs || window.mochiPerfLevel(totalBytes, bigGroups) !== '重') return;
perfRemindWrite(Date.now());
promptHeal({ ok: true, libs: libs, totalBytes: totalBytes, biggestBytes: biggest, bigGroups: bigGroups, level: '重', reason: '' });
}).catch(function () {});
}, 2500); // 启动让出主线程再判，避免加剧启动帧
});
} catch (e) {}
}
if (window.__mochiDataReady) { try { setTimeout(maybePerfPrompt, 2000); } catch (e) {} }
else { document.addEventListener('mochi-restore-done', function h() { document.removeEventListener('mochi-restore-done', h); setTimeout(maybePerfPrompt, 2000); }); }
})();
const callSettingsRow = document.getElementById('row-call-settings');
if (callSettingsRow) {
callSettingsRow.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const csPage = document.getElementById('page-call-settings');
if (csPage) csPage.hidden = false;
});
}
let deskClockTimer = null;
function initDeskClock() {
const el = document.getElementById('dc-time');
const dateEl = document.getElementById('dc-date');
if (!el || !dateEl || deskClockTimer) return;
const week = ['日','一','二','三','四','五','六'];
const update = () => {
const d = new Date();
const p = (n) => (n < 10 ? '0' + n : '' + n);
el.textContent = p(d.getHours()) + ':' + p(d.getMinutes());
dateEl.textContent = '星期' + week[d.getDay()] + ' · ' + (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日';
};
update();
deskClockTimer = setInterval(update, 5000);
}
function renderDeskCalendar() {
const grid = document.getElementById('dcal-grid');
const title = document.getElementById('dcal-title');
if (!grid || !title) return;
const now = new Date();
const y = now.getFullYear(), m = now.getMonth();
const p2 = (n) => (n < 10 ? '0' + n : '' + n);
title.textContent = y + ' 年 ' + (m + 1) + ' 月';
const firstDay = new Date(y, m, 1).getDay();
const daysInMonth = new Date(y, m + 1, 0).getDate();
const cells = [];
for (let i = 0; i < firstDay; i++) cells.push('<span class="dcal-cell empty"></span>');
for (let d = 1; d <= daysInMonth; d++) {
const ds = y + '-' + p2(m + 1) + '-' + p2(d);
const isToday = d === now.getDate();
const hasMsg = !!store.get('cal-my-' + ds);
cells.push('<span class="dcal-cell' + (isToday ? ' today' : '') + (hasMsg ? ' has-msg' : '') + '" data-date="' + ds + '">' + d + '</span>');
}
grid.innerHTML = cells.join('');
grid.querySelectorAll('.dcal-cell:not(.empty)').forEach(c => {
c.addEventListener('click', () => {
const calApp = document.querySelector('.app[data-app="calendar"]');
if (calApp) calApp.click();
});
});
}
let deskTimerBound = false, dtTimer = null;
let dtState = { mode: 'up', running: false, startTs: 0, elapsed: 0, target: 0 };
function initDeskTimer() {
const disp = document.getElementById('dt-disp');
const startBtn = document.getElementById('dt-start');
const resetBtn = document.getElementById('dt-reset');
const modeBtn = document.getElementById('dt-toggle-mode');
const modeLabel = document.getElementById('dt-mode-label');
if (!disp || !startBtn || deskTimerBound) return;
deskTimerBound = true;
const fmt = (ms) => {
if (ms < 0) ms = 0;
const t = Math.floor(ms / 100);
const mm = Math.floor(t / 600), ss = Math.floor((t % 600) / 10), ds = t % 10;
return (mm < 10 ? '0' + mm : '' + mm) + ':' + (ss < 10 ? '0' + ss : '' + ss) + '.' + ds;
};
const render = () => {
if (dtState.mode === 'up') {
const ms = dtState.running ? (Date.now() - dtState.startTs + dtState.elapsed) : dtState.elapsed;
disp.textContent = fmt(ms);
} else {
const remain = dtState.running ? (dtState.target - (Date.now() - dtState.startTs) - dtState.elapsed) : (dtState.target - dtState.elapsed);
disp.textContent = fmt(remain);
if (dtState.running && remain <= 0) {
dtState.running = false;
if (dtTimer) { clearInterval(dtTimer); dtTimer = null; }
startBtn.textContent = '开始';
disp.textContent = '00:00.0';
toast('倒计时结束');
try { if (navigator.vibrate) navigator.vibrate(200); } catch (e) {}
}
}
};
startBtn.addEventListener('click', () => {
if (dtState.mode === 'down' && !dtState.running && dtState.target <= 0) {
if (!window.openModal) return;
window.openModal('倒计时分钟数', '5', (v) => {
const min = parseFloat(v);
if (!min || min <= 0) { toast('请输入有效分钟数'); return; }
dtState.target = min * 60000;
dtState.elapsed = 0;
dtState.startTs = Date.now();
dtState.running = true;
startBtn.textContent = '暂停';
if (dtTimer) clearInterval(dtTimer);
dtTimer = setInterval(render, 100);
render();
});
return;
}
if (dtState.running) {
dtState.elapsed += Date.now() - dtState.startTs;
dtState.running = false;
if (dtTimer) { clearInterval(dtTimer); dtTimer = null; }
startBtn.textContent = '继续';
} else {
dtState.startTs = Date.now();
dtState.running = true;
if (dtTimer) clearInterval(dtTimer);
dtTimer = setInterval(render, 100);
startBtn.textContent = '暂停';
}
render();
});
resetBtn.addEventListener('click', () => {
dtState.running = false; dtState.elapsed = 0; dtState.target = 0;
if (dtTimer) { clearInterval(dtTimer); dtTimer = null; }
startBtn.textContent = '开始';
disp.textContent = '00:00.0';
});
modeBtn.addEventListener('click', () => {
if (dtState.running) { toast('请先暂停再切换模式'); return; }
dtState.mode = dtState.mode === 'up' ? 'down' : 'up';
dtState.elapsed = 0; dtState.target = 0;
modeLabel.textContent = dtState.mode === 'up' ? '正计时' : '倒计时';
modeBtn.textContent = dtState.mode === 'up' ? '倒计时' : '正计时';
startBtn.textContent = '开始';
disp.textContent = '00:00.0';
});
render();
}
function renderDeskAnniv() {
const daysEl = document.getElementById('da-days');
const nameEl = document.getElementById('da-name');
if (!daysEl || !nameEl) return;
const now = new Date();
const cands = [];
const start = normDateStr(store.get('love-start'));
if (start) {
const d = new Date(start + 'T00:00:00');
if (!isNaN(d.getTime())) {
let ann = new Date(now.getFullYear(), d.getMonth(), d.getDate());
if (ann.getTime() < now.getTime()) ann.setFullYear(ann.getFullYear() + 1);
cands.push({ name: relLabel(), date: ann });
}
}
try {
const extras = JSON.parse(store.get('mem-extras') || '[]');
extras.forEach(it => {
if (!it.date) return;
const d = new Date(it.date + 'T00:00:00');
if (isNaN(d.getTime())) return;
let dt = new Date(d.getTime());
if (dt.getTime() < now.getTime()) {
dt = new Date(now.getFullYear(), d.getMonth(), d.getDate());
if (dt.getTime() < now.getTime()) dt.setFullYear(dt.getFullYear() + 1);
}
cands.push({ name: it.name || '纪念日', date: dt });
});
} catch (e) {}
if (!cands.length) {
daysEl.textContent = '—';
nameEl.textContent = '未设置纪念日';
return;
}
cands.sort((a, b) => a.date - b.date);
const next = cands[0];
const days = Math.ceil((next.date - now) / 864e5);
daysEl.textContent = days + ' 天';
nameEl.textContent = next.name + ' · ' + (next.date.getMonth() + 1) + ' 月 ' + next.date.getDate() + ' 日';
}
function renderDeskWidgets() {
try { initDeskClock(); } catch (e) {}
try { renderDeskCalendar(); } catch (e) {}
try { initDeskTimer(); } catch (e) {}
try { renderDeskAnniv(); } catch (e) {}
try { window.periodRenderDeskWidget && window.periodRenderDeskWidget(); } catch (e) {}
}
renderDeskWidgets();
const replayDeskAnnivAfterRestore = () => {
try { syncLoveDateBtn(store.get('love-start')); } catch (e) {}
try { updateLove(); } catch (e) {}
try { renderDeskAnniv(); } catch (e) {}
};
try {
document.addEventListener('mochi-restore-done', replayDeskAnnivAfterRestore);
document.addEventListener('mochi-wrj-heal', replayDeskAnnivAfterRestore);
} catch (e) {}
document.addEventListener('contact-switched', function () {
try { applyBgVisibility(); } catch (e) {}
try { restoreAppIcons(); } catch (e) {}
try { restoreTabbarIcons(); } catch (e) {} // #769h2 切桌面重刷底部栏
if (whenDeskVisible(refreshDeskVisuals)) { try { syncBgUI(); } catch (e) {} }
try { rescueDeskVisuals(); } catch (e) {}
try { applyWidgetColor(store.get('widget-bg-color') || '#ffffff'); } catch (e) {}
try { applyWidgetBorder(store.get('widget-border-color') || 'rgba(0,0,0,.1)'); } catch (e) {}
try { applyWidgetBtn(store.get('widget-btn-color') || '#111111'); } catch (e) {}
try { applyWidgetBtnText(store.get('widget-btn-text-color') || '#ffffff'); } catch (e) {}
try { applyWidgetHeart(store.get('widget-heart-color') || '#111111'); } catch (e) {}
try { const op = store.get('widget-opacity'); if (op) { const opPct = opacityRawToPct(op); if (!isNaN(opPct)) applyWidgetOpacity(opPct); } else applyWidgetOpacity(100); } catch (e) {} // #146：兼容历史小数脏值（切桌面重应用）
try { applyIcoRadius(getIcoRadius()); } catch (e) {}
try { applyBgBlur(getBgBlur()); } catch (e) {}
try { applyBgMaskOp(getBgMaskOp()); } catch (e) {}
try { applyCardRadius(getCardRadius()); } catch (e) {}
try {
const btn = document.querySelector('.checkin .ck-btn');
if (btn) {
if (store.get('checkin') === fishToday()) {
btn.textContent = '✓ 已打卡';
btn.classList.add('done');
} else {
btn.textContent = '打卡';
btn.classList.remove('done');
}
}
} catch (e) {}
try {
const cnt = document.getElementById('weekend-count');
if (cnt) cnt.textContent = String(dayVal('fish-total'));
} catch (e) {}
try { updateFishDays(); } catch (e) {}
try { updateLove(); } catch (e) {}
try { syncRelUI(); } catch (e) {}
try { renderQuoteOfDay(); } catch (e) {}
try { renderExtras(); } catch (e) {}
try { renderDeskWidgets(); } catch (e) {}
try { paintDeskNames(); } catch (e) {}
});
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("personalize.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("personalize.js"); try { console.error("[JS] personalize.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[personalize.js] " + String(__e && __e.message || __e)); } })();