/* 传讯 · 脚本包 5/8 —— 按 index.html 原引用顺序拼接，内含：bg-keep.js / records.js / call.js / mail.js / feed.js / loc-lib.js / p2-features.js / gift-shop.js / memo-app.js / memo-arc.js */

/* ===== js/bg-keep.js ===== */
(function () { try {
(function () {
const uid = window.activePrefix();
const store = window.activeStore();
const GNS = 'xy-home-v2';
function gGet(k) {
try { const v = window.xyStore ? window.xyStore(GNS).get(k) : null; if (v !== null && v !== undefined) return v; } catch (e) {}
try { return store.get(k); } catch (e) { return null; }
}
function bgNoDedup() {
try { return gGet('bg-notify-nodedup') === '1'; } catch (e) { return false; }
}
function gSet(k, v) {
try { if (window.xyStore) window.xyStore(GNS).set(k, v); } catch (e) {}
}
function toast(msg, dur) {
let t = document.getElementById('cc-toast');
if (!t) {
t = document.createElement('div');
t.id = 'cc-toast';
document.body.appendChild(t);
}
t.textContent = msg;
t.style.animationDuration = (dur || 2600) + 'ms';
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, (dur || 2600) + 250);
}
let kaCustomAudio = null;
let kaCustomAudioName = '';
function kaCustomOn() { try { return gGet('__ka-audio-on') === '1'; } catch (e) { return false; } }
function kaAudioLabel() { return (kaCustomAudio || kaCustomOn()) ? '自定义音频' : '默认静音音频'; }
function kaApplyCustomAudio() {
if (!kaCustomAudio || !keepAudio || !keepAudio.el) return;
if (keepAudio.mode === KA_MODE_WA) { kaSwapTransducer(); return; }
try {
if (keepAudio.el.src !== kaCustomAudio) {
keepAudio.el.src = kaCustomAudio;
kaApplyToneVolume();
if (!musicNowPlaying()) {
const p = keepAudio.el.play();
if (p && p.catch) p.catch(function () {});
}
}
} catch (e) {}
}
function kaLoadCustomAudio() {
if (!kaCustomOn() || kaCustomAudio) return;
try {
if (!window.idbGet) return;
window.idbGet(GNS + ':__ka-audio').then(function (v) {
if (v && typeof v === 'string' && v.length > 10) {
kaCustomAudio = v;
try { kaCustomAudioName = gGet('__ka-audio-name') || ''; } catch (e) {}
kaApplyCustomAudio();
syncKaAudioUI();
}
}).catch(function () {});
} catch (e) {}
}
function kaSetDefaultAudio() {
kaCustomAudio = null;
kaCustomAudioName = '';
try {
window.xyStore(GNS).remove('__ka-audio');
window.xyStore(GNS).remove('__ka-audio-on');
window.xyStore(GNS).remove('__ka-audio-name');
} catch (e) {}
if (keepEnabled && keepAudio && keepAudio.el) {
try { kaSwapTransducer(true); } catch (e) {}
}
syncKaAudioUI();
toast('已恢复默认静音音频');
}
function kaPickCustomAudio() {
window.mochiFilePick({
id: 'mochi-ka-audio-pick', accept: 'audio/*',
onFiles: function (files) {
const f = files && files[0];
if (!f) { toast('没有取到音频，请再选一次'); return; }
if (f.size > 3 * 1024 * 1024) toast('音频较大（>3MB），可能占用较多存储空间');
toast('正在读取音频…');
const r = new FileReader();
r.onload = function () {
kaCustomAudio = String(r.result || '');
kaCustomAudioName = f.name || '自定义音频';
try {
window.xyStore(GNS).set('__ka-audio', kaCustomAudio);
window.xyStore(GNS).set('__ka-audio-on', '1');
window.xyStore(GNS).set('__ka-audio-name', kaCustomAudioName);
} catch (e) {}
if (keepEnabled && keepAudio && keepAudio.el) {
try { kaApplyToneVolume(); } catch (e) {}
kaApplyCustomAudio();
}
syncKaAudioUI();
toast('已设为自定义保活音频（按原音量循环播放）');
};
r.onerror = function () { toast('音频读取失败'); };
r.readAsDataURL(f);
}
});
}
function openKaAudioPicker() {
if (!window.openModal) return;
const pills = [
{ label: '默认静音音频', value: 'default' },
{ label: '上传自定义音频', value: 'upload' }
];
if (kaCustomAudio || kaCustomOn()) pills.push({ label: '清除自定义', value: 'clear' });
const hasCustom = !!(kaCustomAudio || kaCustomOn());
const cur = kaAudioLabel() + (hasCustom && kaCustomAudioName ? '（' + kaCustomAudioName + '）' : '');
const txt = '后台保活需要在后台持续播放一段音频来让页面保持运行。\n\n· 默认静音音频：内置生成、近乎无声，推荐。\n· 自定义音频：上传自己的音频（白噪音 / 助眠声，或更彻底的静音文件），按原音量循环播放。\n\n注意：默认静音音频走「不抢其他 App 的声音」那条通道（见 设置→系统 同名开关），不再把别的 App 的音量压低；但上传自定义音频是要出声的，它仍会占用手机音频通道，可能影响其他 App 的声音（详见「后台保活」功能说明）。\n当前：' + cur;
window.openModal('【保活音频】', '', function (v) {
if (v === 'default' || v === 'clear') kaSetDefaultAudio();
else if (v === 'upload') kaPickCustomAudio();
}, { noInput: true, pillSubmit: true, staticText: txt, pills: pills });
}
let keepAudio = null;
let keepInterval = null;
let keepEnabled = false;
let keepUserTouched = false; // v3.26.x #88：本会话用户手动动过保活开关 → 回填后不重读覆盖
let wakeSentinel = null; // v3.5.131：模块级，供 stopKeepAlive 释放
const KA_MODE_MEDIA = '媒体元素(占媒体通道)', KA_MODE_WA = 'WebAudio(不占媒体通道)';
function kaNoDuckSaved() { try { const v = gGet('__ka-noduck'); return v === null ? true : v === '1'; } catch (e) { return true; } }
function kaCustomWanted() { return !!kaCustomAudio || kaCustomOn(); }
let kaWaBroken = false; // #1489：本会话 WebAudio 路失败过（无 ctx／解码被拒）→ 不再反复试，留在媒体元素
function kaNoDuckNow() { return kaNoDuckSaved() && !kaCustomWanted() && !kaWaBroken; }
function kaOnPlayEdge() { kaMarkPlayed(); }
function kaOnPauseEdge() {
if (!keepEnabled || !keepAudio || !keepAudio.el || musicNowPlaying()) return;
if (kaTimer) return; // 已在退避轨道
if (kaYieldStealFocus()) return; // #924：隐藏期被外部抢走焦点＝用户正在听歌/看视频，不回抢
kaSchedule(); // 连击计数由 kaSchedule 内部递增
}
let kaWaCtx = null, kaWaGain = null, kaWaSrc = null, kaWaBuf = null, kaWaVol = 0, kaWaPaused = true, kaWaErr = '';
function kaWaDecode(cb) {
if (kaWaBuf) { cb(true); return; }
if (!kaWaCtx || !KEEP_AUDIO_WAV) { kaWaErr = 'no wav/ctx'; cb(false); return; }
let done = false;
const fin = function (ok) { if (done) return; done = true; cb(!!ok); };
try {
if (!kaWaGain) { kaWaGain = kaWaCtx.createGain(); kaWaGain.connect(kaWaCtx.destination); }
const ab = KEEP_AUDIO_WAV.slice(0);
const p = kaWaCtx.decodeAudioData(ab, function (b) { if (b) kaWaBuf = b; fin(!!b); },
function () { kaWaErr = 'decode rejected'; fin(false); });
if (p && p.then) p.then(function (b) { if (b) kaWaBuf = b; fin(!!b); }, function () { kaWaErr = 'decode threw'; fin(false); });
} catch (e) { kaWaErr = String((e && e.message) || e); fin(false); }
}
function kaWaStopSrc() {
try { if (kaWaSrc) { kaWaSrc.onended = null; kaWaSrc.stop(); } } catch (e) {}
try { if (kaWaSrc) kaWaSrc.disconnect(); } catch (e) {}
kaWaSrc = null;
}
function kaWaStart() {
return new Promise(function (res, rej) {
if (!keepEnabled) { rej(new Error('keep off')); return; }
if (musicNowPlaying()) { res(); return; } // v3.10.x 让位语义与 playIt 的早退一致（不抢，等收回）
const run = function () {
try {
if (kaWaCtx.state !== 'running') { rej(new Error('ctx ' + kaWaCtx.state)); return; } // 自动播放策略未解锁＝如实报错，交给既有退避／首次交互补播
kaWaStopSrc();
const s = kaWaCtx.createBufferSource();
s.buffer = kaWaBuf; s.loop = true; s.connect(kaWaGain); s.start(0);
kaWaSrc = s; kaWaPaused = false;
kaApplyToneVolume(); // #1374a：转子换完仍由唯一落点档位说了算（前台＝0）
kaOnPlayEdge();
res();
} catch (e) { rej(e); }
};
kaWaDecode(function (ok) {
if (!ok) { kaWaBroken = true; kaFallbackToMedia(); rej(new Error(kaWaErr || 'decode fail')); return; } // #1489④：解码路不通＝本会话不再试，并当场换回媒体元素（保活绝不因新档而死）
try {
const rp = kaWaCtx.state === 'running' ? null : kaWaCtx.resume();
if (rp && rp.then) rp.then(function () { run(); }, function () { run(); });
else run();
} catch (e) { run(); }
});
});
}
function kaFallbackToMedia() {
if (!keepEnabled || !keepAudio || keepAudio.mode !== KA_MODE_WA) return;
if (!kaBuildTransducer(kaToneLevel)) return;
setKeepMediaSession();
if (!musicNowPlaying()) { try { const p = keepAudio.el.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
}
function kaWaKill() {
kaWaStopSrc();
try { if (kaWaCtx && kaWaCtx.close) kaWaCtx.close(); } catch (e) {}
kaWaCtx = null; kaWaGain = null; kaWaBuf = null; kaWaPaused = true;
}
function kaMakeWebAudioKeep() {
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return null;
if (!kaWaCtx) { try { kaWaCtx = new AC(); } catch (e) { return null; } }
const el = {
loop: true,
get paused() { return kaWaPaused; },
set paused(v) { kaWaPaused = !!v; },
get volume() { return kaWaVol; },
set volume(v) { kaWaVol = v; try { if (kaWaGain) kaWaGain.gain.value = v; } catch (e) {} },
get src() { return 'webaudio:' + (kaWaBuf ? 'decoded' : 'pending'); },
set src(_v) {}, // 自定义音频绝不吃这条通道（#1489④ 由 kaCustomWanted 把转子换成媒体元素）
play: function () { return kaWaStart(); },
pause: function () { if (kaWaSrc || !kaWaPaused) { kaWaStopSrc(); kaWaPaused = true; kaOnPauseEdge(); } },
removeAttribute: function () {}, load: function () {}, setAttribute: function () {}, addEventListener: function () {}
};
return { el: el, mode: KA_MODE_WA, arm: function () {}, kill: kaWaKill };
}
function kaMakeMediaKeep() {
const keepEl = document.createElement('audio');
keepEl.loop = true;
keepEl.setAttribute('playsinline', '');
keepEl.addEventListener('play', function () { kaOnPlayEdge(); });
keepEl.addEventListener('pause', function () { kaOnPauseEdge(); });
return { el: keepEl, mode: KA_MODE_MEDIA, arm: function (s) { keepEl.src = s; }, kill: null };
}
function kaTeardownTransducer() {
const old = keepAudio; keepAudio = null; // 先摘在册：换通道那一刻的 pause 边沿不该排补播
if (!old) return;
try { if (old.el && old.el.pause) old.el.pause(); } catch (e) {}
try { if (old.kill) old.kill(); } catch (e) {}
}
function kaBuildTransducer(level) {
kaTeardownTransducer();
const src = kaCustomAudio || ensureKeepAudioDataUrl();
if (!src) return false;
let t = kaNoDuckNow() ? kaMakeWebAudioKeep() : kaMakeMediaKeep();
if (!t) { kaWaBroken = true; t = kaMakeMediaKeep(); } // #1489④ 环境不支持＝静默回落，保活不因新档而死
keepAudio = t;
kaSetToneLevel(level || KA_VOL_BASE); // #1374a：档位只有一个写入方；#724 基础档＋#1374b visible⇒0／hidden⇒该档
t.arm(src);
return true;
}
function kaSwapTransducer(resetBase) {
if (!keepEnabled) return;
if (!kaBuildTransducer(resetBase ? KA_VOL_BASE : kaToneLevel)) return;
if (kaNoDuckNow()) kaReleaseKeepMediaSession(); else setKeepMediaSession(); // #1489③
if (!musicNowPlaying()) { try { const p = keepAudio.el.play(); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
}
function kaReleaseKeepMediaSession() {
try {
if (window.__musicPlaying || musicIntentPlaying()) return; // 歌曲在播／还想播＝那条是 music-player 自己的，不摘
if (!('mediaSession' in navigator) || !navigator.mediaSession) return;
const md = navigator.mediaSession.metadata;
if (md && String(md.title) !== 'Mochi 后台保活') return; // 不是我们的条，不摘
} catch (e) { return; }
kaClearKeepMediaSession();
}
function kaClearKeepMediaSession() {
if (window.__musicPlaying) return;
try {
if ('mediaSession' in navigator && navigator.mediaSession) {
try { navigator.mediaSession.playbackState = 'paused'; } catch (e2) {}
navigator.mediaSession.metadata = null;
try { navigator.mediaSession.setActionHandler('play', null); } catch (e) {}
try { navigator.mediaSession.setActionHandler('pause', null); } catch (e) {}
}
} catch (e) {}
}
let kaTimer = null;     // 排中的退避补播定时器
let kaDelay = 0;        // 下一次补播间隔 ms；0=不在退避轨道
let kaPauseStreak = 0;  // 连续被打断次数（稳定播放一段时间后清零）
let kaLastPlayAt = 0;   // 最近一次 play() 被接受的时间（音频跑起来后刷新）
let kaPlayFailStreak = 0; // 连续 play() 被拒次数（补播一直失败时翻倍退避，不无限撞墙）
function kaCfg() {
let base = 5000, max = 60000;
try { if (typeof window.__kaRetryBaseMs === 'number') base = Math.max(1, window.__kaRetryBaseMs); } catch (e) {}
try { if (typeof window.__kaRetryMaxMs === 'number') max = Math.max(1, window.__kaRetryMaxMs); } catch (e) {}
return { base: base, max: Math.max(base, max) };
}
function kaStableMs() {
try { if (typeof window.__kaStableMs === 'number') return Math.max(1, window.__kaStableMs); } catch (e) {}
return 90000;
}
function kaSchedule(delayMs) {
if (!keepEnabled || kaTimer) return;
const cfg = kaCfg();
if (!delayMs) {
kaPauseStreak++;
delayMs = Math.min(cfg.base * Math.pow(2, Math.min(kaPauseStreak - 1, 10)), cfg.max);
}
if (document.visibilityState === 'hidden' && delayMs > 20000) delayMs = 20000;
kaDelay = delayMs;
window.__kaNextDelayMs = delayMs; // 回归探针
kaTimer = setTimeout(function () {
kaTimer = null;
if (!keepEnabled || !keepAudio || !keepAudio.el || musicNowPlaying()) { kaDelay = 0; return; }
if (!keepAudio.el.paused) { kaDelay = 0; return; }
const p = keepAudio.el.play();
const after = function () {
if (keepEnabled && keepAudio && keepAudio.el && keepAudio.el.paused && !musicNowPlaying()) {
const c2 = kaCfg();
kaSchedule(Math.min((kaDelay || c2.base) * 2, c2.max));
}
};
if (p && p.then) p.then(after, after); else after();
}, kaDelay);
}
function kaStopTimer() { if (kaTimer) { clearTimeout(kaTimer); kaTimer = null; } kaDelay = 0; }
function kaResetBackoff() { kaStopTimer(); kaPauseStreak = 0; kaPlayFailStreak = 0; }
function kaMarkPlayed() { kaLastPlayAt = Date.now(); }
function musicNowPlaying() {
try {
const m = window.__mochiMusic;
if (m && m.el && m.el.paused === false) return true;
if (m && m.el && m.el.paused === true) return false;
} catch (e) {}
try { return !!window.__musicPlaying; } catch (e) { return false; }
}
function syncKeepForMusic() {
if (!keepAudio || !keepAudio.el) return;
try {
if (musicNowPlaying()) {
if (!keepAudio.el.paused) keepAudio.el.pause(); // 让位：音乐在播，保活音频暂停
} else if (keepEnabled && keepAudio.el.paused) {
if (kaTimer || kaDelay) return;
try {
const m = window.__mochiMusic;
if (window.__musicPlaying && m && m.el && m.el.paused && m.want && m.want()) {
const pr = m.el.play();
if (pr && pr.catch) pr.catch(function () {});
}
} catch (e) {}
const p = keepAudio.el.play();
if (p && p.catch) p.catch(function () {});
setKeepMediaSession();
}
} catch (e) {}
}
(function installMusicPlayingWatcher() {
try {
let v = !!window.__musicPlaying;
Object.defineProperty(window, '__musicPlaying', {
configurable: true,
get: function () { return v; },
set: function (nv) {
nv = !!nv;
if (nv === v) return;
v = nv;
setTimeout(syncKeepForMusic, 0);
}
});
} catch (e) {}
})();
const KA_VOL_BASE = 0.2, KA_VOL_MAX = 0.35;
let KEEP_AUDIO_DATAURL = '', KEEP_AUDIO_WAV = null;
let kaToneLevel = KA_VOL_BASE; // #724 分级读数：断流命中一次升 KA_VOL_MAX，本会话不回改
function kaVisibleNow() { try { return document.visibilityState === 'visible'; } catch (e) { return false; } }
function kaApplyToneVolume() {
try {
if (!keepAudio || !keepAudio.el) return;
keepAudio.el.volume = kaCustomAudio ? 1 : (kaVisibleNow() ? 0 : kaToneLevel);
} catch (e) {}
}
function kaSetToneLevel(v) { kaToneLevel = v; kaApplyToneVolume(); }
document.addEventListener('visibilitychange', function () { kaApplyToneVolume(); });
function kaIsIOS() {
try { return !!(window.mochiDevice || {}).isIOS; } catch (e) {}
return false;
}
function kaYieldStealFocus() {
return kaIsIOS() && document.visibilityState === 'hidden';
}
function ensureKeepAudioDataUrl() {
if (KEEP_AUDIO_DATAURL) return KEEP_AUDIO_DATAURL;
try {
const sr = 44100, sec = 1, n = sr * sec;
const amp = kaIsIOS() ? 0.002 : 0.02;
const freq = 18000;
const buf = new ArrayBuffer(44 + n * 2);
const dv = new DataView(buf);
const ws = function (o, s) { for (let i = 0; i < s.length; i++) dv.setUint8(o + i, s.charCodeAt(i)); };
ws(0, 'RIFF'); dv.setUint32(4, 36 + n * 2, true); ws(8, 'WAVE');
ws(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
dv.setUint32(24, sr, true); dv.setUint32(28, sr * 2, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
ws(36, 'data'); dv.setUint32(40, n * 2, true);
for (let i = 0; i < n; i++) {
const v = Math.sin(2 * Math.PI * freq * (i / sr)) * amp;
dv.setInt16(44 + i * 2, Math.round(v * 32767), true);
}
const bytes = new Uint8Array(buf);
KEEP_AUDIO_WAV = buf; // #1489：WebAudio 转子要 ArrayBuffer 本体（媒体元素那份走 dataURL）
let bin = '';
for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
KEEP_AUDIO_DATAURL = 'data:audio/wav;base64,' + btoa(bin);
} catch (e) { KEEP_AUDIO_DATAURL = ''; KEEP_AUDIO_WAV = null; }
return KEEP_AUDIO_DATAURL;
}
function musicIntentPlaying() { try { return !!window.__musicWantPlay; } catch (e) { return false; } }
function setKeepMediaSession() {
try {
if (!('mediaSession' in navigator) || !navigator.mediaSession || !window.MediaMetadata) return;
if (window.__musicPlaying) return; // 音乐在播，保留音乐的媒体条
if (musicIntentPlaying()) return; // 音乐还想播（瞬断暂停中），不覆盖歌曲媒体条
if (kaNoDuckNow()) { kaReleaseKeepMediaSession(); return; }
navigator.mediaSession.metadata = new window.MediaMetadata({
title: 'Mochi 后台保活',
artist: 'mochi',
album: '后台消息提醒运行中'
});
try { navigator.mediaSession.playbackState = 'playing'; } catch (e) {}
try {
navigator.mediaSession.setActionHandler('play', function () {});
navigator.mediaSession.setActionHandler('pause', function () {});
} catch (e) {}
} catch (e) {}
}
let kaPc1 = null, kaPc2 = null, kaWebrtcTimer = null;
let kaCand1 = [], kaCand2 = [];
let kaWebrtcBootTimer = null;   // 启动延迟建锚定时器
let kaWebrtcDiscTimer = null;   // disconnected 自愈观察窗定时器
let kaWebrtcRebuildDelay = 0;   // 下次重建间隔 ms（指数退避轨道）；0=不在轨道
let kaWebrtcOkAt = 0;           // 最近一次进入 connected 的时刻（稳定判定用）
function kaWebrtcDeferredStart(delayMs) {
if (kaWebrtcBootTimer) { clearTimeout(kaWebrtcBootTimer); kaWebrtcBootTimer = null; }
kaWebrtcBootTimer = setTimeout(function () {
kaWebrtcBootTimer = null;
if (!keepEnabled || kaPc1 || kaPc2) return;
if (document.hidden) return;
kaWebrtcStart();
}, delayMs);
}
function kaWebrtcScheduleRebuild() {
if (kaWebrtcOkAt && Date.now() - kaWebrtcOkAt > 300000) kaWebrtcRebuildDelay = 0;
kaWebrtcRebuildDelay = kaWebrtcRebuildDelay ? Math.min(kaWebrtcRebuildDelay * 2, 900000) : 30000;
if (keepEnabled && !kaWebrtcTimer) kaWebrtcTimer = setTimeout(function () {
kaWebrtcTimer = null;
if (!keepEnabled || document.hidden) return;
kaWebrtcStart();
}, kaWebrtcRebuildDelay);
}
function kaWebrtcStart() {
if (kaPc1 || kaPc2) return;
if (kaWebrtcTimer) { clearTimeout(kaWebrtcTimer); kaWebrtcTimer = null; }
if (kaWebrtcBootTimer) { clearTimeout(kaWebrtcBootTimer); kaWebrtcBootTimer = null; }
if (kaWebrtcDiscTimer) { clearTimeout(kaWebrtcDiscTimer); kaWebrtcDiscTimer = null; }
if (typeof RTCPeerConnection === 'undefined') return;
try {
const p1 = new RTCPeerConnection(), p2 = new RTCPeerConnection();
p1.onicecandidate = function (e) { if (e.candidate) kaCand1.push(e.candidate); };
p2.onicecandidate = function (e) { if (e.candidate) kaCand2.push(e.candidate); };
p1.createDataChannel('mochi-ka');
const wire = function (a, b) {
return a.createOffer()
.then(function (o) { return a.setLocalDescription(o); })
.then(function () { return b.setRemoteDescription(a.localDescription); })
.then(function () { return b.createAnswer(); })
.then(function (ans) { return b.setLocalDescription(ans); })
.then(function () { return a.setRemoteDescription(b.localDescription); });
};
const gathered = function (pc) {
return new Promise(function (res) {
let done = false;
const fin = function () { if (!done) { done = true; res(); } };
try { if (pc.iceGatheringState === 'complete') { fin(); return; } } catch (e) { fin(); return; }
try {
pc.addEventListener('icegatheringstatechange', function () {
try { if (pc.iceGatheringState === 'complete') fin(); } catch (e) { fin(); }
});
} catch (e) { fin(); }
setTimeout(fin, 3000);
});
};
const flush = function () {
try { for (let i = 0; i < kaCand2.length; i++) p1.addIceCandidate(kaCand2[i]); } catch (e) {}
try { for (let i = 0; i < kaCand1.length; i++) p2.addIceCandidate(kaCand1[i]); } catch (e) {}
};
wire(p1, p2)
.then(function () { return Promise.all([gathered(p1), gathered(p2)]); })
.then(flush)
.catch(function () { kaWebrtcStop(); kaWebrtcScheduleRebuild(); });
p1.onconnectionstatechange = function () {
const st = p1.connectionState;
if (st === 'connected') {
kaWebrtcOkAt = Date.now();
if (kaWebrtcDiscTimer) { clearTimeout(kaWebrtcDiscTimer); kaWebrtcDiscTimer = null; }
return;
}
if (st === 'disconnected') {
if (kaWebrtcDiscTimer) return;
kaWebrtcDiscTimer = setTimeout(function () {
kaWebrtcDiscTimer = null;
if (!kaPc1) return;
const s2 = kaPc1.connectionState;
if (s2 === 'connected') { kaWebrtcOkAt = Date.now(); return; }
kaWebrtcStop();
kaWebrtcScheduleRebuild();
}, 8000);
return;
}
if (st === 'failed' || st === 'closed') {
kaWebrtcStop();
kaWebrtcScheduleRebuild();
}
};
kaPc1 = p1; kaPc2 = p2;
} catch (e) {}
}
function kaWebrtcStop() {
if (kaWebrtcTimer) { clearTimeout(kaWebrtcTimer); kaWebrtcTimer = null; }
if (kaWebrtcBootTimer) { clearTimeout(kaWebrtcBootTimer); kaWebrtcBootTimer = null; }
if (kaWebrtcDiscTimer) { clearTimeout(kaWebrtcDiscTimer); kaWebrtcDiscTimer = null; }
try { if (kaPc1) kaPc1.close(); } catch (e) {}
try { if (kaPc2) kaPc2.close(); } catch (e) {}
kaPc1 = kaPc2 = null;
kaCand1 = []; kaCand2 = [];
}
const KA_HB_KEY = 'xy-home-v2:__ka-hb';
let kaHbTimer = null;
let kaHb = null;
function kaHbTick() {
if (!kaHb) return;
kaHb.n++;
kaHb.ts = Date.now();
try { kaHb.trail.push(kaHb.ts); if (kaHb.trail.length > 8) kaHb.trail.shift(); } catch (e) {}
try { if (window.idbSet) window.idbSet(KA_HB_KEY, kaHb); } catch (e) {}
}
function kaHbStart() {
if (kaHbTimer) return;
kaHb = { n: 0, hid: Date.now(), ts: Date.now(), resumed: 0, trail: [] };
kaHbTick();
kaHbTimer = setInterval(kaHbTick, 30000);
}
function kaHbStop() {
if (kaHbTimer) { clearInterval(kaHbTimer); kaHbTimer = null; }
}
let kaEv = { stall: 0, died: 0, diedAt: [] };
try {
const _evSaved = gGet('__ka-ev');
if (_evSaved && String(_evSaved).charAt(0) === '{') {
const _ev = JSON.parse(_evSaved);
if (_ev && typeof _ev === 'object') kaEv = Object.assign(kaEv, _ev);
}
} catch (e) {}
function kaEvSave() { try { gSet('__ka-ev', JSON.stringify(kaEv)); } catch (e) {} }
let kaDiedNotice = false; // #1199 TDZ 闸：必须声明在 sessBootCheck() 之前
const SESS_KEY = '__sess-alive';
function sessMark(closed) { try { gSet(SESS_KEY, JSON.stringify({ t: Date.now(), closed: !!closed })); } catch (e) {} }
function sessBootCheck() {
try {
const prev = JSON.parse(gGet(SESS_KEY) || 'null');
if (prev && typeof prev.t === 'number' && !prev.closed && (Date.now() - prev.t) < 30 * 60 * 1000) {
kaEv.died++;
kaEv.diedAt = kaEv.diedAt || [];
kaEv.diedAt.push(Date.now());
if (kaEv.diedAt.length > 30) kaEv.diedAt.shift();
kaEvSave();
kaDiedNotice = true;
}
} catch (e) {}
sessMark(false);
}
try { window.addEventListener('pagehide', function () { sessMark(true); }); } catch (e) {}
try { document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') sessMark(false); }); } catch (e) {}
document.addEventListener('visibilitychange', function () {
if (document.visibilityState === 'hidden') {
if (!keepEnabled) return;
kaHbStart();
} else {
if (kaHb) {
kaHb.resumed = Date.now();
if (kaHb.ts && kaHb.resumed - kaHb.ts > 90000) {
kaEv.stall++; kaEvSave();
try { if (keepAudio && keepAudio.el && !kaCustomAudio) kaSetToneLevel(KA_VOL_MAX); } catch (e) {}
if (kaHb.hid && kaHb.resumed - kaHb.hid >= 600000) {
toast('⚠ 挂后台太久，保活被系统冻结截断过\n这段时间的后台消息/后台弹窗可能失效（回本页已自动恢复）\n经常失效：彻底关闭网页重新打开，再把「后台保活」「后台弹窗」开关重新打开', 6000);
}
}
try { if (window.idbSet) window.idbSet(KA_HB_KEY, kaHb); } catch (e) {}
}
kaHbStop();
}
});
try {
sessBootCheck(); // #961：通用存活标记启动判定（含正常收尾标记，与保活开关无关）
if (window.idbGet) window.idbGet(KA_HB_KEY).then(function (old) {
if (kaDiedNotice) return;
if (old && old.n > 0 && !old.resumed && !old.bye) {
kaEv.died++;
kaEv.diedAt = kaEv.diedAt || [];
kaEv.diedAt.push(Date.now());
if (kaEv.diedAt.length > 30) kaEv.diedAt.shift();
kaEvSave();
kaDiedNotice = true;
tryShowKaDiedNotice();
}
}).catch(function () {});
} catch (e) {}
window.addEventListener('pagehide', function () {
if (!kaHb) return;
kaHb.bye = 1;
try { if (window.idbSet) window.idbSet(KA_HB_KEY, kaHb); } catch (e) {}
});
let kaPermNoticeArmed = false;
function kaLivenessOn() {
try { return !!keepEnabled || !!notifyEnabled; } catch (e) { return false; }
}
function kaNoticeCool(key, ms) {
try { const t = Number(gGet(key)) || 0; return t > 0 && (Date.now() - t) < ms; } catch (e) { return false; }
}
function kaNoticeStamp(key) { try { gSet(key, String(Date.now())); } catch (e) {} }
function kaNoticeAfterSplash(fn) {
try {
if (chanSplashGone()) { fn(); return; }
const s = document.getElementById('splash');
if (!s) { fn(); return; }
let done = false;
let mo = null, moBody = null, tmr = null;
const cleanup = function () {
done = true;
try { if (mo) mo.disconnect(); } catch (e) {}
try { if (moBody) moBody.disconnect(); } catch (e) {}
try { if (tmr) clearTimeout(tmr); } catch (e) {}
};
const fire = function () { if (done) return; cleanup(); try { fn(); } catch (e) {} };
if (typeof MutationObserver === 'function') {
mo = new MutationObserver(function () { if (chanSplashGone()) fire(); });
try { mo.observe(s, { attributes: true, attributeFilter: ['class', 'hidden'] }); } catch (e) {}
moBody = new MutationObserver(function () { if (!s.isConnected) fire(); });
try { moBody.observe(document.body, { childList: true }); } catch (e) {}
}
tmr = setTimeout(cleanup, 90000);
} catch (e) { try { fn(); } catch (e2) {} }
}
const MEM_NOTE_OFF = '__ka-mem-note-off';
function memNoteOff() { try { return gGet(MEM_NOTE_OFF) === '1'; } catch (e) { return false; } }
function recentDiedCount() {
try {
const cut = Date.now() - 48 * 3600 * 1000;
const list = Array.isArray(kaEv.diedAt) ? kaEv.diedAt : [];
const keep = list.filter(function (t) { return typeof t === 'number' && t >= cut; });
if (keep.length !== list.length) { kaEv.diedAt = keep; kaEvSave(); }
return keep.length;
} catch (e) { return 0; }
}
const MEM_HOW_TO = '页面在后台被手机收回，是系统的省电与后台管控在做主，网站拦不住——但下面几条是真能少发生：\n\n① 别从「最近任务」把本站划掉（划掉＝你亲手关掉，回来一样要重载）。\n② 系统设置 → 应用 → 你用的浏览器 → 省电/电池 → 选「无限制 / 允许后台活动」；有「后台管理 / 自启动」的也一并设为允许。\n③ 最近任务里长按本站卡片选「锁定」（或小锁图标），一键清理后台时会跳过它。\n④ 不用时把 设置→系统 的「后台保活」关掉（它靠一直放近无声音频续命，本身也吃内存）。\n⑤ 设置→工具→「查看存储」清掉最占地方的一项（表情包大图/旧聊天记录，删前先导出备份）——页面越轻，越不容易被系统挑中收回。\n\n被收回不会丢数据：回到本页会自动重载接上，保活在你碰一下页面时自动恢复。';
function gotoStorageView() {
try {
const t = document.querySelector('.tabbar .tab[data-page="page-setting"]');
if (t) t.click();
setTimeout(function () {
try {
const tg = document.querySelector('#set-tabs .them-tab[data-sec="tools"]');
if (tg) tg.click();
} catch (e) {}
setTimeout(function () {
try { const r = document.getElementById('row-storage-view'); if (r && r.scrollIntoView) r.scrollIntoView({ block: 'center' }); } catch (e) {}
}, 300);
}, 350);
} catch (e) {}
}
function showMemWarnBar(recent) {
try {
if (memNoteOff()) return;
if (document.getElementById('mem-warn-bar')) return;
const b = document.createElement('div');
b.className = 'ver-update-bar';
b.id = 'mem-warn-bar';
b.innerHTML = '<span class="vub-txt"></span>'
+ '<span class="vub-act" id="mem-warn-how">怎么清</span>'
+ '<span class="vub-act" id="mem-warn-off">不再提示</span>'
+ '<span class="vub-act vub-close" id="mem-warn-x" role="button" aria-label="关闭本条提示">×</span>';
b.querySelector('.vub-txt').textContent = '近两天有 ' + recent + ' 次，这个页面在后台被手机收回后重新加载——切回来白一下/自动刷新就是它。是系统的省电与内存管控在做主，不是网站坏了，数据不会丢';
const close = function () { try { b.hidden = true; } catch (e) {} };
const how = b.querySelector('#mem-warn-how');
if (how) how.addEventListener('click', function (ev) {
try { ev.stopPropagation(); } catch (e) {}
try {
const ctl = window.openModal('怎么让它少被收回', '', function () { gotoStorageView(); }, { noInput: true, staticText: MEM_HOW_TO, big: true });
if (ctl && ctl.okText) ctl.okText('去清存储');
} catch (e) {}
});
const off = b.querySelector('#mem-warn-off');
if (off) off.addEventListener('click', function (ev) {
try { ev.stopPropagation(); } catch (e) {}
try { gSet(MEM_NOTE_OFF, '1'); } catch (e) {}
close();
});
const x = b.querySelector('#mem-warn-x');
if (x) x.addEventListener('click', function (ev) {
try { ev.stopPropagation(); } catch (e) {}
kaNoticeStamp('__ka-mem-note-at'); // 明确关掉＝这一轮冷却重新计时，不再当场复弹
close();
});
(document.body || document.documentElement).appendChild(b);
setTimeout(close, 60000); // 60s 自动收起，不常驻
} catch (e) {}
}
function tryShowKaDiedNotice() {
if (!kaDiedNotice) return;
if (memNoteOff()) { kaDiedNotice = false; return; }
try { if (document.visibilityState !== 'visible') return; } catch (e) { return; }
const recent = recentDiedCount();
if (recent >= 3) {
if (kaNoticeCool('__ka-mem-note-at', 7 * 24 * 3600 * 1000)) { kaDiedNotice = false; return; }
kaDiedNotice = false;
kaNoticeStamp('__ka-mem-note-at');
kaNoticeAfterSplash(function () { showMemWarnBar(recent); });
return;
}
if (kaNoticeCool('__ka-died-note-at', 12 * 3600 * 1000)) { kaDiedNotice = false; return; }
kaDiedNotice = false;
kaNoticeStamp('__ka-died-note-at');
toast('⚠ 刚才这个页面在后台被手机收回过一次（系统的省电/内存管控在做主）——所以切回来会白一下、重新加载。这不是网站坏了，也不会丢数据。想少发生：①别从最近任务划掉本站 ②设置→系统 关掉「后台保活」③设置→工具→「查看存储」清掉最占地方的一项。');
}
function nbPermPendingNotice() {
try { if (!notifyEnabled) return; } catch (e) { return; }
let p = 'default';
try { p = nbPermState(); } catch (e) { return; }
if (p !== 'default' && p !== 'denied') return;   // 已授权 / 本机无通知能力（unsupported）都不在此提示
if (kaNoticeCool('__nb-perm-note-at', 12 * 3600 * 1000)) return;
try { if (document.visibilityState !== 'visible') return; } catch (e) { return; }
kaNoticeStamp('__nb-perm-note-at');
toast(p === 'denied'
? '⚠「后台通知」开关开着，但浏览器还挡着本站的通知权限\n地址栏左侧图标 → 网站设置 → 通知 → 允许（允许后自动生效，不用再点开关）\n这是权限限制，不是开关坏了'
: '⚠「后台通知」开关开着，但浏览器还没给通知权限\n地址栏左侧图标 → 网站设置 → 通知 → 允许（没允许之前，后台消息不会弹窗）\n这是权限限制，不是开关坏了', 7000);
}
try {
if (kaDiedNotice) kaNoticeAfterSplash(tryShowKaDiedNotice);
setTimeout(function () { kaPermNoticeArmed = true; kaNoticeAfterSplash(nbPermPendingNotice); }, 20000);
} catch (e) {}
window.__kaProbe = function () {
let audio = null, ms = null;
try { audio = keepAudio && keepAudio.el ? { paused: !!keepAudio.el.paused, volume: keepAudio.el.volume, loop: !!keepAudio.el.loop } : null; } catch (e) {}
try { ms = ('mediaSession' in navigator && navigator.mediaSession) ? { metadata: !!navigator.mediaSession.metadata, state: navigator.mediaSession.playbackState } : null; } catch (e) {}
let music = null;
try {
const m = window.__mochiMusic;
music = {
flag: !!window.__musicPlaying,
paused: m && m.el ? !!m.el.paused : null,
want: m && m.want ? !!m.want() : null,
strict: musicNowPlaying()
};
} catch (e) {}
return {
keep: keepEnabled,
notify: notifyEnabled,
perm: ('Notification' in window) ? Notification.permission : 'unsupported',
anchor: keepAudio ? (keepAudio.mode || '?') : null,
noduck: kaNoDuckNow(),
duckIn: { saved: kaNoDuckSaved(), custom: kaCustomWanted(), broken: kaWaBroken },
waErr: kaWaBroken ? (kaWaErr || 'webaudio unavailable') : '',
audio: audio,
ms: ms,
music: music,
pc: kaPc1 ? (kaPc1.connectionState || 'new') : 'off',
pcGathering: kaPc1 ? (function () { try { return kaPc1.iceGatheringState || '?'; } catch (e) { return '?'; } })() : 'off',
pcCand: (kaCand1.length + kaCand2.length) | 0,
pcNext: kaWebrtcTimer ? kaWebrtcRebuildDelay : 0,
hb: kaHb ? { n: kaHb.n, hid: kaHb.hid, ts: kaHb.ts, resumed: kaHb.resumed, trail: (kaHb.trail || []).slice() } : null,
ev: { stall: kaEv.stall, died: kaEv.died }
};
};
function startKeepAlive(showToast) {
if (keepAudio) return;
try {
if (!kaBuildTransducer(KA_VOL_BASE)) { if (showToast) toast('后台保活启动失败（无法生成保活音频）'); return; }
const playIt = function () {
if (musicNowPlaying()) return; // v3.10.x：音乐在播，让位不抢音频（由 syncKeepForMusic 收回）
const p = keepAudio.el.play();
if (p && p.catch) p.catch(function () {});
};
playIt();
setKeepMediaSession();
kaWebrtcDeferredStart(10000);
const resumeOnInteraction = function () {
if (musicNowPlaying()) return; // v3.10.x：音乐在播，让位
if (keepAudio && keepAudio.el && keepAudio.el.paused) {
const p = keepAudio.el.play();
if (p && p.catch) p.catch(function () {});
}
};
document.addEventListener('click', resumeOnInteraction, { once: true });
document.addEventListener('touchstart', resumeOnInteraction, { once: true });
document.addEventListener('keydown', resumeOnInteraction, { once: true });
keepInterval = setInterval(function () {
try { if (window.__mochiPhase) window.__mochiPhase('ka-tick'); } catch (e0) {}
if (keepAudio && keepAudio.el) {
try {
if (musicNowPlaying()) {
if (!keepAudio.el.paused) keepAudio.el.pause();
return;
}
if (!keepAudio.el.paused) {
let hold = !kaNoDuckNow(); // #1489③：新档下这条心跳不再把 playbackState 按回 'playing'（那正是抢媒体焦点的那一手）
try {
if (document.visibilityState === 'hidden') {
const md = navigator.mediaSession && navigator.mediaSession.metadata;
hold = !!(md && String(md.title) === 'Mochi 后台保活');
}
} catch (e) { hold = true; }
if (hold) {
try {
if (navigator.mediaSession && navigator.mediaSession.playbackState !== 'playing') {
try { if (window.__mochiPhase) window.__mochiPhase('ka-ms'); } catch (e0) {}
navigator.mediaSession.playbackState = 'playing';
}
} catch (e) {}
}
if (kaPauseStreak && Date.now() - kaLastPlayAt > kaStableMs()) kaPauseStreak = 0;
return;
}
if (!kaTimer && !kaYieldStealFocus()) kaSchedule();
} catch (e) {}
}
}, 5000);
const requestWakeLock = function () {
if (navigator.wakeLock && document.visibilityState === 'visible') {
navigator.wakeLock.request('screen').then(function (sentinel) {
wakeSentinel = sentinel;
if (wakeSentinel) {
wakeSentinel.addEventListener('release', function () {
setTimeout(function () { if (keepEnabled) requestWakeLock(); }, 1000);
});
}
}).catch(function () {});
}
};
requestWakeLock();
if (showToast) {
if (!('Notification' in window)) {
toast('后台保活已启动（注意：本环境不支持系统通知，需 HTTPS 访问）');
} else if (Notification.permission !== 'granted') {
toast('后台保活已启动（通知未授权：去设置→后台通知→开启并允许权限）');
} else {
showSysNotification('后台保活已启动', { body: '正在播放静音音频以保持后台活跃，请勿关闭此页面' }).then(function (ok) {
toast(ok
? '后台保活已启动 · 通知栏应弹出提示条，若没有请到系统设置→通知→Chrome→允许通知'
: '后台保活已启动（通知发送未受理，请检查系统通知权限）');
});
}
}
} catch (e) {}
}
function stopKeepAlive(showToast) {
try { if (keepAudio && keepAudio.el) { keepAudio.el.pause(); keepAudio.el.removeAttribute('src'); try { keepAudio.el.load(); } catch (e2) {} } } catch (e) {}
try { if (keepAudio && keepAudio.kill) keepAudio.kill(); } catch (e) {}
kaClearKeepMediaSession();
try { if (wakeSentinel) { wakeSentinel.release(); } } catch (e) {}
wakeSentinel = null;
kaStopTimer();
kaPauseStreak = 0;
kaPlayFailStreak = 0;
kaWebrtcStop();
clearInterval(keepInterval);
keepAudio = null;
keepInterval = null;
if (showToast) toast('后台保活已关闭');
}
function healKeepAlive() {
if (!keepEnabled) return;
kaResetBackoff();
if (!kaPc1 && !kaWebrtcTimer && !kaWebrtcBootTimer) kaWebrtcDeferredStart(3000);
if (!musicNowPlaying() && keepAudio && keepAudio.el && keepAudio.el.paused) {
const p = keepAudio.el.play();
if (p && p.catch) p.catch(function () {});
}
[0, 600, 1800].forEach(function (d) {
setTimeout(function () {
if (!keepEnabled || musicNowPlaying()) return; // v3.10.x：音乐在播，让位
if (keepAudio && keepAudio.el && keepAudio.el.paused) {
const p = keepAudio.el.play();
if (p && p.catch) p.catch(function () {});
}
}, d);
});
setKeepMediaSession();
try {
if (navigator.wakeLock && document.visibilityState === 'visible') {
navigator.wakeLock.request('screen').then(function (sentinel) {
wakeSentinel = sentinel;
if (wakeSentinel) {
wakeSentinel.addEventListener('release', function () {
setTimeout(function () { if (keepEnabled) requestWakeLockTop(); }, 1000);
});
}
}).catch(function () {});
}
} catch (e) {}
}
let _fgResumeAt = 0;
let _fgFromHiddenFor = 0;
function _onFgVisible() {
const now = Date.now();
if (now - _fgResumeAt < 1000) return;
_fgResumeAt = now;
try { _fgFromHiddenFor = lastHiddenAt > 0 ? now - lastHiddenAt : 0; } catch (e) { _fgFromHiddenFor = 0; }
healKeepAlive();
try { document.dispatchEvent(new Event('mochi-fg-resume')); } catch (e) {}
}
document.addEventListener('visibilitychange', function () {
if (document.visibilityState === 'visible') _onFgVisible();
});
document.addEventListener('focus', function () {
if (document.visibilityState === 'visible') _onFgVisible();
});
window.addEventListener('pageshow', function (e) {
if (e.persisted || document.visibilityState === 'visible') _onFgVisible();
});
document.addEventListener('visibilitychange', function () {
if (document.visibilityState !== 'hidden') return;
if (!keepEnabled || !keepAudio || !keepAudio.el || musicNowPlaying()) return;
if (!keepAudio.el.paused) return;
if (kaYieldStealFocus()) return;
kaResetBackoff();
const p = keepAudio.el.play();
if (p && p.catch) p.catch(function () {});
kaSchedule();
});
function requestWakeLockTop() {
try {
if (navigator.wakeLock && document.visibilityState === 'visible' && keepEnabled) {
navigator.wakeLock.request('screen').then(function (sentinel) {
wakeSentinel = sentinel;
}).catch(function () {});
}
} catch (e) {}
}
document.addEventListener('music-media-release', function () {
if (keepEnabled) { setKeepMediaSession(); syncKeepForMusic(); }
});
function kaOpenEnableHints() {
try {
if (typeof window.openModal !== 'function') return;
window.openModal('后台保活已开启 · 三条必知', '', function () {}, {
noInput: true, pillSubmit: true,
pills: [{ label: '知道了', value: 'ok' }],
staticText: '保活＝页面在后台持续播放一段近无声音频，让系统不冻结本页。有两条硬限制（手机/浏览器限制，不是网站故障）：\n\n① 别的 App 会把保活截断：刷视频、听歌等会占用手机音频通道，保活音频被暂停＝保活失效，回到本页才自动恢复；被截断期间后台消息收不到、后台弹窗不弹。（反过来也一样：老路会把你正在听的音乐压低——现在默认静音音频改走「不抢其他 App 的声音」那条通道，切进切出不再忽响忽轻，代价是通知栏那条「Mochi 后台保活」不再出现；想要回到老路（占住音频通道、通知栏有媒体条）就把 设置→系统→「保活不抢其他 App 的声音」关掉。）\n\n② 后台挂久了会失效：系统省电/内存策略会把挂久的页面冻结甚至丢弃重载（Edge「睡眠标签页」/Chrome「内存节省程序」约 30 分钟就会丢）。失效后请彻底关闭网页重新打开，再把「后台保活」「后台弹窗」开关重新打开。\n\n③ 开着它时页面不会在后台自动换新版（换版要重载页面、会把后台运行打断）：顶部出现「检测到新版本」条时，你自己挑时间点「刷新使用新版」即可；不点也不影响使用，下次彻底关闭网页重开会自然换到新版。'
});
} catch (e) {}
}
const kaBtn = document.getElementById('bg-keepalive');
function syncKeepUI() { if (kaBtn) kaBtn.checked = keepEnabled; }
let kaInputAt = 0;
try {
const kaMarkInput = function (e) {
try { if (e && e.isTrusted === false) return; } catch (er) {}
kaInputAt = Date.now();
};
['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click', 'keydown'].forEach(function (t) {
try { document.addEventListener(t, kaMarkInput, { passive: true, capture: true }); } catch (err) {}
});
} catch (e) {}
function kaUserGesture(e) {
try {
if (e && e.isTrusted === false) return false;
if (Date.now() - kaInputAt <= 1200) return true;
if (navigator.userActivation && navigator.userActivation.hasBeenActive === false) return false;
} catch (er) {}
return true;
}
if (kaBtn) {
kaBtn.addEventListener('change', function (e) {
if (!kaUserGesture(e)) { syncKeepUI(); try { kaBtn.checked = keepEnabled; } catch (er) {} return; }
keepUserTouched = true; // #88：手动动过 → 回填后不再重读覆盖
keepEnabled = kaBtn.checked;
gSet('bg-keepalive', keepEnabled ? '1' : '0');
gSet('__ka-user-off', keepEnabled ? '0' : '1');
if (keepEnabled) { startKeepAlive(true); kaOpenEnableHints(); }
else stopKeepAlive(true);
});
}
const kaNoduckBtn = document.getElementById('bg-keep-noduck');
function syncKaNoduckUI() { try { if (kaNoduckBtn) kaNoduckBtn.checked = kaNoDuckSaved(); } catch (e) {} }
function kaApplyNoduckPref(on) {
gSet('__ka-noduck', on ? '1' : '0');
syncKaNoduckUI();
try { if (window.__mochiPhase) window.__mochiPhase('ka-noduck'); } catch (e) {}
kaSwapTransducer();
}
window.__kaNoduckSet = kaApplyNoduckPref;
if (kaNoduckBtn) kaNoduckBtn.addEventListener('change', function (e) {
if (!kaUserGesture(e)) { syncKaNoduckUI(); return; }
kaApplyNoduckPref(!!(e.target && e.target.checked));
});
syncKaNoduckUI();
(function () {
let saved = gGet('bg-keepalive');
if (saved === null) {
const old = store.get('bg-keepalive');
if (old !== null) { gSet('bg-keepalive', old); saved = old; }
}
keepEnabled = saved === null ? false : saved === '1';
if (gGet('__ka-user-off') === '1') {
keepEnabled = false;
if (saved === '1') gSet('bg-keepalive', '0');
}
syncKeepUI();
if (keepEnabled) startKeepAlive(false);
})();
const kaAudioBtn = document.getElementById('bg-keep-audio-btn');
function syncKaAudioUI() { if (kaAudioBtn) kaAudioBtn.textContent = kaAudioLabel(); }
if (kaAudioBtn) kaAudioBtn.addEventListener('click', function (e) {
e.preventDefault();
e.stopPropagation();
openKaAudioPicker();
});
kaLoadCustomAudio();
syncKaAudioUI();
try { document.addEventListener('mochi-restore-done', function () { kaLoadCustomAudio(); syncKaAudioUI(); }); } catch (e) {}
let notifyEnabled = false;
let notifyUserTouched = false; // v3.26.x #88：本会话用户手动动过通知开关 → 回填后不重读覆盖
const NOTIFY_ICON = (function () {
try { return new URL('./icon-512.png', location.href).href; } catch (e) { return ''; }
})();
let BADGE_DATAURL = '';
let badgeReady = false;
let badgeQueue = null;
function getBadgeUrl(cb) {
cb = cb || function () {};
if (badgeReady) { cb(BADGE_DATAURL); return; }
if (badgeQueue) { badgeQueue.push(cb); return; }
badgeQueue = [cb];
if (!NOTIFY_ICON) { badgeReady = true; BADGE_DATAURL = ''; const q = badgeQueue; badgeQueue = null; for (let i = 0; i < q.length; i++) q[i](''); return; }
const img = new Image();
img.onload = function () {
try {
const s = 96;
const c = document.createElement('canvas');
c.width = s; c.height = s;
const ctx = c.getContext('2d');
ctx.drawImage(img, 0, 0, s, s);
const d = ctx.getImageData(0, 0, s, s);
const px = d.data;
for (let i = 0; i < px.length; i += 4) {
const r = px[i], g = px[i + 1], b = px[i + 2];
if (r > 248 && g > 248 && b > 248) px[i + 3] = 0;   // 白底 → 透明
else { px[i] = 255; px[i + 1] = 255; px[i + 2] = 255; px[i + 3] = 255; } // 内容 → 白色不透明
}
ctx.putImageData(d, 0, 0);
BADGE_DATAURL = c.toDataURL('image/png');
} catch (e) { BADGE_DATAURL = ''; }
badgeReady = true;
const q = badgeQueue; badgeQueue = null;
for (let i = 0; i < q.length; i++) { try { q[i](BADGE_DATAURL); } catch (e2) {} }
};
img.onerror = function () { badgeReady = true; BADGE_DATAURL = ''; const q = badgeQueue; badgeQueue = null; for (let i = 0; i < q.length; i++) { try { q[i](''); } catch (e) {} } };
img.src = NOTIFY_ICON;
}
function dataUrlToBlob(dataUrl, cb) {
try {
fetch(dataUrl).then(function (r) { return r.blob(); }).then(function (b) {
cb(b && b.size ? b : null);
}, function () { cb(null); });
} catch (e) { cb(null); }
}
function prepMediaBlobs(target, done) {
const keys = ['icon', 'badge', 'image'];
let pending = 0;
const finish = function () { if (!pending && done) { const d = done; done = null; d(); } };
keys.forEach(function (k) {
const v = target[k];
if (typeof v === 'string' && v.indexOf('data:') === 0) {
pending++;
dataUrlToBlob(v, function (b) {
if (b) {
try { target[k] = URL.createObjectURL(b); } catch (e) { delete target[k]; }
} else {
delete target[k];
}
if (--pending === 0) finish();
});
}
});
finish();
}
function kaWithTimeout(p, ms) {
return new Promise(function (resolve, reject) {
let done = false;
const t = setTimeout(function () { if (!done) { done = true; const te = new Error('ka-timeout'); te.kaTimeout = true; reject(te); } }, ms);
try {
const pr = (typeof p === 'function') ? p() : p;
Promise.resolve(pr).then(function (v) { if (!done) { done = true; clearTimeout(t); resolve(v); } },
function (e) { if (!done) { done = true; clearTimeout(t); reject(e); } });
} catch (e) { if (!done) { done = true; clearTimeout(t); reject(e); } }
});
}
function kaSWReady() {
if (!('serviceWorker' in navigator) || !navigator.serviceWorker) return Promise.resolve(null);
const start = function () {
return navigator.serviceWorker.getRegistration().then(function (reg) {
return (reg && reg.active) ? reg : null;
}).catch(function () { return null; }).then(function (reg) {
if (reg) return reg;
try { navigator.serviceWorker.register('./sw.js').catch(function () {}); } catch (e) {}
return kaWithTimeout(navigator.serviceWorker.ready, 4000).then(function (r2) {
return r2 || null;
}).catch(function () { return null; });
});
};
return kaWithTimeout(start(), 5000).catch(function () { return null; });
}
let lastNotifyChannel = '';   // 'sw' | 'page' | 'none'：最近一次实际通道
window.bgNotifyLastChannel = function () { return lastNotifyChannel; };
let notifyUnsettled = 0;      // FIX 2026-09-25 #1241：本会话「通知已交出、内核回执未落地」的次数（诊断点名用）
window.bgNotifyUnsettled = function () { return notifyUnsettled; };
let swLaterQueue = [];        // FIX 2026-09-20 #921：待补发队列——原单发闸在等待窗内只收第一条，
let swLaterTimer = null;      // 「就绪即补发」等待窗（同时只挂一个定时器，到点统一 flush）
function swNotifyNote(ch, chanOut) {
lastNotifyChannel = ch;
if (typeof chanOut === 'function') { try { chanOut(ch); } catch (e) {} }
}
function swLaterFlush(reg) {
if (!swLaterTimer) return; // 已 flush 过（ready 与 60s 到点谁先到都只跑一次）
clearTimeout(swLaterTimer); swLaterTimer = null;
if (document.visibilityState !== 'hidden') {
for (let i = 0; i < swLaterQueue.length; i++) swNotifyNote('none', swLaterQueue[i].chanOut);
swLaterQueue = [];
return;
}
const q = swLaterQueue; swLaterQueue = [];
if (!reg) {
for (let i = 0; i < q.length; i++) swNotifyNote('none', q[i].chanOut);
chanDownPending += q.length;
tryShowNotifyHealBar();
return;
}
chanDownPending = 0;
try { const hb = document.getElementById('notify-heal-bar'); if (hb) hb.hidden = true; } catch (e) {}
for (let i = 0; i < q.length; i++) {
const o = Object.assign({}, q[i].opts);
delete o.image; delete o.icon; delete o.badge;
if (!o.urgency) o.urgency = 'high';
try { reg.showNotification(q[i].title, o); swNotifyNote('sw', q[i].chanOut); } catch (e) { swNotifyNote('none', q[i].chanOut); }
}
}
function swNotifyLater(title, opts, chanOut) {
if (!('serviceWorker' in navigator) || !navigator.serviceWorker) { swNotifyNote('none', chanOut); return; }
swLaterQueue.push({ title: title, opts: opts, chanOut: chanOut });
if (swLaterTimer) return;
swLaterTimer = setTimeout(function () { swLaterFlush(null); }, 60000);
kaWithTimeout(navigator.serviceWorker.ready, 60000).then(swLaterFlush, function () { swLaterFlush(null); });
}
let chanDownPending = 0;
let chanDownShown = 0;
let chanDownDismissAt = 0;
function chanSplashGone() {
const s = document.getElementById('splash');
return !s || !s.isConnected || s.classList.contains('hide');
}
function tryShowNotifyHealBar() {
if (!chanDownPending) return;
if (document.visibilityState !== 'visible' || !chanSplashGone()) return;
const n = chanDownPending; chanDownPending = 0;
if (chanDownShown >= 2 || Date.now() - chanDownDismissAt < 12 * 3600 * 1000) return;
chanDownShown++;
const bar = document.getElementById('notify-heal-bar');
if (!bar) return;
const txt = document.getElementById('notify-heal-txt');
if (txt) txt.textContent = '⚠ 后台通知通道未就绪：刚才有 ' + n + ' 条消息没能弹出。点「立即刷新」恢复；无效请彻底关闭浏览器后重开';
bar.hidden = false;
const act = document.getElementById('notify-heal-refresh');
if (act) act.onclick = function () { try { location.reload(); } catch (e) {} };
const close = document.getElementById('notify-heal-close');
if (close) close.onclick = function () { chanDownDismissAt = Date.now(); bar.hidden = true; };
}
document.addEventListener('visibilitychange', function () {
if (document.visibilityState !== 'visible') return;
setTimeout(tryShowNotifyHealBar, 800); // 回前台补出条（隐藏期间发生的丢失也提示）；错开回前台渲染高峰
});
function showSysNotification(title, opts, chanOut) {
opts = opts || {};
const note = function (ch) {
lastNotifyChannel = ch;
if (typeof chanOut === 'function') { try { chanOut(ch); } catch (e) {} }
};
return new Promise(function (resolve) {
try {
if (!('Notification' in window) || Notification.permission !== 'granted') { note('none'); resolve(false); return; }
const hidden = document.visibilityState === 'hidden';
const pageFallback = function () {
const noMedia = Object.assign({}, opts);
delete noMedia.image;
delete noMedia.icon;
delete noMedia.badge;
note('page');
try {
new Notification(title, noMedia);
resolve(!hidden);
} catch (e) { note('none'); resolve(false); }
};
if ('serviceWorker' in navigator && navigator.serviceWorker) {
const swOpts = Object.assign({}, opts);
if (!swOpts.urgency) swOpts.urgency = 'high';
if (!swOpts.badge) swOpts.badge = BADGE_DATAURL || NOTIFY_ICON || undefined;
kaSWReady().then(function (reg) {
if (!reg) { if (hidden) { swNotifyLater(title, opts, chanOut); note('none'); resolve(false); } else { pageFallback(); } return; }
const STRIP_LADDER = [[], ['image'], ['image', 'badge'], ['image', 'badge', 'icon']];
let ladderIdx = 0;
const tryNext = function () {
if (ladderIdx >= STRIP_LADDER.length) { note('none'); resolve(false); return; }
const attempt = Object.assign({}, swOpts);
STRIP_LADDER[ladderIdx++].forEach(function (k) { delete attempt[k]; });
prepMediaBlobs(attempt, function () {
kaWithTimeout(function () { return reg.showNotification(title, attempt); }, 4000)
.then(function () { note('sw'); resolve(true); }, function (e) {
if (e && e.kaTimeout) { notifyUnsettled++; note('sw'); resolve(true); return; } // #1241 回执未落地＝按已挂出收手，绝不重发（旧写法退回 tryNext＝四级阶梯弹四条）
tryNext();
});
});
};
tryNext();
}).catch(pageFallback);
} else {
pageFallback();
}
} catch (e) { note('none'); resolve(false); }
});
}
function requestNotifyPermission(cb, failCb, opts) {
const quiet = !!(opts && opts.quiet);
const say = function (m) { if (!quiet) toast(m); };
const fail = function (why) { if (failCb) failCb(why); };
if (!('Notification' in window)) {
const _isIOS = !!(window.mochiDevice || {}).isIOS;
say(_isIOS
? 'iPhone / iPad 在 Safari 标签页里没有系统通知能力\n请到 Safari「添加到主屏幕」，之后从桌面图标打开本站再开这个开关；期间可先用「桌面消息弹窗」'
: '当前浏览器不支持系统通知\n请改用 Chrome/Edge 打开本站（安卓或电脑都行）');
fail('unsupported');
return;
}
if (Notification.permission === 'granted') { if (cb) cb(); return; }
if (Notification.permission !== 'default') {
say('通知权限被拒绝，请在浏览器设置中允许通知');
fail('denied');
return;
}
try {
let settled = false;
const once = function (p) {
if (settled) return;
settled = true;
if (p === 'granted') { if (cb) cb(); return; }
if (p === 'denied') { say('通知权限被拒绝，请在浏览器设置中允许通知'); fail('denied'); return; }
say('还没拿到通知权限：请在浏览器弹窗里点「允许」（地址栏左侧图标 → 网站设置 → 通知）');
fail('pending');
};
const ret = Notification.requestPermission(once);
if (ret && typeof ret.then === 'function') {
ret.then(function (p) { once(p); }, function () { once('error'); });
}
} catch (e) { fail('error'); }
}
const ndBtn = document.getElementById('bg-notify-nodedup');
let ndUserTouched = false;
function syncNoDedupUI() { if (ndBtn) ndBtn.checked = (gGet('bg-notify-nodedup') === '1'); }
if (ndBtn) {
syncNoDedupUI();
ndBtn.addEventListener('change', function (e) {
if (!kaUserGesture(e)) { syncNoDedupUI(); return; }
ndUserTouched = true;
if (ndBtn.checked) { gSet('bg-notify-nodedup', '1'); toast('已开启：以后每条消息都单独弹通知（内容重复时会连环弹）'); }
else { gSet('bg-notify-nodedup', '0'); toast('已关闭：恢复去重（内容相同或近期弹过的只弹一条）'); }
});
}
const nbBtn = document.getElementById('bg-notify');
function syncNotifyUI() { if (nbBtn) nbBtn.checked = notifyEnabled; }
function nbPermState() {
try { return ('Notification' in window) ? Notification.permission : 'unsupported'; } catch (e) { return 'unsupported'; }
}
const NB_SETTLE_MS = 12000; // 待决等待上限：覆盖「系统弹窗弹着、用户过几秒才点允许」的正常窗口
let nbAttempt = 0;          // 每轮「用户动开关」的代号：回调/轮询只认自己那一轮，过期即弃
let nbSettleTimer = null;
let nbSettlePoke = null;    // 待决轮询的「探一脚」入口（回前台/重新聚焦时立刻补查）
let nbAppliedFor = 0;       // 已落地的轮次（granted 可能从回调与轮询两边同时到）
function nbAttemptNext() {
nbAttempt++;
if (nbSettleTimer) { clearTimeout(nbSettleTimer); nbSettleTimer = null; }
nbSettlePoke = null;
return nbAttempt;
}
function nbRevertOff() { notifyEnabled = false; gSet('bg-notify', '0'); syncNotifyUI(); }
function nbApplyOn(my) {
if (my !== nbAttempt || nbAppliedFor === my) return;
nbAppliedFor = my;
notifyEnabled = true;
gSet('bg-notify', '1');
syncNotifyUI();
nbSyncPermWarn();   // #1014：权限已到位，撤掉行下那条标红说明（否则权限好了还挂着「还挡着」）
showSysNotification('通知已开启', { body: '后台消息提醒将正常弹窗' });
if (kaIsIOS()) setTimeout(function () { toast('iPhone 提示：受系统限制，后台弹窗不保证弹出；消息不会丢，回来自动补看'); }, 1600);
setTimeout(function () {
const keep = document.getElementById('bg-keepalive');
const keepOn = keepEnabled;
const userWantsKeepOff = gGet('bg-keepalive') === '0' || gGet('__ka-user-off') === '1';
if (!keepOn && userWantsKeepOff) {
toast('你已手动关闭「后台保活」，保持你的设置；但后台消息可能收不到通知，需要时请手动开启');
} else if (!keepOn) {
if (keep) keep.checked = true;
keepEnabled = true;
gSet('bg-keepalive', '1');
gSet('__ka-user-off', '0');
startKeepAlive(false);
syncKeepUI();
toast('已自动开启后台保活（后台消息必需）');
}
if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
toast('提醒：需 HTTPS 访问，浏览器才允许通知');
}
}, 400);
}
function nbNoticeOnce(key, msg) {
try { if (kaNoticeCool(key, 60 * 1000)) return; kaNoticeStamp(key); } catch (e) {}
toast(msg, 7000);
}
function nbPermWarnText() {
const p = nbPermState();
if (p === 'unsupported') {
return (window.mochiDevice || {}).isIOS
? '⚠ 本机没有网页通知能力（iPhone / iPad 的能力只在「Safari → 添加到主屏幕」后的独立应用形态里，Safari 标签页里没有）：装过去再回来开这个开关；期间请靠「桌面消息弹窗」的应用内横幅'
: '⚠ 本机浏览器没有通知能力（小米 / vivo / OPPO 自带浏览器、UC、夸克、Via 常见如此）：请改用 Chrome / Edge 打开本站';
}
if (!notifyEnabled) return '';
if (p === 'denied') return '⚠ 浏览器已把本站通知记成「屏蔽」（授权框反复弹出后 Chrome 会自动挡，多半不是你点了拒绝）。两条路恢复：① 地址栏左侧图标 → 权限 → 通知 → 改「允许」；② Chrome 右上角 ⋮ → 设置 → 网站设置 → 通知 → 「添加网站例外」→ 输入本站网址。改了仍不弹＝Chrome 对本站的自动屏蔽无法解除：请换 Edge / 电脑打开本站（聊天记录可在 设置 → 通用 导出 / 导入 迁移）。允许后自动生效，不用再点开关（此权限与「经期提醒」共用）；从主屏幕图标打开的（已安装应用）：长按图标卸载后重新「添加到主屏幕」即可重置授权';
if (p === 'default') return '⚠ 还没给本站通知权限：点「测试」或开关会请求一次；没弹授权框＝Chrome 对弹过多次的站静默拒绝。两条路手动恢复：① 地址栏左侧图标 → 权限 → 通知 → 允许；② Chrome ⋮ → 设置 → 网站设置 → 通知 → 「添加网站例外」→ 输入本站网址。允许后自动生效（此权限与「经期提醒」共用）；从主屏幕图标打开的（已安装应用）：卸载后重新「添加到主屏幕」可重置授权';
return '';
}
function nbSyncPermWarn() {
try {
const el = document.getElementById('bg-notify-perm-warn');
if (!el) return;
const t = nbPermWarnText();
el.textContent = t;
el.hidden = !t;
} catch (e) {}
}
let nbWaitingGrant = false;   // 意图在、权限没到位＝正等一个授权（等到了自动生效）
let nbWatchTimer = null;
let nbWatchFor = -1;          // 等待窗属于哪一轮（同轮不重挂，见 nbArmWatch）
function nbArmWatch(my) {
const p0 = nbPermState();
const want = !!notifyEnabled && (p0 === 'denied' || p0 === 'default');
if (nbWatchTimer && nbWaitingGrant && nbWatchFor === my && want) return;
if (nbWatchTimer) { clearTimeout(nbWatchTimer); nbWatchTimer = null; }
nbWaitingGrant = want;
nbWatchFor = my;
if (!nbWaitingGrant) return;
let ticks = 0;
const tick = function () {
nbWatchTimer = null;
if (my !== nbAttempt || !notifyEnabled) { nbWaitingGrant = false; return; }
const p = nbPermState();
try { nbSyncPermWarn(); } catch (e) {}   // #1014：读数为 default/unsupported 时标红说明也要跟着变
if (p === 'granted') { nbWaitingGrant = false; nbApplyOn(my); return; }
if (p === 'unsupported' || ++ticks >= 24) { nbWaitingGrant = false; return; }  // 2 分钟封顶，不做永动机
nbWatchTimer = setTimeout(tick, 5000);
};
nbWatchTimer = setTimeout(tick, 5000);
}
function nbHoldOn(my, why) {
if (my !== nbAttempt) return;
notifyEnabled = true;
gSet('bg-notify', '1');
syncNotifyUI();
nbSyncPermWarn();
nbArmWatch(my);
if (why === 'denied') {
nbNoticeOnce('__nb-denied-note-at',
'⚠ 浏览器这次没放行通知权限（可能没弹授权框就直接挡了）\n地址栏左侧图标 → 网站设置 → 通知 → 允许；列表里没有本站就在「允许」里手动添加本站网址\n开关已记住你的选择：允许后自动生效，不用再点一次开关');
}
nbArmRetry(my);
}
function nbSettleStart(my, quiet) {
const start = Date.now();
const tick = function () {
if (my !== nbAttempt) return;
if (nbSettleTimer) { clearTimeout(nbSettleTimer); nbSettleTimer = null; }
const p = nbPermState();
if (p === 'granted') { nbSettlePoke = null; nbApplyOn(my); return; }
if (p === 'denied') {
nbSettlePoke = null;
nbHoldOn(my, 'denied');
return;
}
if (Date.now() - start < NB_SETTLE_MS) {
nbSettleTimer = setTimeout(tick, (Date.now() - start) < 3000 ? 600 : 2000);
return;
}
nbSettlePoke = null;
if (!quiet) toast('通知权限还没定下来：地址栏左侧图标 → 网站设置 → 通知 → 允许；开关已为你保持开启，允许后自动生效');
nbArmRetry(my);
};
nbSettlePoke = tick;
nbSettleTimer = setTimeout(tick, 600);
}
let nbRetryTap = null;
let nbRetryUsed = 0;   // 哪一轮已经用过「下一次点按」这次机会
function nbArmRetry(my) {
if (nbRetryTap) {   // 单例：先撤掉上一份（同轮重复收口不得叠加监听）
try {
document.removeEventListener('pointerdown', nbRetryTap, true);
document.removeEventListener('keydown', nbRetryTap, true);
} catch (e) {}
nbRetryTap = null;
}
if (my !== nbAttempt || !notifyEnabled || nbPermState() !== 'default') return;
if (nbRetryUsed === my) return;
const onTap = function () {
document.removeEventListener('pointerdown', onTap, true);
document.removeEventListener('keydown', onTap, true);
if (nbRetryTap === onTap) nbRetryTap = null;
if (my !== nbAttempt) return;
const p = nbPermState();
if (p === 'granted') { nbApplyOn(my); return; }
if (p === 'denied') { nbHoldOn(my, 'denied'); return; }   // FIX #1014：同上，不回弹
if (p !== 'default') return;
nbRetryUsed = my;   // 这一轮的机会用掉了（用户再动一次开关才会换新的一轮）
requestNotifyPermission(null, function () {}, { quiet: true });
nbSettleStart(my, true);
};
nbRetryTap = onTap;
document.addEventListener('pointerdown', onTap, true);
document.addEventListener('keydown', onTap, true);
}
function nbPermRecheck() {
try { if (nbSettlePoke) nbSettlePoke(); } catch (e) {}
try { if (nbWaitingGrant && notifyEnabled && nbPermState() === 'granted') { nbWaitingGrant = false; nbApplyOn(nbAttempt); } } catch (e) {}
try { nbSyncPermWarn(); } catch (e) {}
}
try { window.addEventListener('focus', nbPermRecheck); } catch (e) {}
if (nbBtn) {
nbBtn.addEventListener('change', function (e) {
if (!kaUserGesture(e)) { syncNotifyUI(); try { nbBtn.checked = notifyEnabled; } catch (er) {} return; }
notifyUserTouched = true; // #88：手动动过 → 回填后不再重读覆盖
const my = nbAttemptNext();
if (nbBtn.checked) {
const p0 = nbPermState();
notifyEnabled = true;
gSet('bg-notify', '1');
syncNotifyUI();
nbSyncPermWarn();
if (p0 === 'unsupported') {
requestNotifyPermission(null, function () {
if (my !== nbAttempt) return;
nbAttemptNext(); nbRevertOff();
});
return;
}
requestNotifyPermission(function () {
if (my !== nbAttempt) return;
nbApplyOn(my);
}, function (why) {
nbHoldOn(my, why);
});
if (p0 === 'default') nbSettleStart(my, false);
return;
}
notifyEnabled = false;
gSet('bg-notify', '0');
nbWaitingGrant = false;
if (nbWatchTimer) { clearTimeout(nbWatchTimer); nbWatchTimer = null; }
nbAttemptNext();
syncNotifyUI();
nbSyncPermWarn();
});
}
(function () {
let saved = gGet('bg-notify');
if (saved === null) {
const old = store.get('bg-notify');
if (old !== null) { gSet('bg-notify', old); saved = old; }
}
notifyEnabled = saved === '1';
if ('Notification' in window && Notification.permission === 'granted') { getBadgeUrl(function () {}); }
syncNotifyUI();
nbSyncPermWarn();
if (notifyEnabled) nbArmWatch(nbAttempt);
})();
function reheatBgSwitches() {
try { if (!ndUserTouched) syncNoDedupUI(); } catch (e) {}
if (!keepUserTouched) {
const wantKeep = gGet('bg-keepalive') === '1' && gGet('__ka-user-off') !== '1';
if (wantKeep !== keepEnabled) {
keepEnabled = wantKeep;
syncKeepUI();
if (wantKeep) startKeepAlive(false);
else stopKeepAlive(false);
try { console.info('[mochi] #88 回填后重读后台保活：' + (wantKeep ? '开' : '关')); } catch (e) {}
}
}
if (!notifyUserTouched) {
const wantNotify = gGet('bg-notify') === '1';
if (wantNotify !== notifyEnabled) {
notifyEnabled = wantNotify;
syncNotifyUI();
if (wantNotify) getBadgeUrl(function () {}); // 预热 badge 单色图（同初始化）
try { console.info('[mochi] #88 回填后重读后台通知：' + (wantNotify ? '开' : '关')); } catch (e) {}
}
try { nbSyncPermWarn(); } catch (e) {}
try { nbArmWatch(nbAttempt); } catch (e) {}
}
}
try {
if (window.__mochiDataReady) setTimeout(reheatBgSwitches, 0);
else document.addEventListener('mochi-restore-done', function () { reheatBgSwitches(); });
document.addEventListener('mochi-wrj-heal', function () { reheatBgSwitches(); });
setTimeout(reheatBgSwitches, 16000); // 回填整体挂起设备的兜底
} catch (e) {}
const testBtn = document.getElementById('bg-notify-test');
if (testBtn) {
let testSeq = 0;          // 每轮点按的代号：迟到的异步结论只认自己那一轮
let env = [];             // 结果行（第一段写满即出，后续证据原地追加）
let resultShown = false;  // 结果单飞闸（发送/超时/队列回读三路只出一次，之后只改内容）
let verStale = false;     // 旧包（#761）——排查步骤据此把「先升级」排在第一位
const showResult = function () {
if (!env.length) return;
resultShown = true;
toast('测试结果：\n' + env.join('\n'), 6000);
};
const pushLine = function (line) {
if (env.indexOf(line) >= 0) return;
env.push(line);
if (resultShown) showResult();   // 已出过结果：原地重写同一条 toast（不重开一条，不动驻留窗口语义）
};
const envCheck = function () {
env = [];
resultShown = false;
verStale = false;
env.push(notifyEnabled
? '✓ 后台通知开关：已开启'
: '✗ 后台通知开关：未开启——后台消息不会弹通知（点本行开关把它打开）');
const p = nbPermState();
if (p === 'granted') env.push('✓ 通知权限：已允许');
else if (p === 'default') env.push('✗ 通知权限：还没允许——地址栏左侧图标 → 网站设置 → 通知 → 允许');
else if (p === 'denied') env.push('✗ 通知权限：被浏览器挡着——地址栏左侧图标 → 网站设置 → 通知 → 允许（允许后自动生效）');
else env.push('✗ 通知权限：本机浏览器没有通知能力——请改用 Chrome / Edge（安卓或电脑都行）');
let kp = null;
try { kp = (typeof window.__kaProbe === 'function') ? window.__kaProbe() : null; } catch (e) {}
if (!kp || !kp.keep) env.push('✗ 后台保活：未开启（后台不产生消息，通知无从弹起）');
else {
env.push((kp.audio && !kp.audio.paused) ? '✓ 后台保活：音频播放中' : '! 后台保活：音频已暂停（回本页自动恢复；后台消息可能到不了）');
const anchor = [];
if (kp.ms && kp.ms.metadata) anchor.push('媒体会话');
if (kp.pc && kp.pc !== 'off') anchor.push('连接保活');
if (kp.hb && kp.hb.n) anchor.push('心跳 ' + kp.hb.n + ' 拍');
if (anchor.length) env.push('· 保活锚点：' + anchor.join(' / '));
if (kp.ev && (kp.ev.stall || kp.ev.died)) env.push('! 历史取证：断流 ' + kp.ev.stall + ' 次 / 后台终止 ' + kp.ev.died + ' 次（被系统冻结或丢弃过——恢复口径见本行「功能说明」）');
}
try {
kaSWReady().then(function (reg) {
pushLine(reg
? '✓ 后台服务：已就绪（Service Worker 通道，切后台 / 关屏也能弹）'
: '! 后台服务：未就绪——只会走页面通道，切后台就不弹了（刷新页面后重测）');
});
} catch (e) {}
};
const queueProbe = function (wasHidden) {
kaSWReady().then(function (reg) {
if (!reg || !reg.getNotifications) return null;
return new Promise(function (res) {
setTimeout(function () {
try { reg.getNotifications().then(res, function () { res(null); }); } catch (e) { res(null); }
}, 500);
});
}).then(function (list) {
const found = !!(list && list.some && list.some(function (n) { return n && n.title === '后台通知测试'; }));
pushLine(found
? '✓ 已确认进入系统通知队列——手机上没看到＝系统层拦截（通知总开关/悬浮横幅/省电限制），见本行「功能说明」排查'
: '! 已提交但未进系统通知队列＝多半被系统拦截，见本行「功能说明」排查');
if (found && wasHidden) {
pushLine('✓ 发送时页面在后台——屏幕上方应有横幅；没看见＝系统层拦截（通知总开关/悬浮横幅/省电限制）见本行「功能说明」');
} else if (found) {
pushLine('! 前台发送不弹顶层横幅——要验「屏幕上方弹出」请用下方第二段：按 Home 切后台（或锁屏）再发一条');
}
}).catch(function () {});
};
const verProbe = function () {
try {
const sv = document.getElementById('splash-ver');
const localTs = Number(sv && sv.getAttribute('data-build-ts')) || 0;
kaWithTimeout(function () { return fetch('./version.json?v=' + Date.now()); }, 4000)
.then(function (r) { return r && r.json ? r.json() : null; })
.then(function (d) {
const ts = Number(d && d.ts) || 0;
if (!localTs || !ts) pushLine('! 版本：没问到线上版本（网络受限，不影响本测试）');
else if (ts > localTs) {
verStale = true;
pushLine('✗ 旧包正在运行：本页 ' + new Date(localTs).toLocaleString() + ' · 线上最新 ' + new Date(ts).toLocaleString() + '——「什么都没改弹窗突然全没」的常见原因，彻底关闭浏览器重开（升级新版本）后再测');
} else pushLine('✓ 版本已最新：' + new Date(ts).toLocaleString());
}, function () { pushLine('! 版本：没拉到 version.json（网络受限，不影响本测试）'); });
} catch (e) {}
};
const askSeen = function (phase2) {
if (typeof window.openModal !== 'function') return;
window.openModal('自检确认', '', function (choice) {
if (choice === 'seen') {
toast(phase2 ? '✓ 后台弹窗链路全通：切后台（锁屏）也能弹横幅' : '✓ 弹窗链路全通：以后后台消息没弹时，先回来点这个测试', 4000);
return;
}
if (choice !== 'miss') return;
const MARKS = ['①', '②', '③', '④', '⑤', '⑥'];
const steps = [];
const push = function (s) { steps.push(MARKS[steps.length] + ' ' + s); };
if (verStale) push('先升级：本页是旧版本包——彻底关闭浏览器再重开（或点顶部「刷新使用新版」），旧包＝「没改任何东西弹窗突然全没」的头号原因');
push('先关勿扰/免打扰：手机系统的「勿扰/免打扰」（iPhone 叫「专注模式」：勿扰·睡眠·驾驶·工作）会把所有应用的通知静默收进通知栏——屏幕上方不弹横幅，而网页读不到它的状态，所以体检全绿你也可能什么都没看到。先看下拉通知栏里有没有刚才那条测试通知：有＝被系统压住了，不是链路坏了，去系统设置关掉勿扰（或在勿扰里把本浏览器/桌面上的 Mochi 加进「允许的应用/例外」）；顺手确认这条通知没被长按成「静默/减少干扰」、浏览器「网站通知」那一类没单独关掉、iPhone 没开「定时推送摘要」');
push('重置浏览器通知权限：浏览器设置 → 网站设置 → 通知 → 把本站「关闭」再「允许」，然后强杀浏览器重开（「权限明明开着、通知却消失好几天」多数被这一步救活——JS 读到的一直是 granted，坏的是浏览器内部那条通道）');
push('系统通知设置：系统设置 → 通知管理 → 本浏览器 → 总开关打开、「允许横幅通知/在屏幕上方显示」打开、通知重要性选「提醒」；国产 ROM（vivo/OPPO/小米/华为）每项可能各自独立');
push('省电限制：允许本浏览器后台运行/关闭对它的省电优化（否则挂后台时整页被冻结，消息与通知都无从产生）；Edge 的「睡眠标签页」/Chrome 的「内存节省程序」默认把挂后台约 30 分钟的页面丢弃重载（表现＝回来时页面自动刷新、保活/通知可能被重置）——浏览器设置里把本站加入「永不睡眠/始终保持活动」名单');
steps.push('每做完一步就按 Home 键把页面切到后台、让 TA 发一条消息验证；全部走完仍不弹 → 用「信息诊断」里的反馈入口一键上报');
window.openModal('没弹出 → 按顺序排查（实效从高到低）', '', function () {}, {
noInput: true, big: true,
staticText: steps.join('\n')
});
}, {
noInput: true, lock: true,
staticText: (phase2
? '刚才按 Home 把页面切到后台（或锁屏）之后，屏幕上方弹出「后台通知测试（后台阶段）」这条横幅了吗？\n（通知栏里有小图标 ≠ 屏幕上方弹出；锁屏界面上的通知算弹出）'
: '刚才屏幕上方弹出「后台通知测试」横幅了吗？\n（通知栏里有小图标 ≠ 屏幕上方弹出；前台发送通常只进通知栏，要验横幅请用第二段：按 Home 切后台后再测一次）'),
pills: [{ label: '看到了，顶部弹出', value: 'seen' }, { label: '没看到', value: 'miss' }],
pillSubmit: true
});
};
const bgT2 = { armed: false, sent: false, done: false, ok: false, chan: '', reported: false, hideT: null, disarmT: null };
const bgT2Arm = function () {
if (bgT2.armed && !bgT2.sent) return;
if (bgT2.hideT) { clearTimeout(bgT2.hideT); bgT2.hideT = null; }
bgT2.armed = true; bgT2.sent = false; bgT2.done = false; bgT2.ok = false; bgT2.chan = ''; bgT2.reported = false;
toast('第二段已就绪：按 Home 把页面切到后台（可锁屏），5 秒后自动发一条；回到本页看结论', 7000);
if (bgT2.disarmT) clearTimeout(bgT2.disarmT);
bgT2.disarmT = setTimeout(function () { if (!bgT2.sent) bgT2.armed = false; }, 180000); // 3 分钟没切后台就作废
};
const bgT2Report = function () {
if (!bgT2.armed || !bgT2.sent || !bgT2.done || bgT2.reported) return;   // #1017：未落定不下结论
if (document.visibilityState === 'hidden') return;   // 后台弹的 toast 用户看不见，等回前台再说
bgT2.reported = true;
bgT2.armed = false;
if (bgT2.disarmT) { clearTimeout(bgT2.disarmT); bgT2.disarmT = null; }
const chTxt = bgT2.chan === 'sw' ? 'Service Worker 通道' : (bgT2.chan === 'page' ? '页面通道（后台会被系统抑制）' : '通道未就绪');
const sayIt = function () { toast('第二段（后台阶段）结果：\n'
+ (bgT2.ok
? '✓ 页面切到后台后发出的通知已提交系统（' + chTxt + '）\n（通知栏里有小图标 ≠ 屏幕上方弹出，下面请如实回答）'
: '✗ 页面切到后台后没能发出通知（' + chTxt + '）——后台弹窗这一半不通，见本行「功能说明」排查'), 8000); };
setTimeout(sayIt, 700);
if (bgT2.ok) setTimeout(function () { askSeen(true); }, 1800);
};
const offerPhase2 = function () {
if (typeof window.openModal !== 'function') return;
window.openModal('后台弹窗自测 · 第二段', '', function (choice) {
if (choice === 'go') { bgT2Arm(); return; }
if (choice === 'no') askSeen(false);
}, {
noInput: true,
staticText: '第一段测的是「现在能不能发出通知」。第二段测你真正关心的那一半：按 Home 把页面切到后台（可锁屏）之后还会不会弹。\n\n点「现在测（切后台）」后：按 Home → 页面在后台 5 秒后自动发一条 → 回到本页即出结论并问你看没看到。\n（第一段前台发的那条通常只进通知栏，屏幕上方横幅只能这样验）\n点「不用了」＝只测第一段，会照旧问你一句「刚才那条看到了吗」。',
pills: [{ label: '现在测（切后台）', value: 'go' }, { label: '不用了', value: 'no' }],
pillSubmit: true
});
};
document.addEventListener('visibilitychange', function () {
if (!bgT2.armed) return;
if (document.visibilityState === 'hidden') {
if (bgT2.sent || bgT2.hideT) return;
bgT2.hideT = setTimeout(function () {
bgT2.hideT = null;
if (!bgT2.armed || bgT2.sent || document.visibilityState !== 'hidden') return;
bgT2.sent = true;
try {
const nm = store.get('lbl-partner') || (window.taWord ? window.taWord() : 'TA');
showSysNotification('后台通知测试（后台阶段）', { body: '这条是在页面切到后台之后发出的 · 来自 ' + nm }, function (ch) { bgT2.chan = ch; })
.then(function (ok) { bgT2.ok = !!ok; bgT2.done = true; bgT2Report(); });
} catch (e) { bgT2.ok = false; bgT2.done = true; bgT2Report(); }
}, 5000);
return;
}
if (bgT2.hideT) { clearTimeout(bgT2.hideT); bgT2.hideT = null; }
bgT2Report();
});
const runTest = function (my) {
const testWasHidden = document.hidden;   // 发送那一刻在不在后台（决定「屏幕上方横幅」怎么解释）
let testChan = '';
let settled = false;
const settle = function () {
if (my !== testSeq || settled) return;
settled = true;
showResult();
if (testChan === 'sw') offerPhase2();
};
try {
const name = store.get('lbl-partner') || (window.taWord ? window.taWord() : 'TA');
showSysNotification('后台通知测试', { body: '来自 ' + name + ' · 如果能看到这条，后台通知就通了' }, function (ch) { testChan = ch; }).then(function (ok) {
if (my !== testSeq) return;
if (testChan === 'sw' && ok) {
pushLine('✓ 测试通知已发送并真正提交系统显示（Service Worker 通道：后台关屏也能弹）');
} else if (testChan === 'page') {
pushLine(ok
? '✓ 测试通知已发送（页面通道：仅本页前台可见）'
: '! 未真正送达：后台服务未就绪，页面通道在后台会被系统抑制（已挂自动补发，或刷新页面重试）');
} else {
pushLine('✗ 测试通知提交失败：被浏览器/系统拒绝——见本行「功能说明」排查（权限已允许仍被拒＝查系统设置里本浏览器的通知总开关）');
}
settle();
if (testChan === 'sw' && ok) queueProbe(testWasHidden);
verProbe();
});
} catch (e) {
pushLine('✗ 测试执行异常：' + (e && e.message ? e.message : e));
settle();
return;
}
setTimeout(function () {
if (my !== testSeq || settled) return;
settled = true;
pushLine('✗ 测试超时：通知发送链 8 秒未落定（应用内故障，非权限/系统问题）——请用「诊断信息」一键反馈');
showResult();
}, 8000);
};
testBtn.addEventListener('click', function () {
const my = ++testSeq;
toast('正在检查通知环境…');
envCheck();
if (!('Notification' in window)) {
if (!window.isSecureContext) {
pushLine('✗ 当前浏览器不支持 Notification API');
pushLine('原因：' + location.protocol + '//' + location.host + ' 不是安全上下文，浏览器不开放通知能力');
pushLine('解决：用 https:// 部署访问（GitHub Pages 即是 HTTPS）');
} else if (kaIsIOS()) {
pushLine('✗ 当前浏览器不支持 Notification API');
pushLine('原因：iPhone / iPad 的网页通知能力只在「Safari → 添加到主屏幕」后的独立应用形态里提供，Safari 标签页里没有');
pushLine('解决：到 Safari 分享菜单「添加到主屏幕」，之后从桌面图标打开本站再开这个开关；期间可先用 设置 → 系统 →「桌面消息弹窗」的应用内横幅');
} else {
pushLine('✗ 当前浏览器不支持 Notification API');
pushLine('原因：本机浏览器没有通知能力（小米 / vivo / OPPO 等自带浏览器、UC、夸克、Via 常见如此）');
pushLine('解决：改用 Chrome / Edge 打开本站（安卓或电脑都行）');
}
showResult();
return;
}
if (Notification.permission === 'default') {
Notification.requestPermission().then(function (p) {
if (my !== testSeq) return;
if (p === 'granted') { envCheck(); runTest(my); return; }
pushLine('✗ 通知权限：这次没能拿到' + (p === 'denied' ? '（浏览器没放行——可能没弹授权框就直接挡了）' : '（还没在弹窗里做选择）'));
pushLine('解决：地址栏左侧图标 → 网站设置 → 通知 → 允许（开关已记住你的选择，允许后自动生效）');
pushLine('② 若列表里没有本站：Chrome ⋮ → 设置 → 网站设置 → 通知 → 「添加网站例外」→ 输入 ' + location.origin);
pushLine('③ 上面改了还是不行＝Chrome 对本站的自动屏蔽无法解除：换 Edge / 电脑打开本站（数据在 设置 → 通用 导出 / 导入 迁移）');
if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) {
pushLine('本站当前是「已安装应用」（主屏图标）形态：通知权限由应用自己管理（Chrome 网站设置里不显示本站＝正常）。授权框不出现时——长按主屏图标卸载本应用，重新打开网站「添加到主屏幕」并允许通知，即可重置');
}
showResult();
}).catch(function () {
if (my !== testSeq) return;
pushLine('✗ 请求通知权限失败（浏览器没给授权框）——地址栏左侧图标 → 网站设置 → 通知 → 允许');
showResult();
});
return;
}
runTest(my);
});
}
const NOTIFY_KIND_LABEL = {
msg: '条新消息', checkin: '次查岗', chatreq: '次求聊天', ask: '条提问',
invite: '个申请', call: '次来电', mail: '封来信', feed: '条动态', wish: '个心愿', other: '条提醒'
};
let hiddenSent = {};
let hiddenSentCount = 0; // 总条数：只用来判「这一场后台发过没有」，文案不再拿它冒充消息数
let hiddenSentName = '';
const sentAdd = function (kind) {
hiddenSentCount++;
hiddenSent[kind] = (hiddenSent[kind] || 0) + 1;
};
const sentReset = function () { hiddenSent = {}; hiddenSentCount = 0; hiddenSentName = ''; };
const sentSummaryText = function () {
const order = ['msg', 'checkin', 'chatreq', 'ask', 'invite', 'call', 'mail', 'feed', 'wish', 'other'];
const parts = [];
order.forEach(function (k) { if (hiddenSent[k]) parts.push(hiddenSent[k] + ' ' + NOTIFY_KIND_LABEL[k]); });
if (!parts.length) return '你不在的时候有 ' + hiddenSentCount + ' 条提醒';
return '你不在的时候收到 ' + parts.join(' · ');
};
const notifyKind = function (extra) {
const k = extra && extra.kind;
return NOTIFY_KIND_LABEL[k] ? k : 'other';
};
const NOTIFY_LEDGER_KEY = '__notify-ledger';
function notifyLedger() {
try {
const raw = window.xyStore('xy-home-v2').get(NOTIFY_LEDGER_KEY);
if (!raw) return [];
const a = JSON.parse(raw);
return Array.isArray(a) ? a : [];
} catch (e) { return []; }
}
function notifyLedgerPush(entry) {
try {
const s = window.xyStore('xy-home-v2');
const list = notifyLedger().filter(function (x) { return x && x.ts > Date.now() - 6 * 3600 * 1000; });
list.push(entry);
while (list.length > 12) list.shift();
s.set(NOTIFY_LEDGER_KEY, JSON.stringify(list));
} catch (e) {}
}
function notifyConsume(tag) {
try {
const list = notifyLedger();
let hit = null;
for (let i = list.length - 1; i >= 0; i--) {
if (list[i] && list[i].tag === tag) { hit = list[i]; list.splice(i, 1); break; }
}
if (hit) window.xyStore('xy-home-v2').set(NOTIFY_LEDGER_KEY, JSON.stringify(list));
return hit;
} catch (e) { return null; }
}
function notifyEntryFromTag(tag) {
try {
const p = String(tag || '').split('|');
if (p[0] !== 'nk' || p.length < 4) return null;
return { kind: p[1], cid: p[2], tag: String(tag) };
} catch (e) { return null; }
}
function notifyRoute(entry) {
try {
if (entry && entry.cid && window.setActiveContact && entry.cid !== (window.__activeCid || 'default')) {
window.setActiveContact(entry.cid);
}
} catch (e) {}
try {
if (entry && entry.kind === 'mail' && typeof window.openMailPage === 'function') { window.openMailPage(); return true; }
if (typeof window.enterChat === 'function') { window.enterChat(); return true; }
} catch (x) {}
return false;
}
window.xyPendingNotifyClick = function () { return new Promise(function (res) { try { notifyPendingClick(res); } catch (e) { res(null); } }); };
function notifyPendingClick(cb) {
try {
if (!window.idbGet) { cb(null); return; }
Promise.resolve(window.idbGet('xy-home-v2:__notify-click')).then(function (raw) {
if (!raw) { cb(null); return; }
try { if (window.idbDelete) window.idbDelete('xy-home-v2:__notify-click'); } catch (e0) {}
let o = raw;
try { if (typeof raw === 'string') o = JSON.parse(raw); } catch (e1) { cb(null); return; }
if (!o || !o.tag || !o.ts || Date.now() - o.ts > 3 * 60000) { cb(null); return; }
cb(notifyConsume(String(o.tag)) || notifyEntryFromTag(String(o.tag)));
}, function () { cb(null); });
} catch (e) { cb(null); }
}
document.addEventListener('visibilitychange', function () {
const vis = document.visibilityState;
if (vis === 'hidden') {
hiddenSentCount = 0;
hiddenSentName = '';
return;
}
if (vis !== 'visible') return;
nbPermRecheck();
try { kaNoticeAfterSplash(tryShowKaDiedNotice); } catch (e) {}
try { if (kaPermNoticeArmed) kaNoticeAfterSplash(nbPermPendingNotice); } catch (e) {}
const saved = gGet('bg-notify');
if (saved === '1') {
const keepOn = keepEnabled;
if (!keepOn) {
toast('提醒：后台保活已关闭，后台消息到不了，通知不会弹（设置里开启）');
}
}
try {
const chatPage = document.getElementById('page-chat');
const inChat = chatPage && !chatPage.hidden;
const n = hiddenSentCount;
const who = hiddenSentName || store.get('lbl-partner') || (window.taWord ? window.taWord() : 'TA');
const summaryText = sentSummaryText(); // #1443d：先按类别拼好话，再清账（清早了就没得报）
sentReset();
if (!inChat && n > 0 && window.showDeskPopup) {
window.showDeskPopup({ name: who, text: summaryText, isHidden: false });
const now = Date.now();
if (saved === '1' && 'Notification' in window && Notification.permission === 'granted' &&
(!lastResumeNotifyAt || now - lastResumeNotifyAt > 30000)) {
lastResumeNotifyAt = now;
const notiIcon = (store.get('cs-avatar-partner') || store.get('avatar-partner') || '');
const sendNoti = function (iconVal) {
const o = { body: summaryText };
if (iconVal) o.icon = iconVal;
showSysNotification(who, o);
};
if (notiIcon && (notiIcon.indexOf('data:') === 0 || /^https?:\/\//i.test(notiIcon))) {
makeAvatarThumb(notiIcon, function (u) { sendNoti(u || notiIcon); });
} else {
sendNoti('');
}
}
}
} catch (e) {}
});
let lastResumeNotifyAt = 0; // v3.5.154：回前台汇总通知去重
let lastVisibleAt = Date.now();
let lastHiddenAt = 0; // v3.16.x：最近一次切后台时刻（修复过渡期闸门失效）
(function () {
const markVisible = function () {
if (document.visibilityState === 'visible') {
lastVisibleAt = Date.now();
lastHiddenAt = 0;
} else if (document.visibilityState === 'hidden') {
lastHiddenAt = Date.now();
}
};
document.addEventListener('visibilitychange', markVisible);
window.addEventListener('pageshow', markVisible);
window.addEventListener('focus', markVisible);
})();
const NOTIFY_HIDDEN_MIN_MS = 15000;
const NOTIFY_CHAT_DUP_MS = 5 * 60000;  // v3.20.x：历史聊天查重 15→5 分钟
const NOTIFY_SENT_DUP_MS = 2 * 60000;  // v3.20.x：已发通知查重 6→2 分钟
const NOTIFY_SEEN_DUP_MS = 3 * 60000;  // v3.20.x：前台看过记忆 15→3 分钟
const NOTIFY_FRESH_CHAT_DUP_MS = 30 * 60000;
function normNotifyKey(raw) {
let s = String(raw || '');
if (s.length > 1024) s = s.slice(0, 1024); // 先截断再正则，避免超长 base64 全文替换开销
s = s.replace(/data:[a-zA-Z0-9.+-]+\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '[附件]')
.replace(/@@m:[0-9a-f]{32}/g, '[附件]') // FIX 2026-09-13 #401 令牌串入指纹同口径
.replace(/\|\|\|.*$/, '')
.replace(/<[^>]*>/g, '');
return s.replace(/\s+/g, '').slice(0, 100);
}
function sampleDataUrl(dataUrl) {
try {
if (!dataUrl || typeof dataUrl !== 'string') return '';
const m = /^data:([a-zA-Z0-9.+-]+\/[a-zA-Z0-9.+-]+);base64,/.exec(dataUrl);
const b64 = m ? dataUrl.slice(m[0].length) : dataUrl;
const h = function (shift) {
let x = 0;
for (let i = shift; i < b64.length; i += 7) x = (x * 31 + b64.charCodeAt(i)) & 0x7fffffff;
return x.toString(36);
};
return '|' + (m ? m[1] : '?') + ':' + b64.length + ':' + h(0) + ':' + h(1) + ':' + h(2);
} catch (e) { return ''; }
}
function msgFingerprint(text, img) {
let t = String(text || '');
const isPh = /^\[(图片|表情包|语音|附件)\]$/.test(t.trim());
const imgOnly = isPh || !t.trim() || t.indexOf('data:') === 0;
let k = normNotifyKey(imgOnly && img ? '[附件]' : t);
const a = sampleDataUrl(img);
if (a) k += a;
return k;
}
function recentChatDup(key, refTs, windowMs) {
if (!key) return false;
try {
const arr = window.getChatMsgs ? window.getChatMsgs() : null;
if (!arr || !arr.length) return false;
const cutoff = Date.now() - (windowMs || NOTIFY_CHAT_DUP_MS);
for (let i = arr.length - 1, n = 0; i >= 0 && n < 150; i--, n++) {
const m = arr[i];
if (!m) continue;
const mts = m.ts || 0;
if (mts && mts < cutoff) break; // 追加有序，更早的不可能落在窗口内
if (refTs && (mts >= refTs - 2500 || (!mts && i === arr.length - 1) || Date.now() - mts < 2500)) continue;
if (m.side !== 'in') continue;
let t = m.text || '';
let img = '';
if ((!t || t.indexOf('data:') === 0) && m.parts && m.parts.length) {
const texts = [], images = [];
for (let p = 0; p < m.parts.length; p++) {
const part = m.parts[p];
if (!part || !part.k) continue;
if (part.k === 'text') texts.push(part.v);
else if (part.k === 'image' || part.k === 'sticker' || part.k === 'voice') images.push(part.v);
}
t = texts.join(' ');
img = images[0] || '';
} else if (t.indexOf('data:') === 0) {
img = t; // 无 parts 的旧式纯图消息：dataURL 即正文
t = '';
} else if (t.indexOf('|||') >= 0) {
t = t.split('|||')[0];
}
const mf = msgFingerprint(t, img);
if (mf === key) return true;
if (mf.length >= 6 && key.length > mf.length && key.length >= mf.length * 1.6 && key.indexOf(mf) >= 0) return true;
if (key.length >= 6 && mf.length > key.length && mf.length >= key.length * 1.6 && mf.indexOf(key) >= 0) return true;
}
} catch (e) {}
return false;
}
const notifiedRecently = new Map();
function notifiedDup(key) {
if (!key) return false;
const last = notifiedRecently.get(key);
return !!(last && Date.now() - last < NOTIFY_SENT_DUP_MS);
}
function markNotified(key) {
if (!key) return;
notifiedRecently.set(key, Date.now());
if (notifiedRecently.size > 60) { // 上限防膨胀：删最早的（Map 保持插入序）
notifiedRecently.delete(notifiedRecently.keys().next().value);
}
}
const seenRecently = new Map();
function markSeen(key) {
if (!key) return;
seenRecently.set(key, Date.now());
if (seenRecently.size > 80) { // 上限防膨胀：删最早的（Map 保持插入序）
seenRecently.delete(seenRecently.keys().next().value);
}
}
function seenDup(key) {
if (!key) return false;
const last = seenRecently.get(key);
return !!(last && Date.now() - last < NOTIFY_SEEN_DUP_MS);
}
let gateStats = { total: 0, tooFresh: 0, dup: 0, replay: 0, sent: 0 };
window.bgNotifyGateStats = function () { return Object.assign({}, gateStats); };
window.bgNotifyGateInfo = function (text, img, refTs) {
const nkey = msgFingerprint(text, img);
const transitionBlocks = lastHiddenAt > 0 && Date.now() - lastHiddenAt < NOTIFY_HIDDEN_MIN_MS &&
recentChatDup(nkey, refTs, NOTIFY_FRESH_CHAT_DUP_MS);
return {
hiddenForMs: Date.now() - lastVisibleAt,
tooFreshHidden: lastHiddenAt > 0 && Date.now() - lastHiddenAt < NOTIFY_HIDDEN_MIN_MS,
transitionBlocks: transitionBlocks,
dupNotified: notifiedDup(nkey),
dupSeen: seenDup(nkey),
dupInChat: recentChatDup(nkey, refTs),
identityBlocked: (function () {
try {
const d = window.__mochiMsgDelivered ? window.__mochiMsgDelivered(refTs, 'in') : null;
return !!(d && (d.vis || d.nAt));
} catch (e) { return false; }
})(),
nkey: nkey
};
};
window.bgLateCatchup = function (minHiddenMs, winMs) {
return Date.now() - _fgResumeAt < (winMs || 8000) && _fgFromHiddenFor >= (minHiddenMs || 60000);
};
window.bgNotifyCheck = function (text, ts, extra) {
if (!notifyEnabled) return;
extra = extra || {};
const nkey = msgFingerprint(text, extra.img);
if (document.visibilityState === 'visible') { if (!extra.late) { markSeen(nkey); return; } }
if (!('Notification' in window) || Notification.permission !== 'granted') return;
if (!extra.force && extra.msgTs) {
try {
const d = window.__mochiMsgDelivered ? window.__mochiMsgDelivered(extra.msgTs, 'in') : null;
if (d && (d.vis || d.nAt)) { gateStats.replay++; return; }
} catch (e) {}
}
gateStats.total++;
const force = !!extra.force;
if (!force && !bgNoDedup() && lastHiddenAt > 0 && Date.now() - lastHiddenAt < NOTIFY_HIDDEN_MIN_MS &&
recentChatDup(nkey, ts, NOTIFY_FRESH_CHAT_DUP_MS)) { gateStats.tooFresh++; return; }
if (!force && !bgNoDedup() && (notifiedDup(nkey) || seenDup(nkey))) { gateStats.dup++; return; }
if (!force && !bgNoDedup() && recentChatDup(nkey, ts)) { gateStats.dup++; return; }
gateStats.sent++; markNotified(nkey);
sentAdd(notifyKind(extra)); // #1443d：按类别记账，未登记的一律算「提醒」
hiddenSentName = extra.name || store.get('lbl-partner') || (window.taWord ? window.taWord() : 'TA');
const name = extra.name || store.get('lbl-partner') || (window.taWord ? window.taWord() : 'TA');
let t = '';
if (ts) {
const d = new Date(ts);
t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0');
}
const body = String(text || '收到一条新消息')
.replace(/data:[a-zA-Z0-9.+-]+\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '[附件]')
.replace(/@@m:[0-9a-f]{32}/g, '[图片]')
.replace(/\|\|\|.*$/, '');
const bodyFitted = window.taFit ? window.taFit(body) : body;
const opts = { body: (t ? t + '  ' : '') + (bodyFitted && bodyFitted.length > 40 ? bodyFitted.slice(0, 40) + '…' : bodyFitted) };
if (extra.callAlert) {
opts.vibrate = [700, 300, 700, 300, 700, 300, 700, 300, 700];
opts.requireInteraction = true;
opts.tag = 'mochi-call-' + (extra.callTag || 'call');
opts.renotify = true;
}
let bigIcon = '';   // 右侧大图标：联系人头像；无头像时兜底 mochi 字母图标（见下）
let previewImg = ''; // 展开大图：消息图片
const avatar = extra.avFixed
? (extra.av || '')
: (extra.av || store.get('cs-avatar-partner') || store.get('avatar-partner') || '');
if (avatar && (avatar.indexOf('data:') === 0 || /^https?:\/\//i.test(avatar))) bigIcon = avatar;
if (!bigIcon) bigIcon = NOTIFY_ICON;
if (extra.img && (extra.img.indexOf('data:') === 0 || /^https?:\/\//i.test(extra.img))) previewImg = extra.img;
const cropAvatarToSquare = makeAvatarThumb;
const sendFinal = function (iconVal) {
if (iconVal) opts.icon = iconVal;
if (previewImg) opts.image = previewImg;
const nk = notifyKind(extra);
const ncid = String(extra.cid || window.__activeCid || 'default');
let ntag = '';
try { ntag = String(opts.tag || ''); } catch (eT0) { ntag = ''; }
if (!ntag) {
ntag = 'nk|' + nk + '|' + ncid + '|' + Date.now().toString(36);
try { opts.tag = ntag; } catch (eT) {}
}
notifyLedgerPush({ tag: ntag, kind: nk, cid: ncid, ts: Date.now() });
showSysNotification(name, opts).then(function (ok) {
if (ok) {
try { if (extra.msgTs && window.__mochiMsgNotified) window.__mochiMsgNotified(extra.msgTs, 'in'); } catch (e) {}
} else {
notifiedRecently.delete(nkey); // #800：发送失败回滚决定点早记账，保留「失败可重试」
}
});
};
if (bigIcon) {
const cropFired = { v: false };
const cropTimer = setTimeout(function () { if (!cropFired.v) { cropFired.v = true; sendFinal(''); } }, 1200);
cropAvatarToSquare(bigIcon, function (u) {
clearTimeout(cropTimer);
if (cropFired.v) return;
cropFired.v = true;
sendFinal(u || bigIcon);
});
} else {
sendFinal(bigIcon);
}
};
function makeAvatarThumb(dataUrl, cb) {
try {
const img = new Image();
if (/^https?:\/\//i.test(dataUrl)) { img.crossOrigin = 'anonymous'; }
img.onload = function () {
try {
if (!img.width || !img.height) { cb(''); return; }
const maxSide = 96;
const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
const w = Math.max(1, Math.round(img.width * scale));
const h = Math.max(1, Math.round(img.height * scale));
const c = document.createElement('canvas');
c.width = w; c.height = h;
const ctx = c.getContext('2d');
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, w, h);
ctx.drawImage(img, 0, 0, w, h);
cb(c.toDataURL('image/jpeg', 0.85));
} catch (e) { cb(''); }
};
img.onerror = function () { cb(''); };
img.src = dataUrl;
} catch (e) { cb(''); }
}
const PSYNC_TAG = 'mochi-ta-msg';
const PSYNC_SNAP_KEY = 'xy-home-v2:psync-snap';
const PSYNC_QUEUE_KEY = 'xy-home-v2:psync-queue';
const PSYNC_SNAP_TTL = 7 * 24 * 60 * 60 * 1000;
const PSYNC_BUILTIN = [
'刚看到一句话，想起你了。',
'你在忙吗？我这边刚刚想到你。',
'没什么事，就是想跟你说句话。',
'今天也要好好吃饭呀。',
'突然很想你，就说一声。',
'记得喝水，别总忘了。',
'晚安前跟你说一声，我在。',
'有空的时候理理我呀。'
];
function psyncSupported() {
try { return 'serviceWorker' in navigator && 'PeriodicSyncManager' in window; } catch (e) { return false; }
}
function psyncStandalone() {
try { return !!(window.matchMedia && window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches); } catch (e) { return false; }
}
function psyncEnabled() { return gGet('psync-en') === '1'; }
function psyncPlainCard(s) {
if (typeof s !== 'string') return false;
const t = s.trim();
if (!t || t.length > 60) return false;
if (t.indexOf('|||') >= 0) return false;               // 语音卡
if (t.indexOf('data:') === 0) return false;            // 图片/表情包
if (window.mochiMediaIsToken && window.mochiMediaIsToken(t)) return false;
if (t.indexOf('http:') === 0 || t.indexOf('https:') === 0) return false;
return true;
}
function psyncShuffle(a) {
const r = a.slice();
for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = r[i]; r[i] = r[j]; r[j] = t; }
return r;
}
function psyncBuildSnapshot() {
let cc = [];
try { cc = ((window.getCustomCards ? window.getCustomCards() : []) || []).filter(psyncPlainCard).slice(0, 40); } catch (e) { cc = []; }
const picks = [];
psyncShuffle(cc).forEach(function (t) { picks.push({ t: t.trim(), k: 'cc' }); });
psyncShuffle(PSYNC_BUILTIN).slice(0, 4).forEach(function (t) { picks.push({ t: t, k: 'bl' }); });
const snap = {
v: 1,
ts: Date.now(),
cid: window.__activeCid || 'default',
name: (function () { try { return store.get('lbl-partner') || 'TA'; } catch (e) { return 'TA'; } })(),
texts: psyncShuffle(picks).slice(0, 12)
};
window.__psyncSnapCount = snap.texts.length;
try { if (window.idbSet) window.idbSet(PSYNC_SNAP_KEY, snap); } catch (e) {}
return Promise.resolve(snap);
}
window.__psyncBuildSnapshot = function () { return psyncBuildSnapshot(); };
async function psyncApply() {
if (!psyncSupported() || !psyncEnabled()) { psyncSyncStatus(); return; }
try {
await navigator.serviceWorker.ready;
const st = await navigator.permissions.query({ name: 'periodic-background-sync' });
if (st && st.state === 'denied') { psyncSyncStatus('denied'); return; }
await navigator.periodicSync.register(PSYNC_TAG, { minInterval: 6 * 60 * 60 * 1000 });
await psyncBuildSnapshot();
} catch (e) {}
psyncSyncStatus();
}
async function psyncTeardown() {
try { if (psyncSupported() && navigator.periodicSync.getTags) {
const tags = await navigator.periodicSync.getTags();
if (tags.indexOf(PSYNC_TAG) >= 0) await navigator.periodicSync.unregister(PSYNC_TAG);
} } catch (e) {}
psyncSyncStatus();
}
async function drainPsyncQueue(force) {
if (!force && window.nightModeActive && window.nightModeActive()) return 0;
if (!window.idbGet || !window.idbSet || !window.chatAddIn) return 0;
try { if (!force && performance.now() < 10000) return 0; } catch (e) {} // 开屏 10s 内不动，等聊天权威数据就绪
let arr = null;
try { arr = await window.idbGet(PSYNC_QUEUE_KEY); } catch (e) { return 0; }
if (!Array.isArray(arr) || !arr.length) return 0;
const cur = window.__activeCid || 'default';
const remain = [];
let delivered = 0;
for (let i = 0; i < arr.length; i++) {
const it = arr[i];
if (!it || typeof it.t !== 'string' || !it.t.trim()) continue;
if (!it.ts || Date.now() - it.ts > PSYNC_SNAP_TTL) continue;   // 过期丢弃
if ((it.cid || 'default') !== cur) { remain.push(it); continue; } // 别的桌面的留着
let dup = false;                                               // 防重复：最近 10 条同文本 30 分钟内视为已投递
try {
const msgs = window.getChatMsgs ? window.getChatMsgs() : null;
if (Array.isArray(msgs)) {
for (let j = Math.max(0, msgs.length - 10); j < msgs.length; j++) {
const m = msgs[j];
if (m && m.side === 'in' && m.text === it.t && Math.abs((m.ts || 0) - it.ts) < 30 * 60000) { dup = true; break; }
}
}
} catch (e) {}
if (!dup) { try { window.chatAddIn(it.t, { initiative: 1, silent: true }); delivered++; } catch (e) {} }
}
try { await window.idbSet(PSYNC_QUEUE_KEY, remain); } catch (e) {}
return delivered;
}
window.__psyncDrain = function (force) { return drainPsyncQueue(force === true); };
function psyncSyncStatus(state) {
const el = document.getElementById('psync-status');
if (!el) return;
const isIOS = !!(window.mochiDevice || {}).isIOS;
if (!psyncSupported()) {
el.textContent = isIOS
? '此浏览器不支持离线提醒（iPhone / iPad 拿不到；请靠「后台保活」+「桌面消息弹窗」的应用内横幅）'
: '此浏览器不支持离线提醒（需要 Chromium 内核：安卓或电脑上的 Chrome / Edge，并把应用添加到主屏幕后重开此开关）';
return;
}
if (!psyncEnabled()) { el.textContent = '已关闭 · 页面全关后不再收到 TA 的消息提醒'; return; }
if (!psyncStandalone()) { el.textContent = '需先添加到主屏生效：浏览器菜单「添加到主屏幕」，再从桌面图标打开本应用，然后重新打开此开关'; return; }
if (state === 'denied') { el.textContent = '已开启 · 但后台调度被系统/浏览器拒绝：多半是通知权限被关了。请 ①在本应用网址栏左侧打开「网站设置」→通知→允许；②手机 系统设置→应用→Edge/Chrome→通知→允许；③该应用开启「不受限制/省电」；再回来关闭并重新打开此开关'; return; }
if ('Notification' in window && Notification.permission !== 'granted') {
el.textContent = '已开启 · 还需允许系统通知（会弹授权，点「允许」才能收到提醒弹窗）';
return;
}
let n = (typeof window.__psyncSnapCount === 'number') ? window.__psyncSnapCount : 0;
el.textContent = '已开启 · 待发文案 ' + n + ' 条 · 后台频率由系统定（约数小时一次）；收不到请检查：系统设置允许本浏览器通知，且不限制其后台运行/省电';
}
const psHelp = document.getElementById('psync-help');
if (psHelp) {
const openPsyncHelp = function (e) {
if (e) { try { e.stopPropagation(); e.preventDefault(); } catch (er) {} }
const txt = [
'离线消息提醒（零后端）\n',
'🌟 有什么用',
'页面全部关闭后，TA 也会在后台「留话」提醒你，营造陪伴感。系统每隔几小时唤醒一次，随机抽一条你准备（或内置）的想念字卡，以 TA 的名义弹出系统通知；回来后这条消息也会补进聊天记录。\n',
'🔗 它和「后台弹窗」无关',
'两者是完全独立的功能，互不影响。后台弹窗要的是「页面还在后台时」TA 发消息、靠后台保活+通知权限弹横幅。不开离线消息提醒，后台弹窗照常工作；反之亦然。想收到后台弹窗时，只需：后台保活+桌面消息弹窗开关开着+系统通知允许。\n',
'🔓 怎么开（安卓）',
'1. 用 Chrome 或 Edge（安卓）打开本应用；',
'2. 浏览器菜单 →「添加到主屏幕」，再从桌面图标打开；',
'3. 打开本开关，系统弹通知授权时点「允许」；',
'4. 到手机 系统设置→应用→浏览器，确认「通知」允许、且未限制后台/省电。\n',
'⚠️ 为什么有人开不了',
'· iPhone：iOS 不支持此技术，只能靠系统通知/保活；',
'· 非 Chrome/Edge 的安卓浏览器：不支持，请换用；',
'· 没添加到主屏：需先从桌面图标打开才能调度；',
'· 开了却收不到：多半是系统关了通知，或浏览器被省电/后台清理。\n',
'📌 注意',
'它不是真推送，频率由系统决定（约数小时一次）、只随机抽一条；也不代表对方真实在线。'
].join('\n');
const ctl = window.openModal('离线消息提醒 · 功能说明', '', function () {}, {
noInput: true,
staticText: txt
});
if (ctl && ctl.okText) ctl.okText('知道了');
};
psHelp.addEventListener('click', openPsyncHelp);
psHelp.addEventListener('keydown', function (e) {
if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPsyncHelp(); }
});
}
const psBtn = document.getElementById('psync-en');
function syncPsyncUI() { if (psBtn) psBtn.checked = psyncEnabled(); }
if (psBtn) {
psBtn.addEventListener('change', function () {
const on = psBtn.checked;
gSet('psync-en', on ? '1' : '0');
psyncSyncStatus();
if (on) {
const go = function () { psyncApply(); };
if ('Notification' in window && Notification.permission === 'default' && typeof requestNotifyPermission === 'function') requestNotifyPermission(go);
else go();
toast(on ? '离线消息提醒已开启' : '离线消息提醒已关闭');
} else psyncTeardown();
});
}
setTimeout(function () { psyncApply(); }, 8000);
[12000, 27000, 47000].forEach(function (ms) { setTimeout(function () { try { drainPsyncQueue(false); } catch (e) {} }, ms); });
try {
document.addEventListener('visibilitychange', function () {
if (document.visibilityState !== 'visible') return;
try { drainPsyncQueue(false); } catch (e) {}
try {
if (psyncEnabled() && psyncSupported()) {
const last = window.__psyncLastSnapAt || 0;
if (Date.now() - last > 300000) { window.__psyncLastSnapAt = Date.now(); psyncApply(); }
}
} catch (e) {}
});
} catch (e) {}
try {
document.addEventListener('contact-switched', function () {
setTimeout(function () {
try { drainPsyncQueue(false); } catch (e) {}
if (psyncEnabled() && psyncSupported()) psyncBuildSnapshot();
}, 3000);
});
} catch (e) {}
try {
if ('serviceWorker' in navigator && navigator.serviceWorker) {
navigator.serviceWorker.addEventListener('message', function (e) {
if (!e || !e.data || e.data.type !== 'MOCHI_NOTIFY_CLICK') return;
let entry = null;
try { entry = notifyConsume(String(e.data.tag || '')) || notifyEntryFromTag(String(e.data.tag || '')); } catch (x) {}
notifyRoute(entry);
});
try {
const bootRoute = function () { try { notifyPendingClick(function (en) { if (en) notifyRoute(en); }); } catch (e0) {} };
if (window.mochiOnDataReady) window.mochiOnDataReady(bootRoute);
else document.addEventListener('mochi-restore-done', bootRoute);
} catch (e1) {}
}
} catch (e) {}
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("bg-keep.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("bg-keep.js"); try { console.error("[JS] bg-keep.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[bg-keep.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/records.js ===== */
(function () { try {
(function () {
const uid = window.activePrefix();
const store = window.activeStore();
function fmtDT(ts) {
const d = new Date(ts);
const p = (n) => (n < 10 ? '0' + n : '' + n);
return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
}
function dispName() {
return store.get('lbl-partner')
|| store.get('cs-lbl-partner')
|| (window.contactNameFor ? window.contactNameFor(window.__activeCid || 'default') : '')
|| (window.taWord ? window.taWord() : 'TA');
}
function avatarsLoad() {
try { return JSON.parse(store.get('records-avatar') || '[]'); } catch (e) { return []; }
}
function avatarsSave(list) { store.set('records-avatar', JSON.stringify(list.slice(0, 30))); }
window.addAvatarRecord = function (img, text) {
const list = avatarsLoad();
list.unshift({ img: img, text: text || '', ts: Date.now() });
avatarsSave(list);
if (!document.getElementById('page-home').hidden) render();
};
function callsLoad() {
try { return JSON.parse(store.get('records-call') || '[]'); } catch (e) { return []; }
}
function callsSave(list) { store.set('records-call', JSON.stringify(list.slice(0, 50))); }
window.addCallRecord = function (type, text) {
const list = callsLoad();
list.unshift({ type: type, text: text, ts: Date.now() });
callsSave(list);
if (!document.getElementById('page-home').hidden) render();
};
function catchesLoad() {
try { return JSON.parse(store.get('records-fishcatch') || '[]'); } catch (e) { return []; }
}
function catchesSave(list) { store.set('records-fishcatch', JSON.stringify(list)); } // v3.15.x：用户要求保留全部历史，不设上限（事件本身低频，量级可控）
function histKey(x) { return 'k|' + ((x && x.ts) || 0) + '|' + ((x && x.type) || ''); }
window.addFishCatchRecord = function (type, text) {
const list = catchesLoad();
list.unshift({ type: type, text: text || '', ts: Date.now() });
catchesSave(list);
if (!document.getElementById('page-home').hidden) render();
};
function recEmpty(finalHtml) {
return (window.mochiDataPending && window.mochiDataPending()) ? '<div class="ta-empty">' + window.mochiLoadingText() + '</div>' : finalHtml;
}
function renderCatch() {
const el = document.getElementById('home-catch');
if (!el) return;
const name = dispName();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const list = catchesLoad();
el.innerHTML = window.mochiHistFold(list.map((x, n) => ({ ts: Number(x.ts) || 0, html:
'<div class="tc-listitem"><div class="tc-li-top"><span class="tc-li-q">' +
(x.type === 'ta'
? '<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>' + name + ' 抓到我摸鱼'
: '<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>' + '抓到 ' + name + ' 摸鱼') +
'</span><span class="tc-li-time">' + fmtDT(x.ts) + '</span>' + window.mochiHistDel(histKey(x), (x.type === 'ta' ? name + ' 抓到我摸鱼' : '抓到 ' + name + ' 摸鱼')) + '</div>' +
(x.text ? '<div class="tc-li-line">' + (window.taFit ? window.taFit(esc(x.text)) : esc(x.text)) + '</div>' : '') +
'</div>'
})), {
key: 'records-catch',
empty: recEmpty('<div class="ta-empty">暂无摸鱼抓包记录（桌面浮字可点击抓包 TA；点太快会被 TA 反向抓包）</div>'),
todayEmpty: '<div class="dc-h-day-empty">今天没有被抓包</div>'
});
window.mochiHistDelBind(el, {
title: '删除这条抓包记录？',
onDel: function (k) {
const arr = catchesLoad();
const p = String(k).split('|');
const ts = Number(p[1]) || 0, ty = p[2] || '';
const i = arr.findIndex(function (x) { return x && (Number(x.ts) || 0) === ts && String(x.type || '') === ty; });
if (i < 0) { if (typeof window.toast === 'function') window.toast('这条已经变了，没有删掉任何内容'); return; }
arr.splice(i, 1);
catchesSave(arr);
render();
if (typeof window.toast === 'function') window.toast('已删除这条抓包记录');
}
});
}
function renderCoinPanel(kind) {
const el = document.getElementById(kind === 'ask' ? 'home-coinask' : 'home-coinearn');
if (!el) return;
const list = (window.giftCoinLedgerLoad ? window.giftCoinLedgerLoad(kind) : []) || [];
const name = dispName();
const myName = store.get('lbl-user') || '我';
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
if (!list.length) {
el.innerHTML = recEmpty('<div class="ta-empty">' + (kind === 'ask' ? '暂无申请记录（可点心意币余额行向 Mochi 申请）' : '暂无赚钱记录（玩游戏、种花、钓鱼都能赚心意币）') + '</div>');
return;
}
const yuan = (fen) => (fen / 100).toFixed(2);
el.innerHTML = list.map(x => {
let line;
if (x.myFen && x.taFen && x.myFen === x.taFen) line = '双方各 +¥' + yuan(x.myFen);
else {
const parts = [];
if (x.myFen) parts.push(myName + ' +¥' + yuan(x.myFen));
if (x.taFen) parts.push(name + ' +¥' + yuan(x.taFen));
line = parts.join(' · ') || '—';
}
const src = x.src ? esc(x.src) : (kind === 'ask' ? '向 Mochi 申请' : '赚钱');
return '<div class="tc-listitem"><div class="tc-li-top"><span class="tc-li-q">🪙 ' + src + '</span><span class="tc-li-time">' + fmtDT(x.ts) + '</span></div>' +
'<div class="tc-li-line">' + line + '</div></div>';
}).join('');
}
window.__renderHomeCoin = function () {
if (htab === 'coinearn') renderCoinPanel('earn');
else if (htab === 'coinask') renderCoinPanel('ask');
};
function renderQuotePanel() {
const el = document.getElementById('home-quotes');
if (!el) return;
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
let list = [];
try { list = JSON.parse(store.get('quote-history') || '[]'); } catch (e) { list = []; }
if (!Array.isArray(list)) list = [];
const items = list.map((x) => ({ ts: Number(x.ts) || 0, html:
'<div class="tc-listitem"><div class="tc-li-top"><span class="tc-li-q">💬 ' + esc(x.text || '') + '</span><span class="tc-li-time">' + esc(x.date || '') + '</span>' + window.mochiHistDel('q|' + (Number(x.ts) || 0) + '|' + String(x.date || ''), '情话存档 · ' + esc(x.date || '')) + '</div></div>'
}));
el.innerHTML = window.mochiHistFold(items, {
key: 'records-quotes',
empty: recEmpty('<div class="ta-empty">暂无情话存档（主页「今日情话」每天会自动存一条）</div>'),
todayEmpty: '<div class="dc-h-day-empty">今天的情话在主页卡上</div>'
});
window.mochiHistDelBind(el, {
title: '删除这条情话存档？',
onDel: function (k) {
const p = String(k).split('|');
const ts = Number(p[1]) || 0, date = p.slice(2).join('|');
let arr = [];
try { arr = JSON.parse(store.get('quote-history') || '[]'); } catch (e) { arr = []; }
if (!Array.isArray(arr)) arr = [];
const i = arr.findIndex(function (x) { return x && (Number(x.ts) || 0) === ts && String(x.date || '') === date; });
if (i < 0) { if (typeof window.toast === 'function') window.toast('这条已经变了，没有删掉任何内容'); return; }
if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, 'quote-history', '情话存档')) return;
arr.splice(i, 1);
try { store.set('quote-history', JSON.stringify(arr)); } catch (e) {}
renderQuotePanel();
if (typeof window.toast === 'function') window.toast('已删除这条情话存档');
}
});
}
function caresLoad() {
try { return JSON.parse(store.get('records-care') || '[]'); } catch (e) { return []; }
}
function caresSave(list) { if (window.xyBigWriteHold && window.xyBigWriteHold(store, 'records-care')) return; store.set('records-care', JSON.stringify(list)); } // #1493 作者「要保存所有记录」＝拆掉 100 条封顶；读不全先让路
window.addCareRecord = function (kind, text, ts) {
const list = caresLoad();
list.unshift({ kind: kind, text: text || '', ts: ts || Date.now() });
caresSave(list);
const hp = document.getElementById('page-home');
if (hp && !hp.hidden && (htab === 'care' || (htab === 'xck' && kind === 'desk-checkin'))) render();
};
window.addCareRecordFor = function (cid, kind, text, ts, res) {
try {
const s = (cid && window.storeFor) ? window.storeFor(cid) : store;
if (window.xyBigWriteHold && window.xyBigWriteHold(s, 'records-care')) return; // #1493 读不全先让路（错过的跨桌面查岗唯一留痕，更不许顶库）
let list = [];
try { list = JSON.parse(s.get('records-care') || '[]'); } catch (e) { list = []; }
if (!Array.isArray(list)) list = [];
list.unshift({ kind: kind, text: text || '', ts: ts || Date.now(), res: res || '' });
s.set('records-care', JSON.stringify(list)); // #1493 拆封顶（错过未回应只落这里＝唯一留痕，不许裁）
if (cid === (window.__activeCid || 'default')) {
const hp = document.getElementById('page-home');
if (hp && !hp.hidden && htab === 'xck') renderXckPanel();
}
} catch (e) {}
};
function cuddleLoad() {
try { const l = JSON.parse(store.get('records-cuddle') || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; }
}
function cuddleSaveFor(cid, list) {
try {
const s = (cid && window.storeFor) ? window.storeFor(cid) : store;
s.set('records-cuddle', JSON.stringify(list));
} catch (e) {}
}
function cuddleLoadFor(cid) {
try {
const s = (cid && window.storeFor) ? window.storeFor(cid) : store;
const l = JSON.parse(s.get('records-cuddle') || '[]');
return Array.isArray(l) ? l : [];
} catch (e) { return []; }
}
window.addCuddleRecordFor = function (cid, rec) {
try {
if (!rec || !rec.ts) return false;
const list = cuddleLoadFor(cid);
if (list.some(x => x && x.ts === rec.ts)) return false; // 同一次邀请只记一条
list.unshift({ ts: rec.ts, text: rec.text || '', res: rec.res || 'pending' });
cuddleSaveFor(cid, list);
const hp = document.getElementById('page-home');
if (cid === (window.__activeCid || 'default') && hp && !hp.hidden && htab === 'cuddle') renderCuddlePanel();
return true;
} catch (e) { return false; }
};
window.setCuddleRecordResult = function (cid, ts, res) {
try {
const list = cuddleLoadFor(cid);
let hit = false;
list.forEach(x => { if (x && x.ts === ts) { x.res = res; hit = true; } });
if (!hit) return false;
cuddleSaveFor(cid, list);
const hp = document.getElementById('page-home');
if (cid === (window.__activeCid || 'default') && hp && !hp.hidden && htab === 'cuddle') renderCuddlePanel();
return true;
} catch (e) { return false; }
};
function renderCarePanel() {
const el = document.getElementById('home-care');
if (!el) return;
const name = dispName();
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const KIND_ICON = { period: '🌸', sym: '💊', water: '💧', eat: '🍚', pomo: '🍅' }; // #1474 加 sym
const rows = [];
caresLoad().forEach(r => { if (r.kind === 'pomo') rows.push({ icon: '🍅', main: '番茄钟陪伴', sub: fmtDT(r.ts), ts: r.ts, del: window.mochiHistDel('p|' + (Number(r.ts) || 0), '番茄钟陪伴 · ' + fmtDT(r.ts)) }); }); // #1493 自有数组行可单删（聊天回溯行仍不动＝删原文回聊天页）
let msgs = [];
try { msgs = (window.getChatMsgs ? window.getChatMsgs() : JSON.parse(store.get('chat-msgs') || '[]')); } catch (e) {}
(msgs || []).forEach(m => {
if (!m) return;
const t = m.ts || 0;
const tag = (m.mood && m.mood[0] && m.mood[0].tag) || '';
if (tag === '经期关心') rows.push({ icon: KIND_ICON.period, main: '经期关心 · ' + esc(m.text || ''), sub: fmtDT(t), ts: t });
else if (tag === '症状关心') rows.push({ icon: KIND_ICON.sym, main: '症状关心 · ' + esc(m.text || ''), sub: fmtDT(t), ts: t }); // #1474：经期页记了症状后梦角发的那条
else if (tag === '喝水提醒') rows.push({ icon: KIND_ICON.water, main: '提醒喝水 · ' + esc(m.text || ''), sub: fmtDT(t), ts: t });
else if (tag === '吃饭提醒') rows.push({ icon: KIND_ICON.eat, main: '提醒吃饭 · ' + esc(m.text || ''), sub: fmtDT(t), ts: t });
});
if (!rows.length) { el.innerHTML = recEmpty('<div class="ta-empty">暂无联系人的关心记录（TA 会提醒你喝水吃饭、关心经期与症状、陪你专注；查岗看「联系人对我查岗」与「联系人跨桌面查岗」两栏）</div>'); return; }
rows.sort((a, b) => (b.ts || 0) - (a.ts || 0));
el.innerHTML = window.mochiHistFold(rows.map(r => ({ ts: Number(r.ts) || 0, html: '<div class="tc-listitem"><div class="tc-li-top"><span class="tc-li-q">' + r.icon + ' ' + r.main + '</span><span class="tc-li-time">' + r.sub + '</span>' + (r.del || '') + '</div></div>' })), {
key: 'records-care',
todayEmpty: '<div class="dc-h-day-empty">今天暂无关心记录</div>'
});
window.mochiHistDelBind(el, {
title: '删除这条番茄陪伴记录？',
onDel: function (k) {
if (String(k).indexOf('p|') !== 0) return;
const ts = Number(String(k).slice(2)) || 0;
const arr = caresLoad();
const i = arr.findIndex(function (x) { return x && x.kind === 'pomo' && (Number(x.ts) || 0) === ts; });
if (i < 0) { if (typeof window.toast === 'function') window.toast('这条已经变了，没有删掉任何内容'); return; }
if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, 'records-care', '关心记录')) return;
arr.splice(i, 1);
caresSave(arr);
render();
if (typeof window.toast === 'function') window.toast('已删除这条番茄陪伴记录');
}
});
}
function renderCkPanel() {
const el = document.getElementById('home-ck');
if (!el) return;
const name = dispName();
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
let msgs = [];
try { msgs = (window.getChatMsgs ? window.getChatMsgs() : JSON.parse(store.get('chat-msgs') || '[]')); } catch (e) {}
const askCardTs = [];
(msgs || []).forEach(o => { if (o && o.special === 'ask-card' && o.askQuestion) askCardTs.push(o.ts || 0); });
askCardTs.sort((a, b) => a - b);
const hasAskCardNear = (t) => {
let lo = 0, hi = askCardTs.length;
const from = t - 30000, to = t + 30000;
while (lo < hi) { const mid = (lo + hi) >> 1; if (askCardTs[mid] <= from) lo = mid + 1; else hi = mid; }
return lo < askCardTs.length && askCardTs[lo] < to;
};
const ckRows = [];
(msgs || []).forEach(m => {
if (!m) return;
const t = m.ts || 0;
if (m.special === 'ask-card' && m.askQuestion && !m.askTs && !m.deskCk) {
ckRows.push({ ts: t, q: '📋 ' + name + ' 查岗 · ' + esc(m.askQuestion), sub: fmtDT(t),
line: m.askAnswer ? '✓ 已回答：' + esc(m.askAnswer) : '还没回答（在聊天里点那张卡作答）' });
} else if (m.special === 'ask-msg' && /查岗/.test(m.text || '')) {
const nearCard = hasAskCardNear(t); // #588：二分查，不再对全表 some()
if (!nearCard) ckRows.push({ ts: t, q: '📋 ' + name + ' 查岗', sub: fmtDT(t), line: '' });
}
});
if (!ckRows.length) { el.innerHTML = recEmpty('<div class="ta-empty">暂无查岗记录（TA 按回复设置里的概率与冷却主动来查岗，问你在干嘛/在做什么）</div>'); return; }
ckRows.sort((a, b) => (b.ts || 0) - (a.ts || 0));
el.innerHTML = window.mochiHistFold(ckRows.map(r => ({ ts: Number(r.ts) || 0, html: '<div class="tc-listitem"><div class="tc-li-top"><span class="tc-li-q">' + r.q + '</span><span class="tc-li-time">' + r.sub + '</span></div>' + (r.line ? '<div class="tc-li-line">' + (window.taFit ? window.taFit(r.line) : r.line) + '</div>' : '') + '</div>' })), {
key: 'records-ck', // #1416 那族口径：开合态交给 mochiHistFold 的模块级 map，每张列表一个前缀（不写 key 就全站的月块共用 'hist'，在查岗栏展开「8 月」会顺手掀开别栏）
todayEmpty: '<div class="dc-h-day-empty">今天没有被查岗</div>'
});
}
function renderXckPanel() {
const el = document.getElementById('home-xck');
if (!el) return;
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const RES = {
replied: '点了「现在回TA」，卡已在TA桌面的聊天里',
later: '选了稍后，卡留在TA桌面的聊天里',
missed: '错过未回应（没点【确认】，聊天里没有这条）'
};
const xckRows = [];
const cur = window.__activeCid || 'default';
(window.getContacts() || []).forEach(function (c) {
if (!c) return;
const cname = c.name || 'TA';
let care = [];
try {
const s = (c.id && window.storeFor) ? window.storeFor(c.id) : store;
care = JSON.parse(s.get('records-care') || '[]');
} catch (e) { care = []; }
if (!Array.isArray(care)) care = [];
const ckTs = [];
care.forEach(function (r) {
if (!r || r.kind !== 'desk-checkin') return;
const t = Number(r.ts) || 0;
ckTs.push(t);
xckRows.push({ ts: t, q: '🏠 ' + esc(cname) + ' · ' + esc(r.text || ''), sub: fmtDT(t), line: RES[r.res] || '' });
});
if (c.id !== cur) return;
let msgs = [];
try { msgs = (window.getChatMsgs ? window.getChatMsgs() : JSON.parse(store.get('chat-msgs') || '[]')); } catch (e) {}
(msgs || []).forEach(function (m) {
if (!m || !m.deskCk || m.special !== 'ask-card' || !m.askQuestion) return;
const t = m.ts || 0;
if (ckTs.some(ct => Math.abs(ct - t) <= 90000)) return;
xckRows.push({ ts: t, q: '🏠 ' + esc(cname) + ' · ' + esc(m.askQuestion), sub: fmtDT(t),
line: m.askAnswer ? '✓ 已回答：' + esc(m.askAnswer) : '' });
});
});
if (!xckRows.length) { el.innerHTML = recEmpty('<div class="ta-empty">暂无跨桌面查岗记录（其他桌面的 TA 会按「跨桌面查岗频率」来查岗；错过没点【确认】的也记在这里，但不进聊天）</div>'); return; }
xckRows.sort((a, b) => (b.ts || 0) - (a.ts || 0));
el.innerHTML = window.mochiHistFold(xckRows.map(r => ({ ts: Number(r.ts) || 0, html: '<div class="tc-listitem"><div class="tc-li-top"><span class="tc-li-q">' + r.q + '</span><span class="tc-li-time">' + r.sub + '</span></div>' + (r.line ? '<div class="tc-li-line">' + (window.taFit ? window.taFit(r.line) : r.line) + '</div>' : '') + '</div>' })), {
key: 'records-xck', // 同上：每张列表一枚前缀，月块开合态互不串
todayEmpty: '<div class="dc-h-day-empty">今天没有跨桌面查岗</div>'
});
}
function renderCuddlePanel() {
const el = document.getElementById('home-cuddle');
if (!el) return;
const name = dispName();
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const RES = { pending: '待回应', replied: '你接受了', declined: '你拒绝了', missed: '错过未回应' };
const list = cuddleLoad();
if (!list.length) { el.innerHTML = recEmpty('<div class="ta-empty">暂无贴贴邀请记录（TA 会按回复设置里的概率发起贴贴邀请；弹窗不自动关，切后台回来还在）</div>'); return; }
const cuItems = list.map((x) => ({ ts: Number(x.ts) || 0, html:
'<div class="tc-listitem"><div class="tc-li-top"><span class="tc-li-q">🫂 ' + esc(name) + ' 邀请贴贴 · ' + esc(x.text || '') + '</span><span class="tc-li-time">' + fmtDT(x.ts) + '</span>' + window.mochiHistDel('t' + x.ts, (name + ' 的贴贴邀请 · ' + (x.text || ''))) + '</div>' +
'<div class="tc-li-line">' + (RES[x.res] || '待回应') + '</div></div>'
}));
el.innerHTML = window.mochiHistFold(cuItems, {
key: 'records-cuddle', // 同上：这一栏也会因新邀请整栏重画，开合态得活过重画
empty: recEmpty('<div class="ta-empty">暂无贴贴邀请记录</div>'),
todayEmpty: '<div class="dc-h-day-empty">今天没有贴贴邀请</div>'
});
window.mochiHistDelBind(el, {
title: '删除这条贴贴邀请记录？',
onDel: function (k) {
const ts = Number(String(k).replace(/^t/, ''));
const arr = cuddleLoad();
const left = arr.filter(x => x && Number(x.ts) !== ts);
if (left.length === arr.length) return;
cuddleSaveFor(window.__activeCid || 'default', left);
render();
}
});
}
function renderRpPanel() {
const el = document.getElementById('home-coinrp');
if (!el) return;
const name = dispName();
const myName = store.get('lbl-user') || '我';
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
let msgs = [];
try { msgs = (window.getChatMsgs ? window.getChatMsgs() : JSON.parse(store.get('chat-msgs') || '[]')); } catch (e) {}
const list = (msgs || []).filter(m => m && m.special === 'redpacket');
if (!list.length) { el.innerHTML = recEmpty('<div class="ta-empty">暂无红包记录（红包也是心意币，快去发一个试试）</div>'); return; }
const stMap = { pending: '待领取', received: '已领取', expired: '已过期·退回', returned: '已退回' };
el.innerHTML = window.mochiHistFold(list.slice().reverse().map(m => {
const out = m.side === 'out';
const st = stMap[m.rpStatus || 'pending'] || '';
const amt = Number(m.rpAmount || 0).toFixed(2);
const sub = (out ? myName + ' 发给 ' + name : name + ' 发给 ' + myName) + ' · ' + (st || '待领取') +
(m.rpWish ? ' · 「' + esc(m.rpWish) + '」' : '');
return { ts: Number(m.rpTs || m.ts) || 0, html: '<div class="tc-listitem"><div class="tc-li-top"><span class="tc-li-q">' + (out ? '🧧 我发红包 ¥' + amt : '🧧 ' + esc(name) + ' 发红包 ¥' + amt) + '</span><span class="tc-li-time">' + fmtDT(m.rpTs || m.ts) + '</span></div>' +
'<div class="tc-li-line">' + sub + '</div></div>' };
}), { key: 'records-rp', todayEmpty: '<div class="dc-h-day-empty">今天没有红包往来</div>' });
}
function renderDivinePanel() {
const el = document.getElementById('home-divine');
if (!el) return;
const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const list = histList('records-divine');
if (!list.length) {
el.innerHTML = recEmpty('<div class="ta-empty">暂无占卜记录（在「占卜」页选择对象抽牌后，牌面与解读自动存入这里）</div>');
return;
}
el.innerHTML = list.map((h, i) => {
const n = Array.isArray(h.cards) ? h.cards.length : (h.count || 0);
const cardsTxt = Array.isArray(h.cards) ? h.cards.map(c => ((c && c.name) || '') + (c && c.rev ? '(逆)' : '')).join('、') : '';
const title = (h.mode === 'tarot' ? '塔罗' : '雷诺曼') + ' · ' + n + ' 张' + (h.target ? ' · 为 ' + esc(h.target) + ' 占卜' : '');
return '<div class="tc-listitem"><div class="tc-li-top"><span class="tc-li-q">🔮 ' + title +
(h.question ? ' · 问：' + esc(h.question) : '') + '</span><span class="tc-li-time">' + fmtDT(h.ts) + '</span></div>' +
(cardsTxt ? '<div class="tc-li-line">' + esc(cardsTxt) + '</div>' : '') +
(h.summary ? '<div class="tc-li-line">' + (window.taFit ? window.taFit(esc(h.summary)) : esc(h.summary)) + '</div>' : '') +
'<button class="div-h-view hd-view" data-di="' + i + '">查看牌面</button></div>';
}).join('');
el.querySelectorAll('.hd-view').forEach(b => b.addEventListener('click', () => {
const h = histList('records-divine')[parseInt(b.dataset.di, 10)];
if (!h || !Array.isArray(h.cards) || !window.divineRenderResult) return;
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const dp = document.getElementById('page-divine');
if (dp) dp.hidden = false;
try { window.divineRenderResult(h.cards, h.mode, h.question || '', h.summary || ''); } catch (e) {}
}));
}
function histList(key) { try { return JSON.parse(store.get(key) || '[]'); } catch (e) { return []; } }
function dayKeyTs(s) {
const p = String(s || '').split('-').map(Number);
return (p.length === 3 && p[0] && p[1] && p[2]) ? new Date(p[0], p[1] - 1, p[2]).getTime() : 0;
}
function delDayHist(key, date) {
let list = [];
try { list = JSON.parse(store.get(key) || '[]'); } catch (e) { return false; }
if (!Array.isArray(list)) return false;
const left = list.filter(function (x) { return x && x.date !== date; });
if (left.length === list.length) return false;
store.set(key, JSON.stringify(left));
return true;
}
function dayValList(el, list, key, name, rowFn, afterDel, headHtml) {
el.innerHTML = (headHtml || '') + window.mochiHistFold(list.map(function (x) {
return { ts: dayKeyTs(x.date), html: '<div class="tc-listitem">' + rowFn(x) + window.mochiHistDel(x.date, x.date + ' 的' + name) + '</div>' };
}), {
key: key,
empty: recEmpty('<div class="ta-empty">暂无' + name + '记录</div>'),
todayEmpty: '<div class="dc-h-day-empty">今天暂无' + name + '</div>'
});
window.mochiHistDelBind(el, {
title: '删除这一天的' + name + '记录？',
onDel: function (date) {
if (delDayHist(key, date)) { afterDel(); if (typeof window.toast === 'function') window.toast('已删除 ' + date + ' 的' + name + '记录（累计不变）'); }
}
});
}
let htab = 'av';
window.renderFishHistory = function () {
const el = document.getElementById('home-fish');
if (!el) return;
const h = (window.getFishHistory && window.getFishHistory()) || [];
const name = dispName();
const myName = store.get('lbl-user') || '我';
const tot = (window.getFishTotals && window.getFishTotals()) || { mine: 0, ta: 0 };
const totalHtml =
'<div class="fish-total">' +
'<span class="ft-item"><b>' + myName + '</b> 累计 ' + (tot.mine || 0) + '</span>' +
'<span class="ft-item"><b>' + name + '</b> 累计 ' + (tot.ta || 0) + '</span>' +
'</div>';
const cb = (window.getFishComboBest && window.getFishComboBest()) || { today: 0, best: 0 };
const comboHtml = (cb && (cb.today > 0 || cb.best > 0))
? '<div class="fish-combo-line">今日最高连击 ×' + (cb.today || 0) + ' · 历史最高 ×' + (cb.best || 0) + '</div>'
: '';
dayValList(el, h, 'fish-day-add', '摸鱼值', function (x) {
return '<div class="tc-li-top"><span class="tc-li-q">' + x.date + '</span></div>' +
'<div class="tc-li-line">' + myName + ' 当天摸鱼：+' + (x.mine || 0) + '</div>' +
'<div class="tc-li-line">' + name + ' 当天摸鱼：+' + (x.ta || 0) + '</div>';
}, window.renderFishHistory, totalHtml + comboHtml);
};
window.renderWorkHistory = function () {
const el = document.getElementById('home-work');
if (!el) return;
const h = (window.getWorkHistory && window.getWorkHistory()) || [];
const name = dispName();
const myName = store.get('lbl-user') || '我';
const tot = (window.getWorkTotals && window.getWorkTotals()) || { mine: 0, ta: 0 };
const totalHtml =
'<div class="fish-total">' +
'<span class="ft-item"><b>' + myName + '</b> 累计 ' + (tot.mine || 0) + '</span>' +
'<span class="ft-item"><b>' + name + '</b> 累计 ' + (tot.ta || 0) + '</span>' +
'</div>';
dayValList(el, h, 'work-day-add', '打工值', function (x) {
return '<div class="tc-li-top"><span class="tc-li-q">' + x.date + '</span></div>' +
'<div class="tc-li-line">' + myName + ' 当天打工：+' + (x.mine || 0) + '</div>' +
'<div class="tc-li-line">' + name + ' 当天打工：+' + (x.ta || 0) + '</div>';
}, window.renderWorkHistory, totalHtml);
};
function render() {
const showOnly = htab;
if (showOnly === 'work') {
window.renderWorkHistory();
}
if (showOnly === 'fish') {
window.renderFishHistory();
}
if (showOnly === 'catch') {
renderCatch();
}
if (showOnly === 'coinearn') {
renderCoinPanel('earn');
}
if (showOnly === 'coinask') {
renderCoinPanel('ask');
}
if (showOnly === 'coinrp') {
renderRpPanel();
}
if (showOnly === 'care') {
renderCarePanel();
}
if (showOnly === 'ck') {
renderCkPanel();
}
if (showOnly === 'xck') {
renderXckPanel();
}
if (showOnly === 'cuddle') {
renderCuddlePanel();
}
if (showOnly === 'divine') {
renderDivinePanel();
}
if (showOnly === 'quotes') {
renderQuotePanel();
}
if (showOnly === 'av') {
const avEl = document.getElementById('home-av');
if (avEl) {
const list = avatarsLoad();
const name = dispName();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
avEl.innerHTML = list.length
? list.map(x =>
'<div class="tc-listitem"><div class="tc-li-top"><span class="tc-li-q">' + (window.taFit ? window.taFit(esc(x.text || (name + ' 更换了头像'))) : esc(x.text || (name + ' 更换了头像'))) + '</span><span class="tc-li-time">' + fmtDT(x.ts) + '</span></div>' +
(x.img ? '<img class="rec-av-img" src="' + x.img + '" alt="头像">' : '') +
'</div>'
).join('')
: recEmpty('<div class="ta-empty">暂无换头像记录</div>');
}
}
if (showOnly === 'call') {
const callEl = document.getElementById('home-call');
if (callEl) {
const list = callsLoad();
const name = dispName();
const icIn = '<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>';
const icOut = '<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/><path d="M16 3v6M19 6h-6"/></svg>';
callEl.innerHTML = list.length
? list.map(x => {
const itp = x.ended === 'interrupt';
return '<div class="tc-listitem' + (itp ? ' tc-call-interrupt' : '') + '"><div class="tc-li-top"><span class="tc-li-q">' +
(x.type === 'in' ? icIn + name + ' 来电' : icOut + name + ' 拨打') +
'</span>' + (itp ? '<span class="tc-li-interrupt-tag">中断</span>' : '') + '<span class="tc-li-time">' + fmtDT(x.ts) + '</span></div>' +
(x.text ? '<div class="tc-li-line">' + (window.taFit ? window.taFit(x.text) : x.text) + '</div>' : '') +
'</div>';
}).join('')
: recEmpty('<div class="ta-empty">暂无通话记录</div>');
}
}
}
document.querySelectorAll('#page-home .fav-tab').forEach(tab => {
tab.addEventListener('click', () => {
htab = tab.dataset.htab;
document.querySelectorAll('#page-home .fav-tab').forEach(x => x.classList.toggle('sel', x === tab));
document.querySelectorAll('#page-home .cal-card').forEach(c => { c.hidden = c.dataset.hpanel !== htab && c.dataset.hpanel !== '*'; });
render();
});
});
if (window.mochiOnDataReady) window.mochiOnDataReady(render);
const homeApp = document.querySelector('.app[data-app="home"]');
const homePage = document.getElementById('page-home');
if (homeApp && homePage) {
homeApp.addEventListener('click', () => {
const editing = Array.from(document.querySelectorAll('.app-grid')).some(g => g.classList.contains('editing'));
if (editing) return;
render();
document.querySelectorAll('.page').forEach(p => p.hidden = true);
homePage.hidden = false;
});
}
const homeBack = document.getElementById('home-back');
if (homeBack) {
homeBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const phone = document.getElementById('page-phone');
if (phone) phone.hidden = false;
});
}
render();
try {
if (window.idbGet) {
const myPrefix = window.activePrefix();
window.idbGet(myPrefix + ':records-avatar').then(v => {
if (window.activePrefix() !== myPrefix) return;
if (v && typeof v === 'string' && v.length > 2) store.set('records-avatar', v);
});
}
} catch (e) {}
document.addEventListener('contact-switched', function () {
try {
const hp = document.getElementById('page-home');
if (hp && !hp.hidden) render();
} catch (e) {}
});
window.__renderHomeCall = function () {
try { if (!document.getElementById('page-home').hidden && htab === 'call') render(); } catch (e) {}
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("records.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("records.js"); try { console.error("[JS] records.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[records.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/call.js ===== */
(function () { try {
(function () {
const uid = window.activePrefix();
const store = window.activeStore();
const CALL = { incoming: 15, pickup: 70, busy: 15, reject: 15, hangup: 2 };
function callCfg(cid) {
const own = cid && cid !== (window.__activeCid || 'default');
const c = (own && window.replyCfgFor ? window.replyCfgFor(cid) : (window.replyCfg && window.replyCfg())) || {};
return {
incoming: c['call-incoming'] !== undefined ? c['call-incoming'] : CALL.incoming,
pickup: c['call-pickup'] !== undefined ? c['call-pickup'] : CALL.pickup,
busy: c['call-busy'] !== undefined ? c['call-busy'] : CALL.busy,
reject: c['call-reject'] !== undefined ? c['call-reject'] : CALL.reject,
hangup: c['call-hangup'] !== undefined ? c['call-hangup'] : CALL.hangup,
nohangup: c['call-no-hangup'] === 1 || c['call-no-hangup'] === '1',
resume: c['call-resume'] !== undefined ? c['call-resume'] : 1
};
}
const CALL_BG_KEY = 'call-bg';
function paintCallBg(el, bg) {
if (!el) return;
if (bg) {
el.style.backgroundImage = 'url("' + bg + '")';
el.style.backgroundSize = 'cover';
el.style.backgroundPosition = 'center';
el.classList.add('has-bg');
} else {
el.style.backgroundImage = '';
el.classList.remove('has-bg');
}
}
function applyCallBgs() {
const cbg = store.get(CALL_BG_KEY) || '';
const hbg = store.get(CALL_HALF_BG_KEY) || '';
paintCallBg(document.querySelector('.call-panel'), hbg || cbg);
paintCallBg(document.getElementById('call-mini'), cbg);
const val = document.getElementById('call-bg-val');
if (val) val.textContent = cbg ? '已设置' : '默认';
const rm = document.getElementById('call-bg-remove');
if (rm) rm.hidden = !cbg;
const evalVal = document.getElementById('call-bg-edit-val');
if (evalVal) evalVal.textContent = cbg ? '已设置' : '默认';
const rmEdit = document.getElementById('call-bg-edit-remove');
if (rmEdit) rmEdit.hidden = !cbg;
const hval = document.getElementById('call-half-bg-val');
if (hval) hval.textContent = hbg ? '已设置' : '默认';
const hrm = document.getElementById('call-half-bg-remove');
if (hrm) hrm.hidden = !hbg;
const hEditVal = document.getElementById('call-half-bg-edit-val');
if (hEditVal) hEditVal.textContent = hbg ? '已设置' : '默认';
const hEditRm = document.getElementById('call-half-bg-edit-remove');
if (hEditRm) hEditRm.hidden = !hbg;
}
function applyCallBg() { applyCallBgs(); }
function pickCallBg(key, msg) {
const bgKey = key || CALL_BG_KEY;
return window.mochiFilePick({
id: 'mochi-call-bg-pick', accept: 'image/*',
onFiles: (files) => {
const f = files && files[0];
if (!f) { toast('没有取到图片，请再选一次'); return; }
if (!window.mochiImgIngest) { toast('图片处理组件没加载上（缓存过旧或离线），请重新打开页面再试'); return; }
window.mochiImgIngest(f, { maxSide: 1920, quality: 0.85, tag: 'call-bg' }).then((r) => {
if (!r || r.st !== 'ok' || !r.data) { toast(window.mochiImgIngestMiss(r, '通话背景')); return; }
const data = r.data;
store.set(bgKey, data);
if (bgKey === CALL_HALF_BG_KEY) applyCallHalfBg(); else applyCallBg();
toast(msg || '通话背景已设置');
});
}
});
}
const callBgRow = document.getElementById('call-bg-row');
if (callBgRow) callBgRow.addEventListener('click', () => pickCallBg(CALL_BG_KEY));
if (window.mochiFilePickDoor) {
['call-bg-row', 'call-bg-edit-row', 'call-half-bg-row', 'call-half-bg-edit-row'].forEach(function (rid) {
const door = document.getElementById(rid);
if (door) window.mochiFilePickDoor(door, { owner: 'mochi-call-bg-pick', accept: 'image/*' });
});
}
const callAvEditRow = document.getElementById('call-av-edit-row');
if (callAvEditRow) {
callAvEditRow.addEventListener('click', () => {
const cp = document.getElementById('chat-call-panel');
if (cp) cp.hidden = true;
if (window.openAvlib) window.openAvlib();
else toast('头像库暂不可用');
});
}
const callBgEditRow = document.getElementById('call-bg-edit-row');
if (callBgEditRow) callBgEditRow.addEventListener('click', () => pickCallBg(CALL_BG_KEY));
const callBgEditRm = document.getElementById('call-bg-edit-remove');
if (callBgEditRm) {
callBgEditRm.addEventListener('click', () => {
store.remove(CALL_BG_KEY);
applyCallBg();
toast('已恢复默认通话背景');
});
}
const callBgRm = document.getElementById('call-bg-remove');
if (callBgRm) {
callBgRm.addEventListener('click', () => {
store.remove(CALL_BG_KEY);
applyCallBg();
toast('已恢复默认通话背景');
});
}
const CALL_HALF_BG_KEY = 'call-half-bg';
function applyCallHalfBg() { applyCallBgs(); }
const callHalfBgRow = document.getElementById('call-half-bg-row');
if (callHalfBgRow) callHalfBgRow.addEventListener('click', () => pickCallBg(CALL_HALF_BG_KEY, '通话半框背景已设置'));
const callHalfBgRm = document.getElementById('call-half-bg-remove');
if (callHalfBgRm) {
callHalfBgRm.addEventListener('click', () => {
store.remove(CALL_HALF_BG_KEY);
applyCallHalfBg();
toast('已恢复默认通话半框背景');
});
}
const callHalfOpenRow = document.getElementById('call-half-open');
if (callHalfOpenRow) {
callHalfOpenRow.addEventListener('click', () => {
if (!window.enterChat || !window.openChatCallPanel) { toast('通话半框暂不可用'); return; }
window.enterChat();
window.openChatCallPanel();
});
}
const callHalfBgEditRow = document.getElementById('call-half-bg-edit-row');
if (callHalfBgEditRow) callHalfBgEditRow.addEventListener('click', () => pickCallBg(CALL_HALF_BG_KEY, '通话半框背景已设置'));
const callHalfBgEditRm = document.getElementById('call-half-bg-edit-remove');
if (callHalfBgEditRm) {
callHalfBgEditRm.addEventListener('click', () => {
store.remove(CALL_HALF_BG_KEY);
applyCallHalfBg();
toast('已恢复默认通话半框背景');
});
}
let callPreviewOn = false;
function closeCallPreview() {
if (!callPreviewOn) return;
callPreviewOn = false;
const m = document.getElementById('call-mask');
const title = m && m.querySelector('.call-title');
if (title) title.textContent = '语音通话';
if (m) m.hidden = true;
const catcher = document.getElementById('call-preview-catcher');
if (catcher && catcher.parentNode) catcher.parentNode.removeChild(catcher);
setMaskBtns('none');
}
function previewCallPopup() {
if (callPreviewOn) { closeCallPreview(); return; }
if (currentCall) {
if (mask && mask.hidden) {
mask.hidden = false;
if (mini) mini.hidden = true;
toast('通话中·已展开通话面板');
} else {
toast('通话中·通话面板已打开');
}
return;
}
const m = document.getElementById('call-mask');
if (!m) { toast('通话弹窗暂不可用'); return; }
fillAv(document.getElementById('call-av'), partnerAv());
const nm = document.getElementById('call-name');
if (nm) nm.textContent = partnerName();
const st = document.getElementById('call-status');
if (st) st.textContent = '对方来电...';
const du = document.getElementById('call-duration');
if (du) du.textContent = '00:00';
const cd = document.getElementById('call-countdown');
if (cd) cd.hidden = true;
const title = m.querySelector('.call-title');
if (title) title.textContent = '语音通话 · 预览';
setMaskBtns('ringing');
m.hidden = false;
const catcher = document.createElement('div');
catcher.id = 'call-preview-catcher';
catcher.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;';
catcher.addEventListener('click', closeCallPreview);
m.appendChild(catcher);
callPreviewOn = true;
toast('预览模式：点击任意处退出');
}
const callViewRow = document.getElementById('call-view-row');
if (callViewRow) callViewRow.addEventListener('click', previewCallPopup);
document.addEventListener('contact-switched', closeCallPreview);
try {
if (window.idbGet) {
const myPrefix = window.activePrefix();
window.idbGet(myPrefix + ':' + CALL_BG_KEY).then(v => {
if (window.activePrefix() !== myPrefix) return;
if (v && typeof v === 'string' && v.length > 2 && !store.get(CALL_BG_KEY)) {
store.set(CALL_BG_KEY, v);
applyCallBg();
}
});
window.idbGet(myPrefix + ':' + CALL_HALF_BG_KEY).then(v => {
if (window.activePrefix() !== myPrefix) return;
if (v && typeof v === 'string' && v.length > 2 && !store.get(CALL_HALF_BG_KEY)) {
store.set(CALL_HALF_BG_KEY, v);
applyCallHalfBg();
}
});
}
} catch (e) {}
applyCallBg();
applyCallHalfBg();
document.addEventListener('contact-switched', applyCallBg);
document.addEventListener('contact-switched', applyCallHalfBg);
const CALL_MINI_KEY = 'call-mini-enabled';
function callMiniEnabled() {
try { return store.get(CALL_MINI_KEY) !== '0'; } catch (e) { return true; }
}
window.getCallMiniEnabled = function () { return callMiniEnabled(); };
window.setCallMiniEnabled = function (v) {
try { store.set(CALL_MINI_KEY, v ? '1' : '0'); } catch (e) {}
applyCallMiniNow(!!v);
};
function applyCallMiniNow(enabled) {
if (!currentCall || !mini) return;
if (enabled) {
if (currentCall.status === 'connected' && mask && mask.hidden) {
syncCallName();
syncCallAv();
mini.hidden = false;
liftMiniIntoSafeArea(); // v3.26.x #137：显示时校正，防旧坐标落进系统状态栏区
}
} else {
mini.hidden = true;
}
}
let currentCall = null; // { direction, status, startTime, connectedTime, timer }
let durationTimer = null;
const mask = document.getElementById('call-mask');
const mini = document.getElementById('call-mini');
const avEl = document.getElementById('call-av');
const nameEl = document.getElementById('call-name');
const statusEl = document.getElementById('call-status');
const durEl = document.getElementById('call-duration');
const cdEl = document.getElementById('call-countdown');
const hangBtn = document.getElementById('call-hang-btn');
const rejectBtn = document.getElementById('call-reject-btn');
const answerBtn = document.getElementById('call-answer-btn');
const miniBtn = document.getElementById('call-minimize-btn');
const miniAv = document.getElementById('call-mini-av');
const miniName = document.getElementById('call-mini-name');
const miniTime = document.getElementById('call-mini-time');
let _miniSafeTopCache = -1;
function miniSafeTop() {
try {
if (!document.documentElement.classList.contains('ios-pwa-standalone')) return 0;
if (_miniSafeTopCache >= 0) return _miniSafeTopCache;
let top = 0;
try {
const probe = document.createElement('div');
probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;padding-top:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none;';
document.body.appendChild(probe);
const v = parseFloat(getComputedStyle(probe).paddingTop);
document.body.removeChild(probe);
if (!isNaN(v) && v >= 20 && v <= 160) top = v;
} catch (e1) {}
if (!top) {
const sh = (window.screen && window.screen.height) || 0;
const ih = window.innerHeight || 0;
if (sh > 0 && ih > 0) {
const diff = sh - ih;
if (diff >= 20 && diff <= 160) top = diff;
}
}
if (!top) top = 59;
_miniSafeTopCache = top;
return top;
} catch (e) {}
return 0;
}
function liftMiniIntoSafeArea() {
try {
if (!mini || mini.hidden) return;
const st = miniSafeTop();
if (st <= 0) return;
const m = String(mini.style.top || '').match(/^(-?\d+(\.\d+)?)px$/);
if (!m) return; // 无内联 top（默认底部居中），无需处理
const y = parseFloat(m[1]);
if (y < st) {
mini.style.top = st + 'px';
if (mini.style.bottom && mini.style.bottom !== 'auto') mini.style.bottom = 'auto';
if (!miniPos) miniPos = { left: mini.style.left, top: mini.style.top };
else miniPos.top = mini.style.top;
try { store.set('call-mini-pos', JSON.stringify(miniPos)); } catch (e2) {}
}
} catch (e) {}
}
let miniPos = null;
try { miniPos = JSON.parse(store.get('call-mini-pos') || 'null'); } catch (e) {}
function miniPosValid(p) {
if (!p || typeof p !== 'object') return false;
const lm = String(p.left || '').match(/^(-?\d+(\.\d+)?)px$/);
const tm = String(p.top || '').match(/^(-?\d+(\.\d+)?)px$/);
if (!lm || !tm) return false;
const x = parseFloat(lm[1]), y = parseFloat(tm[1]);
if (isNaN(x) || isNaN(y)) return false;
if (x < 0 || x > window.innerWidth - 30) return false;
if (y < 0 || y > window.innerHeight - 30) return false;
return true;
}
if (miniPos && mini && miniPosValid(miniPos)) {
const _st = miniSafeTop();
let _y = parseFloat(String(miniPos.top).match(/(-?\d+(\.\d+)?)px/)[1]);
if (_st > 0 && _y < _st) {
miniPos.top = _st + 'px';
try { store.set('call-mini-pos', JSON.stringify(miniPos)); } catch (e) {}
}
mini.style.left = miniPos.left;
mini.style.top = miniPos.top;
mini.style.bottom = 'auto';
mini.style.transform = 'none';
} else if (miniPos) {
try { store.remove('call-mini-pos'); } catch (e) {}
miniPos = null;
}
function partnerName() {
const nick = store.get('lbl-partner') || store.get('cs-lbl-partner')
|| (window.contactNameFor ? window.contactNameFor(window.__activeCid || 'default') : '');
return nick || (window.taWord ? window.taWord() : 'TA');
}
function partnerAv() { return store.get('cs-avatar-partner') || store.get('avatar-partner') || ''; }
function bindCall(callObj) {
callObj.cid = window.__activeCid || 'default';
callObj.name = partnerName();
callObj.av = partnerAv();
saveCallActive();
return callObj;
}
const CALL_ACTIVE_KEY = 'xy-home-v2:call-active';
function callActivePayload() {
return JSON.stringify({
cid: currentCall.cid, direction: currentCall.direction, status: currentCall.status,
startTime: currentCall.startTime, connectedTime: currentCall.connectedTime || 0,
hangupAt: currentCall.hangupAt || 0,
name: currentCall.name || '', av: '', ts: Date.now()
});
}
function saveCallActive() {
if (!currentCall) return;
const payload = callActivePayload();
try { sessionStorage.setItem(CALL_ACTIVE_KEY, payload); } catch (e) {}
try { localStorage.setItem(CALL_ACTIVE_KEY, payload); } catch (e) {}
try { if (window.idbSet) window.idbSet(CALL_ACTIVE_KEY, JSON.parse(payload)); } catch (e) {}
}
const CALL_RESUME_WINDOW = 6 * 3600 * 1000; // #757：SS/LS 墙钟窗（锁屏/后台整场通话都算）
const CALL_IDB_WINDOW = 600000;             // #120/#705：IDB 兜底副本的新鲜度窗，原样不变
function flushCallActive() {
if (!currentCall || currentCall.status !== 'connected') return;
saveCallActive();
}
function clearCallActive() {
try { sessionStorage.setItem(CALL_ACTIVE_KEY, '{"ts":0}'); } catch (e) {}
try { localStorage.setItem(CALL_ACTIVE_KEY, '{"ts":0}'); } catch (e) {}
try { if (window.idbSet) window.idbSet(CALL_ACTIVE_KEY, { ts: 0 }); } catch (e) {}
}
function fillAv(el, data) {
if (!el) return;
el.innerHTML = '';
if (data) {
const img = document.createElement('img');
img.src = data;
img.alt = '头像';
el.appendChild(img);
} else {
el.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.5-6 8-6s8 2 8 6"/></svg>';
}
}
let shownAv = null;
let shownName = null;
function syncCallAv() {
if (!currentCall) return;
let av = '';
try {
const s = (window.storeFor && window.storeFor(currentCall.cid)) || store;
av = s.get('cs-avatar-partner') || s.get('avatar-partner') || '';
} catch (e) { av = currentCall.av || partnerAv(); }
if (av === shownAv) return;
shownAv = av;
fillAv(avEl, av);
fillAv(miniAv, av);
}
function syncCallName() {
if (!currentCall) return;
let name = '';
try {
const s = (window.storeFor && window.storeFor(currentCall.cid)) || store;
name = s.get('lbl-partner') || s.get('cs-lbl-partner')
|| (window.contactNameFor ? window.contactNameFor(currentCall.cid) : '')
|| (window.taWordFor ? window.taWordFor(currentCall.cid) : (window.taWord ? window.taWord() : 'TA'));
} catch (e) { name = currentCall.name || partnerName(); }
if (name === shownName) return;
shownName = name;
if (nameEl) nameEl.textContent = name;
if (miniName) miniName.textContent = name;
}
function fmtDur(sec) {
if (isNaN(sec) || sec < 0) return '00:00';
const m = Math.floor(sec / 60), s = sec % 60;
return (m < 10 ? '0' + m : '' + m) + ':' + (s < 10 ? '0' + s : '' + s);
}
function setMaskBtns(mode) {
if (hangBtn) hangBtn.hidden = !(mode === 'calling' || mode === 'active');
if (rejectBtn) rejectBtn.hidden = !(mode === 'ringing');
if (answerBtn) answerBtn.hidden = !(mode === 'ringing');
if (miniBtn) miniBtn.hidden = !(mode === 'calling' || mode === 'active');
}
function minimizeCall() {
if (!currentCall) return;
if (mask) mask.hidden = true;
if (cdEl) cdEl.hidden = true;
if (mini) {
if (callMiniEnabled()) {
syncCallName();
syncCallAv();
mini.hidden = false;
liftMiniIntoSafeArea(); // v3.26.x #137：显示时校正，防旧坐标落进系统状态栏区
} else {
mini.hidden = true;
}
}
}
function stopTimers() {
if (durationTimer) { clearInterval(durationTimer); durationTimer = null; }
}
function updateDur() {
if (!currentCall) return;
const base = currentCall.connectedTime || currentCall.startTime;
const sec = Math.floor((Date.now() - base) / 1000);
if (durEl) durEl.textContent = fmtDur(sec);
if (miniTime) miniTime.textContent = fmtDur(sec);
}
function startCallDuration() {
stopTimers();
if (!currentCall.connectedTime) currentCall.connectedTime = Date.now(); // v3.26.x：恢复通话时已有 connectedTime 不覆盖，计时从接通时刻继续
updateDur(); // v3.13.x：接通立即刷新显示，避免接通瞬间仍停留「00:00」卡一下
if (!currentCall.hangupAt) currentCall.hangupAt = Math.max(currentCall.connectedTime + 180000, Date.now());
let hbCount = 0;
durationTimer = setInterval(() => {
updateDur();
syncCallAv();
syncCallName();
if (++hbCount >= 20) { hbCount = 0; saveCallActive(); }
if (currentCall && currentCall.status === 'connected' && Date.now() >= currentCall.hangupAt) {
currentCall.hangupAt = Date.now() + 60000;
const hp = callCfg(currentCall.cid);
if (!(hp.nohangup || hp.hangup <= 0) && Math.random() * 100 < hp.hangup) {
endCall('对方挂断了电话');
}
}
}, 1000);
}
function notifyCallEnd(cid, sysHtml, recType, recText) {
const cur = window.__activeCid || 'default';
if (cid === cur) {
if (window.chatAddSystem) window.chatAddSystem(sysHtml);
if (window.addCallRecord) window.addCallRecord(recType, recText);
return;
}
if (window.chatAppendToDeskMsg) { window.chatAppendToDeskMsg(cid, sysHtml); }
try {
const s = (window.storeFor && window.storeFor(cid)) || store;
let list = [];
try { list = JSON.parse(s.get('records-call') || '[]'); } catch (e) { list = []; }
if (!Array.isArray(list)) list = [];
list.unshift({ type: recType, text: recText, ts: Date.now() });
s.set('records-call', JSON.stringify(list.slice(0, 50)));
} catch (e) {}
}
function endCall(text, holdSilent) {
clearCallActive(); // v3.26.x：正常结束清除进行中标记（中断恢复靠残留检测）
try { store.set('records-call-last', String(Date.now())); } catch (e) {}
if (window.stopSfx) window.stopSfx('ring');
if (window.musicHoldForCall) window.musicHoldForCall(false);
stopTimers();
if (mask) mask.hidden = true;
if (mini) mini.hidden = true;
if (cdEl) cdEl.hidden = true;
if (currentCall && !holdSilent) {
const dur = currentCall.durationSec || (currentCall.connectedTime ? Math.max(0, Math.floor((Date.now() - currentCall.connectedTime) / 1000)) : 0);
const dir = currentCall.direction;
const name = currentCall.name || partnerName();
const durTxt = dur > 0 ? ' · 时长 ' + fmtDur(dur) : '';
let resText = text;
if (dur > 0 && currentCall.connectedTime) {
if (text === '对方挂断了电话') resText = '对方已挂断';
else if (text === '已挂断') resText = '通话已挂断';
else resText = '通话已结束'; // 不明原因中断等
resText += durTxt;
}
notifyCallEnd(currentCall.cid || 'default', '<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>' + (dir === 'in' ? name + ' 来电' : '我拨打 ' + name) + ' · ' + resText, dir, text + (dur ? '（' + fmtDur(dur) + '）' : ''));
}
currentCall = null;
shownAv = null;
shownName = null;
}
function bgCallNotify(name, hint, avOverride) {
try {
if (window.bgNotifyCheck) window.bgNotifyCheck(name + ' 来电了' + (hint ? '，' + hint : ''), Date.now(), { name: name + '来电', av: avOverride || partnerAv(), avFixed: true, force: true, callAlert: true, callTag: name, kind: 'call' });
} catch (e) {}
}
const CALL_HOLD_MS = 3 * 60 * 1000;
const CALL_HOLD_KEY = 'xy-home-v2:call-hold';
const HOLD_SID = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
function heldMissedHtml(nm) {
return '<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>' + nm + ' 来电 · 未接听';
}
const CALL_REPEAT_MS = 30000;
const CALL_REPEAT_MAX = 5;
let callRepeatTimer = 0;
let callRepeatCount = 0;
function stopCallRepeat() {
if (callRepeatTimer) { clearTimeout(callRepeatTimer); callRepeatTimer = 0; }
callRepeatCount = 0;
}
function startCallRepeat(name, cid, avOverride) {
stopCallRepeat();
const wantCid = cid || (window.__activeCid || 'default');
const tick = function () {
callRepeatTimer = 0;
if (currentCall) { stopCallRepeat(); return; } // 已接通/前台响铃中/通话已结束
if (document.visibilityState === 'visible') { stopCallRepeat(); return; }
let h = null;
try { h = readCallHold(); } catch (e) {}
if (!h || h.name !== name || h.cid !== wantCid || Date.now() - h.ts > CALL_HOLD_MS) { stopCallRepeat(); return; }
if (callRepeatCount >= CALL_REPEAT_MAX) { stopCallRepeat(); return; }
callRepeatCount++;
bgCallNotify(name, '快回来接听，对方会等你几分钟', avOverride);
callRepeatTimer = setTimeout(tick, CALL_REPEAT_MS);
};
callRepeatTimer = setTimeout(tick, CALL_REPEAT_MS);
}
function holdIncomingCall(name, cid, avOverride, msgWritten) {
let prev = null;
try { prev = readCallHold(); } catch (e) {}
const justNotified = prev && prev.name === name && Date.now() - prev.ts < 6000;
if (prev && prev.cid && prev.sid === HOLD_SID && Date.now() - prev.ts > CALL_HOLD_MS) {
notifyCallEnd(prev.cid, heldMissedHtml(prev.name || partnerName()), 'in', '未接听');
}
const h = { ts: Date.now(), name: name, cid: cid || (window.__activeCid || 'default'), msg: !!msgWritten, sid: HOLD_SID };
try { localStorage.setItem(CALL_HOLD_KEY, JSON.stringify(h)); } catch (e) {}
if (window.idbSet) { try { window.idbSet(CALL_HOLD_KEY, h); } catch (e) {} }
if (!justNotified) bgCallNotify(name, '快回来接听，对方会等你几分钟', avOverride);
startCallRepeat(name, cid, avOverride);
}
window.callHoldIncoming = holdIncomingCall;
window.callRecordMissed = function (cid, name) {
try { notifyCallEnd(cid || 'default', heldMissedHtml(name || partnerName()), 'in', '未接听'); } catch (e) {}
};
function readCallHold() {
try {
const h = JSON.parse(localStorage.getItem(CALL_HOLD_KEY) || 'null');
return (h && h.ts) ? h : null;
} catch (e) { return null; }
}
function clearCallHold() {
stopCallRepeat();
try { localStorage.setItem(CALL_HOLD_KEY, '{"ts":0}'); } catch (e) {}
if (window.idbSet) { try { window.idbSet(CALL_HOLD_KEY, { ts: 0 }); } catch (e) {} }
}
let holdBusy = false;
function resumeHeldCall() {
if (holdBusy) return;
const h = readCallHold();
if (h) { clearCallHold(); resumeProcessHold(h, h.sid !== HOLD_SID); return; }
if (window.idbGet) {
holdBusy = true;
window.idbGet(CALL_HOLD_KEY).then(function (ih) {
holdBusy = false;
if (!ih || !ih.ts) return;
if (Date.now() - ih.ts > CALL_HOLD_MS) { clearCallHold(); return; }
clearCallHold();
resumeProcessHold(ih, true);
}).catch(function () { holdBusy = false; });
}
}
function resumeProcessHold(h, crossRun) {
const cur = window.__activeCid || 'default';
if (Date.now() - h.ts <= CALL_HOLD_MS && !currentCall) {
if (h.cid === cur) { incomingCall(true, !!h.msg); return; }
if (h.cid && window.setActiveContact) {
let known = (h.cid === 'default');
try { if (window.getContacts) known = window.getContacts().some(c => c && c.id === h.cid); } catch (e) {}
if (known) {
try { window.setActiveContact(h.cid); } catch (e) {}
if ((window.__activeCid || 'default') === h.cid) { incomingCall(true, !!h.msg); return; }
}
}
}
if (!crossRun && !currentCall) notifyCallEnd(h.cid || cur, heldMissedHtml(h.name || partnerName()), 'in', '未接听');
}
document.addEventListener('contact-renamed', (e) => {
if (currentCall && e.detail && e.detail.id === currentCall.cid) {
syncCallName();
}
});
document.addEventListener('visibilitychange', () => {
if (document.visibilityState === 'hidden' && currentCall && currentCall.status === 'ringing') {
const cid = currentCall.cid || (window.__activeCid || 'default');
const nm = currentCall.name || partnerName();
const msgOk = !!(currentCall.sysMsg); // FIX 2026-09-13 #406：续传「打来了语音通话」已写标记
endCall('', true);
holdIncomingCall(nm, cid, undefined, msgOk);
} else if (document.visibilityState === 'visible') {
resumeHeldCall();
}
});
document.addEventListener('visibilitychange', function () {
try { if (document.visibilityState === 'hidden') flushCallActive(); } catch (e) {}
});
window.addEventListener('pagehide', function () { try { flushCallActive(); } catch (e) {} });
document.addEventListener('freeze', function () { try { flushCallActive(); } catch (e) {} });
function closeImageOverlay() {
try {
const iv = document.getElementById('img-view-mask');
if (iv) iv.hidden = true;
} catch (e) {}
}
function incomingCall(isReplay, msgWritten) {
if (currentCall) return;
if (window.nightModeActive && window.nightModeActive()) return;
closeCallPreview();
closeImageOverlay();
if (window.playSfx) window.playSfx('ring');
if (window.musicHoldForCall) window.musicHoldForCall(true);
try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}
const name = partnerName();
currentCall = bindCall({ direction: 'in', status: 'ringing', startTime: Date.now(), durationSec: 0 });
shownAv = null;
shownName = null;
syncCallAv();
syncCallName();
if (nameEl) nameEl.textContent = name;
if (statusEl) statusEl.textContent = '对方来电...';
if (durEl) durEl.textContent = '00:00';
if (mask) mask.hidden = false;
setMaskBtns('ringing');
let wroteSysMsg = false;
if ((!isReplay || !msgWritten) && window.chatAddSystem) {
window.chatAddSystem('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>' +  name + ' 给你打来了语音通话');
wroteSysMsg = true;
}
if (currentCall) currentCall.sysMsg = !!msgWritten || wroteSysMsg;
let count = 30;
if (cdEl) { cdEl.hidden = false; cdEl.textContent = count + ' 秒后未接听'; }
const t = setInterval(() => {
if (!currentCall || currentCall.status !== 'ringing') { clearInterval(t); return; }
syncCallAv();
count--;
if (count <= 0) {
clearInterval(t);
if (cdEl) cdEl.hidden = true;
currentCall.status = 'ended';
endCall('未接听');
} else if (cdEl) {
cdEl.textContent = count + ' 秒后未接听';
}
}, 1000);
}
function answerCall() {
if (!currentCall || currentCall.status !== 'ringing') return;
if (window.stopSfx) window.stopSfx('ring');
currentCall.status = 'connected';
if (window.musicHoldForCall) window.musicHoldForCall(false);
if (cdEl) cdEl.hidden = true;
if (nameEl) nameEl.textContent = partnerName();
if (statusEl) statusEl.textContent = '正在通话...';
setMaskBtns('active');
if (window.chatAddSystem) window.chatAddSystem('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg> 通话已接通');
startCallDuration();
saveCallActive(); // v3.26.x：接通后更新持久化（记下 connectedTime 供中断恢复算时长）
setTimeout(() => {
if (currentCall && currentCall.status === 'connected') {
if (callMiniEnabled()) {
if (mask) mask.hidden = true;
if (mini) {
syncCallName();
syncCallAv();
mini.hidden = false;
liftMiniIntoSafeArea(); // v3.26.x #137：显示时校正，防旧坐标落进系统状态栏区
}
}
}
}, 2000);
}
function rejectCall() {
if (!currentCall || currentCall.status !== 'ringing') return;
currentCall.status = 'ended';
endCall('已拒绝');
}
function userHangup() {
if (!currentCall) return;
if (currentCall.status === 'ringing') { currentCall.status = 'ended'; endCall('已取消'); return; }
if (currentCall.connectedTime) currentCall.durationSec = Math.floor((Date.now() - currentCall.connectedTime) / 1000);
currentCall.status = 'ended';
endCall('已挂断');
}
window.placeCall = function () {
if (currentCall) { toast('已有通话中'); return; }
closeCallPreview();
const name = partnerName();
currentCall = bindCall({ direction: 'out', status: 'calling', startTime: Date.now(), durationSec: 0 });
const callRef = currentCall;
closeImageOverlay();
if (window.musicHoldForCall) window.musicHoldForCall(true);
shownAv = null;
shownName = null;
syncCallAv();
syncCallName();
if (nameEl) nameEl.textContent = name;
if (statusEl) statusEl.textContent = '正在呼叫...';
if (durEl) durEl.textContent = '00:00';
if (mask) mask.hidden = false;
setMaskBtns('calling');
if (window.chatAddSystem) window.chatAddSystem('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>' +  name + ' 语音通话');
const r = Math.random() * 100;
const cc = callCfg();
setTimeout(() => {
if (currentCall !== callRef || callRef.status !== 'calling') return;
if (r < cc.busy) {
callRef.status = 'ended'; toast('对方忙线中'); endCall('忙线中');
} else if (r < cc.busy + cc.reject) {
callRef.status = 'ended'; toast('对方已拒绝'); endCall('对方已拒绝');
} else if (r < cc.busy + cc.reject + cc.pickup) {
callRef.status = 'connected';
if (window.musicHoldForCall) window.musicHoldForCall(false);
toast('通话已接通');
if (statusEl) statusEl.textContent = '正在通话...';
startCallDuration();
saveCallActive(); // v3.26.x：去电接通后更新持久化
setTimeout(() => {
if (currentCall === callRef && callRef.status === 'connected') {
if (callMiniEnabled()) {
if (mask) mask.hidden = true;
if (mini) { syncCallName(); syncCallAv(); mini.hidden = false; liftMiniIntoSafeArea(); /* v3.26.x #137 显示时校正 */ }
}
}
}, 2000);
} else {
callRef.status = 'ended'; toast('对方未接通'); endCall('未接通');
}
}, 1800 + Math.random() * 1500);
};
if (answerBtn) answerBtn.addEventListener('click', answerCall);
if (rejectBtn) rejectBtn.addEventListener('click', rejectCall);
if (hangBtn) hangBtn.addEventListener('click', userHangup);
if (miniBtn) miniBtn.addEventListener('click', minimizeCall);
if (document.getElementById('call-mini-hang')) document.getElementById('call-mini-hang').addEventListener('click', userHangup);
function openCallHalfFromMini() {
if (!currentCall) return;
const ownerCid = currentCall.cid || window.__activeCid || 'default';
if (ownerCid !== (window.__activeCid || 'default')) {
try { if (window.setActiveContact) window.setActiveContact(ownerCid); } catch (e) {}
}
if (!window.enterChat || !window.openChatCallPanel) {
if (mask) mask.hidden = false; // 半框入口缺失时退回展开通话大面板，不让点击变成没反应
return;
}
window.enterChat();
window.openChatCallPanel();
}
if (mini) {
let dragging = false, moved = false, pressOnHang = false, pressLX = 0, pressLY = 0, startLeft = 0, startTop = 0;
function vpX(e) { const vv = window.visualViewport; return e.clientX + ((vv && vv.offsetLeft) || 0); }
function vpY(e) { const vv = window.visualViewport; return e.clientY + ((vv && vv.offsetTop) || 0); }
const stopPan = (ev) => { if (dragging && ev.cancelable) ev.preventDefault(); };
const stopPanOn = () => document.addEventListener('touchmove', stopPan, { passive: false });
const stopPanOff = () => document.removeEventListener('touchmove', stopPan);
mini.addEventListener('pointerdown', (e) => {
if (e.target.closest('#call-mini-hang')) { pressOnHang = true; return; } // 挂断按钮不触发拖动
pressOnHang = false;
dragging = true;
moved = false;
const r = mini.getBoundingClientRect();
pressLX = vpX(e); pressLY = vpY(e);
startLeft = r.left; startTop = r.top; // 按下瞬间小框左上角的屏幕（布局）位
try { mini.setPointerCapture && mini.setPointerCapture(e.pointerId); } catch (err) {}
stopPanOn();
e.preventDefault();
});
document.addEventListener('pointermove', (e) => {
if (!dragging) return;
if (!moved) {
mini.style.bottom = 'auto';
mini.style.transform = 'none';
moved = true;
}
const mw = mini.offsetWidth, mh = mini.offsetHeight;
const vv = window.visualViewport;
const vw = (vv && vv.width) || window.innerWidth;
const vh = (vv && vv.height) || window.innerHeight;
const voL = (vv && vv.offsetLeft) || 0, voT = (vv && vv.offsetTop) || 0;
let tx = startLeft + (vpX(e) - pressLX);
let ty = startTop + (vpY(e) - pressLY);
tx = Math.max(Math.max(4, voL), Math.min(voL + vw - mw - 4, tx));
ty = Math.max(Math.max(miniSafeTop(), voT), Math.min(voT + vh - mh - 4, ty));
const c = mini.getBoundingClientRect();
mini.style.left = ((mini.offsetLeft || 0) + (tx - c.left)) + 'px';
mini.style.top = ((mini.offsetTop || 0) + (ty - c.top)) + 'px';
}, { passive: false });
const persistPos = () => {
if (moved && mini.style.left && mini.style.top) {
if (miniPos) { miniPos.left = mini.style.left; miniPos.top = mini.style.top; }
else miniPos = { left: mini.style.left, top: mini.style.top };
store.set('call-mini-pos', JSON.stringify(miniPos));
}
};
document.addEventListener('pointerup', () => {
if (!dragging) return;
persistPos();
const tap = !moved && !pressOnHang;
pressOnHang = false;
dragging = false;
stopPanOff();
if (tap) openCallHalfFromMini();
});
document.addEventListener('pointercancel', () => {
if (!dragging) return;
persistPos();
pressOnHang = false;
dragging = false;
stopPanOff();
});
}
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2000);
}
window.triggerIncomingCall = incomingCall;
function callLast() { const v = parseInt(store.get('records-call-last'), 10); return isNaN(v) ? 0 : v; }
function maybeIncoming() {
try {
if (window.nightModeActive && window.nightModeActive()) return;
if (currentCall) return;
const now = Date.now();
const last = Math.min(callLast(), now);
if (now - last < 300000) return; // 5 分钟冷却
if (Math.random() * 100 >= callCfg().incoming) return;
store.set('records-call-last', String(now));
if (document.hidden) {
holdIncomingCall(partnerName(), window.__activeCid || 'default');
return;
}
incomingCall();
} catch (e) {}
}
window.callMaybeTrigger = maybeIncoming;
window.getCallState = function () {
if (!currentCall) return null;
const start = currentCall.connectedTime || currentCall.startTime;
return {
status: currentCall.status,           // ringing(来电) | calling(呼出中) | connected(通话中)
direction: currentCall.direction,     // in | out
name: currentCall.name || partnerName(),
durationSec: Math.max(0, Math.floor((Date.now() - start) / 1000))
};
};
window.hangupCall = function () { userHangup(); };
window.callInProgress = function () {
if (currentCall) return true;
try {
const raw = sessionStorage.getItem(CALL_ACTIVE_KEY) || localStorage.getItem(CALL_ACTIVE_KEY);
const info = raw ? JSON.parse(raw) : null;
if (info && info.connectedTime && Date.now() - (info.ts || 0) <= 600000) return true;
} catch (e) {}
return false;
};
function recoverCall() {
let info = null;
try { info = JSON.parse(sessionStorage.getItem(CALL_ACTIVE_KEY) || 'null'); } catch (e) { info = null; }
if (info) { recoverProcess(info, 'ss'); return; }
try { info = JSON.parse(localStorage.getItem(CALL_ACTIVE_KEY) || 'null'); } catch (e) { info = null; }
if (info) { recoverProcess(info, 'ls'); return; }
if (window.idbGet) {
window.idbGet(CALL_ACTIVE_KEY).then(function (ih) {
if (ih && ih.ts) recoverProcess(ih, 'idb');
}).catch(function () {});
}
}
function recoverProcess(info, src) {
if (!info.connectedTime) { clearCallActive(); return; } // 未接通就中断（响铃/呼叫中刷新），不恢复不记
const age = Date.now() - (info.ts || 0);
const windowMs = src === 'idb' ? CALL_IDB_WINDOW : CALL_RESUME_WINDOW;
if (age > windowMs) {
clearCallActive();
if (src !== 'idb') writeInterruptRecord(info);
return;
}
const cid = info.cid || 'default';
const dir = info.direction || 'out';
const name = info.name || 'TA';
if (callCfg().resume !== 0) {
try {
currentCall = { cid: cid, direction: dir, status: 'connected', startTime: info.startTime || info.connectedTime, connectedTime: info.connectedTime, hangupAt: info.hangupAt || 0, durationSec: 0, name: name, av: info.av || '' };
shownAv = null; shownName = null;
if (callMiniEnabled()) {
if (mask) mask.hidden = true;
if (cdEl) cdEl.hidden = true;
if (mini) { syncCallName(); syncCallAv(); mini.hidden = false; liftMiniIntoSafeArea(); /* v3.26.x #137 显示时校正 */ }
} else {
if (mask) mask.hidden = false;
if (cdEl) cdEl.hidden = true;
if (nameEl) nameEl.textContent = name;
if (statusEl) statusEl.textContent = '正在通话...';
setMaskBtns('active');
syncCallAv(); syncCallName();
}
startCallDuration();
saveCallActive(); // #120 回写 sessionStorage（后续刷新优先走 sessionStorage 快路径）+ 刷新 ts
} catch (e) {
currentCall = null; shownAv = null; shownName = null;
if (mini) mini.hidden = true;
if (mask) mask.hidden = true;
if (cdEl) cdEl.hidden = true;
clearCallActive();
writeInterruptRecord(info);
}
return;
}
clearCallActive();
writeInterruptRecord(info);
}
function writeInterruptRecord(info) {
const cid = info.cid || 'default';
const dir = info.direction || 'out';
const name = info.name || 'TA';
const dur = Math.max(0, Math.floor((info.ts - info.connectedTime) / 1000));
const durTxt = dur > 0 ? ' · 时长 ' + fmtDur(dur) : '';
const recText = '通话中断（页面刷新或异常退出）' + durTxt;
const sysHtml = '<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/></svg>' + (dir === 'in' ? name + ' 来电' : '我拨打 ' + name) + ' · 通话中断' + durTxt;
try {
const s = (window.storeFor && window.storeFor(cid)) || store;
let list = [];
try { list = JSON.parse(s.get('records-call') || '[]'); } catch (e) { list = []; }
if (!Array.isArray(list)) list = [];
list.unshift({ type: dir, text: recText, ts: Date.now(), ended: 'interrupt' });
s.set('records-call', JSON.stringify(list.slice(0, 50)));
if (window.idbSet) { try { window.idbSet('xy-home-v2:' + cid + ':records-call', list.slice(0, 50)); } catch (e) {} }
} catch (e) {}
try {
const cur = window.__activeCid || 'default';
if (cid === cur) { if (window.chatAddSystem) window.chatAddSystem(sysHtml); }
else if (window.chatAppendToDeskMsg) { window.chatAppendToDeskMsg(cid, sysHtml); }
} catch (e) {}
try { if (!document.getElementById('page-home').hidden && window.__renderHomeCall) window.__renderHomeCall(); } catch (e) {}
}
function bootCallResume() {
try { recoverCall(); } catch (e) {}
setTimeout(function () { try { resumeHeldCall(); } catch (e) {} }, 1200);
}
if (window.__mochiDataReady) { try { bootCallResume(); } catch (e) {} }
else { try { document.addEventListener('mochi-restore-done', function () { try { bootCallResume(); } catch (e) {} }); } catch (e) {} }
setTimeout(function () { try { resumeHeldCall(); } catch (e) {} }, 20000); // 回填挂起设备兜底（幂等）
setTimeout(() => {
function scheduleCallCheck() {
maybeIncoming();
setTimeout(scheduleCallCheck, (60 + Math.random() * 60) * 1000);
}
scheduleCallCheck();
}, (45 + Math.random() * 75) * 1000);
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("call.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("call.js"); try { console.error("[JS] call.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[call.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/mail.js ===== */
(function () { try {
(function () {
const store = window.activeStore();
const KEY = 'mail-letters';
const SNAP_KEY = 'mail-letters-snap';
const LS_BIG_LIMIT = 200 * 1024;
const HOLD_KEY = 'mail-letters-hold';
const TITLES = ['好久不见', '最近还好吗', '想你了', '给你写了封信', '深夜随想', '一些想说的话'];
let mtab = 'in';
let viewLetter = null;
function partnerName() { return store.get('lbl-partner') || 'TA'; }
function fmtDT(ts) {
const d = new Date(ts);
const p = (n) => (n < 10 ? '0' + n : '' + n);
return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2000);
}
function csFor(cid) { return cid ? window.storeFor(cid) : store; }
function prefixFor(cid) { return cid ? ('xy-home-v2:' + cid) : window.activePrefix(); }
function snapKey(cid) { return prefixFor(cid) + ':' + SNAP_KEY; }
function snapStore(cid) { return cid ? window.xyStore(prefixFor(cid)) : store; }
const MAIL_DATAURL_SRC = '[Dd][Aa][Tt][Aa]:[a-zA-Z0-9.+-]*(?:\\/[a-zA-Z0-9.+-]+)?(?:;[^,]*)?,[^\\s"\'<>]+';
const MAIL_PAYLOAD_RE = new RegExp(MAIL_DATAURL_SRC + '|@@m:[0-9a-f]{32}', 'g');
const MAIL_IMGREF_RE = new RegExp(MAIL_DATAURL_SRC, 'g');
const MAIL_DESC_SLICE_RE = new RegExp('(?:sticker:|image:)?' + MAIL_DATAURL_SRC + '|(?:sticker:|image:)?@@m:[0-9a-f]{32}', 'g');
function mailIsImgRef(s) {
if (window.chatIsImgSrcLike) return window.chatIsImgSrcLike(s);
return (window.mochiMediaIsToken && window.mochiMediaIsToken(s)) || /^data:image\//i.test(String(s || ''));
}
function mailCanonPayload(s) {
if (typeof s !== 'string' || !/[dD][aA][tT][aA]:/.test(s)) return s;
return s.replace(new RegExp(MAIL_DATAURL_SRC, 'g'), function (m) {
const comma = m.indexOf(',');
if (comma < 0) return m;
const head = m.slice(0, comma);
if (/^data:;/i.test(head) && window.chatFixNoMimeImg) {
const fixed = window.chatFixNoMimeImg(m);
if (fixed) return fixed;
}
return head.toLowerCase() + m.slice(comma);
});
}
const _loadCache = new Map();
function cachedParse(k, raw) {
let list;
const hit = _loadCache.get(k);
if (hit && hit.raw === raw) {
list = hit.list;
} else {
try { list = JSON.parse(raw); } catch (e) { list = null; }
if (!Array.isArray(list)) return [];
if (_loadCache.size > 8) _loadCache.delete(_loadCache.keys().next().value);
_loadCache.set(k, { raw, list });
}
return list.map(x => (x && typeof x === 'object') ? Object.assign({}, x) : x);
}
function loadSnap(cid) {
try {
const k = snapKey(cid);
const v = snapStore(cid).get(SNAP_KEY);
if (v) return cachedParse(k, v);
} catch (e) {}
return [];
}
function stripLetterImg(l) {
if (!l || typeof l !== 'object') return l;
const c = Object.assign({}, l);
const strip = (s) => { if (typeof s !== 'string') return s; let t = s.replace(/data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '[图片]'); t = mailCleanDisplay(t); t = t.replace(MAIL_IMGREF_RE, '[图片]'); if (t.length > 8192) t = t.slice(0, 8192) + '…'; return t; };
c.content = strip(c.content);
if (c.myReply) { c.myReply = Object.assign({}, c.myReply); c.myReply.content = strip(c.myReply.content); }
if (c.partnerReply) { c.partnerReply = Object.assign({}, c.partnerReply); c.partnerReply.content = strip(c.partnerReply.content); }
return c;
}
function writeSnap(list, cid) {
const ss = snapStore(cid);
if (!list || !list.length) { try { ss.remove(SNAP_KEY); } catch (e) {} return; }
try { const snap = JSON.stringify(list.map(stripLetterImg)); if (snap.length <= LS_BIG_LIMIT) ss.set(SNAP_KEY, snap); } catch (e) {}
}
function load(cid) {
const cs = csFor(cid);
let list = [];
const raw = cs.get(KEY);
if (raw !== null) list = cachedParse(prefixFor(cid) + ':' + KEY, raw);
if (raw === null && !cid && cs.awaitingBigKey && cs.awaitingBigKey(KEY)) {
mailSyncCold = true;
try { if (cs.whenBigKeyBack) cs.whenBigKeyBack(KEY, function () { try { render(); updateBadge(); } catch (e0) {} }); } catch (e) {}
} else if (raw !== null || !cid) mailSyncCold = false; // #1469s 现证不成立就复位：旧写法只在「读得到值」时复位＝主键真不在库里（raw 恒 null）时这一位永远留着，于是 save() 永远走残缺分支、#1469 的「按住」也永远抬不起来（新尺丁7 实测连按 8 轮全是那句提示，而四条证据当场都已不成立）
if (mailStaleLs(cid)) { mailSyncCold = true; mailRescueArm(cid); }
if (!list.length && !mailLocalAuthored) { try { const v = loadSnap(cid); if (v.length) list = v; } catch (e) {} }
try {
if (mailLocalAuthored) { /* #1469p 本场已权威落过整包＝这一本旁路账不再认（清空那一发落的是空整包，回灌＝把用户刚删掉的又端回屏上） */ }
else if (!cid && !mailPending) { const h0 = mailHoldLoad(); if (h0) { mailPending = h0; mailRescueArm(cid); } }
else if (!cid && mailPending.length && !mailRescueFlight) mailRescueArm(cid); // #1469n 攥着暂存＝问到库并回为止（无在飞才补踢，不叠发）
} catch (eR) {}
if (!cid && mailPending && mailPending.length) {
const map = {};
list.forEach(x => { if (x && x.id) map[x.id] = x; });
mailPending.forEach(x => { if (x && x.id) map[x.id] = x; });
list = Object.keys(map).map(k => map[k]).sort((a, b) => (b.tm || 0) - (a.tm || 0));
}
return list;
}
function letterLen(o) {
let n = 0;
const a = o && typeof o.content === 'string' ? o.content : '';
const b = o && o.myReply && typeof o.myReply.content === 'string' ? o.myReply.content : '';
const c = o && o.partnerReply && typeof o.partnerReply.content === 'string' ? o.partnerReply.content : '';
return a.length + b.length + c.length;
}
function hasRealImg(o) {
const s = [o && o.content, o && o.myReply && o.myReply.content, o && o.partnerReply && o.partnerReply.content].join(' ');
return /data:image\//.test(s || '') || (!!window.mochiMediaIsToken && s.split(' ').some(window.mochiMediaIsToken));
}
function mergeLists(a, b) {
const map = {};
const longer = (x, y) => (String(x || '').length >= String(y || '').length) ? x : y;
const put = (x) => {
if (!x || !x.id) return;
const prev = map[x.id];
if (!prev) { map[x.id] = x; return; }
const merged = Object.assign({}, prev);
const xImg = hasRealImg(x), pImg = hasRealImg(prev);
if (xImg && !pImg) merged.content = x.content;
else if (!xImg && pImg) merged.content = prev.content;
else merged.content = longer(x.content, prev.content);
if (x.myReply && !prev.myReply) merged.myReply = x.myReply;
else if (prev.myReply && !x.myReply) merged.myReply = prev.myReply;
else if (x.myReply && prev.myReply) {
merged.myReply = Object.assign({}, longer(String(x.myReply.content||'').length >= String(prev.myReply.content||'').length ? x.myReply : prev.myReply));
}
if (x.partnerReply && !prev.partnerReply) merged.partnerReply = x.partnerReply;
else if (prev.partnerReply && !x.partnerReply) merged.partnerReply = prev.partnerReply;
else if (x.partnerReply && prev.partnerReply) {
merged.partnerReply = Object.assign({}, longer(String(x.partnerReply.content||'').length >= String(prev.partnerReply.content||'').length ? x.partnerReply : prev.partnerReply));
}
if (x.read || prev.read) merged.read = true;
map[x.id] = merged;
};
(a || []).forEach(put);
(b || []).forEach(put);
return Object.keys(map).map(k => map[k]).sort((x, y) => (y.tm || 0) - (x.tm || 0));
}
let mailDbReady = false;
let mailPending = null;
let mailAuthOk = false;   // 权威真回过话：读到值 / count 探针证实库里没有 / 重试预算耗尽按旧语义放行
let mailAuthTries = 0;
const MAIL_AUTH_BACKOFF = [600, 1500, 4000, 9000, 20000];
function mailWriteOpen() { return mailDbReady && mailAuthOk; }
let mailSyncCold = false;
function mailEmptyIsLie() { if (mailSyncCold) return true; return !mailAuthOk || !!(window.mochiDataPending && window.mochiDataPending()); }
function mailFuseFlush(cb) {
if (mailAuthOk || !window.idbHasKey) { cb(); return; }
try {
window.idbHasKey(window.activePrefix() + ':' + KEY).then(function (exists) {
if (exists === true) { try { render(); updateBadge(); } catch (e) {} return; }
cb();
});
} catch (e) { cb(); }
}
let mailLibMerged = false; // 本会话已从库里合过一次：合过之后内存那份即权威，旧 LS 不再作数
let mailLocalAuthored = false;
let mailClearedThisSession = false;
let mailBlindCleared = false;
function mailStaleLs(cid) {
if (cid || mailLibMerged) return false;
try {
const cs = csFor(cid);
return !!(cs.lsStale && cs.lsStale(KEY));
} catch (e) { return false; }
}
function mailReadIncomplete(cid) { return (!cid && mailSyncCold) || mailStaleLs(cid); }
let mailRescueFlight = null;
let mailRescueNextAt = 0;
function mailRescueRun(cid, cb) {
const done = function (r) { try { if (cb) cb(r); } catch (e) {} };
if (mailRescueFlight) { mailRescueFlight.push(done); return; }
if (!window.idbGet) { done({ ok: false, why: 'noidb' }); return; }
mailRescueFlight = [done]; // 先占飞行位再读屏上封数：load 会重进本函数，靠这一位挡住第二发
let before = 0;
try { before = (load(cid) || []).length; } catch (e) {}
const finish = function (r) {
const f = mailRescueFlight || [];
mailRescueFlight = null;
f.forEach(function (fn) { fn(r); });
};
const info = {};
try {
Promise.resolve(window.idbGet(prefixFor(cid) + ':' + KEY, info)).then(function (v) {
if (typeof v !== 'string' || v.length <= 2) { finish({ ok: false, why: info.ambiguous ? 'ambiguous' : 'absent' }); return; }
try { mailMergeFromIdb(v, cid); } catch (e) {}
mailLibMerged = true;
mailSyncCold = false;
let after = 0, rp = 0;
try {
const arr = load(cid) || [];
after = arr.length;
arr.forEach(function (x) { if (x && x.type === 'received' && x.partnerReply) rp++; });
} catch (e) {}
try { render(); updateBadge(); } catch (e) {}
finish({ ok: true, before: before, after: after, rp: rp });
}, function () { finish({ ok: false, why: 'fail' }); });
} catch (e) { finish({ ok: false, why: 'throw' }); }
}
function mailRescueArm(cid) {
if (mailRescueFlight) return;
const now = Date.now();
if (now < mailRescueNextAt) return;
mailRescueNextAt = now + 8000;
mailRescueRun(cid);
}
function mailRescueClick() {
if (mailRescueFlight) { toast('正在从本地库读取…'); return; }
toast('正在从本地库找回…');
mailRescueRun(undefined, function (r) {
if (r && r.ok) toast('已从本地库合并：屏上 ' + r.before + ' → ' + r.after + ' 封' + (r.rp ? '（带 TA 回信 ' + r.rp + ' 封）' : ''));
else if (r && r.why === 'absent') toast('本地库里没有这一格（可能从未落地）');
else if (r && r.why === 'noidb') toast('这台设备没有可用的本地库');
else toast('本地库这次没读出来（存储正忙）：过几秒再点一次');
});
}
window.mailRescueRun = mailRescueRun; // #1417：别的入口（诊断页等）要复用时走这一条，别再写第二套口径
function mailRescueStrip() {
if (!mailReadIncomplete(undefined)) return '';
return '<div class="mail-rescue-tip"><span class="mail-rescue-txt">这次没读全（本地存储正忙），可能有信没显示出来</span>' +
'<button class="cc-tool" id="mail-rescue">从本地库找回</button></div>';
}
function mailAuthAsk(cid, guard, after) {
if (!window.idbGet) { mailAuthOk = true; mailDbReady = true; after(); return; }
const myPrefix = window.activePrefix();
const info = {};
const stale = function () { return (guard && guard() === false) || window.activePrefix() !== myPrefix; };
const answered = function (v) {
if (stale()) return;
if (!info.ambiguous) {
mailAuthOk = true;
mailMergeFromIdb(v, cid);
mailDbReady = true;
after();
return;
}
if (!window.idbHasKey) { mailAuthDelay(cid, guard, after); return; }
window.idbHasKey(myPrefix + ':' + KEY).then(function (exists) {
if (stale()) return;
if (exists === false) { mailAuthOk = true; mailDbReady = true; after(); return; }
mailAuthDelay(cid, guard, after);
});
};
try {
Promise.resolve(window.idbGet(myPrefix + ':' + KEY, info)).then(answered, function () {
if (!stale()) mailAuthDelay(cid, guard, after);
});
} catch (e) { mailAuthOk = true; mailDbReady = true; after(); }
}
function mailAuthDelay(cid, guard, after) {
if (mailAuthTries >= MAIL_AUTH_BACKOFF.length) {
mailRescueRun(cid, function () { mailAuthOk = true; mailDbReady = true; after(); });
return;
}
const wait = MAIL_AUTH_BACKOFF[mailAuthTries++];
try { if (window.__mochiPhase) window.__mochiPhase('mail-auth-retry:' + mailAuthTries); } catch (e) {}
setTimeout(function () { mailAuthAsk(cid, guard, after); }, wait);
}
function mailBlindRead(cid) { if (!cid && mailBlindCleared) return false; return !!window.xyBigWriteHold(csFor(cid), KEY); } // #1469r
function mailHoldSave(arr, cid) {
try {
const cs = csFor(cid);
if (arr && arr.length) cs.set(HOLD_KEY, JSON.stringify(arr));
else cs.remove(HOLD_KEY);
} catch (e) {}
}
function mailHoldLoad(cid) {
try {
const v = csFor(cid).get(HOLD_KEY);
if (!v) return null;
const a = JSON.parse(v);
return Array.isArray(a) && a.length ? a : null;
} catch (e) { return null; }
}
function mailHoldReconcile(cid, written) {
try {
const cs = csFor(cid);
if (cs.awaitingBigKey && cs.awaitingBigKey(HOLD_KEY)) return;
mailHoldSave(null, cid);
if (!cid) mailPending = null;
void written;
if (!cid) mailLocalAuthored = true; // 这一场已经权威落过一次整包＝本地这份就是答案，库里那份只许补字段
} catch (e) {}
}
function mailWriteBlockedNow(what) {
let blocked = false;
try { blocked = !mailWriteOpen() || mailReadIncomplete() || mailBlindRead(); } catch (e) { blocked = false; }
if (!blocked) return false;
try { window.xyBigWriteBlocked(csFor(), KEY, what, true); } catch (e2) {} // 同一句提示＋顺手请一次库
try {
const ask1469 = window.idbEnsureBigKey ? window.idbEnsureBigKey(KEY) : null;
if (ask1469 && ask1469.then) ask1469.then(function (st) {
if (st !== 'absent') return; // #1469r 只有健康连接的「确认没有」才作废残缺证据
mailBlindCleared = true;
mailSyncCold = false;
try { render(); updateBadge(); } catch (e5) {}
}, function () {});
} catch (e6) {}
return true;
}
function save(list, cid) {
if (!cid && !mailWriteOpen()) { try { mailPending = (list || []).slice(); } catch (e) {} mailHoldSave(mailPending, cid); // #1469a 未就绪那一支也落账
return; }
if (mailReadIncomplete(cid) || mailBlindRead(cid)) {
try { mailPending = mergeLists(mailPending || [], list || []); } catch (e) {}
mailHoldSave(mailPending, cid); // #1469b 残缺读数那一支：暂存当场落盘，页面被回收也带得走
mailRescueArm(cid);
return;
}
csFor(cid).set(KEY, JSON.stringify(list));
mailLocalAuthored = true; // #1469：本会话已权威落盘＝屏上这一本就是答案（回灌那三条路关掉）
if (!cid && !list.length) mailClearedThisSession = true; // #1469o 落的是空整包＝用户亲手清空，稍后任何一趟库读都不许把那本带回来
mailHoldReconcile(cid, list); // #1469c 权威整包落盘后销账（读不到那一格才不动）
if (!cid) mailPending = null; // #1469q 内存这一份照旧作废——销账被「那一格读不到」挡住时也一样，屏上不许还攥着刚写进库（或刚清空掉）的那些
writeSnap(list, cid);
}
function mailIsUnread(l) { return l.type === 'received' && !l.read && !l.myReply; }
function updateBadge() {
const badge = document.getElementById('mail-badge');
if (!badge && !window.setDeskBadge) return;
try {
const unread = load().filter(mailIsUnread).length;
if (window.setDeskBadge) { window.setDeskBadge('mail', unread); return; }
if (!badge) return;
if (unread > 0) {
badge.textContent = unread > 99 ? '99+' : String(unread);
badge.hidden = false;
} else {
badge.hidden = true;
}
} catch (e) {}
}
function mailPageVisible() {
return ['page-mail', 'page-mail-write', 'page-mail-reply'].some(id => {
const el = document.getElementById(id);
return el && !el.hidden;
});
}
function openMailPage() {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const mp = document.getElementById('page-mail');
if (mp) mp.hidden = false;
try { checkPendingReply(); } catch (e) {}
render();
updateBadge();
}
window.openMailPage = openMailPage;
function escHtml(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function renderBody(content, fit) {
const s = mailCleanDisplay(String(content || ''));
const seg = (t) => {
t = String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
return (fit && window.taFit) ? window.taFit(t) : t;
};
const RE = /((?:sticker|image):)?(https?:\/\/[^\s"'<>]+|[Dd][Aa][Tt][Aa]:[a-zA-Z0-9.+-]*(?:\/[a-zA-Z0-9.+-]+)?(?:;[^,]*)?,[^\s"'<>]+|@@m:[0-9a-f]{32})/g;
return s.replace(RE, function (all, pre, src) {
if (src.indexOf('http') === 0 && pre !== 'sticker:' && pre !== 'image:') {
return seg(all); // 普通网址（无附图前缀）按文本保留
}
if (!mailIsImgRef(src)) return seg(window.chatIsDataAudioSrc && window.chatIsDataAudioSrc(src) ? '[语音]' : '[附件]');
const real = (window.chatFixNoMimeImg && window.chatFixNoMimeImg(src)) || src; // 无 MIME 图片补正 MIME（引擎嗅探不可依赖）
const attrs = String(real).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
return '<img class="mail-body-img" decoding="async" src="' + attrs + '" alt="表情"> ';
});
}
function shortDesc(s, fit) {
const str = mailCleanDisplay(String(s || ''));
const cleaned = str
.replace(MAIL_DESC_SLICE_RE, '')
.replace(/\s+/g, ' ').trim();
let out = escHtml((cleaned || '（图片）').slice(0, 30));
if (fit && window.taFit) out = window.taFit(out);
return out;
}
function letterPaper(title, content, date, author, fit) {
return '<div class="mail-paper">' +
'<div class="mail-paper-head"><span class="mail-paper-author">' + escHtml(author) + '</span><span class="mail-paper-date">' + date + '</span></div>' +
(title ? '<div class="mail-paper-title">' + escHtml(title) + '</div>' : '') +
'<div class="mail-paper-body">' + renderBody(content, fit) + '</div>' +
'</div>';
}
function bindLetterImgClicks(root) {
if (!root) return;
root.querySelectorAll('.mail-body-img').forEach(im => {
im.addEventListener('click', (e) => {
e.stopPropagation();
if (window.viewChatImage) window.viewChatImage(im.src);
});
});
}
function openLetter(l) {
try {
if (l && l.id) {
const fresh = load().find(x => x.id === l.id);
if (fresh && fresh.id) l = fresh;
}
} catch (e) {}
viewLetter = l;
if (l && l.type === 'received' && !l.read) {
try {
l.read = true;
const list = load();
const idx = list.findIndex(x => x.id === l.id);
if (idx >= 0) { list[idx].read = true; save(list); }
} catch (e) {}
}
updateBadge();
const name = partnerName();
const myName = store.get('lbl-user') || '我';
let html = '';
if (l.type === 'received' || l.fromMe) {
html += letterPaper(l.tt || '来信', l.content, fmtDT(l.tm), l.fromMe ? myName : name, !l.fromMe);
} else if (l.type === 'sent') {
html += letterPaper(l.tt || '寄出的信', l.content, fmtDT(l.tm), myName, false);
}
if (l.myReply && l.type !== 'sent') html += letterPaper('我的回信', l.myReply.content, fmtDT(l.myReply.tm), myName, false);
if (l.partnerReply) html += letterPaper('对方的回信', l.partnerReply.content, fmtDT(l.partnerReply.tm), name, true);
const canFav = l.type === 'received';
let favAlready = false;
if (canFav) {
try {
const favArr = JSON.parse(store.get('fav-msgs') || '[]');
favAlready = favArr.some(x => (x.kind || 'msg') === 'mail' && x.mailType === 'received' && (x.text || '') === (l.content || '') && x.ts === l.tm);
} catch (e) {}
}
let footer = '';
if (canFav && !l.myReply) {
footer = '<div class="mail-actions"><button class="cc-tool" id="mail-fav-btn">' + (favAlready ? '已收藏' : '收藏来信') + '</button><button class="cc-tool" id="mail-reply-btn">提笔回信</button><button class="cc-tool cc-tool-danger" id="mail-del-btn">删除</button><button class="cc-tool" id="mail-close2">关闭</button></div>';
} else if (canFav) {
footer = '<div class="mail-actions"><button class="cc-tool" id="mail-fav-btn">' + (favAlready ? '已收藏' : '收藏来信') + '</button><button class="cc-tool cc-tool-danger" id="mail-del-btn">删除</button><button class="cc-tool" id="mail-close2">关闭</button></div>';
} else {
footer = '<div class="mail-actions"><button class="cc-tool cc-tool-danger" id="mail-del-btn">删除</button><button class="cc-tool" id="mail-close2">关闭</button></div>';
}
let panelOpened = false;
try {
if (window.openTCPanel) {
window.openTCPanel('信件', html + footer);
const mk = document.getElementById('tc-mask');
panelOpened = !!(mk && !mk.hidden);
const tcb = document.getElementById('tc-body');
if (panelOpened && tcb && !tcb.querySelector('.mail-paper')) {
tcb.innerHTML = html + footer;
}
}
} catch (e) {}
if (!panelOpened && window.openModal) {
const stripImg = (s) => mailPlainDesc(s); // FIX #1235 统一走 mailPlainDesc（旧写法只认小写 image/ 前缀）
let txt = (l.tt ? '【' + l.tt + '】\n' : '') + stripImg(l.content);
if (l.myReply && l.type !== 'sent') txt += '\n\n—— 我的回信 ——\n' + stripImg(l.myReply.content);
if (l.partnerReply) txt += '\n\n—— 对方的回信 ——\n' + stripImg(l.partnerReply.content);
window.openModal(l.fromMe ? '寄出的信' : '信件', '', () => {}, { noInput: true, staticText: txt });
}
bindLetterImgClicks(document.getElementById('tc-body'));
const close2 = document.getElementById('mail-close2');
if (close2) close2.addEventListener('click', () => { document.getElementById('tc-mask').hidden = true; viewLetter = null; });
const replyBtn = document.getElementById('mail-reply-btn');
if (replyBtn) replyBtn.addEventListener('click', () => openReply(l));
const delBtn = document.getElementById('mail-del-btn');
if (delBtn) delBtn.addEventListener('click', () => deleteLetter(l));
const favBtn = document.getElementById('mail-fav-btn');
if (favBtn) favBtn.addEventListener('click', () => {
if (window.addMyFavItem) {
const ok = window.addMyFavItem({ kind: 'mail', mailType: 'received', title: l.tt || '', text: l.content || '', ts: l.tm || Date.now() });
toast(ok ? '已收藏到我的收藏' : '这封来信已收藏过');
if (ok) favBtn.textContent = '已收藏';
}
});
}
function showPage(id) {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const el = document.getElementById(id);
if (el) el.hidden = false;
}
function openReply(l) {
try {
if (l && l.id) {
const fresh = load().find(x => x.id === l.id);
if (fresh && fresh.id) l = fresh;
}
} catch (e) {}
viewLetter = l;
const name = partnerName();
const origEl = document.getElementById('mail-reply-original');
if (origEl) {
origEl.innerHTML = letterPaper(l.tt || '来信', l.content, fmtDT(l.tm), name, true);
bindLetterImgClicks(origEl);
}
const toEl = document.getElementById('mail-reply-to');
if (toEl) toEl.textContent = name;
const input = document.getElementById('mail-reply-input');
if (input) input.value = '';
document.getElementById('tc-mask').hidden = true;
showPage('page-mail-reply');
}
function submitReply() {
const l = viewLetter;
if (!l) return;
const val = mailCanonPayload(readMailVal(document.getElementById('mail-reply-input')).trim());
if (!val) { toast('回信内容不能为空'); return; }
const name = partnerName();
const list = load();
const idx = list.findIndex(x => x.id === l.id);
if (idx >= 0 && !list[idx].myReply) {
list[idx].myReply = { content: val, tm: Date.now() };
const cfg = mailCfg();
if (Math.random() * 100 < cfg.replyProb) {
const replyMsg = taLetterContent(cfg);
const delayMs = (cfg.replyMin + Math.random() * Math.max(1, cfg.replyMax - cfg.replyMin)) * 60000;
const pending = replyPendingLoad();
pending.push({ id: l.id, due: Date.now() + delayMs, content: replyMsg });
replyPendingSave(pending);
}
save(list);
viewLetter = null;
showPage('page-mail');
selectMailTab('in');
render();
updateBadge();
if (window.chatAddSystem) window.chatAddSystem('你给 ' + name + ' 回了一封信', { mailNotice: true });
toast('回信已寄出');
if (Math.random() * 100 < (window.favCfg ? window.favCfg().taMail : 30) && window.addTaFavItem) {
window.addTaFavItem({ kind: 'mail', title: l.tt || '', text: val, ts: Date.now() });
setTimeout(() => toast(window.taFit ? window.taFit('TA 收藏了你的回信') : 'TA 收藏了你的回信'), 1200);
}
}
}
const REPLY_PENDING_KEY = 'mail-reply-pending';
function replyPendingLoad(cid) {
try { const v = JSON.parse(csFor(cid).get(REPLY_PENDING_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function replyPendingSave(arr, cid) { try { csFor(cid).set(REPLY_PENDING_KEY, JSON.stringify(arr)); } catch (e) {} }
function notifyMailToChat(cid, text, opts) {
const cur = window.__activeCid || 'default';
if (cid === cur) {
if (window.chatAddSystem) window.chatAddSystem(text, { mailNotice: !!(opts && opts.mailNotice) });
return;
}
if (window.chatAppendToDeskMsg) { window.chatAppendToDeskMsg(cid, text, { mailNotice: !!(opts && opts.mailNotice) }); }
}
function partnerNameFor(cid) {
try {
const cs = csFor(cid);
const v = cs.get('lbl-partner');
if (v) return v;
if (window.getContacts) {
const c = window.getContacts().find(x => x.id === cid);
if (c && c.name) return c.name;
}
} catch (e) {}
return 'TA';
}
function checkPendingReplyFor(cid) {
try {
if (cid === (window.__activeCid || 'default') && !mailDbReady) return;
const now = Date.now();
if (mailBlindRead(cid)) return; // #1442b 回信让路
const pending = replyPendingLoad(cid);
if (!pending.length) return;
const name = partnerNameFor(cid);
const rest = [];
let changed = false;
const list = load(cid);
let landed = false;
pending.forEach(p => {
if (!p || !p.id) { changed = true; return; }
const idx = list.findIndex(x => x.id === p.id);
if (idx < 0) { changed = true; return; }          // 信件已不存在 → 丢弃计划
if (list[idx].partnerReply) { changed = true; return; } // 已有 TA 回信 → 丢弃计划
if (p.due > now) { rest.push(p); return; }        // 未到期 → 保留
list[idx].partnerReply = { content: p.content, tm: now };
landed = true;
notifyMailToChat(cid, name + ' 给你回了信', { mailNotice: true });
if (cid === (window.__activeCid || 'default') && window.showDeskPopup && !mailPageVisible()) {
window.showDeskPopup({ name: '信箱', notifyKind: 'mail', text: mailPlainDesc('给你回了一封信：' + String(p.content || '')), onClick: openMailPage, isHidden: document.visibilityState === 'hidden' });
}
changed = true;
});
if (landed) save(list, cid);
if (changed) replyPendingSave(rest, cid);
if (cid === (window.__activeCid || 'default')) { render(); updateBadge(); }
} catch (e) {}
}
function checkPendingReply() {
const list = (window.getContacts && window.getContacts()) || [{ id: 'default' }];
list.forEach(c => checkPendingReplyFor(c.id));
}
function mailItemHtml(l, dir, name) {
const tag = dir === 'in'
? (l.myReply ? ' <span class="mail-tag">已回信</span>' : (l.read ? '' : ' <span class="mail-tag new">新来信</span>'))
: (l.partnerReply ? ' <span class="mail-tag">对方已回信</span>' : '');
return '<div class="mail-item" data-id="' + escHtml(l.id) + '">' +
'<div class="mail-item-av"><svg viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg></div>' +
'<div class="mail-item-body"><div class="mail-item-title">' + (dir === 'in' ? '来自 ' : '寄给 ') + name + tag + '</div>' +
'<div class="mail-item-desc">' + shortDesc(l.content, dir === 'in') + '</div></div>' +
'<div class="mail-item-time">' + fmtDT(l.tm) + '</div></div>';
}
const mailFoldOpen = {};
function weekStartTs(now) {
const d = new Date(now);
const dow = (d.getDay() + 6) % 7; // 周一＝0（getDay 的「周日 0」归到上一周末尾）
d.setHours(0, 0, 0, 0);
d.setDate(d.getDate() - dow);
return d.getTime();
}
function monthKeyOf(ts) {
const d = new Date(ts);
return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2);
}
function monthLabelOf(key) {
if (key === 'none') return '更早'; // #1416：缺 tm 的老信不猜日期（原来算成 0 ⇒ 组标题印「1970 年 1 月」）
const p = key.split('-');
return p[0] + ' 年 ' + Number(p[1]) + ' 月';
}
function mailFoldHtml(dir, key, rows, name, unreadN) {
const foldKey = dir + '|' + key; // 收到/寄出各自独立折叠，同一个月不能互相顶掉开合态
const open = (foldKey in mailFoldOpen) ? !!mailFoldOpen[foldKey] : (unreadN > 0);
return '<div class="mail-fold' + (open ? ' open' : '') + '" data-mail-fold="' + foldKey + '">' +
'<div class="mail-fold-head" role="button" tabindex="0" aria-expanded="' + (open ? 'true' : 'false') + '">' +
'<span class="mail-fold-title">' + monthLabelOf(key) + '</span>' +
'<span class="mail-fold-right">' + (unreadN > 0 ? '<span class="mail-fold-unread">' + unreadN + ' 封未读</span>' : '') +
'<span class="mail-fold-count">' + rows.length + ' 封</span>' +
'<span class="mail-fold-caret">▾</span></span></div>' +
'<div class="mail-fold-body">' + rows.map(l => mailItemHtml(l, dir, name)).join('') + '</div></div>';
}
function mailGroupedHtml(list, dir, name) {
const wkStart = weekStartTs(Date.now());
const week = [], months = {}, keys = [], unreadOf = {};
list.forEach(l => {
const tm = Number(l.tm) || 0;
const un = (dir === 'in' && mailIsUnread(l)) ? 1 : 0;
if (tm && tm >= wkStart) { week.push(l); return; }
const k = tm ? monthKeyOf(tm) : 'none';
if (!months[k]) { months[k] = []; keys.push(k); unreadOf[k] = 0; }
months[k].push(l);
unreadOf[k] += un;
});
let html = '';
if (week.length) {
if (keys.length) html += '<div class="mail-sec-label">本周</div>';
html += week.map(l => mailItemHtml(l, dir, name)).join('');
}
keys.sort((a, b) => (a === 'none' ? 1 : b === 'none' ? -1 : (a < b ? 1 : -1))); // 最近的月份在前，「更早」（缺 tm 的老信）永远排最后
keys.forEach(k => { html += mailFoldHtml(dir, k, months[k], name, unreadOf[k]); });
return html;
}
function render() {
const mpEl = document.getElementById('page-mail');
if (mpEl && mpEl.hidden) return;
const list = load().slice().sort((a, b) => b.tm - a.tm);
const name = partnerName();
const inEl = document.getElementById('mail-in-list');
const outEl = document.getElementById('mail-out-list');
const inList = list.filter(l => l.type === 'received');
if (inEl) {
const inHtml = mailGroupedHtml(inList, 'in', name);
inEl.innerHTML = mailRescueStrip() + (inHtml || (mailEmptyIsLie() && window.mochiLoadingHtml
? window.mochiLoadingHtml('收到的信')
: '<div class="ta-empty">' + (window.taFit ? window.taFit('还没有收到信，等等 TA 吧') : '还没有收到信，等等 TA 吧') + '</div>'));
if (inList.length && inEl.querySelectorAll('.mail-item').length < inList.length) inEl.innerHTML = mailRescueStrip() + inHtml;
}
const outList = list.filter(l => l.type === 'sent');
if (outEl) {
const outHtml = mailGroupedHtml(outList, 'out', name);
outEl.innerHTML = outHtml || (mailEmptyIsLie() && window.mochiLoadingHtml
? window.mochiLoadingHtml('寄出的信')
: '<div class="ta-empty">还没有寄出任何信，提笔写一封吧</div>');
if (outList.length && outEl.querySelectorAll('.mail-item').length < outList.length) outEl.innerHTML = outHtml;
}
}
if (window.mochiOnDataReady) window.mochiOnDataReady(function () { try { render(); } catch (e) {} });
function mailListItemClick(e) {
const t = e.target && e.target.closest ? e.target : null;
if (!t) return;
if (t.closest('#mail-rescue')) { mailRescueClick(); return; }
const foldHead = t.closest('.mail-fold-head');
if (foldHead) { mailFoldToggle(foldHead.parentNode); return; }
const it = t.closest('.mail-item');
if (!it) return;
const l = load().find(x => x.id === it.dataset.id);
if (l) openLetter(l);
}
function mailFoldToggle(sec) {
if (!sec || !sec.getAttribute) return;
const key = sec.getAttribute('data-mail-fold');
if (!key) return;
const head = sec.querySelector('.mail-fold-head');
const open = !sec.classList.contains('open');
mailFoldOpen[key] = open;
sec.classList.toggle('open', open);
if (head) head.setAttribute('aria-expanded', open ? 'true' : 'false');
}
['mail-in-list', 'mail-out-list'].forEach((lid) => {
const el = document.getElementById(lid);
if (el) el.addEventListener('click', mailListItemClick);
if (!el) return;
el.addEventListener('keydown', function (e) {
if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
const head = e.target && e.target.closest ? e.target.closest('.mail-fold-head') : null;
if (!head) return;
e.preventDefault();
mailFoldToggle(head.parentNode);
});
});
function sendLetter() {
const input = document.getElementById('mail-input');
const content = input ? mailCanonPayload(readMailVal(input)).trim() : '';
if (!content) { toast('信件内容不能为空'); return; }
const name = partnerName();
const title = TITLES[Math.floor(Math.random() * TITLES.length)];
const letter = { id: 'l_' + Date.now(), type: 'sent', tt: title, content: content, tm: Date.now(), myReply: { content: content, tm: Date.now() } };
const list = load();
list.unshift(letter);
save(list);
const cfg = mailCfg();
if (Math.random() * 100 < cfg.replyProb) {
const replyMsg = taLetterContent(cfg);
const delayMs = (cfg.replyMin + Math.random() * Math.max(1, cfg.replyMax - cfg.replyMin)) * 60000;
const pending = replyPendingLoad();
pending.push({ id: letter.id, due: Date.now() + delayMs, content: replyMsg });
replyPendingSave(pending);
}
if (input) input.value = '';
if (input && input.__ceBox) input.__ceBox.textContent = '';
if (window.chatAddSystem) window.chatAddSystem('你给 ' + name + ' 写了一封信', { mailNotice: true });
toast('信件已寄出');
render();
showPage('page-mail');
selectMailTab('out');
render();
}
const TA_LETTERS = [
'最近总是想起我们以前聊的那些话。时间过得真快，但有些东西一直没变。给我回信吧。',
'今天路过一个地方，突然很想你。最近过得还好吗？想听听你的消息。',
'忽然想给你写封信。有些话，用字卡说不完，写下来好像更踏实。',
'晚安前突然想起你。最近有没有好好休息？有空给我回封信吧。',
'今天看到一片很好看的云，第一反应是想拍给你看。想你了。'
];
function mailCfg() {
const c = (window.replyCfg && window.replyCfg()) || {};
const prob = (k, def) => {
const v = c[k];
return v !== undefined && v !== '' && Number(v) > 0 ? Number(v) : def;
};
return {
minCards: c['ml-min-cards'] !== undefined ? Number(c['ml-min-cards']) : 20,
maxCards: c['ml-max-cards'] !== undefined ? c['ml-max-cards'] : 50,
writeEn: c['ml-write-en'] !== undefined ? Number(c['ml-write-en']) : 1,
fishWeekEn: c['ml-fish-week-en'] !== undefined ? Number(c['ml-fish-week-en']) : 1,
writeProb: prob('ml-write-prob', 30),
writeMin: c['ml-write-min'] !== undefined ? c['ml-write-min'] : 1,
writeMax: c['ml-write-max'] !== undefined ? c['ml-write-max'] : 120,
dailyMax: c['ml-write-daily-max'] !== undefined ? Number(c['ml-write-daily-max']) : 3,
replyProb: prob('ml-reply-prob', 80),
replyMin: c['ml-reply-min'] !== undefined ? c['ml-reply-min'] : 1,
replyMax: c['ml-reply-max'] !== undefined ? c['ml-reply-max'] : 120,
kaomojiEn: c['ml-kaomoji-en'] !== undefined ? c['ml-kaomoji-en'] : 1,
emojiEn: c['ml-emoji-en'] !== undefined ? c['ml-emoji-en'] : 1,
stickerEn: c['ml-sticker-en'] !== undefined ? c['ml-sticker-en'] : 1
};
}
function mailCfgFor(cid) {
const cfg = mailCfg();
if (!cid || cid === (window.__activeCid || 'default')) return cfg;
try {
const s = window.storeFor(cid);
[['ml-min-cards', 'minCards'], ['ml-max-cards', 'maxCards'],
['ml-write-en', 'writeEn'], ['ml-fish-week-en', 'fishWeekEn'],
['ml-write-prob', 'writeProb'], ['ml-write-min', 'writeMin'], ['ml-write-max', 'writeMax'],
['ml-write-daily-max', 'dailyMax'], ['ml-reply-prob', 'replyProb'],
['ml-reply-min', 'replyMin'], ['ml-reply-max', 'replyMax'],
['ml-kaomoji-en', 'kaomojiEn'], ['ml-emoji-en', 'emojiEn'], ['ml-sticker-en', 'stickerEn']
].forEach(pair => {
try {
const v = s.get('reply-' + pair[0]);
if (v === null || v === undefined || v === '') return;
const n = Number(v);
if (isNaN(n)) return;
if ((pair[0] === 'ml-write-prob' || pair[0] === 'ml-reply-prob') && n <= 0) return;
cfg[pair[1]] = n;
} catch (e) {}
});
} catch (e) {}
return cfg;
}
window.mailCfgForProbe = function (cid) {
try { const c = mailCfgFor(cid); return JSON.parse(JSON.stringify(c)); } catch (e) { return null; }
};
function mailTextOnly(c) {
if (typeof c !== 'string' || !c) return false;
if (c.indexOf('data:') === 0) return false;
if (c.indexOf('|||') >= 0) return false;
if (c.indexOf('@@m:') >= 0) return false;
if (/^https?:\/\//i.test(c)) return false;
if (window.chatHasMediaPayload && window.chatHasMediaPayload(c)) return false;
if (c.search(MAIL_PAYLOAD_RE) >= 0) return false;
return true;
}
function mailCleanDisplay(s) {
if (typeof s !== 'string') return s;
let t = s.replace(/[^\s|][^|\n]{0,59}?\.[a-z0-9]{1,5}\|\|\|/gi, '')
.replace(/[^\s|]{0,40}\|\|\|/g, '')
.replace(/(data:)?audio\/?[a-zA-Z0-9.+-]*;base64,[A-Za-z0-9+/=]+/g, '[附件]');
return t.replace(MAIL_PAYLOAD_RE, function (m) {
if (!mailIsImgRef(m)) return '[附件]';
const fixed = window.chatFixNoMimeImg ? window.chatFixNoMimeImg(m) : '';
return fixed || m;
});
}
function mailPlainDesc(s) {
return mailCleanDisplay(String(s == null ? '' : s)).replace(MAIL_DESC_SLICE_RE, '[图片]');
}
function mailCardPool(cid) {
const custom = cid ? (window.getCustomCardsFor ? window.getCustomCardsFor(cid) : []) : ((window.getCustomCards && window.getCustomCards()) || []);
const pokeSet = (function () {
const pk = cid ? (window.getPokeCardsFor ? window.getPokeCardsFor(cid) : []) : ((window.getPokeCards && window.getPokeCards()) || []);
return pk.length ? new Set(pk) : null;
})();
const text = [], kaomoji = [], emoji = [];
const defText = [], defKaomoji = [], defEmoji = [];
const pushDefault = () => {
try {
const st = (cid && window.storeFor) ? window.storeFor(cid) : null;
const a = (window.defaultCardApiFor && st) ? window.defaultCardApiFor(st) : null;
if (a ? !a.use('mail') : (window.defaultCardUse && !window.defaultCardUse('mail'))) return;
const isOff = a ? a.isOff : (window.isDefaultCardOff || null);
const catOn = a ? a.cat : (window.defaultCardCat || (() => true));
if (catOn('main') && !defText.length) {
const dg = (window.getDefaultCardGroups && window.getDefaultCardGroups('main')) || [];
dg.forEach(g => (g[1] || []).forEach(c => { if (isOff && isOff('main', c)) return; if (!mailTextOnly(c)) return; defText.push(c); }));
}
if (catOn('kaomoji') && !defKaomoji.length) {
const kg = (window.getDefaultCardGroups && window.getDefaultCardGroups('kaomoji')) || [];
kg.forEach(g => (g[1] || []).forEach(c => { if (isOff && isOff('kaomoji', c)) return; if (!mailTextOnly(c)) return; defKaomoji.push(c); }));
}
if (catOn('emoji') && !defEmoji.length) {
const eg = (window.getDefaultCardGroups && window.getDefaultCardGroups('emoji')) || [];
eg.forEach(g => (g[1] || []).forEach(c => { if (isOff && isOff('emoji', c)) return; if (!mailTextOnly(c)) return; defEmoji.push(c); }));
}
} catch (e) {}
};
custom.forEach(s => {
if (!s || typeof s !== 'string') return;
if (pokeSet && pokeSet.has(s)) return;
if (/^data:/.test(s)) return;
if (s.indexOf('|||') >= 0) return;
if (!mailTextOnly(s)) return;
let isEmoji = false;
for (const ch of s) {
const c = ch.codePointAt(0);
if ((c >= 0x1F000 && c <= 0x1FAFF) || (c >= 0x2600 && c <= 0x27BF)) { isEmoji = true; break; }
}
if (isEmoji) { emoji.push(s); return; }
if (/[\(（｡◕(◕)(づ｡(¬)]/.test(s) && /[\)）】)]/.test(s)) { kaomoji.push(s); return; }
if (!/[A-Za-z0-9\u4e00-\u9fff\u3041-\u3096\u30a1-\u30fa]/.test(s) && /[｡◕‿・▽´｀￣﹏◠◡≧≦ω＾￢¬^•˙˘๑٩۶ฅヽノ]/.test(s)) { kaomoji.push(s); return; }
text.push(s);
});
pushDefault();
const sticker = cid ? (window.getMediaCardsFor ? window.getMediaCardsFor(cid, 'sticker') : []) : ((window.getMediaCards && window.getMediaCards('sticker')) || []);
const image = cid ? (window.getMediaCardsFor ? window.getMediaCardsFor(cid, 'image') : []) : ((window.getMediaCards && window.getMediaCards('image')) || []);
const tcfg = mailCfgFor(cid);
if (!tcfg.kaomojiEn) { kaomoji.length = 0; defKaomoji.length = 0; }
if (!tcfg.emojiEn) { emoji.length = 0; defEmoji.length = 0; }
if (!tcfg.stickerEn) { sticker.length = 0; image.length = 0; }
return {
text: text,
kaomoji: kaomoji,
emoji: emoji,
defText: defText,
defKaomoji: defKaomoji,
defEmoji: defEmoji,
sticker: sticker,
image: image
};
}
function pickDefaultMailCard(pool, cid) {
try {
const st = (cid && window.storeFor) ? window.storeFor(cid) : null;
const a = (window.defaultCardApiFor && st) ? window.defaultCardApiFor(st) : null;
const dcfg = a ? a.cfg() : ((window.defaultCardCfg && window.defaultCardCfg()) || {});
if (dcfg.enabled === false) return '';
const overall = (dcfg.overallFor ? dcfg.overallFor('mail') : ((dcfg.overall === undefined || dcfg.overall === null) ? 30 : dcfg.overall));
if (Math.random() * 100 >= overall) return '';
const keys = ['main', 'kaomoji', 'emoji'];
const pools = { main: pool.defText, kaomoji: pool.defKaomoji, emoji: pool.defEmoji };
const catOn = a ? a.cat : (window.defaultCardCat || (() => true));
const mcfg = mailCfgFor(cid);
const weights = keys.map(k => {
if (k === 'kaomoji' && !mcfg.kaomojiEn) return 0;
if (k === 'emoji' && !mcfg.emojiEn) return 0;
return catOn(k) ? Math.max(0, (dcfg.probs && dcfg.probs[k]) || 0) : 0;
});
const total = weights.reduce((a, b) => a + b, 0);
if (total <= 0) return '';
let roll = Math.random() * total;
for (let i = 0; i < keys.length; i++) {
roll -= weights[i];
if (roll < 0) {
const p = pools[keys[i]] || [];
if (p.length) return p[Math.floor(Math.random() * p.length)];
return '';
}
}
} catch (e) {}
return '';
}
window.mailPoolFor = function (cid) {
try {
const p = mailCardPool(cid);
return {
textN: p.text.length, defTextN: p.defText.length, defKaoN: p.defKaomoji.length, defEmojiN: p.defEmoji.length,
kaoN: p.kaomoji.length, emojiN: p.emoji.length,
stickerN: (p.sticker || []).length, imageN: (p.image || []).length
};
} catch (e) { return null; }
};
function taLetterContent(cfg, cid) {
const pool = mailCardPool(cid);
const hasCustom = pool.text.some(s => typeof s === 'string' && /[A-Za-z0-9\u4e00-\u9fff\u3041-\u3096\u30a1-\u30fa]/.test(s));
const words = hasCustom ? pool.text : (pool.defText.length ? pool.defText : TA_LETTERS);
const maxN = Math.max(1, words.length);
const wantMin = Math.min(Math.max(1, cfg.minCards || 1), maxN);
const wantMax = Math.min(Math.max(wantMin, cfg.maxCards || wantMin), maxN);
const n = wantMin + Math.floor(Math.random() * (wantMax - wantMin + 1));
const parts = [];
for (let i = 0; i < n; i++) {
if (hasCustom) {
const d = pickDefaultMailCard(pool, cid);
if (d) { parts.push(d); continue; }
}
parts.push(words[Math.floor(Math.random() * words.length)]);
}
try {
if (window.dictUse && window.dictUse('mail') && window.dictQuoteOne
&& Math.random() * 100 < (window.dictOverall ? window.dictOverall('mail') : 30)) {
const dq = window.dictQuoteOne();
if (dq) parts.push(dq);
}
} catch (eDQ) {}
const rcf = window.replyCfgFor ? window.replyCfgFor(cid) : null;
let t = (window.pyJoinCards && rcf) ? window.pyJoinCards(parts, rcf, rcf['ml-punct-en'] === 1) : parts.join(' ');
const kp = pool.kaomoji.length ? pool.kaomoji : pool.defKaomoji;
const ep = pool.emoji.length ? pool.emoji : pool.defEmoji;
if (cfg.kaomojiEn && kp.length && Math.random() * 100 < 30) t += ' ' + kp[Math.floor(Math.random() * kp.length)];
if (cfg.emojiEn && ep.length && Math.random() * 100 < 15) t += ' ' + ep[Math.floor(Math.random() * ep.length)];
const st = pool.sticker.concat(pool.image).filter(s => typeof s === 'string' && s.indexOf('http') !== 0 && mailIsImgRef(s));
if (cfg.stickerEn && st.length && Math.random() * 100 < 20) {
const orig = st[Math.floor(Math.random() * st.length)];
const small = (window._shrunkStickerCache && window._shrunkStickerCache[orig]) || orig;
t += ' ' + small;
}
return mailCanonPayload(t);
}
function letterLast(cid) { const v = parseInt(csFor(cid).get('mail-letter-last'), 10); return isNaN(v) ? 0 : v; }
function letterNext(cid) { const v = parseFloat(csFor(cid).get('mail-letter-next')); return isNaN(v) ? 0 : v; }
function letterDayKey() {
const d = new Date();
return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}
function letterDayCount(cid) {
try {
const r = JSON.parse(csFor(cid).get('mail-letter-day') || 'null');
return r && r.d === letterDayKey() ? Number(r.n) || 0 : 0;
} catch (e) { return 0; }
}
function letterDayAdd(cid) {
const n = letterDayCount(cid) + 1;
try { csFor(cid).set('mail-letter-day', JSON.stringify({ d: letterDayKey(), n: n })); } catch (e) {}
return n;
}
function maybeIncomingLetterFor(cid) {
try {
if (cid === (window.__activeCid || 'default') && !mailDbReady) return;
const cs = csFor(cid);
const now = Date.now();
const cfg = mailCfgFor(cid);
if (mailBlindRead(cid)) return; // #1442a 来信让路
if (!cfg.writeEn) return;
let last = letterLast(cid), next = letterNext(cid);
if (last > now || last < 0 || isNaN(last)) { last = 0; next = 0; }
if ((now - last) / 60000 < next) return;
const dailyMax = cfg.dailyMax > 0 ? cfg.dailyMax : 3;
if (letterDayCount(cid) >= dailyMax) {
cs.set('mail-letter-last', String(now));
cs.set('mail-letter-next', String(30));
return;
}
if (Math.random() * 100 >= cfg.writeProb) return;
const name = partnerNameFor(cid);
const content = taLetterContent(cfg, cid);
const letter = { id: 'l_' + Date.now() + '_' + cid, type: 'received', tt: TITLES[Math.floor(Math.random() * TITLES.length)], content: content, tm: Date.now() };
const list = load(cid);
list.unshift(letter);
save(list, cid);
cs.set('mail-letter-last', String(now));
cs.set('mail-letter-next', String(cfg.writeMin + Math.random() * Math.max(1, cfg.writeMax - cfg.writeMin)));
letterDayAdd(cid);
notifyMailToChat(cid, '<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>' + name + ' 给你寄来了一封信', { mailNotice: true });
if (cid === (window.__activeCid || 'default')) {
updateBadge();
render();
if (window.showDeskPopup && !mailPageVisible()) {
window.showDeskPopup({ name: '信箱', notifyKind: 'mail', text: mailPlainDesc('给你寄来了一封信：' + String(content || '')), onClick: openMailPage, isHidden: document.visibilityState === 'hidden' });
}
}
} catch (e) {}
}
function maybeIncomingLetter() {
const list = (window.getContacts && window.getContacts()) || [{ id: 'default' }];
list.forEach(c => maybeIncomingLetterFor(c.id));
}
function fishWeekReportFor(cid) {
if (cid === (window.__activeCid || 'default') && !mailDbReady) return;
if (mailBlindRead(cid)) return; // #1442c 小结让路
if (!mailCfgFor(cid).fishWeekEn) return;
const cs = csFor(cid);
const now = window.__fishWeekNowOverride ? window.__fishWeekNowOverride() : new Date(); // 测试钩子：生产为 null
const day = now.getDay(); // 0=日
const cur = new Date(now.getFullYear(), now.getMonth(), now.getDate());
let sun; // 小结所属周的周日（周一~周日算一周）
if (day === 0 && now.getHours() >= 18) {
sun = cur;
} else {
const back = ((day + 6) % 7) + 1; // 距上一个周日 1~7 天（周一=2 … 周六=7）
if (back < 2 || back > 4) return; // 只补最近一周：周一~周三内补发
sun = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() - back);
}
const markKey = 'fish-week-report:' + (sun.getMonth() + 1) + '-' + sun.getDate();
if (cs.get(markKey)) return;
cs.set(markKey, '1');
const start = new Date(sun.getFullYear(), sun.getMonth(), sun.getDate() - 6);
const startTs = start.getTime();
const endTs = new Date(sun.getFullYear(), sun.getMonth(), sun.getDate() + 1).getTime();
const parseDay = (s) => {
const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s || ''));
if (!m) return NaN;
return Date.parse(m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) + 'T00:00:00');
};
let fm = 0, ft = 0, wm = 0, wt = 0;
const wdSum = [0, 0, 0, 0, 0, 0, 0]; // 周一..周日 各日双方摸鱼合计
try {
JSON.parse(cs.get('fish-day-add') || '[]').forEach(x => {
const ts = parseDay(x && x.date);
if (isNaN(ts) || ts < startTs || ts >= endTs) return;
const m2 = x.mine || 0, t2 = x.ta || 0;
fm += m2; ft += t2;
wdSum[(new Date(ts).getDay() + 6) % 7] += m2 + t2;
});
} catch (e) {}
try {
JSON.parse(cs.get('work-day-add') || '[]').forEach(x => {
const ts = parseDay(x && x.date);
if (isNaN(ts) || ts < startTs || ts >= endTs) return;
wm += x.mine || 0; wt += x.ta || 0;
});
} catch (e) {}
const name = partnerNameFor(cid);
let bestIdx = 0;
for (let i = 1; i < 7; i++) if (wdSum[i] > wdSum[bestIdx]) bestIdx = i;
const wdNames = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
const totalFish = fm + ft;
const lines = [
'本周（' + (start.getMonth() + 1) + '月' + start.getDate() + '日 - ' + (sun.getMonth() + 1) + '月' + sun.getDate() + '日）小结',
'',
'你和我一共摸鱼 ' + totalFish + ' 点（你 +' + fm + ' · 我 +' + ft + '）。',
totalFish > 0 ? '最会摸的一天是' + wdNames[bestIdx] + '，加了 ' + wdSum[bestIdx] + ' 点。' : '这一周还没怎么摸鱼呀，都在认真打工吗？',
'工作值也一起攒了 ' + (wm + wt) + ' 点（你 +' + wm + ' · 我 +' + wt + '）。',
'',
'下周也偷偷一起加油呀。'
];
const letter = { id: 'l_' + Date.now() + '_' + cid + '_wk', type: 'received', tt: '本周摸鱼小结', content: lines.join('\n'), tm: Date.now() };
const list = load(cid);
list.unshift(letter);
save(list, cid);
notifyMailToChat(cid, '<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>' + name + ' 寄来一份本周摸鱼小结', { mailNotice: true });
if (cid === (window.__activeCid || 'default')) {
updateBadge();
render();
if (window.showDeskPopup && !mailPageVisible()) {
window.showDeskPopup({ name: '信箱', notifyKind: 'mail', text: '寄来了一份本周摸鱼小结', onClick: openMailPage, isHidden: document.visibilityState === 'hidden' });
}
}
}
function fishWeekTick() {
const list = (window.getContacts && window.getContacts()) || [{ id: 'default' }];
list.forEach(c => { try { fishWeekReportFor(c.id); } catch (e) {} });
}
window.fishWeekTick = fishWeekTick; // v3.13.x：暴露给专项验证脚本（生产内部定时器同样调它）
checkPendingReply(); // 启动立即补查（当前桌面未就绪由内部守卫跳过，就绪后回调再补）
setTimeout(() => {
setInterval(() => {
if (document.visibilityState === 'hidden' && !window.bgNotifyCheck) return;
maybeIncomingLetter(); checkPendingReply(); fishWeekTick();
}, 60000);
maybeIncomingLetter();
fishWeekTick();
}, (20 + Math.random() * 40) * 1000);
let lastEagerCheck = 0;
function eagerCheck() {
const now = Date.now();
if (now - lastEagerCheck < 5000) return;
lastEagerCheck = now;
maybeIncomingLetter();
checkPendingReply();
fishWeekTick();
}
document.addEventListener('visibilitychange', function () {
if (document.visibilityState === 'visible') eagerCheck();
});
window.addEventListener('pageshow', function (e) { if (e.persisted) eagerCheck(); });
window.addEventListener('focus', eagerCheck);
function readMailVal(el) {
if (!el) return '';
let v;
try { v = el.value; } catch (e) {}
if (v !== undefined && v !== null && String(v).trim()) return String(v);
try {
const box = el.__ceBox || (el.parentNode && el.parentNode.querySelector('.ce-box[data-for="' + (el.id || '') + '"]'));
if (box) return (box.innerText !== undefined ? box.innerText : box.textContent) || '';
} catch (e) {}
return v === undefined || v === null ? '' : String(v);
}
const mailApp = document.querySelector('.app[data-app="mail"]');
const mailPage = document.getElementById('page-mail');
if (mailApp && mailPage) {
mailApp.addEventListener('click', () => {
const editing = Array.from(document.querySelectorAll('.app-grid')).some(g => g.classList.contains('editing'));
if (editing) return;
openMailPage();
});
}
const mailBack = document.getElementById('mail-back');
if (mailBack) mailBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const phone = document.getElementById('page-phone');
if (phone) phone.hidden = false;
});
const openWriteBtn = document.getElementById('mail-open-write');
if (openWriteBtn) {
openWriteBtn.addEventListener('click', () => {
const toEl = document.getElementById('mail-write-to');
if (toEl) toEl.textContent = partnerName();
showPage('page-mail-write');
});
}
const mailWriteBack = document.getElementById('mail-write-back');
if (mailWriteBack) mailWriteBack.addEventListener('click', () => { if (window.closeEmojiPanel) window.closeEmojiPanel(); showPage('page-mail'); render(); });
const mailSend = document.getElementById('mail-send');
if (mailSend) mailSend.addEventListener('click', sendLetter);
const mailReplyBack = document.getElementById('mail-reply-back');
if (mailReplyBack) mailReplyBack.addEventListener('click', () => { if (window.closeEmojiPanel) window.closeEmojiPanel(); viewLetter = null; showPage('page-mail'); render(); });
const mailReplySend = document.getElementById('mail-reply-send');
if (mailReplySend) mailReplySend.addEventListener('click', submitReply);
function selectMailTab(name) {
mtab = name;
document.querySelectorAll('#page-mail .fav-tab').forEach(x => x.classList.toggle('sel', x.dataset.mtab === name));
document.querySelectorAll('#page-mail .cal-card').forEach(c => { c.hidden = c.dataset.mpanel !== name; });
}
document.querySelectorAll('#page-mail .fav-tab').forEach(tab => {
tab.addEventListener('click', () => selectMailTab(tab.dataset.mtab));
});
function mailInsertInto(textarea, s) {
if (!textarea) return;
if (textarea.__ceBox) {
try {
const box = textarea.__ceBox;
box.focus();
const sel = window.getSelection();
let node = box;
let offset = 0;
if (sel && sel.rangeCount && box.contains(sel.anchorNode)) {
offset = sel.anchorOffset;
node = sel.anchorNode;
}
const range = document.createRange();
range.setStart(node, offset);
range.collapse(true);
const img = document.createElement('img');
img.src = String(s).replace(/^(?:sticker|image):/, '');
img.style.cssText = 'max-width:120px;max-height:120px;border-radius:8px;vertical-align:middle;margin:2px;display:inline-block;';
img.contentEditable = 'false';
const span = document.createElement('span');
span.className = 'mail-media-mark';
span.style.display = 'none';
span.textContent = s;
span.contentEditable = 'false';
const frag = document.createDocumentFragment();
frag.appendChild(img);
frag.appendChild(span);
frag.appendChild(document.createTextNode(' '));
range.insertNode(frag);
range.setStartAfter(span);
range.collapse(true);
sel.removeAllRanges();
sel.addRange(range);
try { textarea.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
return;
} catch (e) {
}
}
try {
let start = textarea.selectionStart;
if (typeof start !== 'number' || isNaN(start)) start = textarea.value.length;
const end = start;
textarea.value = textarea.value.slice(0, start) + s + textarea.value.slice(end);
textarea.focus();
const pos = start + s.length;
textarea.setSelectionRange(pos, pos);
} catch (e) {
textarea.value += s;
}
}
function mailUploadImage(textarea) {
window.mochiFilePick({
id: 'mochi-mail-img-pick', accept: 'image/*', multiple: true,
onFiles: (files) => {
if (!files.length) { toast('没有取到图片，请再选一次'); return; }
if (!window.mochiImgIngest) { toast('图片处理组件没加载上（缓存过旧或离线），请重新打开页面再试'); return; }
let mailImgMiss = 0;
let mailImgChain = Promise.resolve();
files.forEach(f => {
mailImgChain = mailImgChain.then(() => window.mochiImgIngest(f, { maxSide: 720, mime: 'image/png', tag: 'mail-img' }).then((r) => {
if (!r || r.st !== 'ok' || !r.data) { mailImgMiss++; return; }
mailInsertInto(textarea, 'image:' + r.data);
}));
});
mailImgChain.then(() => { if (mailImgMiss) toast('有 ' + mailImgMiss + ' 张图片没能插入，请换一张小图或用系统相机重拍'); });
}
});
}
function bindMailToolbar(scope, textareaId) {
const root = document.querySelector(scope);
const textarea = document.getElementById(textareaId);
if (!root || !textarea) return;
const stickerBtn = root.querySelector('.mail-tb-sticker');
if (stickerBtn) stickerBtn.addEventListener('click', (e) => {
e.stopPropagation();
if (window.openEmojiPanelForInsert) window.openEmojiPanelForInsert((src, kind) => {
if (kind === 'text') { mailInsertInto(textarea, src); return; }
try { if (window.shrinkMediaUrl) { window.shrinkMediaUrl(src, (small) => { mailInsertInto(textarea, 'sticker:' + (mailCanonPayload(small) || mailCanonPayload(src))); }); return; } } catch (e) {}
mailInsertInto(textarea, 'sticker:' + mailCanonPayload(src));
}, { allowUrl: true });
});
const upImg = root.querySelector('.mail-tb-image');
if (upImg) upImg.addEventListener('click', () => mailUploadImage(textarea));
}
bindMailToolbar('#page-mail-write', 'mail-input');
bindMailToolbar('#page-mail-reply', 'mail-reply-input');
function mailExportData() {
const list = load();
const json = JSON.stringify({ version: '1.0', app: 'mochi-mail', exportTime: new Date().toISOString(), letters: list }, null, 2);
if (window.mochiExportFile) { window.mochiExportFile(json, '信箱数据_' + new Date().toISOString().slice(0, 10) + '.json', '信箱数据'); return; }
try {
const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
const a = document.createElement('a');
a.href = URL.createObjectURL(blob);
a.download = '信箱数据_' + new Date().toISOString().slice(0, 10) + '.json';
document.body.appendChild(a);
a.click();
setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
toast('已导出 ' + list.length + ' 封信');
} catch (e) { toast('导出失败'); }
}
function mailReadFileText(file) {
return new Promise((resolve) => {
if (typeof file.text === 'function') {
file.text().then(resolve).catch(() => readViaReader());
} else readViaReader();
function readViaReader() {
const r = new FileReader();
r.onload = () => resolve(String(r.result || ''));
r.onerror = () => resolve('');
r.readAsText(file, 'utf-8');
}
});
}
function mailImportFile(file) {
mailReadFileText(file).then((text) => {
let arr = null;
try {
const data = JSON.parse(text || 'null');
if (Array.isArray(data)) arr = data;
else if (data && Array.isArray(data.letters)) arr = data.letters;
} catch (e) {}
if (!arr || !arr.length) { toast('无效的信箱数据文件'); return; }
const valid = arr.filter(x => x && typeof x === 'object' && x.id);
if (!valid.length) { toast('文件中没有有效的信件数据'); return; }
const cur = load();
const map = {};
cur.forEach(l => { if (l && l.id) map[l.id] = l; });
valid.forEach(l => { map[l.id] = l; });
const merged = Object.keys(map).map(k => map[k]);
if (window.openModal) {
window.openModal('导入 ' + valid.length + ' 封信？', '', () => {
save(merged);
viewLetter = null;
render();
updateBadge();
toast('已导入 ' + valid.length + ' 封信（共 ' + merged.length + ' 封）');
}, { noInput: true, staticText: '将合并进现有信箱（当前 ' + cur.length + ' 封）：\n· 导入 ' + valid.length + ' 封，其中 ' + (valid.length - (merged.length - cur.length)) + ' 封覆盖同 id 旧信\n· 同 id 以导入内容为准，其余保留\n导入后共 ' + merged.length + ' 封。' });
}
});
}
function mailClearAll() {
if (mailWriteBlockedNow('信箱')) return; // #1469h 清空按住并提示（残缺读数当「答案」清空＝既删不准也盖掉库里那本）
const n = load().length;
if (window.openModal) {
window.openModal('清空所有信件？', '', () => {
save([]);
replyPendingSave([]); // 同时清掉未到期的 TA 回信计划
viewLetter = null;
render();
updateBadge();
toast('信箱已清空');
}, { noInput: true, staticText: '将删除全部 ' + n + ' 封信（收信/寄信/回信），且无法恢复。' });
}
}
function deleteLetter(l) {
if (!l || !l.id) return;
if (mailWriteBlockedNow('这封信')) return; // #1469g 删除按住并提示
if (window.openModal) {
window.openModal('删除这封信？', '', () => {
const list = load();
save(list.filter(x => x.id !== l.id));
const pending = replyPendingLoad().filter(p => !p || p.id !== l.id);
replyPendingSave(pending);
viewLetter = null;
render();
updateBadge();
const mask = document.getElementById('tc-mask');
if (mask) mask.hidden = true;
toast('信件已删除');
}, { noInput: true, staticText: '删除后将无法恢复。' });
}
}
const mailExportBtn = document.getElementById('mail-export');
if (mailExportBtn) mailExportBtn.addEventListener('click', mailExportData);
const mailImportBtn = document.getElementById('mail-import');
if (mailImportBtn) {
mailImportBtn.addEventListener('click', () => {
window.mochiFilePick({
id: 'mochi-mail-import-pick', accept: window.mochiDataPickAccept, // #1413：与整机导入同一份并集（窄串会让转存后改了类型的备份灰显）
onFiles: (files) => {
const f = files && files[0];
if (!f) { toast('没有取到文件，请再选一次'); return; }
mailImportFile(f);
}
});
});
}
const mailClearBtn = document.getElementById('mail-clear');
if (mailClearBtn) mailClearBtn.addEventListener('click', mailClearAll);
const mailRescueBtn = document.getElementById('mail-rescue-data');
if (mailRescueBtn) mailRescueBtn.addEventListener('click', mailRescueClick);
render();
updateBadge();
function mailMergeFromIdb(v, cid) {
if (mailClearedThisSession && !cid) return; // #1469o 只挡「本场亲手清空」那一型；写过非空整包照旧并库（#1417 的战果不许反过来弄没）
try {
const pending = mailPending || [];
mailPending = null;
let base = [];
if (v && typeof v === 'string' && v.length > 2) {
const idbArr = JSON.parse(v);
if (Array.isArray(idbArr)) base = idbArr;
}
let cur = [];
try { cur = JSON.parse(csFor(cid).get(KEY) || '[]'); } catch (e) { cur = []; }
if (!cur.length) { try { cur = loadSnap(cid); } catch (e) {} }
const merged = mergeLists(mergeLists(base, cur), mergeLists(pending, mailHoldLoad(cid) || []));
if (merged.length) { csFor(cid).set(KEY, JSON.stringify(merged)); try { mailHoldReconcile(cid, merged); } catch (e0) {} /* #1469h 库里那份合回来之后对账 */ writeSnap(merged, cid); }
} catch (e) { /* 解析失败：仍置就绪，避免下次启动重复合并 */ }
}
try { mailPending = mailHoldLoad(); } catch (e0) {} // #1469d 开机先把上一场没落地的暂存灌回内存
document.addEventListener('mochi-restore-done', function () {
try {
if (mailLocalAuthored) return; // #1469p 本场已经权威落盘＝回填完成这一发不再回灌旁路账（清空之后不许复活）
if (mailPending && mailPending.length) return;
const h = mailHoldLoad();
if (!h) return;
mailPending = h;
render();
updateBadge();
} catch (e1) {}
});
if (window.mochiOnDataReady) window.mochiOnDataReady(function () {
try {
if (mailLocalAuthored) return; // #1469p 同上一条：本场已权威落盘就不再回灌
if (mailPending && mailPending.length) return;
const h = mailHoldLoad();
if (!h) return;
mailPending = h;
render();
updateBadge();
} catch (e2) {}
});
try {
mailAuthAsk(undefined, null, function () {
checkPendingReply(); // v3.9.x：权威就绪立即补查到期回信（启动即到的回信不再等 20~60s）
render();
updateBadge();
});
} catch (e) { mailAuthOk = true; mailDbReady = true; }
setTimeout(function () {
if (mailWriteOpen()) return;
mailFuseFlush(function () {
try {
const all = load();
if (all.length) { store.set(KEY, JSON.stringify(all)); try { mailHoldReconcile(undefined, all); } catch (e0) {} } // #1469f 保险丝放行＝这一包已落盘，暂存销账
} catch (e) {}
mailAuthOk = true;
mailDbReady = true;
checkPendingReply(); // v3.9.x：保险丝就绪同样补查（权威加载挂起场景）
render();
updateBadge();
});
}, 15000);
document.addEventListener('contact-switched', function () {
try {
const switchedCid = window.__activeCid || 'default';
mailDbReady = false;
mailAuthOk = false;
mailAuthTries = 0; // #1309b：新桌面另给一份重试预算（与 mailPending 一样按桌面重置）
mailBlindCleared = false; // #1469r 这一问的结论属于刚才那个桌面，换桌面重问
mailPending = mailHoldLoad(switchedCid); // #1469e 换桌面＝换那本暂存账（账按联系人分键，不会串桌面）
mailLibMerged = false; // #1417：合过的账按桌面重置——新桌面这一格是不是旧账要重新问一次
let fuseFired = false;
const fuse = setTimeout(function () {
if (fuseFired || mailWriteOpen()) return;
if ((window.__activeCid || 'default') !== switchedCid) return; // 已切走：本保险丝作废
mailFuseFlush(function () {
fuseFired = true;
try {
const all = load(switchedCid);
if (all.length) { csFor(switchedCid).set(KEY, JSON.stringify(all)); try { mailHoldReconcile(switchedCid, all); } catch (e0) {} } // #1469f 保险丝放行那一发同样销账
} catch (e) {}
mailAuthOk = true;
mailDbReady = true;
checkPendingReply(); // v3.9.x：切桌面权威就绪补查（新桌面到期的回信立即落地）
render();
updateBadge();
});
}, 15000);
mailAuthAsk(switchedCid, function () {
return !fuseFired && (window.__activeCid || 'default') === switchedCid;
}, function () {
clearTimeout(fuse);
checkPendingReply(); // v3.9.x：切桌面权威就绪补查
render();
updateBadge();
});
} catch (e) { mailAuthOk = true; mailDbReady = true; }
});
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("mail.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("mail.js"); try { console.error("[JS] mail.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[mail.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/feed.js ===== */
(function () { try {
(function () {
const uid = 'xy-home-v2';
const store = window.xyStore(uid);
(function feedRootRescue() {
const KEYS = ['feed-notices', 'feed-app-unread'];
const DESK_KEYS = ['feed-cover-bg', 'feed-ta-cover', 'feed-ta-name', 'feed-ta-avatar', 'feed-user-name', 'feed-user-avatar'];
function run() {
try {
const root = window.xyStore('xy-home-v2');
const def = window.xyStore('xy-home-v2:default');
KEYS.forEach(function (k) {
let rv = null;
try { rv = root.get(k); } catch (e) {}
if (rv !== null && rv !== undefined && rv !== '') { try { def.remove(k); } catch (e) {} return; }
let dv = null;
try { dv = def.get(k); } catch (e) {}
if (dv !== null && dv !== undefined && dv !== '') {
try { root.set(k, dv); } catch (e) {}
try { def.remove(k); } catch (e) {}
}
});
DESK_KEYS.forEach(function (k) {
let dv = null;
try { dv = def.get(k); } catch (e) {}
if (dv !== null && dv !== undefined && dv !== '') return; // per-cid 现行值：绝不动更不删（#232 根因）
let rv = null;
try { rv = root.get(k); } catch (e) {}
if (rv === null || rv === undefined || rv === '') return;
try {
window.idbHasKey('xy-home-v2:default:' + k).then(function (has) {
if (has === false) { try { def.set(k, rv); } catch (e) {} }
}).catch(function () {});
} catch (e) {}
});
(function deskSchedRescue() {
const today = feedToday();
['feed-last', 'feed-next', 'feed-day-count'].forEach(function (k) {
let rv = null, dv = null;
try { rv = root.get(k); } catch (e) {}
if (rv === null || rv === undefined || rv === '') return;
try { dv = def.get(k); } catch (e) {}
if (dv === null || dv === undefined || dv === '') {
try { def.set(k, rv); } catch (e) {}
} else if (k === 'feed-day-count') {
try {
const ro = JSON.parse(rv), dfo = JSON.parse(dv);
const rn = ro && ro.t === today ? (ro.n || 0) : -1;
const dn = dfo && dfo.t === today ? (dfo.n || 0) : -1;
if (rn > dn) def.set(k, rv);
} catch (e) {}
} else if (k === 'feed-last') {
try { if (parseFloat(rv) > parseFloat(dv)) def.set(k, rv); } catch (e) {}
}
try { root.remove(k); } catch (e) {}
});
})();
setTimeout(function () { try { feedStickerDebtCheck(); } catch (eQ) {} }, 1200);
try { renderNoticeBadge(); } catch (e) {}
} catch (e) {}
}
if (window.__mochiDataReady) { run(); return; }
try {
document.addEventListener('mochi-restore-done', function h() {
document.removeEventListener('mochi-restore-done', h);
run();
});
} catch (e) {}
})();
const KEY = 'feed-posts';
const SNAP_KEY = 'feed-posts-snap';
const LS_BIG_LIMIT = 200 * 1024;
function maxPostTs(arr) { return (Array.isArray(arr) ? arr : []).reduce((m, p) => (p && p.ts > m ? p.ts : m), 0); }
function loadSnap() {
try {
const v = localStorage.getItem('xy-home-v2:default:' + SNAP_KEY);
if (v) { const a = JSON.parse(v); if (Array.isArray(a)) return a; }
} catch (e) {}
return [];
}
const SNAP_MEDIA_RE = /data:image\/[a-zA-Z0-9.+-]+(?:;[a-zA-Z0-9.+-]*(?:=[^;,]*)?)*,[^\s"'<>]+/g;
function stripMediaBody(s) { return String(s == null ? '' : s).replace(SNAP_MEDIA_RE, '[图片]'); }
function isSnapPayload(u) { return typeof u === 'string' && u.indexOf('data:') === 0; }
function stripPostImg(p) {
if (!p || typeof p !== 'object') return p;
const c = Object.assign({}, p);
if (Array.isArray(c.imgs)) c.imgs = c.imgs.filter(u => !isSnapPayload(u));
if (Array.isArray(c.stickers)) {
c.stickers = c.stickers.reduce(function (acc, s) {
if (!s || typeof s !== 'object') { acc.push(s); return acc; }
if (!isSnapPayload(s.src)) { acc.push(s); return acc; }
const s2 = Object.assign({}, s);
s2.src = '';
if (s2.emoji) acc.push(s2);
return acc;
}, []);
}
c.authorAv = '';
c.taAv = '';
if (typeof c.content === 'string') {
c.content = stripMediaBody(c.content);
if (c.content.length > 8192) c.content = c.content.slice(0, 8192) + '…';
}
if (Array.isArray(c.comments)) {
c.comments = c.comments.map(co => {
if (!co || typeof co !== 'object') return co;
const cc = Object.assign({}, co);
if (typeof cc.content === 'string') {
cc.content = stripMediaBody(cc.content);
if (cc.content.length > 8192) cc.content = cc.content.slice(0, 8192) + '…';
}
if (Array.isArray(cc.replies)) {
cc.replies = cc.replies.map(r => {
if (!r || typeof r !== 'object') return r;
const rr = Object.assign({}, r);
if (typeof rr.content === 'string') {
rr.content = stripMediaBody(rr.content);
if (rr.content.length > 8192) rr.content = rr.content.slice(0, 8192) + '…';
}
return rr;
});
}
return cc;
});
}
return c;
}
function partnerName() { return window.activeStore().get('lbl-partner') || 'TA'; }
function partnerAv() { return window.activeStore().get('avatar-partner') || ''; }
function myName() { return window.activeStore().get('lbl-user') || '我'; }
function myAv() { return window.activeStore().get('avatar-user') || ''; }
function taAvFor(owner) {
try {
const o = owner || 'default';
const s = window.storeFor(o);
let v = s.get('feed-ta-avatar') || s.get('avatar-partner') || s.get('cs-avatar-partner') || '';
if (!v && o === 'default') v = store.get('feed-ta-avatar') || store.get('avatar-partner') || store.get('cs-avatar-partner') || '';
if (v && typeof v === 'string' && v.length > 500 * 1024) return '';
return v || '';
} catch (e) { return ''; }
}
function taFeedNameFor(owner) {
try {
const o = owner || 'default';
const s = window.storeFor(o);
let v = s.get('feed-ta-name') || s.get('lbl-partner') || '';
if (!v && o === 'default') v = store.get('feed-ta-name') || store.get('lbl-partner') || '';
if (v) return v;
if (window.getContacts) {
const c = window.getContacts().find(x => x.id === o);
if (c && c.name) return c.name;
}
return 'TA';
} catch (e) { return 'TA'; }
}
function activeMe() {
const s = window.activeStore();
return { role: 'me', owner: window.__activeCid || 'default', authorName: s.get('feed-user-name') || s.get('lbl-user') || '我', authorAv: s.get('feed-user-avatar') || s.get('avatar-user') || '' };
}
function taAuthorOf(p) {
return { role: 'ta', owner: p.owner || 'default', authorName: p.taName || taFeedNameFor(p.owner || 'default'), authorAv: p.taAv || taAvFor(p.owner || 'default') };
}
function taAuthorOfCid(cid) {
const o = cid || 'default';
return { role: 'ta', owner: o, authorName: taFeedNameFor(o), authorAv: taAvFor(o) };
}
function stampAuthor(obj, a) { obj.role = a.role; obj.owner = a.owner; obj.authorName = a.authorName; obj.authorAv = ''; return obj; }
function feedUserAvFor(owner) {
try {
const o = owner || 'default';
const st = window.storeFor(o);
let v = st.get('feed-user-avatar') || st.get('avatar-user') || '';
if (v && typeof v === 'string' && v.length > 500 * 1024) return '';
return v || '';
} catch (e) { return ''; }
}
function feedUserNameFor(owner) {
try {
const o = owner || 'default';
const st = window.storeFor(o);
return st.get('feed-user-name') || st.get('lbl-user') || '我';
} catch (e) { return '我'; }
}
function feedUserName() { return window.activeStore().get('feed-user-name') || store.get('feed-user-name') || myName(); }
function feedUserAv() {
const s = window.activeStore();
let v = s.get('feed-user-avatar') || store.get('feed-user-avatar') || myAv();
if (v && typeof v === 'string' && v.length > 500 * 1024) return '';
return v || '';
}
function sweepFeedNameSnapshots(role, cid, prevName, newName) {
try {
const list = load();
let dirty = false;
const mine = (x) => !!x && (x.role || x.by) === role
&& ((x.owner || 'default') === cid || (role === 'me' && x.owner === 'me'));
const fixTree = (arr) => {
(arr || []).forEach(x => {
if (!x) return;
if (mine(x) && x.authorName && x.authorName !== newName) { x.authorName = newName; dirty = true; }
if (Array.isArray(x.replies)) fixTree(x.replies);
});
};
list.forEach(p => {
if (!p) return;
if (role === 'ta' && (p.owner || 'default') === cid && p.taName === prevName && prevName !== newName) { p.taName = newName; dirty = true; }
fixTree(p.comments);
fixTree(p.stickers);
if (Array.isArray(p.likes) && prevName && prevName !== newName) {
for (let i = 0; i < p.likes.length; i++) {
if (p.likes[i] === prevName) { p.likes[i] = newName; dirty = true; }
}
}
if (mine(p) && p.authorName && p.authorName !== newName) { p.authorName = newName; dirty = true; }
});
if (dirty) save(list);
return dirty;
} catch (e) { return false; }
}
function rerenderFeedAfterRename() {
try { const fa = document.getElementById('page-feed-all'); if (fa && !fa.hidden) { renderFeedAll(); } else render(); } catch (e) {}
try { const ff = document.getElementById('page-feed-friends'); if (ff && !ff.hidden) renderFeedFriends(); } catch (e) {}
}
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
function normPost(p) {
if (p.by && !p.role) { p.role = p.by; if (!p.owner) p.owner = 'default'; }
const dedupArrBy = (arr, keyFn) => {
if (!Array.isArray(arr)) return arr;
const seen = {}, out = [];
for (let i = 0; i < arr.length; i++) {
const o = arr[i];
if (!o || typeof o !== 'object') { out.push(o); continue; }
const k = keyFn(o);
if (k != null && seen[k]) continue;
if (k != null) seen[k] = 1;
out.push(o);
}
return out;
};
if (Array.isArray(p.comments)) {
p.comments = dedupArrBy(p.comments, c => (c && c.ts ? c.ts : 0) + '|' + (c.role || c.by || '') + '|' + (c.authorName || '') + '|' + (c.content || ''));
for (let i = 0; i < p.comments.length; i++) {
const c = p.comments[i];
if (c && Array.isArray(c.replies)) {
c.replies = dedupArrBy(c.replies, r => (r && r.ts ? r.ts : 0) + '|' + (r.role || r.by || '') + '|' + (r.authorName || '') + '|' + (r.content || ''));
}
}
}
return p;
}
let feedDbReady = false;
let feedPending = null;
let feedMem = null;
let feedAuthSeen = false;
let feedAuthWritable = null;   // null=未探测；true=确认可写（权威键确实不存在）；false=权威仍在
let feedAuthRetried = 0;       // 守卫拒写后的权威重读次数上限 2（间隔 10s，防病理存储下无限循环）
let feedSyncCold = false;      // 本轮同步层交不出权威主键（见过权威之后读空＝内存副本被释放）
let feedColdAsking = false;    // 残缺期已发起的权威重读合流标记（同场只问一次）
function feedAskIdb() {
if (feedColdAsking || !window.idbGet) return;
feedColdAsking = true;
const settleCold = () => {
feedColdAsking = false;
if (!feedSyncCold || typeof window.idbHasKey !== 'function') return;
window.idbHasKey(uid + ':' + KEY).then(ok => { if (ok === false) feedSyncCold = false; }, () => {});
};
window.idbGet(uid + ':' + KEY).then(v => {
if (v && typeof v === 'string' && v.length > 2) feedSyncCold = false; // 库把整包交回来了
settleCold();
feedMergeFromIdb(v);   // 合并/重渲染/拒写重试一律走启动那条同款链，不另起第二套口径
try { render(); } catch (e) {}
}, () => { settleCold(); });
}
function feedGuardWrite(raw) {
if (feedSyncCold) {
try { feedPending = mergePosts(feedPending || [], feedMem || []); } catch (e) {}
feedAskIdb();
return Promise.resolve(false);
}
if (feedAuthSeen || store.get(KEY) !== null) {
try { store.set(KEY, raw); } catch (e) {}
return Promise.resolve(true);
}
if (!window.idbHasKey) { try { store.set(KEY, raw); } catch (e) {} return Promise.resolve(true); }
if (feedAuthWritable === null) feedAuthWritable = window.idbHasKey(uid + ':' + KEY).then(ok => ok === false);
return feedAuthWritable.then(writable => {
if (writable) { try { store.set(KEY, raw); } catch (e) {} }
return writable;
});
}
function itemKey(o) { return (o && o.ts ? o.ts : 0) + '|' + (o.role || o.by || '') + '|' + (o.authorName || ''); }
function hasMediaBody(s) {
const t = String(s == null ? '' : s);
return /data:image\//.test(t) || /@@m:[0-9a-f]{32}/.test(t);
}
function deeperList(a, b) {
const byKey = {};
const put = (o) => {
if (!o || typeof o !== 'object') return;
const k = itemKey(o);
const prev = byKey[k];
if (!prev) { byKey[k] = Object.assign({}, o); return; }
if (Array.isArray(o.replies) && o.replies.length) prev.replies = deeperList(prev.replies || [], o.replies);
else if (!Array.isArray(prev.replies) && Array.isArray(o.replies)) prev.replies = o.replies;
const prevImg = hasMediaBody(prev.content);
const oImg = hasMediaBody(o.content);
if (!prevImg && oImg) prev.content = o.content;
};
(a || []).forEach(put);
(b || []).forEach(put);
return Object.keys(byKey).map(k => byKey[k]).sort((x, y) => (x.ts || 0) - (y.ts || 0));
}
function unionStrArr(a, b) {
const out = [], seen = {};
(a || []).concat(b || []).forEach(s => { if (typeof s === 'string' && !seen[s]) { seen[s] = 1; out.push(s); } });
return out;
}
function stkKey(s) {
return (s.ts || 0) + '|' + (s.role || s.owner || '') + '|' + (s.x || 0) + '|' + (s.y || 0) + '|' + (s.emoji || '');
}
function unionStickers(a, b) {
if (!Array.isArray(a) && !Array.isArray(b)) return undefined;
const byKey = {};
const out = [];
[a, b].forEach(function (arr) {
(Array.isArray(arr) ? arr : []).forEach(function (s) {
if (!s || typeof s !== 'object') return;
const k = stkKey(s);
const prev = byKey[k];
if (!prev) { const o = Object.assign({}, s); byKey[k] = o; out.push(o); return; }
if (!prev.src && s.src) prev.src = s.src;   // 载荷择优：剥空的一侧不许盖掉带图的一侧
});
});
return out;
}
function deepMergePost(a, b) {
const newer = (b.ts || 0) >= (a.ts || 0) ? b : a;
const older = newer === a ? b : a;
const out = Object.assign({}, older, newer);
const oMedia = hasMediaBody(older.content), nMedia = hasMediaBody(newer.content);
if (oMedia !== nMedia ? oMedia : (older.content || '').length > (newer.content || '').length) out.content = older.content;
out.imgs = (newer.imgs && newer.imgs.length) ? newer.imgs : (older.imgs || []);
const stkUnion = unionStickers(older.stickers, newer.stickers);
if (stkUnion) out.stickers = stkUnion;
if (!out.authorAv && older.authorAv) out.authorAv = older.authorAv;
if (!out.taAv && older.taAv) out.taAv = older.taAv;
out.likes = unionStrArr(older.likes, newer.likes);
out.comments = deeperList(older.comments, newer.comments);
return out;
}
function mergePosts(a, b) {
const map = {};
const put = p => { if (p && p.id) map[p.id] = map[p.id] ? deepMergePost(map[p.id], p) : p; };
(a || []).forEach(put);
(b || []).forEach(put);
return Object.keys(map).map(k => map[k]).sort((x, y) => (y.ts || 0) - (x.ts || 0));
}
function load() {
let list = [];
if (feedMem) {
list = feedMem;
} else {
const raw = store.get(KEY);
if (raw !== null) {
feedSyncCold = false; // 这一轮同步层交出了权威副本（含清空后的 '[]'）
try {
const a = JSON.parse(raw);
if (Array.isArray(a)) list = a.map(normPost);
} catch (e) {}
} else if (feedAuthSeen || (store.awaitingBigKey && store.awaitingBigKey(KEY))) {
feedSyncCold = true;
feedAskIdb();
}
if (!list.length) {
try {
const v = loadSnap();
if (v.length) list = v.map(normPost);
} catch (e) {}
}
}
if (feedPending && feedPending.length) {
list = mergePosts(list, feedPending);
}
return list;
}
function persistSnap(arr) {
try {
const items = arr.map(stripPostImg);
let snap = JSON.stringify(items);
if (snap.length > LS_BIG_LIMIT) {
const sorted = items.slice().sort((x, y) => (y.ts || 0) - (x.ts || 0));
let budget = LS_BIG_LIMIT - 2;
const keep = [];
for (let i = 0; i < sorted.length; i++) {
const cost = JSON.stringify(sorted[i]).length + 1;
if (budget - cost < 0) break;
budget -= cost;
keep.push(sorted[i]);
}
snap = JSON.stringify(keep);
}
if (snap.length <= LS_BIG_LIMIT) localStorage.setItem('xy-home-v2:default:' + SNAP_KEY, snap);
} catch (e) {}
}
let snapTimer = null, snapPending = null;
function flushSnap() {
if (!snapTimer) return;
clearTimeout(snapTimer); snapTimer = null;
if (snapPending) { try { persistSnap(snapPending); } catch (e) {} snapPending = null; }
}
function scheduleSnap(arr) {
snapPending = arr;
if (snapTimer) return;
snapTimer = setTimeout(() => { flushSnap(); }, 800);
}
try {
window.addEventListener('pagehide', function () { flushFeedWrite(); flushSnap(); });
document.addEventListener('visibilitychange', () => {
if (document.visibilityState === 'hidden') {
flushFeedWrite(); flushSnap();
try { feedMem = null; if (window.idbMemoDrop) window.idbMemoDrop('feed-posts'); } catch (e) {}
}
});
} catch (e) {}
const FEED_WRITE_MIN_GAP = 2500;   // 两次实际落盘的最小间隔（ms）
let feedWriteTimer = null;         // 排队中标记（rIdle/timeout）
let feedWritePending = null;       // 待落盘的最新整包（尾随合并，只留最新）
let lastFeedWriteAt = 0;           // 上次实际落盘时间（performance.now()）
function runFeedWrite() {
feedWriteTimer = null;
const arr = feedWritePending;
if (!arr) return;
const wait = FEED_WRITE_MIN_GAP - (performance.now() - lastFeedWriteAt);
if (wait > 0) { feedWriteTimer = setTimeout(runFeedWrite, wait); return; }
feedWritePending = null;
try { feedGuardWrite(JSON.stringify(arr)); scheduleSnap(arr); lastFeedWriteAt = performance.now(); } catch (e) {}
}
function scheduleFeedWrite(arr) {
feedWritePending = arr;
if (feedWriteTimer) return;
if (window.requestIdleCallback) feedWriteTimer = window.requestIdleCallback(runFeedWrite, { timeout: 4000 });
else feedWriteTimer = setTimeout(runFeedWrite, 2500);
}
function flushFeedWrite() {
const arr = feedWritePending;
feedWritePending = null;
feedWriteTimer = null;
if (arr) { try { feedGuardWrite(JSON.stringify(arr)); scheduleSnap(arr); lastFeedWriteAt = performance.now(); } catch (e) {} }
}
const FEED_TOK_PAYLOAD_RE = /data:image\/[a-zA-Z0-9.+-]+(?:;[a-zA-Z0-9.+-]*(?:=[^;,]*)?)*,[^\s"'<>]+/g;
let _feedTokT = null, _feedTokBusy = false, _feedTokInPass = false;
const _feedTokSig = new WeakMap();
function feedTokSig(p) {
const cms = Array.isArray(p.comments) ? p.comments : [];
const stk = Array.isArray(p.stickers) ? p.stickers : [];
const imgs = Array.isArray(p.imgs) ? p.imgs : [];
let repN = 0, repLen = 0, cmtLen = 0;
for (let i = 0; i < cms.length; i++) {
const c = cms[i] || {};
cmtLen += String(c.content || '').length;
const rp = Array.isArray(c.replies) ? c.replies : [];
repN += rp.length;
for (let j = 0; j < rp.length; j++) repLen += String((rp[j] || {}).content || '').length;
}
return imgs.length + '|' + stk.length + '|' + cms.length + '|' + repN + '|' + String(p.content || '').length + '|' + cmtLen + '|' + repLen;
}
const _feedTokMemo = new Map();      // 载荷串 → 令牌（同一份表情包被 20 条动态引用也只哈希一次）
function scheduleFeedTokPass(delay) {
if (!window.mochiMediaTokenize || !window.mochiMediaFlush) return;
clearTimeout(_feedTokT);
_feedTokT = setTimeout(feedNormalizeMediaPass, delay || 1500);
}
async function feedNormalizeMediaPass() {
if (_feedTokBusy) { scheduleFeedTokPass(4000); return; }
if (!feedDbReady) { scheduleFeedTokPass(6000); return; }  // 权威还没交出来＝不改写，等下一轮
if (!feedMem || feedMem.length === 0) { scheduleFeedTokPass(6000); return; }
const list = feedMem;
_feedTokBusy = true;
let changed = 0;
const rollback = [];               // [{o,p,v}]——写池失败时逐格退回原件
const touched = [];                // 本轮改过的动态，回滚时把形状签名抹掉好重试
let cur = null;
const mark = (p) => { if (p && cur !== p) { cur = p; touched.push(p); } };
async function tokSlot(holder, prop, p) {
if (!holder || typeof holder[prop] !== 'string' || holder[prop].length < 1024) return;
const raw = holder[prop];
if (raw.indexOf('data:') !== 0) return;
let t = _feedTokMemo.get(raw);
if (t === undefined) {
try { t = await window.mochiMediaTokenize(raw) || ''; } catch (e) { t = ''; }
if (_feedTokMemo.size > 600) _feedTokMemo.clear();
_feedTokMemo.set(raw, t);
}
if (!t || t === raw) return;
rollback.push({ o: holder, p: prop, v: raw });
holder[prop] = t; changed++; mark(p);
}
async function tokInStr(holder, prop, p) {
const s = holder && holder[prop];
if (typeof s !== 'string' || s.length < 1024 || s.indexOf('data:') < 0) return;
let out = s, n = 0;
const found = s.match(FEED_TOK_PAYLOAD_RE);
if (!found) return;
for (let i = 0; i < found.length; i++) {
const raw = found[i];
if (raw.length < 1024 || out.indexOf(raw) < 0) continue;
let t = _feedTokMemo.get(raw);
if (t === undefined) {
try { t = await window.mochiMediaTokenize(raw) || ''; } catch (e) { t = ''; }
if (_feedTokMemo.size > 600) _feedTokMemo.clear();
_feedTokMemo.set(raw, t);
}
if (!t) continue;
out = out.split(raw).join(t); n++;
}
if (!n || out === s) return;
rollback.push({ o: holder, p: prop, v: s });
holder[prop] = out; changed++; mark(p);
}
try {
for (let i = 0; i < list.length; i++) {
const p = list[i];
if (!p || typeof p !== 'object') continue;
const sg = feedTokSig(p);
if (_feedTokSig.get(p) === sg) continue;   // 这一格形状没变＝整场扫过，不重扫（大库长任务纪律）
_feedTokSig.set(p, sg);
const imgs = Array.isArray(p.imgs) ? p.imgs : [];
for (let j = 0; j < imgs.length; j++) await tokSlot(imgs, j, p);
await tokInStr(p, 'content', p);
const stks = Array.isArray(p.stickers) ? p.stickers : [];
for (let j = 0; j < stks.length; j++) await tokSlot(stks[j], 'src', p);
const cms = Array.isArray(p.comments) ? p.comments : [];
for (let j = 0; j < cms.length; j++) {
await tokInStr(cms[j], 'content', p);
const rp = (cms[j] && Array.isArray(cms[j].replies)) ? cms[j].replies : [];
for (let k = 0; k < rp.length; k++) await tokInStr(rp[k], 'content', p);
}
await new Promise(r => setTimeout(r, 0)); // 整包扫描让出主线程（#441 大库冻结同款纪律）
}
if (!changed) return;
const okPool = await window.mochiMediaFlush(); // 池先落盘，引用后落盘（顺序不可反，#186）
if (okPool === false) {
for (let r = 0; r < rollback.length; r++) { try { rollback[r].o[rollback[r].p] = rollback[r].v; } catch (e) {} }
for (let r = 0; r < touched.length; r++) { try { _feedTokSig.delete(touched[r]); } catch (e) {} }
scheduleFeedTokPass(8000);
return;
}
if (feedMem !== list) { scheduleFeedTokPass(1500); return; }
_feedTokInPass = true;
try { save(list); } finally { _feedTokInPass = false; }
} catch (e) {
for (let r = 0; r < rollback.length; r++) { try { rollback[r].o[rollback[r].p] = rollback[r].v; } catch (e2) {} }
} finally { _feedTokBusy = false; }
}
function save(list) {
const arr = list || [];
feedMem = arr;
if (!_feedTokInPass) scheduleFeedTokPass(); // #1363：任何一写入口带进来的巨型载荷，都在这一处闸换回引用
if (feedSyncCold) { try { feedPending = mergePosts(feedPending || [], arr); } catch (e) {} }
for (let i = 0; i < arr.length; i++) {
const p = arr[i];
if (!p || !Array.isArray(p.comments)) continue;
for (let j = 0; j < p.comments.length; j++) {
const c = p.comments[j];
if (c && c.authorAv) c.authorAv = '';
if (c && Array.isArray(c.replies)) for (let k = 0; k < c.replies.length; k++) { if (c.replies[k] && c.replies[k].authorAv) c.replies[k].authorAv = ''; }
}
}
if (!feedDbReady) {
try { feedPending = arr.slice(); } catch (e) {}
if (arr.length) {
feedGuardWrite(JSON.stringify(arr));
persistSnap(arr);
}
return;
}
if (!arr.length) {
feedWritePending = null;
feedGuardWrite('[]');
try { localStorage.removeItem('xy-home-v2:default:' + SNAP_KEY); } catch (e) {}
if (snapTimer) { clearTimeout(snapTimer); snapTimer = null; snapPending = null; }
return;
}
scheduleFeedWrite(arr);
scheduleSnap(arr);
}
function avHtml(data, cls) {
const c = cls || 'feed-av';
return data
? '<div class="' + c + '"><img src="' + attrEsc(data) + '" alt=""></div>'
: '<div class="' + c + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.5-6 8-6s8 2 8 6"/></svg></div>';
}
const TA_COMMENT_POOL = ['收到啦~', '我看到了！', '这条动态好可爱', '记住啦', '我也是这么想的', '嗯嗯，说得对'];
function cardPool(cid) {
const cards = cid ? (window.getCustomCardsFor ? window.getCustomCardsFor(cid) : []) : ((window.getCustomCards && window.getCustomCards()) || []);
const pokeSet = (function () {
const pk = cid ? (window.getPokeCardsFor ? window.getPokeCardsFor(cid) : []) : ((window.getPokeCards && window.getPokeCards()) || []);
return pk.length ? new Set(pk) : null;
})();
const text = [], kaomoji = [], emoji = [];
const onlyData = (arr) => (arr || []).filter(s => typeof s === 'string' && (s.indexOf('data:') === 0 || (window.mochiMediaIsToken && window.mochiMediaIsToken(s))));
const mediaSticker = onlyData(cid ? (window.getMediaCardsFor ? window.getMediaCardsFor(cid, 'sticker') : []) : ((window.getMediaCards && window.getMediaCards('sticker')) || []));
const mediaImage = onlyData(cid ? (window.getMediaCardsFor ? window.getMediaCardsFor(cid, 'image') : []) : ((window.getMediaCards && window.getMediaCards('image')) || []));
cards.forEach(c => {
if (pokeSet && pokeSet.has(c)) return;
if (typeof c === 'string' && c.indexOf('data:') === 0) return; // dataURL 已按媒体分类
if (typeof c === 'string' && c.indexOf('|||') >= 0) return;
if (c && window.mochiMediaIsToken && window.mochiMediaIsToken(c)) return;
if (/^https?:\/\//i.test(c)) return; // 图链卡不进朋友圈文字池
if (/[\uD800-\uDBFF]/.test(c) || /^[😀-🙏🌀-🫿]/u.test(c)) emoji.push(c);
else if (/[\(（｡◕(◕)(づ｡(¬)]/.test(c) && /[\)）】)]/.test(c)) kaomoji.push(c);
else text.push(c);
});
try {
const st = (cid && window.storeFor) ? window.storeFor(cid) : null;
const a = (window.defaultCardApiFor && st) ? window.defaultCardApiFor(st) : null;
const useFeed = a ? a.use('feed') : (window.defaultCardUse ? window.defaultCardUse('feed') : true);
const en = a ? a.enabled() : ((window.defaultCardCfg && window.defaultCardCfg().enabled) !== false);
let feedOverall = 100;
try { const fv = st ? st.get('dc-overall-feed') : null; if (fv !== null) feedOverall = Math.max(0, Math.min(100, Number(fv))); } catch (e) {}
if (en && useFeed && Math.random() * 100 < feedOverall && window.getDefaultCardGroups) {
const gd = window.getDefaultCardGroups;
const catOn = a ? a.cat : (window.defaultCardCat || (() => true));
const isOff = a ? a.isOff : (window.isDefaultCardOff || null);
if (catOn('main')) (gd('main') || []).forEach(g => (g[1] || []).forEach(c => { if (isOff && isOff('main', c)) return; if (typeof c === 'string' && c) text.push(c); }));
if (catOn('kaomoji') && !kaomoji.length) (gd('kaomoji') || []).forEach(g => (g[1] || []).forEach(c => { if (isOff && isOff('kaomoji', c)) return; if (typeof c === 'string' && c) kaomoji.push(c); }));
if (catOn('emoji') && !emoji.length) (gd('emoji') || []).forEach(g => (g[1] || []).forEach(c => { if (isOff && isOff('emoji', c)) return; if (typeof c === 'string' && c) emoji.push(c); }));
}
} catch (e) {}
try {
if (window.dictUse && window.dictUse('feed') && window.dictQuoteOne
&& Math.random() * 100 < (window.dictOverall ? window.dictOverall('feed') : 30)) {
const dq = window.dictQuoteOne();
if (dq) text.push(dq);
}
} catch (eDictFeed) {}
if (!feedTypeOn(cid, 'kaomoji')) kaomoji.length = 0;
if (!feedTypeOn(cid, 'emoji')) emoji.length = 0;
if (!feedTypeOn(cid, 'sticker')) mediaSticker.length = 0;
if (!feedTypeOn(cid, 'image')) mediaImage.length = 0;
return { text: text, kaomoji: kaomoji, emoji: emoji, sticker: mediaSticker, image: mediaImage };
}
function feedTypeOn(cid, kind) {
try {
const s = window.storeFor ? window.storeFor(cid || 'default') : null;
if (!s) return true;
const v = s.get('reply-fd-' + kind + '-en');
return v === null || v === undefined || v === '' ? true : Number(v) !== 0;
} catch (e) { return true; }
}
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function attrEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function inlineBody(s, cid) {
const str = String(s || '');
const fitSeg = (seg) => {
seg = String(seg).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
return (cid && window.taFit) ? window.taFit(seg, cid) : seg;
};
const RE = /((?:sticker|image):)?(https?:\/\/[^\s"'<>]+|@@m:[0-9a-f]{32}|data:image\/[a-zA-Z0-9.+-]+(?:;[a-zA-Z0-9.+-]*(?:=[^;,]*)?)*,[^\s"'<>]+)/g;
return str.replace(RE, function (all, pre, src) {
if (src.indexOf('http') === 0 && pre !== 'sticker:' && pre !== 'image:') {
return fitSeg(all); // 普通网址（无附图前缀）按文本保留
}
return '<img class="feed-inline-img" src="' + attrEsc(src) + '" alt="表情">';
});
}
function makePicker(arr, noWrap) {
const a = arr.slice();
let i = a.length;
let dealt = false; // 首发的 i=a.length 只是「还没洗过牌」的起点，不算抽过一张（i 的初值即旧语义）
return function () {
if (i >= a.length) {
if (noWrap && dealt) return undefined;
for (let j = a.length - 1; j > 0; j--) {
const k = Math.floor(Math.random() * (j + 1));
const t = a[j]; a[j] = a[k]; a[k] = t;
}
i = 0;
dealt = true;
}
return a[i++];
};
}
function uniqArr(arr) {
const seen = new Set(); const out = [];
arr.forEach(x => { if (!seen.has(x)) { seen.add(x); out.push(x); } });
return out;
}
function feedPresetLines(group, fallback) {
try { if (typeof window.getPresetGroupLines === 'function') return window.getPresetGroupLines(group, fallback); } catch (e) {}
return fallback.slice();
}
function feedFallbackPool() {
return uniqArr(feedPresetLines('朋友圈·TA的点评', TA_COMMENT_POOL).concat(feedPresetLines('朋友圈·TA的回复', TA_REPLY_POOL)));
}
function genMixedCards(cfg, minN, maxN, opts, cid) {
const o = opts || {};
const pool = cardPool(cid);
const fb = feedFallbackPool();
const pick = {
image: makePicker(uniqArr(pool.image), true),
sticker: makePicker(uniqArr(pool.sticker), true),
si: makePicker(uniqArr(pool.sticker.concat(pool.image)), true),
emoji: makePicker(uniqArr(pool.emoji), true),
kaomoji: makePicker(uniqArr(pool.kaomoji), true),
text: makePicker(uniqArr(pool.text), true),
fb: makePicker(fb, true)
};
const want = minN + Math.floor(Math.random() * Math.max(1, maxN - minN + 1));
const room = uniqArr(pool.image.concat(pool.sticker, pool.emoji, pool.kaomoji, pool.text, fb)).length;
const n = Math.max(1, Math.min(want, room));
const parts = [];
for (let i = 0; i < n; i++) {
const r = Math.random() * 100;
let pushed = false;
const take = (f) => { const v = f(); if (v === undefined) return false; parts.push(v); return true; };
if (o.imP > 0 && pool.image.length && r < o.imP && take(pick.image)) pushed = true;
if (!pushed && o.stP > 0 && pool.sticker.length && r < o.stP && take(pick.sticker)) pushed = true;
if (!pushed && o.imgP > 0 && (pool.sticker.length || pool.image.length) && r < o.imgP && take(pick.si)) pushed = true;
if (!pushed && o.emoP > 0 && pool.emoji.length && r < o.emoP && take(pick.emoji)) pushed = true;
if (!pushed && o.kaoP > 0 && pool.kaomoji.length && r < o.kaoP && take(pick.kaomoji)) pushed = true;
if (!pushed && !(take(pick.text) || take(pick.fb))) break;
}
const rcf = window.replyCfgFor ? window.replyCfgFor(cid) : null;
return (window.pyJoinCards && rcf) ? window.pyJoinCards(parts, rcf, rcf['fd-punct-en'] === 1) : parts.join(' ');
}
function genPostContent(cfg, cid) {
const pool = cardPool(cid);
const fb = feedFallbackPool();
const pick = {
image: makePicker(uniqArr(pool.image), true),
sticker: makePicker(uniqArr(pool.sticker), true),
emoji: makePicker(uniqArr(pool.emoji), true),
kaomoji: makePicker(uniqArr(pool.kaomoji), true),
text: makePicker(uniqArr(pool.text), true),
fb: makePicker(fb, true)
};
const want = cfg.minCardsPost + Math.floor(Math.random() * Math.max(1, cfg.maxCardsPost - cfg.minCardsPost + 1));
const room = uniqArr(pool.image.concat(pool.sticker, pool.emoji, pool.kaomoji, pool.text, fb)).length;
const n = Math.max(1, Math.min(want, room));
const textParts = [];
const imgs = [];
for (let i = 0; i < n; i++) {
let pushed = false;
const take = (f, to) => { const v = f(); if (v === undefined) return false; to.push(v); return true; };
if (cfg.postImage > 0 && pool.image.length && Math.random() * 100 < cfg.postImage && take(pick.image, imgs)) pushed = true;
if (!pushed && cfg.postSticker > 0 && pool.sticker.length && Math.random() * 100 < cfg.postSticker && take(pick.sticker, imgs)) pushed = true;
if (!pushed && cfg.postEmoji > 0 && pool.emoji.length && Math.random() * 100 < cfg.postEmoji && take(pick.emoji, textParts)) pushed = true;
if (!pushed && cfg.postKaomoji > 0 && pool.kaomoji.length && Math.random() * 100 < cfg.postKaomoji && take(pick.kaomoji, textParts)) pushed = true;
if (!pushed && !(take(pick.text, textParts) || take(pick.fb, textParts))) break;
}
const rcf = window.replyCfgFor ? window.replyCfgFor(cid) : null;
const body = (window.pyJoinCards && rcf) ? window.pyJoinCards(textParts, rcf, rcf['fd-punct-en'] === 1) : textParts.join(' ');
return { content: body, imgs: imgs, stPool: uniqArr(pool.sticker) };
}
function contentHtmlFor(p) {
let content = String(p.content || '');
const imgs = (p.imgs && p.imgs.length) ? p.imgs.slice() : (p.img ? [p.img] : []);
content = content.replace(/((?:sticker|image):)?(https?:\/\/[^\s"'<>]+|@@m:[0-9a-f]{32}|data:image\/[a-zA-Z0-9.+-]+(?:;[a-zA-Z0-9.+-]*(?:=[^;,]*)?)*,[^\s"'<>]+)/g, (m, pre, u) => { if (u.indexOf('http') === 0 && pre !== 'sticker:' && pre !== 'image:') return m; imgs.push(u); return ' '; });
const clamp = feedLongBody(content);
let html = '<div class="feed-body' + (clamp ? ' feed-clamp' : '') + '">' + inlineBody(content, (p.role || p.by) === 'me' ? '' : p.owner) + '</div>';
const hasStickers = Array.isArray(p.stickers) && p.stickers.length > 0;
if (imgs.length || hasStickers) {
html += '<div class="feed-imgs' + (imgs.length ? '' : ' feed-imgs-blank') + '">' + imgs.map(u => '<img src="' + attrEsc(u) + '" alt="图片" loading="lazy">').join('') + feedStickersHtml(p) + '</div>';
}
if (clamp) html += '<button class="feed-expand" type="button" data-expand="' + esc(p.id) + '">展开全文</button>';
return html;
}
function feedStickersHtml(p) {
const list = Array.isArray(p.stickers) ? p.stickers : [];
if (!list.length) return '';
return list.map((s, i) => {
const who = s.authorName || ((s.role || s.owner) === 'me' ? feedUserName() : 'TA');
const inner = s.src
? '<img src="' + attrEsc(s.src) + '" alt="贴纸">'
: '<span class="feed-sticker-emoji">' + esc(s.emoji || '❤️') + '</span>';
const del = (s.role || s.owner) === 'me' ? ' data-sticker-del="' + esc(p.id) + '|' + i + '"' : '';
return '<span class="feed-sticker"' + del + ' style="left:' + Number(s.x || 0) + '%;top:' + Number(s.y || 0) + '%" title="' + esc(who) + ' 贴的贴纸">' + inner + '</span>';
}).join('');
}
function commentsHtmlFor(p, name) {
if (!p.comments || !p.comments.length) return '';
return '<div class="feed-comments">' + p.comments.map((c, ci) => {
const cNameRaw = c.authorName || ((c.role || c.by) === 'me' ? feedUserName() : (name || taFeedName()));
const cName = esc(cNameRaw);
const cBody = inlineBody(c.content, (c.role || c.by) === 'me' ? '' : p.owner);
let repliesHtml = '';
if (c.replies && c.replies.length) {
const speakers = [cNameRaw];
repliesHtml = '<div class="feed-replies">' + c.replies.map((r, ri) => {
const rNameRaw = r.authorName || ((r.role || r.by) === 'me' ? feedUserName() : (name || taFeedName()));
let toRaw = (typeof r.to === 'string' && r.to) ? r.to : '';
if (!toRaw) {
for (let i = speakers.length - 1; i >= 0; i--) { if (speakers[i] !== rNameRaw) { toRaw = speakers[i]; break; } }
if (!toRaw) toRaw = cNameRaw !== rNameRaw ? cNameRaw : feedUserName();
}
speakers.push(rNameRaw);
const rBody = inlineBody(r.content, (r.role || r.by) === 'me' ? '' : p.owner);
return '<div class="feed-reply" data-ci="' + ci + '" data-ri="' + ri + '"><b>' + esc(rNameRaw) + '</b><span class="fd-r-sep">回复</span><b>' + esc(toRaw) + '</b>：' + rBody + '</div>';
}).join('') + '</div>';
}
return '<div class="feed-comment" data-c="' + p.id + '" data-ci="' + ci + '">' +
'<div class="feed-c-line"><b>' + cName + '</b>：' + cBody + '</div>' +
repliesHtml + '</div>';
}).join('') + '</div>';
}
function pickReplyContent(cfg, cid) {
const c = cfg || feedCfg();
const maxN = Math.random() * 100 < c.cardProb ? Math.max(1, c.maxCards) : 1;
return genMixedCards(c, 1, maxN, { imgP: c.imageProb, kaoP: 15, emoP: 15 }, cid);
}
function poolReadyFor(cid, cb) {
const cur = window.__activeCid || 'default';
if (cid === cur || !window.hydrateLibForCid) { cb(); return; }
try {
window.hydrateLibForCid(cid).then(function () { cb(); }, function () { cb(); });
} catch (e) { cb(); }
}
const TA_REPLY_POOL = ['哈哈，好呀', '那你呢？', '嗯嗯，说得对', '我记住啦', '跟你分享过的', '被你发现了', '那很好呀', '我也这么觉得'];
function safeBg(v, key, s) {
if (v && typeof v === 'string' && v.length > 500 * 1024) {
try { s.remove(key); } catch (e) {}
return '';
}
return v || '';
}
function coverBg() {
const s = window.activeStore();
const v = s.get('feed-cover-bg');
if (v) return safeBg(v, 'feed-cover-bg', s);
return safeBg(store.get('feed-cover-bg'), 'feed-cover-bg', store);
}
function renderCover() {
const myAvEl = document.getElementById('feed-my-av');
const myNameEl = document.getElementById('feed-my-name');
const myAvStr = feedUserAv();
const myNameStr = feedUserName();
if (myAvEl) {
myAvEl.innerHTML = myAvStr ? '<img src="' + attrEsc(myAvStr) + '" alt="">' : '';
try { if (window.mochiFilePickLabel) window.mochiFilePickLabel(myAvEl, feedAvPickInput); } catch (e) {}
try { if (window.mochiFilePickSurface) window.mochiFilePickSurface(myAvEl, { id: 'feed-myav-tap', accept: 'image/*', owner: feedAvPickInput }); } catch (e) {}
}
if (myNameEl) myNameEl.textContent = myNameStr;
const cover = document.getElementById('feed-cover');
if (cover) {
const bg = coverBg();
if (bg) {
cover.style.backgroundImage = 'url("' + bg + '")';
cover.classList.add('has-bg');
} else {
cover.style.backgroundImage = '';
cover.classList.remove('has-bg');
}
armCoverLayer(cover, 'dev-feed-cover-tap', 'dev-feed-cover-bg', !!bg);
}
}
function compressImage(file, cb) {
if (!window.mochiImgIngest) { toast('图片处理组件没加载上（缓存过旧或离线），请重新打开页面再试'); cb(null); return; }
window.mochiImgIngest(file, { maxSide: 800, quality: 0.82, tag: 'feed-800' }).then((r) => {
if (!r || r.st !== 'ok') { toast(window.mochiImgIngestMiss(r, '图片')); cb(null); return; }
cb(r.data);
});
}
function taFeedName() { return window.activeStore().get('feed-ta-name') || store.get('feed-ta-name') || partnerName(); }
function taFeedAv() { return window.activeStore().get('feed-ta-avatar') || store.get('feed-ta-avatar') || partnerAv(); }
function taFeedCover() {
const s = window.activeStore();
const v = s.get('feed-ta-cover');
if (v) return safeBg(v, 'feed-ta-cover', s);
return safeBg(store.get('feed-ta-cover'), 'feed-ta-cover', store);
}
function favFeedHas(p) {
try {
const fav = JSON.parse(window.activeStore().get('fav-msgs') || '[]');
return Array.isArray(fav) && fav.some(f => (f.kind || '') === 'feed' && f.by !== 'ta' && f.ts === (p.ts || 0));
} catch (e) { return false; }
}
function postCardHtml(p, name) {
const isMine = (p.role || p.by) === 'me';
const author = p.authorName || (isMine ? feedUserNameFor(p.owner || 'default') : taFeedNameFor(p.owner || 'default'));
const av = p.authorAv || (isMine ? feedUserAvFor(p.owner || 'default') : taAvFor(p.owner || 'default'));
const avWrap = '<div class="feed-head-av" data-owner="' + esc(p.owner || '') + '" data-role="' + (isMine ? 'me' : 'ta') + '" title="查看' + esc(author) + '的全部朋友圈">' + avHtml(av) + '</div>';
const likes = p.likes && p.likes.length
? '<div class="feed-likes"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" style="width:12px;height:12px;vertical-align:-2px;margin-right:5px"><path d="M12 21s-7.5-4.7-9.3-9A5.3 5.3 0 0112 6.4a5.3 5.3 0 019.3 5.6c-1.8 4.3-9.3 9-9.3 9z"/></svg>' + esc(p.likes.join('、')) + ' 觉得很赞</div>'
: '';
const liked = p.likes && p.likes.some(l => l === feedUserName());
const faved = favFeedHas(p);
return '<div class="feed-post" id="feed-post-' + p.id + '"><div class="feed-head">' + avWrap +
'<div class="feed-who"><div class="feed-name">' + esc(author) + '</div><div class="feed-time">' + fmtDT(p.ts) + '</div></div>' +
'<button class="feed-del" data-id="' + p.id + '" title="删除"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px"><path d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2"/><path d="M6 6l1 14a2 2 0 002 2h6a2 2 0 002-2l1-14"/></svg></button>' + '</div>' +
'<div class="feed-content">' + contentHtmlFor(p) + '</div>' +
'<div class="feed-actions">' +
'<button class="feed-act' + (liked ? ' liked' : '') + '" data-like="' + p.id + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px"><path d="M12 21s-7.5-4.7-9.3-9A5.3 5.3 0 0112 6.4a5.3 5.3 0 019.3 5.6c-1.8 4.3-9.3 9-9.3 9z"/></svg>赞</button>' +
'<button class="feed-act" data-comment="' + p.id + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px"><path d="M21 15a4 4 0 01-4 4H8l-5 3V7a4 4 0 014-4h10a4 4 0 014 4v8z"/><circle cx="8.5" cy="10.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="10.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="10.5" r="1.2" fill="currentColor" stroke="none"/></svg>评论</button>' +
'<button class="feed-act" data-sticker="' + p.id + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 007 0"/><circle cx="9" cy="9.5" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="9.5" r="1" fill="currentColor" stroke="none"/></svg>贴纸</button>' +
'<button class="feed-act feed-fav' + (faved ? ' faved' : '') + '" data-fav="' + p.id + '"><svg viewBox="0 0 24 24" fill="' + (faved ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px"><path d="M12 2l2.4 5 5.6.8-4 4 .9 5.6-4.9-2.6-4.9 2.6.9-5.6-4-4 5.6-.8z"/></svg>收藏</button>' +
'</div>' + likes + commentsHtmlFor(p, name) + '</div>';
}
const FEED_WEEK_LABEL = '本周';
const FEED_CLAMP_LINES = 6, FEED_CLAMP_CHARS = 120;
let feedRangeKey = 'week';
let feedRangeBuckets = [];
let feedMainPosts = [];
function feedMainPostEl(pid) {
const l = document.getElementById('feed-list');
return l ? l.querySelector('[id="feed-post-' + pid + '"]') : null;
}
function feedWeekStart(now) {
const d = new Date(now);
d.setHours(0, 0, 0, 0);
d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // getDay() 0＝周日，把周一当一周的第一天
return d.getTime();
}
function feedMonthKeyOf(ts) {
const d = new Date(ts);
return d.getFullYear() + '-' + (d.getMonth() + 1);
}
function feedBucketKeyFor(ts) {
const t = Number(ts) || 0;
if (!t) return 'none'; // #1416：没有 ts 的老动态不猜日期（下面分桶同口径，归「更早」）
return t >= feedWeekStart(Date.now()) ? 'week' : feedMonthKeyOf(t);
}
function feedBuckets(posts) {
const ws = feedWeekStart(Date.now());
const nowY = new Date().getFullYear();
const week = [];
const months = {};
for (let i = 0; i < posts.length; i++) {
const p = posts[i];
const ts = Number(p && p.ts) || 0;
if (ts && ts >= ws) { week.push(p); continue; }
const k = ts ? feedMonthKeyOf(ts) : 'none';
if (!months[k]) {
const d = ts ? new Date(ts) : null;
months[k] = { key: k, y: d ? d.getFullYear() : 0, m: d ? d.getMonth() + 1 : 0, unknown: !d, items: [] };
}
months[k].items.push(p);
}
const out = [{ key: 'week', label: FEED_WEEK_LABEL, items: week }];
const keys = Object.keys(months);
keys.sort((a, b) => (months[b].y - months[a].y) || (months[b].m - months[a].m));
for (let i = 0; i < keys.length; i++) {
const b = months[keys[i]];
out.push({ key: b.key, items: b.items, label: b.unknown ? '更早' : (b.y === nowY ? '' : b.y + '年') + b.m + '月' });
}
return out;
}
function feedLongBody(s) {
const str = String(s || '');
if (str.length > FEED_CLAMP_CHARS) return true;
let lines = 1;
for (let i = 0; i < str.length; i++) {
if (str.charCodeAt(i) !== 10) continue;
lines++;
if (lines > FEED_CLAMP_LINES) return true;
}
return false;
}
function feedSetRange(key) {
if (!key || key === feedRangeKey) return;
feedRangeKey = key;
render();
const sc = document.querySelector('#page-feed .cal-scroll');
if (sc) sc.scrollTop = 0; // 换页从本页第一行看起，别留着上一页的滚动深度
}
function feedRangeBar() {
const listEl = document.getElementById('feed-list');
if (!listEl || !listEl.parentNode) return null;
let bar = document.getElementById('feed-range-bar');
if (!bar) {
bar = document.createElement('div');
bar.id = 'feed-range-bar';
bar.className = 'feed-range-bar glass';
listEl.parentNode.insertBefore(bar, listEl);
bar.addEventListener('click', (e) => {
if (!e.target || !e.target.closest) return;
const pill = e.target.closest('[data-range]');
if (pill) { feedSetRange(pill.getAttribute('data-range')); return; }
const nav = e.target.closest('[data-range-nav]');
if (!nav || nav.disabled) return;
const step = nav.getAttribute('data-range-nav') === 'older' ? 1 : -1;
let idx = -1;
for (let i = 0; i < feedRangeBuckets.length; i++) { if (feedRangeBuckets[i].key === feedRangeKey) { idx = i; break; } }
if (idx < 0) return;
const next = Math.min(feedRangeBuckets.length - 1, Math.max(0, idx + step));
if (next !== idx) feedSetRange(feedRangeBuckets[next].key);
});
}
return bar;
}
function feedRenderRangeBar(buckets) {
feedRangeBuckets = buckets;
const bar = feedRangeBar();
if (!bar) return;
if (buckets.length <= 1) { bar.hidden = true; bar.innerHTML = ''; return; }
let active = 0;
for (let i = 0; i < buckets.length; i++) { if (buckets[i].key === feedRangeKey) { active = i; break; } }
const nav = (dir) => '<button class="feed-range-nav" type="button" data-range-nav="' + (dir < 0 ? 'newer' : 'older') + '"' +
(dir < 0 ? (active <= 0 ? ' disabled' : '') : (active >= buckets.length - 1 ? ' disabled' : '')) +
' title="' + (dir < 0 ? '更新' : '更早') + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px"><path d="' + (dir < 0 ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6') + '"/></svg></button>';
bar.innerHTML = nav(-1) + '<div class="feed-range-pills">' + buckets.map((b, i) =>
'<button class="feed-range-pill' + (i === active ? ' on' : '') + '" type="button" data-range="' + esc(b.key) + '">' +
esc(b.label) + '<span class="feed-range-n">' + b.items.length + '</span></button>'
).join('') + '</div>' + nav(1);
const wrap = bar.querySelector('.feed-range-pills');
const on = bar.querySelector('.feed-range-pill.on');
if (wrap && on) { try { wrap.scrollLeft = on.offsetLeft - (wrap.clientWidth - on.clientWidth) / 2; } catch (e) {} }
}
const FEED_RENDER_MAX = 200, FEED_LOAD_STEP = 100;
let feedShownMain = 0, feedShownAll = 0;
let feedRenderSig = '';
function feedRenderSignature(posts, shown, name, memId, rangeKey) {
const parts = [window.activePrefix(), window.mochiDataPending ? (window.mochiDataPending() ? 'L' : 'F') : 'F', shown, name, memId, rangeKey, posts.length];
for (let i = 0; i < shown; i++) {
const p = posts[i];
if (!p) { parts.push('-'); continue; }
parts.push(p.id, p.ts, (p.content || '').length, (p.likes || []).join('/'),
(p.comments || []).length, (p.stickers || []).length,
((p.imgs && p.imgs.length) || (p.img ? 1 : 0)));
}
return parts.join('|');
}
function feedMoreBtnHtml(remaining) {
return '<button class="feed-more-btn" type="button">查看更早的动态（还有 ' + remaining + ' 条）</button>';
}
function feedBindMoreBtn(listEl) {
const moreBtn = listEl.querySelector('.feed-more-btn');
if (!moreBtn) return;
moreBtn.addEventListener('click', () => {
const isAll = listEl.id === 'feed-all-list';
let posts = isAll ? feedSortedAll() : feedMainPosts;
if (isAll) posts = posts.filter(p => (p.owner || 'default') === feedAllCid);
const shown = isAll ? feedShownAll : feedShownMain;
const end = Math.min(posts.length, shown + FEED_LOAD_STEP);
if (end <= shown) { moreBtn.remove(); return; }
const htmlFn = isAll ? postCardHtmlAll : (p => postCardHtml(p, partnerName()));
moreBtn.remove();
const tmp = document.createElement('div');
tmp.innerHTML = posts.slice(shown, end).map(htmlFn).join('');
const cards = Array.prototype.slice.call(tmp.children);
cards.forEach(function (card) {
listEl.appendChild(card);
try { bindEvents(card); } catch (e) {}
});
const left = posts.length - end;
if (left > 0) {
listEl.insertAdjacentHTML('beforeend', feedMoreBtnHtml(left));
feedBindMoreBtn(listEl); // 新按钮重新挂监听
}
if (isAll) feedShownAll = end; else feedShownMain = end;
});
}
function feedSortedAll() { return load().slice().sort((a, b) => b.ts - a.ts); }
function render(keepShown) {
renderCover();
const listEl = document.getElementById('feed-list');
if (!listEl) return;
const posts = feedSortedAll();
const buckets = feedBuckets(posts);
let bucket = buckets[0];
for (let i = 0; i < buckets.length; i++) { if (buckets[i].key === feedRangeKey) { bucket = buckets[i]; break; } }
feedRangeKey = bucket.key; // 翻到的那个月被删空了就回第一页（本周），不留悬空选择
feedMainPosts = bucket.items;
const wantShown = Math.max(FEED_RENDER_MAX, parseInt(keepShown, 10) || 0);
feedShownMain = Math.min(feedMainPosts.length, wantShown);
const name = partnerName();
const memPost = feedMemoryPost();
const memShown = !!(memPost && !feedMemDismissed()) && bucket.key === 'week';
const memHtml = memShown ? feedMemBannerHtml(memPost) : '';
const sig = feedRenderSignature(feedMainPosts, feedShownMain, name, memShown ? memPost.id : '', bucket.label);
if (sig === feedRenderSig && listEl.firstChild) return;
listEl.innerHTML = memHtml + (feedMainPosts.length
? feedMainPosts.slice(0, feedShownMain).map(p => postCardHtml(p, name)).join('') +
(feedMainPosts.length > feedShownMain ? feedMoreBtnHtml(feedMainPosts.length - feedShownMain) : '')
: (posts.length
? '<div class="ta-empty">' + esc(bucket.label) + '还没有动态<br><span style="font-size:12px">点上面那条胶囊翻更早的月份</span></div>'
: ((feedSyncCold || (window.mochiDataPending && window.mochiDataPending()))
? window.mochiLoadingHtml('朋友圈内容')
: '<div class="ta-empty">还没有动态，TA 会不定期分享生活<br><button class="memo-send-btn" id="feed-empty-pub" style="margin-top:8px">我来发第一条</button></div>')));
feedRenderRangeBar(buckets);
feedRenderSig = sig;
const clearBtn = document.getElementById('feed-head-clear');
if (clearBtn) clearBtn.hidden = !posts.length;
bindEvents(listEl);
}
if (window.mochiOnDataReady) window.mochiOnDataReady(function () {
try { render(); } catch (e) {}
if (feedAllCid) { try { renderFeedAll(); } catch (e) {} }
});
function bindFeedImageClicks(listEl) {
listEl.querySelectorAll('.feed-imgs img, .feed-inline-img').forEach(img => img.addEventListener('click', (e) => {
e.stopPropagation();
if (window.viewChatImage) window.viewChatImage(img.src);
}));
}
function deletePostConfirm(pid) {
if (!window.openModal) return;
window.openModal('删除这条动态？', '', () => {
save(load().filter(x => x.id !== pid));
if (comPid === pid) hideCommentBar();
const fa = document.getElementById('page-feed-all');
if (fa && !fa.hidden) openFeedAll(feedAllCid, feedAllWho); else render();
}, { noInput: true });
}
function renderVisible() {
const fa = document.getElementById('page-feed-all');
if (fa && !fa.hidden) { try { renderFeedAll(); } catch (e) {} } else { render(); }
}
const FEED_STICKER_EMOJI = ['\u2764\ufe0f', '\ud83d\ude18', '\ud83e\udd70', '\ud83d\udc4d', '\ud83d\ude02', '\ud83c\udf08', '\u2728', '\ud83c\udf80', '\ud83d\ude3b', '\ud83e\udd17'];
const stkPoolCache = new Map();
function cachedStkPool(key, compute) {
const rev = feedStickerLibRev();
let cid = 'x';
try { cid = (window.__activeCid || 'default') + ''; } catch (e) {}
const k = key + '@' + cid + '@' + rev;
if (stkPoolCache.has(k)) return stkPoolCache.get(k);
const v = compute();
if (!stkPoolCache.size) {
Promise.resolve().then(function () { stkPoolCache.clear(); stkItemsCache.clear(); });
}
stkPoolCache.set(k, v);
return v;
}
const stkItemsCache = new Map();
function feedStickerLibRev() {
try { if (window.feedStickerLibRev) return window.feedStickerLibRev(); } catch (e) {}
return 0;
}
function feedStickerEmojiPoolBuild() {
const out = [], seen = new Set();
const add = (v) => { if (typeof v === 'string' && v && !seen.has(v)) { seen.add(v); out.push(v); } };
try {
['public', 'own'].forEach(sc => {
((window.getScopedGroups && window.getScopedGroups('emoji', sc)) || []).forEach(g => (g[1] || []).forEach(add));
});
} catch (e) {}
if (!out.length) {
try {
const st = window.storeFor ? window.storeFor(window.__activeCid || 'default') : null;
const a = (window.defaultCardApiFor && st) ? window.defaultCardApiFor(st) : null;
const useFeed = a ? a.use('feed') : (window.defaultCardUse ? window.defaultCardUse('feed') : true);
const en = a ? a.enabled() : ((window.defaultCardCfg && window.defaultCardCfg().enabled) !== false);
if (en && useFeed && window.getDefaultCardGroups) {
const catOn = a ? a.cat : (window.defaultCardCat || (() => true));
const isOff = a ? a.isOff : (window.isDefaultCardOff || null);
if (catOn('emoji')) (window.getDefaultCardGroups('emoji') || []).forEach(g => (g[1] || []).forEach(c => { if (isOff && isOff('emoji', c)) return; add(c); }));
}
} catch (e) {}
}
if (!out.length) FEED_STICKER_EMOJI.forEach(add);
return out;
}
function feedStickerEmojiPool() {
return cachedStkPool('emojiPool', feedStickerEmojiPoolBuild);
}
function feedStickerGroups() {
return cachedStkPool('groups', feedStickerGroupsBuild);
}
function feedStickerGroupsBuild() {
const savedTab = comStickerTab;
let ta = [], mine = [];
try { comStickerTab = 'ta'; ta = comStickerGroups(); } catch (e) { ta = []; }
try { comStickerTab = 'mine'; mine = comStickerGroups(); } catch (e) { mine = []; }
comStickerTab = savedTab;
const out = [];
(ta || []).forEach((g, i) => { if (g && g[1] && g[1].length) out.push({ key: 'ta' + i, label: String(g[0]), kind: 'img', items: g[1] }); });
(mine || []).forEach((g, i) => { if (g && g[1] && g[1].length) out.push({ key: 'mn' + i, label: '\u6211\u7684\u00b7' + String(g[0]), kind: 'img', items: g[1] }); });
out.push({ key: 'em', label: 'emoji \u8d34\u7eb8', kind: 'emoji', items: feedStickerEmojiPool() });
return out;
}
let feedStickerCard = null;
let feedStickerCur = '';
function feedStickerItems() {
let cid = 'x';
try { cid = (window.__activeCid || 'default') + ''; } catch (e) {}
const ck = (feedStickerCur || '') + '@' + cid + '@' + feedStickerLibRev();
if (stkItemsCache.has(ck)) return stkItemsCache.get(ck);
const groups = feedStickerGroups();
let out;
if (!feedStickerCur) {
out = [];
groups.forEach(g => g.items.forEach(v => out.push({ kind: g.kind, v: v })));
} else {
const g = groups.find(x => x.key === feedStickerCur);
out = g ? g.items.map(v => ({ kind: g.kind, v: v })) : [];
}
stkItemsCache.set(ck, out);
return out;
}
function feedRenderStickerBar() {
const bar = document.getElementById('feed-sticker-groups');
if (!bar) return;
bar.innerHTML = '';
const groups = feedStickerGroups();
const total = groups.reduce((n, g) => n + g.items.length, 0);
const chips = [['', '\u5168\u90e8' + total]].concat(groups.map(g => [g.key, g.label + g.items.length]));
chips.forEach(pair => {
const key = pair[0], label = pair[1];
const c = document.createElement('span');
c.className = 'emoji-g-chip' + ((feedStickerCur || '') === key ? ' sel' : '');
c.textContent = label;
c.addEventListener('click', (e) => {
e.stopPropagation();
feedStickerCur = (feedStickerCur === key ? '' : key);
feedRenderStickerBar();
feedRenderStickerList();
});
bar.appendChild(c);
});
bar.hidden = groups.length <= 1;   // 只有 emoji 一组时不显示胶囊栏
}
const feedStickerImgPool = new Map();   // 稳定身份 -> [img 节点]（重写前收、重建时取，跨渲染存活）
const FS_IMG_POOL_MAX = 160, FS_IMG_POOL_PER_KEY = 8;
function feedStickerPoolKey(src) {
try { if (window.ccMediaCardIdent) return window.ccMediaCardIdent(src); } catch (e) {}
return typeof src === 'string' ? src : String(src);
}
function feedStickerTrim() {
let total = 0;
feedStickerImgPool.forEach(list => { total += list.length; });
if (total <= FS_IMG_POOL_MAX) return;
feedStickerImgPool.forEach((list, k) => { if (total > FS_IMG_POOL_MAX) { total -= list.length; feedStickerImgPool.delete(k); } });
}
function feedStickerHarvest(list) {
if (!list) return;
try {
const imgs = list.querySelectorAll('img');
for (let i = 0; i < imgs.length; i++) {
const im = imgs[i];
const k = (im.dataset && im.dataset.emojiKey) || '';
if (!k || im.__pooled) continue;
im.__pooled = true;
let arr = feedStickerImgPool.get(k);
if (!arr) { arr = []; feedStickerImgPool.set(k, arr); }
if (arr.length < FS_IMG_POOL_PER_KEY) arr.push(im);
}
feedStickerTrim();
} catch (e) {}
}
function feedStickerNewImg() {
const img = document.createElement('img');
img.alt = '\u8d34\u7eb8';
img.decoding = 'async';   // #435 口径：大 dataURL 解码不占主线程渲染帧
return img;
}
function feedStickerImg(src) {
const k = feedStickerPoolKey(src);
let img = null;
const arr = feedStickerImgPool.get(k);
if (arr && arr.length) {
img = arr.pop();
if (!arr.length) feedStickerImgPool.delete(k);
img.__pooled = false;
}
if (!img && window.mochiEmojiLazyAdopt) {
try {
const got = window.mochiEmojiLazyAdopt(src);
if (got && got.dataset && got.dataset.emojiKey === k) img = got; // 身份不符＝聊天侧新建的，不要
} catch (e) {}
}
if (!img) img = feedStickerNewImg();
try {
img.dataset.emojiKey = k;
if (img.dataset && img.dataset.src) {
img.__emojiLazySrc = img.dataset.src;
img.removeAttribute('data-src');
}
} catch (e) {}
return img;
}
let feedStickerObserver = null;
let feedStickerObserverOk = false;
function feedStickerEnsureObserver(root) {
if (feedStickerObserverOk) return feedStickerObserver;
feedStickerObserverOk = true;
if (!root || !('IntersectionObserver' in window)) { feedStickerObserver = null; return null; }
try {
feedStickerObserver = new IntersectionObserver((entries) => {
for (let i = 0; i < entries.length; i++) {
const en = entries[i];
if (!en.isIntersecting) continue;
feedStickerLoad(en.target);
}
}, { root, rootMargin: '120px 0px' });
} catch (e) { feedStickerObserver = null; }
return feedStickerObserver;
}
function feedStickerLoad(img) {
if (!img) return;
const src = img.__fsSrc;
if (!src || img.getAttribute('src')) return;
if (window.mochiEmojiLazyEnqueue) {
try { window.mochiEmojiLazyEnqueue(img, src); return; } catch (e) {}
}
try { img.src = src; } catch (e) {}   // 无聊天侧机制：即时补 src 兜底（行为不减）
}
function feedStickerAttach(img, root, src) {
if (!img || img.getAttribute('src')) return;
img.__fsSrc = src;
const ob = feedStickerEnsureObserver(root);
if (ob) { try { ob.observe(img); return; } catch (e) {} }
feedStickerLoad(img);   // 无 IO 的浏览器：即时补 src 兜底（与聊天面板同口径）
}
function feedStickerWarmTokens(items) {
if (!window.mochiEmojiWarmGroupTokens) return;
const arr = [];
for (let i = 0; i < items.length; i++) { if (items[i].kind !== 'emoji') arr.push(items[i].v); }
try { window.mochiEmojiWarmGroupTokens(arr); } catch (e) {}
}
function feedStickerSigTarget(items) {
let cid = 'x';
try { cid = (window.__activeCid || 'default') + ''; } catch (e) {}
let sig = cid + '|' + (feedStickerCur || '') + '|' + items.length;
const ident = (typeof window.ccMediaCardIdent === 'function') ? window.ccMediaCardIdent : null;
let tot = 0, mix = 0;
for (let i = 0; i < items.length; i++) {
const v = items[i].v;
const k = ident ? ident(typeof v === 'string' ? v : String(v)) : String(v);
tot += k.length;
mix = (mix * 31 + k.charCodeAt(0) + k.charCodeAt(k.length - 1)) | 0;   // 逐身份 O(1) 混合：中间某张被换成等长身份也撞不开签名
}
sig += '|' + tot + '|' + mix;
if (items.length) {
const f = items[0].v, l = items[items.length - 1].v;
sig += '|' + (ident ? ident(String(f)) : String(f)) + '|' + (ident ? ident(String(l)) : String(l));
}
return sig;
}
let feedStickerRenderSig = '';
function feedRenderStickerList() {
const list = document.getElementById('feed-sticker-list');
if (!list) return;
const items = feedStickerItems();
const sig = feedStickerSigTarget(items);
const grid0 = list.firstElementChild;
let imgN = 0;
for (let i = 0; i < items.length; i++) { if (items[i].kind !== 'emoji') imgN++; }
if (sig && sig === feedStickerRenderSig && grid0 && grid0.classList.contains('emoji-grid') &&
grid0.childElementCount === items.length && grid0.querySelectorAll('img').length === imgN) {
return;
}
feedStickerHarvest(list);   // #931 整格重写前先把旧 img 收进回收池（同身份节点下一轮直接取回）
list.innerHTML = '';
if (!items.length) {
feedStickerRenderSig = '';
list.innerHTML = '<div class="ta-empty">\u6682\u65e0\u8d34\u7eb8\uff0c\u8bf7\u5230\u81ea\u5b9a\u4e49\u5b57\u5361 \u2192 \u8868\u60c5\u5305 \u4e0a\u4f20</div>';
return;
}
const grid = document.createElement('div');
grid.className = 'emoji-grid';
items.forEach((it, idx) => {
const d = document.createElement('div');
d.className = 'emoji-item';
d.dataset.stkKind = it.kind;
d.dataset.stkIdx = String(idx);
grid.appendChild(d);
if (it.kind === 'emoji') {
const sp = document.createElement('span');
sp.className = 'feed-sticker-emoji';
sp.textContent = it.v;
d.appendChild(sp);
} else {
const img = feedStickerImg(it.v);
d.appendChild(img);
feedStickerAttach(img, list, it.v);
}
});
grid.addEventListener('click', (e) => {
const d = e.target && e.target.closest ? e.target.closest('.emoji-item') : null;
if (!d || !grid.contains(d)) return;
e.stopPropagation();
const pid = feedStickerCard ? feedStickerCard.dataset.pid : '';
const it = items[Number(d.dataset.stkIdx)];
if (!it) return;
if (it.kind === 'emoji') feedPickStickerPos(pid, '', it.v);
else feedPickStickerPos(pid, it.v);
});
list.appendChild(grid);
feedStickerRenderSig = sig;   // #931 只记「确实按本轮 items 建完」的那一次
feedStickerWarmTokens(items);   // #931 令牌交给媒体池批量预热（不等逐图排队单读）
}
function openFeedStickerPanel(pid) {
if (!feedStickerCard) {
feedStickerCard = document.createElement('div');
feedStickerCard.id = 'feed-sticker-card';
feedStickerCard.className = 'poke-card emoji-card';
feedStickerCard.style.position = 'fixed';
feedStickerCard.style.left = '8px';
feedStickerCard.style.right = '8px';
feedStickerCard.style.bottom = '10px';
feedStickerCard.style.maxHeight = '46vh';
feedStickerCard.style.zIndex = '3000';
feedStickerCard.hidden = true;
feedStickerCard.innerHTML =
'<div class="emoji-head">' +
'<div class="emoji-tabs"><span class="emoji-tab sel">选个贴纸贴上去</span></div>' +
'<button class="poke-card-close" data-fsc="1">\u2715</button>' +
'</div>' +
'<div class="emoji-groups" id="feed-sticker-groups"></div>' +
'<div class="poke-card-scroll" style="min-height:100px;max-height:36vh" id="feed-sticker-list"></div>';
document.body.appendChild(feedStickerCard);
feedStickerCard.querySelector('[data-fsc]').addEventListener('click', () => { feedStickerCard.hidden = true; });
feedStickerCard.addEventListener('click', (e) => { if (e.target === feedStickerCard) feedStickerCard.hidden = true; });
}
feedStickerCard.dataset.pid = pid;
feedStickerCard.hidden = false;
feedStickerCur = '';           // 每次打开回「全部」
feedRenderStickerBar();
feedRenderStickerList();
}
function feedRandStickerPos() {
return { x: Math.round(6 + Math.random() * 74), y: Math.round(6 + Math.random() * 70) };
}
let feedPickCtx = null;
function feedCancelPickSticker() {
if (!feedPickCtx) return;
const ctx = feedPickCtx;
feedPickCtx = null;
if (ctx.timer) clearInterval(ctx.timer);
ctx.box.removeEventListener('click', ctx.onPick, true);
ctx.box.classList.remove('feed-sticker-picking');
if (ctx.blank && ctx.box.parentNode) ctx.box.parentNode.removeChild(ctx.box);
if (ctx.hint && ctx.hint.parentNode) ctx.hint.parentNode.removeChild(ctx.hint);
}
function feedEnsureStickerBox(post) {
const got = post.querySelector('.feed-imgs');
if (got) return { box: got, blank: false };
const box = document.createElement('div');
box.className = 'feed-imgs feed-imgs-blank';
const content = post.querySelector('.feed-content');
if (content && content.parentNode) content.parentNode.insertBefore(box, content.nextSibling);
else post.appendChild(box);
return { box: box, blank: true };
}
function feedPickStickerPos(pid, src, emoji) {
feedCancelPickSticker();
const post = feedPostEl(pid);
const made = post ? feedEnsureStickerBox(post) : null;
const box = made ? made.box : null;
if (!box) { addFeedSticker(pid, { src: src, emoji: emoji }); return; }
feedStickerCard.hidden = true;
box.classList.add('feed-sticker-picking');
const hint = document.createElement('div');
hint.className = 'feed-pick-hint';
hint.innerHTML = '<span>📍 点击照片选贴纸位置</span><button type="button">取消</button>';
hint.querySelector('button').addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); feedCancelPickSticker(); });
box.parentNode.insertBefore(hint, box);
const onPick = (e) => {
e.preventDefault(); e.stopPropagation();
if (!box.isConnected) { feedCancelPickSticker(); return; }
const r = box.getBoundingClientRect();
const x = Math.round(Math.min(90, Math.max(4, ((e.clientX - r.left) / Math.max(1, r.width)) * 100)));
const y = Math.round(Math.min(90, Math.max(6, ((e.clientY - r.top) / Math.max(1, r.height)) * 100)));
feedCancelPickSticker();
addFeedSticker(pid, { src: src, emoji: emoji, x: x, y: y });
};
box.addEventListener('click', onPick, true);
const timer = setInterval(() => { if (!box.isConnected) feedCancelPickSticker(); }, 250);
feedPickCtx = { box, onPick, hint, timer, blank: made.blank };
}
function addFeedSticker(pid, st) {
const list = load();
const p = list.find(x => x.id === pid);
if (!p) { toast('这条动态不存在了'); return; }
p.stickers = Array.isArray(p.stickers) ? p.stickers : [];
const pos = (st && Number.isFinite(Number(st.x)) && Number.isFinite(Number(st.y)))
? { x: Math.min(92, Math.max(0, Math.round(Number(st.x)))), y: Math.min(92, Math.max(0, Math.round(Number(st.y)))) }
: feedRandStickerPos();
const cid = p.owner || 'default';
const cfg = feedCfgFor(cid);
const rec = { src: (st && st.src) || '', emoji: (st && st.emoji) || '', x: pos.x, y: pos.y, ts: Date.now(), role: 'me', owner: 'me', authorName: feedUserName() };
if (Math.random() * 100 < cfg.commentProb) rec.owed = 1;
p.stickers.push(rec);
save(list);
refreshPostCard(pid);
feedStickerTokUpgrade(pid, rec);
if (rec.owed === 1) {
feedTaStickerReply(pid, cid, cfg, (cfg.commentSpeedMin + Math.random() * Math.max(1, cfg.commentSpeedMax - cfg.commentSpeedMin)) * 1000, 0);
}
}
function feedTaStickerReply(pid, cid, cfg, delay, tries) {
setTimeout(() => {
poolReadyFor(cid, function () {
const l2 = load();
const p2 = l2.find(x => x.id === pid);
if (!p2) {
if ((tries || 0) < 2) { feedTaStickerReply(pid, cid, cfg, 1500, (tries || 0) + 1); return; }
try { window.__feedStickerReplyMiss = (window.__feedStickerReplyMiss || 0) + 1; } catch (eM) {}
return;
}
p2.stickers = Array.isArray(p2.stickers) ? p2.stickers : [];
const taSt = feedTaPickSticker();
const pos2 = feedRandStickerPos();
const nm = p2.taName || taFeedNameFor(cid);
const rec2 = { src: taSt.src || '', emoji: taSt.emoji || '', x: pos2.x, y: pos2.y, ts: Date.now(), role: 'ta', owner: cid, authorName: nm };
p2.stickers.push(rec2);
for (let si = p2.stickers.length - 2; si >= 0; si--) {
const sOld = p2.stickers[si];
if (sOld && (sOld.role || sOld.owner) === 'me') { sOld.owed = 0; break; }
}
save(l2);
refreshPostCard(pid);
feedStickerTokUpgrade(pid, rec2);
addNotice('comment', pid, nm + ' 在配图上贴了一张贴纸', cid);
try { window.__feedStickerReplyFired = (window.__feedStickerReplyFired || 0) + 1; } catch (eF) {}
});
}, delay);
}
const FEED_SESSION_START = Date.now();
const stickerDebtDoneFor = new Set();
function feedStickerDebtCheck() {
try {
const list = load();
if (!Array.isArray(list) || !list.length) return;
const today = feedToday();
list.forEach(function (p) {
if (!p || !p.id || stickerDebtDoneFor.has(p.id)) return;
const ss = Array.isArray(p.stickers) ? p.stickers : [];
if (!ss.length) return;
const last = ss[ss.length - 1];
if (!last || (last.role || last.owner) !== 'me') return;
if (last.owed !== 1) return;
const ts = Number(last.ts || 0);
if (!(ts > 0) || ts >= FEED_SESSION_START) return;
const d = new Date(ts);
if ((d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate()) !== today) return;
const cid = p.owner || 'default';
const cfg = feedCfgFor(cid);
stickerDebtDoneFor.add(p.id);
try { window.__feedStickerDebtFired = (window.__feedStickerDebtFired || 0) + 1; } catch (eD) {}
const waitMin = Math.max(1, Number(cfg.commentSpeedMin) || 1);
const waitMax = Math.max(waitMin, Number(cfg.commentSpeedMax) || waitMin);
const wait = Math.max(1200, (waitMin + Math.random() * (waitMax - waitMin)) * 1000 - (Date.now() - ts));
feedTaStickerReply(p.id, cid, cfg, wait, 0);
});
} catch (eS) {}
}
function feedStickerTokUpgrade(pid, rec) {
if (!rec || !isSnapPayload(rec.src)) return;
const inline = rec.src;
feedTokImgs([inline]).then(function (tk) {
const t = tk && tk[0];
if (!t || t === inline || rec.src !== inline) return;
rec.src = t;
try {
const l = load();
const p = l.find(function (x) { return x.id === pid; });
if (p) { save(l); refreshPostCard(pid); }
} catch (e) {}
}).catch(function () {});
}
function feedTaPickSticker() {
const saved = comStickerTab;
comStickerTab = 'ta';
const g = comStickerGroups();
comStickerTab = saved;
const srcs = [];
g.forEach(x => (x[1] || []).forEach(s => srcs.push(s)));
if (srcs.length && Math.random() < 0.7) return { src: srcs[Math.floor(Math.random() * srcs.length)] };
const em = feedStickerEmojiPool();
return { emoji: em[Math.floor(Math.random() * em.length)] };
}
function removeFeedSticker(pid, i) {
if (!window.openModal) return;
window.openModal('撤回这张贴纸？', '', () => {
const list = load();
const p = list.find(x => x.id === pid);
if (!p || !p.stickers || !p.stickers[i]) return;
p.stickers.splice(i, 1);
save(list);
refreshPostCard(pid);
}, { noInput: true });
}
function feedMemoryPost() {
const now = new Date();
const mmdd = (now.getMonth() + 1) + '-' + now.getDate();
let best = null;
feedSortedAll().forEach(p => {
const d = new Date(p.ts);
if (d.getFullYear() >= now.getFullYear()) return;
if ((d.getMonth() + 1) + '-' + d.getDate() !== mmdd) return;
if (!best || p.ts > best.ts) best = p;
});
return best;
}
function feedMemDismissed() {
try { return store.get('feed-mem-dismiss') === new Date().toDateString(); } catch (e) { return false; }
}
function feedMemBannerHtml(p) {
const y = new Date(p.ts).getFullYear();
const txt = String(p.content || '').replace(/\s+/g, ' ').trim().slice(0, 60);
const th = (p.imgs && p.imgs[0]) || p.img || '';
return '<div class="feed-mem-card glass" id="feed-mem-card" data-pid="' + esc(p.id) + '">' +
'<div class="feed-mem-label">📅 回忆闪回 · ' + y + ' 年的今天</div>' +
'<div class="feed-mem-body">' + (th ? '<img src="' + attrEsc(th) + '" alt="">' : '') + '<span>' + esc(txt || '（图片动态）') + '</span></div>' +
'<button class="feed-mem-dismiss" type="button">✕</button></div>';
}
function revealFeedPost(pid) {
const all = feedSortedAll();
const hit = all.find(p => p.id === pid);
if (!hit) return;
feedRangeKey = feedBucketKeyFor(hit.ts);
render();
const posts = feedMainPosts;
const idx = posts.findIndex(p => p.id === pid);
if (idx < 0) return;
if (idx >= feedShownMain) render(idx + 20);
const el = feedMainPostEl(pid); // #1406：只在主列表里找，别命中隐藏的同名卡片
if (!el) return;
try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { try { el.scrollIntoView(); } catch (e2) {} }
el.classList.add('feed-hl');
setTimeout(() => el.classList.remove('feed-hl'), 2400);
}
function feedPostEl(pid) {
const all = document.getElementById('page-feed-all');
const scope = all && !all.hidden ? document.getElementById('feed-all-list') : document;
return scope ? scope.querySelector('[id="feed-post-' + pid + '"]') : null;
}
function refreshPostCard(pid, preload) {
const el = feedPostEl(pid);
if (!el) { renderVisible(); return; }
const p = (preload && preload.id === pid) ? preload : load().find(x => x.id === pid);
if (!p) { renderVisible(); return; }
const html = el.closest('#feed-all-list') ? postCardHtmlAll(p) : postCardHtml(p, partnerName());
const wrap = document.createElement('div');
wrap.innerHTML = html;
const fresh = wrap.firstElementChild;
if (!fresh || fresh.id !== 'feed-post-' + pid) { renderVisible(); return; }
el.replaceWith(fresh);
bindEvents(fresh);
}
function bindEvents(listEl) {
feedBindMoreBtn(listEl);
listEl.querySelectorAll('.feed-head-av').forEach(av => av.addEventListener('click', (e) => {
e.stopPropagation();
openFeedAll(av.dataset.owner, av.dataset.role === 'me' ? 'me' : 'ta');
}));
bindFeedImageClicks(listEl);
listEl.querySelectorAll('.feed-del').forEach(b => b.addEventListener('click', (e) => {
e.stopPropagation();
deletePostConfirm(b.dataset.id);
}));
listEl.querySelectorAll('.feed-expand').forEach(b => b.addEventListener('click', (e) => {
e.stopPropagation();
const body = b.parentNode ? b.parentNode.querySelector('.feed-body') : null;
if (!body) return;
const clamped = body.classList.toggle('feed-clamp');
body.classList.toggle('feed-open', !clamped);
b.textContent = clamped ? '展开全文' : '收起';
}));
listEl.querySelectorAll('.feed-act[data-like]').forEach(b => b.addEventListener('click', () => {
const list = load();
const p = list.find(x => x.id === b.dataset.like);
if (!p) return;
p.likes = p.likes || [];
const nm = feedUserName();
const i = p.likes.indexOf(nm);
const wasMe = i >= 0;
if (wasMe) p.likes.splice(i, 1); else p.likes.push(nm);
save(list);
refreshPostCard(b.dataset.like, p);
if (!wasMe && (p.role || p.by) === 'me' && Math.random() * 100 < feedCfgFor(p.owner || 'default').likeback) {
const cfg = feedCfgFor(p.owner || 'default');
setTimeout(() => {
const list2 = load();
const p2 = list2.find(x => x.id === p.id);
if (!p2) return;
p2.likes = p2.likes || [];
if (p2.likes.indexOf(p2.taName || taFeedNameFor(p2.owner || 'default')) < 0) p2.likes.push(p2.taName || taFeedNameFor(p2.owner || 'default'));
save(list2);
refreshPostCard(p.id, p2);
addNotice('like', p2.id, (p2.taName || taFeedNameFor(p2.owner || 'default')) + ' 赞了你的动态', p2.owner || 'default');
}, (cfg.likeSpeedMin + Math.random() * Math.max(1, cfg.likeSpeedMax - cfg.likeSpeedMin)) * 1000);
}
}));
listEl.querySelectorAll('.feed-act[data-comment]').forEach(b => b.addEventListener('click', () => {
showCommentBar(b.dataset.comment);
}));
listEl.querySelectorAll('.feed-act[data-sticker]').forEach(b => b.addEventListener('click', (e) => {
e.stopPropagation();
openFeedStickerPanel(b.dataset.sticker);
}));
listEl.querySelectorAll('.feed-sticker[data-sticker-del]').forEach(el2 => el2.addEventListener('click', (e) => {
e.stopPropagation();
const parts = String(el2.dataset.stickerDel).split('|');
removeFeedSticker(parts[0], parseInt(parts[1], 10));
}));
const memCard = listEl.querySelector('.feed-mem-card');
if (memCard) {
memCard.addEventListener('click', (e) => {
if (e.target && e.target.closest && e.target.closest('.feed-mem-dismiss')) return;
revealFeedPost(memCard.dataset.pid);
});
const dis = memCard.querySelector('.feed-mem-dismiss');
if (dis) dis.addEventListener('click', (e) => {
e.stopPropagation();
try { store.set('feed-mem-dismiss', new Date().toDateString()); } catch (err) {}
memCard.remove();
});
}
listEl.querySelectorAll('.feed-act[data-fav]').forEach(b => b.addEventListener('click', () => {
const pid = b.dataset.fav;
const list = load();
const p = list.find(x => x.id === pid);
if (!window.addMyFavItem) { toast('收藏功能暂不可用'); return; }
if (!p) { toast('未找到这条动态'); return; }
const isMine = (p.role || p.by) === 'me';
const ok = window.addMyFavItem({
kind: 'feed',
text: p.content || '',
imgs: (p.imgs || []).slice(),
ts: p.ts || Date.now(),
side: isMine ? 'out' : 'in'
});
toast(ok ? '已收藏这条动态' : '这条动态已收藏过');
refreshPostCard(pid); // 刷新收藏按钮高亮态
}));
listEl.querySelectorAll('.feed-comment').forEach(c => c.addEventListener('click', () => {
const pid = c.dataset.c;
const ci = Number(c.dataset.ci);
const list = load();
const p = list.find(x => x.id === pid);
if (!p || !p.comments || !p.comments[ci] || (p.comments[ci].role || p.comments[ci].by) === 'me') return;
showCommentBar(pid, { pid: pid, ci: ci });
}));
listEl.querySelectorAll('.feed-reply').forEach(rEl => rEl.addEventListener('click', (e) => {
e.stopPropagation();
const wrap = rEl.closest('.feed-comment');
if (!wrap) return;
const pid = wrap.dataset.c;
const ci = Number(rEl.dataset.ci);
const ri = Number(rEl.dataset.ri);
const list = load();
const p = list.find(x => x.id === pid);
const tc = p && p.comments && p.comments[ci];
const tr = tc && tc.replies && tc.replies[ri];
if (!tr || (tr.role || tr.by) === 'me') return;
showCommentBar(pid, { pid: pid, ci: ci, ri: ri });
}));
}
const comBar = document.getElementById('feed-comment-bar');
const comInput = document.getElementById('feed-comment-input');
const comSend = document.getElementById('feed-comment-send');
const comSticker = document.getElementById('feed-comment-sticker');
const comImg = document.getElementById('feed-comment-img');
if (comImg && window.mochiFilePickSurface) window.mochiFilePickSurface(comImg, { id: 'feed-com-tap', accept: 'image/*', owner: 'mochi-com-img-pick' });
if (comInput) comInput.dataset.ceDone = '1';
let comPid = null;
let comReplyTarget = null; // v3.5.58：回复模式 { pid, ci }
let comImgData = []; // 评论携带的图片（dataURL），不塞进输入框文本（避免乱码）
function renderComPv() {
const pv = document.getElementById('feed-comment-pv');
if (!pv) return;
pv.innerHTML = '';
comImgData.forEach((d, i) => {
const span = document.createElement('span');
span.className = 'feed-pv feed-pv-sm';
const img = document.createElement('img');
img.src = d;
img.alt = '';
const delBtn = document.createElement('button');
delBtn.className = 'feed-preview-del';
delBtn.dataset.i = i;
delBtn.textContent = '✕';
span.appendChild(img);
span.appendChild(delBtn);
pv.appendChild(span);
});
pv.hidden = comImgData.length === 0;
pv.querySelectorAll('.feed-preview-del').forEach(b => b.addEventListener('click', () => {
comImgData.splice(parseInt(b.dataset.i, 10), 1);
renderComPv();
}));
}
function feedCommentBarAdopt() {
if (!comBar) return;
const all = document.getElementById('page-feed-all');
const host = all && !all.hidden ? all : document.getElementById('page-feed');
if (!host || comBar.parentNode === host) return;
host.appendChild(comBar);
const panel = document.getElementById('feed-comment-panel');
if (panel) host.appendChild(panel);
}
function showCommentBar(pid, replyTarget) {
feedCommentBarAdopt();
comPid = pid;
comReplyTarget = replyTarget || null;
comImgData = [];
if (comBar) comBar.hidden = false;
if (comInput) {
comInput.value = '';
let rpName = partnerName();
if (replyTarget) {
try {
const lst = load();
const pp = lst.find(x => x.id === pid);
const tc = pp && pp.comments && pp.comments[replyTarget.ci];
if (tc) {
if (tc.authorName) rpName = tc.authorName;
const tr = replyTarget.ri != null && tc.replies ? tc.replies[replyTarget.ri] : null;
if (tr && tr.authorName) rpName = tr.authorName;
}
} catch (e) {}
}
comInput.placeholder = replyTarget ? '回复 ' + rpName + '…' : '评论…';
setTimeout(() => comInput.focus(), 60);
}
renderComPv();
const panel = document.getElementById('feed-comment-panel');
if (panel && !panel.hidden) panel.hidden = true;
}
function hideCommentBar() {
if (comBar) comBar.hidden = true;
if (comInput) { comInput.value = ''; comInput.placeholder = '评论…'; }
comPid = null;
comReplyTarget = null;
comImgData = [];
renderComPv();
const panel = document.getElementById('feed-comment-panel');
if (panel) panel.hidden = true;
}
function compressCommentImg(src, maxSide) {
if (!window.mochiImgCompressTo) { toast('图片处理组件没加载上（缓存过旧或离线），请重新打开页面再试'); return Promise.resolve(null); }
return window.mochiImgCompressTo(src, { maxSide: maxSide, mime: 'image/png', tag: 'feed-cmt' });
}
let comStickerPanel = null;
let comStickerTab = 'ta';   // 'ta' | 'mine'
let comStickerCur = '';     // 当前分组
function comStickerGroups() {
if (comStickerTab === 'em') return [['emoji \u8868\u60c5', FEED_STICKER_EMOJI]];
const onlyData = (groups) => (groups || [])
.map(([n, a]) => [n, (a || []).filter(s => typeof s === 'string' && (s.indexOf('data:') === 0 || (window.mochiMediaIsToken && window.mochiMediaIsToken(s))))])
.filter(([, a]) => a.length);
if (comStickerTab === 'ta') return onlyData((window.getMediaGroups && window.getMediaGroups('sticker')) || []);
try {
if (window.getMyEmojiGroups) {
const g = window.getMyEmojiGroups();
if (Array.isArray(g) && g.length) return onlyData(g);
}
} catch (e) {}
try {
const v = JSON.parse(window.xyStore('xy-home-v2').get('my-emoji-groups') || 'null');
return Array.isArray(v) ? onlyData(v) : [];
} catch (e) { return []; }
}
function openComStickerPanel() {
const host = document.getElementById('feed-comment-panel');
if (!host) return;
host.hidden = false;
if (!comStickerPanel) {
comStickerPanel = document.createElement('div');
comStickerPanel.className = 'poke-card emoji-card';
comStickerPanel.style.position = 'absolute';
comStickerPanel.style.top = 'auto';
comStickerPanel.style.bottom = '0';
comStickerPanel.style.left = '0';
comStickerPanel.style.right = '0';
comStickerPanel.style.maxHeight = '46vh';
comStickerPanel.style.padding = '12px 14px';
comStickerPanel.innerHTML =
'<div class="emoji-head">' +
'<div class="emoji-tabs">' +
'<button class="emoji-tab sel" data-cs-tab="ta">TA \u7684\u8868\u60c5\u5305</button>' +
'<button class="emoji-tab" data-cs-tab="mine">\u6211\u7684\u8868\u60c5\u5305</button>' +
'<button class="emoji-tab" data-cs-tab="em">emoji \u8868\u60c5</button>' +
'</div>' +
'<button class="poke-card-close" data-cs="1">\u2715</button>' +
'</div>' +
'<div class="emoji-groups" id="com-sticker-groups"></div>' +
'<div class="poke-card-scroll" style="min-height:100px;max-height:34vh" id="com-sticker-list"></div>';
host.appendChild(comStickerPanel);
function closeComSticker() {
comStickerPanel.hidden = true;
host.hidden = true;
}
comStickerPanel.querySelector('[data-cs]').addEventListener('click', (e) => { e.stopPropagation(); closeComSticker(); });
comStickerPanel.addEventListener('click', (e) => { if (e.target === comStickerPanel) closeComSticker(); });
comStickerPanel.querySelectorAll('[data-cs-tab]').forEach(tb => tb.addEventListener('click', (e) => {
e.stopPropagation();
comStickerTab = tb.getAttribute('data-cs-tab');
comStickerCur = '';
comStickerPanel.querySelectorAll('[data-cs-tab]').forEach(x => x.classList.toggle('sel', x === tb));
renderComStickerBar();
renderComStickerList();
try { tb.blur(); } catch (err) {}
}));
}
function renderComStickerBar() {
const groupsBar = document.getElementById('com-sticker-groups');
if (!groupsBar) return;
groupsBar.innerHTML = '';
const groups = comStickerGroups();
if (comStickerCur && !groups.some(g => g[0] === comStickerCur)) comStickerCur = '';
const chips = groups.filter(g => g[1].length).map(g => [g[0], g[0] + g[1].length]);
chips.forEach(([val, label]) => {
const c = document.createElement('span');
c.className = 'emoji-g-chip' + (comStickerCur === val ? ' sel' : '');
c.textContent = label;
c.addEventListener('click', (e) => {
e.stopPropagation();
comStickerCur = (comStickerCur === val ? '' : val);
renderComStickerList();
});
groupsBar.appendChild(c);
});
}
function renderComStickerList() {
const list = document.getElementById('com-sticker-list');
if (!list) return;
list.innerHTML = '';
const groups = comStickerGroups();
if (!groups.length) {
list.innerHTML = '<div class="ta-empty">\u6682\u65e0\u8868\u60c5\u5305\uff0c\u8bf7\u5230\u81ea\u5b9a\u4e49\u5b57\u5361 \u2192 \u8868\u60c5\u5305 \u4e0a\u4f20</div>';
return;
}
const isEmoji = comStickerTab === 'em';
if (!comStickerCur && !isEmoji) {
list.innerHTML = '<div class="emoji-empty">\u70b9\u51fb\u4e0a\u65b9\u5206\u7ec4\u67e5\u770b\u8868\u60c5\u5305</div>';
return;
}
const g = isEmoji ? groups[0] : groups.find(x => x[0] === comStickerCur);
if (!g || !g[1].length) { list.innerHTML = '<div class="ta-empty">\u8be5\u5206\u7ec4\u6682\u65e0\u8868\u60c5\u5305</div>'; return; }
const h = document.createElement('div');
h.className = 'cc-group-header';
h.innerHTML = '<span class="ccg-name">' + esc(g[0]) + '</span><span class="ccg-count">' + g[1].length + '</span>';
list.appendChild(h);
const grid = document.createElement('div');
grid.className = isEmoji ? 'emoji-grid emoji-grid-text emoji-grid-emoji' : 'emoji-grid'; // 复用聊天 4 列网格样式
g[1].forEach(src => {
const d = document.createElement('div');
if (isEmoji) {
d.className = 'emoji-item emoji-text-item';
d.textContent = src;
d.addEventListener('click', (e) => {
e.stopPropagation();
if (comInput) comInput.value = (comInput.value || '') + src;
});
grid.appendChild(d);
return;
}
d.className = 'emoji-item';
const img = document.createElement('img');
img.src = src;
img.alt = '表情';
d.appendChild(img);
d.addEventListener('click', (e) => {
e.stopPropagation();
if (comImgData.length >= 9) { toast('最多附带 9 张图片/表情'); return; }
comImgData.push(src); // 表情包作为图片加入评论（不塞输入框文本）
renderComPv();
comStickerPanel.hidden = true;
const hostEl = document.getElementById('feed-comment-panel');
if (hostEl) hostEl.hidden = true;
if (comInput) comInput.focus();
});
grid.appendChild(d);
});
list.appendChild(grid);
}
let htsHide = false;
try { if (window.xyStore) htsHide = window.xyStore('xy-home-v2').get('hide-ta-sticker') === '1'; } catch (e) {}
const taTabBtn = comStickerPanel.querySelector('[data-cs-tab="ta"]');
if (taTabBtn) taTabBtn.hidden = htsHide;
const defTab = htsHide ? 'mine' : 'ta';
comStickerTab = defTab;
comStickerCur = '';
comStickerPanel.querySelectorAll('[data-cs-tab]').forEach(x => x.classList.toggle('sel', x.getAttribute('data-cs-tab') === defTab));
renderComStickerBar();
renderComStickerList();
comStickerPanel.hidden = false;
}
if (comSticker) comSticker.addEventListener('click', (e) => { e.stopPropagation(); openComStickerPanel(); });
let comImgBusy = false;
if (comImg) {
comImg.addEventListener('click', (e) => {
if (!(e.target && e.target.closest && e.target.closest('input[data-file-pick-surface]'))) e.preventDefault();
e.stopPropagation();
if (comImgBusy) return;
comImgBusy = true;
let settled = false;
const done = () => { if (settled) return; settled = true; comImgBusy = false; };
window.mochiFilePick({
id: 'mochi-com-img-pick', accept: 'image/*',
onFiles: (files) => {
done();
const f = files && files[0];
if (!f) { toast('没有取到图片，请再选一次'); return; }
const reader = new FileReader();
reader.onload = () => {
compressCommentImg(reader.result, 240).then(data => {
if (!data) { toast('图片过大或格式不支持'); return; }
comImgData.push(data);
renderComPv();
if (comInput) comInput.focus();
});
};
reader.onerror = () => toast('图片读取失败，请换一张再试');
reader.readAsDataURL(f);
}
});
});
}
function submitComment() {
const val = comInput ? comInput.value.trim() : '';
const content = (val + (comImgData.length ? (val ? ' ' : '') + comImgData.join(' ') : '')).trim();
if (!content || !comPid) return;
const pid = comPid;
const list = load();
const p = list.find(x => x.id === pid);
if (!p) return;
if (comReplyTarget && p.comments && p.comments[comReplyTarget.ci]) {
const tc = p.comments[comReplyTarget.ci];
tc.replies = tc.replies || [];
const tcOwner = (tc && tc.owner) || p.owner || 'default';
let toName = tc.authorName || (((tc.role || tc.by) === 'me') ? feedUserName() : taFeedNameFor(tcOwner));
if (comReplyTarget.ri != null) {
const tr = tc.replies[comReplyTarget.ri];
if (tr) toName = tr.authorName || ((((tr.role || tr.by) === 'me') ? feedUserName() : taFeedNameFor(tr.owner || tcOwner)));
}
tc.replies.push(stampAuthor({ content: content, ts: Date.now(), to: toName }, activeMe()));
save(list);
const replyCi = comReplyTarget.ci;
hideCommentBar();
refreshPostCard(pid);
const tcfg = feedCfgFor(tcOwner);
if (Math.random() * 100 < tcfg.replyProb) {
const cfg = tcfg;
setTimeout(() => {
poolReadyFor(tcOwner, function () { try {
const list2 = load();
const p2 = list2.find(x => x.id === pid);
if (!p2 || !p2.comments || !p2.comments[replyCi]) return;
p2.comments[replyCi].replies = p2.comments[replyCi].replies || [];
const replyText = pickReplyContent(cfg, tcOwner);
const replies = p2.comments[replyCi].replies;
let myToName = feedUserName();
for (let i = replies.length - 1; i >= 0; i--) {
const x = replies[i];
if ((x.role || x.by) === 'me') { myToName = x.authorName || myToName; break; }
}
replies.push(stampAuthor({ content: replyText, ts: Date.now(), to: myToName }, taAuthorOfCid(tcOwner)));
save(list2);
refreshPostCard(pid);
addNotice('comment', p2.id, taFeedNameFor(tcOwner) + ' 回复了你：' + noticeTextClean(replyText), tcOwner, { ci: replyCi, ri: replies.length - 1 });
} catch (eR) {} });
}, (cfg.replySpeedMin + Math.random() * Math.max(1, cfg.replySpeedMax - cfg.replySpeedMin)) * 1000);
}
return;
}
p.comments = p.comments || [];
const pcfg = feedCfgFor(p.owner || 'default');
const commentText = pickReplyContent(pcfg, p.owner || 'default');
p.comments.push(stampAuthor({ content: content, ts: Date.now(), replies: [] }, activeMe()));
save(list);
hideCommentBar();
refreshPostCard(pid);
if (Math.random() * 100 < pcfg.commentProb) {
const cfg = pcfg;
setTimeout(() => {
poolReadyFor(p.owner || 'default', function () { try {
const list2 = load();
const p2b = list2.find(x => x.id === pid);
if (!p2b) return;
p2b.comments = p2b.comments || [];
const taText = pickReplyContent(cfg, p2b.owner || 'default');
p2b.comments.push(stampAuthor({ content: taText, ts: Date.now(), replies: [] }, taAuthorOf(p2b)));
save(list2);
refreshPostCard(pid);
const taName2 = p2b.taName || taFeedNameFor(p2b.owner || 'default');
const loc = { ci: p2b.comments.length - 1 };
if ((p2b.role || p2.by) === 'me') addNotice('comment', p2b.id, taName2 + ' 评论了你的动态：' + noticeTextClean(taText), p2b.owner || 'default', loc);
else addNotice('comment', p2b.id, taName2 + ' 回复了你的评论：' + noticeTextClean(taText), p2b.owner || 'default', loc);
} catch (eC) {} });
}, (cfg.commentSpeedMin + Math.random() * Math.max(1, cfg.commentSpeedMax - cfg.commentSpeedMin)) * 1000);
}
}
if (comSend) comSend.addEventListener('click', submitComment);
if (comInput) comInput.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); submitComment(); } });
function noticeTextClean(s) {
return String(s || '').replace(/\s*\n\s*/g, ' ').replace(/data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+/g, '[表情包]').replace(/@@m:[0-9a-f]{32}/g, '[表情包]');
}
function notices() { try { return JSON.parse(store.get('feed-notices') || '[]'); } catch (e) { return []; } }
function saveNotices(list) { store.set('feed-notices', JSON.stringify(list)); }
function feedPageVisible() {
return ['page-feed', 'page-feed-all'].some(id => {
const el = document.getElementById(id);
return el && !el.hidden;
});
}
function openFeedPage() {
clearFeedAppUnread();
feedRangeKey = 'week'; // #1406：从桌面进朋友圈先落回「本周」那一页（翻去几个月前是临时的）
render();
renderNoticeBadge();
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const fp = document.getElementById('page-feed');
if (fp) fp.hidden = false;
}
function addNotice(type, pid, text, owner, loc) {
const list = notices();
const item = { type: type, pid: pid, text: text, ts: Date.now(), read: false, owner: owner || '' };
if (loc && loc.ci != null) item.ci = loc.ci;
if (loc && loc.ri != null) item.ri = loc.ri;
list.unshift(item);
if (list.length > 100) list.length = 100;
saveNotices(list);
try { store.set('feed-app-unread', String(feedAppUnread() + 1)); } catch (e) {}
renderNoticeBadge();
if (window.showDeskPopup && !feedPageVisible()) {
const av = owner ? taAvFor(owner) : '';
window.showDeskPopup({ name: '朋友圈', notifyKind: 'feed', text: (window.taFit ? window.taFit(noticeTextClean(text), owner) : noticeTextClean(text)), av: av, avFixed: true, onClick: openFeedPage, isHidden: document.visibilityState === 'hidden' });
} else if (feedPageVisible() && document.visibilityState !== 'hidden') {
let nt = noticeTextClean(text);
if (nt.length > 40) nt = nt.slice(0, 40) + '…';
toast(nt);
}
}
function unreadCount() { return notices().filter(n => !n.read).length; }
function feedAppUnread() { try { return parseInt(store.get('feed-app-unread'), 10) || 0; } catch (e) { return 0; } }
function clearFeedAppUnread() {
try { store.set('feed-app-unread', '0'); } catch (e) {}
renderNoticeBadge();
}
function renderNoticeBadge() {
const b = document.getElementById('feed-badge');
if (b) {
const n = unreadCount();
b.hidden = n === 0;
b.textContent = n > 99 ? '99+' : String(n);
}
const appN = feedAppUnread();
if (window.setDeskBadge) { window.setDeskBadge('feed', appN); }
else {
const ab = document.getElementById('feed-app-badge');
if (ab) {
ab.hidden = appN === 0;
ab.textContent = appN > 99 ? '99+' : String(appN);
}
}
}
function jumpToPost(pid, ci, ri) {
let el = feedMainPostEl(pid);
if (!el) {
const hit = feedSortedAll().find(p => p.id === pid);
if (hit) { feedRangeKey = feedBucketKeyFor(hit.ts); render(); el = feedMainPostEl(pid); }
}
if (!el) return;
let target = el;
if (ci != null && ci !== '') {
const cEl = el.querySelector('.feed-comment[data-ci="' + ci + '"]');
if (cEl) {
const rEl = (ri != null && ri !== '') ? cEl.querySelector('.feed-reply[data-ri="' + ri + '"]') : null;
target = rEl || cEl;
}
}
target.scrollIntoView({ behavior: 'smooth', block: 'center' });
target.classList.remove('feed-flash');
void target.offsetWidth;
target.classList.add('feed-flash');
}
function noticeThumbOf(n, posts) {
try {
if (!n || n.type !== 'comment' || n.ci == null) return '';
const p = (posts || []).find(x => x.id === n.pid);
if (!p || !p.comments || !p.comments[n.ci]) return '';
const src = (n.ri != null && Array.isArray(p.comments[n.ci].replies) && p.comments[n.ci].replies[n.ri])
? p.comments[n.ci].replies[n.ri].content
: p.comments[n.ci].content;
const m = /(?:data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+|@@m:[0-9a-f]{32})/.exec(String(src || ''));
return m ? m[0] : '';
} catch (e) { return ''; }
}
function renderNotices() {
const listEl = document.getElementById('feed-notice-list');
if (!listEl) return;
const list = notices();
const postsForThumbs = load();
const avFor = (n) => { try { const v = n && n.owner ? taAvFor(n.owner) : partnerAv(); return v || ''; } catch (e) { return ''; } };
const avHtml = (data) => data
? '<span class="fn-av"><img src="' + attrEsc(data) + '" alt=""></span>'
: '<span class="fn-av"><svg viewBox="0 0 24 24" fill="none" stroke="#999" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.5-6 8-6s8 2 8 6"/></svg></span>';
listEl.innerHTML = list.length
? list.map(n => {
const ico = n.type === 'like'
? '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" style="width:14px;height:14px"><path d="M12 21s-7.5-4.7-9.3-9A5.3 5.3 0 0112 6.4a5.3 5.3 0 019.3 5.6c-1.8 4.3-9.3 9-9.3 9z"/></svg>'
: n.type === 'comment'
? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="width:14px;height:14px"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>'
: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" style="width:14px;height:14px"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>';
const thumb = noticeThumbOf(n, postsForThumbs);
const thumbHtml = thumb ? '<img class="fn-thumb" src="' + attrEsc(thumb) + '" alt="">' : '';
return '<div class="feed-notice-item' + (n.read ? '' : ' new') + '" data-pid="' + n.pid + '" data-ci="' + (n.ci != null ? n.ci : '') + '" data-ri="' + (n.ri != null ? n.ri : '') + '">' + avHtml(avFor(n)) + '<span class="fn-ico">' + ico + '</span><span class="fn-text">' + (window.taFit ? window.taFit(noticeTextClean(n.text), n.owner) : noticeTextClean(n.text)) + '</span>' + thumbHtml + '<span class="fn-time">' + fmtDT(n.ts) + '</span></div>';
}).join('')
: '<div class="ta-empty">暂时没有新的提醒</div>';
listEl.querySelectorAll('.feed-notice-item').forEach(it => it.addEventListener('click', () => {
document.getElementById('feed-notice-panel').hidden = true;
const ci = it.dataset.ci === '' ? null : Number(it.dataset.ci);
const ri = it.dataset.ri === '' ? null : Number(it.dataset.ri);
jumpToPost(it.dataset.pid, ci, ri);
}));
listEl.querySelectorAll('.fn-thumb').forEach(t => t.addEventListener('click', (e) => {
e.stopPropagation();
if (window.viewChatImage) window.viewChatImage(t.src);
}));
}
const feedInput = document.getElementById('feed-input');
if (feedInput) feedInput.dataset.ceDone = '1';
const pickBtn = document.getElementById('feed-pick-img');
if (pickBtn && window.mochiFilePickSurface) window.mochiFilePickSurface(pickBtn, { id: 'feed-pick-tap', accept: 'image/*', multiple: true, owner: 'dev-feed-pick-img' });
const preview = document.getElementById('feed-preview');
let pickedImgs = [];
const MAX_PICK = 9;
function renderPreview() {
if (!preview) return;
preview.innerHTML = '';
pickedImgs.forEach((d, i) => {
const span = document.createElement('span');
span.className = 'feed-pv';
const img = document.createElement('img');
img.src = d;
img.alt = '';
const delBtn = document.createElement('button');
delBtn.className = 'feed-preview-del';
delBtn.dataset.i = i;
delBtn.textContent = '✕';
span.appendChild(img);
span.appendChild(delBtn);
preview.appendChild(span);
});
preview.hidden = pickedImgs.length === 0;
preview.querySelectorAll('.feed-preview-del').forEach(b => b.addEventListener('click', () => {
pickedImgs.splice(parseInt(b.dataset.i, 10), 1);
renderPreview();
}));
}
if (pickBtn) {
pickBtn.addEventListener('click', () => {
window.mochiFilePick({
id: 'dev-feed-pick-img',
accept: 'image/*',
multiple: true,
onFiles: (files) => {
if (!files.length) return;
if (pickedImgs.length + files.length > MAX_PICK) { toast('最多发布 ' + MAX_PICK + ' 张图片'); }
files.slice(0, MAX_PICK - pickedImgs.length).forEach(f => {
compressImage(f, (dataUrl) => {
if (!dataUrl) return;
pickedImgs.push(dataUrl);
renderPreview();
});
});
}
});
});
}
const coverEl = document.getElementById('feed-cover');
const coverAvEl = document.getElementById('feed-my-av');
const coverNameEl = document.getElementById('feed-my-name');
function pickCoverBg() {
window.mochiFilePick({
id: 'dev-feed-cover-bg',
accept: 'image/*',
onFiles: (files) => {
const f = files && files[0];
if (!f) return;
compressImage(f, (dataUrl) => {
if (!dataUrl) return;
window.activeStore().set('feed-cover-bg', dataUrl);
renderCover();
toast('朋友圈背景已更新');
});
}
});
}
function armCoverLayer(el, layerId, ownerId, hasBg) {
if (!el || !window.mochiFilePickSurface) return;
var layer = null;
try { layer = window.mochiFilePickSurface(el, { id: layerId, accept: 'image/*', owner: ownerId }); } catch (e) {}
if (!layer) return;
try { if (layer.parentNode === el && el.firstChild !== layer) el.insertBefore(layer, el.firstChild); } catch (e) {}
try { layer.style.pointerEvents = hasBg ? 'none' : 'auto'; } catch (e) {}
}
if (coverEl) {
coverEl.addEventListener('click', (e) => {
if (e.target === coverAvEl || coverAvEl && coverAvEl.contains(e.target)) return;
if (e.target === coverNameEl || coverNameEl && coverNameEl.contains(e.target)) return;
if (coverBg()) {
if (window.openModal) {
window.openModal('已设置朋友圈背景', '', (v) => {
if (v === '1') pickCoverBg();
if (v === '2') { window.activeStore().set('feed-cover-bg', ''); renderCover(); toast('已恢复默认背景'); }
}, { noInput: true, pills: [{ label: '更换背景', value: '1' }, { label: '恢复默认', value: '2' }] });
}
} else {
pickCoverBg();
}
});
}
const feedAvPickInput = document.createElement('input');
feedAvPickInput.type = 'file'; feedAvPickInput.accept = 'image/*';
feedAvPickInput.id = 'feed-av-pick';
feedAvPickInput.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:1;margin:0;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;';
document.body.appendChild(feedAvPickInput);
feedAvPickInput.onchange = () => {
const f = feedAvPickInput.files && feedAvPickInput.files[0];
feedAvPickInput.value = ''; // 允许重选同一文件
if (!f) return;
if (!window.mochiImgIngest) { toast('图片处理组件没加载上（缓存过旧或离线），请重新打开页面再试'); return; }
window.mochiImgIngest(f, { maxSide: 256, quality: 0.85, tag: 'feed-av' }).then((r) => {
if (!r || r.st !== 'ok') { toast(window.mochiImgIngestMiss(r, '头像')); return; }
window.activeStore().set('feed-user-avatar', r.data);
renderCover();
toast('朋友圈头像已更新');
});
};
if (coverAvEl) {
if (window.mochiFilePickLabel) window.mochiFilePickLabel(coverAvEl, feedAvPickInput);
if (window.mochiFilePickSurface) window.mochiFilePickSurface(coverAvEl, { id: 'feed-myav-tap', accept: 'image/*', owner: feedAvPickInput });
coverAvEl.addEventListener('click', (e) => {
e.stopPropagation();
var _fb = () => { window.mochiFilePickFire(feedAvPickInput, { onFail: () => toast('无法打开相册，请重试') }); };
if (window.mochiFilePickGuard) window.mochiFilePickGuard(feedAvPickInput, _fb);
else _fb();
});
}
if (coverNameEl) {
coverNameEl.addEventListener('click', (e) => {
e.stopPropagation();
if (window.openModal) {
window.openModal('修改朋友圈昵称', window.activeStore().get('feed-user-name') || window.activeStore().get('lbl-user') || '我', (v) => {
const val = (v || '').trim();
if (val) {
const prev = feedUserName();
window.activeStore().set('feed-user-name', val);
sweepFeedNameSnapshots('me', window.__activeCid || 'default', prev, val);
renderCover();
rerenderFeedAfterRename();
toast('朋友圈昵称已更新');
}
}, { maxlength: 12 });
}
});
}
async function feedTokImgs(arr) {
const raw = (arr || []).slice();
if (!raw.length || !window.mochiMediaTokenize) return raw;
const out = [];
let tok = 0;
for (let i = 0; i < raw.length; i++) {
const u = typeof raw[i] === 'string' ? raw[i].trim() : '';
let t = null;
if (u.indexOf('data:') === 0) { try { t = await window.mochiMediaTokenize(u); } catch (e) {} }
if (t) { tok++; out.push(t); } else out.push(raw[i]);
}
if (!tok) return raw;
let ok = false;
try { ok = await window.mochiMediaFlush(); } catch (e) {}
return ok ? out : raw; // 池未持久＝引用绝不先落库，退回内联原件
}
let _feedPubBusy = false;
async function publish() {
const input = document.getElementById('feed-input');
const content = input ? input.value.trim() : '';
if (!content && !pickedImgs.length) { toast('写点什么再发布吧'); return; }
if (_feedPubBusy) return;
_feedPubBusy = true;
const rawImgs = pickedImgs.slice();
pickedImgs = [];
renderPreview();
if (input) input.value = '';
let imgsArr = rawImgs;
try { imgsArr = await feedTokImgs(rawImgs); } catch (e) {}
_feedPubBusy = false;
const list = load();
const id = 'f_' + Date.now();
const me = activeMe();
const cs = window.activeStore();
const taName = cs.get('lbl-partner') || 'TA';
const taAv = cs.get('avatar-partner') || '';
const post = { id: id, role: 'me', owner: me.owner, authorName: me.authorName, authorAv: '', taName: taName, taAv: '', content: content, imgs: imgsArr, ts: Date.now(), likes: [], comments: [] };
list.unshift(post);
save(list);
renderVisible();
if (!document.getElementById('feed-post-' + id)) {
feedGuardWrite(JSON.stringify(list));
renderVisible();
}
toast('已发布');
const pubCardEl = document.getElementById('feed-publish-card');
if (pubCardEl) pubCardEl.hidden = true;
const allContacts = (window.getContacts && window.getContacts()) || [{ id: 'default' }];
allContacts.forEach(ct => {
const cid = ct && ct.id ? ct.id : 'default';
const ccfg = feedCfgFor(cid);
if (Math.random() * 100 < ccfg.likeProb) {
setTimeout(() => {
const list2 = load();
const p2 = list2.find(x => x.id === id);
if (!p2) return;
p2.likes = p2.likes || [];
const nm = taFeedNameFor(cid);
if (p2.likes.indexOf(nm) < 0) p2.likes.push(nm);
save(list2);
refreshPostCard(id);
addNotice('like', p2.id, nm + ' 赞了你的动态', cid);
}, (ccfg.likeSpeedMin + Math.random() * Math.max(1, ccfg.likeSpeedMax - ccfg.likeSpeedMin)) * 1000);
}
if (Math.random() * 100 < ccfg.commentProb) {
setTimeout(() => {
poolReadyFor(cid, function () { try {
const list2 = load();
const p2 = list2.find(x => x.id === id);
if (!p2) return;
p2.comments = p2.comments || [];
p2.comments.push(stampAuthor({ content: pickReplyContent(ccfg, cid), ts: Date.now(), replies: [] }, taAuthorOfCid(cid)));
save(list2);
refreshPostCard(id);
addNotice('comment', p2.id, taFeedNameFor(cid) + ' 评论了你的动态', cid);
} catch (eF) {} });
}, (ccfg.commentSpeedMin + Math.random() * Math.max(1, ccfg.commentSpeedMax - ccfg.commentSpeedMin)) * 1000);
}
});
allContacts.forEach(ct => {
const cid = ct && ct.id ? ct.id : 'default';
const ccfg = feedCfgFor(cid);
if (Math.random() * 100 < favFeedProbFor(cid)) {
setTimeout(() => {
const list2 = load();
const mine = list2.filter(x => (x.role || x.by) === 'me');
if (!mine.length) return;
const pick = mine[Math.floor(Math.random() * mine.length)];
const f = { kind: 'feed', text: pick.content || '', imgs: (pick.imgs || []).slice(), ts: pick.ts || Date.now() };
const s = window.storeFor(cid);
if (window.xyBigWriteHold(s, 'fav-msgs')) return;
let fav = [];
try { fav = JSON.parse(s.get('fav-msgs') || '[]'); } catch (e) { fav = []; }
if (!Array.isArray(fav)) fav = [];
if (fav.some(x => (x.by || 'me') === 'ta' && (x.kind || 'msg') === 'feed' && x.ts === f.ts)) return;
fav.push(Object.assign({ by: 'ta' }, f));
s.set('fav-msgs', JSON.stringify(fav));
if (cid === (window.__activeCid || 'default')) {
toast(window.taFit ? window.taFit('TA 收藏了你的朋友圈动态') : 'TA 收藏了你的朋友圈动态');
}
}, (ccfg.likeSpeedMin + Math.random() * Math.max(1, ccfg.likeSpeedMax - ccfg.likeSpeedMin)) * 1000);
}
});
}
window.feedAddPost = function (text, imgs) {
try {
const content = String(text || '').trim();
if (!content && !(imgs && imgs.length)) return null;
const list = load();
const id = 'f_' + Date.now();
const me = activeMe();
const cs = window.activeStore();
const taName = cs.get('lbl-partner') || 'TA';
const post = { id: id, role: 'me', owner: me.owner, authorName: me.authorName, authorAv: '', taName: taName, taAv: '', content: content, imgs: (imgs || []).slice(), ts: Date.now(), likes: [], comments: [] };
list.unshift(post);
save(list);
renderVisible();
return id;
} catch (e) { return null; }
};
function feedCfgFor(cid) {
const s = window.storeFor(cid || 'default');
const c = {};
['fd-like-prob', 'fd-like-speed-min', 'fd-like-speed-max', 'fd-comment-prob', 'fd-comment-speed-min', 'fd-comment-speed-max',
'fd-reply-prob', 'fd-reply-speed-min', 'fd-reply-speed-max', 'fd-likeback-prob', 'fd-card-prob', 'fd-max-cards', 'fd-image-prob',
'fd-post-prob', 'fd-post-daily-max', 'fd-post-cool', 'fd-min-interval', 'fd-max-interval', 'fd-post-en',
'fd-min-cards-post', 'fd-max-cards-post', 'fd-post-kaomoji', 'fd-post-emoji', 'fd-post-sticker', 'fd-post-image'].forEach(k => {
try {
const v = s.get('reply-' + k);
if (v !== null && v !== undefined && v !== '') { const n = Number(v); if (!isNaN(n)) c[k] = n; }
} catch (e) {}
});
const num = (k, d) => c[k] !== undefined ? c[k] : d;
return {
likeProb: num('fd-like-prob', 60), likeSpeedMin: num('fd-like-speed-min', 1), likeSpeedMax: num('fd-like-speed-max', 60),
commentProb: num('fd-comment-prob', 70), commentSpeedMin: num('fd-comment-speed-min', 1), commentSpeedMax: num('fd-comment-speed-max', 60),
replyProb: num('fd-reply-prob', 60), replySpeedMin: num('fd-reply-speed-min', 1), replySpeedMax: num('fd-reply-speed-max', 60),
likeback: num('fd-likeback-prob', 50),
cardProb: num('fd-card-prob', 80), maxCards: num('fd-max-cards', 5),
imageProb: num('fd-image-prob', 50),
postEn: num('fd-post-en', 1),
postProb: num('fd-post-prob', 40), dailyMax: num('fd-post-daily-max', 5),
postCool: num('fd-post-cool', 30),
minInterval: num('fd-min-interval', 1), maxInterval: num('fd-max-interval', 720),
minCardsPost: num('fd-min-cards-post', 4), maxCardsPost: num('fd-max-cards-post', 15),
postKaomoji: num('fd-post-kaomoji', 10), postEmoji: num('fd-post-emoji', 10),
postSticker: num('fd-post-sticker', 30), postImage: num('fd-post-image', 30)
};
}
function feedCfg() {
return feedCfgFor(window.__activeCid || 'default');
}
function favFeedProbFor(cid) {
try {
const s = window.storeFor(cid);
const v = s.get('fav-ta-feed');
if (v === null || v === undefined || v === '') return 30;
const n = Number(v);
return isNaN(n) ? 30 : n;
} catch (e) { return 30; }
}
function feedToday() {
const d = new Date();
return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
}
function notifyFeedPostToChat(cid, taName) {
const cur = window.__activeCid || 'default';
if (cid === cur) {
if (window.chatAddSystem) window.chatAddSystem(taName + ' 发布了一条朋友圈动态');
return;
}
if (window.chatAppendToDeskMsg) { window.chatAppendToDeskMsg(cid, taName + ' 发布了一条朋友圈动态'); }
}
function maybeAutoPostFor(cid) {
if (window.nightModeActive && window.nightModeActive()) return;
try {
const cs = window.storeFor(cid);
const now = Date.now();
const cfg = feedCfgFor(cid);
if (!cfg.postEn) return;
let last = parseInt(cs.get('feed-last'), 10); if (isNaN(last)) last = 0;
let next = parseFloat(cs.get('feed-next')); if (isNaN(next)) next = 0;
if (last > now || last < 0) { last = 0; next = 0; }
if ((now - last) / 60000 < next) return;
let dayCount = (function () { try { return JSON.parse(cs.get('feed-day-count') || '0'); } catch (e) { return 0; } })();
const today = feedToday();
if (dayCount.t !== today) dayCount = { t: today, n: 0 };
if (dayCount.n >= cfg.dailyMax) { cs.set('feed-next', String(cfg.postCool)); return; }
if (Math.random() * 100 >= cfg.postProb) {
cs.set('feed-next', String(cfg.minInterval + Math.random() * Math.max(1, cfg.maxInterval - cfg.minInterval)));
return;
}
const buildPost = function () {
const g = genPostContent(cfg, cid);
const taName = cs.get('lbl-partner') || 'TA';
const taAv = cs.get('avatar-partner') || '';
const list = load();
const post = { id: 'f_' + Date.now() + '_' + cid, role: 'ta', owner: cid, authorName: taName, authorAv: '', taName: taName, taAv: '', content: g.content, imgs: g.imgs, ts: Date.now(), likes: [], comments: [] };
let taStk = null;
if (g.stPool && g.stPool.length && feedTypeOn(cid, 'sticker') && Math.random() * 100 < cfg.postSticker) {
const sp = feedRandStickerPos();
taStk = { src: g.stPool[Math.floor(Math.random() * g.stPool.length)], emoji: '', x: sp.x, y: sp.y, ts: Date.now(), role: 'ta', owner: cid, authorName: taName };
post.stickers = [taStk];
}
list.unshift(post);
save(list);
if (taStk) feedStickerTokUpgrade(post.id, taStk);
cs.set('feed-last', String(now));
cs.set('feed-next', String(cfg.minInterval + Math.random() * Math.max(1, cfg.maxInterval - cfg.minInterval)));
cs.set('feed-day-count', JSON.stringify({ t: today, n: dayCount.n + 1 }));
notifyFeedPostToChat(cid, taName);
addNotice('post', post.id, taName + ' 发布了一条新动态', cid);
renderVisible();
};
poolReadyFor(cid, function () { try { buildPost(); } catch (eB) {} });
} catch (e) {}
}
function maybeAutoPost() {
const list = (window.getContacts && window.getContacts()) || [{ id: 'default' }];
list.forEach(c => maybeAutoPostFor(c.id));
}
setTimeout(() => {
setInterval(maybeAutoPost, 60000);
maybeAutoPost();
}, (120 + Math.random() * 180) * 1000);
let feedAllCid = 'default';
let feedAllWho = 'ta';
function feedAllStore() { return window.storeFor(feedAllCid); }
function feedAllBg() {
const s = feedAllStore();
if (feedAllWho === 'me') {
const me = s.get('feed-cover-bg');
if (me) return safeBg(me, 'feed-cover-bg', s);
return safeBg(store.get('feed-cover-bg'), 'feed-cover-bg', store);
}
const ta = s.get('feed-ta-cover');
if (ta) return safeBg(ta, 'feed-ta-cover', s);
if (feedAllCid === 'default') return safeBg(store.get('feed-ta-cover'), 'feed-ta-cover', store);
return '';
}
function renderFeedAllCover() {
const cover = document.getElementById('feed-all-cover');
const avEl = document.getElementById('feed-all-av');
const nameEl = document.getElementById('feed-all-name');
if (!cover) return;
const bg = feedAllBg();
if (bg) { cover.style.backgroundImage = 'url("' + bg + '")'; cover.classList.add('has-bg'); }
else { cover.style.backgroundImage = ''; cover.classList.remove('has-bg'); }
armCoverLayer(cover, 'dev-feed-all-cover-tap', 'mochi-feed-cover-pick', !!bg);
if (feedAllWho === 'me') {
if (avEl) { const mav = feedUserAv(); avEl.innerHTML = mav ? '<img src="' + attrEsc(mav) + '" alt="">' : ''; }
if (nameEl) nameEl.textContent = feedUserName();
try { if (avEl && window.mochiFilePickSurface) window.mochiFilePickSurface(avEl, { id: 'feed-allav-tap', accept: 'image/*', owner: 'mochi-feed-allav-pick' }); } catch (e) {}
return;
}
const c = (window.getContacts && window.getContacts().find(x => x.id === feedAllCid)) || { name: feedAllCid };
if (avEl) {
const s = feedAllStore();
let av = s.get('feed-ta-avatar');
if (av) { av = safeBg(av, 'feed-ta-avatar', s); }
if (!av) { av = store.get('feed-ta-avatar'); av = safeBg(av, 'feed-ta-avatar', store); }
if (!av) av = s.get('avatar-partner') || '';
avEl.innerHTML = av ? '<img src="' + attrEsc(av) + '" alt="">' : '';
}
if (nameEl) nameEl.textContent = c.name || feedAllCid;
try { if (avEl && window.mochiFilePickSurface) window.mochiFilePickSurface(avEl, { id: 'feed-allav-tap', accept: 'image/*', owner: 'mochi-feed-allav-pick' }); } catch (e) {}
}
function postCardHtmlAll(p) {
const isMine = (p.role || p.by) === 'me';
const author = p.authorName || (isMine ? feedUserNameFor(p.owner || feedAllCid) : taFeedNameFor(p.owner || feedAllCid));
const av = p.authorAv || (isMine ? feedUserAvFor(p.owner || feedAllCid) : taAvFor(p.owner || feedAllCid));
const likes = p.likes && p.likes.length
? '<div class="feed-likes" style="font-size:11px;color:var(--muted);padding:6px 2px">' + esc(p.likes.join('、')) + ' 觉得很赞</div>'
: '';
const liked = p.likes && p.likes.some(l => l === feedUserName());
const faved = favFeedHas(p);
return '<div class="feed-post" id="feed-post-' + p.id + '"><div class="feed-head">' + avHtml(av) +
'<div class="feed-who"><div class="feed-name">' + esc(author) + '</div><div class="feed-time">' + fmtDT(p.ts) + '</div></div>' +
'<button class="feed-del" data-id="' + p.id + '" title="删除"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px"><path d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2"/><path d="M6 6l1 14a2 2 0 002 2h6a2 2 0 002-2l1-14"/></svg></button></div>' +
'<div class="feed-content">' + contentHtmlFor(p) + '</div>' +
'<div class="feed-actions">' +
'<button class="feed-act' + (liked ? ' liked' : '') + '" data-like="' + p.id + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px"><path d="M12 21s-7.5-4.7-9.3-9A5.3 5.3 0 0112 6.4a5.3 5.3 0 019.3 5.6c-1.8 4.3-9.3 9-9.3 9z"/></svg>赞</button>' +
'<button class="feed-act" data-comment="' + p.id + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px"><path d="M21 15a4 4 0 01-4 4H8l-5 3V7a4 4 0 014-4h10a4 4 0 014 4v8z"/><circle cx="8.5" cy="10.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="12" cy="10.5" r="1.2" fill="currentColor" stroke="none"/><circle cx="15.5" cy="10.5" r="1.2" fill="currentColor" stroke="none"/></svg>评论</button>' +
'<button class="feed-act" data-sticker="' + p.id + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 007 0"/><circle cx="9" cy="9.5" r="1" fill="currentColor" stroke="none"/><circle cx="15" cy="9.5" r="1" fill="currentColor" stroke="none"/></svg>贴纸</button>' +
'<button class="feed-act feed-fav' + (faved ? ' faved' : '') + '" data-fav="' + p.id + '"><svg viewBox="0 0 24 24" fill="' + (faved ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:15px;height:15px"><path d="M12 2l2.4 5 5.6.8-4 4 .9 5.6-4.9-2.6-4.9 2.6.9-5.6-4-4 5.6-.8z"/></svg>收藏</button>' +
'</div>' + likes +
commentsHtmlFor(p, author) + '</div>';
}
function renderFeedAll() {
const listEl = document.getElementById('feed-all-list');
if (!listEl) return;
const isMePage = feedAllWho === 'me';
const inPage = isMePage
? (p) => (p.role || p.by) === 'me'
: (p) => (p.owner || 'default') === feedAllCid && (p.role || p.by) !== 'me';
const title = document.getElementById('feed-all-title');
if (title) {
if (isMePage) title.textContent = '我的朋友圈';
else {
const c = (window.getContacts && window.getContacts().find(x => x.id === feedAllCid)) || { name: feedAllCid };
title.textContent = (c.name || feedAllCid) + ' 的全部朋友圈';
}
}
const posts = load().filter(inPage).sort((a, b) => b.ts - a.ts);
feedShownAll = Math.min(posts.length, FEED_RENDER_MAX);
const allCold = feedSyncCold || !!(window.mochiDataPending && window.mochiDataPending());
listEl.innerHTML = posts.length
? posts.slice(0, feedShownAll).map(p => postCardHtmlAll(p)).join('') +
(posts.length > feedShownAll ? feedMoreBtnHtml(posts.length - feedShownAll) : '')
: (allCold
? window.mochiLoadingHtml(isMePage ? '我的动态' : '该联系人的动态')
: '<div class="ta-empty">还没有动态</div>');
bindEvents(listEl);
renderFeedAllCover();
}
function openFeedAll(cid, who) {
hideCommentBar();
feedAllWho = who === 'me' ? 'me' : 'ta';
feedAllCid = feedAllWho === 'me' ? (window.__activeCid || 'default') : (cid || window.__activeCid || 'default');
renderFeedAll();
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const ap = document.getElementById('page-feed-all');
if (ap) ap.hidden = false;
}
const feedAllBack = document.getElementById('feed-all-back');
if (feedAllBack) {
feedAllBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
feedPage.hidden = false;
render();
});
}
const feedAllCover = document.getElementById('feed-all-cover');
const feedAllAv = document.getElementById('feed-all-av');
const feedAllName = document.getElementById('feed-all-name');
if (feedAllAv && window.mochiFilePickSurface) window.mochiFilePickSurface(feedAllAv, { id: 'feed-allav-tap', accept: 'image/*', owner: 'mochi-feed-allav-pick' });
if (feedAllCover) {
feedAllCover.addEventListener('click', (e) => {
if (feedAllAv && (e.target === feedAllAv || feedAllAv.contains(e.target))) return;
if (feedAllName && (e.target === feedAllName || feedAllName.contains(e.target))) return;
const key = feedAllWho === 'me' ? 'feed-cover-bg' : 'feed-ta-cover';
if (feedAllStore().get(key) || store.get(key)) {
if (window.openModal) {
window.openModal('已设置朋友圈背景', '', (v) => {
if (v === '1') pickCoverFile();
if (v === '2') { feedAllStore().set(key, ''); renderFeedAllCover(); toast('已恢复默认背景'); }
}, { noInput: true, pills: [{ label: '更换背景', value: '1' }, { label: '恢复默认', value: '2' }] });
}
} else {
pickCoverFile();
}
function pickCoverFile() {
window.mochiFilePick({
id: 'mochi-feed-cover-pick', accept: 'image/*',
onFiles: (files) => {
const f = files && files[0];
if (!f) { toast('没有取到图片，请再选一次'); return; }
compressImage(f, (dataUrl) => {
if (!dataUrl) return;
feedAllStore().set(key, dataUrl);
renderFeedAllCover();
toast('朋友圈背景已更新');
});
}
});
}
});
}
if (feedAllAv) {
feedAllAv.addEventListener('click', (e) => {
e.stopPropagation();
const key = feedAllWho === 'me' ? 'feed-user-avatar' : 'feed-ta-avatar';
window.mochiFilePick({
id: 'mochi-feed-allav-pick', accept: 'image/*',
onFiles: (files) => {
const f = files && files[0];
if (!f) { toast('没有取到图片，请再选一次'); return; }
if (!window.mochiImgIngest) { toast('图片处理组件没加载上（缓存过旧或离线），请重新打开页面再试'); return; }
window.mochiImgIngest(f, { maxSide: 256, quality: 0.85, tag: 'feed-all-av' }).then((r) => {
if (!r || r.st !== 'ok') { toast(window.mochiImgIngestMiss(r, '头像')); return; }
feedAllStore().set(key, r.data);
renderFeedAllCover();
toast('头像已更新');
});
}
});
});
}
if (feedAllName) {
feedAllName.addEventListener('click', (e) => {
e.stopPropagation();
const key = feedAllWho === 'me' ? 'feed-user-name' : 'feed-ta-name';
const cur = feedAllStore().get(key) || store.get(key) || (feedAllWho === 'me'
? (feedAllStore().get('lbl-user') || '我')
: (feedAllStore().get('lbl-partner') || 'TA'));
if (window.openModal) {
window.openModal('修改昵称', cur, (v) => {
const val = (v || '').trim();
if (val) {
feedAllStore().set(key, val);
sweepFeedNameSnapshots(feedAllWho === 'me' ? 'me' : 'ta', feedAllCid, cur, val);
renderFeedAllCover();
rerenderFeedAfterRename();
toast('昵称已更新');
}
}, { maxlength: 12 });
}
});
}
function safeAvStr(v) { if (v && typeof v === 'string' && v.length > 500 * 1024) return ''; return v || ''; }
function avatarIconSvg() {
return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0116 0"/></svg>';
}
function pickAvatarAndSet(st, key) {
window.mochiFilePick({
id: 'mochi-feed-av-pick', accept: 'image/*',
onFiles: (files) => {
const f = files && files[0];
if (!f) { toast('没有取到图片，请再选一次'); return; }
if (!window.mochiImgIngest) { toast('图片处理组件没加载上（缓存过旧或离线），请重新打开页面再试'); return; }
window.mochiImgIngest(f, { maxSide: 256, quality: 0.85, tag: 'feed-friend-av' }).then((r) => {
if (!r || r.st !== 'ok') { toast(window.mochiImgIngestMiss(r, '头像')); return; }
st.set(key, r.data);
renderFeedFriends();
toast('朋友圈头像已更新');
});
}
});
}
function ffRow(person) {
const avHtml = person.deskAv ? '<img src="' + attrEsc(person.deskAv) + '" alt="">' : avatarIconSvg();
const who = person.isMe ? '我（当前桌面）' : ('桌面：' + person.id);
return '<div class="ff-row" data-id="' + esc(person.id) + '" data-is-me="' + (person.isMe ? '1' : '0') + '">' +
'<div class="ff-row-top">' +
'<div class="ff-desktop-av">' + avHtml + '</div>' +
'<div class="ff-id"><div class="ff-desktop-name">' + esc(person.deskName) + '</div><div class="ff-tag">' + esc(who) + '</div></div>' +
'</div>' +
'<div class="ff-edit">' +
'<button class="ff-pill" data-act="avatar" data-key="' + person.avKey + '">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z"/><circle cx="12" cy="13" r="4"/></svg>' +
'<span class="ff-cur">朋友圈头像：' + esc(person.feedAv ? '已设置' : '未设置') + '</span>' +
'</button>' +
'<button class="ff-pill" data-act="name" data-key="' + person.nameKey + '">' +
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.1 2.1 0 013 3L12 15l-4 1 1-4z"/></svg>' +
'<span class="ff-cur">朋友圈昵称：' + esc(person.feedName || '未设置') + '</span>' +
'</button>' +
'</div>' +
'</div>';
}
function renderFeedFriends() {
const el = document.getElementById('feed-friends-list');
if (!el) return;
const contacts = (window.getContacts && window.getContacts()) || [{ id: 'default' }];
const as = window.activeStore();
const activeCid = window.__activeCid || 'default';
let html = '<div class="ff-sec">我</div>' + ffRow({
id: activeCid, isMe: true,
deskName: as.get('lbl-user') || '我',
deskAv: as.get('avatar-user') || '',
feedName: as.get('feed-user-name'),
feedAv: safeAvStr(as.get('feed-user-avatar')),
nameKey: 'feed-user-name', avKey: 'feed-user-avatar'
});
html += '<div class="ff-sec">联系人</div>';
contacts.forEach(ct => {
const cid = ct && ct.id ? ct.id : 'default';
const st = window.storeFor(cid);
html += ffRow({
id: cid, isMe: false,
deskName: st.get('lbl-partner') || (ct.name || cid),
deskAv: st.get('avatar-partner') || '',
feedName: st.get('feed-ta-name'),
feedAv: safeAvStr(st.get('feed-ta-avatar')),
nameKey: 'feed-ta-name', avKey: 'feed-ta-avatar'
});
});
el.innerHTML = html;
}
function openFeedFriends() {
const np = document.getElementById('feed-notice-panel'); if (np) np.hidden = true;
renderFeedFriends();
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const fp = document.getElementById('page-feed-friends');
if (fp) fp.hidden = false;
}
const feedFriendsBtn = document.getElementById('feed-friends-btn');
if (feedFriendsBtn) feedFriendsBtn.addEventListener('click', (e) => { e.stopPropagation(); openFeedFriends(); });
const feedFriendsBack = document.getElementById('feed-friends-back');
if (feedFriendsBack) feedFriendsBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const pageFeed = document.getElementById('page-feed');
if (pageFeed) pageFeed.hidden = false;
render();
});
const ffList = document.getElementById('feed-friends-list');
if (ffList) {
ffList.addEventListener('click', (e) => {
const pill = e.target.closest('.ff-pill');
if (!pill) return;
const row = pill.closest('.ff-row');
if (!row) return;
const cid = row.dataset.id;
const isMe = row.dataset.isMe === '1';
const st = isMe ? window.activeStore() : window.storeFor(cid);
const key = pill.dataset.key;
if (pill.dataset.act === 'avatar') {
pickAvatarAndSet(st, key);
} else if (window.openModal) {
const def = isMe ? (st.get('lbl-user') || '我') : (st.get('lbl-partner') || 'TA');
const cur = st.get(key) || def;
window.openModal('修改朋友圈昵称', cur, (v) => {
const val = (v || '').trim();
if (val) {
st.set(key, val);
sweepFeedNameSnapshots(isMe ? 'me' : 'ta', cid, cur, val);
rerenderFeedAfterRename();
toast('朋友圈昵称已更新');
}
}, { maxlength: 12 });
}
});
}
const feedApp = document.querySelector('.app[data-app="feed"]');
const feedPage = document.getElementById('page-feed');
if (feedApp && feedPage) {
feedApp.addEventListener('click', () => {
const editing = Array.from(document.querySelectorAll('.app-grid')).some(g => g.classList.contains('editing'));
if (editing) return;
openFeedPage();
});
}
const noticeBtn = document.getElementById('feed-notice-btn');
const noticePanel = document.getElementById('feed-notice-panel');
if (noticeBtn && noticePanel) {
noticeBtn.addEventListener('click', (e) => {
e.stopPropagation();
noticePanel.hidden = !noticePanel.hidden;
if (!noticePanel.hidden) {
const list = notices();
let dirty = false;
list.forEach(n => { if (!n.read) { n.read = true; dirty = true; } });
if (dirty) saveNotices(list);
renderNotices();
renderNoticeBadge();
}
});
document.addEventListener('click', (e) => {
if (!noticePanel.hidden && !noticePanel.contains(e.target) && !noticeBtn.contains(e.target)) {
noticePanel.hidden = true;
}
});
}
const feedBack = document.getElementById('feed-back');
if (feedBack) feedBack.addEventListener('click', () => {
const cb = document.getElementById('feed-comment-bar');
if (cb) cb.hidden = true;
const np = document.getElementById('feed-notice-panel');
if (np) np.hidden = true;
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const phone = document.getElementById('page-phone');
if (phone) phone.hidden = false;
});
const feedPubBtn = document.getElementById('feed-publish-btn');
const feedPubCard = document.getElementById('feed-publish-card');
if (feedPubBtn && feedPubCard) {
feedPubBtn.addEventListener('click', (e) => {
e.stopPropagation();
feedPubCard.hidden = !feedPubCard.hidden;
if (!feedPubCard.hidden) {
const fi = document.getElementById('feed-input');
if (fi) setTimeout(() => fi.focus(), 60);
feedPubCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
});
}
const pubBtn = document.getElementById('feed-publish');
if (pubBtn) pubBtn.addEventListener('click', publish);
const feedClearAll = document.getElementById('feed-clear-all');
if (feedClearAll) {
feedClearAll.addEventListener('click', () => {
if (!window.openModal) return;
window.openModal('清除所有朋友圈数据？', '', () => {
save([]);
saveNotices([]);
try { store.set('feed-app-unread', '0'); } catch (e) {}
hideCommentBar();
renderNoticeBadge();
render();
const np = document.getElementById('feed-notice-panel');
if (np && !np.hidden) renderNotices();
toast('朋友圈数据已全部清除');
}, { noInput: true, staticText: '将删除全部动态（我的与 TA 的）、评论、点赞和通知提醒，且无法恢复。确定继续吗？' });
});
}
const feedHeadClear = document.getElementById('feed-head-clear');
if (feedHeadClear) {
feedHeadClear.addEventListener('click', (e) => {
e.stopPropagation();
if (!window.openModal) return;
window.openModal('删除朋友圈动态', '', (v) => {
const mode = v || 'all';
const mine = (p) => (p.role || p.by) === 'me';
const keep = load().filter(p => mode === 'mine' ? !mine(p) : (mode === 'ta' ? mine(p) : false));
save(keep);
if (mode === 'all') {
saveNotices([]);
try { store.set('feed-app-unread', '0'); } catch (e) {}
}
hideCommentBar();
renderNoticeBadge();
render();
toast(mode === 'all' ? '朋友圈动态已全部删除' : (mode === 'mine' ? '我的动态已全部删除' : '联系人的动态已全部删除'));
}, { noInput: true, staticText: '删除后无法恢复。', pill: 'all', pills: [
{ label: '全部删除', value: 'all' },
{ label: '仅我的动态', value: 'mine' },
{ label: '仅联系人的动态', value: 'ta' }
] });
});
}
render();
function feedMergeFromIdb(v) {
try {
const pending = feedPending || [];
let base = [];
const authOk = !!(v && typeof v === 'string' && v.length > 2);
if (authOk) {
feedAuthSeen = true;
const idbArr = JSON.parse(v);
if (Array.isArray(idbArr)) base = idbArr.map(normPost);
}
let cur = [];
let curFromSnap = false;
const raw = store.get(KEY);
if (raw !== null) { try { const a = JSON.parse(raw); if (Array.isArray(a)) cur = a.map(normPost); } catch (e) {} }
if (!cur.length) { const sn = loadSnap(); if (sn.length) { curFromSnap = true; cur = sn.map(normPost); } }
const merged = mergePosts(base, mergePosts(cur, pending));
if (!merged.length) { if (authOk && feedPending === pending) feedPending = null; return; }
const degraded = !authOk && curFromSnap;
if (!degraded) feedMem = merged;
if (!degraded && feedWritePending) feedWritePending = merged;
if (!degraded) scheduleFeedTokPass(2500);
feedGuardWrite(JSON.stringify(merged)).then(written => {
if (written) {
if (feedPending === pending) feedPending = null;
return;
}
if (feedPending === null) feedPending = pending;
else if (feedPending !== pending) feedPending = mergePosts(pending, feedPending);
if (feedAuthRetried >= 2 || !window.idbGet) return;
feedAuthRetried++;
setTimeout(function () {
window.idbGet(uid + ':' + KEY).then(v2 => {
feedMergeFromIdb(v2);
if (v2 && typeof v2 === 'string' && v2.length > 2) render();
});
}, 10000);
});
} catch (e) { /* 解析失败仍置就绪，避免下次启动重复合并 */ }
}
try {
if (window.idbGet) {
window.idbGet(uid + ':' + KEY).then(v => {
feedMergeFromIdb(v);
feedDbReady = true;
render();
});
const myPrefix = window.activePrefix();
window.idbGet(myPrefix + ':feed-ta-cover').then(v => {
if (window.activePrefix() !== myPrefix) return;
if (v && typeof v === 'string' && v.length > 2 && !window.activeStore().get('feed-ta-cover')) {
window.activeStore().set('feed-ta-cover', v);
renderCover();
renderFeedAllCover();
}
});
window.idbGet(myPrefix + ':feed-cover-bg').then(v => {
if (window.activePrefix() !== myPrefix) return;
if (v && typeof v === 'string' && v.length > 2 && !window.activeStore().get('feed-cover-bg')) {
window.activeStore().set('feed-cover-bg', v);
renderCover();
}
});
window.idbGet(myPrefix + ':avatar-user').then(v => {
if (window.activePrefix() !== myPrefix) return;
if (v && typeof v === 'string' && v.length > 2 && !window.activeStore().get('avatar-user')) {
window.activeStore().set('avatar-user', v);
renderCover();
}
});
window.idbGet(myPrefix + ':feed-ta-avatar').then(v => {
if (window.activePrefix() !== myPrefix) return;
if (v && typeof v === 'string' && v.length > 2 && !window.activeStore().get('feed-ta-avatar')) {
window.activeStore().set('feed-ta-avatar', v);
renderCover();
}
});
}
} catch (e) { feedDbReady = true; }
setTimeout(function () {
if (feedDbReady) return;
try { const all = load(); if (all.length) feedGuardWrite(JSON.stringify(all)); } catch (e) {}
feedDbReady = true;
render();
}, 15000);
document.addEventListener('contact-switched', function () {
try { renderCover(); } catch (e) {}
try { renderFeedAllCover(); } catch (e) {}
});
renderNoticeBadge();
window.feedPoolFor = function (cid) {
try {
const p = cardPool(cid);
return { textN: p.text.length, kaoN: p.kaomoji.length, emojiN: p.emoji.length, stickerN: (p.sticker || []).length, imageN: (p.image || []).length };
} catch (e) { return null; }
};
window.feedPoolHas = function (cid, s) {
try {
const p = cardPool(cid);
return { text: p.text.indexOf(s) >= 0, kaomoji: p.kaomoji.indexOf(s) >= 0, emoji: p.emoji.indexOf(s) >= 0 };
} catch (e) { return null; }
};
window.feedGenProbe = function (cid) {
try {
const g = genPostContent(feedCfgFor(cid), cid);
return { content: String(g.content || ''), imgN: (g.imgs || []).length };
} catch (e) { return null; }
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("feed.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("feed.js"); try { console.error("[JS] feed.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[feed.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/loc-lib.js ===== */
(function () { try {
(function () {
const store = window.activeStore();
const LIB = {
dir: ['在你左边', '在你右边', '在你身后', '在你前面', '离你两步', '抬头就能看到', '在你看不到的地方偷看你'],
dist: ['再近一点', '再远一点', '就停这儿', '马上到你身边', '一直在原地等你'],
state: ['跟在你后面', '陪你走着', '停下来等你', '绕着你转圈', '在你身边'],
sense: ['在你看不到的地方', '隔着世界在你身边', '感觉到了吗', '能摸到我吗', '一直没走远', '隐约在你身旁'],
egg: ['在你心里'],
direct: ['正前方', '右前方', '右侧', '右后方', '后方', '左后方', '左侧', '左前方', '身边', '无法判断'],
rangef: ['很近', '近', '稍远', '很远', '无法判断'],
power: ['明显', '微弱', '若有若无', '消失'],
touch: ['好像碰到了你的手', '有什么轻轻碰了一下你的肩', '耳边好像有气息拂过', '衣角被轻轻拉了一下']
};
const LABEL = { dir: '方位', dist: '距离', state: '状态', sense: '感知', egg: '彩蛋', custom: '自定义', combo: '组合', direct: '方向', rangef: '距离感', power: '感知强度', touch: '触碰' };
const CATS = ['dir', 'dist', 'state', 'sense', 'egg', 'direct', 'rangef', 'power', 'touch'];
const DEF_KEY = 'loc-lib-default';          // 使用系统预设开关（默认开）
const CUSTOM_KEY = 'loc-lib-custom';        // 我的添加（对象数组 [{t,grp}]）
const GRP_KEY = 'loc-lib-groups';           // 我的添加自定义分组
function getUseDefault() {
const v = store.get(DEF_KEY);
return v === null ? true : v === '1';
}
function isOff(cat, text) { return store.get('loc-off-' + cat + ':' + text) === '1' || !!(window.presetGroup && window.presetGroup.isOff('loc', cat)); }
function setOff(cat, text, off) { store.set('loc-off-' + cat + ':' + text, off ? '1' : '0'); }
function getGroups() {
try {
const v = JSON.parse(store.get(GRP_KEY) || 'null');
if (Array.isArray(v)) return v;
} catch (e) {}
return [];
}
function saveGroups(groups) { store.set(GRP_KEY, JSON.stringify(groups)); }
function getCustom() {
try {
const v = JSON.parse(store.get(CUSTOM_KEY) || 'null');
if (Array.isArray(v)) return v.map(x => typeof x === 'string' ? { t: x } : (x && typeof x === 'object' && x.t != null ? x : null)).filter(Boolean);
} catch (e) {}
try {
const old = JSON.parse(store.get('loc-custom') || 'null');
if (Array.isArray(old) && old.length) {
const arr = old.filter(x => typeof x === 'string' && x.trim()).map(x => ({ t: x.trim() }));
store.set(CUSTOM_KEY, JSON.stringify(arr));
return arr;
}
} catch (e) {}
return [];
}
function saveCustom(list) {
const arr = (list || []).map(x => typeof x === 'string' ? { t: x } : x).filter(x => x && x.t != null);
if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, CUSTOM_KEY, '位置卡库')) return false;
store.set(CUSTOM_KEY, JSON.stringify(arr));
try { if (window.idbSet) window.idbSet(window.activePrefix() + ':' + CUSTOM_KEY, JSON.stringify(arr)); } catch (e) {}
return true;
}
function sysCards(cat) {
if (!getUseDefault()) return [];
const def = LIB[cat] || [];
return def.filter(x => !isOff(cat, x));
}
function customCards() { return getCustom().map(x => x.t).filter(Boolean); }
function getSysAll() {
const out = {};
CATS.forEach(c => { out[c] = sysCards(c); });
return out;
}
function allEnabled() {
return [].concat(sysCards('dir'), sysCards('dist'), sysCards('state'), sysCards('sense'), customCards());
}
function typeOf(text) {
if (LIB.dir.indexOf(text) >= 0) return 'dir';
if (LIB.dist.indexOf(text) >= 0) return 'dist';
if (LIB.state.indexOf(text) >= 0) return 'state';
if (LIB.sense.indexOf(text) >= 0) return 'sense';
if (LIB.egg.indexOf(text) >= 0) return 'egg';
if (LIB.direct.indexOf(text) >= 0) return 'direct';
if (LIB.rangef.indexOf(text) >= 0) return 'rangef';
if (LIB.power.indexOf(text) >= 0) return 'power';
if (LIB.touch.indexOf(text) >= 0) return 'touch';
return 'custom';
}
function senseCards(k) {
return sysCards(k);
}
function senseGroup(k) {
const list = senseCards(k).slice();
if (!list.length) { // 全被关：给一个内置兜底，感知引擎不至于空
const fb = { direct: '无法判断', rangef: '无法判断', power: '若有若无', touch: '好像碰到了你的手' }[k];
if (fb) list.push(fb);
}
return list;
}
function eggText() { return (LIB.egg && LIB.egg[0]) || '在你心里'; }
function eggEnabled() { return getUseDefault() && !isOff('egg', eggText()); }
window.locLibGetSys = getSysAll;
window.locLibGetCustomCards = customCards;
window.locLibGetCustomItems = getCustom;
window.locLibSaveCustom = saveCustom;
window.locLibGetGroups = getGroups;
window.locLibSaveGroups = saveGroups;
window.locLibAllEnabled = allEnabled;
window.locLibTypeOf = typeOf;
window.locLibLabel = function (t) { return LABEL[t] || t || ''; };
window.locLibEggText = eggText;
window.locLibEggEnabled = eggEnabled;
window.locLibIsOff = isOff;
window.locLibTextOff = function (text) {
for (let i = 0; i < CATS.length; i++) {
if ((LIB[CATS[i]] || []).indexOf(text) >= 0 && isOff(CATS[i], text)) return true;
}
return false;
};
window.locLibSetOff = setOff;
window.locLibGetUseDefault = getUseDefault;
window.locLibSenseGroup = senseGroup;
const PAGE = document.getElementById('page-loc-cards');
if (!PAGE) return;
let cat = 'dir';      // 分类 tab
let tab2 = 'sys';     // 系统预设 / 我的添加
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2000);
}
function updateEntryCount() {
const useDefault = getUseDefault();
let sysN = 0;
CATS.forEach(c => { sysN += useDefault ? (LIB[c] || []).filter(x => !isOff(c, x)).length : 0; });
const cnt = document.getElementById('cc-loc-count');
if (cnt) cnt.textContent = sysN;
}
function renderSysList() {
const listEl = document.getElementById('cloc-sys-list');
const titleEl = document.getElementById('cloc-sys-title');
if (titleEl) titleEl.textContent = LABEL[cat] || '';
if (!listEl) return;
listEl.innerHTML = '';
if (!getUseDefault()) {
const tip = document.createElement('div');
tip.className = 'ta-empty';
tip.textContent = '系统预设位置卡已关闭（位置面板只显示「我的添加」）。开启上方开关即可恢复使用。';
listEl.appendChild(tip);
return;
}
if (window.presetGroup) {
const barBox = document.createElement('div');
barBox.innerHTML = window.presetGroup.catBar('loc', cat, LABEL[cat] || cat);
const bar = barBox.firstElementChild;
if (bar) {
listEl.appendChild(bar);
window.presetGroup.bindBar(bar, 'loc', cat, function () { renderSysList(); updateEntryCount(); });
}
}
(LIB[cat] || []).forEach(x => {
const off = isOff(cat, x);
const row = document.createElement('div');
row.className = 'tc-qrow' + (off ? ' off' : '');
row.innerHTML = '<div class="tc-qmain"><div class="tc-qtext">' + esc(x) + ' <span class="tc-known">系统</span></div></div>';
const lab = document.createElement('label');
lab.className = 'toggle ccard-toggle';
lab.innerHTML = '<input type="checkbox"' + (off ? '' : ' checked') + '><span class="tk"></span>';
lab.querySelector('input').addEventListener('change', () => {
const nowOff = !lab.querySelector('input').checked;
setOff(cat, x, nowOff);
renderSysList();
updateEntryCount();
toast((nowOff ? '已关闭：' : '已开启：') + (x.length > 18 ? x.slice(0, 18) + '…' : x));
});
row.appendChild(lab);
listEl.appendChild(row);
});
}
function renderMineList() {
const listEl = document.getElementById('cloc-mine-list');
const titleEl = document.getElementById('cloc-mine-title');
if (titleEl) titleEl.textContent = LABEL[cat] || '';
if (!listEl) return;
const groups = getGroups();
const custom = getCustom();
let html = '';
html += '<div class="mg-grp-row"><button class="cc-tool mg-grp-add"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px;vertical-align:-2px;margin-right:4px"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>新建分组</button></div>';
if (!custom.length && !groups.length) {
html += '<div class="ta-empty">暂未添加自定义位置卡，可在上方批量输入（每行一个）。</div>';
listEl.innerHTML = html;
bindGroupOps();
return;
}
groups.forEach(g => {
const arr = custom.filter(x => x.grp === g.id);
html += '<div class="cal-card glass mg-block">' +
'<div class="cal-card-title mg-title"><span class="mg-name">' + esc(g.name) + '</span><span class="mg-cnt">(' + arr.length + ')</span>' +
'<span class="mg-ops"><button class="mg-op" data-g="' + esc(g.id) + '" data-op="rn" title="重命名">✎</button><button class="mg-op" data-g="' + esc(g.id) + '" data-op="rm" title="删除分组">✕</button></span></div>' +
(arr.length ? arr.map(x => itemHtml(x, custom.indexOf(x))).join('') : '<div class="ta-empty">这个分组还没有内容</div>') +
'</div>';
});
const ungrouped = custom.filter(x => !x.grp);
html += '<div class="cal-card glass mg-block mg-ungrouped"><div class="cal-card-title mg-title"><span class="mg-name">未分组</span><span class="mg-cnt">(' + ungrouped.length + ')</span></div>';
if (!ungrouped.length) html += '<div class="ta-empty">暂无未分组位置卡，可在上方批量输入</div>';
html += ungrouped.map(x => itemHtml(x, custom.indexOf(x))).join('');
html += '</div>';
listEl.innerHTML = html;
listEl.querySelectorAll('.ta-del').forEach(b => {
b.addEventListener('click', () => {
const list = getCustom();
list.splice(Number(b.dataset.idx), 1);
if (saveCustom(list) === false) return; // #1520：同上
renderMineList();
toast('已删除');
});
});
bindGroupOps();
}
function itemHtml(x, idx) {
return '<div class="tc-qrow"><div class="tc-qmain"><div class="tc-qtext">' + esc(x.t) + '</div></div>' +
'<button class="ta-del" data-idx="' + idx + '">✕</button></div>';
}
function refreshGrpSelect() {
if (!window.cardGroups) { setTimeout(refreshGrpSelect, 50); return; }
const grpSel = document.getElementById('cloc-batch-grp');
if (!grpSel) return;
const groups = getGroups();
grpSel.innerHTML = window.cardGroups.grpOnlyOptsHtml(groups, grpSel.value);
window.cardGroups.bindNewGrp(grpSel, groups, function () { saveGroups(groups); });
}
function bindGroupOps() {
const wrap = document.getElementById('cloc-mine-list');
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
const list = getCustom();
list.forEach(x => { if (x.grp === gid) x.grp = ''; });
if (saveCustom(list) === false) return; // #1520：拦下＝这一发没落笔，不动分组账也不报成功
saveGroups(groups.filter(x => x.id !== gid));
refreshGrpSelect();
renderMineList();
toast('已删除分组「' + g.name + '」');
});
}
});
});
}
function switchTab2(tab) {
tab2 = tab;
const tabsWrap = document.getElementById('loc-tabs');
if (tabsWrap) tabsWrap.querySelectorAll('.cc-tab').forEach(t => t.classList.toggle('sel', t.dataset.tab === tab));
const sysPanel = document.getElementById('loc-sys-panel');
const minePanel = document.getElementById('loc-mine-panel');
if (sysPanel) sysPanel.hidden = tab !== 'sys';
if (minePanel) minePanel.hidden = tab !== 'mine';
if (tab === 'sys') renderSysList(); else renderMineList();
}
function renderPage() {
document.querySelectorAll('#page-loc-cards .fav-tab').forEach(tab => {
tab.classList.toggle('sel', tab.dataset.loctab === cat);
});
const defEl = document.getElementById('loc-default');
if (defEl) defEl.checked = getUseDefault();
refreshGrpSelect();
switchTab2(tab2);
updateEntryCount();
}
const defEl = document.getElementById('loc-default');
if (defEl) {
defEl.addEventListener('change', () => {
store.set(DEF_KEY, defEl.checked ? '1' : '0');
renderPage();
toast(defEl.checked ? '系统预设位置卡已开启' : '系统预设位置卡已关闭（仅用你添加的位置卡）');
});
}
document.querySelectorAll('#page-loc-cards .fav-tab').forEach(tab => {
tab.addEventListener('click', () => { cat = tab.dataset.loctab; renderPage(); });
});
const tabsWrap = document.getElementById('loc-tabs');
if (tabsWrap) {
tabsWrap.querySelectorAll('.cc-tab').forEach(tab => {
tab.addEventListener('click', () => { switchTab2(tab.dataset.tab); });
});
}
const batchAdd = document.getElementById('cloc-batch-add');
if (batchAdd) {
refreshGrpSelect();
batchAdd.addEventListener('click', () => {
const ta = document.getElementById('cloc-batch');
const raw = ta ? ta.value : '';
const items = raw.split('\n').map(s => s.trim()).filter(Boolean);
if (!items.length) { toast('请输入内容，每行一个'); return; }
const grpSel = document.getElementById('cloc-batch-grp');
const parsed = window.cardGroups ? window.cardGroups.parseCatVal(grpSel ? grpSel.value : '') : null;
const list = getCustom();
items.forEach(it => {
const x = { t: it };
if (parsed && parsed.grp) x.grp = parsed.grp;
list.push(x);
});
if (saveCustom(list) === false) return; // #1520：拦下＝输入框原样保留（用户才有料可「再点一次」）
if (ta) ta.value = '';
switchTab2('mine');
toast('已添加 ' + items.length + ' 条位置卡');
});
}
const newGrpBtn = document.getElementById('loc-new-grp');
if (newGrpBtn) {
newGrpBtn.addEventListener('click', () => {
const groups = getGroups();
if (!window.cardGroups) { toast('分组功能尚未就绪，请稍后再试'); return; }
window.cardGroups.addFlow(groups, g => {
if (!g) return;
saveGroups(groups);
refreshGrpSelect();
renderMineList();
toast('已新建分组「' + g.name + '」');
});
});
}
const liLoc = document.getElementById('li-loc-cards');
const locPage = document.getElementById('page-loc-cards');
if (liLoc && locPage) {
liLoc.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
locPage.hidden = false;
cat = 'dir';
tab2 = 'sys';
const tw = document.getElementById('loc-tabs'); if (tw) tw.style.display = 'none';
renderPage();
});
}
const back = document.getElementById('loc-cards-back');
if (back) {
back.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-chatcard');
if (home) home.hidden = false;
});
}
renderPage();
window.__cardSearchFns = window.__cardSearchFns || [];
window.__cardSearchFns.push({ name: 'TA在身边位置卡', fn: function (kw) {
const out = [];
try {
CATS.forEach(function (c) {
(LIB[c] || []).forEach(function (x) {
if (x && String(x).toLowerCase().indexOf(kw) >= 0) out.push({ t: String(x), cat: LABEL[c] + '·系统' });
});
});
getCustom().forEach(function (item) {
const txt = item && item.t ? String(item.t) : '';
if (txt && txt.toLowerCase().indexOf(kw) >= 0) out.push({ t: txt, cat: '自定义·我的' });
});
} catch (e) {}
return out;
} });
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("loc-lib.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("loc-lib.js"); try { console.error("[JS] loc-lib.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[loc-lib.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/p2-features.js ===== */
(function () { try {
(function () {
const uid = window.activePrefix();
const store = window.activeStore();
function pushHist(key, text) {
try {
const list = JSON.parse(store.get(key) || '[]');
list.unshift({ text: text, ts: Date.now() });
if (list.length > 200) list.length = 200;
store.set(key, JSON.stringify(list));
try { if (window.idbSet) window.idbSet(window.activePrefix() + ':' + key, JSON.stringify(list)); } catch (e) {}
} catch (e) {}
}
function restoreHist(key) {
try {
if (window.idbGet && !store.get(key)) {
const myPrefix = window.activePrefix();
window.idbGet(myPrefix + ':' + key).then(v => {
if (window.activePrefix() !== myPrefix) return;
if (!v) return;
try { store.set(key, typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) {}
});
}
} catch (e) {}
}
restoreHist('memo-history');
restoreHist('mood-history');
function fmtTime(ts) {
if (!ts) return '';
const d = new Date(ts);
const p = (n) => (n < 10 ? '0' + n : '' + n);
return p(d.getHours()) + ':' + p(d.getMinutes());
}
function dayStr(d) {
return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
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
const statsApp = document.querySelector('.app[data-app="stats"]');
const statsPage = document.getElementById('page-stats');
if (statsApp && statsPage) {
statsApp.addEventListener('click', () => {
const editing = Array.from(document.querySelectorAll('.app-grid')).some(g => g.classList.contains('editing'));
if (editing) return;
document.querySelectorAll('.page').forEach(p => p.hidden = true);
statsPage.hidden = false;
renderStats();
});
}
const statsBack = document.getElementById('stats-back');
if (statsBack) {
statsBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-phone');
if (home) home.hidden = false;
});
}
function statsInfoCard(icon, label, value) {
return '<div class="stats-row"><span class="stats-label">' + icon + ' ' + label + '</span><span class="stats-num" style="font-size:15px">' + value + '</span></div>';
}
function fmtDTFull(ts) {
if (!ts) return '';
const d = new Date(ts);
const p = (n) => (n < 10 ? '0' + n : '' + n);
return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + p(d.getHours()) + ':' + p(d.getMinutes());
}
function calcStreak(dateSet) {
const dates = Array.from(dateSet).sort();
if (!dates.length) return 0;
let max = 1, cur = 1;
for (let i = 1; i < dates.length; i++) {
const diff = (new Date(dates[i]) - new Date(dates[i - 1])) / 864e5;
if (diff === 1) { cur++; max = Math.max(max, cur); } else cur = 1;
}
return max;
}
const statsFoldOpen = { askcoin: false, games: false };
function statsFoldSection(icon, title, unit, rows, emptyText, key) {
const n = rows.length;
const open = n > 0 && !!statsFoldOpen[key];
let html = '<div class="stats-sec stats-fold' + (open ? ' open' : '') + '"' +
(n ? ' data-stats-fold="' + key + '"' : '') + '>' +
'<div class="stats-sec-head stats-fold-head"' + (n ? ' role="button" tabindex="0"' : '') +
' aria-expanded="' + (open ? 'true' : 'false') + '">' +
'<span class="stats-sec-title">' + icon + title + '</span>' +
'<span class="stats-fold-right"><span class="stats-sec-count">' + n + ' ' + unit + '</span>' +
(n ? '<span class="stats-fold-caret">▾</span>' : '') + '</span></div>' +
'<div class="stats-fold-body">';
if (!n) {
html += '<div class="ta-empty">' + emptyText + '</div>';
} else {
html += '<div class="stats-list">';
for (let i = n - 1; i >= 0; i--) {
const r = rows[i];
html += '<div class="stats-item">' +
'<span class="stats-item-name">' + r.main + '</span>' +
'<span class="stats-item-num dt">' + r.sub + '</span></div>';
}
html += '</div>';
}
return html + '</div></div>';
}
function statsFoldToggle(sec) {
if (!sec) return;
const key = sec.getAttribute('data-stats-fold');
const head = sec.querySelector('.stats-fold-head');
const open = !statsFoldOpen[key];
statsFoldOpen[key] = open;
sec.classList.toggle('open', open);
if (head) head.setAttribute('aria-expanded', open ? 'true' : 'false');
}
document.addEventListener('click', function (e) {
const sec = e.target && e.target.closest ? e.target.closest('.stats-sec[data-stats-fold]') : null;
if (!sec) return;
const head = sec.querySelector('.stats-fold-head');
if (!head || !head.contains(e.target)) return;
statsFoldToggle(sec);
});
document.addEventListener('keydown', function (e) {
if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
const head = e.target && e.target.closest ? e.target.closest('.stats-fold-head') : null;
if (!head) return;
e.preventDefault();
statsFoldToggle(head.parentNode);
});
function fmtMDHM(ts) {
if (!ts) return '';
const t = new Date(ts);
return String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0') + ' ' +
String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0');
}
const escH = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
function statsBarSection(icon, title, countMap, topLabel, emptyText) {
const entries = [];
for (const k in countMap) if (countMap.hasOwnProperty(k)) entries.push({ name: k, count: countMap[k] });
entries.sort((a, b) => b.count - a.count);
let html = '<div class="stats-sec">' +
'<div class="stats-sec-head"><span class="stats-sec-title">' + icon + title + '</span>' +
'<span class="stats-sec-count">' + entries.length + ' 种</span></div>';
if (!entries.length) {
html += '<div class="ta-empty">' + emptyText + '</div>';
} else {
const top = entries[0].name;
const topCount = entries[0].count;
html += '<div class="stats-top">' +
'<div class="stats-top-tag">' + topLabel + '</div>' +
'<div class="stats-top-name">「' + String(top).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '」</div>' +
'<div class="stats-top-num">' + topCount + ' 次</div></div>';
html += '<div class="stats-list">';
entries.slice(0, 5).forEach(e => {
html += '<div class="stats-item">' +
'<span class="stats-item-name">' + String(e.name).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '</span>' +
'<span class="stats-item-num">' + e.count + '</span></div>';
});
html += '</div>';
}
return html + '</div>';
}
function ccCardSet() {
const set = {};
try {
const rawOwn = (window.storeFor && window.storeFor(window.__activeCid || 'default') || store).get('cc-groups');
const rawPub = (window.xyStore ? window.xyStore('xy-home-v2').get('cc-groups-public') : null);
[rawOwn, rawPub].forEach(raw => {
if (!raw) return;
const g = JSON.parse(raw);
if (!g || !g.text) return;
(g.text || []).forEach(([gname, arr]) => (arr || []).forEach(c => {
if (typeof c === 'string' && c.indexOf('|||') < 0 && c.indexOf('data:') !== 0 && c.indexOf('@@m:') < 0 && !/^https?:\/\//i.test(c) && !(window.mochiMediaIsToken && window.mochiMediaIsToken(c))) set[c] = 1;
}));
});
} catch (e) {}
return set;
}
function ccTextRankSection(icon, title, countMap, topLabel, emptyText, max, dataKey) {
const entries = [];
for (const k in countMap) if (countMap.hasOwnProperty(k)) entries.push({ name: k, count: countMap[k] });
entries.sort((a, b) => b.count - a.count);
let html = '<div class="stats-sec">' +
'<div class="stats-sec-head"><span class="stats-sec-title">' + icon + title + '</span>' +
'<span class="stats-sec-count">' + entries.length + ' 种</span></div>';
if (!entries.length) {
html += '<div class="ta-empty">' + emptyText + '</div>';
} else {
const top = entries[0].name;
const topCount = entries[0].count;
html += '<div class="stats-top">' +
'<div class="stats-top-tag">' + topLabel + '</div>' +
'<div class="stats-top-name">「' + String(top).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '」</div>' +
'<div class="stats-top-num">' + topCount + ' 次</div></div>';
html += '<div class="stats-list">';
const shown = Math.min(max || 5, entries.length);
for (let i = 0; i < shown; i++) {
const e = entries[i];
html += '<div class="stats-item">' +
'<span class="stats-item-name">' + String(e.name).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;') + '</span>' +
'<span class="stats-item-num">' + e.count + ' 次</span></div>';
}
html += '</div>';
if (entries.length > shown) {
html += '<div class="stats-more" data-cc-more="' + title + '" data-cc-key="' + dataKey + '">查看更多 ' + entries.length + ' 种字卡 ▾</div>';
}
}
return html + '</div>';
}
function openCcTopModal(title, entries, emptyText) {
if (!entries || !entries.length) { toast(emptyText || '暂无使用记录'); return; }
const sorted = entries.slice().sort((a, b) => b.count - a.count);
const top = sorted.slice(0, 100);
let txt = '共 ' + sorted.length + ' 张自定义字卡使用过，按次数从高到低\n\n';
top.forEach((e, i) => {
txt += (i + 1) + '. ' + String(e.name) + '  ×' + e.count + '\n';
});
if (sorted.length > 100) txt += '\n… 仅显示前 100 名';
if (window.openModal) window.openModal(title, '', function () {}, { staticText: txt, noInput: true, okText: '知道了' });
}
function renderCcStats() {
const ccEl = document.getElementById('st-cc-content');
if (!ccEl) return;
let msgs2 = [];
try { msgs2 = (window.getChatMsgs ? window.getChatMsgs() : JSON.parse(store.get('chat-msgs') || '[]')); } catch (e) {}
if (!msgs2.length || !msgs2.some(m => m && m.side && m.text)) {
ccEl.innerHTML = '<div class="ta-empty">暂无聊天记录</div>';
return;
}
const cardSet = ccCardSet();
const mineCount = {}, taCount = {};
const name = store.get('lbl-partner') || 'TA';
const myName = store.get('lbl-user') || '我';
const EXPR_CORE_RE = /[^0-9A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF\uAC00-\uD7AF]/g;
msgs2.forEach(m => {
if (!m || typeof m.text !== 'string' || !m.side) return;
if (m.special || m.retracted) return;
if (m.text.indexOf('data:') === 0 || m.text.indexOf('http') === 0) return;
if (m.text.indexOf('@@m:') >= 0) return; // FIX 2026-09-17 #648 混排令牌的消息也不入「常用文字字卡」榜（榜面文本会直出令牌串）
if (window.mochiMediaIsToken && window.mochiMediaIsToken(m.text)) return; // FIX 2026-09-13 #394 存量乱码消息不入「常用文字字卡」榜
const core = m.text.replace(EXPR_CORE_RE, '');
if (!core) return;
if (!(m.text in cardSet)) return;
if (m.side === 'out') mineCount[m.text] = (mineCount[m.text] || 0) + 1;
else taCount[m.text] = (taCount[m.text] || 0) + 1;
});
const mineN = Object.keys(mineCount).length, taN = Object.keys(taCount).length;
ccEl.innerHTML =
'<div style="margin-bottom:16px"><div style="font-size:13px;font-weight:700;color:#555;margin-bottom:8px">自定义字卡（公用 + 专属）使用统计</div>' +
'<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><div style="font-size:12px;color:var(--muted);width:28px">' + escH(myName) + '</div>' +
'<div style="flex:1;height:8px;background:rgba(0,0,0,.06);border-radius:4px;overflow:hidden"><div style="height:100%;background:var(--ink);width:' + ((mineN + taN) ? Math.round(mineN / (mineN + taN) * 100) : 0) + '%;border-radius:4px"></div></div>' +
'<div style="font-size:12px;color:var(--ink);width:auto;text-align:right;white-space:nowrap">' + mineN + ' 种</div></div>' +
'<div style="display:flex;align-items:center;gap:8px"><div style="font-size:12px;color:var(--muted);width:28px">' + escH(name) + '</div>' +
'<div style="flex:1;height:8px;background:rgba(0,0,0,.06);border-radius:4px;overflow:hidden"><div style="height:100%;background:#999;width:' + ((mineN + taN) ? Math.round(taN / (mineN + taN) * 100) : 0) + '%;border-radius:4px"></div></div>' +
'<div style="font-size:12px;color:var(--ink);width:auto;text-align:right;white-space:nowrap">' + taN + ' 种</div></div></div>' +
ccTextRankSection('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>', escH(myName) + ' 发的文字字卡', mineCount, '常用文字', '你还用过自定义字卡里的文字卡', 5, 'mine') +
ccTextRankSection('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 10h16M4 14h16M4 18h16"/></svg>', escH(name) + ' 发的文字字卡', taCount, '常用文字', '联系人还没用过自定义字卡里的文字卡', 5, 'ta');
ccEl.__ccMine = []; for (const k in mineCount) if (mineCount.hasOwnProperty(k)) ccEl.__ccMine.push({ name: k, count: mineCount[k] });
ccEl.__ccTa = []; for (const k in taCount) if (taCount.hasOwnProperty(k)) ccEl.__ccTa.push({ name: k, count: taCount[k] });
}
function renderStats() {
renderCcStats();
let msgs = [];
try { msgs = (window.getChatMsgs ? window.getChatMsgs() : JSON.parse(store.get('chat-msgs') || '[]')); } catch (e) {}
const real = msgs.filter(m => m && m.side && m.text);
const firstTs = real.length ? (real[0].ts || Date.now()) : 0;
const lastTs = real.length ? (real[real.length - 1].ts || firstTs) : 0;
let daysStart = firstTs;
try {
const loveStart = store.get('love-start');
if (loveStart) {
const ls = new Date(loveStart + 'T00:00:00').getTime();
if (!isNaN(ls)) daysStart = ls;
}
} catch (e) {}
const days = daysStart ? Math.max(0, Math.floor((Date.now() - daysStart) / 864e5)) : 0;
const recordEl = document.getElementById('st-record-cards');
if (recordEl) {
let mine = 0, ta = 0, textChars = 0;
real.forEach(m => {
if (m.side === 'out') mine++; else ta++;
if (typeof m.text === 'string' && m.text.indexOf('data:') !== 0) textChars += m.text.length;
});
let favsCount = 0;
try { favsCount = (JSON.parse(store.get('fav-msgs') || '[]') || []).length; } catch (e) {}
recordEl.innerHTML =
statsInfoCard('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>', '第一次聊天', fmtDTFull(firstTs) || '暂无记录') +
statsInfoCard('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M10 2h4"/></svg>', '最近聊天', fmtDTFull(lastTs) || '暂无记录') +
statsInfoCard('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 01-.9 3.8 8.5 8.5 0 01-7.6 4.7 8.38 8.38 0 01-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 01-.9-3.8 8.5 8.5 0 014.7-7.6 8.38 8.38 0 013.8-.9h.5a8.48 8.48 0 018 8v.5z"/></svg>', '聊天消息', (mine + ta) + ' 条') +
statsInfoCard('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><path d="M9 13l2 2 4-4"/></svg>', '文字数量', textChars + ' 字') +
statsInfoCard('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 5 5.6.8-4 4 .9 5.6-4.9-2.6-4.9 2.6.9-5.6-4-4 5.6-.8z"/></svg>', '收藏记录', favsCount + ' 条');
}
const chatEl = document.getElementById('st-chat-content');
if (chatEl) {
if (!real.length) { chatEl.innerHTML = '<div class="ta-empty">暂无聊天记录</div>'; }
else {
let userCount = 0, taCount = 0;
const hourCount = {}, dayCount = {}, dateCount = {};
const dayNames = ['日', '一', '二', '三', '四', '五', '六'];
real.forEach(m => {
if (m.side === 'out') userCount++; else taCount++;
const t = new Date(m.ts || Date.now());
hourCount[t.getHours()] = (hourCount[t.getHours()] || 0) + 1;
dayCount[t.getDay()] = (dayCount[t.getDay()] || 0) + 1;
const ds = t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
dateCount[ds] = (dateCount[ds] || 0) + 1;
});
const total = userCount + taCount;
const userPct = total ? Math.round(userCount / total * 100) : 0;
const taPct = total ? Math.round(taCount / total * 100) : 0;
let peakHour = 0, peakHourVal = 0;
for (const h in hourCount) if (hourCount[h] > peakHourVal) { peakHourVal = hourCount[h]; peakHour = Number(h); }
let peakDay = 0, peakDayVal = 0;
for (const d in dayCount) if (dayCount[d] > peakDayVal) { peakDayVal = dayCount[d]; peakDay = Number(d); }
const totalDays = Math.max(1, Math.floor((Date.now() - firstTs) / 864e5));
let maxSingle = 0;
for (const d in dateCount) maxSingle = Math.max(maxSingle, dateCount[d]);
const name = store.get('lbl-partner') || 'TA';
chatEl.innerHTML =
'<div style="margin-bottom:16px"><div style="font-size:13px;font-weight:700;color:#555;margin-bottom:8px">消息比例</div>' +
'<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><div style="font-size:12px;color:var(--muted);width:28px">我</div>' +
'<div style="flex:1;height:8px;background:rgba(0,0,0,.06);border-radius:4px;overflow:hidden"><div style="height:100%;background:var(--ink);width:' + userPct + '%;border-radius:4px"></div></div>' +
'<div style="font-size:12px;color:var(--ink);width:76px;text-align:right">' + userCount + ' 条 ' + userPct + '%</div></div>' +
'<div style="display:flex;align-items:center;gap:8px"><div style="font-size:12px;color:var(--muted);width:28px">' + name + '</div>' +
'<div style="flex:1;height:8px;background:rgba(0,0,0,.06);border-radius:4px;overflow:hidden"><div style="height:100%;background:#999;width:' + taPct + '%;border-radius:4px"></div></div>' +
'<div style="font-size:12px;color:var(--ink);width:76px;text-align:right">' + taCount + ' 条 ' + taPct + '%</div></div></div>' +
statsInfoCard('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>', '最常聊天时间', peakHour + ':00 - ' + ((peakHour + 1) % 24) + ':00') +
statsInfoCard('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>', '最常聊天日期', '星期' + dayNames[peakDay]) +
statsInfoCard('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="20" x2="6" y2="14"/><line x1="12" y1="20" x2="12" y2="8"/><line x1="18" y1="20" x2="18" y2="11"/></svg>', '平均每日消息', Math.round(total / totalDays) + ' 条') +
statsInfoCard('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1 3-3 4-3 7a3 3 0 006 0c0-1-.3-2-.8-3 1.8 1 3 3 3 5a6 6 0 11-12 0c0-4 3-6 4.5-8.5z"/></svg>', '最长连续聊天', calcStreak(Object.keys(dateCount)) + ' 天') +
statsInfoCard('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/></svg>', '单日最高消息', maxSingle + ' 条') +
(function () {
const myName = store.get('lbl-user') || '我';
function rpSec(title, list, emptyTxt) {
let sum = 0; list.forEach(m => { sum += Number(m.rpAmount || 0); });
return '<div class="stats-sec"><div class="stats-sec-head"><span class="stats-sec-title">🧧 ' + title + '</span>' +
'<span class="stats-sec-count">' + list.length + ' 笔</span></div>' +
(list.length ? '<div class="stats-top"><div class="stats-top-tag">累计心意币</div><div class="stats-top-name">¥' + sum.toFixed(2) + '</div><div class="stats-top-num">共 ' + list.length + ' 次</div></div>'
: '<div class="ta-empty">' + emptyTxt + '</div>') +
'</div>';
}
return rpSec(myName + ' 发红包', msgs.filter(m => m && m.special === 'redpacket' && m.side === 'out'), '我还没有发过红包（红包也是心意币，去发一个试试）') +
rpSec(escH(name) + ' 发红包', msgs.filter(m => m && m.special === 'redpacket' && m.side === 'in'), '还没有 ' + escH(name) + ' 发的红包');
})() +
statsFoldSection('🪙', name + '申请心意币记录', '笔',
msgs.filter(m => m && m.special === 'askcoin').map(m => ({
main: '+¥' + (Number(m.askFen || 0) / 100).toFixed(2),
sub: fmtMDHM(m.askTs || m.ts)
})),
escH(name) + ' 还没有向 Mochi 申请过', 'askcoin') +
(function () {
const GAME_SPECIAL = { brick: '双人打砖块', pong: '乒乓', snake: '贪吃蛇', memory: '记忆翻牌', rps: '猜拳', c4: '四子棋', ms: '合作扫雷' };
const GAME_KIND = { rps: '猜拳', pong: 'Pong', snake: '双人贪吃蛇', gomoku: '五子棋', linkup: '连连看', match3: '消消乐', auction: '心意币拍卖会' };   // TA 主动邀请（cuddle 贴贴不算游戏）
const GAME_NAME_RE = /^(四子棋|合作扫雷|记忆翻牌|双人打砖块|Pong)/;
const rows = [];
const push = (m, mainTxt, ico) => {
if (!m) return;
rows.push({ main: (ico || '🎮') + ' ' + escH(mainTxt), sub: fmtMDHM(m.ts || m.rpTs), ts: m.ts || m.rpTs || 0 });
};
msgs.forEach(m => {
if (!m) return;
if (m.special && GAME_SPECIAL[m.special]) push(m, GAME_SPECIAL[m.special] + ' · ' + (m.text || ''), '🎮');
else if (m.gInv && GAME_KIND[m.gInv]) push(m, name + ' 邀请玩 ' + GAME_KIND[m.gInv], '📩');
});
msgs.forEach(m => {
if (!m || !m.text || !GAME_NAME_RE.test(m.text)) return;
if (m.special && GAME_SPECIAL[m.special]) return;
if (m.gInv) return;
push(m, m.text, '🎮');
});
const seen = new Set();
const uniq = rows.filter(r => { const k = r.main + '|' + r.sub; if (seen.has(k)) return false; seen.add(k); return true; });
uniq.sort((a, b) => (a.ts || 0) - (b.ts || 0));
return statsFoldSection('🎮', '小游戏记录', '条', uniq, '还没有小游戏记录（更多功能 → 小游戏，和 TA 玩一局试试）', 'games');
})();
}
}
const exprEl = document.getElementById('st-expr-content');
if (exprEl) {
if (!real.length) { exprEl.innerHTML = '<div class="ta-empty">暂无聊天记录</div>'; }
else {
const emotion = {}, heart = {}, intent = {};
real.forEach(m => {
(m.mood || []).forEach(md => {
if (!md || typeof md !== 'object') return;
if (!md.label) return;
if (md.tag === '交流意图') intent[md.label] = (intent[md.label] || 0) + 1;
else if (md.tag === '心意') heart[md.label] = (heart[md.label] || 0) + 1;
else emotion[md.label] = (emotion[md.label] || 0) + 1;
});
});
exprEl.innerHTML =
statsBarSection('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9.5l.01.01M15 9.5l.01.01"/></svg>', '情绪字卡', emotion, '常见情绪', '暂无使用记录') +
statsBarSection('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20.5S4.5 15.2 4.5 9.9A4.9 4.9 0 0112 7.1a4.9 4.9 0 017.5 2.8c0 5.3-7.5 10.6-7.5 10.6z"/><path d="M19 3.5l.6 1.9 1.9.6-1.9.6-.6 1.9-.6-1.9-1.9-.6 1.9-.6z"/></svg>', '心意字卡', heart, '常传递心意', '暂无使用记录') +
statsBarSection('<svg class="st-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8.5 8.5 0 01-12.6 7.4L4 21l1.5-4.4A8.5 8.5 0 1121 12z"/><path d="M8.5 10h7M8.5 13h4.5"/></svg>', '交流意图', intent, '常用交流', '暂无使用记录');
}
}
const daysEl = document.getElementById('st-days');
if (daysEl) daysEl.textContent = days;
}
document.querySelectorAll('#page-stats .fav-tab').forEach(tab => {
tab.addEventListener('click', () => {
document.querySelectorAll('#page-stats .fav-tab').forEach(x => x.classList.toggle('sel', x === tab));
const k = tab.dataset.stab;
document.querySelectorAll('#page-stats .cal-card').forEach(c => {
c.hidden = c.dataset.stpanel !== k;
});
if (k === 'cc') renderCcStats();
});
});
document.addEventListener('click', function (e) {
const more = e.target.closest('[data-cc-more]');
if (!more) return;
const title = more.getAttribute('data-cc-more');
const key = more.getAttribute('data-cc-key');
if (!title || !key) return;
const ccEl = document.getElementById('st-cc-content');
if (!ccEl) return;
const prop = key === 'mine' ? '__ccMine' : '__ccTa';
const entries = ccEl[prop] || [];
if (entries.length) {
openCcTopModal(title, entries, '暂无使用记录');
}
});
const interactApp = document.querySelector('.app[data-app="interact"]');
const interactPage = document.getElementById('page-interact');
if (interactApp && interactPage) {
interactApp.addEventListener('click', () => {
const editing = Array.from(document.querySelectorAll('.app-grid')).some(g => g.classList.contains('editing'));
if (editing) return;
if (window.renderAskRecords) window.renderAskRecords();
document.querySelectorAll('.page').forEach(p => p.hidden = true);
interactPage.hidden = false;
});
}
const interactBack = document.getElementById('interact-back');
if (interactBack) {
interactBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-phone');
if (home) home.hidden = false;
});
}
const DEF_PLACES = ['在家', '在公司', '在咖啡店', '在公园', '在图书馆', '在路上', '在朋友家', '在健身房', '在超市', '在电影院', '在便利店', '在书店', '在地铁上', '在阳台', '在河边', '在小区楼下', '在面包店', '在车站', '在自习室'];
const DEF_ACTIONS = ['刷手机', '看书', '发呆', '听歌', '写东西', '吃零食', '喝奶茶', '散步', '玩游戏', '想你', '看电影', '追剧', '刷视频', '等快递', '收拾房间', '洗衣服', '做饭', '泡茶', '吃水果', '拍照'];
const DEF_CHECK_MSGS = ['想你了', '记得按时吃饭', '今天也很喜欢你', '早点休息', '有空给我回消息', '别太累', '喝水了吗', '今天开心吗', '我今天有点累', '我今天很开心', '我今天有点想你', '我今天有点无聊', '今天过得怎么样', '记得多穿点', '路上注意安全', '晚安'];
const CK_DEF_KEY = 'checkin-cards-default';
function getCkDefault() {
const v = store.get(CK_DEF_KEY);
return v === null ? true : v === '1';
}
function ckList(k, def) {
try {
const v = JSON.parse(store.get('checkin-cards-' + k) || 'null');
if (Array.isArray(v) && v.length) return v;
} catch (e) {}
return def.slice();
}
function ckSaveList(k, list) {
if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, 'checkin-cards-' + k, '寻踪字卡库')) return false;
store.set('checkin-cards-' + k, JSON.stringify(list));
return true;
}
function ckCustomList(k) {
try {
const v = JSON.parse(store.get('checkin-cards-' + k) || 'null');
if (Array.isArray(v)) return v;
} catch (e) {}
return [];
}
function ckItems(k) {
try {
const v = JSON.parse(store.get('checkin-cards-' + k) || 'null');
if (Array.isArray(v)) return v.map(x => typeof x === 'string' ? { t: x } : (x && typeof x === 'object' && x.t != null ? x : null)).filter(Boolean);
} catch (e) {}
return [];
}
function ckSaveItems(k, items) {
if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, 'checkin-cards-' + k, '寻踪字卡库')) return false;
store.set('checkin-cards-' + k, JSON.stringify(items));
return true;
}
function ckGroups(k) {
try {
const v = JSON.parse(store.get('checkin-cards-groups-' + k) || 'null');
if (Array.isArray(v)) return v;
} catch (e) {}
return [];
}
function ckSaveGroups(k, groups) {
if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, 'checkin-cards-groups-' + k, '寻踪字卡分组')) return false;
store.set('checkin-cards-groups-' + k, JSON.stringify(groups));
return true;
}
const CK_DEF_LIST = { place: DEF_PLACES, action: DEF_ACTIONS, msg: DEF_CHECK_MSGS };
function isCkCardOff(k, x) {
if (!CK_DEF_LIST[k]) return false; // #1520：k 不属于三类（防御：旧写法会静默拼出 ck-off-undefined 键）
if (CK_DEF_LIST[k].indexOf(x) < 0) return false; // #1519a：不是预设卡 ⇒ 预设开关一律不认
return store.get('ck-off-' + k + ':' + x) === '1' || !!(window.presetGroup && window.presetGroup.isOff('cck', k));
}
function setCkCardOff(k, x, off) { store.set('ck-off-' + k + ':' + x, off ? '1' : '0'); }
const CK_EN_KEY = 'checkin-en';
function ckEn() {
try {
const v = store.get(CK_EN_KEY);
return v === null ? true : v === '1';
} catch (e) { return true; }
}
window.checkinEnabled = ckEn;
window.checkinDeskOff = function () { return false; };
function ckMergeDef(custom, def) {
const seen = {};
return def.map(function (t) { return { t: t }; }).concat(custom).filter(function (x) {
if (x && x.t != null && !seen[x.t]) { seen[x.t] = 1; return true; }
return false;
});
}
function genCheckin() {
const useDefault = getCkDefault();
let places = ckItems('place');
let actions = ckItems('action');
let msgs = ckItems('msg');
if (!places.length) places = DEF_PLACES.map(t => ({ t }));
if (!actions.length) actions = DEF_ACTIONS.map(t => ({ t }));
if (!msgs.length) msgs = DEF_CHECK_MSGS.map(t => ({ t }));
if (useDefault) {
places = ckMergeDef(places, DEF_PLACES);
actions = ckMergeDef(actions, DEF_ACTIONS);
msgs = ckMergeDef(msgs, DEF_CHECK_MSGS);
}
const out = {};
let place = useDefault ? places.filter(p => !isCkCardOff('place', p.t)) : places.filter(p => DEF_PLACES.indexOf(p.t) < 0 && !isCkCardOff('place', p.t));
let action = useDefault ? actions.filter(a => !isCkCardOff('action', a.t)) : actions.filter(a => DEF_ACTIONS.indexOf(a.t) < 0 && !isCkCardOff('action', a.t));
let msg = useDefault ? msgs.filter(m => !isCkCardOff('msg', m.t)) : msgs.filter(m => DEF_CHECK_MSGS.indexOf(m.t) < 0 && !isCkCardOff('msg', m.t));
if (!place.length && !action.length && !msg.length) {
place = places.filter(p => !isCkCardOff('place', p.t));
action = actions.filter(a => !isCkCardOff('action', a.t));
msg = msgs.filter(m => !isCkCardOff('msg', m.t));
}
if (place.length) out.place = place[Math.floor(Math.random() * place.length)].t;
if (action.length) out.action = action[Math.floor(Math.random() * action.length)].t;
if (msg.length) out.msg = msg[Math.floor(Math.random() * msg.length)].t;
return out;
}
function ckHistRow(x, i) {
const parts = [x.t, x.place, x.action].filter(Boolean);
return '<div class="ck-location"><div class="ck-value" style="font-size:13px">' + window.mochiHistDel('i' + i, parts.join(' · ')) + parts.join(' · ') + '</div><div class="ck-label">' + (x.msg || '') + '</div></div>';
}
function renderCheckinHistory() {
const histEl = document.getElementById('ck-history');
if (!histEl) return;
try {
let h = [];
try { h = JSON.parse(store.get('checkin-history') || '[]'); } catch (e) { h = []; }
const valid = (Array.isArray(h) ? h : []).map((x, i) => ({ x, i })).filter(o => o.x && (o.x.place || o.x.action));
histEl.innerHTML = window.mochiHistFold(valid.map(o => ({ ts: Number(o.x.ts) || 0, html: ckHistRow(o.x, o.i) })), {
key: 'checkin-hist',
empty: '<div class="div-result-empty">暂无寻踪记录</div>',
todayEmpty: '<div class="dc-h-day-empty">今天暂无寻踪记录</div>'
});
} catch (e) {}
}
function delCheckinHistory(key) { if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, 'checkin-history', '寻踪记录')) return; // #1493 删除也是读改写：读不全先按住
let h = [];
try { h = JSON.parse(store.get('checkin-history') || '[]'); } catch (e) { return; }
const i = parseInt(String(key).replace(/^i/, ''), 10);
if (!(i >= 0) || !(i < h.length)) return;
h.splice(i, 1);
try {
store.set('checkin-history', JSON.stringify(h));
if (window.idbSet) window.idbSet(window.activePrefix() + ':checkin-history', JSON.stringify(h));
} catch (e) {}
renderCheckinHistory();
if (typeof window.toast === 'function') window.toast('已删除这条寻踪记录');
}
window.mochiHistDelBind(document.getElementById('ck-history'), { onDel: delCheckinHistory, title: '删除这条寻踪记录？' });
(function () {
if (window.idbGet) {
const myPrefix = window.activePrefix();
window.idbGet(myPrefix + ':checkin-history').then(v => {
if (window.activePrefix() !== myPrefix) return;
if (!v) return;
try {
const data = typeof v === 'string' ? JSON.parse(v) : v;
if (Array.isArray(data) && data.length && !store.get('checkin-history')) {
store.set('checkin-history', JSON.stringify(data));
}
} catch (e) {}
});
}
})();
const checkinApp = document.querySelector('.app[data-app="checkin"]');
const checkinPage = document.getElementById('page-checkin');
function applyCkDeskIcon() {
try {
if (!checkinApp) return;
let man = false;
try { man = (JSON.parse(store.get('hidden-icons') || '[]')).indexOf('checkin') >= 0; } catch (e) {}
checkinApp.style.display = man ? 'none' : '';
} catch (e) {}
}
function ckDisabledBanner() {
const card = document.getElementById('ck-card');
if (!card) return;
let el = document.getElementById('ck-off-tip');
if (!ckEn()) {
if (!el) {
el = document.createElement('div');
el.id = 'ck-off-tip';
el.setAttribute('style', 'margin:0 0 10px;padding:8px 10px;border-radius:10px;font-size:12.5px;line-height:1.55;border:1px solid rgba(128,128,128,.34);opacity:.82');
card.insertBefore(el, card.firstChild);
}
el.textContent = '已禁用：联系人无法再触发更新日常。下面是关闭前的最后一次日常；「TA在身边 · 位置感知」不受影响，照常可用。重新开启：设置 → 工具 → 寻踪（TA 的日常）。';
} else if (el) el.remove();
}
function syncCkSwitchUI() {
const on = ckEn();
const a = document.getElementById('sf-checkin-en');
if (a && a.checked !== on) a.checked = on;
const b = document.getElementById('ck-fe-en');
if (b && b.checked !== on) b.checked = on;
const sub = document.getElementById('sf-checkin-sub');
if (sub) sub.textContent = on ? 'TA 的日常随机刷新，桌面/聊天里都能寻踪' : '已禁用：联系人无法再触发更新日常（桌面【寻踪】仍可进入，页内「TA在身边 · 位置感知」照常用）';
ckDisabledBanner();
}
function ckToast(on) {
if (typeof window.toast !== 'function') return;
window.toast(on ? '寻踪已开启：日常继续更新、聊天入口恢复' : '已禁用：联系人无法再触发更新日常（桌面【寻踪】仍可进入，「TA在身边 · 位置感知」照常用）');
}
window.setCheckinEnabled = function (on) {
try { store.set(CK_EN_KEY, on ? '1' : '0'); } catch (e) {}
syncCkSwitchUI();
applyCkDeskIcon();
};
function bindCkSwitch(input) {
input.checked = ckEn();
input.addEventListener('change', function () {
window.setCheckinEnabled(input.checked);
ckToast(input.checked);
});
}
(function () {
if (document.getElementById('sf-checkin-row')) return;
const anchor = document.getElementById('row-open-divination');
if (!anchor || !anchor.parentNode) return;
const row = document.createElement('div');
row.className = 'set-row';
row.id = 'sf-checkin-row';
row.innerHTML =
'<div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/><path d="M11 8v3.4l2.4 1.4"/></svg></div>' +
'<div class="txt">寻踪（TA 的日常）<span class="sub" id="sf-checkin-sub"></span></div>' +
'<label class="toggle"><input type="checkbox" id="sf-checkin-en"><span class="tk"></span></label>';
anchor.parentNode.insertBefore(row, anchor);
bindCkSwitch(row.querySelector('#sf-checkin-en'));
})();
(function () {
if (document.getElementById('ck-fe-en')) return;
const box = document.getElementById('ck-prob-box');
if (!box || !box.parentNode) return;
const grp = document.createElement('div');
grp.className = 'set-group glass';
grp.setAttribute('style', 'margin:10px 12px 0');
grp.innerHTML =
'<div class="gs-row"><span>启用寻踪（TA 的日常）</span><label class="toggle"><input type="checkbox" id="ck-fe-en"><span class="tk"></span></label></div>' +
'<div class="gs-sub">关闭后日常不再自动更新、不再推送到聊天、不再写新记录，聊天「更多功能」里的寻踪与点 TA 头像的寻踪半框一并收起。桌面【寻踪】图标仍在（点进去看得到「已禁用」说明，页里的「TA在身边 · 位置感知」是独立功能、照常可用）。下面那个「发送到聊天」概率与已有寻踪记录都不受影响，重新开启即恢复。设置 → 工具 里有同一个开关。</div>';
box.parentNode.insertBefore(grp, box);
bindCkSwitch(document.getElementById('ck-fe-en'));
})();
applyCkDeskIcon();
syncCkSwitchUI();
document.addEventListener('contact-switched', function () { applyCkDeskIcon(); syncCkSwitchUI(); });
if (window.__mochiDataReady) { applyCkDeskIcon(); syncCkSwitchUI(); }
else document.addEventListener('mochi-restore-done', function () { applyCkDeskIcon(); syncCkSwitchUI(); });
document.addEventListener('decor-exited', applyCkDeskIcon);
function ckLast() { const v = parseInt(store.get('checkin-last'), 10); return isNaN(v) ? 0 : v; }
function ckNext() { const v = parseFloat(store.get('checkin-next')); return isNaN(v) ? 0 : v; }
function renderCheckinUI(ck) {
const place = document.getElementById('ck-place');
const action = document.getElementById('ck-action');
const msg = document.getElementById('ck-msg');
const status = document.getElementById('ck-status');
const name = store.get('lbl-partner') || 'TA';
if (place) place.textContent = ck.place || '';
if (action) action.textContent = ck.action || '';
if (msg) msg.textContent = ck.msg || '';
if (status) status.textContent = name + ' 的日常';
}
function recordCheckin(ck) { if (window.xyBigWriteHold && window.xyBigWriteHold(store, 'checkin-history')) return; // #1493 读不全先让路（#1403 已给这页折叠＋单删，这里补大键化后的顶库闸）
const entry = { t: fmtTime(Date.now()), place: ck.place, action: ck.action, msg: ck.msg, ts: Date.now() };
try {
const h = JSON.parse(store.get('checkin-history') || '[]');
h.push(entry);
store.set('checkin-history', JSON.stringify(h));
if (window.idbSet) window.idbSet(window.activePrefix() + ':checkin-history', JSON.stringify(h));
} catch (e) {}
renderCheckinHistory();
}
let ckBigPending = 0, ckBigSeq = 0, ckBigBypass = false;
function doCheckin() {
if (!ckEn()) return; // #823a 关闭即全静默：生成/推送/记录/重置计时一并停
const blind = ['place', 'action', 'msg'].filter(function (k) {
try { return typeof store.awaitingBigKey === 'function' && store.awaitingBigKey('checkin-cards-' + k); } catch (e) { return false; }
});
if (blind.length && !ckBigBypass) {
if (ckBigPending) return; // 已在等库：60 秒轮询/连点刷新不叠加第二发
ckBigPending = blind.length;
const seq = ++ckBigSeq;
blind.forEach(function (k) { try { store.requestBigKey('checkin-cards-' + k); } catch (e2) {} });
blind.forEach(function (k) {
let done = false;
try {
store.whenBigKeyBack('checkin-cards-' + k, function () {
if (seq !== ckBigSeq || done) return;
done = true;
if (--ckBigPending > 0) return;
doCheckin(); // 取齐了＝用完整池子生成（含开关开启时的合并与关闭时的只抽自定义）
});
} catch (e3) { if (!done) { done = true; ckBigPending--; } }
});
setTimeout(function () {
if (seq !== ckBigSeq || !ckBigPending) return;
ckBigSeq++; // 作废在途回调＝保底路径后不会再触发第二次生成
ckBigPending = 0;
ckBigBypass = true; // #1520：这一发按可读到的生成，且**不再重新武装一轮闸**——原先保底后
doCheckin(); // 4 秒保底：IDB 挂死也照旧按可读到的生成（宁可残缺不可静默停更）
}, 4000);
return;
}
ckBigBypass = false; // #1520：保底放行的这一发用掉即清，下一发觉回填落地后照常走闸
const ck = genCheckin();
store.set('checkin-current', JSON.stringify(ck));
renderCheckinUI(ck);
const name = store.get('lbl-partner') || 'TA';
let ckChatOn = true;
try { ckChatOn = Math.random() * 100 < (window.dcfGet ? window.dcfGet('checkin') : 100); } catch (e) {}
if (ckChatOn) {
if (window.chatAddSystem) {
window.chatAddSystem(name + ' 更新了一条日常');
}
if (window.chatAddIn) {
const line = [ck.place, ck.action, ck.msg].filter(Boolean).join(' · ');
if (line) window.chatAddIn(line);
}
if (Math.random() * 100 < 30) {
window.chatAddIn(name + ' 提醒你来寻踪.查岗');
}
}
recordCheckin(ck);
store.set('checkin-last', String(Date.now()));
store.set('checkin-next', String(1 + Math.random() * 7));
const p = document.getElementById('ck-p-place');
const a = document.getElementById('ck-p-action');
const m = document.getElementById('ck-p-msg');
if (p) p.textContent = ck.place || '';
if (a) a.textContent = ck.action || '';
if (m) m.textContent = ck.msg || '';
}
window.openCkPanel = function () {
if (!ckEn()) return; // #823b 关闭后点顶部 TA 头像不再弹寻踪半框（toggleCkPanel 同源）
const pc = document.getElementById('poke-card');
if (pc) pc.hidden = true;
const ep = document.getElementById('emoji-panel');
if (ep) ep.hidden = true;
if (window.closeAvlib) window.closeAvlib();
const panel = document.getElementById('ck-panel');
const nameEl = document.getElementById('ck-panel-name');
const name = store.get('lbl-partner') || 'TA';
if (nameEl) nameEl.textContent = name;
let cur = null;
try { cur = JSON.parse(store.get('checkin-current') || 'null'); } catch (e) {}
if (cur && cur.place) {
const p = document.getElementById('ck-p-place');
const a = document.getElementById('ck-p-action');
const m = document.getElementById('ck-p-msg');
if (p) p.textContent = cur.place || '';
if (a) a.textContent = cur.action || '';
if (m) m.textContent = cur.msg || '';
} else {
doCheckin();
}
const upd = document.getElementById('ck-p-updated');
if (upd) {
const last = parseInt(store.get('checkin-last'), 10);
upd.textContent = last ? '更新于 ' + fmtTime(last) : '';
}
if (panel) panel.hidden = false;
};
function closeCkPanel() {
const p = document.getElementById('ck-panel');
if (p) p.hidden = true;
}
window.closeCkPanel = closeCkPanel;
window.toggleCkPanel = function () {
const p = document.getElementById('ck-panel');
if (!p) return;
if (!p.hidden) { closeCkPanel(); return; }
window.openCkPanel();
};
document.addEventListener('click', (e) => {
const p = document.getElementById('ck-panel');
if (!p || p.hidden) return;
if (p.contains(e.target)) return; // 面板内部点击不关闭（含 ✕ / 「TA在身边」入口）
const av = document.getElementById('chat-partner-av');
if (av && (e.target === av || av.contains(e.target))) return;
closeCkPanel();
});
const ckPanelClose = document.getElementById('ck-panel-close');
if (ckPanelClose) ckPanelClose.addEventListener('click', () => { closeCkPanel(); });
let ckBootDone = false;
let ckWakeAt = 0;
document.addEventListener('visibilitychange', () => {
if (document.visibilityState === 'visible') ckWakeAt = Date.now() + 90000;
});
function checkAutoCheckin() {
if (document.hidden) return; // v3.5.127：后台不自动寻踪
if (Date.now() < ckWakeAt) return; // 回前台冷静期
if (!ckBootDone) return; // 首次：等数据就绪标志
try {
const now = Date.now();
let last = ckLast(), next = ckNext();
if (last > now || last < 0 || isNaN(last)) { last = 0; next = 0; }
if ((now - last) / 36e5 < next) return;
doCheckin();
} catch (e) {}
}
setInterval(function () { try { if (window.__mochiPhase) window.__mochiPhase('fish-tick'); } catch (e0) {} checkAutoCheckin(); }, 60000);
function bootCheckin() {
if (!window.__mochiDataReady) { setTimeout(bootCheckin, 500); return; }
ckBootDone = true;
checkAutoCheckin();
}
document.addEventListener('mochi-restore-done', bootCheckin);
setTimeout(bootCheckin, 3000);
window.openCheckinPage = function () {
if (!checkinPage) return;
document.querySelectorAll('.page').forEach(p => p.hidden = true);
checkinPage.hidden = false;
let cur = null;
try { cur = JSON.parse(store.get('checkin-current') || 'null'); } catch (e) {}
if (cur && cur.place) renderCheckinUI(cur);
else if (ckEn()) doCheckin();
ckDisabledBanner();
renderCheckinHistory();
};
if (checkinApp && checkinPage) {
checkinApp.addEventListener('click', () => {
const editing = Array.from(document.querySelectorAll('.app-grid')).some(g => g.classList.contains('editing'));
if (editing) return;
window.__ckFrom = '';
window.openCheckinPage();
});
}
const checkinBack = document.getElementById('checkin-back');
if (checkinBack) {
checkinBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
if (window.__ckFrom === 'chat') {
const chatPage = document.getElementById('page-chat');
if (chatPage) chatPage.hidden = false;
} else {
const home = document.getElementById('page-phone');
if (home) home.hidden = false;
}
window.__ckFrom = '';
});
}
const ckRefresh = document.getElementById('ck-refresh');
if (ckRefresh) {
let ckLastRefresh = 0;
ckRefresh.addEventListener('click', () => {
const now = Date.now();
if (now - ckLastRefresh < 5000) { toast('刷新太频繁，稍后再试'); return; }
ckLastRefresh = now;
if (!ckEn()) { toast('寻踪已禁用：设置 → 工具 → 寻踪 重新开启后才能刷新日常'); return; }
doCheckin();
});
}
const CK_DEFS = [
['place', DEF_PLACES],
['action', DEF_ACTIONS],
['msg', DEF_CHECK_MSGS]
];
const CK_LABEL = { place: '地点', action: '在做什么', msg: '说的话' };
(function cleanLegacyPresetInCk() {
try {
const MK = 'ck-mine-clean-v1';
if (store.get(MK) === '1') return;
const defMap = { place: DEF_PLACES, action: DEF_ACTIONS, msg: DEF_CHECK_MSGS };
Object.keys(defMap).forEach(k => {
let raw = null;
try { raw = JSON.parse(store.get('checkin-cards-' + k) || 'null'); } catch (e) { raw = null; }
if (!Array.isArray(raw)) return;
const cleaned = raw.filter(x => {
const t = x && typeof x === 'object' ? x.t : x;
return !(t != null && defMap[k].indexOf(String(t)) >= 0);
});
if (cleaned.length !== raw.length) ckSaveItems(k, cleaned);
});
store.set(MK, '1');
} catch (e) {}
})();
let ckTab = 'place';
function ckHasCustom(k) {
try {
const v = JSON.parse(store.get('checkin-cards-' + k) || 'null');
return Array.isArray(v) && v.length > 0;
} catch (e) { return false; }
}
let ckTab2 = 'sys';
function escCk(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function renderCkSysList() {
const listEl = document.getElementById('cck-sys-list');
const titleEl = document.getElementById('cck-sys-title');
if (titleEl) titleEl.textContent = CK_LABEL[ckTab] || '';
if (!listEl) return;
const useDefault = getCkDefault();
const def = { place: DEF_PLACES, action: DEF_ACTIONS, msg: DEF_CHECK_MSGS }[ckTab];
listEl.innerHTML = '';
if (!useDefault) {
const tip = document.createElement('div');
tip.className = 'ta-empty';
tip.textContent = '系统预设字卡已关闭（寻踪只从「我的添加」里抽取）。开启上方开关即可恢复使用。';
listEl.appendChild(tip);
return;
}
if (window.presetGroup) {
const barBox = document.createElement('div');
barBox.innerHTML = window.presetGroup.catBar('cck', ckTab, CK_LABEL[ckTab] || ckTab);
const bar = barBox.firstElementChild;
if (bar) {
listEl.appendChild(bar);
window.presetGroup.bindBar(bar, 'cck', ckTab, function () { renderCkSysList(); updateCkCount(); });
}
}
def.forEach(x => {
const off = isCkCardOff(ckTab, x);
const row = document.createElement('div');
row.className = 'tc-qrow' + (off ? ' off' : '');
row.innerHTML = '<div class="tc-qmain"><div class="tc-qtext">' + escCk(x) + ' <span class="tc-known">系统</span></div></div>';
const lab = document.createElement('label');
lab.className = 'toggle ccard-toggle';
lab.innerHTML = '<input type="checkbox"' + (off ? '' : ' checked') + '><span class="tk"></span>';
lab.querySelector('input').addEventListener('change', () => {
const nowOff = !lab.querySelector('input').checked;
setCkCardOff(ckTab, x, nowOff);
renderCkSysList();
updateCkCount();
toast((nowOff ? '已关闭：' : '已开启：') + (x.length > 18 ? x.slice(0, 18) + '…' : x));
});
row.appendChild(lab);
listEl.appendChild(row);
});
}
function renderCkMineList() {
const listEl = document.getElementById('cck-mine-list');
const titleEl = document.getElementById('cck-mine-title');
if (titleEl) titleEl.textContent = CK_LABEL[ckTab] || '';
if (!listEl) return;
const custom = ckItems(ckTab);
const groups = ckGroups(ckTab);
let html = '';
html += '<div class="mg-grp-row"><button class="cc-tool mg-grp-add"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px;vertical-align:-2px;margin-right:4px"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>新建分组</button></div>';
if (!custom.length && !groups.length) {
let blindTab = false;
try { blindTab = typeof store.awaitingBigKey === 'function' && store.awaitingBigKey('checkin-cards-' + ckTab); } catch (e0) {}
if (blindTab) {
try { store.requestBigKey('checkin-cards-' + ckTab); } catch (e1) {}
try { store.whenBigKeyBack('checkin-cards-' + ckTab, function () { renderCheckinCards(); }); } catch (e2) {}
listEl.innerHTML = html + '<div class="ta-empty">字卡库正在取回（内容较多，几秒内自动出现）…</div>';
bindCkGroupOps();
return;
}
listEl.innerHTML = html + '<div class="ta-empty">暂未添加自定义字卡，可在上方批量输入（每行一个）。</div>';
bindCkGroupOps();
return;
}
groups.forEach(g => {
const arr = custom.filter(x => x.grp === g.id);
html += '<div class="cal-card glass mg-block" data-gid="' + escCk(g.id) + '">' +
'<div class="cal-card-title mg-title"><button class="mg-handle" data-gid="' + escCk(g.id) + '" title="拖动排序"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg></button>' +
'<span class="mg-name">' + escCk(g.name) + '</span><span class="mg-cnt">(' + arr.length + ')</span>' +
'<span class="mg-ops"><button class="mg-op" data-g="' + escCk(g.id) + '" data-op="rn" title="重命名">✎</button><button class="mg-op" data-g="' + escCk(g.id) + '" data-op="rm" title="删除分组">✕</button></span></div>' +
(arr.length ? arr.map(x => ckMineItemHtml(x, custom.indexOf(x))).join('') : '<div class="ta-empty">这个分组还没有内容</div>') +
'</div>';
});
const ungrouped = custom.filter(x => !x.grp);
html += '<div class="cal-card glass mg-block mg-ungrouped"><div class="cal-card-title mg-title"><span class="mg-name">未分组</span><span class="mg-cnt">(' + ungrouped.length + ')</span></div>';
if (!ungrouped.length) html += '<div class="ta-empty">暂无未分组字卡，可在上方批量输入</div>';
html += ungrouped.map(x => ckMineItemHtml(x, custom.indexOf(x))).join('');
html += '</div>';
listEl.innerHTML = html;
listEl.querySelectorAll('.ta-del').forEach(b => {
b.addEventListener('click', () => {
const l = ckItems(ckTab);
l.splice(Number(b.dataset.idx), 1);
if (ckSaveItems(ckTab, l) === false) return; // #1520：没读全＝这一发没落笔，别报成功
renderCkMineList();
updateCkCount();
toast('已删除');
});
});
listEl.querySelectorAll('.tc-qtext[data-edit]').forEach(el => {
el.addEventListener('click', () => {
const idx = Number(el.dataset.edit);
const l = ckItems(ckTab);
const item = l[idx];
if (!item || !window.openModal) return;
window.openModal('编辑字卡', item.t, (v) => {
const val = String(v == null ? '' : v).trim();
if (!val) { toast('内容不能为空'); return; }
if (val === item.t) return;
if (l.some((x, xi) => xi !== idx && x.t === val)) { toast('已有相同内容'); return; }
l[idx].t = val;
if (ckSaveItems(ckTab, l) === false) return; // #1520：同上
renderCkMineList();
toast('已更新');
});
});
});
listEl.querySelectorAll('.ta-mv').forEach(b => {
b.addEventListener('click', () => {
const idx = Number(b.dataset.idx);
const l = ckItems(ckTab);
const item = l[idx];
if (!item || !window.openModal) return;
const groups = ckGroups(ckTab);
const opts = [{ label: '未分组', value: '' }].concat(groups.map(g => ({ label: g.name, value: g.id })));
window.openModal('移动到分组', '', (v) => {
if (v == null) return;
l[idx].grp = v || '';
if (ckSaveItems(ckTab, l) === false) return; // #1520：同上
renderCkMineList();
const tgt = v ? (groups.find(g => g.id === v) || {}).name : '未分组';
toast('已移动到「' + tgt + '」');
}, { pills: opts, pill: item.grp || '', noInput: true });
});
});
bindCkGroupOps();
}
function ckMineItemHtml(x, idx) {
return '<div class="tc-qrow"><div class="tc-qmain"><div class="tc-qtext" data-edit="' + idx + '">' + escCk(x.t) + '</div></div>' +
'<button class="ta-mv" data-idx="' + idx + '" title="移动分组"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px"><path d="M3 7h13a4 4 0 014 4v0a4 4 0 01-4 4H7"/><path d="M7 11l-4 4 4 4"/></svg></button>' +
'<button class="ta-del" data-idx="' + idx + '">✕</button></div>';
}
function bindCkGroupOps() {
const wrap = document.getElementById('cck-mine-list');
if (!wrap) return;
wrap.querySelectorAll('.mg-grp-add').forEach(b => {
if (b.__bound) return;
b.__bound = true;
b.addEventListener('click', () => {
const groups = ckGroups(ckTab);
window.cardGroups.addFlow(groups, g => {
if (!g) return;
ckSaveGroups(ckTab, groups);
refreshCkGrpSelect();
renderCkMineList();
toast('已新建分组「' + g.name + '」');
});
});
});
wrap.querySelectorAll('.mg-op').forEach(b => {
if (b.__bound) return;
b.__bound = true;
b.addEventListener('click', () => {
const groups = ckGroups(ckTab);
const gid = b.dataset.g;
const g = groups.find(x => x.id === gid);
if (!g) return;
if (b.dataset.op === 'rn') {
window.cardGroups.renameFlow(g, groups, name => {
if (!name) return;
ckSaveGroups(ckTab, groups);
refreshCkGrpSelect();
renderCkMineList();
toast('分组已重命名');
});
} else if (b.dataset.op === 'rm') {
window.cardGroups.removeFlow(g.name, ok => {
if (!ok) return;
const l = ckItems(ckTab);
l.forEach(x => { if (x.grp === gid) x.grp = ''; });
ckSaveItems(ckTab, l);
ckSaveGroups(ckTab, groups.filter(x => x.id !== gid));
refreshCkGrpSelect();
renderCkMineList();
toast('已删除分组「' + g.name + '」');
});
}
});
});
wrap.querySelectorAll('.mg-handle').forEach(b => {
if (b.__bound) return;
b.__bound = true;
b.addEventListener('pointerdown', (e) => {
if (e.button !== 0 && e.pointerType === 'mouse') return;
const gid = b.dataset.gid;
const blocks0 = Array.from(wrap.querySelectorAll('.mg-block:not(.mg-ungrouped)'));
const block = blocks0.find(bl => bl.dataset.gid === gid);
if (!block) return;
const title = block.querySelector('.mg-title');
const rect = title.getBoundingClientRect();
const offsetY = e.clientY - rect.top;
const clone = title.cloneNode(true);
clone.classList.add('mg-drag-clone');
clone.style.position = 'fixed';
clone.style.left = rect.left + 'px';
clone.style.top = rect.top + 'px';
clone.style.width = rect.width + 'px';
clone.style.margin = '0';
clone.style.zIndex = '1000';
clone.style.pointerEvents = 'none';
document.body.appendChild(clone);
block.classList.add('mg-dragging');
let dropIdx = blocks0.indexOf(block);
const onMove = (ev) => {
ev.preventDefault();
clone.style.top = (ev.clientY - offsetY) + 'px';
const blocks2 = Array.from(wrap.querySelectorAll('.mg-block:not(.mg-ungrouped)'));
dropIdx = blocks2.length;
for (let i = 0; i < blocks2.length; i++) {
if (blocks2[i] === block) continue;
const r = blocks2[i].getBoundingClientRect();
if (ev.clientY < r.top + r.height / 2) { dropIdx = i; break; }
}
wrap.querySelectorAll('.mg-drop-line').forEach(el => el.remove());
const line = document.createElement('div');
line.className = 'mg-drop-line';
if (dropIdx >= blocks2.length) {
const last = blocks2[blocks2.length - 1];
if (last && last.nextSibling) wrap.insertBefore(line, last.nextSibling);
else wrap.appendChild(line);
} else {
wrap.insertBefore(line, blocks2[dropIdx]);
}
};
const onUp = () => {
document.removeEventListener('pointermove', onMove);
document.removeEventListener('pointerup', onUp);
document.removeEventListener('pointercancel', onUp);
clone.remove();
block.classList.remove('mg-dragging');
wrap.querySelectorAll('.mg-drop-line').forEach(el => el.remove());
const blocks2 = Array.from(wrap.querySelectorAll('.mg-block:not(.mg-ungrouped)'));
const curIdx = blocks2.findIndex(bl => bl.dataset.gid === gid);
if (curIdx < 0 || dropIdx === curIdx || dropIdx === curIdx + 1) return;
const groups = ckGroups(ckTab);
let target = dropIdx < curIdx ? dropIdx : dropIdx - 1;
if (target < 0) target = 0;
if (target > groups.length - 1) target = groups.length - 1;
if (target === curIdx) return;
const [moved] = groups.splice(curIdx, 1);
groups.splice(target, 0, moved);
ckSaveGroups(ckTab, groups);
renderCkMineList();
toast('分组已移动');
};
document.addEventListener('pointermove', onMove, { passive: false });
document.addEventListener('pointerup', onUp);
document.addEventListener('pointercancel', onUp);
e.preventDefault();
});
});
}
function refreshCkGrpSelect() {
const grpSel = document.getElementById('cck-batch-grp');
if (!grpSel) return;
const groups = ckGroups(ckTab);
grpSel.innerHTML = window.cardGroups.grpOnlyOptsHtml(groups, grpSel.value);
window.cardGroups.bindNewGrp(grpSel, groups, function () { ckSaveGroups(ckTab, groups); });
}
function updateCkCount() {
const useDefault = getCkDefault();
let sysTotal = 0, mineTotal = 0;
CK_DEFS.forEach(([k, def]) => {
mineTotal += ckCustomList(k).length;
if (useDefault) sysTotal += def.filter(x => !isCkCardOff(k, x)).length;
});
const cnt = document.getElementById('cc-checkin-count');
if (cnt) cnt.textContent = sysTotal;
const cntM = document.getElementById('cc-checkin-count-mine');
if (cntM) cntM.textContent = mineTotal;
}
window.ckCardsRefreshCounts = updateCkCount;
function switchCkTab2(tab) {
ckTab2 = tab;
const tabsWrap = document.getElementById('ck-tabs');
if (tabsWrap) tabsWrap.querySelectorAll('.cc-tab').forEach(t => t.classList.toggle('sel', t.dataset.tab === tab));
const sysPanel = document.getElementById('ck-sys-panel');
const minePanel = document.getElementById('ck-mine-panel');
if (sysPanel) sysPanel.hidden = tab !== 'sys';
if (minePanel) minePanel.hidden = tab !== 'mine';
if (tab === 'sys') renderCkSysList(); else renderCkMineList();
}
function renderCheckinCards() {
document.querySelectorAll('#page-checkin-cards .fav-tab').forEach(tab => {
tab.classList.toggle('sel', tab.dataset.cktab === ckTab);
});
const useDefault = getCkDefault();
const defEl = document.getElementById('ck-default');
if (defEl) defEl.checked = useDefault;
refreshCkGrpSelect(); // v3.7.x：切换分类时刷新该分类的分组下拉
switchCkTab2(ckTab2);
updateCkCount();
}
const ckDefaultEl = document.getElementById('ck-default');
if (ckDefaultEl) {
ckDefaultEl.addEventListener('change', () => {
store.set(CK_DEF_KEY, ckDefaultEl.checked ? '1' : '0');
renderCheckinCards();
toast(ckDefaultEl.checked ? '系统预设字卡已开启' : '系统预设字卡已关闭（仅用你添加的字卡）');
});
}
document.querySelectorAll('#page-checkin-cards .fav-tab').forEach(tab => {
tab.addEventListener('click', () => {
ckTab = tab.dataset.cktab;
renderCheckinCards();
});
});
const ckTabsWrap = document.getElementById('ck-tabs');
if (ckTabsWrap) {
ckTabsWrap.querySelectorAll('.cc-tab').forEach(tab => {
tab.addEventListener('click', () => { ckTab2 = tab.dataset.tab; switchCkTab2(ckTab2); });
});
}
const batchAdd = document.getElementById('cck-batch-add');
if (batchAdd) {
refreshCkGrpSelect();
batchAdd.addEventListener('click', () => {
const ta = document.getElementById('cck-batch');
const raw = ta ? ta.value : '';
const items = raw.split('\n').map(s => s.trim()).filter(Boolean);
if (!items.length) { toast('请输入内容，每行一个'); return; }
const grpSel = document.getElementById('cck-batch-grp');
const parsed = window.cardGroups.parseCatVal(grpSel ? grpSel.value : '');
if (!parsed) { toast('请先选择分组'); return; }
const list = ckItems(ckTab);
items.forEach(it => {
const x = { t: it };
if (parsed.grp) x.grp = parsed.grp;
list.push(x);
});
if (ckSaveItems(ckTab, list) === false) return; // #1520：拦下＝输入框原样保留，等库回填后再点一次
if (ta) ta.value = '';
renderCkMineList();
updateCkCount();
toast('已添加 ' + items.length + ' 条到「' + (CK_LABEL[ckTab] || ckTab) + '」');
});
}
const ckNewGrp = document.getElementById('ck-new-grp');
if (ckNewGrp) {
ckNewGrp.addEventListener('click', () => {
const groups = ckGroups(ckTab);
window.cardGroups.addFlow(groups, g => {
if (!g) return;
ckSaveGroups(ckTab, groups);
refreshCkGrpSelect();
if (ckTab2 === 'mine') renderCkMineList();
toast('已新建分组「' + g.name + '」');
});
});
}
const liCK = document.getElementById('li-checkin-cards');
const ckCardsPage = document.getElementById('page-checkin-cards');
if (liCK && ckCardsPage) {
liCK.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
ckCardsPage.hidden = false;
ckTab2 = 'sys';
const tw = document.getElementById('ck-tabs'); if (tw) tw.style.display = 'none';
renderCheckinCards();
});
}
const liCKMine = document.getElementById('li-checkin-cards-mine');
if (liCKMine && ckCardsPage) {
liCKMine.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
ckCardsPage.hidden = false;
ckTab2 = 'mine';
const tw = document.getElementById('ck-tabs'); if (tw) tw.style.display = 'none';
renderCheckinCards();
});
}
const ckCardsBack = document.getElementById('checkin-cards-back');
if (ckCardsBack) {
ckCardsBack.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-chatcard');
if (home) home.hidden = false;
});
}
renderCheckinCards();
window.__cardSearchFns = window.__cardSearchFns || [];
window.__cardSearchFns.push({ name: '寻踪日常字卡', fn: function (kw) {
const out = [];
try {
CK_DEFS.forEach(function (pair) {
const k = pair[0]; const def = pair[1]; const label = CK_LABEL[k] || k;
(def || []).forEach(function (x) { if (x && String(x).toLowerCase().indexOf(kw) >= 0) out.push({ t: String(x), cat: label + '·系统' }); });
(ckCustomList(k) || []).forEach(function (item) { const txt = item && item.t ? item.t : ''; if (txt && txt.toLowerCase().indexOf(kw) >= 0) out.push({ t: txt, cat: label + '·我的' }); });
});
} catch (e) {}
return out;
} });
function todayMemoText() { return store.get('memo-' + dayStr(new Date())) || legacyToday('memo', 'memo-history'); }
function todayMoodText() { return store.get('today-mood-' + dayStr(new Date())) || legacyToday('today-mood', 'mood-history'); }
function legacyToday(curKey, histKey) {
try {
const list = JSON.parse(store.get(histKey) || '[]');
if (list.length && list[0].ts &&
new Date(list[0].ts).toDateString() === new Date().toDateString()) {
const legacy = store.get(curKey);
if (legacy) {
const ds = dayStr(new Date());
store.set(curKey + '-' + ds, legacy);
try { if (window.idbSet) window.idbSet(window.activePrefix() + ':' + curKey + '-' + ds, legacy); } catch (e) {}
return legacy;
}
}
} catch (e) {}
return '';
}
const memoEl = document.getElementById('memo-text');
if (memoEl) {
memoEl.textContent = todayMemoText() || '点这里记一句话';
memoEl.addEventListener('click', () => {
if (window.openModal) {
window.openModal('今日备忘', memoEl.textContent === '点这里记一句话' ? '' : memoEl.textContent, (v) => {
const val = (v || '').trim();
if (val) {
memoEl.textContent = val; store.set('memo', val); pushHist('memo-history', val);
try { if (window.idbSet) window.idbSet(window.activePrefix() + ':memo', val); } catch (e) {}
const ds = dayStr(new Date());
store.set('memo-' + ds, val);
try { if (window.idbSet) window.idbSet(window.activePrefix() + ':memo-' + ds, val); } catch (e) {}
}
});
}
});
}
const moodEl = document.getElementById('today-mood-text');
if (moodEl) {
moodEl.textContent = todayMoodText() || '点一下选心情';
moodEl.addEventListener('click', () => {
if (window.openModal) {
const moods = ['开心', '平静', '想你', '忙碌', '困', '充实', '温柔'];
window.openModal('今天的心情', '', (v) => {
const val = (v || '').trim();
if (val) {
moodEl.textContent = val; store.set('today-mood', val); pushHist('mood-history', val);
try { if (window.idbSet) window.idbSet(window.activePrefix() + ':today-mood', val); } catch (e) {}
const ds = dayStr(new Date());
store.set('today-mood-' + ds, val);
try { if (window.idbSet) window.idbSet(window.activePrefix() + ':today-mood-' + ds, val); } catch (e) {}
}
}, { pills: moods.map(m => ({ label: m, value: m })), pill: todayMoodText() || '' });
}
});
}
const weekEl = document.getElementById('week-days');
if (weekEl) {
const names = ['日', '一', '二', '三', '四', '五', '六'];
const now = new Date();
const todayIdx = now.getDay();
const weekStart = new Date(now);
weekStart.setDate(now.getDate() - todayIdx);
weekEl.innerHTML = names.map((n, i) => {
const d = new Date(weekStart);
d.setDate(weekStart.getDate() + i);
const ds = dayStr(d);
return '<div class="week-day' + (i === todayIdx ? ' today' : '') + '" data-date="' + ds + '"' + (i === todayIdx ? '' : ' role="button"') + '><b>' + (i === todayIdx ? '今' : n) + '</b>' + d.getDate() + '</div>';
}).join('');
weekEl.addEventListener('click', (ev) => {
const cell = ev.target.closest('.week-day');
if (!cell || cell.classList.contains('today')) return;
const editing = Array.from(document.querySelectorAll('.app-grid')).some(g => g.classList.contains('editing'));
if (editing) return;
const ds = cell.getAttribute('data-date');
if (!ds || !window.openModal) return;
const parts = ds.split('-');
const dd = new Date(+parts[0], +parts[1] - 1, +parts[2]);
const wdNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const dateLabel = (+parts[1]) + ' 月 ' + (+parts[2]) + ' 日（' + wdNames[dd.getDay()] + '）';
const n2 = new Date();
const isFuture = dd > new Date(n2.getFullYear(), n2.getMonth(), n2.getDate());
const histOnDay = function (histKey) {
try {
const list = JSON.parse(store.get(histKey) || '[]');
const t = dd.toDateString();
return list.filter(x => x && x.ts && new Date(x.ts).toDateString() === t)
.map(x => x.text).filter(Boolean);
} catch (e) { return []; }
};
const memo = isFuture ? '' : (store.get('memo-' + ds) || histOnDay('memo-history').join('；'));
const mood = isFuture ? '' : (store.get('today-mood-' + ds) || histOnDay('mood-history').join('；'));
const lines = [];
lines.push(dateLabel);
lines.push('');
if (isFuture) {
lines.push('（未来的日子还没有内容，等到了那一天再来看吧）');
} else {
lines.push('【今日备忘】');
lines.push(memo || '（这一天没有备忘）');
lines.push('');
lines.push('【今天的心情】');
lines.push(mood || '（这一天没有记录心情）');
}
window.openModal(ds + ' 当日备忘与心情', '', () => {}, { noInput: true, staticText: lines.join('\n') });
});
}
document.addEventListener('contact-switched', function () {
try {
const memoEl2 = document.getElementById('memo-text');
if (memoEl2) {
memoEl2.textContent = todayMemoText() || '点这里记一句话';
}
const moodEl2 = document.getElementById('today-mood-text');
if (moodEl2) {
moodEl2.textContent = todayMoodText() || '点一下选心情';
}
const ckPanel = document.getElementById('ck-panel');
if (ckPanel) ckPanel.hidden = true;
} catch (e) {}
});
(function () {
let lastDay = dayStr(new Date());
setInterval(function () {
try {
const now = dayStr(new Date());
if (now === lastDay) return;
lastDay = now;
const m = document.getElementById('memo-text');
if (m) m.textContent = todayMemoText() || '点这里记一句话';
const md = document.getElementById('today-mood-text');
if (md) md.textContent = todayMoodText() || '点一下选心情';
} catch (e) {}
}, 30000);
})();
})();
(function () {
const store = window.activeStore();
const DIR_POS = {
'在你左边': { x: 0.08, y: 0.5 },
'在你右边': { x: 0.92, y: 0.5 },
'在你身后': { x: 0.5, y: 0.08 },
'在你前面': { x: 0.5, y: 0.92 },
'离你两步': { x: 0.5, y: 0.38 },
'抬头就能看到': { x: 0.5, y: 0.12 },
'在你看不到的地方偷看你': { x: 0.86, y: 0.16 },
'在你看不到的地方': { x: 0.72, y: 0.28 },
'隔着世界在你身边': { x: 0.5, y: 0.5, center: true },
'感觉到了吗': { x: 0.5, y: 0.5, center: true },
'能摸到我吗': { x: 0.5, y: 0.5, center: true },
'一直没走远': { x: 0.5, y: 0.45 },
'隐约在你身旁': { x: 0.55, y: 0.5 },
'在你心里': { x: 0.5, y: 0.5, center: true }
};
const DIST_ADJUST = { '再近一点': 0.15, '再远一点': -0.15, '就停这儿': 0, '马上到你身边': 0.3, '一直在原地等你': 0 };
function adjustTowardCenter(pos, amount) {
return { x: pos.x + (0.5 - pos.x) * amount, y: pos.y + (0.5 - pos.y) * amount, center: pos.center };
}
function lastDirText() {
const hist = loadHist();
for (const h of hist) {
if (h.type === 'dir') return h.text;
if (h.type === 'combo') return h.text.split(' ')[0];
}
return null;
}
function fxPos(text, type) {
if (DIR_POS[text]) return DIR_POS[text];
const dirText = lastDirText();
const base = dirText ? (DIR_POS[dirText] || { x: 0.5, y: 0.3 }) : { x: 0.5, y: 0.3 };
if (type === 'dist') {
const adj = DIST_ADJUST[text] || 0;
if (adj) return adjustTowardCenter(base, adj);
}
return base;
}
const EGG_COOLDOWN = 7 * 24 * 3600 * 1000;
function loadCur() { try { return JSON.parse(store.get('loc-current') || 'null'); } catch (e) { return null; } }
function saveCur(v) { store.set('loc-current', v ? JSON.stringify(v) : ''); }
function loadHist() { try { return JSON.parse(store.get('loc-history') || '[]'); } catch (e) { return []; } }
function saveHist(list) { if (window.xyBigWriteHold && window.xyBigWriteHold(store, 'loc-history')) return; // #1493 读不全先让路：这一格大键化后冷读空＝拿空账追加＝顶掉整本位置历史
const s = JSON.stringify(list);
store.set('loc-history', s);
try { if (window.idbSet) window.idbSet(window.activePrefix() + ':loc-history', s); } catch (e) {}
}
window.locAddHist = function (text, type, auto) {
try {
const hist = loadHist();
hist.unshift({ text: String(text == null ? '' : text), type: type || 'sense', ts: Date.now(), auto: !!auto });
saveHist(hist);
} catch (e) {}
};
window.locRefreshBody = function () { try { renderLocPanel(); } catch (e) {} };
function eggLastTs() { return parseInt(store.get('loc-egg-last') || '0', 10) || 0; }
function eggUsed() { return Date.now() - eggLastTs() < EGG_COOLDOWN; }
function loadCustom() { return window.locLibGetCustomCards ? window.locLibGetCustomCards() : []; }
function saveCustom(list) { if (window.locLibSaveCustom) window.locLibSaveCustom(list); }
function senseDesc(cur) {
if (!cur) return '还没感觉到 TA…';
const t = cur.text;
if (t.indexOf('看不到') >= 0 && t.indexOf('偷看') < 0) return 'TA 在你看不到的地方，但没走远';
if (t.indexOf('隔着世界') >= 0) return 'TA 隔着世界，隐约在你身旁';
if (t.indexOf('感觉到') >= 0) return '你感觉到了 TA，就在附近';
if (t.indexOf('能摸到') >= 0) return '你能摸到 TA，很近很安心';
if (t.indexOf('没走远') >= 0) return 'TA 一直没走远，就在身边';
if (t.indexOf('隐约') >= 0) return 'TA 隐约在你身旁，感觉到了吗';
if (t.indexOf('心里') >= 0) return 'TA 在你心里，最近的距离';
if (t.indexOf('身后') >= 0) return '你感觉到 TA 在你身后，很近';
if (t.indexOf('左边') >= 0) return '你感觉到 TA 在你左边';
if (t.indexOf('右边') >= 0) return '你感觉到 TA 在你右边';
if (t.indexOf('前面') >= 0) return '你感觉到 TA 在你前面';
if (t.indexOf('身边') >= 0) return 'TA 就在你身边，很安心';
if (t.indexOf('跟着') >= 0 || t.indexOf('陪你') >= 0) return 'TA 在陪你，感觉到了吗';
return '你感觉到 TA 在附近：' + t;
}
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); }
function fmtT(ts) { if (!ts) return ''; const d = new Date(ts); const p = (n) => (n < 10 ? '0' + n : '' + n); return p(d.getHours()) + ':' + p(d.getMinutes()); }
function toast(s) { try { if (typeof window.toast === 'function') window.toast(s); } catch (e) {} }
function playLocFx(text, type) {
const fx = document.getElementById('loc-fx');
if (!fx) return;
const pos = fxPos(text, type);
fx.hidden = false;
fx.className = 'loc-fx' + (pos.center ? ' loc-fx-center' : '');
fx.style.left = (pos.x * 100) + '%';
fx.style.top = (pos.y * 100) + '%';
void fx.offsetWidth;
fx.classList.add('loc-fx-show');
clearTimeout(fx._t);
fx._t = setTimeout(() => {
fx.classList.remove('loc-fx-show');
fx._t = setTimeout(() => { fx.hidden = true; }, 500);
}, 2000);
}
function sendLocCard(text, type) {
const ts = Date.now();
if (type === 'egg' && eggUsed()) {
toast('彩蛋「在你心里」一周只能用一次');
return;
}
if (window.chatAddIn) window.chatAddIn(text, { rateAllow: true });
saveCur({ text: text, type: type, ts: ts });
const hist = loadHist();
hist.unshift({ text: text, type: type, ts: ts });
saveHist(hist);
if (type === 'egg') store.set('loc-egg-last', String(ts));
playLocFx(text, type);
locViewDate = dayStr(new Date());
renderLocPanel();
if (window.refreshSense) window.refreshSense();
}
function dayStr(d) { const p = (n) => (n < 10 ? '0' + n : '' + n); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
function dayLabel(s) {
const today = dayStr(new Date());
const y = new Date(); y.setDate(y.getDate() - 1);
if (s === today) return '今天';
if (s === dayStr(y)) return '昨天';
const parts = s.split('-');
return parts[1] + '月' + parts[2] + '日';
}
function uniqueDays(hist) {
const set = new Set();
hist.forEach(h => { try { set.add(dayStr(new Date(h.ts))); } catch (e) {} });
return Array.from(set).sort().reverse();
}
let locViewDate = '';
let comboMode = store.get('loc-combo') !== '0'; // 默认开，记住选择
let pendingDir = null;
function sendComboCard(dirText, distText) {
const ts = Date.now();
const text = dirText + ' ' + distText;
if (window.chatAddIn) window.chatAddIn(text, { rateAllow: true });
saveCur({ text: text, type: 'combo', ts: ts });
const hist = loadHist();
hist.unshift({ text: text, type: 'combo', ts: ts });
saveHist(hist);
playLocFx(dirText, 'dir');
pendingDir = null;
locViewDate = dayStr(new Date());
renderLocPanel();
if (window.refreshSense) window.refreshSense();
}
let asking = false;
function locLibGroup(k) {
try {
const sys = window.locLibGetSys ? window.locLibGetSys() : null;
if (sys && Array.isArray(sys[k])) return sys[k];
} catch (e) {}
return [];
}
function backToChatAfterAsk() {
closeLocPanel();
if (window.closeCkPanel) window.closeCkPanel();
const chatPage = document.getElementById('page-chat');
if (!chatPage) return;
if (chatPage.hidden) { if (window.enterChat) window.enterChat(); return; }
const body = document.getElementById('chat-body');
if (body) body.scrollTop = body.scrollHeight;
}
function askWhere() {
if (asking) return;
asking = true;
if (window.chatSendMsg) window.chatSendMsg('你在哪？');
toast(window.taFit ? window.taFit('已问 TA 一声，等 TA 回位置…') : '已问 TA 一声，等 TA 回位置…');
backToChatAfterAsk();
setTimeout(() => {
asking = false;
const dirs = locLibGroup('dir');
const dists = locLibGroup('dist');
const d = (dirs.length ? dirs : ['在你左边'])[Math.floor(Math.random() * (dirs.length ? dirs.length : 1))];
const t = (dists.length ? dists : ['再近一点'])[Math.floor(Math.random() * (dists.length ? dists.length : 1))];
sendComboCard(d, t);
}, 2000 + Math.random() * 2000);
}
function showLocChangeBubble(text) {
if (store.get('loc-bubble') === '0') return; // 设置「换位提醒弹窗」关：TA 换位置不再弹黑色轻提示
let bub = document.getElementById('loc-change-bubble');
if (!bub) {
bub = document.createElement('div');
bub.id = 'loc-change-bubble';
bub.className = 'loc-change-bubble';
document.body.appendChild(bub);
}
bub.textContent = window.taFit ? window.taFit('你感觉到 TA 换了位置：' + text) : ('你感觉到 TA 换了位置：' + text);
bub.classList.add('loc-bubble-show');
clearTimeout(bub._t);
bub._t = setTimeout(() => { bub.classList.remove('loc-bubble-show'); }, 3000);
}
function renderLocPanel() {
const body = document.getElementById('loc-body');
if (!body) return;
const cur = loadCur();
const allHist = loadHist();
const days = uniqueDays(allHist);
const today = dayStr(new Date());
if (!locViewDate || days.indexOf(locViewDate) < 0 || days.indexOf(today) >= 0) {
locViewDate = days.indexOf(today) >= 0 ? today : (days[0] || today);
}
const dayHist = allHist.filter(h => { try { return dayStr(new Date(h.ts)) === locViewDate; } catch (e) { return false; } });
const dayIdx = days.indexOf(locViewDate);
let html = '';
const LOC_LABEL = window.locLibLabel || function (t) { return t; };
html += '<div class="loc-sense-box"><div class="loc-sense-head"><span class="loc-sense-dot"></span><span class="loc-sense-title">你感觉到的</span></div><div class="loc-sense-text">' + esc(senseDesc(cur)) + '</div></div>';
html += '<div class="loc-section"><div class="loc-sec-title">此刻的位置</div>';
if (cur) {
html += '<div class="loc-now"><span class="loc-now-pin"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-5.5-7-11a7 7 0 0114 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/></svg></span><div class="loc-now-main"><div class="loc-sec-value">' + esc(cur.text) + '</div><div class="loc-sec-sub">' + (LOC_LABEL[cur.type] || (cur.type === 'combo' ? '组合' : '位置卡')) + ' · ' + fmtT(cur.ts) + '</div></div></div>';
} else {
html += '<div class="loc-sec-value loc-empty">— 还没有位置卡</div>';
}
html += '</div>';
html += '<div class="loc-section"><div class="loc-sec-title">位置时间线</div>';
html += '<div class="loc-day-switch"><button class="loc-day-btn" id="loc-day-prev"' + (dayIdx >= days.length - 1 ? ' disabled' : '') + '>‹</button><span class="loc-day-label">' + dayLabel(locViewDate) + '</span><button class="loc-day-btn" id="loc-day-next"' + (dayIdx <= 0 ? ' disabled' : '') + '>›</button></div>';
if (dayHist.length) {
html += '<div class="loc-timeline">' + dayHist.map(h => {
const tag = LOC_LABEL[h.type] || '';
const auto = h.auto ? '<span class="loc-tl-auto">TA</span>' : '';
return '<div class="loc-tl-item"><span class="loc-tl-time">' + fmtT(h.ts) + '</span><span class="loc-tl-text">' + esc(h.text) + '</span><span class="loc-tl-tag">' + esc(tag) + '</span>' + auto + window.mochiHistDel('k|' + (Number(h.ts) || 0) + '|' + esc(h.text), (LOC_LABEL[h.type] || '位置卡') + ' · ' + esc(h.text)) + '</div>'; // #1493 单条删除
}).join('') + '</div>';
html += '<div class="loc-day-count">共 ' + dayHist.length + ' 条</div>';
} else {
html += '<div class="loc-sec-value loc-empty">这天没有位置记录</div>';
}
html += '</div>';
html += '<div class="loc-sec-sub" style="padding:10px 2px 0;line-height:1.7">光点落在哪儿，就是 TA 在哪儿：方位卡落在画面对应方向；距离卡、状态卡跟着最近一张方位卡的方位走——「再近一点」朝屏幕中心靠、「再远一点」朝屏幕边缘退开（上一张说的是「在你右边」时，光点贴屏幕右侧属正常）。</div>';
html += '<div class="set-group glass" style="margin:14px 2px 0">'
+ '<div class="gs-row"><span>TA 自动换位</span><label class="toggle"><input type="checkbox" id="loc-auto-tg"' + (store.get('loc-auto') === '0' ? '' : ' checked') + '><span class="tk"></span></label></div>'
+ '<div class="gs-row"><span>换位提醒弹窗</span><label class="toggle"><input type="checkbox" id="loc-bubble-tg"' + (store.get('loc-bubble') === '0' ? '' : ' checked') + '><span class="tk"></span></label></div>'
+ '<div class="gs-row"><span>换位发到聊天</span><label class="toggle"><input type="checkbox" id="loc-chat-tg"' + (store.get('loc-chat') === '0' ? '' : ' checked') + '><span class="tk"></span></label></div>'
+ '</div>'
+ '<div class="gs-sub" style="padding:0 2px 10px">TA 自动换位：开启后每 2～6 小时随机换一次位置（关掉后到点也不换；「问 TA 一声」不受影响）。换位内容 70% 是陪伴卡（在你身边／一直没走远等），30% 从字卡库启用的位置卡里随机；每次换位都会记进「位置时间线」，换位内容与上一次不同时才算「换了位置」才弹提醒。<br>换位提醒弹窗：TA 自动换位置时顶部弹的黑色轻提示。<br>换位发到聊天：关掉后 TA 自动换位只记进「位置时间线」，不再发进聊天记录。<br>方位感知的【感知一下】：点了就先让 TA 当场换一次位置、再按新位置报方位，不用等那发 2～6 小时（不用打开任何开关，点了就是换）；它不受「TA 自动换位」总开关与夜间静默管（那两枚管的是 TA 自己到点来打扰），发进聊天与弹提醒仍照上面两枚开关。</div>';
html += '<button class="loc-ask-btn" id="loc-ask-btn">问 TA 一声「你在哪？」</button>';
body.innerHTML = html;
window.mochiHistDelBind(body, {
title: '删除这条位置记录？',
onDel: function (k) {
const p = String(k).split('|');
const ts = Number(p[1]) || 0, tx = p.slice(2).join('|');
const arr = loadHist();
const i = arr.findIndex(function (x) { return x && (Number(x.ts) || 0) === ts && String(x.text || '') === tx; });
if (i < 0) { if (typeof window.toast === 'function') window.toast('这条已经变了，没有删掉任何内容'); return; }
if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(store, 'loc-history', '位置记录')) return;
arr.splice(i, 1);
saveHist(arr);
renderLocPanel();
if (typeof window.toast === 'function') window.toast('已删除这条位置记录');
}
});
const askBtn = document.getElementById('loc-ask-btn');
if (askBtn) askBtn.addEventListener('click', askWhere);
const bindLocTg = function (id, key) {
const tg = document.getElementById(id);
if (tg) tg.addEventListener('change', function () {
store.set(key, tg.checked ? '1' : '0');
if (key === 'loc-auto' && tg.checked) scheduleLocAuto();
});
};
bindLocTg('loc-auto-tg', 'loc-auto');
bindLocTg('loc-bubble-tg', 'loc-bubble');
bindLocTg('loc-chat-tg', 'loc-chat');
const prevBtn = document.getElementById('loc-day-prev');
if (prevBtn) prevBtn.addEventListener('click', () => { if (dayIdx < days.length - 1) { locViewDate = days[dayIdx + 1]; renderLocPanel(); } });
const nextBtn = document.getElementById('loc-day-next');
if (nextBtn) nextBtn.addEventListener('click', () => { if (dayIdx > 0) { locViewDate = days[dayIdx - 1]; renderLocPanel(); } });
}
function openLocPanel() {
const panel = document.getElementById('loc-panel');
const nameEl = document.getElementById('loc-name');
if (nameEl) nameEl.textContent = store.get('lbl-partner') || 'TA';
if (panel) panel.classList.add('loc-full');
if (window.refreshSense) window.refreshSense();
renderLocPanel();
if (panel) panel.hidden = false;
const ck = document.getElementById('ck-panel');
if (ck) ck.hidden = true;
}
function closeLocPanel() {
const panel = document.getElementById('loc-panel');
if (panel) { panel.hidden = true; panel.classList.remove('loc-full'); }
}
const entry = document.getElementById('ck-loc-entry');
if (entry) entry.addEventListener('click', () => openLocPanel());
const entryDesk = document.getElementById('ck-loc-entry-desk');
if (entryDesk) entryDesk.addEventListener('click', () => openLocPanel());
const locBack = document.getElementById('loc-back');
if (locBack) locBack.addEventListener('click', closeLocPanel);
try {
if (window.idbGet && !store.get('loc-history')) {
const myPrefix = window.activePrefix();
window.idbGet(myPrefix + ':loc-history').then(v => {
if (window.activePrefix() !== myPrefix) return;
if (v) { try { store.set('loc-history', typeof v === 'string' ? v : JSON.stringify(v)); } catch (e) {} }
});
}
} catch (e) {}
let locAutoTimer = null, locWakeAt = 0;
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') locWakeAt = Date.now() + 60000; });
function locTypeOf(text) {
if (window.locLibTypeOf) return window.locLibTypeOf(text);
return 'custom';
}
function doLocAuto() {
if (window.nightModeActive && window.nightModeActive()) return;
if (document.hidden || Date.now() < locWakeAt || !window.__mochiDataReady) return;
if (store.get('loc-auto') === '0') return; // 设置「TA 自动换位」关：到点也不发（拦设置后仍残留的当次定时器）
emitLocChange(null);
}
function emitLocChange(avoidText) {
const companion = ['在你身边', '一直没走远', '隔着世界在你身边', '隐约在你身旁', '在你看不到的地方']
.filter(function (t) { return !(window.locLibTextOff && window.locLibTextOff(t)); });
let text;
for (let retry = 0, tries = avoidText ? 3 : 1; retry < tries; retry++) {
if (companion.length && Math.random() < 0.7) {
text = companion[Math.floor(Math.random() * companion.length)];
} else {
const all = (window.locLibAllEnabled ? window.locLibAllEnabled() : []).slice();
if (!all.length) return false;
text = all[Math.floor(Math.random() * all.length)];
}
if (!avoidText || text !== avoidText) break;
}
if (!text) return false;
const type = locTypeOf(text);
const ts = Date.now();
const oldCur = loadCur();
if (store.get('loc-chat') !== '0' && window.chatAddIn) window.chatAddIn(text, { rateAllow: true });
saveCur({ text: text, type: type, ts: ts, auto: true });
const hist = loadHist();
hist.unshift({ text: text, type: type, ts: ts, auto: true });
saveHist(hist);
playLocFx(text, type);
locViewDate = dayStr(new Date());
renderLocPanel(); // #1436 换位落地必重画（旧写法＝只写库不重画，面板开着时「位置时间线」停在上一张＝用户看到「没记录」）
if (window.refreshSense) window.refreshSense();
if (oldCur && oldCur.text !== text) showLocChangeBubble(text);
return true;
}
window.locShiftNow = function () {
const c = loadCur();
return emitLocChange(c && c.text ? c.text : null);
};
function scheduleLocAuto() {
clearTimeout(locAutoTimer);
if (store.get('loc-auto') === '0') { locAutoTimer = setTimeout(scheduleLocAuto, 60000); return; }
locAutoTimer = setTimeout(() => { doLocAuto(); scheduleLocAuto(); }, (2 + Math.random() * 4) * 3600000);
}
function bootLocAuto() { if (!window.__mochiDataReady) { setTimeout(bootLocAuto, 500); return; } scheduleLocAuto(); }
document.addEventListener('mochi-restore-done', bootLocAuto);
setTimeout(bootLocAuto, 3000);
document.addEventListener('contact-switched', () => {
try { closeLocPanel(); locViewDate = ''; } catch (e) {}
});
window.playLocFx = playLocFx;
})();
(function () {
const store = window.activeStore();
const KEY = 'loc-sense';
const DIRS = [
{ k: '正前方', arrow: '↑', angle: -90 },
{ k: '右前方', arrow: '↗', angle: -45 },
{ k: '右侧',   arrow: '→', angle: 0 },
{ k: '右后方', arrow: '↘', angle: 45 },
{ k: '后方',   arrow: '↓', angle: 90 },
{ k: '左后方', arrow: '↙', angle: 135 },
{ k: '左侧',   arrow: '←', angle: 180 },
{ k: '左前方', arrow: '↖', angle: 225 }
];
const NEAR_WORDS = ['在你身边', '一直没走远', '隔着世界在你身边', '能摸到我吗', '陪你走着', '停下来等你', '抬头就能看到', '在你前面', '原地等你'];
const FAR_WORDS = ['在你看不到的地方', '在你看不到的地方偷看你', '再远一点', '就停这儿'];
function dirFromText(t) {
if (!t) return '';
if (t.indexOf('左边') >= 0) return '左侧';
if (t.indexOf('右边') >= 0) return '右侧';
if (t.indexOf('身后') >= 0 || t.indexOf('后面') >= 0) return '后方';
if (t.indexOf('前面') >= 0 || t.indexOf('抬头') >= 0) return '正前方';
return '';
}
function load() {
try {
const v = JSON.parse(store.get(KEY) || 'null');
if (v && typeof v === 'object') return v;
} catch (e) {}
return {};
}
function save(s) { store.set(KEY, JSON.stringify(s)); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function esc(x) { return String(x == null ? '' : x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function senseWords(k) {
if (window.locLibSenseGroup) {
const w = window.locLibSenseGroup(k);
if (Array.isArray(w) && w.length) return w;
}
return { direct: ['无法判断'], rangef: ['无法判断'], power: ['若有若无'], touch: ['好像碰到了你的手'] }[k];
}
function isUndirected(d) { return d === '无法判断' || d === '身边'; }
function rollDir() {
const words = senseWords('direct');
const dir8 = DIRS.map(d => d.k).filter(k => words.indexOf(k) >= 0);
if (Math.random() >= 0.08) {
if (dir8.length) return pick(dir8);
const others = words.filter(w => !isUndirected(w));
return others.length ? pick(others) : '无法判断';
}
const pool = words.indexOf('身边') >= 0 ? ['无法判断', '无法判断', '无法判断', '身边'] : ['无法判断', '无法判断', '无法判断', '无法判断'];
return pick(pool);
}
function ensureDirInLib(d) {
const words = senseWords('direct');
if (words.indexOf(d) >= 0) return d;
return '无法判断';
}
function rollRangeAndPower() {
let hist = [];
try { hist = JSON.parse(store.get('loc-history') || '[]'); } catch (e) {}
let near = false, far = false;
for (let i = 0; i < hist.length && i < 5; i++) {
const t = hist[i].text || '';
if (NEAR_WORDS.some(w => t.indexOf(w) >= 0)) near = true;
if (FAR_WORDS.some(w => t.indexOf(w) >= 0)) far = true;
}
const rfWords = senseWords('rangef');
const pwWords = senseWords('power');
let rf, pw;
if (near && !far) {
const nearRf = rfWords.filter(w => w === '很近' || w === '近');
const nearPw = pwWords.filter(w => w === '明显');
rf = pick(nearRf.length ? nearRf : rfWords);
pw = pick(nearPw.length ? nearPw : pwWords);
} else if (far && !near) {
const farRf = rfWords.filter(w => w === '稍远' || w === '很远' || w === '无法判断');
const farPw = pwWords.filter(w => w === '微弱' || w === '若有若无');
rf = pick(farRf.length ? farRf : rfWords);
pw = pick(farPw.length ? farPw : pwWords);
} else {
rf = pick(rfWords);
pw = pick(pwWords);
}
return { rangef: rf, power: pw };
}
function getSense(force) {
const s = load();
const now = Date.now();
let dirty = false;
let cur = null;
try { cur = JSON.parse(store.get('loc-current') || 'null'); } catch (e) {}
const fixedDir = cur ? dirFromText(cur.text) : '';
if (fixedDir) {
if (s.dir !== fixedDir) {
s.dir = fixedDir;
s.nextDirAt = now + (15 + Math.floor(Math.random() * 31)) * 60000; // 15~45 分钟
dirty = true;
}
} else if (!s.dir || (s.nextDirAt && now >= s.nextDirAt) || force) {
s.dir = rollDir();
s.nextDirAt = now + (15 + Math.floor(Math.random() * 31)) * 60000; // 15~45 分钟
dirty = true;
} else {
s.dir = ensureDirInLib(s.dir);
}
if (!s.rangef || !s.power || force) {
const rp = rollRangeAndPower();
s.rangef = rp.rangef;
s.power = rp.power;
dirty = true;
}
if (dirty) save(s);
return s;
}
function maybeTouch(s) {
if (Math.random() >= 0.04) return null; // 4% 概率
const t = pick(senseWords('touch'));
s.touch = t;
s.touchAt = Date.now();
save(s);
if (window.playLocFx) window.playLocFx(t, 'touch');
return t;
}
function resultText(s, touched) {
const name = store.get('lbl-partner') || 'TA';
if (isUndirected(s.dir)) {
return '方位感知 · ' + name + '\n？ 暂时无法判断方向。\n但你似乎感觉到，有谁在附近。';
}
if (s.power === '消失') {
return '方位感知 · ' + name + '\n刚才似乎还在，现在已经感觉不到了。';
}
const arrows = DIRS.find(d => d.k === s.dir);
return '方位感知 · ' + name + '\n' + (arrows ? arrows.arrow + ' ' : '') + s.dir + '\n' + s.rangef + ' · ' + s.power +
(touched ? '\n……好像有什么轻轻碰了你一下。' : '');
}
function render() {
const s = getSense(false);
const circle = document.getElementById('fw-circle');
if (circle) {
circle.innerHTML = '';
const cx = 50, cy = 50, r = 36;
DIRS.forEach(d => {
const rad = d.angle * Math.PI / 180;
const x = cx + r * Math.cos(rad);
const y = cy + r * Math.sin(rad);
const b = document.createElement('button');
b.type = 'button';
b.className = 'fw-dir' + (s.dir === d.k ? ' on' : '');
b.textContent = d.arrow;
b.style.left = x + '%';
b.style.top = y + '%';
b.title = d.k;
circle.appendChild(b);
});
const me = document.createElement('div');
me.className = 'fw-me';
me.textContent = '你';
circle.appendChild(me);
const cur = document.createElement('div');
cur.id = 'fw-cur-dir';
cur.className = 'fw-cur-dir';
cur.textContent = s.dir || '无法判断';
circle.appendChild(cur);
}
const detail = document.getElementById('fw-detail');
if (detail) {
const arrows = DIRS.find(d => d.k === s.dir);
detail.innerHTML =
'<div class="fw-row"><span class="fw-row-label">方向</span><span class="fw-row-val">' + (arrows ? arrows.arrow + ' ' : '') + esc(s.dir) + '</span></div>' +
'<div class="fw-row"><span class="fw-row-label">距离感</span><span class="fw-row-val">' + esc(s.rangef) + '</span></div>' +
'<div class="fw-row"><span class="fw-row-label">感知强度</span><span class="fw-row-val">' + esc(s.power) + '</span></div>';
}
}
let perceiveCdUntil = 0;
function perceive() {
const btn = document.getElementById('fw-perceive');
const now = Date.now();
if (now < perceiveCdUntil) return;
perceiveCdUntil = now + 4000;
if (btn) { btn.classList.add('busy'); btn.disabled = true; }
if (window.locShiftNow) window.locShiftNow();
const s = getSense(true);
const touched = maybeTouch(s);
const result = document.getElementById('fw-result');
if (result) {
result.hidden = false;
result.innerHTML = '';
resultText(s, touched).split('\n').forEach(l => {
const p = document.createElement('p');
p.className = 'fw-p-line';
p.textContent = l;
result.appendChild(p);
});
}
render();
try {
const arrows2 = DIRS.find(d => d.k === s.dir);
let tlText;
if (isUndirected(s.dir)) {
tlText = '方位感知：暂时无法判断方向';
} else {
tlText = '方位感知：' + (arrows2 ? arrows2.arrow + ' ' : '') + s.dir + ' · ' + s.rangef + ' · ' + s.power;
}
if (touched) tlText += ' · 好像有什么轻轻碰了你一下';
if (window.locAddHist) window.locAddHist(tlText, 'sense', false);
if (window.locRefreshBody) window.locRefreshBody();
} catch (e) {}
setTimeout(() => {
if (btn) { btn.classList.remove('busy'); btn.disabled = false; }
}, 4000);
}
function passiveHint() {
const s = load();
const now = Date.now();
if (s.hintAt && now - s.hintAt < 3600000) return;
if (Math.random() >= 0.02) return; // 每次检查 2% 低概率
const gs = getSense(false);
if (isUndirected(gs.dir)) return;
const arrows = DIRS.find(d => d.k === gs.dir);
const name = store.get('lbl-partner') || 'TA';
if (window.toast) window.toast('……好像' + (arrows ? arrows.arrow + ' ' : '') + '有人在你' + gs.dir + '。');
s.hintAt = now;
save(s);
}
window.refreshSense = function () {
getSense(false);
render();
};
const perceiveBtn = document.getElementById('fw-perceive');
if (perceiveBtn) perceiveBtn.addEventListener('click', function (e) {
e.stopPropagation();
perceive();
});
let lastHintCheck = 0;
setInterval(function () {
const panel = document.getElementById('loc-panel');
if (panel && !panel.hidden) {
const s = load();
if (s.nextDirAt && Date.now() >= s.nextDirAt) { getSense(false); render(); }
}
if (Math.floor(Date.now() / 30000) !== lastHintCheck) {
lastHintCheck = Math.floor(Date.now() / 30000);
passiveHint();
}
}, 30000);
document.addEventListener('contact-switched', function () {
const panel = document.getElementById('loc-panel');
if (panel) panel.hidden = true;
});
})();
(function () {
function store() { try { return window.activeStore(); } catch (e) { return null; } }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function dayKey() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
window.taIsNear = function () {
const s = store(); if (!s) return false;
let cur = null; try { cur = JSON.parse(s.get('loc-current') || 'null'); } catch (e) {}
if (!cur) return false;
const t = cur.text || '';
return /能摸到|没走远|身边|心里|感觉到|隐约|陪你|跟着|马上到/.test(t);
};
window.taSenseDesc = function () {
const s = store(); if (!s) return '还没感觉到 TA…';
let cur = null; try { cur = JSON.parse(s.get('loc-current') || 'null'); } catch (e) {}
if (!cur) return '还没感觉到 TA…';
const t = cur.text || '';
if (t.indexOf('隔着世界') >= 0) return window.taFit ? window.taFit('TA 隔着世界，隐约在你身旁') : 'TA 隔着世界，隐约在你身旁';
if (t.indexOf('感觉到') >= 0) return window.taFit ? window.taFit('你感觉到了 TA，就在附近') : '你感觉到了 TA，就在附近';
if (t.indexOf('能摸到') >= 0) return window.taFit ? window.taFit('你能摸到 TA，很近很安心') : '你能摸到 TA，很近很安心';
if (t.indexOf('没走远') >= 0) return window.taFit ? window.taFit('TA 一直没走远，就在身边') : 'TA 一直没走远，就在身边';
if (t.indexOf('隐约') >= 0) return window.taFit ? window.taFit('TA 隐约在你身旁，感觉到了吗') : 'TA 隐约在你身旁，感觉到了吗';
if (t.indexOf('身边') >= 0) return window.taFit ? window.taFit('TA 就在你身边，很安心') : 'TA 就在你身边，很安心';
return window.taFit ? window.taFit('你感觉到 TA 在附近') : '你感觉到 TA 在附近';
};
window.taChimeAllow = function (key, opts) {
opts = opts || {};
const s = store(); if (!s) return false;
const now = Date.now();
if (opts.cooldown) { let last = 0; try { last = parseInt(s.get('ta-chime:' + key + ':last') || '0', 10) || 0; } catch (e) {} if (now - last < opts.cooldown) return false; }
if (opts.dailyMax) { let rec = null; try { rec = JSON.parse(s.get('ta-chime:' + key + ':day') || 'null'); } catch (e) {} if (rec && rec.date === dayKey() && rec.n >= opts.dailyMax) return false; }
return true;
};
window.taChimeUse = function (key) {
const s = store(); if (!s) return;
try { s.set('ta-chime:' + key + ':last', '' + Date.now()); } catch (e) {}
let rec = null; try { rec = JSON.parse(s.get('ta-chime:' + key + ':day') || 'null'); } catch (e) {}
if (!rec || rec.date !== dayKey()) rec = { date: dayKey(), n: 0 };
rec.n++; try { s.set('ta-chime:' + key + ':day', JSON.stringify(rec)); } catch (e) {}
};
let el = null, timer = null, clickFn = null;
window.taChimeShow = function (text, opts) {
opts = opts || {};
if (window.taFit) text = window.taFit(text);
if (!el) { el = document.createElement('div'); el.className = 'ta-chime-note'; document.body.appendChild(el); }
const miss = opts.miss ? '<span class="ta-chime-miss">' + esc(window.taFit ? window.taFit(opts.miss) : opts.miss) + '</span>' : '';
const grabTip = opts.onClick ? '<span class="ta-chime-grab-tip">点我抓包</span>' : '';
el.innerHTML = '<span class="ta-chime-dot"></span><span class="ta-chime-text">' + esc(text) + '</span>' + miss + grabTip;
clickFn = opts.onClick || null;
el.classList.toggle('grab', !!clickFn);
el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
clearTimeout(timer);
timer = setTimeout(() => { el.classList.remove('show', 'grab'); clickFn = null; }, opts.dur || 4200);
};
document.addEventListener('click', (ev) => {
if (!el || !el.classList.contains('grab') || !el.contains(ev.target)) return;
const fn = clickFn; clickFn = null;
el.classList.remove('show', 'grab');
clearTimeout(timer);
try { if (navigator.vibrate) navigator.vibrate([60, 40, 120]); } catch (e) {}
if (fn) fn();
}, true);
const CHECKIN_TA_CARDS = ['你今天也努力了', '我一直看着你呢', '又一起过了一天', '辛苦啦，过来抱抱', '嗯，今天也好好过来了', '你在，我就安心'];
const CHECKIN_TA_MISS = ['（字卡有限，他想说的比这张多）', '（这张好像不是他想说的，别在意）', '（他没控制住，意思不全是这个）'];
window.checkinTaCard = function (cb) {
if (!window.taChimeAllow('checkin-ta', { cooldown: 24 * 3600 * 1000, dailyMax: 1 })) { if (cb) cb(null); return; }
window.taChimeUse('checkin-ta');
const miss = Math.random() < 0.22;
const text = CHECKIN_TA_CARDS[Math.floor(Math.random() * CHECKIN_TA_CARDS.length)];
const card = miss ? { text: text, miss: CHECKIN_TA_MISS[Math.floor(Math.random() * CHECKIN_TA_MISS.length)] } : { text: text };
if (cb && window.taFit) { card.text = window.taFit(card.text); if (card.miss) card.miss = window.taFit(card.miss); }
if (cb) cb(card);
};
})();
(function () {
function curStore() { try { return window.storeFor(window.__activeCid || 'default'); } catch (e) { return null; } }
function vibrate(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
function editingNow() { return Array.from(document.querySelectorAll('.app-grid')).some(g => g.classList.contains('editing')); }
function libPool(cat, group, fallback) {
let arr = (window.getLibPool ? window.getLibPool(cat, group, fallback) : (fallback || [])).slice();
if (window.isDefaultCardOff) arr = arr.filter(c => !window.isDefaultCardOff(cat, c));
return arr.length ? arr.slice() : (window.gateCardFallback ? window.gateCardFallback(cat, fallback) : (fallback || []).slice());
}
window.__p2LibPoolProbe = libPool; // #1515 只读探针（行为尺用，不参与业务）
function dcfP(cat, def) { try { if (window.dcfGet) return window.dcfGet(cat); } catch (e) {} return def; }
function dcfHit(cat) { return Math.random() * 100 < dcfP(cat, 100); }
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg; t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer); t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2000);
}
function openPage(pg) {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
pg.hidden = false;
requestAnimationFrame(() => {
const tabbar = document.querySelector('.tabbar');
const phone = document.querySelector('.phone');
if (tabbar) tabbar.hidden = true;
if (phone) phone.classList.add('no-statusbar');
pg.classList.add('full');
});
}
function backHome(pg) {
if (pg) pg.classList.remove('full');
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-phone');
if (home) home.hidden = false;
}
function onLongPress(el, cb, duration) {
duration = duration || 450;
let timer = null;
function start() { clearTimeout(timer); timer = setTimeout(cb, duration); }
function cancel() { clearTimeout(timer); }
el.addEventListener('touchstart', start, { passive: true });
el.addEventListener('touchend', cancel);
el.addEventListener('touchcancel', cancel);
el.addEventListener('mousedown', (e) => { if (e.button === 0) start(); });
el.addEventListener('mouseup', cancel);
el.addEventListener('mouseleave', cancel);
}
const host = (document.getElementById('page-phone') || {}).parentNode || document.body;
function makeApp(app, name, svg) {
const a = document.createElement('div');
a.className = 'app'; a.setAttribute('data-app', app); a.setAttribute('data-desk-widget', 'app-' + app);
a.innerHTML = '<div class="app-ico">' + svg + '</div><div class="app-name">' + name + '</div>';
return a;
}
const tpApp = makeApp('tongpin', '同频', '<svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12h3l2-6 4 14 3-9 2 5h6"/></svg>');
const ssApp = makeApp('shenshou', '伸手', '<svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11V5.5a1.5 1.5 0 013 0V11"/><path d="M10 11V4a1.5 1.5 0 013 0v7"/><path d="M13 11V5.5a1.5 1.5 0 013 0V11"/><path d="M16 11V7a1.5 1.5 0 013 0v6c0 4-2 7-6 7s-6-2-6-6v-3z"/></svg>');
const waterApp = makeApp('water', '喝水', '<svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5C8 7 5.5 11 5.5 14.5a6.5 6.5 0 0013 0C18.5 11 16 7 12 2.5z"/></svg>');
const eatApp = makeApp('eat', '吃什么', '<svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2.5v7c0 1.1.9 2 2 2h4c1.1 0 2-.9 2-2v-7"/><path d="M5.7 2.5v8.3"/><path d="M8.3 2.5v8.3"/><path d="M7 11.5v10"/><path d="M21 15V2.5a5 5 0 00-5 5v5.5c0 1.1.9 2 2 2h3z"/><path d="M21 15v6.5"/></svg>');
const piggyApp = makeApp('piggy', '存钱罐', '<svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7h6"/><path d="M5 13.5C5 10.4 8.1 8 12 8s7 2.4 7 5.5c0 1.6-.9 3.1-2.3 4.1V20h-2.4l-.4-1.2a9.3 9.3 0 01-3.8 0L9.7 20H7.3v-2.4C5.9 16.6 5 15.1 5 13.5z"/><circle cx="9.3" cy="12.7" r=".55" fill="#111111" stroke="none"/><path d="M18.8 12.3l1.7-.9"/></svg>');
const pomoApp = makeApp('pomo', '番茄钟', '<svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.8" r="7.2"/><path d="M12 6.6V4.6"/><path d="M12 6.6C10.6 5.4 9 5.3 7.8 6.1"/><path d="M12 6.6c1.4-1.2 3-1.3 4.2-.5"/></svg>');
const pagesBox = document.getElementById('desktop-pages');
const st0 = curStore();
let layArr = null;
try { if (st0) layArr = JSON.parse(st0.get('desk-layout') || 'null'); } catch (e) {}
const hasLayout = Array.isArray(layArr);
const alreadyInLay = hasLayout && layArr.some(p => (p || []).some(w => w === 'app-tongpin' || w === 'app-shenshou' || w === 'app-water' || w === 'app-eat' || w === 'app-pomo' || w === 'app-piggy'));
let placed = false;
if (hasLayout && !alreadyInLay && pagesBox) {
const curCnt = pagesBox.querySelectorAll('.page-slide').length;
if (curCnt < 5) {
const slide = document.createElement('div');
slide.className = 'page-slide desk-page';
slide.dataset.desk = String(curCnt);
const grid = document.createElement('div');
grid.className = 'app-grid';
grid.setAttribute('data-app', 'tp-page');
grid.appendChild(tpApp); grid.appendChild(ssApp); grid.appendChild(waterApp); grid.appendChild(eatApp); grid.appendChild(pomoApp); grid.appendChild(piggyApp);
slide.appendChild(grid);
pagesBox.appendChild(slide);
try {
st0.set('desk-page-count', String(curCnt + 1));
layArr.push(['app-tongpin', 'app-shenshou', 'app-water', 'app-eat', 'app-pomo', 'app-piggy']);
st0.set('desk-layout', JSON.stringify(layArr));
} catch (e) {}
try { if (window.deskRebuild) window.deskRebuild(); } catch (e) {}
placed = true;
}
}
if (!placed) {
const p2Grid = document.querySelector('.app-grid.p2-grid');
const p3g = document.querySelector('.app-grid.p3-grid');
if (p2Grid) {
p2Grid.appendChild(tpApp); p2Grid.appendChild(ssApp);
} else if (p3g) { p3g.appendChild(tpApp); p3g.appendChild(ssApp); }
if (p3g) { p3g.appendChild(waterApp); p3g.appendChild(eatApp); p3g.appendChild(piggyApp); p3g.appendChild(pomoApp); }
else if (p2Grid) { p2Grid.appendChild(waterApp); p2Grid.appendChild(eatApp); p2Grid.appendChild(piggyApp); p2Grid.appendChild(pomoApp); }
try { if (window.applyDeskLayout) window.applyDeskLayout(); } catch (e) {}
}
const DEF_STATUS = ['在听雨', '在看你写东西', '没睡，在发呆', '刚路过你身边', '在想你', '在发呆', '在看你', '在等你看我'];
const tpPage = document.createElement('div');
tpPage.className = 'page'; tpPage.id = 'page-tongpin'; tpPage.hidden = true;
tpPage.innerHTML =
'<div class="chat-head"><span class="ch-back" id="tp-back"><svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></span><span class="ch-name">同频</span></div>' +
'<div class="tp-body">' +
'<div class="tp-card glass"><div class="tp-label">TA 此刻</div><div class="tp-status" id="tp-status">…</div><button class="tp-refresh" id="tp-refresh">换一个</button></div>' +
'<div class="tp-card glass"><div class="tp-label">' + (window.taFit ? window.taFit('敲三下 · 看他回不回') : '敲三下 · 看他回不回') + '</div><div class="tp-knock" id="tp-knock"><span class="tp-dot"></span><span class="tp-dot"></span><span class="tp-dot"></span></div><div class="tp-hint" id="tp-hint">长按下方 · 凑三下敲桌面</div><div class="tp-knock-area" id="tp-knock-area">长按这里</div></div>' +
'<div class="tp-manage"><button class="tp-add" id="tp-add">+ 添加状态字卡</button><button class="tp-send-btn" id="tp-send">发到聊天：开</button></div>' +
'</div>';
host.appendChild(tpPage);
function tpCards() { const s = curStore(); if (!s) return DEF_STATUS.slice(); try { const a = JSON.parse(s.get('tongpin-status') || '[]'); return a.length ? a : DEF_STATUS.slice(); } catch (e) { return DEF_STATUS.slice(); } }
function tpSave(a) { const s = curStore(); if (s) try { s.set('tongpin-status', JSON.stringify(a)); } catch (e) {} }
function tpPool() {
const s = curStore(); let pool = libPool('sync', 'TA 此刻', DEF_STATUS);
try { const a = JSON.parse((s && s.get('tongpin-status')) || '[]'); if (Array.isArray(a) && a.length) pool = a.slice(); } catch (e) {}
try { const a = JSON.parse((s && s.get('checkin-cards-action')) || '[]'); if (Array.isArray(a)) a.forEach(x => { const t = typeof x === 'string' ? x : (x && x.t); if (t && pool.indexOf(t) < 0) pool.push(t); }); } catch (e) {}
return pool.length ? pool : (window.gateCardFallback ? window.gateCardFallback('sync', DEF_STATUS) : DEF_STATUS.slice()); // #1515 尾行裸兜底同收口
}
function tpPick() { const a = tpPool(); const el = document.getElementById('tp-status'); if (el && a.length) el.textContent = a[Math.floor(Math.random() * a.length)]; } // #1515 空池不改字
let knock = 0, knockTimer = null;
function tpResetKnock() { knock = 0; document.querySelectorAll('#tp-knock .tp-dot').forEach(d => d.classList.remove('on')); }
function tpKnock() {
if (editingNow()) return;
const dots = document.querySelectorAll('#tp-knock .tp-dot');
if (knock < dots.length) dots[knock].classList.add('on');
knock++;
clearTimeout(knockTimer);
const hint = document.getElementById('tp-hint');
if (knock < 3) { if (hint) hint.textContent = '再敲 ' + (3 - knock) + ' 下'; knockTimer = setTimeout(tpResetKnock, 5000); return; }
const area = document.getElementById('tp-knock-area');
const pool = tpPool();
if (Math.random() * 100 < dcfP('sync', 60)) {
vibrate([40, 60, 40, 60, 40]);
if (area) area.classList.add('flash');
setTimeout(() => { if (area) area.classList.remove('flash'); }, 700);
const r = pool[Math.floor(Math.random() * pool.length)];
if (r && hint) hint.textContent = window.taFit ? window.taFit('他回你了 · ' + r) : ('他回你了 · ' + r); // #1515 空池＝不回话不进聊天
if (r && tpSendOn() && window.chatAddIn) { try { window.chatAddIn(r); } catch (e) {} }
} else {
if (Math.random() < 0.4) {
const miss = libPool('sync', '没接住回应', ['…没听到', '没接住', '好像走开了']);
if (hint && miss.length) hint.textContent = miss[Math.floor(Math.random() * miss.length)]; // #1515 空池不改字
} else {
if (hint) hint.textContent = '没接住 · 过会儿再敲';
}
}
knockTimer = setTimeout(tpResetKnock, 1400);
}
if (tpApp) tpApp.addEventListener('click', () => { if (editingNow()) return; openPage(tpPage); });
document.getElementById('tp-back').addEventListener('click', () => backHome(tpPage));
let tpFlowTimer = null;
function tpPickFade() { const el = document.getElementById('tp-status'); if (!el) { tpPick(); return; } el.classList.add('fade'); setTimeout(() => { tpPick(); el.classList.remove('fade'); }, 400); }
function tpStartFlow() { clearTimeout(tpFlowTimer); const tick = () => { tpPickFade(); tpFlowTimer = setTimeout(tick, 20000 + Math.random() * 20000); }; tpFlowTimer = setTimeout(tick, 20000 + Math.random() * 20000); }
function tpStopFlow() { clearTimeout(tpFlowTimer); tpFlowTimer = null; }
new MutationObserver(() => { if (tpPage.hidden) tpStopFlow(); else { tpPick(); tpStartFlow(); } }).observe(tpPage, { attributes: true, attributeFilter: ['hidden'] });
document.getElementById('tp-refresh').addEventListener('click', () => { if (editingNow()) return; tpPick(); });
onLongPress(document.getElementById('tp-knock-area'), tpKnock, 350);
document.getElementById('tp-add').addEventListener('click', () => { if (!window.openModal) return; window.openModal('添加状态字卡', '', (v) => { if (v) { const a = tpCards(); a.push(v); tpSave(a); toast('已添加'); } }); });
function tpSendOn() { const s = curStore(); try { return s.get('tongpin-send-chat') !== '0'; } catch (e) { return true; } }
const tpSendBtn = document.getElementById('tp-send');
if (tpSendBtn) { tpSendBtn.textContent = '发到聊天：' + (tpSendOn() ? '开' : '关'); tpSendBtn.addEventListener('click', () => { const s = curStore(); const on = !tpSendOn(); if (s) try { s.set('tongpin-send-chat', on ? '1' : '0'); } catch (e) {} tpSendBtn.textContent = '发到聊天：' + (on ? '开' : '关'); }); }
const DEF_WHISPER = ['被你抓到了', '嗯，在', '刚路过你', '我在', '摸到了吧', '没走远'];
const ssPage = document.createElement('div');
ssPage.className = 'page'; ssPage.id = 'page-shenshou'; ssPage.hidden = true;
ssPage.innerHTML =
'<div class="chat-head"><span class="ch-back" id="ss-back"><svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></span><span class="ch-name">伸手</span></div>' +
'<div class="ss-body">' +
'<div class="ss-area" id="ss-area"><div class="ss-glow" id="ss-glow"></div><div class="ss-hint" id="ss-hint">长按 · 伸手去摸身边</div></div>' +
'<div class="ss-result" id="ss-result"></div>' +
'<div class="ss-count" id="ss-count">摸到 0 次</div>' +
'<button class="ss-add" id="ss-add">+ 添加悄悄话字卡</button><button class="ss-send-btn" id="ss-send">发到聊天：开</button>' +
'</div>';
host.appendChild(ssPage);
function ssCards() { const s = curStore(); if (!s) return libPool('reach', '悄悄话', DEF_WHISPER); try { const a = JSON.parse(s.get('shenshou-cards') || '[]'); return a.length ? a : libPool('reach', '悄悄话', DEF_WHISPER); } catch (e) { return libPool('reach', '悄悄话', DEF_WHISPER); } }
function ssSave(a) { const s = curStore(); if (s) try { s.set('shenshou-cards', JSON.stringify(a)); } catch (e) {} }
function ssCount() { const s = curStore(); if (!s) return 0; try { return parseInt(s.get('shenshou-count') || '0', 10) || 0; } catch (e) { return 0; } }
function ssSetCount(n) { const s = curStore(); if (s) try { s.set('shenshou-count', '' + n); } catch (e) {} }
function ssRenderCount() { const el = document.getElementById('ss-count'); if (el) el.textContent = '摸到 ' + ssCount() + ' 次'; }
const SS_FEEL = [
{ label: '温热', vib: [80], cls: 'hot', cards: ['好暖', '嗯，在', '靠着你', '体温'] },
{ label: '微凉', vib: [30], cls: 'cold', cards: ['有点凉', '刚吹过风', '指尖凉'] },
{ label: '发丝', vib: [10, 20, 10], cls: 'soft', cards: ['痒痒的', '发丝擦过', '轻轻的'] }
];
function ssSendOn() { const s = curStore(); try { return s.get('shenshou-send-chat') !== '0'; } catch (e) { return true; } }
function ssTry() {
if (editingNow()) return;
const hint = document.getElementById('ss-hint'); if (hint) hint.textContent = '正在伸手…';
const glow = document.getElementById('ss-glow'); if (glow) glow.classList.add('reach');
setTimeout(() => {
if (glow) glow.classList.remove('reach');
if (Math.random() * 100 < dcfP('reach', 55)) {
const feel = SS_FEEL[Math.floor(Math.random() * SS_FEEL.length)];
const cards = libPool('reach', '触感·' + feel.label, feel.cards).concat(ssCards());
const txt = cards[Math.floor(Math.random() * cards.length)];
vibrate(feel.vib);
if (glow) { glow.classList.add('on'); glow.classList.add(feel.cls); }
if (hint) hint.textContent = '摸到了 · ' + feel.label;
const res = document.getElementById('ss-result'); if (res && txt != null) { res.textContent = feel.label + ' · \u201c' + txt + '\u201d'; res.className = 'ss-result reach'; } // #1515 空池不出字
ssSetCount(ssCount() + 1); ssRenderCount();
if (txt != null && ssSendOn() && window.chatAddIn) { try { window.chatAddIn(txt); } catch (e) {} } // #1515 空池不进聊天
setTimeout(() => { if (glow) { glow.classList.remove('on'); glow.classList.remove(feel.cls); } }, 1400);
} else {
if (glow) glow.classList.add('dim');
if (hint) hint.textContent = '什么都没有';
const res = document.getElementById('ss-result'); if (res) { res.textContent = '…'; res.className = 'ss-result miss'; }
setTimeout(() => { if (glow) glow.classList.remove('dim'); }, 1200);
}
}, 700);
}
function ssMaybePassive() {
const s = curStore(); if (!s) return;
let last = 0; try { last = parseInt(s.get('shenshou-last-visit') || '0', 10) || 0; } catch (e) {}
const gap = Date.now() - last;
try { s.set('shenshou-last-visit', '' + Date.now()); } catch (e) {}
const prob = gap > 6 * 3600000 ? 0.7 : 0.25;
if (Math.random() >= prob) return;
const cards = ssCards();
const txt = cards[Math.floor(Math.random() * cards.length)];
vibrate(30);
const area = document.getElementById('ss-area');
if (area) { const tr = document.createElement('div'); tr.className = 'ss-trace'; area.appendChild(tr); setTimeout(() => { try { tr.remove(); } catch (e) {} }, 1600); }
const hint = document.getElementById('ss-hint'); if (hint) hint.textContent = window.taFit ? window.taFit('他刚才碰了你一下') : '他刚才碰了你一下';
const res = document.getElementById('ss-result'); if (res && txt != null) { res.textContent = '\u201c' + txt + '\u201d'; res.className = 'ss-result reach'; } // #1515 空池不出字
}
if (ssApp) ssApp.addEventListener('click', () => { if (editingNow()) return; openPage(ssPage); ssRenderCount(); ssMaybePassive(); });
document.getElementById('ss-back').addEventListener('click', () => backHome(ssPage));
onLongPress(document.getElementById('ss-area'), ssTry, 500);
document.getElementById('ss-add').addEventListener('click', () => { if (!window.openModal) return; window.openModal('添加悄悄话字卡', '', (v) => { if (v) { const a = ssCards(); a.push(v); ssSave(a); toast('已添加'); } }); });
const ssSendBtn = document.getElementById('ss-send');
if (ssSendBtn) { ssSendBtn.textContent = '发到聊天：' + (ssSendOn() ? '开' : '关'); ssSendBtn.addEventListener('click', () => { const s = curStore(); const on = !ssSendOn(); if (s) try { s.set('shenshou-send-chat', on ? '1' : '0'); } catch (e) {} ssSendBtn.textContent = '发到聊天：' + (on ? '开' : '关'); }); }
const DEF_WATER_MSGS = ['该喝水了', '别忘了喝水', '喝口水吧', '你今天水喝够了吗'];
const DEF_WATER_PRAISE = ['今天喝够啦', '真棒', '完成了', '好乖'];
const DEF_WATER_ENCOURAGE = ['再来一杯', '继续', '嗯', '快了'];
const DEF_WATER_TA = ['TA 说：{m}', 'TA 让我提醒你：{m}', 'TA 念着：{m}', 'TA 托我带句话：{m}'];
const DEF_WATER_TA_GENTLE = ['水凉了，喝一口？', '你忘了吧，喝一口', '我在呢，先喝口水', '嗯，去喝一口好不好', '别忙忘了喝水'];
const DEF_WATER_CHAT_REMIND = ['该喝水啦，我看着你呢', '去喝口水吧，我在这儿等你回来', '半天没听见你倒水的声音了', '杯子是不是空了很久了？', '别光顾着忙，润润嗓子好不好', '水就放在手边，伸伸手就够到了'];
const waterPage = document.createElement('div');
waterPage.className = 'page'; waterPage.id = 'page-water'; waterPage.hidden = true;
waterPage.innerHTML =
'<div class="chat-head"><span class="ch-back" id="water-back"><svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></span><span class="ch-name">喝水</span></div>' +
'<div class="water-body">' +
'<div class="water-card glass">' +
'<div class="water-num" id="water-num">0</div>' +
'<div class="water-unit" id="water-unit">0 杯 · 0 ml / <span id="water-goal-text">8</span> 杯</div>' +
'<div class="water-bar"><div class="water-fill" id="water-fill"></div></div>' +
'<div class="water-cups" id="water-cups"></div>' +
'</div>' +
'<div class="water-week" id="water-week"></div>' +
'<div class="water-streak" id="water-streak"></div>' +
'<div class="water-btns"><button class="water-minus" id="water-minus">−1</button><button class="water-plus" id="water-plus">+1</button></div>' +
'<div class="water-msg glass" id="water-msg">点 +1 记一杯</div>' +
'<div class="water-actions">' +
'<button class="water-send" id="water-send">发到聊天</button>' +
'<button class="water-ta" id="water-ta">' + (window.taFit ? window.taFit('TA 提醒') : 'TA 提醒') + '</button>' +
'</div>' +
'<div class="water-manage"><button class="water-set-goal" id="water-set-goal">设目标</button><button class="water-set-size" id="water-set-size">单次量</button><button class="water-add-msg" id="water-add-msg">+ 提醒字卡</button></div>' +
'</div>';
host.appendChild(waterPage);
function waterDayStr(offset) { const d = new Date(); if (offset) d.setDate(d.getDate() + offset); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function waterToday() { const s = curStore(); if (!s) return { date: '', count: 0 }; try { const o = JSON.parse(s.get('water-today') || '{}'); const today = waterDayStr(0); if (o.date !== today) return { date: today, count: 0 }; return { date: today, count: o.count || 0 }; } catch (e) { return { date: '', count: 0 }; } }
function waterHistory() { const s = curStore(); if (!s) return {}; try { return JSON.parse(s.get('water-history') || '{}') || {}; } catch (e) { return {}; } }
function waterSave(count) {
const s = curStore(); if (!s) return;
const today = waterDayStr(0);
try { s.set('water-today', JSON.stringify({ date: today, count: count })); } catch (e) {}
try {
const h = waterHistory(); h[today] = count;
const keys = Object.keys(h).sort();
while (keys.length > 15) { delete h[keys.shift()]; }
s.set('water-history', JSON.stringify(h));
} catch (e) {}
try {
const g = waterGoal();
let st = null; try { st = JSON.parse(s.get('water-streak') || 'null'); } catch (e) {}
const y = waterDayStr(-1);
if (count >= g) {
if (st && st.date === y) st = { date: today, n: (st.n || 0) + 1 };
else if (st && st.date === today) { /* 今日已记 */ }
else st = { date: today, n: 1 };
s.set('water-streak', JSON.stringify(st));
} else if (st && st.date === today) {
s.set('water-streak', JSON.stringify({ date: y, n: Math.max(0, (st.n || 1) - 1) }));
}
} catch (e) {}
}
function waterGoal() { const s = curStore(); try { return parseInt(s.get('water-goal') || '8', 10) || 8; } catch (e) { return 8; } }
function waterSetGoal(n) { const s = curStore(); if (s) try { s.set('water-goal', '' + n); } catch (e) {} }
function waterSize() { const s = curStore(); try { return parseInt(s.get('water-size') || '250', 10) || 250; } catch (e) { return 250; } }
function waterSetSize(n) { const s = curStore(); if (s) try { s.set('water-size', '' + n); } catch (e) {} }
function waterMsgs() { const s = curStore(); if (!s) return libPool('water', '提醒模板', DEF_WATER_MSGS); try { const a = JSON.parse(s.get('water-msgs') || '[]'); return a.length ? a : libPool('water', '提醒模板', DEF_WATER_MSGS); } catch (e) { return libPool('water', '提醒模板', DEF_WATER_MSGS); } }
function waterSaveMsgs(a) { const s = curStore(); if (s) try { s.set('water-msgs', JSON.stringify(a)); } catch (e) {} }
function waterRender() {
const t = waterToday(); const g = waterGoal(); const sz = waterSize();
const el = document.getElementById('water-num'); if (el) el.textContent = t.count;
const gt = document.getElementById('water-goal-text'); if (gt) gt.textContent = g;
const unit = document.getElementById('water-unit'); if (unit) unit.textContent = t.count + ' 杯 · ' + (t.count * sz) + ' ml / ' + g + ' 杯 · ' + (g * sz) + ' ml';
const fill = document.getElementById('water-fill'); if (fill) fill.style.width = Math.min(100, t.count / g * 100) + '%';
waterRenderCups(t.count, g);
waterRenderWeek();
waterRenderStreak();
waterSave(t.count);
}
function waterRenderCups(count, goal) {
const box = document.getElementById('water-cups'); if (!box) return;
const max = Math.max(1, Math.min(goal, 8));
let html = '';
for (let i = 0; i < max; i++) html += '<i class="water-cup' + (i < count ? ' on' : '') + '"></i>';
box.innerHTML = html;
}
function waterRenderWeek() {
const box = document.getElementById('water-week'); if (!box) return;
const h = waterHistory(); const g = waterGoal(); const today = waterDayStr(0);
let html = '';
for (let i = 6; i >= 0; i--) {
const ds = waterDayStr(-i);
const c = h[ds] || 0;
const pct = g ? Math.min(100, Math.round(c / g * 100)) : 0;
const todayCls = ds === today ? ' today' : '';
const hitCls = c > 0 ? (c >= g ? ' hit' : ' ok') : ' miss';
const taMark = (function () { const ss = curStore(); return ss && ss.get('water-ta-mark:' + ds) === '1'; })();
const taCls = taMark ? ' ta' : '';
html += '<div class="water-col' + todayCls + hitCls + taCls + '"><i style="height:' + pct + '%"></i><b>' + (c || '') + '</b><em>' + ds.slice(8) + '</em></div>';
}
box.innerHTML = '<div class="water-week-title">近 7 天</div><div class="water-week-bars">' + html + '</div>';
}
function waterStreak() { const s = curStore(); if (!s) return null; try { return JSON.parse(s.get('water-streak') || 'null'); } catch (e) { return null; } }
function waterRenderStreak() {
const el = document.getElementById('water-streak'); if (!el) return;
const st = waterStreak();
if (!st || st.date !== waterDayStr(0) || !st.n) { el.textContent = ''; return; }
el.textContent = '🔥 连续达标 ' + st.n + ' 天';
}
function waterShowMsg(txt) { const el = document.getElementById('water-msg'); if (el) { el.classList.add('fade'); setTimeout(() => { el.textContent = '\u201c' + txt + '\u201d'; el.classList.remove('fade'); }, 200); } }
function waterChatDone() { const g = waterGoal(); const t = waterToday(); return !!g && t.count >= g; }
function waterChatGroupAllOff() {
try {
const grp = ((window.DEFAULT_CARD_DATA && window.DEFAULT_CARD_DATA.water) || []).find(g => g[0] === '梦角催喝水');
if (!grp || !Array.isArray(grp[1]) || !grp[1].length || !window.isDefaultCardOff) return false;
return grp[1].every(c => window.isDefaultCardOff('water', c));
} catch (e) { return false; }
}
function waterTaChatSend() {
if (waterChatGroupAllOff()) return false;
const t = waterToday(); const g = waterGoal();
const done = waterChatDone();
const pool = libPool('water', done ? '喝够夸奖' : '梦角催喝水', done ? DEF_WATER_PRAISE : DEF_WATER_CHAT_REMIND);
const m = pool[Math.floor(Math.random() * pool.length)];
if (!m) return false; // #1515 全关＝不发（真停用，不再回落同文兜底）
const tail = (!done && g && t.count > 0 && t.count < g) ? '（还差 ' + (g - t.count) + ' 杯）' : '';
const text = window.taFit ? window.taFit(m + tail) : (m + tail);
try { if (window.chatAddIn) { window.chatAddIn(text, { tag: '喝水提醒' }); return true; } } catch (e) {}
return false;
}
window.waterChimeTick = function () {
if (document.hidden || editingNow()) return;
const h = new Date().getHours();
if (h >= 23 || h < 6) return; // v3.26.x：23:00-06:00 静默期整天休息，不催喝水
const base = h < 6 ? 0.08 : (h < 9 ? 0.15 : 0.22);
const p = waterChatDone() ? base * 0.25 : base;
if (Math.random() >= p) return;
if (!dcfHit('water')) return;
if (!(window.taChimeAllow && window.taChimeAllow('water-chat', { cooldown: 50 * 60 * 1000, dailyMax: 4 }))) return;
window.taChimeUse('water-chat');
waterTaChatSend();
};
setInterval(window.waterChimeTick, 8 * 60 * 1000);
function waterMaybeRemind() {
const h = new Date().getHours(); if (h >= 23 || h < 6) return; // v3.26.x：23:00-06:00 静默期，进页面也不催
const s = curStore(); if (!s) return;
let last = 0; try { last = parseInt(s.get('water-last-visit') || '0', 10) || 0; } catch (e) {}
try { s.set('water-last-visit', '' + Date.now()); } catch (e) {}
const t = waterToday(); const g = waterGoal();
if (t.count < g && Date.now() - last > 2 * 3600000) {
const gentle = libPool('water', 'ta视角温柔提醒', DEF_WATER_TA_GENTLE); // #1515 全关＝不烧冷却不浮层
const m = gentle[Math.floor(Math.random() * gentle.length)];
if (m && window.taChimeAllow && window.taChimeAllow('water-ta', { cooldown: 30 * 60 * 1000, dailyMax: 3 }) && dcfHit('water') && Math.random() < 0.5) {
window.taChimeUse('water-ta');
const miss = Math.random() < 0.2 ? '（字卡有限，他想说的比这张多）' : null;
if (window.taChimeShow) window.taChimeShow(m, { miss: miss });
}
const msgs = waterMsgs(); if (msgs.length) waterShowMsg(msgs[Math.floor(Math.random() * msgs.length)]); // #1515 空池不出声
}
if (Date.now() - last > 2 * 3600000) {
const wp = waterChatDone() ? 0.09 : 0.35;
if (!waterChatGroupAllOff() && dcfHit('water') && window.taChimeAllow && window.taChimeAllow('water-chat', { cooldown: 50 * 60 * 1000, dailyMax: 4 }) && Math.random() < wp) {
window.taChimeUse('water-chat');
waterTaChatSend();
}
}
waterMaybeTaMark();
}
function waterMaybeTaMark() {
if (!window.taChimeAllow || !window.taChimeAllow('water-ta-mark', { cooldown: 24 * 3600 * 1000, dailyMax: 1 })) return;
if (Math.random() > 0.4) return;
window.taChimeUse('water-ta-mark');
const s = curStore(); if (!s) return;
try { s.set('water-ta-mark:' + waterDayStr(0), '1'); } catch (e) {}
}
window.waterDayHas = function (ds) { try { const h = waterHistory(); return (h[ds] || 0) > 0; } catch (e) { return false; } };
if (waterApp) waterApp.addEventListener('click', () => { if (editingNow()) return; openPage(waterPage); waterRender(); waterMaybeRemind(); });
document.getElementById('water-back').addEventListener('click', () => backHome(waterPage));
document.getElementById('water-plus').addEventListener('click', () => {
if (editingNow()) return;
const t = waterToday(); const g = waterGoal(); const n = t.count + 1;
const justDone = t.count < g && n >= g;
waterSave(n); waterRender();
if (justDone) {
vibrate([60, 40, 60]);
const card = document.querySelector('#page-water .water-card');
if (card) { card.classList.add('done'); setTimeout(() => card.classList.remove('done'), 900); }
const p = libPool('water', '喝够夸奖', DEF_WATER_PRAISE); if (p.length) waterShowMsg(p[Math.floor(Math.random() * p.length)]); // #1515 空池不出声
}
else if (Math.random() < 0.2) { const e = libPool('water', '继续鼓励', DEF_WATER_ENCOURAGE); if (e.length) waterShowMsg(e[Math.floor(Math.random() * e.length)]); } // #1515 空池不出声
});
document.getElementById('water-minus').addEventListener('click', () => {
if (editingNow()) return;
const t = waterToday(); if (t.count <= 0) return; waterSave(t.count - 1); waterRender();
});
document.getElementById('water-send').addEventListener('click', () => {
if (editingNow()) return;
const t = waterToday(); const g = waterGoal(); const sz = waterSize();
const done = t.count >= g;
const base = '你今天喝了 ' + t.count + ' / ' + g + ' 杯（' + (t.count * sz) + 'ml）';
const praise = libPool('water', '喝够夸奖', DEF_WATER_PRAISE);
const tail = done ? (praise.length ? '，' + praise[Math.floor(Math.random() * praise.length)] : '') : '，还差 ' + (g - t.count) + ' 杯'; // #1515 全关＝不带夸奖尾（账目照发）
if (window.chatAddIn) { try { window.chatAddIn(base + tail); } catch (e) {} }
toast('已发送');
});
document.getElementById('water-ta').addEventListener('click', () => {
if (editingNow()) return;
const t = waterToday(); const g = waterGoal();
const m = waterMsgs()[Math.floor(Math.random() * waterMsgs().length)];
const taFmt = libPool('water', 'TA 提醒句式', DEF_WATER_TA);
if (!taFmt.length || !m) return; // #1515 全关＝不出声（不再回落同文兜底）
const fmt = taFmt[Math.floor(Math.random() * taFmt.length)].replace('{m}', m);
const tail = t.count < g ? '（还差 ' + (g - t.count) + ' 杯）' : '（今天喝够啦）';
const shown = window.taFit ? window.taFit(fmt + tail) : (fmt + tail);
waterShowMsg(shown);
if (window.chatAddIn) { try { window.chatAddIn(fmt + tail, { tag: '喝水提醒' }); } catch (e) {} }
});
document.getElementById('water-set-goal').addEventListener('click', () => { if (!window.openModal) return; window.openModal('设目标（杯）', String(waterGoal()), (v) => { if (v) { const n = parseInt(v, 10); if (n > 0 && n < 100) { waterSetGoal(n); waterRender(); toast('已设置'); } } }); });
document.getElementById('water-set-size').addEventListener('click', () => { if (!window.openModal) return; window.openModal('单次容量（ml）', String(waterSize()), (v) => { if (v) { const n = parseInt(v, 10); if (n > 0 && n < 2000) { waterSetSize(n); waterRender(); toast('已设置'); } } }); });
document.getElementById('water-add-msg').addEventListener('click', () => { if (!window.openModal) return; window.openModal('添加提醒字卡', '', (v) => { if (v) { const a = waterMsgs(); a.push(v); waterSaveMsgs(a); toast('已添加'); } }); });
const DEF_EAT_DISHES = ['番茄炒蛋', '红烧肉', '清蒸鱼', '麻婆豆腐', '宫保鸡丁', '酸辣土豆丝', '蛋炒饭', '牛肉面', '饺子', '馄饨', '皮蛋瘦肉粥', '可乐鸡翅', '糖醋排骨', '清炒时蔬', '蛋花汤', '凉拌黄瓜', '回锅肉', '水煮肉片', '鱼香肉丝', '葱油拌面'];
const DEF_EAT_COMMENTS = ['就吃这个吧', '听起来不错', '我想吃这个', '可以', '这个好吃', '嗯，就这个', '想吃'];
const EAT_ASK_MSGS = ['今晚吃 {0} 怎么样？', '{0}，想吃吗？', '要不要吃 {0}？', '今天吃 {0} 好不好？'];
const eatPage = document.createElement('div');
eatPage.className = 'page'; eatPage.id = 'page-eat'; eatPage.hidden = true;
eatPage.innerHTML =
'<div class="chat-head"><span class="ch-back" id="eat-back"><svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></span><span class="ch-name">吃什么</span></div>' +
'<div class="eat-body">' +
'<div class="eat-cur-bar"><span class="eat-cur-label">当前菜单</span><span class="eat-cur-name" id="eat-cur-name">…</span><button class="eat-switch-menu" id="eat-switch-menu">切换菜单</button></div>' +
'<div class="eat-wheel-wrap"><canvas class="eat-wheel" id="eat-wheel"></canvas><div class="eat-pointer" id="eat-pointer"><svg viewBox="0 0 20 20" width="20" height="20"><polygon points="10,18 3,2 17,2" fill="#e8533d"/></svg></div></div>' +
'<div class="eat-card glass"><div class="eat-label">今天吃</div><div class="eat-dish" id="eat-dish">…</div><div class="eat-comment" id="eat-comment">…</div></div>' +
'<div class="eat-btns"><button class="eat-change" id="eat-change">换一个</button><button class="eat-send" id="eat-send">发到聊天</button></div>' +
'<div class="eat-btns"><button class="eat-spin" id="eat-spin">转盘抽取</button><button class="eat-askta" id="eat-askta">问 TA</button></div>' +
'<div class="eat-history" id="eat-history"></div>' +
'<div class="eat-mgr"><button class="eat-add" id="eat-add">+ 添加菜名</button><button class="eat-menu-btn" id="eat-menu-btn">编辑菜单</button></div>' +
'<div class="eat-mgr"><button class="eat-menu-btn" id="eat-remind-toggle">TA 提醒：开</button><button class="eat-menu-btn" id="eat-remind-prob">触发概率 2%</button></div>' +
'<div class="eat-menu-panel" id="eat-menu-panel" hidden>' +
'<div class="eat-menu-chips" id="eat-menu-chips"></div>' +
'<div class="eat-menu-ops"><button class="eat-menu-op" id="eat-menu-new">+ 新建</button><button class="eat-menu-op" id="eat-menu-rename">重命名</button><button class="eat-menu-op" id="eat-menu-del">删除</button></div>' +
'<textarea class="eat-menu-ta" id="eat-menu-ta" rows="8" placeholder="一行一个菜名，至少 2 道"></textarea>' +
'<div class="eat-menu-acts"><button class="eat-menu-save" id="eat-menu-save">保存菜单</button><button class="eat-menu-reset" id="eat-menu-reset">填入默认菜品</button></div>' +
'</div>' +
'<div class="eat-switch-overlay" id="eat-switch-overlay" hidden>' +
'<div class="eat-switch-card glass">' +
'<div class="eat-switch-title">切换菜单</div>' +
'<div class="eat-switch-chips" id="eat-switch-chips"></div>' +
'<div class="eat-switch-or">或转盘随机选</div>' +
'<div class="eat-wheel-wrap eat-wheel-wrap-sm"><canvas class="eat-wheel" id="eat-switch-wheel"></canvas><div class="eat-pointer" id="eat-switch-pointer"><svg viewBox="0 0 20 20" width="20" height="20"><polygon points="10,18 3,2 17,2" fill="#e8533d"/></svg></div></div>' +
'<div class="eat-switch-name" id="eat-switch-name">点下方按钮开始转</div>' +
'<div class="eat-switch-acts"><button class="eat-switch-cancel" id="eat-switch-cancel">取消</button><button class="eat-switch-go" id="eat-switch-go">开始转</button></div>' +
'</div>' +
'</div>' +
'</div>';
host.appendChild(eatPage);
function eatMenu() { const s = curStore(); try { const a = JSON.parse((s && s.get('eat-menu')) || '[]'); if (Array.isArray(a) && a.length) return a.filter(d => d); } catch (e) {} return null; }
function eatSaveMenu(a) { const s = curStore(); if (s) try { s.set('eat-menu', JSON.stringify(a)); } catch (e) {} }
function eatHistory() { const s = curStore(); try { const a = JSON.parse((s && s.get('eat-history')) || '[]'); return Array.isArray(a) ? a.slice(-3) : []; } catch (e) {} return []; }
function eatPushHistory(dish) { const h = eatHistory(); h.push({ d: dish, t: Date.now() }); const s = curStore(); if (s) try { s.set('eat-history', JSON.stringify(h.slice(-10))); } catch (e) {} eatRenderHistory(); }
function eatRenderHistory() { const h = eatHistory(); const el = document.getElementById('eat-history'); if (!el) return; if (!h.length) { el.innerHTML = ''; return; } el.innerHTML = '最近吃了：' + h.map(x => '<span class="eh-tag">' + x.d + '</span>').join(''); }
function eatSaveMenus(a) { const s = curStore(); if (s) try { s.set('eat-menus', JSON.stringify(a)); } catch (e) {} }
function eatMenus() {
const s = curStore();
try { const a = JSON.parse((s && s.get('eat-menus')) || '[]'); if (Array.isArray(a) && a.length) { const out = a.filter(m => m && m.name && Array.isArray(m.dishes)).map(m => ({ name: String(m.name), dishes: m.dishes.filter(d => d) })); if (out.length) return out; } } catch (e) {}
const oldMenu = eatMenu();
if (oldMenu) { const migrated = [{ name: '我的菜单', dishes: oldMenu }]; eatSaveMenus(migrated); if (s) try { s.set('eat-menu', '[]'); } catch (e) {} return migrated; }
let oldCards = []; try { const a = JSON.parse((s && s.get('eat-cards')) || '[]'); if (Array.isArray(a)) oldCards = a.filter(d => d); } catch (e) {}
if (oldCards.length) { const pool = DEF_EAT_DISHES.slice(); oldCards.forEach(d => { if (pool.indexOf(d) < 0) pool.push(d); }); const migrated = [{ name: '我的菜单', dishes: pool }]; eatSaveMenus(migrated); if (s) try { s.set('eat-cards', '[]'); } catch (e) {} return migrated; }
return [{ name: '默认菜单', dishes: DEF_EAT_DISHES.slice() }];
}
function eatCurMenuIdx() { const s = curStore(); try { const i = parseInt(s && s.get('eat-cur-idx'), 10); if (!isNaN(i) && i >= 0) return i; } catch (e) {} return 0; }
function eatSaveCurMenuIdx(i) { const s = curStore(); if (s) try { s.set('eat-cur-idx', String(i)); } catch (e) {} }
function eatCurMenu() { const menus = eatMenus(); let idx = eatCurMenuIdx(); if (idx >= menus.length) idx = 0; return { menus: menus, idx: idx, menu: menus[idx] }; }
function eatDishes() { return eatCurMenu().menu.dishes.slice(); }
function eatRenderCurName() { const el = document.getElementById('eat-cur-name'); if (el) el.textContent = eatCurMenu().menu.name; }
let eatSpinAngle = 0; let eatSpinTimer = null; let eatSpinning = false; let eatHlIdx = -1; let eatHlTimer = null;
const EAT_BTN_IDS = ['eat-change', 'eat-send', 'eat-spin', 'eat-askta'];
function eatSetBtns(dis) { EAT_BTN_IDS.forEach(id => { const b = document.getElementById(id); if (b) { if (dis) b.setAttribute('disabled', ''); else b.removeAttribute('disabled'); } }); }
function eatClearSpin() { if (eatSpinTimer) { cancelAnimationFrame(eatSpinTimer); eatSpinTimer = null; } eatSpinning = false; eatSetBtns(false); eatHlIdx = -1; if (eatHlTimer) { clearTimeout(eatHlTimer); eatHlTimer = null; } }
function eatInitCanvas() { const c = document.getElementById('eat-wheel'); if (!c) return; const dpr = window.devicePixelRatio || 1; const size = 240; c.width = size * dpr; c.height = size * dpr; c.style.width = size + 'px'; c.style.height = size + 'px'; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); }
function eatDrawWheelCore(canvas, dishes, hlIdx, angle) {
const ctx = canvas.getContext('2d'); const dpr = window.devicePixelRatio || 1; const W = canvas.width / dpr; const cx = W / 2; const cy = W / 2; const r = cx - 4;
const n = dishes.length; if (!n) return; const slice = (2 * Math.PI) / n;
const colors = ['#ff6b6b','#ffa94d','#69db7c','#4dabf7','#f06595','#ffd43b','#a9e34b','#74c0fc','#e599f7','#ff922b'];
ctx.save(); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
ctx.clearRect(0, 0, W, W);
ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle);
for (let i = 0; i < n; i++) {
ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, i * slice, (i + 1) * slice);
const isHl = (hlIdx != null && hlIdx >= 0 && i === hlIdx);
ctx.fillStyle = isHl ? '#fff' : colors[i % colors.length]; ctx.fill();
ctx.strokeStyle = isHl ? colors[i % colors.length] : '#fff'; ctx.lineWidth = isHl ? 3 : 2; ctx.stroke();
ctx.save(); ctx.rotate(i * slice + slice / 2);
ctx.fillStyle = isHl ? colors[i % colors.length] : '#fff';
ctx.font = 'bold 11px "PingFang SC","Microsoft YaHei","Hiragino Sans GB",sans-serif'; ctx.textAlign = 'right';
ctx.textBaseline = 'middle';
const maxW = r - 14; let txt = dishes[i]; let w = ctx.measureText(txt).width;
while (w > maxW && txt.length > 2) { txt = txt.slice(0, -1); w = ctx.measureText(txt + '..').width; }
if (txt !== dishes[i]) txt += '..';
ctx.fillText(txt, r - 8, 0); ctx.restore();
}
ctx.restore(); ctx.restore();
}
function eatDrawWheel(dishes, hlIdx) { const c = document.getElementById('eat-wheel'); if (!c) return; eatDrawWheelCore(c, dishes, hlIdx, eatSpinAngle); }
function eatIdxUnderPtr(normalized, n, slice) { return Math.floor((((3 * Math.PI / 2 - normalized) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI)) / slice) % n; }
function eatSpinWheel(dishes, cb) {
if (eatSpinning) return;
if (!dishes.length) { toast('当前菜单是空的，先添加菜名'); return; }
eatSpinning = true; eatSetBtns(true);
const totalAngle = eatSpinAngle + (3 + Math.random() * 4) * Math.PI * 2 + Math.random() * Math.PI * 2;
const startAngle = eatSpinAngle; const duration = 3200; const startTime = Date.now();
const de = document.getElementById('eat-dish'); const flashDishes = dishes.slice();
let flashIdx = 0; let flashTimer;
function flashTick(t) {
const interval = Math.max(40, Math.round(50 + t * 400));
flashTimer = setTimeout(() => {
if (!eatSpinning) return;
flashIdx = (flashIdx + 1) % flashDishes.length;
if (de) { de.classList.add('fade'); setTimeout(() => { de.textContent = flashDishes[flashIdx]; de.classList.remove('fade'); }, 80); }
if (eatSpinning) flashTick(Math.min((Date.now() - startTime) / duration, 1));
}, interval);
}
flashTick(0);
function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
function tick() {
const elapsed = Date.now() - startTime; const t = Math.min(elapsed / duration, 1);
eatSpinAngle = startAngle + (totalAngle - startAngle) * easeOutCubic(t);
eatDrawWheel(dishes);
if (t < 1) { eatSpinTimer = requestAnimationFrame(tick); return; }
eatSpinTimer = null; clearTimeout(flashTimer);
const n = dishes.length; const slice = 2 * Math.PI / n;
const normalized = (totalAngle % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
const idx = eatIdxUnderPtr(normalized, dishes.length, slice);
var ptr = document.getElementById('eat-pointer'); if (ptr) { ptr.classList.add('pop'); setTimeout(function () { ptr.classList.remove('pop'); }, 500); }
eatHlIdx = idx; eatDrawWheel(dishes, idx); vibrate([10, 40, 10]);
eatHlTimer = setTimeout(function () { eatHlIdx = -1; eatDrawWheel(dishes); eatHlTimer = null; eatSpinning = false; eatSetBtns(false); }, 1200);
if (cb) cb(dishes[idx]);
}
eatSpinTimer = requestAnimationFrame(tick);
}
let eatSwAngle = 0, eatSwTimer = null, eatSwSpinning = false, eatSwHlIdx = -1, eatSwHlTimer = null;
function eatSwitchInitCanvas() { const c = document.getElementById('eat-switch-wheel'); if (!c) return; const dpr = window.devicePixelRatio || 1; const size = 200; c.width = size * dpr; c.height = size * dpr; c.style.width = size + 'px'; c.style.height = size + 'px'; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); }
function eatSwitchDraw(names, hlIdx) { const c = document.getElementById('eat-switch-wheel'); if (!c) return; eatDrawWheelCore(c, names, hlIdx, eatSwAngle); }
function eatSwitchClear() { if (eatSwTimer) { cancelAnimationFrame(eatSwTimer); eatSwTimer = null; } if (eatSwHlTimer) { clearTimeout(eatSwHlTimer); eatSwHlTimer = null; } eatSwSpinning = false; eatSwHlIdx = -1; }
function eatSwitchOpen() {
const ov = document.getElementById('eat-switch-overlay'); if (!ov) return;
const menus = eatMenus();
if (menus.length < 2) { toast('只有 1 个菜单，先在「编辑菜单」里新建更多菜单吧'); return; }
eatSwitchClear(); eatSwitchInitCanvas(); ov.hidden = false; eatSwAngle = 0;
eatSwitchDraw(menus.map(m => m.name));
eatSwitchRenderChips();
const nameEl = document.getElementById('eat-switch-name'); if (nameEl) nameEl.textContent = '点下方按钮开始转';
const goBtn = document.getElementById('eat-switch-go'); if (goBtn) { goBtn.disabled = false; goBtn.textContent = '开始转'; }
}
function eatSwitchRenderChips() {
const box = document.getElementById('eat-switch-chips'); if (!box) return;
const menus = eatMenus(); const cur = eatCurMenuIdx();
box.innerHTML = menus.map((m, i) => '<span class="eat-chip' + (i === cur ? ' on' : '') + '" data-i="' + i + '">' + eatEsc(m.name) + '</span>').join('');
}
function eatSwitchTo(i) {
const menus = eatMenus(); if (i < 0 || i >= menus.length) return;
if (i === eatCurMenuIdx()) { eatSwitchClose(); return; }
const name = menus[i].name;
eatSwitchClose();
eatSaveCurMenuIdx(i); eatClearSpin();
eatRenderCurName(); eatLastPick = eatPick(); eatRenderHistory();
toast('已切换到「' + name + '」');
}
document.getElementById('eat-switch-chips').addEventListener('click', (e) => {
const t = e.target.closest('.eat-chip'); if (!t) return;
const i = parseInt(t.getAttribute('data-i'), 10); if (isNaN(i)) return;
eatSwitchTo(i);
});
function eatSwitchClose() { eatSwitchClear(); const ov = document.getElementById('eat-switch-overlay'); if (ov) ov.hidden = true; }
function eatSwitchSpin() {
if (eatSwSpinning) return;
const menus = eatMenus(); const names = menus.map(m => m.name);
if (names.length < 2) return;
eatSwSpinning = true;
const goBtn = document.getElementById('eat-switch-go'); if (goBtn) goBtn.disabled = true;
const totalAngle = eatSwAngle + (3 + Math.random() * 4) * Math.PI * 2 + Math.random() * Math.PI * 2;
const startAngle = eatSwAngle; const duration = 3200; const startTime = Date.now();
const nameEl = document.getElementById('eat-switch-name');
let flashIdx = 0, flashTimer;
function flashTick(t) {
const interval = Math.max(40, Math.round(50 + t * 400));
flashTimer = setTimeout(() => {
if (!eatSwSpinning) return;
flashIdx = (flashIdx + 1) % names.length;
if (nameEl) { nameEl.classList.add('fade'); setTimeout(() => { nameEl.textContent = names[flashIdx]; nameEl.classList.remove('fade'); }, 80); }
if (eatSwSpinning) flashTick(Math.min((Date.now() - startTime) / duration, 1));
}, interval);
}
flashTick(0);
function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
function tick() {
const elapsed = Date.now() - startTime; const t = Math.min(elapsed / duration, 1);
eatSwAngle = startAngle + (totalAngle - startAngle) * easeOutCubic(t);
eatSwitchDraw(names);
if (t < 1) { eatSwTimer = requestAnimationFrame(tick); return; }
eatSwTimer = null; clearTimeout(flashTimer);
const n = names.length; const slice = 2 * Math.PI / n;
const normalized = (totalAngle % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
const idx = eatIdxUnderPtr(normalized, names.length, slice);
const ptr = document.getElementById('eat-switch-pointer'); if (ptr) { ptr.classList.add('pop'); setTimeout(() => ptr.classList.remove('pop'), 500); }
eatSwHlIdx = idx; eatSwitchDraw(names, idx); vibrate([10, 40, 10]);
if (nameEl) { nameEl.classList.add('fade'); setTimeout(() => { nameEl.textContent = names[idx]; nameEl.classList.remove('fade'); }, 200); }
eatSwHlTimer = setTimeout(() => {
eatSwHlIdx = -1; eatSwSpinning = false; eatSwHlTimer = null;
eatSaveCurMenuIdx(idx); eatClearSpin();
eatRenderCurName(); eatLastPick = eatPick(); eatRenderHistory();
eatSwitchClose(); toast('已切换到「' + names[idx] + '」');
}, 1200);
}
eatSwTimer = requestAnimationFrame(tick);
}
function eatAlignWheelToDish(dish) {
const dishes = eatDishes(); const i = dishes.indexOf(dish);
if (i < 0) return;
const slice = 2 * Math.PI / dishes.length;
eatSpinAngle = ((3 * Math.PI / 2 - (i + 0.5) * slice) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
eatDrawWheel(dishes);
}
function eatPick() {
const dishes = eatDishes();
if (!dishes.length) {
const de2 = document.getElementById('eat-dish'); const ce2 = document.getElementById('eat-comment');
if (de2) { de2.classList.add('fade'); setTimeout(() => { de2.textContent = '空菜单，先添加菜名'; de2.classList.remove('fade'); }, 200); }
if (ce2) { ce2.classList.add('fade'); setTimeout(() => { ce2.textContent = ''; ce2.classList.remove('fade'); }, 200); }
return '';
}
const dish = dishes[Math.floor(Math.random() * dishes.length)];
const comments = DEF_EAT_COMMENTS; const comment = comments[Math.floor(Math.random() * comments.length)];
const de = document.getElementById('eat-dish'); const ce = document.getElementById('eat-comment');
if (de) { de.classList.add('fade'); setTimeout(() => { de.textContent = dish; de.classList.remove('fade'); }, 200); }
if (ce) { ce.classList.add('fade'); setTimeout(() => { ce.textContent = '\u201c' + comment + '\u201d'; ce.classList.remove('fade'); }, 200); }
eatAlignWheelToDish(dish);
return dish + ' · ' + comment;
}
let eatLastPick = '';
if (eatApp) eatApp.addEventListener('click', () => { if (editingNow()) return; eatClearSpin(); eatInitCanvas(); openPage(eatPage); eatRenderCurName(); eatLastPick = eatPick(); eatRenderHistory(); eatRenderRemind(); eatRemindSweep(); });
document.getElementById('eat-back').addEventListener('click', () => { eatClearSpin(); backHome(eatPage); });
(function () {
var de = document.getElementById('eat-dish'); if (!de) return;
var pressTimer = null;
de.addEventListener('touchstart', function (e) { if (e.touches.length > 1) return; pressTimer = setTimeout(function () { rmDish(); }, 600); }, { passive: true });
de.addEventListener('touchend', function () { if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; } });
de.addEventListener('touchmove', function () { if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; } }, { passive: true }); // #721 同上，被动化
de.addEventListener('mousedown', function () { pressTimer = setTimeout(function () { rmDish(); }, 600); });
de.addEventListener('mouseup', function () { if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; } });
de.addEventListener('mouseleave', function () { if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; } });
function rmDish() {
pressTimer = null; if (eatSpinning) return;
var de2 = document.getElementById('eat-dish'); var curDish = de2 ? de2.textContent : '';
if (!curDish || curDish === '…') return;
if (!window.openModal) return;
window.openModal('删除菜名', '', function (v) {
if (!v) return;
const cur = eatCurMenu(); const i = cur.menu.dishes.indexOf(curDish);
if (i < 0) { toast('当前菜单里没有「' + curDish + '」'); return; }
if (cur.menu.dishes.length <= 1) { toast('菜单至少留 1 道菜，未删除'); return; }
cur.menu.dishes.splice(i, 1); cur.menus[cur.idx] = cur.menu; eatSaveMenus(cur.menus);
eatDrawWheel(eatDishes()); eatLastPick = eatPick(); eatRenderHistory(); toast('已移除');
}, { noInput: true, staticText: '要从当前菜单移除「' + curDish + '」吗？' });
}
})();
document.getElementById('eat-change').addEventListener('click', () => { if (editingNow() || eatSpinning) return; eatLastPick = eatPick(); eatDrawWheel(eatDishes()); });
document.getElementById('eat-send').addEventListener('click', () => { if (editingNow() || eatSpinning) return; if (eatLastPick && window.chatAddIn) { try { window.chatAddIn(eatLastPick); } catch (e) {} toast('已发送'); } });
document.getElementById('eat-add').addEventListener('click', () => { if (!window.openModal) return; window.openModal('添加菜名', '', (v) => { if (!v) return; const cur = eatCurMenu(); if (cur.menu.dishes.indexOf(v) >= 0) { toast('当前菜单已有「' + v + '」'); return; } cur.menu.dishes.push(v); cur.menus[cur.idx] = cur.menu; eatSaveMenus(cur.menus); eatDrawWheel(eatDishes()); toast('已添加到「' + cur.menu.name + '」'); }); });
document.getElementById('eat-spin').addEventListener('click', () => { if (editingNow() || eatSpinning) return; const dishes = eatDishes(); eatSpinWheel(dishes, (dish) => { const de = document.getElementById('eat-dish'); if (de) { de.classList.add('fade'); setTimeout(() => { de.textContent = dish; de.classList.remove('fade'); }, 200); } const ce = document.getElementById('eat-comment'); const comments = DEF_EAT_COMMENTS; const comment = comments[Math.floor(Math.random() * comments.length)]; if (ce) { ce.classList.add('fade'); setTimeout(() => { ce.textContent = '\u201c' + comment + '\u201d'; ce.classList.remove('fade'); }, 200); } eatLastPick = dish + ' · ' + comment; eatPushHistory(dish); }); });
document.getElementById('eat-askta').addEventListener('click', () => { if (editingNow() || eatSpinning) return; if (!eatLastPick) { eatLastPick = eatPick(); } if (!eatLastPick) { toast('当前菜单是空的，先添加菜名'); return; } const m = eatLastPick.match(/^(.+?) ·/); const dish = m ? m[1] : eatLastPick; const msg = EAT_ASK_MSGS[Math.floor(Math.random() * EAT_ASK_MSGS.length)].replace('{0}', dish); if (window.chatSendMsg) { try { window.chatSendMsg(msg); } catch (e) {} toast('已发送'); } });
let eatEditIdx = 0;
function eatEsc(s) { return String(s).replace(/[<>&"]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'}[c])); }
function eatRenderMenuChips() {
const box = document.getElementById('eat-menu-chips'); if (!box) return;
const menus = eatMenus();
box.innerHTML = menus.map((m, i) => '<span class="eat-chip' + (i === eatEditIdx ? ' on' : '') + '" data-i="' + i + '">' + eatEsc(m.name) + '</span>').join('');
}
function eatEditFill() {
const menus = eatMenus(); if (eatEditIdx >= menus.length) eatEditIdx = 0;
const ta = document.getElementById('eat-menu-ta'); if (ta) ta.value = menus[eatEditIdx].dishes.join('\n');
eatRenderMenuChips();
}
document.getElementById('eat-menu-btn').addEventListener('click', () => {
const panel = document.getElementById('eat-menu-panel');
if (panel.hidden) { eatEditIdx = eatCurMenuIdx(); eatEditFill(); panel.hidden = false; } else { panel.hidden = true; }
});
document.getElementById('eat-menu-save').addEventListener('click', () => {
const ta = document.getElementById('eat-menu-ta'); const lines = ta.value.split('\n').map(s => s.trim()).filter(s => s);
if (lines.length < 1) { toast('至少输入 1 个菜名'); return; }
const menus = eatMenus(); if (eatEditIdx >= menus.length) eatEditIdx = 0;
menus[eatEditIdx].dishes = lines; eatSaveMenus(menus);
if (eatEditIdx === eatCurMenuIdx()) { eatDrawWheel(eatDishes()); eatLastPick = eatPick(); }
toast('「' + menus[eatEditIdx].name + '」已保存（' + lines.length + ' 道）');
});
document.getElementById('eat-menu-reset').addEventListener('click', () => {
const ta = document.getElementById('eat-menu-ta'); if (ta) ta.value = DEF_EAT_DISHES.join('\n');
toast('已填入默认 ' + DEF_EAT_DISHES.length + ' 道菜，点「保存菜单」生效');
});
document.getElementById('eat-menu-chips').addEventListener('click', (e) => {
const t = e.target.closest('.eat-chip'); if (!t) return;
eatEditIdx = parseInt(t.getAttribute('data-i'), 10) || 0; eatEditFill();
});
document.getElementById('eat-menu-new').addEventListener('click', () => {
if (!window.openModal) return;
window.openModal('新建菜单', '', (v) => {
if (!v) return; const menus = eatMenus();
if (menus.some(m => m.name === v)) { toast('已有同名菜单'); return; }
menus.push({ name: v, dishes: [] }); eatSaveMenus(menus);
eatEditIdx = menus.length - 1; eatEditFill(); toast('已新建「' + v + '」（空菜单，可在下方添加菜名）');
}, { placeholder: '如：家常菜 / 外卖 / 夜宵' });
});
document.getElementById('eat-menu-rename').addEventListener('click', () => {
if (!window.openModal) return; const menus = eatMenus(); if (eatEditIdx >= menus.length) eatEditIdx = 0;
const oldName = menus[eatEditIdx].name;
window.openModal('重命名菜单', oldName, (v) => {
if (!v || v === oldName) return;
if (menus.some((m, i) => i !== eatEditIdx && m.name === v)) { toast('已有同名菜单'); return; }
menus[eatEditIdx].name = v; eatSaveMenus(menus); eatEditFill();
if (eatEditIdx === eatCurMenuIdx()) eatRenderCurName();
toast('已重命名为「' + v + '」');
});
});
document.getElementById('eat-menu-del').addEventListener('click', () => {
const menus = eatMenus(); if (menus.length <= 1) { toast('至少保留 1 个菜单'); return; }
if (eatEditIdx >= menus.length) eatEditIdx = 0;
const name = menus[eatEditIdx].name;
if (!window.openModal) return;
window.openModal('删除菜单', '', (v) => {
if (!v) return;
const wasCur = eatEditIdx === eatCurMenuIdx();
menus.splice(eatEditIdx, 1); eatSaveMenus(menus);
if (wasCur) { eatSaveCurMenuIdx(0); } else if (eatEditIdx < eatCurMenuIdx()) { eatSaveCurMenuIdx(eatCurMenuIdx() - 1); }
if (eatEditIdx >= menus.length) eatEditIdx = menus.length - 1;
eatEditFill(); eatRenderCurName(); eatDrawWheel(eatDishes()); eatLastPick = eatPick();
toast('已删除「' + name + '」');
}, { noInput: true, staticText: '要删除菜单「' + name + '」吗？此操作不可撤销。' });
});
document.getElementById('eat-switch-menu').addEventListener('click', () => { if (editingNow() || eatSpinning) return; eatSwitchOpen(); });
document.getElementById('eat-switch-cancel').addEventListener('click', () => { eatSwitchClose(); });
document.getElementById('eat-switch-go').addEventListener('click', () => { eatSwitchSpin(); });
document.addEventListener('contact-switched', function () { eatClearSpin(); eatSwitchClose(); const mp = document.getElementById('eat-menu-panel'); if (mp) mp.hidden = true; });
const DEF_EAT_REMIND = ['到饭点啦，去吃饭吧', '该吃饭了哦，别饿着', '今天吃 {d} 怎么样？就它了', '{d} 挺好的，去吃这个吧', '记得吃热乎的，别随便对付一口', '去吃饭吧，吃完跟我说说吃了什么', '别忙忘了吃饭，胃是自己的', '我看着呢，快去吃饭', '放下手里的事，先吃饭好不好', '饭要按时吃，我才会放心', '好好吃饭的人，运气不会太差哦', '饿了就去做点吃的，别硬撑'];
const DEF_EAT_REMIND_CARE = ['吃了什么呀？说给我听听', '吃饱了吗？没饱再去添一点', '吃得合胃口吗？', '慢慢吃，不着急', '记得配点汤汤水水', '吃完了就休息一会儿吧'];
const DEF_EAT_REMIND_NIGHT = ['夜深了，饿不饿？想吃点夜宵吗', '这个点还没睡呀，要不要来点夜宵', '饿着肚子睡觉可不好，去弄点吃的吧', '夜宵别吃太撑，留点肚子给梦', '偷偷问一句，今晚想吃夜宵吗', '去煮碗热乎的面吧，我陪你吃', '深夜的胃，也该被好好对待', '别只啃饼干，夜宵也要认真吃', '吃夜宵的人，今晚会做甜甜的梦', '要不要我给你留一盏灯，你去觅食'];
const DEF_EAT_REMIND_NIGHT_CARE = ['夜宵吃的什么呀？说给我听听', '吃饱了就快去睡，别熬太晚', '吃完夜宵记得刷个牙再睡哦', '太晚就别吃太辣的，伤胃', '夜宵吃完了就躺下吧，我守着'];
const EAT_REMIND_WINDOWS = [['breakfast', 390, 570], ['lunch', 660, 810], ['dinner', 1020, 1170], ['nightcap', 1290, 1410]];
function eatDayKey() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function eatRemindEn() { const s = curStore(); const v = s && s.get('eat-remind-en'); return v === null ? true : v === '1'; }
function eatRemindSetEn(on) { const s = curStore(); if (s) try { s.set('eat-remind-en', on ? '1' : '0'); } catch (e) {} }
function eatRemindProb() { const s = curStore(); try { const n = parseInt(s && s.get('eat-remind-prob'), 10); if (!isNaN(n)) return Math.max(0, Math.min(100, n)); } catch (e) {} return 2; }
function eatRenderRemind() {
const t = document.getElementById('eat-remind-toggle');
if (t) t.textContent = 'TA 提醒：' + (eatRemindEn() ? '开' : '关');
const p = document.getElementById('eat-remind-prob');
if (p) p.textContent = '触发概率 ' + eatRemindProb() + '%';
}
function eatRemindFire(code) {
const s = curStore(); if (!s) return;
try { s.set('eat-remind-done:' + code + ':' + eatDayKey(), '1'); } catch (e) {}
const dishes = eatDishes();
const dish = dishes.length ? dishes[Math.floor(Math.random() * dishes.length)] : '';
let text = '';
const isNight = code === 'nightcap';
const pool = isNight ? libPool('eat', '夜宵提醒', DEF_EAT_REMIND_NIGHT) : libPool('eat', '提醒吃饭', DEF_EAT_REMIND);
if (pool.length) text = pool[Math.floor(Math.random() * pool.length)] || '';
if (!text) return;
text = text.replace(/\{d\}/g, dish || '饭');
if (window.chatAddIn) { try { window.chatAddIn(text, { tag: '吃饭提醒' }); } catch (e) {} }
try { if (navigator.vibrate) navigator.vibrate([80, 60, 80]); } catch (e) {}
if (Math.random() * 100 < dcfP('eat', 35)) {
setTimeout(() => {
const care = isNight ? libPool('eat', '夜宵关心', DEF_EAT_REMIND_NIGHT_CARE) : libPool('eat', '追问关心', DEF_EAT_REMIND_CARE);
if (care.length && window.chatAddIn) { try { window.chatAddIn(care[Math.floor(Math.random() * care.length)], { silent: true, tag: '吃饭提醒' }); } catch (e) {} }
}, 1400);
}
}
function eatRemindSweep() {
try {
const pfx = (window.activePrefix ? window.activePrefix() : 'xy-home-v2:default'); // 无尾冒号：xyStore 合键时自己补 ':'
const scan = pfx + ':eat-remind-done:';
const today = eatDayKey(); const dead = [];
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (k && k.indexOf(scan) === 0 && k.slice(-10) !== today) dead.push(k);
}
dead.forEach(function (k) { try { window.xyStore(pfx).remove(k.slice(pfx.length + 1)); } catch (e) {} });
} catch (e) {}
}
function eatRemindMaybe() {
try {
eatRemindSweep();
if (!window.chatAddIn) return;
const h = new Date().getHours(); if (h >= 23 || h < 6) return; // v3.26.x：23:00-06:00 静默期，不提醒吃饭（深更半夜吃饭提醒离谱）
if (!eatRemindEn()) return;
const now = new Date(); const mins = now.getHours() * 60 + now.getMinutes();
const w = EAT_REMIND_WINDOWS.find(x => mins >= x[1] && mins <= x[2]);
if (!w) return;
const s = curStore(); if (!s) return;
if (s.get('eat-remind-done:' + w[0] + ':' + eatDayKey()) === '1') return;
if (Math.random() * 100 >= eatRemindProb()) return;
eatRemindFire(w[0]);
} catch (e) {}
}
eatRemindMaybe(); // 启动即查一次：打开应用时恰在饭点窗口内可立即触发（守卫齐备，安全）
setTimeout(eatRemindMaybe, 60000);
setInterval(eatRemindMaybe, 240000);
document.getElementById('eat-remind-toggle').addEventListener('click', () => {
if (editingNow()) return;
const on = !eatRemindEn();
eatRemindSetEn(on); eatRenderRemind();
toast(on ? '已开启：TA 会偶尔在饭点发字卡提醒你吃饭' : '已关闭：TA 不再饭点提醒');
});
document.getElementById('eat-remind-prob').addEventListener('click', () => {
if (!window.openModal) return;
window.openModal('触发概率（%）', String(eatRemindProb()), (v) => {
if (v === null || v === '') return;
const n = parseInt(v, 10);
if (isNaN(n) || n < 0 || n > 100) { toast('请输入 0-100 的整数'); return; }
const s = curStore(); if (s) try { s.set('eat-remind-prob', String(n)); } catch (e) {}
eatRenderRemind(); toast(n <= 0 ? '已设置：基本不会触发' : '已设置：每个饭点约 ' + n + '%/4分钟 概率触发');
});
});
const DEF_POMO_PRAISE = ['专注的你最棒了', '认真的人最好看', '加油，我在陪你', '嗯嗯，我安静陪着', '专注完抱一下'];
const DEF_POMO_NEAR = ['你专注的时候，我就静静待在旁边', '认真完啦，过来靠靠你', '我一直在旁边看着你呢', '专注完啦，抱一下', '你在认真，我在旁边，挺好'];
const POMO_MODES = { focus: { name: '专注', def: 25 }, short: { name: '小憩', def: 5 }, long: { name: '长休', def: 15 } };
const POMO_RING_C = 552.92; // 2π×88 圆环周长
const pomoPage = document.createElement('div');
pomoPage.className = 'page'; pomoPage.id = 'page-pomodoro'; pomoPage.hidden = true;
pomoPage.innerHTML =
'<div class="chat-head"><span class="ch-back" id="pomo-back"><svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></span><span class="ch-name">番茄钟</span></div>' +
'<div class="pomo-body">' +
'<div class="pomo-card glass">' +
'<div class="pomo-tabs"><button class="pomo-tab sel" data-pmode="focus">专注</button><button class="pomo-tab" data-pmode="short">小憩</button><button class="pomo-tab" data-pmode="long">长休</button></div>' +
'<div class="pomo-dial">' +
'<svg class="pomo-ring" viewBox="0 0 200 200"><circle class="pomo-ring-bg" cx="100" cy="100" r="88"/><circle class="pomo-ring-fill" id="pomo-ring" cx="100" cy="100" r="88"/></svg>' +
'<div class="pomo-center"><div class="pomo-time" id="pomo-time">25:00</div><div class="pomo-state" id="pomo-state">准备专注</div></div>' +
'<div class="pomo-spark" id="pomo-spark"></div>' +
'</div>' +
'</div>' +
'<div class="pomo-btns"><button class="pomo-start" id="pomo-start">开始</button><button class="pomo-reset" id="pomo-reset">重置</button></div>' +
'<button class="pmp-go" id="pomo-companion">🍅 陪伴模式</button>' +
'<div class="pomo-msg glass" id="pomo-msg">点开始，专注一会儿</div>' +
'<div class="pomo-stats" id="pomo-stats">今日 🍅 × 0 · 累计 0 个</div>' +
'<div class="pomo-manage"><button class="pomo-bell" id="pomo-bell">铃声：开</button><button class="pomo-set-dur" id="pomo-set-dur">设时长</button><button class="pomo-add-msg" id="pomo-add-msg">+ 夸夸字卡</button><button class="tp-send-btn pomo-send-btn" id="pomo-send">发到聊天：开</button></div>' +
'</div>';
host.appendChild(pomoPage);
function pomoStore() { try { return window.xyStore('xy-home-v2'); } catch (e) { return null; } }
function pomoCfg() {
let c = null;
try { c = JSON.parse((pomoStore() && pomoStore().get('pomo-cfg')) || '{}'); } catch (e) {}
const ok = (n, d) => (n && n >= 1 && n <= 180 ? n : d);
return {
f: ok(c && c.f, POMO_MODES.focus.def),
s: ok(c && c.s, POMO_MODES.short.def),
l: ok(c && c.l, POMO_MODES.long.def)
};
}
function pomoSetCfg(c) { const s = pomoStore(); if (s) try { s.set('pomo-cfg', JSON.stringify(c)); } catch (e) {} }
function pomoModeMin(m) { const c = pomoCfg(); return m === 'focus' ? c.f : m === 'short' ? c.s : c.l; }
function pomoTodayKey() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function pomoToday() {
const s = pomoStore();
try { const o = JSON.parse((s && s.get('pomo-today')) || '{}'); if (o.date === pomoTodayKey()) return { date: o.date, count: o.count || 0 }; } catch (e) {}
return { date: pomoTodayKey(), count: 0 };
}
function pomoSaveToday(t) { const s = pomoStore(); if (s) try { s.set('pomo-today', JSON.stringify(t)); } catch (e) {} }
function pomoTotal() { const s = pomoStore(); try { return parseInt((s && s.get('pomo-total')) || '0', 10) || 0; } catch (e) { return 0; } }
function pomoSaveTotal(n) { const s = pomoStore(); if (s) try { s.set('pomo-total', '' + n); } catch (e) {} }
function pomoCustomMsgs() { const s = pomoStore(); try { const a = JSON.parse((s && s.get('pomo-msgs')) || '[]'); if (Array.isArray(a)) return a; } catch (e) {} return []; }
function pomoSaveMsgs(a) { const s = pomoStore(); if (s) try { s.set('pomo-msgs', JSON.stringify(a)); } catch (e) {} }
function pomoPool() { return DEF_POMO_PRAISE.concat(pomoCustomMsgs()); }
function pomoSendOn() { const s = pomoStore(); try { return s.get('pomo-send-chat') !== '0'; } catch (e) { return true; } }
function pomoBellOn() { const s = pomoStore(); try { return s.get('pomo-bell') !== '0'; } catch (e) { return true; } }
function pomoNotify(title, body) {
try {
if (!('Notification' in window) || Notification.permission !== 'granted') return;
if (navigator.serviceWorker && navigator.serviceWorker.controller) {
navigator.serviceWorker.ready.then(function (reg) {
try { reg.showNotification(title, { body: body, tag: 'pomo-' + Date.now() }); }
catch (e) { try { new Notification(title, { body: body }); } catch (e2) {} }
});
} else {
try { new Notification(title, { body: body }); } catch (e) {}
}
} catch (e) {}
}
let pomoMode = 'focus';
let pomoRunning = false;
let pomoEndAt = 0;
let pomoRemainMs = 0;
let pomoTickTimer = null;
window.pomoFocusActive = function () { return !!(pomoRunning && pomoMode === 'focus'); };
function pomoRender() {
const totalMs = pomoModeMin(pomoMode) * 60000;
const remain = Math.max(0, Math.min(totalMs, pomoRunning ? pomoEndAt - Date.now() : (pomoRemainMs > 0 ? pomoRemainMs : totalMs)));
const sec = Math.ceil(remain / 1000);
const te = document.getElementById('pomo-time');
if (te) te.textContent = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
const ring = document.getElementById('pomo-ring');
if (ring) ring.style.strokeDashoffset = String(POMO_RING_C * (1 - remain / totalMs));
const st = document.getElementById('pomo-state');
if (st) st.textContent = pomoRunning ? (pomoMode === 'focus' ? '专注中…' : '休息中…') : (remain < totalMs ? '已暂停' : '准备' + POMO_MODES[pomoMode].name);
const sb = document.getElementById('pomo-start');
if (sb) sb.textContent = pomoRunning ? '暂停' : (remain < totalMs ? '继续' : '开始');
document.querySelectorAll('#page-pomodoro .pomo-tab').forEach(t2 => t2.classList.toggle('sel', t2.dataset.pmode === pomoMode));
const t = pomoToday();
const stats = document.getElementById('pomo-stats');
if (stats) stats.textContent = '今日 🍅 × ' + t.count + ' · 累计 ' + pomoTotal() + ' 个';
pmpRefreshGoBtn();
if (pmpActive()) pmpRefreshBar();
const spark = document.getElementById('pomo-spark');
if (spark) spark.classList.toggle('on', pomoRunning && pomoMode === 'focus');
}
function pomoStopTick() { clearInterval(pomoTickTimer); pomoTickTimer = null; pomoDisarmNotify(); }
let pomoNotifyTimer = null;
function pomoArmNotify() {
pomoDisarmNotify();
if (!pomoRunning) return;
const delay = pomoEndAt - Date.now();
if (!(delay > 0)) return;
const mode = pomoMode;
pomoNotifyTimer = setTimeout(() => {
pomoNotifyTimer = null;
if (!pomoRunning || pomoMode !== mode) return;
if (Date.now() < pomoEndAt - 1500) return;
if (document.visibilityState === 'visible') return; // 前台由铃声/震动负责
pomoNotify('番茄钟 · ' + POMO_MODES[mode].name + '结束', mode === 'focus' ? '专注完成，休息一下吧 🍅' : '休息好了，来下一个番茄吧');
}, delay + 120);
}
function pomoDisarmNotify() { if (pomoNotifyTimer) { clearTimeout(pomoNotifyTimer); pomoNotifyTimer = null; } }
function pomoStartTick() {
pomoStopTick();
pomoTickTimer = setInterval(() => {
if (!pomoRunning) return;
if (Date.now() >= pomoEndAt) { pomoComplete(); return; }
pomoRender();
}, 250);
pomoArmNotify();
}
function pomoShowMsg(txt) { const el = document.getElementById('pomo-msg'); if (el) { el.classList.add('fade'); setTimeout(() => { el.textContent = '\u201c' + txt + '\u201d'; el.classList.remove('fade'); }, 200); } }
function pomoIdleAt(m) { if (pmpActive()) pmpDetach(); pomoRunning = false; pomoRemainMs = 0; pomoEndAt = 0; pomoStopTick(); pomoMode = m; pomoRender(); }
function pomoComplete() {
vibrate([120, 60, 120]);
if (pomoBellOn()) { try { if (window.playBuiltinSfx) window.playBuiltinSfx('ring-warm', false); } catch (e) {} }
if (document.visibilityState !== 'visible') {
pomoNotify('番茄钟 · ' + POMO_MODES[pomoMode].name + '结束', pomoMode === 'focus' ? '专注完成，休息一下吧 🍅' : '休息好了，来下一个番茄吧');
}
if (pomoMode === 'focus') {
const mins = pomoModeMin('focus');
const t = pomoToday(); t.count++; pomoSaveToday(t);
pomoSaveTotal(pomoTotal() + 1);
let comp = 0;
try {
comp = Math.max(1, Math.round(mins / 10));
if (window.addFishPts) window.addFishPts(comp, 0);
} catch (e) { comp = 0; }
const near = window.taIsNear && window.taIsNear();
let praise;
if (near && Math.random() < 0.7) praise = DEF_POMO_NEAR[Math.floor(Math.random() * DEF_POMO_NEAR.length)];
else { const pool = pomoPool(); praise = pool[Math.floor(Math.random() * pool.length)]; }
const brk = t.count % 4 === 0 ? 'long' : 'short';
const wasPmp = pmpActive();
if (wasPmp) {
try { pmpCAdd('ta', PMP_DONE[Math.floor(Math.random() * PMP_DONE.length)]); } catch (e) {}
pmpFlash('\u2705 完成 +1 🍅');
pmpDetach();
}
pomoIdleAt(brk);
pomoShowMsg(POMO_MODES[brk].name + ' ' + pomoModeMin(brk) + ' 分钟 · ' + praise + (comp ? '（补偿摸鱼 +' + comp + '）' : ''));
if (!wasPmp && pomoSendOn() && Math.random() * 100 < (window.dcfGet ? window.dcfGet('pomo') : 100) && window.chatAddIn) { try { window.chatAddIn('🍅 完成了 ' + mins + ' 分钟专注，去休息一会儿' + (comp ? '（奖励补偿摸鱼 +' + comp + '）' : '')); } catch (e) {} }
} else {
pomoIdleAt('focus');
pomoShowMsg('休息好了，来下一个番茄吧');
}
}
if (pomoApp) pomoApp.addEventListener('click', () => { if (editingNow()) return; openPage(pomoPage); pomoRender(); });
document.getElementById('pomo-back').addEventListener('click', () => backHome(pomoPage));
document.getElementById('pomo-start').addEventListener('click', () => {
if (editingNow()) return;
if (pomoRunning) {
pomoRemainMs = Math.max(0, pomoEndAt - Date.now());
pomoRunning = false; pomoStopTick(); pomoRender(); pmpSyncFromEngine();
return;
}
const totalMs = pomoModeMin(pomoMode) * 60000;
const remain = pomoRemainMs > 0 && pomoRemainMs < totalMs ? pomoRemainMs : totalMs;
pomoEndAt = Date.now() + remain;
pomoRunning = true; pomoStartTick(); pomoRender(); pmpSyncFromEngine();
});
document.getElementById('pomo-reset').addEventListener('click', () => { pomoIdleAt(pomoMode); });
pomoPage.querySelectorAll('.pomo-tab').forEach(t2 => t2.addEventListener('click', () => {
if (t2.dataset.pmode === pomoMode) return;
pomoIdleAt(t2.dataset.pmode);
}));
document.getElementById('pomo-set-dur').addEventListener('click', () => {
if (!window.openModal) return;
const c = pomoCfg();
window.openModal('设时长（分钟）', c.f + ',' + c.s + ',' + c.l, (v) => {
if (!v) return;
const p = String(v).split(/[,,\s]+/).map(x => parseInt(x, 10));
if (p.length < 3 || p.some(n => !(n >= 1 && n <= 180))) { toast('格式：25,5,15（各 1-180）'); return; }
pomoSetCfg({ f: p[0], s: p[1], l: p[2] });
pomoIdleAt(pomoMode);
toast('已设置');
}, { placeholder: '专注,小憩,长休 如 25,5,15' });
});
document.getElementById('pomo-add-msg').addEventListener('click', () => {
if (!window.openModal) return;
window.openModal('添加夸夸字卡', '', (v) => { if (v) { const a = pomoCustomMsgs(); a.push(v); pomoSaveMsgs(a); toast('已添加'); } });
});
const pomoSendBtn = document.getElementById('pomo-send');
if (pomoSendBtn) {
pomoSendBtn.textContent = '发到聊天：' + (pomoSendOn() ? '开' : '关');
pomoSendBtn.addEventListener('click', () => { const s = pomoStore(); const on = !pomoSendOn(); if (s) try { s.set('pomo-send-chat', on ? '1' : '0'); } catch (e) {} pomoSendBtn.textContent = '发到聊天：' + (on ? '开' : '关'); });
}
const pomoBellBtn = document.getElementById('pomo-bell');
if (pomoBellBtn) {
pomoBellBtn.textContent = '铃声：' + (pomoBellOn() ? '开' : '关');
pomoBellBtn.addEventListener('click', () => {
const s = pomoStore();
const on = !pomoBellOn();
if (s) try { s.set('pomo-bell', on ? '1' : '0'); } catch (e) {}
pomoBellBtn.textContent = '铃声：' + (on ? '开' : '关');
toast(on ? '结束铃声已开启' : '结束铃声已关闭');
});
}
const DEF_PIGGY_IN = ['叮～又攒下一点啦', '小猪替你收好了', '离目标更近了哦', '嗯嗯，我看着呢', '慢慢攒，不着急'];
const DEF_PIGGY_OUT = ['该花的花，别太省', '买什么了呀？', '咦，少了一点点', '没关系，再攒回来'];
const DEF_PIGGY_FULL = ['我们存够啦！！', '目标达成，真棒', '攒够了！想好怎么花了吗'];
const PIGGY_MS = [{ p: 25, t: '已经攒到四分之一啦' }, { p: 50, t: '过半啦，好厉害' }, { p: 75, t: '就差一点点了' }];
const PIGGY_CARE = ['花在哪了呀？', '买什么了？跟我说说嘛', '没乱花钱吧？', '钱去哪啦，说来听听'];
const PIGGY_TA_COINS = [0.52, 5.2, 5.21, 6.66, 8.88, 9.99, 13.14];
const PIGGY_TA_NOTES = ['偷偷塞了一点', '给你也存了一份', '嘿嘿，别问哪来的'];
const piggyPage = document.createElement('div');
piggyPage.className = 'page'; piggyPage.id = 'page-piggy'; piggyPage.hidden = true;
piggyPage.innerHTML =
'<div class="chat-head"><span class="ch-back" id="piggy-back"><svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></span><span class="ch-name">存钱罐</span><span class="ch-settings" id="piggy-coin-set" title="概率设置"><svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg></span></div>' +
'<div class="piggy-body">' +
'<div class="piggy-tabs"><button class="piggy-tab on" data-ptab="real">现实存钱</button><button class="piggy-tab" data-ptab="coin">心意币存钱</button></div>' +
'<div class="piggy-share glass" id="piggy-share" hidden><div class="piggy-reply-q" id="piggy-share-title">谁来监督这个心愿？（可多选）</div><div class="piggy-share-chips" id="piggy-share-chips"></div><div class="piggy-reply-row"><button class="piggy-reply-send" id="piggy-share-ok">保存心愿</button><button class="piggy-reply-skip" id="piggy-share-cancel">取消</button></div></div>' +
'<div class="piggy-real">' +
'<div class="piggy-hero glass"><div class="piggy-goal-name" id="piggy-goal-name">先设个小目标吧</div><div class="piggy-bal" id="piggy-bal"><i>¥</i>0.00</div><div class="piggy-bar"><div class="piggy-fill" id="piggy-fill"></div></div><div class="piggy-sub" id="piggy-sub">每一笔都算数</div></div>' +
'<div class="piggy-btns"><button class="piggy-out" id="piggy-out">取一笔</button><button class="piggy-in" id="piggy-in">存一笔</button></div>' +
'<div class="piggy-msg glass" id="piggy-msg">小猪替你保管着呢</div>' +
'<div class="piggy-reply glass" id="piggy-reply" hidden><div class="piggy-reply-q" id="piggy-reply-q"></div><div class="piggy-reply-row"><input class="piggy-reply-in" id="piggy-reply-in" type="text" maxlength="40" placeholder="回一句给TA（可不填）"><button class="piggy-reply-send" id="piggy-reply-send">发送</button><button class="piggy-reply-skip" id="piggy-reply-skip">不用啦</button></div></div>' +
'<div class="piggy-goals glass" id="piggy-goals"></div>' +
'<div class="piggy-hist glass" id="piggy-hist"></div>' +
'<div class="piggy-manage"><button class="piggy-set-goal" id="piggy-set-goal">＋ 新小心愿</button><button class="piggy-add-msg" id="piggy-add-msg">+ TA的碎碎念</button></div>' +
'</div>' +
'<div class="piggy-coin" hidden>' +
'<div class="coin-contact-bar glass"><span class="coin-contact-label" id="coin-contact-label">我和 TA 的存钱罐</span><button class="coin-contact-switch" id="coin-contact-switch">切换联系人</button></div>' +
'<div class="coin-hero glass">' +
'<div class="coin-bal-single" id="coin-bal-total"><i>¥</i>0.00</div>' +
'<div class="piggy-bar"><div class="piggy-fill" id="coin-fill"></div></div>' +
'<div class="piggy-sub" id="coin-sub">把心意币存起来，攒一个心愿</div>' +
'</div>' +
'<div class="piggy-btns"><button class="piggy-out" id="coin-out">取一笔</button><button class="piggy-in" id="coin-in">存一笔</button></div>' +
'<div class="piggy-msg glass" id="coin-msg">小金币替你保管着</div>' +
'<div class="piggy-goals glass" id="piggy-coin-goals"></div>' +
'<div class="piggy-hist glass" id="piggy-coin-hist"></div>' +
'<div class="piggy-manage"><button class="piggy-set-goal" id="coin-set-goal">＋ 攒币心愿</button></div>' +
'</div>' +
'</div>';
host.appendChild(piggyPage);
function piggyEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function piggyFmt(n) { try { return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); } catch (e) { return (Math.round(n * 100) / 100).toFixed(2); } }
function piggyAmt(v) {
const s = String(v == null ? '' : v).replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 65248)).trim().replace(/[^\d.]/g, '');
const n = Math.round(parseFloat(s) * 100) / 100;
return (n > 0 && n <= 9999999) ? n : 0;
}
function piggyStore() { try { return window.xyStore('xy-home-v2'); } catch (e) { return null; } }
function piggyLog() { const s = piggyStore(); try { const a = JSON.parse(s.get('piggy-log') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function piggySaveLog(a) { const s = piggyStore(); if (s) try { s.set('piggy-log', JSON.stringify(a)); } catch (e) {} }
function piggyBal(a) { let n = 0; (a || piggyLog()).forEach(x => { n += (x && x.type === 'out' ? -1 : 1) * ((x && x.amt) || 0); }); return Math.round(n * 100) / 100; }
function piggyGoals() {
const s = piggyStore(); let a = null;
try { a = JSON.parse(s.get('piggy-goals') || 'null'); } catch (e) {}
if (!Array.isArray(a)) {
try {
const gn = s.get('piggy-goal-name'); const ga = parseFloat(s.get('piggy-goal-amt')) || 0;
a = (gn && ga > 0) ? [{ n: gn, a: ga }] : [];
} catch (e) { a = []; }
try { s.set('piggy-goals', JSON.stringify(a)); } catch (e) {}
}
return a.filter(function (g) { return g && g.n && (+g.a) > 0; }).map(function (g) {
return {
n: String(g.n), a: Math.round((+g.a) * 100) / 100,
ms: Array.isArray(g.ms) ? g.ms.slice() : [], done: !!g.done,
by: Array.isArray(g.by) ? g.by.filter(function (x) { return x && typeof x === 'string'; }) : []
};
});
}
function piggySaveGoals(a) { const s = piggyStore(); if (s) try { s.set('piggy-goals', JSON.stringify(a)); } catch (e) {} }
function piggyCur() { const s = piggyStore(); try { return parseInt(s.get('piggy-goal-cur') || '0', 10) || 0; } catch (e) { return 0; } }
function piggySetCur(i) { const s = piggyStore(); if (s) try { s.set('piggy-goal-cur', '' + i); } catch (e) {} }
function piggyGoalVisible(g) {
if (!g.by || !g.by.length) return true;
const cid = window.__activeCid || 'default';
return g.by.indexOf('*') >= 0 || g.by.indexOf(cid) >= 0;
}
function piggyContactName(cid) {
let l = [];
try { l = window.getContacts ? window.getContacts() : []; } catch (e) {}
for (let k = 0; k < l.length; k++) if (l[k] && l[k].id === cid) return l[k].name || cid;
return cid;
}
function piggyActive() {
const all = piggyGoals();
const vis = [];
all.forEach(function (g, i) { if (piggyGoalVisible(g)) vis.push({ g: g, i: i }); });
if (!vis.length) return { g: null, i: -1, all: all, vis: vis };
const cur = piggyCur();
let hit = null;
for (let k = 0; k < vis.length; k++) if (vis[k].i === cur) { hit = vis[k]; break; }
if (!hit) hit = vis[0];
return { g: hit.g, i: hit.i, all: all, vis: vis };
}
function piggyUserCards() { const s = piggyStore(); try { const a = JSON.parse(s.get('piggy-cards') || '[]'); return Array.isArray(a) ? a.filter(x => x) : []; } catch (e) { return []; } }
function piggySaveUserCards(a) { const s = piggyStore(); if (s) try { s.set('piggy-cards', JSON.stringify(a)); } catch (e) {} }
function piggyPick(a) { return a[Math.floor(Math.random() * a.length)]; }
function piggyShowMsg(txt) { const el = document.getElementById('piggy-msg'); if (el) { el.classList.add('fade'); setTimeout(() => { el.textContent = '\u201c' + txt + '\u201d'; el.classList.remove('fade'); }, 200); } }
function piggyInPool() { const u = piggyUserCards(); const d = libPool('piggy', '存入碎碎念', DEF_PIGGY_IN); return u.length ? u.concat(d) : d.slice(); }
let piggyHistAll = false; // 记录展开状态（false=最近6条，true=全部+按月分组）
function piggyRowHtml(x) {
const d = new Date((x && x.t) || Date.now());
const ds = String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const out = x && x.type === 'out';
return '<div class="piggy-row"><span class="pr-amt ' + (out ? 'out' : 'in') + '">' + (out ? '\u2212' : '+') + '¥' + piggyFmt((x && x.amt) || 0) + '</span><span class="pr-note">' + piggyEsc((x && x.note) || (out ? '取出' : '存入')) + '</span><span class="pr-date">' + ds + '</span></div>';
}
function piggyRender() {
const log = piggyLog(); const bal = piggyBal(log);
const be = document.getElementById('piggy-bal'); if (be) be.innerHTML = '<i>¥</i>' + piggyFmt(bal < 0 ? 0 : bal);
const act = piggyActive(); const g = act.g;
const ne = document.getElementById('piggy-goal-name');
const fill = document.getElementById('piggy-fill');
const sub = document.getElementById('piggy-sub');
if (g) {
const pct = Math.min(100, Math.max(0, Math.round(bal / g.a * 100)));
if (ne) ne.textContent = (g.done ? '已达成 · ' : '小目标 · ') + g.n;
if (fill) fill.style.width = pct + '%';
if (sub) sub.textContent = g.done ? ('已存满 ' + piggyFmt(g.a) + '，换个小目标继续吧') : ('已存 ' + piggyFmt(Math.max(0, bal)) + ' / ' + piggyFmt(g.a) + '（' + pct + '%）');
} else {
if (ne) ne.textContent = '先设个小目标吧';
if (fill) fill.style.width = '0';
if (sub) sub.textContent = log.length ? ('已经攒了 ' + log.length + ' 笔啦') : '每一笔都算数';
}
const glEl = document.getElementById('piggy-goals');
if (glEl) {
let h = '<div class="piggy-hist-top"><span class="piggy-hist-title">心愿单</span><button class="piggy-more" id="piggy-goal-add">＋ 添加</button></div>';
if (!act.all.length) h += '<div class="piggy-empty">还没有小心愿，点右上角添加</div>';
else if (!act.vis.length) h += '<div class="piggy-empty">这个桌面没有可见的心愿</div>';
else act.vis.forEach(function (ent) {
const gg = ent.g;
const p = Math.min(100, Math.max(0, Math.round(bal / gg.a * 100)));
const byTxt = (!gg.by || !gg.by.length) ? '监督：所有桌面' : '监督：' + piggyEsc(gg.by.map(piggyContactName).join('、'));
h += '<div class="pg-row' + (ent.i === act.i ? ' cur' : '') + '" data-pick="' + ent.i + '">' +
'<span class="pg-name' + (gg.done ? ' done' : '') + '"><span class="pg-nm">' + piggyEsc(gg.n) + (gg.done ? ' ✓' : '') + '</span><span class="pg-by">' + byTxt + '</span></span>' +
'<span class="pg-amt">¥' + piggyFmt(gg.a) + '</span>' +
'<span class="pg-bar"><i style="width:' + p + '%"></i></span><span class="pg-pct">' + p + '%</span>' +
'<button class="pg-del" data-del="' + ent.i + '">✕</button></div>';
});
glEl.innerHTML = h;
}
const hist = document.getElementById('piggy-hist');
if (hist) {
let body;
if (!log.length) body = '<div class="piggy-empty">还没存过，投第一枚硬币吧</div>';
else if (!piggyHistAll) {
body = log.slice(-6).reverse().map(piggyRowHtml).join('');
} else {
const asc = log.slice().sort(function (a, b) { return (a && a.t || 0) - (b && b.t || 0); });
const parts = []; let curKey = ''; let sum = 0;
asc.forEach(function (x) {
const d = new Date((x && x.t) || Date.now());
const key = d.getFullYear() + '-' + d.getMonth();
if (key !== curKey) {
if (curKey !== '') parts.push('<div class="pr-sub">小结 · ' + (sum >= 0 ? '+' : '\u2212') + '¥' + piggyFmt(Math.abs(sum)) + '</div>');
curKey = key; sum = 0;
parts.push('<div class="pr-month">' + d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月</div>');
}
sum += ((x && x.type === 'out' ? -1 : 1) * ((x && x.amt) || 0));
parts.push(piggyRowHtml(x));
});
parts.push('<div class="pr-sub">小结 · ' + (sum >= 0 ? '+' : '\u2212') + '¥' + piggyFmt(Math.abs(sum)) + '</div>');
body = parts.join('');
}
hist.innerHTML = '<div class="piggy-hist-top"><span class="piggy-hist-title">存钱记录</span>' +
(log.length ? '<button class="piggy-more" id="piggy-more">' + (piggyHistAll ? '只看最近' : '全部记录') + '</button>' : '') +
'</div>' + body;
}
}
function piggyAdd(type, amt, note) {
const log = piggyLog(); log.push({ t: Date.now(), type: type, amt: amt, note: note || '' });
piggySaveLog(log); piggyRender();
const bal = piggyBal(log);
const act = piggyActive(); const g = act.g;
if (type !== 'out') {
if (g && !g.done) {
if (bal >= g.a) {
const gs = act.all;
[25, 50, 75].forEach(function (m) { if (gs[act.i].ms.indexOf(m) < 0) gs[act.i].ms.push(m); });
gs[act.i].done = true;
piggySaveGoals(gs);
vibrate([60, 40, 60]);
piggyShowMsg(piggyPick(DEF_PIGGY_FULL));
let nxt = -1;
for (let k2 = 0; k2 < act.vis.length; k2++) { if (act.vis[k2].i !== act.i && !act.vis[k2].g.done) { nxt = act.vis[k2].i; break; } }
if (nxt >= 0) piggySetCur(nxt);
piggyRender();
return;
}
for (let k = PIGGY_MS.length - 1; k >= 0; k--) {
const m = PIGGY_MS[k];
if (bal >= g.a * m.p / 100 && g.ms.indexOf(m.p) < 0) {
const gs = act.all; gs[act.i].ms.push(m.p); piggySaveGoals(gs);
vibrate([40, 30, 40]);
piggyShowMsg(m.t);
return;
}
}
}
{ const _in = piggyInPool(); if (_in.length) piggyShowMsg(piggyPick(_in)); } // #1515 空池不出声
} else {
const _out = libPool('piggy', '取款回应', DEF_PIGGY_OUT); if (_out.length) piggyShowMsg(piggyPick(_out)); // #1515 空池不出声
piggyAskCare();
}
}
function piggyAskCare() {
const box = document.getElementById('piggy-reply');
if (!box) return;
const q = document.getElementById('piggy-reply-q');
if (q) { var care = libPool('piggy', '取款关心', PIGGY_CARE); if (care.length) { var careTxt = 'TA：' + care[Math.floor(Math.random() * care.length)]; q.textContent = window.taFit ? window.taFit(careTxt) : careTxt; } } // #1515 空池不追问
const inp = document.getElementById('piggy-reply-in'); if (inp) inp.value = '';
box.hidden = false;
}
function piggyCloseCare() { const b = document.getElementById('piggy-reply'); if (b) b.hidden = true; }
function piggyMaybeTa() {
const s = piggyStore(); if (!s) return;
let last = 0; try { last = parseInt(s.get('piggy-last-visit') || '0', 10) || 0; } catch (e) {}
const gap = Date.now() - last;
try { s.set('piggy-last-visit', '' + Date.now()); } catch (e) {}
const prob = gap > 12 * 3600000 ? 0.45 : (gap > 3600000 ? 0.25 : 0.12);
if (Math.random() >= prob) return;
const amt = PIGGY_TA_COINS[Math.floor(Math.random() * PIGGY_TA_COINS.length)];
const notes = libPool('piggy', '塞硬币悄悄话', PIGGY_TA_NOTES);
const note = notes[Math.floor(Math.random() * notes.length)];
if (!note) return; // #1515 全关＝彩蛋静默
vibrate([20, 60, 20]);
setTimeout(() => { piggyShowMsg(window.taFit ? window.taFit(note + ' ¥' + piggyFmt(amt) + ' · 替TA存进去？') : (note + ' ¥' + piggyFmt(amt) + ' · 替TA存进去？')); }, 400);
}
if (piggyApp) piggyApp.addEventListener('click', () => {
if (editingNow()) return;
openPage(piggyPage); piggyMaybeTa(); piggyRender();
const coinBox = document.querySelector('.piggy-coin');
if (coinBox && !coinBox.hidden) { piggyCoinMaybeTa(); piggyCoinMaybeTaWithdraw(); }
});
document.getElementById('piggy-back').addEventListener('click', () => backHome(piggyPage));
const piggyCoinSetBtn = document.getElementById('piggy-coin-set');
if (piggyCoinSetBtn) piggyCoinSetBtn.addEventListener('click', function () {
if (editingNow() || !window.openModal) return;
const p = piggyCoinProbGet();
const ks = ['deposit', 'withdraw'];
const def = [Math.round(p.deposit * 100), Math.round(p.withdraw * 100)];
const titles = ['设置 · 存钱概率（TA 随机塞心意币）', '设置 · 取钱概率（TA 余额快没时取回）'];
const hints = ['0-100 %，默认 ' + def[0], '0-100 %，默认 ' + def[1]];
let phase = 0;
function clampU(x) { const n = parseInt(String(x == null ? '' : x).trim(), 10); return isNaN(n) ? def[phase] : Math.max(0, Math.min(100, n)); }
const ctl = window.openModal(titles[0], String(def[0]), function (v) {
if (phase < 1) {
const cur = clampU(v); const nv = { deposit: p.deposit, withdraw: p.withdraw, ask: p.ask };
nv[ks[phase]] = cur / 100; piggyCoinProbSave(nv); Object.assign(p, nv);
phase++;
ctl.stay(); ctl.title(titles[phase]); ctl.ph(hints[phase]); ctl.text(String(def[phase])); ctl.maxLen(3); ctl.okText('下一步'); toast('已保存 ' + cur + '%');
return;
}
const cur = clampU(v); const nv = { deposit: p.deposit, withdraw: p.withdraw, ask: p.ask };
nv[ks[phase]] = cur / 100; piggyCoinProbSave(nv);
toast('已保存 ' + cur + '%');
}, { maxlength: 3, inputmode: 'decimal', placeholder: hints[0], staticText: '「TA 申请心意币」的概率与每日上限已移到聊天页红包的「设置」里，可按每个联系人单独设置。' + (function () { let g = 100; try { g = window.dcfGet ? window.dcfGet('piggy') : 100; } catch (e) {} return g < 100 ? ' ⚠ 已被「其他互动功能字卡 → 存钱罐」总闸压到 ' + g + '%，低于 100% 时 TA 塞币会被按比例拦截。' : ''; })() });
ctl.okText('下一步');
});
document.getElementById('piggy-in').addEventListener('click', () => {
if (editingNow() || !window.openModal) return;
let amt = 0, phase = 1;
const ctl = window.openModal('存入金额（元）', '', (v) => {
if (phase === 1) {
amt = piggyAmt(v);
if (!amt) { if (String(v || '').trim()) toast('金额没看懂，再试试'); return; }
phase = 2;
ctl.stay();
ctl.title(window.taFit ? window.taFit('跟TA说一句（可不填）') : '跟TA说一句（可不填）');
ctl.maxLen(40); ctl.ph('留言可不填，直接点【存入】'); ctl.text('');
ctl.okText('存入');
return;
}
piggyAdd('in', amt, String(v || '').trim());
}, { maxlength: 10, inputmode: 'decimal', placeholder: '存多少' });
});
document.getElementById('piggy-out').addEventListener('click', () => {
if (editingNow() || !window.openModal) return;
const bal = piggyBal();
if (bal <= 0) { toast('罐子还是空的哦'); return; }
let amt = 0, phase = 1;
const ctl = window.openModal('取出金额（元）· 可用 ' + piggyFmt(bal), '', (v) => {
if (phase === 1) {
amt = piggyAmt(v);
if (!amt) { if (String(v || '').trim()) toast('金额没看懂，再试试'); return; }
if (amt > piggyBal()) { toast('罐子里没有这么多'); return; }
phase = 2;
ctl.stay();
ctl.title('用在哪啦（可不填）');
ctl.maxLen(40); ctl.ph('用途可不填，直接点【取出】'); ctl.text('');
ctl.okText('取出');
return;
}
piggyAdd('out', amt, String(v || '').trim());
}, { maxlength: 10, inputmode: 'decimal', placeholder: '取多少' });
});
document.getElementById('piggy-set-goal').addEventListener('click', () => {
if (editingNow() || !window.openModal) return;
let gName = '', phase = 1;
const ctl = window.openModal('小心愿（如：一起去看海）', '', (v) => {
if (phase === 1) {
gName = String(v || '').trim();
if (!gName) { toast('先写个心愿吧'); return; }
phase = 2;
ctl.stay();
ctl.title('目标金额（元）');
ctl.maxLen(9); ctl.ph('想攒多少'); ctl.text('');
ctl.okText('下一步 · 选监督人');
return;
}
const amt = piggyAmt(v);
if (!amt) { toast('金额没看懂，再试试'); return; }
piggyOpenShare(gName, amt);
}, { maxlength: 16, placeholder: '心愿名' });
});
let piggyDraft = null;
function piggyOpenShare(n, a, kind) {
piggyDraft = { n: n, a: a, kind: kind || 'real' };
const chips = document.getElementById('piggy-share-chips');
const box = document.getElementById('piggy-share');
if (!chips || !box) { piggyCommitShare([]); return; }
let list = [];
try { list = (window.getContacts ? window.getContacts() : []).map(function (c) { return { id: c.id, name: c.name }; }); } catch (e) {}
if (!list.some(function (c) { return c.id === 'default'; })) list.unshift({ id: 'default', name: '默认' });
const me = window.__activeCid || 'default';
let h = '<span class="pg-chip" data-cid="*">全部桌面</span>';
list.forEach(function (c) {
h += '<span class="pg-chip' + (c.id === me ? ' on' : '') + '" data-cid="' + piggyEsc(c.id) + '">' + piggyEsc(c.name || c.id) + '</span>';
});
chips.innerHTML = h;
box.hidden = false;
}
function piggyCommitShare(sel) {
if (!piggyDraft) return;
if (sel.indexOf('*') >= 0) sel = [];
const isCoin = piggyDraft.kind === 'coin';
if (isCoin) {
const gs = piggyCoinGoals();
gs.push({ n: piggyDraft.n, a: piggyDraft.a, ms: [], done: false, by: sel });
piggySaveCoinGoals(gs); piggySetCoinCur(gs.length - 1);
} else {
const gs = piggyGoals();
gs.push({ n: piggyDraft.n, a: piggyDraft.a, ms: [], done: false, by: sel });
piggySaveGoals(gs); piggySetCur(gs.length - 1);
}
piggyDraft = null;
piggyRender();
if (isCoin) piggyCoinRender();
toast('已添加');
}
document.getElementById('piggy-share').addEventListener('click', (e) => {
const t = e.target;
if (!t) return;
if (t.classList && t.classList.contains('pg-chip')) {
if (t.getAttribute('data-cid') === '*') {
document.querySelectorAll('#piggy-share-chips .pg-chip').forEach(c => c.classList.toggle('on', c === t));
} else {
t.classList.toggle('on');
if (t.classList.contains('on')) {
const star = document.querySelector('#piggy-share-chips .pg-chip[data-cid="*"]');
if (star) star.classList.remove('on');
}
}
return;
}
if (t.id === 'piggy-share-ok') {
const box = document.getElementById('piggy-share');
if (!piggyDraft) { if (box) box.hidden = true; return; }
const sel = [];
document.querySelectorAll('#piggy-share-chips .pg-chip.on').forEach(c => sel.push(c.getAttribute('data-cid')));
if (!sel.length) { toast('至少选一个监督人'); return; }
if (box) box.hidden = true;
piggyCommitShare(sel);
return;
}
if (t.id === 'piggy-share-cancel') { piggyDraft = null; const b = document.getElementById('piggy-share'); if (b) b.hidden = true; }
});
document.getElementById('piggy-add-msg').addEventListener('click', () => {
if (editingNow() || !window.openModal) return;
window.openModal(window.taFit ? window.taFit('添加TA的碎碎念（存钱时说）') : '添加TA的碎碎念（存钱时说）', '', (v) => {
const t = String(v || '').trim(); if (!t) return;
const a = piggyUserCards(); a.push(t); piggySaveUserCards(a); toast('已添加');
}, { maxlength: 30 });
});
document.getElementById('piggy-goals').addEventListener('click', (e) => {
const t = e.target;
if (!t) return;
if (t.id === 'piggy-goal-add') { piggyOpenAddGoal(); return; }
if (t.classList && t.classList.contains('pg-del')) {
const idx = parseInt(t.getAttribute('data-del'), 10);
const gs = piggyGoals();
if (!(idx >= 0 && idx < gs.length)) return;
if (!window.openModal) return;
window.openModal('删除心愿「' + gs[idx].n + '」？', '', () => {
const gs2 = piggyGoals(); gs2.splice(idx, 1);
let cur = piggyCur(); if (cur >= gs2.length) cur = 0;
piggySaveGoals(gs2); piggySetCur(cur);
piggyRender(); toast('已删除');
}, { noInput: true });
return;
}
const row = t.closest ? t.closest('[data-pick]') : null;
if (row) {
if (editingNow()) return;
piggySetCur(parseInt(row.getAttribute('data-pick'), 10));
piggyRender();
}
});
function piggyOpenAddGoal() {
if (editingNow() || !window.openModal) return;
document.getElementById('piggy-set-goal').click();
}
document.getElementById('piggy-hist').addEventListener('click', (e) => {
if (e.target && e.target.id === 'piggy-more') { piggyHistAll = !piggyHistAll; piggyRender(); }
});
document.getElementById('piggy-reply-send').addEventListener('click', () => {
if (editingNow()) return;
const inp = document.getElementById('piggy-reply-in');
const t = inp ? String(inp.value || '').trim() : '';
if (t && window.chatSendMsg) { try { window.chatSendMsg(t); } catch (e) {} toast('已回复'); }
piggyCloseCare();
});
document.getElementById('piggy-reply-skip').addEventListener('click', piggyCloseCare);
document.getElementById('piggy-reply-in').addEventListener('keydown', (e) => {
if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); document.getElementById('piggy-reply-send').click(); }
});
let piggyCoinViewCid = null; // null=跟随当前桌面联系人；否则=存钱罐内查看的联系人
function piggyCoinViewCidActive() { return piggyCoinViewCid || (window.__activeCid || 'default'); }
function piggyCoinStore() { try { return window.storeFor(piggyCoinViewCidActive()); } catch (e) { return null; } }
function piggyCoinViewName() {
const cid = piggyCoinViewCidActive();
if (cid === 'default') { try { const l = window.getContacts ? window.getContacts() : []; const d = l.find(function (c) { return c.id === 'default'; }); return (d && d.name) || '默认'; } catch (e) { return '默认'; } }
return piggyContactName(cid);
}
function piggyCoinIsCurrent() { return piggyCoinViewCidActive() === (window.__activeCid || 'default'); }
function piggyCoinMigrate() {
const g = window.xyStore ? window.xyStore('xy-home-v2') : null; if (!g) return;
try { if (g.get('piggy-coin2-migrated')) return; } catch (e) { return; }
try {
const ds = window.storeFor('default');
const oldLog = JSON.parse(g.get('piggy-coin-log') || '[]');
if (Array.isArray(oldLog) && oldLog.length) {
const newLog = oldLog.filter(function (x) { return x && typeof x.amt === 'number'; }).map(function (x) {
return { t: x.t || Date.now(), type: x.type === 'out' ? 'out' : 'in', amt: x.amt, note: x.note || (x.side === 'ta' ? 'TA 存入' : '存入') };
});
ds.set('piggy-coin2-log', JSON.stringify(newLog));
}
const oldGoals = JSON.parse(g.get('piggy-coin-goals') || 'null');
if (Array.isArray(oldGoals) && oldGoals.length) ds.set('piggy-coin2-goals', JSON.stringify(oldGoals));
const oldCur = g.get('piggy-coin-goal-cur'); if (oldCur) ds.set('piggy-coin2-goal-cur', oldCur);
} catch (e) {}
try { g.set('piggy-coin2-migrated', '1'); } catch (e) {}
}
const COIN_TA_COINS = [5.2, 5.21, 6.66, 8.88, 9.99, 13.14, 52, 52.1];
const COIN_TA_NOTES = ['偷偷塞了一把心意币', '你的心意币变多了', '帮你多存了一点', '嘿嘿，攒着别乱花'];
const COIN_IN_MSG = ['心意币存进来啦', '又攒下一点，真棒', '小金币替你看管着', '离攒币心愿更近了', '安心，都替你收好'];
const COIN_FULL_MSG = ['攒够心意币啦！！', '目标达成，想好怎么花了吗'];
const COIN_OUT_MSG = ['取回心意币啦', '金币不多，省着点哦'];
function piggyCoinLog() { const s = piggyCoinStore(); if (!s) return []; try { const a = JSON.parse(s.get('piggy-coin2-log') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function piggySaveCoinLog(a) { const s = piggyCoinStore(); if (s) try { s.set('piggy-coin2-log', JSON.stringify(a)); } catch (e) {} }
function piggyCoinBal(a) { let n = 0; (a || piggyCoinLog()).forEach(function (x) { n += ((x && x.type) === 'out' ? -1 : 1) * ((x && x.amt) || 0); }); return Math.round(n * 100) / 100; }
function piggyCoinGoals() {
const s = piggyCoinStore(); let a = null;
try { a = JSON.parse(s.get('piggy-coin2-goals') || 'null'); } catch (e) {}
if (!Array.isArray(a)) { try { s.set('piggy-coin2-goals', '[]'); } catch (e) {} a = []; }
return a.filter(function (g) { return g && g.n && (+g.a) > 0; }).map(function (g) {
return { n: String(g.n), a: Math.round((+g.a) * 100) / 100, ms: Array.isArray(g.ms) ? g.ms.slice() : [], done: !!g.done, by: Array.isArray(g.by) ? g.by.filter(function (x) { return x && typeof x === 'string'; }) : [] };
});
}
function piggySaveCoinGoals(a) { const s = piggyCoinStore(); if (s) try { s.set('piggy-coin2-goals', JSON.stringify(a)); } catch (e) {} }
function piggyCoinCur() { const s = piggyCoinStore(); try { return parseInt(s.get('piggy-coin2-goal-cur') || '0', 10) || 0; } catch (e) { return 0; } }
function piggySetCoinCur(i) { const s = piggyCoinStore(); if (s) try { s.set('piggy-coin2-goal-cur', '' + i); } catch (e) {} }
function piggyCoinActive() {
const all = piggyCoinGoals(); const vis = [];
all.forEach(function (g, i) { vis.push({ g: g, i: i }); });
if (!vis.length) return { g: null, i: -1, all: all, vis: vis };
const cur = piggyCoinCur(); let hit = null;
for (let k = 0; k < vis.length; k++) if (vis[k].i === cur) { hit = vis[k]; break; }
if (!hit) hit = vis[0];
return { g: hit.g, i: hit.i, all: all, vis: vis };
}
function piggyCoinGoalState() {
const act = piggyCoinActive(); const bal = piggyCoinBal();
const pct = act.g ? Math.min(100, Math.max(0, Math.round(bal / act.g.a * 100))) : 0;
return { act: act, bal: bal, pct: pct };
}
function piggyCoinShowMsg(txt) { const el = document.getElementById('coin-msg'); if (el) { el.classList.add('fade'); setTimeout(function () { el.textContent = '\u201c' + txt + '\u201d'; el.classList.remove('fade'); }, 200); } }
function piggyCoinRowHtml(x) {
const d = new Date((x && x.t) || Date.now());
const ds = String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') +
' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0');
const out = x && x.type === 'out';
return '<div class="piggy-row"><span class="pr-amt ' + (out ? 'out' : 'in') + '">' + (out ? '\u2212' : '+') + '¥' + piggyFmt((x && x.amt) || 0) + '</span><span class="pr-note">' + piggyEsc((x && x.note) || (out ? '取出' : '存入')) + '</span><span class="pr-date">' + ds + '</span></div>';
}
let piggyCoinHistAll = false;
function piggyCoinRender() {
const total = piggyCoinBal();
const lbl = document.getElementById('coin-contact-label'); if (lbl) lbl.textContent = '我和 ' + piggyCoinViewName() + ' 的存钱罐';
const totEl = document.getElementById('coin-bal-total'); if (totEl) totEl.innerHTML = '<i>¥</i>' + piggyFmt(total < 0 ? 0 : total);
const st = piggyCoinGoalState(); const g = st.act.g;
const sub = document.getElementById('coin-sub'); const fill = document.getElementById('coin-fill');
if (g) {
if (fill) fill.style.width = st.pct + '%';
if (sub) sub.textContent = g.done ? ('已攒满 ' + piggyFmt(g.a) + ' 心意币') : ('已存 ' + piggyFmt(Math.max(0, total)) + ' / ' + piggyFmt(g.a) + '（' + st.pct + '%）');
} else {
if (fill) fill.style.width = '0';
if (sub) sub.textContent = '把心意币存起来，攒一个心愿';
}
const glEl = document.getElementById('piggy-coin-goals');
if (glEl) {
let h = '<div class="piggy-hist-top"><span class="piggy-hist-title">攒币心愿</span><button class="piggy-more" id="coin-goal-add">＋ 添加</button></div>';
if (!st.act.all.length) h += '<div class="piggy-empty">还没有攒币心愿，点右上角添加</div>';
else st.act.vis.forEach(function (ent) {
const gg = ent.g; const p = Math.min(100, Math.max(0, Math.round(total / gg.a * 100)));
h += '<div class="pg-row' + (ent.i === st.act.i ? ' cur' : '') + '" data-coinpick="' + ent.i + '">' +
'<span class="pg-name' + (gg.done ? ' done' : '') + '"><span class="pg-nm">' + piggyEsc(gg.n) + (gg.done ? ' ✓' : '') + '</span></span>' +
'<span class="pg-amt">¥' + piggyFmt(gg.a) + '</span>' +
'<span class="pg-bar"><i style="width:' + p + '%"></i></span><span class="pg-pct">' + p + '%</span>' +
'<button class="pg-del" data-coindel="' + ent.i + '">✕</button></div>';
});
glEl.innerHTML = h;
}
const log = piggyCoinLog(); const hist = document.getElementById('piggy-coin-hist');
if (hist) {
let body;
if (!log.length) body = '<div class="piggy-empty">还没存过心意币，投第一枚进来吧</div>';
else if (!piggyCoinHistAll) body = log.slice(-6).reverse().map(piggyCoinRowHtml).join('');
else {
const asc = log.slice().sort(function (a, b) { return (a && a.t || 0) - (b && b.t || 0); });
const parts = []; let curKey = ''; let sum = 0;
asc.forEach(function (x) {
const d = new Date((x && x.t) || Date.now()); const key = d.getFullYear() + '-' + d.getMonth();
if (key !== curKey) {
if (curKey !== '') parts.push('<div class="pr-sub">小结 · ' + (sum >= 0 ? '+' : '\u2212') + '¥' + piggyFmt(Math.abs(sum)) + '</div>');
curKey = key; sum = 0;
parts.push('<div class="pr-month">' + d.getFullYear() + ' 年 ' + (d.getMonth() + 1) + ' 月</div>');
}
sum += ((x && x.type === 'out' ? -1 : 1) * ((x && x.amt) || 0)); parts.push(piggyCoinRowHtml(x));
});
parts.push('<div class="pr-sub">小结 · ' + (sum >= 0 ? '+' : '\u2212') + '¥' + piggyFmt(Math.abs(sum)) + '</div>'); body = parts.join('');
}
hist.innerHTML = '<div class="piggy-hist-top"><span class="piggy-hist-title">心意币记录</span>' +
(log.length ? '<button class="piggy-more" id="coin-more">' + (piggyCoinHistAll ? '只看最近' : '全部记录') + '</button>' : '') +
'</div>' + body;
}
}
function piggyCoinWalletCan(amt) {
if (!window.giftWalletGet) return true;
try { const w = window.giftWalletGet(); return w.myBalance >= Math.round(amt * 100); } catch (e) { return true; }
}
function piggyCoinAdd(amt, note) {
const fen = Math.round(amt * 100);
try { if (window.giftWalletChange) window.giftWalletChange(-fen, 0); } catch (e) {}
const log = piggyCoinLog(); log.push({ t: Date.now(), type: 'in', amt: amt, note: note || '' });
piggySaveCoinLog(log); piggyCoinRender();
if (piggyCoinIsCurrent()) { try { if (window.chatAddSystem) window.chatAddSystem('我往存钱罐存了 ¥' + piggyFmt(amt), { nightAllow: true, rateAllow: true }); } catch (e) {} }
const st = piggyCoinGoalState(); const bal = piggyCoinBal(log);
if (st.act.g && !st.act.g.done) {
if (bal >= st.act.g.a) {
const gs = st.act.all; [25, 50, 75].forEach(function (m) { if (gs[st.act.i].ms.indexOf(m) < 0) gs[st.act.i].ms.push(m); }); gs[st.act.i].done = true;
piggySaveCoinGoals(gs); vibrate([60, 40, 60]); piggyCoinShowMsg(piggyPick(COIN_FULL_MSG));
let nxt = -1; for (let k = 0; k < st.act.vis.length; k++) { if (st.act.vis[k].i !== st.act.i && !st.act.vis[k].g.done) { nxt = st.act.vis[k].i; break; } }
if (nxt >= 0) piggySetCoinCur(nxt);
piggyCoinRender(); return;
}
for (let k = 0; k < PIGGY_MS.length; k++) { const m = PIGGY_MS[k]; if (bal >= st.act.g.a * m.p / 100 && st.act.g.ms.indexOf(m.p) < 0) { const gs = st.act.all; gs[st.act.i].ms.push(m.p); piggySaveCoinGoals(gs); vibrate([40, 30, 40]); piggyCoinShowMsg(m.t); return; } }
}
piggyCoinShowMsg(piggyPick(COIN_IN_MSG));
}
function piggyCoinOutput(amt, note) {
const fen = Math.round(amt * 100);
try { if (window.giftWalletChange) window.giftWalletChange(fen, 0); } catch (e) {}
const log = piggyCoinLog(); log.push({ t: Date.now(), type: 'out', amt: amt, note: note || '' });
piggySaveCoinLog(log); piggyCoinRender();
if (piggyCoinIsCurrent()) { try { if (window.chatAddSystem) window.chatAddSystem('我从存钱罐取了 ¥' + piggyFmt(amt), { nightAllow: true, rateAllow: true }); } catch (e) {} }
piggyCoinShowMsg(piggyPick(COIN_OUT_MSG));
}
function piggyCoinProbGet() {
const s = piggyStore(); let p = null;
if (s) { try { p = JSON.parse(s.get('piggy-coin-prob') || 'null'); } catch (e) {} }
return {
deposit: (p && typeof p.deposit === 'number') ? p.deposit : 0.12,
withdraw: (p && typeof p.withdraw === 'number') ? p.withdraw : 0.25,
ask: (p && typeof p.ask === 'number') ? p.ask : 0.04
};
}
function piggyCoinProbSave(p) { const s = piggyStore(); if (s) try { s.set('piggy-coin-prob', JSON.stringify(p || {})); } catch (e) {} }
function piggyCoinMaybeTa() {
if (!piggyCoinIsCurrent()) return;
try { if (window.dcfGet && !(Math.random() * 100 < window.dcfGet('piggy'))) return; } catch (e) {}
const s = piggyCoinStore(); if (!s) return;
let last = 0; try { last = parseInt(s.get('piggy-coin2-last-visit') || '0', 10) || 0; } catch (e) {}
const gap = Date.now() - last;
const base = piggyCoinProbGet().deposit;
const prob = gap > 12 * 3600000 ? Math.min(0.95, base + 0.33) : (gap > 3600000 ? Math.min(0.9, base + 0.13) : base);
if (Math.random() >= prob) return;
try { s.set('piggy-coin2-last-visit', '' + Date.now()); } catch (e) {}
const amt = COIN_TA_COINS[Math.floor(Math.random() * COIN_TA_COINS.length)];
const note = COIN_TA_NOTES[Math.floor(Math.random() * COIN_TA_NOTES.length)];
const log = piggyCoinLog(); log.push({ t: Date.now(), type: 'in', amt: amt, note: 'TA 塞进来的' });
piggySaveCoinLog(log); piggyCoinRender();
vibrate([20, 40, 20]);
try {
const who = (window.chatPartnerName ? window.chatPartnerName() : '') || 'TA';
if (window.chatAddSystem) window.chatAddSystem(who + ' 往存钱罐存了 ¥' + piggyFmt(amt), { nightAllow: true, rateAllow: true });
} catch (e) {}
setTimeout(function () { piggyCoinShowMsg((window.taFit ? window.taFit(note) : note) + ' ¥' + piggyFmt(amt)); }, 300);
}
function piggyCoinMaybeTaWithdraw() {
if (!piggyCoinIsCurrent()) return;
const s = piggyCoinStore(); if (!s) return;
if (!window.giftWalletGet) return;
const bal = piggyCoinBal();
if (bal <= 0) return;
let w = null; try { w = window.giftWalletGet(); } catch (e) {}
if (!w || typeof w.systemBalance !== 'number') return;
const LOW_FEN = 1000; // ¥10 视为「快没」
if (w.systemBalance >= LOW_FEN) return;
const prob = piggyCoinProbGet().withdraw;
if (Math.random() >= prob) return;
const fen = Math.round(bal * 100);
try { if (window.giftWalletChange) window.giftWalletChange(0, fen); } catch (e) {}
const log = piggyCoinLog(); log.push({ t: Date.now(), type: 'out', amt: bal, note: '心意币快花完了，TA 取回' });
piggySaveCoinLog(log); piggyCoinRender();
vibrate([20, 40, 20]);
setTimeout(function () { piggyCoinShowMsg('心意币快没了，TA 取回 ¥' + piggyFmt(bal)); }, 300);
}
const piggyTabs = document.querySelector('.piggy-tabs');
if (piggyTabs) piggyTabs.addEventListener('click', function (e) {
const b = e.target && e.target.closest ? e.target.closest('[data-ptab]') : null;
if (!b || editingNow()) return;
const on = b.getAttribute('data-ptab');
document.querySelectorAll('.piggy-tabs .piggy-tab').forEach(function (x) { x.classList.toggle('on', x === b); });
const real = document.querySelector('.piggy-real'); const coin = document.querySelector('.piggy-coin');
if (real) real.hidden = (on !== 'real');
if (coin) coin.hidden = (on !== 'coin');
if (on === 'coin') { piggyCoinMigrate(); piggyCoinViewCid = null; piggyCoinRender(); piggyCoinMaybeTa(); piggyCoinMaybeTaWithdraw(); } else piggyRender();
});
document.getElementById('coin-in').addEventListener('click', function () {
if (editingNow() || !window.openModal) return;
window.openModal('存入心意币（元）', '', function (v) {
const amt = piggyAmt(v);
if (!amt) { if (String(v || '').trim()) toast('金额没看懂，再试试'); return; }
if (!piggyCoinWalletCan(amt)) { toast('我的心意币不够哦'); return; }
piggyCoinAdd(amt, '从我的心意币转入');
}, { maxlength: 10, placeholder: '存多少' });
});
document.getElementById('coin-out').addEventListener('click', function () {
if (editingNow() || !window.openModal) return;
const bal = piggyCoinBal();
if (bal <= 0) { toast('罐子里还没有心意币'); return; }
window.openModal('取回心意币（元）· 可用 ' + piggyFmt(bal), '', function (v) {
const amt = piggyAmt(v);
if (!amt) { if (String(v || '').trim()) toast('金额没看懂，再试试'); return; }
if (amt > bal) { toast('罐里没有这么多'); return; }
piggyCoinOutput(amt, '退回我的心意币');
}, { maxlength: 10, placeholder: '取回多少' });
});
document.getElementById('coin-contact-switch').addEventListener('click', function () {
if (editingNow()) return;
let list = []; try { list = window.getContacts ? window.getContacts() : []; } catch (e) {}
if (!list.length) list = [{ id: 'default', name: '默认' }];
let m = document.getElementById('coin-contact-picker');
if (!m) { m = document.createElement('div'); m.id = 'coin-contact-picker'; m.style.cssText = 'position:fixed;inset:0;z-index:89;align-items:center;justify-content:center;background:rgba(0,0,0,.4)'; document.body.appendChild(m); m.addEventListener('click', function (e) { if (e.target === m) m.style.display = 'none'; }); }
m.style.display = 'flex'; m.hidden = false;
const cur = piggyCoinViewCidActive();
const box = document.createElement('div');
box.style.cssText = 'width:min(92vw,380px);max-height:72vh;display:flex;flex-direction:column;background:var(--card-bg,#fff);color:var(--ink,#111);border-radius:16px;padding:18px;box-shadow:0 8px 30px rgba(0,0,0,.2)';
let h = '<div style="font-size:16px;font-weight:600;margin-bottom:12px">切换联系人（查看存钱罐）</div><div class="ccp-list" style="display:flex;flex-direction:column;gap:8px;overflow-y:auto;flex:1;min-height:0">';
list.forEach(function (c) {
const on = c.id === cur;
h += '<div class="ccp-row" data-cid="' + piggyEsc(c.id) + '" style="display:flex;align-items:center;gap:10px;padding:11px;border:1px solid ' + (on ? '#c98a2b' : 'var(--card-border,#eee)') + ';border-radius:10px;cursor:pointer"><span style="width:8px;height:8px;border-radius:50%;background:' + (on ? '#c98a2b' : '#ccc') + '"></span><span style="flex:1;font-size:14px;font-weight:500">' + piggyEsc(c.name || c.id) + '</span>' + (on ? '<span style="font-size:11px;color:#c98a2b">当前</span>' : '') + '</div>';
});
h += '</div><button class="ccp-close" style="width:100%;margin-top:12px;padding:10px;border:1px solid var(--card-border,#eee);border-radius:10px;background:var(--btn-cancel-bg,#fafafa);color:var(--btn-cancel-ink,#555)">关闭</button>';
box.innerHTML = h;
m.innerHTML = ''; m.appendChild(box);
box.querySelector('.ccp-close').addEventListener('click', function () { m.style.display = 'none'; });
box.querySelectorAll('.ccp-row').forEach(function (row) {
row.addEventListener('click', function () {
const cid = row.getAttribute('data-cid');
piggyCoinViewCid = (cid === (window.__activeCid || 'default')) ? null : cid;
m.style.display = 'none'; piggyCoinRender();
});
});
});
document.getElementById('coin-set-goal').addEventListener('click', function () {
if (editingNow() || !window.openModal) return;
let gName = '', phase = 1;
const ctl = window.openModal('攒币心愿（如：一起去旅行）', '', function (v) {
if (phase === 1) {
gName = String(v || '').trim();
if (!gName) { toast('先写个心愿吧'); return; }
phase = 2; ctl.stay(); ctl.title('目标心意币（元）'); ctl.maxLen(9); ctl.ph('想攒多少'); ctl.text(''); ctl.okText('下一步 · 选监督人');
return;
}
const amt = piggyAmt(v);
if (!amt) { toast('金额没看懂，再试试'); return; }
piggyOpenShare(gName, amt, 'coin');
}, { maxlength: 16, placeholder: '心愿名' });
});
document.getElementById('piggy-coin-goals').addEventListener('click', function (e) {
const t = e.target; if (!t) return;
if (t.id === 'coin-goal-add') { document.getElementById('coin-set-goal').click(); return; }
if (t.classList && t.classList.contains('pg-del')) {
const idx = parseInt(t.getAttribute('data-coindel'), 10);
const gs = piggyCoinGoals(); if (!(idx >= 0 && idx < gs.length)) return;
if (!window.openModal) return;
window.openModal('删除心愿「' + gs[idx].n + '」？', '', function () {
const gs2 = piggyCoinGoals(); gs2.splice(idx, 1); let cur = piggyCoinCur(); if (cur >= gs2.length) cur = 0;
piggySaveCoinGoals(gs2); piggySetCoinCur(cur); piggyCoinRender(); toast('已删除');
}, { noInput: true });
return;
}
const row = t.closest ? t.closest('[data-coinpick]') : null;
if (row) { if (editingNow()) return; piggySetCoinCur(parseInt(row.getAttribute('data-coinpick'), 10)); piggyCoinRender(); }
});
document.getElementById('piggy-coin-hist').addEventListener('click', function (e) { if (e.target && e.target.id === 'coin-more') { piggyCoinHistAll = !piggyCoinHistAll; piggyCoinRender(); } });
const PMP_GREET = ['好，我陪着你', '去吧，我在这等你', '专注吧，我不吵你', '嗯，一起加油'];
const PMP_ENC = ['在呢', '继续哦', '摸摸头', '嗯嗯，陪你', '快了快了', '我在看你专注'];
const PMP_DONE = ['🍅 完成一个！为你骄傲', '🍅 太棒了，去休息一下吧', '🍅 收工！今天也超认真'];
const PMP_REPLIES = ['嗯嗯，我在', '专心哦，我看着你呢', '加油，很快就完成了', '嗯，陪你', '别分心呀，专注完再聊', '好，一起加油', '我在呢，安心专注'];
const PMP_TIRED = ['累就先歇口气，深呼吸一下', '辛苦啦，摸摸头，再坚持一小会儿', '累了就慢一点，我不催你'];
let pmpRec = null;
try { pmpRec = JSON.parse((pomoStore() && pomoStore().get('pomo-companion')) || 'null'); } catch (e) { pmpRec = null; }
if (!pmpRec || typeof pmpRec !== 'object') pmpRec = null;
const chatPageEl = document.getElementById('page-chat');
const pmpBar = document.createElement('div');
pmpBar.className = 'pmp-bar'; pmpBar.id = 'pmp-bar'; pmpBar.hidden = true;
pmpBar.innerHTML =
'<span class="pmp-bar-time" id="pmp-bar-time">25:00</span>' +
'<span class="pmp-bar-label" id="pmp-bar-label">专注中</span>' +
'<button class="pmp-bar-toggle" id="pmp-bar-toggle">暂停</button>' +
'<button class="pmp-bar-more" id="pmp-bar-more">⋯</button>' +
'<div class="pmp-progress"><div class="pmp-progress-fill" id="pmp-fill"></div></div>';
const pmpMenu = document.createElement('div');
pmpMenu.className = 'pmp-menu'; pmpMenu.id = 'pmp-menu'; pmpMenu.hidden = true;
pmpMenu.innerHTML =
'<button data-pmp="page" type="button">回番茄钟页</button>' +
'<button data-pmp="settings" type="button">陪伴设置</button>' +
'<button data-pmp="quit" type="button">提前结束</button>';
if (chatPageEl) {
const anchor = document.getElementById('chat-body');
if (anchor) { chatPageEl.insertBefore(pmpMenu, anchor); chatPageEl.insertBefore(pmpBar, pmpMenu); }
else chatPageEl.appendChild(pmpBar);
}
const pmpCPage = document.createElement('div');
pmpCPage.className = 'page'; pmpCPage.id = 'page-pmp-chat'; pmpCPage.hidden = true;
pmpCPage.innerHTML =
'<div class="chat-head"><span class="ch-back" id="pmpc-back"><svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></span><span class="ch-name">陪伴专注</span></div>' +
'<div class="pmp-cd" id="pmp-cd">' +
'<div class="pmp-cd-time" id="pmp-cd-time">25:00</div>' +
'<div class="pmp-cd-label" id="pmp-cd-label">专注中 · TA 陪着你</div>' +
'<div class="pmp-cd-ctrls"><button class="pmp-bar-toggle" id="pmp-cd-toggle">暂停</button><button class="pmp-bar-more" id="pmp-cd-more">⋯</button></div>' +
'<div class="pmp-cd-progress"><div class="pmp-progress-fill" id="pmp-cd-fill"></div></div>' +
'</div>' +
'<div class="pmp-menu" id="pmp-c-menu" hidden><button data-pmpc="page" type="button">回番茄钟页</button><button data-pmpc="settings" type="button">陪伴设置</button><button data-pmpc="quit" type="button">提前结束</button></div>' +
'<div class="pmp-c-chat">' +
'<div class="pmp-c-chat-title">悄悄话 · 陪着聊（辅助功能）</div>' +
'<div class="pmp-c-list" id="pmp-c-list"></div>' +
'<div class="pmp-c-inputbar"><input class="pmp-c-in" id="pmp-c-in" type="text" maxlength="120" placeholder="想说点什么…（TA 安静陪着）"><button class="pmp-c-send" id="pmp-c-send">发送</button></div>' +
'</div>';
host.appendChild(pmpCPage);
function pmpLog() { try { const a = JSON.parse((pomoStore() && pomoStore().get('pomo-companion-log')) || '[]'); if (Array.isArray(a)) return a; } catch (e) {} return []; }
function pmpLogSave(a) { const s = pomoStore(); if (!s) return; try { s.set('pomo-companion-log', JSON.stringify(a.slice(-300))); } catch (e) {} }
function pmpEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function pmpCRender() {
const box = document.getElementById('pmp-c-list'); if (!box) return;
const a = pmpLog();
if (!a.length) {
box.innerHTML = '<div class="pmp-c-empty">这里是陪伴模式的专属小窗<br>专注时的鼓励和悄悄话都在这里<br>不会进普通聊天记录</div>';
return;
}
let h = '';
for (let i = 0; i < a.length; i++) {
const t = (a[i].w !== 'me' && window.taFit) ? window.taFit(a[i].t) : a[i].t;
h += '<div class="pmp-c-row' + (a[i].w === 'me' ? ' me' : '') + '"><div class="pmp-c-bub">' + pmpEsc(t) + '</div></div>';
}
box.innerHTML = h;
box.scrollTop = box.scrollHeight;
}
function pmpCAdd(who, text) {
const a = pmpLog(); a.push({ w: who === 'me' ? 'me' : 'ta', t: String(text || ''), ts: Date.now() }); pmpLogSave(a);
if (!pmpCPage.hidden) pmpCRender();
}
let pmpReplyTimer = null;
function pmpUseChatCards() { const s = pomoStore(); try { return s.get('pomo-cmp-usecards') !== '0'; } catch (e) { return true; } }
function pmpSetUseChatCards(on) { const s = pomoStore(); if (s) try { s.set('pomo-cmp-usecards', on ? '1' : '0'); } catch (e) {} }
function pmpOpenSettings() {
if (!window.openModal) return;
const on = pmpUseChatCards();
window.openModal('陪伴设置', '', (v) => {
if (v !== '0' && v !== '1') return;
pmpSetUseChatCards(v === '1');
toast(v === '1' ? '已开启：TA 会用【聊天】字卡回复你' : '已关闭：TA 不再用【聊天】字卡回复');
}, {
noInput: true, lock: true, pill: on ? '1' : '0',
pills: [{ label: '用【聊天】字卡回复（开）', value: '1' }, { label: '不用（关）', value: '0' }],
staticText: '开启后，陪伴中的 TA 会优先用你在【聊天】里设置的字卡回复你；关闭则只用陪伴自带的常回话。'
});
}
function pmpChatCardText() {
try {
if (!window.getPool) return '';
const t = window.getPool().text || [];
const arr = t.filter(s => typeof s === 'string' && s.trim() && s.indexOf('data:') !== 0 && !/^https?:\/\//i.test(s) && !(window.mochiMediaIsToken && window.mochiMediaIsToken(s))); // FIX 2026-09-13 #394 令牌卡不进悬浮伴侣话术；FIX 2026-09-15 #533 URL 媒体卡同款排除
return (arr.length && Math.random() < 0.7) ? arr[Math.floor(Math.random() * arr.length)] : '';
} catch (e) { return ''; }
}
function pmpCReply(userText) {
clearTimeout(pmpReplyTimer);
const t = String(userText || '');
let pool = PMP_REPLIES;
if (/累|难|烦|倦|困/.test(t)) pool = PMP_TIRED;
else if (/完成|好了|结束|收工/i.test(t)) pool = PMP_DONE;
let txt = pool[Math.floor(Math.random() * pool.length)];
if (pmpUseChatCards()) { const card = pmpChatCardText(); if (card) txt = card; }
pmpReplyTimer = setTimeout(() => { try { vibrate([30]); } catch (e) {} pmpCAdd('ta', txt); }, 700 + Math.random() * 800);
}
function pmpCSend() {
const inp = document.getElementById('pmp-c-in');
const t = inp ? String(inp.value || '').trim() : '';
if (!t) return;
if (inp) inp.value = '';
pmpCAdd('me', t);
pmpCReply(t);
}
document.getElementById('pmpc-back').addEventListener('click', () => backHome(pmpCPage));
document.getElementById('pmp-c-send').addEventListener('click', pmpCSend);
document.getElementById('pmp-c-in').addEventListener('keydown', (e) => {
if (e.key === 'Enter' && !e.isComposing && e.keyCode !== 229) { e.preventDefault(); pmpCSend(); }
});
function pmpActive() { return !!pmpRec; }
function pmpSave() { const s = pomoStore(); if (!s) return; try { if (pmpRec) s.set('pomo-companion', JSON.stringify(pmpRec)); else s.remove('pomo-companion'); } catch (e) {} }
function pmpDetach() {
clearTimeout(pmpEncTimer);
clearTimeout(pmpReplyTimer);
pmpRec = null; pmpSave();
pmpMenu.hidden = true;
const cm = document.getElementById('pmp-c-menu'); if (cm) cm.hidden = true;
pmpSyncBar();
}
function pmpSyncFromEngine() {
if (!pmpActive()) return;
pmpRec.paused = pomoRunning ? 0 : 1;
if (pomoRunning) { pmpRec.endAt = pomoEndAt; pmpRec.remainMs = 0; }
else pmpRec.remainMs = pomoRemainMs;
pmpSave();
if (pomoRunning) pmpScheduleEnc();
pmpRefreshBar();
}
function pmpRefreshBar() {
if (!pmpActive()) return;
const remainMs = Math.max(0, pomoRunning ? pomoEndAt - Date.now() : (pmpRec.remainMs || pmpRec.totalMs));
const sec = Math.ceil(remainMs / 1000);
const tmTxt = String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
const lbTxt = pomoRunning ? '专注中 · TA 陪着你' : '已暂停';
const tgTxt = pomoRunning ? '暂停' : '继续';
[['pmp-bar-time', 'pmp-bar-label', 'pmp-bar-toggle', 'pmp-fill'], ['pmp-cd-time', 'pmp-cd-label', 'pmp-cd-toggle', 'pmp-cd-fill']].forEach((ids) => {
const tm = document.getElementById(ids[0]);
if (tm) tm.textContent = tmTxt;
const lb = document.getElementById(ids[1]);
if (lb) lb.textContent = lbTxt;
const tg = document.getElementById(ids[2]);
if (tg) tg.textContent = tgTxt;
const fl = document.getElementById(ids[3]);
if (fl && pmpRec.totalMs) fl.style.width = Math.min(100, Math.max(0, (1 - remainMs / pmpRec.totalMs) * 100)) + '%';
});
}
let pmpFlashing = false;
let pmpFlashTimer = null;
function pmpFlash(txt) {
pmpFlashing = true;
[['pmp-bar-time', 'pmp-bar-toggle', 'pmp-bar-more', 'pmp-fill', 'pmp-bar-label'], ['pmp-cd-time', 'pmp-cd-toggle', 'pmp-cd-more', 'pmp-cd-fill', 'pmp-cd-label']].forEach((ids) => {
const tm = document.getElementById(ids[0]); if (tm) tm.textContent = '00:00';
const tg = document.getElementById(ids[1]); if (tg) tg.style.display = 'none';
const mo = document.getElementById(ids[2]); if (mo) mo.style.display = 'none';
const fl = document.getElementById(ids[3]); if (fl) fl.style.width = '100%';
const lb = document.getElementById(ids[4]); if (lb) lb.textContent = txt;
});
if (chatPageEl) pmpBar.hidden = !!chatPageEl.hidden;
clearTimeout(pmpFlashTimer);
pmpFlashTimer = setTimeout(() => {
pmpFlashing = false;
['pmp-bar-toggle', 'pmp-bar-more', 'pmp-cd-toggle', 'pmp-cd-more'].forEach((id) => { const el = document.getElementById(id); if (el) el.style.display = ''; });
if (!pmpActive()) {
const cd = document.getElementById('pmp-cd'); if (cd) cd.hidden = true;
const cm2 = document.getElementById('pmp-c-menu'); if (cm2) cm2.hidden = true;
}
pmpSyncBar();
if (!pmpCPage.hidden && pmpActive()) pmpRefreshBar();
}, 2600);
}
function pmpSyncBar() {
if (!chatPageEl) return;
const show = (pmpActive() || pmpFlashing) && !chatPageEl.hidden;
pmpBar.hidden = !show;
if (show) { if (pmpActive()) pmpRefreshBar(); }
else pmpMenu.hidden = true;
}
let pmpEncTimer = null;
function pmpScheduleEnc() {
clearTimeout(pmpEncTimer);
if (!pmpActive() || pmpRec.paused || (pmpRec.enc || 0) >= 2) return;
const now = Date.now();
if (!pmpRec.nextEncAt || pmpRec.nextEncAt < now - 30000) {
pmpRec.nextEncAt = now + (5 + Math.random() * 3) * 60000;
pmpSave();
}
pmpEncTimer = setTimeout(pmpMaybeEnc, Math.max(1000, Math.min(60000, pmpRec.nextEncAt - now)));
}
function pmpMaybeEnc() {
if (!pmpActive() || pmpRec.paused) return;
const now = Date.now();
if (pomoRunning && now >= pmpRec.nextEncAt && (pmpRec.enc || 0) < 2) {
pmpRec.enc = (pmpRec.enc || 0) + 1;
pmpRec.nextEncAt = now + (5 + Math.random() * 3) * 60000;
pmpSave();
try { pmpCAdd('ta', PMP_ENC[Math.floor(Math.random() * PMP_ENC.length)]); } catch (e) {}
}
pmpScheduleEnc();
}
function pmpRefreshGoBtn() {
const gb = document.getElementById('pomo-companion');
if (gb) gb.textContent = pmpActive() ? (pmpRec.paused ? '陪伴已暂停 · 返回陪伴' : '陪伴中 · 返回陪伴') : '🍅 陪伴模式';
}
function pmpToggleRun() {
if (!pmpActive()) return;
if (pomoRunning) {
pomoRemainMs = Math.max(0, pomoEndAt - Date.now());
pomoRunning = false; pomoStopTick();
} else {
pomoEndAt = Date.now() + (pmpRec.remainMs || pmpRec.totalMs);
pomoRunning = true; pomoStartTick();
}
pmpSyncFromEngine(); pomoRender();
}
function pmpQuitAsk() {
if (!window.openModal) return;
window.openModal('提前结束这个番茄？', '', (v) => {
if (v !== '1') return;
if (pomoRunning) { pomoRunning = false; pomoStopTick(); }
pomoRemainMs = 0; pomoMode = 'focus';
const inWin = !pmpCPage.hidden;
try { pmpCAdd('ta', '没事，休息一下也可以'); } catch (e) {}
pmpDetach(); pomoRender();
if (inWin) { openPage(pomoPage); pomoRender(); }
}, { noInput: true, lock: true, pill: '1', pills: [{ label: '结束', value: '1' }, { label: '再撑一会儿', value: '0' }], staticText: '提前结束的话，这个 🍅 就不计入今天啦' });
}
const pmpGoBtn = document.getElementById('pomo-companion');
if (pmpGoBtn) pmpGoBtn.addEventListener('click', () => {
if (editingNow()) return;
if (pmpActive()) { openPage(pmpCPage); pmpCRender(); return; }
if (pomoMode !== 'focus') { pomoRunning = false; pomoRemainMs = 0; pomoStopTick(); pomoMode = 'focus'; }
if (!pomoRunning) {
pomoRemainMs = 0;
pomoEndAt = Date.now() + pomoModeMin('focus') * 60000;
pomoRunning = true; pomoStartTick();
}
pmpRec = { mode: 'focus', totalMs: pomoModeMin('focus') * 60000, endAt: pomoEndAt, startedAt: Date.now(), paused: 0, remainMs: 0, enc: 0, nextEncAt: 0 };
pmpSave();
try { if (window.addCareRecord) window.addCareRecord('pomo', ''); } catch (e) {}
const cdEl = document.getElementById('pmp-cd'); if (cdEl) cdEl.hidden = false;
try { pmpCAdd('ta', PMP_GREET[Math.floor(Math.random() * PMP_GREET.length)]); } catch (e) {}
pmpScheduleEnc();
pmpSyncBar(); pomoRender();
openPage(pmpCPage); pmpCRender();
});
const pmpToggleBtn = document.getElementById('pmp-bar-toggle');
if (pmpToggleBtn) pmpToggleBtn.addEventListener('click', pmpToggleRun);
const pmpMoreBtn = document.getElementById('pmp-bar-more');
if (pmpMoreBtn) pmpMoreBtn.addEventListener('click', () => { pmpMenu.hidden = !pmpMenu.hidden; });
pmpMenu.querySelectorAll('button[data-pmp]').forEach(b => b.addEventListener('click', () => {
pmpMenu.hidden = true;
if (b.dataset.pmp === 'page') { openPage(pomoPage); pomoRender(); return; }
if (b.dataset.pmp === 'settings') { pmpOpenSettings(); return; }
if (b.dataset.pmp !== 'quit') return;
pmpQuitAsk();
}));
const pmpCdToggle = document.getElementById('pmp-cd-toggle');
if (pmpCdToggle) pmpCdToggle.addEventListener('click', pmpToggleRun);
const pmpCdMore = document.getElementById('pmp-cd-more');
if (pmpCdMore) pmpCdMore.addEventListener('click', () => { const m = document.getElementById('pmp-c-menu'); if (m) m.hidden = !m.hidden; });
document.querySelectorAll('#pmp-c-menu button[data-pmpc]').forEach(b => b.addEventListener('click', () => {
const m = document.getElementById('pmp-c-menu'); if (m) m.hidden = true;
if (b.dataset.pmpc === 'page') { openPage(pomoPage); pomoRender(); return; }
if (b.dataset.pmpc === 'settings') { pmpOpenSettings(); return; }
if (b.dataset.pmpc !== 'quit') return;
pmpQuitAsk();
}));
if (chatPageEl) new MutationObserver(pmpSyncBar).observe(chatPageEl, { attributes: true, attributeFilter: ['hidden'] });
(function pmpRestore() {
if (!pmpRec) return;
if (pmpRec.mode !== 'focus' || !pmpRec.totalMs) { pmpDetach(); return; }
const now = Date.now();
pomoMode = 'focus';
if (pmpRec.paused) {
pomoRunning = false; pomoStopTick(); pomoRemainMs = pmpRec.remainMs || pmpRec.totalMs;
pmpScheduleEnc();
} else if (pmpRec.endAt > now) {
pomoRemainMs = 0; pomoEndAt = pmpRec.endAt; pomoRunning = true; pomoStartTick();
pmpScheduleEnc();
} else {
const t = pomoToday(); t.count++; pomoSaveToday(t);
pomoSaveTotal(pomoTotal() + 1);
try { const c2 = Math.max(1, Math.round(pomoModeMin('focus') / 10)); if (window.addFishPts) window.addFishPts(c2, 0); } catch (e) {}
try { pmpCAdd('ta', '🍅 你刚才完成了一个专注，回来看到啦，很棒'); } catch (e) {}
pmpDetach();
}
pmpSyncBar();
})();
pmpRefreshGoBtn();
window.__cardSearchFns = window.__cardSearchFns || [];
window.__cardSearchFns.push({ name: '番茄钟陪伴', fn: function (kw) {
const out = [];
try {
[PMP_GREET, PMP_ENC, PMP_DONE, PMP_REPLIES, PMP_TIRED].forEach(arr => (arr || []).forEach(c => { if (String(c).toLowerCase().indexOf(kw) >= 0) out.push({ t: String(c), cat: '陪伴模式·' + (arr === PMP_GREET ? '开场' : arr === PMP_ENC ? '鼓励' : arr === PMP_DONE ? '完成' : arr === PMP_REPLIES ? '回应' : '累了') }); }));
} catch (e) {}
return out;
} });
document.addEventListener('contact-switched', () => {
tpStopFlow();
if (!pmpCPage.hidden) backHome(pmpCPage);
if (!tpPage.hidden) tpPick();
if (!ssPage.hidden) ssRenderCount();
if (!waterPage.hidden) waterRender();
if (!pomoPage.hidden) pomoRender();
if (!piggyPage.hidden) piggyRender();
});
})();
(function () {
let lastTa = null;
let settledTa = null; // 上次抓包结算基线（fish-total-ta）；只随抓包推进，浮字未点不结算
const FISH_NOTE_FALLBACK = ['ta在那边也偷了个懒'];
const CATCH_REPLIES = [
'呀…被你看到了',
'才、才没有偷懒…好吧，被抓到了',
'被你抓包了……脸有点烫',
'哼，下次偷偷的，不让你发现',
'抓到就抓到……要抱一下才肯继续摸',
'……罚我陪你十分钟行不行'
];
function fishPool(name, fallback) {
let arr = (window.getFishPool ? window.getFishPool(name, fallback) : fallback).slice();
if (window.isDefaultCardOff) arr = arr.filter(c => !window.isDefaultCardOff('fish', c));
return arr.length ? arr : (window.gateCardFallback ? window.gateCardFallback('fish', fallback) : fallback.slice());
}
window.__p2FishPoolProbe = fishPool; // #1515 只读探针（行为尺用，不参与业务）
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function dcfPFish(def) { try { if (window.dcfGet) return window.dcfGet('fish'); } catch (e) {} return def; }
const GAME_PANEL_IDS = ['chat-snake-panel', 'chat-pong-panel', 'chat-brick-panel', 'chat-rps-panel', 'chat-c4-panel',
'chat-gomoku-panel', 'chat-linkup-panel', 'chat-match3-panel', 'chat-memory-panel', 'chat-ms-panel',
'chat-fish-panel', 'chat-auction-panel', 'chat-gift-panel', 'chat-arcade-panel', 'page-arcade', 'chat-rp-panel'];
function gamePanelOpen() {
try {
for (let i = 0; i < GAME_PANEL_IDS.length; i++) {
const el = document.getElementById(GAME_PANEL_IDS[i]);
if (el && !el.hidden && el.getClientRects().length > 0) return true;
}
} catch (e) {}
return false;
}
function chk() {
if (document.hidden) return;
if (gamePanelOpen()) return;
try {
const gv = window.replyCfg ? window.replyCfg()['fish-grab-en'] : undefined;
if (gv !== undefined && gv !== 1) return;
} catch (e) {}
const s = window.activeStore && window.activeStore(); if (!s) return;
let cur = 0; try { cur = parseInt(s.get('fish-total-ta') || '0', 10) || 0; } catch (e) {}
if (lastTa === null) { lastTa = cur; settledTa = cur; return; }
const delta = cur - lastTa;
if (delta > 0 && Math.random() * 100 < dcfPFish(35) && window.taChimeAllow && window.taChimeAllow('fish-ta-note', { cooldown: 45 * 60 * 1000, dailyMax: 12 })) {
const note = pick(fishPool('摸鱼浮字', FISH_NOTE_FALLBACK));
if (!note) { lastTa = cur; return; } // #1515 全关＝不浮字不吃冷却（lastTa 照常推进）
window.taChimeUse('fish-ta-note');
if (window.taChimeShow) {
window.taChimeShow(note, {
dur: 6000,
onClick: function () {
try {
const base = settledTa === null ? cur - Math.max(0, delta) : settledTa;
const bonus = Math.max(1, cur - base);
settledTa = cur + bonus;
if (window.addFishPts) window.addFishPts(bonus, bonus);
let rec = null;
try { rec = JSON.parse(s.get('fish-catch-day') || 'null'); } catch (e) {}
const dk = (function () { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); })();
if (!rec || rec.date !== dk) rec = { date: dk, n: 0 };
rec.n++; s.set('fish-catch-day', JSON.stringify(rec));
if (window.addFishCatchRecord) {
try { window.addFishCatchRecord('me', '抓包成功！双方摸鱼值 +' + bonus); } catch (e) {}
}
if (window.toast) window.toast(window.taFit ? window.taFit('抓包成功！双方摸鱼值 +' + bonus) : ('抓包成功！双方摸鱼值 +' + bonus));
const r = pick(fishPool('抓包回应', CATCH_REPLIES));
if (r && window.chatAddIn) { // #1515 全关＝不接话（抓包结算照常）
setTimeout(() => { try { window.chatAddIn(window.taFit ? window.taFit(r) : r, { mood: [{ tag: '摸鱼抓包', label: '' }] }); } catch (e) {} }, 900);
}
} catch (e) {}
}
});
}
}
lastTa = cur;
}
setInterval(chk, 60 * 1000);
setTimeout(chk, 5000);
document.addEventListener('contact-switched', () => { lastTa = null; settledTa = null; });
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("p2-features.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("p2-features.js"); try { console.error("[JS] p2-features.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[p2-features.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/gift-shop.js ===== */
(function () { try {
(function () {
if (window.__giftShopInit) return;
window.__giftShopInit = true;
function store() { return window.activeStore(); }
function partnerName() { return (typeof window.chatPartnerName === 'function') ? window.chatPartnerName() : 'TA'; }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function randInt(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
function pick(arr) { return arr.length ? arr[Math.floor(Math.random() * arr.length)] : ''; }
function todayKey() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function editingNow() { try { return Array.prototype.some.call(document.querySelectorAll('.app-grid'), function (g) { return g.classList.contains('editing'); }); } catch (e) { return false; } }
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg; t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer); t._timer = setTimeout(function () { t.className = 'cc-toast'; }, 2000);
}
function closeTc() { const m = document.getElementById('tc-mask'); if (m) m.hidden = true; }
function chatOnScreen() {
try { const p = document.getElementById('page-chat'); return !!(p && !p.hidden); } catch (e) { return false; }
}
function fmtTime(tm) { const d = new Date(tm); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + ' ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
function fenToYuan(fen) { const y = fen / 100; if (y >= 100000) return (y / 10000).toFixed(1) + '万'; if (y >= 1000) return y.toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return y.toFixed(2); }
const WALLET_KEY = 'gift-wallet';
const WALLET_MIGRATE_KEY = 'wallet-global-migrated';
const WALLET_DEFAULT_FEN = 52000;
function wstore() { return window.xyStore ? window.xyStore('xy-home-v2') : null; }
function normalizeWallet(w) {
if (!w || typeof w.myBalance !== 'number' || typeof w.systemBalance !== 'number') return null;
if (w.myBalance === 99999999 && w.systemBalance === 99999999) return { myBalance: WALLET_DEFAULT_FEN, systemBalance: WALLET_DEFAULT_FEN };
return { myBalance: w.myBalance, systemBalance: w.systemBalance };
}
function parseRaw(str) { try { return JSON.parse(str || ''); } catch (e) { return null; } }
function migrateGlobalWallet(s) {
try {
if (s.get(WALLET_MIGRATE_KEY)) return;
let chosen = normalizeWallet(parseRaw(s.get(WALLET_KEY)));
if (!chosen) {
let giftDefault = null, giftAny = null, rpDefault = null, rpAny = null;
try {
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (!k || k.indexOf('xy-home-v2:') !== 0) continue;
let m = k.match(/^xy-home-v2:(.+):gift-wallet$/);
if (m) {
const c = normalizeWallet(parseRaw(localStorage.getItem(k)));
if (!c) continue;
if (m[1] === 'default') { if (!giftDefault) giftDefault = c; } else if (!giftAny) giftAny = c;
continue;
}
m = k.match(/^xy-home-v2:(.+):rp-wallet$/);
if (m) {
const c = normalizeWallet(parseRaw(localStorage.getItem(k)));
if (!c) continue;
if (m[1] === 'default') { if (!rpDefault) rpDefault = c; } else if (!rpAny) rpAny = c;
}
}
} catch (e) {}
chosen = giftDefault || giftAny || rpDefault || rpAny || null;
}
if (chosen) s.set(WALLET_KEY, JSON.stringify(chosen));
try {
const rm = [];
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (k && /^xy-home-v2:.+:gift-wallet$/.test(k)) rm.push(k);
}
rm.forEach(function (k) {
try { localStorage.removeItem(k); } catch (e) {}
try { if (window.idbDelete) window.idbDelete(k); } catch (e) {}
});
} catch (e) {}
s.set(WALLET_MIGRATE_KEY, '1');
} catch (e) {}
}
function walletGet() {
const s = wstore();
if (!s) return { myBalance: WALLET_DEFAULT_FEN, systemBalance: WALLET_DEFAULT_FEN };
migrateGlobalWallet(s);
const raw = parseRaw(s.get(WALLET_KEY));
const n = normalizeWallet(raw);
if (!n) {
const seed = { myBalance: WALLET_DEFAULT_FEN, systemBalance: WALLET_DEFAULT_FEN };
s.set(WALLET_KEY, JSON.stringify(seed));
return seed;
}
if (raw.myBalance !== n.myBalance || raw.systemBalance !== n.systemBalance) s.set(WALLET_KEY, JSON.stringify(n));
return n;
}
function walletSet(w) { const s = wstore(); if (s) s.set(WALLET_KEY, JSON.stringify(w)); }
window.giftWalletGet = walletGet;
window.giftWalletSet = walletSet;
function walletText() { const w = walletGet(); return '心意币 ¥' + fenToYuan(w.myBalance) + ' · ' + partnerName() + ' ¥' + fenToYuan(w.systemBalance) + ' · 向 Mochi 申请心意币'; }
function renderGiftBalances() {
['gift-balance', 'market-balance'].forEach(function (id) {
const el = document.getElementById(id);
if (el) el.textContent = walletText();
});
}
window.giftWalletChange = function (dMy, dTa, src) {
if (src) {
if (dMy < 0) dMy = 0;
if (dTa < 0) dTa = 0;
}
const w = walletGet();
if (dMy) w.myBalance += dMy;
if (dTa) w.systemBalance += dTa;
walletSet(w); renderGiftBalances();
if (src) coinLedgerAdd('earn', dMy || 0, dTa || 0, src);
return { myBalance: w.myBalance, systemBalance: w.systemBalance };
};
function coinLedgerLoad(kind) {
try {
const s = window.activeStore ? window.activeStore() : null;
if (!s) return [];
const arr = JSON.parse(s.get(kind === 'ask' ? 'records-coin-ask' : 'records-coin-earn') || '[]');
return Array.isArray(arr) ? arr : [];
} catch (e) { return []; }
}
function coinLedgerAdd(kind, myFen, taFen, src) {
try {
const s = window.activeStore ? window.activeStore() : null;
if (!s) return;
if (!myFen && !taFen) return;
const key = kind === 'ask' ? 'records-coin-ask' : 'records-coin-earn';
const list = coinLedgerLoad(kind);
list.unshift({ ts: Date.now(), myFen: myFen || 0, taFen: taFen || 0, src: src || '' });
s.set(key, JSON.stringify(list.slice(0, 100)));
try {
const hp = document.getElementById('page-home');
if (hp && !hp.hidden && window.__renderHomeCoin) window.__renderHomeCoin();
} catch (e) {}
} catch (e) {}
}
window.giftCoinLedgerAdd = coinLedgerAdd;
window.giftCoinLedgerLoad = coinLedgerLoad;
function giftEditWallet() {
if (!window.openModal) return;
var pn = partnerName();
var LBL = { my: '我的心意币', ta: pn + '的心意币' };
var side = 'my';
var doneAny = false;
function fmtYuan(n) { return (Math.round(n * 100) / 100).toFixed(2); }
function hintTxt() {
var w = walletGet();
return '当前：心意币 ¥' + fenToYuan(w.myBalance) + ' · ' + pn + ' ¥' + fenToYuan(w.systemBalance) +
(doneAny ? '\n已到账，可继续为' + LBL[side] + '申请；留空点【完成】结束' : '\n选择收款方，输入申请金额点【申请】，Mochi 打款后自动入账；留空点【完成】结束');
}
var ctl = null;
ctl = window.openModal('向 Mochi 申请心意币', '', function (arg) {
var picked = (arg === 'my' || arg === 'ta');
var el = document.getElementById('modal-input');
var raw = String(picked ? ((el && el.value) || '') : (arg == null ? '' : arg)).trim();
var target = picked ? arg : side;
if (raw === '') return; // 留空确定 = 结束本次申请
var n = parseFloat(raw);
if (isNaN(n) || n <= 0) { toast('申请金额需大于 0'); return; }
var fen = Math.round(n * 100);
var w = walletGet();
if (target === 'my') w.myBalance += fen;
else w.systemBalance += fen;
walletSet(w); renderGiftBalances();
coinLedgerAdd('ask', target === 'my' ? fen : 0, target === 'ta' ? fen : 0, '市集申请');
toast('Mochi 已打款，' + LBL[target] + ' +¥' + fmtYuan(fen / 100));
doneAny = true;
side = target === 'my' ? 'ta' : 'my';
if (ctl) {
ctl.stay();
var pbs = document.querySelectorAll('#modal-pills .pill');
var flip = pbs[side === 'my' ? 0 : 1];
if (flip) flip.click();
ctl.text('');
ctl.hint(hintTxt());
ctl.okText('完成');
}
}, {
staticText: hintTxt(),
pills: [{ value: 'my', label: '我的心意币' }, { value: 'ta', label: pn + ' 的心意币' }],
pill: 'my',
placeholder: '输入申请金额（元），留空结束',
inputmode: 'decimal'
});
if (ctl) ctl.okText('申请');
}
const CATS = ['花束', '甜品', '饮品', '美食', '饰品', '星空', '两个世界', '出行', '娱乐', '关怀', '情侣用品', '日常用品', '书籍', '药品医护', '节日节令', '美妆个护'];
const CAT_ICON = { '花束': '🌸', '甜品': '🍰', '饮品': '🧋', '美食': '🍜', '饰品': '💍', '星空': '⭐', '两个世界': '🌗', '出行': '✈️', '娱乐': '🎟️', '关怀': '🤗', '情侣用品': '💑', '日常用品': '🧴', '书籍': '📚', '药品医护': '💊', '节日节令': '🧧', '美妆个护': '💄' };
const CAT_COLOR = { '花束': '#fce4ec', '甜品': '#fff3e0', '饮品': '#ffe0b2', '美食': '#fff9c4', '饰品': '#f3e5f5', '星空': '#e8eaf6', '两个世界': '#e0f7fa', '出行': '#e1f5fe', '娱乐': '#e1bee7', '关怀': '#e0f2f1', '情侣用品': '#fce4ec', '日常用品': '#f1f8e9', '书籍': '#f3efe6', '药品医护': '#ffebee', '节日节令': '#fff8e1', '美妆个护': '#fce4ec' };
window.GIFT_CAT_COLOR = CAT_COLOR;
const DEF_GIFTS = [
{ id: 'g_rose', name: '玫瑰', emoji: '🌹', price: 52.00, cat: '花束', wish: '送你一束玫瑰，像见你那天的风' },
{ id: 'g_sun', name: '向日葵', emoji: '🌻', price: 18.00, cat: '花束', wish: '向日葵朝着光，我朝着你' },
{ id: 'g_stars', name: '满天星', emoji: '💐', price: 36.00, cat: '花束', wish: '碎碎念念，也是岁岁年年' },
{ id: 'g_tulip', name: '郁金香', emoji: '🌷', price: 28.00, cat: '花束', wish: '郁金香不开口，但我想说' },
{ id: 'g_peach', name: '桃花', emoji: '🌸', price: 9.90, cat: '花束', wish: '路过桃花，顺手带给你' },
{ id: 'g_cake', name: '小蛋糕', emoji: '🎂', price: 38.00, cat: '甜品', wish: '今天的甜分你一半' },
{ id: 'g_choc', name: '巧克力', emoji: '🍫', price: 15.00, cat: '甜品', wish: '苦的也给你，甜的也给你' },
{ id: 'g_tea', name: '奶茶', emoji: '🧋', price: 12.00, cat: '饮品', wish: '半糖去冰，像你对我的脾气' },
{ id: 'g_candy', name: '糖果', emoji: '🍬', price: 5.20, cat: '甜品', wish: '含着糖想你，甜很久' },
{ id: 'g_berry', name: '草莓', emoji: '🍓', price: 8.80, cat: '甜品', wish: '草莓味的，和你一样' },
{ id: 'g_ring', name: '戒指', emoji: '💍', price: 520.00, cat: '饰品', wish: '圈住你，不放了' },
{ id: 'g_neck', name: '项链', emoji: '💎', price: 1314.00, cat: '饰品', wish: '贴在心口的位置' },
{ id: 'g_brace', name: '手链', emoji: '🧷', price: 88.00, cat: '饰品', wish: '系住一点点运气给你' },
{ id: 'g_bow', name: '发夹', emoji: '🎀', price: 6.60, cat: '饰品', wish: '别住你跑掉的碎发' },
{ id: 'g_star1', name: '一颗星', emoji: '⭐', price: 1.00, cat: '星空', wish: '给你一颗星，我那边多捡了一颗' },
{ id: 'g_moon', name: '月亮', emoji: '🌙', price: 131.40, cat: '星空', wish: '把月亮装好送你，今晚不用自己照路' },
{ id: 'g_cloud', name: '云朵', emoji: '☁️', price: 3.30, cat: '星空', wish: '抓了一朵云给你，软的' },
{ id: 'g_rainbow', name: '彩虹', emoji: '🌈', price: 66.60, cat: '星空', wish: '雨停了，给你留的' },
{ id: 'g_meteor', name: '流星', emoji: '🌠', price: 88.88, cat: '星空', wish: '刚许过愿，替你接住' },
{ id: 'g_galaxy', name: '星空', emoji: '🌌', price: 334.40, cat: '星空', wish: '我这边夜空很好，寄一片给你' },
{ id: 'g_hug', name: '拥抱', emoji: '🤗', price: 0.00, cat: '关怀', wish: '抱一下，隔着世界也抱得到' },
{ id: 'g_kiss', name: '亲亲', emoji: '😘', price: 0.00, cat: '关怀', wish: '亲一下，不许躲' },
{ id: 'g_night', name: '晚安', emoji: '🛌', price: 0.00, cat: '关怀', wish: '替你盖好被子了' },
{ id: 'g_soup', name: '一碗热汤', emoji: '🍲', price: 22.00, cat: '关怀', wish: '天冷，先喝口热的' },
{ id: 'g_letter', name: '一封信', emoji: '✉️', price: 0.00, cat: '关怀', wish: '话放信里了，慢慢看' },
{ id: 'g_couplecup', name: '情侣杯', emoji: '🥂', price: 39.00, cat: '情侣用品', wish: '一对杯子，早上的第一杯给你' },
{ id: 'g_couplewear', name: '情侣装', emoji: '👕', price: 188.00, cat: '情侣用品', wish: '穿一样的出门，别人就知道你是我的' },
{ id: 'g_lock', name: '同心锁', emoji: '🔒', price: 66.00, cat: '情侣用品', wish: '锁在一起，钥匙我扔了' },
{ id: 'g_couavatar', name: '情侣头像', emoji: '🖼️', price: 0.00, cat: '情侣用品', wish: '换上，让所有人都知道' },
{ id: 'g_coudiary', name: '情侣日记', emoji: '📓', price: 28.00, cat: '情侣用品', wish: '一本日记，两个人一起写' },
{ id: 'g_couframe', name: '情侣相框', emoji: '🏞️', price: 18.00, cat: '情侣用品', wish: '把我们的合照放进去' },
{ id: 'g_cousong', name: '情侣歌单', emoji: '🎵', price: 0.00, cat: '情侣用品', wish: '我们一起听的歌，都在这里' },
{ id: 'g_coucoin', name: '纪念币', emoji: '🪙', price: 88.00, cat: '情侣用品', wish: '只属于我们两个的' },
{ id: 'g_towel', name: '毛巾', emoji: '🧖', price: 25.00, cat: '日常用品', wish: '擦干头发，别着凉' },
{ id: 'g_mug', name: '马克杯', emoji: '🥤', price: 35.00, cat: '日常用品', wish: '每天用这个喝水，像我在旁边' },
{ id: 'g_umbrella', name: '雨伞', emoji: '☂️', price: 45.00, cat: '日常用品', wish: '下雨天，我替你撑' },
{ id: 'g_pillow', name: '抱枕', emoji: '🛏️', price: 68.00, cat: '日常用品', wish: '抱着它，像抱着我' },
{ id: 'g_warmer', name: '暖手宝', emoji: '🔥', price: 49.00, cat: '日常用品', wish: '手冷就捂一下' },
{ id: 'g_earphone', name: '耳机', emoji: '🎧', price: 159.00, cat: '日常用品', wish: '一人一只，听同一首歌' },
{ id: 'g_notebook', name: '笔记本', emoji: '📔', price: 22.00, cat: '日常用品', wish: '记下想跟你说的话' },
{ id: 'g_keychain', name: '钥匙扣', emoji: '🗝️', price: 12.00, cat: '日常用品', wish: '开门的时候想到我' },
{ id: 'g_lamp', name: '小夜灯', emoji: '💡', price: 89.00, cat: '日常用品', wish: '给你留一盏灯' },
{ id: 'g_candle', name: '香薰', emoji: '🕯️', price: 39.00, cat: '日常用品', wish: '闻着它，放松一下' },
{ id: 'g_hotpot', name: '小火锅', emoji: '🥘', price: 128.00, cat: '美食', wish: '围着一口锅，把冬天涮热' },
{ id: 'g_sushi', name: '寿司', emoji: '🍣', price: 66.00, cat: '美食', wish: '一口一个，都是想你的形状' },
{ id: 'g_noodle', name: '长寿面', emoji: '🍜', price: 13.14, cat: '美食', wish: '一根面到底，长长久久' },
{ id: 'g_bbq', name: '烧烤', emoji: '🍢', price: 88.00, cat: '美食', wish: '烟火气里，坐我旁边' },
{ id: 'g_bfast', name: '元气早餐', emoji: '🍳', price: 15.00, cat: '美食', wish: '煎蛋圆圆的，像我的心' },
{ id: 'g_juice', name: '果汁', emoji: '🧃', price: 9.90, cat: '饮品', wish: '维C给你，甜我尝一口就好' },
{ id: 'g_chestnut', name: '糖炒栗子', emoji: '🌰', price: 16.80, cat: '美食', wish: '剥好的，第一颗给你' },
{ id: 'g_potato', name: '烤红薯', emoji: '🍠', price: 8.80, cat: '美食', wish: '冬天手里的第一口暖' },
{ id: 'g_popcorn', name: '爆米花', emoji: '🍿', price: 12.00, cat: '美食', wish: '看电影的标配，配你更好' },
{ id: 'g_train', name: '车票', emoji: '🚄', price: 66.60, cat: '出行', wish: '下一站，去见你' },
{ id: 'g_plane', name: '机票', emoji: '✈️', price: 1314.00, cat: '出行', wish: '攒够思念，就飞过去' },
{ id: 'g_camp', name: '露营', emoji: '⛺', price: 199.00, cat: '出行', wish: '星星当被子，你当枕头' },
{ id: 'g_beach', name: '海边', emoji: '🏖️', price: 520.00, cat: '出行', wish: '浪打过来的时候，我先想到你' },
{ id: 'g_spring', name: '温泉', emoji: '♨️', price: 158.00, cat: '出行', wish: '泡走疲惫，只剩想你' },
{ id: 'g_route', name: '旅行攻略', emoji: '🗺️', price: 0.00, cat: '出行', wish: '路线排好了，你人到场就行' },
{ id: 'g_movie', name: '电影票', emoji: '🎬', price: 39.90, cat: '娱乐', wish: '靠肩膀的位置，我买好了' },
{ id: 'g_concert', name: '演唱会', emoji: '🎤', price: 1314.00, cat: '娱乐', wish: '合唱那首歌时，你要看我' },
{ id: 'g_ferris', name: '游乐园', emoji: '🎡', price: 131.40, cat: '娱乐', wish: '摩天轮到最高点，我要亲你' },
{ id: 'g_claw', name: '抓娃娃', emoji: '🕹️', price: 20.00, cat: '娱乐', wish: '抓不到你，抓个替身也行' },
{ id: 'g_ktv', name: 'K歌', emoji: '🎙️', price: 66.60, cat: '娱乐', wish: '情歌都唱给你，跑调也归你' },
{ id: 'g_icecream', name: '冰淇淋', emoji: '🍦', price: 9.90, cat: '甜品', wish: '甜筒分你一半，第一口给你' },
{ id: 'g_pudding', name: '布丁', emoji: '🍮', price: 12.90, cat: '甜品', wish: 'Duang 一下，甜到心里' },
{ id: 'g_crown', name: '王冠', emoji: '👑', price: 5200.00, cat: '饰品', wish: '你是我一个人的女王' },
{ id: 'g_snow', name: '初雪', emoji: '🌨️', price: 0.00, cat: '星空', wish: '落下的时候，第一个告诉你' },
{ id: 'g_sunset', name: '晚霞', emoji: '🌇', price: 0.00, cat: '星空', wish: '下班路上拍的，全部送你' },
{ id: 'g_breeze', name: '春风', emoji: '🍃', price: 0.00, cat: '星空', wish: '路过你窗前，替我抱抱你' },
{ id: 'g_wave', name: '海浪', emoji: '🌊', price: 6.66, cat: '星空', wish: '把海的声音装瓶寄给你' },
{ id: 'g_milk', name: '热牛奶', emoji: '🥛', price: 5.00, cat: '饮品', wish: '睡前喝掉，梦里也是暖的' },
{ id: 'g_massage', name: '揉揉肩', emoji: '💆', price: 0.00, cat: '关怀', wish: '今天辛苦了，肩膀交给我' },
{ id: 'g_wakeup', name: '叫早服务', emoji: '⏰', price: 0.00, cat: '关怀', wish: '明天七点，用声音叫你起床' },
{ id: 'g_watchtogether', name: '陪你看剧', emoji: '📺', price: 0.00, cat: '关怀', wish: '剧我追好了，就差你' },
{ id: 'g_couplewatch', name: '情侣表', emoji: '⌚', price: 999.99, cat: '情侣用品', wish: '时间对齐，分秒都在想你' },
{ id: 'g_coupleshoes', name: '情侣鞋', emoji: '👟', price: 219.00, cat: '情侣用品', wish: '走一样的步伐，别人就知道' },
{ id: 'g_scarf', name: '围巾', emoji: '🧣', price: 79.00, cat: '日常用品', wish: '绕两圈，把冬天挡在外面' },
{ id: 'g_socks', name: '袜子', emoji: '🧦', price: 19.90, cat: '日常用品', wish: '脚暖了，全身都是暖的' },
{ id: 'g_slipper', name: '棉拖鞋', emoji: '🩴', price: 29.90, cat: '日常用品', wish: '进家门第一步，像踩在云上' },
{ id: 'g_card', name: '手写字卡', emoji: '🎴', price: 1.30, cat: '两个世界', wish: '每个字都挑过了，抽中哪张都是我想说的' },
{ id: 'g_blindbox', name: '字卡盲盒', emoji: '🎰', price: 5.20, cat: '两个世界', wish: '系统乱出的也算，都是想跟你说的话' },
{ id: 'g_stickers', name: '表情包补给', emoji: '😺', price: 0.00, cat: '两个世界', wish: '图库翻到底，每张都想发给你' },
{ id: 'g_wordsbag', name: '千言锦囊', emoji: '🪅', price: 77.77, cat: '两个世界', wish: '几百句想说的话，慢慢拆给你' },
{ id: 'g_nearby', name: '身边坐标', emoji: '📍', price: 0.00, cat: '两个世界', wish: '今晚也在你左手边的位置' },
{ id: 'g_hands', name: '隔空牵手', emoji: '🤲', price: 0.00, cat: '两个世界', wish: '手伸过来，我一直都在' },
{ id: 'g_patpat', name: '摸摸头', emoji: '👋', price: 0.00, cat: '两个世界', wish: '感觉到没？刚才是我的手' },
{ id: 'g_unseen', name: '看不见的抱抱', emoji: '🫂', price: 0.00, cat: '两个世界', wish: '看不见也没关系，你抱得到我' },
{ id: 'g_heartlink', name: '心跳感应', emoji: '💗', price: 0.00, cat: '两个世界', wish: '突然扑通一下，就知道你在想我' },
{ id: 'g_amulet', name: '平安符', emoji: '🧿', price: 16.00, cat: '两个世界', wish: '我的名字在里面，替我陪着你' },
{ id: 'g_courier', name: '跨界快递', emoji: '📨', price: 8.00, cat: '两个世界', wish: '穿过两个世界，慢一点但一定到' },
{ id: 'g_dreammeet', name: '同一场梦', emoji: '💤', price: 13.14, cat: '两个世界', wish: '今晚梦里见，老地方等你' },
{ id: 'g_moonmeet', name: '同时看月亮', emoji: '🌜', price: 0.00, cat: '两个世界', wish: '九点一起抬头，就算见过面了' },
{ id: 'g_bridge', name: '世界之桥', emoji: '🌉', price: 66.00, cat: '两个世界', wish: '这座桥常开着，想来就来见你' },
{ id: 'g_daisy', name: '小雏菊', emoji: '🌼', price: 12.00, cat: '花束', wish: '不起眼的花，送最重要的人' },
{ id: 'g_cookie', name: '手工曲奇', emoji: '🍪', price: 22.00, cat: '甜品', wish: '烤得有点歪，心意很正' },
{ id: 'g_oden', name: '关东煮', emoji: '🍥', price: 18.00, cat: '美食', wish: '便利店的热气，分你一半' },
{ id: 'g_tanghulu', name: '糖葫芦', emoji: '🍡', price: 6.00, cat: '美食', wish: '酸酸甜甜，咬一口想到你' },
{ id: 'g_starear', name: '星星耳钉', emoji: '✨', price: 45.00, cat: '饰品', wish: '耳朵上有星，晃一下亮一下' },
{ id: 'g_picnic', name: '野餐垫', emoji: '🧺', price: 55.00, cat: '出行', wish: '草地、面包和你，齐了' },
{ id: 'g_nightmarket', name: '夜市漫步', emoji: '🏮', price: 30.00, cat: '出行', wish: '从头吃到尾，牵着走' },
{ id: 'g_boardgame', name: '桌游之夜', emoji: '🎲', price: 45.00, cat: '娱乐', wish: '两个人也能玩，输的洗碗' },
{ id: 'g_telescope', name: '天文馆约会', emoji: '🔭', price: 80.00, cat: '娱乐', wish: '假装星星很近，我们更近' },
{ id: 'g_walk', name: '陪你散步', emoji: '🚶', price: 0.00, cat: '关怀', wish: '饭后走一走，牵手那种' },
{ id: 'g_lullaby', name: '哄睡电台', emoji: '🎶', price: 0.00, cat: '关怀', wish: '念到你睡着为止' },
{ id: 'g_eyemask', name: '蒸汽眼罩', emoji: '😌', price: 12.90, cat: '日常用品', wish: '戴上睡个好觉，梦里我来找你' },
{ id: 'g_lipbalm', name: '润唇膏', emoji: '💄', price: 25.00, cat: '美妆个护', wish: '嘴唇干干的，怎么亲嘛' },
{ id: 'g_thermos', name: '保温杯', emoji: '🍵', price: 39.00, cat: '日常用品', wish: '装上热水，胃暖了心就稳' },
{ id: 'g_plant', name: '小绿植', emoji: '🪴', price: 32.00, cat: '日常用品', wish: '养着它，像我们养这段日子' },
{ id: 'g_handcream', name: '护手霜', emoji: '🧴', price: 29.90, cat: '美妆个护', wish: '手好好养着，牵起来才舒服' },
{ id: 'g_soap', name: '香皂', emoji: '🧼', price: 12.00, cat: '美妆个护', wish: '洗手的时候，顺便想想我' },
{ id: 'g_wipes', name: '柔软纸巾', emoji: '🧻', price: 8.80, cat: '日常用品', wish: '鼻子娇气的人，正好用得上' },
{ id: 'g_bandaid', name: '创可贴', emoji: '🩹', price: 5.00, cat: '药品医护', wish: '磕磕碰碰的，有我呢' },
{ id: 'g_mask', name: '口罩', emoji: '😷', price: 9.90, cat: '药品医护', wish: '人多的地方，戴好再出门' },
{ id: 'g_powerbank', name: '充电宝', emoji: '🔋', price: 59.00, cat: '日常用品', wish: '随时满格，不怕联系不上我' },
{ id: 'g_cable', name: '数据线', emoji: '⚡', price: 19.90, cat: '日常用品', wish: '新的给你，别再将就用旧的' },
{ id: 'g_canvasbag', name: '帆布包', emoji: '👜', price: 49.00, cat: '日常用品', wish: '能装下零食，也装下好心情' },
{ id: 'g_hat', name: '遮阳帽', emoji: '👒', price: 39.00, cat: '日常用品', wish: '太阳再大，也晒不到你' },
{ id: 'g_gloves', name: '手套', emoji: '🧤', price: 25.00, cat: '日常用品', wish: '骑车路上，别冻着手' },
{ id: 'g_calendar', name: '台历', emoji: '📅', price: 18.00, cat: '日常用品', wish: '一天撕一页，页页都是你' },
{ id: 'g_bear', name: '玩偶熊', emoji: '🧸', price: 69.00, cat: '日常用品', wish: '我不在的时候，它替我值班' },
{ id: 'g_humid', name: '加湿器', emoji: '💧', price: 99.00, cat: '日常用品', wish: '屋里润一点，嗓子舒服一点' },
{ id: 'g_lunchbox', name: '保温饭盒', emoji: '🍱', price: 79.00, cat: '日常用品', wish: '中午也要吃口热乎的' },
{ id: 'g_pill', name: '感冒药', emoji: '💊', price: 22.00, cat: '药品医护', wish: '抽屉里备着，用不上最好' },
{ id: 'g_phonestand', name: '手机支架', emoji: '📱', price: 25.00, cat: '日常用品', wish: '追剧空出来的手，用来牵我' },
{ id: 'g_thermo', name: '体温计', emoji: '🌡️', price: 12.00, cat: '药品医护', wish: '不舒服先量一量，别硬扛' },
{ id: 'g_clipper', name: '指甲刀', emoji: '✂️', price: 9.90, cat: '日常用品', wish: '指甲勤剪，细节要干净' },
{ id: 'g_storage', name: '收纳箱', emoji: '📦', price: 35.00, cat: '日常用品', wish: '杂物收整齐，房间清爽' },
{ id: 'g_luggage', name: '行李箱', emoji: '🧳', price: 199.00, cat: '日常用品', wish: '想去哪，拉上就走' },
{ id: 'g_backpack', name: '双肩包', emoji: '🎒', price: 89.00, cat: '日常用品', wish: '装上水和零食就出发' },
{ id: 'g_glasses', name: '眼镜', emoji: '👓', price: 99.00, cat: '日常用品', wish: '看得清楚，日子也清楚' },
{ id: 'g_vase', name: '花瓶', emoji: '🏺', price: 42.00, cat: '日常用品', wish: '下次送的花，就有地方放了' },
{ id: 'g_chopsticks', name: '碗筷套装', emoji: '🥢', price: 36.00, cat: '日常用品', wish: '好好吃饭，不许糊弄' },
{ id: 'g_pen', name: '中性笔', emoji: '🖊️', price: 6.60, cat: '日常用品', wish: '写字的时候，想着点我' },
{ id: 'g_stickynote', name: '便利贴', emoji: '📝', price: 8.00, cat: '日常用品', wish: '想到什么，随手写给我' },
{ id: 'g_powerstrip', name: '插线板', emoji: '🔌', price: 39.00, cat: '日常用品', wish: '插座够用，手机随时满电' },
{ id: 'g_wallet', name: '钱包', emoji: '👛', price: 79.00, cat: '日常用品', wish: '钱和卡放好，出门不慌' },
{ id: 'g_cap', name: '棒球帽', emoji: '🧢', price: 45.00, cat: '日常用品', wish: '压住乱发，也挡住太阳' },
{ id: 'g_hairtie', name: '头绳', emoji: '➰', price: 6.60, cat: '日常用品', wish: '吃饭前扎起来，乖乖的' },
{ id: 'g_fan', name: '小风扇', emoji: '🌀', price: 49.00, cat: '日常用品', wish: '夏天随身带的风' },
{ id: 'g_mousepad', name: '鼠标垫', emoji: '🖱️', price: 22.00, cat: '日常用品', wish: '手腕底下垫着，舒服一点' },
{ id: 'g_burger', name: '汉堡', emoji: '🍔', price: 16.00, cat: '美食', wish: '偶尔放纵一下，这顿我请' },
{ id: 'g_pizza', name: '披萨', emoji: '🍕', price: 49.00, cat: '美食', wish: '最中间那块，永远留给你' },
{ id: 'g_friedchicken', name: '炸鸡', emoji: '🍗', price: 33.00, cat: '美食', wish: '趁热吃，凉了就不脆了' },
{ id: 'g_riceball', name: '饭团', emoji: '🍙', price: 7.00, cat: '美食', wish: '偷偷捏成了心的形状' },
{ id: 'g_dumplings', name: '蒸饺', emoji: '🥟', price: 18.00, cat: '美食', wish: '一口一个，都是热乎的' },
{ id: 'g_crayfish', name: '小龙虾', emoji: '🦀', price: 88.00, cat: '美食', wish: '夏天的夜宵，必须有它' },
{ id: 'g_honey', name: '蜂蜜', emoji: '🍯', price: 32.00, cat: '美食', wish: '日子苦的时候，舀一勺' },
{ id: 'g_donut', name: '甜甜圈', emoji: '🍩', price: 9.90, cat: '甜品', wish: '圆圆的一个，圈住你' },
{ id: 'g_pancake', name: '松饼', emoji: '🥞', price: 22.00, cat: '甜品', wish: '叠得高高的，甜也加倍' },
{ id: 'g_layerscake', name: '千层', emoji: '🍰', price: 45.00, cat: '甜品', wish: '一层一层，全是甜' },
{ id: 'g_sunrise', name: '看日出', emoji: '🌅', price: 0.00, cat: '出行', wish: '今晚早点睡，明早我叫你' },
{ id: 'g_cycling', name: '骑行兜风', emoji: '🚲', price: 0.00, cat: '出行', wish: '后座坐好，马上出发' },
{ id: 'g_roadtrip', name: '自驾游', emoji: '🚗', price: 150.00, cat: '出行', wish: '方向盘归你，选歌权归我' },
{ id: 'g_pottery', name: '陶艺体验', emoji: '🎨', price: 99.00, cat: '娱乐', wish: '捏两个歪歪的杯子，正好一对' },
{ id: 'g_puzzle', name: '拼图', emoji: '🧩', price: 39.00, cat: '娱乐', wish: '拼好裱起来，挂我们房间' },
{ id: 'g_gamenight', name: '双人游戏夜', emoji: '🎮', price: 0.00, cat: '娱乐', wish: '输的洗碗，赢的点奶茶' },
{ id: 'g_listen', name: '听你吐槽', emoji: '👂', price: 0.00, cat: '关怀', wish: '说吧，我今天特别有空' },
{ id: 'g_photoshoot', name: '陪你拍照', emoji: '📸', price: 0.00, cat: '关怀', wish: '今天的你也好看，必须记录' },
{ id: 'g_bathbomb', name: '泡澡球', emoji: '🛁', price: 18.00, cat: '日常用品', wish: '泡二十分钟，累就化掉啦' },
{ id: 'g_icecube', name: '冰格', emoji: '🧊', price: 9.00, cat: '日常用品', wish: '可乐加冰，才叫夏天' },
{ id: 'g_flashlight', name: '小手电', emoji: '🔦', price: 15.00, cat: '日常用品', wish: '晚上找东西，不用摸黑' },
{ id: 'g_cardholder', name: '卡包', emoji: '💳', price: 29.00, cat: '日常用品', wish: '和钱包放一起，别丢三落四' },
{ id: 'g_planet', name: '土星', emoji: '🪐', price: 77.00, cat: '星空', wish: '带光环的那一颗，送你' },
{ id: 'g_comet', name: '彗星', emoji: '☄️', price: 66.60, cat: '星空', wish: '绕一大圈，还是会来找你' },
{ id: 'g_curry', name: '咖喱饭', emoji: '🍛', price: 26.00, cat: '美食', wish: '今天也要好好吃饭' },
{ id: 'g_friedshrimp', name: '炸虾', emoji: '🍤', price: 26.00, cat: '美食', wish: '金黄酥脆，第一口给你' },
{ id: 'g_sandwich', name: '三明治', emoji: '🥪', price: 14.00, cat: '美食', wish: '多睡十分钟，早餐我包了' },
{ id: 'g_fries', name: '薯条', emoji: '🍟', price: 11.00, cat: '美食', wish: '番茄酱分你一半' },
{ id: 'g_coconut', name: '椰子', emoji: '🥥', price: 15.00, cat: '饮品', wish: '插上吸管，假装在海边' },
{ id: 'g_fortune', name: '签语饼', emoji: '🥠', price: 9.00, cat: '美食', wish: '掰开，里面藏了一句想你' },
{ id: 'g_cupcake', name: '纸杯蛋糕', emoji: '🧁', price: 14.50, cat: '甜品', wish: '小小一个，甜得很具体' },
{ id: 'g_lollipop', name: '波板糖', emoji: '🍭', price: 8.00, cat: '甜品', wish: '甜得直白，不绕弯子' },
{ id: 'g_sundae', name: '圣代', emoji: '🍨', price: 13.00, cat: '甜品', wish: '第一口给你，樱桃也给你' },
{ id: 'g_cactus', name: '仙人掌', emoji: '🌵', price: 15.00, cat: '花束', wish: '好养活，像我一样赖着你' },
{ id: 'g_clover', name: '四叶草', emoji: '🍀', price: 6.60, cat: '花束', wish: '攒到的运气，全都给你' },
{ id: 'g_earth', name: '地球', emoji: '🌏', price: 1.00, cat: '星空', wish: '在同一个星球上，已经够近了' },
{ id: 'g_trainslow', name: '绿皮火车', emoji: '🚂', price: 45.00, cat: '出行', wish: '慢车慢慢开，风景慢慢看' },
{ id: 'g_island', name: '海岛度假', emoji: '🏝️', price: 520.00, cat: '出行', wish: '手机一关，世界只剩我们' },
{ id: 'g_hike', name: '登山', emoji: '⛰️', price: 0.00, cat: '出行', wish: '到山顶了，风替我抱你' },
{ id: 'g_supermarket', name: '逛超市之约', emoji: '🛒', price: 0.00, cat: '出行', wish: '零食区先逛，最后再结账' },
{ id: 'g_darts', name: '飞镖', emoji: '🎯', price: 25.00, cat: '娱乐', wish: '瞄得很准，第一眼就选中你' },
{ id: 'g_musicfestival', name: '音乐节', emoji: '🎟️', price: 199.00, cat: '娱乐', wish: '草坪、日落和音乐，都带上你' },
{ id: 'g_bowling', name: '保龄球', emoji: '🎳', price: 38.00, cat: '娱乐', wish: '打出全倒，要跟我击掌' },
{ id: 'g_cheer', name: '加油打气', emoji: '💪', price: 0.00, cat: '关怀', wish: '你可以的，我全程都在' },
{ id: 'g_nightcall', name: '睡前电话', emoji: '☎️', price: 0.00, cat: '关怀', wish: '响三声，就是我想你了' },
{ id: 'g_lovejournal', name: '情侣手账', emoji: '💌', price: 35.00, cat: '情侣用品', wish: '两个人的小事，都贴进去' },
{ id: 'g_pendant', name: '情侣挂件', emoji: '🐥', price: 26.00, cat: '情侣用品', wish: '一只挂你那，一只挂我这' },
{ id: 'g_sponge', name: '海绵擦', emoji: '🧽', price: 6.00, cat: '日常用品', wish: '碗筷洗干净，吃饭才香' },
{ id: 'g_pasta', name: '意面', emoji: '🍝', price: 38.00, cat: '美食', wish: '卷一大叉子，喂你' },
{ id: 'g_wrap', name: '卷饼', emoji: '🌯', price: 13.00, cat: '美食', wish: '料塞得满满的，管饱' },
{ id: 'g_salad', name: '沙拉', emoji: '🥗', price: 28.00, cat: '美食', wish: '吃草也要开开心心的' },
{ id: 'g_pretzel', name: '碱水结', emoji: '🥨', price: 10.00, cat: '美食', wish: '拧成结的小想念' },
{ id: 'g_mooncake', name: '月饼', emoji: '🥮', price: 12.00, cat: '节日节令', wish: '中秋那一口，提前补给你' },
{ id: 'g_beads', name: '手串', emoji: '📿', price: 39.00, cat: '饰品', wish: '一颗一颗，都数成平安' },
{ id: 'g_sunglasses', name: '太阳镜', emoji: '🕶️', price: 79.00, cat: '饰品', wish: '防晒防眩光，酷是附赠的' },
{ id: 'g_crystal', name: '水晶手链', emoji: '🔮', price: 55.00, cat: '饰品', wish: '粉水晶，招桃花的那种' },
{ id: 'g_shinystar', name: '亮星', emoji: '🌟', price: 3.00, cat: '星空', wish: '比旁边的星星更亮一点' },
{ id: 'g_partlycloudy', name: '多云转晴', emoji: '⛅', price: 0.00, cat: '星空', wish: '天会晴的，我一直在' },
{ id: 'g_rollercoaster', name: '过山车', emoji: '🎢', price: 35.00, cat: '出行', wish: '尖叫可以，手别松开' },
{ id: 'g_sailboat', name: '帆船出海', emoji: '⛵', price: 158.00, cat: '出行', wish: '风往哪吹，我们去哪' },
{ id: 'g_rowboat', name: '划船', emoji: '🛶', price: 30.00, cat: '出行', wish: '划到湖心，只准看我' },
{ id: 'g_taxi', name: '打车回家', emoji: '🚕', price: 25.00, cat: '出行', wish: '太晚就打车，车费我出' },
{ id: 'g_carousel', name: '旋转木马', emoji: '🎠', price: 20.00, cat: '娱乐', wish: '每转一圈，偷看你一眼' },
{ id: 'g_theater', name: '话剧之夜', emoji: '🎭', price: 120.00, cat: '娱乐', wish: '灯暗之前，牵好我的手' },
{ id: 'g_homecook', name: '做饭给你吃', emoji: '🧑‍🍳', price: 0.00, cat: '关怀', wish: '今天我下厨，翻车也好吃' },
{ id: 'g_windchime', name: '风铃', emoji: '🎐', price: 22.00, cat: '关怀', wish: '挂在窗边，风一响就想我' },
{ id: 'g_contract', name: '恋爱合约', emoji: '📜', price: 52.00, cat: '情侣用品', wish: '条款只有一条：互相喜欢' },
{ id: 'g_coat', name: '外套', emoji: '🧥', price: 159.00, cat: '日常用品', wish: '变天之前，先备上' },
{ id: 'g_dress', name: '连衣裙', emoji: '👗', price: 139.00, cat: '日常用品', wish: '穿上了，转个圈给我看' },
{ id: 'g_pencil', name: '铅笔套装', emoji: '✏️', price: 9.00, cat: '日常用品', wish: '写错了能擦，没关系的' },
{ id: 'g_bookmark', name: '书签', emoji: '🔖', price: 9.00, cat: '日常用品', wish: '读到哪页，就停在哪页' },
{ id: 'g_compass', name: '指南针', emoji: '🧭', price: 28.00, cat: '日常用品', wish: '迷路的话，朝我心跳方向走' },
{ id: 'g_couchblanket', name: '沙发盖毯', emoji: '🛋️', price: 79.00, cat: '日常用品', wish: '窝进沙发，也有暖和的一角' },
{ id: 'g_watermelon', name: '西瓜', emoji: '🍉', price: 22.00, cat: '美食', wish: '最中间那勺，挖好给你' },
{ id: 'g_lemon', name: '柠檬', emoji: '🍋', price: 9.00, cat: '美食', wish: '切片泡水，酸口也清爽' },
{ id: 'g_corn', name: '玉米', emoji: '🌽', price: 7.00, cat: '美食', wish: '路边摊那种，烫手的甜' },
{ id: 'g_tomato', name: '番茄', emoji: '🍅', price: 8.00, cat: '美食', wish: '糖拌的，是夏天的味道' },
{ id: 'g_peanut', name: '花生', emoji: '🥜', price: 8.00, cat: '美食', wish: '剥好一小堆，边看剧边吃' },
{ id: 'g_grape', name: '葡萄', emoji: '🍇', price: 18.00, cat: '甜品', wish: '一串里最甜的几颗，都给你' },
{ id: 'g_mango', name: '芒果', emoji: '🥭', price: 16.00, cat: '甜品', wish: '芒果味的夏天，先到为敬' },
{ id: 'g_brooch', name: '胸针', emoji: '🏵️', price: 48.00, cat: '饰品', wish: '别在胸口，离心脏最近的位置' },
{ id: 'g_rocket', name: '火箭', emoji: '🚀', price: 88.00, cat: '星空', wish: '想去多远都可以，落点是我这' },
{ id: 'g_ufo', name: '飞碟', emoji: '🛸', price: 66.00, cat: '星空', wish: '开这个来见你，比较快' },
{ id: 'g_starface', name: '星星眼', emoji: '💫', price: 5.00, cat: '星空', wish: '看到你就冒星星，是真的' },
{ id: 'g_kite', name: '风筝', emoji: '🪁', price: 25.00, cat: '出行', wish: '线在你手里，我跟着风跑' },
{ id: 'g_heli', name: '直升机观光', emoji: '🚁', price: 1314.00, cat: '出行', wish: '换个角度，看看我们住的城市' },
{ id: 'g_cruise', name: '游轮之夜', emoji: '🛳️', price: 888.88, cat: '出行', wish: '甲板的晚风，两个人分' },
{ id: 'g_pingpong', name: '乒乓球', emoji: '🏓', price: 20.00, cat: '娱乐', wish: '输一局亲一口，你稳赢' },
{ id: 'g_badminton', name: '羽毛球', emoji: '🏸', price: 25.00, cat: '娱乐', wish: '傍晚打一场，赢的选宵夜' },
{ id: 'g_fishing', name: '钓鱼', emoji: '🎣', price: 40.00, cat: '娱乐', wish: '钓不钓得到不重要，坐一下午' },
{ id: 'g_skating', name: '旱冰场', emoji: '🛼', price: 30.00, cat: '娱乐', wish: '摔了我扶着，想笑也行' },
{ id: 'g_piano', name: '电子琴', emoji: '🎹', price: 199.00, cat: '娱乐', wish: '学会第一首曲子，弹给你听' },
{ id: 'g_balloon', name: '气球', emoji: '🎈', price: 5.00, cat: '关怀', wish: '牵好了，飞了我帮你抓' },
{ id: 'g_camera', name: '相机', emoji: '📷', price: 334.40, cat: '日常用品', wish: '以后的日子，都用它记下来' },
{ id: 'g_radio', name: '收音机', emoji: '📻', price: 99.00, cat: '日常用品', wish: '老歌电台，配晚饭刚刚好' },
{ id: 'g_mirror', name: '梳妆镜', emoji: '🪞', price: 45.00, cat: '日常用品', wish: '出门前看一眼，今天也很美' },
{ id: 'g_sweater', name: '毛衣', emoji: '🧶', price: 129.00, cat: '日常用品', wish: '织得慢，但暖得很久' },
{ id: 'g_bathset', name: '洗浴套装', emoji: '🛀', price: 49.00, cat: '美妆个护', wish: '从头发到脚趾，都香香的' },
{ id: 'g_mosquito', name: '驱蚊套装', emoji: '🦟', price: 19.00, cat: '日常用品', wish: '夏天睡整觉，不被嗡嗡吵' },
{ id: 'g_keyboard', name: '机械键盘', emoji: '⌨️', price: 129.00, cat: '日常用品', wish: '打字再忙，也要记得回我' },
{ id: 'g_books', name: '一套好书', emoji: '📚', price: 89.00, cat: '日常用品', wish: '睡前读几页，我藏在故事里' },
{ id: 'g_speaker', name: '蓝牙音箱', emoji: '🔊', price: 139.00, cat: '日常用品', wish: '歌单一放，房间就不冷清了' },
{ id: 'g_oatmeal', name: '麦片早餐碗', emoji: '🥣', price: 39.00, cat: '日常用品', wish: '早上第一件事，是喂饱自己' },
{ id: 'g_cushion', name: '软坐垫', emoji: '🪑', price: 33.00, cat: '日常用品', wish: '久坐的日子，也要舒服一点' },
{ id: 'g_wallclock', name: '挂钟', emoji: '🕐', price: 69.00, cat: '日常用品', wish: '抬头看时间时，顺便想我一下' },
{ id: 'g_foodbox', name: '保鲜盒', emoji: '🥡', price: 29.00, cat: '日常用品', wish: '吃不完的留好，下一顿继续' },
{ id: 'g_bunny', name: '玩偶兔', emoji: '🐰', price: 59.00, cat: '日常用品', wish: '和玩偶熊凑一对，替我们值班' },
{ id: 'g_teapot', name: '一壶茶', emoji: '🫖', price: 88.00, cat: '饮品', wish: '周末下午，泡一壶慢慢喝' },
{ id: 'g_yogamat', name: '瑜伽垫', emoji: '🧘', price: 69.00, cat: '日常用品', wish: '铺开是健身房，卷起来是家' },
{ id: 'g_dumbbell', name: '小哑铃', emoji: '🏋️', price: 59.00, cat: '日常用品', wish: '举两下就算练过，我不笑话你' },
{ id: 'g_sewing', name: '缝补小盒', emoji: '🪡', price: 16.00, cat: '日常用品', wish: '扣子松了别将就，随时缝上' },
{ id: 'g_snackbox', name: '零食大礼包', emoji: '🎁', price: 66.00, cat: '日常用品', wish: '拆开全是小快乐' },
{ id: 'g_sachet', name: '助眠香囊', emoji: '🌾', price: 23.00, cat: '日常用品', wish: '放在枕头边，梦都会变软' },
{ id: 'g_fireworks', name: '烟花', emoji: '🎆', price: 99.99, cat: '娱乐', wish: '放给你看的那种，一整场' },
{ id: 'g_billiards', name: '台球', emoji: '🎱', price: 30.00, cat: '娱乐', wish: '我教你，赢了就算你的' },
{ id: 'g_yoyo', name: '悠悠球', emoji: '🪀', price: 15.00, cat: '娱乐', wish: '小时候没玩够，现在补上' },
{ id: 'g_watercolor', name: '水彩颜料', emoji: '🖌️', price: 45.00, cat: '娱乐', wish: '画我的时候，手下留情' },
{ id: 'g_guitar', name: '吉他', emoji: '🎸', price: 299.00, cat: '娱乐', wish: '抱着它唱情歌，跑调也甜' },
{ id: 'g_archery', name: '射箭体验', emoji: '🏹', price: 60.00, cat: '娱乐', wish: '瞄准了再放手，先射中我心' },
{ id: 'g_iceskate', name: '滑冰场', emoji: '⛸️', price: 35.00, cat: '娱乐', wish: '冬天限定，牵着手慢慢滑' },
{ id: 'g_sparkler', name: '仙女棒', emoji: '🎇', price: 15.00, cat: '星空', wish: '点一根举高，许个小小的愿' },
{ id: 'g_wishbamboo', name: '许愿竹', emoji: '🎋', price: 18.00, cat: '星空', wish: '愿望写好了，挂在最高处' },
{ id: 'g_magicwand', name: '魔法棒', emoji: '🪄', price: 33.00, cat: '星空', wish: '挥一下，烦恼统统消失' },
{ id: 'g_surf', name: '冲浪体验', emoji: '🏄', price: 120.00, cat: '出行', wish: '摔进海里，也算拥抱大海' },
{ id: 'g_snorkel', name: '浮潜体验', emoji: '🤿', price: 150.00, cat: '出行', wish: '海底世界很好，回来讲给你听' },
{ id: 'g_fridgemagnet', name: '情侣冰箱贴', emoji: '🧲', price: 19.00, cat: '情侣用品', wish: '一对吸在一起，谁也分不开' },
{ id: 'g_bellservice', name: '家庭服务铃', emoji: '🛎️', price: 20.00, cat: '日常用品', wish: '按一下，我立刻就到' },
{ id: 'g_projector', name: '投影仪', emoji: '📽️', price: 299.00, cat: '日常用品', wish: '客厅变小影院，只放我们爱看的' },
{ id: 'g_fountainpen', name: '钢笔', emoji: '🖋️', price: 88.00, cat: '日常用品', wish: '认真写字的人，最好看了' },
{ id: 'g_partypopper', name: '礼花筒', emoji: '🎉', price: 12.00, cat: '关怀', wish: '值得庆祝的日子，还有很多' },
{ id: 'g_specialdrink', name: '无酒精特调', emoji: '🍹', price: 28.00, cat: '饮品', wish: '举杯！敬今天也黏在一起' },
{ id: 'g_sourplum', name: '酸梅汤', emoji: '🍶', price: 8.00, cat: '饮品', wish: '冰镇过的，夏天就服它' },
{ id: 'g_bubbly', name: '气泡饮', emoji: '🍾', price: 45.00, cat: '饮品', wish: '碰一杯，庆祝我们今天也很甜' },
{ id: 'g_orange', name: '橘子', emoji: '🍊', price: 10.00, cat: '美食', wish: '剥好的，摆成一朵花给你' },
{ id: 'g_apple', name: '苹果', emoji: '🍎', price: 8.00, cat: '美食', wish: '挑最大的那个，当平安果' },
{ id: 'g_pear', name: '香梨', emoji: '🍐', price: 12.00, cat: '美食', wish: '秋天干燥，正好润一润' },
{ id: 'g_peachjuicy', name: '桃子', emoji: '🍑', price: 13.00, cat: '美食', wish: '软软的甜，熟透了才摘' },
{ id: 'g_kiwi', name: '猕猴桃', emoji: '🥝', price: 13.00, cat: '美食', wish: '维C小炸弹，一天一颗' },
{ id: 'g_pineapple', name: '菠萝', emoji: '🍍', price: 15.00, cat: '美食', wish: '盐水泡过了，不扎嘴' },
{ id: 'g_cherry', name: '车厘子', emoji: '🍒', price: 36.00, cat: '甜品', wish: '贵有贵的道理，整箱搬回' },
{ id: 'g_shavedice', name: '刨冰', emoji: '🍧', price: 11.00, cat: '甜品', wish: '红豆打底，炼乳多加一勺' },
{ id: 'g_coffee', name: '一杯美式', emoji: '☕', price: 15.00, cat: '饮品', wish: '苦一点没关系，醒得快' },
{ id: 'g_paotui', name: '帮你带一杯', emoji: '🛵', price: 0.00, cat: '饮品', wish: '想喝什么？备注里写' },
{ id: 'g_hotdog', name: '热狗', emoji: '🌭', price: 11.00, cat: '美食', wish: '加芥末还是番茄酱？都行' },
{ id: 'g_bread', name: '早餐面包', emoji: '🍞', price: 12.00, cat: '美食', wish: '刚出炉的，配牛奶正好' },
{ id: 'g_croissant', name: '可颂', emoji: '🥐', price: 10.00, cat: '美食', wish: '酥皮掉渣，也香得很' },
{ id: 'g_squid', name: '烤鱿鱼', emoji: '🦑', price: 15.00, cat: '美食', wish: '撒足孜然和辣椒面' },
{ id: 'g_waffle', name: '华夫饼', emoji: '🧇', price: 15.00, cat: '甜品', wish: '格子里都淋满了糖浆' },
{ id: 'g_eggtart', name: '蛋挞', emoji: '🥧', price: 8.00, cat: '甜品', wish: '一盒六个，趁热吃完' },
{ id: 'g_mangosago', name: '杨枝甘露', emoji: '🥭', price: 18.00, cat: '饮品', wish: '芒果西柚西米，一勺全有' },
{ id: 'g_matchalatte', name: '抹茶拿铁', emoji: '🍵', price: 16.00, cat: '饮品', wish: '微苦回甘，绿色的好心情' },
{ id: 'g_lemontea', name: '手打柠檬茶', emoji: '🍋', price: 12.00, cat: '饮品', wish: '暴打十下，冰块加满' },
{ id: 'g_grapetea', name: '多肉葡萄', emoji: '🍇', price: 18.00, cat: '饮品', wish: '果肉多到嚼不过来' },
{ id: 'g_peachtea', name: '蜜桃乌龙', emoji: '🍑', price: 16.00, cat: '饮品', wish: '一整颗桃子的香气' },
{ id: 'g_malatang', name: '麻辣烫', emoji: '🍲', price: 32.00, cat: '美食', wish: '自己挑的菜，全都下进去' },
{ id: 'g_spicywok', name: '麻辣香锅', emoji: '🌶️', price: 48.00, cat: '美食', wish: '辣度你定，我陪你吃' },
{ id: 'g_ricechicken', name: '黄焖鸡米饭', emoji: '🍚', price: 26.00, cat: '美食', wish: '汤汁拌饭，能干三碗' },
{ id: 'g_legquarter', name: '大鸡腿饭', emoji: '🍖', price: 22.00, cat: '美食', wish: '整只鸡腿，就盖在你饭上' },
{ id: 'g_taco', name: '塔可', emoji: '🌮', price: 16.00, cat: '美食', wish: '馅料满满，一口一个' },
{ id: 'g_baguette', name: '法棍', emoji: '🥖', price: 10.00, cat: '美食', wish: '外皮脆脆的，敲着响' },
{ id: 'g_bagel', name: '贝果', emoji: '🥯', price: 12.00, cat: '美食', wish: '嚼劲十足，配奶油更好' },
{ id: 'g_medfever', name: '退烧药', emoji: '💉', price: 18.00, cat: '药品医护', wish: '烧到难受才吃，吃完好好睡' },
{ id: 'g_medanti', name: '消炎药', emoji: '🧪', price: 26.00, cat: '药品医护', wish: '伤口发炎别硬扛，按时吃' },
{ id: 'g_medpain', name: '止痛药', emoji: '🩺', price: 20.00, cat: '药品医护', wish: '疼得睡不着就吃一片，别忍着' },
{ id: 'g_medstomach', name: '胃药', emoji: '🫙', price: 24.00, cat: '药品医护', wish: '胃不舒服冲一包，别空着肚子' },
{ id: 'g_medcough', name: '止咳糖浆', emoji: '🍯', price: 19.00, cat: '药品医护', wish: '咳得厉害喝一口，甜的润嗓子' },
{ id: 'g_medthroat', name: '润喉糖', emoji: '🍬', price: 9.90, cat: '药品医护', wish: '嗓子哑了含一颗，今天少说话' },
{ id: 'g_medeye', name: '眼药水', emoji: '💧', price: 16.00, cat: '药品医护', wish: '看久了滴一滴，眼睛也要歇' },
{ id: 'g_medfloral', name: '花露水', emoji: '🌿', price: 14.00, cat: '药品医护', wish: '夏天蚊子多，出门前喷一点' },
{ id: 'g_medvc', name: '维生素C', emoji: '🍊', price: 46.00, cat: '药品医护', wish: '一天一片，少感冒一次是一次' },
{ id: 'g_medhuoxiang', name: '藿香正气水', emoji: '🥃', price: 12.00, cat: '药品医护', wish: '中暑头晕喝一支，苦但管用' },
{ id: 'g_mediodine', name: '碘伏', emoji: '🧴', price: 12.00, cat: '药品医护', wish: '破皮先消毒，这两天别沾水' },
{ id: 'g_medswab', name: '医用棉签', emoji: '🧷', price: 6.00, cat: '药品医护', wish: '换药的时候用得着，我来' },
{ id: 'g_medgauze', name: '纱布绷带', emoji: '🩼', price: 15.00, cat: '药品医护', wish: '包好了别乱动，明天我换药' },
{ id: 'g_medliniment', name: '跌打药酒', emoji: '🍶', price: 32.00, cat: '药品医护', wish: '磕青了要揉开，手给我，我来揉' },
{ id: 'g_medice', name: '冰袋', emoji: '🧊', price: 8.00, cat: '药品医护', wish: '肿起来先冰一会儿，别急着揉' },
{ id: 'g_periodtea', name: '红糖姜茶', emoji: '🫖', price: 15.00, cat: '药品医护', wish: '疼的时候喝一口，热的' },
{ id: 'g_periodwarm', name: '暖宝宝贴', emoji: '🔥', price: 9.90, cat: '药品医护', wish: '贴在小肚子上，别硬扛' },
{ id: 'g_periodbag', name: '热水袋', emoji: '♨️', price: 26.00, cat: '药品医护', wish: '灌满热水，抱着它躺下' },
{ id: 'g_periodpad', name: '痛经贴', emoji: '💗', price: 12.90, cat: '药品医护', wish: '贴一片，疼会轻一点' },
{ id: 'g_festzongzi', name: '粽子', emoji: '🫔', price: 12.00, cat: '节日节令', wish: '端午的咸蛋黄，挑最大的给你' },
{ id: 'g_festtangyuan', name: '汤圆', emoji: '🍡', price: 13.14, cat: '节日节令', wish: '一人一半，团团圆圆' },
{ id: 'g_festniangao', name: '年糕', emoji: '🍥', price: 16.00, cat: '节日节令', wish: '年年高一点点，我们一起' },
{ id: 'g_festlaba', name: '腊八粥', emoji: '🥣', price: 10.00, cat: '节日节令', wish: '腊八这天，先把胃暖上' },
{ id: 'g_festjiaozi', name: '手工饺子', emoji: '🥟', price: 22.00, cat: '节日节令', wish: '一起包的，歪的也算数' },
{ id: 'g_festqingtuan', name: '青团', emoji: '🍃', price: 9.00, cat: '节日节令', wish: '把春天包进去，甜的那种' },
{ id: 'g_festgingerbread', name: '圣诞姜饼', emoji: '🍪', price: 18.00, cat: '节日节令', wish: '咬一口，冬天就甜了' },
{ id: 'g_beautylip', name: '口红', emoji: '💋', price: 128.00, cat: '美妆个护', wish: '涂上它，我多说两句好听的' },
{ id: 'g_beautyperfume', name: '香水', emoji: '🫧', price: 268.00, cat: '美妆个护', wish: '喷一点，走近了才闻得到' },
{ id: 'g_beautyfacial', name: '面膜', emoji: '🧖', price: 89.00, cat: '美妆个护', wish: '敷着别动，这十五分钟归我' },
{ id: 'g_beautysun', name: '防晒霜', emoji: '☀️', price: 78.00, cat: '美妆个护', wish: '太阳再大，也先护着你' },
{ id: 'g_beautybody', name: '身体乳', emoji: '💧', price: 68.00, cat: '美妆个护', wish: '洗完澡记得涂，滑滑的好抱' },
{ id: 'g_beautyhair', name: '护发精油', emoji: '🌿', price: 96.00, cat: '美妆个护', wish: '头发顺了，扎起来也好看' },
{ id: 'g_beautynail', name: '美甲套装', emoji: '💅', price: 68.00, cat: '美妆个护', wish: '指甲换个新颜色，给我看看' },
{ id: 'g_beautybrush', name: '化妆刷', emoji: '🖌️', price: 45.00, cat: '美妆个护', wish: '刷子在手里，你最好看' },
{ id: 'g_beautyshadow', name: '眼影盘', emoji: '🎨', price: 99.00, cat: '美妆个护', wish: '画个亮一点的，今天要出门' },
{ id: 'g_beautycotton', name: '化妆棉', emoji: '🧽', price: 12.00, cat: '美妆个护', wish: '卸干净再睡，别懒' },
{ id: 'g_bellyrub', name: '帮你揉肚子', emoji: '🫳', price: 0.00, cat: '关怀', wish: '手搓热了，揉到你不疼' },
{ id: 'g_liedown', name: '陪你躺一天', emoji: '🛋️', price: 0.00, cat: '关怀', wish: '什么都不干，就躺着陪你' },
{ id: 'g_lily', name: '百合', emoji: '🌺', price: 25.00, cat: '花束', wish: '百年好合，说的就是我们' },
{ id: 'g_carnation', name: '康乃馨', emoji: '🏵️', price: 15.00, cat: '花束', wish: '温柔的话，都包在这朵里' },
{ id: 'g_hydrangea', name: '绣球', emoji: '💮', price: 68.00, cat: '花束', wish: '一整球，圆圆满满给你' },
{ id: 'g_lotus', name: '荷花', emoji: '🪷', price: 26.00, cat: '花束', wish: '清清淡淡，也很好看' },
{ id: 'g_champagne', name: '香槟玫瑰', emoji: '🥂', price: 66.00, cat: '花束', wish: '颜色像香槟，看一眼就想庆祝' },
{ id: 'g_driedflower', name: '干花束', emoji: '🥀', price: 12.00, cat: '花束', wish: '干了也不扔，和心意一样耐放' },
{ id: 'g_ginkgo', name: '银杏叶', emoji: '🍁', price: 8.80, cat: '花束', wish: '秋天第一片，夹进你的书里' },
{ id: 'g_dandelion', name: '蒲公英', emoji: '🍃', price: 6.60, cat: '花束', wish: '吹散之前，愿望都归你' },
/* ---- 传讯增补：书籍（新分类）+ 情侣用品 / 日常用品各补几件 ---- */
{ id: 'g_bk_poem', name: '诗集', emoji: '📜', price: 32.00, cat: '书籍', wish: '一页一页念给你听，声音放轻' },
{ id: 'g_bk_old', name: '旧书', emoji: '📖', price: 18.00, cat: '书籍', wish: '扉页有别人的字，像我们也在里面' },
{ id: 'g_bk_novel', name: '小说', emoji: '📕', price: 45.00, cat: '书籍', wish: '这一本我读了三遍，还是想讲给你' },
{ id: 'g_bk_essay', name: '散文集', emoji: '📗', price: 28.00, cat: '书籍', wish: '睡前读一篇，读到你先睡着' },
{ id: 'g_bk_album', name: '画册', emoji: '🖼️', price: 68.00, cat: '书籍', wish: '颜色替你留在纸上，慢慢翻' },
{ id: 'g_bk_handbook', name: '手账书', emoji: '📒', price: 26.00, cat: '书籍', wish: '空白的地方，等你来写' },
{ id: 'g_bk_letters', name: '情书集', emoji: '💌', price: 52.00, cat: '书籍', wish: '别人写的，读着却像我们写的' },
{ id: 'g_bk_fairy', name: '童话集', emoji: '🧚', price: 22.00, cat: '书籍', wish: '小时候没人念，现在念给你' },
{ id: 'g_bk_comic', name: '漫画', emoji: '📚', price: 15.00, cat: '书籍', wish: '一口气看完的那种，别熬夜' },
{ id: 'g_bk_scifi', name: '科幻小说', emoji: '🚀', price: 38.00, cat: '书籍', wish: '去很远的地方，回来还找你' },
{ id: 'g_bk_mark', name: '书签', emoji: '🔖', price: 3.30, cat: '书籍', wish: '夹在你停下的那一页，别硬折' },
{ id: 'g_bk_magazine', name: '杂志', emoji: '🗞️', price: 12.00, cat: '书籍', wish: '封面那张图，看着像你' },
{ id: 'g_cp_slippers', name: '情侣拖鞋', emoji: '🩴', price: 26.00, cat: '情侣用品', wish: '一对，进门先换这个' },
{ id: 'g_cp_pajama', name: '情侣睡衣', emoji: '👘', price: 99.00, cat: '情侣用品', wish: '一样的睡衣，隔着两个城市一起睡' },
{ id: 'g_cp_keyring', name: '情侣钥匙扣', emoji: '🔑', price: 16.00, cat: '情侣用品', wish: '一半在我这，一半在你那' },
{ id: 'g_cp_ticket', name: '电影票根夹', emoji: '🎫', price: 18.00, cat: '情侣用品', wish: '看过的都收着，等见面一起数' },
{ id: 'g_cp_umbrella', name: '双人伞', emoji: '🌂', price: 58.00, cat: '情侣用品', wish: '够大，两个人都不淋' },
{ id: 'g_cp_calendar', name: '两个人的日历', emoji: '📅', price: 32.00, cat: '情侣用品', wish: '每一天都圈一笔，见面那天画圈' },
{ id: 'g_dl_slipper', name: '拖鞋', emoji: '🥿', price: 20.00, cat: '日常用品', wish: '回家换上，脚先松口气' },
{ id: 'g_dl_cup', name: '牙刷杯', emoji: '🥛', price: 12.00, cat: '日常用品', wish: '并排放着，像两个人都在' },
{ id: 'g_dl_detergent', name: '洗衣液', emoji: '🧼', price: 15.00, cat: '日常用品', wish: '晒过太阳的味道，替你留着' },
{ id: 'g_dl_tissue', name: '纸巾盒', emoji: '🧻', price: 9.90, cat: '日常用品', wish: '抽一张，别用手背擦眼睛' },
{ id: 'g_dl_hook', name: '挂钩', emoji: '🪝', price: 6.60, cat: '日常用品', wish: '把外套挂好，别扔在椅子上' },
{ id: 'g_dl_basket', name: '收纳篮', emoji: '🧺', price: 29.00, cat: '日常用品', wish: '乱七八糟的都收进去，房间就清爽了' }
];
const DEF_IDS = {};
DEF_GIFTS.forEach(function (g) { DEF_IDS[g.id] = 1; });
const DEF_V1_IDS = { g_rose: 1, g_sun: 1, g_stars: 1, g_tulip: 1, g_peach: 1, g_cake: 1, g_choc: 1, g_tea: 1, g_candy: 1, g_berry: 1, g_ring: 1, g_neck: 1, g_brace: 1, g_bow: 1, g_star1: 1, g_moon: 1, g_cloud: 1, g_rainbow: 1, g_meteor: 1, g_galaxy: 1, g_hug: 1, g_kiss: 1, g_night: 1, g_soup: 1, g_letter: 1, g_couplecup: 1, g_couplewear: 1, g_lock: 1, g_couavatar: 1, g_coudiary: 1, g_couframe: 1, g_cousong: 1, g_coucoin: 1, g_towel: 1, g_mug: 1, g_umbrella: 1, g_pillow: 1, g_warmer: 1, g_earphone: 1, g_notebook: 1, g_keychain: 1, g_lamp: 1, g_candle: 1 };
const DEF_V2_IDS = { g_hotpot: 1, g_sushi: 1, g_noodle: 1, g_bbq: 1, g_bfast: 1, g_juice: 1, g_chestnut: 1, g_potato: 1, g_popcorn: 1, g_train: 1, g_plane: 1, g_camp: 1, g_beach: 1, g_spring: 1, g_route: 1, g_movie: 1, g_concert: 1, g_ferris: 1, g_claw: 1, g_ktv: 1, g_icecream: 1, g_pudding: 1, g_crown: 1, g_snow: 1, g_sunset: 1, g_breeze: 1, g_wave: 1, g_milk: 1, g_massage: 1, g_wakeup: 1, g_watchtogether: 1, g_couplewatch: 1, g_coupleshoes: 1, g_scarf: 1, g_socks: 1, g_slipper: 1 };
const DEF_V3_IDS = { g_card: 1, g_blindbox: 1, g_stickers: 1, g_wordsbag: 1, g_nearby: 1, g_hands: 1, g_patpat: 1, g_unseen: 1, g_heartlink: 1, g_amulet: 1, g_courier: 1, g_dreammeet: 1, g_moonmeet: 1, g_bridge: 1, g_daisy: 1, g_cookie: 1, g_oden: 1, g_tanghulu: 1, g_starear: 1, g_picnic: 1, g_nightmarket: 1, g_boardgame: 1, g_telescope: 1, g_walk: 1, g_lullaby: 1, g_eyemask: 1, g_lipbalm: 1, g_thermos: 1, g_plant: 1, g_handcream: 1, g_soap: 1, g_wipes: 1, g_bandaid: 1, g_mask: 1, g_powerbank: 1, g_cable: 1, g_canvasbag: 1, g_hat: 1, g_gloves: 1, g_calendar: 1, g_bear: 1, g_humid: 1, g_lunchbox: 1, g_pill: 1, g_phonestand: 1, g_thermo: 1, g_clipper: 1, g_storage: 1, g_luggage: 1, g_backpack: 1, g_glasses: 1, g_vase: 1, g_chopsticks: 1, g_pen: 1, g_stickynote: 1, g_powerstrip: 1, g_wallet: 1, g_cap: 1, g_hairtie: 1, g_fan: 1, g_mousepad: 1, g_burger: 1, g_pizza: 1, g_friedchicken: 1, g_riceball: 1, g_dumplings: 1, g_crayfish: 1, g_honey: 1, g_donut: 1, g_pancake: 1, g_layerscake: 1, g_sunrise: 1, g_cycling: 1, g_roadtrip: 1, g_pottery: 1, g_puzzle: 1, g_gamenight: 1, g_listen: 1, g_photoshoot: 1, g_bathbomb: 1, g_icecube: 1, g_flashlight: 1, g_cardholder: 1, g_planet: 1, g_comet: 1, g_curry: 1, g_friedshrimp: 1, g_sandwich: 1, g_fries: 1, g_coconut: 1, g_fortune: 1, g_cupcake: 1, g_lollipop: 1, g_sundae: 1, g_cactus: 1, g_clover: 1, g_earth: 1, g_trainslow: 1, g_island: 1, g_hike: 1, g_supermarket: 1, g_darts: 1, g_musicfestival: 1, g_bowling: 1, g_cheer: 1, g_nightcall: 1, g_lovejournal: 1, g_pendant: 1, g_sponge: 1, g_pasta: 1, g_wrap: 1, g_salad: 1, g_pretzel: 1, g_mooncake: 1, g_beads: 1, g_sunglasses: 1, g_crystal: 1, g_shinystar: 1, g_partlycloudy: 1, g_rollercoaster: 1, g_sailboat: 1, g_rowboat: 1, g_taxi: 1, g_carousel: 1, g_theater: 1, g_homecook: 1, g_windchime: 1, g_contract: 1, g_coat: 1, g_dress: 1, g_pencil: 1, g_bookmark: 1, g_compass: 1, g_couchblanket: 1, g_watermelon: 1, g_lemon: 1, g_corn: 1, g_tomato: 1, g_peanut: 1, g_grape: 1, g_mango: 1, g_brooch: 1, g_rocket: 1, g_ufo: 1, g_starface: 1, g_kite: 1, g_heli: 1, g_cruise: 1, g_pingpong: 1, g_badminton: 1, g_fishing: 1, g_skating: 1, g_piano: 1, g_balloon: 1, g_camera: 1, g_radio: 1, g_mirror: 1, g_sweater: 1, g_bathset: 1, g_mosquito: 1, g_keyboard: 1, g_books: 1, g_speaker: 1, g_oatmeal: 1, g_cushion: 1, g_wallclock: 1, g_foodbox: 1, g_bunny: 1, g_teapot: 1, g_yogamat: 1, g_dumbbell: 1, g_sewing: 1, g_snackbox: 1, g_sachet: 1, g_fireworks: 1, g_billiards: 1, g_yoyo: 1, g_watercolor: 1, g_guitar: 1, g_archery: 1, g_iceskate: 1, g_sparkler: 1, g_wishbamboo: 1, g_magicwand: 1, g_surf: 1, g_snorkel: 1, g_fridgemagnet: 1, g_bellservice: 1, g_projector: 1, g_fountainpen: 1, g_partypopper: 1, g_specialdrink: 1, g_sourplum: 1, g_bubbly: 1, g_orange: 1, g_apple: 1, g_pear: 1, g_peachjuicy: 1, g_kiwi: 1, g_pineapple: 1, g_cherry: 1, g_shavedice: 1, g_coffee: 1, g_paotui: 1, g_hotdog: 1, g_bread: 1, g_croissant: 1, g_squid: 1, g_waffle: 1, g_eggtart: 1, g_mangosago: 1, g_matchalatte: 1, g_lemontea: 1, g_grapetea: 1, g_peachtea: 1, g_malatang: 1, g_spicywok: 1, g_ricechicken: 1, g_legquarter: 1, g_taco: 1, g_baguette: 1, g_bagel: 1 };
const GSTORE = (function () { try { return window.xyStore('xy-home-v2'); } catch (e) { return null; } })();
const CUSTOM_KEY = 'market-custom';
const MIGRATE_KEY = 'market-migrated';
const GIFTS_KEY = 'market-gifts'; // 旧各桌面商品库键（仅迁移读取用）
function customLoad() { try { const a = JSON.parse((GSTORE && GSTORE.get(CUSTOM_KEY)) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function customSave(a) { if (GSTORE) GSTORE.set(CUSTOM_KEY, JSON.stringify(a)); }
function customReadUnconfirmed() {
try { return !!(GSTORE && typeof GSTORE.awaitingBigKey === 'function' && GSTORE.awaitingBigKey(CUSTOM_KEY)); } catch (e) { return false; }
}
function customWriteBlocked() {
try { if (window.xyBigWriteBlocked && window.xyBigWriteBlocked(GSTORE, CUSTOM_KEY, '心意集市商品库')) return true; } catch (e) {}
return false;
}
function customAwaitBack(cb) {
try { if (GSTORE && GSTORE.requestBigKey) GSTORE.requestBigKey(CUSTOM_KEY); } catch (e) {}
try { if (GSTORE && GSTORE.whenBigKeyBack) GSTORE.whenBigKeyBack(CUSTOM_KEY, function () { try { cb(); } catch (e0) {} }); } catch (e1) {}
}
function marketRerenderBoth() {
try { if (marketPage && !marketPage.hidden) renderMarket(); } catch (e0) {}
try { const gp = document.getElementById('chat-gift-panel'); if (gp && !gp.hidden) giftPanelRerender(); } catch (e1) {}
}
function giftsLoad() {
const dead = {}, ov = {}, customs = [];
customLoad().forEach(function (c) {
if (!c || !c.id) return;
if (c.del) { dead[c.id] = 1; return; }
if (c.base) { ov[c.id] = c; return; }
customs.push(c);
});
const out = [];
DEF_GIFTS.forEach(function (g) {
if (dead[g.id]) return;
if (ov[g.id]) { const m = Object.assign({}, g, ov[g.id]); delete m.base; delete m.del; out.push(m); }
else out.push(g);
});
return out.concat(customs);
}
function deleteGift(id) { if (customWriteBlocked()) return;
const customs = customLoad();
const idx = customs.findIndex(function (x) { return x && x.id === id; });
if (DEF_IDS[id]) {
const mark = { id: id, del: 1 };
if (idx >= 0) customs[idx] = mark; else customs.push(mark);
} else {
if (idx >= 0) customs.splice(idx, 1);
}
customSave(customs);
}
const GOODS_PACK_APP = 'mochi-market-goods';
const GOODS_IMG_MAX = 1200000;   // 单件图片上限（base64 字符数，约 900KB 原图）
const GOODS_PACK_MAX = 3145728;  // 商品库总量上限（含图片）；超出的条目本次不导入，而不是撑爆本地存储
function customMine() {
return customLoad().filter(function (c) { return c && c.id && !c.del && !c.base; });
}
function goodsSig(g) {
const img = String((g && g.img) || '');
return [g && g.name, g && g.price, g && g.cat, g && g.emoji, img.length, img.slice(0, 48), img.slice(-24)].join('\u0001');
}
function freshGid(used) {
let id;
do { id = 'g_custom_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7); } while (used[id]);
return id;
}
function cleanGoods(x) {
if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
if (x.del || x.base) return null;
const name = String(x.name == null ? '' : x.name).replace(/\s+/g, ' ').trim().slice(0, 20);
if (!name) return null;
const price = Math.round(Math.max(0, Math.min(99999999, Number(x.price) || 0)) * 100) / 100;
const cat = CATS.indexOf(String(x.cat || '')) >= 0 ? String(x.cat) : '关怀';
const emoji = String(x.emoji == null ? '' : x.emoji).trim().slice(0, 8) || '🎁';
const wish = String(x.wish == null ? '' : x.wish).trim().slice(0, 60) || '送给你';
let img = String(x.img == null ? '' : x.img);
if (!/^data:image\//i.test(img) || img.length > GOODS_IMG_MAX) img = ''; // 只收本地上传的内嵌图，外链/超大图丢弃
const id = /^g_custom_[A-Za-z0-9_]+$/.test(String(x.id || '')) ? String(x.id) : '';
return { id: id, name: name, emoji: emoji, img: img, price: price, cat: cat, wish: wish };
}
function goodsFromPack(data) {
if (!data || typeof data !== 'object') return null;
let arr = null;
if (Array.isArray(data)) arr = data;
else if (Array.isArray(data.goods)) arr = data.goods;
else if (Array.isArray(data.items)) arr = data.items;
else if (data.keys && typeof data.keys === 'object' && !Array.isArray(data.keys)) {
const raw = data.keys['xy-home-v2:market-custom'];
if (Array.isArray(raw)) arr = raw;
else if (typeof raw === 'string') { try { const p = JSON.parse(raw); if (Array.isArray(p)) arr = p; } catch (e) {} }
}
return (arr && arr.length) ? arr : null;
}
function mergeGoods(existing, incoming) {
const list = existing.slice();
const byId = Object.create(null), bySig = Object.create(null);
list.forEach(function (c, i) {
if (!c || !c.id) return;
byId[c.id] = i;
if (!c.del && !c.base) bySig[goodsSig(c)] = i;
});
let added = 0, updated = 0, skipped = 0, bad = 0, over = 0, bytes = 0;
try { bytes = JSON.stringify(list).length; } catch (e) { bytes = 0; }
incoming.forEach(function (raw) {
const g = cleanGoods(raw);
if (!g) { bad++; return; }
const sig = goodsSig(g);
if (sig in bySig) { skipped++; return; }
const at = g.id ? byId[g.id] : undefined;
const hit = (at != null && list[at] && !list[at].del && !list[at].base && String(list[at].name) === g.name) ? at : -1;
let item = g;
if (hit < 0) {
item = Object.assign({}, g);
if (!item.id || byId[item.id] != null) item.id = freshGid(byId);
}
let size = 0;
try { size = JSON.stringify(item).length; } catch (e) { size = 0; }
if (bytes + size > GOODS_PACK_MAX) { over++; return; }
bytes += size;
if (hit < 0) { list.push(item); byId[item.id] = list.length - 1; bySig[sig] = list.length - 1; added++; }
else { list[hit] = item; bySig[sig] = hit; updated++; }
});
return { list: list, added: added, updated: updated, skipped: skipped, bad: bad, over: over };
}
function migrateMarketGlobal(setMark) {
if (!GSTORE || GSTORE.get(MIGRATE_KEY)) return; if (customReadUnconfirmed()) return; // #1488 读不全＝这一跑既不并也不落标记，restore-done 再来一趟
const customs = customLoad();
const seen = {};
customs.forEach(function (c) { if (c && c.id) { seen[c.id] = 1; if (c.del) seen['del:' + c.id] = 1; } });
let changed = false;
const contacts = (window.getContacts && window.getContacts()) || [{ id: 'default' }];
contacts.forEach(function (c) {
let raw = null;
try { raw = window.storeFor(c.id).get(GIFTS_KEY); } catch (e) {}
if (raw == null || raw === '') return;
let arr = null;
try { arr = JSON.parse(raw); } catch (e) { return; }
if (!Array.isArray(arr) || !arr.length) return;
const ids = {};
arr.forEach(function (g) { if (g && g.id) ids[g.id] = 1; });
arr.forEach(function (g) {
if (!g || !g.id || String(g.id).indexOf('g_custom_') !== 0 || seen[g.id]) return;
seen[g.id] = 1;
customs.push({ id: g.id, name: g.name, emoji: g.emoji, img: g.img || '', price: g.price, cat: g.cat, wish: g.wish });
changed = true;
});
DEF_GIFTS.forEach(function (d) {
if (!DEF_V1_IDS[d.id]) return;
if (ids[d.id] || seen['del:' + d.id]) return;
seen['del:' + d.id] = 1;
customs.push({ id: d.id, del: 1 });
changed = true;
});
});
if (changed || setMark) customSave(customs);
if (setMark) GSTORE.set(MIGRATE_KEY, '1');
}
function rescueBatch(ids, mark) {
if (!GSTORE || GSTORE.get(mark)) return; if (customReadUnconfirmed()) return; // #1488 同款：空读不清标不发号
const customs = customLoad();
let changed = false;
for (let i = customs.length - 1; i >= 0; i--) {
const c = customs[i];
if (c && c.del && ids[c.id]) { customs.splice(i, 1); changed = true; }
}
if (changed) customSave(customs);
GSTORE.set(mark, '1');
}
function rescueNewDefaults() {
rescueBatch(DEF_V2_IDS, 'market-migrated-v2');
rescueBatch(DEF_V3_IDS, 'market-migrated-v3');
}
const BOX_KEY = 'giftbox-items';
function boxLoad() { try { const s = store(); if (!s) return []; return JSON.parse(s.get(BOX_KEY) || '[]'); } catch (e) { return []; } }
function boxSave(a) { const s = store(); if (s) s.set(BOX_KEY, JSON.stringify(a)); }
let _boxMeta = null;
function boxMetaInvalidate() { _boxMeta = null; }
const GIFT_REPLY_DUP_MS = 1000;
const GIFT_REPLY_TA_DUP_MS = 10 * 60 * 1000;
function boxReplyDupWindow(who) { return who === 'me' ? GIFT_REPLY_DUP_MS : GIFT_REPLY_TA_DUP_MS; }
function boxDedupeReplies(list) {
if (!Array.isArray(list)) return [];
const out = [];
for (let i = 0; i < list.length; i++) {
const r = list[i];
if (!r) continue;
const prev = out.length ? out[out.length - 1] : null;
if (prev && prev.who === r.who && String(prev.text) === String(r.text) &&
Math.abs((Number(prev.ts) || 0) - (Number(r.ts) || 0)) <= boxReplyDupWindow(r.who)) continue;
out.push(r);
}
return out;
}
function boxMetaMap() {
if (_boxMeta) return _boxMeta;
const m = {};
try {
const list = boxLoad();
if (Array.isArray(list)) list.forEach(function (it) {
if (!it || !it.id) return;
m[it.id] = { claimed: it.claimed === 0 ? 0 : (it.claimed === 1 ? 1 : null), replies: boxDedupeReplies(it.replies) };
});
} catch (e) {}
_boxMeta = m;
return m;
}
window.giftGiftMeta = function (boxId) {
if (!boxId) return null;
try { return boxMetaMap()[boxId] || null; } catch (e) { return null; }
};
const WL_MY_KEY = 'gift-wishlist';
const WL_TA_KEY = 'gift-wishlist-ta';
const WL_SETTINGS_KEY = 'market-wl-settings';
const WL_MAX = 30;
function clampPct(v, def) { const n = Math.round(Number(v)); return (n >= 0 && n <= 100) ? n : def; }
function clampCount(v, def, max) { const n = Math.floor(Number(v)); return (n >= 0 && n <= max) ? n : def; }
function clampMode(v, def) { const n = Math.round(Number(v)); return (n === 0 || n === 1 || n === 2) ? n : def; }
const GIFT_REPLY_MODES = [{ label: '系统预设话术', value: 0 }, { label: '像正常聊天一样回复', value: 1 }, { label: '混合', value: 2 }];
function giftReplyModeLabel(v) {
const n = clampMode(v, 1);
for (let i = 0; i < GIFT_REPLY_MODES.length; i++) { if (GIFT_REPLY_MODES[i].value === n) return GIFT_REPLY_MODES[i].label; }
return '像正常聊天一样回复';
}
const WL_VER = 2;
function wlSettingsRaw() {
try { return JSON.parse((GSTORE && GSTORE.get(WL_SETTINGS_KEY)) || '') || null; } catch (e) { return null; }
}
function wlSettings() {
const s = wlSettingsRaw() || {};
return { wlVer: WL_VER, giftInOn: s.giftInOn === 0 ? 0 : 1, giftInPct: clampPct(s.giftInPct, 5), wlOn: s.wlOn === 0 ? 0 : 1, wlBuyPct: clampPct(s.wlBuyPct, 20), wlAddPct: clampPct(s.wlAddPct, 15), wishChatOn: s.wishChatOn === 0 ? 0 : 1, wishChatPct: clampPct(s.wishChatPct, 60), wishChatDayMax: clampCount(s.wishChatDayMax, 3, 20), selfOn: s.selfOn === 0 ? 0 : 1, selfPct: clampPct(s.selfPct, 10), selfChatOn: s.selfChatOn === 0 ? 0 : 1, giftReplyOn: s.giftReplyOn === 0 ? 0 : 1, giftReplyPct: clampPct(s.giftReplyPct, 60), giftReplyMode: clampMode(s.giftReplyMode, 1) };
}
function wlSettingsSave(st) { if (GSTORE) GSTORE.set(WL_SETTINGS_KEY, JSON.stringify(st)); }
function wlSettingsUpgrade() {
if (!GSTORE) return false;
const raw = wlSettingsRaw();
if (!raw || raw.wlVer === WL_VER) return false;
const next = Object.assign({}, raw, { wlVer: WL_VER });
const revived = raw.giftInOn === 0;
if (revived) next.giftInOn = 1;
wlSettingsSave(next);
return revived;
}
let wlReviveNotified = false;
function wlUpgradeAndNotify() {
let revived = false;
try { revived = wlSettingsUpgrade(); } catch (e) {}
if (!revived || wlReviveNotified) return;
wlReviveNotified = true;
setTimeout(function () { try { toast('「TA 送我礼物」已重新开启（旧版设置遗留关闭），可在「心意集市设置」里调整'); } catch (e) {} }, 6000);
}
function wishSnap(g) { return { giftId: g.id, name: g.name, emoji: g.emoji, img: g.img || '', price: g.price, cat: g.cat, wish: g.wish || '送给你', tm: Date.now() }; }
function wishLoad(key) { try { const s = store(); if (!s) return []; const a = JSON.parse(s.get(key) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function wishSave(key, a) { const s = store(); if (s) s.set(key, JSON.stringify(a)); if (key === WL_TA_KEY) _taWishIds = null; }
let _taWishIds = null;
let _taWishIdsFor = '';
function taWishIdsFor() {
try { return (window.activePrefix ? window.activePrefix() : '') || String(window.__activeCid || ''); } catch (e) { return ''; }
}
function taWishIds() {
const tag = taWishIdsFor();
if (!_taWishIds || _taWishIdsFor !== tag) {
const ids = new Set();
wishLoad(WL_TA_KEY).forEach(function (x) { if (x && x.giftId) ids.add(x.giftId); });
_taWishIds = ids;
_taWishIdsFor = tag;
}
return _taWishIds;
}
function wishMyHas(id) { return wishLoad(WL_MY_KEY).some(function (x) { return x.giftId === id; }); }
function wishMyAdd(g) {
const a = wishLoad(WL_MY_KEY);
if (a.some(function (x) { return x.giftId === g.id; })) return false;
a.unshift(wishSnap(g));
wishSave(WL_MY_KEY, a.slice(0, WL_MAX));
return true;
}
function wishTaRemove(id) { wishSave(WL_TA_KEY, wishLoad(WL_TA_KEY).filter(function (x) { return x.giftId !== id; })); try { if (window.chatWishSettled) window.chatWishSettled(id); } catch (e) {} }
const WL_TA_SEEN_KEY = 'gift-wishlist-ta-seen';
function taWishUnread() {
const list = wishLoad(WL_TA_KEY);
const newest = list.reduce(function (m, x) { return Math.max(m, Number(x && x.tm) || 0); }, 0);
try {
const s = store(); if (!s) return 0;
const raw = s.get(WL_TA_SEEN_KEY);
if (raw === null) { s.set(WL_TA_SEEN_KEY, String(newest)); return 0; }
const seen = Number(raw) || 0;
return list.filter(function (x) { return (Number(x && x.tm) || 0) > seen; }).length;
} catch (e) { return 0; }
}
function taWishMarkSeen() { try { const s = store(); if (s) s.set(WL_TA_SEEN_KEY, String(Date.now())); } catch (e) {} }
function wishChatPush(gift) {
try {
if (!gift || !gift.id || !window.chatAddGift) return false;
if (window.chatRateLimitFull && window.chatRateLimitFull()) return false;
const wishText = '想要「' + (gift.name || '这个') + '」';
window.chatAddGift({
side: 'in', special: 'wish',
text: wishText,
wishGiftId: gift.id, wishGiftName: gift.name, wishGiftEmoji: gift.emoji,
wishGiftImg: gift.img || '', wishGiftPrice: gift.price, wishGiftCat: gift.cat,
wishGiftWish: gift.wish || '送给你', wishTs: Date.now()
});
try {
if (window.bgLateCatchup && window.bgLateCatchup() && window.bgNotifyCheck) {
const cp = document.getElementById('page-chat');
if (!(cp && !cp.hidden)) window.bgNotifyCheck(wishText, Date.now(), { name: partnerName() + '的心愿', late: true, kind: 'wish' });
}
} catch (e) {}
return true;
} catch (e) { return false; }
}
window.giftTaWishHas = function (id) { try { return taWishIds().has(id); } catch (e) { return true; } };
window.giftBuyFromWishCard = function (rec, done) {
if (!rec || !rec.wishGiftId) return false;
if (!taWishIds().has(rec.wishGiftId)) { toast(partnerName() + ' 的心愿单里已经没有这件啦'); return false; }
openBuyDialog({
id: rec.wishGiftId, name: rec.wishGiftName || '礼物', emoji: rec.wishGiftEmoji || '🎁',
img: rec.wishGiftImg || '', price: Number(rec.wishGiftPrice || 0), cat: rec.wishGiftCat || '',
wish: rec.wishGiftWish || '送给你'
}, { fromTaWish: true, onDone: done });
return true;
};
function cardPool() {
const pool = [];
try {
const d = window.DEFAULT_CARD_DATA;
const off = window.isDefaultCardOff;
if (d && d.main) {
d.main.forEach(function (c) {
if (c && c[1]) c[1].forEach(function (x) { if (x && !(off && off('main', x))) pool.push(x); });
});
}
} catch (e) {}
return pool;
}
window.__giftCardPool = function () { try { return cardPool(); } catch (e) { return []; } };
function taWish(gift) {
let wish = (gift && gift.wish) || '送给你';
const pool = cardPool();
if (pool.length && Math.random() < 0.6) {
const n = 1 + Math.floor(Math.random() * 5);
const extras = [];
for (let i = 0; i < n; i++) extras.push(pick(pool));
if (extras.length) wish += ' ' + extras.join(' ');
}
return wish;
}
function boxEntry(gift, side, wish) {
const e = { id: 'gb_' + Date.now() + '_' + Math.floor(Math.random() * 1000), giftId: gift.id, name: gift.name, emoji: gift.emoji, img: gift.img || '', price: gift.price, cat: gift.cat, wish: wish, side: side, tm: Date.now(), replies: [] };
if (side === 'in') e.claimed = 0;
return e;
}
function recordBox(gift, side, wish) {
const box = boxLoad();
const entry = boxEntry(gift, side, wish);
box.unshift(entry);
boxSave(box);
boxMetaInvalidate();
return entry;
}
window.recordGiftBox = recordBox;
function boxStoreFor(cid) {
const id = cid || 'default';
const isDefault = id === 'default';
const nsStore = window.xyStore ? window.xyStore('xy-home-v2:' + id) : null;
return {
get: function (k) {
let v = null;
try { v = nsStore.get(k); } catch (e) {}
if (v === null && isDefault && GSTORE) { try { v = GSTORE.get(k); } catch (e) {} }
return v;
},
set: function (k, v) {
try { nsStore.set(k, v); } catch (e) {}
if (isDefault && GSTORE) { try { GSTORE.remove(k); } catch (e) {} }
}
};
}
function recordBoxAt(cid, gift, side, wish) {
const s = boxStoreFor(cid);
let box = [];
try { box = JSON.parse(s.get(BOX_KEY) || '[]'); } catch (e) { box = []; }
if (!Array.isArray(box)) box = [];
const entry = boxEntry(gift, side, wish);
box.unshift(entry);
s.set(BOX_KEY, JSON.stringify(box));
boxMetaInvalidate();
return entry;
}
function boxAttachReply(cid, boxId, who, text) {
if (!boxId || !text) return false;
const s = boxStoreFor(cid);
let box = [];
try { box = JSON.parse(s.get(BOX_KEY) || '[]'); } catch (e) { box = []; }
if (!Array.isArray(box)) return false;
for (let i = 0; i < box.length; i++) {
const it = box[i];
if (it && it.id === boxId) {
if (!Array.isArray(it.replies)) it.replies = [];
it.replies = boxDedupeReplies(it.replies);
it.replies.push({ who: who === 'me' ? 'me' : 'ta', text: String(text), ts: Date.now() });
try { s.set(BOX_KEY, JSON.stringify(box)); } catch (e2) {}
boxMetaInvalidate();
return true;
}
}
return false;
}
window.giftBoxAttachReply = function (boxId, who, text, cid) {
try { return boxAttachReply(cid || (window.__activeCid || 'default'), boxId, who, text); } catch (e) { return false; }
};
function boxMarkClaimed(cid, boxId) {
if (!boxId) return false;
const s = boxStoreFor(cid);
let box = [];
try { box = JSON.parse(s.get(BOX_KEY) || '[]'); } catch (e) { box = []; }
if (!Array.isArray(box)) return false;
for (let i = 0; i < box.length; i++) {
const it = box[i];
if (it && it.id === boxId) {
it.claimed = 1;
try { s.set(BOX_KEY, JSON.stringify(box)); } catch (e2) {}
boxMetaInvalidate();
return true;
}
}
return false;
}
window.giftBoxMarkClaimed = function (boxId, cid) {
try { return boxMarkClaimed(cid || (window.__activeCid || 'default'), boxId); } catch (e) { return false; }
};
window.giftBoxLiveRefresh = function () {
try { if (giftboxPage && !giftboxPage.hidden) renderBox(); } catch (e) {}
};
const GIFT_REPLY_GENERIC = ['哇，谢谢亲爱的～', '你怎么知道我想要这个！', '收到啦，超喜欢❤', '破费啦，我好好收着', '嘿嘿，被你宠到了', '这份我喜欢，收下啦', '已经摆进心意柜最上层了'];
const GIFT_REPLY_WISH = ['我的心愿被你实现啦！', '真的买下啦…说好不让你乱花钱的', '许愿时没想过真能收到，谢谢～', '心愿单少了一件，开心值满格', '你记得我的心愿，这个最戳我'];
function boxReplyDup(cid, boxId, who, text) {
if (!boxId || !text) return false;
try {
const s = boxStoreFor(cid);
let box = []; try { box = JSON.parse(s.get(BOX_KEY) || '[]'); } catch (e) { return false; }
if (!Array.isArray(box)) return false;
const want = who === 'me' ? 'me' : 'ta';
for (let i = 0; i < box.length; i++) {
const it = box[i];
if (!it || it.id !== boxId) continue;
const list = boxDedupeReplies(it.replies);
const last = list.length ? list[list.length - 1] : null;
if (last && last.who === want && String(last.text) === String(text) &&
Math.abs(Date.now() - (Number(last.ts) || 0)) <= boxReplyDupWindow(want)) return true;
return false;
}
} catch (e) {}
return false;
}
function deliverGiftReply(cid, chatRec, txt, useChatStyle) {
if (!txt) return false;
const boxId = chatRec && chatRec.giftBoxId;
const sameDesk = (window.__activeCid || 'default') === cid;
if (boxId && boxReplyDup(cid, boxId, 'ta', txt)) return false;   // 这次投递已经投过 → 连聊天那条一起吞
var wrote = false;
if (sameDesk && window.chatGiftAttachReplyTo && chatRec) {
try { wrote = window.chatGiftAttachReplyTo(cid, chatRec.ts, 'ta', txt, chatRec) === true; } catch (eRA) {}
}
try { if (!wrote && boxId) wrote = boxAttachReply(cid, boxId, 'ta', txt) === true; } catch (eRB) {}
if (!wrote && !sameDesk && window.chatGiftAttachReplyTo && chatRec) {
try { window.chatGiftAttachReplyTo(cid, chatRec.ts, 'ta', txt, chatRec); } catch (eRD) {}
}
try { if (boxId && sameDesk && window.giftBoxLiveRefresh) window.giftBoxLiveRefresh(); } catch (eRC) {}
if (sameDesk) {
if (useChatStyle && window.chatAddInTyped) window.chatAddInTyped(txt, { silent: true });
else if (window.chatAddIn) window.chatAddIn(txt, { silent: true });
} else if (window.chatAppendDeskRec) {
window.chatAppendDeskRec(cid, { side: 'in', text: txt });
}
return true;
}
window.__giftDeliverReply = function (cid, chatRec, txt, useChatStyle) {
try { return deliverGiftReply(cid || (window.__activeCid || 'default'), chatRec, txt, useChatStyle); } catch (e) { return false; }
};
function giftReplyFeedback(gift, chatRec) {
const st = wlSettings();
if (!st.giftReplyOn) return;
if (Math.random() * 100 >= clampPct(st.giftReplyPct, 60)) return;
let satisfied = false;
try { satisfied = taWishIds().has(gift.id); } catch (e) {}
const preset = function () { return pick(satisfied ? GIFT_REPLY_WISH : GIFT_REPLY_GENERIC); };
const mode = clampMode(st.giftReplyMode, 1);
const useChatStyle = mode === 1 || (mode === 2 && Math.random() < 0.4);
const cid = window.__activeCid || 'default';
setTimeout(function () {
try {
let txt = '';
if (useChatStyle && window.genChatStyleReply) txt = String(window.genChatStyleReply() || '').trim();
if (!txt) txt = preset();
if (!txt) return;
deliverGiftReply(cid, chatRec, txt, useChatStyle);
} catch (e) {}
}, randInt(900, 2400));
}
function buyAndSend(gift, side, wish) {
const priceFen = Math.round((gift.price || 0) * 100);
const w = walletGet();
if (side === 'out') { w.myBalance -= priceFen; }
else { w.systemBalance -= priceFen; }
walletSet(w);
/* 传讯：市集下单后自动记一笔账（只有「我送出去」才算我的支出，TA 送我的不记） */
try { if (window.cxAccountHook) window.cxAccountHook(gift, side, wish); } catch (eAcc) {}
const rec = { side: side, special: 'gift', rateAllow: true, giftId: gift.id, giftName: gift.name, giftEmoji: gift.emoji, giftImg: gift.img || '', giftPrice: gift.price, giftWish: wish, giftCat: gift.cat, ts: Date.now() };
const entry = recordBox(gift, side, wish);
if (entry && entry.id) rec.giftBoxId = entry.id;
if (window.chatAddGift) window.chatAddGift(rec); else if (window.chatAddIn) window.chatAddIn('', { special: 'gift' });
if (window.logFish) window.logFish();
if (side === 'out') giftReplyFeedback(gift, rec);
return true;
}
const AUTO_DAILY_PREFIX = 'ml2_gift_daily_';
const SELF_DAILY_PREFIX = 'ml2_selfbuy_daily_';
const WISHCHAT_DAILY_PREFIX = 'ml2_wishchat_daily_';
function dayCount(prefix) { const s = store(); return Number(s && s.get(prefix + todayKey())) || 0; }
function dayIncr(prefix) { const s = store(); if (s) s.set(prefix + todayKey(), String(dayCount(prefix) + 1)); }
function deliverInGift(cid, gift, wish, delayMs) {
setTimeout(function () {
try {
const rec = { side: 'in', special: 'gift', rateAllow: true, giftId: gift.id, giftName: gift.name, giftEmoji: gift.emoji, giftImg: gift.img || '', giftPrice: gift.price, giftWish: wish, giftCat: gift.cat, ts: Date.now() };
if ((window.__activeCid || 'default') === cid) {
const entry = recordBox(gift, 'in', wish);
if (entry && entry.id) rec.giftBoxId = entry.id;
if (window.chatAddGift) window.chatAddGift(rec);
} else {
const entryAt = recordBoxAt(cid, gift, 'in', wish);
if (entryAt && entryAt.id) rec.giftBoxId = entryAt.id;
if (window.chatAppendDeskRec) window.chatAppendDeskRec(cid, rec);
}
if (window.logFish) window.logFish();
} catch (e) {}
}, delayMs);
}
window.maybeAutoGift = function () {
if (window.nightModeActive && window.nightModeActive()) return;
const st = wlSettings();
const myCid = window.__activeCid || 'default';
const giftCapped = dayCount(AUTO_DAILY_PREFIX) >= 3;
const selfCapped = dayCount(SELF_DAILY_PREFIX) >= 3;
const gifts = giftsLoad(); if (!gifts.length) return;
if (window.chatRateLimitFull && window.chatRateLimitFull()) return;
if (st.wlOn && st.giftInOn && !giftCapped) {
const myWl = wishLoad(WL_MY_KEY);
if (myWl.length && Math.random() * 100 < st.wlBuyPct) {
const item = pick(myWl);
wishSave(WL_MY_KEY, myWl.filter(function (x) { return x.giftId !== item.giftId; }));
const w1 = walletGet();
w1.systemBalance -= Math.round((item.price || 0) * 100); walletSet(w1);
dayIncr(AUTO_DAILY_PREFIX);
deliverInGift(myCid, Object.assign({}, item, { id: item.giftId }), item.wish, randInt(1500, 4000));
return;
}
}
if (st.selfOn && !selfCapped && Math.random() * 100 < st.selfPct) {
const w0 = walletGet();
const affordable0 = gifts.filter(function (g) { return Math.round((g.price || 0) * 100) <= w0.systemBalance; });
const gift0 = pick(affordable0.length ? affordable0 : gifts);
const wish0 = gift0.wish || '送给自己';
w0.systemBalance -= Math.round((gift0.price || 0) * 100); walletSet(w0);
dayIncr(SELF_DAILY_PREFIX);
setTimeout(function () {
const chatRec = { side: 'in', special: 'gift', rateAllow: true, giftId: gift0.id, giftName: gift0.name, giftEmoji: gift0.emoji, giftImg: gift0.img || '', giftPrice: gift0.price, giftWish: wish0, giftCat: gift0.cat, giftSelf: 1, ts: Date.now() };
if ((window.__activeCid || 'default') === myCid) {
const entrySelf = recordBox(gift0, 'self', wish0);
if (entrySelf && entrySelf.id) chatRec.giftBoxId = entrySelf.id; // #985：卡片与心意柜互指（同 buyAndSend）
if (st.selfChatOn && window.chatAddGift) window.chatAddGift(chatRec);
else toast(partnerName() + ' 给自己买了「' + gift0.name + '」，收进了 TA 的心意柜');
} else {
const entrySelfAt = recordBoxAt(myCid, gift0, 'self', wish0);
if (entrySelfAt && entrySelfAt.id) chatRec.giftBoxId = entrySelfAt.id;
if (st.selfChatOn && window.chatAppendDeskRec) window.chatAppendDeskRec(myCid, chatRec);
}
}, randInt(1500, 4000));
return;
}
if (st.wlOn && Math.random() * 100 < st.wlAddPct) {
const taWl = wishLoad(WL_TA_KEY);
const has = {};
taWl.forEach(function (x) { has[x.giftId] = 1; });
const poolW = gifts.filter(function (g) { return !has[g.id]; });
if (poolW.length) {
const giftW = pick(poolW);
taWl.unshift(wishSnap(giftW));
wishSave(WL_TA_KEY, taWl.slice(0, WL_MAX));
const quotaLeft = dayCount(WISHCHAT_DAILY_PREFIX) < st.wishChatDayMax;
const pushed = !!(quotaLeft && st.wishChatOn && Math.random() * 100 < st.wishChatPct && wishChatPush(giftW));
if (pushed) dayIncr(WISHCHAT_DAILY_PREFIX);
else if (quotaLeft) toast(partnerName() + ' 把「' + giftW.name + '」加进了 TA 的心愿单\n市集下方「☆ 心愿单」可查看');
try { syncWishBadge(); } catch (e) {}
return;
}
}
if (giftCapped) return;
if (!st.giftInOn) return; // 总开关关闭＝禁止 TA 送我礼物（此开关的显式状态由 #585 wlSettingsUpgrade 迁移保证）
if (Math.random() * 100 >= st.giftInPct) return;
const w = walletGet();
const affordable = gifts.filter(function (g) { return Math.round((g.price || 0) * 100) <= w.systemBalance; });
const pool = affordable.length ? affordable : gifts;
const gift = pick(pool);
const wish = taWish(gift);
const priceFen = Math.round((gift.price || 0) * 100);
w.systemBalance -= priceFen; walletSet(w); dayIncr(AUTO_DAILY_PREFIX);
deliverInGift(myCid, gift, wish, randInt(1500, 4000));
};
function openBuyDialog(gift, opts) {
opts = opts || {};
if (!window.openTCPanel) { toast('稍后再试'); return; }
const catColor = CAT_COLOR[gift.cat] || '#f5f3fa';
const html =
'<div class="gb-preview" style="background:linear-gradient(160deg,' + catColor + ',var(--card-bg,#fff));">' +
'<div class="gb-emoji">' + giftMedia(gift, 'gb-emoji-img') + '</div>' +
'<div class="gb-name">' + esc(gift.name) + '</div>' +
'<div class="gb-price">¥' + Number(gift.price || 0).toFixed(2) + '</div>' +
'<div class="gb-desc">' + esc(gift.wish || '送给你') + '</div>' +
'</div>' +
'<div class="gb-wish-row">' +
'<div class="gb-wish-label">写给 ' + esc(partnerName()) + ' 的话</div>' +
'<textarea class="gb-wish" id="gb-wish" placeholder="写一句心意" maxlength="60">' + esc(gift.wish || '') + '</textarea>' +
'</div>' +
'<div class="gb-actions">' +
'<button class="gb-cancel" id="gb-cancel" type="button">取消</button>' +
(opts.fromTaWish ? '' : '<button class="gb-wishbtn" id="gb-wishbtn" type="button">' + (wishMyHas(gift.id) ? '✓ 已在心愿单' : '♡ 加入心愿单') + '</button>') +
'<button class="gb-ok" id="gb-ok" type="button">送给 ' + esc(partnerName()) + '</button>' +
'</div>' +
'<div class="gb-tiny">' + (
opts.fromTaWish
? '这是 ' + esc(partnerName()) + ' 心愿单里的礼物，送出后自动从 TA 的心愿单移除，礼物进 TA 的心意柜'
: (taWishIds().has(gift.id) // #588：同上，走记忆化集合
? esc(partnerName()) + ' 正许愿想要这件——买下送出即心愿兑现，自动从 TA 的心愿单移除'
: (wlSettings().giftInOn ? '加入心愿单只是许愿不花钱——' + esc(partnerName()) + ' 可能会买下它送你' : '加入心愿单只是许愿不花钱'))
) + '</div>';
window.openTCPanel(esc(gift.emoji) + ' ' + esc(gift.name), html);
const wishEl = document.getElementById('gb-wish');
const okBtn = document.getElementById('gb-ok');
const cancelBtn = document.getElementById('gb-cancel');
const wishBtn = document.getElementById('gb-wishbtn');
if (wishBtn) wishBtn.addEventListener('click', function () {
if (!wishMyAdd(gift)) { toast('已在心愿单里啦'); return; }
wishBtn.textContent = '✓ 已在心愿单';
toast('已加入我的心愿单');
});
let sentOnce = false;
if (okBtn) okBtn.addEventListener('click', function () {
if (sentOnce) return;
const wish = (wishEl && wishEl.value || '').trim() || (gift.wish || '心意');
sentOnce = true;
if (buyAndSend(gift, 'out', wish)) {
wishTaRemove(gift.id);
closeTc(); if (!chatOnScreen()) toast('已送出');
if (opts.onDone) { try { opts.onDone(); } catch (e) {} }
}
});
if (cancelBtn) cancelBtn.addEventListener('click', closeTc);
}
let wishTab = 'my';
function wishRowHtml(it, mode) {
const col = CAT_COLOR[it.cat] || '#f5f3fa';
const act = mode === 'my'
? '<button class="wish-act del" data-wdel="' + esc(it.giftId) + '" type="button">移除</button>'
: '<button class="wish-act" data-wbuy="' + esc(it.giftId) + '" type="button">送 TA</button>';
return '<div class="wish-item">' +
'<div class="wish-emoji" style="background:' + col + ';">' + giftMedia(it, 'wish-img') + '</div>' +
'<div class="wish-info">' +
'<div class="wish-name">' + esc(it.name) + '</div>' +
'<div class="wish-price">¥' + Number(it.price || 0).toFixed(2) + '</div>' +
'<div class="wish-wish">"' + esc(it.wish || '送给你') + '"</div>' +
'</div>' + act +
'</div>';
}
function renderWishPanel() {
if (!window.openTCPanel) { toast('稍后再试'); return; }
const my = wishLoad(WL_MY_KEY);
const ta = wishLoad(WL_TA_KEY);
const taNew = taWishUnread();
const list = wishTab === 'my' ? my : ta;
const stG = wlSettings();
const hint = wishTab === 'my'
? (taNew ? '有 ' + taNew + ' 条是 ' + esc(partnerName()) + ' 新许的愿——点上方「' + esc(partnerName()) + ' 的心愿单」这一栏看。\n' : '')
+ (stG.giftInOn
? '在市集点开商品选「加入心愿单」即可许愿（不花钱）。' + esc(partnerName()) + ' 会按概率买下送你，礼物进「心意柜-收到的」并从心愿单移除；概率在「心意集市和心意柜设置」里可调。'
: '在市集点开商品选「加入心愿单」即可许愿（不花钱）。「TA 送我礼物」总开关当前关闭，TA 不会买下心愿；想恢复去「心意集市和心意柜设置」打开。')
: '这里是 ' + esc(partnerName()) + ' 许的愿望（TA 逛市集时也会按概率把想要的加进来，并有概率把这份心愿发一张卡片到聊天提醒你）。点「送 TA」买下送出：礼物进聊天和 TA 的心意柜-收到的，并自动从心愿单移除；市集里 TA 正许愿的商品也会标出来。';
const emptyTxt = wishTab === 'my'
? '心愿单还是空的<br>去心意市集挑一件，点「加入心愿单」'
: (esc(partnerName()) + ' 还没许愿<br>TA 逛市集时会自己加进来');
const html =
'<div class="wish-tabs">' +
'<button class="wish-tab' + (wishTab === 'my' ? ' sel' : '') + '" data-wtab="my" type="button">我的心愿单 (' + my.length + ')</button>' +
'<button class="wish-tab' + (wishTab === 'ta' ? ' sel' : '') + '" data-wtab="ta" type="button">' + esc(partnerName()) + ' 的心愿单 (' + ta.length + ')' + (taNew ? '<i class="wish-badge">' + taNew + '</i>' : '') + '</button>' +
'</div>' +
'<div class="wish-hint">' + hint + '</div>' +
(list.map(function (it) { return wishRowHtml(it, wishTab); }).join('') || '<div class="gift-empty">' + emptyTxt + '</div>') +
'<div class="gs-help">【使用说明】<br>· 心愿单只是许愿，不花钱；TA 按概率买下送你后自动移除。<br>· 「TA 的心愿单」里的礼物可点「送 TA」买下送出（正常聊天送礼 + 心意柜记录）。<br>· TA 的相关行为可在「心意集市和心意柜设置」里开关与自定义概率。</div>';
window.openTCPanel('心愿单', html);
if (wishTab === 'ta') { taWishMarkSeen(); try { syncWishBadge(); } catch (e) {} }
document.querySelectorAll('#tc-body [data-wtab]').forEach(function (b) {
b.addEventListener('click', function () { wishTab = b.dataset.wtab; renderWishPanel(); });
});
document.querySelectorAll('#tc-body [data-wdel]').forEach(function (b) {
b.addEventListener('click', function () {
wishSave(WL_MY_KEY, wishLoad(WL_MY_KEY).filter(function (x) { return x.giftId !== b.dataset.wdel; }));
renderWishPanel();
});
});
document.querySelectorAll('#tc-body [data-wbuy]').forEach(function (b) {
b.addEventListener('click', function () {
const it = ta.find(function (x) { return x.giftId === b.dataset.wbuy; });
if (!it) return;
closeTc();
openBuyDialog(Object.assign({}, it, { id: it.giftId }), { fromTaWish: true });
});
});
}
function openGiftSettings() {
if (!window.openTCPanel) { toast('稍后再试'); return; }
const st = wlSettings();
const html =
'<div class="gs-row"><div class="gs-lab">TA 送我礼物<span class="gs-sub">总开关，关闭后 TA 不会买礼物送你（心愿单兑现、随机送礼都停）；默认开启</span></div><div class="gs-switch' + (st.giftInOn ? ' on' : '') + '" data-gsw="giftInOn"></div></div>' +
'<div class="gs-row"><div class="gs-lab">TA 送我礼物概率</div><div class="gs-numwrap"><input class="gs-num" data-gsn="giftInPct" type="number" min="0" max="100" inputmode="numeric" value="' + st.giftInPct + '"><span class="gs-pct">%</span></div></div>' +
'<div class="gs-row"><div class="gs-lab">心愿单功能<span class="gs-sub">TA 买我的心愿单礼物送我 / TA 把想要的加进自己的心愿单</span></div><div class="gs-switch' + (st.wlOn ? ' on' : '') + '" data-gsw="wlOn"></div></div>' +
'<div class="gs-row"><div class="gs-lab">TA 买下我的心愿单概率</div><div class="gs-numwrap"><input class="gs-num" data-gsn="wlBuyPct" type="number" min="0" max="100" inputmode="numeric" value="' + st.wlBuyPct + '"><span class="gs-pct">%</span></div></div>' +
'<div class="gs-row"><div class="gs-lab">TA 加进自己心愿单概率</div><div class="gs-numwrap"><input class="gs-num" data-gsn="wlAddPct" type="number" min="0" max="100" inputmode="numeric" value="' + st.wlAddPct + '"><span class="gs-pct">%</span></div></div>' +
'<div class="gs-row"><div class="gs-lab">TA 的心愿发到聊天<span class="gs-sub">TA 把商品加进自己心愿单时，按概率把这份心愿发一张卡片到聊天，你点【送 TA】即可买下送出；默认开启</span></div><div class="gs-switch' + (st.wishChatOn ? ' on' : '') + '" data-gsw="wishChatOn"></div></div>' +
'<div class="gs-row"><div class="gs-lab">TA 心愿发到聊天概率</div><div class="gs-numwrap"><input class="gs-num" data-gsn="wishChatPct" type="number" min="0" max="100" inputmode="numeric" value="' + st.wishChatPct + '"><span class="gs-pct">%</span></div></div>' +
'<div class="gs-row"><div class="gs-lab">TA 心愿卡每天最多<span class="gs-sub">只数发进聊天的张数，0~20、默认 3；TA 往自己心愿单里攒多少不受限。用完当天不再发卡、也不弹提示</span></div><div class="gs-numwrap"><input class="gs-num" data-gsn="wishChatDayMax" type="number" min="0" max="20" inputmode="numeric" value="' + st.wishChatDayMax + '"><span class="gs-pct">张</span></div></div>' +
'<div class="gs-row"><div class="gs-lab">我送礼后 TA 回一句<span class="gs-sub">总开关：我送出的每一份礼物（市集、心意柜、TA 心愿卡上点【送 TA】都算）都有概率换 TA 回一句；默认开启</span></div><div class="gs-switch' + (st.giftReplyOn ? ' on' : '') + '" data-gsw="giftReplyOn"></div></div>' +
'<div class="gs-row"><div class="gs-lab">TA 回一句概率</div><div class="gs-numwrap"><input class="gs-num" data-gsn="giftReplyPct" type="number" min="0" max="100" inputmode="numeric" value="' + st.giftReplyPct + '"><span class="gs-pct">%</span></div></div>' +
'<div class="gs-row"><div class="gs-lab">TA 回什么<span class="gs-sub">点一下切换</span></div><div class="gs-pick" id="gs-gift-reply-mode" data-v="' + st.giftReplyMode + '">' + giftReplyModeLabel(st.giftReplyMode) + '</div></div>' +
'<div class="gs-row"><div class="gs-lab">TA 自己买礼物<span class="gs-sub">买给自己的礼物收进「心意柜-TA 自己买的」</span></div><div class="gs-switch' + (st.selfOn ? ' on' : '') + '" data-gsw="selfOn"></div></div>' +
'<div class="gs-row"><div class="gs-lab">TA 自买礼物发到聊天<span class="gs-sub">TA 给自己买的礼物同时发一张礼物卡到聊天，方便你查看；默认开启</span></div><div class="gs-switch' + (st.selfChatOn ? ' on' : '') + '" data-gsw="selfChatOn"></div></div>' +
'<div class="gs-row"><div class="gs-lab">TA 自己买概率</div><div class="gs-numwrap"><input class="gs-num" data-gsn="selfPct" type="number" min="0" max="100" inputmode="numeric" value="' + st.selfPct + '"><span class="gs-pct">%</span></div></div>' +
'<div class="gs-help">【使用说明】<br>· TA 送我礼物：总开关，默认开启；关闭后 TA 不会买礼物送你（心愿单兑现与随机送礼都不触发）；TA 给自己买礼物、加自己的心愿单不受影响，我送礼给 TA 也不受影响。<br>· TA 送我礼物概率：TA 每次心动时主动从市集挑一份送你的概率（进聊天 +「心意柜-收到的」），0~100 自定义。<br>· 我的心愿单：市集点开商品选「加入心愿单」许愿（不花钱）；TA 按概率直接买下送你，礼物进「心意柜-收到的」，心愿单自动移除。<br>· TA 的心愿单：TA 会把想要的加进来；点「送 TA」买下送出，礼物进 TA 的心意柜-收到的并自动移除该心愿。市集里 TA 正许愿的商品会标出「☆ TA许愿的」，从这里进也行。<br>· TA 的心愿发到聊天：TA 把商品加进自己心愿单的那一刻，按概率把这份心愿发一张卡片到聊天（默认开启、默认 60%，另外每天最多 3 张——上面「TA 心愿卡每天最多」可调）。卡片上点【送 TA】就能买下送出，送完卡片自动变「已送出」；关掉开关、概率调 0，或当天张数用完，TA 就只默默加进心愿单、不再发卡片也不弹提示（心愿仍可在心意柜「看看 TA 的心愿单」里看到）。<br>· 我送礼后 TA 回一句：我送出的每一份礼物都有概率让 TA 回一句（默认开启、默认 60%），市集、心意柜、TA 心愿卡上点【送 TA】都算；这份礼物正好是 TA 心愿单里许着的，话术走「心愿兑现」那一套。「TA 回什么」三档＝只用系统预设话术 / 和正常聊天一样回复（走字卡与词典管线，带「正在输入…」）/ 混合（约六成预设、四成聊天式）；关掉开关或概率调 0，TA 就只默默收下礼物、不再回话（礼物照常进 TA 的心意柜）。<br>· TA 自己买：TA 按概率给自己买礼物，收进「心意柜-TA 自己买的」；「TA 自买礼物发到聊天」默认开着，买完会同时发一张礼物卡到聊天（关掉那枚开关就只进柜子、聊天里看不到）。<br>· 概率=每次触发（我发消息后）TA 采取该行动的概率，0~100 自定义；每日三本账各记各的、互不挤占＝「TA 送我礼物」（心愿单兑现＋随机送礼）最多 3 次、「TA 自己买礼物」最多 3 次、「TA 心愿卡发到聊天」最多 3 张（这枚在上面可调）；关掉开关即完全关闭对应行为。</div>';
window.openTCPanel('心意集市和心意柜设置', html);
document.querySelectorAll('#tc-body [data-gsw]').forEach(function (sw) {
sw.addEventListener('click', function () {
const cur = wlSettings();
cur[sw.dataset.gsw] = cur[sw.dataset.gsw] ? 0 : 1;
wlSettingsSave(cur);
sw.classList.toggle('on', !!cur[sw.dataset.gsw]);
toast('已保存');
});
});
document.querySelectorAll('#tc-body [data-gsn]').forEach(function (inp) {
inp.addEventListener('change', function () {
const cur = wlSettings();
const key = inp.dataset.gsn;
const n = Math.round(Number(inp.value));
const hi = Number(inp.max) || 100;
if (String(inp.value).trim() === '' || !isFinite(n) || n < 0 || n > hi) {
inp.value = String(cur[key]);
toast('请填 0~' + hi + ' 的整数');
return;
}
cur[key] = n;
wlSettingsSave(cur);
toast('已保存');
});
});
const modeEl = document.getElementById('gs-gift-reply-mode');
if (modeEl && window.openModal) {
modeEl.addEventListener('click', function () {
const cur = wlSettings();
window.openModal('我送礼后 TA 回什么', '', function (v) {
const n = Math.round(Number(v));
if (n !== 0 && n !== 1 && n !== 2) return;
const next = wlSettings();
next.giftReplyMode = n;
wlSettingsSave(next);
modeEl.textContent = giftReplyModeLabel(n);
modeEl.dataset.v = String(n);
toast('已保存');
}, { noInput: true, pill: String(clampMode(cur.giftReplyMode, 1)), pills: GIFT_REPLY_MODES.map(function (m) { return { label: m.label, value: String(m.value) }; }) });
});
}
}
let giftPanel = null;
let panelCat = '全部';
let searchText = '';
function renderGiftCats(containerId, mode, onPick) {
const el = document.getElementById(containerId); if (!el) return;
const cats = ['全部'].concat(CATS);
if (mode === 'icon') {
el.innerHTML = cats.map(function (c) {
const ico = c === '全部' ? '🎁' : (CAT_ICON[c] || '🎁');
const col = c === '全部' ? '#f3e5f5' : (CAT_COLOR[c] || '#f5f3fa');
return '<button class="market-cat' + (c === panelCat ? ' sel' : '') + '" data-cat="' + esc(c) + '">' +
'<div class="market-cat-ico" style="background:' + col + ';">' + ico + '</div>' +
'<div class="market-cat-name">' + esc(c) + '</div>' +
'</button>';
}).join('');
} else {
el.innerHTML = cats.map(function (c) { return '<button class="gift-cat' + (c === panelCat ? ' sel' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>'; }).join('');
}
el.querySelectorAll('[data-cat]').forEach(function (b) { b.addEventListener('click', function () { panelCat = b.dataset.cat; onPick(); }); });
}
function giftsByCat(gifts) { return (panelCat === '全部') ? gifts : gifts.filter(function (g) { return g.cat === panelCat; }); }
function normTxt(s) { return String(s == null ? '' : s).toLowerCase(); }
function filterGifts(gifts) {
const q = normTxt(searchText).trim();
if (!q) return giftsByCat(gifts);
return gifts.filter(function (g) {
return normTxt(g.name).indexOf(q) >= 0 || normTxt(g.wish).indexOf(q) >= 0 || normTxt(g.cat).indexOf(q) >= 0;
});
}
function searchRowHtml(id) {
return '<div class="market-search-row">' +
'<input class="market-search" id="' + id + '" type="text" placeholder="搜索商品" maxlength="20" autocomplete="off" enterkeyhint="search">' +
'<button class="market-search-clear" id="' + id + '-clear" type="button" hidden>✕</button>' +
'</div>';
}
function bindSearchRow(id, onRerender) {
const inp = document.getElementById(id); if (!inp) return;
const clr = document.getElementById(id + '-clear');
const sync = function () {
searchText = String(inp.value == null ? '' : inp.value);
if (clr) clr.hidden = searchText.length === 0;
onRerender();
};
inp.addEventListener('input', sync);
if (clr) clr.addEventListener('click', function () { inp.value = ''; sync(); });
}
function resetSearchInput(id) {
searchText = '';
const inp = document.getElementById(id);
if (inp && inp.value) inp.value = '';
const clr = document.getElementById(id + '-clear');
if (clr) clr.hidden = true;
}
function giftMedia(g, cls) {
if (g && g.img) return '<img class="' + cls + '" src="' + esc(g.img) + '" alt="">';
return esc((g && g.emoji) || '🎁');
}
function giftItemHtml(g, manage) {
const col = CAT_COLOR[g.cat] || '#f5f3fa';
const taWanted = taWishIds().has(g.id); // #588：走记忆化集合，不再每件一次 JSON.parse
return '<button class="gift-item' + (manage ? ' manage' : '') + (taWanted ? ' ta-wish' : '') + '" data-id="' + esc(g.id) + '" style="--cat:' + col + ';">' +
(taWanted ? '<span class="gift-item-tawish" title="' + esc(partnerName()) + '许愿的">☆ ' + esc(partnerName()) + '想要的</span>' : '') +
'<div class="gift-item-top" style="background:linear-gradient(160deg,' + col + ',var(--card-bg,#fff));">' +
'<div class="gift-item-emoji">' + giftMedia(g, 'gift-item-img') + '</div>' +
'</div>' +
'<div class="gift-item-body">' +
'<div class="gift-item-name">' + esc(g.name) + '</div>' +
'<div class="gift-item-price">¥' + Number(g.price || 0).toFixed(2) + '</div>' +
'</div>' +
(manage ? '<span class="gift-item-edit" data-edit="' + esc(g.id) + '">✎</span><span class="gift-item-del" data-del="' + esc(g.id) + '">✕</span>' : '') +
'</button>';
}
function renderGiftGrid(containerId, gifts, onPick, manage) {
const el = document.getElementById(containerId); if (!el) return;
const list = filterGifts(gifts);
const q = normTxt(searchText).trim();
if (!list.length && !q && (customReadUnconfirmed() || (window.mochiDataPending && window.mochiDataPending()))) {
el.innerHTML = window.mochiLoadingHtml('礼物商品');
if (customReadUnconfirmed()) customAwaitBack(marketRerenderBoth);
return;
}
const emptyTxt = q ? ('没找到「' + q + '」相关商品') : '还没有商品，点下方添加';
el.innerHTML = list.map(function (g) { return giftItemHtml(g, manage); }).join('') || '<div class="gift-empty">' + esc(emptyTxt) + '</div>';
el.querySelectorAll('.gift-item').forEach(function (b) {
b.addEventListener('click', function (e) {
if (manage) { const g0 = gifts.find(function (x) { return x.id === b.dataset.id; }); if (g0) openAddGiftForm(g0); return; }
const g = gifts.find(function (x) { return x.id === b.dataset.id; });
if (g) onPick(g);
});
});
if (manage) {
el.querySelectorAll('.gift-item-del').forEach(function (d) {
d.addEventListener('click', function (e) {
e.stopPropagation();
const id = d.dataset.del;
if (!window.openModal) return;
window.openModal(DEF_IDS[id] ? '删除默认商品？（可稍后恢复默认）' : '删除这个商品？', '', function () { deleteGift(id); renderMarket(); }, { noInput: true });
});
});
el.querySelectorAll('.gift-item-edit').forEach(function (d) {
d.addEventListener('click', function (e) {
e.stopPropagation();
const g = gifts.find(function (x) { return x.id === d.dataset.edit; });
if (g) openAddGiftForm(g);
});
});
}
}
function giftPanelPick(g) { closeGiftPanel(); openBuyDialog(g); }
function giftPanelRerender() {
renderGiftCats('gift-cats', 'pill', giftPanelRerender);
renderGiftGrid('gift-grid', giftsLoad(), giftPanelPick, false);
}
function openGiftPanel() {
giftPanel = document.getElementById('chat-gift-panel');
if (!giftPanel) return;
const closeOthers = ['poke-card', 'emoji-panel', 'chat-ask-panel', 'chat-search', 'chat-divine-panel', 'chat-decision-panel', 'chat-rps-panel', 'chat-call-panel', 'chat-pong-panel', 'chat-snake-panel', 'avlib-card'];
closeOthers.forEach(function (id) { const e = document.getElementById(id); if (e) e.hidden = true; });
if (window.closeAvlib) try { window.closeAvlib(); } catch (e) {}
const mp = document.getElementById('chat-more-panel'); if (mp) mp.hidden = true;
const nm = document.getElementById('gift-partner-name'); if (nm) nm.textContent = partnerName();
const gwBtn0 = document.getElementById('gift-wish-ta'); if (gwBtn0) gwBtn0.textContent = '看看 ' + partnerName() + ' 的心愿单';
const bal = document.getElementById('gift-balance'); if (bal) bal.textContent = walletText();
panelCat = '全部'; resetSearchInput('gift-search');
giftPanelRerender();
if (window.closeIme) try { window.closeIme(); } catch (e) {}
giftPanel.hidden = false;
}
function closeGiftPanel() { if (giftPanel) giftPanel.hidden = true; }
window.openGiftPanel = openGiftPanel;
if (window.mochiSheetOutsideClose) window.mochiSheetOutsideClose(document.getElementById('chat-gift-panel'), closeGiftPanel);
let marketPage = null, marketManage = false;
function renderMarket() {
syncGiftNames();
const bal = document.getElementById('market-balance'); if (bal) bal.textContent = walletText();
const addBtn = document.getElementById('market-add'); if (addBtn) addBtn.textContent = marketManage ? '完成' : '＋ 上传商品';
const mgBtn = document.getElementById('market-manage'); if (mgBtn) mgBtn.textContent = marketManage ? '完成' : '管理';
const resetBtn = document.getElementById('market-reset');
if (resetBtn) resetBtn.hidden = !(marketManage && customLoad().some(function (c) { return c && (c.del || c.base); }));
renderGiftCats('market-cats', 'icon', renderMarket);
renderGiftGrid('market-grid', giftsLoad(), function (g) { openBuyDialog(g); }, marketManage);
renderMineCard();
syncWishBadge();
}
function syncWishBadge() {
const btn = document.getElementById('market-wish');
if (!btn) return;
const n = taWishUnread();
btn.innerHTML = '☆ 心愿单' + (n ? '<i class="wish-badge">' + n + '</i>' : '');
}
if (window.mochiOnDataReady) window.mochiOnDataReady(function () {
try { boxMetaInvalidate(); } catch (e) {}   // #985：导入回填后卡片状态按新存储重读
try { const gp = document.getElementById('chat-gift-panel'); if (gp && !gp.hidden) giftPanelRerender(); } catch (e) {}
try { if (marketPage && !marketPage.hidden) renderMarket(); } catch (e) {}
});
function renderMineCard() {
const el = document.getElementById('market-mine');
if (!el) return;
const pend = customReadUnconfirmed(); // #1488：读取中不许谎报「还没上传过商品」（诱导重传＝重复）
const n = customMine().length;
el.innerHTML =
'<button class="market-mine-add" id="market-mine-add" type="button">' +
'<span class="market-mine-ico">＋</span>' +
'<span class="market-mine-txt">上传我的商品<em>用自己的照片当礼物，放进市集就能送</em></span>' +
'</button>' +
'<div class="market-mine-foot">' +
'<span class="market-mine-cnt" id="market-mine-cnt">' + (pend ? '商品库读取中…（存储正忙，马上回来）' : (n ? '已上传 ' + n + ' 件自定义商品' : '还没上传过商品（默认商品不用上传）')) + '</span>' +
'<button class="market-mine-mini" id="market-mine-export" type="button">导出商品数据</button>' +
'<button class="market-mine-mini" id="market-mine-import" type="button">导入商品数据</button>' +
'</div>';
}
function packBytes(s) { try { return new Blob([s]).size; } catch (e) { return String(s || '').length; } }
function packSizeText(n) {
if (n > 1048576) return (n / 1048576).toFixed(1) + ' MB';
if (n > 1024) return Math.round(n / 1024) + ' KB';
return n + ' B';
}
function packDay() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function marketGoodsJson(items) {
const parts = ['{"app":"' + GOODS_PACK_APP + '","version":"1.0","kind":"market-goods","exportTime":"' + new Date().toISOString() + '","goods":['];
items.forEach(function (g, i) {
if (i) parts.push(',');
parts.push(JSON.stringify({ id: g.id, name: g.name, emoji: g.emoji, img: g.img || '', price: g.price, cat: g.cat, wish: g.wish }));
});
parts.push(']}');
return parts.join('');
}
function exportMarketGoods() {
const items = customMine();
if (!items.length && customReadUnconfirmed()) { toast('商品库还没读全（存储正忙）：等几秒再导出'); customAwaitBack(marketRerenderBoth); return; } // #1488
if (!items.length) { toast('还没有自定义商品，点上面「上传我的商品」先加一件'); return; }
const json = marketGoodsJson(items);
const bytes = packBytes(json);
if (!window.openModal) return;
window.openModal('导出商品数据？', '', function () {
const fname = 'mochi心意商品_' + packDay() + '.json';
if (window.mochiExportFile) window.mochiExportFile(json, fname, '导出商品数据');
else toast('导出功能暂不可用，请稍后再试');
}, { noInput: true, staticText: [
'将把这 ' + items.length + ' 件自定义商品（含图片）导出成一个文件，约 ' + packSizeText(bytes) + '。',
'文件里只有你上传的商品：默认商品、对默认商品的修改与删除、心意币、心愿单、心意柜记录都不包含。',
'在别的手机或桌面用「导入商品数据」选这个文件即可还原；同一件商品（名字/分类/价格/图片都一样）会自动跳过，不会翻倍。'
].join('\n') });
}
function readPickText(file) {
return new Promise(function (resolve) {
if (!file) { resolve(''); return; }
if (typeof file.text === 'function') { file.text().then(resolve).catch(function () { viaReader(); }); return; }
viaReader();
function viaReader() {
try {
const r = new FileReader();
r.onload = function () { resolve(String(r.result || '')); };
r.onerror = function () { resolve(''); };
r.readAsText(file, 'utf-8');
} catch (e) { resolve(''); }
}
});
}
function importMarketGoods() {
if (!window.mochiFilePick) { toast('导入功能暂不可用，请稍后再试'); return; }
window.mochiFilePick({
id: 'market-goods-import-pick', accept: window.mochiDataPickAccept, // #1413：与整机导入同一份并集（窄串会让转存后改了类型的备份灰显）
onFiles: function (files) {
const f = files && files[0];
if (!f) { toast('没有取到文件，请再选一次'); return; }
readPickText(f).then(function (text) {
let data = null;
try { data = JSON.parse(text || 'null'); } catch (e) {}
const raw = goodsFromPack(data);
if (!raw) { toast('这个文件里没有商品数据'); return; }
if (customWriteBlocked()) return; // #1488 读不全先按住：这一发读出来的计划必是错的
const plan = mergeGoods(customLoad(), raw);
if (!plan.added && !plan.updated) {
toast(plan.skipped ? ('这 ' + plan.skipped + ' 件商品都已在你的商品库里，没有新增') : '文件里没有可导入的商品');
return;
}
const lines = ['从文件里读到 ' + raw.length + ' 件商品：新增 ' + plan.added + ' 件'
+ (plan.updated ? '、更新 ' + plan.updated + ' 件' : '')
+ (plan.skipped ? '、跳过已存在的 ' + plan.skipped + ' 件' : '') + '。'];
if (plan.bad) lines.push('另有 ' + plan.bad + ' 件格式不对（缺名字 / 不是商品数据），已忽略。');
if (plan.over) lines.push('还有 ' + plan.over + ' 件会让商品库体积过大，本次没有导入（可删掉一些旧商品再导一次）。');
lines.push('导入后你的默认商品、心意币、心愿单、心意柜记录都不受影响。');
if (!window.openModal) return;
window.openModal('导入商品数据？', '', function (v) {
const replace = (v === 'replace');
const base = replace ? customLoad().filter(function (c) { return c && (c.del || c.base); }) : customLoad();
const done = mergeGoods(base, raw);
try { customSave(done.list); } catch (e) { toast('导入失败：本地存储写入出错，先清理一些旧商品再试'); return; }
closeTc();
renderMarket();
toast(replace ? ('已替换为文件里的 ' + (done.added + done.updated) + ' 件商品') : ('已导入 ' + done.added + ' 件商品'));
}, { noInput: true, staticText: lines.join('\n'), pill: 'merge', pills: [
{ label: '合并（已有的保留，缺的补上）', value: 'merge' },
{ label: '先清空我的商品再导入', value: 'replace' }
] });
});
}
});
}
let gmImg = '';
const gmImgInput = document.createElement('input');
gmImgInput.id = 'gm-img-input';
gmImgInput.type = 'file'; gmImgInput.accept = 'image/*';
gmImgInput.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:1;margin:0;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;';
try { document.body.appendChild(gmImgInput); } catch (e) {}
gmImgInput.onchange = function () {
const f = gmImgInput.files && gmImgInput.files[0];
gmImgInput.value = '';
if (!f) return;
if (!/^image\//.test(f.type || '')) { toast('请选择图片文件'); return; }
if (!window.mochiImgIngest) { toast('图片处理组件没加载上（缓存过旧或离线），请重新打开页面再试'); return; }
window.mochiImgIngest(f, { maxSide: 480, quality: 0.85, mime: 'image/jpeg', opaque: true, tag: 'gm-img' }).then((r) => {
if (!r || r.st !== 'ok' || !r.data) { toast(window.mochiImgIngestMiss(r, '礼物图片')); return; }
gmImg = r.data;
renderGmImgRow();
});
};
function gmImgRowHtml() {
return '<div class="gm-img-row">' +
'<div class="gm-img-prev" id="gm-img-prev">' + (gmImg ? '<img src="' + esc(gmImg) + '" alt="">' : '🖼️') + '</div>' +
'<button class="gm-img-btn" id="gm-img-pick" type="button">' + (gmImg ? '换一张' : '上传图片') + '</button>' +
(gmImg ? '<button class="gm-img-btn gm-img-clear" id="gm-img-clear" type="button">清除</button>' : '') +
'</div>';
}
function renderGmImgRow() {
const row = document.getElementById('gm-img-row');
if (row) row.innerHTML = gmImgRowHtml();
bindGmImgRow();
}
function bindGmImgRow() {
const pick = document.getElementById('gm-img-pick');
if (pick) pick.addEventListener('click', function () { window.mochiFilePickFire(gmImgInput, { onFail: function () { toast('无法打开相册，请重试'); } }); });
if (pick && window.mochiFilePickDoor) window.mochiFilePickDoor(pick, { owner: gmImgInput });
const clr = document.getElementById('gm-img-clear');
if (clr) clr.addEventListener('click', function () { gmImg = ''; renderGmImgRow(); });
}
function openAddGiftForm(editGift) {
if (!window.openTCPanel) { toast('稍后再试'); return; }
const g = editGift || {};
gmImg = g.img || '';
const catOpts = CATS.map(function (c) { return '<option value="' + esc(c) + '"' + (c === g.cat ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('');
const html =
'<div class="gm-form">' +
'<div class="gm-row"><label>商品图片（可选，不传用 emoji）</label><div id="gm-img-row">' + gmImgRowHtml() + '</div></div>' +
'<div class="gm-row"><label>名字</label><input class="gm-input" id="gm-name" type="text" maxlength="10" value="' + esc(g.name || '') + '" placeholder="礼物名"></div>' +
'<div class="gm-row"><label>emoji</label><input class="gm-input" id="gm-emoji" type="text" maxlength="6" value="' + esc(g.emoji || '') + '" placeholder="🎁"></div>' +
'<div class="gm-row"><label>价格</label><input class="gm-input" id="gm-price" type="number" min="0" step="0.01" value="' + (g.price != null ? g.price : '') + '" placeholder="0"></div>' +
'<div class="gm-row"><label>分类</label><select class="gm-input" id="gm-cat">' + catOpts + '</select></div>' +
'<div class="gm-row"><label>默认留言</label><textarea class="gm-input" id="gm-wish" maxlength="40" placeholder="送给你">' + esc(g.wish || '') + '</textarea></div>' +
'</div>' +
'<div class="gb-actions">' +
'<button class="gb-cancel" id="gm-cancel" type="button">取消</button>' +
'<button class="gb-ok" id="gm-ok" type="button">保存</button>' +
'</div>';
window.openTCPanel(editGift ? (DEF_IDS[g.id] ? '编辑默认商品' : '编辑商品') : '添加商品', html);
bindGmImgRow();
const okBtn = document.getElementById('gm-ok');
const cancelBtn = document.getElementById('gm-cancel');
if (okBtn) okBtn.addEventListener('click', function () {
const name = (document.getElementById('gm-name').value || '').trim();
const emoji = (document.getElementById('gm-emoji').value || '').trim() || '🎁';
const price = Math.max(0, parseFloat(document.getElementById('gm-price').value) || 0);
const cat = document.getElementById('gm-cat').value || '关怀';
const wish = (document.getElementById('gm-wish').value || '').trim() || '送给你';
if (!name) { toast('先填名字'); return; }
const item = { id: editGift ? editGift.id : ('g_custom_' + Date.now()), name: name, emoji: emoji, img: gmImg, price: price, cat: cat, wish: wish };
const customs = customLoad();
if (editGift && DEF_IDS[item.id]) {
const merged = Object.assign({}, DEF_GIFTS.find(function (x) { return x.id === item.id; }) || {}, item, { base: 1 });
const idx = customs.findIndex(function (x) { return x && x.id === item.id; });
if (idx >= 0) customs[idx] = merged; else customs.push(merged);
} else if (editGift) {
const idx = customs.findIndex(function (x) { return x && x.id === item.id; });
if (idx >= 0) customs[idx] = item; else customs.push(item);
} else {
customs.push(item);
}
if (customWriteBlocked()) { customAwaitBack(marketRerenderBoth); return; } customSave(customs); closeTc(); marketRerenderBoth(); toast('已保存'); // #1540：marketRerenderBoth＝市集页＋开着的聊天送礼面板都重画（面板里新加的商品立刻可见）
});
if (cancelBtn) cancelBtn.addEventListener('click', closeTc);
}
let giftboxPage = null, boxTab = 'in';
function syncGiftNames() {
const pn = partnerName();
const boxTawish = document.getElementById('giftbox-tawish');
if (boxTawish) boxTawish.textContent = '☆ 看看 ' + pn + ' 的心愿单';
const gwBtn = document.getElementById('gift-wish-ta');
if (gwBtn) gwBtn.textContent = '看看 ' + pn + ' 的心愿单';
}
function boxReplies(it) {
if (!it || !Array.isArray(it.replies)) return [];
return boxDedupeReplies(it.replies.filter(function (r) { return r && typeof r.text === 'string' && r.text; }));
}
function boxWhoLabel(who) { return who === 'me' ? '我' : partnerName(); }
function boxReplyRows(it) {
return boxReplies(it).map(function (r) {
return '<div class="giftbox-repl-row"><span class="giftbox-repl-who">' + esc(boxWhoLabel(r.who)) + '</span><span class="giftbox-repl-tx">' + esc(r.text) + '</span></div>';
}).join('');
}
function boxPending(it) { return !!(it && it.side === 'in' && it.claimed === 0); }
function renderBox() {
syncGiftNames();
const list = boxLoad();
const inList = list.filter(function (x) { return x.side === 'in'; });
const outList = list.filter(function (x) { return x.side === 'out'; });
const selfList = list.filter(function (x) { return x.side === 'self'; });
const statIn = document.getElementById('giftbox-stat-in');
const statOut = document.getElementById('giftbox-stat-out');
const statSelf = document.getElementById('giftbox-stat-self');
if (statIn) statIn.textContent = String(inList.length);
if (statOut) statOut.textContent = String(outList.length);
if (statSelf) statSelf.textContent = String(selfList.length);
const tabs = document.querySelectorAll('.gb-tab');
tabs.forEach(function (t) {
t.classList.toggle('sel', t.dataset.btab === boxTab);
const bt = t.dataset.btab;
t.textContent = bt === 'in' ? (partnerName() + ' 送我的') : bt === 'out' ? ('我送 ' + partnerName() + ' 的') : (partnerName() + ' 自己买的');
});
const show = (boxTab === 'in' ? inList : boxTab === 'out' ? outList : selfList).slice().sort(function (a, b) { return b.tm - a.tm; });
const el = document.getElementById('giftbox-list'); if (!el) return;
window.mochiHistDelBind(el, {
title: '删除这件心意？',
onDel: function (id) {
const left = boxLoad().filter(function (x) { return String(x.id) !== String(id); });
boxSave(left);
boxMetaInvalidate();
renderBox();
if (typeof window.toast === 'function') window.toast('已从心意柜删除这一件');
}
});
const rows = show.map(function (it) { return { ts: Number(it.tm) || 0, html: (function () {
const from = it.side === 'in' ? esc(partnerName()) + ' 送我' : it.side === 'self' ? esc(partnerName()) + ' 自己买的' : '我 送 ' + esc(partnerName());
return '<div class="giftbox-card" data-id="' + esc(it.id) + '">' +
'<div class="giftbox-card-top">' +
window.mochiHistDel(it.id, it.name) +
'<div class="giftbox-emoji">' + giftMedia(it, 'giftbox-emoji-img') + '</div>' +
'</div>' +
'<div class="giftbox-card-body">' +
'<div class="giftbox-name">' + esc(it.name) + '</div>' +
'<div class="giftbox-price">¥' + Number(it.price || 0).toFixed(2) + '</div>' +
'<div class="giftbox-wish">"' + esc(it.wish || '心意') + '"</div>' +
(boxPending(it) ? '<div class="giftbox-pending">待领取</div>' : '') +
(boxReplies(it).length ? '<div class="giftbox-repls">' + boxReplyRows(it) + '</div>' : '') +
'<div class="giftbox-meta">' + esc(from) + ' · ' + esc(fmtTime(it.tm)) + '</div>' +
'</div>' +
'</div>';
})() }; });
el.innerHTML = window.mochiHistFold(rows, {
key: 'gift-' + boxTab,
empty: '<div class="gift-empty">' + (boxTab === 'in' ? (esc(partnerName()) + ' 还没送你礼物<br>' + (window.taFit ? window.taFit('他偶尔会主动从市集挑一份给你，耐心等等') : '他偶尔会主动从市集挑一份给你，耐心等等')) : boxTab === 'self' ? (esc(partnerName()) + ' 还没给自己买过礼物<br>TA 偶尔会按概率给自己挑一件，收进自己的心意柜') : ('你还没送出礼物<br>去心意市集挑一份送给 ' + esc(partnerName()) + ' 吧')) + '</div>',
todayEmpty: '<div class="dc-h-day-empty">今天没有新的心意</div>'
});
el.querySelectorAll('.giftbox-card').forEach(function (c) {
c.addEventListener('click', function () {
const it = list.find(function (x) { return x.id === c.dataset.id; });
if (!it || !window.openTCPanel) return;
const from = it.side === 'in' ? esc(partnerName()) + ' 送我' : it.side === 'self' ? esc(partnerName()) + ' 自己买的' : '我 送 ' + esc(partnerName());
const html =
'<div class="gb-detail">' +
'<div class="gb-detail-emoji">' + giftMedia(it, 'gb-detail-emoji-img') + '</div>' +
'<div class="gb-detail-name">' + esc(it.name) + '</div>' +
'<div class="gb-detail-price">¥' + Number(it.price || 0).toFixed(2) + '</div>' +
'<div class="gb-detail-wish">"' + esc(it.wish || '心意') + '"</div>' +
'<div class="gb-detail-meta">' + esc(from) + ' · ' + esc(fmtTime(it.tm)) + '</div>' +
(boxPending(it) ? '<div class="giftbox-pending gb-detail-pending">待领取</div>' : '') +
(boxReplies(it).length
? '<div class="gb-detail-repl-title">这件礼物上的回复</div><div class="gb-detail-repls">' + boxReplyRows(it) + '</div>'
: '') +
(boxPending(it) ? '<div class="gb-detail-claim"><button class="msg-gift-claim" type="button" data-gb-claim="' + esc(it.id) + '">领取</button></div>' : '') +
'</div>';
window.openTCPanel('心意柜', html);
const claimBtn = (function () {
const b = document.querySelector('#tc-body button[data-gb-claim]');
return (b && b.dataset.gbClaim === String(it.id)) ? b : null;
})();
if (claimBtn) claimBtn.addEventListener('click', function () {
if (!boxPending(it)) return; // 已领取＝幂等（旧面板残留按钮也不重复记账）
if (!window.giftBoxMarkClaimed || !window.giftBoxMarkClaimed(it.id)) {
if (typeof window.toast === 'function') window.toast('暂时领不了，稍后再试');
return;
}
renderBox(); // 柜列表就地转已领取（待领取徽标消失、统计不变）
const done = document.createElement('span');
done.className = 'msg-gift-got';
done.textContent = '✓ 已领取';
claimBtn.replaceWith(done);
if (typeof window.toast === 'function') window.toast('已领取');
try { if (window.chatGiftClaimSync) window.chatGiftClaimSync(it.id, it.name); } catch (eCS) {}
});
});
});
}
function openPage(pg) {
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
pg.hidden = false;
requestAnimationFrame(function () {
const tabbar = document.querySelector('.tabbar'); if (tabbar) tabbar.hidden = true;
const phone = document.querySelector('.phone'); if (phone) phone.classList.add('no-statusbar');
pg.classList.add('full');
});
}
function backHome() {
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
const home = document.getElementById('page-phone'); if (home) home.hidden = false;
const tabbar = document.querySelector('.tabbar'); if (tabbar) tabbar.hidden = false;
const phone = document.querySelector('.phone'); if (phone) phone.classList.remove('no-statusbar');
}
const BACK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>';
const MARKET_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8h12l-1 12H7L6 8z"/><path d="M6 8a6 6 0 0112 0"/><path d="M12 8v4"/></svg>';
const BOX_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M3 12h18"/><path d="M12 8V5"/><path d="M9 5h6"/></svg>';
function makeApp(app, name, svg) {
const a = document.createElement('div');
a.className = 'app'; a.setAttribute('data-app', app); a.setAttribute('data-desk-widget', 'app-' + app);
a.innerHTML = '<div class="app-ico">' + svg + '</div><div class="app-name">' + name + '</div>';
return a;
}
function injectDeskApps(pairs) {
const st = store();
let layArr = null;
try { if (st) layArr = JSON.parse(st.get('desk-layout') || 'null'); } catch (e) {}
const hasLayout = Array.isArray(layArr);
const ids = pairs.map(function (p) { return p.id; });
const alreadyInLay = hasLayout && layArr.some(function (pg) { return (pg || []).some(function (w) { return ids.indexOf(w) >= 0; }); });
let placed = false;
if (hasLayout && !alreadyInLay) {
const pagesBox = document.getElementById('desktop-pages');
if (pagesBox) {
const curCnt = pagesBox.querySelectorAll('.page-slide').length;
if (curCnt < 5) {
const slide = document.createElement('div');
slide.className = 'page-slide desk-page';
slide.dataset.desk = String(curCnt);
const grid = document.createElement('div');
grid.className = 'app-grid';
pairs.forEach(function (p) { grid.appendChild(p.el); });
slide.appendChild(grid);
pagesBox.appendChild(slide);
try { st.set('desk-page-count', String(curCnt + 1)); layArr.push(ids.slice()); st.set('desk-layout', JSON.stringify(layArr)); } catch (e) {}
try { if (window.deskRebuild) window.deskRebuild(); } catch (e) {}
placed = true;
}
}
}
if (!placed) {
pairs.forEach(function (p) {
const p3 = document.querySelector('.app-grid.p3-grid');
if (p3) p3.appendChild(p.el); else { const p2 = document.querySelector('.app-grid.p2-grid'); if (p2) p2.appendChild(p.el); }
});
try { if (window.applyDeskLayout) window.applyDeskLayout(); } catch (e) {}
}
}
function buildMarketPage(host) {
marketPage = document.createElement('div');
marketPage.className = 'page'; marketPage.id = 'page-market'; marketPage.hidden = true;
marketPage.innerHTML =
'<div class="chat-head"><span class="ch-back" id="market-back">' + BACK_SVG + '</span><span class="ch-name">心意市集</span></div>' +
'<div class="market-body">' +
'<div class="market-hero">' +
'<div class="market-hero-title">心意市集</div>' +
'<div class="market-hero-sub">挑一份心意，跨越两个世界送给 TA</div>' +
'<div class="market-balance" id="market-balance"></div>' +
'</div>' +
'<div class="market-mine" id="market-mine"></div>' +
'<div class="market-cats" id="market-cats"></div>' +
searchRowHtml('market-search') +
'<div class="market-grid" id="market-grid"></div>' +
'<div class="market-foot">' +
'<button class="market-tool" id="market-wish" type="button">☆ 心愿单</button>' +
'<button class="market-tool" id="market-manage" type="button">管理</button>' +
'<button class="market-tool" id="market-add" type="button">＋ 上传商品</button>' +
'<button class="market-tool" id="market-settings" type="button">设置</button>' +
'<button class="market-tool" id="market-reset" type="button" hidden>恢复默认商品</button>' +
'</div>' +
'</div>';
host.appendChild(marketPage);
document.getElementById('market-back').addEventListener('click', backHome);
bindSearchRow('market-search', renderMarket);
const mineBox = document.getElementById('market-mine');
if (mineBox) mineBox.addEventListener('click', function (e) {
const b = e.target && e.target.closest ? e.target.closest('button') : null;
if (!b || !b.id) return;
if (b.id === 'market-mine-add') openAddGiftForm(null);
else if (b.id === 'market-mine-export') exportMarketGoods();
else if (b.id === 'market-mine-import') importMarketGoods();
});
document.getElementById('market-wish').addEventListener('click', function () { wishTab = taWishUnread() ? 'ta' : 'my'; renderWishPanel(); });
document.getElementById('market-settings').addEventListener('click', openGiftSettings);
document.getElementById('market-add').addEventListener('click', function () { if (marketManage) { marketManage = false; renderMarket(); return; } openAddGiftForm(null); });
document.getElementById('market-manage').addEventListener('click', function () { marketManage = !marketManage; renderMarket(); });
document.getElementById('market-reset').addEventListener('click', function () {
if (!window.openModal) return;
window.openModal('恢复默认商品？（清除对默认商品的修改/删除记录，自定义商品保留）', '', function () {
if (customWriteBlocked()) return; customSave(customLoad().filter(function (c) { return c && !c.del && !c.base; }));
renderMarket(); toast('已恢复默认');
}, { noInput: true });
});
}
function buildGiftboxPage(host) {
giftboxPage = document.createElement('div');
giftboxPage.className = 'page'; giftboxPage.id = 'page-giftbox'; giftboxPage.hidden = true;
giftboxPage.innerHTML =
'<div class="chat-head"><span class="ch-back" id="giftbox-back">' + BACK_SVG + '</span><span class="ch-name">心意柜</span></div>' +
'<div class="giftbox-hero">' +
'<div class="giftbox-hero-title">心意柜</div>' +
'<div class="giftbox-hero-sub">每一份心意，都值得被珍藏</div>' +
'<div class="giftbox-stat-cards">' +
'<div class="giftbox-stat-card"><div class="giftbox-stat-ico">🎁</div><div class="giftbox-stat-num" id="giftbox-stat-in">0</div><div class="giftbox-stat-lbl">收到</div></div>' +
'<div class="giftbox-stat-card"><div class="giftbox-stat-ico">💌</div><div class="giftbox-stat-num" id="giftbox-stat-out">0</div><div class="giftbox-stat-lbl">送出</div></div>' +
'<div class="giftbox-stat-card"><div class="giftbox-stat-ico">🛍️</div><div class="giftbox-stat-num" id="giftbox-stat-self">0</div><div class="giftbox-stat-lbl">TA自己买</div></div>' +
'</div>' +
'<div class="giftbox-set"><button id="giftbox-tawish" type="button">☆ 看看 ' + esc(partnerName()) + ' 的心愿单</button><button id="giftbox-settings" type="button">⚙ 心意集市和心意柜设置</button></div>' +
'</div>' +
'<div class="giftbox-tabs">' +
'<button class="gb-tab sel" data-btab="in" type="button">收到的</button>' +
'<button class="gb-tab" data-btab="out" type="button">送出的</button>' +
'<button class="gb-tab" data-btab="self" type="button">TA自己买的</button>' +
'</div>' +
'<div class="giftbox-scroll"><div class="giftbox-list" id="giftbox-list"></div></div>';
host.appendChild(giftboxPage);
document.getElementById('giftbox-back').addEventListener('click', function () {
const fromChat = window.__giftboxFrom === 'chat';
window.__giftboxFrom = '';
if (fromChat) {
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
const chat = document.getElementById('page-chat'); if (chat) chat.hidden = false;
const tabbar = document.querySelector('.tabbar'); if (tabbar) tabbar.hidden = false;
const phone = document.querySelector('.phone'); if (phone) phone.classList.remove('no-statusbar');
if (giftboxPage) giftboxPage.classList.remove('full');
} else {
backHome();
}
});
giftboxPage.querySelectorAll('.gb-tab').forEach(function (t) {
t.addEventListener('click', function () { boxTab = t.dataset.btab; renderBox(); });
});
const gbSettings = document.getElementById('giftbox-settings');
if (gbSettings) gbSettings.addEventListener('click', openGiftSettings);
const gbTaWish = document.getElementById('giftbox-tawish');
if (gbTaWish) gbTaWish.addEventListener('click', function () { wishTab = 'ta'; renderWishPanel(); });
}
function init() {
try { migrateMarketGlobal(false); } catch (e) {}
try { rescueNewDefaults(); } catch (e) {}
try { wlUpgradeAndNotify(); } catch (e) {}
document.addEventListener('mochi-restore-done', function () { try { migrateMarketGlobal(true); } catch (e) {} try { rescueNewDefaults(); } catch (e) {} try { wlUpgradeAndNotify(); } catch (e) {} });
const host = (document.getElementById('page-phone') || {}).parentNode || document.body;
buildMarketPage(host);
buildGiftboxPage(host);
['gift-balance', 'market-balance'].forEach(function (id) {
const el = document.getElementById(id);
if (el) el.addEventListener('click', function (e) { e.stopPropagation(); giftEditWallet(); });
});
const marketApp = makeApp('market', '心意市集', MARKET_SVG);
const giftboxApp = makeApp('giftbox', '心意柜', BOX_SVG);
injectDeskApps([{ el: marketApp, id: 'app-market' }, { el: giftboxApp, id: 'app-giftbox' }]);
if (marketApp) marketApp.addEventListener('click', function () { if (editingNow()) return; marketManage = false; panelCat = '全部'; openPage(marketPage); renderMarket(); });
if (giftboxApp) giftboxApp.addEventListener('click', function () { if (editingNow()) return; window.__giftboxFrom = ''; boxTab = 'in'; openPage(giftboxPage); renderBox(); });
document.addEventListener('contact-switched', function () {
try { boxMetaInvalidate(); } catch (e) {}   // #985：切桌面后卡片状态按新桌面重读
try { syncGiftNames(); } catch (e) {}
try { if (giftboxPage && !giftboxPage.hidden) renderBox(); } catch (e) {}
try { if (marketPage && !marketPage.hidden) renderMarket(); } catch (e) {}
});
const gp = document.getElementById('chat-gift-panel');
if (gp) {
const closeBtn = document.getElementById('chat-gift-close');
if (closeBtn) closeBtn.addEventListener('click', closeGiftPanel);
if (!document.getElementById('gift-search')) {
const catsNode = document.getElementById('gift-cats');
if (catsNode) catsNode.insertAdjacentHTML('beforebegin', searchRowHtml('gift-search'));
bindSearchRow('gift-search', giftPanelRerender);
}
if (!document.getElementById('gift-wish-entry')) {
const catsNode2 = document.getElementById('gift-cats');
if (catsNode2) catsNode2.insertAdjacentHTML('beforebegin', '<div class="gift-wish-row" id="gift-wish-entry"><button id="gift-wish-ta" type="button">☆ 看看 ' + esc(partnerName()) + ' 的心愿单</button></div>');
}
if (!document.getElementById('gift-mine-entry')) {
const catsNode3 = document.getElementById('gift-cats');
if (catsNode3) catsNode3.insertAdjacentHTML('beforebegin', '<div class="gift-mine-row" id="gift-mine-entry"><button id="gift-mine-add" type="button">＋ 上传我的商品</button></div>');
}
const mineAddBtn = document.getElementById('gift-mine-add');
if (mineAddBtn) mineAddBtn.addEventListener('click', function () { openAddGiftForm(null); });
const gwBtn = document.getElementById('gift-wish-ta');
if (gwBtn) gwBtn.addEventListener('click', function () {
closeGiftPanel();
wishTab = 'ta';
renderWishPanel();
});
}
const moreGift = document.getElementById('more-gift');
if (moreGift) moreGift.addEventListener('click', function (e) { e.stopPropagation(); openGiftPanel(); });
const moreGiftbox = document.getElementById('more-giftbox');
if (moreGiftbox) moreGiftbox.addEventListener('click', function (e) {
e.stopPropagation();
const mp = document.getElementById('chat-more-panel');
if (mp) mp.hidden = true;
window.__giftboxFrom = 'chat';
boxTab = 'in';
openPage(giftboxPage);
renderBox();
});
}
if (document.readyState === 'loading') {
document.addEventListener('DOMContentLoaded', init);
} else { init(); }
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("gift-shop.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("gift-shop.js"); try { console.error("[JS] gift-shop.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[gift-shop.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/memo-app.js ===== */
(function () { try {
(function () {
const GNS = 'xy-home-v2';
function gStore() { try { return window.xyStore(GNS); } catch (e) { return null; } }
function vibrate(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
function editingNow() { return Array.from(document.querySelectorAll('.app-grid')).some(g => g.classList.contains('editing')); }
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg; t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer); t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 1800);
}
function openPage(pg) {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
pg.hidden = false;
requestAnimationFrame(() => {
const tabbar = document.querySelector('.tabbar');
const phone = document.querySelector('.phone');
if (tabbar) tabbar.hidden = true;
if (phone) phone.classList.add('no-statusbar');
pg.classList.add('full');
});
}
function backHome(pg) {
if (pg) pg.classList.remove('full');
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-phone');
if (home) home.hidden = false;
}
const DEF_MEMO_ALLDONE = ['都做完啦，真棒', '全部完成，说到做到', '清零啦，奖励一个抱抱'];
const DEF_MEMO_DONE = ['又完成一件，好棒', '进度 +1，继续呀', '完成啦'];
const DEF_MEMO_ADD = ['记下来啦，我盯着你完成', '嗯，我记着了', '好的，一件一件来'];
const DEF_MEMO_ASK = [
'记好啦：「{m}」，打算什么时候做呀？',
'「{m}」收到了，我先盯着，做完跟我说一声？',
'又记下一件：「{m}」，什么时候开始？',
'「{m}」……记下了，可别让我催你哦'
];
const DEF_MEMO_REMIND = ['{m}——还躺在备忘录里哦，什么时候做呀？', '翻到你的备忘：「{m}」，别忘了它', '「{m}」还没完成呢，我先帮你记着', '叮——备忘提醒：「{m}」，要开始了吗？'];
const DEF_MEMO_REMIND_DUE = ['「{m}」今天到期啦，别忘了', '提醒你：「{m}」就是今天哦', '「{m}」今天截止，来得及，快去吧'];
const DEF_MEMO_REMIND_OVER = ['「{m}」已经过期 {n} 天了哦，今天补上吧', '「{m}」过期 {n} 天啦，要不清掉或改个日子？', '{n} 天前记的「{m}」，还打算做吗？'];
const host = (document.getElementById('page-phone') || {}).parentNode || document.body;
const memoApp = document.createElement('div');
memoApp.className = 'app'; memoApp.setAttribute('data-app', 'memo'); memoApp.setAttribute('data-desk-widget', 'app-memo');
memoApp.innerHTML =
'<div class="app-ico"><svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4.5h8a2 2 0 012 2V19a2 2 0 01-2 2H8a2 2 0 01-2-2V6.5a2 2 0 012-2z"/><path d="M9.5 3h5v3h-5z"/><path d="M9 11h6M9 14.5h6M9 18h3.5"/></svg></div>' +
'<div class="app-name">备忘录</div>';
(function placeMemo() {
const p3 = document.querySelector('.app-grid.p3-grid');
if (p3) p3.appendChild(memoApp);
try { if (window.applyDeskLayout) window.applyDeskLayout(); } catch (e) {}
})();
const memoPage = document.createElement('div');
memoPage.className = 'page'; memoPage.id = 'page-memo'; memoPage.hidden = true;
memoPage.innerHTML =
'<div class="chat-head"><span class="ch-back" id="memo-back"><svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></span><span class="ch-name">备忘录</span></div>' +
'<div class="memo-body">' +
'<div class="memo-input-row"><input class="memo-inp" id="memo-inp" type="text" placeholder="记一件想做的事…" maxlength="200"><button class="memo-add" id="memo-add-btn">添加</button></div>' +
'<div class="memo-remind-chips" id="memo-remind-chips"><span class="memo-rc" data-r="chat">聊天概率</span><span class="memo-rc" data-r="sysDue">到点弹窗</span><span class="memo-rc" data-r="contact">联系人弹窗</span></div>' +
'<div class="memo-msg glass" id="memo-msg"></div>' +
'<div class="memo-toolbar"><span class="memo-count" id="memo-count"></span><button class="memo-cleardone" id="memo-cleardone">清已完成</button></div>' +
'<div class="memo-list" id="memo-list"></div>' +
'<div class="memo-empty" id="memo-empty">还没有备忘<br>想做的事、要买的东西、突然的念头<br>都可以写在这里<br><button class="memo-send-btn" id="memo-empty-add" style="margin-top:8px">↓ 在下面输入框写第一条</button></div>' +
'<div class="memo-manage"><button class="memo-send-btn" id="memo-send">完成发到聊天：关</button>' +
'<button class="memo-send-btn" id="memo-remind">备忘提醒：开</button>' +
'<button class="memo-send-btn" id="memo-remind-prob">提醒概率 2%</button></div>' +
'</div>';
host.appendChild(memoPage);
function memoItems() { const s = gStore(); if (!s) return []; try { const a = JSON.parse(s.get('memo-app-items') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function memoSave(a) { const s = gStore(); if (s) try { s.set('memo-app-items', JSON.stringify(a)); } catch (e) {} }
function memoRemindOf(it) {
const r = it && it.remind;
if (!r || typeof r !== 'object') return { chat: 1, sysDue: 0, contact: 0 };
return { chat: r.chat ? 1 : 0, sysDue: r.sysDue ? 1 : 0, contact: r.contact ? 1 : 0 };
}
function memoSendOn() { const s = gStore(); try { return s.get('memo-app-send') === '1'; } catch (e) { return false; } }
function memoRemindCfg() {
const s = gStore(); let o = {};
try { o = JSON.parse((s && s.get('memo-app-remind')) || '{}') || {}; } catch (e) { o = {}; }
const p = parseInt(o.prob, 10);
let last = Number(o.last) || 0;
if (!last && typeof o.done === 'string' && o.done) { const d = new Date(o.done + 'T23:59:59'); last = isNaN(d.getTime()) ? 0 : d.getTime(); }
return { en: o.en !== 0, prob: isNaN(p) ? 2 : Math.max(0, Math.min(100, p)), last: last };
}
function memoRemindSetCfg(patch) {
const s = gStore(); if (!s) return;
try { s.set('memo-app-remind', JSON.stringify(Object.assign(memoRemindCfg(), patch))); } catch (e) {}
}
function memoPick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function memoClip(t, n) { return (t || '').length > n ? (t || '').slice(0, n) + '…' : (t || ''); }
function memoDayStr(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function memoUrgent(it) {
if (!it || !it.due || it.done) return null;
const t = memoDayStr(new Date());
if (it.due < t) return 'overdue';
if (it.due === t) return 'today';
return null;
}
function memoOverdueDays(due) {
const d1 = new Date(due + 'T00:00:00'); const d2 = new Date(); d2.setHours(0, 0, 0, 0);
return Math.max(1, Math.round((d2 - d1) / 86400000));
}
function memoFmt(ts) { const d = new Date(ts); const p = (n) => (n < 10 ? '0' + n : '' + n); return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
function memoShowMsg(t) { const el = document.getElementById('memo-msg'); if (el) { el.classList.add('fade'); setTimeout(() => { el.textContent = t; el.classList.remove('fade'); }, 200); } }
function memoMergeById(a, b) {
const map = {};
a.forEach(x => { if (x && x.id) map[x.id] = x; });
b.forEach(x => { if (x && x.id) { const cur = map[x.id]; if (!cur || (x.ts || 0) > (cur.ts || 0)) map[x.id] = x; } });
return Object.keys(map).map(k => map[k]);
}
function memoParseItems(raw) { try { const a = JSON.parse(raw || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function memoGlobalRepair() {
const root = gStore(); if (!root) return;
let def = null; try { def = window.xyStore(GNS + ':default'); } catch (e) {}
if (!def) return;
['memo-app-items', 'memo-app-send', 'memo-app-global-migrated'].forEach(k => {
try {
let lsRoot = null; try { lsRoot = localStorage.getItem(GNS + ':' + k); } catch (e) {}
if (lsRoot === null) {
const dv = def.get(k);
if (dv !== null && dv !== undefined && dv !== '') { root.set(k, dv); }
}
} catch (e) {}
});
}
function memoMigrateGlobal() {
const root = gStore(); if (!root) return;
memoGlobalRepair();
try {
if (root.get('memo-app-global-migrated') === '1') return;
let merged = memoParseItems(root.get('memo-app-items'));
let sendOn = root.get('memo-app-send') === '1';
let touched = false;
let contacts = [];
try { contacts = (window.getContacts && window.getContacts()) || []; } catch (e) {}
if (!contacts.length) contacts = [{ id: 'default' }];
contacts.forEach(c => {
const cid = c && c.id; if (!cid) return;
let s = null; try { s = window.storeFor(cid); } catch (e) {}
if (!s) return;
try {
const raw = s.get('memo-app-items');
if (raw) {
const arr = memoParseItems(raw);
if (arr.length) { merged = memoMergeById(merged, arr); touched = true; }
s.remove('memo-app-items');
}
if (s.get('memo-app-send') === '1') { sendOn = true; touched = true; }
try { s.remove('memo-app-send'); } catch (e) {}
} catch (e) {}
});
if (touched || merged.length) {
root.set('memo-app-items', JSON.stringify(merged));
if (sendOn) root.set('memo-app-send', '1');
}
root.set('memo-app-global-migrated', '1');
} catch (e) {}
}
memoMigrateGlobal();
try {
document.addEventListener('mochi-restore-done', function h() {
document.removeEventListener('mochi-restore-done', h);
memoMigrateGlobal();
if (!memoPage.hidden) memoRender();
[600, 2000].forEach(ms => { try { setTimeout(memoMigrateGlobal, ms); } catch (e) {} });
});
} catch (e) {}
function memoRender() {
const items = memoItems();
const list = document.getElementById('memo-list');
if (!list) return;
if (!items.length && window.mochiDataPending && window.mochiDataPending()) {
list.innerHTML = window.mochiLoadingHtml('备忘');
const emptyLoading = document.getElementById('memo-empty');
if (emptyLoading) emptyLoading.hidden = true;
return;
}
list.innerHTML = '';
const undone = items.filter(x => !x.done).length;
const cnt = document.getElementById('memo-count');
if (cnt) cnt.textContent = items.length ? ('共 ' + items.length + ' 条 · 待办 ' + undone) : '';
const empty = document.getElementById('memo-empty');
if (empty) empty.hidden = items.length > 0;
const rank = (it) => (it.pin ? 8 : 0) + ((memoUrgent(it) && !it.done) ? 4 : 0) + (it.done ? 0 : 2);
const rows = items.slice().sort((a, b) => rank(b) - rank(a));
rows.forEach(it => {
const row = document.createElement('div');
row.className = 'memo-item glass' + (it.done ? ' done' : '') + (it.pin ? ' pinned' : '') + (memoUrgent(it) ? ' urgent' : '');
const chk = document.createElement('span');
chk.className = 'mm-check';
chk.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
chk.addEventListener('click', () => {
if (editingNow()) return;
const a = memoItems(); const cur = a.find(x => x.id === it.id); if (!cur) return;
cur.done = !cur.done; memoSave(a);
if (cur.done) vibrate(8);
memoRender();
if (cur.done) {
const arr = memoItems();
if (arr.length && arr.every(x => x.done)) { vibrate([60, 40, 60]); memoShowMsg(memoPick(DEF_MEMO_ALLDONE)); }
else if (Math.random() < 0.35) memoShowMsg(memoPick(DEF_MEMO_DONE));
if (memoSendOn() && window.chatAddIn) { try { window.chatAddIn('✓ 完成啦：「' + cur.t + '」'); } catch (e) {} }
}
});
const main = document.createElement('div'); main.className = 'mm-main';
const txt = document.createElement('div'); txt.className = 'mm-text'; txt.textContent = it.t || '';
txt.addEventListener('click', () => {
if (editingNow()) return;
if (!window.openModal) return;
window.openModal('编辑备忘', it.t, (v) => {
const val = (v || '').trim(); if (!val) return;
const a = memoItems(); const cur = a.find(x => x.id === it.id); if (!cur) return;
cur.t = val.slice(0, 500); cur.ts = Date.now(); memoSave(a); memoRender();
}, { textarea: true });
});
const tm = document.createElement('div'); tm.className = 'mm-time';
const urg = memoUrgent(it);
if (it.due && !it.done) {
if (urg === 'overdue') { tm.textContent = '已过期 ' + memoOverdueDays(it.due) + ' 天 · ' + memoFmt(it.ts || Date.now()); tm.classList.add('due-overdue'); }
else if (urg === 'today') { tm.textContent = '今天截止 · ' + memoFmt(it.ts || Date.now()); tm.classList.add('due-today'); }
else tm.textContent = it.due + ' 截止 · ' + memoFmt(it.ts || Date.now());
} else tm.textContent = memoFmt(it.ts || Date.now());
main.appendChild(txt); main.appendChild(tm);
const rr = memoRemindOf(it);
if (rr.chat || rr.sysDue || rr.contact) {
const rm = document.createElement('div'); rm.className = 'mm-remind-marks';
const mkMark = (k) => {
const m = document.createElement('span'); m.className = 'mm-rm ' + k;
if (k === 'chat') m.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 01-9 8.5 8.5 8.5 0 01-3.8-.9L3 21l1.9-5.2A8.38 8.38 0 0121 11.5z"/></svg>';
else if (k === 'sysDue') m.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 01-3.4 0"/></svg>';
else m.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
m.title = k === 'chat' ? '聊天概率提醒' : (k === 'sysDue' ? '到点弹窗提醒' : '联系人弹窗提醒');
return m;
};
if (rr.chat) rm.appendChild(mkMark('chat'));
if (rr.sysDue) rm.appendChild(mkMark('sysDue'));
if (rr.contact) rm.appendChild(mkMark('contact'));
rm.addEventListener('click', (e) => { e.stopPropagation(); memoEditRemind(it); });
main.appendChild(rm);
}
const dueBtn = document.createElement('button');
dueBtn.className = 'mm-act mm-due' + (it.due ? ' on' : ''); dueBtn.title = '截止日期';
dueBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="16" rx="2.5"/><path d="M4 9.5h16M8.5 3v4M15.5 3v4"/></svg>';
dueBtn.addEventListener('click', () => {
if (editingNow()) return;
if (!window.openModal) return;
const d = new Date();
const fmt = (off) => { const x = new Date(d.getTime() + off * 86400000); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const satOff = ((6 - d.getDay()) + 7) % 7 || 7;
window.openModal('设置截止日期', '', (v) => {
if (v === null || v === undefined) return;
const a = memoItems(); const cur = a.find(x => x.id === it.id); if (!cur) return;
cur.due = v === 'clear' ? null : v; memoSave(a); memoRender();
toast(v === 'clear' ? '已清除截止' : '已设置截止');
}, {
noInput: true,
staticText: '「' + memoClip(it.t, 14) + '」' + (it.due ? '当前截止：' + it.due : '未设置截止'),
pills: [
{ label: '今天', value: fmt(0) }, { label: '明天', value: fmt(1) },
{ label: '后天', value: fmt(2) }, { label: '周末', value: fmt(satOff) },
{ label: '清除', value: 'clear' }
]
});
});
const shr = document.createElement('button');
shr.className = 'mm-act mm-share'; shr.title = window.taFit ? window.taFit('发给TA') : '发给TA';
shr.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 3.5L10 13.5"/><path d="M21.5 3.5L15 21l-5-7.5-7.5-4z"/></svg>';
shr.addEventListener('click', () => {
if (editingNow()) return;
if (!window.chatAddIn) { toast('聊天未就绪'); return; }
const dueTxt = it.due ? '（' + it.due + ' 截止）' : '';
try { window.chatAddIn('备忘 · ' + (it.t || '') + dueTxt); toast('已发送'); } catch (e) {}
});
const pin = document.createElement('button');
pin.className = 'mm-act mm-pin' + (it.pin ? ' on' : ''); pin.textContent = '📌'; pin.title = it.pin ? '取消置顶' : '置顶';
pin.addEventListener('click', () => {
if (editingNow()) return;
const a = memoItems(); const cur = a.find(x => x.id === it.id); if (!cur) return;
cur.pin = !cur.pin; memoSave(a); vibrate(6); memoRender();
});
const del = document.createElement('button');
del.className = 'mm-act mm-del'; del.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'; del.title = '删除';
del.addEventListener('click', () => {
if (editingNow()) return;
if (!window.openModal) { memoSave(memoItems().filter(x => x.id !== it.id)); memoRender(); return; }
const short = (it.t || '').length > 16 ? (it.t || '').slice(0, 16) + '…' : (it.t || '');
window.openModal('删除这条备忘？', '', () => { memoSave(memoItems().filter(x => x.id !== it.id)); memoRender(); toast('已删除'); }, { noInput: true, staticText: '「' + short + '」删除后无法恢复。' });
});
row.appendChild(chk); row.appendChild(main); row.appendChild(dueBtn); row.appendChild(shr); row.appendChild(pin); row.appendChild(del);
list.appendChild(row);
});
}
function memoAddFromInput() {
if (editingNow()) return;
const inp = document.getElementById('memo-inp'); if (!inp) return;
const v = (inp.value || '').trim(); if (!v) { toast('先写点内容吧'); return; }
const a = memoItems();
a.unshift({ id: Date.now() + '-' + Math.floor(Math.random() * 1000), t: v.slice(0, 500), done: false, pin: false, due: null, ts: Date.now(), remind: { chat: memoAddRemindState.chat, sysDue: memoAddRemindState.sysDue, contact: memoAddRemindState.contact } });
memoSave(a); inp.value = ''; memoRender();
if (window.chatAddIn) { try { window.chatAddIn(memoPick(DEF_MEMO_ASK).replace('{m}', memoClip(v, 16)), { tag: '备忘' }); } catch (e) {} }
if (Math.random() < 0.25) memoShowMsg(memoPick(DEF_MEMO_ADD));
}
function memoGreet() {
const a = memoItems();
const undone = a.filter(x => !x.done);
if (!a.length) { memoShowMsg('把想做的事记下来，我帮你记着'); return; }
if (undone.length >= 2 && Math.random() < 0.12) {
const target = undone.slice().sort((x, y) => (x.ts || 0) - (y.ts || 0))[0];
target.done = true; memoSave(a); vibrate([40, 30, 40]); memoRender();
memoShowMsg('帮你把「' + memoClip(target.t, 12) + '」打勾啦，剩下的加油');
if (memoSendOn() && window.chatAddIn) { try { window.chatAddIn('✓ TA 帮你完成：「' + target.t + '」'); } catch (e) {} }
return;
}
const urgent = undone.filter(x => memoUrgent(x));
if (urgent.length && Math.random() < 0.45) {
const u = urgent[0];
memoShowMsg(memoUrgent(u) === 'overdue'
? '「' + memoClip(u.t, 12) + '」已经过期了哦，今天补上吧'
: '「' + memoClip(u.t, 12) + '」今天到期，别忘了');
return;
}
const stale = undone.filter(x => Date.now() - (x.ts || 0) > 2 * 86400000);
if (stale.length && Math.random() < 0.3) { memoShowMsg('有 ' + stale.length + ' 件事放了很久啦，先挑一件做掉？'); return; }
if (undone.length) { if (Math.random() < 0.5) memoShowMsg('还有 ' + undone.length + ' 件没做完呢，慢慢来'); }
else memoShowMsg(memoPick(DEF_MEMO_ALLDONE));
}
if (memoApp) memoApp.addEventListener('click', () => { if (editingNow()) return; openPage(memoPage); memoRender(); memoGreet(); setTimeout(memoSysDueCheck, 400); });
document.getElementById('memo-back').addEventListener('click', () => backHome(memoPage));
document.getElementById('memo-add-btn').addEventListener('click', memoAddFromInput);
try { document.getElementById('memo-inp').addEventListener('keydown', (e) => { if (e && (e.key === 'Enter' || e.keyCode === 13)) { e.preventDefault(); memoAddFromInput(); } }); } catch (e) {}
document.getElementById('memo-cleardone').addEventListener('click', () => {
if (editingNow()) return;
const n = memoItems().filter(x => x.done).length;
if (!n) { toast('没有已完成的'); return; }
if (!window.openModal) { memoSave(memoItems().filter(x => !x.done)); memoRender(); return; }
window.openModal('清掉已完成的？', '', () => { memoSave(memoItems().filter(x => !x.done)); memoRender(); toast('已清理 ' + n + ' 条'); }, { noInput: true, staticText: '将清除 ' + n + ' 条已完成备忘，无法恢复。' });
});
const memoSendBtn = document.getElementById('memo-send');
if (memoSendBtn) {
memoSendBtn.textContent = '完成发到聊天：' + (memoSendOn() ? '开' : '关');
memoSendBtn.addEventListener('click', () => {
const s = gStore(); const on = !memoSendOn();
if (s) try { s.set('memo-app-send', on ? '1' : '0'); } catch (e) {}
memoSendBtn.textContent = '完成发到聊天：' + (on ? '开' : '关');
});
}
const memoRemindBtn = document.getElementById('memo-remind');
const memoRemindProbBtn = document.getElementById('memo-remind-prob');
function memoRenderRemind() {
const c = memoRemindCfg();
if (memoRemindBtn) memoRemindBtn.textContent = '备忘提醒：' + (c.en ? '开' : '关');
if (memoRemindProbBtn) memoRemindProbBtn.textContent = '提醒概率 ' + c.prob + '%';
}
function memoRemindFire() {
try { if (Math.random() * 100 >= (window.dcfGet ? window.dcfGet('memo') : 100)) return; } catch (e) {}
const undone = memoItems().filter(x => !x.done);
const cand = undone.filter(x => { const r = memoRemindOf(x); return r.chat || r.contact; });
if (!cand.length) return;
const over = cand.filter(x => memoUrgent(x) === 'overdue');
const due = cand.filter(x => memoUrgent(x) === 'today');
const stale = cand.filter(x => !memoUrgent(x) && Date.now() - (x.ts || 0) > 2 * 86400000);
const pool = over.length ? over : (due.length ? due : (stale.length ? stale : cand));
const it = pool[Math.floor(Math.random() * pool.length)];
const bank = over.length ? DEF_MEMO_REMIND_OVER : (due.length ? DEF_MEMO_REMIND_DUE : DEF_MEMO_REMIND);
const text = memoPick(bank).replace('{m}', memoClip(it.t || '', 16)).replace('{n}', String(memoOverdueDays(it.due || memoDayStr(new Date()))));
const fr = memoRemindOf(it);
const useContact = fr.contact && (!fr.chat || Math.random() < 0.5);
if (useContact) memoContactPopup(text);
else if (window.chatAddIn) { try { window.chatAddIn(text, { tag: '备忘提醒' }); } catch (e) {} }
vibrate([80, 60, 80]);
memoRemindSetCfg({ last: Date.now(), done: '' }); // 发出即记录时刻，至少隔 2 天再提醒（#238 用户反馈不用太频繁）
}
function memoContactPopup(text) {
let old = document.getElementById('memo-contact-mask'); if (old) old.remove();
const mask = document.createElement('div'); mask.id = 'memo-contact-mask'; mask.className = 'memo-contact-mask';
const card = document.createElement('div'); card.className = 'memo-contact-card';
let s = null; try { s = window.activeStore && window.activeStore(); } catch (e) {}
const name = (s && s.get('lbl-partner')) || (window.taFit ? window.taFit('TA') : 'TA');
const av = (s && s.get('avatar-partner')) || '';
const head = document.createElement('div'); head.className = 'mc-head';
const avEl = document.createElement('div'); avEl.className = 'mc-av' + (av ? '' : ' ph');
if (av) { avEl.style.backgroundImage = 'url("' + av + '")'; } else avEl.textContent = (name || 'T').slice(0, 1);
const nm = document.createElement('div'); nm.className = 'mc-name'; nm.textContent = name;
head.appendChild(avEl); head.appendChild(nm);
const bubble = document.createElement('div'); bubble.className = 'mc-bubble'; bubble.textContent = text;
const close = document.createElement('button'); close.className = 'mc-close'; close.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
card.appendChild(close); card.appendChild(head); card.appendChild(bubble);
mask.appendChild(card); document.body.appendChild(mask);
try { document.body.classList.add('scroll-lock'); } catch (e) {}
let timer = 0;
const dismiss = () => { clearTimeout(timer); mask.remove(); try { document.body.classList.remove('scroll-lock'); } catch (e) {} };
close.addEventListener('click', dismiss);
mask.addEventListener('click', (e) => { if (e.target === mask) dismiss(); });
timer = setTimeout(dismiss, 8000);
}
function memoSysDueCheck() {
try {
if (!window.openModal) return;
const c = memoRemindCfg();
if (!c.en) return; // 受全局「备忘提醒」总开关控制（关了全不弹）
const today = memoDayStr(new Date());
const a = memoItems();
const hits = a.filter(x => x && !x.done && x.due === today && memoRemindOf(x).sysDue && x.sysDueShown !== today);
if (!hits.length) return;
hits.sort((x, y) => (x.ts || 0) - (y.ts || 0)); // 最早记录的先弹
const it = hits[0];
it.sysDueShown = today; memoSave(a);
window.openModal('备忘到点提醒', '', () => {}, { noInput: true, staticText: '「' + memoClip(it.t, 40) + '」今天截止，别忘了做哦' });
vibrate([60, 40, 60]);
} catch (e) {}
}
function memoEditRemind(it) {
if (editingNow()) return;
if (!window.openModal) return;
const r = memoRemindOf(it);
const labels = { chat: '聊天概率提醒', sysDue: '到点弹窗提醒', contact: '联系人弹窗提醒' };
const pills = ['chat', 'sysDue', 'contact'].map(k => ({ label: labels[k] + (r[k] ? ' · 开' : ' · 关'), value: k }));
window.openModal('提醒方式', '', (v) => {
if (!v) return;
const a = memoItems(); const cur = a.find(x => x.id === it.id); if (!cur) return;
const rr = memoRemindOf(cur); rr[v] = rr[v] ? 0 : 1; cur.remind = rr; memoSave(a); memoRender();
toast(rr[v] ? '已开启' : '已关闭');
}, { noInput: true, staticText: '「' + memoClip(it.t, 18) + '」  点一项切换开关', pills: pills, pillSubmit: true });
}
function memoRemindTick() {
try {
const c = memoRemindCfg();
if (!c.en || c.prob <= 0) return;
const h = new Date().getHours(); if (h >= 23 || h < 6) return; // 深夜静默，同吃饭提醒
if (Date.now() - c.last < 2 * 86400000) return; // 至少隔 2 天，不用太频繁（#238 用户反馈）
if (Math.random() * 100 >= c.prob) return;
memoRemindFire();
} catch (e) {}
}
memoRenderRemind();
if (memoRemindBtn) memoRemindBtn.addEventListener('click', () => {
if (editingNow()) return;
const on = !memoRemindCfg().en;
memoRemindSetCfg({ en: on ? 1 : 0 }); memoRenderRemind();
toast(on ? '已开启：TA 会偶尔在聊天里提醒你的备忘' : '已关闭：TA 不再提醒备忘');
});
if (memoRemindProbBtn) memoRemindProbBtn.addEventListener('click', () => {
if (editingNow()) return;
if (!window.openModal) return;
window.openModal('提醒触发概率（%）', String(memoRemindCfg().prob), (v) => {
if (v === null || v === '') return;
const n = parseInt(v, 10);
if (isNaN(n) || n < 0 || n > 100) { toast('请输入 0-100 的整数'); return; }
memoRemindSetCfg({ prob: n }); memoRenderRemind();
toast(n <= 0 ? '已设置：基本不会触发' : '已设置：每 4 分钟掷一次，命中后至少隔 2 天再提醒');
});
});
const memoAddRemindState = { chat: 1, sysDue: 0, contact: 0 };
const chipsEl = document.getElementById('memo-remind-chips');
function memoRenderChips() {
if (!chipsEl) return;
Array.prototype.forEach.call(chipsEl.querySelectorAll('.memo-rc'), el => {
el.classList.toggle('on', !!memoAddRemindState[el.getAttribute('data-r')]);
});
}
if (chipsEl) {
chipsEl.addEventListener('click', (e) => {
const el = e.target.closest('.memo-rc'); if (!el) return;
if (editingNow()) return;
const k = el.getAttribute('data-r');
memoAddRemindState[k] = memoAddRemindState[k] ? 0 : 1;
memoRenderChips(); vibrate(5);
});
memoRenderChips();
}
window.memoRemindTickNow = memoRemindTick; // 手动/回归验证触发口（同 triggerTaInviteNow 惯例）
setTimeout(memoRemindTick, 60000);
setInterval(memoRemindTick, 240000); // 每 4 分钟一掷（同吃饭提醒），命中且当天未提醒过才发
setInterval(memoSysDueCheck, 300000); // 到点弹窗每 5 分钟检查（必定触发，打开应用/回前台亦检查）
document.addEventListener('mochi-fg-resume', function () { setTimeout(memoRemindTick, 2000 + Math.floor(Math.random() * 4000)); setTimeout(memoSysDueCheck, 1500); }); // 回前台补触发（同 ta-ask 通道）
document.addEventListener('contact-switched', () => { if (!memoPage.hidden) memoRender(); });
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("memo-app.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("memo-app.js"); try { console.error("[JS] memo-app.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[memo-app.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/memo-arc.js ===== */
(function () { try {
(function () {
const GNS = 'xy-home-v2';
const page = document.getElementById('page-memo-arc');
const root = document.getElementById('narc-root');
function gStore() { try { return window.xyStore(GNS); } catch (e) { return null; } }
function toast(m) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = m; t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer); t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 1800);
}
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function mdstr(ts) { const d = new Date(ts); return (d.getMonth() + 1) + '月' + d.getDate() + '日'; }
function short(s, n) { s = String(s == null ? '' : s); n = n || 18; return s.length > n ? s.slice(0, n) + '…' : s; }
function strim(v) { return String(v == null ? '' : v).trim(); }
const KTYPES = [
['klike', '我发现TA喜欢'], ['kdislike', '我知道TA不喜欢'], ['kdo', '我发现TA会'],
['kusual', 'TA平时会'], ['konlyme', 'TA只在我面前'], ['kless', 'TA不太会表达'],
['kcare', 'TA其实很在意'], ['kmicro', 'TA的小习惯'], ['ksurprise', '让我意外的地方'],
['kother', '其他发现']
];
const LEGACY_TYPES = [
['like', 'TA喜欢'], ['dislike', 'TA不喜欢'], ['habit', 'TA习惯'], ['care', 'TA在意'],
['do', 'TA会'], ['dont', 'TA不会'], ['good', 'TA擅长'], ['bad', 'TA不擅长'],
['fear', 'TA害怕'], ['need', 'TA需要'], ['truth', 'TA其实'], ['us', '我们之间'], ['other', '其他']
];
const TYPE_MAP = {};
LEGACY_TYPES.concat(KTYPES).forEach(t => { TYPE_MAP[t[0]] = t[1]; });
function typeLabel(t) { return TYPE_MAP[t] || '其他发现'; }
const SRCS = [['think', '我认为'], ['told', 'TA告诉我的'], ['seen', '我观察到的'], ['confirmed', '已确认']];
const SRC_MAP = {}; SRCS.forEach(s => { SRC_MAP[s[0]] = s[1]; });
const SRC_PILLS = SRCS.map(s => ({ label: s[1], value: s[0] }));
const SRC_DOT = { think: 2, told: 4, seen: 3, confirmed: 5 };
const DOT_PILLS = [[1, '●○○○○ 刚有感觉'], [2, '●●○○○ 有几分'], [3, '●●●○○ 比较确定'], [4, '●●●●○ 很确定'], [5, '●●●●● 已确认']]
.map(d => ({ label: d[1], value: String(d[0]) }));
function dotsStr(n) { n = parseInt(n, 10); if (isNaN(n)) n = 0; n = Math.max(0, Math.min(5, n)); return '●'.repeat(n) + '○'.repeat(5 - n); }
function legacyLevelOf(d) { return d >= 5 ? '2' : (d >= 3 ? '1' : '0'); }
const WHO_GROUPS = [
{ name: '基本资料', fields: [
['nick', '昵称', '例如：小梦、阿梦', 0],
['call', '称呼', '你们互相怎么叫对方？', 0],
['bday', '生日', '例如：3月14日（不确定也可以猜）', 0],
['calllike', 'TA喜欢的称呼', '例如：被叫小名会高兴', 0],
['calldis', 'TA讨厌的称呼', '例如：不确定就先空着', 0],
['age', '年龄', '例如：看起来十七八岁 / 永远十七岁', 0],
['constel', '星座', '例如：双鱼座（不确定就猜一个TA像的）', 0],
['identity', '身份', '例如：住在梦里的人', 0],
['nature', '性格', '例如：安静、慢热，其实很温柔', 0],
['looks', '外貌', '头发、眼睛、常穿的衣服……', 1],
['intro', '自我介绍', '如果TA要介绍自己，会怎么说？', 1]
] },
{ name: '世界设定', fields: [
['origin', '来自哪里', '例如：梦的另一边', 0],
['realm', '属于什么世界', '例如：梦境 / 现实的倒影', 0],
['relation', '与现实世界的关系', '例如：偶尔重叠，大多时候平行', 1]
] },
{ name: '存在方式', sub: '不用写成绝对设定，「不固定」「说不好」也是答案。', fields: [
['visible', '能否被看见', '例如：不固定 / 偶尔能被看见', 0],
['touch', '能否被触碰', '例如：可以产生体感', 0],
['exist', '存在方式', '例如：通常在身边，但不一定能被直接观察', 0],
['where', '平时在哪里', '例如：说不好，感觉就在旁边', 0],
['leave', '是否会离开', '例如：会离开一阵子，但总会回来', 0],
['power', '特殊能力 / 特殊设定', '例如：能让房间变得安静', 1]
] }
];
const RELATE_FIELDS = [
['call', 'TA对我的称呼', '例如：名字、小笨蛋，或者只是「你」', 0],
['attitude', 'TA对我的态度', '例如：嘴上平淡，其实很纵容', 0],
['intimacy', '表达亲密的方式', '例如：不会抱，但会把头靠过来', 0],
['approach', '主动靠近我的方式', '例如：假装路过，然后停下来', 0],
['accompany', '陪伴我的方式', '例如：我不说话的时候，就安静待着', 0],
['comfort', '安慰我的方式', '例如：不讲道理，只说「有我在」', 0],
['loveway', '表达喜欢的方式', '例如：不说喜欢，但记得我说过的每件小事', 0],
['boundary', 'TA的雷区 / 底线', '例如：不喜欢被开玩笑说「再见」', 0],
['fight', '不愉快时TA会', '例如：先沉默，但会先递台阶', 0]
];
const POS_FIELDS = [
['usual', '通常', '例如：身边', 0],
['often', '偶尔', '例如：身后 / 左侧 / 房间另一边', 0],
['special', '特殊情况', '例如：感觉不到TA位置的时候，可能是在打盹', 1]
];
const IFW_FIELDS = [
['since', '从什么时候开始', '例如：今年春天 / 某个梦之后', 0],
['world', '当前世界', '例如：海边小镇', 0],
['mine', '我的身份', '例如：花店老板', 0],
['role', 'TA的身份', '例如：咖啡店老板', 0],
['rel', '我们的关系', '例如：恋人 / 刚认识', 0]
];
const FIELD_INDEX = {};
WHO_GROUPS.forEach(g => g.fields.forEach(f => { FIELD_INDEX[f[0]] = { map: 'who', label: f[1], ph: f[2], multi: f[3] }; }));
RELATE_FIELDS.forEach(f => { FIELD_INDEX[f[0]] = { map: 'relate', label: f[1], ph: f[2], multi: f[3] }; });
POS_FIELDS.forEach(f => { FIELD_INDEX[f[0]] = { map: 'pos', label: f[1], ph: f[2], multi: f[3] }; });
IFW_FIELDS.forEach(f => { FIELD_INDEX[f[0]] = { map: 'ifw', label: f[1], ph: f[2], multi: f[3] }; });
const TASTE_TABS = [['like', '喜欢'], ['dislike', '不喜欢'], ['pref', '偏好']];
const LIKE_CATS = ['食物', '饮料', '颜色', '动物', '植物', '天气', '季节', '地方', '活动', '音乐', '游戏', '其他'];
const HABIT_TABS = [['daily', '日常习惯'], ['micro', '小动作'], ['expr', '表达习惯'], ['comp', '陪伴习惯']];
const HABIT_PH = {
daily: '例如：天黑以后才出现 / 喜欢待在窗边',
micro: '例如：想事情的时候会沉默',
expr: '例如：不说想你，会问「你梦见什么了」',
comp: '例如：我难过的时候不说话，只是待在旁边'
};
const THING_TABS = [['use', 'TA常用'], ['fav', 'TA喜欢'], ['gave', 'TA送我'], ['igave', '我送TA'], ['ours', '我们共有']];
const THING_PH = {
use: '例如：常用的耳机',
fav: '例如：那把旧伞',
gave: '例如：TA送给我的玩偶',
igave: '例如：我送TA的发绳',
ours: '例如：我们的小屋钥匙'
};
const SHARED_TABS = [['first', '第一次'], ['habit', '共同经历'], ['secret', '只有我们知道的事'], ['day', '特别日子'], ['thing', '特别物品'], ['place', '特别地点'], ['timeline', '时间线']];
const BOND_CATS = { first: '第一次', habit: '共同经历', secret: '只有我们知道的事', day: '特别日子', thing: '特别物品', place: '特别地点' };
const BOND_PH = {
first: '例如：第一次一起玩游戏',
habit: '例如：每晚互道晚安',
secret: '例如：只有我们知道的暗号',
day: '例如：在一起的第一百天',
thing: '例如：那半块橡皮',
place: '例如：常一起发呆的天台'
};
const BUILTIN_TABS = { tastes: TASTE_TABS, habits: HABIT_TABS, things: THING_TABS, shared: SHARED_TABS.filter(t => t[0] !== 'timeline') };
const TAB_GROUP_TITLE = { tastes: 'TA的喜好', habits: 'TA的习惯', things: 'TA的物品', shared: '我们的共同记录' };
const FALLBACK_TAB = { tastes: 'pref', habits: 'daily', things: 'use', shared: 'habit' }; // 自定义标签被删时条目迁移目标
function tabsOf(group, arc) {
const hide = (arc.hide && arc.hide[group]) || [];
const base = (BUILTIN_TABS[group] || []).filter(t => hide.indexOf(t[0]) < 0);
const custom = ((arc.tags && arc.tags[group]) || []).map(t => [t.id, t.label]);
return base.concat(custom);
}
function partnerNameOf(cid) {
let name = '';
try { name = String(window.xyStore(GNS + ':' + cid).get('lbl-partner') || '').trim(); } catch (e) {}
if (!name) {
try {
const cs = window.getContacts ? window.getContacts() : [];
const c = cs.find(x => x.id === cid);
if (c && c.name) name = c.name;
} catch (e) {}
}
return name || 'TA';
}
function deskRoster(cid) {
let list = [];
try { list = JSON.parse(window.xyStore(GNS + ':' + cid).get('cjian-roster') || '[]'); } catch (e) {}
return Array.isArray(list) ? list : [];
}
function roster() {
const out = [], seen = {};
const push = (a, cid) => { (Array.isArray(a) ? a : []).forEach(x => { if (x && x.name && x.id && !seen[x.id]) { seen[x.id] = 1; out.push({ id: x.id, name: x.name, cid: cid || null, virtual: false }); } }); };
let cs = null;
try { cs = window.getContacts ? window.getContacts() : null; } catch (e) {}
const desks = (cs && cs.length ? cs : [{ id: 'default' }]);
desks.forEach(c => {
const list = deskRoster(c.id);
if (list.length) push(list, c.id);
else {
let seeded = false;
try { seeded = !!window.xyStore(GNS + ':' + c.id).get('cjian-seeded'); } catch (e) {}
if (!seeded) out.push({ id: '', name: partnerNameOf(c.id), cid: c.id, virtual: true });
}
});
push(JSON.parse(gStore().get('cjian-roster') || '[]'), null);
return out;
}
function materializeDesk(cid) {
try {
const ds = window.xyStore(GNS + ':' + cid);
const list = deskRoster(cid);
if (list.length) { ds.set('cjian-seeded', '1'); return list[0].id; }
let seeded = false;
try { seeded = !!ds.get('cjian-seeded'); } catch (e) {}
if (seeded) return '';
const entry = { id: makeId(), name: partnerNameOf(cid), offsetMin: 0 };
ds.set('cjian-roster', JSON.stringify([entry]));
ds.set('cjian-seeded', '1');
return entry.id;
} catch (e) { return ''; }
}
function keyOf(id) { return 'narc-' + id; }
function loadRaw(id) { const s = gStore(); if (!s) return null; try { const o = JSON.parse(s.get(keyOf(id)) || 'null'); if (o && typeof o === 'object') return o; } catch (e) {} return null; }
function saveArc(id, o) { const s = gStore(); if (s) { try { s.set(keyOf(id), JSON.stringify(o)); } catch (e) {} } }
function normObj(v) { return (v && typeof v === 'object' && !Array.isArray(v)) ? v : null; }
function makeId() { return 'n' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
function ensureArc(id) {
let o = loadRaw(id), dirty = false;
if (!o) { o = { created: Date.now(), loves: [], bonds: [], moments: [], records: [], wonders: [], history: [] }; dirty = true; }
['loves', 'bonds', 'moments', 'records', 'wonders', 'history', 'tastes', 'habits', 'things', 'ifchanges', 'dreams', 'quotes'].forEach(k => { if (!Array.isArray(o[k])) { o[k] = []; dirty = true; } });
if (!normObj(o.tags)) { o.tags = {}; dirty = true; }
['tastes', 'habits', 'things', 'shared'].forEach(k => { if (!Array.isArray(o.tags[k])) { o.tags[k] = []; dirty = true; } });
if (!normObj(o.hide)) { o.hide = {}; dirty = true; }
['tastes', 'habits', 'things', 'shared'].forEach(k => { if (!Array.isArray(o.hide[k])) { o.hide[k] = []; dirty = true; } });
if (!normObj(o.who)) { o.who = { f: {} }; dirty = true; } else if (!normObj(o.who.f)) { o.who.f = {}; dirty = true; }
if (!normObj(o.relate)) { o.relate = { f: {}, notes: [] }; dirty = true; }
else { if (!normObj(o.relate.f)) { o.relate.f = {}; dirty = true; } if (!Array.isArray(o.relate.notes)) { o.relate.notes = []; dirty = true; } }
if (!normObj(o.pos)) { o.pos = { usual: '', often: '', special: '' }; dirty = true; }
else ['usual', 'often', 'special'].forEach(k => { if (typeof o.pos[k] !== 'string') { o.pos[k] = ''; dirty = true; } });
if (!normObj(o.ifw)) { o.ifw = { world: '', mine: '', role: '', rel: '' }; dirty = true; }
else ['world', 'mine', 'role', 'rel'].forEach(k => { if (typeof o.ifw[k] !== 'string') { o.ifw[k] = ''; dirty = true; } });
(o.loves || []).forEach(it => {
if (!it) return;
if (!it.src) { it.src = (String(it.level) === '2') ? 'confirmed' : 'seen'; dirty = true; }
if (it.dots == null) { it.dots = (String(it.level) === '2') ? 5 : (String(it.level) === '1' ? 3 : 2); dirty = true; }
});
if (dirty) saveArc(id, o);
return o;
}
function curId() { try { return gStore().get('narc-cur') || ''; } catch (e) { return ''; } }
function setCur(id) { try { gStore().set('narc-cur', id); } catch (e) {} }
function seedDefaultRoster() {
try {
if (roster().some(x => !x.virtual)) return; // 已有真身，不播种
let cid = 'default';
try {
const m = String(window.activePrefix ? window.activePrefix() : '').match(/xy-home-v2:([^:]+)$/);
if (m) cid = m[1];
} catch (e) {}
materializeDesk(cid);
} catch (e) {}
}
let cur = '';
let view = 'home';           // home|who|tastes|habits|relate|knows|pos|things|dream|voice|shared|ifw|search
let searchQ = '';
const tab = { tastes: 'like', habits: 'daily', things: 'use', shared: 'first', knows: 'cards' };
const VALID_VIEWS = ['home', 'who', 'tastes', 'habits', 'relate', 'knows', 'pos', 'things', 'dream', 'voice', 'shared', 'ifw', 'search'];
window.openNarc = function (view0) {
syncCur();
if (!page || !root) return;
document.querySelectorAll('.page').forEach(p => p.hidden = true);
page.hidden = false;
view = (view0 && VALID_VIEWS.indexOf(view0) >= 0) ? view0 : 'home';
tab.tastes = 'like'; tab.habits = 'daily'; tab.things = 'use'; tab.shared = 'first'; tab.knows = 'cards';
searchQ = '';
render();
};
window.openNarcShared = function () {
syncCur();
if (!roster().length) { window.openNarc(); return; }
window.openNarc('shared');
};
window.closeNarc = function () {
if (!page) return;
page.classList.remove('full');
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const home = document.getElementById('page-phone');
if (home) home.hidden = false;
};
function syncCur() {
seedDefaultRoster(); // 全局还没有真身时，把当前桌面联系人种为第一个梦角（与 cjian.seedIfEmpty 同键同标记）
const real = roster().filter(x => !x.virtual); // 虚拟 chip 只作入口展示，不参与选中
if (!real.length) { cur = ''; return; }
const c = curId();
cur = real.some(x => x.id === c) ? c : real[0].id;
setCur(cur);
}
function render() {
if (!root) return;
if (window.mochiDataPending && window.mochiDataPending()) {
root.innerHTML = window.mochiLoadingHtml('梦角档案');
return;
}
syncCur();
const r = roster();
let h = '';
if (view === 'home') h += '<div class="narc-ai-note">这里不是 AI：本站没有任何 AI 功能，梦角档案只是记录——里面每一条都由你自己写下。</div>';
h += '<div class="narc-chips">';
r.forEach(c => {
h += '<button class="narc-chip' + (!c.virtual && c.id === cur ? ' on' : '') + '" data-op="pick-roster" data-rid="' + esc(c.id) + '" data-cid="' + esc(c.cid || '') + '">' + esc(c.name) + '</button>';
});
h += '<button class="narc-chip narc-addchip" data-op="add-roster">＋ 添加</button>';
h += '</div>';
if (!cur) {
h += '<div class="narc-empty">还没有可以写档案的梦角<br>梦角会跟着桌面联系人自动建档，也可以在下方手动添一位';
h += '<br><button class="ne-btn" data-op="add-roster">添加梦角</button></div>';
root.innerHTML = h;
return;
}
const arc = ensureArc(cur); // created 初始化在这：打开即开始计相处天数
h += (view === 'home') ? overviewHTML(arc, r) : sectionHTML(arc, r);
root.innerHTML = h;
}
if (window.mochiOnDataReady) window.mochiOnDataReady(function () { try { render(); } catch (e) {} });
function activeLovesOf(arc) { return arc.loves.filter(x => x.status !== 'retired'); }
function filledN(m, keys) { return keys.filter(k => String(m[k] || '').trim()).length; }
function overviewHTML(arc, r) {
const rosterName = (r.find(x => x.id === cur) || {}).name || 'TA';
const days = Math.max(0, Math.floor((Date.now() - arc.created) / 86400000));
const activeLoves = activeLovesOf(arc);
const sharedN = arc.bonds.length + arc.moments.length + arc.records.length;
const wondersOpen = arc.wonders.filter(w => !w.solved).length;
let recent = null;
activeLoves.forEach(x => { if (!recent || x.updated > recent.updated) recent = x; });
let h = '<div class="narc-hero">';
h += '<div class="narc-hero-top"><span class="narc-name">' + esc(rosterName) + '</span><span class="narc-days">一起留下 · ' + days + ' 天</span></div>';
h += '<div class="narc-hero-sub">「我对TA的了解」不是TA的全部，是我和TA相处以后、慢慢知道的事。</div>';
h += '<div class="narc-stats">';
h += '<div class="narc-stat"><b>' + activeLoves.length + '</b><span>了解</span></div>';
h += '<div class="narc-stat"><b>' + sharedN + '</b><span>共同记录</span></div>';
h += '<div class="narc-stat"><b>' + arc.moments.length + '</b><span>重要时刻</span></div>';
h += '<div class="narc-stat"><b>' + wondersOpen + '</b><span>还不了解</span></div>';
h += '</div>';
if (recent) {
h += '<div class="narc-recent"><b>最近发现</b>　' + esc(typeLabel(recent.type)) + '……' + esc(short(recent.text, 26));
h += '<span class="nr-date">' + mdstr(recent.updated) + '</span></div>';
}
h += '</div>';
h += menuHTML(arc);
h += '<div class="narc-tools"><button class="narc-tool" data-op="search-open">🔍 搜索档案</button><button class="narc-tool" data-op="export">📋 复制整份档案</button></div>';
return h;
}
function menuHTML(arc) {
const whoFilled = WHO_GROUPS.reduce((n, g) => n + g.fields.filter(f => String(arc.who.f[f[0]] || '').trim()).length, 0);
const relFilled = RELATE_FIELDS.filter(f => String(arc.relate.f[f[0]] || '').trim()).length + arc.relate.notes.length;
const posFilled = filledN(arc.pos, ['usual', 'often', 'special']);
const ifwFilled = IFW_FIELDS.filter(f => String(arc.ifw[f[0]] || '').trim()).length + arc.ifchanges.length;
const wondersOpen = arc.wonders.filter(w => !w.solved).length;
const rows = [
['who', 'TA是谁', '基本资料 · 世界设定 · 存在方式', whoFilled],
['tastes', 'TA的喜好', '喜欢 / 不喜欢 / 偏好', arc.tastes.length],
['habits', 'TA的习惯', '日常 · 小动作 · 表达 · 陪伴', arc.habits.length],
['relate', 'TA与我的相处', '称呼 · 态度 · 亲密 · 陪伴的方式', relFilled],
['knows', '我对TA的了解', '发现 ' + activeLovesOf(arc).length + ' · 未解 ' + wondersOpen, activeLovesOf(arc).length, true],
['pos', 'TA的位置感', 'TA常出现的位置与方位', posFilled],
['things', 'TA的物品', '常用 · 喜欢 · 互赠 · 共有', arc.things.length],
['dream', 'TA的梦境', 'TA做过的、愿意让你知道的梦', arc.dreams.length],
['voice', 'TA的声音', 'TA说过的话——原话记下来', arc.quotes.length],
['shared', '我们的共同记录', '第一次 · 共同经历 · 时间线', arc.bonds.length + arc.moments.length + arc.records.length],
['ifw', '当前IF世界', 'TA在这个世界里的身份与变化', ifwFilled]
];
let h = '<div class="narc-menu">';
rows.forEach(row => {
h += '<button class="narc-mrow" data-op="nav" data-view="' + row[0] + '">';
h += '<span class="nm-main"><span class="nm-title">' + esc(row[1]) + (row[4] ? '<i class="nm-core">核心</i>' : '') + '</span>';
h += '<span class="nm-desc">' + esc(row[2]) + '</span></span>';
h += (row[3] > 0 ? '<span class="nm-count">' + row[3] + '</span>' : '');
h += '<span class="nm-arrow">›</span></button>';
});
h += '</div>';
return h;
}
function backHomeRow() {
return '<div class="narc-backrow"><button class="narc-backhome" data-op="nav" data-view="home">‹ 返回总览</button></div>';
}
function sectHead(title, sub, addBtnHtml) {
let h = '<div class="narc-sect"><div><h3>' + esc(title) + '</h3>' + (sub ? '<div class="narc-sect-sub">' + esc(sub) + '</div>' : '') + '</div>';
h += '<span class="narc-sect-btns">' + (addBtnHtml || '') + '<button class="narc-copy" data-op="export-sect">复制</button></span>';
h += '</div>';
return h;
}
function fieldRowsHTML(mapObj, fields, mapName) {
let h = '<div class="narc-fields">';
fields.forEach(f => {
const val = String(mapObj[f[0]] == null ? '' : mapObj[f[0]]);
const empty = !val.trim();
h += '<button class="narc-frow" data-op="efield" data-map="' + mapName + '" data-key="' + f[0] + '">';
h += '<span class="nf-label">' + esc(f[1]) + '</span>';
h += '<span class="nf-val' + (empty ? ' empty' : '') + '">' + (empty ? esc(f[2]) : esc(val)) + '</span>';
h += '<span class="nf-edit">›</span></button>';
});
h += '</div>';
return h;
}
function tabsHTML(tabs, curVal, viewKey) {
let h = '<div class="narc-btabs">';
tabs.forEach(t => { h += '<button class="narc-btab' + (curVal === t[0] ? ' on' : '') + '" data-op="stab" data-view="' + viewKey + '" data-tab="' + t[0] + '">' + esc(t[1]) + '</button>'; });
if (viewKey !== 'knows') h += '<button class="narc-btab narc-tabmg" data-op="mgtab" data-group="' + viewKey + '">管理</button>';
h += '</div>';
return h;
}
function itemShell(inner, metaHtml) {
return '<div class="narc-item">' + inner + '<div class="ni-meta">' + (metaHtml || '') + '</div></div>';
}
function opBtn(op, label, attrs, warn) {
return '<button class="nk-op' + (warn ? ' warn' : '') + '" data-op="' + op + '"' + (attrs || '') + '>' + label + '</button>';
}
function sectionHTML(arc, r) {
const SECS = {
who: ['TA是谁', '对应「关于我」——这里记的是TA。'], tastes: ['TA的喜好', '喜欢什么、不喜欢什么、以及那些说不清的偏好。'],
habits: ['TA的习惯', '相处久了才会注意到的部分。'], relate: ['TA与我的相处', '我的档案记「我希望怎么相处」，这里记「TA实际上怎么和我相处」。'],
knows: ['我对TA的了解', '不是系统告诉你的设定，是你一点点发现的TA。'], pos: ['TA的位置感', '不是固定坐标，是「我感觉TA常在哪边」。'],
things: ['TA的物品', '和TA有关的物件，也是记忆的一部分。'], dream: ['TA的梦境', 'TA做过的梦——有时候梦比话更真实。'],
voice: ['TA的声音', 'TA说过的原话——语气和用词，都是TA的一部分。'],
shared: ['我们的共同记录', '只记录「我们」共同发生的事——这是两个人的档案。'],
ifw: ['当前IF世界', '世界母档在【我的档案·IF世界】；这里只写TA在这一侧的样子。'],
search: ['搜索档案', '在TA的全部档案里找一句话。']
};
const meta = SECS[view] || SECS.who;
let h = backHomeRow();
h += sectHead(meta[0], meta[1], null);
if (view === 'who') h += whoHTML(arc);
else if (view === 'tastes') h += tastesHTML(arc);
else if (view === 'habits') h += habitsHTML(arc);
else if (view === 'relate') h += relateHTML(arc);
else if (view === 'knows') h += knowsHTML(arc);
else if (view === 'pos') h += posHTML(arc);
else if (view === 'things') h += thingsHTML(arc);
else if (view === 'dream') h += dreamHTML(arc);
else if (view === 'voice') h += voiceHTML(arc);
else if (view === 'shared') h += sharedHTML(arc);
else if (view === 'ifw') h += ifwHTML(arc);
else if (view === 'search') h += searchHTML(arc);
return h;
}
function whoHTML(arc) {
let h = '';
WHO_GROUPS.forEach(g => {
h += '<div class="narc-ghead">' + esc(g.name) + (g.sub ? '<span class="narc-gsub">' + esc(g.sub) + '</span>' : '') + '</div>';
h += fieldRowsHTML(arc.who.f, g.fields, 'who');
});
return h;
}
function tastesHTML(arc) {
let h = tabsHTML(tabsOf('tastes', arc), tab.tastes, 'tastes');
const curLabel = (tabsOf('tastes', arc).find(t => t[0] === tab.tastes) || [])[1] || '';
h += sectHead(curLabel, '', '<button class="narc-add" data-op="add-li" data-kind="taste">＋ 记一条</button>');
const items = arc.tastes.filter(x => x.g === tab.tastes).slice().sort((a, b) => b.created - a.created);
if (!items.length) {
const tip = tab.tastes === 'like' ? 'TA喜欢什么呢？<br>从最确定的一件开始记吧。' : (tab.tastes === 'dislike' ? 'TA不喜欢什么呢？<br>同样自由地记录。' : '例如：喜欢安静的地方。<br>比起热闹，更喜欢两个人待着。');
return h + '<div class="narc-empty">' + tip + '</div>';
}
items.forEach(it => {
const inner = '<div class="ni-top">' + (it.cat ? '<span class="ni-cat">' + esc(it.cat) + '</span>' : '') + '</div><div class="ni-text">' + esc(it.t) + '</div>' + imgHTML(it);
h += itemShell(inner, '<span class="nk-ops">' + opBtn('img-li', it.img ? '换图' : '配图', ' data-kind="taste" data-id="' + it.id + '"') + opBtn('edit-li', '编辑', ' data-kind="taste" data-id="' + it.id + '"') + opBtn('del-li', '删除', ' data-kind="taste" data-id="' + it.id + '"', 1) + '</span>');
});
return h;
}
function habitsHTML(arc) {
let h = tabsHTML(tabsOf('habits', arc), tab.habits, 'habits');
const curLabel = (tabsOf('habits', arc).find(t => t[0] === tab.habits) || [])[1] || '';
h += sectHead(curLabel, '', '<button class="narc-add" data-op="add-li" data-kind="habit">＋ 记一条</button>');
const items = arc.habits.filter(x => x.g === tab.habits).slice().sort((a, b) => b.created - a.created);
if (!items.length) {
const tips = { daily: '通常什么时候出现？喜欢待在哪里？<br>独处的时候、无聊的时候会做什么？', micro: '想事情的时候会沉默、靠近的时候不马上说话……<br>这种小动作最容易拼出真实的TA。', expr: 'TA习惯怎么表达？直接说出口，还是绕个弯？', comp: 'TA是怎么陪你的？' };
return h + '<div class="narc-empty">' + (tips[tab.habits] || '') + '</div>';
}
items.forEach(it => {
const inner = '<div class="ni-top"></div><div class="ni-text">' + esc(it.t) + '</div>' + imgHTML(it);
h += itemShell(inner, '<span class="nk-ops">' + opBtn('img-li', it.img ? '换图' : '配图', ' data-kind="habit" data-id="' + it.id + '"') + opBtn('edit-li', '编辑', ' data-kind="habit" data-id="' + it.id + '"') + opBtn('del-li', '删除', ' data-kind="habit" data-id="' + it.id + '"', 1) + '</span>');
});
return h;
}
function relateHTML(arc) {
let h = fieldRowsHTML(arc.relate.f, RELATE_FIELDS, 'relate');
h += '<div class="narc-ghead">相处里的瞬间<span class="narc-gsub">那些说不进分类里的小事</span></div>';
h += '<div style="margin:0 2px 10px;text-align:right"><button class="narc-add" data-op="add-li" data-kind="rnote">＋ 记一件小事</button></div>';
if (!arc.relate.notes.length) h += '<div class="narc-empty">例如：TA不一定会直接说喜欢，但是会待在我旁边。</div>';
arc.relate.notes.slice().sort((a, b) => b.created - a.created).forEach(it => {
const inner = '<div class="ni-top"></div><div class="ni-text">' + esc(it.t) + '</div>';
h += itemShell(inner, '<span class="nk-ops">' + opBtn('edit-li', '编辑', ' data-kind="rnote" data-id="' + it.id + '"') + opBtn('del-li', '删除', ' data-kind="rnote" data-id="' + it.id + '"', 1) + '</span>');
});
return h;
}
function knowsHTML(arc) {
const KT = [['cards', '发现卡片'], ['wonders', '还不了解'], ['changes', '理解变化']];
let h = tabsHTML(KT, tab.knows, 'knows');
if (tab.knows === 'cards') return h + cardsHTML(arc);
if (tab.knows === 'wonders') return h + wondersHTML(arc);
return h + changesHTML(arc);
}
function cardsHTML(arc) {
let h = sectHead('我发现…', '每一条都是你自己的发现——不必全是事实，感觉也算数。', '<button class="narc-add" data-op="add-know">＋ 记录新的发现</button>');
const items = arc.loves.slice().sort((a, b) => b.created - a.created);
if (!items.length) return h + '<div class="narc-empty">还没有发现卡片。<br>从今天的一个小观察开始：TA今天做了什么？</div>';
items.forEach(it => {
const retired = it.status === 'retired';
h += '<div class="narc-k' + (retired ? ' retired' : '') + '">';
h += '<div class="nk-top"><span class="nk-type">' + esc(typeLabel(it.type)) + '……</span>';
h += '<span class="nk-src">' + esc(SRC_MAP[it.src] || '我观察到的') + '</span>';
h += '<span class="nk-dots">' + dotsStr(it.dots) + '</span>';
h += '</div>';
h += '<div class="nk-text">' + esc(it.text) + '</div>';
const note = (it.note != null && String(it.note).trim()) ? it.note : (it.why || '');
if (note) h += '<div class="nk-why">' + esc(note) + '</div>';
h += '<div class="nk-meta"><span class="nk-date">' + (retired ? '' : '记录于 ' + mdstr(it.updated || it.created)) + '</span>';
h += '<span class="nk-ops">';
if (retired) {
h += opBtn('restore-know', '恢复适用', ' data-id="' + it.id + '"') + opBtn('del-know', '删除', ' data-id="' + it.id + '"', 1);
} else {
h += opBtn('edit-know', '编辑', ' data-id="' + it.id + '"') + opBtn('revise-know', '重新理解', ' data-id="' + it.id + '"') + opBtn('retire-know', '暂不适用', ' data-id="' + it.id + '"') + opBtn('del-know', '删除', ' data-id="' + it.id + '"', 1);
}
h += '</span></div></div>';
});
return h;
}
function wondersHTML(arc) {
let h = sectHead('我还不了解TA的地方', '档案里的留白——留给未来的你们。', '<button class="narc-add" data-op="add-wonder">＋ 记一个想了解的事</button>');
const open = arc.wonders.filter(w => !w.solved);
const solved = arc.wonders.filter(w => w.solved);
if (!open.length && !solved.length) {
return h + '<div class="narc-empty">不要急着把TA研究透。<br>把正想知道、还没答案的问题留在这里。</div>';
}
open.forEach(w => {
const inner = '<div class="ni-top"><span class="ni-tag">还不了解</span></div><div class="ni-text">' + esc(w.text) + '</div>';
h += itemShell(inner, '<span class="ni-date">' + mdstr(w.created) + '</span><span class="nk-ops">' + opBtn('solve-wonder', '已了解', ' data-id="' + w.id + '"') + opBtn('del-wonder', '删除', ' data-id="' + w.id + '"', 1) + '</span>');
});
if (solved.length) {
h += '<div class="narc-sect" style="margin-top:16px"><h3 style="opacity:.7">已解开的疑问</h3></div>';
solved.forEach(w => {
const inner = '<div class="ni-top"><span class="ni-tag">已了解</span></div><div class="ni-text">' + esc(w.text) + '</div>';
h += '<div class="narc-item solved">' + inner + '<div class="ni-meta"><span class="ni-date">' + (w.solvedAt ? mdstr(w.solvedAt) + ' 有了答案' : '') + '</span><span class="nk-ops">' + opBtn('reopen-wonder', '重新打开', ' data-id="' + w.id + '"') + opBtn('del-wonder', '删除', ' data-id="' + w.id + '"', 1) + '</span></div></div>';
});
}
return h;
}
function changesHTML(arc) {
const idx = arc.history.map(function (ev, i) { return { ev: ev, i: i }; });
if (!idx.length) {
return '<div class="narc-empty">还没有理解上的变化。<br>当有一天你发现自己——「原来TA不是我以为的那样」——它会出现在这里。</div>';
}
return window.mochiHistFold(idx.map(function (o) {
return { ts: Number(o.ev.time) || 0, html: '<div class="narc-hist"><span class="nh-dot"></span><div class="nh-wrap"><div class="nh-date">' + mdstr(o.ev.time) + '</div><div class="nh-text">' + String(o.ev.text || '').replace(/〈([^〈]*)〉/g, '<em>「$1」</em>') + '</div>' + opBtn('del-hist', '删除', ' data-id="' + o.i + '"', 1) + '</div></div>' };
}), {
key: 'memo-hist',
todayEmpty: '<div class="dc-h-day-empty">今天没有新的理解变化</div>'
});
}
function posHTML(arc) { return fieldRowsHTML(arc.pos, POS_FIELDS, 'pos'); }
function thingsHTML(arc) {
let h = tabsHTML(tabsOf('things', arc), tab.things, 'things');
const curLabel = (tabsOf('things', arc).find(t => t[0] === tab.things) || [])[1] || '';
h += sectHead(curLabel, '', '<button class="narc-add" data-op="add-li" data-kind="thing">＋ 记一件</button>');
const items = arc.things.filter(x => x.g === tab.things).slice().sort((a, b) => b.created - a.created);
if (!items.length) {
return h + '<div class="narc-empty">TA常用的东西、TA送你的东西、你们共有的东西……<br>都可以记在这里。</div>';
}
items.forEach(it => {
const inner = '<div class="ni-top"></div><div class="ni-text">' + esc(it.t) + '</div>' + imgHTML(it);
h += itemShell(inner, '<span class="nk-ops">' + opBtn('img-li', it.img ? '换图' : '配图', ' data-kind="thing" data-id="' + it.id + '"') + opBtn('edit-li', '编辑', ' data-kind="thing" data-id="' + it.id + '"') + opBtn('del-li', '删除', ' data-kind="thing" data-id="' + it.id + '"', 1) + '</span>');
});
return h;
}
function dreamHTML(arc) {
let h = sectHead('TA的梦境', 'TA做过的梦——有时候梦比话更真实。', '<button class="narc-add" data-op="add-dream">＋ 记一个梦</button>');
const items = arc.dreams.slice().sort((a, b) => b.created - a.created);
if (!items.length) {
return h + '<div class="narc-empty">TA说过的、被你记住的那些梦。<br>梦见你了吗？梦里有你吗？</div>';
}
items.forEach(it => {
const inner = '<div class="ni-top"></div><div class="ni-text">' + esc(it.text) + '</div>' + imgHTML(it);
h += itemShell(inner, '<span class="ni-date">' + esc(it.date) + '</span><span class="nk-ops">'
+ opBtn('img-li', it.img ? '换图' : '配图', ' data-kind="dream" data-id="' + it.id + '"')
+ opBtn('know-from-dream', '记为了解', ' data-id="' + it.id + '"')
+ opBtn('edit-dream', '编辑', ' data-id="' + it.id + '"')
+ opBtn('del-dream', '删除', ' data-id="' + it.id + '"', 1) + '</span>');
});
return h;
}
function voiceHTML(arc) {
let h = sectHead('TA说过的话', '原话记下来——语气、用词、停顿，都是TA的一部分。', '<button class="narc-add" data-op="add-quote">＋ 记一句话</button>');
const items = arc.quotes.slice().sort((a, b) => b.created - a.created);
if (!items.length) {
return h + '<div class="narc-empty">TA的口头禅、某次认真说过的话、<br>让你记到现在的语气……都值得原样留住。</div>';
}
items.forEach(it => {
const inner = '<div class="ni-top">' + (it.scene ? '<span class="ni-tag">' + esc(it.scene) + '</span>' : '') + '</div>'
+ '<div class="ni-text ni-quote">「' + esc(it.text) + '」</div>' + imgHTML(it);
h += itemShell(inner, '<span class="ni-date">' + esc(it.date) + '</span><span class="nk-ops">'
+ opBtn('img-li', it.img ? '换图' : '配图', ' data-kind="quote" data-id="' + it.id + '"')
+ opBtn('know-from-quote', '记为了解', ' data-id="' + it.id + '"')
+ opBtn('edit-quote', '编辑', ' data-id="' + it.id + '"')
+ opBtn('del-quote', '删除', ' data-id="' + it.id + '"', 1) + '</span>');
});
return h;
}
function timelineItems(arc) {
const arr = [];
arc.bonds.forEach(b => arr.push({ t: b.created, text: b.text, date: b.date || '', tag: BOND_CATS[b.cat] || '共同经历', kind: 'bond', id: b.id }));
arc.moments.forEach(m => arr.push({ t: m.created, text: m.text, date: m.date || '', tag: '重要时刻', star: true, kind: 'moment', id: m.id }));
arc.records.forEach(rc => arr.push({ t: rc.created, text: rc.text, date: rc.date || '', tag: '相处记录', kind: 'record', id: rc.id, momentId: rc.momentId }));
arc.dreams.forEach(d => arr.push({ t: d.created, text: d.text, date: d.date || '', tag: '梦境', kind: 'dream', id: d.id }));
arc.quotes.forEach(q => arr.push({ t: q.created, text: '「' + q.text + '」', date: q.date || '', tag: 'TA的声音', kind: 'quote', id: q.id }));
arc.loves.forEach(l => { if (l.status !== 'retired') arr.push({ t: l.created, text: typeLabel(l.type) + '……' + l.text, date: '', tag: '发现', kind: 'love', id: l.id }); });
arc.history.forEach(ev => arr.push({ t: ev.time, text: ev.text || '', date: '', tag: '理解变化', kind: 'hist', id: '' }));
return arr.sort((a, b) => b.t - a.t);
}
function sharedHTML(arc) {
const shTabs = [['timeline', '时间线']].concat(tabsOf('shared', arc));
let h = tabsHTML(shTabs, tab.shared, 'shared');
if (tab.shared === 'timeline') {
h += sectHead('我们的时间线', '第一次、共同经历、特别的日子，都在这里连成一条线。', '<button class="narc-add" data-op="add-record">＋ 写一条相处</button>');
const arr = timelineItems(arc);
if (!arr.length) return h + '<div class="narc-empty">还没有共同记录。<br>第一次见面、第一次聊天、第一次被TA主动找……都值得记下来。</div>';
const items = [];
arr.forEach(x => {
let inner = '<div class="ni-top">';
if (x.kind === 'record') {
inner += '<button class="ni-star' + (x.momentId ? ' on' : '') + '" data-op="toggle-moment" data-kind="record" data-id="' + x.id + '" title="记为重要时刻">⭐</button>';
} else if (x.star) {
inner += '<span class="ni-star on">⭐</span>';
}
inner += '<span class="ni-tag">' + esc(x.tag) + '</span></div>';
inner += '<div class="ni-text">' + esc(x.text) + '</div>';
let ops = '';
if (x.kind === 'bond' || x.kind === 'record' || x.kind === 'moment') {
ops = '<span class="nk-ops">' + opBtn('edit-entry', '编辑', ' data-kind="' + x.kind + '" data-id="' + x.id + '"') + opBtn('del-entry', '删除', ' data-kind="' + x.kind + '" data-id="' + x.id + '"', 1) + '</span>';
}
items.push({ ts: Number(x.t) || 0, html: itemShell(inner, '<span class="ni-date">' + esc(x.date) + '</span>' + ops) });
});
return h + window.mochiHistFold(items, { key: 'memo-moment', todayEmpty: '<div class="dc-h-day-empty">今天还没有新的共同记录</div>' });
}
const catLabel = (tabsOf('shared', arc).find(t => t[0] === tab.shared) || [])[1] || BOND_CATS[tab.shared] || '';
const isBuiltinCat = !!BOND_CATS[tab.shared];
h += sectHead(catLabel, '', '<button class="narc-add" data-op="add-bond" data-cat="' + tab.shared + '">＋ 记一条「' + esc(catLabel) + '」</button>');
const items = arc.bonds.filter(b => b.cat === tab.shared).sort((a, b) => (a.date || '').localeCompare(b.date || ''));
if (!items.length) {
const tips = { first: '第一次见面、第一次聊天、第一次被TA主动找、第一次一起玩游戏……', habit: '你们之间自然形成的共同习惯。', secret: '只有我们知道的事。', day: '值得标记的日子。', thing: '有故事的物件。', place: '有回忆的地方。' };
return h + '<div class="narc-empty">' + esc(tips[tab.shared] || '这个分类下还没有记录。') + '<br>点上面「＋」记下来。</div>';
}
items.forEach(b => {
const inner = '<div class="ni-top"><span class="ni-tag">' + esc(catLabel) + '</span></div><div class="ni-text">' + esc(b.text) + '</div>' + imgHTML(b);
h += itemShell(inner, '<span class="ni-date">' + esc(b.date || '') + '</span><span class="nk-ops">'
+ opBtn('img-li', b.img ? '换图' : '配图', ' data-kind="bond" data-id="' + b.id + '"')
+ opBtn('edit-entry', '编辑', ' data-kind="bond" data-id="' + b.id + '"')
+ opBtn('del-entry', '删除', ' data-kind="bond" data-id="' + b.id + '"', 1) + '</span>');
});
return h;
}
function ifwHTML(arc) {
let h = fieldRowsHTML(arc.ifw, IFW_FIELDS, 'ifw');
h += '<div class="narc-ghead">TA在这个世界的变化<span class="narc-gsub">例如：在这个世界TA可以被看见 / 住在我家隔壁</span></div>';
h += '<div style="margin:0 2px 10px;text-align:right"><button class="narc-add" data-op="add-li" data-kind="ifch">＋ 记一条变化</button></div>';
if (!arc.ifchanges.length) h += '<div class="narc-empty">换到IF世界后，TA有什么不一样？</div>';
arc.ifchanges.slice().sort((a, b) => b.created - a.created).forEach(it => {
const inner = '<div class="ni-top"></div><div class="ni-text">' + esc(it.t) + '</div>';
h += itemShell(inner, '<span class="nk-ops">' + opBtn('edit-li', '编辑', ' data-kind="ifch" data-id="' + it.id + '"') + opBtn('del-li', '删除', ' data-kind="ifch" data-id="' + it.id + '"', 1) + '</span>');
});
return h;
}
function imgHTML(it) { return (it && it.img) ? '<img class="ni-img" src="' + it.img + '" alt="">': ''; }
function imgListOf(kind, arc) {
if (kind === 'taste') return arc.tastes;
if (kind === 'habit') return arc.habits;
if (kind === 'thing') return arc.things;
if (kind === 'bond') return arc.bonds;
if (kind === 'record') return arc.records;
if (kind === 'dream') return arc.dreams;
return arc.quotes;
}
let imgTarget = null;
function pickImg(kind, id) {
if (!window.openModal) return;
const arc = ensureArc(cur);
const it = imgListOf(kind, arc).find(x => x.id === id);
if (it && it.img) {
window.openModal('这条已配图', '', function (v) {
if (v === 'del') { delete it.img; saveArc(cur, arc); toast('已移除配图'); render(); }
else if (v === 'new') { imgTarget = { kind: kind, id: id }; window.mochiFilePickFire(ensureImgInput()); }
}, { noInput: true, pill: 'new', pills: [{ label: '换一张', value: 'new' }, { label: '移除配图', value: 'del' }] });
return;
}
imgTarget = { kind: kind, id: id };
window.mochiFilePickFire(ensureImgInput());
}
function ensureImgInput() {
let inp = document.getElementById('narc-img-input');
if (inp) return inp;
inp = document.createElement('input');
inp.type = 'file'; inp.accept = 'image/*'; inp.id = 'narc-img-input';
inp.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:1;margin:0;padding:0;border:0;overflow:hidden;clip:rect(0 0 0 0);clip-path:inset(50%);white-space:nowrap;';
inp.addEventListener('change', function () {
const f = inp.files && inp.files[0];
const tgt = imgTarget; imgTarget = null; inp.value = '';
if (!f || !tgt || !tgt.id) { if (!f) toast('没有取到图片，请再选一次'); return; }
compressImg(f, function (dataURL) {
if (!dataURL) return; // #1270：没导入成功（闸已给过提示）就别把空图写进手账
const arc = ensureArc(cur);
const it = imgListOf(tgt.kind, arc).find(x => x.id === tgt.id);
if (!it) return;
it.img = dataURL; saveArc(cur, arc); toast('已配上图'); render();
});
});
document.body.appendChild(inp);
return inp;
}
function compressImg(file, cb) {
if (!window.mochiImgCompressTo) { toast('图片处理组件没加载上（缓存过旧或离线），请重新打开页面再试'); cb(null); return; }
window.mochiImgCompressTo(file, { maxSide: 640, quality: 0.72, tag: 'memo-img' }).then((out) => {
if (!out) toast('这张图本机浏览器处理不了，换一张小图试试');
cb(out || null);
});
}
function tabLabelOf(group, arc, id) { const t = tabsOf(group, arc).find(t2 => t2[0] === id); return t ? t[1] : ''; }
function searchScan(arc) {
const out = [];
const pushF = (fields, m, viewName) => fields.forEach(f => {
const v = String(m[f[0]] == null ? '' : m[f[0]]);
if (v.trim()) out.push({ view: viewName, tab: '', head: f[1], text: v });
});
WHO_GROUPS.forEach(g => pushF(g.fields, arc.who.f, 'who'));
pushF(RELATE_FIELDS, arc.relate.f, 'relate');
pushF(POS_FIELDS, arc.pos, 'pos');
pushF(IFW_FIELDS, arc.ifw, 'ifw');
arc.tastes.forEach(it => out.push({ view: 'tastes', tab: it.g, head: 'TA的喜好', text: it.t }));
arc.habits.forEach(it => out.push({ view: 'habits', tab: it.g, head: 'TA的习惯', text: it.t }));
arc.things.forEach(it => out.push({ view: 'things', tab: it.g, head: 'TA的物品', text: it.t }));
arc.relate.notes.forEach(it => out.push({ view: 'relate', tab: '', head: '相处里的瞬间', text: it.t }));
activeLovesOf(arc).forEach(it => out.push({ view: 'knows', tab: 'cards', head: typeLabel(it.type), text: it.text + (it.note ? '　' + it.note : '') }));
arc.wonders.forEach(w => out.push({ view: 'knows', tab: 'wonders', head: '还不了解', text: w.text }));
arc.history.forEach(ev => out.push({ view: 'knows', tab: 'changes', head: '理解变化', text: ev.text || '' }));
arc.dreams.forEach(it => out.push({ view: 'dream', tab: '', head: 'TA的梦境', text: it.text }));
arc.quotes.forEach(it => out.push({ view: 'voice', tab: '', head: 'TA的声音', text: it.text + (it.scene ? '　' + it.scene : '') }));
arc.bonds.forEach(b => out.push({ view: 'shared', tab: b.cat, head: BOND_CATS[b.cat] || tabLabelOf('shared', arc, b.cat) || '共同记录', text: b.text }));
arc.moments.forEach(m => out.push({ view: 'shared', tab: 'timeline', head: '重要时刻', text: m.text }));
arc.records.forEach(rc => out.push({ view: 'shared', tab: 'timeline', head: '相处记录', text: rc.text }));
arc.ifchanges.forEach(it => out.push({ view: 'ifw', tab: '', head: 'IF世界的变化', text: it.t }));
return out;
}
function searchHTML(arc) {
let h = '<div class="narc-search"><input id="narc-q" class="narc-q" value="' + esc(searchQ) + '" placeholder="搜：喜欢、梦、第一次……" maxlength="40"></div>';
h += '<div id="narc-results">' + searchResultsHTML(arc) + '</div>';
return h;
}
function searchResultsHTML(arc) {
const q = searchQ.trim().toLowerCase();
if (!q) return '<div class="narc-empty">输入关键词，找TA档案里的任何一句话。</div>';
const hits = searchScan(arc).filter(x => (x.text + ' ' + x.head).toLowerCase().indexOf(q) >= 0);
if (!hits.length) return '<div class="narc-empty">没有找到含「' + esc(searchQ.trim()) + '」的记录。</div>';
let h = '';
hits.slice(0, 80).forEach(x => {
h += '<button class="narc-sr" data-op="jump" data-view="' + x.view + '" data-tab="' + esc(x.tab || '') + '">';
h += '<span class="nsr-head">' + esc(x.head) + '</span><span class="nsr-text">' + esc(short(x.text, 60)) + '</span></button>';
});
if (hits.length > 80) h += '<div class="narc-hint">还有 ' + (hits.length - 80) + ' 条没显示，换个更具体的关键词试试。</div>';
return h;
}
function exportText(arc, sectView) {
const rosterName = (roster().find(x => x.id === cur) || {}).name || 'TA';
const days = Math.max(0, Math.floor((Date.now() - arc.created) / 86400000));
const L = ['〔梦角档案 · ' + rosterName + '〕', '一起留下 · ' + days + ' 天'];
const blocks = [];
const add = (vn, head, lines) => { if (lines.length) blocks.push({ vn: vn, head: head, lines: lines }); };
WHO_GROUPS.forEach(g => add('who', 'TA是谁 · ' + g.name, g.fields.filter(f => String(arc.who.f[f[0]] || '').trim()).map(f => f[1] + '：' + arc.who.f[f[0]])));
add('tastes', 'TA的喜好', arc.tastes.map(it => (tabLabelOf('tastes', arc, it.g) || '') + (it.cat ? '·' + it.cat + ' ' : '') + it.t));
add('habits', 'TA的习惯', arc.habits.map(it => (tabLabelOf('habits', arc, it.g) ? '[' + tabLabelOf('habits', arc, it.g) + '] ' : '') + it.t));
add('relate', 'TA与我的相处', RELATE_FIELDS.filter(f => String(arc.relate.f[f[0]] || '').trim()).map(f => f[1] + '：' + arc.relate.f[f[0]])
.concat(arc.relate.notes.map(it => '· ' + it.t)));
add('knows', '我对TA的了解', activeLovesOf(arc).map(it => typeLabel(it.type) + '……' + it.text + '　(' + (SRC_MAP[it.src] || '') + ' ' + dotsStr(it.dots) + ')'));
add('knows', '还不了解', arc.wonders.filter(w => !w.solved).map(w => '？' + w.text));
add('knows', '理解变化', arc.history.map(ev => mdstr(ev.time) + ' ' + (ev.text || '')));
add('pos', 'TA的位置感', POS_FIELDS.filter(f => String(arc.pos[f[0]] || '').trim()).map(f => f[1] + '：' + arc.pos[f[0]]));
add('things', 'TA的物品', arc.things.map(it => (tabLabelOf('things', arc, it.g) ? '[' + tabLabelOf('things', arc, it.g) + '] ' : '') + it.t));
add('dream', 'TA的梦境', arc.dreams.map(it => (it.date ? it.date + ' ' : '') + it.text));
add('voice', 'TA的声音', arc.quotes.map(it => '「' + it.text + '」' + (it.scene ? '　——' + it.scene : '')));
add('shared', '我们的共同记录', arc.bonds.map(b => (BOND_CATS[b.cat] || tabLabelOf('shared', arc, b.cat) || '共同记录') + '：' + b.text)
.concat(arc.moments.map(m => '⭐' + m.text))
.concat(arc.records.map(rc => '· ' + rc.text)));
add('ifw', '当前IF世界', IFW_FIELDS.filter(f => String(arc.ifw[f[0]] || '').trim()).map(f => f[1] + '：' + arc.ifw[f[0]])
.concat(arc.ifchanges.map(it => '· ' + it.t)));
const wantAll = !sectView || sectView === 'home';
(wantAll ? blocks : blocks.filter(b => b.vn === sectView)).forEach(b => {
L.push(''); L.push('—— ' + b.head + ' ——');
b.lines.forEach(t => L.push(t));
});
return L.join('\n');
}
function doExport(sectView) {
const text = exportText(ensureArc(cur), sectView);
if (!text) { toast('这一页还没有可复制的内容'); return; }
if (navigator.clipboard && navigator.clipboard.writeText) {
navigator.clipboard.writeText(text).then(function () { toast('已复制，可粘贴保存'); }, function () { fallbackCopy(text); });
} else fallbackCopy(text);
}
function fallbackCopy(text) {
try {
const ta = document.createElement('textarea');
ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
document.body.appendChild(ta); ta.focus(); ta.select();
const okc = document.execCommand('copy');
document.body.removeChild(ta);
toast(okc ? '已复制，可粘贴保存' : '复制失败，请重试');
} catch (e) { toast('复制失败，请重试'); }
}
function manageTabs(group) {
if (!window.openModal || !TAB_GROUP_TITLE[group]) return;
const arc = ensureArc(cur);
const customs = arc.tags[group] || [];
const hides = arc.hide[group] || [];
const pills = [];
customs.forEach(t => pills.push({ label: '删除「' + t.label + '」', value: 'del:' + t.id }));
BUILTIN_TABS[group].forEach(t => {
if (hides.indexOf(t[0]) >= 0) pills.push({ label: '恢复「' + t[1] + '」', value: 'res:' + t[0] });
else pills.push({ label: '隐藏「' + t[1] + '」', value: 'hide:' + t[0] });
});
pills.push({ label: '＋ 新增标签', value: 'add' });
window.openModal('管理「' + TAB_GROUP_TITLE[group] + '」的标签', '', function (v) {
if (!v) return;
if (v === 'add') {
const ctl2 = window.openModal('新标签名称', '', function (v2) {
const label = strim(v2);
if (!label) { ctl2.stay(); ctl2.focus(); return; }
const a = ensureArc(cur);
a.tags[group].push({ id: 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1e3).toString(36), label: label });
saveArc(cur, a); toast('已添加标签'); render();
}, { placeholder: '例如：口头禅（最多 8 个字）', maxlength: 8 });
return;
}
const i = v.indexOf(':'), act = v.slice(0, i), arg = v.slice(i + 1);
const a = ensureArc(cur);
if (act === 'del') {
a.tags[group] = a.tags[group].filter(t => t.id !== arg);
const lists = { tastes: a.tastes, habits: a.habits, things: a.things, shared: a.bonds };
(lists[group] || []).forEach(it => {
if (it.g === arg) it.g = FALLBACK_TAB[group];
if (it.cat === arg) it.cat = FALLBACK_TAB[group];
});
if (tab[group] === arg) tab[group] = FALLBACK_TAB[group];
} else if (act === 'hide') {
const visibleAfter = tabsOf(group, a).filter(t => t[0] !== arg);
if (!visibleAfter.length) { toast('至少保留一个标签'); return; }
if (a.hide[group].indexOf(arg) < 0) a.hide[group].push(arg);
if (tab[group] === arg) {
if (group === 'shared') tab.shared = 'timeline';
else tab[group] = visibleAfter[0][0];
}
} else if (act === 'res') {
a.hide[group] = a.hide[group].filter(t => t !== arg);
}
saveArc(cur, a); toast('已更新标签'); render();
}, { noInput: true, pills: pills });
}
function addQuote() {
if (!window.openModal) return;
let phase = 'text', text = '', scene = '', ctl = null;
ctl = window.openModal('TA说了什么？', '', function (v) {
if (phase === 'text') {
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
text = t; phase = 'scene';
ctl.stay(); ctl.title('是在什么场景说的？（可选）'); ctl.hint('例如：晚安前 / 第一次视频的时候。');
ctl.text(''); ctl.maxLen(30); ctl.ph('可留空'); ctl.okText('下一步');
return;
}
if (phase === 'scene') {
scene = strim(v); phase = 'date';
ctl.stay(); ctl.title('是哪天说的？'); ctl.hint('留空默认今天。');
ctl.text(mdstr(Date.now())); ctl.maxLen(30); ctl.input(true); ctl.ph('如 8月3日'); ctl.okText('保存');
return;
}
if (phase === 'date') {
const arc = ensureArc(cur);
arc.quotes.push({ id: makeId(), text: text, scene: scene, date: strim(v) || mdstr(Date.now()), created: Date.now() });
saveArc(cur, arc); toast('TA的话记下了'); render();
}
}, { placeholder: '原话写这里——TA的原谅、语气和用词都是TA的一部分', maxlength: 200 });
}
function editQuote(id) {
const arc = ensureArc(cur); const it = arc.quotes.find(x => x.id === id); if (!it || !window.openModal) return;
let phase = 'text', nt = '', ns = it.scene || '', ctl = null;
ctl = window.openModal('编辑这句话', it.text, function (v) {
if (phase === 'text') {
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
nt = t; phase = 'scene';
ctl.stay(); ctl.title('场景（可选）');
ctl.text(it.scene || ''); ctl.maxLen(30); ctl.ph('可留空'); ctl.okText('下一步');
return;
}
if (phase === 'scene') {
ns = strim(v); phase = 'date';
ctl.stay(); ctl.title('是哪天说的？');
ctl.text(it.date || mdstr(Date.now())); ctl.maxLen(30); ctl.input(true); ctl.ph('如 8月3日'); ctl.okText('保存');
return;
}
if (phase === 'date') {
it.text = nt; it.scene = ns; it.date = strim(v) || mdstr(Date.now());
saveArc(cur, arc); toast('已更新'); render();
}
}, { placeholder: '原话', maxlength: 200 });
}
function delQuote(id) {
if (!window.openModal) return;
window.openModal('删掉这句话？', '', function (v) {
if (v !== 'del') return;
const arc = ensureArc(cur);
arc.quotes = arc.quotes.filter(x => x.id !== id);
saveArc(cur, arc); toast('已删除'); render();
}, { noInput: true, pill: 'del', pills: [{ label: '取消', value: 'no' }, { label: '删除', value: 'del' }] });
}
function knowFrom(kind, id) {
const arc = ensureArc(cur);
const arr = kind === 'dream' ? arc.dreams : arc.quotes;
const it = arr.find(x => x.id === id);
if (it && window.openModal) addKnow(it.text);
}
function fieldMapOf(mapName, arc) {
if (mapName === 'who') return arc.who.f;
if (mapName === 'relate') return arc.relate.f;
if (mapName === 'pos') return arc.pos;
return arc.ifw;
}
function editField(mapName, key) {
const def = FIELD_INDEX[key]; if (!def || !window.openModal) return;
const arc = ensureArc(cur);
const m = fieldMapOf(mapName, arc);
window.openModal(def.label, m[key] || '', function (v) {
m[key] = strim(v);
saveArc(cur, arc); toast('已记下'); render();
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
if (kind === 'taste') return tab.tastes === 'like' ? '例如：布丁 / 雨天的窗边' : (tab.tastes === 'dislike' ? '例如：被催着做决定' : '例如：比起热闹，更喜欢两个人待着。');
if (kind === 'habit') return HABIT_PH[tab.habits];
if (kind === 'thing') return THING_PH[tab.things];
if (kind === 'rnote') return '例如：TA不一定会直接说喜欢，但是会待在我旁边。';
return '例如：在这个世界TA可以被看见了。';
}
function liTitle(kind) {
if (kind === 'taste') return (TASTE_TABS.find(t => t[0] === tab.tastes) || [])[1] || '';
if (kind === 'habit') return (HABIT_TABS.find(t => t[0] === tab.habits) || [])[1] || '';
if (kind === 'thing') return (THING_TABS.find(t => t[0] === tab.things) || [])[1] || '';
if (kind === 'rnote') return '相处里的一件小事';
return 'TA在这个世界的变化';
}
function addLi(kind) {
if (!window.openModal) return;
const useCat = kind === 'taste' && tab.tastes === 'like';
let cat = '', phase = useCat ? 'cat' : 'text', ctl = null;
ctl = window.openModal(liTitle(kind), '', function (v) {
if (phase === 'cat') {
if (!v) return;
cat = String(v); phase = 'text';
ctl.stay(); ctl.pills([]); ctl.title('具体是什么呢？');
ctl.input(true); ctl.maxLen(100); ctl.ph(liPh(kind)); ctl.okText('保存');
return;
}
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
const arc = ensureArc(cur);
const item = { id: makeId(), t: t, created: Date.now() };
if (kind === 'taste') { item.g = tab.tastes; item.cat = (tab.tastes === 'like') ? (cat || '其他') : ''; }
else if (kind === 'habit') item.g = tab.habits;
else if (kind === 'thing') item.g = tab.things;
listOf(kind, arc).push(item);
saveArc(cur, arc); toast('已记下'); render();
}, useCat ? { noInput: true, pills: LIKE_CATS.map(c => ({ label: c, value: c })) } : { placeholder: liPh(kind), maxlength: 120 });
}
function editLi(kind, id) {
const arc = ensureArc(cur); const it = listOf(kind, arc).find(x => x.id === id); if (!it || !window.openModal) return;
const reCat = kind === 'taste' && it.g === 'like';
let phase = reCat ? 'cat' : 'text', newCat = it.cat || '', ctl = null;
ctl = window.openModal('编辑', it.t, function (v) {
if (phase === 'cat') {
if (!v) return;
newCat = String(v); phase = 'text';
ctl.stay(); ctl.pills([]); ctl.title('内容');
ctl.input(true); ctl.text(it.t); ctl.maxLen(120); ctl.ph('内容'); ctl.okText('保存');
return;
}
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
it.t = t; if (reCat) it.cat = newCat;
saveArc(cur, arc); toast('已更新'); render();
}, reCat ? { noInput: true, pill: it.cat, pills: LIKE_CATS.map(c => ({ label: c, value: c })) } : { placeholder: '内容', maxlength: 120 });
}
function delLi(kind, id) {
if (!window.openModal) return;
window.openModal('删除这条？', '', function (v) {
if (v !== 'del') return;
const arc = ensureArc(cur);
const arr = listOf(kind, arc);
const i = arr.findIndex(x => x.id === id);
if (i >= 0) arr.splice(i, 1);
saveArc(cur, arc); toast('已删除'); render();
}, { noInput: true, pill: 'del', pills: [{ label: '取消', value: 'no' }, { label: '删除', value: 'del' }] });
}
function addKnow(prefill) {
if (!window.openModal) return;
let phase = 'type', pType = '', pText = '', pNote = '', pSrc = 'seen', ctl = null;
ctl = window.openModal('记录一条新的发现', prefill || '', function (v) {
if (phase === 'type') {
if (!v) return;
pType = String(v); phase = 'text';
ctl.stay(); ctl.pills([]);
ctl.title(typeLabel(pType) + '……');
ctl.hint('写下你的发现，一句话就好。');
ctl.input(true); ctl.maxLen(140); ctl.ph('例如：喜欢在下雨天待在窗边');
if (prefill) ctl.text(prefill);
ctl.okText('下一步');
return;
}
if (phase === 'text') {
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
pText = t; phase = 'note';
ctl.stay(); ctl.title('我的备注（可选）'); ctl.hint('后来发现的事、当时的场景，都可以补在这里。');
ctl.text(''); ctl.maxLen(160); ctl.ph('可留空'); ctl.okText('下一步');
return;
}
if (phase === 'note') {
pNote = strim(v); phase = 'src';
ctl.stay(); ctl.input(false); ctl.pills(SRC_PILLS, pSrc);
ctl.title('这条发现是怎么来的？'); ctl.hint('不必都是「事实」——你的感觉也算数。');
ctl.okText('下一步');
return;
}
if (phase === 'src') {
if (!v) return;
pSrc = String(v); phase = 'dots';
ctl.stay(); ctl.pills(DOT_PILLS, String(SRC_DOT[pSrc] || 3));
ctl.title('现在有多确定？'); ctl.hint('了解程度不是好感度——只是「我有多大把握」。');
ctl.okText('保存');
return;
}
if (phase === 'dots') {
const d = Math.max(1, Math.min(5, parseInt(v, 10) || 3));
const arc = ensureArc(cur); const now = Date.now();
arc.loves.push({ id: makeId(), type: pType, text: pText, note: pNote, why: pNote, src: pSrc, dots: d, level: legacyLevelOf(d), created: now, updated: now, status: 'active', revisions: [] });
arc.history.push({ time: now, text: '「' + typeLabel(pType) + '」新增了解：' + short(pText) });
saveArc(cur, arc); toast('记下了一条了解'); render();
}
}, { noInput: true, pills: KTYPES.map(t => ({ label: t[1], value: t[0] })) });
}
function editKnowFlow(id, revise) {
const arc0 = ensureArc(cur); const it = arc0.loves.find(x => x.id === id); if (!it || !window.openModal) return;
let phase = 'text', nt = '', nn = '', ns = it.src || 'seen', nd = (it.dots != null ? it.dots : 3), ctl = null;
ctl = window.openModal(revise ? '重新理解TA' : '编辑这条了解', it.text, function (v) {
if (phase === 'text') {
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
nt = t; phase = 'note';
ctl.stay(); ctl.title('我的备注（可选）'); ctl.hint(revise ? '旧的看法会保留在「理解变化」里。' : '改动理解，也可以留一句话理由。');
ctl.text(it.note != null ? (it.note || '') : (it.why || '')); ctl.maxLen(160); ctl.ph('可留空'); ctl.okText('下一步');
return;
}
if (phase === 'note') {
nn = strim(v); phase = 'src';
ctl.stay(); ctl.input(false); ctl.pills(SRC_PILLS, ns);
ctl.title('这条发现是怎么来的？'); ctl.okText('下一步');
return;
}
if (phase === 'src') {
if (!v) return;
ns = String(v); phase = 'dots';
ctl.stay(); ctl.pills(DOT_PILLS, String(nd));
ctl.title('现在有多确定？'); ctl.okText('保存');
return;
}
if (phase === 'dots') {
nd = Math.max(1, Math.min(5, parseInt(v, 10) || nd || 3));
const arc = ensureArc(cur); const t2 = arc.loves.find(x => x.id === id); if (!t2) return;
const now = Date.now();
if (revise) {
t2.revisions.push({ text: t2.text, why: t2.why || '', note: t2.note || '', level: t2.level, dots: t2.dots, src: t2.src, time: now });
arc.history.push({ time: now, text: '「' + typeLabel(t2.type) + '」重新理解：〈' + short(t2.text) + '〉→〈' + short(nt) + '〉' });
} else if (t2.text !== nt) {
arc.history.push({ time: now, text: '「' + typeLabel(t2.type) + '」修改：〈' + short(t2.text) + '〉→〈' + short(nt) + '〉' });
}
t2.text = nt; t2.note = nn; t2.why = nn; t2.src = ns; t2.dots = nd; t2.level = legacyLevelOf(nd);
t2.updated = now; if (revise) t2.status = 'active';
saveArc(cur, arc); toast(revise ? '更新了对TA的理解' : '已更新'); render();
}
}, { placeholder: '你发现的TA', maxlength: 140 });
}
function retireKnow(id) {
const arc = ensureArc(cur); const it = arc.loves.find(x => x.id === id); if (!it || !window.openModal) return;
let phase = 'ask', ctl = null;
ctl = window.openModal('暂不适用这条了解？', '', function (v) {
if (phase === 'ask') {
if (v !== 'yes') return;
phase = 'note';
ctl.stay(); ctl.title('想留句话吗？（可选）');
ctl.hint('以后还能回来看，当初为什么暂停。');
ctl.input(true); ctl.maxLen(120); ctl.ph('可留空'); ctl.okText('确认'); ctl.text('');
return;
}
if (phase === 'note') {
it.note = strim(v);
it.status = 'retired'; it.updated = Date.now();
arc.history.push({ time: it.updated, text: '「' + typeLabel(it.type) + '」暂时不再适用：' + short(it.text) });
saveArc(cur, arc); toast('已暂不适用'); render();
}
}, { noInput: true, pill: 'yes', pills: [{ label: '取消', value: 'no' }, { label: '暂不适用', value: 'yes' }] });
}
function restoreKnow(id) {
const arc = ensureArc(cur); const it = arc.loves.find(x => x.id === id); if (!it) return;
it.status = 'active'; it.updated = Date.now();
arc.history.push({ time: it.updated, text: '「' + typeLabel(it.type) + '」恢复适用：' + short(it.text) });
saveArc(cur, arc); toast('已恢复'); render();
}
function delKnow(id) {
if (!window.openModal) return;
window.openModal('删除这条了解？', '', function (v) {
if (v !== 'del') return;
const arc = ensureArc(cur);
arc.loves = arc.loves.filter(x => x.id !== id);
saveArc(cur, arc); toast('已删除'); render();
}, { noInput: true, pill: 'del', pills: [{ label: '取消', value: 'no' }, { label: '删除', value: 'del' }] });
}
function addBond(cat) {
if (!window.openModal) return;
const catLabel = BOND_CATS[cat] || tabLabelOf('shared', ensureArc(cur), cat) || '共同记录';
let phase = 'text', text = '', ctl = null;
ctl = window.openModal('记一条「' + catLabel + '」', '', function (v) {
if (phase === 'text') {
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
text = t; phase = 'date';
ctl.stay(); ctl.title('发生在哪一天？'); ctl.hint('留空默认今天。');
ctl.text(mdstr(Date.now())); ctl.maxLen(30); ctl.input(true); ctl.ph('如 8月3日'); ctl.okText('保存');
return;
}
if (phase === 'date') {
const arc = ensureArc(cur);
arc.bonds.push({ id: makeId(), cat: cat, text: text, date: strim(v) || mdstr(Date.now()), created: Date.now() });
saveArc(cur, arc); toast('已记下'); render();
}
}, { placeholder: BOND_PH[cat] || '', maxlength: 100 });
}
function addRecord() {
if (!window.openModal) return;
let phase = 'text', text = '', ctl = null;
ctl = window.openModal('记一条相处', '', function (v) {
if (phase === 'text') {
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
text = t; phase = 'date';
ctl.stay(); ctl.title('在哪一天？'); ctl.hint('留空默认今天。');
ctl.text(mdstr(Date.now())); ctl.maxLen(30); ctl.input(true); ctl.ph('如 8月25日'); ctl.okText('保存');
return;
}
if (phase === 'date') {
const arc = ensureArc(cur);
arc.records.push({ id: makeId(), text: text, date: strim(v) || mdstr(Date.now()), created: Date.now() });
saveArc(cur, arc); toast('已记下'); render();
}
}, { placeholder: '今天和TA聊了很久……', maxlength: 120 });
}
function editEntry(kind, id) {
const arc = ensureArc(cur);
const arr = kind === 'bond' ? arc.bonds : (kind === 'moment' ? arc.moments : arc.records);
const it = arr.find(x => x.id === id); if (!it || !window.openModal) return;
let phase = 'text', newText = '', ctl = null;
ctl = window.openModal('编辑', it.text, function (v) {
if (phase === 'text') {
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
newText = t; phase = 'date';
ctl.stay(); ctl.title('在哪一天？');
ctl.text(it.date || mdstr(Date.now())); ctl.maxLen(30); ctl.input(true); ctl.ph('如 8月3日'); ctl.okText('保存');
return;
}
if (phase === 'date') {
it.text = newText; it.date = strim(v) || mdstr(Date.now());
saveArc(cur, arc); toast('已更新'); render();
}
}, { placeholder: '内容', maxlength: 120 });
}
function delEntry(kind, id) {
if (!window.openModal) return;
window.openModal('删除这条？', '', function (v) {
if (v !== 'del') return;
const arc = ensureArc(cur);
if (kind === 'bond') arc.bonds = arc.bonds.filter(x => x.id !== id);
else if (kind === 'moment') arc.moments = arc.moments.filter(x => x.id !== id);
else arc.records = arc.records.filter(x => x.id !== id);
saveArc(cur, arc); toast('已删除'); render();
}, { noInput: true, pill: 'del', pills: [{ label: '取消', value: 'no' }, { label: '删除', value: 'del' }] });
}
function delHist(i) {
if (!window.openModal) return;
const arc = ensureArc(cur);
const ev = arc.history[i];
if (!ev) return;
window.openModal('删除这条理解变化？', '', function (v) {
if (v !== 'del') return;
const a = ensureArc(cur);
const j = a.history.findIndex(function (x) { return x && x.time === ev.time && String(x.text || '') === String(ev.text || ''); });
if (j < 0) { toast('这条已经变了，没有删掉任何内容'); return; }
a.history.splice(j, 1);
saveArc(cur, a); toast('已删除'); render();
}, { noInput: true, staticText: String(ev.text || '').slice(0, 40), pill: 'del', pills: [{ label: '取消', value: 'no' }, { label: '删除', value: 'del' }] });
}
function toggleMoment(recId) {
const arc = ensureArc(cur); const rec = arc.records.find(x => x.id === recId); if (!rec) return;
if (rec.momentId) {
arc.moments = arc.moments.filter(m => m.id !== rec.momentId);
rec.momentId = '';
} else {
const m = { id: makeId(), text: rec.text, date: rec.date || mdstr(Date.now()), created: Date.now() };
arc.moments.push(m); rec.momentId = m.id;
arc.history.push({ time: Date.now(), text: '重要时刻：' + short(rec.text) });
}
saveArc(cur, arc); render();
}
function addDream() {
if (!window.openModal) return;
let phase = 'text', text = '', ctl = null;
ctl = window.openModal('记一个梦', '', function (v) {
if (phase === 'text') {
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
text = t; phase = 'date';
ctl.stay(); ctl.title('梦到哪天？'); ctl.hint('留空默认今天。');
ctl.text(mdstr(Date.now())); ctl.maxLen(30); ctl.input(true); ctl.ph('如 8月3日'); ctl.okText('保存');
return;
}
if (phase === 'date') {
const arc = ensureArc(cur);
arc.dreams.push({ id: makeId(), text: text, date: strim(v) || mdstr(Date.now()), created: Date.now() });
saveArc(cur, arc); toast('记住了一个梦'); render();
}
}, { placeholder: 'TA梦见……', maxlength: 200 });
}
function editDream(id) {
const arc = ensureArc(cur); const it = arc.dreams.find(x => x.id === id); if (!it || !window.openModal) return;
let phase = 'text', newText = '', ctl = null;
ctl = window.openModal('编辑这个梦', it.text, function (v) {
if (phase === 'text') {
const t = strim(v); if (!t) { ctl.stay(); ctl.focus(); return; }
newText = t; phase = 'date';
ctl.stay(); ctl.title('梦到哪天？');
ctl.text(it.date || mdstr(Date.now())); ctl.maxLen(30); ctl.input(true); ctl.ph('如 8月3日'); ctl.okText('保存');
return;
}
if (phase === 'date') {
it.text = newText; it.date = strim(v) || mdstr(Date.now());
saveArc(cur, arc); toast('已更新'); render();
}
}, { placeholder: 'TA梦见……', maxlength: 200 });
}
function delDream(id) {
if (!window.openModal) return;
window.openModal('删掉这个梦？', '', function (v) {
if (v !== 'del') return;
const arc = ensureArc(cur);
arc.dreams = arc.dreams.filter(x => x.id !== id);
saveArc(cur, arc); toast('已删除'); render();
}, { noInput: true, pill: 'del', pills: [{ label: '取消', value: 'no' }, { label: '删除', value: 'del' }] });
}
function addWonder() {
if (!window.openModal) return;
window.openModal('记一个想了解的事', '', function (v) {
const t = strim(v); if (!t) return;
const arc = ensureArc(cur);
arc.wonders.push({ id: makeId(), text: t, solved: false, created: Date.now(), solvedAt: null });
saveArc(cur, arc); toast('记下了，留给未来的你们'); render();
}, { placeholder: '例如：TA真正害怕的是什么？', maxlength: 80 });
}
function solveWonder(id) {
const arc = ensureArc(cur); const w = arc.wonders.find(x => x.id === id); if (!w || !window.openModal) return;
window.openModal('「' + short(w.text, 20) + '」已经有答案了吗？', '', function (v) {
if (v === 'only') { w.solved = true; w.solvedAt = Date.now(); saveArc(cur, arc); toast('已了解'); render(); return; }
if (v === 'convert') {
w.solved = true; w.solvedAt = Date.now(); saveArc(cur, arc); render();
setTimeout(function () { addKnow(w.text); }, 0); // 链式开新弹窗必须延后一拍（外层 finally close 会清 cb）
}
}, { noInput: true, pill: 'only', pills: [{ label: '只是已了解', value: 'only' }, { label: '已了解 · 也记为了解', value: 'convert' }] });
}
function reopenWonder(id) {
const arc = ensureArc(cur); const w = arc.wonders.find(x => x.id === id); if (!w) return;
w.solved = false; w.solvedAt = null; saveArc(cur, arc); render();
}
function delWonder(id) {
if (!window.openModal) return;
window.openModal('删除这个疑问？', '', function (v) {
if (v !== 'del') return;
const arc = ensureArc(cur);
arc.wonders = arc.wonders.filter(x => x.id !== id);
saveArc(cur, arc); toast('已删除'); render();
}, { noInput: true, pill: 'del', pills: [{ label: '取消', value: 'no' }, { label: '删除', value: 'del' }] });
}
function dispatch(op, el) {
const id = el.getAttribute('data-id');
const kind = el.getAttribute('data-kind');
switch (op) {
case 'nav': view = el.getAttribute('data-view') || 'home'; render(); break;
case 'stab': { const tv = el.getAttribute('data-view'), tb = el.getAttribute('data-tab'); if (tv && tab[tv] != null) tab[tv] = tb; render(); break; }
case 'pick-roster': {
const rid = el.getAttribute('data-rid') || '';
const cid = el.getAttribute('data-cid') || '';
cur = rid || (cid ? materializeDesk(cid) : '');
if (cur) setCur(cur);
tab.tastes = 'like'; tab.habits = 'daily'; tab.things = 'use'; tab.shared = 'first'; tab.knows = 'cards';
searchQ = '';
render();
break;
}
case 'add-roster': if (window.cjianManage) window.cjianManage({ arc: 1 }); break;
case 'efield': editField(el.getAttribute('data-map'), el.getAttribute('data-key')); break;
case 'add-li': addLi(el.getAttribute('data-kind')); break;
case 'edit-li': editLi(el.getAttribute('data-kind'), id); break;
case 'del-li': delLi(el.getAttribute('data-kind'), id); break;
case 'add-know': addKnow(''); break;
case 'edit-know': editKnowFlow(id, false); break;
case 'revise-know': editKnowFlow(id, true); break;
case 'retire-know': retireKnow(id); break;
case 'restore-know': restoreKnow(id); break;
case 'del-know': delKnow(id); break;
case 'add-bond': addBond(el.getAttribute('data-cat')); break;
case 'add-record': addRecord(); break;
case 'edit-entry': editEntry(kind, id); break;
case 'del-entry': delEntry(kind, id); break;
case 'del-hist': delHist(Number(id)); break; // #1403：理解变化日志按条删
case 'toggle-moment': if (kind === 'record') toggleMoment(id); break;
case 'add-dream': addDream(); break;
case 'edit-dream': editDream(id); break;
case 'del-dream': delDream(id); break;
case 'add-quote': addQuote(); break;
case 'edit-quote': editQuote(id); break;
case 'del-quote': delQuote(id); break;
case 'know-from-dream': knowFrom('dream', id); break;
case 'know-from-quote': knowFrom('quote', id); break;
case 'img-li': pickImg(kind, id); break;
case 'mgtab': manageTabs(el.getAttribute('data-group')); break;
case 'search-open': view = 'search'; searchQ = ''; render(); break;
case 'jump': {
const tv = el.getAttribute('data-view'), tb = el.getAttribute('data-tab');
if (tv && VALID_VIEWS.indexOf(tv) >= 0) {
if (tb && typeof tab[tv] !== 'undefined') tab[tv] = tb;
view = tv; render();
}
break;
}
case 'export': doExport(''); break;
case 'export-sect': doExport(view); break;
case 'add-wonder': addWonder(); break;
case 'solve-wonder': solveWonder(id); break;
case 'reopen-wonder': reopenWonder(id); break;
case 'del-wonder': delWonder(id); break;
}
}
function bind() {
const back = document.getElementById('narc-back');
if (back) back.addEventListener('click', function () { window.closeNarc(); });
const manage = document.getElementById('narc-manage');
if (manage) manage.addEventListener('click', function (e) { e.stopPropagation(); if (window.cjianManage) window.cjianManage({ arc: 1 }); });
const appIcon = document.querySelector('.app[data-app="memo-arc"]');
if (appIcon) {
appIcon.addEventListener('click', function () {
const editing = Array.prototype.some.call(document.querySelectorAll('.app-grid'), g => g.classList.contains('editing'));
if (editing) return;
window.openNarc();
});
}
if (root) {
root.addEventListener('click', function (e) {
const b = e.target.closest('[data-op]');
if (!b) return;
dispatch(b.getAttribute('data-op'), b);
});
root.addEventListener('input', function (e) {
if (e.target && e.target.id === 'narc-q') {
searchQ = e.target.value;
if (!cur) return;
const box = document.getElementById('narc-results');
if (box) box.innerHTML = searchResultsHTML(ensureArc(cur));
}
});
}
}
function boot() { bind(); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("memo-arc.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("memo-arc.js"); try { console.error("[JS] memo-arc.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[memo-arc.js] " + String(__e && __e.message || __e)); } })();