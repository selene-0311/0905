/* 传讯 · 脚本包 7/8 —— 按 index.html 原引用顺序拼接，内含：feature-data.js / update-remind.js / cjian.js / feature-hub.js / settings-help.js / onboarding.js / page-coach.js / card-audit.js / storage-guide.js / mobile-adapt.js / chuanxun-today.js / chuanxun-welcome.js / chuanxun-entry.js / chuanxun-announce.js / chuanxun-music.js / chuanxun-share.js / chuanxun-feed.js / chuanxun-market.js / chuanxun-calendar.js / chuanxun-garden-pet.js / chuanxun-memocard.js / chuanxun-tarot.js */

/* ===== js/feature-data.js ===== */
(function () { try {
(function () {
var G = 'xy-home-v2';
var CID_RE = /^(default|c[0-9a-z]{5,}):(.*)$/; // 联系人 id 生成见 contacts.js：'c' + base36 时间戳 + 随机
var MEDIA_RE = /@@m:([0-9a-f]{32})/g;
var MEDIA_PREFIX = 'media:';
var BLOB_PREFIX = 'font-blob-'; // 上传字体包：全局唯一存储 + 各桌面引用，不属于任何单功能
function parseKey(full) {
if (typeof full !== 'string' || full.indexOf(G + ':') !== 0) return null;
var rest = full.slice(G.length + 1);
if (!rest) return null;
var m = CID_RE.exec(rest);
if (m) return { cid: m[1], suffix: m[2], full: full };
return { cid: null, suffix: rest, full: full };
}
function nsOf(cid) { return cid === null ? G : G + ':' + cid; }
function sharedNsOf(f) { return f.anchor ? G + ':' + f.anchor : G; }
function isSharedNs(f, info) { return info.cid === null || (!!f.anchor && info.cid === f.anchor); }
function whereWord(f) { return f.scope === 'desk' ? '本桌面' : '本机'; }
function curCid() {
try { var c = window.__activeCid; if (c) return c; } catch (e) {}
return 'default';
}
var FEATURES = [
{ id: 'chat', name: '聊天', group: '聊天与社交', scope: 'both', page: 'page-chat', btns: 'cs-export-msgs,cs-import-msgs,cs-clear-msgs',
desc: '聊天记录、聊天设置（气泡/字号/时间轴/输入栏）、表情包与文字库、拍一拍、红包、引用',
res: [/^chat-/, /^cs-(?!avatar-|lbl-)/, /^rp-cover-/, /* #1346: legacy rp-wallet moves to gift; see the chat-row comment block */ /^emoji-last$/, /^emoji-recent/, /^my-emoji-groups$/, /^my-text-groups$/, /^my-invite-groups$/, /^mye-global-migrated$/, /^hide-tab-/, /^hide-ta-sticker$/, /^invite-ask-history$/, /^poke-/, /^rps-score$/, /^scroll-anchor-auto$/, /^sysmsg-/, /^more-tab$/, /^more-cat$/, /^mail-emoji-mode$/, /^qixi-today$/, /^ask-think-secs$/] },
{ id: 'gc', name: '群聊', group: '聊天与社交', scope: 'both', page: 'page-group-chat',
desc: '群聊记录、群分组、群成员资料、群聊美化与设置',
res: [/^gc-/, /^group-chat-msgs$/, /^group-chat-enabled$/] },
{ id: 'cards', name: '字卡库与回复设置', group: '聊天与社交', scope: 'both', page: 'page-custom-cards', btns: 'cc-export,cc-import-data,cc-clear-all',
desc: '自定义/公用/默认字卡、词典、TA 回复字卡、各类概率与开关（回复设置）',
res: [/^cc-/, /^quote-cards/, /^reply-/, /^dc-/, /^dcf-/, /^dict-/, /^rcard-/, /^tm-/, /^rps-/, /^mc-/, /^mh-/, /^rc-/] },
{ id: 'fav', name: '收藏', group: '聊天与社交', scope: 'desk', page: 'page-fav',
desc: '我收藏的消息/字卡/图片与 TA 的收藏',
res: [/^fav-msgs$/, /^fav-img-/, /^fav-media-/, /^fav-settings/, /^fav-ta-/] },
{ id: 'identity', name: '昵称与头像', group: '聊天与社交', scope: 'desk',
desc: '双方当前昵称、头像、聊天页昵称与头像（各功能显示处共用这份资料）',
res: [/^lbl-user$/, /^lbl-partner$/, /^cs-lbl-/, /^avatar-user$/, /^avatar-partner$/, /^cs-avatar-/, /^records-avatar$/, /^partner-gender$/] },
{ id: 'interact', name: '头像和昵称互动', group: '聊天与社交', scope: 'desk', page: 'page-interact',
desc: '头像库/昵称库与其自动更换进度、开关',
res: [/^avatar-lib/, /^avatar-me-lib/, /^nick-lib/, /^nick-me-lib/] },
{ id: 'mail', name: '信箱', group: '聊天与社交', scope: 'desk', page: 'page-mail', btns: 'mail-export,mail-import,mail-clear',
desc: '收信/寄信/回信、待回信计划、信箱设置（含每周摸鱼小结）',
res: [/^mail-/, /^ml-/] },
{ id: 'feed', name: '朋友圈', group: '聊天与社交', scope: 'both', page: 'page-feed', btns: 'feed-clear-all',
desc: '全部动态、评论点赞、通知提醒、封面与昵称头像',
res: [/^feed-/] },
{ id: 'ask', name: 'TA 的提问与问卷', group: '聊天与社交', scope: 'desk', page: 'page-ta-ask',
desc: 'TA 的提问/选择题/好奇/吐槽、问卷作答记录、询问提醒时间',
res: [/^ta-ask$/, /^ta-survey$/, /^ta-choose$/, /^ta-curious$/, /^ta-roast$/, /^ta-cc-state$/, /^ta-checkin$/, /^interact-card-last$/, /^ta-chime:/, /^ti-last-id$/] },
{ id: 'requests', name: '跨桌面查岗 / 来电开关', group: '聊天与社交', scope: 'both',
desc: '跨桌面查岗开关与频率、跨桌面来电、夜间静默模式、待处理请求',
res: [/^incoming-requests$/, /^desk-checkin-en$/, /^desk-call-en$/, /^desk-freq-mode$/, /^desk-msg-en$/, /^night-mode-en$/] },
{ id: 'calendar', name: '日历与每日留言', group: '桌面功能', scope: 'desk', page: 'page-calendar',
desc: '每日留言、心情与语录历史、恋爱开始日、首次使用日、日历标注',
res: [/^cal-/, /^memo-(?!app)/, /^mood-history$/, /^quote-history$/, /^today-mood-/, /^first-use-date$/, /^love-start$/, /^memo$/, /^today-mood$/] },
{ id: 'records', name: '纪念与统计', group: '桌面功能', scope: 'desk', page: 'page-home',
desc: '纪念日、通话记录、关心/摸鱼收获等纪念页数据',
res: [/^records-(?!coin)/] },
{ id: 'divination', name: '占卜', group: '桌面功能', scope: 'both', page: 'page-divine',
desc: '占卜历史、自定义牌面与图鉴、牌面编号开关',
res: [/^divine-/, /^divf-/] },
{ id: 'music', name: '音乐', group: '桌面功能', scope: 'global', anchor: 'default', page: 'page-music',
desc: '本地上传的音乐文件、歌单、收藏、播放顺序与播放记录（所有桌面共用一份）',
res: [/^music-/] },
{ id: 'fish', name: '摸鱼与上班天数', group: '桌面功能', scope: 'both',
desc: '摸鱼累计天数、上班打卡天数、双方各自的摸鱼记录',
res: [/^fish-/, /^work-/, /^day-fish/, /^day-work/, /^weekend-fish/] },
{ id: 'tongpin', name: '同频', group: '桌面功能', scope: 'desk', page: 'page-tongpin',
desc: '同频状态与发送记录',
res: [/^tongpin-/] },
{ id: 'shenshou', name: '伸手', group: '桌面功能', scope: 'desk', page: 'page-shenshou',
desc: '伸手次数、上次伸手时间与字卡',
res: [/^shenshou-/] },
{ id: 'water', name: '喝水', group: '桌面功能', scope: 'desk', page: 'page-water',
desc: '喝水目标与历史、连续天数、提醒语',
res: [/^water-/] },
{ id: 'eat', name: '吃什么', group: '桌面功能', scope: 'desk', page: 'page-eat',
desc: '菜单、抽取历史与提醒开关',
res: [/^eat-/] },
{ id: 'piggy', name: '存钱罐', group: '桌面功能', scope: 'both', page: 'page-piggy',
desc: '存钱目标与流水、心意币两套罐子、来访记录',
res: [/^piggy-/] },
{ id: 'pomo', name: '番茄钟', group: '桌面功能', scope: 'both', page: 'page-pomodoro',
desc: '番茄钟设置、累计次数与今日进度、陪伴记录',
res: [/^pomo-/] },
{ id: 'checkin', name: '打卡与查岗记录', group: '桌面功能', scope: 'desk', page: 'page-checkin',
desc: '打卡记录与历史、查岗卡片状态、连续天数',
res: [/^checkin-/, /^ck-/, /^ck-off-/, /^ckq-/, /^checkin$/] },
{ id: 'loc', name: '定位', group: '桌面功能', scope: 'desk', page: 'page-loc-cards',
desc: '定位历史、气泡与特效开关、自动定位、定位组合',
res: [/^loc-/, /^loc-auto/, /^loc-sense/] },
{ id: 'garden', name: '花园', group: '桌面功能', scope: 'desk', page: 'page-garden',
desc: '种下的花与生长进度、收获记录',
res: [/^garden-/] },
{ id: 'cjian', name: '此间与梦角档案', group: '桌面功能', scope: 'both', page: 'page-cjian',
desc: '此间状态与换家标记、成员名册、梦角档案（含时辰区间）',
res: [/^cjian-/, /^narc-/] },
{ id: 'myarc', name: '我的档案', group: '桌面功能', scope: 'both', page: 'page-my-arc',
desc: '我的档案资料与共享给 TA 的部分',
res: [/^myarc/] },
{ id: 'room', name: '房间', group: '桌面功能', scope: 'desk', page: 'page-room',
desc: '房间摆放与装修、家具位置',
res: [/^room-/] },
{ id: 'drift', name: '漂流瓶', group: '桌面功能', scope: 'desk', page: 'page-drift',
desc: '我扔出/收到的漂流瓶与回复',
res: [/^drift-/] },
{ id: 'memo', name: '备忘录', group: '桌面功能', scope: 'both', page: 'page-memo',  // desk→both：见 pomo 上方 #1325 批注
desc: '备忘录条目、发送记录、全局迁移标记',
res: [/^memo-app-/] },
{ id: 'period', name: '经期记录', group: '桌面功能', scope: 'both', page: 'page-period',
desc: '经期记录与预测、每日状态、关心语与提醒设置',
res: [/^period-/] },
{ id: 'accounting', name: '记账', group: '桌面功能', scope: 'desk', page: 'page-accounting',
desc: '账目记录、分类、预算与心意币记录',
res: [/^accounting-/, /^acc-remind/, /^records-coin/] },
{ id: 'gift', name: '礼物与集市', group: '桌面功能', scope: 'both', page: 'page-market',
desc: '礼物盒、集市商品与自定义、钱包与心愿单、每日购买额度',
res: [/^gift-/, /^market-/, /^giftbox-items$/, /^ml2_/, /^rp-wallet$/, /^wl-/, /^gift-wishlist/] },
{ id: 'decision', name: '抉择', group: '桌面功能', scope: 'global',
desc: '抉择历史与设置（全局，所有桌面共用）',
res: [/^decision-/, /^dec-/] },
{ id: 'gdec', name: '群抉择', group: '桌面功能', scope: 'global',
desc: '群抉择历史、成员与设置（全局，所有桌面共用）',
res: [/^gdec-/] },
{ id: 'mood', name: '心情日记', group: '桌面功能', scope: 'desk', page: 'page-mood',
desc: '心情日记条目与记录',
res: [/^mood-diary$/] },
{ id: 'games', name: '小游戏', group: '桌面功能', scope: 'both',
desc: '各小游戏的音效/动画开关与进行中的局面标记',
res: [/^snake-/, /^snk-/, /^brick-/, /^c4-/, /^ms-(?!g-)/, /^m3-/, /^lk-/, /^gk-/, /^au-/, /^pong-/, /^game-/] },
{ id: 'desktop', name: '桌面布局与美化', group: '桌面与系统', scope: 'desk',
desc: '桌面图标位置/顺序/大小、隐藏图标、壁纸与组件美化、主题色、美化方案',
res: [/^desk-/, /^hidden-icons/, /^page-bg-/, /^card-bg-/, /^ico-/, /^phone-bg/, /^widget-/, /^app-icon/, /^app-name-color$/, /^beauty-/, /^full-beauty-/, /^decor-/, /^home-/, /^p2apps-order/, /^p2icons-/, /^rel-/, /^mem-extras$/, /^no-statusbar$/, /^bg-blur$/, /^bg-mask-op$/, /^loading-/, /^tabbar-/, /^tab-icon-/, /-desk-pin$/] },
{ id: 'lock', name: '二级密码锁', group: '桌面与系统', scope: 'both',  // desk→both：见 pomo 上方 #1325 批注
desc: '应用锁密码、密保问答、锁定开关与字卡锁状态',
res: [/^applock/, /^cardlock/] },
{ id: 'call', name: '通话', group: '桌面与系统', scope: 'both',
desc: '通话背景与来电弹窗背景、通话小框位置与开关、通话中/挂起现场（记录本身在「纪念与统计」里）',
res: [/^call-mini-/, /^call-bg$/, /^call-half-bg$/, /^call-active$/, /^call-hold$/] },
{ id: 'sys', name: '音效与系统设置', group: '桌面与系统', scope: 'both', page: 'page-sfx-settings',
desc: '音效总开关与统一模式、开屏公告已读、引导完成标记、数据备份提醒时间',
res: [/^sfx-/, /^notice-/, /^onboarding/, /^guide-/, /^splash-/, /^backup-/, /^last-export$/, /^install-/, /^theme-mode$/, /^accent-color$/, /^bg-keep/, /^bg-notify/, /^ver-update-notify$/] }
];
var FD_MOUNTS = {
calendar: '.cal-scroll',
records: '.cal-scroll',
interact: '.cal-scroll',
divination: '.div-scroll',
music: '.sm-scroll, .cal-scroll',
tongpin: '.tp-body',
shenshou: '.ss-body',
water: '.water-body',
eat: '.eat-body',
piggy: '.piggy-body',
pomo: '.pomo-body',
checkin: '.cal-scroll',
loc: '.gs-scroll',
garden: '.garden-scroll',
cjian: '#cj-main',
myarc: '.narc-scroll',
drift: '.drift-scroll',
memo: '.memo-body',
period: '.period-scroll',
accounting: '.acc-scroll',
gift: '.market-body',
mood: '.cal-scroll',
fav: '#fav-list',
ask: '.gs-scroll',
sys: '.gs-scroll'
};
var FD_SKIP = { room: 1, gc: 1 };
function featureOfKey(full, cid) {
var info = parseKey(full);
if (!info) return null;
if (info.suffix.indexOf(MEDIA_PREFIX) === 0 || info.suffix.indexOf(BLOB_PREFIX) === 0) return null; // 共享资源池不归属任何功能
for (var i = 0; i < FEATURES.length; i++) {
var f = FEATURES[i];
var hit = false;
for (var j = 0; j < f.res.length; j++) { if (f.res[j].test(info.suffix)) { hit = true; break; } }
if (!hit) continue;
var isTop = info.cid === null;
if (f.scope === 'global') { if (isSharedNs(f, info)) return f; continue; }
if (f.scope === 'both') { if (isSharedNs(f, info) || info.cid === cid) return f; continue; }
if (info.cid === cid || (isTop && cid === 'default')) return f;
}
return null;
}
function featureOfSuffix(f, suffix) {
if (suffix.indexOf(MEDIA_PREFIX) === 0 || suffix.indexOf(BLOB_PREFIX) === 0) return false;
for (var j = 0; j < f.res.length; j++) { if (f.res[j].test(suffix)) return true; }
return false;
}
function allKeys() {
var set = Object.create(null);
try {
for (var i = 0; i < localStorage.length; i++) {
var k = localStorage.key(i);
if (k && k.indexOf(G + ':') === 0) set[k] = 1;
}
} catch (e) {}
function gather(idbKeys) {
(idbKeys || []).forEach(function (k) { if (k && String(k).indexOf(G + ':') === 0) set[String(k)] = 1; });
var out = Object.keys(set);
out.incomplete = idbKeys === null;
return out;
}
if (!window.idbListKeys) return Promise.resolve(gather([]));
return window.idbListKeys().then(function (keys) {
if (keys !== null) return gather(keys);
return new Promise(function (res) { setTimeout(function () { res(window.idbListKeys()); }, 800); })
.then(function (k2) { return gather(k2 === undefined ? null : k2); });
}).catch(function () { return gather(null); });
}
function keysOf(f, cid) {
return allKeys().then(function (all) {
var out = all.filter(function (k) { var o = featureOfKey(k, cid); return o && o.id === f.id; });
out.incomplete = all.incomplete;
return out;
});
}
function readFallback(full) {
var info = parseKey(full);
if (!info) return null;
try {
var v = window.xyStore ? window.xyStore(nsOf(info.cid)).get(info.suffix) : null;
if (v !== null && v !== undefined) return v;
} catch (e) {}
try { return localStorage.getItem(full); } catch (e) { return null; }
}
function readValues(keys) {
var out = {};
var missing = [];
var bin = [], binBytes = 0;
var i = 0;
function take() {
if (i >= keys.length) {
try {
Object.defineProperty(out, 'missing', { value: missing, enumerable: false });
Object.defineProperty(out, 'bodies', { value: bin, enumerable: false });
Object.defineProperty(out, 'bodyBytes', { value: binBytes, enumerable: false });
} catch (e) { out._m = missing; }
return out;
}
var unit = keys.slice(i, i + READ_BATCH); i += READ_BATCH;
var p = (window.idbGetMany ? window.idbGetMany(unit) : Promise.resolve({}));
return Promise.resolve(p).catch(function () { return {}; }).then(function (map) {
unit.forEach(function (k) {
var v = map ? map[k] : null;
if (v === undefined) v = null;
if (v === null) v = readFallback(k);
if (v === null || v === undefined) { missing.push(k); return; }
if (typeof Blob !== 'undefined' && v instanceof Blob) { bin.push(k); binBytes += v.size || 0; return; }
out[k] = v;
});
return take();
});
}
return Promise.resolve(take());
}
var READ_BATCH = 80;                      // 一次 idbGetMany 的键数上限（与 data-backup.js measureProject 同尺）
var INTERNAL_RE = /^__/; // 双下划线开头＝机器自己记的账（写日志 __wr-journal / 每键标记 __wr-j: / 大键索引 __big-idx /
var FILE_BODY_RE = /^music-file:/;        // 本地音频文件体：与 data-backup.js 的 MUSIC_KEY_RE 同一族
var ONE_KEY_MAX = 32 * 1024 * 1024;       // 单键超此值不内联进一个 JSON 字符串（下载/分享上限同量级）
function sizeOfKey(full) {
try { var b = window.idbBigSize ? window.idbBigSize(full) : null; if (typeof b === 'number' && b > 0) return b; } catch (e) {}
try { var s = localStorage.getItem(full); if (s != null) return s.length; } catch (e) {}
return null; // 未知（既不在 LS 也没进索引）＝不得据此断言它小
}
function planKeys(keys) {
var small = [], bodies = [], tooBig = [], bodyBytes = 0, bodyUnknown = 0, bigBytes = 0;
keys.forEach(function (k) {
var info = parseKey(k);
var n = sizeOfKey(k); // 文件体在 IDB 里是 Blob，尺寸索引与 LS 都不认它＝量不出来（n===null）
if (info && FILE_BODY_RE.test(info.suffix)) { bodies.push(k); if (n === null) bodyUnknown++; else bodyBytes += n; return; }
if (n !== null && n > ONE_KEY_MAX) { tooBig.push(k); bigBytes += n; return; }
small.push(k);
});
return { small: small, bodies: bodies, tooBig: tooBig, bodyBytes: bodyBytes, bodyUnknown: bodyUnknown, bigBytes: bigBytes };
}
function statKeys(keys) {
var plan = planKeys(keys);
return readValues(plan.small).then(function (values) {
var st = summarize(values);
if (values.bodies && values.bodies.length) {
plan.bodies = plan.bodies.concat(values.bodies);
plan.bodyBytes += values.bodyBytes || 0;
plan.small = plan.small.filter(function (k) { return values.bodies.indexOf(k) < 0; });
}
return { values: values, plan: plan, total: keys.length,
missing: (values.missing && values.missing.length) || 0, unmeasured: plan.bodyUnknown,
bytes: st.bytes + plan.bodyBytes + plan.bigBytes, items: st.items };
});
}
function carriedLines(plan) {
var lines = [];
if (plan.bodies.length) lines.push('另有 ' + plan.bodies.length + ' 个本地音频文件体' + (plan.bodyUnknown ? '' : '（约 ' + fmtSize(plan.bodyBytes) + '）')
+ ' 不在单功能导出里：二进制文件体只有整机备份带得走（设置 → 通用 → 导出数据，可选「不含音乐文件」）；'
+ '到新设备重新添加音乐文件即可，歌单/收藏/播放记录都会跟着这份文件走。');
if (plan.tooBig.length) lines.push('另有 ' + plan.tooBig.length + ' 项体积过大（约 ' + fmtSize(plan.bigBytes)
+ '）没有打包进来：这一档请用 设置 → 通用 → 导出数据 做整包备份。');
return lines;
}
function mediaRefsOf(values) {
var set = Object.create(null);
Object.keys(values).forEach(function (k) {
var v = values[k];
if (typeof v !== 'string' || v.indexOf('@@m:') < 0) return;
var m; MEDIA_RE.lastIndex = 0;
while ((m = MEDIA_RE.exec(v))) set[m[1]] = 1;
});
return Object.keys(set).map(function (h) { return G + ':' + MEDIA_PREFIX + h; });
}
function byteLen(s) { try { return new Blob([s]).size; } catch (e) { return (s || '').length; } }
function fmtSize(n) {
if (n > 1048576) return (n / 1048576).toFixed(1) + ' MB';
if (n > 1024) return Math.round(n / 1024) + ' KB';
return n + ' B';
}
function countOf(v) {
var d = v;
if (typeof d === 'string') {
if (d.length > 1048576) return ''; // 超大键不整包 parse（聊天记录/字卡库可达几十 MB）
try { d = JSON.parse(d); } catch (e) { return ''; }
}
if (Array.isArray(d)) return d.length + ' 条';
if (d && typeof d === 'object') return Object.keys(d).length + ' 项';
return '';
}
function summarize(values) {
var keys = Object.keys(values);
var bytes = 0, items = 0, sample = '';
keys.forEach(function (k) {
var v = values[k];
bytes += byteLen(typeof v === 'string' ? v : String(v));
var c = countOf(v);
if (c) { var n = parseInt(c, 10); if (!isNaN(n)) { items += n; if (!sample) sample = c; } }
});
return { keyCount: keys.length, bytes: bytes, items: items, sample: sample };
}
function exportFeature(f, cb) {
var cid = curCid();
keysOf(f, cid).then(function (keys) {
if (!keys.length) { toast(keys.incomplete ? '这次没能读到本机数据库的键清单（数据库可能正被大项占用），不代表没有数据——稍等片刻再导出' : '「' + f.name + '」在' + whereWord(f) + '还没有数据'); if (cb) cb(false); return; }
return statKeys(keys).then(function (st) {
var values = st.values;
var media = mediaRefsOf(values);
return readValues(media).then(function (mv) {
Object.keys(mv).forEach(function (k) { values[k] = mv[k]; });
if (!Object.keys(values).length) {
toast('这次一项值都没读到（本机数据库正被大项占用时会出现），没有出具文件；稍等片刻再导一次，或直接走 设置 → 通用 → 导出数据。');
if (cb) cb(false);
return;
}
var bytes = 0;
Object.keys(values).forEach(function (k) { bytes += byteLen(typeof values[k] === 'string' ? values[k] : String(values[k])); });
var lines = ['将导出「' + f.name + '」的 ' + Object.keys(values).length + ' 项数据' + (st.items ? '（约 ' + st.items + ' 条记录）' : '') +
'，打包体积约 ' + fmtSize(bytes) + '。'];
lines.push('作用范围：' + scopeText(f) + '。');
lines = lines.concat(carriedLines(st.plan));
if (st.missing) lines.push('注意：有 ' + st.missing + ' 项这次没读到值（大项正在被数据库占用时会出现这种读数），它们不在这份文件里——稍等片刻再导一次，或改走 设置 → 通用 → 导出数据。');
if (media.length) lines.push('已附带这些数据里引用到的 ' + media.length + ' 张图片/语音（媒体池条目）。');
lines.push('导出不会改动本机任何数据。');
if (!window.openModal) return;
window.openModal('导出「' + f.name + '」数据？', '', function () {
var json;
try {
var parts = ['{"app":"mochi-feature-data","version":"1.0","feature":' + JSON.stringify(f.id) + ',"featureName":' + JSON.stringify(f.name) + ',"cid":' + JSON.stringify(cid) + ',"exportTime":"' + new Date().toISOString() + '","keys":{'];
var ks = Object.keys(values);
for (var i = 0; i < ks.length; i++) {
if (i) parts.push(',');
parts.push(JSON.stringify(ks[i]) + ':' + JSON.stringify(values[ks[i]]));
}
parts.push('}}');
json = parts.join('');
} catch (e) { toast('导出失败：' + (e && e.message || '未知错误')); return; }
var fname = 'mochi' + f.name.replace(/[\/\\:*?"<>|]/g, '') + '_' + localDate() + '.json';
if (window.mochiExportFile) window.mochiExportFile(json, fname, '导出' + f.name + '数据');
else { toast('导出功能暂不可用'); return; }
if (cb) cb(true);
}, { noInput: true, staticText: lines.join('\n') });
});
});
}).catch(function (e) { toast('导出失败：' + (e && e.message || '未知错误')); if (cb) cb(false); });
}
function localDate() {
var d = new Date();
var p = function (n) { return n < 10 ? '0' + n : '' + n; };
return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
function scopeText(f) {
if (f.scope === 'global') return f.anchor ? '所有桌面共用一份（这一份在 ' + f.anchor + ' 桌面命名空间里）' : '全局键，所有桌面共用';
if (f.scope === 'both') return f.anchor ? '当前桌面 + 所有桌面共用的一份（共用那一份在 ' + f.anchor + ' 桌面命名空间里）' : '当前桌面 + 全局键';
return '当前桌面（不影响其他桌面）';
}
function shortScope(f) {
if (f.scope === 'global') return '全局';
if (f.scope === 'both') return '本桌面+全局';
return '本桌面';
}
function extractKeyMap(data) {
if (!data || typeof data !== 'object') return null;
if (data.keys && typeof data.keys === 'object' && !Array.isArray(data.keys)) return data.keys;
var out = Object.create(null), n = 0;
var take = function (obj) {
if (!obj || typeof obj !== 'object') return;
Object.keys(obj).forEach(function (k) { if (k.indexOf(G + ':') === 0) { out[k] = obj[k]; n++; } });
};
if (data.ls || data.idb) { take(data.ls); take(data.idb); return n ? out : null; }
Object.keys(data).forEach(function (k) { if (k.indexOf(G + ':') === 0) { out[k] = data[k]; n++; } });
return n ? out : null;
}
function targetOf(f, srcKey, cid) {
var info = parseKey(srcKey);
if (!info) return null;
if (info.suffix.indexOf(MEDIA_PREFIX) === 0) return { ns: G, suffix: info.suffix };
if (f.scope === 'global' || (f.scope === 'both' && info.cid === null)) return { ns: sharedNsOf(f), suffix: info.suffix };
return { ns: G + ':' + cid, suffix: info.suffix };
}
function importFromFile(f, file, cb) {
readFileText(file).then(function (text) {
var data = null;
try { data = JSON.parse(text || 'null'); } catch (e) {}
if (!data) { toast('文件不是有效的 JSON，无法导入'); if (cb) cb(false); return; }
var map = extractKeyMap(data);
if (!map) { toast('文件里没有数据'); if (cb) cb(false); return; }
var cid = curCid();
var incoming = Object.create(null); // 目标键 → 值
var mediaCount = 0, otherFeature = 0;
Object.keys(map).forEach(function (k) {
var info = parseKey(k);
if (!info) return;
if (info.suffix.indexOf(MEDIA_PREFIX) === 0) { incoming[G + ':' + info.suffix] = map[k]; mediaCount++; return; }
if (info.suffix.indexOf(BLOB_PREFIX) === 0) return; // 字体包不随功能数据搬运
var owner = featureOfSuffix(f, info.suffix);
if (!owner) { otherFeature++; return; }
var t = targetOf(f, k, cid);
if (t) incoming[t.ns + ':' + t.suffix] = map[k];
});
var nKeys = Object.keys(incoming).length - mediaCount;
if (!nKeys) { toast('文件里没有「' + f.name + '」的数据' + (otherFeature ? '（含 ' + otherFeature + ' 项其他功能的数据，已忽略）' : '')); if (cb) cb(false); return; }
var bytes = 0;
Object.keys(incoming).forEach(function (k) { bytes += byteLen(typeof incoming[k] === 'string' ? incoming[k] : String(incoming[k])); });
var lines = ['文件里有「' + f.name + '」的 ' + nKeys + ' 项数据，约 ' + fmtSize(bytes) + '。'];
if (mediaCount) lines.push('含 ' + mediaCount + ' 张图片/语音（媒体池条目，按内容去重写入）。');
if (otherFeature) lines.push('另有 ' + otherFeature + ' 项其他功能的数据，本次不会改动。');
lines.push('导入后页面会自动刷新。');
var re = /^xy-home-v2:(?:default|c[0-9a-z]{5,}):(.+)$/;
var deskKeys = Object.keys(incoming).filter(function (k) { return re.test(k); }).length;
void deskKeys;
if (!window.openModal) return;
window.openModal('导入「' + f.name + '」数据？', '', function (v) {
var replace = (v === 'replace');
var todo = function () {
var pairs = Object.keys(incoming);
if (replace) {
return keysOf(f, cid).then(function (old) {
old.forEach(function (k) { var i = parseKey(k); if (i) rmKey(i); });
return pairs;
});
}
return Promise.resolve(pairs);
};
todo().then(function (pairs) {
pairs.forEach(function (k) {
var i = parseKey(k);
if (!i) return;
try { window.xyStore(nsOf(i.cid)).set(i.suffix, incoming[k]); } catch (e) {}
});
toast(replace ? '已替换为文件数据，正在刷新…' : '已导入，正在刷新…');
scheduleReload();
if (cb) cb(true);
});
}, { noInput: true, staticText: lines.join('\n'), pill: 'merge', pills: [
{ label: '合并（同项以文件为准）', value: 'merge' },
{ label: '清空本功能后导入', value: 'replace' }
] });
});
}
function readFileText(file) {
return new Promise(function (resolve) {
if (file && typeof file.text === 'function') { file.text().then(resolve).catch(function () { viaReader(); }); return; }
viaReader();
function viaReader() {
try {
var r = new FileReader();
r.onload = function () { resolve(String(r.result || '')); };
r.onerror = function () { resolve(''); };
r.readAsText(file, 'utf-8');
} catch (e) { resolve(''); }
}
});
}
function pickFile(f, cb) {
window.mochiFilePick({
id: 'mochi-featuredata-import-pick', accept: window.mochiDataPickAccept, // #1413：与整机导入同一份并集（窄串会让转存后改了类型的备份灰显）
onFiles: function (files) {
var file = files && files[0];
if (!file) { try { toast('没有取到文件，请再选一次'); } catch (e) {} return; }
importFromFile(f, file, cb);
}
});
}
function rmKey(info) {
try { window.xyStore(nsOf(info.cid)).remove(info.suffix); } catch (e) {}
try { if (!window.xyStore) localStorage.removeItem(info.full); } catch (e) {}
}
function scheduleReload() {
if (window.__mochiFdNoReload) return;
setTimeout(function () { try { location.reload(); } catch (e) {} }, 600);
}
function clearFeature(f, cb) {
var cid = curCid();
keysOf(f, cid).then(function (keys) {
if (!keys.length) { toast(keys.incomplete ? '这次没能读到本机数据库的键清单，先不清空——稍等片刻重试' : '「' + f.name + '」在' + whereWord(f) + '没有可清空的数据'); if (cb) cb(false); return; }
return statKeys(keys).then(function (st) {
var lines = ['将删除「' + f.name + '」的 ' + st.total + ' 项数据' + (st.items ? '（约 ' + st.items + ' 条记录）' : '') +
'，约 ' + fmtSize(st.bytes) + (st.unmeasured ? '（另有 ' + st.unmeasured + ' 个音频文件体量不出体积、未计入）' : '') + '，删除后无法恢复。'];
lines.push('作用范围：' + scopeText(f) + '。');
if (st.plan.bodies.length) lines.push('含 ' + st.plan.bodies.length + ' 个本地音频文件体' + (st.plan.bodyUnknown ? '' : '（约 ' + fmtSize(st.plan.bodyBytes) + '）') + '——这些**不在**单功能导出的文件里，删掉只能靠重新上传找回。');
if (st.plan.tooBig.length) lines.push('含 ' + st.plan.tooBig.length + ' 项超大项（约 ' + fmtSize(st.plan.bigBytes) + '）——同样不在单功能导出的文件里，删前先做整包备份。');
lines.push('图片/语音媒体池与其他功能的数据不会被删（属于各功能自己的那条记录会被删掉）。');
lines.push('清空后页面会自动刷新。');
if (!window.openModal) return;
window.openModal('清空「' + f.name + '」数据？', '', function () {
keys.forEach(function (k) { var i = parseKey(k); if (i) rmKey(i); });
var gone = keysOf(f, cid);
Promise.resolve(gone).then(function (left) {
left.forEach(function (k) { var i = parseKey(k); if (i) rmKey(i); });
toast('「' + f.name + '」数据已清空，正在刷新…');
scheduleReload();
if (cb) cb(true);
});
}, { noInput: true, staticText: lines.join('\n') });
});
}).catch(function (e) { toast('清空失败：' + (e && e.message || '未知错误')); if (cb) cb(false); });
}
function toast(msg) {
try {
if (typeof window.toast === 'function') { window.toast(msg); return; }
} catch (e) {}
var t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; t.className = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.classList.add('show');
clearTimeout(toast._t);
toast._t = setTimeout(function () { t.classList.remove('show'); }, 2200);
}
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
var page, bodyEl, pageReady = false;
function deskName() {
var cid = curCid();
var nick = '';
try { nick = window.activeStore().get('lbl-partner') || ''; } catch (e) {}
return (nick ? nick : 'TA') + '（' + cid + '）';
}
function render() {
if (!bodyEl) return;
var groups = [], gi = {};
FEATURES.forEach(function (f) {
if (!gi[f.group]) { gi[f.group] = { name: f.group, items: [] }; groups.push(gi[f.group]); }
gi[f.group].items.push(f);
});
var html = ['<div class="cal-card glass"><div class="fd-intro">',
'这里是<b>每个功能自己的数据</b>：导出＝把这个功能的数据单独存成一个文件；导入＝把文件里的数据放回这个功能；清空＝只删这个功能的数据。',
'当前桌面：<b>' + esc(deskName()) + '</b>；带「全局」标记的功能所有桌面共用一份数据，清空会影响所有桌面。',
'整机级别的「导出数据 / 导入数据」（含全部功能）仍在 设置 → 通用 顶部；聊天记录也有专门的整桌面入口。',
'纯展示的功能（统计、计算器等）没有独立数据，不在此列。',
'</div><div class="fd-legend">按钮含义：<b>导出</b> 下载 JSON；<b>导入</b> 选文件恢复（可选合并或先清空再导入）；<b>清空</b> 只删本功能数据，不可恢复。</div></div>'];
groups.forEach(function (g) {
html.push('<div class="fd-group-title">' + esc(g.name) + '</div>');
html.push('<div class="cal-card glass fd-card">');
g.items.forEach(function (f) {
html.push('<div class="fd-row" data-fid="' + esc(f.id) + '">',
'<div class="fd-main"><div class="fd-head"><span class="fd-name">' + esc(f.name) + '</span>' +
'<span class="fd-scope ' + (f.scope === 'desk' ? 'desk' : 'global') + '">' + esc(shortScope(f)) + '</span></div>',
'<div class="fd-count" data-count="' + esc(f.id) + '">统计中…</div>',
'<div class="fd-desc">' + esc(f.desc) + '</div>',
'<div class="fd-btns">',
'<button class="fd-btn" type="button" data-op="export" data-fid="' + esc(f.id) + '">导出</button>',
'<button class="fd-btn" type="button" data-op="import" data-fid="' + esc(f.id) + '">导入</button>',
'<button class="fd-btn danger" type="button" data-op="clear" data-fid="' + esc(f.id) + '">清空</button>',
'</div></div></div>');
});
html.push('</div>');
});
bodyEl.innerHTML = html.join('');
refreshCounts();
}
function refreshCounts() {
var cid = curCid();
FEATURES.forEach(function (f) {
var el = bodyEl.querySelector('[data-count="' + f.id + '"]');
if (!el) return;
keysOf(f, cid).then(function (keys) {
if (el.dataset.done) return;
el.dataset.done = '1';
if (!keys.length) { el.textContent = keys.incomplete ? '本机数据库未读到 · 稍候重开本页' : '无数据'; if (!keys.incomplete) el.classList.add('empty'); return; }
return statKeys(keys).then(function (st) {
el.textContent = st.total + ' 项 · ' + fmtSize(st.bytes) + (st.items ? ' · 约 ' + st.items + ' 条' : '');
});
});
});
}
function openPage() {
try {
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
page.hidden = false;
render();
var sc = page.querySelector('.cal-scroll');
if (sc) sc.scrollTop = 0;
} catch (e) {}
}
function closePage() {
try {
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
var s = document.getElementById('page-setting');
if (s) s.hidden = false;
} catch (e) {}
}
function byId(id) { for (var i = 0; i < FEATURES.length; i++) if (FEATURES[i].id === id) return FEATURES[i]; return null; }
function fdBarHost(f, pageEl) {
if (f.btns || FD_SKIP[f.id]) return null;
var sel = FD_MOUNTS[f.id];
if (!sel) return null;
var host = pageEl.querySelector(sel);
return host || null;
}
function buildFdBar(f) {
var card = document.createElement('div');
card.className = 'cal-card glass fd-fbar';
card.setAttribute('data-fbar', f.id);
card.innerHTML =
'<div class="fd-fbar-head"><span class="fd-fbar-name">' + esc(f.name) + ' · 数据管理</span>' +
'<button class="fd-fbar-go" type="button" data-op="open" data-fid="' + esc(f.id) + '">全部功能 ›</button></div>' +
'<div class="fd-count" data-fcount="' + esc(f.id) + '">统计中…</div>' +
'<div class="fd-btns">' +
'<button class="fd-btn" type="button" data-op="export" data-fid="' + esc(f.id) + '">导出数据</button>' +
'<button class="fd-btn" type="button" data-op="import" data-fid="' + esc(f.id) + '">导入数据</button>' +
'<button class="fd-btn danger" type="button" data-op="clear" data-fid="' + esc(f.id) + '">清空数据</button>' +
'</div>';
return card;
}
function mountFdBars() {
FEATURES.forEach(function (f) {
if (!f.page) return;
var pageEl = document.getElementById(f.page);
if (!pageEl || pageEl.querySelector('[data-fbar]')) return;
var host = fdBarHost(f, pageEl);
if (!host) return;
host.appendChild(buildFdBar(f));   // 容器末尾：随内容滚动，位于该功能页最下方
watchBarHost(f, host);
});
}
function watchBarHost(f, host) {
if (!window.MutationObserver || host.__fdBarWatch) return;
try {
host.__fdBarWatch = 1;
new MutationObserver(function () {
if (!host.isConnected || host.querySelector('[data-fbar="' + f.id + '"]')) return;
host.appendChild(buildFdBar(f));
fdCount(f);
}).observe(host, { childList: true });
} catch (e) {}
}
function fdBarClick(e) {
var b = e.target.closest ? e.target.closest('.fd-btn, .fd-fbar-go') : null;
if (!b) return;
var f = byId(b.getAttribute('data-fid'));
if (!f) return;
var op = b.getAttribute('data-op');
if (op === 'export') exportFeature(f);
else if (op === 'import') pickFile(f);
else if (op === 'clear') clearFeature(f);
else if (op === 'open') openPage();
}
function fdCount(f) {
var el = document.querySelector('[data-fcount="' + f.id + '"]');
if (!el || el.dataset.done) return;
keysOf(f, curCid()).then(function (keys) {
if (el.dataset.done) return;
el.dataset.done = '1';
if (!keys.length) { el.textContent = keys.incomplete ? '本机数据库未读到 · 稍候重试' : whereWord(f) + '暂无数据'; if (!keys.incomplete) el.classList.add('empty'); return; }
return statKeys(keys).then(function (st) {
el.textContent = st.total + ' 项 · ' + fmtSize(st.bytes) + (st.items ? ' · 约 ' + st.items + ' 条' : '');
});
});
}
function refreshFdCounts() {
FEATURES.forEach(function (f) {
if (!f.page || f.btns) return;
if (!document.querySelector('[data-fcount="' + f.id + '"]')) return;
fdCount(f);
});
}
function refreshPageCount(pageEl) {
FEATURES.forEach(function (f) {
if (!f.page || f.page !== pageEl.id) return;
var el = pageEl.querySelector('[data-fcount="' + f.id + '"]');
if (!el) return;
delete el.dataset.done;
el.classList.remove('empty');
fdCount(f);
});
}
function watchPageVisibility() {
var root = document.querySelector('.phone') || document.body;
if (!root || !window.MutationObserver) return;
try {
new MutationObserver(function (muts) {
for (var i = 0; i < muts.length; i++) {
var t = muts[i].target;
if (!t || !t.classList || !t.classList.contains('page') || t.hidden) continue;
refreshPageCount(t);
}
}).observe(root, { attributes: true, attributeFilter: ['hidden'], subtree: true });
} catch (e) {}
}
function init() {
page = document.getElementById('page-feature-data');
bodyEl = document.getElementById('feature-data-body');
var row = document.getElementById('row-feature-data');
var back = document.getElementById('feature-data-back');
if (!page || !bodyEl) return;
pageReady = true;
if (row) row.addEventListener('click', openPage);
if (back) back.addEventListener('click', closePage);
if (bodyEl) {
bodyEl.addEventListener('click', function (e) {
var b = e.target.closest ? e.target.closest('.fd-btn') : null;
if (!b) return;
var f = byId(b.getAttribute('data-fid'));
if (!f) return;
var op = b.getAttribute('data-op');
if (op === 'export') exportFeature(f);
else if (op === 'import') pickFile(f);
else if (op === 'clear') clearFeature(f);
});
}
var refresh = document.getElementById('feature-data-refresh');
if (refresh) refresh.addEventListener('click', function () {
bodyEl.querySelectorAll('[data-count]').forEach(function (el) { delete el.dataset.done; el.classList.remove('empty'); el.textContent = '统计中…'; });
refreshCounts();
toast('已重新统计');
});
mountFdBars();
document.addEventListener('click', fdBarClick, true);
watchPageVisibility();
setTimeout(mountFdBars, 800);
setTimeout(function () { mountFdBars(); refreshFdCounts(); }, 2500);
document.addEventListener('mochi-restore-done', function () { mountFdBars(); refreshFdCounts(); });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
try { document.addEventListener('mochi-restore-done', function () { if (pageReady && page && !page.hidden) render(); }); } catch (e) {}
window.mochiFeatureData = {
features: FEATURES,
scopeText: scopeText,
parseKey: parseKey,
featureOfKey: featureOfKey,
keysOf: function (fid) { var f = byId(fid); return f ? keysOf(f, curCid()) : Promise.resolve([]); },
valuesOf: function (fid) { var f = byId(fid); return f ? keysOf(f, curCid()).then(readValues) : Promise.resolve({}); },
exportFeature: function (fid, cb) { var f = byId(fid); return f ? exportFeature(f, cb) : null; },
importFile: function (fid, file, cb) { var f = byId(fid); return f ? importFromFile(f, file, cb) : null; },
clearFeature: function (fid, cb) { var f = byId(fid); return f ? clearFeature(f, cb) : null; },
describe: function (fid) { var f = byId(fid); return f ? { id: f.id, name: f.name, scope: f.scope } : null; },
fdBarOf: function (fid) { var f = byId(fid); return f && f.page && !f.btns && document.querySelector('[data-fbar="' + f.id + '"]') ? true : false; },
overlaps: function () { return allKeys().then(function (keys) { var m = {}; keys.forEach(function (k) { var f = featureOfKey(k, curCid()); if (f) m[k] = f.id; }); return m; }); },
audit: function () {
return allKeys().then(function (keys) {
var cids = ['default', 'czzzzz'];
var nobody = [], fromDefault = [], cur = curCid();
keys.forEach(function (k) {
var info = parseKey(k); if (!info) return;
if (info.suffix.indexOf(MEDIA_PREFIX) === 0 || info.suffix.indexOf(BLOB_PREFIX) === 0) return; // 共享池按设计不登记
if (INTERNAL_RE.test(info.suffix)) return; // 写日志/索引标记不参与体检（机器记的账，不是数据）
var mine = featureOfKey(k, cur);
if (mine) return;
var any = null;
for (var i = 0; i < cids.length; i++) { var o = featureOfKey(k, cids[i]); if (o) { any = o.id; break; } }
if (any) fromDefault.push(k + '←' + any); else nobody.push(k);
});
return { total: keys.length, nobody: nobody, stranded: fromDefault, cid: cur, incomplete: keys.incomplete };
});
},
planKeys: planKeys, sizeOfKey: sizeOfKey, sharedNsOf: sharedNsOf
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("feature-data.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("feature-data.js"); try { console.error("[JS] feature-data.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[feature-data.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/update-remind.js ===== */
(function () { try {
/* ===== 功能：线上有新版 · 强制刷新提醒弹窗（移植自言字卡 update-check.js 的提醒层） =====
归属：系统 / PWA / 开屏（AI-B 域）。build.mjs jsFiles 插在 pwa.js 之后加载。
触发：pwa.js 版本轮询判出「线上 version.json 比本页构建 ts 新」（本页是旧缓存包）时调用
window.mochiUpdateRemindShow()；已是最新＝不弹。静默自动升级（tryAutoUpgrade）照旧并行。
层位：#splash 内的自绘遮罩卡——开屏期间 modal-mask 不可见（.phone 整棵 visibility:hidden、
modal z-998 低于 splash z-999），不能用 openModal；与开屏同层，不新建全局遮罩、不改 z-index。
动作：主动作只有「点击刷新」＝走 pwa.js 的 mochiRefreshNow（预取最新 index 落进 SW 缓存再
reload，弱网根治「刷了还在旧版」）；下方留「暂不刷新」小字逃生口——离线/弱网刷不动时
不至于被钉死在开屏；关掉后本会话不再弹，下次打开仍是旧包会再弹。
无头/回归环境（webdriver / Headless UA）与 file:// 直开不弹，避免 278 个回归脚本被挡在门外。
====================================================== */
(function () {
'use strict';
const IS_AUTOMATION = (typeof navigator !== 'undefined') &&
(navigator.webdriver === true || /Headless/i.test(String(navigator.userAgent)));
const TITLE = '重要更新：2026.10.30 起禁止二传链接';
const BODY = 'mochi 的链接被大范围公开二传：很多二传不标注作者署名，不少人已经做过入站问卷、明知这是违规行为仍然继续，甚至拿本站去引流。作者最近看了抖音，才发现 mochi 的二传范围和影响远比想象中大（之前低估了）——二传的人实在太多，导致大量圈外人误入、站点被迫扩圈。所以从 2026.10.30 起，本站禁止二传链接：本站链接与代码库链接都算，任何形式的传播（分享到抖音、小红书等公开平台、转发到群聊、私发他人）都算二传；链接请自己留着、自己用，需要链接请到作者主页（抖音 @言序 58334080131、小红书 @言序 1842523578）简介里拿。同时明确一条新规：二改 mochi 原网站后如果要公开，必须先经过作者同意（自己拿代码改、自己私人使用、不公开也不给别人用的，不用问）。本次同时更换了站点地址，旧链接已失效（新地址见开屏署名卡）。另外写明两条：① 公开的二改版，链接只能在二改者本人的主页（抖音、小红书等）里提供、同样禁止二传，不许由公开者以外的人二传、搬运；② 把代码交给 AI 重写/换皮后冒充「从零写的原创」，同样属于抄袭。本次更新同步修改了开屏公告与入站问卷；《本站入站须知》已升版，进站时需要用新规则重新确认一次（只有 8 道原则题，很快）。提示：点击刷新后要重新下载全部内容（约 5.6MB），网络慢时可能需要一两分钟，请保持页面打开等它自动完成；如果刷新后进来还是旧版，说明刚才没下载完，再点一次刷新（或多试几次）就好。';
const BTN = '点击刷新更新至2026.10.30版本';
let done = false; // 本会话已弹过（含被「暂不刷新」关掉）＝不再重复弹
function esc(s) {
return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
window.mochiUpdateRemindShow = function () {
if (done || IS_AUTOMATION) return false;
if (!/^https?:$/.test(location.protocol)) return false;
const sp = document.getElementById('splash');
if (!sp || sp.classList.contains('hide')) return false; // 已进应用＝静默通道接管，不打扰会话
done = true;
const wrap = document.createElement('div');
wrap.className = 'ur-wrap';
wrap.id = 'update-remind-wrap';
wrap.innerHTML =
'<div class="ur-card">' +
'<div class="ur-t">' + esc(TITLE) + '</div>' +
'<div class="ur-d">' + esc(BODY) + '</div>' +
'<button type="button" class="ur-go">' + esc(BTN) + '</button>' +
'<div class="ur-st" role="status"></div>' +
'<button type="button" class="ur-later">暂不刷新</button>' +
'</div>';
sp.appendChild(wrap);
const go = wrap.querySelector('.ur-go');
const st = wrap.querySelector('.ur-st');
let refreshing = false, failTimer = 0, msgOn = false;
function urMsg(e) {
if (e.data && e.data.type === 'PRECACHE_DONE') {
try { navigator.serviceWorker.removeEventListener('message', urMsg); } catch (x) {}
msgOn = false;
try { location.reload(); } catch (x2) {}
}
}
function armMsg() {
if (msgOn || !(navigator.serviceWorker && navigator.serviceWorker.addEventListener)) return;
msgOn = true;
navigator.serviceWorker.addEventListener('message', urMsg);
}
function onFail() {
if (!refreshing) return;
refreshing = false;
if (msgOn) { try { navigator.serviceWorker.removeEventListener('message', urMsg); } catch (x) {} msgOn = false; }
if (!wrap.parentNode) return; // 弹窗已被「暂不刷新」关掉＝后台继续下、DONE 到了照样换版
go.disabled = false;
go.textContent = BTN;
st.textContent = '新版没下载完（网络太慢），本次等待已停止。可以再点一次上面的按钮重试，或点「暂不刷新」先进入（下次打开仍是旧版时会再提醒）。';
st.classList.add('show');
}
go.addEventListener('click', function () {
if (refreshing) return;
refreshing = true;
go.disabled = true;
go.textContent = '正在刷新…请保持页面打开';
st.textContent = '正在下载新版（网络慢时可能需要一两分钟），完成后会自动刷新，不用手动操作。';
st.classList.add('show');
armMsg();
if (failTimer) clearTimeout(failTimer);
failTimer = setTimeout(onFail, 185000); // 比 refreshNow 手动通道的 180s 超时晚一点，只补「如实告知」
try { if (window.mochiRefreshNow) { window.mochiRefreshNow(); return; } } catch (e) {}
try { location.reload(); } catch (e2) {}
});
wrap.querySelector('.ur-later').addEventListener('click', function () {
if (failTimer) { clearTimeout(failTimer); failTimer = 0; }
if (msgOn) { try { navigator.serviceWorker.removeEventListener('message', urMsg); } catch (x) {} msgOn = false; }
if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
});
return true;
};
window.__updateRemindReady = true;
/* ===== #1582（2026-10-22 作者直派「把这个弹窗固定，本次必定更新刷新」）=====
上面那条通道依赖「线上 version.json 的 ts > 本页 data-build-ts」才弹，判定不成立的情形很多——
version.json 请求被弱网/缓存吞掉、用户上次点了「暂不刷新」、PWA 快捷方式几天不重新导航等；
任何一种成立，用户就永远停在旧包上，表现就是「修了但还有人看不到第 8 题」。
本段是【按版本一次性强提醒】，判据只读本页自己的构建号（data-build-ts，构建时注入、零网络依赖）：
本页构建时间 ≤ FORCE_FLOOR_TS（＝上一版含缺陷的包）→ 必弹，不看版本号也不看网络；
已是最新包（ts 更大）→ 不弹，不制造无谓打扰。
弹过即记标记 xy-home-v2:update-remind-force（已进 contacts.js EXCLUDE），本版不再重复；
下次要再强提醒只需改 FORCE_TAG（并同步 FORCE_FLOOR_TS）。 */
const FORCE_TAG = '2026-10-30a';
const FORCE_FLOOR_TS = 1793275935623; // ≤ 2026-10-29 20:12（含上一批导出的包与更早的全部版本）＝旧包：一律必弹；本次新包 ts 更大＝自身不弹
const FORCE_KEY = 'update-remind-force';
const G = 'xy-home-v2';
function fGet(k) {
try { const v = window.xyStore ? window.xyStore(G).get(k) : null; if (v !== null && v !== undefined) return v; } catch (e) {}
try { return localStorage.getItem(G + ':' + k); } catch (e2) { return null; }
}
function fSet(k, v) {
try { if (window.xyStore) window.xyStore(G).set(k, v); else localStorage.setItem(G + ':' + k, v); }
catch (e) { try { localStorage.setItem(G + ':' + k, v); } catch (e2) {} }
}
(function forceOnce() {
if (IS_AUTOMATION) return;
if (!/^https?:$/.test(location.protocol)) return;
let pageTs = 0;
try {
const sv = document.getElementById('splash-ver');
pageTs = sv ? Number(sv.getAttribute('data-build-ts')) || 0 : 0;
} catch (e0) { pageTs = 0; }
if (pageTs > FORCE_FLOOR_TS) return; // 已是最新包 → 不弹
try { if (fGet(FORCE_KEY) === FORCE_TAG) return; } catch (e) { return; }
let n = 0; // 最多等 ~15s（开屏/本文件就绪）；弹成功即记标记收手
const t = setInterval(function () {
const sp = document.getElementById('splash');
const fn = window.mochiUpdateRemindShow;
if (sp && !sp.classList.contains('hide')) {
if (document.getElementById('update-remind-wrap')) {
fSet(FORCE_KEY, FORCE_TAG);
clearInterval(t);
return;
}
if (typeof fn === 'function' && fn()) {
fSet(FORCE_KEY, FORCE_TAG);
clearInterval(t);
return;
}
}
if (++n > 50) clearInterval(t);
}, 300);
})();
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("update-remind.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("update-remind.js"); try { console.error("[JS] update-remind.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[update-remind.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/cjian.js ===== */
(function () { try {
(function () {
const G = 'xy-home-v2';
const ROSTER_KEY = 'cjian-roster';
const STATE_KEY = 'cjian-state';
const SEED_KEY = 'cjian-seeded';
const REHOME_KEY = 'cjian-rehome-v1'; // 存量纠偏一次性标记（根键，已登记 contacts.js EXCLUDE）
const ALL = '__all__'; // 总览模式：一次查看全部桌面的全部梦角
function rootStore() {
try { return window.xyStore(G); } catch (e) { return null; }
}
function curCid() { return window.__activeCid || 'default'; }
function storeOf(cid) {
try { return window.xyStore(G + ':' + (cid || 'default')); } catch (e) { return null; }
}
function contacts() {
try {
const a = window.getContacts ? window.getContacts() : null;
if (Array.isArray(a) && a.length) return a;
} catch (e) {}
return [{ id: 'default', name: '默认' }];
}
function contactName(cid) {
const c = contacts().find(x => x.id === cid);
return (c && c.name) || '默认';
}
function toast(t) { if (typeof window.toast === 'function') window.toast(t); }
function rand(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }
function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function showSlotPicker(selIdx, onDone, onCancel, onSkip) {
try {
const old = document.getElementById('cj-slot-mask');
if (old) old.remove();
} catch (e) {}
const m = document.createElement('div');
m.id = 'cj-slot-mask';
m.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(10,10,20,.52);display:flex;align-items:center;justify-content:center;padding:18px;';
const box = document.createElement('div');
box.style.cssText = 'width:100%;max-width:330px;background:var(--card-bg);border:1px solid var(--card-border);border-radius:16px;padding:18px 16px 14px;box-shadow:0 12px 40px var(--shadow-strong);';
const h = document.createElement('div');
h.style.cssText = 'font-weight:700;font-size:15px;margin-bottom:4px;text-align:center;color:var(--ink);';
h.textContent = 'TA 常在哪些时辰出现？';
const sub = document.createElement('div');
sub.style.cssText = 'font-size:12px;color:var(--muted);margin-bottom:10px;text-align:center;';
sub.textContent = '可多选 · 至少选一个 · 世界时间只在这些时辰里随机';
const grid = document.createElement('div');
grid.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px;';
const st = {};
selIdx.forEach(i => { st[i] = true; });
const chipBase = 'padding:9px 0;border-radius:999px;border:1px solid var(--pill-border);background:var(--static-bg);color:var(--soft-ink);font-size:13px;';
const chipOn = 'padding:9px 0;border-radius:999px;border:1px solid #ffb454;background:#ffe1a8;color:#5a3d00;font-size:13px;font-weight:700;';
SHICHEN.forEach((name, i) => {
const b = document.createElement('button');
b.type = 'button';
b.textContent = name + '时';
b.style.cssText = st[i] ? chipOn : chipBase;
b.addEventListener('click', () => {
if (st[i]) { delete st[i]; b.style.cssText = chipBase; }
else { st[i] = true; b.style.cssText = chipOn; }
});
grid.appendChild(b);
});
const btns = document.createElement('div');
btns.style.cssText = 'display:flex;gap:10px;';
const cn = document.createElement('button');
cn.type = 'button';
cn.textContent = '取消';
cn.style.cssText = 'flex:1;padding:10px 0;border-radius:10px;border:1px solid var(--pill-border);background:var(--btn-cancel-bg);color:var(--btn-cancel-ink);font-size:14px;';
cn.addEventListener('click', () => { try { m.remove(); } catch (e) {} if (onCancel) onCancel(); });
const ok = document.createElement('button');
ok.type = 'button';
ok.textContent = '确定';
ok.style.cssText = 'flex:1;padding:10px 0;border-radius:10px;border:none;background:#ff9f43;color:#fff;font-size:14px;font-weight:700;';
ok.addEventListener('click', () => {
const idxs = Object.keys(st).map(Number).sort((a, b) => a - b);
if (!idxs.length) { const w = document.createElement('div'); w.style.cssText = 'font-size:12px;color:#d9534f;margin:-8px 0 10px;text-align:center;'; w.textContent = '至少选一个时辰'; box.insertBefore(w, btns); return; }
try { m.remove(); } catch (e) {}
if (onDone) onDone(idxs);
});
btns.appendChild(cn); btns.appendChild(ok);
box.appendChild(h); box.appendChild(sub); box.appendChild(grid); box.appendChild(btns);
if (onSkip) {
const skip = document.createElement('button');
skip.type = 'button';
skip.textContent = '不限定 · 用时间偏移';
skip.style.cssText = 'margin-top:10px;width:100%;padding:8px 0;border:none;background:none;color:var(--soft-ink);font-size:12px;text-align:center;text-decoration:underline;';
skip.addEventListener('click', () => { try { m.remove(); } catch (e) {} if (onSkip) onSkip(); });
box.appendChild(skip);
}
m.appendChild(box);
document.body.appendChild(m);
}
function cjLine(group, fallbackArr) {
try { if (window.dcfGet && !(Math.random() * 100 < window.dcfGet('cjian'))) return ''; } catch (e) {}
let pool = fallbackArr;
try {
const lib = window.getLibPool ? window.getLibPool('cjian', group, null) : null;
const arr = (lib || []).filter(t => !(window.isDefaultCardOff && window.isDefaultCardOff('cjian', t)));
if (arr.length) pool = arr;
} catch (e) {}
return pool[Math.floor(Math.random() * pool.length)];
}
const SHICHEN = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
const SHICHEN_START = [23, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21];
function shichenStartHour(i) { return SHICHEN_START[i % 12]; }
function shichenAt(hour) { return Math.floor(((hour + 1) % 24) / 2); }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function slotMinuteRange(startH) {
return (startH * 60) + Math.floor(Math.random() * 120); // 时辰起始整点 + 0..119 分钟（覆盖初/正）
}
function slotLabel(arr) {
arr = Array.isArray(arr) ? arr : [];
if (!arr.length) return '';
const sorted = arr.slice().sort((a, b) => a - b);
return sorted.map(h => SHICHEN[shichenAt(h)] + '时').join('·');
}
function worldMinuteOfRaw(c) {
const slots = c && c.slots;
if (Array.isArray(slots) && slots.length) {
const s = slots[Math.floor(Math.random() * slots.length)];
return slotMinuteRange(s);
}
const off = (c && c.offsetMin) || 0;
const d = new Date(Date.now() + off * 60000);
return d.getHours() * 60 + d.getMinutes();
}
let ottCache = null;
function loadOtt() {
try {
const r = rootStore();
if (!r) return null;
const v = r.get('cjian-ott');
if (v) { const o = JSON.parse(v); if (o && typeof o === 'object') return o; }
} catch (e) {}
return null;
}
function saveOtt(o) { try { const r = rootStore(); if (r) r.set('cjian-ott', JSON.stringify(o)); } catch (e) {} }
function ottFor(c) {
const now = Date.now();
if (!ottCache) ottCache = loadOtt() || {};
const t = ottCache[c.id];
let last = (t && typeof t.last === 'number') ? t.last : 0;
let next = (t && typeof t.next === 'number') ? t.next : 0;
if (last > now || last < 0 || isNaN(last)) { last = 0; next = 0; }
if (!t || (now - last) / 36e5 >= next) {
ottCache[c.id] = { worldMin: worldMinuteOfRaw(c), last: now, next: 1 + Math.random() * 7 };
saveOtt(ottCache);
}
return ottCache[c.id];
}
function worldMinuteOf(c) { return ottFor(c).worldMin; }
function clearOttTag(id) { if (ottCache && ottCache[id]) { delete ottCache[id]; saveOtt(ottCache); } }
function invalidateTaTime(cid) { try { const s = storeOf(cid); if (s) s.remove('cjian-ta-time'); } catch (e) {} }
function timeInfo(ts) {
const d = new Date(ts);
const hour = d.getHours();
const idx = shichenAt(hour);
const startH = shichenStartHour(idx);
const mInto = hour * 60 + d.getMinutes() - startH * 60; // 进入时辰的分钟数 0..119
let half, range;
if (mInto < 30) {
half = SHICHEN[idx] + '初';
range = pad(startH) + ':00–' + pad(startH) + ':29';
} else if (mInto < 90) {
half = SHICHEN[idx] + '正';
range = pad(startH) + ':30–' + pad((startH + 1) % 24) + ':29';
} else {
half = SHICHEN[idx] + '正';
range = pad((startH + 1) % 24) + ':30–' + pad((startH + 1) % 24) + ':59';
}
return { idx: idx, half: half, range: range, hhmm: pad(hour) + ':' + pad(d.getMinutes()) };
}
function worldNowFor(c) {
const wm = worldMinuteOf(c);
const d = new Date();
d.setHours(Math.floor(wm / 60), wm % 60, 0, 0);
return d.getTime();
}
function offsetLabel(off) {
if (!off) return '与现实同步';
if (off % 60 === 0) return off > 0 ? ('比现实快' + (off / 60) + '小时') : ('比现实慢' + (-off / 60) + '小时');
return '独立时间流';
}
function worldTagLabel(c) {
if (Array.isArray(c && c.slots) && c.slots.length) {
const sd = slotLabel(c.slots);
return c.offsetMin ? (sd + ' · ' + offsetLabel(c.offsetMin)) : sd;
}
return offsetLabel(c.offsetMin);
}
window.cjianWorldMinuteOf = worldMinuteOf;
window.cjianWorldNowFor = worldNowFor;
window.cjianShichenAt = shichenAt;
const PRESENCE = {
near:   { label: '很近',     desc: '感觉就在身边' },
nearby: { label: '附近',     desc: 'TA可能就在附近' },
far:    { label: '遥远',     desc: '能感觉到，但距离很远' },
unfelt: { label: '感觉不到', desc: '暂时无法感知TA' },
gone:   { label: '离开',     desc: 'TA暂时不在附近' }
};
const ACTIVITY = {
free:    { label: '有空', desc: '现在比较适合交流' },
busy:    { label: '有事', desc: 'TA正在做自己的事情' },
rushed:  { label: '忙着', desc: '暂时不太方便' },
rest:    { label: '休息', desc: 'TA正在休息' },
sleep:   { label: '睡着', desc: 'TA那边已经入睡' },
unknown: { label: '未知', desc: '暂时不知道TA在做什么' }
};
function loadRoster(cid) {
try {
const s = storeOf(cid);
if (!s) return [];
const v = s.get(ROSTER_KEY);
if (v) {
const a = JSON.parse(v);
if (Array.isArray(a)) return a.filter(x => x && x.name && x.id);
}
} catch (e) {}
return [];
}
function saveRoster(list, cid) {
try { storeOf(cid).set(ROSTER_KEY, JSON.stringify(list)); } catch (e) {}
}
function loadState(cid) {
try {
const s = storeOf(cid);
if (!s) return {};
const v = s.get(STATE_KEY);
if (v) { const o = JSON.parse(v); if (o && typeof o === 'object') return o; }
} catch (e) {}
return {};
}
function saveState(st, cid) {
try { storeOf(cid).set(STATE_KEY, JSON.stringify(st)); } catch (e) {}
}
function makeId() { return 'd' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); }
function taIdentity(cid) {
let idn = '';
try { idn = String(storeOf(cid).get('lbl-partner') || '').trim(); } catch (e) {}
if (!idn) {
const c = contacts().find(x => x.id === cid);
idn = String((c && c.name) || '').trim();
}
return idn;
}
function homeCidForName(name) {
const n = String(name || '').trim();
if (!n) return '';
let hit = '', hits = 0;
contacts().forEach(ct => {
const idn = taIdentity(ct.id);
const cn = contactName(ct.id);
if (idn === n || cn === n) { hit = ct.id; hits++; }
});
return hits === 1 ? hit : '';
}
function migrateSplit() {
const r = rootStore();
if (!r) return;
if (!r.get('contacts')) return;
let gr = null, gs = null;
try { const v = r.get(ROSTER_KEY); gr = v ? JSON.parse(v) : null; } catch (e) {}
try { const v = r.get(STATE_KEY); gs = v ? JSON.parse(v) : null; } catch (e) {}
const gseed = r.get(SEED_KEY);
const grArr = Array.isArray(gr) ? gr.filter(x => x && x.name && x.id) : [];
const gsObj = (gs && typeof gs === 'object') ? gs : {};
if (!grArr.length && !Object.keys(gsObj).length) { if (gseed) r.remove(SEED_KEY); return; }
const cur = curCid();
const plan = {}; // cid -> { add: [], state: {} }
grArr.forEach(x => {
const target = homeCidForName(x.name) || cur;
x.cid = target; // 显式归属，后续不再靠名字认亲（防改名/同名导致串桌）
const p = plan[target] || (plan[target] = { add: [], state: {} });
p.add.push(x);
if (gsObj[x.id]) p.state[x.id] = gsObj[x.id];
});
if (gseed && !plan[cur]) plan[cur] = { add: [], state: {} }; // 旧播种标记也要落位，防当前桌面之后重复播种
const targets = Object.keys(plan);
for (let i = 0; i < targets.length; i++) {
if (!storeOf(targets[i])) return; // 任一目标桌不可写：整批保留根键，下次启动重试
}
targets.forEach(cid => {
const s = storeOf(cid);
const p = plan[cid];
const nsList = loadRoster(cid);
const have = {};
nsList.forEach(x => { have[x.id] = 1; });
const add = p.add.filter(x => !have[x.id]);
if (add.length) {
const st = loadState(cid);
add.forEach(x => { if (p.state[x.id]) st[x.id] = p.state[x.id]; });
saveRoster(nsList.concat(add), cid);
saveState(st, cid);
}
if (gseed || nsList.length || add.length) s.set(SEED_KEY, '1');
});
r.remove(ROSTER_KEY); r.remove(STATE_KEY); r.remove(SEED_KEY);
}
function rehomeMisfiled() {
const r = rootStore();
if (!r || r.get(REHOME_KEY)) return;
let regOk = false;
try { regOk = !!window.xyStore(G).get('contacts'); } catch (e) {}
if (!regOk) return;
const idents = {};
contacts().forEach(ct => { idents[ct.id] = taIdentity(ct.id); });
const rosters = {}, states = {};
const moves = [];
contacts().forEach(ct => {
const list = loadRoster(ct.id);
if (!list.length) return;
rosters[ct.id] = list;
list.forEach(c => {
const n = String(c.name || '').trim();
if (!n || n === idents[ct.id]) return; // 已在同名身份桌面：不动
let home = '', hits = 0;
contacts().forEach(o => { if (idents[o.id] === n) { home = o.id; hits++; } });
if (hits !== 1 || home === ct.id) return;
moves.push({ from: ct.id, to: home, id: c.id, name: c.name });
});
});
if (moves.length) {
moves.forEach(m => {
if (!rosters[m.to]) rosters[m.to] = loadRoster(m.to);
if (!states[m.from]) states[m.from] = loadState(m.from);
if (!states[m.to]) states[m.to] = loadState(m.to);
});
moves.forEach(m => {
const src = rosters[m.from], dst = rosters[m.to];
const i = src.findIndex(x => x.id === m.id);
if (i < 0) return;
if (dst.some(x => x.id === m.id)) return;
const twin = dst.find(x => x.name === m.name);
if (twin) {
const stFrom = states[m.from], stTo = states[m.to];
const mMark = stFrom[m.id] && (stFrom[m.id].lastPerceive || stFrom[m.id].__chat || stFrom[m.id].__open);
const tMark = stTo[twin.id] && (stTo[twin.id].lastPerceive || stTo[twin.id].__chat || stTo[twin.id].__open);
if (!mMark || tMark) return; // 分不清真身/幻影：宁留错位不删真身
dst.splice(dst.indexOf(twin), 1);
delete stTo[twin.id];
try {
r.remove('narc-' + twin.id);
if ((r.get('narc-cur') || '') === twin.id) r.remove('narc-cur');
} catch (e) {}
}
const c = src.splice(i, 1)[0];
dst.push(c);
if (states[m.from][m.id] !== undefined) {
states[m.to][m.id] = states[m.from][m.id];
delete states[m.from][m.id];
}
});
Object.keys(rosters).forEach(cid => {
saveRoster(rosters[cid], cid);
if (states[cid]) saveState(states[cid], cid);
});
todayCacheMap = {}; // 名单归属变了，各视图的今日预测全部作废
try { if (typeof window.renderCjian === 'function') window.renderCjian(false); } catch (e) {}
}
r.set(REHOME_KEY, '1');
}
function fixBelonging() {
const r = rootStore();
if (!r) return;
let regOk = false;
try { regOk = !!r.get('contacts'); } catch (e) {}
if (!regOk) return; // 注册表未就绪：contacts() 不全，等 mochi-restore-done
const cidSet = {};
contacts().forEach(ct => { cidSet[ct.id] = 1; });
const rescueOnce = !r.get('cjian-belong-v2');
const moves = []; // {from, to, id, name}
contacts().forEach(ct => {
const list = loadRoster(ct.id);
if (!list.length) return;
let dirty = false;
list.forEach(c => {
let home = '';
if (rescueOnce) home = homeCidForName(c.name);
if (!home) home = (c.cid && cidSet[c.cid]) ? c.cid : '';
const target = home || ct.id;
if (c.cid !== target) { c.cid = target; dirty = true; }
if (c.cid !== ct.id) moves.push({ from: ct.id, to: c.cid, id: c.id, name: c.name });
});
if (dirty) saveRoster(list, ct.id);
});
if (rescueOnce) { try { r.set('cjian-belong-v2', '1'); } catch (e) {} } // 救回只跑一次：标记落盘在注册表就绪的成功路径上
if (!moves.length) return;
const rosters = {}, states = {};
moves.forEach(m => {
if (!rosters[m.from]) rosters[m.from] = loadRoster(m.from);
if (!rosters[m.to]) rosters[m.to] = loadRoster(m.to);
if (!states[m.from]) states[m.from] = loadState(m.from);
if (!states[m.to]) states[m.to] = loadState(m.to);
});
moves.forEach(m => {
const src = rosters[m.from], dst = rosters[m.to];
const i = src.findIndex(x => x.id === m.id);
if (i < 0) return;
if (dst.some(x => x.id === m.id)) return; // 目标已有同 id：跳过
const twin = dst.find(x => x.name === m.name && (!x.cid || x.cid === m.to));
if (twin) {
const stFrom = states[m.from], stTo = states[m.to];
const mMark = stFrom[m.id] && (stFrom[m.id].lastPerceive || stFrom[m.id].__chat || stFrom[m.id].__open);
const tMark = stTo[twin.id] && (stTo[twin.id].lastPerceive || stTo[twin.id].__chat || stTo[twin.id].__open);
if (!mMark || tMark) return; // 分不清真身/幻影：宁留错位不删真身
dst.splice(dst.indexOf(twin), 1);
delete stTo[twin.id];
try {
r.remove('narc-' + twin.id);
if ((r.get('narc-cur') || '') === twin.id) r.remove('narc-cur');
} catch (e) {}
}
const c = src.splice(i, 1)[0];
c.cid = m.to;
dst.push(c);
if (states[m.from][m.id] !== undefined) {
states[m.to][m.id] = states[m.from][m.id];
delete states[m.from][m.id];
}
});
Object.keys(rosters).forEach(cid => {
saveRoster(rosters[cid], cid);
if (states[cid]) saveState(states[cid], cid);
});
todayCacheMap = {};
try { const pg = document.getElementById('page-cjian'); if (pg && !pg.hidden && typeof window.renderCjian === 'function') window.renderCjian(false); } catch (e) {}
}
function seedIfEmpty(cid) {
try {
if (window.mochiDataPending && window.mochiDataPending()) return; // #850e 回填未决＝不算没播种
const s = storeOf(cid);
if (!s || s.get(SEED_KEY)) return;
const list = loadRoster(cid);
if (list.length) { s.set(SEED_KEY, '1'); return; }
const name = effNick(cid);
list.push({ id: makeId(), name: name || 'TA', offsetMin: 0, cid: cid, own: 1 });
saveRoster(list, cid);
s.set(SEED_KEY, '1');
} catch (e) {}
}
function otherClaimsName(cid, name) {
const n = String(name || '').trim();
if (!n) return false;
const list = contacts();
for (let i = 0; i < list.length; i++) {
const o = list[i];
if (!o || o.id === cid) continue;
if (hasKey(identSet(o.id), n)) return true;
}
return false;
}
function nickLabelChain(cid) {
try {
const s = storeOf(cid);
if (s) {
const lb = String(s.get('lbl-partner') || '').trim();
if (lb) return lb;
const cs = String(s.get('cs-lbl-partner') || '').trim();
if (cs) return cs;
}
} catch (e) {}
return contactName(cid);
}
function effNick(cid) {
const card = contactName(cid);
const pick = nickLabelChain(cid);
if (pick && pick !== card && otherClaimsName(cid, pick) && !otherClaimsName(cid, card)) return card;
return pick;
}
function identSet(cid) {
const out = {};
try {
const s = storeOf(cid);
if (s) {
const cs = String(s.get('cs-lbl-partner') || '').trim(); if (cs) out[cs] = 1;
const lb = String(s.get('lbl-partner') || '').trim(); if (lb) out[lb] = 1;
}
} catch (e) {}
const nm = String(contactName(cid) || '').trim(); if (nm) out[nm] = 1;
return out;
}
function hasKey(o, k) { return !!o && Object.prototype.hasOwnProperty.call(o, k); }
function healBelonging() {
try {
const r = rootStore();
if (!r || !r.get('contacts')) return 0; // 注册表未就绪（LS 失效设备 IDB 回填未完成）：contacts() 不全，认亲必错
const list = contacts();
const idents = {}, rosters = {}, moves = [], dirty = {};
list.forEach(ct => { idents[ct.id] = identSet(ct.id); rosters[ct.id] = loadRoster(ct.id); });
list.forEach(ct => {
const want = String(effNick(ct.id) || '').trim();
if (!want) return;
rosters[ct.id].forEach(c => {
if (!c || !c.own || c.manual) return;
if (String(c.name || '').trim() !== want) { c.name = want; dirty[ct.id] = 1; }
});
});
if (list.length >= 2) {
list.forEach(ct => {
rosters[ct.id].forEach(c => {
if (!c || c.manual) return;
const n = String(c.name || '').trim();
if (!n || hasKey(idents[ct.id], n)) return; // 名字与所在桌面身份相符：正常
let home = '', hits = 0;
list.forEach(o => { if (o.id !== ct.id && hasKey(idents[o.id], n)) { home = o.id; hits++; } });
if (hits !== 1) return; // 无名可归 / 撞名多个：宁不搬不错搬
if (rosters[home].some(x => x && String(x.name || '').trim() === n)) return; // 目标已有本尊
if (moves.some(m => m.id === c.id)) return;
moves.push({ from: ct.id, to: home, id: c.id, name: n });
});
});
}
moves.forEach(m => {
const src = rosters[m.from], dst = rosters[m.to];
if (!src || !dst) return;
const i = src.findIndex(x => x.id === m.id);
if (i < 0 || dst.some(x => x.id === m.id)) return;
const c = src.splice(i, 1)[0];
c.cid = m.to; // cid 字段跟着搬：权威归属与物理位置一致，下次不再重复判定
dst.push(c);
dirty[m.from] = 1; dirty[m.to] = 1;
const stFrom = loadState(m.from), stTo = loadState(m.to);
if (stFrom[m.id] !== undefined) {
stTo[m.id] = stFrom[m.id]; delete stFrom[m.id];
saveState(stFrom, m.from); saveState(stTo, m.to);
}
try { if (!src.length) { const s0 = storeOf(m.from); if (s0) s0.remove(SEED_KEY); } } catch (e) {}
});
const cids = Object.keys(dirty);
cids.forEach(cid => { if (rosters[cid]) saveRoster(rosters[cid], cid); });
if (cids.length) todayCacheMap = {}; // 归属/名字变了：各视图今日预测作废
return moves.length;
} catch (e) { return 0; }
}
window.cjianHealBelonging = healBelonging; // 暴露产品函数供回归脚本直接断言（不复刻实现）
function presenceWeights(worldHour) {
if (worldHour >= 23 || worldHour < 5) return { near: 8, nearby: 18, far: 26, unfelt: 33, gone: 15 };
if (worldHour >= 5 && worldHour < 9) return { near: 22, nearby: 30, far: 18, unfelt: 18, gone: 12 };
if (worldHour >= 9 && worldHour < 17) return { near: 18, nearby: 30, far: 20, unfelt: 20, gone: 12 };
if (worldHour >= 17 && worldHour < 22) return { near: 30, nearby: 32, far: 14, unfelt: 14, gone: 10 };
return { near: 20, nearby: 26, far: 20, unfelt: 22, gone: 12 };
}
function activityWeights(worldHour) {
if (worldHour >= 23 || worldHour < 6) return { free: 4, busy: 8, rushed: 4, rest: 12, sleep: 62, unknown: 10 };
if (worldHour >= 6 && worldHour < 9) return { free: 28, busy: 24, rushed: 14, rest: 10, sleep: 14, unknown: 10 };
if (worldHour >= 9 && worldHour < 12) return { free: 34, busy: 30, rushed: 18, rest: 2, sleep: 2, unknown: 14 };
if (worldHour >= 12 && worldHour < 14) return { free: 32, busy: 26, rushed: 16, rest: 16, sleep: 2, unknown: 8 };
if (worldHour >= 14 && worldHour < 18) return { free: 34, busy: 32, rushed: 18, rest: 4, sleep: 2, unknown: 10 };
if (worldHour >= 18 && worldHour < 21) return { free: 36, busy: 26, rushed: 16, rest: 8, sleep: 4, unknown: 10 };
return { free: 24, busy: 22, rushed: 14, rest: 18, sleep: 12, unknown: 10 };
}
function pickWeighted(weights, r) {
const keys = Object.keys(weights);
const total = keys.reduce((s, k) => s + weights[k], 0);
let acc = 0;
const rr = (r == null ? Math.random() : r) * total;
for (const k of keys) {
acc += weights[k];
if (rr < acc) return k;
}
return keys[keys.length - 1];
}
function recentBoost(s, now) {
const ref = Math.max(s.lastPerceive || 0, s.__open || 0, s.__chat || 0);
return now - ref < 30 * 60000;
}
function rollPresence(worldHour, boost) {
const w = presenceWeights(worldHour);
if (boost) {
w.near += 16; w.nearby += 16;
w.far = Math.max(2, w.far - 8);
w.unfelt = Math.max(2, w.unfelt - 8);
w.gone = Math.max(2, w.gone - 6);
}
return pickWeighted(w);
}
function rollActivity(worldHour) {
return pickWeighted(activityWeights(worldHour));
}
function ensureState(c, st, now) {
const s = st[c.id] || (st[c.id] = {});
if (!s.p || !PRESENCE[s.p] || !s.a || !ACTIVITY[s.a]) {
const h = Math.floor(worldMinuteOf(c) / 60);
s.p = rollPresence(h, false);
s.a = rollActivity(h);
}
if (!s.sinceP) s.sinceP = now;
if (!s.sinceA) s.sinceA = now;
if (!s.cdP) s.cdP = rand(20, 45) * 60000;
if (!s.cdA) s.cdA = rand(8, 25) * 60000;
return s;
}
function refreshStates() {
const now = Date.now();
let dirtyAny = false;
contacts().forEach(ct => {
const roster = loadRoster(ct.id);
if (!roster.length) return;
const st = loadState(ct.id);
let dirty = false;
roster.forEach(c => {
const isNew = !st[c.id];
const s = ensureState(c, st, now);
if (isNew) dirty = true;
const worldHour = Math.floor(worldMinuteOf(c) / 60);
const boost = recentBoost(s, now);
if (now - s.sinceA >= s.cdA) {
s.a = rollActivity(worldHour);
s.sinceA = now;
s.cdA = rand(8, 25) * 60000;
dirty = true;
}
if (now - s.sinceP >= s.cdP) {
s.p = rollPresence(worldHour, boost);
s.sinceP = now;
s.cdP = rand(20, 45) * 60000;
dirty = true;
}
});
if (dirty) { saveState(st, ct.id); dirtyAny = true; }
});
return dirtyAny;
}
window.cjianRefresh = refreshStates; // 测试/运维钩子
let lastApproachAt = 0;
function tickApproach() {
const now = Date.now();
if (now - lastApproachAt < 20 * 60000) return;
let hitName = '';
contacts().forEach(ct => {
if (hitName) return;
const roster = loadRoster(ct.id);
if (!roster.length) return;
const st = loadState(ct.id);
let dirty = false;
roster.forEach(c => {
if (hitName) return;
const s = ensureState(c, st, now);
if (now - s.sinceP < 120 * 60000) return;
if (Math.random() >= 0.003) return; // 每个梦角每次刷新约 0.3%
s.p = Math.random() < 0.1 ? 'near' : 'nearby';
s.sinceP = now;
s.cdP = rand(20, 45) * 60000;
lastApproachAt = now;
hitName = c.name;
dirty = true;
});
if (dirty) saveState(st, ct.id);
});
if (hitName) {
toast('……好像有什么靠近了。');
if (typeof window.renderCjian === 'function') window.renderCjian(false);
}
}
window.cjianNoteChat = function () {
try { const cid = curCid(); const st = loadState(cid); st.__chat = Date.now(); saveState(st, cid); } catch (e) {}
};
window.cjianNoteOpen = function () {
try { const cid = curCid(); const st = loadState(cid); st.__open = Date.now(); saveState(st, cid); } catch (e) {}
};
let viewCid = ''; // '' 未初始化；打开此间时置为当前桌面
function scopeCids() {
if (viewCid === ALL) return contacts().map(ct => ct.id);
const v = viewCid || curCid();
return [v];
}
function flatEntries() {
const out = [];
contacts().forEach(ct => {
loadRoster(ct.id).forEach(c => out.push({ c: c, cid: ct.id }));
});
return out;
}
function scopeEntries() {
const s = scopeCids();
return flatEntries().filter(en => s.indexOf(en.cid) >= 0);
}
function cidOfDreamer(id) {
let hit = '';
contacts().some(ct => {
if (loadRoster(ct.id).some(x => x.id === id)) { hit = ct.id; return true; }
return false;
});
return hit;
}
const MIN_CHANGE = 15 * 60000; // 状态变化冷却：一次感知最多改变一个梦角
let perceiveCooldownUntil = 0;
function perceiveChance(p) {
if (p === 'near') return 95;
if (p === 'nearby') return 75;
if (p === 'far') return 40;
if (p === 'gone') return 25;
return 12; // unfelt
}
window.cjianPerceive = function () {
const entries = [];
scopeCids().forEach(cid => {
loadRoster(cid).forEach(c => entries.push({ c: c, cid: cid }));
});
if (!entries.length) { toast('此间还没有梦角，先添加一个吧'); return; }
if (Date.now() < perceiveCooldownUntil) return;
perceiveCooldownUntil = Date.now() + 4000;
const now = Date.now();
const states = {}; // cid -> st（惰性加载，最后统一回写）
function stOf(cid) { return states[cid] || (states[cid] = loadState(cid)); }
const nearOnes = [], farOnes = [];
entries.forEach(en => {
const s = ensureState(en.c, stOf(en.cid), now);
if (s.p === 'near' || s.p === 'nearby') { nearOnes.push(en.c); return; }
if (Math.random() * 100 < perceiveChance(s.p)) nearOnes.push(en.c);
else farOnes.push(en.c);
});
const lines = [];
if (nearOnes.length) {
if (nearOnes.length === 1) lines.push('你安静了一会儿。\n好像有人就在附近。');
else lines.push('似乎有' + nearOnes.length + '个人。\n有的离得很近。');
nearOnes.forEach(n => { const l = cjLine('感知·气息', ['可以感觉到一点熟悉的气息。']); if (l) lines.push('「' + n.name + '」\n' + l); });
if (farOnes.length) lines.push('还有谁……在很远的地方。');
} else {
const miss = cjLine('感知·落空', ['没有感觉到谁。']);
if (miss) lines.push(miss);
lines.push('但这并不代表他们不在。');
}
let changedName = null, changedTo = '';
const eligible = entries.filter(en => now - ensureState(en.c, stOf(en.cid), now).sinceP > MIN_CHANGE);
if (eligible.length) {
const target = eligible[Math.floor(Math.random() * eligible.length)];
const s = ensureState(target.c, stOf(target.cid), now);
const r = Math.random();
s.p = r < 0.45 ? 'nearby' : (r < 0.75 ? 'unfelt' : (r < 0.9 ? 'near' : 'far'));
s.sinceP = now;
s.cdP = rand(20, 45) * 60000;
s.lastPerceive = now;
changedName = target.c.name;
changedTo = PRESENCE[s.p].label;
}
Object.keys(states).forEach(cid => saveState(states[cid], cid));
renderPerceiveResult(lines, changedName, changedTo);
return { lines: lines, changedName: changedName, changedTo: changedTo };
};
function predictPhrase(pr, ac) {
if (ac === 'sleep' || ac === 'rest') return '可能在休息';
if (ac === 'unknown') return '此时尚不可知';
if (pr === 'near') return '可能就在身边';
if (pr === 'nearby') return ac === 'free' ? '可能在附近' : '可能较忙';
if (pr === 'far') return '在远处';
if (pr === 'gone') return '离开中';
return '可能感知不到';
}
function trajectoryPhrase(pr, ac) {
if (ac === 'sleep') return '睡眠';
if (ac === 'rest') return '休息';
if (ac === 'unknown') return '此时尚不可知';
if (ac === 'free') return pr === 'near' ? '很近' : (pr === 'nearby' ? '可能在附近' : '有空');
if (ac === 'busy') return '有事';
if (ac === 'rushed') return '忙着';
if (pr === 'far') return '在远处';
if (pr === 'gone') return '离开';
return '感知不到';
}
let todayCacheMap = {};
function scopeKey() { return viewCid === ALL ? ALL : (viewCid || curCid()); }
function rollTodayForecast() {
const entries = flatEntries().filter(en => scopeCids().indexOf(en.cid) >= 0);
const d = new Date();
const curIdx = shichenAt(d.getHours());
const cache = [];
for (let k = 0; k < 12; k++) {
const idx = (curIdx + k) % 12;
const realStartH = shichenStartHour(idx);
const parts = entries.map(en => {
const worldHour = Math.floor(worldMinuteOf(en.c) / 60);
const pr = rollPresence(worldHour, false);
const ac = rollActivity(worldHour);
return en.c.name + ' · ' + predictPhrase(pr, ac);
});
cache.push({ idx: idx, startH: realStartH, parts: parts });
}
todayCacheMap[scopeKey()] = cache;
}
function renderToday(liveNow) {
const box = document.getElementById('cj-today');
if (!box) return;
box.innerHTML = '';
const rows = todayCacheMap[scopeKey()];
if (!rows) return;
const entries = flatEntries().filter(en => scopeCids().indexOf(en.cid) >= 0);
if (!entries.length) return;
const now = Date.now();
const states = {};
rows.forEach((row, k) => {
const rowEl = el('div', 'cj-today-row');
const left = el('div', 'cj-today-left');
left.appendChild(el('span', 'cj-today-name', SHICHEN[row.idx] + '时'));
left.appendChild(el('span', 'cj-today-range', pad(row.startH) + ':00–' + pad((row.startH + 2) % 24) + ':59'));
rowEl.appendChild(left);
const right = el('div', 'cj-today-chars');
let parts = row.parts;
if (k === 0) {
parts = entries.map(en => {
const st = states[en.cid] || (states[en.cid] = loadState(en.cid));
const s = ensureState(en.c, st, now);
return en.c.name + ' · ' + predictPhrase(s.p, s.a);
});
}
if (parts.length) right.appendChild(el('span', 'cj-today-c', parts.join('　')));
else right.appendChild(el('span', 'cj-today-c cj-today-mute', '——'));
rowEl.appendChild(right);
box.appendChild(rowEl);
});
}
function el(tag, cls, text) {
const e = document.createElement(tag);
if (cls) e.className = cls;
if (text !== undefined) e.textContent = text;
return e;
}
function renderPerceiveResult(lines, changedName, changedTo) {
const box = document.getElementById('cj-perceive-result');
if (!box) return;
box.innerHTML = '';
lines.forEach(l => {
const segs = String(l).split('\n');
segs.forEach((seg, i) => {
const p = el('p', 'cj-p-line', seg);
if (i > 0) p.style.marginTop = '2px';
box.appendChild(p);
});
});
if (changedName) box.appendChild(el('p', 'cj-p-note', '「' + changedName + '」似乎改变了状态——现在' + changedTo + '。'));
box.hidden = false;
}
function loadTaTime(cid) {
try { const s = storeOf(cid); if (s) { const v = s.get('cjian-ta-time'); if (v) return JSON.parse(v); } } catch (e) {}
return null;
}
function saveTaTime(cid, obj) {
try { storeOf(cid).set('cjian-ta-time', JSON.stringify(obj)); } catch (e) {}
}
function halfRangeOf(wm) {
const wh = Math.floor(wm / 60) % 24;
const wmin = wm % 60;
const idx = shichenAt(wh);
const stH = shichenStartHour(idx);
const mInto = wh * 60 + wmin - stH * 60;
let lo, hi, half, range;
if (mInto < 30) {
lo = stH * 60; hi = stH * 60 + 29;
half = SHICHEN[idx] + '初';
range = pad(stH) + ':00–' + pad(stH) + ':29';
} else if (mInto < 90) {
lo = stH * 60 + 30; hi = stH * 60 + 89;
half = SHICHEN[idx] + '正';
range = pad(stH) + ':30–' + pad((stH + 1) % 24) + ':29';
} else {
lo = stH * 60 + 90; hi = stH * 60 + 119;
half = SHICHEN[idx] + '正';
range = pad((stH + 1) % 24) + ':30–' + pad((stH + 1) % 24) + ':59';
}
return { lo: lo, hi: hi, half: half, range: range };
}
function taTimeOf(cid) {
const now = Date.now();
let t = loadTaTime(cid);
let last = (t && typeof t.last === 'number') ? t.last : 0;
let next = (t && typeof t.next === 'number') ? t.next : 0;
if (last > now || last < 0 || isNaN(last)) { last = 0; next = 0; }
if (!t || (now - last) / 36e5 >= next) {
const list0 = loadRoster(cid);
const c0 = list0 && list0[0];
let hh, mm, halfLabel = '', rangeLabel = '';
if (c0) {
const info = halfRangeOf(worldMinuteOf(c0));
const total = info.lo + rand(0, info.hi - info.lo);
hh = Math.floor(total / 60) % 24; mm = total % 60;
halfLabel = info.half; rangeLabel = info.range;
} else {
const stH = shichenStartHour(rand(0, 11));
const total = slotMinuteRange(stH);
hh = Math.floor(total / 60) % 24; mm = total % 60;
const info = halfRangeOf(total);
halfLabel = info.half; rangeLabel = info.range;
}
t = { hh: hh, mm: mm, last: now, next: 1 + Math.random() * 7, half: halfLabel, range: rangeLabel };
saveTaTime(cid, t);
}
return t;
}
function renderTaTime() {
const listEl = document.getElementById('cj-list');
if (!listEl) return;
let card = document.getElementById('cj-ta-time');
if (!card) {
card = el('div', 'cj-ta-time-card');
card.id = 'cj-ta-time';
listEl.parentNode.insertBefore(card, listEl);
}
card.innerHTML = '';
card.appendChild(el('div', 'cj-ta-time-title', '对方当前时间'));
card.appendChild(el('div', 'cj-ta-time-hint', 'TA 自己随机抽的当地时刻 · 每隔 1-8 小时重新抽'));
const cidList = viewCid === ALL ? contacts().map(function (ct) { return ct.id; }) : [(viewCid || curCid())];
cidList.forEach(function (cid) {
const t = taTimeOf(cid);
const row = el('div', 'cj-ta-time-item');
const left = el('div', 'cj-ta-time-left');
left.appendChild(el('span', 'cj-ta-time-sh', 'TA'));
const nameCol = el('span', 'cj-ta-time-namecol');
nameCol.appendChild(el('span', 'cj-ta-time-name', contactName(cid)));
nameCol.appendChild(el('span', 'cj-ta-time-slot', taSlotLabel(cid, t)));
left.appendChild(nameCol);
row.appendChild(left);
const right = el('div', 'cj-ta-time-right');
right.appendChild(el('span', 'cj-ta-time-hhmm', pad(t.hh) + ':' + pad(t.mm)));
right.appendChild(el('span', 'cj-ta-time-shi', SHICHEN[shichenAt(t.hh)] + '时'));
row.appendChild(right);
card.appendChild(row);
});
}
function taSlotLabel(cid, t) {
if (t && t.half && t.range) return t.half + ' ' + t.range;
const c0 = loadRoster(cid)[0];
if (c0) {
const info = halfRangeOf(worldMinuteOf(c0));
return info.half + ' ' + info.range;
}
return '全天随机';
}
function taTimePoll() {
try {
const page = document.getElementById('page-cjian');
if (page && !page.hidden) renderTaTime();
} catch (e) {}
}
try { setInterval(taTimePoll, 60000); } catch (e) {}
function renderHero() {
const t = timeInfo(Date.now());
const h1 = document.getElementById('cj-hero-time');
const h2 = document.getElementById('cj-hero-range');
if (h1) h1.textContent = t.half;
if (h2) h2.textContent = t.range + ' · 现实此刻 ' + t.hhmm;
}
function renderGroupBar() {
const main = document.getElementById('cj-main');
if (!main) return;
let bar = document.getElementById('cj-groups');
if (!bar) {
bar = el('div', 'cj-groups');
bar.id = 'cj-groups';
main.insertBefore(bar, main.firstChild);
}
bar.innerHTML = '';
function chip(label, val) {
const b = el('button', 'cj-gchip' + (viewCid === val ? ' on' : ''), label);
b.type = 'button';
b.addEventListener('click', e => {
e.stopPropagation();
setView(val);
});
bar.appendChild(b);
}
chip('全部', ALL);
contacts().forEach(ct => chip(contactName(ct.id), ct.id));
}
function setView(v) {
if (viewCid === v) return;
viewCid = v;
try { healBelonging(); } catch (e) {} // FIX #514：切分组前先纠正错放归属（防别的桌面的梦角挂在本分组下）
if (viewCid !== ALL) seedIfEmpty(viewCid);
window.renderCjian(false);
const main = document.getElementById('cj-main');
if (main) main.scrollTop = 0;
}
function cardEl(c, cid, s) {
const t = timeInfo(worldNowFor(c));
const card = el('div', 'cj-card');
card.setAttribute('data-id', c.id);
const head = el('div', 'cj-card-head');
head.appendChild(el('span', 'cj-card-name', c.name));
head.appendChild(el('span', 'cj-card-hint', '查看TA的一天 ›'));
card.appendChild(head);
const timeRow = el('div', 'cj-card-time');
timeRow.appendChild(el('span', 'cj-card-half', t.half));
timeRow.appendChild(el('span', 'cj-card-range', t.range));
card.appendChild(timeRow);
const tags = el('div', 'cj-card-tags');
const pTag = el('span', 'cj-tag cj-tag-p', PRESENCE[s.p].label);
pTag.title = PRESENCE[s.p].desc;
const aTag = el('span', 'cj-tag cj-tag-a', ACTIVITY[s.a].label);
aTag.title = ACTIVITY[s.a].desc;
tags.appendChild(pTag);
tags.appendChild(aTag);
card.appendChild(tags);
if (s.a === 'sleep') card.appendChild(el('div', 'cj-card-note', 'TA那边似乎已经睡了。'));
if (s.a === 'rest') card.appendChild(el('div', 'cj-card-note', 'TA正在休息。'));
if (Array.isArray(c.slots) && c.slots.length) card.appendChild(el('div', 'cj-card-note', '常在 ' + slotLabel(c.slots) + ' 出现'));
const goBtn = el('button', 'cj-go', '去找TA');
goBtn.type = 'button';
goBtn.addEventListener('click', (e) => {
e.stopPropagation();
try { if (cid !== curCid() && window.setActiveContact) window.setActiveContact(cid); } catch (err) {}
if (window.enterChat) window.enterChat();
else toast('聊天页未就绪');
});
card.appendChild(goBtn);
card.addEventListener('click', () => window.cjianOpenDetail(c.id, cid));
return card;
}
function renderList() {
const listEl = document.getElementById('cj-list');
if (!listEl) return;
listEl.innerHTML = '';
const empty = document.getElementById('cj-empty');
if (window.mochiDataPending && window.mochiDataPending()) {
if (empty) empty.hidden = true;
listEl.innerHTML = window.mochiLoadingHtml('梦角名单');
return;
}
const now = Date.now();
if (viewCid === ALL) {
if (empty) empty.hidden = true;
let any = false;
contacts().forEach(ct => {
const roster = loadRoster(ct.id);
const head = el('div', 'cj-group-head');
head.appendChild(el('span', null, contactName(ct.id)));
head.appendChild(el('span', 'cj-group-count', roster.length + '位'));
listEl.appendChild(head);
if (!roster.length) {
listEl.appendChild(el('div', 'cj-group-empty', '这个桌面还没有梦角。'));
return;
}
any = true;
const st = loadState(ct.id);
roster.forEach(c => listEl.appendChild(cardEl(c, ct.id, ensureState(c, st, now))));
});
if (!any) listEl.appendChild(el('div', 'cj-all-tip', '各个桌面还没有梦角。'));
return;
}
const cid = viewCid || curCid();
const roster = loadRoster(cid);
if (empty) empty.hidden = roster.length > 0;
if (!roster.length) return;
const st = loadState(cid);
roster.forEach(c => listEl.appendChild(cardEl(c, cid, ensureState(c, st, now))));
}
let detailId = '', detailCid = '';
window.cjianOpenDetail = function (id, cid) {
const main = document.getElementById('cj-main');
const det = document.getElementById('cj-detail');
if (!main || !det) return;
detailId = id;
detailCid = cid || cidOfDreamer(id) || curCid();
renderDetail();
main.hidden = true;
det.hidden = false;
};
window.cjianCloseDetail = function () {
const main = document.getElementById('cj-main');
const det = document.getElementById('cj-detail');
if (!main || !det) return;
det.hidden = true;
main.hidden = false;
detailId = '';
detailCid = '';
};
function renderDetail() {
const body = document.getElementById('cj-detail-body');
if (!body) return;
body.innerHTML = '';
const c = loadRoster(detailCid).find(x => x.id === detailId);
if (!c) { window.cjianCloseDetail(); return; }
const now = Date.now();
const st = loadState(detailCid);
const s = ensureState(c, st, now);
const t = timeInfo(worldNowFor(c));
body.appendChild(el('div', 'cj-d-name', c.name));
body.appendChild(el('div', 'cj-d-offset', worldTagLabel(c)));
body.appendChild(el('div', 'cj-d-src', '来自「' + contactName(detailCid) + '」的此间'));
const timeBig = el('div', 'cj-d-time');
timeBig.appendChild(el('span', 'cj-d-half', t.half));
body.appendChild(timeBig);
body.appendChild(el('div', 'cj-d-range', t.range + ' · 世界时间 ' + t.hhmm));
if (c.offsetMin) body.appendChild(el('div', 'cj-d-real', '现实此刻 ' + timeInfo(Date.now()).hhmm));
const tags = el('div', 'cj-card-tags');
const pTag = el('span', 'cj-tag cj-tag-p', PRESENCE[s.p].label);
pTag.title = PRESENCE[s.p].desc;
const aTag = el('span', 'cj-tag cj-tag-a', ACTIVITY[s.a].label);
aTag.title = ACTIVITY[s.a].desc;
tags.appendChild(pTag);
tags.appendChild(aTag);
body.appendChild(tags);
if (s.a === 'sleep') body.appendChild(el('div', 'cj-d-note', 'TA那边似乎已经睡了。'));
if (s.a === 'rest') body.appendChild(el('div', 'cj-d-note', 'TA正在休息。'));
if (Array.isArray(c.slots) && c.slots.length) body.appendChild(el('div', 'cj-d-note', '常在 ' + slotLabel(c.slots) + ' 出现 · 世界时间只在这些时辰里随机'));
body.appendChild(el('div', 'cj-d-today-title', 'TA的今日'));
const traj = el('div', 'cj-d-today');
for (let k = 0; k < 12; k++) {
const idx = (t.idx + k) % 12;
const row = el('div', 'cj-d-row');
row.appendChild(el('span', 'cj-d-row-name', SHICHEN[idx] + '时'));
let pr, ac;
if (k === 0) { pr = s.p; ac = s.a; }
else {
const rowStartH = shichenStartHour(idx);
const wh = (Array.isArray(c.slots) && c.slots.length)
? rowStartH
: (Math.floor((rowStartH * 60 + ((c.offsetMin || 0))) / 60) % 24 + 24) % 24;
pr = rollPresence(wh, false);
ac = rollActivity(wh);
}
row.appendChild(el('span', 'cj-d-row-p', trajectoryPhrase(pr, ac)));
traj.appendChild(row);
}
body.appendChild(traj);
body.appendChild(el('div', 'cj-d-foot', '这不是TA的日程表，只是TA可能的样子。'));
let entries = scopeEntries();
if (!entries.some(en => en.c.id === detailId)) entries = flatEntries();
const pos = entries.findIndex(en => en.c.id === detailId);
if (pos >= 0 && entries.length > 1) {
function jump(en) { detailId = en.c.id; detailCid = en.cid; renderDetail(); }
const nav = el('div', 'cj-d-nav');
const prevB = el('button', 'cj-d-nav-btn', '‹ 上一位');
prevB.type = 'button';
prevB.addEventListener('click', e => {
e.stopPropagation();
jump(entries[(pos - 1 + entries.length) % entries.length]);
});
nav.appendChild(prevB);
nav.appendChild(el('span', 'cj-d-nav-pos', (pos + 1) + '/' + entries.length));
const nextB = el('button', 'cj-d-nav-btn', '下一位 ›');
nextB.type = 'button';
nextB.addEventListener('click', e => {
e.stopPropagation();
jump(entries[(pos + 1) % entries.length]);
});
nav.appendChild(nextB);
body.appendChild(nav);
}
const goBtn = el('button', 'cj-go', '去找TA');
goBtn.type = 'button';
goBtn.addEventListener('click', (e) => {
e.stopPropagation();
try { if (detailCid !== curCid() && window.setActiveContact) window.setActiveContact(detailCid); } catch (err) {}
if (window.enterChat) window.enterChat();
else toast('聊天页未就绪');
});
body.appendChild(goBtn);
}
window.renderCjian = function (forceForecast) {
try { if (viewCid !== ALL && !contacts().some(ct => ct.id === viewCid)) viewCid = curCid(); } catch (e) {} // 视图兜底
if (forceForecast) todayCacheMap = {}; // 每次打开此间：TA们重新选择今天的可能样子
try { if (!todayCacheMap[scopeKey()]) rollTodayForecast(); } catch (e) {}
try { refreshStates(); } catch (e) {}
try { renderHero(); } catch (e) {}
try { renderGroupBar(); } catch (e) {}
try { renderTaTime(); } catch (e) {}
try { renderList(); } catch (e) {}
try { renderToday(true); } catch (e) {}
try { if (detailId) renderDetail(); } catch (e) {}
};
window.openCjian = function () {
const page = document.getElementById('page-cjian');
if (!page) return;
document.querySelectorAll('.page').forEach(p => p.hidden = true);
page.hidden = false;
try { if (window.cjianNoteOpen) window.cjianNoteOpen(); } catch (e) {}
viewCid = curCid(); // 每次打开回到当前桌面
try { healBelonging(); seedIfEmpty(curCid()); } catch (e) {}
window.renderCjian(true);
};
window.closeCjian = function () {
const page = document.getElementById('page-cjian');
if (page) page.hidden = true;
};
const OFFSET_PILLS = [
{ label: '与现实同步', value: '0' },
{ label: '比现实快1小时', value: '60' },
{ label: '比现实慢1小时', value: '-60' },
{ label: '比现实快3小时', value: '180' },
{ label: '比现实慢3小时', value: '-180' },
{ label: '独立时间流', value: 'rand' }
];
const ACTION_PILLS = [
{ label: '添加梦角', value: 'add' },
{ label: '时辰区间', value: 'slots' },
{ label: '改名', value: 'rename' },
{ label: '删除梦角', value: 'del' }
];
const ACTION_PILLS_ARC = [
{ label: '添加梦角', value: 'add' },
{ label: '改名', value: 'rename' },
{ label: '删除梦角', value: 'del' }
];
function randomOffset() {
let off = rand(10, 540);
if (off % 60 === 0) off += 17;
return (Math.random() < 0.5 ? -1 : 1) * off;
}
window.cjianManage = function (opts) {
if (!window.openModal) return;
const arcMode = !!(opts && opts.arc);
const ACTIONS = arcMode ? ACTION_PILLS_ARC : ACTION_PILLS;
let mCid = (viewCid === ALL) ? '' : (viewCid || curCid());
let phase = mCid ? 'action' : 'pickGroup', pendingName = '', pendingOffset = 0, renameTarget = null;
const ctl = window.openModal('梦角管理', '', function (v) {
if (!v) return;
if (phase === 'pickGroup') {
mCid = v;
phase = 'action';
ctl.stay();
ctl.title('梦角管理 · 「' + contactName(mCid) + '」');
ctl.input(false);
ctl.pills(ACTIONS);
return;
}
if (phase === 'action') {
if (v === 'add') {
phase = 'name';
ctl.stay();
ctl.title('添加梦角 · 「' + contactName(mCid) + '」');
ctl.hint(''); // #611：清掉档案页入口的提醒（该阶段要输名字，粘着提醒会挤版面）
ctl.pills(null);
ctl.input(true);
ctl.maxLen(10);
ctl.ph('梦角的名字，如：景元');
ctl.okText('下一步');
} else {
const list = loadRoster(mCid);
if (!list.length) { toast('这个桌面还没有梦角，先添加一个吧'); return; }
if (v === 'slots') {
phase = 'pickSlot';
ctl.stay();
ctl.title('给谁设时辰区间');
ctl.hint('TA 的世界时间会只在这些时辰里随机');
ctl.input(false);
ctl.pills(list.map(c => ({ label: c.name + ((Array.isArray(c.slots) && c.slots.length) ? ' · ' + slotLabel(c.slots) : ''), value: c.id })));
ctl.okText('设置');
} else {
phase = v === 'rename' ? 'pickRename' : 'pickDel';
ctl.stay();
ctl.title(v === 'rename' ? '改谁的称呼' : '删除梦角');
ctl.input(false);
ctl.pills(list.map(c => ({ label: c.name, value: c.id })));
ctl.okText(v === 'rename' ? '改名' : '删除');
}
}
return;
}
if (phase === 'name') {
const name = String(v == null ? '' : v).trim();
if (!name) return;
pendingName = name;
phase = 'offset';
ctl.stay();
ctl.title('设定「' + name + '」的世界时间');
ctl.hint(arcMode ? '选一个时间偏移（想限定 TA 常在的时辰，去「此间」设）' : '先选时间偏移，下一步还能限定 TA 常在的时辰区间');
ctl.input(false);
ctl.pills(OFFSET_PILLS);
ctl.okText(arcMode ? '完成' : '下一步');
return;
}
if (phase === 'offset') {
const off = v === 'rand' ? randomOffset() : parseInt(v, 10);
if (v !== 'rand' && isNaN(off)) return;
pendingOffset = off;
phase = '';
if (arcMode) {
const l = loadRoster(mCid);
l.push({ id: makeId(), name: pendingName, offsetMin: pendingOffset, cid: mCid, manual: 1 });
saveRoster(l, mCid);
invalidateTaTime(mCid); // #903
toast('已添加梦角：「' + pendingName + '」');
pendingName = ''; pendingOffset = 0;
todayCacheMap = {}; // 名单变了，各视图的今日预测全部作废
window.renderCjian(true);
return;
}
setTimeout(function () {
function createPlain() {
const list = loadRoster(mCid);
list.push({ id: makeId(), name: pendingName, offsetMin: pendingOffset, cid: mCid, manual: 1 });
saveRoster(list, mCid);
invalidateTaTime(mCid); // #903
toast('已加入此间：「' + pendingName + '」');
pendingName = ''; pendingOffset = 0;
todayCacheMap = {}; // 名单变了，各视图的今日预测全部作废
window.renderCjian(true);
}
showSlotPicker(
[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
function (idxs) {
const list = loadRoster(mCid);
list.push({ id: makeId(), name: pendingName, offsetMin: pendingOffset, slots: idxs.map(i => SHICHEN_START[i]), cid: mCid, manual: 1 });
saveRoster(list, mCid);
invalidateTaTime(mCid); // #903
toast('已加入此间：「' + pendingName + '」');
pendingName = ''; pendingOffset = 0;
todayCacheMap = {}; // 名单变了，各视图的今日预测全部作废
window.renderCjian(true);
},
function () { createPlain(); }, // 取消：时辰不限定，照常建档
createPlain
);
}, 0);
return;
}
if (phase === 'pickSlot') {
const list = loadRoster(mCid);
const c = list.find(x => x.id === v);
if (!c) return;
setTimeout(function () {
showSlotPicker(
(Array.isArray(c.slots) && c.slots.length) ? c.slots.map(h => shichenAt(h)) : [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
function (idxs) {
const l2 = loadRoster(mCid);
const cc = l2.find(x => x.id === c.id);
if (!cc) return;
cc.slots = idxs.map(i => SHICHEN_START[i]);
saveRoster(l2, mCid);
clearOttTag(c.id); invalidateTaTime(mCid); // #903：改时段后立即按新时辰区间重抽，不驻留旧时刻
toast('已设时辰区间：' + slotLabel(cc.slots));
todayCacheMap = {};
window.renderCjian(true);
},
function () {}, // 取消：不改
function () {
const l2 = loadRoster(mCid);
const cc = l2.find(x => x.id === c.id);
if (!cc) return;
delete cc.slots;
saveRoster(l2, mCid);
clearOttTag(c.id); invalidateTaTime(mCid); // #903：改回时间偏移流动同样重抽
toast('已改回：按时间偏移流动');
todayCacheMap = {};
window.renderCjian(true);
}
);
}, 0);
return;
}
if (phase === 'pickRename') {
const list = loadRoster(mCid);
const c = list.find(x => x.id === v);
if (!c) return;
renameTarget = c;
phase = 'renameInput';
ctl.stay();
ctl.title('把「' + c.name + '」改成');
ctl.pills(null);
ctl.input(true);
ctl.maxLen(10);
ctl.ph('新名字');
ctl.okText('改名');
return;
}
if (phase === 'renameInput') {
const n = String(v == null ? '' : v).trim();
if (!n) return;
const list = loadRoster(mCid);
const c = list.find(x => x.id === (renameTarget ? renameTarget.id : ''));
if (c) {
c.name = n;
c.manual = 1; // 用户手动改名：打标记，归属自愈不再自动搬它（#514）
saveRoster(list, mCid);
toast('已改名为「' + n + '」');
}
phase = ''; renameTarget = null;
todayCacheMap = {}; // 名字出现在今日预测里，一并作废
window.renderCjian(true);
return;
}
if (phase === 'pickDel') {
const list = loadRoster(mCid);
const idx = list.findIndex(x => x.id === v);
if (idx < 0) return;
const name = list[idx].name;
list.splice(idx, 1);
saveRoster(list, mCid);
const st = loadState(mCid);
delete st[v];
saveState(st, mCid);
clearOttTag(v);
invalidateTaTime(mCid); // #903：名单头变了，「对方当前时间」重抽
if (!list.length) { const rs = storeOf(mCid); if (rs) rs.remove(SEED_KEY); }
try {
const r0 = rootStore();
if (r0) {
r0.remove('narc-' + v);
if ((r0.get('narc-cur') || '') === v) r0.remove('narc-cur');
}
} catch (err) {}
toast('「' + name + '」已从此间离开');
phase = '';
if (detailId === v) window.cjianCloseDetail();
todayCacheMap = {}; // 名单变了，各视图的今日预测全部作废
window.renderCjian(true);
return;
}
}, mCid ? { noInput: true, pills: ACTIONS } : { noInput: true, pills: contacts().map(ct => ({ label: contactName(ct.id), value: ct.id })) });
if (arcMode && ctl) ctl.hint('梦角会跟着桌面联系人自动创建，一般不用手动添加');
};
function pageVisible() {
const page = document.getElementById('page-cjian');
return !!(page && !page.hidden);
}
function boot() {
migrateSplit();
rehomeMisfiled();
fixBelonging();
let reMigrated = false;
document.addEventListener('mochi-restore-done', function () {
try { migrateSplit(); } catch (e) {}
try { rehomeMisfiled(); } catch (e) {}
try { fixBelonging(); } catch (e) {}
if (!reMigrated) {
reMigrated = true;
try { seedIfEmpty(curCid()); if (viewCid !== ALL && viewCid !== curCid()) seedIfEmpty(viewCid); } catch (e) {}
try { window.renderCjian(false); } catch (e) {}
}
});
document.addEventListener('contact-renamed', function (e) {
try {
const d = e.detail || {};
const newName = String(d.name || '').trim(), oldName = String(d.oldName || '').trim();
if (!d.id || !newName || !oldName || newName === oldName) return;
const list = loadRoster(d.id);
let dirty = false;
list.forEach(c => { if (String(c.name || '').trim() === oldName) { c.name = newName; dirty = true; } });
if (!dirty) return;
saveRoster(list, d.id);
todayCacheMap = {}; // 名字出现在今日预测里，一并作废
const pg = document.getElementById('page-cjian');
if (pg && !pg.hidden && typeof window.renderCjian === 'function') window.renderCjian(false);
} catch (err) {}
});
setInterval(function () {
tickApproach();
if (pageVisible()) window.renderCjian(false);
}, 30000);
document.addEventListener('visibilitychange', function () {
if (!document.hidden && pageVisible()) window.renderCjian(false);
});
const scroller = document.getElementById('cj-main');
if (scroller) {
let stickTick = false;
scroller.addEventListener('scroll', function () {
if (stickTick) return;
stickTick = true;
requestAnimationFrame(function () {
stickTick = false;
const barEl = document.getElementById('cj-groups');
if (barEl) barEl.classList.toggle('stuck', scroller.scrollTop > 4);
});
}, { passive: true });
}
const backBtn = document.getElementById('cj-back');
if (backBtn) {
backBtn.addEventListener('click', function (e) {
e.stopPropagation();
if (!document.getElementById('cj-detail').hidden) {
window.cjianCloseDetail();
return;
}
if (window.__cjianFrom === 'chat') {
const chatPage = document.getElementById('page-chat');
if (chatPage) {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
chatPage.hidden = false;
}
} else {
document.querySelectorAll('.page').forEach(p => p.hidden = true);
const phonePage = document.getElementById('page-phone');
if (phonePage) phonePage.hidden = false;
}
window.__cjianFrom = '';
});
}
const detailBack = document.getElementById('cj-detail-back');
if (detailBack) detailBack.addEventListener('click', function (e) {
e.stopPropagation();
window.cjianCloseDetail();
});
const manageBtn = document.getElementById('cj-manage-btn');
if (manageBtn) manageBtn.addEventListener('click', function (e) {
e.stopPropagation();
window.cjianManage();
});
const cjianApp = document.querySelector('.app[data-app="cjian"]');
if (cjianApp) {
cjianApp.addEventListener('click', function (e) {
try {
const editing = Array.from(document.querySelectorAll('.app-grid'))
.some(g => g.classList.contains('editing'));
if (editing) return; // 装修模式：不拦截，让 .app-grid 监听器弹「更换图标」菜单
} catch (err) {}
e.stopPropagation();
window.__cjianFrom = '';
window.openCjian();
});
}
const perceiveBtn = document.getElementById('cj-perceive');
if (perceiveBtn) perceiveBtn.addEventListener('click', function (e) {
e.stopPropagation();
if (perceiveBtn.disabled) return;
perceiveBtn.disabled = true;
perceiveBtn.classList.add('busy');
const r = window.cjianPerceive();
if (r && r.lines) window.renderCjian(false);
setTimeout(function () { perceiveBtn.disabled = false; perceiveBtn.classList.remove('busy'); }, 4000);
});
const addBtn = document.getElementById('cj-empty-add');
if (addBtn) addBtn.addEventListener('click', function (e) {
e.stopPropagation();
window.cjianManage();
});
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("cjian.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("cjian.js"); try { console.error("[JS] cjian.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[cjian.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/feature-hub.js ===== */
(function () { try {
(function () {
const HUB = [
{ g: '桌面应用', items: [
{ n: '聊天（桌面图标）', d: '桌面第 1 页 · 和 TA 的主聊天：字卡回复、图文、引用、撤回补发', k: '桌面 图标 第1页 第一页 聊天 消息 字卡 找不到 在哪 没了', go: ['.app[data-app="chat"]'] },
{ n: '群聊（桌面图标）', d: '桌面第 1 页 · 所有桌面成员聚在一个窗口聊天（需先在设置开启群聊模式，未开启时图标是收起的）', k: '桌面 图标 第1页 第一页 群聊 多人 找不到 在哪 没了', go: ['.app[data-app="group-chat"]'] },
{ n: '主页（桌面图标）', d: '桌面第 1 页 · 多 tab 统计：换头像/通话/摸鱼/TA 的关心/心意币，另有三栏查岗与贴贴记录——联系人对我查岗、联系人跨桌面查岗（含错过未回应的）、邀请贴贴', k: '桌面 图标 第1页 第一页 主页 统计 情侣空间 查岗 贴贴 记录 找不到 在哪', go: ['.app[data-app="home"]'] },
{ n: '信箱（桌面图标）', d: '桌面第 1 页 · 和 TA 写信/回信，支持图文信件', k: '桌面 图标 第1页 第一页 信箱 写信 信件 邮件 找不到 在哪', go: ['.app[data-app="mail"]'] },
{ n: '朋友圈（桌面图标）', d: '桌面第 1 页 · 发动态/点赞评论/TA 也会发', k: '桌面 图标 第1页 第一页 朋友圈 动态 点评 找不到 在哪', go: ['.app[data-app="feed"]'] },
{ n: '日历（桌面图标）', d: '桌面第 1 页 · TA 的每日留言、情话、我的备忘与心情', k: '桌面 图标 第1页 第一页 日历 留言 签到 找不到 在哪', go: ['.app[data-app="calendar"]'] },
{ n: '纪念（桌面图标）', d: '桌面第 1 页 · 纪念日/倒数日与相伴天数', k: '桌面 图标 第1页 第一页 纪念 倒计时 周年 找不到 在哪', go: ['.app[data-app="memory"]'] },
{ n: '占卜（桌面图标）', d: '桌面第 1 页 · 塔罗 78 张 / 雷诺曼 40 张，三种牌阵（开启群聊模式期间桌面占卜图标会收起，用下面那条「占卜（设置 → 工具 入口）」照样进）', k: '桌面 图标 第1页 第一页 占卜 塔罗 雷诺曼 找不到 在哪 没了 收起', go: ['.app[data-app="divination"]'] },
{ n: '收藏（桌面图标）', d: '桌面第 1 页 · 我的收藏 / TA 的收藏 分页浏览与批量管理', k: '桌面 图标 第1页 第一页 收藏 星标 找不到 在哪', go: ['.app[data-app="note"]'] },
{ n: '音乐（桌面图标）', d: '桌面第 2 页 · 本地/链接上传、歌单、一起听歌、播放队列', k: '桌面 图标 第2页 第二页 音乐 歌曲 播放 歌单 找不到 在哪', go: ['.app[data-app="music"]'] },
{ n: '聊天统计（桌面图标）', d: '桌面第 2 页 · 相处记录/聊天记录/情绪表达多维统计', k: '桌面 图标 第2页 第二页 聊天统计 统计 数据 找不到 在哪', go: ['.app[data-app="stats"]'] },
{ n: '提问记录（桌面图标）', d: '桌面第 2 页 · TA 的询问/小问题/好奇/吐槽/我的邀请历史', k: '桌面 图标 第2页 第二页 提问记录 历史 记录 找不到 在哪', go: ['.app[data-app="interact"]'] },
{ n: '寻踪（桌面图标）', d: '桌面第 2 页 · TA 在哪里/在做什么/想对你说 + 位置感知（就是「查岗打卡」那个应用）', k: '桌面 图标 第2页 第二页 寻踪 查岗 打卡 定位 在哪 找不到', go: ['.app[data-app="checkin"]'] },
{ n: '花园（桌面图标）', d: '桌面第 2 页 · 种花杂交/花束工坊/成就年报，TA 代管', k: '桌面 图标 第2页 第二页 花园 种花 花 找不到 在哪', go: ['.app[data-app="garden"]'] },
{ n: '此间（桌面图标）', d: '桌面第 2 页 · 每位梦角的世界时间与在场/空闲状态，「去找TA」直达聊天', k: '桌面 图标 第2页 第二页 此间 梦角 时辰 在场 找不到 在哪', go: ['.app[data-app="cjian"]'] },
{ n: '同频（桌面图标）', d: '桌面第 2 页 · TA 此刻状态字卡 + 敲三下暗号', k: '桌面 图标 第2页 第二页 同频 暗号 此刻 状态 找不到 在哪', go: ['.app[data-app="tongpin"]'] },
{ n: '伸手（桌面图标）', d: '桌面第 2 页 · 摸摸身边，三种触感 + 悄悄话', k: '桌面 图标 第2页 第二页 伸手 摸摸 触感 找不到 在哪', go: ['.app[data-app="shenshou"]'] },
{ n: '经期记录（桌面图标）', d: '桌面第 3 页 · 经期/排卵期预测、症状体温情绪记录、TA 的关心', k: '桌面 图标 第3页 第三页 经期 生理期 排卵 月经 找不到 在哪', go: ['.app[data-app="period"]'] },
{ n: '记账（桌面图标）', d: '桌面第 3 页 · 收支分类/预算/图表/流水搜索', k: '桌面 图标 第3页 第三页 记账 收支 预算 账本 找不到 在哪', go: ['.app[data-app="accounting"]'] },
{ n: '梦角档案（桌面图标）', d: '桌面第 3 页 · 认识 TA：九个分区 + 发现卡片 + 共同记录', k: '桌面 图标 第3页 第三页 梦角档案 档案 认识 找不到 在哪', go: ['.app[data-app="memo-arc"]'] },
{ n: '我的档案（桌面图标）', d: '桌面第 3 页 · 写给 TA 的自我说明与 IF 世界设定', k: '桌面 图标 第3页 第三页 我的档案 自我 if 世界 找不到 在哪', go: ['.app[data-app="my-arc"]'] },
{ n: '房间（桌面图标）', d: '桌面第 3 页 · 双人小屋：家具互动、舒适度升级、按 TA 分屋', k: '桌面 图标 第3页 第三页 房间 小屋 家具 找不到 在哪', go: ['.app[data-app="room"]'] },
{ n: '喝水（桌面图标）', d: '桌面第 3 页 · 今日杯数进度环，TA 定时催喝水', k: '桌面 图标 第3页 第三页 喝水 杯数 找不到 在哪', go: ['.app[data-app="water"]'] },
{ n: '吃什么（桌面图标）', d: '桌面第 3 页 · 随机抽菜/转盘，问 TA 征求意见', k: '桌面 图标 第3页 第三页 吃什么 吃饭 菜 转盘 找不到 在哪', go: ['.app[data-app="eat"]'] },
{ n: '存钱罐（桌面图标）', d: '桌面第 3 页 · 存取+小心愿目标，TA 当监督人', k: '桌面 图标 第3页 第三页 存钱罐 攒钱 心愿 找不到 在哪', go: ['.app[data-app="piggy"]'] },
{ n: '番茄钟（桌面图标）', d: '桌面第 3 页 · 专注/小憩/长休计时，陪伴模式', k: '桌面 图标 第3页 第三页 番茄钟 专注 计时 找不到 在哪', go: ['.app[data-app="pomo"]'] },
{ n: '心意市集（桌面图标）', d: '桌面第 3 页 · 按分类挑商品送礼给 TA；许愿、心愿单、拍卖都在里面', k: '桌面 图标 第3页 第三页 心意市集 市集 商店 礼物 心意币 找不到 在哪', go: ['.app[data-app="market"]'] },
{ n: '心意柜（桌面图标）', d: '桌面第 3 页 · 收到/送出的礼物册与统计', k: '桌面 图标 第3页 第三页 心意柜 礼物柜 礼物 找不到 在哪', go: ['.app[data-app="giftbox"]'] },
{ n: '备忘录（桌面图标）', d: '桌面第 3 页 · 待办置顶/截止日期，TA 会追问和催办', k: '桌面 图标 第3页 第三页 备忘录 待办 todo 找不到 在哪', go: ['.app[data-app="memo"]'] },
{ n: '桌面图标不见了 / 怎么找回', d: '图标被装修挪走或收进隐藏池时：设置 → 外观与主题 → 桌面装修模式，在「组件」库里把图标拖回任意一页；上表每条都写了图标原本在第几页', k: '桌面 图标 不见 没了 消失 找回 隐藏池 装修 组件 拖回 恢复', where: '设置 → 外观与主题 → 桌面装修模式（组件库拖回）' }
] },
{ g: '聊天传讯', items: [
{ n: '聊天', d: '和 TA 的主聊天：字卡回复、图文、引用、撤回补发', k: '聊天 消息 字卡', go: ['.app[data-app="chat"]'] },
{ n: '群聊', d: '所有桌面成员聚在一个窗口聊天（需先在设置开启群聊模式）', k: '群聊 多人', go: ['.app[data-app="group-chat"]'] },
{ n: '群聊设置', d: '群聊形象/气泡样式/表情图片语音等触发概率/群聊美化', k: '群聊 设置 概率 美化 气泡 形象', go: ['.app[data-app="group-chat"]', '#gc-more-btn', '#gc-more-settings'] },
{ n: '群成员管理', d: '成员列表/改成员名；点成员头像可拍一拍 TA', k: '群聊 成员 管理 改名 拍一拍', go: ['.app[data-app="group-chat"]', '#gc-more-btn', '#gc-more-members'] },
{ n: '群分组管理', d: '多个群聊的新建/切换/删除与分组', k: '群聊 分组 新建 切换 删除 多群', go: ['.app[data-app="group-chat"]', '#gc-more-btn', '#gc-more-groups'] },
{ n: '群聊批量发送', d: '群里一次编排多条消息（表情/图片/文字）按顺序发送', k: '群聊 批量 连发', go: ['.app[data-app="group-chat"]', '#gc-batch-btn'] },
{ n: '群聊 @ 成员', d: '在群里 @ 某位成员发消息', k: '群聊 at 艾特 提及 @', go: ['.app[data-app="group-chat"]', '#gc-more-btn', '#gc-more-at'] },
{ n: '聊天设置', d: '聊天壁纸、气泡样式颜色、字体大小行距', k: '壁纸 气泡 字体 美化', go: ['.app[data-app="chat"]', '#chat-settings-btn'] },
{ n: '回复设置', d: 'TA 的回复速度/条数/各类行为概率，全部可调', k: '概率 参数 速度 条数 主动', go: ['#row-general'] },
{ n: 'TA 消息限流（总量限流）', d: '默认关闭。打开后任意一段「限流窗口」时间里，TA 最多发「窗口内最多条数」条消息，超出的直接不再发出、窗口过去自动恢复；回复、逐卡连发、撤回补发、心情分享、红包/心意币/听歌邀请、主动发送全部一起计数一起拦。三类例外：已读回执、你当刻操作引发的记录（决定结果／游戏战绩／存钱罐结算／红包领取退回）不占额度也不被拦，你刚说过话时还保底换来 1 条回应（不会只剩「已读」）。两处请知悉：限流只管你当前打开的这个联系人（其他桌面走跨桌面补投、不占额度），经期关心与音乐互动的系统台词照常计入额度。在 回复设置 → 聊天 →「总量限流」组，按联系人独立生效', k: '限流 总量 刷屏 消息太多 太多 烦 条数上限 安静 压制 防刷屏 窗口 分钟 回复设置 已读不回 保底 跨桌面', go: ['#row-general'] },
{ n: '为什么 TA 发的比「回复条数」还多', d: '「回复条数最少/最多」＝你每发 1 条消息 TA 跟着回你几条，不是 TA 一天最多发几条。不占它名额、会额外多发的有：词典拼字的多回复逐卡连发（默认不受条数限制）、撤回后补发、TA 的心情分享、红包/心意币/听歌邀请、TA 主动发送（连发几条由「主动发送→发送条数」单独控制）。想管住总量就打开同面板下方的「TA 消息限流」', k: '回复条数 为什么 多 刷屏 消息太多 撤回补发 逐卡连发 心情分享 红包 听歌 邀请 主动发送 名额 上限 限流', go: ['#row-general'] },
{ n: '连发的算一轮（nova 式回复机制）', d: '回复设置里的开关，**默认关闭＝mochi 原机制一字不变**（你每发一条消息，TA 各排一批回你几条，并受「总量限流」计数）。打开后：①你连着发出去的那几条并成一轮，一轮只排一次队——多久开口看「回复速度最短/最长」，你每多补一句把到点往后推 1.5 秒、最多替你多等 8 秒；②到点后「已读不回」「拍一拍」「回复条数」「引用」各掷一次，掷的是这一轮而不是你那一条，所以发 5 句不会得到 5 批回复，条与条之间仍隔 1.2~2.8 秒；③每个联系人各排各的轮，切去别的联系人发消息不会把这一轮的定时器撤掉；④已读不回那枚小字在起手 1~4 秒内出现（不会半天只等来一枚迟到的已读）；⑤开着这一路时「总量限流」整条不计数也不拦——不只被动回复，TA 主动发送、心情分享、红包/心意币/礼物这些收件一并放行（两条机制各管各的，不叠加）；⑥<b>群聊另有一枚同名的全局开关</b>（群聊回复 →「连发的算一轮（群聊）」）：打开后你在群里连着发的几句并成一轮，一轮只让成员们接一次话，切到别的群不影响这个群排着的轮，成员各自多久回仍按群聊的回复速度抽；它全局生效，<b>不跟随单聊那枚按联系人存的档位</b>（两枚各开各的门）。嫌刷屏又不想换机制，就继续用原机制＋限流；想从源头少发，就开这一路并把「回复条数最多」调小', k: '一轮 连发 nova 机制 回复机制 切换 抢话 刷屏 少回 批次 排队 到点 已读不回 拍一拍 引用 上限 限流 不叠加 联系人各自', go: ['#row-general'] },
{ n: '联系人 / 多桌面', d: '新建/改名/删除/切换联系人，数据互相独立', k: '联系人 桌面 切换', go: ['#row-contacts'] },
{ n: '搜索聊天记录', d: '按关键词/日期搜聊天记录并跳转', k: '搜索 查找 记录', go: ['.app[data-app="chat"]', '#more-search'] },
{ n: '批量发送', d: '一次编排多条消息（表情/图片/文字）按顺序发送', k: '批量 连发', go: ['.app[data-app="chat"]', '#chat-batch-btn'] },
{ n: '语音消息', d: '录音最长 60 秒，试听后发语音', k: '语音 录音 麦克风', go: ['.app[data-app="chat"]', '#chat-mic-btn'] },
{ n: '继续说', d: '让 TA 接着当前话题再说一段：聊天里是输入栏的「继续说」按钮（或点顶部昵称），群聊里同一枚按钮就在群聊页底部输入栏那一排（位置与显隐口径都跟单聊一致，输入框 @ 了谁就由谁接着说）', k: '继续说 接着 续聊 续写 群聊', where: '聊天输入栏上的「继续说」按钮；群聊页底部输入栏同一排（开关：回复设置 / 群聊设置→回复→让对方继续说）' },
{ n: '输入栏按钮位置', d: '自定义底部输入栏这一排按钮的左右顺序：录音、继续说、更多、表情、输入框、图片、批量发送都能移动，「发送」固定在最右端。只管位置，不改变各按钮的开关与显隐；单聊与群聊两排输入栏共用同一份顺序，改一处两页同时生效', k: '输入栏 按钮 位置 顺序 排列 排序 自定义 图标 底部 群聊', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-input-order'] },
{ n: '输入框提示文字', d: '聊天/群聊输入栏空着时那行灰色的「说点什么…」可以换颜色，也可以整个隐藏（隐藏后输入框位置大小不变，只是不再显示这几个字）。默认跟随主题；每联系人各存一份，聊天设置「边看边调」抽屉的颜色格里也有同一项', k: '输入框 提示 占位 说点什么 placeholder 灰字 颜色 隐藏 关闭 换色', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-ph-ink'] },
{ n: '表情包管理', d: '我的表情包分组/上传/批量删除（聊天表情面板；面板顶部有「⏱ 最近使用」分组，表情包/颜文字/emoji 三个分类各记各的最近点用）；图片/表情可一条消息发多张', k: '表情包 表情 管理 上传 分组 斗图 最近使用 常用 多图 多张 两个图片 一条消息 多个图片 颜文字 分类', go: ['.app[data-app="chat"]', '#chat-emoji-btn'] },
{ n: '批量提问问卷', d: '你批量出题，TA 限时作答交卷', k: '问卷 提问 批量 出题 考试 答题', go: ['.tab[data-page="page-chatcard"]', '#li-ta-ask', '#ta-ask-survey-open'] },
{ n: '拍一拍', d: '拍 TA 一下，TA 也会拍回来', k: '拍一拍 互动', go: ['.app[data-app="chat"]', '#more-poke'] },
{ n: '引用回复', d: '引用某条消息回复，可带表情包+文字', k: '引用 回复', where: '聊天里长按任意消息' },
{ n: '通话', d: '拨打/接听电话，可设自定义铃声与背景；跨桌面来电（默认关闭，设置里手动开启）接听会自动跳到对方桌面（通话与记录归属对方桌面，刻意设计）', k: '电话 通话 打电话 跨桌面来电 来电记录', go: ['.app[data-app="chat"]', '#more-call'] },
{ n: '邀请 TA', d: '发邀请字卡（预设+自定义，可重复发送）', k: '邀请 约会', go: ['.app[data-app="chat"]', '#more-invite'] },
{ n: '邀请记录（我发出的邀请）', d: '聊天 → 更多功能 → 邀请TA 半框顶部「📜 邀请记录」：今天直接列出，更早的按日期折叠、点日期展开，一次露 5 天、点「加载更多」翻页', k: '邀请 记录 历史 邀请历史 邀请记录 查 哪里 找不到 折叠 分页 问问ta', go: ['.app[data-app="chat"]', '#more-invite'] },
{ n: '问问 TA / TA 的提问', d: '让 TA 现在问你一次（提问/选择题/好奇/吐槽），或向 TA 发问', k: '提问 问问 问题 选择题 好奇 吐槽 现在', go: ['.app[data-app="chat"]', '#more-ask'] },
{ n: '现在让 TA 问一次', d: '不开面板，直接让 TA 立刻发来一个开放式提问', k: '现在 问 提问 询问 立刻', go: ['.app[data-app="chat"]', '#more-ask-now'] },
{ n: '现在让 TA 出选择题', d: '直接让 TA 立刻发来一道小问题（选择题）', k: '现在 选择题 小问题 出题 立刻', go: ['.app[data-app="chat"]', '#more-choose-now'] },
{ n: '现在让 TA 好奇一次', d: '直接让 TA 立刻发来一条好奇提问', k: '现在 好奇 提问 立刻', go: ['.app[data-app="chat"]', '#more-curious-now'] },
{ n: '现在让 TA 邀请一次', d: '直接让 TA 立刻发来猜拳/Pong/贪吃蛇/贴贴邀请（四类里随机一种；只想贴贴见下面那条）', k: '现在 邀请 猜拳 对战 贴贴 立刻', go: ['.app[data-app="chat"]', '#more-invite-now'] },
{ n: '现在让 TA 发一次贴贴邀请', d: '直接让 TA 立刻发来一次贴贴邀请（贴贴/抱抱/牵手/靠着，一定是贴贴、不会随机成别的邀请）；弹窗不会自己关，切后台再回来还在（10 分钟内），历史看主页「邀请贴贴」', k: '现在 贴贴 抱抱 牵手 邀请 立刻 弹窗 记录', go: ['.app[data-app="chat"]', '#more-cuddle-now'] },
{ n: '现在让 TA 来查一次岗', d: '直接让 TA 立刻发来一张查岗问题卡（平常只按概率出现，这里点一次就来一次）', k: '现在 查岗 主动查岗 立刻', go: ['.app[data-app="chat"]', '#more-ck-now'] },
{ n: '现在让其他桌面来查一次岗', d: '立刻让另一个桌面的联系人来查你的岗（弹出「XX 来查岗了」，点「现在回TA」切到 TA 的桌面）；浏览器在后台时它像来电一样等你 3 分钟，回来弹同一个窗；错过没点【确认】的不进聊天、只在主页「联系人跨桌面查岗」留一行', k: '现在 跨桌面 查岗 其他桌面 立刻 错过 记录', go: ['.app[data-app="chat"]', '#more-xck-now'] },
{ n: '现在让 TA 吐槽一次', d: '直接让 TA 立刻发来一条吐槽/调侃', k: '现在 吐槽 调侃 立刻', go: ['.app[data-app="chat"]', '#more-roast-now'] },
{ n: '收藏', d: '我的收藏 / TA 的收藏 分页浏览与批量管理', k: '收藏 星标', go: ['.app[data-app="note"]'] },
{ n: '收藏设置', d: 'TA 自动收藏消息/字卡/信件/动态的概率与统计', k: '收藏 设置 概率 自动收藏', go: ['.app[data-app="note"]', '#fav-settings-btn'] },
{ n: '词典拼字', d: '语录字卡按概率拼成单气泡/逐条连发，两形态可开关', k: '拼字 词典 语录 连发', go: ['#row-general'] },
{ n: '梦角自由造句', d: 'TA 按概率截词重造句，语料来源与权重可调', k: '造句 自由造句 梦角 截词', go: ['#row-general'] }
] },
{ g: '聊天美化与设置', items: [
{ n: '聊天设置（总入口）', d: '聊天壁纸、气泡样式颜色、字体大小行距的设置子页', k: '聊天设置 美化 壁纸 气泡', go: ['.app[data-app="chat"]', '#chat-settings-btn'] },
{ n: '上传聊天壁纸', d: '给聊天页设置自定义背景图（自动压缩防卡顿）', k: '聊天 壁纸 背景 上传 图片', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-bg-upload'] },
{ n: '移除聊天壁纸', d: '清掉聊天页背景图恢复默认', k: '聊天 壁纸 移除 删除 背景', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-bg-remove'] },
{ n: '聊天气泡字体大小', d: '气泡内文字字号，默认 14px 可自定义', k: '字体 字号 大小 文字 气泡', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-font-size'] },
{ n: '聊天气泡框大小', d: '气泡内边距（胖瘦），预设或自定义', k: '气泡 大小 框 内边距 胖瘦', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-bubble-size'] },
{ n: '聊天气泡边缘圆角', d: '气泡四角圆角直径，方形到全圆可调', k: '气泡 圆角 边缘 方形', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-bubble-radius'] },
{ n: '聊天头像形状', d: '聊天头像圆形/方形切换', k: '头像 形状 圆形 方形', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-av-shape'] },
{ n: '时间轴样式', d: '消息时间轴显示位置样式（头像下方等多种）', k: '时间轴 时间 样式 位置', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-time-style'] },
{ n: '我的气泡颜色', d: '自己发的消息气泡背景色', k: '气泡 颜色 我的 背景', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-out-bg'] },
{ n: '我的消息文字颜色', d: '自己发的消息文字颜色', k: '文字 颜色 我的 消息', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-out-ink'] },
{ n: '联系人气泡颜色', d: 'TA 发的消息气泡背景色', k: '气泡 颜色 联系人 TA 背景', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-in-bg'] },
{ n: '联系人消息文字颜色', d: 'TA 发的消息文字颜色', k: '文字 颜色 联系人 TA 消息', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-in-ink'] },
{ n: '气泡 CSS', d: '自定义 CSS 进一步美化气泡（进阶）', k: 'css 样式 美化 气泡 进阶', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-css'] },
{ n: '联系人昵称', d: '改 TA 在聊天里的显示昵称（桌面昵称与聊天昵称互不同步，要各自设置）', k: '昵称 名字 联系人 改名 聊天昵称 桌面昵称 不同步 不一样 没变 显示 TA', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-lbl-partner'] },
{ n: '我的昵称', d: '改我在聊天里的显示昵称（桌面昵称与聊天昵称互不同步，要各自设置）', k: '昵称 名字 我的 改名 聊天昵称 桌面昵称 不同步 不一样 没变 显示', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-lbl-user'] },
{ n: '联系人头像', d: '换 TA 的头像（可上传/清空）', k: '头像 联系人 换 上传', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-avatar-partner'] },
{ n: '我的头像', d: '换我的头像（可上传/清空）', k: '头像 我的 换 上传', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-avatar-user'] },
{ n: '隐藏发送按钮', d: '隐藏聊天输入栏发送按钮（仍可回车发送）', k: '发送 按钮 隐藏 输入', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-send-show'] },
{ n: '回车键发送消息', d: '回车直接发送开关（关闭则换行）', k: '回车 发送 enter 换行', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-enter-send'] },
{ n: '发送按钮颜色', d: '发送按钮背景色自定义', k: '发送 按钮 颜色 背景', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-send-bg'] },
{ n: '发送文字颜色', d: '发送按钮文字颜色自定义', k: '发送 文字 颜色 按钮', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-send-ink'] },
{ n: '我可发送语音', d: '输入栏语音按钮显隐开关', k: '语音 录音 麦克风 开关', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-voice-send'] },
{ n: 'TA 自动发红包概率', d: 'TA 聊天中主动发红包的触发概率（红包页面→设置）', k: '红包 概率 自动 触发', go: ['.app[data-app="chat"]', '#more-rp', '#rp-settings-btn'] },
{ n: 'TA 每日发红包上限', d: 'TA 每天最多主动发几个红包（红包页面→设置）', k: '红包 上限 每日 次数', go: ['.app[data-app="chat"]', '#more-rp', '#rp-settings-btn'] },
{ n: '隐藏联系人的表情包', d: '聊天里不显示 TA 发的表情包图片', k: '表情包 隐藏 贴图', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-hide-ta-sticker'] },
{ n: '聊天全屏模式', d: '隐藏模拟状态栏让聊天页全屏', k: '全屏 状态栏 隐藏', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-fullscreen'] },
{ n: '全屏边缘防误触', d: '全屏时边缘手势防误触保护', k: '全屏 边缘 防误触 手势', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-edge-guard'] },
{ n: '隐藏音乐悬浮小窗', d: '听歌时的悬浮小窗显隐开关', k: '音乐 悬浮 小窗 隐藏', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-music-float'] },
{ n: '隐藏通话小框', d: '通话时的迷你悬浮条显隐开关', k: '通话 小框 悬浮 迷你 隐藏', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-call-mini-hide'] },
{ n: '导出聊天记录', d: '导出当前桌面聊天记录为文件', k: '导出 聊天记录 备份', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-export-msgs'] },
{ n: '导入聊天记录', d: '从导出文件恢复当前桌面聊天记录', k: '导入 聊天记录 恢复', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-import-msgs'] },
{ n: '导出全部桌面聊天记录', d: '一次性导出所有联系人的聊天记录', k: '导出 全部 聊天记录 批量 备份', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-export-all'] },
{ n: '导入全部桌面聊天记录', d: '一次性恢复所有联系人的聊天记录', k: '导入 全部 聊天记录 批量 恢复', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-import-all'] },
{ n: '删除全部聊天记录', d: '清空当前桌面全部聊天记录（不可恢复）', k: '删除 清空 聊天记录 重置', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-clear-msgs'] },
{ n: '允许删除联系人消息', d: '开关：是否允许删掉 TA 发的消息', k: '删除 撤回 联系人 消息 开关', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#cs-del-ta-msg'] },
{ n: '保存当前为聊天美化方案', d: '把当前聊天外观（气泡/壁纸/字体等）存成方案', k: '聊天 美化 方案 保存', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#row-chat-beauty-save'] },
{ n: '我的聊天美化方案', d: '已存聊天美化方案的管理与一键切换', k: '聊天 美化 方案 切换 管理', go: ['.app[data-app="chat"]', '#chat-settings-btn', '#row-chat-beauty-schemes'] }
] },
{ g: '字卡库', items: [
{ n: '字卡库', d: '全部字卡的统一入口：公用/专属/预设/情绪/回应…', k: '字卡库 词库', go: ['.tab[data-page="page-chatcard"]'] },
{ n: '词典字卡', d: '独立词典大分类：TA 说话的词库来源管理', k: '词典 词库 大分类', go: ['.tab[data-page="page-chatcard"]', '#li-dict-cards'] },
{ n: '公用自定义字卡', d: '自建的公用字卡：全桌面共享，每个联系人都能收到', k: '公用 自定义 字卡 共享', go: ['.tab[data-page="page-chatcard"]', '#li-custom-cards-public'] },
{ n: '公用 / 专属自定义字卡', d: '自建字卡：公用全桌面共享，专属仅当前 TA', k: '自定义 公用 专属', go: ['.tab[data-page="page-chatcard"]', '#li-custom-cards'] },
{ n: '系统预设字卡', d: '内置词库逐句开关，含词典语录分类', k: '预设 内置 词典 语录', go: ['.tab[data-page="page-chatcard"]', '#li-default-cards'] },
{ n: '聊天情绪字卡', d: '情绪/心意/交流意图词库，按心情匹配', k: '情绪 心意 交流意图', go: ['.tab[data-page="page-chatcard"]', '#li-mood-cards'] },
{ n: '聊天回应字卡', d: '游戏胜负平局等场景的回应词库', k: '回应 游戏 胜利 失败', go: ['.tab[data-page="page-chatcard"]', '#li-reply-cards'] },
{ n: '语录字卡', d: '今日情话等语录内容管理', k: '语录 情话', go: ['.tab[data-page="page-chatcard"]', '#li-quote-cards'] },
{ n: '今日情话·我的添加', d: '你添加的桌面每日情话内容', k: '情话 语录 我的添加', go: ['.tab[data-page="page-chatcard"]', '#li-quote-cards-mine'] },
{ n: '其他互动功能字卡', d: '摸鱼/吃饭/经期/喝水/花园等功能触发字卡', k: '互动 功能字卡 摸鱼 经期 喝水', go: ['.tab[data-page="page-chatcard"]', '#li-fun-cards'] },
{ n: '功能字卡·公用', d: '添加的功能字卡（公用池）：每个桌面的联系人都能使用', k: '功能字卡 公用 互动', go: ['.tab[data-page="page-chatcard"]', '#li-fun-cards-public'] },
{ n: '功能字卡·专属', d: '添加的功能字卡（专属池）：只有当前桌面的联系人能使用', k: '功能字卡 专属 互动', go: ['.tab[data-page="page-chatcard"]', '#li-fun-cards-mine'] },
{ n: 'TA 的提问字卡', d: '询问/小问题/好奇/吐槽/邀请 题库自定义', k: '提问 题库 询问 好奇 吐槽', go: ['.tab[data-page="page-chatcard"]', '#li-ta-ask'] },
{ n: 'TA的询问·我的添加', d: '你添加的开放式提问内容', k: '询问 提问 我的添加', go: ['.tab[data-page="page-chatcard"]', '#li-ta-ask-mine'] },
{ n: 'TA 的心情字卡', d: 'TA 聊天中主动分享心情/状态的概率与词库', k: '心情 状态 主动分享', go: ['.tab[data-page="page-chatcard"]', '#li-ta-mood'] },
{ n: 'TA 的选择题字卡', d: 'TA 出选择题考你/让你选的题库自定义', k: '选择题 提问 选择', go: ['.tab[data-page="page-chatcard"]', '#li-ta-choose'] },
{ n: 'TA的小问题·我的添加', d: '你添加的选择题内容', k: '选择题 小问题 我的添加', go: ['.tab[data-page="page-chatcard"]', '#li-ta-choose-mine'] },
{ n: 'TA 的好奇字卡', d: 'TA 好奇问你问题的题库自定义', k: '好奇 提问 问题', go: ['.tab[data-page="page-chatcard"]', '#li-ta-curious'] },
{ n: 'TA的好奇·我的添加', d: '你添加的好奇提问内容', k: '好奇 提问 我的添加', go: ['.tab[data-page="page-chatcard"]', '#li-ta-curious-mine'] },
{ n: 'TA 的吐槽字卡', d: 'TA 吐槽/调侃内容的题库自定义', k: '吐槽 调侃', go: ['.tab[data-page="page-chatcard"]', '#li-ta-roast'] },
{ n: 'TA的吐槽·我的添加', d: '你添加的吐槽字卡内容', k: '吐槽 调侃 我的添加', go: ['.tab[data-page="page-chatcard"]', '#li-ta-roast-mine'] },
{ n: 'TA 的邀请字卡', d: 'TA 主动发来的猜拳/游戏/贴贴邀请题库', k: '邀请 猜拳 游戏 贴贴', go: ['.tab[data-page="page-chatcard"]', '#li-ta-invite'] },
{ n: 'TA的邀请·我的添加', d: '你添加的邀请话术内容', k: '邀请 话术 我的添加', go: ['.tab[data-page="page-chatcard"]', '#li-ta-invite-mine'] },
{ n: '字卡库完整导出', d: '仅导出全部字卡库内容（区别于整包备份）', k: '字卡库 导出 完整 备份', go: ['.tab[data-page="page-chatcard"]', '#li-cc-full-export'] },
{ n: '字卡库完整导入', d: '从字卡库导出文件恢复全部字卡；也支持导入 milk 字卡库导出的 json（主字卡/拍一拍/Emoji 库/字卡分组，含分组结构）——只适配 milk，其他网站的字卡格式不支持', k: '字卡库 导入 完整 恢复 milk 主字卡 拍一拍 emoji 分组 其他网站 不支持', go: ['.tab[data-page="page-chatcard"]', '#li-cc-full-import'] },
{ n: '查岗互动字卡', d: '温柔关心式查岗问题卡内容自定义', k: '查岗 定位', go: ['.tab[data-page="page-chatcard"]', '#li-ta-checkin'] },
{ n: 'TA的查岗·我的添加', d: '你添加的查岗问题内容', k: '查岗 问题 我的添加', go: ['.tab[data-page="page-chatcard"]', '#li-ta-checkin-mine'] },
{ n: '寻踪日常字卡', d: 'TA 的日常/在哪里/在做什么/想对你说 内容', k: '寻踪 日常', go: ['.tab[data-page="page-chatcard"]', '#li-checkin-cards'] },
{ n: '寻踪日常·我的添加', d: '你添加的地点/做的事/说的话内容', k: '寻踪 日常 我的添加 地点', go: ['.tab[data-page="page-chatcard"]', '#li-checkin-cards-mine'] },
{ n: 'TA在身边位置卡', d: 'TA 的方位/距离/状态/感知位置卡内容管理', k: '位置卡 方位 距离 感知 位置', go: ['.tab[data-page="page-chatcard"]', '#li-loc-cards'] },
{ n: '桌面查岗字卡', d: '联系人跨桌面查岗的系统预设字卡管理', k: '桌面查岗 跨桌面', go: ['.tab[data-page="page-chatcard"]', '#li-deskcheck'] },
{ n: '贴贴邀请字卡', d: '贴贴/抱抱/牵手等邀请的内容词库', k: '贴贴 抱抱 牵手', go: ['.tab[data-page="page-chatcard"]', '#li-ta-invite', '#ti-sys-cats .cc-tab[data-cat="cuddle"]'] }
] },
{ g: '互动与心意', items: [
{ n: '红包', d: '双向红包：预设档/随机/自定义金额、留言与封面', k: '红包 转账 钱', go: ['.app[data-app="chat"]', '#more-rp'] },
{ n: '心意币 · 心意市集', d: '340+ 件商品分 15 类（含药品医护：常备药与外伤处理与经期关怀、节日节令、美妆个护），送礼给 TA；也能许愿让 TA 挑一件送你；TA 自己许的愿有概率发到聊天，点【送 TA】一键买下送 TA（桌面有独立图标）', k: '市集 商店 礼物 购买 心意币 心愿单 许愿 TA送我 联系人送我礼物 TA心愿 心愿发到聊天 送TA 概率 药品 医护 感冒药 创可贴 碘伏 纱布 退烧药 胃药 受伤', go: ['.app[data-app="market"]'] },
{ n: '心意柜', d: '收到/送出的礼物册与统计（桌面有独立图标）', k: '礼物柜 收藏 礼物', go: ['.app[data-app="giftbox"]'] },
{ n: '我送礼后 TA 回一句', d: '我送出的每一份礼物（市集、心意柜、TA 心愿卡上点【送 TA】）都有概率换 TA 回一句；开关、概率、TA 回什么都在这（默认开启）', k: '礼物 送礼 送礼物 TA 回一句 回复 概率 集市设置 心意集市 心意柜 默认开启', go: ['.app[data-app="market"]', '#market-settings'], where: '心意集市 → 右上「设置」' },
{ n: '红包领后捎一句话', d: '红包被领取后（我领 TA 的 / TA 领我的）TA 有概率主动捎一句，固定一条、不受「回复条数」限制；开关、概率、捎什么内容都在红包页的设置里', k: '红包 领红包 领取 捎话 回一句 回复 概率 模式 设置 每个联系人', go: ['.app[data-app="chat"]', '#more-rp', '#rp-settings-btn'], where: '聊天 → 更多 → 红包 → 设置' },
{ n: '头像和昵称互动', d: '换聊天头像和聊天昵称：头像可上传多张头像库点图即换；昵称可存多个文字昵称点名字即换；两边都能开随机自动更换（与桌面头像/昵称独立）', k: '头像 换头像 头像库 上传头像 随机换头像 自动换头像 主动给我换头像 桌面头像 昵称 换昵称 昵称库 随机换昵称 自动换昵称 主动给我换昵称 改名字 聊天昵称', go: ['.app[data-app="chat"]', '#more-avatar'] },
{ n: '漂流瓶', d: '两个世界之间的海：捡瓶子/放瓶子', k: '漂流瓶 海 瓶子', go: ['.app[data-app="chat"]', '#more-drift'] },
{ n: '帮我决定', d: '是/否或自定义选项随机决定，结果可发聊天', k: '决定 选择 纠结', go: ['.app[data-app="chat"]', '#more-decide'] },
{ n: '多人决定', d: '成员名单各自随机出结果，逐行发送', k: '多人 决定 抽签', go: ['.app[data-app="chat"]', '#more-gdecide'] },
{ n: '占卜', d: '塔罗 78 张 / 雷诺曼 40 张，三种牌阵', k: '占卜 塔罗 雷诺曼 运势', go: ['.app[data-app="divination"]'] },
{ n: '占卜（设置 → 工具 入口）', d: '塔罗 / 雷诺曼占卜的固定入口：开启群聊模式期间桌面占卜图标会收起，用这一行照样进占卜（与点桌面图标等效）', k: '占卜 塔罗 雷诺曼 入口 图标 不见了 没了 消失 收起来 群聊模式 打不开 进不去 设置 工具', go: ['#row-open-divination'] },
{ n: '寻踪 · TA 的日常', d: 'TA 在哪里/在做什么/想对你说 + 位置感知', k: '寻踪 日常 定位 在哪', go: ['.app[data-app="chat"]', '#chat-partner-av'] },
{ n: 'TA在身边 · 换位提醒设置', d: '换位那一发的三枚开关：TA 自动换位总开关（开＝每 2～6 小时随机换一次）、换位提醒弹窗（顶部黑色轻提示）、换位发到聊天。方位感知的【感知一下】不走开关：点了就先让 TA 当场换一次位置、再按新位置报方位，不用等 2～6 小时。就在 TA在身边 面板里的「换位提醒设置」组', k: 'TA在身边 换位 位置 提醒 弹窗 黑色提示 关闭 发到聊天 聊天 自动换位 位置卡 不弹 感知一下 方位 不变 一直是同一个 2小时 6小时 限流 没发到聊天 即刻换位', go: ['.app[data-app="chat"]', '#chat-partner-av', '#ck-loc-entry'] },
{ n: '摸鱼抓包', d: 'TA 摸鱼值上涨时桌面飘「摸鱼浮字」，6 秒内点「点我抓包」会结算 TA 自上次被抓以来涨的全部摸鱼值（TA 补一份总账、你得同额）＋TA 害羞回应；抓包记录在主页「摸鱼抓包」', k: '摸鱼 抓包 浮字 小字 点我抓包 抓包成功 摸鱼值 翻倍 记录', where: 'TA 摸鱼时桌面自动飘字；记录看主页「摸鱼抓包」' },
{ n: '摸鱼抓包浮字开关', d: '关掉后 TA 摸鱼时桌面不再飘「点我抓包」浮字，也没有抓包（摸鱼值照常累计）；在 回复设置 →「摸鱼值 / 工作值」组', k: '摸鱼 抓包 浮字 关闭 弹窗 开关 不弹 烦 挡住', go: ['#row-general'] },
{ n: '同频', d: 'TA 此刻状态字卡 + 敲三下暗号', k: '同频 暗号 此刻 状态', go: ['.app[data-app="tongpin"]'] },
{ n: '伸手', d: '摸摸身边，三种触感 + 悄悄话', k: '伸手 摸摸 触感', go: ['.app[data-app="shenshou"]'] },
{ n: '此间', d: '每位梦角的世界时间与在场/空闲状态（有空/有事/忙着/休息/睡着/未知），「去找TA」直达聊天', k: '此间 梦角 时辰 在场 空闲 状态 去找ta', go: ['.app[data-app="cjian"]'] },
{ n: '房间（双人小屋）', d: '21 种家具互动、舒适度升级、按 TA 分屋', k: '房间 小屋 家具', go: ['.app[data-app="room"]'] },
{ n: '音乐', d: '本地/链接上传、歌单、一起听歌、播放队列', k: '音乐 歌曲 播放 歌单', go: ['.app[data-app="music"]'] },
{ n: '信箱', d: '和 TA 写信/回信，支持图文信件', k: '信箱 写信 信件 邮件', go: ['.app[data-app="mail"]'] },
{ n: '朋友圈', d: '发动态/点赞评论/TA 也会发', k: '朋友圈 动态 点评 转发', go: ['.app[data-app="feed"]'] },
{ n: '朋友圈 · 发动态', d: '朋友圈右上发布入口：选图/写文字/加贴纸后发一条自己的动态', k: '朋友圈 发动态 发布 打卡 发一条 贴纸', go: ['.app[data-app="feed"]', '#feed-publish-btn'] },
{ n: '朋友圈 · 互动通知', d: '谁点赞/评论了你的动态，都在这个通知面板里', k: '朋友圈 通知 提醒 点赞 评论 消息', go: ['.app[data-app="feed"]', '#feed-notice-btn'] },
{ n: '朋友圈 · 好友动态列表', d: '切到「好友」页看 TA 们发的动态（首页只显示自己的）', k: '朋友圈 好友 列表 全部动态 别人 动态', go: ['.app[data-app="feed"]', '#feed-friends-btn'] },
{ n: '信箱 · 写信', d: '写一封新信给 TA：图文信件，可存草稿后寄出', k: '信箱 写信 写一封信 寄信 新信 图文', go: ['.app[data-app="mail"]', '#mail-open-write'] },
{ n: '心意市集 · 心愿单', d: '许愿清单：写上想要的东西，TA 有概率挑一件送你；也能看 TA 的心愿单', k: '市集 心愿单 许愿 愿望 想要 TA送我 送TA', go: ['.app[data-app="market"]', '#market-wish'] },
{ n: '心意市集 · 商品管理', d: '进管理模式：批量下架/上架市集里的商品（自建与内置都在这里管）', k: '市集 管理 下架 上架 商品 批量 删除', go: ['.app[data-app="market"]', '#market-manage'] },
{ n: '心意市集 · 上传商品', d: '自己加一件商品进市集：名称、价格、分类、留言、配图', k: '市集 上传商品 添加商品 自建 自定义 新商品', go: ['.app[data-app="market"]', '#market-add'] },
{ n: '心意市集 · 我的商品', d: '用自己相册的照片当礼物：上传后进「我的商品」，能单独导出/导入这份商品数据', k: '市集 我的商品 上传 照片 自建 导出 导入', go: ['.app[data-app="market"]', '#market-mine-add'] },
{ n: '心意柜 · 看 TA 的心愿单', d: '在心意柜里直接翻 TA 的心愿单，挑一件买下送 TA', k: '心意柜 心愿单 许愿 看看 送TA 礼物', go: ['.app[data-app="giftbox"]', '#giftbox-tawish'] },
{ n: '心意柜 · 设置', d: '心意市集与心意柜共用的设置面板（送礼后 TA 回一句等开关、概率都在里面）', k: '心意柜 设置 市集 送礼 回一句 概率 开关', go: ['.app[data-app="giftbox"]', '#giftbox-settings'] },
{ n: '同频 · 换一个状态', d: '重抽一条 TA 此刻的状态字卡', k: '同频 换一个 刷新 状态 此刻 重抽', go: ['.app[data-app="tongpin"]', '#tp-refresh'] },
{ n: '同频 · 添加状态字卡', d: '往 TA 的「此刻状态」库里加一句你自己的（同频页「+ 添加状态字卡」）', k: '同频 添加字卡 状态字卡 自定义 词库', go: ['.app[data-app="tongpin"]', '#tp-add'] },
{ n: '伸手 · 添加悄悄话字卡', d: '往伸手的悄悄话库里加一句你自己的（伸手页「+ 添加悄悄话字卡」）', k: '伸手 添加 悄悄话 字卡 自定义 词库', go: ['.app[data-app="shenshou"]', '#ss-add'] },
{ n: '此间 · 梦角管理', d: '增删梦角、改名字与形象：此间里每位梦角的世界时间都从这里管', k: '此间 梦角 管理 添加 删除 改名 形象 多位', go: ['.app[data-app="cjian"]', '#cj-manage-btn'] },
{ n: '此间 · 感知此间', d: '让 TA 感知一下此刻：对方此刻在做什么、世界时间走到哪', k: '此间 感知 感应 此刻 在做什么 世界时间', go: ['.app[data-app="cjian"]', '#cj-perceive'] },
{ n: '房间 · 家具仓', d: '已拥有家具的仓库：点摆件布置到房间，能看已摆几件 / 共几件', k: '房间 家具 仓 仓库 摆件 布置 家具仓', go: ['.app[data-app="room"]', '#room-btn-inv'] },
{ n: '房间 · 感应', d: '让 TA 感应一下房间：说说此刻房间里的气氛与心情', k: '房间 感应 感觉 气氛 心情', go: ['.app[data-app="room"]', '#room-btn-sense'] },
{ n: '房间 · 装扮', d: '房间装扮面板：墙纸/窗户/天空/地板等逐项换风格', k: '房间 装扮 装修 墙纸 窗户 地板 天空 换风格', go: ['.app[data-app="room"]', '#room-btn-deco'] },
{ n: '音乐 · 上传音乐', d: '从本机选音频文件加进音乐库', k: '音乐 上传 本地 文件 添加歌曲 mp3', go: ['.app[data-app="music"]', '#music-upload'] },
{ n: '音乐 · 链接添加', d: '粘贴直链添加一首歌（只收直链，不支持平台歌单页）', k: '音乐 链接 添加 直链 url 在线', go: ['.app[data-app="music"]', '#music-add-url'] },
{ n: '音乐 · 批量导入', d: '一次导入多首：选多个文件或粘贴多行链接', k: '音乐 批量 导入 多个 一次 多首', go: ['.app[data-app="music"]', '#music-batch'] },
{ n: '音乐 · 批量管理', d: '进批量管理模式：勾选后一次删多首 / 移进歌单', k: '音乐 批量 管理 删除 多选 整理', go: ['.app[data-app="music"]', '#music-batch-manage'] },
{ n: '音乐设置', d: '音乐页右上设置：悬浮小窗、一起听歌、自动播放等开关都在这里', k: '音乐 设置 悬浮 小窗 一起听 开关', go: ['.app[data-app="music"]', '#music-set'] },
{ n: '占卜 · 牌面与牌阵', d: '切换塔罗/雷诺曼牌面风格与牌阵，再抽牌', k: '占卜 牌面 牌背 牌阵 塔罗 雷诺曼 切换', go: ['.app[data-app="divination"]', '#div-faces-btn'] },
{ n: '收藏 · 管理', d: '进收藏管理模式：勾选后批量取消收藏', k: '收藏 管理 批量 删除 取消收藏 多选', go: ['.app[data-app="note"]', '#fav-manage-btn'] }
] },
{ g: '小游戏', items: [
{ n: '猜拳', d: '和 TA 猜拳，累计战绩', k: '猜拳 石头剪刀布 游戏', go: ['.app[data-app="chat"]', '#more-rps'] },
{ n: 'Pong', d: '双人弹球对战，四档难度', k: 'pong 弹球 游戏', go: ['.app[data-app="chat"]', '#more-pong'] },
{ n: '贪吃蛇', d: '双人同场抢食，速度/穿墙可设', k: '贪吃蛇 蛇 游戏', go: ['.app[data-app="chat"]', '#more-snake'] },
{ n: '打砖块', d: '双人合作清砖，COMBO 连击', k: '打砖块 砖块 游戏', go: ['.app[data-app="chat"]', '#more-brick'] },
{ n: '钓鱼', d: '抛竿收竿 + 14 种收集物图鉴', k: '钓鱼 鱼 图鉴', go: ['.app[data-app="chat"]', '#more-fish'] },
{ n: '四子棋', d: '和 TA 对弈四子棋，战绩记录', k: '四子棋 棋 游戏', go: ['.app[data-app="chat"]', '#more-c4'] },
{ n: '合作扫雷', d: '轮流挖格共用 3 颗❤，藏彩蛋', k: '扫雷 游戏', go: ['.app[data-app="chat"]', '#more-ms'] },
{ n: '记忆翻牌', d: '合作找配对记默契分', k: '记忆 翻牌 配对 游戏', go: ['.app[data-app="chat"]', '#more-memory'] },
{ n: '五子棋', d: '11×11 迷你盘三档难度，TA 会堵你的成五点', k: '五子棋 棋 游戏', go: ['.app[data-app="chat"]', '#more-gomoku'] },
{ n: '连连看', d: '合作消除同款图案，连线不超两个弯', k: '连连看 游戏', go: ['.app[data-app="chat"]', '#more-linkup'] },
{ n: '消消乐', d: '轮流交换凑三连，连锁连消冲目标分', k: '消消乐 三消 游戏', go: ['.app[data-app="chat"]', '#more-match3'] },
{ n: '心意币拍卖会', d: '与 TA 轮番举牌，落槌价真实扣款', k: '拍卖 拍卖会 心意币', go: ['.app[data-app="chat"]', '#more-auction'] },
{ n: '游乐室', d: '小游戏战绩、徽章、摆件图鉴一览', k: '游乐室 战绩 徽章 摆件 图鉴', go: ['.app[data-app="home"]', '#home-arcade-entry'] }
] },
{ g: '手机桌面与工具', items: [
{ n: '桌面装修模式', d: '编辑布局/添加卡片/换图标/拖拽跨页', k: '装修 编辑 布局 图标 桌面', go: ['#row-custom-icon'] },
{ n: '外观与主题', d: '主题色/壁纸预设/字号圆角/组件样式/深色模式', k: '美化 外观 主题 壁纸 颜色 深色 暗色', go: ['#row-appearance'] },
{ n: '备忘录', d: '待办置顶/截止日期，TA 会追问和催办', k: '备忘录 待办 todo', go: ['.app[data-app="memo"]'] },
{ n: '喝水', d: '今日杯数进度环，TA 定时催喝水', k: '喝水 杯数', go: ['.app[data-app="water"]'] },
{ n: '吃什么', d: '随机抽菜/转盘，问 TA 征求意见', k: '吃什么 吃饭 菜 转盘', go: ['.app[data-app="eat"]'] },
{ n: '存钱罐', d: '存取+小心愿目标，TA 当监督人', k: '存钱罐 攒钱 心愿', go: ['.app[data-app="piggy"]'] },
{ n: '番茄钟', d: '专注/小憩/长休计时，陪伴模式', k: '番茄钟 专注 计时', go: ['.app[data-app="pomo"]'] },
{ n: '花园', d: '种花杂交/花束工坊/成就年报，TA 代管', k: '花园 种花 花', go: ['.app[data-app="garden"]'] },
{ n: '喝水 · 设每日目标', d: '改每天要喝几杯（进度环的目标值）', k: '喝水 目标 杯数 每天 几杯 设定', go: ['.app[data-app="water"]', '#water-set-goal'] },
{ n: '喝水 · 单次容量', d: '一杯按多少毫升算（影响今日已喝毫升数）', k: '喝水 单次 容量 毫升 ml 一杯', go: ['.app[data-app="water"]', '#water-set-size'] },
{ n: '喝水 · TA 的提醒字卡', d: '加/改 TA 催你喝水时说的话', k: '喝水 提醒 字卡 催 自定义 话术', go: ['.app[data-app="water"]', '#water-add-msg'] },
{ n: '吃什么 · 转盘抽取', d: '用转盘随机抽一个菜名（比直接「换一个」更有仪式感）', k: '吃什么 转盘 抽取 随机 轮盘 抽签', go: ['.app[data-app="eat"]', '#eat-spin'] },
{ n: '吃什么 · 编辑菜单', d: '打开菜单面板：增删菜名、分成几套菜单', k: '吃什么 编辑菜单 菜名 菜单 增删 添加', go: ['.app[data-app="eat"]', '#eat-menu-btn'] },
{ n: '吃什么 · 添加菜名', d: '往当前菜单里加一个菜名', k: '吃什么 添加 菜名 新增 自定义', go: ['.app[data-app="eat"]', '#eat-add'] },
{ n: '吃什么 · 触发概率', d: 'TA 饭点主动问「吃什么」的概率（0 则不主动提）', k: '吃什么 概率 触发 饭点 主动 提醒', go: ['.app[data-app="eat"]', '#eat-remind-prob'] },
{ n: '存钱罐 · 存一笔', d: '往罐子里存一笔钱（副业/省下的都算）', k: '存钱罐 存钱 存入 攒钱 存一笔', go: ['.app[data-app="piggy"]', '#piggy-in'] },
{ n: '存钱罐 · 取一笔', d: '从罐子里取一笔（比如真的买下了想要的东西）', k: '存钱罐 取钱 取出 花掉 取一笔', go: ['.app[data-app="piggy"]', '#piggy-out'] },
{ n: '存钱罐 · 新建小心愿', d: '加一个心愿目标与金额，TA 会当监督人盯着你攒', k: '存钱罐 心愿 目标 监督 攒够 想要', go: ['.app[data-app="piggy"]', '#piggy-set-goal'] },
{ n: '存钱罐 · TA 的碎碎念', d: '加/改你存钱时 TA 说的那句话', k: '存钱罐 碎碎念 字卡 说话 自定义 监督', go: ['.app[data-app="piggy"]', '#piggy-add-msg'] },
{ n: '番茄钟 · 设时长', d: '改专注/小憩/长休各多少分钟', k: '番茄钟 时长 分钟 专注 小憩 长休 设定', go: ['.app[data-app="pomo"]', '#pomo-set-dur'] },
{ n: '番茄钟 · 陪伴模式', d: '进入陪读页：TA 在旁边的陪伴界面（有自己的聊天式互动）', k: '番茄钟 陪伴 陪读 一起 学习 专注 界面', go: ['.app[data-app="pomo"]', '#pomo-companion'] },
{ n: '番茄钟 · 夸夸字卡', d: '加/改专注结束时 TA 夸你的话', k: '番茄钟 夸夸 字卡 结束 自定义 奖励', go: ['.app[data-app="pomo"]', '#pomo-add-msg'] },
{ n: '备忘录 · 提醒概率', d: 'TA 主动催办备忘的概率（0 则不主动催）', k: '备忘录 提醒 概率 催办 触发 备忘提醒', go: ['.app[data-app="memo"]', '#memo-remind-prob'] }
] },
{ g: '桌面美化与外观', items: [
{ n: '外观与主题（总入口）', d: '桌面美化设置子页：主题/壁纸/字号/圆角/组件', k: '美化 外观 主题 壁纸 颜色', go: ['#row-appearance'] },
{ n: '深色模式', d: '浅色/深色/跟随系统三种主题模式', k: '深色 暗色 夜间 黑色 模式 主题', go: ['#row-theme-mode'] },
{ n: '主题色', d: '全局强调色八色预设（状态栏/按钮跟随）', k: '主题色 强调色 颜色 accent', go: ['#row-appearance', '#row-accent-color'] },
{ n: '全局字体', d: '上传本地字体或输入字体名/链接，全站生效（与聊天设置互通）', k: '字体 字型 全局 上传 ttf', go: ['#row-appearance', '#row-desk-cs-font'] },
{ n: '桌面字号', d: '手机桌面整体字号缩放（85%~120% 滑块）', k: '字号 字体大小 桌面 缩放 大小', go: ['#row-appearance', '#row-desk-font-size'] },
{ n: '卡片大小', d: '桌面卡片整体缩放（80%~120% 滑块）', k: '卡片 大小 缩放 组件', go: ['#row-appearance', '#row-desk-card-scale'] },
{ n: '组件圆角', d: '桌面卡片圆角大小', k: '圆角 卡片 组件', go: ['#row-appearance', '#row-desk-card-radius'] },
{ n: '图标圆角', d: '桌面图标形状圆角/圆形/方形', k: '图标 圆角 圆形 方形 形状', go: ['#row-appearance', '#row-ico-shape'] },
{ n: '上传手机背景图片', d: '自定义手机桌面壁纸', k: '壁纸 背景 上传 图片 桌面', go: ['#row-appearance', '#row-bg-upload'] },
{ n: '内置壁纸预设', d: '渐变/纯色壁纸直接选用', k: '壁纸 预设 渐变 纯色', go: ['#row-appearance', '#row-bg-preset'] },
{ n: '壁纸定位与缩放', d: '调整壁纸位置与缩放比例', k: '壁纸 定位 缩放 位置 调整', go: ['#row-appearance', '#row-bg-adjust'] },
{ n: '背景模糊', d: '桌面壁纸模糊程度调节', k: '壁纸 背景 模糊 毛玻璃', go: ['#row-appearance', '#row-bg-blur'] },
{ n: '背景遮罩', d: '壁纸上的遮罩浓度（压暗/提亮便于看图标）', k: '壁纸 遮罩 遮罩浓度 压暗', go: ['#row-appearance', '#row-bg-mask-op'] },
{ n: '移除背景图片', d: '清除桌面壁纸恢复默认底色', k: '壁纸 背景 移除 删除 清除', go: ['#row-appearance', '#row-bg-remove'] },
{ n: '批量上传图标图片', d: '一次上传多张图批量替换桌面图标', k: '图标 批量 上传 替换', go: ['#row-appearance', '#row-icon-batch'] },
{ n: '调整图标图片位置', d: '上传图标图片后单独调缩放/左右/上下，即时生效、不用重新上传', k: '图标 图片 位置 移动 缩放 调整 拖动 裁剪', go: ['#row-appearance', '#row-icon-fit'] },
{ n: '小组件颜色', d: '桌面小组件背景颜色自定义', k: '组件 小组件 颜色 背景', go: ['#row-appearance', '#row-widget-color'] },
{ n: '小组件边框颜色', d: '桌面小组件边框颜色自定义', k: '组件 边框 颜色', go: ['#row-appearance', '#row-widget-border'] },
{ n: '按钮颜色', d: '组件内按钮颜色自定义', k: '按钮 颜色 组件', go: ['#row-appearance', '#row-widget-btn'] },
{ n: '按钮文字颜色', d: '组件内按钮文字颜色自定义', k: '按钮 文字 颜色 组件', go: ['#row-appearance', '#row-widget-btn-text'] },
{ n: '图标文字颜色', d: '桌面图标下面应用名字的颜色', k: '图标 文字 颜色 应用名', go: ['#row-appearance', '#row-app-name-color'] },
{ n: '爱心外框颜色', d: '组件爱心外框颜色自定义', k: '爱心 颜色 外框 组件', go: ['#row-appearance', '#row-widget-heart'] },
{ n: '小组件透明度', d: '小组件全局默认透明度', k: '组件 透明度 透明', go: ['#row-appearance', '#row-widget-opacity'] },
{ n: '新增桌面页', d: '手机桌面加一页放更多图标', k: '桌面 页 新增 添加 翻页', go: ['#row-appearance', '#row-desk-add-page'] },
{ n: '删除最后一页', d: '删掉桌面的最后一页', k: '桌面 页 删除', go: ['#row-appearance', '#row-desk-del-page'] },
{ n: '恢复默认桌面', d: '桌面布局恢复出厂默认（图标重排）', k: '桌面 恢复 默认 重置 布局', go: ['#row-appearance', '#row-desk-reset'] },
{ n: '保存当前为美化方案', d: '把当前桌面美化存成方案，随时一键切回', k: '美化 方案 保存 桌面', go: ['#row-appearance', '#row-beauty-save'] },
{ n: '我的美化方案', d: '已存桌面美化方案的管理与一键应用', k: '美化 方案 管理 应用 切换', go: ['#row-appearance', '#row-beauty-schemes'] },
{ n: '导出美化方案', d: '把桌面美化方案导出成文件分享', k: '美化 方案 导出 分享 文件', go: ['#row-appearance', '#row-beauty-export'] },
{ n: '导入美化方案', d: '从文件导入桌面美化方案', k: '美化 方案 导入 文件', go: ['#row-appearance', '#row-beauty-import'] },
{ n: '分享当前美化链接', d: '生成链接分享当前美化，对方打开自动导入（只同步配色等小项，不含图片、不改对方深色模式）', k: '美化 分享 链接 链接分享 不含图片 不改主题', go: ['#row-appearance', '#row-beauty-share'] },
{ n: '撤销最近改动', d: '撤销上一次桌面美化操作', k: '美化 撤销 撤回 上一步', go: ['#row-appearance', '#row-beauty-undo'] },
{ n: '恢复全部默认美化', d: '清空所有美化设置恢复系统默认（方案不受影响）', k: '美化 恢复 默认 重置 出厂', go: ['#row-appearance', '#row-beauty-reset-all'] },
{ n: '完整外观方案', d: '整套外观（桌面+聊天等）方案一键应用', k: '外观 方案 完整 套装 应用', go: ['#row-appearance', '#row-full-beauty-schemes'] }
] },
{ g: '记录与统计', items: [
{ n: '主页', d: '多 tab 统计：换头像/通话/摸鱼/TA 的关心/心意币/联系人对我查岗/联系人跨桌面查岗/邀请贴贴', k: '主页 情侣空间 统计 查岗 贴贴 记录', go: ['.app[data-app="home"]'] },
{ n: '聊天统计', d: '相处记录/聊天记录/情绪表达多维统计', k: '统计 聊天统计 数据', go: ['.app[data-app="stats"]'] },
{ n: '提问记录', d: 'TA 的询问/小问题/好奇/吐槽/我的邀请历史', k: '提问记录 历史 记录', go: ['.app[data-app="interact"]'] },
{ n: '查岗打卡', d: 'TA 的查岗打卡与位置记录（桌面图标叫「寻踪」）', k: '查岗 打卡 定位 寻踪 日常 在哪', go: ['.app[data-app="checkin"]'] },
{ n: '日历', d: 'TA 的每日留言、情话、我的备忘与心情', k: '日历 留言 签到', go: ['.app[data-app="calendar"]'] },
{ n: '纪念', d: '纪念日/倒数日与相伴天数', k: '纪念 倒计时 周年', go: ['.app[data-app="memory"]'] },
{ n: '经期记录', d: '经期/排卵期预测、症状体温情绪记录、TA 的关心', k: '经期 生理期 排卵 月经', go: ['.app[data-app="period"]'] },
{ n: '记账', d: '收支分类/预算/图表/流水搜索', k: '记账 收支 预算 账本', go: ['.app[data-app="accounting"]'] },
{ n: '梦角档案', d: '认识 TA：九个分区 + 发现卡片 + 共同记录', k: '梦角档案 档案 认识', go: ['.app[data-app="memo-arc"]'] },
{ n: '我的档案', d: '写给 TA 的自我说明与 IF 世界设定', k: '我的档案 自我 if 世界', go: ['.app[data-app="my-arc"]'] },
{ n: '心情日记', d: '每天记心情，月度曲线对照、TA 的关心', k: '心情日记 心情 情绪 日记', go: ['.app[data-app="calendar"]', '#cal-mood-entry'] },
{ n: '日历 · 编辑我的留言', d: '给今天写一句留言（写在日历里，TA 会看到）', k: '日历 留言 编辑 今天 写一句', go: ['.app[data-app="calendar"]', '#cal-edit-btn'] },
{ n: '纪念 · 添加纪念日', d: '加一个纪念日/倒数日：选类型、写是谁的、挑日期', k: '纪念 添加 纪念日 倒数日 新加 日期', go: ['.app[data-app="memory"]', '#mem-add'] },
{ n: '纪念 · 恋爱纪念日', d: '设置在一起的日期，主页按它算相伴天数', k: '纪念 恋爱纪念日 在一起 日期 相伴天数 关系', go: ['.app[data-app="memory"]', '#love-date-btn'] },
{ n: '经期记录 · 设置', d: '经期设置：周期长度、提醒、隐私等开关都在这个齿轮里', k: '经期 设置 齿轮 周期 提醒 隐私 配置', go: ['.app[data-app="period"]', '#period-cog'] },
{ n: '经期记录 · 提醒', d: '经期提醒设置：哪天提醒、提前几天提醒、设定几点之后才发（深夜静默）', k: '经期 提醒 通知 提前 到日子 到点 几点 小时', go: ['.app[data-app="period"]', '#period-notify-btn'] },
{ n: '记账 · 设置', d: '记账设置：分类管理（增删收支分类）等都在这个齿轮里', k: '记账 设置 分类 管理 齿轮 增删 类目', go: ['.app[data-app="accounting"]', '#acc-cog'] },
{ n: '梦角档案 · 管理', d: '梦角管理：增删梦角、切换当前档案（与档案里的九个分区对应）', k: '梦角档案 管理 增删 切换 多位 档案', go: ['.app[data-app="memo-arc"]', '#narc-manage'] },
{ n: '寻踪 · 刷新 TA 的日常', d: '让 TA 重新说一次此刻在哪里/在做什么/想对你说', k: '寻踪 刷新 换一个 日常 在哪里 在做什么', go: ['.app[data-app="checkin"]', '#ck-refresh'] },
{ n: '寻踪 · TA在身边 / 位置感知', d: '位置感知面板：方位感知、位置时间线、换位提醒设置都在里面', k: '寻踪 位置 感知 TA在身边 方位 时间线 换位 提醒', go: ['.app[data-app="checkin"]', '#ck-loc-entry-desk'] }
] },
{ g: '系统与设置', items: [
{ n: '打开时先进入此间', d: '每次打开应用先进入此间，返回后再选本次进入哪个联系人桌面（默认关闭）', k: '此间 进入 桌面 选择 启动 打开 先进入 入口', go: ['#row-entry-cjian-first'] },
{ n: '打开时显示联系人列表', d: '每次打开应用直接列出全部联系人，点一个进入其桌面（默认关闭）', k: '联系人 列表 桌面 选择 启动 打开 进入 入口', go: ['#row-entry-show-list'] },
{ n: '默认进入的桌面', d: '每次打开应用直接进入所选联系人桌面（默认关闭）；开启后取代前两项入口选择', k: '默认 进入 桌面 联系人 启动 打开 入口', go: ['#row-entry-default-contact'] },
{ n: '音效设置', d: '来电铃声/消息音效本地上传（收件音/发送音/铃声三项）', k: '音效 铃声 声音 提示音 消息音', go: ['#row-sfx-settings'] },
{ n: '音效作用范围', d: '可切换全部桌面共用同一套音效，或各桌面各自设置（默认各自）', k: '音效 统一 共用 分开 全部桌面 各自', go: ['#row-sfx-settings', '#sfx-unified'] },
{ n: '字体跨桌面共用（不重复占空间）', d: '同一字体多桌面只存一份：上传后自动去重，配「同步到全部桌面」一键推给其它桌面', k: '字体 共用 去重 重复 占空间 内存 同步', go: ['#row-appearance', '#row-desk-cs-font'] },
{ n: '通话设置', d: '来电/接听/挂断等触发概率与通话背景', k: '通话设置 电话 概率', go: ['#row-call-settings'] },
{ n: '通话背景图片', d: '给通话小框（接通后底部那条悬浮通话条）上传背景图；来电 / 去电弹窗没单独设半框背景时也用它', k: '通话 背景 图片 上传 壁纸', go: ['#row-call-settings', '#call-bg-row'] },
{ n: '移除通话背景', d: '清除通话小框背景图恢复默认（来电 / 去电弹窗若没设半框背景也一并回默认）', k: '通话 背景 移除 删除 清除', go: ['#row-call-settings', '#call-bg-remove'] },
{ n: '打开通话半框', d: '聊天页「更多功能→通话」的底部半屏面板；从通话设置页一键跳到聊天页展开它', k: '通话 半框 打开 面板', go: ['#row-call-settings', '#call-half-open'] },
{ n: '夜间免打扰模式', d: '开启后 22:00–7:00 只拦 TA 主动的打扰：不再主动发消息、不自动发互动卡/查岗卡、不自动换头像换昵称、不自动换位/送礼/发朋友圈动态，也不主动打电话，其他桌面也不再跨桌面查岗/来电。你自己发的消息与 TA 的回复照常（时段外不受影响）', k: '夜间 免打扰 睡眠 勿扰 安静 静默 主动消息 来电 跨桌面 查岗 22 7 晚上 夜间模式', go: ['#sf-night-mode-row'] },
{ n: '通话半框背景图片', d: '给来电 / 去电那个方形通话弹窗单独上传背景图（联系人打给你、你打给联系人时弹的框；通话小框不受影响，按联系人各自保存）', k: '通话 半框 背景 图片 上传 壁纸', go: ['#row-call-settings', '#call-half-bg-row'] },
{ n: '移除通话半框背景', d: '清除来电 / 去电弹窗背景图恢复默认（没设过则回落到通话背景）', k: '通话 半框 背景 移除 删除 清除', go: ['#row-call-settings', '#call-half-bg-remove'] },
{ n: '打开来电弹窗预览', d: '在通话半框里直接打开「联系人来电」时那个方形通话弹窗看看效果（非通话小框）；空闲时点任意处退出、不产生真实通话，通话中点击＝展开真实通话面板', k: '通话 来电 弹窗 半框 预览 查看 打开 展开 面板', go: ['.app[data-app="chat"]', '#more-call', '#call-view-row'] },
{ n: '通话半框背景（半框内入口）', d: '不用去设置页，在通话半框里直接上传/移除来电 / 去电弹窗的背景图，与「通话半框背景图片」同款', k: '通话 半框 背景 图片 上传 壁纸 移除', go: ['.app[data-app="chat"]', '#more-call', '#call-half-bg-edit-row'] },
{ n: '数据导出', d: '导出全部数据为备份文件；点开可选「仅聊天记录」（各桌面联系人 + 群聊，换机只搬聊天）', k: '导出 备份 数据 可选 只导出 仅 聊天记录 全部桌面', go: ['#row-export'] },
{ n: '数据导入', d: '从备份文件恢复（含预览与进度）；点开可选「仅聊天记录」（只恢复各桌面联系人与群聊）', k: '导入 恢复 数据 可选 只导入 仅 聊天记录 全部桌面', go: ['#row-import'] },
{ n: '查看存储占用', d: '按功能看本地存储占用，可清诊断记录；页内「字卡图去重入库」做字卡库瘦身', k: '存储 占用 空间 清理', go: ['#row-storage-view'] },
{ n: '修改摸鱼天数', d: '摸鱼天数＝使用网站的累计天数（当天聊天/打卡等互动记 1 天，同日不重复）；数据丢失清零后在这里手动输入原天数改回', k: '摸鱼 天数 已摸鱼 修改 恢复 找回 补回 归零 数据丢失 累计 使用', go: ['#row-fish-days'] },
{ n: '字卡库瘦身 · 字卡图去重', d: '把字卡库里的内联图片转成媒体池令牌，同一张图全库只存一份（库键大幅缩小、减轻卡顿；图片显示与发送不变）', k: '字卡 去重 瘦身 存储 图片 卡顿 体积', go: ['#row-storage-view'] },
{ n: '卡顿自检 · 一键优化（手机卡顿怎么办）', d: '手机（安卓 / iPhone）持续卡顿的原因不止一种（数据体积最常见，也还有后台保活、浏览器用法、设备本身）；哪一块最占地方因人而异，先到「查看存储」看清自己这一台。本项扫描字卡库分级并一键预热修复，不删任何数据；完整清单见本行「功能说明」', k: '卡顿 卡 很卡 优化 性能 流畅 预热 图片 聊天记录 字卡库 内存 白屏 重载 变慢 查看存储 哪一块 因人而异', go: ['#row-perf-optimize'] },
{ n: '字卡使用状态自检', d: '自定义/系统预设字卡能不能被用到，一次看清（含二级锁、各开关/概率、分组停用）', k: '字卡 自检 状态 锁 概率 停用 分组 用不了', go: ['#row-card-audit'] },
{ n: '清除本地数据', d: '清空本机应用数据（重置前请先导出备份）', k: '清除 重置 清空 恢复出厂', go: ['#row-reset'] },
{ n: '后台保活', d: '切后台保持运行（默认播放静音音频），消息不中断；会占用手机音频通道，可能影响其他 App 的声音', k: '后台 保活 运行 静音 切后台 占用 音轨 音频通道 影响 听歌 声音', go: ['#bg-keepalive'] },
{ n: '保活音频', d: '换后台保活用的音频：默认静音音频，或上传自己的音频（白噪音/助眠声等）', k: '保活 音频 静音 自定义 上传 白噪音 助眠 声音', go: ['#bg-keep-audio-btn'] },
{ n: '后台通知', d: '开后台消息提醒弹窗（自动请求权限并联动开启保活）', k: '通知 推送 提醒 弹窗 权限', go: ['#bg-notify'] },
{ n: '测试通知', d: '发一条测试通知并诊断本机通知环境', k: '通知 测试 诊断 收不到 提醒', go: ['#bg-notify-test'] },
{ n: '应用锁', d: '数字密码锁，每次打开本站需输密码，防别人偷看', k: '应用锁 密码 隐私 锁', go: ['#applock-en'] },
{ n: '应用锁安全问题', d: '设安全问题，忘记密码时用它重置密码', k: '安全问题 重置 密码 找回 应用锁', go: ['#applock-qa-en'] },
{ n: '字卡锁（未成年人保护）', d: '防未成年人模式：内置字卡全锁定，二级验证密码解锁', k: '字卡锁 未成年人 保护 锁 密码 解锁', where: '开屏公告区的「内置字卡锁定」卡，点「输入密码解锁」' },
{ n: '设备兼容诊断', d: '一键复制本机环境信息', k: '诊断 兼容 环境', go: ['#row-diagnostics'] },
{ n: '屏幕适配诊断', d: '顶部空白/底部裁切/缩放异常一键定位', k: '屏幕 适配 诊断 顶部空白 裁切', go: ['#row-screen-diag'] },
{ n: '屏幕位置设置', d: '一个面板调全部：顶部/底部/页面高度/桌面/整体位移五轴手动偏移，全屏图标偏上、整页偏移遮挡都自己调，本机永久保存', k: '屏幕 位置 设置 微调 偏移 顶部 底部 页面高度 桌面 图标 整体 位移 错位 悬空 遮挡 裁切 全屏 自己 调', go: ['#row-screen-adj'] },
{ n: '功能诊断', d: '逐个测试全部功能是否正常（约15秒）', k: '功能诊断 自检 测试', go: ['#row-func-diag'] },
{ n: '新手引导', d: '3 步上手：设置「我」和「TA」→ 添加字卡 → 开始聊天（含桌面 / 聊天两套昵称的区别；全新环境首次打开会自动弹一次）', k: '新手 引导 上手 教程 怎么开始 不会用 从哪开始 昵称 桌面 聊天', go: ['#row-guidebook'] },
{ n: '使用说明', d: '完整说明：快速开始 / 安装方式 / iPhone·iOS 限制 / 后台弹窗 / 手机卡顿 / 设备与浏览器限制 / 本站只是一个网页（批量上传图片只能选一张、通知、全屏等为什么做不到）/ 数据备份 / 常见问题', k: '使用说明 教程 帮助 安装 ios 限制 备份 常见问题 设备限制 浏览器限制 批量上传 相册 多选 通知 全屏 卡顿', go: ['#row-guide'] },
{ n: '功能介绍与许可', d: '原创声明、二传二改许可、灵感来源', k: '介绍 许可 关于 版权', go: ['#row-about'] },
{ n: '版本与更新', d: '查看当前版本、一键更新到最新（数据保留）', k: '版本 更新 升级 检查更新 新版', go: ['#row-changelog'] },
{ n: '开源与致谢', d: '代码开源 / 私人部署说明 + 灵感来源与感谢名单', k: '开源 致谢 源码 github 部署 灵感 感谢', go: ['#row-opensource'] },
{ n: '隐私与数据安全', d: '纯本地存储、无后端不上传；数据保护与备份提醒', k: '隐私 数据 安全 本地 备份 上传 收集', go: ['#row-privacy'] },
{ n: '联系作者 / 反馈', d: '作者的两个账号（小红书 / 抖音）', k: '联系 作者 账号 言序', go: ['#row-contact'] },
{ n: '会不会做成 App', d: '为什么不考虑做成 App（功能太多、Bug 更多、适配问题）', k: '做成 app 客户端 软件 下载 安装包', go: ['#row-faq-app'] },
{ n: '自己转 App 使用', d: '“链接转应用”本质是浏览器套壳；替代：安装快捷方式到桌面可用', k: '转 app 套壳 一个木函 链接转应用', go: ['#row-faq-app2'] },
{ n: '怎么添加字卡', d: '系统预设字卡是补充类；聊天/写信/朋友圈用自定义字卡添加', k: '添加字卡 公用字卡 专享字卡 自定义字卡 怎么加卡', go: ['#row-faq-addcard'] },
{ n: '全屏模式失效', d: '切后台再回来全屏会失效，怎么恢复', k: '全屏 失效 切后台 状态栏 快捷方式', go: ['#row-faq-fullscreen'] },
{ n: '系统预设字卡与功能设置', d: '建议全开使用的原因', k: '系统预设字卡 功能设置 全开 建议打开', go: ['#row-faq-preset'] }
] }
];
const CAT_ICO = [
'<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="5" r="1.7"/><circle cx="12" cy="5" r="1.7"/><circle cx="19" cy="5" r="1.7"/><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/><circle cx="5" cy="19" r="1.7"/><circle cx="12" cy="19" r="1.7"/><circle cx="19" cy="19" r="1.7"/></svg>',
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 01-2 2H8l-5 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>',
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 100 20c1.2 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.2 0-1.1.9-2 2-2h2.3A4.7 4.7 0 0022 11.5C22 6.3 17.5 2 12 2z"/><circle cx="7.5" cy="11" r=".9"/><circle cx="12" cy="7.5" r=".9"/><circle cx="16.5" cy="10.5" r=".9"/></svg>',
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 12l10 5 10-5"/><path d="M2 17l10 5 10-5"/></svg>',
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 4.6a5.5 5.5 0 00-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 10-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 000-7.8z"/></svg>',
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="8" width="19" height="10" rx="5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="12" r=".9"/><circle cx="18" cy="14" r=".9"/></svg>',
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 8.5V21h14V8.5"/></svg>',
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.5"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.5"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.5"/></svg>',
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 20V10M12 20V4M6 20v-6"/></svg>',
'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/></svg>'
];
const hubStyle = document.createElement('style');
hubStyle.textContent =
'.fhub-tabs{display:flex;gap:8px;overflow-x:auto;padding:2px 14px 8px;scrollbar-width:none}.fhub-tabs::-webkit-scrollbar{display:none}' +
'.fhub-tag{flex:0 0 auto;padding:6px 13px;border-radius:20px;font-size:12px;color:var(--muted,#666);background:rgba(0,0,0,.055);white-space:nowrap;cursor:pointer;transition:background .15s,color .15s;-webkit-tap-highlight-color:transparent}.fhub-tag:active{transform:scale(.97)}.fhub-tag.on{color:#fff;background:#111}' +
'.fhub-hot{display:flex;gap:8px;align-items:center;padding:10px 2px 0}.fhub-hot-label{flex:0 0 auto;font-size:12px;color:var(--muted,#999)}' +
'.fhub-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px 0 4px}' +
'.fhub-cat{position:relative;padding:12px;border-radius:16px;cursor:pointer;-webkit-tap-highlight-color:transparent}.fhub-cat:active{transform:scale(.97)}' +
'.fhub-cat-ico{width:36px;height:36px;border-radius:10px;background:rgba(0,0,0,.055);display:flex;align-items:center;justify-content:center;margin-bottom:9px}' +
'.fhub-cat-ico svg{width:20px;height:20px;stroke:var(--ink,#111)}' +
'.fhub-cat-name{font-size:14px;font-weight:600;line-height:1.3;padding-right:30px}' +
'.fhub-cat-n{position:absolute;top:10px;right:10px;font-size:11px;color:var(--muted,#999);background:rgba(0,0,0,.05);border-radius:10px;padding:2px 8px;font-weight:600}' +
'[data-theme="dark"] .fhub-tag{background:rgba(255,255,255,.09)}' +
'[data-theme="dark"] .fhub-tag.on{background:var(--ink,#eee);color:var(--card-bg,#1e1e1e)}' +
'[data-theme="dark"] .fhub-cat-ico{background:rgba(255,255,255,.09)}' +
'[data-theme="dark"] .fhub-cat-n{background:rgba(255,255,255,.09)}' +
'.fhub-seen-bar{display:flex;align-items:center;gap:10px;margin:10px 0 0;padding:12px 14px;border-radius:16px;background:rgba(47,111,208,.1);cursor:pointer;-webkit-tap-highlight-color:transparent}' +
'.fhub-seen-bar:active{transform:scale(.98)}' +
'.fhub-seen-t{flex:1;min-width:0;font-size:13px;font-weight:700;color:#2f6fd0;line-height:1.4}' +
'.fhub-seen-go{flex:0 0 auto;font-size:12px;font-weight:700;color:#2f6fd0}' +
'[data-theme="dark"] .fhub-seen-bar{background:rgba(47,111,208,.16)}' +
'[data-theme="dark"] .fhub-seen-t,[data-theme="dark"] .fhub-seen-go{color:#8fb4ef}' +
'.fhub-badge{display:inline-block;margin-top:4px;margin-right:6px;font-size:11px;font-weight:700;color:#2f6fd0}' +
'[data-theme="dark"] .fhub-badge{color:#8fb4ef}';
document.head.appendChild(hubStyle);
const body = document.getElementById('fhub-body');
const page = document.getElementById('page-featurehub');
if (!body || !page) return;
const tags = document.getElementById('fhub-tags');
const input = document.getElementById('fhub-search');
const empty = document.getElementById('fhub-empty');
const ARROW = '<div class="arrow"><svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg></div>';
function entryRow(it) {
const row = document.createElement('div');
row.className = 'set-row';
row.innerHTML = '<div class="txt">' + it.n + '<span class="sub">' + it.d + '</span></div>' + ARROW;
row.addEventListener('click', () => jump(it));
return row;
}
function groupBlock(grp) {
const wrap = document.createElement('div');
const title = document.createElement('div');
title.className = 'gs-title';
title.textContent = grp.g;
const card = document.createElement('div');
card.className = 'set-group glass';
grp.items.forEach(it => card.appendChild(entryRow(it)));
wrap.appendChild(title);
wrap.appendChild(card);
wrap.style.display = 'none';
return wrap;
}
const FREQ_KEY = 'xy-home-v2:fhub-freq';
const HOT_N = 4;
const home = document.createElement('div');
const hot = document.createElement('div');
hot.className = 'fhub-hot';
home.appendChild(hot);
const byName = {};
HUB.forEach(grp => grp.items.forEach(it => { if (!byName[it.n]) byName[it.n] = it; }));
let freq = {};
function renderHot() {
const names = Object.keys(freq).filter(n => byName[n] && freq[n] > 0)
.sort((a, b) => freq[b] - freq[a]).slice(0, HOT_N);
hot.style.display = names.length ? '' : 'none';
hot.innerHTML = names.length ? '<span class="fhub-hot-label">常用</span>' : '';
names.forEach(nm => {
const it = byName[nm];
const c = document.createElement('div');
c.className = 'fhub-tag';
c.textContent = it.n;
c.addEventListener('click', () => jump(it));
hot.appendChild(c);
});
}
function loadFreq() {
try { freq = JSON.parse(localStorage.getItem(FREQ_KEY)) || {}; } catch (e) { freq = {}; }
renderHot();
if (typeof window.idbGet === 'function') {
try { window.idbGet(FREQ_KEY).then(v => { if (v && typeof v === 'object' && Object.keys(v).length) { freq = v; renderHot(); } }).catch(() => {}); } catch (e) {}
}
}
function bumpFreq(it) {
freq[it.n] = (freq[it.n] || 0) + 1;
try { localStorage.setItem(FREQ_KEY, JSON.stringify(freq)); } catch (e) { /* 存储满不影响跳转 */ }
if (typeof window.idbSet === 'function') { try { window.idbSet(FREQ_KEY, freq).catch(() => {}); } catch (e) {} }
renderHot();
}
renderHot();
loadFreq();
const grid = document.createElement('div');
grid.className = 'fhub-grid';
HUB.forEach((grp, gi) => {
const tile = document.createElement('div');
tile.className = 'fhub-cat glass';
tile.innerHTML = '<div class="fhub-cat-n">' + grp.items.length + '</div>' +
'<div class="fhub-cat-ico">' + (CAT_ICO[gi] || '') + '</div>' +
'<div class="fhub-cat-name">' + grp.g + '</div>';
tile.addEventListener('click', () => { if (input) input.value = ''; setHubView(gi); });
grid.appendChild(tile);
});
home.appendChild(grid);
body.appendChild(home);
let view = 'home';
const SEEN_KEY = 'xy-home-v2:fhub-seen';
let seen = {};
let seenReady = false; // IDB 为准（同 fhub-freq 口径）：回填完成前名单可能偏多，不闪存量假数字
const MARK_BY_APP = {}, MARK_BY_ID = {};
let inUnseen = false; // #937 unseen 视闩：横幅点开置位；视图被复位（切页/退出）而闩仍在时跟随重建
function setHubView(v) { inUnseen = false; view = v; update(); }
HUB.forEach(grp => grp.items.forEach(it => {
const go = it.go || [];
const sel = (go.length > 1 ? go[go.length - 1] : go[0]) || '';
if (!sel || it.__seenIds) return;
it.__seenIds = true; // 闩在同一条目上：防自身重复登记；多条目共用一个选择器时各进名单（点了同一入口都算到达）
if (sel.indexOf('[data-app=') >= 0) {
const q = /"([^"]+)"|'([^']+)'/;
const v = q.exec(sel.slice(sel.indexOf('[data-app=')));
const app = v ? (v[1] || v[2]) : '';
if (app) (MARK_BY_APP[app] = MARK_BY_APP[app] || []).push({ g: grp.g, n: it.n });
} else if (/^#[A-Za-z][\w-]*$/.test(sel)) {
(MARK_BY_ID[sel.slice(1)] = MARK_BY_ID[sel.slice(1)] || []).push({ g: grp.g, n: it.n });
}
}));
function bumpSeen(names) {
if (!seenReady) return; // 等 IDB 合并后再写，防 LS 残值覆盖更全的 IDB 快照
let touched = 0;
names.forEach(o => { if (!seen[o.n]) { seen[o.n] = Date.now(); touched++; } });
if (!touched) return;
try { localStorage.setItem(SEEN_KEY, JSON.stringify(seen)); } catch (e) { /* 存储满不影响提醒 */ }
if (typeof window.idbSet === 'function') { try { window.idbSet(SEEN_KEY, seen).catch(() => {}); } catch (e) {} }
renderSeen();
}
function loadSeen() {
try { seen = JSON.parse(localStorage.getItem(SEEN_KEY)) || {}; } catch (e) { seen = {}; }
const ready = () => { seenReady = true; renderSeen(); };
if (typeof window.idbGet === 'function') {
try {
window.idbGet(SEEN_KEY).then(v => {
if (v && typeof v === 'object') { Object.keys(v).forEach(k => { if (!seen[k]) seen[k] = v[k]; }); }
ready();
}).catch(ready);
} catch (e) { ready(); }
}
setTimeout(ready, 1500); // idbGet 挂起时静默（fhub-freq 同款口径）：兜底用 LS 初值解锁，幂等
}
function unseenList() {
if (!seenReady) return [];
const out = [];
HUB.forEach(grp => { const items = grp.items.filter(it => !seen[it.n]); if (items.length) out.push({ g: grp.g, items }); });
return out;
}
document.addEventListener('click', e => {
try {
const t = e.target;
if (!t || !t.closest) return;
const app = t.closest('[data-app]');
if (app) { const l = MARK_BY_APP[app.dataset.app]; if (l) bumpSeen(l); return; }
const byId = t.closest('[id]');
if (byId) { const l = MARK_BY_ID[byId.id]; if (l) bumpSeen(l); }
} catch (err) {}
}, true);
const seenBar = document.createElement('div');
seenBar.className = 'fhub-seen-bar';
seenBar.id = 'fhub-seen-bar';
seenBar.innerHTML = '<div class="fhub-seen-t"></div><div class="fhub-seen-go">去看看 →</div>';
seenBar.style.display = 'none';
seenBar.addEventListener('click', () => { if (input) input.value = ''; inUnseen = true; view = 'unseen'; update(); });
home.insertBefore(seenBar, grid);
const hubRow = document.getElementById('row-featurehub');
function renderSeen() {
const un = unseenList();
const n = un.reduce((s, g) => s + g.items.length, 0);
if (inUnseen && !n) inUnseen = false; // 名单清零＝自动退出未试视图
seenBar.style.display = (n && view !== 'unseen' && !inUnseen) ? '' : 'none';
seenBar.querySelector('.fhub-seen-t').textContent = '还没试过：' + n + ' 个功能';
if (hubRow) {
let b = hubRow.querySelector('.fhub-badge');
if (n) {
if (!b) { b = document.createElement('span'); b.className = 'fhub-badge'; const txt = hubRow.querySelector('.txt'); if (txt) txt.insertBefore(b, txt.querySelector('.sub') || null); }
b.textContent = n + ' 个没试过';
} else if (b) b.remove();
}
if (view === 'unseen' && inUnseen) update(); // 名单在视闩期间变化（点掉一条）→ 就地重建过滤列表
else if (view === 'unseen') setHubView('home'); // 名单清零 → 退出过滤视图（否则系统返回手势会退回这张过期空列表）
}
const groups = [];
let built = false;
function ensureBuilt() {
if (built) return; // 幂等：切回重进不再重建
built = true;
HUB.forEach(grp => groups.push(groupBlock(grp)));
groups.forEach(el => body.appendChild(el));
update(); // 首建后按当前视图（home）落一次显隐，横幅/角标同步
}
if (tags) {
[['首页', 'home']].concat(HUB.map((g, i) => [g.g, i])).forEach((pair) => {
const d = document.createElement('div');
d.className = 'fhub-tag';
d.textContent = pair[0];
d.addEventListener('click', () => { if (input) input.value = ''; setHubView(pair[1]); });
tags.appendChild(d);
});
}
function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ''); }
function cardRows(gi) {
const card = groups[gi] ? groups[gi].querySelector('.set-group') : null;
return card ? Array.prototype.slice.call(card.children) : [];
}
let seenWraps = []; // #937 unseen 视图的动态容器：每次 update 先整体移除再按视图重建/复位
function update() {
if (empty) empty.hidden = true;
seenWraps.forEach(el => el.remove());
seenWraps = [];
const q = input ? norm(input.value) : '';
if (q) {
if (home) home.style.display = 'none';
if (tags) tags.style.display = 'none';
let hits = 0;
const raw = input ? input.value : '';
const terms = window.mochiSearch ? window.mochiSearch.terms(raw) : raw.trim().toLowerCase().split(/\s+/);
const kwRaw = raw.trim();
HUB.forEach((grp, gi) => {
let gHit = 0;
const card = groups[gi] ? groups[gi].querySelector('.set-group') : null;
if (card && !card.__fhubOrder) card.__fhubOrder = Array.prototype.slice.call(card.children);
const base = (card && card.__fhubOrder) || cardRows(gi);
const rankByRow = new Map();
grp.items.forEach((it, ii) => {
const hay = norm(it.n + it.d + (it.k || '') + (it.g || ''));
const show = terms.every(w => hay.indexOf(w) >= 0);
const el = base[ii];
if (el) el.style.display = show ? '' : 'none';
if (show) { gHit++; hits++; rankByRow.set(ii, window.mochiSearch ? window.mochiSearch.rank(it.n, kwRaw) : 2); }
});
if (card && card.__fhubOrder) {
card.__fhubOrder
.map((el, ii) => ({ el, ii, rk: rankByRow.has(ii) ? rankByRow.get(ii) : 9 }))
.sort((a, b) => a.rk - b.rk || a.ii - b.ii)
.forEach(o => card.appendChild(o.el));
}
if (groups[gi]) groups[gi].style.display = gHit ? '' : 'none';
});
if (empty) empty.hidden = hits > 0;
return;
}
if (view === 'unseen') {
if (home) home.style.display = 'none';
if (tags) tags.style.display = 'none';
groups.forEach(el => { el.style.display = 'none'; });
const un = unseenList();
let lastCard = null;
un.forEach(gr => {
const wrap = document.createElement('div');
const title = document.createElement('div');
title.className = 'gs-title';
title.textContent = gr.g + '（' + gr.items.length + ' 个没试过）';
const card = document.createElement('div');
card.className = 'set-group glass';
gr.items.forEach(it => card.appendChild(entryRow(it)));
wrap.appendChild(title);
wrap.appendChild(card);
body.appendChild(wrap);
seenWraps.push(wrap);
lastCard = card;
});
if (empty) empty.hidden = !!lastCard;
return;
}
Array.prototype.forEach.call(body.querySelectorAll('.set-row'), r => { r.style.display = ''; });
groups.forEach((el) => {
const card = el ? el.querySelector('.set-group') : null;
if (card && card.__fhubOrder) card.__fhubOrder.forEach(node => card.appendChild(node));
});
if (home) home.style.display = view === 'home' ? '' : 'none';
if (tags) {
tags.style.display = view === 'home' ? 'none' : '';
Array.prototype.forEach.call(tags.children, (t, i) => t.classList.toggle('on', i - 1 === view));
}
groups.forEach((el, i) => { el.style.display = i === view ? '' : 'none'; });
renderSeen(); // #937：回首页/切组时横幅按当前 view 复位显隐
}
if (input) input.addEventListener('input', update);
function toast(msg) {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg; t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer); t._timer = setTimeout(() => { t.className = 'cc-toast'; }, 2400);
}
function jump(it) {
if (it.go && it.go.length) {
try {
const fireSel = function (sel2) { const el2 = document.querySelector(sel2); if (el2 && typeof el2.click === 'function') { el2.click(); return true; } return false; };
if (!fireSel(it.go[0])) { toast('「' + it.n + '」的位置：' + (it.where || it.g) + '（入口暂不可达，如有需要请在对应页面寻找）'); return; }
bumpFreq(it); bumpSeen([{ g: it.g, n: it.n }]);
const crossPage = it.go.length > 1 && it.go[0].indexOf('[data-app=') >= 0;
it.go.slice(1).forEach(function (sel2, k2) {
if (crossPage) { setTimeout(function () { try { fireSel(sel2); } catch (e2) {} }, 350 + k2 * 120); }
else { try { fireSel(sel2); } catch (e2) {} }
});
} catch (e) { /* 落到位置提示 */ toast('「' + it.n + '」的位置：' + (it.where || it.g) + '（入口暂不可达，如有需要请在对应页面寻找）'); }
return;
}
toast('「' + it.n + '」的位置：' + (it.where || it.g));
bumpSeen([{ g: it.g, n: it.n }]);
}
let hubFrom = 'setting';
function openHub(from, kw) {
ensureBuilt(); // #1452 阶段 A：首次打开才建目录行（幂等；已建则空转）
document.querySelectorAll('.page').forEach(p => { p.hidden = true; });
page.hidden = false;
hubFrom = from;
if (input) input.value = kw ? String(kw) : '';
setHubView('home');
if (kw && input) { try { input.focus(); } catch (e) {} }
}
const back = document.getElementById('fhub-back');
if (back) {
back.addEventListener('click', () => {
document.querySelectorAll('.page').forEach(p => { p.hidden = true; });
const target = document.getElementById(hubFrom === 'desktop' ? 'page-phone' : 'page-setting');
if (target) target.hidden = false;
});
}
const row = document.getElementById('row-featurehub');
if (row) row.addEventListener('click', () => openHub('setting'));
window.mochiFeatureHubOpen = function (kw) { openHub('setting', kw); };
window.mochiHubItemsFor = function (sels) {
try {
const want = Array.isArray(sels) ? sels : [sels];
const out = [];
HUB.forEach(function (g) {
(g.items || []).forEach(function (it) {
const go = it.go || [];
for (let i = 0; i < want.length; i++) {
if (want[i] && go.indexOf(want[i]) >= 0) {
out.push({ g: g.g, n: it.n, d: it.d, go: go.slice(), where: it.where || '' });
return;
}
}
});
});
return out;
} catch (e) { return []; }
};
{
if (!page.hidden) ensureBuilt();
else {
const mo = new MutationObserver(function () {
if (page.hidden) return;
mo.disconnect(); // 只跑一次
ensureBuilt();
});
mo.observe(page, { attributes: true, attributeFilter: ['hidden'] });
}
}
loadSeen();
update();
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("feature-hub.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("feature-hub.js"); try { console.error("[JS] feature-hub.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[feature-hub.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/settings-help.js ===== */
(function () { try {
(function () {
var DESC = [
{ sel: '#sf-group-chat-row', name: '开启群聊', d: '开启后桌面出现「群聊」入口，可新建群聊、邀请联系人一起聊天（同时桌面占卜图标会收进隐藏池——第一页留给群聊入口，需要用占卜时走 设置 → 工具 → 占卜，与点桌面图标等效；若在桌面装修里手动固定过占卜则不受影响）。\n默认：关闭。\n影响范围：全局，所有桌面/联系人共用；关闭只是隐藏入口，已有群聊数据保留。' },
{ sel: '#sf-night-mode-row', name: '夜间免打扰模式', d: '开启后只在夜里 22:00–次日 07:00 生效：这段时间内只拦「TA 主动发起」的打扰——不再主动发消息（拍一拍、邀请、主动查岗等同一条链一并暂停）、不自动发互动卡 / 查岗卡、不自动换头像换昵称、不自动换位 / 送礼 / 发朋友圈动态，也不主动打来电话，其他桌面也不会跨桌面查岗 / 求聊天 / 来电。时段外（07:00–22:00）行为完全不变，进出时段自动切换、无需手动操作。\n默认：关闭（要整夜勿扰 / 免打扰时再打开）。\n机制：你自己发的消息与 TA 对你的回复照常即时送达（夜里也能正常聊天，提示音照旧）；你当刻操作引发的回执与账目（你玩游戏的战绩、红包领取 / 退回、通话记录、存钱罐、决定结果）与你点开的功能（手动查岗、继续说、让TA邀请我）一律放行，不受限。被拦的换头像 / 换位等定时动作当次不计时，7:00 后自动补上，不会丢也不会堆成一堆。本项是全站共用的一个总闸，所有桌面一起生效（不随联系人区分），切换后立刻生效。\n影响范围：TA 主动消息 / 自动互动卡 / 自动换头像换昵称 / 自动换位 / 自动送礼 / 朋友圈自动动态 / 主动来电 / 跨桌面查岗 / 跨桌面求聊天 / 跨桌面来电；聊天记录、字卡、桌面设置等数据不受影响。\n行下小字会显示当前状态并自动刷新：「开启 · 当前生效中（22:00–7:00）」＝此刻正处夜间时段；「开启 · 当前不在夜间时段」＝已开启，到 22:00 才起作用。\n名称：本项原名「夜间模式」——旧叫法容易被当成「深色模式」（夜里把界面调暗），它管的其实是夜里别让 TA 主动来打扰，故更名。' },
{ sel: '#row-theme-mode', name: '深色模式', d: '切换全站主题。\n点击选择：「关闭」=浅色、「已开启」=深色、「跟随系统」=随手机系统明暗自动切换。\n默认：浅色。\n影响范围：全局所有页面，不随桌面区分。' },
{ sel: '#row-appearance', name: '手机桌面美化', d: '进入桌面美化子页：主题配色、壁纸、图标、字号、圆角、桌面组件等的总入口。\n美化页最上方那条「边看边调（即时生效）」＝边改边看的调色条：点开是底部抽屉（颜色 / 尺寸 / 背景 / 图标 / 底部栏 五个分区，改哪个当场见效，不用来回翻设置）。\n新增（#1008）：抽屉的标题行可以按住往上拖，把它挪到不挡视线的地方（会话内记住位置；拖回底部附近会自动吸附回去）；它默认停在底部导航之上，所以开着它也能点底部导航去别的页面接着调。抽屉里的「收起」只折叠控件区、标题行留着，点标题行上的「展开」回来。\n新增（#769）：底部导航栏也能美化——首页/字卡/设置三个按钮可各自上传图标图片（可调图片透明度、更换或恢复默认），整条栏可调背景/整栏透明度、底色、圆角、模糊、图标大小；在「边看边调 → 底部栏」分区或设置页「底部导航栏」组操作。\n影响范围：子页内多数美化项按联系人桌面独立保存（每个桌面可不同）。\n本行只是入口，不改变任何设置。' },
{ sel: '#row-entry-cjian-first', name: '打开时先进入此间', d: '开启后，每次打开应用先进入「此间」；看完此间返回时弹出「选择本次进入的桌面」页，由你决定这次进入哪个联系人桌面。\n默认：关闭。\n影响范围：全局设置，不随桌面区分。\n用法：在此间里点某位梦角的【去找TA】＝直接进入 TA 的桌面（跳过选择页）；点左上角返回则弹出选择页。\n注意：一旦在下面设置了「默认进入的桌面」，本项会被取代（自动关闭并置灰），因为默认桌面已决定每次进入哪个桌面；把默认桌面设为「关闭」即可恢复本项。' },
{ sel: '#row-entry-show-list', name: '打开时显示联系人列表', d: '开启后，每次打开应用直接列出全部联系人 / 桌面，点其中一位即进入 TA 的桌面。\n默认：关闭。\n影响范围：全局设置，不随桌面区分。\n与「打开时先进入此间」的区别：本项不经过此间，打开即出列表；两者同时开启时以「先进入此间」为准（此间看完后同样会出这份列表）。\n注意：一旦在下面设置了「默认进入的桌面」，本项会被取代（自动关闭并置灰）；把默认桌面设为「关闭」即可恢复。' },
{ sel: '#row-entry-default-contact', name: '默认进入的桌面', d: '设置后，每次打开应用直接进入所选联系人桌面。\n默认：关闭（不设置，沿用上次所在的桌面）。\n影响范围：全局设置，不随桌面区分。\n取代关系：本项开启时会自动关闭并禁用「打开时先进入此间」和「打开时显示联系人列表」——默认桌面已决定每次进入哪个桌面，不再需要每次选择；把本项设为「关闭」即可恢复这两项。\n注意：所选桌面被删除时会自动退回「关闭」并恢复上述两项。' },
{ sel: '#row-general', name: '回复设置', d: '进入回复设置页：调整 TA 的回复速度、连发条数、撤回 / 已读不回 / 拍一拍等行为概率，以及「聊天触发概率总档」和各分类概率。\n影响范围：页内参数按联系人桌面独立保存。\n本行只是入口。' },
{ sel: '#row-call-settings', name: '通话设置', d: '进入通话设置页：来电频率、接听 / 挂断触发概率、通话界面背景等。\n影响范围：页内概率按联系人桌面独立保存。\n本行只是入口。' },
{ sel: '#row-sfx-settings', name: '音效设置', d: '进入音效设置页：来电铃声、收件音、发送音，可选用内置音效或上传自定义音频。\n默认：全部静音（不播放），需进页主动选择。\n影响范围：音效按联系人桌面独立保存。\n本行只是入口。' },
{ sel: '#row-featurehub', name: '功能大全', d: '进入功能大全：全应用功能索引，支持搜索、点条目直达对应页面或设置。\n本行只是入口，不改变任何设置。' },
{ sel: '#applock-en', name: '应用锁', d: '开启后每次打开本站需输入 4–6 位数字密码，防止别人拿手机直接偷看聊天记录。\n默认：关闭。开启时若未设密码会引导设置，关闭需验证密码。\n影响范围：全局生效、不随桌面区分。\n注意：数据存在本机，此锁防日常偷看，防不了懂技术的人读取本机数据。' },
{ sel: '#applock-qa-en', name: '开屏问答门', d: '首次答对问答题后本机永久放行（不再重复询问），可不设数字密码单独使用。\n默认：真机开启（自动化测试环境除外）。\n机制：关闭需密码或暗号验证，防旁人顺手关掉；锁屏时输入暗号可让本机永久跳过问答层。\n影响范围：全局生效。' },
{ sel: '#bg-keepalive', name: '后台保活', d: '开启后页面切到后台时用一段「静音音频」+ 屏幕唤醒锁维持运行，TA 的消息与定时事件不中断。\n\n【它只是这个网页的「保活」，没有别的意思】保活的对象就是本页这个浏览器网页本身——让它在切到后台时不被系统冻结，TA 的消息才照常产生。它不安装任何东西、不在系统后台常驻、不读取手机里的其他数据、不联网上传、也不会开机自启；关掉本开关或关掉页面即彻底结束，不改动手机 / 系统的任何设置。\n\n【为什么会影响其他 App 的声音】保活靠的就是让网页在后台持续播放一段音频（手机系统据此认为页面仍在运行、不冻结）。而手机同一时间通常只允许一路音频占用音频通道：开着保活时，其他 App 的音频会受影响（例如听歌音量变小）。\n\n【别的 App 刷视频/听音乐会把保活截断】别的 App 出声（刷视频、听歌、看视频号）会把保活音频暂停＝保活失效：安卓按 5 秒→10 秒→…最长 1 分钟的退避节奏尝试恢复；iPhone 上不回抢（避免反复截停对方的视频/音乐），回本页才恢复。被截断期间页面可能被系统冻结＝后台消息收不到、后台弹窗不弹。\n\n【后台挂久了会失效】系统省电/内存策略会把挂久的页面冻结甚至丢弃重载（Edge「睡眠标签页」/Chrome「内存节省程序」默认约 30 分钟丢弃一次，表现＝「回来时页面自己刷新了」）。失效后请彻底关闭网页重新打开，再把「后台保活」「后台弹窗」开关重新打开；想推迟失效：平时从浏览器标签页打开本站的，可在浏览器设置把本站加入「永不睡眠 / 始终保持活动」名单；已添加到主屏幕 / 桌面的本站是独立应用，那两个标签页开关管不到它——该去 系统设置 → 应用 → 本浏览器 → 省电里选「无限制 / 允许后台活动」，并在最近任务里把本站锁定（详见 使用说明第 11 节）。\n\n【开着保活时不会在后台自动换新版】换新版要重载页面、而重载会把后台运行打断——所以开着「后台保活」或「后台通知」时，应用不会在后台自己刷新：顶部出现「检测到新版本」条时，由你自己挑时间点「刷新使用新版」（不点也不影响使用，下次彻底关闭网页重开会自然换到新版）。这是刻意的设计，不是更新坏了。\n\n【这是手机 / 浏览器的限制，不是 bug】任何网页想后台保活都绕不开；不需要后台收消息时，关掉本开关，其他声音立刻恢复正常。\n\n【什么情况才算 bug】关掉保活后本页仍发出异常声音（电流声 / 嗡鸣 / 嘟嘟声），或开着保活时本页声音异常——那才是 bug，请带机型 + 浏览器反馈。\n\n默认：关闭。\n机制：播放音乐时会短暂让位，音乐结束后自动恢复；开启「后台通知」时会自动一并开启本项（但若你手动关过本开关，就保持你的选择、不会再被自动打开）。\n影响范围：全局生效。\n注意：关掉它＝后台不再产生消息，「后台弹窗」也就收不到；页面后台常驻会耗电、也可能发热，不用时建议关闭。\n用的哪段音频见下一行「保活音频」，那段音频走哪条通道（会不会压低别的 App 的声音）见「保活不抢其他 App 的声音」。' },
{ sel: '#bg-keep-audio-btn', name: '保活音频', d: '选择后台保活播放哪段音频（点右侧按钮切换）。\n· 默认静音音频：内置生成、近乎无声，最省事，推荐。\n· 自定义音频：上传自己的音频（白噪音 / 助眠声，或一段更彻底的静音文件），按原音量循环播放。\n\n注意：默认静音音频走下一行「保活不抢其他 App 的声音」那条通道，不再占用手机音频通道；一旦你上传了自定义音频（那是你要出声放的），它仍按媒体通道循环播放，会占用手机音频通道、可能影响其他 App 的声音；后台保活关闭时不会播放。\n影响范围：全局生效，所有桌面共用同一段音频。' },
{ sel: '#bg-keep-noduck', name: '保活不抢其他 App 的声音', d: '作用：决定保活那段近无声音频「从哪条通道出声」。\n· 开（默认）＝走「站内音效」那条通道：页面照样持续出声、系统照样不冻结它，但不再向手机声明「本站正在放媒体」——你在别的 App 听歌 / 看视频时不会被本站压低音量，切进切出也不再忽响忽轻。代价：通知栏那条「Mochi 后台保活」媒体横幅不再出现（那条横幅本身就是那次音频通道的占用）。\n· 关＝回到老路：<audio> 媒体元素常播＋通知栏媒体横幅，个别只认这条横幅豁免的浏览器后台收消息更稳，但会压低其他 App 的音量。\n· 上传了自定义保活音频时本开关不参与——那是你要出声放的东西，恒走媒体通道。\n背景：任何持续播放的音频都会占用手机音频通道，这是通道性质、不是某个机型的问题；两条路都留着，按你的体验选。\n默认：开启。\n影响范围：全局生效。\n怎么确认当前走的是哪条：设置→查看诊断→【保活现场】的「锚=」那一格（媒体元素(占媒体通道) / WebAudio(不占媒体通道)）。' },
{ sel: '#bg-notify', name: '后台通知（后台弹窗）', d: '作用：页面切到后台（含锁屏、切到别的应用）时，TA 发来新消息就用系统通知弹横幅，不用一直守着聊天页。\n默认：关闭。\n机制：开启会请求系统通知权限，授权成功后自动联动开启「后台保活」（你手动关过保活则不会替你打开，只提示）；开关只记「你想不想要」，不会因为一次权限读数被自动关掉：权限没到位时开关保持开着＋行下标红说明缺哪一步，允许后自动生效（不用再点第二次开关）；需 HTTPS 环境。权限「还没决定」时（弹窗挂着没点、或直接切走了）开关会保持开启并提示你去允许——这时通知还不会来，允许后自动生效，不用再点第二次开关。\n影响范围：全局生效（不随桌面区分）。\n\n—— 后台弹窗 · 使用说明 ——\n【它是什么】「后台弹窗」＝页面还在后台运行时，TA 发消息弹系统通知（锁屏、通知栏也能看到）。消息和内容都在本机生成，不联网、不上传。\n【开启步骤（安卓 / 电脑）】① 用安卓或电脑上的 Chrome / Edge（Chromium 内核），并且是 https:// 打开（GitHub Pages 地址本身就是 HTTPS）——小米 / vivo / OPPO 等自带浏览器、UC、夸克没有通知能力，开不起来；② 地址栏左侧图标 → 网站设置 → 通知 → 允许（首次打开本开关时也会弹一次授权；没弹授权框、或被静默拒绝，多半是 Chrome 对授权框反复弹过的站自动挡——可在 地址栏左侧图标 → 权限 → 通知 里改「允许」，或 Chrome ⋮ → 设置 → 网站设置 → 通知 → 「添加网站例外」→ 输入本站网址；此权限与「经期提醒」共用）；③ 以上都改了仍不弹＝Chrome 对本站的自动屏蔽无法解除，换 Edge / 电脑打开本站即可（聊天记录在 设置 → 通用 导出 / 导入 迁移）；③ 打开本开关——它会自动把「后台保活」一起打开（TA 的消息由页面定时器产生，页面在后台被冻结就没消息可弹）；④ 手机 系统设置 → 应用 → 浏览器 → 通知：允许；小米 / HyperOS 等系统还要在「通知类别」里打开「在屏幕上方显示 / 悬浮通知」，否则只进通知栏、不弹横幅；⑤ 系统省电 / 后台管理里不要把该浏览器设成「限制后台运行」。\n【怎么确认通了】点右边「测试」＝两段自测：第一段当场列出开关 / 通知权限 / 后台保活（含锚点）/ 后台服务（Service Worker）的真实读数，并真发一条测试通知、回读系统通知队列，卡在哪一环直接写在结果里，不再被网络拖时间；第一段通了会接着请你测第二段（后台阶段）——点「现在测（切后台）」后按 Home 把页面切到后台（可锁屏），页面会在后台 5 秒后自动再发一条，回到本页出结论并问你看没看到（屏幕上方横幅网页读不到，只能由你确认）。\n【收不到怎么办】① iPhone / iPad：Safari 标签页里没有网页通知能力，本开关在那里开不起来（不是网站坏了）。要 Safari 分享菜单 →「添加到主屏幕」，之后从桌面图标打开本站——那边 Notification 在场、可以授权、能弹系统通知（设置→信息诊断 里【保活现场】写「通知=开/granted」「最近通知通道=sw」就是这个形态）。装在 iPhone 上也仍要靠「后台保活」把页面撑住：iOS 不给网页推送服务端，应用被系统收回后不保证弹。这期间请靠「桌面消息弹窗」的应用内横幅，切回应用时还会提示「你不在的时候收到 N 条新消息」；② 后台得先「有消息」：TA 的聊天消息按「主动发送」的间隔 + 概率随机产生，关掉主动发送、或开着免打扰（应用内档位，主动发送被弱化到最长 3 小时一次），后台就没有东西可弹；开着「夜间免打扰模式」（原「夜间模式」）时 22:00–7:00 整段不主动发消息，后半夜本来就没东西可弹；③ 刚切到后台的 15 秒内不发通知（多半是你刚看完的消息在补触发）；④ 内容去重：与最近 5 分钟聊过、最近 2 分钟弹过、或你刚在前台看过的同一条内容不会重复弹（TA 字卡重复率高，同一句被吞掉属正常，不是坏了）。⑤ 手机开了勿扰 / 免打扰（系统层压制）：安卓的「勿扰 / 免打扰」、iPhone 的「专注模式」（勿扰·睡眠·驾驶·工作）会把所有应用的通知静默收进通知栏——屏幕上方不弹横幅，而网页读不到这个状态，所以「测试」体检全绿、通知真发出去了，你可能还是什么都没看到。一步自查：下拉通知栏看那条测试通知在不在，在＝被系统压住，关掉勿扰或在勿扰设置里把本浏览器（或桌面上的 Mochi）加进「允许的应用 / 例外」。同一族还有三处：通知被长按成「静默 / 减少干扰」或浏览器「网站通知」那一类被单独关掉、锁屏设成「隐藏通知内容」（只有解锁后通知栏里才有）、iPhone 开过「定时推送摘要」（通知攒到点才出现）。电脑端＝Windows「请勿打扰 / 专注助手」、macOS「专注模式」。别和本站自己的两个档搞混：回复设置里的「免打扰」与「夜间免打扰模式」管的是有没有消息可弹，本条的系统勿扰管的是有消息也弹不出来——它在手机系统设置里，网页读不到、也替你关不掉。\n【挂久了会失效】后台弹窗跟着保活走：保活被截断（别的 App 刷视频/听歌占用音频通道）或页面被系统冻结/丢弃重载（挂后台太久；Edge「睡眠标签页」/Chrome「内存节省程序」约 30 分钟；手机内存紧张时更快——本页越重，几分钟也可能被丢）时，后台弹窗一起停摆。其实被回收后只是回到本页时自动重载一遍：开关会自动恢复，「后台保活」在你碰一下页面时就自动接上，聊天记录都在本机不会丢。\n【止住回收最有效的一步】先去 系统设置 → 应用 → 你用的浏览器（或已加到桌面的「Mochi」）→ 省电 / 电池策略，选「无限制 / 允许后台活动」，再在最近任务里把本站锁定、别横向划掉。⚠ 只关 Edge「睡眠标签页」/ Chrome「内存节省程序」往往白忙活：那两个只管浏览器里的标签页，已添加到主屏幕 / 桌面的本站是独立应用，改那里管不到它（设置→信息诊断 里「被系统回收过 N 次」一直涨就是没改对地方）。再把 设置→查看存储 里最占地方的两项清一清（页越轻越不容易被丢）。想再加一层保险：把本站添加到桌面图标并开启「离线消息提醒」——页面被回收甚至全部关掉后，浏览器也会定时唤醒弹一条。\n【和「离线消息提醒」的区别】两者完全独立、互不影响：后台弹窗＝页面还在后台时 TA 发消息弹通知（本开关 + 后台保活 + 通知权限）；离线消息提醒＝页面全部关掉后，浏览器隔几小时唤醒一次、随机抽一条想念文案弹通知（仅安卓 / 电脑上的 Chrome、Edge 且添加到主屏幕）。不开哪一个都不影响另一个。\n【代价】开启后页面会在后台持续运行，比较耗电、也可能发热，不需要时回本页关掉；通知会在锁屏 / 通知栏显示消息内容，介意就到系统设置里关掉本应用通知。' },
{ sel: '#sf-edge-guard', name: '全屏边缘防误触', d: '全屏时在屏幕左右边缘加一层拦截，尽量挡住国产浏览器自带的边缘上/下滑（调音量/亮度）手势。\n默认：关闭。\n机制：仅在进入全屏时生效；对系统级手势可能无效，最可靠仍是浏览器设置里关闭边缘滑动调节。\n影响范围：按联系人桌面独立保存。' },
{ sel: '#bg-notify-nodedup', name: '通知逐条弹（关闭去重）', d: '作用：打开后联系人每条消息都单独弹一条系统通知，不做内容去重——字卡重复率高、连发多条时也能逐条看到。\n默认：关闭（连发内容相同或近期弹过的消息只弹一条，防同句连轰）。\n机制：只影响系统通知的弹与不弹；聊天记录、未读角标、「你不在的时候收到 N 条」汇总都不受影响。\n两类仍不弹（那不是新消息）：① 切后台头 15 秒内的旧内容；② 页面被系统冻结/重载后重放的旧消息。\n代价：开启后同句可能连环弹，略吵，按需开。' },
{ sel: '#desk-msg-en', name: '桌面消息弹窗', d: '开启后，不在聊天页时 TA 发来新消息会在桌面顶部弹出消息横幅。\n默认：开启。\n影响范围：按联系人桌面独立保存；关闭后仅在聊天页内看到消息，不再弹横幅。\n注意：这是「应用内横幅」，不是系统通知——它只在这个页面还活着的时候弹（iPhone / iPad 的 Safari 标签页形态拿不到系统通知，只能靠它看后台消息；装到主屏幕的独立应用形态两边都能用）；页面切回前台时还会提示「你不在的时候收到 N 条新消息」。' },
{ sel: '#sf-checkin-row', name: '寻踪（TA 的日常）', d: '作用：寻踪功能的总开关——TA 的日常（在哪里 / 在做什么 / 想对你说）随机刷新与推送的总闸。\n默认：开启。\n关闭后（显示「已禁用：联系人无法再触发更新日常」）：日常不再自动生成、不再往聊天推「更新了一条日常 / 日常内容 / 提醒你来寻踪」，也不写新的寻踪记录；聊天「更多功能」里的寻踪、点聊天顶部 TA 头像弹出的寻踪半框两个入口收起。\n桌面【寻踪】图标不收起：点进去寻踪页照常打开，页顶写明这条已禁用，下面停的是关闭前的最后一次日常；页里的「TA在身边 · 位置感知」是独立功能、不受本开关影响照常可用（位置面板的入口就住在这页与那个半框里，把页面一起关掉会让人找不到位置）。\n与概率的区别：字卡库里的「寻踪日常发送到聊天」概率（调 0%）只停聊天推送，寻踪页与记录照旧生成；本开关是连生成带记录一起停用。两者互不覆盖，重新开启后各自按原设定继续。\n影响范围：按联系人桌面独立保存（每个 TA 可分别开关）；已有的日常内容与寻踪记录原样保留（记录卡默认只展开当天、更早的收在「更早记录」里），重新开启即恢复，不补发关闭期间的消息。' },
{ sel: '#row-export', name: '导出数据', d: '导出备份文件，用于换机或防丢失。点开先选范围：完整备份 / 不含音乐文件 / 只备份文字 / 仅聊天记录（全部桌面联系人 + 群聊，消息引用到的图片语音一并带走）。\n机制：纯本地导出，无后端。\n影响范围：按所选范围；「仅聊天记录」不算全量备份，不更新定期备份提醒的导出时间。\niOS Safari 可能被系统清空存储，建议定期导出完整备份。\niPhone / iPad 更稳妥的用法：把本站「添加到主屏幕」后从桌面图标使用——Safari 标签页连续 7 天没打开会被系统自动清空全部数据，而主屏幕应用与 Safari 是两套独立存储（切换前先导出、切过去后在桌面应用里导入）。' },
{ sel: '#row-import', name: '导入数据', d: '从备份文件恢复数据。点开先选范围：「完整备份」按文件覆盖本机全部数据（设置/字卡/朋友圈/音乐等），「仅聊天记录」只恢复各桌面联系人与群聊的聊天、其他数据一律不动（可从整份备份里单独找回聊天）。\n机制：导入后触发数据回填，请等待恢复完成再操作。\n建议：导入前先「导出数据」留底。' },
{ sel: '#safe-top-force', name: '顶部避让修正', d: '独立应用（添加到主屏幕）形态专用修正：iPhone / iPad 添加到主屏幕后，顶部「Mochi」行与手机系统时间重叠时开启；底部出现白带时关闭。\n默认：关闭（系统保留形态）。\n机制：改后会自动刷新页面生效。\n影响范围：只在「添加到主屏幕」后打开（独立应用形态）时生效；浏览器里直接打开时本开关无效果——安卓要调顶部遮挡 / 底部裁切请用「屏幕适配微调」。' },
{ sel: '#row-diagnostics', name: '设备兼容诊断', d: '采集本机设备与浏览器环境信息，一键复制本机环境信息。\n机制：只读，不改动任何业务数据；有未读兼容错误时行上显示角标，点开即清零。\n很多「像 bug 的问题」其实是设备 / 浏览器限制（App 内置浏览器能力受限、国产浏览器没有通知能力、iOS 顶部状态栏藏不掉、浏览器「桌面版网站」模式让布局变形、系统省电杀掉后台等），逐条对照见 设置 → 关于 → 使用说明 第 12 节「设备与浏览器限制」；为什么会有这些限制、哪些属于「设备限制」而不是网站坏了，见 第 13 节「本站只是一个网页」（浏览器选择器怎么决定能不能多选、批量上传图片看这一节）。' },
{ sel: '#row-screen-diag', name: '屏幕适配诊断', d: '定位跨设备屏幕适配问题（顶部空白 / 底部裁切 / 缩放异常），生成可读报告与机读签名，可导出或复制。\n机制：只读；产生的诊断记录可在「查看存储」里清理。' },
{ sel: '#row-screen-adj', name: '屏幕适配微调', d: '跨机型屏幕适配没对上（顶部被状态栏遮挡、底部被手势条裁掉、页面底部留白、全屏时桌面图标偏上、整页偏移、正文太小）都在这一处自己调：八轴滑杆边拖边看、当场见效，双击滑杆回默认 0，「全部恢复默认」一键归零。\n不必钻在设置里盲调：面板会自动停在底部导航/输入栏之上，点「收起」变成一枚小胶囊（点开合、可拖走让位），带着它切页看现场；面板顶部写明「正在调：桌面 / 聊天」，旁边两枚页签里反色高亮的那一枚＝你正在调的那一页，点另一枚就切过去接着调；滑杆按生效页面分三组——两个页面通用的位置轴、只影响桌面页的「桌面图标区」、只影响聊天正文文字的「文字大小」，当前页那一组带「你正在这一页」标记。\n三个入口同一面板：设置 → 工具 → 屏幕适配微调；桌面长按空白进装修模式 → 「屏幕适配」；聊天页右上角「聊天设置」→ 美化 → 屏幕适配微调。\n机制：偏移轴（顶部/底部/页面高度/桌面/整体位移）以「系统基准+你的偏移」双层落层，不破坏自动适配；键盘间隙轴只在键盘弹出期间生效（输入栏离键盘悬空=往正压向键盘、被键盘盖住=往负抬回）；文字大小轴只在气泡/输入框/设置列表等正文原字号上叠加，不是整页缩放。\n改完本机永久保存（跨桌面共用、换设备不跟随）；与「屏幕适配诊断」配合使用——先诊断差多少 px，再来拖对应轴。' },
{ sel: '#cs-screen-adj', name: '屏幕适配微调（聊天设置里调）', d: '在聊天页里直接调屏幕适配，不用绕去设置：正文太小 / 顶栏底栏错位 / 底部被手势条裁掉 / 页面底部留白，点本行开面板、拖着滑杆边看边调，当场见效；双击滑杆回默认 0，「全部恢复默认」一键归零。\n面板展开态会自己停在聊天输入栏与底部导航之上（不用收起也不会挡住说话和切页）；面板顶部写明「正在调：聊天」，且「聊天」那枚页签反色高亮＝确认在调聊天页、不会看错。\n与「顶栏 / 底栏位置微调」的区别：那一行只挪聊天的顶栏与输入栏；本行是整个页面的适配轴（页面高度、整体位移、桌面图标区、正文文字大小等），跨桌面共用。\n同一面板的三个入口：聊天设置 → 美化 → 屏幕适配微调（本行）；设置 → 工具 → 屏幕适配微调；桌面长按空白进装修模式 → 「屏幕适配」。\n改完本机永久保存（换设备各自调）；先跑「设置 → 屏幕适配诊断」看差多少 px，再来拖对应轴更准。' },
{ sel: '#row-func-diag', name: '功能诊断', d: '逐个测试全部功能入口 / 页面 / 图标能否正常打开与关闭（约 15 秒），自动判定「正常 / 需注意 / 异常」。\n机制：只读，测试期间会临时开合页面，不改业务数据。' },
{ sel: '#row-storage-view', name: '查看存储', d: '查看本地存储占用：按功能列出 localStorage 与 IndexedDB 的空间，并可定向清理诊断记录、本地音乐、同域其他站点等（不动业务数据）。\n也可从这里进入图片压缩。\n手机卡顿多是「存的东西太多」：字卡库大的话，这里能看清是谁在占地方。「字卡库瘦身」会把重复的图只留一份，明显腾出空间；「媒体池重建」是聊天里图片显示不出来时用来找回图片的，跟卡顿无关。' },
{ sel: '#row-img-compress', name: '压缩图片', d: '把历史遗留的偏大图片按「新上传」同标准重新压缩一遍，覆盖原图、不可撤销。\n默认：上传时已自动压缩，本项只处理旧图。\n机制：会跳过动图（GIF）、和聊天共用的图、以及本来就小的图。\n影响范围：字卡库与桌面美化等图片数据。\n大图片是手机（安卓 / iOS）卡顿与存储膨胀的主因之一；字卡库里的超大图片卡（单张超过 512KB）可在「字卡使用状态自检」里看到。' },
{ sel: '#row-perf-optimize', name: '卡顿自检 · 一键优化（手机卡顿怎么办）', d: '作用：字卡库特别大导致卡顿时，先检查一遍各桌面的字卡库有多大（分轻 / 中 / 重），再把最大的那部分提前读好、准备好。做完之后打开聊天、翻字卡就不用临时等它。\n默认：不会自动做任何改动，你点了才开始。\n放心：只读、只整理，不删除也不改写你的任何数据；本项只作用于当前桌面的字卡库，数据本身完全不变。字卡库确实很大时，打开应用后会主动提醒你一次。\n\n—— 手机卡顿怎么办（安卓 / iPhone）· 使用说明 ——\n【先分清两种「卡」】● 打开时慢几秒＝正常：这个应用把所有页面、代码和字卡装在一个约 5.5MB 的文件里，手机第一次打开要先整个下下来、读一遍，配置不高的手机慢几秒很正常；第二次打开有缓存，会快很多。● 用着一直卡、越用越卡＝手机里存的东西太多了（下面讲的都是这一类；另外几个会加重卡顿的因素见后面「还有谁在拖后腿」）。\n【为什么东西多了就卡】最主要的是图片。图片不是以「图片」的形式单独存的，而是被转换成一长串文字，跟聊天记录、字卡混在一起存——所以它占的地方比原图还大约三分之一。手机每次打开都要把这些内容读一遍，东西越多读得越久，表现就是卡。\n【谁最占地方？没有统一答案，看你自己的】聊天记录滚得久、字卡库堆了很多大图或语音卡、本地音乐攒得多、美化图片多——都可能成为你这台手机上的第一名，怎么用就怎么占，跟别人不一样很正常。作为参考，我们见过一整份聊天记录大到 155MB（1656 条消息），也见过一个字卡库 44MB、个别情况超过 100MB。所以别照别人的排序删自己的数据：先到 设置 → 工具 →「查看存储」，它会把每一项占用都列出来，谁最大一眼可见，再对症处理（下面清单也按「先看清、再对症」排列）。\n【iPhone 和安卓，卡的地方不一样】iPhone 卡在「内存不够」：iOS 对单个网页允许占用的内存比安卓更严格，超了系统会直接把页面关掉，所以切回来时会白一下、重新加载一下——数据不会丢，但用着会顿、会闪。安卓卡在「手机不够快」：配置低的手机处理器慢，表现为滑动掉帧、打开字卡库要等几秒，存的东西越多等得越久。两种都不是网站坏了。\n【还有谁在拖后腿】① 开着「后台保活」：页面会在后台一直运行（靠播放一段静音音频撑着），更耗电、更容易发热，也更容易掉帧；② 手机开了省电模式或限制了后台运行——iPhone 的「低电量模式」会把整机帧率锁到一半（约 30fps），滑动/切页/打字全会变卡，属系统行为，关掉（设置 → 电池 → 低电量模式）立刻恢复；③ 浏览器标签页开太多；④ 用了浏览器的「桌面版网站」模式；⑤ 很久没有重新打开过应用。\n【按这个顺序优化（都不会删你的数据）】① 就点本行「卡顿自检 · 一键优化」——它会把最大的那部分提前读好、准备好，之后用起来就顺。② 设置 → 工具 →「查看存储」：先看清是谁在占地方。「字卡库瘦身」会把重复的图只留一份，明显腾出空间；顺手清一下诊断缓存（清它不影响聊天、字卡、头像、音乐）。注意「媒体池重建」不是用来腾空间的——它是聊天里图片显示不出来时用来找回图片的，跟卡顿无关。本地音乐要到 桌面「音乐」→ ⚙ 设置 →「清理本地音频缓存」里清。③ 设置 → 工具 →「压缩图片」：把以前存下的偏大图片重新压小（新上传的图本来就压好了，这里只处理旧图；覆盖原图、不可撤销）。它不处理动图（GIF）和本来就小的图，所以表情包动图特别多的话，这一步省不出多少，得靠下一步手动删。④ 精简字卡：字卡库 → 公用字卡 / 专属字卡，把不用的大图卡、语音卡删掉。「字卡使用状态自检」会帮你标出特别大的图片卡（单张超过 512KB，约半兆），那些最占地方。⑤ 瘦聊天记录：聊天页 → 聊天设置 →「数据」，可以把旧的聊天记录单独导出或删掉——一定要先导出备份再删。如果「查看存储」里最大的一块正是它，这一步通常比前面几步都明显；每个联系人桌面的聊天是分开存的，要一个个看。⑥ 不用的时候把「后台保活」关掉（设置 → 系统）。⑦ iPhone：一定要用 Safari「添加到主屏幕」，之后从桌面图标打开——独立应用比浏览器标签页稳得多，也不容易被系统清掉；尽量别同时开很多标签页；真卡了就把它完全划掉、重新打开一次。⑧ 安卓：别用浏览器的「桌面版网站」模式，用手机版会顺很多；如果它认错了设备，用 设置 → 系统 →「手机布局（强制）」掰回来。⑨ 保持最新版：新版一直在做流畅度优化，顶部出现「检测到新版本」时点更新；开屏底部有部署时间可核对。\n【别误会：不是让你少存图】现在你上传的字卡图会自动压小（最长边 720 像素，表情包 480、头像 256），单张比以前的旧图小得多，正常存、正常用完全不用担心。真正拖慢手机的只有两种：以前没有压缩标准时存下的老图，和只进不出、越存越多的旧记录（聊天记录是其中最典型的一项）。把这两样清掉就够了，之后照常用。例外：要铺满屏幕的背景图会保留较大尺寸（最长边 2880 像素），但每台桌面通常也就一两张，不会堆起来。\n【千万别做】不要用「清除本地数据」来治卡顿——它不会修好任何东西，只会把你的数据全删光（聊天、字卡、头像、背景、音乐都没了）。真要清，先去「导出数据」备份。另外，打开时慢几秒是正常的，不是坏了。' },
{ sel: '#row-card-audit', name: '字卡使用状态自检', d: '进入字卡自检页：一眼看清「自定义字卡」与「系统预设字卡」当前能不能被联系人用到、用不到卡在哪一步。\n覆盖：二级密码锁状态与影响范围（哪些池被锁停、哪些豁免）、默认聊天字卡/词典/其他互动功能字卡的开关与概率、单卡关闭与分组停用、情绪/回应/心情/情话/位置等字卡池、公用库与各桌面专属库的可用量、图片/语音卡健康。\n还覆盖「回复设置 → 聊天」那半边闸门（字卡池是满的却看不到字卡时，通常卡在这里）：词典拼字、梦角自由造句、多字卡回复、聊天回应字卡、自定义字卡占比、拍一拍/表情包/emoji/图片/语音/颜文字/引用等附加件、已读不回与主动发送。\n概率口径：生效值＝存盘值 ×「系统预设字卡·聊天概率总档」÷100（总档只缩放系统预设侧，梦角造句不过总档）；「预设默认字卡覆盖」＝生效聊天概率 ×(1−自定义字卡占比)，不是「系统预设 X% / 自定义 (100−X)%」的二选一。\n怎么用：每行点「调整」跳到对应页面手动改（回复设置侧直达「回复设置 → 聊天」）；点「修复」按默认值一键恢复（不改字卡内容）；顶部可切「只看有问题」。\n机制：只读诊断，不改动任何开关或数据；随解锁、切桌面、数据回填实时刷新，可一键复制报告。' },
{ sel: '#row-open-divination', name: '占卜（设置 → 工具 入口）', d: '作用：直接打开占卜页——塔罗（78 张完整牌库，带正逆位）/ 雷诺曼（40 张），1 / 3 / 7 张三种牌阵，历史记录可按联系人桌面独立保存。\n机制：点本行与点桌面【占卜】图标完全等效（走同一条打开路径，含「打开即渲染历史记录」）；占卜页左上角返回回桌面。\n为什么设置里也有入口：开启「群聊模式」期间，桌面占卜图标会收进隐藏池（第一页留给「群聊」入口）——这是最初的设计，不是图标丢了；桌面找不到占卜时从本行进即可。行下小字会随群聊开关写明当前状态（「桌面图标已收起」/「与点桌面图标等效」）。\n例外：你若在桌面装修的组件库里把占卜显式加回过桌面，群聊开启期间它也会照常显示（此时小字不再提示收起）。\n影响范围：本行只是入口，不改变任何设置与数据。' },
{ sel: '#row-reset', name: '清除本地数据', d: '清空本机全部应用数据（头像 / 昵称 / 背景 / 图标 / 纪念日 / 聊天 / 字卡 / 音乐 / 设置等），不可恢复。\n机制：会二次确认；清空全部 xy-home-v2 数据——所有联系人桌面（含当前之外的其他桌面）+ 公用字卡 / 我的表情包 / 存钱罐等全局共享数据 + IndexedDB 整库删除，清完自动重启为全新状态。\n建议：先「导出数据」备份再清除。' },
{ sel: '#row-guide', name: '使用说明', d: '进入完整说明页：从「快速开始」「安装到桌面」「iPhone 与 iOS 限制」，到「数据与备份」「常见问题」「权限、隐私与反馈」，再到四节长文——「后台弹窗 · 怎么用（安卓 / 电脑）」「手机卡顿怎么办（安卓 / iPhone）」「设备与浏览器限制（看着像 bug，其实不是）」「本站只是一个网页（前端网站）· 很多做不到是设备限制」。\n机制：页内可搜索，输入关键词（如「语音」「备份」「卡顿」「通知」「全屏」「密码」）会过滤条目，分组标题命中则整组展开。\n本行只是入口，不改变任何设置。' },
{ sel: '#row-about', name: '功能介绍与二改许可', d: '查看功能介绍、原创署名与二改许可说明（私人二改随意；二改 mochi 原网站后要公开须经作者同意；本站链接与代码库链接禁止二传）。\n本行只是入口；设置页底部另有常驻的版本、署名与防骗声明。' },
{ sel: '#row-guidebook', name: '新手引导', d: '重新播放 3 步新手引导：设置「我」「TA」→ 添加字卡 → 开始聊天，每步可一键跳到对应位置。\n默认：全新环境首次打开会自动弹一次，之后不再打扰；本行供随时重看。\n影响范围：只展示引导、不改任何数据。' },
{ sel: '#row-changelog', name: '版本与更新', d: '显示当前版本，并说明更新机制。\n机制：有新版本时开屏出现「⇩ 有新版本 · 点此更新」，点一下即更新到最新；本行弹窗里也有「检查更新」按钮，走同一条刷新链。\n【iPhone / iPad 必读】添加到主屏幕后从桌面图标打开的独立应用不会自动换新版——iOS 点开图标显示的常是上次缓存的旧页面，新版修复对你不生效。顶部弹「有新版本」时点它更新；错过提示就：从后台任务里把本应用彻底上划关闭 → 重新打开（有时要这样关开两轮才换到新缓存），再回到本页看版本时间是否已变成最新部署时间。若某个问题「开发者说已修复，你这里还在」，先按上面步骤更新到最新版再报。\n影响范围：只替换程序文件，聊天记录 / 字卡 / 头像 / 背景图 / 音乐等本机数据全部保留。' },
{ sel: '#row-opensource', name: '开源与致谢', d: '本作代码完全开源、支持私人部署与二传二改；此处汇总原创署名与灵感来源 / 感谢名单。\n本行只是只读说明入口，不改变任何设置。' },
{ sel: '#row-privacy', name: '隐私与数据安全', d: '说明数据存放位置与保护方式：纯本地应用，无后端 / 无账号 / 无需联网，数据只存本机 localStorage + IndexedDB，作者看不到、不上传。\n提醒：卸载或清除浏览器数据会删除本机数据且无法找回，唯一可靠防线是定期「导出数据」完整备份。\n本行只是只读说明入口。' },
{ sel: '#row-faq-app', name: '会不会做成 App', d: '说明为什么不考虑做成 App：功能太多，做成 App 的 Bug 只会更多，且同样存在设备适配问题，作者没有相应精力与金钱。\n本行只是只读说明入口。' },
{ sel: '#row-faq-app2', name: '自己转 App 使用', d: '说明为什么“链接转应用”不可取：没有原代码，本质是浏览器套壳，不是真正的 App，反而更容易出适配问题；直接用浏览器体验更稳定，或用“浏览器安装快捷方式到桌面”的 PWA 方式（可正常使用、可全屏）。\n本行只是只读说明入口。' },
{ sel: '#row-faq-addcard', name: '怎么添加字卡', d: '系统预设字卡只是补充类与功能衍生卡，个人使用要按自己情况添加聊天字卡：聊天 / 写信 / 朋友圈 用 自定义字卡里的【公用字卡】【专享字卡】添加。\n本行只是只读说明入口。' },
{ sel: '#row-faq-fullscreen', name: '全屏模式失效', d: '浏览器切后台再切回会导致全屏失效（浏览器限制），只能手动重新开全屏；也可用“安装快捷方式到桌面”的方式使用。手机自身顶部栏需自行开全屏隐藏，切后台后同样失效。\n本行只是只读说明入口。' },
{ sel: '#row-faq-preset', name: '系统预设字卡与功能设置', d: '建议打开系统预设字卡与功能设置（作者自用默认全开）：全开是为了不限制梦角表达，关掉反而和基础传讯网站差别不大；可先全开使用，再按个人适应情况调整。\n整组停用：字卡库→系统预设字卡 下的各页都能按分组整体停用——默认聊天字卡/词典/其他互动功能字卡/联系人跨桌面查岗在分组标题右侧，聊天情绪字卡/聊天回应字卡/TA的心情也在分组标题右侧，寻踪日常/位置卡/TA的询问·小问题·好奇·吐槽·查岗·邀请在列表上方的「整组停用『本类』」条。停用后该组字卡不再用于聊天/写信/朋友圈/词典拼字/各功能触发，组内单卡开关的设定原样保留，重新启用分组即恢复。开关按联系人桌面独立保存。\n嫌某一类整体太频繁，除整组停用外还可把该类的触发概率调到 0（设置→回复设置 的「系统预设字卡·聊天触发概率」，或各页自己的概率行）。\n本行只是只读说明入口。' },
{ sel: '#row-faq-st-lose', name: '数据为什么会自己没', d: '本站数据只存在本机浏览器里，无云端：浏览器 / 系统在清理垃圾、存储不足、长时间不打开、卸载重装、换机换浏览器时会自动清掉网站数据——属设备限制、不是 bug，删了也找不回。\n本行弹窗里有完整的「哪些操作会清数据」清单。本行只是只读说明入口。' },
{ sel: '#row-faq-st-perm', name: '浏览器存储权限', d: '浏览器要允许「保存网站数据」本站才能存东西，并关掉「退出时 / 定期自动清除」类开关；手机清理类 App（管家 / 安全中心）也要把浏览器加白名单。\n本行弹窗里有 iPhone Safari / 安卓 Chrome / 国产自带浏览器的逐项设置说明。本行只是只读说明入口。' },
{ sel: '#row-faq-st-incog', name: '无痕模式', d: '无痕（隐私 / 隐身 / InPrivate）模式关掉就全部清空，聊天记录、字卡、设置一样不留、无法找回——本站绝对不要用无痕模式打开，用正常模式 + 定期备份。\n本行只是只读说明入口。' },
{ sel: '#row-faq-st-backup', name: '备份与恢复', d: '唯一防线是定期导出：设置 → 通用 → 导出数据 → 完整备份，文件存到浏览器清不到的地方（微信收藏 / 云盘 / 电脑）；恢复走 导入数据。换设备 / 换浏览器数据不自动同步，全靠备份文件搬家；浏览器入口与桌面快捷方式两份存储不互通。\n本行只是只读说明入口。' },
{ sel: '#row-faq-st-bug', name: '丢数据是不是 bug', d: '先自查：最近是否清过浏览器数据 / 用过一键清理 / 开过无痕 / 重装过浏览器 / 换机换浏览器换入口；其它网站登录状态是否也被清；丢的是全部还是个别。全排除且高频反复丢才疑似 bug。\n本行只是只读说明入口。' }
];
var MAP = {};
DESC.forEach(function (it) { MAP[it.sel] = it; });
window.__settingsHelpDesc = MAP;
function rowOf(anchor) {
if (!anchor) return null;
if (anchor.classList && (anchor.classList.contains('set-row') || anchor.classList.contains('gs-row'))) return anchor;
return anchor.closest ? anchor.closest('.set-row, .gs-row') : null;
}
function inject() {
DESC.forEach(function (it) {
var anchor = document.querySelector(it.sel);
if (!anchor) return;
var row = rowOf(anchor);
if (!row) return;
var label = row.querySelector('.txt') || row.querySelector(':scope > span');
if (!label || label.querySelector('.tag')) return;
var tag = document.createElement('span');
tag.className = 'tag';
tag.setAttribute('data-setdesc', it.sel);
tag.setAttribute('role', 'button');
tag.setAttribute('tabindex', '0');
tag.textContent = '功能说明';
label.appendChild(tag);
});
}
function show(e, el) {
if (e) { e.preventDefault(); e.stopPropagation(); }
var it = MAP[el.getAttribute('data-setdesc')];
if (!it || !window.openModal) return;
window.openModal('【' + it.name + '】功能说明', '', function () {}, { noInput: true, staticText: it.d });
}
document.addEventListener('click', function (e) {
var t = e.target && e.target.closest ? e.target.closest('[data-setdesc]') : null;
if (t) show(e, t);
}, true);
document.addEventListener('keydown', function (e) {
if (e.key !== 'Enter' && e.key !== ' ') return;
var t = e.target && e.target.closest ? e.target.closest('[data-setdesc]') : null;
if (t) show(e, t);
});
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inject);
else inject();
function switchRowLabel(input) {
var row = rowOf(input);
if (!row) return '';
var label = row.querySelector('.txt') || row.querySelector(':scope > span');
if (!label) return '';
var box = label.cloneNode(true);
Array.prototype.forEach.call(box.querySelectorAll('.sub, .tag'), function (n) { if (n.parentNode) n.parentNode.removeChild(n); });
return (box.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 24);
}
document.addEventListener('change', function (e) {
var input = e.target;
if (!input || input.type !== 'checkbox' || input.disabled) return;
if (input.hasAttribute('data-no-toast') || !rowOf(input)) return;
if (input.closest && input.closest('[data-no-toast]')) return;
if (typeof window.toast !== 'function') return;
var before = window.__lastToastAt || 0;
var on = !!input.checked;
var name = switchRowLabel(input);
setTimeout(function () {
if ((window.__lastToastAt || 0) !== before) return;
window.toast((name ? name + ' ' : '') + (on ? '已开启' : '已关闭'));
}, 0);
}, true);
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("settings-help.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("settings-help.js"); try { console.error("[JS] settings-help.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[settings-help.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/onboarding.js ===== */
(function () { try {
(function () {
const G = 'xy-home-v2:';
const MARK = G + '__guide-done';
const SYS = [MARK, G + '__onboard-done', G + '__edge-backup-hint-done', G + '__last-backup', G + '__last-backup-remind', G + '__auto-backup-snapshot'];
function isFreshEnv() {
try {
for (let i = 0; i < localStorage.length; i++) {
const k = localStorage.key(i);
if (!k || k.indexOf(G) !== 0) continue;
if (SYS.indexOf(k) >= 0) continue;
return false; // 有任何业务数据键 → 老环境
}
return true;
} catch (e) { return false; }
}
function splashGone() {
const s = document.getElementById('splash');
return !s || !s.isConnected || s.classList.contains('hide');
}
function modalOpen() {
try {
const m = document.getElementById('modal-mask');
if (m && !m.hidden) return true;
const qa = document.getElementById('qa-mask');
if (qa && !qa.hidden) return true;
} catch (e) {}
return false;
}
function markDone() { try { localStorage.setItem(MARK, String(Date.now())); } catch (e) {} }
const st = document.createElement('style');
st.textContent =
'.mg-guide-mask{position:fixed;inset:0;z-index:96;background:rgba(0,0,0,.42);display:flex;align-items:center;justify-content:center;padding:18px;-webkit-tap-highlight-color:transparent}' +
'.mg-guide-mask[hidden]{display:none}' +
'.mg-guide{width:min(340px,100%);max-height:82vh;overflow-y:auto;background:var(--card-bg,#fff);color:var(--ink,#111);border-radius:18px;padding:18px 16px 16px;box-shadow:0 14px 40px rgba(0,0,0,.3)}' +
'.mg-guide-t{font-size:16px;font-weight:800;text-align:center;margin-bottom:3px}' +
'.mg-guide-sub{font-size:12px;color:var(--muted,#888);text-align:center;margin-bottom:14px}' +
'.mg-guide-step{display:flex;gap:10px;align-items:flex-start;padding:11px 12px;border-radius:12px;background:rgba(0,0,0,.04);margin-bottom:9px;cursor:pointer}' +
'.mg-guide-step:active{transform:scale(.98)}' +
'.mg-guide-n{flex:0 0 auto;width:22px;height:22px;border-radius:50%;background:var(--ink,#111);color:var(--card-bg,#fff);font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;margin-top:1px}' +
'.mg-guide-b{flex:1;min-width:0;display:block}' +
'.mg-guide-h{display:block;font-size:13.5px;font-weight:700;margin-bottom:2px}' +
'.mg-guide-d{display:block;font-size:12px;line-height:1.6;color:var(--muted,#777)}' +
'.mg-guide-go{flex:0 0 auto;font-size:12px;font-weight:700;color:#2f6fd0;align-self:center}' +
'.mg-guide-foot{display:flex;gap:9px;margin-top:12px}' +
'.mg-guide-btn{flex:1;text-align:center;padding:11px;border-radius:11px;font-size:13px;font-weight:700;cursor:pointer}' +
'.mg-guide-btn.primary{background:var(--ink,#111);color:var(--card-bg,#fff)}' +
'.mg-guide-btn.ghost{background:rgba(0,0,0,.06);color:var(--ink,#111)}' +
'[data-theme="dark"] .mg-guide-step{background:rgba(255,255,255,.07)}' +
'[data-theme="dark"] .mg-guide-btn.ghost{background:rgba(255,255,255,.1)}' +
'[data-theme="dark"] .mg-guide-go{color:#8fb4ef}' +
'.mg-guide-warn{display:block;margin-top:6px;padding:6px 8px;border-radius:8px;background:rgba(214,132,60,.13);color:#9a5520;font-size:11.5px;line-height:1.6}' +
'[data-theme="dark"] .mg-guide-warn{background:rgba(214,132,60,.18);color:#e4ae7f}' +
'.mg-guide-tip{display:block;margin-top:6px;padding:6px 8px;border-radius:8px;background:rgba(47,111,208,.1);color:#2f6fd0;font-size:11.5px;line-height:1.6}' +
'[data-theme="dark"] .mg-guide-tip{background:rgba(47,111,208,.16);color:#8fb4ef}';
document.head.appendChild(st);
const STEPS = [
{ n: '1', h: '设置「我」和「TA」', d: '回桌面，点顶部两个头像 / 昵称，即可改名、换头像（这里是桌面那一套）。',
warn: '桌面的昵称 / 头像与聊天里的是<b>两套、互不同步</b>：桌面改完，聊天里仍显示默认「我」「TA」；聊天里的名字和头像要在「聊天页右上角 → 聊天设置 → 形象」里单独设置。',
tip: '聊天头像和聊天昵称另有一条快路：聊天输入栏左边的「更多功能」（⋯）→ 互动类 → <b>头像和昵称互动</b>——头像可上传多张头像库、点库里的图即换；昵称可存多个文字昵称、点名字即换；两边都能开「TA 随机更换 / TA 主动给我换」（每 1-8 小时一次）。',
go: 'name' },
{ n: '2', h: '先添加字卡', d: '底部「字卡库」→ 公用字卡 / 专属字卡 添加或导入；不加字卡，TA 就没有话可说。', go: 'cards' },
{ n: '3', h: '开始聊天', d: '回桌面点「聊天」图标，随便发一条消息试试（TA 会按概率回复）。', go: 'chat' }
];
let mask = null, built = false;
function build() {
if (built) return;
built = true;
mask = document.createElement('div');
mask.className = 'mg-guide-mask';
mask.hidden = true;
const box = document.createElement('div');
box.className = 'mg-guide';
let html = '<div class="mg-guide-t">新手上路 · 3 步就能用</div><div class="mg-guide-sub">点任意一步可直接跳到对应位置</div>';
STEPS.forEach(function (s) {
html += '<div class="mg-guide-step" data-gstep="' + s.go + '">'
+ '<span class="mg-guide-n">' + s.n + '</span>'
+ '<span class="mg-guide-b"><span class="mg-guide-h">' + s.h + '</span><span class="mg-guide-d">' + s.d + '</span>'
+ (s.warn ? '<span class="mg-guide-warn">' + s.warn + '</span>' : '')
+ (s.tip ? '<span class="mg-guide-tip">' + s.tip + '</span>' : '')
+ '</span>'
+ '<span class="mg-guide-go">去 →</span></div>';
});
html += '<div class="mg-guide-foot"><div class="mg-guide-btn primary" data-gact="done">知道了，开始用</div><div class="mg-guide-btn ghost" data-gact="close">以后再说</div></div>';
box.innerHTML = html;
mask.appendChild(box);
document.body.appendChild(mask);
box.addEventListener('click', function (e) {
const t = e.target;
const step = t && t.closest ? t.closest('[data-gstep]') : null;
if (step) { const g = step.getAttribute('data-gstep'); close(); goStep(g); return; }
const act = t && t.closest ? t.closest('[data-gact]') : null;
if (act) close();
});
mask.addEventListener('click', function (e) { if (e.target === mask) close(); });
}
function close() { if (mask) mask.hidden = true; markDone(); }
function goStep(go) {
try {
const phone = document.querySelector('.tab[data-page="page-phone"]');
if (go === 'name') { if (phone) phone.click(); return; }
if (go === 'chat') {
if (phone) phone.click();
const c = document.querySelector('.app[data-app="chat"]');
if (c) c.click();
return;
}
if (go === 'cards') {
const tab = document.querySelector('.tab[data-page="page-chatcard"]');
if (tab) tab.click();
const li = document.getElementById('li-custom-cards-public') || document.getElementById('li-custom-cards');
if (li) li.click();
return;
}
} catch (e) {}
}
window.openMochiGuide = function () { build(); mask.hidden = false; };
let shown = false;
const poll = setInterval(function () {
if (shown) { clearInterval(poll); return; }
if (!window.__mochiDataReady || !splashGone()) return;
if (modalOpen()) return; // 等 pwa.js 的「全新环境·导入备份」弹窗先关闭
shown = true; clearInterval(poll);
setTimeout(function () {
try { if (localStorage.getItem(MARK)) return; } catch (e) {}
if (!isFreshEnv()) return; // 老用户不打扰
window.openMochiGuide();
}, 400);
}, 300);
(function injectSettingRow() {
const about = document.querySelector('#page-setting .them-sec[data-sec="about"]');
const guideRow = document.getElementById('row-guide');
const helpGroup = (guideRow && guideRow.closest) ? guideRow.closest('.set-group') : null;
const host = helpGroup || about || document.querySelector('#page-setting .them-sec[data-sec="tools"]');
if (!host) return;
const row = document.createElement('div');
row.className = 'set-row';
row.id = 'row-guidebook';
row.innerHTML = '<div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-.9.7-1.5 1.2-1.5 2.2"/><circle cx="12" cy="17" r=".6" fill="#111111"/></svg></div>'
+ '<div class="txt">新手引导<span class="sub">3 步上手：设置昵称头像（桌面 / 聊天分开设）/ 添加字卡 / 开始聊天</span></div>'
+ '<div class="arrow"><svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg></div>';
const guideSub = document.getElementById('guide-sub');
if (helpGroup && guideSub && guideSub.parentNode === host) host.insertBefore(row, guideSub);
else host.appendChild(row);
row.addEventListener('click', function () { window.openMochiGuide(); });
})();
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("onboarding.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("onboarding.js"); try { console.error("[JS] onboarding.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[onboarding.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/page-coach.js ===== */
(function () { try {
(function () {
const G = 'xy-home-v2:';
const MARK = G + '__coach-seen';
function seen() {
try { const v = JSON.parse(localStorage.getItem(MARK) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
}
function markSeen(id) {
try {
const v = seen();
if (v.indexOf(id) < 0) { v.push(id); localStorage.setItem(MARK, JSON.stringify(v)); }
} catch (e) {}
}
function resetAll() {
try { localStorage.removeItem(MARK); } catch (e) {}
const bars = document.querySelectorAll('.pc-bar');
for (let i = 0; i < bars.length; i++) bars[i].remove();
}
const REG = [
{
id: 'chatcard', page: 'page-chatcard',
name: '字卡库（公用 / 专属）',
open: ['.tab[data-page="page-chatcard"]'],
skipText: '你已经有字卡，这页不再提示',
tip: '先选「公用字卡」，右上「+」添加或用「批量导入」导入；一张卡都没有时，TA 就没有话可说。',
act: { label: '去添加字卡', go: ['#li-custom-cards-public'] },
hubs: ['.tab[data-page="page-chatcard"]'],
need: function () {
try {
const has = function (raw) {
if (!raw) return false;
const d = typeof raw === 'string' ? JSON.parse(raw) : raw;
for (const k in d) { if (Array.isArray(d[k]) && d[k].some(function (g) { return g && Array.isArray(g[1]) && g[1].length; })) return true; }
return false;
};
return !has(window.xyStore(window.activePrefix()).get('cc-groups')) && !has(window.xyStore(G).get('cc-groups-public'));
} catch (e) { return false; }
}
},
{
id: 'theme', page: 'page-theme',
name: '手机桌面美化',
open: ['#row-appearance'],
tip: '这一页有主题色、壁纸、图标、字号、圆角、组件七八组——先用「方案」一键套用，再按需要逐项微调。',
act: { label: '去套用方案', go: ['.them-tab[data-tab="scheme"]'] },
hubs: ['#row-appearance']
},
{
id: 'reply-settings', page: 'page-reply-settings',
name: '回复设置',
open: ['#row-general'],
tip: '看着像一屏参数，其实先只调「回复速度（最短/最长）」和「回复条数」就够用，其余保持默认。',
hubs: ['#row-general']
}
];
(function injectStyle() {
const st = document.createElement('style');
st.textContent =
'.pc-bar{margin:10px 12px 4px;border-radius:12px;background:rgba(47,111,208,.09);border:1px solid rgba(47,111,208,.22);padding:10px 12px;font-size:12.5px;line-height:1.6;color:var(--ink,#111)}' +
'.pc-row{display:flex;gap:8px;align-items:flex-start}' +
'.pc-txt{flex:1;min-width:0}' +
'.pc-act{flex:0 0 auto;font-size:12.5px;font-weight:700;color:#2f6fd0;background:none;border:0;padding:0;cursor:pointer;white-space:nowrap}' +
'.pc-x{flex:0 0 auto;color:var(--muted,#999);font-size:15px;line-height:1;padding:0 2px;cursor:pointer}' +
'.pc-more{margin-top:8px;border-top:1px dashed rgba(47,111,208,.28);padding-top:6px;max-height:34vh;overflow-y:auto}' +
'.pc-item{padding:7px 2px;border-bottom:1px solid rgba(0,0,0,.06);cursor:pointer}' +
'.pc-item:last-child{border-bottom:0}' +
'.pc-item .pc-n{font-weight:700}' +
'.pc-item .pc-d{color:var(--muted,#777);font-size:12px;display:block;margin-top:1px}' +
'.pc-toggle{margin-top:7px;font-size:12px;color:#2f6fd0;cursor:pointer;display:inline-block}' +
'[data-theme="dark"] .pc-bar{background:rgba(143,180,239,.12);border-color:rgba(143,180,239,.3)}' +
'[data-theme="dark"] .pc-act,[data-theme="dark"] .pc-toggle{color:#8fb4ef}' +
'[data-theme="dark"] .pc-item{border-bottom-color:rgba(255,255,255,.08)}' +
'.pc-sh-mask{position:fixed;inset:0;z-index:97;background:rgba(0,0,0,.42);display:flex;align-items:flex-end;justify-content:center;-webkit-tap-highlight-color:transparent}' +
'.pc-sh-mask[hidden]{display:none}' +
'.pc-sh{width:min(430px,100%);max-height:84vh;overflow-y:auto;background:var(--card-bg,#fff);color:var(--ink,#111);border-radius:18px 18px 0 0;padding:16px 14px calc(14px + var(--mochi-safe-bottom,env(safe-area-inset-bottom,0px)));box-shadow:0 -10px 34px rgba(0,0,0,.3)}' +
'.pc-sh-t{font-size:16px;font-weight:800;text-align:center;margin-bottom:4px}' +
'.pc-sh-s{font-size:12px;line-height:1.7;color:var(--muted,#888);margin-bottom:12px}' +
'.pc-sh-item{padding:10px 12px;border-radius:12px;background:rgba(0,0,0,.04);margin-bottom:8px;cursor:pointer}' +
'.pc-sh-item:active{transform:scale(.99)}' +
'.pc-sh-h{display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:700}' +
'.pc-sh-st{flex:1;font-weight:400;font-size:11px;color:var(--muted,#888)}' +
'.pc-sh-go{flex:0 0 auto;font-size:12px;font-weight:700;color:#2f6fd0;white-space:nowrap}' +
'.pc-sh-d{font-size:12px;line-height:1.7;color:var(--muted,#777);margin-top:4px}' +
'.pc-sh-msg{margin:2px 2px 10px;padding:9px 11px;border-radius:10px;background:rgba(47,111,208,.12);color:#2f6fd0;font-size:12px;line-height:1.65}' +
'.pc-sh-msg[hidden]{display:none}' +
'.pc-sh-foot{display:flex;gap:9px;margin-top:4px}' +
'.pc-sh-btn{flex:1;padding:12px;border:0;border-radius:12px;font-size:13px;font-weight:700;font-family:inherit;background:rgba(0,0,0,.07);color:var(--ink,#111);cursor:pointer}' +
'.pc-sh-btn.main{background:var(--ink,#111);color:var(--card-bg,#fff)}' +
'[data-theme="dark"] .pc-sh-item{background:rgba(255,255,255,.07)}' +
'[data-theme="dark"] .pc-sh-btn{background:rgba(255,255,255,.12)}' +
'[data-theme="dark"] .pc-sh-btn.main{background:#8fb4ef;color:#111}' +
'[data-theme="dark"] .pc-sh-go{color:#8fb4ef}';
document.head.appendChild(st);
})();
function runGo(go) {
try {
(go || []).forEach(function (sel) {
const el = document.querySelector(sel);
if (el) el.click();
});
} catch (e) {}
}
function buildBar(cfg) {
const bar = document.createElement('div');
bar.className = 'pc-bar';
bar.setAttribute('data-pc', cfg.id);
const items = (window.mochiHubItemsFor ? window.mochiHubItemsFor(cfg.hubs) : []) || [];
let html = '<div class="pc-row"><span class="pc-txt"><b>先把这页用起来：</b>' + cfg.tip + '</span>'
+ (cfg.act ? '<button class="pc-act" data-pcact="1">' + cfg.act.label + '</button>' : '')
+ '<span class="pc-x" data-pcx="1">×</span></div>';
if (items.length) {
html += '<div class="pc-toggle" data-pctoggle="1">这页还有什么（' + items.length + '）▾</div><div class="pc-more" hidden>';
items.forEach(function (it, i) {
html += '<div class="pc-item" data-pcitem="' + i + '"><span class="pc-n">' + it.n + '</span><span class="pc-d">' + (it.d || '') + '</span></div>';
});
html += '</div>';
}
bar.innerHTML = html;
bar.addEventListener('click', function (e) {
const t = e.target;
if (!t || !t.closest) return;
if (t.closest('[data-pcx]')) { bar.remove(); return; }
if (t.closest('[data-pcact]')) { runGo(cfg.act && cfg.act.go); bar.remove(); return; }
const tg = t.closest('[data-pctoggle]');
if (tg) {
const more = bar.querySelector('.pc-more');
if (more) { more.hidden = !more.hidden; tg.textContent = tg.textContent.replace(/[▾▴]$/, more.hidden ? '▾' : '▴'); }
return;
}
const it = t.closest('[data-pcitem]');
if (it) { const k = parseInt(it.getAttribute('data-pcitem'), 10); if (items[k]) runGo(items[k].go); }
});
return bar;
}
function mountBar(page, bar) {
if (page.scrollHeight - page.clientHeight > 0) { page.insertBefore(bar, page.firstChild); return; }
const all = page.querySelectorAll('*');
for (let i = 0; i < all.length; i++) {
const n = all[i];
if (n === bar || (n.closest && n.closest('.pc-bar'))) continue;
let oy = '';
try { oy = getComputedStyle(n).overflowY; } catch (e) { continue; }
if (!/(auto|scroll)/.test(oy)) continue;
if (!n.firstElementChild || n.clientHeight < 120) continue;
n.insertBefore(bar, n.firstChild);
return;
}
page.insertBefore(bar, page.firstChild);
}
REG.forEach(function (cfg) {
const page = document.getElementById(cfg.page);
if (!page || !window.MutationObserver) return;
const mo = new MutationObserver(function () {
const old = page.querySelector('.pc-bar[data-pc="' + cfg.id + '"]');
if (page.hidden) { if (old) old.remove(); return; } // 离开即收起：提示不常驻页面（回来由已看标记决定不再弹）
if (seen().indexOf(cfg.id) >= 0) return;
if (old) return;
setTimeout(function () { // 等页面入场一帧，别和切页动画抢主线程
try {
if (page.hidden || seen().indexOf(cfg.id) >= 0) return;
if (page.querySelector('.pc-bar[data-pc="' + cfg.id + '"]')) return;
if (typeof cfg.need === 'function' && !cfg.need()) { markSeen(cfg.id); return; }
mountBar(page, buildBar(cfg));
markSeen(cfg.id); // 「一生一次」：显示即标记，避免忽略后反复打扰；要重看走设置里的重置
} catch (e) {}
}, 380);
});
mo.observe(page, { attributes: true, attributeFilter: ['hidden'] });
});
document.addEventListener('click', function (e) {
const t = e.target;
if (!t || !t.closest) return;
if (t.closest('#memo-empty-add')) { const i = document.getElementById('memo-inp'); if (i) { try { i.focus(); } catch (e0) {} } return; }
if (t.closest('#feed-empty-pub')) { const b = document.getElementById('feed-publish-btn'); if (b) b.click(); return; }
if (t.closest('#dl-empty-put')) { const b = document.getElementById('d-put'); if (b) b.click(); return; }
});
(function injectSettingRow() {
const sec = document.querySelector('#page-setting .them-sec[data-sec="tools"]')
|| document.querySelector('#page-setting .them-sec[data-sec="about"]');
if (!sec) return;
const grp = document.createElement('div');
grp.className = 'set-group glass';
grp.innerHTML = '<div class="set-row" id="row-pagetips">'
+ '<div class="ico"><svg viewBox="0 0 24 24" fill="none" stroke="#111111" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 00-3.5 10.9V16h7v-2.1A6 6 0 0012 3z"/><path d="M10 19h4"/></svg></div>'
+ '<div class="txt">使用提示<span class="sub">点开可看每页会提示什么、重新显示这些上手提示、直接去对应页面</span></div>'
+ '<div class="arrow"><svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg></div>'
+ '</div>';
sec.appendChild(grp);
function tipToast(msg) {
try { if (typeof window.toast === 'function') { window.toast(msg); return; } } catch (e) {}
try {
let t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg; t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer); t._timer = setTimeout(function () { t.className = 'cc-toast'; }, 2400);
} catch (e) {}
}
const row = grp.querySelector('#row-pagetips');
if (row) row.addEventListener('click', function () { openSheet(); });
let sheet = null;
function willShow(cfg) {
try { return !(typeof cfg.need === 'function' && !cfg.need()); } catch (e) { return true; }
}
function ensureSheet() {
if (sheet && sheet.isConnected) return sheet;
sheet = document.createElement('div');
sheet.className = 'pc-sh-mask';
sheet.id = 'pc-sheet-mask'; // id 形态：mobile-adapt FLOAT_SELECTORS / tabs 返回键清单按 id 登记
sheet.hidden = true;
sheet.innerHTML = '<div class="pc-sh">'
+ '<div class="pc-sh-t">使用提示</div>'
+ '<div class="pc-sh-s">复杂页面第一次进去会自己在页面里显示一条「先把这页用起来」；看过就不再打扰。可以在这里重新显示，也可以直接去对应页面。</div>'
+ '<div class="pc-sh-list"></div>'
+ '<div class="pc-sh-msg" hidden></div>'
+ '<div class="pc-sh-foot">'
+ '<button type="button" class="pc-sh-btn main" data-shreset="1">重新显示这些提示</button>'
+ '<button type="button" class="pc-sh-btn" data-shclose="1">关闭</button>'
+ '</div></div>';
document.body.appendChild(sheet);
sheet.addEventListener('click', function (e) {
const t = e.target;
if (!t || !t.closest) return;
if (t.closest('[data-shclose]') || t === sheet) { closeSheet(); return; }
if (t.closest('[data-shreset]')) {
resetAll();
tipToast('已重置：再进入那些页面会重新看到上手提示');
renderSheet(true);
return;
}
const it = t.closest('[data-shgo]');
if (it) {
const cfg = REG[parseInt(it.getAttribute('data-shgo'), 10)];
closeSheet();
if (cfg) setTimeout(function () { runGo(cfg.open); }, 60); // 等遮罩收起再切页，免与入场动画抢帧
}
});
return sheet;
}
function renderSheet(justReset) {
if (!sheet) return;
let html = '';
REG.forEach(function (cfg, i) {
const ok = willShow(cfg);
html += '<div class="pc-sh-item" data-shgo="' + i + '">'
+ '<div class="pc-sh-h"><span>' + cfg.name + '</span>'
+ '<span class="pc-sh-st">' + (ok ? '下次进入会提示' : (cfg.skipText || '这页当前不需要提示')) + '</span>'
+ '<span class="pc-sh-go">去看看 →</span></div>'
+ '<div class="pc-sh-d">' + cfg.tip + '</div></div>';
});
sheet.querySelector('.pc-sh-list').innerHTML = html;
const msg = sheet.querySelector('.pc-sh-msg');
if (justReset) {
let n = 0;
REG.forEach(function (c) { if (willShow(c)) n++; });
msg.textContent = n
? '已重新显示：进入上面标着「下次进入会提示」的 ' + n + ' 个页面，就会看到「先把这页用起来」提示条。'
: '已重新显示：不过这几页目前都不需要提示（条件见上方说明）。';
msg.hidden = false;
} else {
msg.hidden = true; msg.textContent = '';
}
}
function openSheet() { ensureSheet(); renderSheet(false); sheet.hidden = false; }
function closeSheet() { if (sheet) sheet.hidden = true; } // 关＝置 hidden（属性变更会解开 mobile-adapt 的背景滚动锁）
})();
window.mochiPageTipsReset = resetAll; // 供验证脚本/调试复位
window.mochiPageTipsPanel = function () { // 供验证脚本/调试直达面板
const row = document.getElementById('row-pagetips');
if (row) row.click();
};
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("page-coach.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("page-coach.js"); try { console.error("[JS] page-coach.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[page-coach.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/card-audit.js ===== */
(function () { try {
(function () {
var page = document.getElementById('page-card-audit');
if (!page) return;
var row = document.getElementById('row-card-audit');
var back = document.getElementById('card-audit-back');
var bodyEl = document.getElementById('card-audit-body');
var refreshBtn = document.getElementById('card-audit-refresh');
var copyBtn = document.getElementById('card-audit-copy');
var filterBtn = document.getElementById('card-audit-filter');
var pickBtn = document.getElementById('card-audit-pick');
var applyBtn = document.getElementById('card-audit-apply');
var undoBtn = document.getElementById('card-audit-undo');
var exportBtn = document.getElementById('card-audit-export');
if (!bodyEl) return;
var GNS = 'xy-home-v2';
var lastText = '';
var buildErr = '';   // 本次 build 的内部错误（非空＝页面顶部出错误卡、导出报告带原因）
var sections = [];   // 本次 build 的分节 HTML
var lines = [];      // 本次 build 的纯文本报告
var fixMap = {};     // 修复按钮 id → 执行函数（每次 build 重建）
var bulkFixes = [];  // 「一键修复系统预设可用」批量执行列表
var issueCount = 0;
var issues = [];
var onlyProblems = false; // 「只看有问题」筛选
var pickMode = false;     // 「批量修复」勾选模式
var undoStack = [];       // 上一次修复的撤销数据（单级撤销）
var fixDesc = {};         // 修复 id → 变更预览描述
function esc(s) {
return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function activeCid() { try { return window.getActiveContact ? window.getActiveContact() : (window.__activeCid || 'default'); } catch (e) { return 'default'; } }
function activePrefix() { try { return window.activePrefix ? window.activePrefix() : (GNS + ':' + activeCid()); } catch (e) { return GNS + ':' + activeCid(); } }
function store(k) { try { return window.activeStore().get(k); } catch (e) { return null; } }
function storeSet(k, v) { try { window.activeStore().set(k, String(v)); return true; } catch (e) { return false; } }
function glob(k) { try { return window.xyStore(GNS).get(k); } catch (e) { return null; } }
function globSet(k, v) { try { window.xyStore(GNS).set(k, String(v)); return true; } catch (e) { return false; } }
function storeGetScope(scope, key) { try { return scope === 'public' ? window.xyStore(GNS).get(key) : window.activeStore().get(key); } catch (e) { return null; } }
function storeSetScope(scope, key, val) { try { if (scope === 'public') window.xyStore(GNS).set(key, String(val)); else window.activeStore().set(key, String(val)); return true; } catch (e) { return false; } }
function storeRemoveScope(scope, key) { try { if (scope === 'public') window.xyStore(GNS).remove(key); else window.activeStore().remove(key); return true; } catch (e) { return false; } }
function recordUndo(scope, key) { try { undoStack.push({ scope: scope, key: key, old: storeGetScope(scope, key) }); } catch (e) {} }
function rawFor(cid, k) { try { var s = window.storeFor ? window.storeFor(cid) : window.xyStore(GNS + ':' + cid); return s.get(k); } catch (e) { return null; } }
function num(v, d) { if (v === null || v === undefined || v === '') return d; var n = Number(v); return isNaN(n) ? d : n; }
function clampPct(v) { var n = Number(v); if (!isFinite(n)) return 0; return Math.max(0, Math.min(100, Math.round(n))); }
function boolOf(v, d) { if (v === null || v === undefined || v === '') return d; return v === '1'; }
function locked() { try { return !(window.cardLockOpen && window.cardLockOpen()); } catch (e) { return false; } }
function replyRaw(k) {
var v = null;
try { var rc0 = window.replyCfg ? window.replyCfg() : null; if (rc0) v = rc0[k]; } catch (e) { v = null; }
if (v === undefined || v === null || v === '') { try { v = store('reply-' + k); } catch (e) { v = null; } }
return v;
}
function replyNum(k, d) { return num(replyRaw(k), d); }
function replyBool(k, d) { var v = replyRaw(k); if (v === null || v === undefined || v === '') return d; return Number(v) === 1; }
function replySet(k, v) {
try { if (window.saveReplyCfg) { window.saveReplyCfg(k, v); return true; } } catch (e) {}
return storeSet('reply-' + k, v);
}
function dcpAll() { return Math.max(0, Math.min(100, num(store('reply-dcp-all'), 100))); }
function dcfEff(raw, key) {
var a = dcpAll();
var eff = a >= 100 ? raw : Math.round(raw * a / 100);
if (key !== 'deskcheck' && !boolOf(store('dcf-enabled'), true)) eff = 0;
return Math.max(0, Math.min(100, eff));
}
function contacts() { try { return (window.getContacts ? window.getContacts() : []) || []; } catch (e) { return []; } }
function deskName(cid) { try { return (window.contactNameFor ? window.contactNameFor(cid) : '') || cid; } catch (e) { return cid; } }
function parseGroups(raw) {
try { var g = JSON.parse(raw || 'null'); if (g && g.text) return g; } catch (e) {}
return {};
}
function humanProb(p, unit) {
p = Math.max(0, Math.min(100, Math.round(Number(p) || 0)));
if (p <= 0) return '基本不出现';
if (p >= 100) return unit === 'trig' ? '每次触发都出现' : '每条回复都出现';
var n = Math.max(2, Math.round(100 / p));
return '平均每 ' + n + ' ' + (unit === 'trig' ? '次触发' : '条回复') + '约 1 次';
}
function deferredLibs() {
try { return !!(window.libScopesDeferred && window.libScopesDeferred(['public', 'own'])); } catch (e) { return false; }
}
var offCache = null; // {cat:n}
function offValue(rel) { return store(rel); }          // 内存缓存优先（LS 写失败时仍准）
function isOffRel(rel) { return offValue(rel) === '1'; }
var OFF_PREFIX = 'dc-off-';
function buildOffIndex() {
var idx = {};
try {
var pre = activePrefix() + ':';
for (var i = 0; i < localStorage.length; i++) {
var k = localStorage.key(i);
if (!k || k.indexOf(pre) !== 0) continue;
var rel = k.slice(pre.length);
if (rel.indexOf(OFF_PREFIX) !== 0) continue;
if (!isOffRel(rel)) continue;
var rest = rel.slice(OFF_PREFIX.length);
var c = rest.indexOf(':');
var cat = c < 0 ? rest : rest.slice(0, c);
idx[cat] = (idx[cat] || 0) + 1;
}
} catch (e) {}
return idx;
}
function offCount(cat) { return (offCache && offCache[cat]) || 0; }
function offKeysOf(cat) {
var out = [];
try {
var pre = activePrefix() + ':' + OFF_PREFIX + cat + ':';
var preLen = activePrefix().length + 1;
for (var i = 0; i < localStorage.length; i++) {
var k = localStorage.key(i);
if (!k || k.indexOf(pre) !== 0) continue;
var rel = k.slice(preLen);                        // = dc-off-<cat>:<内容>
if (isOffRel(rel)) out.push(rel);                 // 只收真·关闭（值 = '1'）的卡
}
} catch (e) {}
return out;
}
var presetCntCache = {};
function presetGroups(cat) {
try { return (window.DEFAULT_CARD_DATA && window.DEFAULT_CARD_DATA[cat]) || []; } catch (e) { return []; }
}
function presetCount(cat) {
if (presetCntCache[cat] !== undefined) return presetCntCache[cat];
var n = 0;
presetGroups(cat).forEach(function (g) { if (Array.isArray(g) && Array.isArray(g[1])) n += g[1].length; });
presetCntCache[cat] = n;
return n;
}
function goffRecord() {
var raw; try { raw = store('dc-groups-off'); } catch (e) { return {}; }
try { var o = raw ? JSON.parse(raw) : null; return (o && typeof o === 'object' && !Array.isArray(o)) ? o : {}; } catch (e) { return {}; }
}
var goffRec = {};         // 每次 build 复位（读的是当前桌面键）
var goffCardsCache = {};  // cat -> 停用组内张数（同一条案出现在多个停用组只计一次）
var effOffCache = {};     // cat -> 实际取不到的张数
function goffNames(cat) { var a = goffRec[cat]; return Array.isArray(a) ? a : []; }
function goffNamesShown(cat, max) {
var a = goffNames(cat); max = max || 6;
return a.slice(0, max).join('、') + (a.length > max ? '…等' : '');
}
function goffSuffix(cat) {
var n = goffNames(cat).length;
return n ? '（整组停用 ' + n + ' 组·' + goffCards(cat) + ' 张）' : '';
}
function goffCards(cat) {
if (goffCardsCache[cat] !== undefined) return goffCardsCache[cat];
var kill = {}; goffNames(cat).forEach(function (g) { kill[g] = 1; });
var s = new Set();
presetGroups(cat).forEach(function (grp) { if (kill[grp[0]] && Array.isArray(grp[1])) grp[1].forEach(function (c) { s.add(c); }); });
goffCardsCache[cat] = s.size;
return goffCardsCache[cat];
}
function effOff(cat) {
if (effOffCache[cat] !== undefined) return effOffCache[cat];
var total = presetCount(cat);
if (!total || !goffNames(cat).length) { effOffCache[cat] = offCount(cat); return effOffCache[cat]; }
var n = offCount(cat);
try {
var api = window.defaultCardApiFor && window.activeStore ? window.defaultCardApiFor(window.activeStore()) : null;
if (api && api.isOff) {
n = 0;
presetGroups(cat).forEach(function (grp) { (grp[1] || []).forEach(function (c) { if (api.isOff(cat, c)) n++; }); });
} else {
n = Math.max(n, goffCards(cat));
}
} catch (e) { n = Math.max(offCount(cat), goffCards(cat)); }
effOffCache[cat] = n;
return n;
}
function goffLabel(cat) {
if (cat === 'dict') return '系统预设「词典」';
for (var i = 0; i < DCF.length; i++) if (DCF[i][0] === cat) return '功能字卡「' + DCF[i][1] + '」';
if (cat === 'main' || cat === 'kaomoji' || cat === 'emoji' || cat === 'touch') return '默认聊天字卡「' + (CC_LABEL[cat] || cat) + '」';
return '系统预设「' + (CC_LABEL[cat] || cat) + '」';
}
function dataCount(node) {
var n = 0;
try {
if (Array.isArray(node)) {
node.forEach(function (g) { if (Array.isArray(g) && Array.isArray(g[1])) n += g[1].length; else if (Array.isArray(g)) n += g.length; });
} else if (node && typeof node === 'object') {
Object.keys(node).forEach(function (k) { var v = node[k]; if (Array.isArray(v)) n += v.length; else if (v && typeof v === 'object') n += dataCount(v); });
}
} catch (e) {}
return n;
}
var CC_LABEL = {
text: '文字', kaomoji: '颜文字', emoji: 'emoji', sticker: '表情包', image: '图片', poke: '拍一拍', voice: '语音',
fish: '摸鱼', eat: '吃饭', period: '经期', water: '喝水', garden: '花园', sync: '同频', reach: '伸手',
cjian: '此间', room: '房间', piggy: '存钱罐', drift: '漂流瓶', interact: '互动回应', music: '音乐', mjfree: '梦角自由造句'
};
var CC_ORDER = Object.keys(CC_LABEL);
var poolCache = {};
function scopePool(scope, type) {
var key = scope + '|' + type;
if (poolCache[key] !== undefined) return poolCache[key];
var v = [];
try { v = (window.getScopedGroups ? window.getScopedGroups(type, scope) : []) || []; } catch (e) { v = []; }
poolCache[key] = v;
return v;
}
function offRecord(scope) {
var raw;
try { raw = scope === 'public' ? glob('cc-groups-public-off') : store('cc-groups-off'); } catch (e) { raw = null; }
try { var o = raw ? JSON.parse(raw) : null; return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; }
}
function offCountIn(rec) { var n = 0; Object.keys(rec).forEach(function (t) { if (Array.isArray(rec[t])) n += rec[t].length; }); return n; }
var DCF = [
['fish', '摸鱼', 35, true], ['eat', '吃饭', 35, true], ['period', '经期', 25, true], ['water', '喝水', 35, true],
['garden', '花园', 40, true], ['sync', '同频', 60, true], ['reach', '伸手', 55, true], ['cjian', '此间', 100, true],
['room', '房间', 100, true], ['piggy', '存钱罐', 100, true], ['drift', '漂流瓶', 100, true], ['interact', '互动回应', 100, true],
['music', '音乐', 100, true], ['deskcheck', '跨桌面查岗', 50, true],
['checkin', '寻踪日常', 100, false], ['pomo', '番茄钟', 100, false], ['care', 'TA的关心（经期）', 100, false],
['memo', '备忘提醒', 100, false], ['ask', 'TA主动提问', 100, false]
];
var JUMPS = {
defaultCards: ['.tab[data-page="page-chatcard"]', '#li-default-cards'],
dictCards: ['.tab[data-page="page-chatcard"]', '#li-dict-cards'],
funCards: ['.tab[data-page="page-chatcard"]', '#li-fun-cards'],
customPublic: ['.tab[data-page="page-chatcard"]', '#li-custom-cards-public'],
customOwn: ['.tab[data-page="page-chatcard"]', '#li-custom-cards'],
moodCards: ['.tab[data-page="page-chatcard"]', '#li-mood-cards'],
replyCards: ['.tab[data-page="page-chatcard"]', '#li-reply-cards'],
taMood: ['.tab[data-page="page-chatcard"]', '#li-ta-mood'],
quoteCards: ['.tab[data-page="page-chatcard"]', '#li-quote-cards'],
locCards: ['.tab[data-page="page-chatcard"]', '#li-loc-cards'],
checkinCards: ['.tab[data-page="page-chatcard"]', '#li-checkin-cards'],
deskcheck: ['.tab[data-page="page-chatcard"]', '#li-deskcheck'],
taCheckin: ['.tab[data-page="page-chatcard"]', '#li-ta-checkin'],
taAsk: ['.tab[data-page="page-chatcard"]', '#li-ta-ask'],
taChoose: ['.tab[data-page="page-chatcard"]', '#li-ta-choose'],
taCurious: ['.tab[data-page="page-chatcard"]', '#li-ta-curious'],
taRoast: ['.tab[data-page="page-chatcard"]', '#li-ta-roast'],
replySettings: '#row-general',
storage: '#row-storage-view'
};
function cls(lv) { return lv === 'ok' ? 'ca-ok' : lv === 'warn' ? 'ca-warn' : lv === 'bad' ? 'ca-bad' : 'ca-mute'; }
function rowHtml(label, value, lv, opt) {
opt = opt || {};
var lab = esc(label);
if (opt.jump) lab = '<span class="ca-jump" data-jump="' + esc(opt.jump) + '">' + lab + '</span>';
var v = esc(value);
var edit = opt.edit ? '<span class="ca-jump ca-edit" data-jump="' + esc(opt.edit) + '">调整</span>' : '';
var fix = '';
if (opt.fix) fix = '<button class="ca-fix" type="button" data-fix="' + esc(opt.fix) + '">' + esc(opt.fixLabel || '修复') + '</button>';
return '<div class="storage-row"><span>' + lab + '</span><b class="' + cls(lv) + '">' + v + edit + fix + '</b></div>';
}
function funnelHtml(items) {
var parts = [];
items.forEach(function (it, i) {
if (i) parts.push('<span class="sep">→</span>');
parts.push('<span class="st ' + (it.ok ? 'ca-flow-ok' : 'ca-flow-no') + '">' + (it.ok ? '✓' : '✕') + esc(it.t) + '</span>');
});
return '<div class="ca-funnel">' + parts.join('') + '</div>';
}
function cardHtml(title, inner, note) {
return '<div class="cal-card glass"><div class="cal-card-title">' + esc(title) + '</div>' + inner + (note ? '<div class="storage-hint">' + note + '</div>' : '') + '</div>';
}
function stripHtml(s) {
return String(s)
.replace(/<button[^>]*data-fix="[^"]*"[^>]*>[^<]*<\/button>/gi, '')
.replace(/<br\s*\/?>/gi, '\n')
.replace(/<\/(div|span|b|em|p|li)>/gi, ' ')
.replace(/<[^>]*>/g, '')
.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'")
.replace(/[ \t]{2,}/g, ' ')
.replace(/ +\n/g, '\n')
.replace(/\n{3,}/g, '\n\n')
.trim();
}
function push(title, inner, note) {
sections.push(cardHtml(title, inner, note));
lines.push('【' + title + '】');
lines.push(stripHtml(inner));
if (note) lines.push(stripHtml(note));
lines.push('');
}
function addFix(id, fn, describe) { fixMap[id] = fn; if (describe) fixDesc[id] = describe; }
function addIssue(lv, text) {
if (lv === 'warn' || lv === 'bad') issueCount++;
issues.push({ lv: lv, text: text });
}
function fixProb(id, key, def, after) {
addFix(id, function () {
recordUndo('own', key);
var ok = storeSet(key, def);
if (ok && after) { try { after(); } catch (e) {} }
return ok ? true : 'fail';
}, function () { return [key + '：' + num(store(key), def) + '% → ' + def + '%']; });
}
function fixEnable(id, key, after) {
addFix(id, function () {
recordUndo('own', key);
var ok = storeSet(key, '1');
if (ok && after) { try { after(); } catch (e) {} }
return ok ? true : 'fail';
}, function () { return [key + '：关闭 → 开启']; });
}
function fixReplyProb(id, key, def, after) {
addFix(id, function () {
recordUndo('own', 'reply-' + key);
var ok = replySet(key, def);
if (ok && after) { try { after(); } catch (e) {} }
return ok ? true : 'fail';
}, function () { return ['reply-' + key + '：' + replyNum(key, def) + '% → ' + def + '%']; });
}
function fixReplyEnable(id, key, after) {
addFix(id, function () {
recordUndo('own', 'reply-' + key);
var ok = replySet(key, '1');
if (ok && after) { try { after(); } catch (e) {} }
return ok ? true : 'fail';
}, function () { return ['reply-' + key + '：关闭 → 开启']; });
}
function fixGroupOff(id, scope, type) {
addFix(id, function () {
var key = scope === 'public' ? 'cc-groups-public-off' : 'cc-groups-off';
var o = offRecord(scope);
if (!o[type]) return false;
recordUndo(scope, key);
delete o[type];
var json = JSON.stringify(o);
var ok = scope === 'public' ? globSet(key, json) : storeSet(key, json);
try { if (window.ccReloadGroupsAfterExternalWrite) window.ccReloadGroupsAfterExternalWrite(); } catch (e) {}
return ok ? true : 'fail';
}, function () {
var o = offRecord(scope); var n = (o[type] || []).length;
return ['启用' + (scope === 'public' ? '公用' : '本桌面') + '「' + (CC_LABEL[type] || type) + '」被停用的 ' + n + ' 个分组'];
});
}
function fixPresetGroups(id, cat) {
addFix(id, function () {
var o = goffRecord();
if (!Array.isArray(o[cat]) || !o[cat].length) return false;
recordUndo('own', 'dc-groups-off');
delete o[cat];
return storeSet('dc-groups-off', JSON.stringify(o)) ? true : 'fail';   // 全清空时写 '{}'，与 default-cards.js 的写入口径一致
}, function () {
return ['启用' + goffLabel(cat) + '被整组停用的 ' + goffNames(cat).length + ' 个分组（' + goffCards(cat) + ' 张字卡恢复使用，组内单卡开关不动）'];
});
}
function fixCardOffs(id, cat) {
addFix(id, function () {
var ks = offKeysOf(cat);
if (!ks.length) return false;
var ok = false;
ks.forEach(function (short) { recordUndo('own', short); if (storeSet(short, '0')) ok = true; });
return ok ? true : 'fail';
}, function () { return ['恢复「' + (CC_LABEL[cat] || cat) + '」已单卡关闭的 ' + offKeysOf(cat).length + ' 张字卡']; });
}
function registerBulk(id) { bulkFixes.push(id); }
function build() {
offCache = buildOffIndex();
presetCntCache = {}; poolCache = {};
goffRec = goffRecord(); goffCardsCache = {}; effOffCache = {};
sections = []; lines = []; fixMap = {}; fixDesc = {}; bulkFixes = []; issueCount = 0; issues = [];
var lock = locked();
var dcEn = boolOf(store('dc-enabled'), true);
var dcfEn = boolOf(store('dcf-enabled'), true);
var mcEn = boolOf(store('mc-enabled'), true);
var all = dcpAll();
var customTotal = 0;
try { customTotal = window.cardLockCustomCount ? window.cardLockCustomCount() : 0; } catch (e) { customTotal = 0; }
var contactsArr = contacts();
var pubOff = offRecord('public');
var ownOff = offRecord('own');
var ownUsable = 0, pubUsable = 0;
CC_ORDER.forEach(function (t) {
scopePool('own', t).forEach(function (g) { ownUsable += (g && Array.isArray(g[1]) ? g[1].length : 0); });
scopePool('public', t).forEach(function (g) { pubUsable += (g && Array.isArray(g[1]) ? g[1].length : 0); });
});
var ownGroups = CC_ORDER.reduce(function (n, t) { return n + scopePool('own', t).length; }, 0);
var pubGroups = CC_ORDER.reduce(function (n, t) { return n + scopePool('public', t).length; }, 0);
var deferred = deferredLibs();                     // 大库 IDB 回填挂起：本次读数可能偏少
var cspCust = clampPct(replyNum('csp-cust', 50));
var dcUseChat = boolOf(store('dc-use-chat'), true);        // 裸键：default-cards.js 场景开关，非 reply 命名空间
var dcOvRaw = clampPct(num(store('dc-overall-chat'), 30)); // 裸键：同上（chatcard.js 也按裸键读）
var dcOvEff = Math.round(dcOvRaw * all / 100);
var qsEn = replyBool('qs-en', true);
var qsProbRaw = clampPct(replyNum('qs-prob', 25));
var qsProbEff = Math.round(qsProbRaw * all / 100);        // quote-spell.js 套总档
var qsCc = replyBool('qs-cc', true);
var qsMinN = Math.max(1, Math.min(10, replyNum('qs-min', 2)));
var qsMaxN = Math.max(qsMinN, Math.min(10, replyNum('qs-max', 5)));
var qsPairOwn = replyBool('qs-pair-own', false);
var dictUseChat = boolOf(store('dict-use-chat'), true);
try { if (window.dictUse) dictUseChat = window.dictUse('chat') !== false; } catch (e) {}
var dictOvChat = clampPct(num(store('dict-overall-chat'), 75));
try { if (window.dictOverall) dictOvChat = clampPct(num(window.dictOverall('chat'), 75)); } catch (e) {}
var dictPoolN = Math.max(0, presetCount('dict') - effOff('dict'));
var mjfEn = replyBool('mjf-en', true);
var mjfProb = clampPct(replyNum('mjf-prob', 20));         // 不过总档
var MJF_SRC = [['mjf-src-cc', 'mjf-w-cc', '自定义字卡', 50], ['mjf-src-def', 'mjf-w-def', '默认聊天字卡', 25], ['mjf-src-dict', 'mjf-w-dict', '词典', 25]];
var mjfSrcOn = MJF_SRC.filter(function (s) { return replyBool(s[0], true) && replyNum(s[1], s[3]) > 0; });
var rcProbRaw = clampPct(num(store('rcard-prob'), 30));   // 裸键：mood-reply-cards.js 的回应字卡概率
var cfProbRaw = clampPct(replyNum('cf-prob', 20));
var rcProbEff = Math.round(rcProbRaw * all / 100);
var cfProbEff = Math.round(cfProbRaw * all / 100);
var pyEn = replyBool('py-en', true);
var pyProb = clampPct(replyNum('py-prob', 50));
var rcSw = boolOf(store('rc-enabled'), true);        // 裸键：聊天回应字卡总开关（与「撤回后补发」的 reply-rc-en 不是同一个键）
var rnProb = clampPct(replyNum('rn-prob', 20));
var asEn = replyBool('as-en', true);
var dndEn = replyBool('dnd-en', false);
var ATTACH = [['touch-prob', '拍一拍', 5], ['sticker-prob', '表情包', 10], ['emoji-prob', 'emoji', 5], ['image-prob', '图片', 5], ['voice-prob', '语音', 10], ['kaomoji-prob', '颜文字', 5], ['quote-prob', '引用', 30]];
var attachOn = ATTACH.filter(function (a) { return replyNum(a[0], a[2]) > 0; });
var mediaOff = clampPct(replyNum('sticker-prob', 10)) === 0 && clampPct(replyNum('image-prob', 5)) === 0;
if (lock) addIssue('bad', '系统预设字卡被「二级密码锁」整体锁定（#319 防未成年人保护）——默认聊天字卡、词典（含词典拼字）等系统预设池当前都取不到，下方开关全开也无效。到开屏公告区「防未成年人·内置字卡锁定」卡点「输入密码解锁」即可恢复。');
if (customTotal === 0 && lock) addIssue('bad', '你还没有任何自定义字卡，且系统预设字卡被锁定：联系人回复会非常单薄。建议先在「字卡库」里添加几张自定义字卡，或解锁系统预设。');
if (!dcEn) addIssue('warn', '系统预设「聊天默认字卡」总开关关闭：聊天/信箱/朋友圈都不会混入系统预设聊天字卡。');
if (!dcfEn) addIssue('warn', '「其他互动功能字卡」总开关关闭：摸鱼/吃饭/花园等功能触发时不再出字卡（不影响聊天默认字卡）。');
if (all === 0) addIssue('warn', '系统预设字卡「聊天触发概率总档」为 0%：所有系统预设聊天概率归零。');
if (ownUsable + pubUsable === 0 && !lock) addIssue('warn', '当前桌面没有任何「可用的自定义字卡」。');
if (!pubGroups) addIssue('warn', '公用字卡库为空（所有桌面共享的库）。');
['main', 'kaomoji', 'emoji', 'touch'].forEach(function (k) {
var total = presetCount(k), off = effOff(k), gn = goffNames(k).length;
if (total > 0 && off >= total) addIssue('warn', '默认聊天字卡「' + CC_LABEL[k] + '」分类内 ' + total + ' 张已' + (gn ? '全部关闭（单卡关闭 ' + offCount(k) + ' 张、整组停用 ' + gn + ' 个分组）' : '全部单卡关闭') + '，实际无可用内容。');
if (!boolOf(store('dc-cat-' + k), true)) addIssue('warn', '默认聊天字卡「' + CC_LABEL[k] + '」分类开关被关闭。');
if (num(store('dc-prob-' + k), 25) === 0) addIssue('warn', '默认聊天字卡「' + CC_LABEL[k] + '」分类占比为 0%，该分类不会被抽中。');
});
DCF.forEach(function (d) {
var key = d[0], name = d[1], def = d[2], hasPool = d[3];
if (key === 'deskcheck') return;
if (num(store('dcf-' + key), def) === 0 && dcfEn) addIssue('warn', '功能字卡「' + name + '」概率为 0%，该功能不再出字卡。');
if (hasPool && presetCount(key) > 0 && effOff(key) >= presetCount(key)) addIssue('warn', '功能字卡「' + name + '」预设内容已' + (goffNames(key).length ? '全部关闭（单卡 ' + offCount(key) + ' 张、整组停用 ' + goffNames(key).length + ' 组）' : '全部单卡关闭') + '。');
});
Object.keys(goffRec).forEach(function (cat) {
var gn = goffNames(cat).length;
if (!gn) return;
addIssue('warn', goffLabel(cat) + '有 ' + gn + ' 个分组被整组停用（组内 ' + goffCards(cat) + ' 张不参与抽取）：' + goffNamesShown(cat) + '。分组开关在该分类页的分组标题右侧。');
});
Object.keys(ownOff).forEach(function (t) { if ((ownOff[t] || []).length) addIssue('warn', '本桌面专属字卡「' + (CC_LABEL[t] || t) + '」有 ' + ownOff[t].length + ' 个分组被停用。'); });
Object.keys(pubOff).forEach(function (t) { if ((pubOff[t] || []).length) addIssue('warn', '公用字卡「' + (CC_LABEL[t] || t) + '」有 ' + pubOff[t].length + ' 个分组被停用。'); });
var health = { tokens: 0, missing: 0, bigMedia: 0, badVoice: 0 };
try { if (window.__ccAuditHealth) health = window.__ccAuditHealth() || health; } catch (e) {}
if (health.missing > 0) addIssue('bad', '检测到 ' + health.missing + ' 张图片/表情卡在媒体池里已丢失（聊天里会显示占位或发不出），多为导入的备份未含图片——需从有完整图片的源头设备重新导出「完整备份」再导入，或用「查看存储→媒体池重建」尝试自愈。');
if (health.badVoice > 0) addIssue('warn', '检测到 ' + health.badVoice + ' 条语音卡数据格式异常（可能无法播放）。');
if (health.bigMedia > 0) addIssue('warn', '检测到 ' + health.bigMedia + ' 张超大图片卡（>512KB），字卡库体积大、iOS/安卓容易卡顿，建议到「查看存储→字卡库瘦身」清理。');
if (rnProb >= 100) addIssue('bad', '「已读不回概率」为 100%：TA 只显示回执、不再回复任何内容——所有字卡与互动都不会出现（回复设置→聊天 最上面的被动回复组）。');
else if (rnProb > 60) addIssue('warn', '「已读不回概率」为 ' + rnProb + '%：大多数消息只会显示回执、不再回复内容，字卡与互动基本看不到（这是可选偏好；若你正困惑「字卡用不到」，先看这一项）。');
if (qsEn && qsProbEff === 0 && qsProbRaw > 0) addIssue('warn', '「词典拼字」存盘 ' + qsProbRaw + '% 但被「系统预设字卡·聊天触发概率」总档 ' + all + '% 缩到 0%——拼字实际不会触发（两行都在 回复设置→聊天 里）。');
if (!qsEn) addIssue('warn', '「词典拼字」总开关关闭：词典语录字卡不会参与拼字出镜。');
else if (qsProbRaw === 0) addIssue('warn', '「词典拼字」概率为 0%：词典语录字卡不会参与拼字出镜。');
else {
var dictBlock = !dictUseChat ? '词典的「聊天使用」被关闭' : (dictOvChat === 0 ? '词典的「聊天概率」为 0%' : ((dictPoolN <= 0) ? '词典抽卡池为空（语录被逐张关闭' + (goffNames('dict').length ? '或整组停用 ' + goffNames('dict').length + ' 组' : '') + '）' : ''));
if (dictBlock) addIssue('warn', '「词典拼字」开着且概率生效，但' + dictBlock + '——拼字抽不到卡，去「字卡库→默认字卡·词典」页调整。');
}
if (!mjfEn) addIssue('warn', '「梦角自由造句」总开关关闭。');
else if (mjfProb === 0) addIssue('warn', '「梦角自由造句」概率为 0%。');
else if (!mjfSrcOn.length) addIssue('warn', '「梦角自由造句」开着，但三个语料来源（自定义字卡/默认聊天字卡/词典）全关或权重全为 0——不会触发。');
if (!pyEn) addIssue('warn', '「多字卡回复」总开关关闭：每条消息只回一条、每条只用一张字卡；#1236 起它同时是词典拼字的总闸（关掉＝单气泡拼字与逐卡连发都不触发）。');
if (cspCust === 0) addIssue('warn', '「自定义字卡占比」为 0%：TA 的纯文字回复会尽量让系统预设默认字卡覆盖，你自己建的字卡基本不出现（想反过来就把它调高）。');
if (!attachOn.length) addIssue('warn', '拍一拍/表情包/emoji/图片/语音/颜文字/引用 七项附加概率全为 0：回复只剩纯文字（回复设置→聊天 的被动回复组）。');
else if (mediaOff) addIssue('warn', '「表情包概率」「图片概率」都为 0：字卡库里的表情包与图片字卡不会在聊天里出现（这两项是命中后往同一条回复里加图，不是独立机制，所以平时不容易联想到它们卡住了媒体字卡）。');
if (!issues.length) addIssue('ok', '未发现明显问题：字卡各链路按当前设置正常取用。');
var badN = 0, warnN = 0;
issues.forEach(function (v) { if (v.lv === 'bad') badN++; else if (v.lv === 'warn') warnN++; });
var verdictInner = '';
var headLv, headTxt;
if (lock) { headLv = 'bad'; headTxt = '系统预设字卡被二级密码锁住，先用开屏密码解锁'; }
else if (badN) { headLv = 'bad'; headTxt = '有 ' + badN + ' 个需要处理的问题（字卡可能用不到）'; }
else if (warnN) { headLv = 'warn'; headTxt = '整体可用，有 ' + warnN + ' 项可优化'; }
else { headLv = 'ok'; headTxt = '一切正常：字卡按当前设置正常参与回复'; }
verdictInner += (deferred ? '<div class="ca-banner ca-warn">⚠ 部分字卡还没从数据库取回（大库回填中），本次可用张数可能偏少，结果仅供参考。<button class="ca-fix" type="button" data-load="full">点此加载完整字卡</button></div>' : '');
if (deferred) issueCount++;
verdictInner += '<div class="ca-headline ' + cls(headLv) + '">' + (headLv === 'ok' ? '✓ ' : headLv === 'warn' ? '! ' : '✕ ') + esc(headTxt) + '</div>';
issues.forEach(function (v) { verdictInner += '<div class="ca-issues ' + cls(v.lv) + '">● ' + esc(v.text) + '</div>'; });
verdictInner += rowHtml('系统预设字卡', lock ? '被锁停' : ((dcEn || dcfEn) ? '部分/全部可用' : '总开关关闭'), lock ? 'bad' : 'ok', { edit: 'defaultCards' });
verdictInner += rowHtml('当前桌面可用自定义字卡', '本桌面 ' + ownUsable + ' 张 · 公用 ' + pubUsable + ' 张（' + (ownGroups + pubGroups) + ' 组）', ownUsable + pubUsable > 0 ? 'ok' : 'mute', { edit: 'customOwn' });
var fixable = [];
if (!lock) {
if (!dcEn) fixable.push({ id: 'fx-dc-en', key: 'dc-enabled', kind: 'en' });
if (!dcfEn) fixable.push({ id: 'fx-dcf-en', key: 'dcf-enabled', kind: 'en' });
if (all === 0) fixable.push({ id: 'fx-dcp-all', key: 'reply-dcp-all', kind: 'num', v: 100 });
['main', 'kaomoji', 'emoji', 'touch'].forEach(function (k) {
if (!boolOf(store('dc-cat-' + k), true)) fixable.push({ id: 'fx-dc-cat-' + k, key: 'dc-cat-' + k, kind: 'en' });
if (num(store('dc-prob-' + k), 25) === 0) fixable.push({ id: 'fx-dc-prob-' + k, key: 'dc-prob-' + k, kind: 'num', v: 25 });
if (presetCount(k) > 0 && effOff(k) >= presetCount(k)) fixable.push({ id: 'fx-dc-off-' + k, kind: 'cardoff', cat: k });
});
DCF.forEach(function (d) {
if (d[0] === 'deskcheck') return;
if (num(store('dcf-' + d[0]), d[2]) === 0) fixable.push({ id: 'fx-dcf-' + d[0], key: 'dcf-' + d[0], kind: 'num', v: d[2] });
if (d[3] && presetCount(d[0]) > 0 && effOff(d[0]) >= presetCount(d[0])) fixable.push({ id: 'fx-dcf-off-' + d[0], kind: 'cardoff', cat: d[0] });
});
Object.keys(goffRec).forEach(function (cat) {
if (goffNames(cat).length) fixable.push({ id: 'fx-goff-dc-' + cat, kind: 'goff', cat: cat });
});
}
fixable.forEach(function (f) {
if (f.kind === 'en') fixEnable(f.id, f.key);
else if (f.kind === 'num') fixProb(f.id, f.key, f.v, f.key.indexOf('dcf-') === 0 ? function () { try { window.dcfRefreshUI(f.key.slice(4)); } catch (e) {} } : null);
else if (f.kind === 'cardoff') fixCardOffs(f.id, f.cat);
else if (f.kind === 'goff') fixPresetGroups(f.id, f.cat);
registerBulk(f.id);
});
Object.keys(ownOff).forEach(function (t) { if ((ownOff[t] || []).length) { var id = 'fx-goff-own-' + t; fixGroupOff(id, 'own', t); registerBulk(id); } });
Object.keys(pubOff).forEach(function (t) { if ((pubOff[t] || []).length) { var id2 = 'fx-goff-pub-' + t; fixGroupOff(id2, 'public', t); registerBulk(id2); } });
if (bulkFixes.length) {
addFix('__allfix', function () {
var n = 0;
bulkFixes.forEach(function (id) { try { if (fixMap[id]) { var r = fixMap[id](); if (r !== false && r !== 'fail') n++; } } catch (e) {} });
try { if (window.dcfRefreshUI) DCF.forEach(function (d) { window.dcfRefreshUI(d[0]); }); } catch (e) {}
return n > 0 ? true : false;
}, function () {
var out = [];
bulkFixes.forEach(function (id) { try { if (fixDesc[id]) out = out.concat(fixDesc[id]()); } catch (e) {} });
return out;
});
verdictInner += '<div class="ca-fixbar"><button class="storage-clear" type="button" data-fix="__allfix">一键修复系统预设可用</button></div>';
verdictInner += '<div class="ca-sub">上述修复只把「概率回默认、开关打开、分组启用、单卡关闭清空」，不改动任何字卡内容；二级密码锁需本人去开屏解锁。</div>';
}
push('自检结论', verdictInner, null);
var chainInner = '';
var replyFixables = [];
function replyFixSpec(m) {
if (!m.fix) return null;
var id = 'inl-rs-' + m.id;
if (m.fix.kind === 'en') fixReplyEnable(id, m.fix.key);
else if (m.fix.kind === 'num') fixReplyProb(id, m.fix.key, m.fix.v);
else if (m.fix.kind === 'fn' && typeof m.fix.run === 'function') addFix(id, m.fix.run);
else return null;
replyFixables.push(id);
return id;
}
var MECH = [
{
id: 'qs', name: '词典拼字', key: 'qs-en · qs-prob', ok: !lock && pyEn && qsEn && qsProbEff > 0 && dictUseChat && dictOvChat > 0 && dictPoolN > 0,
txt: '存盘 ' + qsProbRaw + '% · 生效 ' + qsProbEff + '%（' + humanProb(qsProbEff, 'reply') + '）',
extra: '池 ' + dictPoolN + ' 条 · ' + (qsCc ? '混用自定义字卡' : '只用词典语录') + ' · 每次拼 ' + qsMinN + '~' + qsMaxN + ' 张' + (qsPairOwn ? '（单设）' : '（跟随多字卡回复）'),
gates: [{ t: '锁', ok: !lock }, { t: '多字卡总闸', ok: pyEn }, { t: '拼字开关', ok: qsEn }, { t: '拼字概率', ok: qsProbEff > 0 }, { t: '词典聊天使用', ok: dictUseChat }, { t: '词典概率', ok: dictOvChat > 0 }, { t: '抽卡池', ok: dictPoolN > 0 }],
fix: (!qsEn || !pyEn || qsProbRaw === 0) ? {
kind: 'fn', label: (!qsEn ? '打开' : (!pyEn ? '开多字卡' : '恢复概率')), run: function () {
var n = 0;
if (!replyBool('qs-en', true)) { recordUndo('own', 'reply-qs-en'); replySet('qs-en', '1'); n++; }
if (!replyBool('py-en', true)) { recordUndo('own', 'reply-py-en'); replySet('py-en', '1'); n++; }
if (replyNum('qs-prob', 25) === 0) { recordUndo('own', 'reply-qs-prob'); replySet('qs-prob', 25); n++; }
return n > 0;
}
} : null
},
{
id: 'mjf', name: '梦角自由造句', key: 'mjf-en · mjf-prob', ok: mjfEn && mjfProb > 0 && mjfSrcOn.length > 0,
txt: mjfProb + '%（' + humanProb(mjfProb, 'reply') + '，此概率不过总档）',
extra: mjfSrcOn.length ? '语料来源：' + mjfSrcOn.map(function (s) { return s[2]; }).join(' / ') : '语料来源：全关',
gates: [{ t: '总开关', ok: mjfEn }, { t: '概率', ok: mjfProb > 0 }, { t: '语料来源', ok: mjfSrcOn.length > 0 }],
fix: !mjfEn ? { kind: 'en', key: 'mjf-en', label: '打开' } : (mjfProb === 0 ? { kind: 'num', key: 'mjf-prob', v: 20, label: '恢复概率' } : null)
},
{
id: 'rc', name: '聊天回应字卡', key: 'rc-enabled · rcard-prob · cf-prob',
ok: rcSw && rcProbEff > 0,
txt: '整条替换 存盘 ' + rcProbRaw + '% · 生效 ' + rcProbEff + '% ｜ 连接词追加 存盘 ' + cfProbRaw + '% · 生效 ' + cfProbEff + '%' + (all < 100 ? '（总档 ' + all + '% 缩放）' : ''),
extra: '', gates: [{ t: '开关', ok: rcSw }, { t: '整条替换', ok: rcProbEff > 0 }],
fix: (!rcSw || rcProbRaw === 0) ? {
kind: 'fn', label: (!rcSw ? '打开' : '恢复概率'), run: function () {
if (!boolOf(store('rc-enabled'), true)) storeSet('rc-enabled', '1');
if (num(store('rcard-prob'), 30) === 0) storeSet('rcard-prob', 30);
return true;
}
} : null
},
{
id: 'py', name: '多字卡回复', key: 'py-en · py-prob', ok: pyEn && pyProb > 0,
txt: (pyEn ? '开' : '关') + ' · ' + pyProb + '%（' + humanProb(pyProb, 'reply') + '，不过总档） · 每条消息 ' + Math.max(1, Math.min(10, replyNum('py-min', 2))) + '~' + Math.max(1, Math.min(10, replyNum('py-max', 5))) + ' 条',
extra: '', gates: [{ t: '总开关', ok: pyEn }, { t: '概率', ok: pyProb > 0 }],
fix: (!pyEn || pyProb === 0) ? {
kind: 'fn', label: (!pyEn ? '打开' : '恢复概率'), run: function () {
if (!replyBool('py-en', true)) { recordUndo('own', 'reply-py-en'); replySet('py-en', '1'); }
if (replyNum('py-prob', 50) === 0) { recordUndo('own', 'reply-py-prob'); replySet('py-prob', 50); }
return true;
}
} : null
}
];
MECH.forEach(function (m) {
var fixId = replyFixSpec(m);
chainInner += '<div class="storage-row"><span>' + esc(m.name) + '<span class="ca-sub">' + esc(m.key) + '</span></span><b class="' + (m.ok ? 'ca-ok' : 'ca-warn') + '">' +
esc(m.txt) + (m.extra ? ' · ' + esc(m.extra) : '') +
(fixId && !m.ok ? ' <button class="ca-fix" type="button" data-fix="' + fixId + '">' + esc(m.fix.label) + '</button>' : '') +
' <span class="ca-jump ca-edit" data-jump="@reply:chat">调整</span></b></div>' + funnelHtml(m.gates);
});
var presetFinal = (lock || !dcEn || !dcUseChat) ? 0 : Math.round(dcOvEff * (100 - cspCust) / 100);
chainInner += '<div class="ca-ratio"><div class="ca-ratio-bar"><i style="width:' + presetFinal + '%"></i><u style="width:' + (100 - presetFinal) + '%"></u></div>' +
'<div class="ca-ratio-legend"><span class="ca-ok">预设默认字卡覆盖 ' + presetFinal + '%</span><span class="ca-mute">其余 ' + (100 - presetFinal) + '%：自定义字卡 / 兜底池</span></div></div>';
var idCsp = 'inl-rs-csp';
var cspFix = '';
if (cspCust === 0 && !lock) { fixReplyProb(idCsp, 'csp-cust', 50); replyFixables.push(idCsp); cspFix = idCsp; }
chainInner += rowHtml('自定义字卡占比（csp-cust）', cspCust + '%' + (cspCust === 0 ? ' · 自定义字卡基本不出现' : (cspCust >= 100 ? ' · 预设默认字卡基本不覆盖' : '')), cspCust === 0 ? 'warn' : 'ok', { fix: cspFix, edit: '@reply:chat' });
chainInner += rowHtml('默认聊天字卡 · 聊天使用 / 概率（dc-use-chat · dc-overall-chat）', (dcUseChat ? '场景开' : '场景关') + ' · 存盘 ' + dcOvRaw + '% · 生效 ' + dcOvEff + '%（总档 ' + all + '%）', (!dcUseChat || dcOvEff === 0 || !dcEn) ? 'warn' : 'ok', { edit: 'defaultCards' });
chainInner += funnelHtml([{ t: '锁', ok: !lock }, { t: '总开关', ok: dcEn }, { t: '聊天场景', ok: dcUseChat }, { t: '总档', ok: all > 0 }, { t: '聊天概率', ok: dcOvEff > 0 }, { t: '自定义占比放行', ok: cspCust < 100 }]);
var attachMech = [['sticker-prob', '表情包'], ['image-prob', '图片'], ['kaomoji-prob', '颜文字'], ['touch-prob', '拍一拍'], ['emoji-prob', 'emoji'], ['voice-prob', '语音'], ['quote-prob', '引用']];
var ATTACH_DEF = {};
ATTACH.forEach(function (a) { ATTACH_DEF[a[0]] = a[2]; });
var attachTxt = attachMech.map(function (a) { return a[1] + ' ' + clampPct(replyNum(a[0], ATTACH_DEF[a[0]])) + '%'; }).join(' · ');
var attachNeedFix = (!attachOn.length || mediaOff) && !lock;
if (attachNeedFix) {
addFix('inl-rs-attach', function () {
var okAny = false;
function fixOne(a) { recordUndo('own', 'reply-' + a[0]); if (replySet(a[0], a[2])) okAny = true; }
if (attachOn.length) {
ATTACH.forEach(function (a) { if (a[0] === 'sticker-prob' || a[0] === 'image-prob') fixOne(a); });
} else {
ATTACH.forEach(fixOne);
}
return okAny ? true : 'fail';
});
replyFixables.push('inl-rs-attach');
}
if (mediaOff && attachOn.length) attachTxt += ' · 表情包/图片字卡不会出现';
chainInner += rowHtml('附加件（命中后往同一条回复里加内容）', attachTxt, (!attachOn.length || mediaOff) ? 'warn' : 'ok',
{ fix: attachNeedFix ? 'inl-rs-attach' : '', fixLabel: attachOn.length ? '恢复表情包/图片' : '全部恢复默认', edit: '@reply:chat' });
chainInner += rowHtml('已读不回概率（rn-prob）', rnProb + '%' + (rnProb >= 100 ? ' · TA 不再回复任何内容' : (rnProb > 60 ? ' · 大多数消息只显示回执' : '')), rnProb >= 100 ? 'bad' : rnProb > 60 ? 'warn' : 'ok', { edit: '@reply:chat' });
chainInner += rowHtml('主动发送（as-en · as-prob）', (asEn ? '开 · ' + clampPct(replyNum('as-prob', 30)) + '%' : '关（TA 不主动找你）') + (dndEn ? ' · 免打扰中' : ''), 'mute', { edit: '@reply:chat' });
if (replyFixables.length) {
addFix('__allfix-reply', function () {
var n = 0;   // 同 __allfix：按实际落地数回报，全空转时不假报「已修复」
replyFixables.forEach(function (id) { try { if (fixMap[id]) { var r = fixMap[id](); if (r !== false && r !== 'fail') n++; } } catch (e) {} });
return n > 0 ? true : false;
});
chainInner += '<div class="ca-fixbar"><button class="storage-clear" type="button" data-fix="__allfix-reply">一键恢复字卡链路</button></div>';
chainInner += '<div class="ca-sub">只把「开关打开、概率回默认」——不改字卡内容、不动你的回复速度/条数等偏好。</div>';
}
push('回复链路（回复设置 → 聊天）', chainInner,
'字卡出镜＝「这条回复发生了」×「抽卡池有货」×「这条回复的内容名额被字卡类机制抢到」。本节的漏斗任一 ✕ 该机制就不出字卡。<br>' +
'<b>总档</b>（reply-dcp-all）统一缩放系统预设侧概率（生效＝存盘×总档÷100）；<b>梦角自由造句</b>不过总档，<b>默认聊天字卡</b>只缩放整体概率、分类占比不缩放。<br>' +
'<b>预设默认字卡覆盖</b>＝生效聊天概率 ×(1−自定义字卡占比)：先抽自定义字卡，最后按 csp-cust 掷签决定要不要让预设覆盖——所以「系统预设 X% / 自定义 (100−X)%」的说法不成立，两者不是二选一。<br>' +
'点每行「调整」直达对应设置页（回复设置侧的行直达「回复设置 → 聊天」；「默认聊天字卡」那行去字卡库的默认字卡页）。情绪/心意/意图、TA 的心情等不受二级锁影响的池在下方「五」节。');
var lockInner = '';
lockInner += rowHtml('当前状态', lock ? '锁定中（系统预设字卡整体停用）' : '已解锁', lock ? 'bad' : 'ok');
lockInner += rowHtml('存储键', GNS + ':cardlock-state（全局，不随桌面）', 'mute');
push('一、二级密码锁（#319 防未成年人）', lockInner,
'锁定时：默认聊天字卡、词典（含词典拼字）、其他互动功能字卡的系统预设内容全部取不到，各页开关看起来「开了却没效果」属正常。<br><b>不受此锁影响（#499 豁免）</b>：聊天情绪字卡、心意字卡、交流意图、聊天回应字卡、TA 的心情、今日情话、位置卡、查岗问题库、TA 主动提问——未解锁也照常使用。<br><b>「浏览受锁、回应不受锁」（#1422）</b>：贴贴的回应与婉拒、游戏邀请的婉拒、朋友圈 TA 的点评与回复、我发出的邀请预设——这六组已进【其他互动功能字卡→互动回应】，锁定时<b>在库里看不到也搜不到</b>（跟系统预设整体一个口径），但 TA <b>照样会按它们说话</b>：婉拒与回应是交互的必需回应，锁定的只是浏览入口，不能出现「拒绝了 TA 的贴贴邀请之后一句话都不回」。解锁后可见可关，关掉的句子即刻从回应里退场（整组停用同理）。<br>解锁：开屏公告区「防未成年人·内置字卡锁定」卡点「输入密码解锁」；重锁：同卡一键重新上锁。');
var dcInner = '';
var idDcEn = 'inl-dc-en';
if (!dcEn && !lock) fixEnable(idDcEn, 'dc-enabled');
dcInner += rowHtml('总开关（dc-enabled）', dcEn ? '开启' : '关闭', dcEn ? 'ok' : 'warn', { fix: (!dcEn && !lock) ? idDcEn : '', edit: 'defaultCards' });
['chat', 'mail', 'feed'].forEach(function (k, i) {
var nm = ['聊天', '信箱', '朋友圈'][i];
var on = boolOf(store('dc-use-' + k), true);
var id = 'inl-dc-use-' + k;
if (!on && !lock) fixEnable(id, 'dc-use-' + k);
dcInner += rowHtml(nm + '使用（dc-use-' + k + '）', on ? '开启' : '关闭', on ? 'ok' : 'warn', { fix: (!on && !lock) ? id : '', edit: 'defaultCards' });
});
['chat', 'mail', 'feed'].forEach(function (k, i) {
var nm = ['聊天', '写信', '朋友圈'][i];
var def = k === 'feed' ? 100 : 30;
var v = num(store('dc-overall-' + k), def);
var id = 'inl-dc-ov-' + k;
if (v === 0 && !lock) fixProb(id, 'dc-overall-' + k, def);
dcInner += rowHtml(nm + '概率（dc-overall-' + k + '）', v + '% · ' + humanProb(v, 'reply'), v === 0 ? 'warn' : 'ok', { fix: (v === 0 && !lock) ? id : '', edit: 'defaultCards' });
});
['main', 'kaomoji', 'emoji', 'touch'].forEach(function (k) {
var cat = boolOf(store('dc-cat-' + k), true);
var prob = num(store('dc-prob-' + k), 25);
var total = presetCount(k), off = offCount(k), gn = goffNames(k).length;
var avail = total - effOff(k);   // #932：单卡闸与分组闸合并后的真实可用张数
var funnel = funnelHtml([
{ t: '锁', ok: !lock }, { t: '总开关', ok: dcEn }, { t: '聊天场景', ok: dcUseChat }, { t: '总档', ok: all > 0 },
{ t: '分类', ok: cat }, { t: '占比', ok: prob > 0 }, { t: '内容', ok: avail > 0 }
]);
var usable = !lock && dcEn && dcUseChat && all > 0 && cat && prob > 0 && avail > 0;
var idCat = 'inl-dc-cat-' + k, idProb = 'inl-dc-prob-' + k, idOff = 'inl-dc-off-' + k, idGoff = 'inl-dc-goff-' + k;
if (!lock) {
if (!cat) fixEnable(idCat, 'dc-cat-' + k);
if (prob === 0) fixProb(idProb, 'dc-prob-' + k, 25);
if (total > 0 && avail <= 0) fixCardOffs(idOff, k);
if (gn) fixPresetGroups(idGoff, k);
}
dcInner += '<div class="storage-row"><span>' + esc(CC_LABEL[k]) + '（dc-cat-' + k + ' · dc-prob-' + k + '）</span><b class="' + (usable ? 'ca-ok' : 'ca-warn') + '">' +
(cat ? '开' : '关') + ' · 占比 ' + prob + '%（聊天生效 ' + dcOvEff + '%×' + prob + '% ≈ ' + humanProb(dcOvEff * prob / 100, 'reply') + '） · ' + total + ' 张' + (off ? '（单卡关 ' + off + '）' : '') + goffSuffix(k) +
(!cat && !lock ? ' <button class="ca-fix" type="button" data-fix="' + idCat + '">启用</button>' : '') +
(prob === 0 && !lock ? ' <button class="ca-fix" type="button" data-fix="' + idProb + '">恢复占比</button>' : '') +
(total > 0 && avail <= 0 && off > 0 && !lock ? ' <button class="ca-fix" type="button" data-fix="' + idOff + '">恢复单卡</button>' : '') +
(gn && !lock ? ' <button class="ca-fix" type="button" data-fix="' + idGoff + '">启用分组</button>' : '') +
' <span class="ca-jump ca-edit" data-jump="defaultCards">调整</span></b></div>' + funnel;
});
push('二、系统预设 · 聊天默认字卡', dcInner,
'漏斗＝「锁 → 总开关 → 聊天场景 → 总档 → 分类开关 → 分类占比>0 → 有未关闭的内容」，任一 ✕ 该分类就抽不到。聊天生效概率＝dc-overall-chat 经总档缩放后的值（分类占比是命中后的相对权重，不再乘总档）。<br><b>内容闸口径</b>：单卡关闭与「整组停用」(#926，分组标题右侧开关，存 dc-groups-off) 合并统计——整组停用的组内字卡同样不参与抽取，所以一行可能显示「0 张可用」而单卡开关全是开的。<br><b>注意</b>：分类占比高不等于「回复里就有这张卡」——预设抽中后还要过「自定义字卡占比 csp-cust」这一签才会覆盖自定义文本，实际覆盖率见上方「回复链路」节。<br><b>怎么调</b>：点每行「调整」进「聊天默认字卡」页改开关/占比/分组开关，或点「修复」恢复默认（「启用分组」只放开分组、不动组内单卡开关）。');
var dictInner = '';
var dictAnyUse = false, dictAnyProb = false;
['chat', 'mail', 'feed'].forEach(function (k, i) {
var nm = ['聊天', '写信', '朋友圈'][i];
var on = boolOf(store('dict-use-' + k), true); if (on) dictAnyUse = true;
var id = 'inl-dict-use-' + k;
if (!on && !lock) fixEnable(id, 'dict-use-' + k);
dictInner += rowHtml(nm + '使用（dict-use-' + k + '）', on ? '开启' : '关闭', on ? 'ok' : 'warn', { fix: (!on && !lock) ? id : '', edit: 'dictCards' });
});
dictInner += rowHtml('一键全关（dict-use-closeall）', boolOf(store('dict-use-closeall'), false) ? '已全关' : '未使用', boolOf(store('dict-use-closeall'), false) ? 'warn' : 'mute');
['chat', 'mail', 'feed'].forEach(function (k, i) {
var nm = ['聊天', '写信', '朋友圈'][i];
var def = k === 'chat' ? 75 : 30;
var v = num(store('dict-overall-' + k), def); if (v > 0) dictAnyProb = true;
var id = 'inl-dict-ov-' + k;
if (v === 0 && !lock) fixProb(id, 'dict-overall-' + k, def);
dictInner += rowHtml(nm + '概率（dict-overall-' + k + '）', v + '% · ' + humanProb(v, 'reply'), v === 0 ? 'warn' : 'ok', { fix: (v === 0 && !lock) ? id : '', edit: 'dictCards' });
});
var idDictGoff = 'inl-dict-goff';
if (goffNames('dict').length && !lock) fixPresetGroups(idDictGoff, 'dict');
dictInner += rowHtml('词典内置词条', presetGroups('dict').length + ' 组 · ' + presetCount('dict') + ' 条' +
(offCount('dict') ? '（单卡关 ' + offCount('dict') + '）' : '') + goffSuffix('dict') + ' · 可用 ' + dictPoolN + ' 条',
dictPoolN > 0 ? 'mute' : 'warn', { fix: (goffNames('dict').length && !lock) ? idDictGoff : '', fixLabel: '启用分组', edit: 'dictCards' });
var dq = 0, dw = 0;
try { dq = (JSON.parse(glob('dict-custom-quotes') || '[]') || []).length; } catch (e) {}
try { dw = (JSON.parse(glob('dict-custom-words') || '[]') || []).length; } catch (e) {}
dictInner += rowHtml('自建词条（全局）', '语录 ' + dq + ' 条 · 词 ' + dw + ' 条', 'mute');
var dictUsable = !lock && dictAnyUse && dictAnyProb && dictPoolN > 0;
dictInner += rowHtml('实际可用', dictUsable ? '可用' : (lock ? '被二级锁整体停用' : (dictPoolN <= 0 ? '抽卡池为空' : '不可用')), dictUsable ? 'ok' : 'warn');
dictInner += funnelHtml([{ t: '锁', ok: !lock }, { t: '场景', ok: dictAnyUse }, { t: '概率', ok: dictAnyProb }, { t: '内容', ok: dictPoolN > 0 }]);
push('三、系统预设 · 词典（拼字抽句/切词）', dictInner,
'词典属系统内置字卡，二级锁锁定时整池停用（下方开关全开也无效）；自建词条为全局键，不随桌面隔离。聊天词典内容走「词典拼字」，写信/朋友圈开启后按概率混入文案。词条可逐张关闭、也可整组停用（分组标题右侧开关），任一方式覆盖到全部词条时抽卡池即为空。<br><b>怎么调</b>：点每行「调整」进「默认字卡·词典」页。');
var fInner = '';
var idDcfEn = 'inl-dcf-en';
if (!dcfEn && !lock) fixEnable(idDcfEn, 'dcf-enabled');
fInner += rowHtml('总开关（dcf-enabled）', dcfEn ? '开启' : '关闭（跨桌面查岗除外）', dcfEn ? 'ok' : 'warn', { fix: (!dcfEn && !lock) ? idDcfEn : '', edit: 'funCards' });
var idDcp = 'inl-dcp';
if (all === 0 && !lock) fixProb(idDcp, 'reply-dcp-all', 100);
fInner += rowHtml('聊天概率总档（reply-dcp-all）', all + '%', all === 0 ? 'warn' : 'ok', { fix: (all === 0 && !lock) ? idDcp : '', edit: 'replySettings' });
DCF.forEach(function (d) {
var key = d[0], name = d[1], def = d[2], hasPool = d[3];
var raw = num(store('dcf-' + key), def);
var eff = dcfEff(raw, key);
var total = hasPool ? presetCount(key) : -1;
var off = hasPool ? offCount(key) : 0;
var gn = hasPool ? goffNames(key).length : 0;
var avail = hasPool ? total - effOff(key) : 1;   // #932：单卡闸∪分组闸后的真实可用张数
var gate = key === 'deskcheck' ? true : dcfEn;
var usable = !lock && gate && eff > 0 && avail > 0;
var funnel = funnelHtml([
{ t: '锁', ok: !(lock && hasPool) }, { t: '总开关', ok: gate }, { t: '概率', ok: eff > 0 },
{ t: '内容', ok: avail > 0 }
]);
var id = 'inl-dcf-' + key, idOff = 'inl-dcf-off-' + key, idGoff = 'inl-dcf-goff-' + key;
if (raw === 0 && !lock) fixProb(id, 'dcf-' + key, def, function () { try { window.dcfRefreshUI(key); } catch (e) {} });
if (hasPool && total > 0 && avail <= 0 && off > 0 && !lock) fixCardOffs(idOff, key);
if (hasPool && gn && !lock) fixPresetGroups(idGoff, key);
var cnt = hasPool ? (total + ' 张' + (off ? '（单卡关 ' + off + '）' : '') + goffSuffix(key)) : '—（发到聊天型，无独立字卡池）';
fInner += '<div class="storage-row"><span>' + esc(name) + '（dcf-' + key + '）</span><b class="' + (usable ? 'ca-ok' : 'ca-warn') + '">存盘 ' + raw + '% · 生效 ' + eff + '%（' + humanProb(eff, 'trig') + '） · ' + cnt +
(raw === 0 && !lock ? ' <button class="ca-fix" type="button" data-fix="' + id + '">恢复概率</button>' : '') +
(hasPool && total > 0 && avail <= 0 && off > 0 && !lock ? ' <button class="ca-fix" type="button" data-fix="' + idOff + '">恢复单卡</button>' : '') +
(hasPool && gn && !lock ? ' <button class="ca-fix" type="button" data-fix="' + idGoff + '">启用分组</button>' : '') +
' <span class="ca-jump ca-edit" data-jump="funCards">调整</span></b></div>' + funnel;
});
push('四、系统预设 · 其他互动功能字卡（19 类）', fInner,
'生效概率 = 分类存盘值 × 聊天概率总档 ÷ 100；总开关关闭时除「跨桌面查岗」外全部归 0。二级锁锁定时系统预设内容不可用，但你自建的同类功能字卡仍可用（本页只统计系统预设张数）。<br><b>内容闸口径</b>：单卡关闭与「整组停用」（分组标题右侧开关，存 dc-groups-off）合并统计，整组停用的组内字卡不参与抽取。<br><b>怎么调</b>：点每行「调整」进「其他互动功能字卡」页（聊天概率总档在「回复设置 → 聊天」里调）。');
var oInner = '';
var MC = window.MOOD_FOLLOWUP_DATA || {};
var idMc = 'inl-mc-en';
if (!mcEn) fixEnable(idMc, 'mc-enabled');
oInner += rowHtml('聊天情绪/心意/意图（mc-enabled）', mcEn ? '开启' : '关闭', mcEn ? 'ok' : 'warn', { fix: !mcEn ? idMc : '', edit: 'moodCards' });
['mood', 'heart', 'intent'].forEach(function (k, i) {
var nm = ['情绪', '心意', '交流意图'][i], def = [70, 40, 40][i], key = 'mc-prob-' + k;
var v = num(store(key), def), id = 'inl-mc-' + k;
if (v === 0) fixProb(id, key, def);
oInner += rowHtml('　' + nm + '概率（' + key + '）', v + '% · ' + humanProb(v, 'reply'), v === 0 ? 'warn' : 'ok', { fix: v === 0 ? id : '', edit: 'moodCards' });
});
oInner += rowHtml('　情绪池张数', dataCount(MC.mood) + ' 张（不受二级锁影响）', 'mute');
var rcEn = boolOf(store('rc-enabled'), true), rcProb = num(store('rcard-prob'), 30);
var idRc = 'inl-rc';
addFix(idRc, function () {
if (!boolOf(store('rc-enabled'), true)) { recordUndo('own', 'rc-enabled'); storeSet('rc-enabled', '1'); }
if (num(store('rcard-prob'), 30) === 0) { recordUndo('own', 'rcard-prob'); storeSet('rcard-prob', 30); }
return true;
}, function () {
var a = [];
if (!boolOf(store('rc-enabled'), true)) a.push('rc-enabled：关闭 → 开启');
if (num(store('rcard-prob'), 30) === 0) a.push('rcard-prob：0% → 30%');
return a.length ? a : ['聊天回应字卡已是默认'];
});
oInner += rowHtml('聊天回应字卡（rc-enabled / rcard-prob）', (rcEn ? '开启' : '关闭') + ' · 整条替换 ' + rcProb + '%（' + humanProb(rcProb, 'reply') + '） · 连接词追加 cf-prob ' + replyNum('cf-prob', 20) + '% · ' + dataCount(MC.followup) + ' 张', (rcEn && rcProb > 0) ? 'ok' : 'warn', { fix: (!rcEn || rcProb === 0) ? idRc : '', edit: 'replyCards' });
var tmEn = boolOf(store('tm-enabled'), true), tmProb = num(store('tm-prob'), 15);
var idTm = 'inl-tm';
addFix(idTm, function () {
if (!boolOf(store('tm-enabled'), true)) { recordUndo('own', 'tm-enabled'); storeSet('tm-enabled', '1'); }
if (num(store('tm-prob'), 15) === 0) { recordUndo('own', 'tm-prob'); storeSet('tm-prob', 15); }
return true;
}, function () {
var a = [];
if (!boolOf(store('tm-enabled'), true)) a.push('tm-enabled：关闭 → 开启');
if (num(store('tm-prob'), 15) === 0) a.push('tm-prob：0% → 15%');
return a.length ? a : ['TA 的心情已是默认'];
});
oInner += rowHtml('TA 的心情（tm-enabled / tm-prob）', (tmEn ? '开启' : '关闭') + ' · ' + tmProb + '%（' + humanProb(tmProb, 'reply') + '） · ' + dataCount((window.TA_MOOD_DATA || {}).groups) + ' 张', (tmEn && tmProb > 0) ? 'ok' : 'warn', { fix: (!tmEn || tmProb === 0) ? idTm : '', edit: 'taMood' });
[['quote-cards-default', '桌面今日情话', 'quoteCards'], ['loc-lib-default', 'TA在身边位置卡', 'locCards'], ['checkin-cards-default', '寻踪日常字卡', 'checkinCards']].forEach(function (t) {
var on = boolOf(store(t[0]), true), id = 'inl-' + t[0];
if (!on) fixEnable(id, t[0]);
oInner += rowHtml(t[1] + '（' + t[0] + '）', on ? '开启' : '关闭', on ? 'ok' : 'warn', { fix: !on ? id : '', jump: t[2] });
});
var ck = null; try { ck = JSON.parse(store('ta-checkin') || 'null'); } catch (e) {}
var ckUseDef = ck && ck.settings ? ck.settings.useDefault !== false : true;
oInner += rowHtml('查岗问题库（ta-checkin.settings.useDefault）', (ckUseDef ? '使用系统预设' : '仅用自建') + ' · 触发 ckq-en ' + (replyBool('ckq-en', true) ? '开' : '关') + ' / ckq-prob ' + replyNum('ckq-prob', 2) + '%', 'mute', { jump: 'taCheckin' });
var TA_EDIT = { 'ta-ask': 'taAsk', 'ta-choose': 'taChoose', 'ta-curious': 'taCurious', 'ta-roast': 'taRoast' };
['ta-ask:询问', 'ta-choose:小问题', 'ta-curious:好奇', 'ta-roast:吐槽'].forEach(function (pair) {
var key = pair.split(':')[0], label = pair.split(':')[1];
var blob = null; try { blob = JSON.parse(store(key) || 'null'); } catch (e) {}
var s = blob && blob.settings ? blob.settings : {};
var en = s.enabled !== false, pr = s.prob === undefined ? 5 : s.prob;
oInner += rowHtml('TA 主动·' + label + '（' + key + '.settings）', (en ? '开启' : '关闭') + ' · 概率 ' + pr + '%', (en && pr > 0) ? 'ok' : 'warn', { edit: TA_EDIT[key] });
});
push('五、系统预设 · 其他字卡池（不受二级锁影响）', oInner,
'这一组按 #499 明确豁免：未解锁二级密码也照常使用。各池开关存于各自数据块/键。<br><b>怎么调</b>：点每行「调整」进对应管理页；个别概率/开关可就地「修复」回默认。');
function customCard(scope, offRec) {
var inner = '', any = false;
CC_ORDER.forEach(function (t) {
var grps = scopePool(scope, t);
var gc = grps.length, cc = 0;
grps.forEach(function (g) { cc += (g && Array.isArray(g[1]) ? g[1].length : 0); });
var offs = (offRec && Array.isArray(offRec[t])) ? offRec[t] : [];
if (!gc && !cc && !offs.length) return;
any = true;
var offTxt = offs.length ? ' · <span class="ca-warn">已停用 ' + offs.length + ' 组：' + esc(offs.join('、')) + '</span>' : '';
var offBtn = offs.length ? ' <button class="ca-fix" type="button" data-fix="inl-goff-' + scope + '-' + t + '">全部启用</button>' : '';
inner += '<div class="storage-row"><span>' + esc(CC_LABEL[t]) + '</span><b>' + gc + ' 组 / ' + cc + ' 张' + offTxt + offBtn + '</b></div>';
if (offs.length) fixGroupOff('inl-goff-' + scope + '-' + t, scope, t);
});
if (!any) inner = '<div class="storage-hint">该库为空：没有任何自定义字卡。</div>';
return { inner: inner, any: any };
}
var ownC = customCard('own', ownOff);
var pubC = customCard('public', pubOff);
push('六、自定义字卡 · 公用库（全桌面共享）', pubC.inner,
'这里统计「可用」状态：被停用的分组不计入组/张数，右侧列出停用名单并可就地「全部启用」。点 <span class="ca-jump" data-jump="customPublic">公用字卡库</span> 去管理。');
push('七、自定义字卡 · 当前桌面专属库（' + esc(deskName(activeCid())) + '）', ownC.inner,
'专属库仅当前桌面的联系人生效；分组停用只影响「使用」，字卡本身仍保留在字卡库中。点 <span class="ca-jump" data-jump="customOwn">专属字卡库</span> 去管理。');
var deskInner = '';
if (!contactsArr.length) deskInner = '<div class="storage-hint">未读取到联系人列表。</div>';
contactsArr.forEach(function (c, i) {
var cid = c && c.id ? c.id : 'default';
var name = (c && c.name) || cid;
var isCur = cid === activeCid();
var raw = rawFor(cid, 'cc-groups');
var kb = raw ? Math.round(String(raw).length * 2 / 1024) : 0;
var ofRec = {}; try { ofRec = JSON.parse(rawFor(cid, 'cc-groups-off') || '{}') || {}; } catch (e) { ofRec = {}; }
var offN = offCountIn(ofRec);
deskInner += '<div class="storage-row"><span>' + esc(name) + (isCur ? '（当前桌面）' : '') + '<span class="ca-sub">' + (raw ? '库约 ' + kb + ' KB' : '空库') + ' · 停用分组 ' + offN + ' 个</span></span>' +
'<b>' + (raw ? '<button class="ca-jump" type="button" data-desk="' + i + '" data-cid="' + esc(cid) + '">查看明细</button>' : '—') + '</b></div>' +
'<div class="ca-detail" id="ca-desk-' + i + '" hidden></div>';
});
push('八、各桌面专属字卡概览', deskInner,
'为避免超大库（单键可达 150MB+）卡死页面，默认只报整库体积与停用分组数；点「查看明细」按需解析单个桌面（超过约 12MB 会拒绝解析以防卡顿）。');
var hInner = '';
hInner += rowHtml('媒体池丢失图片卡', health.missing + ' 张' + (health.tokens ? '（令牌 ' + health.tokens + ' 张）' : ''), health.missing ? 'bad' : 'ok');
hInner += rowHtml('语音卡数据异常', health.badVoice + ' 条', health.badVoice ? 'warn' : 'ok');
hInner += rowHtml('超大图片卡（>512KB）', health.bigMedia + ' 张', health.bigMedia ? 'warn' : 'ok');
push('九、卡数据健康（图片/语音）', hInner,
'丢失图片卡多因导入的备份未含图片，可从有完整图片的源头设备重新导出「完整备份」再导入，或到「查看存储 → 媒体池重建」尝试自愈；超大图片卡会让字卡库体积膨胀、iOS/安卓卡顿，可到「查看存储 → 字卡库瘦身」清理。点 <span class="ca-jump" data-jump="storage">查看存储</span>。');
lastText = lines.join('\n');
return { issueCount: issueCount };
}
function errText(e) { try { return (e && (e.message || e.name)) ? String(e.message || e.name) : String(e); } catch (e2) { return '未知错误'; } }
function appVer() {
try { var el = document.getElementById('about-ver-val'); var t = el && String(el.textContent || '').trim(); if (t && t.indexOf('__') < 0) return t; } catch (e) {}
try { return String(window.APP_VERSION || '未知'); } catch (e2) { return '未知'; }
}
function render() {
var r;
buildErr = '';
try { r = build(); }
catch (e) {
buildErr = errText(e);
lastText = (lines.length ? lines.join('\n') + '\n\n' : '') +
'【自检未能完成】读取数据时出错：' + buildErr +
'\n（本页只跑完了上面这些检查项）';
r = { issueCount: issueCount + 1 };
}
updateBadge(r.issueCount);
var secs = sections.slice();
if (buildErr) secs.unshift(cardHtml('自检未能完成（内部错误）',
'<div class="ca-banner ca-bad">⚠ 自检中途出错，下面显示的是出错前已跑完的部分：<br><b>' + esc(buildErr) + '</b><br>可用本页「导出文件」导出报告留档。</div>', null));
bodyEl.innerHTML = '';
var i = 0;
(function step() {
var end = Math.min(i + 2, secs.length);
for (; i < end; i++) {
var wrap = document.createElement('div');
wrap.innerHTML = secs[i];
while (wrap.firstChild) bodyEl.appendChild(wrap.firstChild);
}
if (i < secs.length) setTimeout(step, 0);
else { injectPicks(); applyFilter(); }
})();
}
function applyFilter() {
try {
bodyEl.querySelectorAll('.cal-card').forEach(function (card) {
var hasIssue = !!card.querySelector('.ca-warn, .ca-bad, .ca-flow-no, [data-fix]');
card.style.display = (onlyProblems && !hasIssue) ? 'none' : '';
card.querySelectorAll('.storage-row').forEach(function (r) {
var dirty = !!r.querySelector('.ca-warn, .ca-bad, [data-fix]');
var b = r.querySelector('b');
var clean = b && (b.classList.contains('ca-ok') || b.classList.contains('ca-mute')) && !dirty;
r.style.display = (onlyProblems && clean) ? 'none' : '';
});
card.querySelectorAll('.ca-funnel').forEach(function (f) {
f.style.display = (onlyProblems && !f.querySelector('.ca-flow-no')) ? 'none' : '';
});
});
} catch (e) {}
}
function quickIssueCount() {
var n = 0;
try {
if (locked()) n++;
if (!boolOf(store('dc-enabled'), true)) n++;
if (!boolOf(store('dcf-enabled'), true)) n++;
if (num(store('reply-dcp-all'), 100) === 0) n++;
if (!boolOf(store('mc-enabled'), true)) n++;
['main', 'kaomoji', 'emoji', 'touch'].forEach(function (k) {
if (!boolOf(store('dc-cat-' + k), true)) n++;
if (num(store('dc-prob-' + k), 25) === 0) n++;
});
DCF.forEach(function (d) { if (d[0] !== 'deskcheck' && num(store('dcf-' + d[0]), d[2]) === 0) n++; });
var oo = offRecord('own'), po = offRecord('public');
if (offCountIn(oo)) n++;
if (offCountIn(po)) n++;
var gso = goffRecord();
Object.keys(gso).forEach(function (c) { if (Array.isArray(gso[c]) && gso[c].length) n++; });
if (replyNum('rn-prob', 20) > 60) n++;   // >=100 是 bad、>60 是 warn，两者都计（同 build 的问题清单）
if (!replyBool('qs-en', true)) n++;
else if (replyNum('qs-prob', 25) === 0) n++;
if (!replyBool('mjf-en', true)) n++;
else if (replyNum('mjf-prob', 20) === 0) n++;
if (!replyBool('py-en', true) || replyNum('py-prob', 50) === 0) n++;
if (replyNum('csp-cust', 50) === 0) n++;
var _att = [['touch-prob', 5], ['sticker-prob', 10], ['emoji-prob', 5], ['image-prob', 5], ['voice-prob', 10], ['kaomoji-prob', 5], ['quote-prob', 30]];
var _attAllOff = !_att.some(function (a) { return replyNum(a[0], a[1]) > 0; });
if (_attAllOff) n++;
else if (replyNum('sticker-prob', 10) === 0 && replyNum('image-prob', 5) === 0) n++;  // 媒体字卡不出镜（同 build 的 mediaOff）
} catch (e) {}
return Math.min(n, 99);
}
function updateBadge(n) {
if (!row) return;
try {
var txt = row.querySelector('.txt');
if (!txt) return;
var b = row.querySelector('.ca-badge');
if (!b) { b = document.createElement('span'); b.className = 'ca-badge'; txt.appendChild(b); }
b.textContent = String(n);
b.classList.toggle('zero', !(n > 0));
row.setAttribute('data-ca-issues', String(n));
} catch (e) {}
}
function showSettingRow(sel) {
try {
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
var sp = document.getElementById('page-setting'); if (sp) sp.hidden = false;
var el = document.querySelector(sel); if (!el) return false;
var sec = el.closest ? el.closest('.them-sec') : null;
if (sec && sec.dataset && sec.dataset.sec) {
var tab = document.querySelector('#set-tabs .them-tab[data-tab="' + sec.dataset.sec + '"]');
if (tab) tab.click();
}
try { el.scrollIntoView({ block: 'center' }); } catch (e) {}
return true;
} catch (e) { return false; }
}
function openReplyPage(tab) {
try {
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
var rp = document.getElementById('page-reply-settings');
if (!rp) return false;
rp.hidden = false;
var t = rp.querySelector('.fav-tab[data-rp="' + tab + '"]');
if (t && t.click) t.click();
var sc = rp.querySelector('.gs-scroll');
if (sc) sc.scrollTop = 0;
return true;
} catch (e) { return false; }
}
function jump(key) {
if (!key) return false;
if (key.indexOf('@reply:') === 0) return openReplyPage(key.slice(7));
if (key.charAt(0) === '#') return showSettingRow(key);
var chain = JUMPS[key];
if (!chain) return false;
if (typeof chain === 'string') return showSettingRow(chain);
var ok = false;
try { document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; }); } catch (e) {}
chain.forEach(function (sel) { var el = document.querySelector(sel); if (el && el.click) { el.click(); ok = true; } });
if (!ok) toast('入口暂不可达：请到「字卡库」里找对应页');
return ok;
}
var MAX_DETAIL_CHARS = 6000000;
function expandDesk(btn) {
var i = btn.getAttribute('data-desk');
var cid = btn.getAttribute('data-cid');
var box = document.getElementById('ca-desk-' + i);
if (!box) return;
if (!box.hidden) { box.hidden = true; box.innerHTML = ''; btn.textContent = '查看明细'; return; }
var raw = rawFor(cid, 'cc-groups');
var chars = raw ? String(raw).length : 0;
if (chars > MAX_DETAIL_CHARS) { toast('该桌面字卡库约 ' + Math.round(chars * 2 / 1048576) + ' MB，明细解析可能造成卡顿，已跳过（可在字卡库瘦身里处理）'); return; }
var g = parseGroups(raw);
var ofRec = {}; try { ofRec = JSON.parse(rawFor(cid, 'cc-groups-off') || '{}') || {}; } catch (e) {}
var html = '';
var total = 0, groupsTotal = 0;
CC_ORDER.forEach(function (t) {
var arr = (g[t] || []);
if (!arr.length) return;
var cc = 0; arr.forEach(function (x) { cc += (x && Array.isArray(x[1]) ? x[1].length : 0); });
var offs = (ofRec[t] && ofRec[t].length) ? ofRec[t] : [];
total += cc; groupsTotal += arr.length;
html += '<div class="storage-row"><span>' + esc(CC_LABEL[t]) + '</span><b>' + arr.length + ' 组 / ' + cc + ' 张' + (offs.length ? ' · <span class="ca-warn">停用 ' + offs.length + ' 组</span>' : '') + '</b></div>';
});
html = '<div class="ca-sub">合计 ' + groupsTotal + ' 组 / ' + total + ' 张</div>' + html;
box.innerHTML = html || '<div class="ca-sub">该桌面没有自定义字卡。</div>';
box.hidden = false;
btn.textContent = '收起';
}
function updateUndoBtn() { if (undoBtn) undoBtn.disabled = !undoStack.length; }
function confirmFix(id) {
var fn = fixMap[id];
if (!fn) return;
var lines = [];
try { if (fixDesc[id]) lines = fixDesc[id]() || []; } catch (e) {}
if (lines.length && window.openModal) {
var ctl = window.openModal('确认修复（可撤销）', '', function (v) { if (v === 'ok') applyFix(id); },
{ noInput: true, big: true, staticText: '将进行以下修改（只改设置，不改动字卡内容）：\n\n' + lines.map(function (x) { return '· ' + x; }).join('\n') + '\n\n修复后可点顶部「撤销上次」还原。' });
try { if (ctl && ctl.okText) ctl.okText('确认修复'); } catch (e) {}
} else {
applyFix(id);
}
}
function applyFix(id) {
var fn = fixMap[id];
if (!fn) { toast('这一项已刷新，请重新点「修复」'); render(); return; }
undoStack = [];
var res = false;
try { res = fn(); } catch (e) { res = 'fail'; }
try { if (res !== false && res !== 'fail' && window.dcfRefreshUI) DCF.forEach(function (d) { window.dcfRefreshUI(d[0]); }); } catch (e) {}
updateUndoBtn();
render();
if (res === false) toast('没有需要修复的项（或已是最新）');
else if (res === 'fail') toast('修复未生效：本机存储可能已满或被拦截');
else toast('已修复，可点「撤销上次」还原');
}
function undoLastFix() {
if (!undoStack.length) { toast('没有可撤销的修复'); return; }
var n = 0;
undoStack.forEach(function (u) {
if (u.old === null || u.old === undefined) { if (storeRemoveScope(u.scope, u.key)) n++; }
else { if (storeSetScope(u.scope, u.key, u.old)) n++; }
});
undoStack = [];
updateUndoBtn();
try { if (window.dcfRefreshUI) DCF.forEach(function (d) { window.dcfRefreshUI(d[0]); }); } catch (e) {}
render();
toast(n ? '已撤销上次修复' : '撤销失败');
}
function injectPicks() {
if (!pickMode) return;
bodyEl.querySelectorAll('[data-fix]').forEach(function (btn) {
var id = btn.getAttribute('data-fix');
if (id === '__allfix') return;
var row = btn.closest ? btn.closest('.storage-row') : null;
if (!row || row.querySelector('.ca-pick')) return;
var cb = document.createElement('input');
cb.type = 'checkbox';
cb.className = 'ca-pick';
cb.setAttribute('data-pick', id);
cb.checked = true;
row.classList.add('ca-pick-row');
var b = row.querySelector('b');
if (b) b.insertBefore(cb, b.firstChild);
});
updatePickCount();
}
function updatePickCount() {
if (!applyBtn) return;
applyBtn.textContent = '应用所选 (' + bodyEl.querySelectorAll('.ca-pick:checked').length + ')';
}
function applySelected() {
var ids = [];
bodyEl.querySelectorAll('.ca-pick:checked').forEach(function (cb) { ids.push(cb.getAttribute('data-pick')); });
if (!ids.length) { toast('请先勾选要修复的项'); return; }
var lines = [];
ids.forEach(function (id) { try { if (fixDesc[id]) lines = lines.concat(fixDesc[id]()); } catch (e) {} });
var run = function () {
undoStack = [];
var n = 0;
ids.forEach(function (id) { try { if (fixMap[id] && fixMap[id]() !== false) n++; } catch (e) {} });
try { if (window.dcfRefreshUI) DCF.forEach(function (d) { window.dcfRefreshUI(d[0]); }); } catch (e) {}
updateUndoBtn();
render();
toast('已修复 ' + n + ' 项，可点「撤销上次」还原');
};
if (window.openModal) {
var ctl2 = window.openModal('确认修复所选 ' + ids.length + ' 项（可撤销）', '', function (v) { if (v === 'ok') run(); },
{ noInput: true, big: true, staticText: '将进行以下修改（只改设置，不改动字卡内容）：\n\n' + lines.map(function (x) { return '· ' + x; }).join('\n') + '\n\n修复后可点顶部「撤销上次」还原。' });
try { if (ctl2 && ctl2.okText) ctl2.okText('确认修复'); } catch (e) {}
} else run();
}
function togglePickMode() {
pickMode = !pickMode;
if (pickBtn) pickBtn.textContent = pickMode ? '退出批量' : '批量修复';
if (applyBtn) applyBtn.hidden = !pickMode;
render();
if (pickMode) setTimeout(function () {
var n = bodyEl.querySelectorAll('.ca-pick').length;
toast(n ? '已进入批量修复：已自动勾选 ' + n + ' 项，点顶部「应用所选」确认' : '当前没有可批量修复的问题项');
}, 260);
}
function exportReport() {
if (!lastText) { try { render(); } catch (e) {} }
if (!lastText) {
lastText = '【自检报告为空】没有取到自检结果。\n可能原因：自检页尚未完成首次渲染（请返回上一页重新打开「字卡使用状态自检」再导出）。\n'
+ '版本：' + appVer() + '\n时间：' + new Date().toLocaleString() + '\n设备：' + (navigator.userAgent || '');
}
var head = '版本：' + appVer()
+ '\n时间：' + new Date().toLocaleString()
+ '\n设备：' + (navigator.userAgent || '')
+ '\n当前桌面：' + deskName(activeCid())
+ (buildErr ? '\n自检中途出错：' + buildErr : '')
+ '\n\n';
var d = new Date();
var p2 = function (x) { return (x < 10 ? '0' : '') + x; };
var fname = 'mochi-card-audit-' + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + '.docx';
if (typeof window.mochiDiagExportDocx === 'function') {
try {
window.mochiDiagExportDocx(head + lastText, 'mochi-card-audit-',
'docx 下载未能触发，请改用「复制报告」粘贴给开发者', toast, '字卡使用状态自检报告');
return;
} catch (e) {}
}
var payload = {
app: 'mochi', kind: 'card-audit',
version: appVer(),
generatedAt: new Date().toISOString(),
ua: navigator.userAgent || '',
desktop: deskName(activeCid()),
buildError: buildErr || '',
issueCount: issueCount,
issues: issues.map(function (v) { return { level: v.lv, text: v.text }; }),
report: lastText
};
var fnameJson = 'mochi-card-audit-' + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + p2(d.getHours()) + p2(d.getMinutes()) + '.json';
if (window.mochiExportFile) {
try { window.mochiExportFile(JSON.stringify(payload, null, 2), fnameJson, '字卡使用状态自检报告'); return; } catch (e) {}
}
copyReport();
}
function toast(msg) {
try {
var t = document.getElementById('cc-toast');
if (!t) { t = document.createElement('div'); t.id = 'cc-toast'; document.body.appendChild(t); }
t.textContent = msg;
t.className = 'cc-toast'; void t.offsetWidth; t.className = 'cc-toast show';
clearTimeout(t._timer);
t._timer = setTimeout(function () { t.className = 'cc-toast'; }, 2000);
} catch (e) {}
}
function copyReport() {
var txt = lastText || '';
function fallback() {
try {
var ta = document.createElement('textarea');
ta.value = txt; ta.style.cssText = 'position:fixed;left:-9999px;top:0';
document.body.appendChild(ta); ta.select();
var ok = document.execCommand('copy');
document.body.removeChild(ta);
toast(ok ? '自检报告已复制' : '复制失败，请长按页面手动选择');
} catch (e) { toast('复制失败'); }
}
try {
if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(function () { toast('自检报告已复制'); }, fallback); }
else fallback();
} catch (e) { fallback(); }
}
function openAudit(from) {
try {
window.__cardAuditFrom = from || '';
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
page.hidden = false;
render();
var sc = page.querySelector('.cal-scroll');
if (sc) sc.scrollTop = 0;
} catch (e) {}
}
function closeAudit() {
try {
document.querySelectorAll('.page').forEach(function (p) { p.hidden = true; });
var dest = window.__cardAuditFrom === 'reply' ? 'page-reply-settings' : 'page-setting';
var s = document.getElementById(dest);
if (s) s.hidden = false;
} catch (e) {}
}
if (row) row.addEventListener('click', function () { openAudit(''); });
var rpsAuditBtn = document.getElementById('rps-card-audit');
if (rpsAuditBtn) rpsAuditBtn.addEventListener('click', function () { openAudit('reply'); });
if (back) back.addEventListener('click', closeAudit);
if (refreshBtn) refreshBtn.addEventListener('click', function () { render(); toast('已重新自检'); });
if (copyBtn) copyBtn.addEventListener('click', copyReport);
if (filterBtn) filterBtn.addEventListener('click', function () {
onlyProblems = !onlyProblems;
filterBtn.textContent = onlyProblems ? '显示全部' : '只看有问题';
applyFilter();
});
if (pickBtn) pickBtn.addEventListener('click', togglePickMode);
if (applyBtn) applyBtn.addEventListener('click', applySelected);
if (undoBtn) undoBtn.addEventListener('click', undoLastFix);
if (exportBtn) exportBtn.addEventListener('click', exportReport);
updateUndoBtn();
document.addEventListener('click', function (e) {
var t = e.target;
if (!t || !t.closest) return;
var fixBtn = t.closest('[data-fix]');
if (fixBtn) {
e.preventDefault();
confirmFix(fixBtn.getAttribute('data-fix'));
return;
}
var jumpEl = t.closest('[data-jump]');
if (jumpEl) { e.preventDefault(); jump(jumpEl.getAttribute('data-jump')); return; }
var deskBtn = t.closest('[data-desk]');
if (deskBtn) { e.preventDefault(); expandDesk(deskBtn); return; }
var loadBtn = t.closest('[data-load]');
if (loadBtn) { e.preventDefault(); loadFullCards(); return; }
});
document.addEventListener('change', function (e) {
var t = e.target;
if (t && t.classList && t.classList.contains('ca-pick')) updatePickCount();
});
function loadFullCards() {
if (!window.hydrateLibScopes) { toast('取回接口不可用，请稍后重试'); return; }
toast('正在取回完整字卡…');
try {
if (bodyEl) bodyEl.innerHTML = '<div class="mochi-load-row"><span class="mochi-spin"></span>正在取回完整字卡…</div>';
if (typeof applyFilter === 'function') applyFilter();
} catch (e) {}
try {
window.hydrateLibScopes(['public', 'own'], function () { render(); toast('已取回完整字卡，重新自检完成'); });
} catch (e) { toast('取回失败，请稍后重试'); }
}
function refreshAll() { try { updateBadge(quickIssueCount()); } catch (e) {} try { if (!page.hidden) render(); } catch (e) {} }
['mochi-cardlock-open', 'mochi-cardlock-locked', 'contact-switched', 'mochi-restore-done'].forEach(function (ev) { document.addEventListener(ev, refreshAll); });
setTimeout(refreshAll, 1200);
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("card-audit.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("card-audit.js"); try { console.error("[JS] card-audit.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[card-audit.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/storage-guide.js ===== */
(function () { try {
(function () {
const G = 'xy-home-v2:';
const FLAG_KEY = G + 'storage-guide-shown';
const GUIDE_ID = '1250';
let doneThisSession = false;
function markShown() {
try { localStorage.setItem(FLAG_KEY, GUIDE_ID); } catch (e) {}
try { if (window.idbSet) window.idbSet(FLAG_KEY, GUIDE_ID); } catch (e2) {}
}
function runRebuild() {
let lastToastAt = 0;
try { if (typeof window.toast === 'function') window.toast('开始重建媒体池：扫描＋哈希校验，大库约需几分钟，请留在本页'); } catch (e) {}
window.mochiMediaRebuild(function (num, total, label) {
const now = Date.now();
if (now - lastToastAt < 2500) return;
lastToastAt = now;
try { if (typeof window.toast === 'function') window.toast('重建进行中… ' + (label || '') + (total ? ' ' + num + '/' + total : '') + '，请留在本页'); } catch (e) {}
}).then(function (rep) {
const lines = [];
if (!rep || !rep.ok) {
lines.push('这次没有完成：' + ((rep && rep.reason) || '未知原因') + '。');
lines.push('没有改动任何数据。可稍后到「设置 → 工具 → 查看存储」里再点「媒体池重建」。');
} else {
lines.push('池内原有 ' + rep.poolN + ' 条（缺失/空 ' + rep.brokenN + ' 条），本机扫到存留原图副本，新补回 ' + rep.written + ' 条' + (rep.writeFail ? '（' + rep.writeFail + ' 条写失败，可稍后再点一次）' : '') + '。');
if (rep.written > 0) lines.push('已补回的部分：回到聊天／朋友圈即可看到图片恢复。');
else lines.push('没有可补回的条目——本机已不留这些图的副本；仍显示「图片丢失」的图，只能从有完整图片的设备导出「完整备份」（不要选「只备份文字」）再导入。');
}
try { if (window.openModal) window.openModal('图片自愈结果', '', null, { noInput: true, big: true, staticText: lines.join('\n') }); } catch (e) {}
}).catch(function () {
try { if (window.openModal) window.openModal('重建异常', '', null, { noInput: true, staticText: '媒体池重建中途出错，没有改动任何数据。\n\n可稍后到「设置 → 工具 → 查看存储」重试；反复出现请到「关于/诊断」导出诊断信息报障。' }); } catch (e) {}
});
}
function showGuide() {
const canRebuild = typeof window.mochiMediaRebuild === 'function';
const text = [
'本次更新已修好三件事：',
'·「存储空间不足／存储异常」弹窗误报（写入超时被当成失败）；',
'· 聊天记录／背景图「显示丢失」假象——你的数据一直都在，重进页面即可恢复显示；',
'· 大记录反复整包重写（卡顿与占用暴涨的源头）。',
'',
'还剩两件善后，建议按顺序做：',
'① **先导出一次完整备份**：设置 → 数据备份 → 导出备份。',
canRebuild ? '② 聊天的图片/表情有损坏占位：点下方「立即自愈图片」。它用本机留存的原图副本按内容哈希补缺失条目——只补不删、不覆盖任何有效数据，可放心点。' : '② 聊天的图片/表情有损坏占位：请到「设置 → 工具 → 查看存储」点「媒体池重建」自愈。',
'',
'iPhone 仍提示磁盘空间不足？旧版写风暴可能把本站占用撑出「虚高」（浏览器报的比真实数据大很多）。Safari 会随日常使用逐步回收；想立刻清零：先确认 ① 的备份**导出成功**，再到 iPhone 设置 → Safari → 高级 → 网站数据，删除本站后重开网页、导入备份。'
].join('\n');
const ctl = window.openModal('更新完成 · 存储修复引导', '', function () {
if (canRebuild) runRebuild();
}, { noInput: true, big: true, staticEmph: true, staticText: text });
try { if (ctl && ctl.okText) ctl.okText(canRebuild ? '立即自愈图片' : '知道了'); } catch (e) {}
markShown();
}
function gate() {
if (doneThisSession) return;
if (!window.openModal) return;
try { if (localStorage.getItem(FLAG_KEY) === GUIDE_ID) { doneThisSession = true; return; } } catch (e) {}
const proceed = () => {
if (doneThisSession) return;
const mask = document.getElementById('modal-mask');
if (mask && !mask.hidden) { setTimeout(proceed, 2500); return; }
if (window.mochiOverlayBusy && window.mochiOverlayBusy()) { setTimeout(proceed, 2500); return; }
doneThisSession = true;
try { showGuide(); } catch (e) {}
};
const afterIdb = function (v) {
if (v === GUIDE_ID) { try { localStorage.setItem(FLAG_KEY, GUIDE_ID); } catch (e) {} doneThisSession = true; return; }
setTimeout(proceed, 4000);
};
try {
if (window.idbGet) { window.idbGet(FLAG_KEY).then(afterIdb).catch(function () { setTimeout(proceed, 4000); }); return; }
} catch (e) {}
setTimeout(proceed, 4000);
}
try {
if (window.mochiOnDataReady) window.mochiOnDataReady(gate);
else document.addEventListener('mochi-restore-done', function () { gate(); });
} catch (e) {}
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("storage-guide.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("storage-guide.js"); try { console.error("[JS] storage-guide.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[storage-guide.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/mobile-adapt.js ===== */
(function () { try {
(function () {
let isMobile = false, isTablet = false, isIOS = false;
try {
const d = window.mochiDevice;
if (d) { isMobile = !!d.isMobile; isTablet = !!d.isTablet; isIOS = !!d.isIOS; }
} catch (e) {}
if (!isTablet) { try { if (document.documentElement.classList.contains('tablet')) isTablet = true; } catch (e) {} }
const __actLast = (function () {
let last = 0;
const mark = function () { last = Date.now(); };
const OPT = { passive: true, capture: true };
try {
window.addEventListener('touchstart', mark, OPT);
window.addEventListener('touchmove', mark, OPT);
window.addEventListener('pointerdown', mark, OPT);
window.addEventListener('wheel', mark, OPT);
window.addEventListener('keydown', mark, OPT);
window.addEventListener('scroll', mark, OPT);
} catch (e) {}
return function () { return last; };
})();
window.__mochiInteracting = function (holdMs) {
try {
if (typeof document !== 'undefined' && document.hidden) return false;
return Date.now() - __actLast() < (holdMs > 0 ? holdMs : 380);
} catch (e) { return false; }
};
if (!isMobile && !isTablet) return;
window.__mochiScreenAdj = { top: 0, bottom: 0, h: 0, desk: 0, shift: 0, text: 0, side: 0, kbgap: 0 };
function bottomSafeCss(base) {
var adj = window.__mochiScreenAdj;
if (base === 'pin') return '0px';
if (typeof base === 'number') { var v = base + (adj.bottom | 0); return v > 0 ? v + 'px' : '0px'; }
return adj.bottom ? ('calc(env(safe-area-inset-bottom, 0px) + ' + adj.bottom + 'px)') : '';
}
function safeTopCss(base) {
var adj = window.__mochiScreenAdj;
if (base === 'pin') return '0px';
return (adj && adj.top) ? ('calc(env(safe-area-inset-top, 0px) + ' + (adj.top | 0) + 'px)') : '';
}
var _bottomPin = 'env';
function syncBottomSafe(base) {
try {
_bottomPin = base;
var d = document.documentElement;
var want = bottomSafeCss(base);
var cur = d.style.getPropertyValue('--mochi-safe-bottom');
if (cur === want) return;
if (want) d.style.setProperty('--mochi-safe-bottom', want);
else d.style.removeProperty('--mochi-safe-bottom');
} catch (e) {}
}
window.__mochiSafeBottomDiag = function () {
try {
return { base: _bottomPin, adj: window.__mochiScreenAdj.bottom | 0,
css: document.documentElement.style.getPropertyValue('--mochi-safe-bottom') || '(摘除→回落 env)' };
} catch (e) { return null; }
};
function screenVarNum(name, basePx) {
var k = name === '--mochi-ios-h' ? 'h' : 'top';
return basePx + (window.__mochiScreenAdj[k] | 0);
}
function screenVarPx(name, basePx) { return screenVarNum(name, basePx) + 'px'; }
const FLOAT_PANEL_SELECTORS = ['#chat-more-panel', '#chat-decision-panel', '#chat-gdecision-panel', '#chat-divine-panel', '#chat-ask-panel', '#poke-card', '#gc-poke-card', '#emoji-panel', '#chat-rp-panel', '#chat-rps-panel', '#chat-pong-panel', '#chat-snake-panel', '#chat-brick-panel', '#chat-c4-panel', '#chat-ms-panel', '#chat-fish-panel', '#chat-memory-panel', '#chat-gift-panel', '#chat-gomoku-panel', '#chat-linkup-panel', '#chat-match3-panel', '#chat-auction-panel', '#chat-arcade-panel', '#ck-panel', '#chat-search', '#gc-more-panel', '#voice-panel'];
var IOS_VP_A = 'width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover, interactive-widget=resizes-content';
var IOS_VP_B = 'width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover, interactive-widget=resizes-content';
if (isIOS) {
try {
document.querySelectorAll('meta[name="viewport"]').forEach(function (m) {
m.setAttribute('content', IOS_VP_A);
});
} catch (e) {}
}
document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
document.addEventListener('dblclick', function (e) { e.preventDefault(); });
const SELECTION_EDITABLE_SEL = 'input,textarea,select,[contenteditable],.ce-box';
function reapDeadSelection() {
let s = null;
try { s = window.getSelection && window.getSelection(); } catch (e) { return false; }
if (!s || !s.rangeCount) return false;
let host = null;
try {
const node = s.getRangeAt(0).commonAncestorContainer;
host = node && node.nodeType === 3 ? node.parentElement : node;
} catch (e) { return false; }
const alive = !!(host && document.documentElement.contains(host));
if (alive) {
const editable = !!(host.closest && host.closest(SELECTION_EDITABLE_SEL));
const desk = document.getElementById('page-phone');
if (editable || !desk || !desk.contains(host)) return false;
}
try { s.removeAllRanges(); } catch (e) { return false; }
return true;
}
window.__mochiReapSelection = reapDeadSelection;   // 只读探针（诊断/verify 断言入口）
function reapSoon() { try { reapDeadSelection(); } catch (e) {} }
document.addEventListener('pointerdown', reapSoon, true);
document.addEventListener('touchstart', reapSoon, true);
document.addEventListener('selectionchange', reapSoon);
document.addEventListener('visibilitychange', reapSoon);
var ceInited = false;
function ceMultiText(box) {
var out = '';
function endNl() { return out.slice(-1) === '\n'; }
function walk(node) {
for (var i = 0; i < node.childNodes.length; i++) {
var n = node.childNodes[i];
if (n.nodeType === 3) { out += n.nodeValue || ''; continue; }
if (n.nodeType !== 1) continue;
var tag = n.tagName;
if (tag === 'BR') { out += '\n'; continue; }
var block = tag === 'DIV' || tag === 'P' || tag === 'LI' || tag === 'PRE' || tag === 'BLOCKQUOTE';
if (block) {
if (out && !endNl()) out += '\n';
walk(n);
if (out && !endNl()) out += '\n';
} else {
walk(n);
}
}
}
walk(box);
return out;
}
function initCeAll() {
var list = document.querySelectorAll('input:not([type]), input[type="text"], input[type="search"], input[type="number"], textarea');
list.forEach(ceConvert);
ceInited = true;
}
function ceConvert(inp) {
if (!inp || inp.dataset.ceDone || inp.readOnly) return;
var t = inp.type;
if (t === 'checkbox' || t === 'range' || t === 'file' || t === 'color' || t === 'hidden' ||
t === 'date' || t === 'time' || t === 'datetime-local' || t === 'month' || t === 'week') return;
var preVal = inp.getAttribute('value');
if (preVal === null && inp.value !== undefined) preVal = inp.value;
inp.dataset.ceDone = '1';
var origClass = inp.className || '';
inp.classList.add('ce-ghost');
inp.setAttribute('aria-hidden', 'true');
var box = document.createElement('div');
box.className = 'ce-box ' + origClass;
box.setAttribute('contenteditable', 'true');
box.setAttribute('spellcheck', 'false');
box.dataset.for = inp.id || '';
var inpMode = inp.getAttribute('inputmode');
if (inpMode) box.setAttribute('inputmode', inpMode);
var ph = inp.getAttribute('placeholder') || '';
if (ph) box.setAttribute('data-ph', ph);
if (inp.tagName === 'TEXTAREA') {
var rows = parseInt(inp.getAttribute('rows'), 10) || 3;
box.style.minHeight = Math.max(48, Math.round(rows * 1.5 * 16)) + 'px';
box.style.resize = 'none';
} else {
box.style.minHeight = '24px';
}
box.style.display = 'block';
box.style.boxSizing = 'border-box';
if (inp.getAttribute('style')) {
var skip = ['display', 'min-height', 'box-sizing'];
try {
var st = inp.style;
for (var si = 0; si < st.length; si++) {
var pn = st[si];
if (skip.indexOf(pn) >= 0) continue;
var pv = st.getPropertyValue(pn);
if (pv) box.style.setProperty(pn, pv);
}
} catch (e) {}
}
function syncCeHidden() {
box.style.display = inp.hidden ? 'none' : 'block';
}
syncCeHidden();
try {
var hmo = new MutationObserver(syncCeHidden);
hmo.observe(inp, { attributes: true, attributeFilter: ['hidden'] });
} catch (e) {}
var isMulti = inp.tagName === 'TEXTAREA';
box.addEventListener('input', function () {
var maxLen = parseInt(inp.getAttribute('maxlength'), 10) || inp.maxLength || 0;
if (maxLen > 0 && box.textContent.length > maxLen) {
box.textContent = Array.from(box.textContent).slice(0, maxLen).join('');
try {
var r = document.createRange();
r.selectNodeContents(box);
r.collapse(false);
var s = window.getSelection();
s.removeAllRanges();
s.addRange(r);
} catch (e) {}
}
});
box.addEventListener('compositionend', function () {
var maxLen = parseInt(inp.getAttribute('maxlength'), 10) || inp.maxLength || 0;
if (maxLen > 0 && box.textContent.length > maxLen) {
box.textContent = Array.from(box.textContent).slice(0, maxLen).join('');
try {
var r = document.createRange();
r.selectNodeContents(box);
r.collapse(false);
var s = window.getSelection();
s.removeAllRanges();
s.addRange(r);
} catch (e) {}
}
});
if (!isMulti) {
box.addEventListener('keydown', function (e) {
if (e.key === 'Enter') e.preventDefault();
});
}
inp.__ceBox = box;
box.__ceInp = inp;
try { inp.parentNode.insertBefore(box, inp); } catch (e) {}
Object.defineProperty(inp, 'value', {
get: function () {
try {
if (box.querySelector('span.mail-media-mark') || box.querySelector('img[src*="data:image"]')) {
let out = '';
let lastWasMedia = false; // 上一段是媒体标记 → 后续文字补空格，防止 base64 与文字粘连
var walkMedia = function (node) {
let afterBlock = false; // 上一个兄弟是块级 → 之后的顶层文字/内联是新的一行
node.childNodes.forEach(function (n) {
if (n.nodeType === 3) {
const t = n.textContent || '';
if (!t) return;
if (afterBlock) { if (out && !out.endsWith('\n')) out += '\n'; afterBlock = false; }
else if (lastWasMedia && out && !out.endsWith(' ') && !out.endsWith('\n')) out += ' ';
out += t;
lastWasMedia = false;
return;
}
if (n.nodeType !== 1) return;
if (n.classList && n.classList.contains('mail-media-mark')) {
if (afterBlock) { if (out && !out.endsWith('\n')) out += '\n'; afterBlock = false; }
else if (out && !out.endsWith(' ') && !out.endsWith('\n')) out += ' ';
out += n.textContent;
lastWasMedia = true;
return;
}
if (n.tagName === 'IMG' && n.src && n.src.indexOf('data:image') === 0) {
let covered = false;
try {
box.querySelectorAll('span.mail-media-mark').forEach(function (sp) {
if (!covered && sp.textContent && sp.textContent.indexOf(n.src) >= 0) covered = true;
if (!covered && sp.textContent) {
const t = sp.textContent;
const tk = /@@m:[0-9a-f]{32}/.exec(t);
if (tk && ((window.mochiMediaExpand && window.mochiMediaExpand(tk[0]) === n.src) ||
(n.classList && n.classList.contains('media-tok-missing')))) covered = true;
}
});
} catch (e) {}
if (!covered) {
if (afterBlock) { if (out && !out.endsWith('\n')) out += '\n'; afterBlock = false; }
else if (out && !out.endsWith(' ') && !out.endsWith('\n')) out += ' ';
out += 'image:' + n.src;
lastWasMedia = true;
}
return;
}
if (n.tagName === 'BR') { out += '\n'; lastWasMedia = false; return; }
if (n.tagName === 'DIV' || n.tagName === 'P') {
if (out && !out.endsWith('\n')) out += '\n';
walkMedia(n);
afterBlock = true;
lastWasMedia = false;
return;
}
const inner = n.textContent || '';
if (inner) {
if (afterBlock) { if (out && !out.endsWith('\n')) out += '\n'; afterBlock = false; }
else if (out && !out.endsWith(' ') && !out.endsWith('\n')) out += ' ';
out += inner;
lastWasMedia = false;
}
});
};
walkMedia(box);
return out;
}
} catch (e) {}
if (isMulti) {
try {
var itTxt = '';
try { itTxt = box.innerText || ''; } catch (e2) {}
var walkTxt = ceMultiText(box);
var itN = (itTxt.match(/\n/g) || []).length;
var wkN = (walkTxt.match(/\n/g) || []).length;
if (wkN > itN) return walkTxt;
return itTxt || walkTxt || box.textContent || '';
} catch (e) {}
}
return box.textContent || '';
},
set: function (v) {
const s = (v == null ? '' : String(v));
if (isMulti) {
try { box.textContent = s; return; } catch (e) {}
}
box.textContent = s;
},
configurable: true
});
Object.defineProperty(inp, 'placeholder', {
get: function () { return box.getAttribute('data-ph') || ''; },
set: function (v) { if (v) box.setAttribute('data-ph', v); else box.removeAttribute('data-ph'); },
configurable: true
});
try {
Object.defineProperty(box, 'value', {
get: function () { return inp.value; },
set: function (v) { inp.value = v; },
configurable: true
});
} catch (e) {}
var origFocus = inp.focus, origBlur = inp.blur;
inp.focus = function () { try { box.focus(); } catch (e) {} };
inp.blur = function () { try { box.blur(); } catch (e) {} };
['input', 'change', 'keydown', 'keyup', 'click', 'compositionstart', 'compositionend'].forEach(function (ev) {
box.addEventListener(ev, function (e) {
var clone = new Event(ev, { bubbles: true, cancelable: true });
if (e.data !== undefined) clone.data = e.data;
if (ev === 'keydown' || ev === 'keyup') {
clone.key = e.key; clone.keyCode = e.keyCode; clone.isComposing = e.isComposing;
}
if (ev === 'input' && e.inputType !== undefined) clone.inputType = e.inputType;
try { inp.dispatchEvent(clone); } catch (err) {}
});
});
box.addEventListener('touchstart', function (e) { e.stopPropagation(); }, { passive: true });
var ceChangeVal = null;
box.addEventListener('focus', function () { ceChangeVal = box.textContent || ''; });
box.addEventListener('blur', function () {
try {
if (ceChangeVal !== null && (box.textContent || '') !== ceChangeVal) {
box.dispatchEvent(new Event('change', { bubbles: true }));
}
ceChangeVal = null;
} catch (e) {}
});
box.addEventListener('focus', function () { try { inp.dispatchEvent(new Event('focus', { bubbles: true })); } catch (e) {} });
box.addEventListener('blur', function () { try { inp.dispatchEvent(new Event('blur', { bubbles: true })); } catch (e) {} });
if (preVal) box.textContent = preVal;
}
try { if (!isIOS) initCeAll(); } catch (e) {}
try {
if (!isIOS) {
var CE_SCAN_SEL = 'input:not([type]), input[type="text"], input[type="search"], input[type="number"], textarea';
var ceMo = new MutationObserver(function (muts) {
for (var mi = 0; mi < muts.length; mi++) {
var added = muts[mi].addedNodes;
for (var ai = 0; ai < added.length; ai++) {
var n = added[ai];
if (!n || n.nodeType !== 1) continue;
try {
if (n.matches(CE_SCAN_SEL)) ceConvert(n);
var sub = n.querySelectorAll(CE_SCAN_SEL);
for (var si = 0; si < sub.length; si++) ceConvert(sub[si]);
} catch (e) {}
}
}
});
ceMo.observe(document.body, { childList: true, subtree: true });
}
} catch (e) {}
if (!isIOS) {
document.addEventListener('focusin', function (e) {
var t = e.target;
if (!t || t.tagName !== 'INPUT' && t.tagName !== 'TEXTAREA') return;
if (t.dataset.ceDone || t.__ceBox) return;
var ty = t.type;
if (ty === 'checkbox' || ty === 'range' || ty === 'file' || ty === 'color' || ty === 'hidden' ||
ty === 'date' || ty === 'time' || ty === 'datetime-local' || ty === 'month' || ty === 'week') return;
ceConvert(t);
if (t.__ceBox) { try { t.__ceBox.focus(); } catch (err) {} }
}, true);
}
if (!isIOS) {
function ceNeedsConv(t) {
if (!t || t.dataset.ceDone || t.__ceBox) return false;
var ty = t.type;
return !(ty === 'checkbox' || ty === 'range' || ty === 'file' || ty === 'color' || ty === 'hidden' ||
ty === 'date' || ty === 'time' || ty === 'datetime-local' || ty === 'month' || ty === 'week');
}
var _origInpFocus = HTMLInputElement.prototype.focus;
HTMLInputElement.prototype.focus = function () {
if (this.__ceBox) { try { this.__ceBox.focus(); } catch (e) {} return; }
if (ceNeedsConv(this)) {
ceConvert(this);
if (this.__ceBox) { try { this.__ceBox.focus(); } catch (e) {} return; }
}
return _origInpFocus.apply(this, arguments);
};
var _origTAFocus = HTMLTextAreaElement.prototype.focus;
HTMLTextAreaElement.prototype.focus = function () {
if (this.__ceBox) { try { this.__ceBox.focus(); } catch (e) {} return; }
if (ceNeedsConv(this)) {
ceConvert(this);
if (this.__ceBox) { try { this.__ceBox.focus(); } catch (e) {} return; }
}
return _origTAFocus.apply(this, arguments);
};
}
function _aRefreshCe() {
try { if (_aClosing) return; } catch (e) {}
try { if (Date.now() - _aUserTypos < 500) return; } catch (e) {}
try {
var list = document.querySelectorAll('.ce-box');
if (!list || !list.length) return;
for (var i = 0; i < list.length; i++) {
var b = list[i];
if (b.offsetParent === null) continue; // display:none/隐藏祖先 跳过
var prev = b.style.transform;
b.style.transform = 'translateZ(0)';
void b.offsetHeight;
b.style.transform = prev;
}
} catch (e) {}
}
var _aCeT = null;
function _aSchedCe() {
if (isIOS) return;
clearTimeout(_aCeT);
_aCeT = setTimeout(_aRefreshCe, 60);
}
var _aUserTypos = Date.now();
var _aClosing = false;
try {
document.addEventListener('keydown', function () { _aUserTypos = Date.now(); }, true);
} catch (e) {}
function isTextEl(el) {
return el && ((el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')
? (el.type !== 'checkbox' && el.type !== 'range' && el.type !== 'file' && el.type !== 'color' && !el.readOnly)
: el.isContentEditable === true);
}
var nudgeTimer = null;
function healEditableScroll(el) {
try {
if (!el || !(el.scrollTop > 0)) return;
if (el.scrollHeight <= el.clientHeight + 1) el.scrollTop = 0;
} catch (e) {}
}
try {
document.addEventListener('input', function (e) {
var t = e.target;
if (!isTextEl(t)) return;
healEditableScroll(t);
}, true);
} catch (e) {}
var NUDGE_SCROLLER_SEL = '.chat-body, .card-list, .gs-scroll, .tc-body, .mem-scroll, .cal-scroll, .div-scroll, .fav-list, .mail-list, .qa-body, .modal, .chat-ask-body, .poke-card-scroll, .chat-decision-body';
function nudgeInputVisible() {
var active = document.activeElement;
if (!isTextEl(active) || !active.getBoundingClientRect) return;
healEditableScroll(active);
var r = active.getBoundingClientRect();
try {
var scroller = active.closest(NUDGE_SCROLLER_SEL);
if (!scroller) return;
var sr = scroller.getBoundingClientRect();
var geomKey = Math.round(sr.width) + 'x' + Math.round(scroller.scrollHeight);
var vhNow = Math.round(sr.height);
if (scroller.__nudgeGeom === geomKey && Math.abs(vhNow - (scroller.__nudgeVH || vhNow)) < 90) return;
scroller.__nudgeGeom = geomKey;
scroller.__nudgeVH = vhNow;
if (r.bottom > sr.bottom - 8) {
var ovf = r.bottom - (sr.bottom - 8);
var _elH = (active && active.offsetHeight) || 0;
var _topHidden = sr.top - r.top; // >0 ＝ 输入框顶部已卷到可视上沿之上
if ((_topHidden > 0) || (_elH > (sr.height - 8))) {
if (_topHidden > 0) scroller.scrollTop = Math.max(0, scroller.scrollTop - _topHidden - 8);
} else {
scroller.scrollTop = Math.max(0, scroller.scrollTop + ovf + 16);
}
}
} catch (e) {}
}
document.addEventListener('focusin', function () {
clearTimeout(nudgeTimer);
nudgeTimer = setTimeout(nudgeInputVisible, 300);
});
var kbLastTouchAt = 0;
var kbLastTouchTarget = null;
try {
document.addEventListener('touchstart', function (e) { kbLastTouchAt = Date.now(); kbLastTouchTarget = e.target; }, { passive: true, capture: true });
} catch (e) {}
function kbTouchArmed(tgt) {
if (!tgt || !kbLastTouchTarget) return false;
try {
return tgt === kbLastTouchTarget || tgt.contains(kbLastTouchTarget) || kbLastTouchTarget.contains(tgt);
} catch (e) { return false; }
}
var kbHardKeyUntil = 0;
try {
document.addEventListener('keydown', function (e) {
try { if (e.keyCode !== 229) kbHardKeyUntil = Date.now() + 30000; } catch (err) {}
}, true);
} catch (e) {}
if (isIOS) {
try {
var _phone = document.querySelector('.phone');
var _cb = document.getElementById('chat-body');
if (_cb) _cb.style.transform = 'none'; // iOS 豁免合成层，避免滚动卡顿
var _vv = window.visualViewport;
var _kbActive = false;
var _pinUntil = 0; // v3.7.x：键盘开合动画窗口，窗口内才 pinScrollTop
var _fullInner = window.innerHeight || 0;
var _fullVv = _vv ? Math.round(_vv.height) : _fullInner;
function _syncFullBase() {
var ih = window.innerHeight || 0;
var vh = _vv ? Math.round(_vv.height) : ih;
if (ih > 0) _fullInner = ih;
if (vh > 0) _fullVv = vh;
}
function _setPhoneH(px, reason) {
try {
if (px === null || px === undefined) {
if (_phone.style.height !== '') _phone.style.height = '';
return;
}
var floor = Math.round(_fullInner * 0.4); // 输入法最多占屏 60%，再小必是异常读数
var nh = Math.max(floor, Math.round(px));
var cur = parseFloat(_phone.style.height);
if (_phone.style.height && Math.abs((isNaN(cur) ? nh + 99 : cur) - nh) < 6) return;
if (_phone.style.height !== nh + 'px') _phone.style.height = nh + 'px';
} catch (e) {}
}
function _kbGapPx() { var a = window.__mochiScreenAdj; var v = a ? Math.round(+a.kbgap || 0) : 0; return v > 240 ? 240 : (v < -240 ? -240 : v); } // #1527：与面板量程统一到 ±240
var _textFocused = null;
var _focLostAt = 0;
var _iFocusAt = 0, _iProv = false, _iIH = window.innerHeight;
function pinScrollTop() {
try {
if (window.scrollY || document.documentElement.scrollTop || document.body.scrollTop) {
window.scrollTo(0, 0);
document.documentElement.scrollTop = 0;
document.body.scrollTop = 0;
}
if (_vv && _vv.scrollTo && (_vv.offsetTop > 1 || _vv.offsetLeft > 1)) {
try { _vv.scrollTo(0, 0); } catch (e2) {}
}
} catch (e) {}
}
function syncModalKbDock() {
try {
var mk = document.getElementById('modal-mask');
if (mk) mk.classList.toggle('modal-kb-dock', !!(_kbActive || _iProv));
} catch (e) {}
}
var KB_SCROLL_HEAL = 80;
function winScrollY() {
try { return window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0; } catch (e) { return 0; }
}
var _docLocked = false, _docPrevOverflow = '';
function lockDocScroll() {
try {
if (_docLocked) return;
_docLocked = true;
_docPrevOverflow = document.documentElement.style.overflow;
document.documentElement.style.overflow = 'hidden';
} catch (e) {}
}
function unlockDocScroll() {
try {
_docLocked = false;
var d = document.documentElement;
if (d.style.overflow) d.style.overflow = _docPrevOverflow;
} catch (e) {}
}
function healKbScroll() {
try {
if (!_kbActive) return;
var _vh = _vv ? _vv.height : window.innerHeight;
var shifted = winScrollY() > KB_SCROLL_HEAL;
if (!shifted) {
var pr = _phone.getBoundingClientRect();
if (pr.top < -KB_SCROLL_HEAL || pr.bottom > _vh + 24) shifted = true;
}
if (shifted) pinScrollTop();
} catch (e) {}
}
function _ensureInputDocked() {
try {
if (!_kbActive || !_vv || !_phone) return;
if (Date.now() < _pinUntil) return; // 开合动画窗口内不干预，交给 syncIosKb
var tgt = (isTextEl(_textFocused) ? _textFocused : null) ||
(isTextEl(document.activeElement) ? document.activeElement : null);
if (!tgt || !tgt.getBoundingClientRect) return;
var r = tgt.getBoundingClientRect();
var vh = _vv.height;
if (r.bottom <= vh + 2) return; // 已停在键盘上方，达标
var pr = _phone.getBoundingClientRect();
var cut = Math.ceil(r.bottom - vh) + 12; // 超出量 + 12px 余量
try { _phone.style.minHeight = '0'; } catch (e2) {}
_setPhoneH(Math.round(pr.height - cut), 'ensure'); // 下限保护交给 _setPhoneH
} catch (e) {}
}
function restoreKb() {
if (!_kbActive) return;
_kbActive = false;
_setPhoneH(null, 'restore');
try { _phone.style.minHeight = ''; } catch (e) {} // v3.15.x：还原键盘期压掉的 min-height
_phone.style.alignSelf = '';
kbUndockPanels();
syncModalKbDock(); // #255：摘除键盘期顶对齐类，弹窗回居中
unlockDocScroll();
pinScrollTop();
stopKbWatch();
_syncFullBase(); // v3.26.x：此刻没有键盘，当前视口即新的无键盘基线
syncSafeBottom();
}
function syncIosKb() {
if (!_vv || !_phone) return;
var _focused = isTextEl(_textFocused) || isTextEl(document.activeElement);
var _h = _vv.height;
var _ih = window.innerHeight || _h;
if (!_focused && !_kbActive && !_iProv) { _fullInner = _ih; _fullVv = Math.round(_h); }
var _kbNow = _h < _fullVv - 60 || _ih < _fullInner - 60;
var _safeH = (_h >= _fullInner * 0.4) ? _h : Math.round(_fullInner * 0.55);
if (_kbActive && !_kbNow) { restoreKb(); return; }
if (_kbActive && _focused && Date.now() > _pinUntil) {
_setPhoneH(_safeH + _kbGapPx(), 'steady');
return;
}
if (_focused && _kbNow && !_kbActive) {
_kbActive = true;
lockDocScroll(); // 禁文档根滚动：iOS 无法再把页面滚走露灰底（Edge 关键）
try { _phone.style.minHeight = '0'; } catch (e5) {}
_phone.style.alignSelf = 'flex-start';
kbDockPanels(); // 底部半框停靠可视区底部=输入栏上方（防面板被挤出视口）
syncModalKbDock(); // #255：弹窗切顶对齐（防键盘期居中重取中=输入框上滑）
pinScrollTop();
syncSafeBottom(); // #556：键盘开启即归零（收起 restoreKb 摘除回落 env）
_pinUntil = Date.now() + 500;
startKbWatch();
}
if (_kbActive) {
_setPhoneH(_safeH + _kbGapPx(), 'open');
if (Date.now() < _pinUntil) pinScrollTop();
}
}
var _kbWatch = null;
function startKbWatch() {
if (_kbWatch) return;
_kbWatch = setInterval(function () {
try {
var _foc = isTextEl(_textFocused) || isTextEl(document.activeElement);
if (_foc) {
syncIosKb();
nudgeInputVisible();
syncModalKbDock(); // #255：键盘已在而弹窗后开（如聊天键盘开着又点开弹窗）时补挂顶对齐类
healKbScroll();
_iProvCheck();
_ensureInputDocked();
} else if (_kbActive) {
if (_vv && _vv.height >= _fullVv - 60) restoreKb();
} else {
_iProvCheck();
stopKbWatch();
}
} catch (e) {}
}, 250);
}
function stopKbWatch() {
if (_kbWatch) { clearInterval(_kbWatch); _kbWatch = null; }
}
function _iProvDock() {
var base = Math.min(_fullInner, _iIH);
var _realH2 = 0;
try { // #1538：同上——有真实收缩读数时按实测，绝不猜
if (_aKbStableH > 0 && _aKbStableH < base - 60) _realH2 = Math.round(_aKbStableH);
else if (_aVkHonest && _aVkH >= 80) _realH2 = Math.round(base - _aVkH);
} catch (eRH2) {}
var ph = _realH2 > 0 ? Math.min(Math.max(_realH2, 240), Math.round(base * 0.62)) : Math.min(Math.max(Math.round(base * 0.58), 240), Math.round(base * 0.62));
_iProv = true;
lockDocScroll();
try { _phone.style.minHeight = '0'; } catch (e) {} // v3.15.x：同 syncIosKb，防 min-height 钳制
_phone.style.alignSelf = 'flex-start';
_setPhoneH(ph + _kbGapPx(), 'prov'); // v3.26.x：改走唯一写入口；#1472：保底停靠叠加键盘间隙轴（默认 0＝逐位不变）
kbDockPanels();
syncModalKbDock(); // #255：同 syncIosKb，弹窗切顶对齐
pinScrollTop();
syncSafeBottom(); // #556：推定停靠同属键盘在场，归零同上
}
function _iProvClear() {
if (!_iProv) return;
_iProv = false;
if (_kbActive) return; // 正常机制已接管 .phone 高度，交回原逻辑管理
unlockDocScroll();
_setPhoneH(null, 'prov-clear'); // v3.26.x：还原样式表高度
try { _phone.style.minHeight = ''; } catch (e) {} // v3.15.x：还原
_phone.style.alignSelf = '';
kbUndockPanels();
syncModalKbDock(); // #255：摘除顶对齐
pinScrollTop();
_syncFullBase(); // v3.26.x：复原时刻即无键盘真实视口
syncSafeBottom();
}
function _iProvCheck() {
try {
if (!_vv || !_phone) return;
var tgt = (isTextEl(_textFocused) ? _textFocused : null) ||
(isTextEl(document.activeElement) ? document.activeElement : null);
var ih = window.innerHeight;
if (!tgt) {
if (!_kbActive && !_iProv) _iIH = ih;
if (_iProv && _vv.height >= _fullVv - 60) _iProvClear();
return;
}
var _iCovered = false;
try {
var _rI = tgt.getBoundingClientRect ? tgt.getBoundingClientRect() : null;
_iCovered = !!(_rI && _rI.height > 0 && _rI.bottom > ((_vv.offsetTop || 0) + _vv.height) + 12);
} catch (eCovI) {}
if (!_kbActive && !_iProv &&
Date.now() - _iFocusAt > 900 &&
Date.now() - kbLastTouchAt < 1500 &&
kbTouchArmed(tgt) &&
Date.now() > kbHardKeyUntil &&
Math.abs(_vv.height - _fullVv) <= 2 &&
Math.abs(ih - _iIH) <= 2 &&
_iCovered) {
_iProvDock();
}
} catch (e) {}
}
var _vvFitOn = false;
var _envTopCache = -1; // #148：env(safe-area-inset-top) 探针缓存（-1=未测）；旋转/#277 矛盾自愈时失效
var _envBottomCache = -1; // #1048：env(safe-area-inset-bottom) 探针缓存（与 top 同一探针同建同失效）
var _envTopCacheAt = 0; // #277：缓存写入时刻（矛盾重探 5s 节流，防 1s 自愈循环频繁建探针 DOM）
const ENV_ZERO_RETRY_MAX = 6, ENV_ZERO_RETRY_MS = 300;
var _envZeroTries = 0;
var _zoomFixCnt = 0, _zoomFixAt = 0; // #174：缩放异常自愈计数（每会话 ≤3 次，间隔 4s）
function syncVvFit() {
try {
var d = document.documentElement;
var _ih2 = window.innerHeight || 0;
var _sh2 = (window.screen && window.screen.height) || 0;
var _vh2 = _vv ? Math.round(_vv.height * ((_vv.scale && _vv.scale > 0.5) ? _vv.scale : 1)) : _ih2;
var _sig0 = {
standalone: d.classList.contains('ios-pwa-standalone'),
envTop: _envTopCache >= 0 ? _envTopCache : 0,
envBottom: _envBottomCache >= 0 ? _envBottomCache : 0,
innerH: _ih2, screenH: _sh2, iosMajor: 0, safeTopForce: false
};
try {
var _osM = /OS (\d+)_/.exec(navigator.userAgent || '');
var _vM = /Version\/(\d+)\./.exec(navigator.userAgent || '');
_sig0.iosMajor = Math.max(_osM ? +_osM[1] : 0, _vM ? +_vM[1] : 0);
_sig0.safMajor = _vM ? +_vM[1] : 0; // #235：Safari 主版本（26.x 起覆盖形态，保留判定加门）
} catch (e9) {}
try { _sig0.safeTopForce = localStorage.getItem('xy-home-v2:__safe-top-force') === '1'; } catch (eF0) {}
try {
var _diff0 = _sh2 - _ih2;
if (_sig0.standalone && _diff0 >= 20 && _envTopCache >= 0
&& (_envTopCache === 0 || Math.abs(_envTopCache - _diff0) > 8)
&& Date.now() - _envTopCacheAt > 5000) {
_envTopCache = -1; _envBottomCache = -1; _envTopCacheAt = Date.now();
}
} catch (eE5) {}
try {
if (_sig0.standalone && _envTopCache === 0 && _envBottomCache === 0
&& _envZeroTries < ENV_ZERO_RETRY_MAX && Date.now() - _envTopCacheAt >= ENV_ZERO_RETRY_MS) {
_envZeroTries++;
_envTopCache = -1; _envBottomCache = -1; _envTopCacheAt = Date.now();
}
} catch (eZ0) {}
var _f0 = window.mochiViewportForm(_sig0);
if (_f0.needEnvProbe && _envTopCache < 0 && _sh2 > 0 && _vh2 > 0) {
try {
var _probe = document.createElement('div');
_probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);visibility:hidden;pointer-events:none;';
document.body.appendChild(_probe);
_envTopCache = parseFloat(getComputedStyle(_probe).paddingTop) || 0;
_envBottomCache = parseFloat(getComputedStyle(_probe).paddingBottom) || 0;
document.body.removeChild(_probe);
} catch (e4) { _envTopCache = 0; _envBottomCache = 0; }
_envTopCacheAt = Date.now(); // #277：探回值连同时刻一起入账（重探节流基准）
if (_envTopCache > 0 || _envBottomCache > 0) _envZeroTries = 0;
if (_envTopCache === 0 && _envBottomCache === 0 && _envZeroTries < ENV_ZERO_RETRY_MAX) {
try { setTimeout(scheduleHeal, ENV_ZERO_RETRY_MS); } catch (eR0) {}
}
_sig0.envTop = _envTopCache;
_sig0.envBottom = _envBottomCache;
}
var _f = window.mochiViewportForm(_sig0);
var _safeTop = _f.safeTop;
var _resStand = _f.resStand;
var _topPx = _safeTop ? screenVarPx('--mochi-safe-top', _safeTop) : (_resStand ? screenVarPx('--mochi-safe-top', 0) : safeTopCss('env')); // #1463：无基准形态也让用户顶部偏移落 calc(env+偏移)，0=逐字一致
if (d.style.getPropertyValue('--mochi-safe-top') !== _topPx) {
if (_topPx) d.style.setProperty('--mochi-safe-top', _topPx);
else d.style.removeProperty('--mochi-safe-top');
}
var _wantCover = !!_safeTop && !d.classList.contains('ios-pwa-standalone');
if (_wantCover !== d.classList.contains('mochi-cover-top')) {
d.classList.toggle('mochi-cover-top', _wantCover);
}
var _fsState = function () {
try {
return d.classList.contains('fs-active') || d.classList.contains('fs-css-active')
|| d.classList.contains('ios-fs-active') || d.classList.contains('ios-native-fs');
} catch (e) { return false; }
};
var _wantIosCover = !!_f.iosCover && !_fsState();
if (_wantIosCover !== d.classList.contains('ios-cover-top')) {
d.classList.toggle('ios-cover-top', _wantIosCover);
}
if (_fsState()) {
var _nPxFs = (_vh2 >= 300) ? Math.round(_f.expBase) : 0;
var _wantFs = _nPxFs >= 300 ? screenVarNum('--mochi-ios-h', _nPxFs) : 0;
var _curFs = parseFloat(d.style.getPropertyValue('--mochi-ios-h'));
if (_nPxFs >= 300) {
if (isNaN(_curFs) || Math.abs(_wantFs - _curFs) >= 6) d.style.setProperty('--mochi-ios-h', _wantFs + 'px');
} else if (d.style.getPropertyValue('--mochi-ios-h')) {
d.style.removeProperty('--mochi-ios-h');
}
return;
}
if (_kbActive || _iProv || _kbNowLike()) {
if (d.style.getPropertyValue('--mochi-ios-h')) d.style.removeProperty('--mochi-ios-h');
return;
}
var ih = window.innerHeight || 0;
var vh = _vv ? Math.round(_vv.height * ((_vv.scale && _vv.scale > 0.5) ? _vv.scale : 1)) : ih;
if (d.classList.contains('ios-pwa-standalone') && _safeTop > 0 && _ih2 > 0) {
vh = _f.expBase; // #209：判定器期望底边（=safeTop+inner min 屏高，#179 语义）
}
if (!vh) return;
if (!_vvFitOn) { _vvFitOn = true; d.classList.add('ios-vv-fit'); }
var _curN = parseFloat(d.style.getPropertyValue('--mochi-ios-h'));
var _wantN = screenVarNum('--mochi-ios-h', vh);
if (isNaN(_curN) || Math.abs(_wantN - _curN) >= 6) d.style.setProperty('--mochi-ios-h', _wantN + 'px');
} catch (e) {}
}
function syncSafeBottom() {
try {
var d = document.documentElement;
var ih = window.innerHeight || 0;
var sh = (window.screen && window.screen.height) || 0;
if (_kbActive || _iProv || _kbNowLike()) { // #556 键盘在场判据（与 syncVvFit 摘 --mochi-ios-h 同源）
syncBottomSafe('pin'); // #556 键盘期钉 0（交回唯一写入点，「底部基准」记录随之同步）
return;
}
if (sh && ih && sh - ih > 60 && !d.classList.contains('ios-pwa-standalone')) {
syncBottomSafe('pin'); // #530 镜像·浏览器工具条占用期钉 0（同上，不再另开第二个写入点）
} else {
syncBottomSafe('env');
}
} catch (e) {}
}
window.__mochiSyncScreenVars = function () {
try { syncVvFit(); } catch (e) {}
try { syncSafeBottom(); } catch (e) {}
};
window.__mochiKbReconNow = function () { try { if (_iProv && !_kbActive) { _iProvDock(); return; } syncIosKb(); } catch (eKG) {} }; // #1472：保底态拖轴当场重停靠
function _kbNowLike() {
try {
if (!_vv) return false;
return _vv.height < _fullVv - 60 || (window.innerHeight || 0) < _fullInner - 60;
} catch (e) { return false; }
}
var _healRaf = 0;
function scheduleHeal() {
if (_healRaf) return;
_healRaf = requestAnimationFrame(function () {
_healRaf = 0;
healViewport();
});
}
function _fsLike() {
var dd = document.documentElement;
return dd.classList.contains('fs-active') || dd.classList.contains('fs-css-active')
|| dd.classList.contains('ios-fs-active') || dd.classList.contains('ios-native-fs');
}
function healViewport() {
try {
var d = document.documentElement; // FIX 2026-09-05 #189
syncVvFit();
syncSafeBottom();
var _zoomKbNow = false;
try {
if (_kbActive || _kbNowLike()) _zoomKbNow = true;
else {
var _aeZ = document.activeElement;
if (_aeZ && (_aeZ.tagName === 'INPUT' || _aeZ.tagName === 'TEXTAREA' || _aeZ.isContentEditable)) _zoomKbNow = true;
}
} catch (eZ) {}
if (_vv && _vv.scale && _vv.scale < 0.95 && !_zoomKbNow) {
var _now = Date.now();
if (_zoomFixCnt < 3 && _now - _zoomFixAt > 4000) {
_zoomFixCnt++; _zoomFixAt = _now;
var _zMeta = (_zoomFixCnt % 2) ? IOS_VP_B : IOS_VP_A;
document.querySelectorAll('meta[name="viewport"]').forEach(function (m) {
m.setAttribute('content', _zMeta);
});
}
}
try {
if (d.classList.contains('ios-pwa-standalone') && _fsLike() && _phone && !_kbActive && !_kbNowLike()
&& window.mochiViewportForm && _sh2 > 0 && _ih2 > 0
&& localStorage.getItem('xy-home-v2:__safe-top-force') === '1') {
var _sigW = { standalone: true, envTop: _envTopCache >= 0 ? _envTopCache : 0, innerH: _ih2, screenH: _sh2, iosMajor: 0, safeTopForce: true };
try {
var _osW = /OS (\d+)_/.exec(navigator.userAgent || '');
var _vW = /Version\/(\d+)\./.exec(navigator.userAgent || '');
_sigW.iosMajor = Math.max(_osW ? +_osW[1] : 0, _vW ? +_vW[1] : 0);
_sigW.safMajor = _vW ? +_vW[1] : 0; // #235：Safari 主版本同门（force 路径虽不走 resStand，信号保持同源）
} catch (eW1) {}
var _fw = window.mochiViewportForm(_sigW);
if (_fw.forceCover) {
var _pb = _phone.getBoundingClientRect().bottom;
var _short = Math.round(_sh2 - _pb);
if (_short > 8) {
var _fwTopPx = screenVarPx('--mochi-safe-top', _fw.safeTop);
var _fwHPx = screenVarPx('--mochi-ios-h', _fw.expBase);
if (d.style.getPropertyValue('--mochi-safe-top') !== _fwTopPx) d.style.setProperty('--mochi-safe-top', _fwTopPx);
if (d.style.getPropertyValue('--mochi-ios-h') !== _fwHPx) d.style.setProperty('--mochi-ios-h', _fwHPx);
if (_phone.style.height) _phone.style.height = ''; // 清键盘期内联高度，回落 var 期望值
try { document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } catch (eS2) {}
}
}
}
} catch (eW0) {}
var foc = isTextEl(_textFocused) || isTextEl(document.activeElement);
if (!foc && !_kbNowLike()) {
if (_kbActive) restoreKb();
else {
var _cleanedResidue = false;
if (_iProv) { _iProvClear(); _cleanedResidue = true; } // 内部已 pin
if (_docLocked) { unlockDocScroll(); _cleanedResidue = true; }
else unlockDocScroll(); // v3.26.x 看门狗语义保留：残留 overflow:hidden 必清
if (_phone && _phone.style.height) { _setPhoneH(null, 'heal'); _cleanedResidue = true; }
if (_phone && _phone.style.alignSelf) { _phone.style.alignSelf = ''; _cleanedResidue = true; }
if (_cleanedResidue || winScrollY() > KB_SCROLL_HEAL) pinScrollTop(); // FIX 2026-09-05 #189
}
_syncFullBase();
} else if (_kbActive) {
if (Date.now() < _pinUntil) pinScrollTop();
else healKbScroll();
if (!foc && _focLostAt && Date.now() - _focLostAt > 4000 && _vv && _vv.height < _fullVv - 60) {
restoreKb();
}
} else if (!foc) {
var shifted = winScrollY() > KB_SCROLL_HEAL;
if (!shifted && _phone) {
var pr = _phone.getBoundingClientRect();
var _stT = parseFloat(d.style.getPropertyValue('--mochi-safe-top')) || 0;
shifted = pr.top < -KB_SCROLL_HEAL || pr.bottom > (_vv ? _vv.height : window.innerHeight) + _stT + 24;
}
if (!shifted && !_fsLike() && _vv && (Math.abs(_vv.offsetTop) > 4 || Math.abs(_vv.offsetLeft) > 4)) shifted = true;
if (shifted) pinScrollTop();
}
} catch (e) {}
}
function onIosVvEvent() { scheduleHeal(); }
if (_vv) {
_vv.addEventListener('resize', syncIosKb);
_vv.addEventListener('scroll', onIosVvEvent);
_vv.addEventListener('resize', onIosVvEvent);
}
window.addEventListener('resize', onIosVvEvent);
window.addEventListener('orientationchange', onIosVvEvent);
window.addEventListener('orientationchange', function () { try { _envTopCache = -1; _envBottomCache = -1; } catch (e) {} });
var _vvLog = [];
function vvLogPush() {
try {
if (document.visibilityState !== 'visible') return;
var ih2 = window.innerHeight || 0;
var prev = _vvLog.length ? _vvLog[_vvLog.length - 1].ih : ih2;
_vvLog.push({ t: Date.now(), iw: window.innerWidth || 0, ih: ih2,
vh: _vv ? Math.round(_vv.height) : 0, sc: _vv ? +(+_vv.scale).toFixed(2) : 1,
kb: _kbActive ? 1 : 0, fs: _fsLike() ? 1 : 0 });
if (_vvLog.length > 60) _vvLog.shift();
} catch (e) {}
}
setInterval(vvLogPush, 1000);
window.__mochiVvTimeline = function () {
try {
if (!_vvLog.length) return '（暂无记录）';
return _vvLog.map(function (e, i) {
const d = new Date(e.t);
const hm = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ':' + ('0' + d.getSeconds()).slice(-2);
const dl = i > 0 ? (e.ih - _vvLog[i - 1].ih) : 0;
return hm + ' inner:' + e.iw + '×' + e.ih + ' vv:' + e.vh + ' sc:' + e.sc + ' kb:' + e.kb + ' fs:' + e.fs + (i > 0 && dl !== 0 ? ' Δ' + (dl > 0 ? '+' : '') + dl : '');
}).join(' | ');
} catch (e) { return '(时间线采集失败)'; }
};
window.addEventListener('pageshow', onIosVvEvent);
document.addEventListener('visibilitychange', onIosVvEvent);
let _vvFp = '', _vvTick = 0;
setInterval(function () {
if (document.visibilityState !== 'visible') return;
try {
_vvTick++;
const _v = window.visualViewport;
const fp = [window.innerWidth, window.innerHeight, _v ? Math.round(_v.height) : 0,
_v ? +(+_v.scale).toFixed(2) : 1, _v ? Math.round(_v.offsetTop || 0) : 0].join('|');
if (fp === _vvFp && (_vvTick % 10) !== 0) return; // 未变且非深查拍 → 本秒不重校
_vvFp = fp;
} catch (e0) {}
onIosVvEvent();
}, 1000);
try { syncVvFit(); syncSafeBottom(); } catch (e) {}
window.__mochiIosKb = function () {
return {
kbActive: !!_kbActive,
prov: !!_iProv,
docLocked: !!_docLocked,
fullInner: _fullInner,
fullVv: _fullVv,
pinLeft: Math.max(0, _pinUntil - Date.now()),
focusTag: _textFocused ? String(_textFocused.tagName || '').toLowerCase() : ''
};
};
document.addEventListener('focusin', function (e) {
try { if (isTextEl(e.target)) { _textFocused = e.target; _iFocusAt = Date.now(); _focLostAt = 0; } } catch (e2) {}
try { syncIosKb(); } catch (e3) {}
setTimeout(syncIosKb, 250);
setTimeout(syncIosKb, 450);
setTimeout(_iProvCheck, 950);
setTimeout(_iProvCheck, 1700);
if (isTextEl(e.target)) { try { startKbWatch(); } catch (e4) {} }
});
document.addEventListener('focusout', function (e) {
try { if (e.target === _textFocused) { _textFocused = null; _focLostAt = Date.now(); } } catch (e2) {}
setTimeout(syncIosKb, 250);
setTimeout(syncIosKb, 450);
setTimeout(_iProvCheck, 250);
setTimeout(_iProvCheck, 900);
setTimeout(function () {
if (_kbActive && _vv && _vv.height >= _fullVv - 60) restoreKb();
}, 400);
setTimeout(healViewport, 650);
});
} catch (e) {}
}
if (!isIOS) {
try {
var _aPhone = document.querySelector('.phone');
var _aVV = window.visualViewport;
if (_aVV && _aPhone) {
var _aH = Math.min(_aVV.height || window.innerHeight, window.innerHeight || _aVV.height); // #1517：初值钳进布局视口——Edge 工具栏隐藏瞬间报超内高的假 vv 会毒化全页基准
var _aKb = false;
var _aKbAt = 0, _aVvChgAt = Date.now(), _aVvStale = false;
var _aKbMute = false;
var _aTextFocused = null, _aStaleFoc = 0; // #1524：滞留焦点对账计数
var _aFocusAt = 0, _aProv = false, _aIH = window.innerHeight;
var _aVvShrunkSeen = false;
var _aLastAct = Date.now();
var _aLastVVH = 0;
var _aPrevH = 0;
var _aKbStableH = 0, _aFullSince = 0, _aVkHonest = false, _aVkH = -1, _aFullReads = 0, _aLastKbCloseAt = 0, _aLastDockSig = 0, _aHoldSuppressUntil = 0, _aHonestSession = 0, _aLowSince = 0, _aVkSeen = 0, _aLowRuns = 0, _aVkListener = null; // #1524：残差签名／收口抑制窗／诚实会话判位
var _aPanSeen = 0, _aPanSeenAt = 0;
var _aBurstUntil = 0;
var _aFullIH = Math.max(window.innerHeight || 0, Math.round(_aVV.height || 0));
var _aScrKey = (screen.width || 0) + 'x' + (screen.height || 0);
var _aVpPin = false;
var _aShrinkHadFoc = false;
var _aVpPinAt = 0;
var _aFitPend = null;
var _aFitPin = false;
setInterval(function () {
try {
if (document.visibilityState !== 'visible') return;
if (!_aKb && !_aProv && !_aClosing && _aPhone.style.top
&& Math.abs(Math.round(_aVV.offsetTop || 0)) <= 4) _aPhone.style.removeProperty('top');
try { syncSafeBottomA(); } catch (eSB1) {} // FIX 2026-09-15 #530：键盘期底部安全区归零，1s 对账（漏 vv 事件也能收口）
if ((_aKb || _aProv) && !_aIsText(document.activeElement) && Date.now() - _aLastAct > 2200 && Date.now() - _aVvChgAt > 1200) {
var _vvStillSaysKb = _aVV && _aVV.height > 0 && _aVV.height < _aH - 60;
_aKb = false; _aClosing = false; _aProvClear();
if (_vvStillSaysKb) _aVvStale = true;
_aPhone.style.height = '';
_aPhone.style.alignSelf = '';
_aPanComp();
kbUndockPanels();
return;
}
if (_aKb && !_aProv) {
var _vN = Math.round(_aVV.height || 0);
var _iN = window.innerHeight || 0;
var _dK = _aH - _vN;
var _kbFloor = Math.round(Math.min(_aIH || _aH, _aH || _aIH) * 0.22);
if (_vN > 0 && _vN >= _aH - 12 && _iN >= _aIH - 12 && !_aIsText(document.activeElement)) {
_aKb = false; _aClosing = false; _aVvStale = false;
_aPhone.style.height = '';
_aPhone.style.alignSelf = '';
_aPanComp();
kbUndockPanels();
} else if (_vN > 0 && _dK >= 13 && _dK < _kbFloor && _iN >= _aIH - 12
&& Date.now() - _aKbAt > 1500 && Date.now() - _aVvChgAt > 1200) {
_aKb = false; _aClosing = false; _aVvStale = true;
_aPhone.style.height = '';
_aPhone.style.alignSelf = '';
_aPanComp();
kbUndockPanels();
}
return;
}
if (_aKb || _aProv) return;
var _ihNow = window.innerHeight || 0;
var _skNow = (screen.width || 0) + 'x' + (screen.height || 0);
if (_skNow !== _aScrKey) {
_aScrKey = _skNow;
_aFullIH = Math.max(_ihNow, Math.round(_aVV.height || 0));
if (_aVpPin) { _aVpPin = false; _aPhone.style.height = ''; _aPhone.style.alignSelf = ''; }
return;
}
if (_ihNow > _aFullIH) _aFullIH = _ihNow;
if (_aVpPin && _ihNow >= _aFullIH - 12) {
_aVpPin = false;
_aPhone.style.height = '';
_aPhone.style.alignSelf = '';
return;
}
var _coarse = false;
try { _coarse = window.matchMedia && matchMedia('(pointer:coarse)').matches; } catch (eC) {}
var _vvN = Math.round(_aVV.height || 0);
if (!_aVpPin && !_aShrinkHadFoc && _ihNow > 0 && _vvN > 0 && _coarse
&& !_aIsText(document.activeElement) && !_aIsText(_aTextFocused)
&& Date.now() - _aLastAct > 2200 && Date.now() - _aVvChgAt > 1200
&& Math.abs(_ihNow - _vvN) <= 12
&& (_ihNow < _aFullIH - 60 || _vvN < _aH - 60)) {
_aShrinkHadFoc = false;
_aH = _vvN; _aIH = _ihNow;
if (_ihNow < _aFullIH) _aFullIH = _ihNow;
return;
}
var _ihFloor = Math.round(Math.min(_aFullIH, _aH || _aFullIH) * 0.22);
if (!_aVpPin && _coarse && (_aVvShrunkSeen || _aPanSeen >= 80) && _aShrinkHadFoc
&& !_aIsText(document.activeElement) && !_aIsText(_aTextFocused)
&& Date.now() - _aLastAct > 2200 && Date.now() - _aVvChgAt > 1200
&& _ihNow > 0 && _ihNow < _aFullIH - 60 && (_aFullIH - _ihNow) >= _ihFloor
&& Math.abs(_ihNow - _vvN) <= 12) {
try { window.scrollTo(0, 0); } catch (eS) {}
_aVpPin = true;
_aVpPinAt = Date.now();
if (_aPhone.style.height !== _aFullIH + 'px') _aPhone.style.height = _aFullIH + 'px';
_aPanComp();
kbUndockPanels();
return;
}
if (_aVpPin && _aVpPinAt > 0 && Date.now() - _aVpPinAt > 10000 && _ihNow > 0
&& _ihNow < _aFullIH - 60 && Date.now() - _aLastAct < 2200) {
_aVpPin = false; _aVpPinAt = 0;
_aShrinkHadFoc = false;
_aH = Math.min(_aH, _vvN); _aIH = _ihNow;
if (_ihNow < _aFullIH) _aFullIH = _ihNow;
_aPhone.style.height = '';
_aPhone.style.alignSelf = '';
return;
}
var _aInlineHad = !!(_aPhone.style.height || _aPhone.style.alignSelf);
if (_aInlineHad) {
var _hNow = Math.round(_aVV.height || 0);
if (_hNow > 0 && _hNow >= _aH - 12 && (window.innerHeight || 0) >= _aIH - 12) {
_aPhone.style.height = '';
_aPhone.style.alignSelf = '';
_aPanComp();
kbUndockPanels();
}
}
try {
var _aExpB = window.innerHeight || 0;
var _aVvQ = Math.round(_aVV.height || 0);
var _aFitGo = _aExpB > 0 && _aVvQ > 0 && _coarse && !_aVpPin && !_aKb && !_aProv
&& Math.abs(_ihNow - _aVvQ) <= 12
&& !_aIsText(document.activeElement) && !_aIsText(_aTextFocused)
&& Date.now() - _aVvChgAt > 1200
&& !(window.matchMedia && matchMedia('(display-mode: standalone)').matches);
if (_aFitGo) {
var _aPhH = Math.round(_aPhone.getBoundingClientRect().height);
var _aDev = (_aPhH > 0) ? (_aPhH - _aExpB) : 0;
if (_aFitPin && _aPhone.style.height !== _aExpB + 'px') {
_aPhone.style.height = _aExpB + 'px';
_aPanComp();
}
if (_aDev > 8 || _aDev < -8) {
if (_aFitPend === _aExpB) {
if (_aPhone.style.height !== _aExpB + 'px') _aPhone.style.height = _aExpB + 'px';
_aFitPin = true;
_aPanComp();
} else {
_aFitPend = _aExpB; // 首见只记账，下一拍（≥1s 后）同值才动手
}
} else {
_aFitPend = null;
if (_aFitPin) { _aPhone.style.height = ''; _aFitPin = false; _aPanComp(); }
}
} else {
_aFitPend = null;
if (_aFitPin) { _aPhone.style.height = ''; _aFitPin = false; }
}
} catch (eFit) {}
} catch (e) {}
}, 1000);
window.__mochiAndroidKb = function () {
return {
kbActive: !!_aKb,
prov: !!_aProv,
closing: !!_aClosing,
staleVv: !!_aVvStale, // #236：vv 残留读数闩在位（诊断现场用）
shrinkHadFoc: !!_aShrinkHadFoc, // #479：最近深缩的焦点语境（true=键盘形/#369 语义；false=窗口改尺寸已重锚）
vpPin: !!_aVpPin, // #369：布局视口残留钉高在位（诊断现场用）
docLocked: false,
fullInner: Math.round(_aIH),
fullVv: Math.round(_aH),
vvNow: Math.round(_aVV.height),
offsetTop: Math.round(_aVV.offsetTop || 0),
panSeen: Math.round(_aPanSeen), // #267：本会话实测到的浏览器最大平移量＝保底停靠的尺子
panSeenAgo: _aPanSeenAt ? Date.now() - _aPanSeenAt : -1, // 该读数距今多久（>1500ms 不再采信）
vkOn: !!_aVkOn, // #337：VirtualKeyboard 实测尺是否已拉起
vkH: (function () { try { var b = navigator.virtualKeyboard && navigator.virtualKeyboard.boundingRect; return b ? Math.round(b.height) : -1; } catch (eK) { return -1; } })(),
burstLeft: Math.max(0, _aBurstUntil - Date.now()),
focusTag: _aTextFocused ? String(_aTextFocused.tagName || '').toLowerCase() : '',
watching: !!_aWatch,
lastActAgo: Date.now() - _aLastAct,
typosAgo: Date.now() - _aUserTypos
};
};
function _aWinY() {
try { return window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0; } catch (e) { return 0; }
}
function _aPanComp() {
try {
var o = Math.round(_aVV.offsetTop || 0);
var _voidPan = (_aIH - (window.innerHeight || 0)) > 60;
if (o > 0 && !_voidPan) {
if (_aPhone.style.position !== 'relative') _aPhone.style.position = 'relative';
if (_aPhone.style.top !== o + 'px') _aPhone.style.top = o + 'px';
} else {
if (_aPhone.style.top) _aPhone.style.removeProperty('top');
}
_aSchedCe();
} catch (e) {}
}
function _aPinPan() {
try {
var offT = _aVV.offsetTop || 0;
var winY = _aWinY();
if (!_aKb && !_aProv) {
var _panPx = offT > winY ? offT : winY;
if (_panPx > 8) {
if (_panPx > _aPanSeen) _aPanSeen = _panPx;
_aPanSeenAt = Date.now();
}
}
if (offT > 0 && _aVV.scrollTo) { try { _aVV.scrollTo(0, 0); } catch (e4) {} }
if (winY > 0) {
try { window.scrollTo(0, 0); } catch (e2) {}
try { document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } catch (e3) {}
}
var offT2 = _aVV.offsetTop || 0;
var winY2 = _aWinY();
if (offT2 > 160 || winY2 > 160) {
if (winY2) {
try { window.scrollTo(0, 0); } catch (e2) {}
try { document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } catch (e3) {}
}
if (offT2 && _aVV.scrollTo) { try { _aVV.scrollTo(0, 0); } catch (e4) {} }
}
if (_aKb || _aProv) {
_aPanComp();
}
if (!_aKb && !_aProv && Date.now() > _aBurstUntil) return;
if (offT2 <= 8 && winY2 <= 8) return;
var need = offT2 > 160 || winY2 > 160;
if (!need) {
var tgt = (_aIsText(_aTextFocused) ? _aTextFocused : null) ||
(_aIsText(document.activeElement) ? document.activeElement : null);
if (tgt && tgt.getBoundingClientRect) {
var r = tgt.getBoundingClientRect(); // 布局坐标；可视区=[offT, offT+vv.height]
if (r.top >= offT2 - 8 && r.bottom <= offT2 + _aVV.height - 8) need = true;
} else {
need = true;
}
}
if (!need) return;
if (winY2) {
try { window.scrollTo(0, 0); } catch (e2) {}
try { document.documentElement.scrollTop = 0; document.body.scrollTop = 0; } catch (e3) {}
}
if (offT2 && _aVV.scrollTo) { try { _aVV.scrollTo(0, 0); } catch (e4) {} }
} catch (e) {}
}
function _aBump() { _aLastAct = Date.now(); _aVvStale = false; } // #236：真实交互解除 vv 残留闩
function _aIsText(el) {
return el && ((el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')
? (el.type !== 'checkbox' && el.type !== 'range' && el.type !== 'file' && el.type !== 'color' && !el.readOnly)
: el.isContentEditable === true);
}
var _aSafeB = null;
function syncSafeBottomA() {
try {
var d = document.documentElement;
var _kbOn = !!(_aProv || (_aVV && _aH > 0 && _aVV.height > 0 && _aVV.height < _aH - 60));
var _fcB = null;
try {
_fcB = window.mochiViewportForm({ standalone: false, envTop: (typeof _aCoverEnvCache !== 'undefined' && _aCoverEnvCache >= 0) ? _aCoverEnvCache : 0, innerH: window.innerHeight || 0, screenH: (window.screen && window.screen.height) || 0, innerW: window.innerWidth || 0, screenW: (window.screen && window.screen.width) || 0, iosMajor: 0, safMajor: 0, andr: true, safeTopForce: false, e2eLatch: !!window.__mochiE2eLatch });
} catch (eF2) {}
if (_fcB && _fcB.e2eBrowser && !window.__mochiE2eLatch) window.__mochiE2eLatch = true;
var _next = bottomSafeCss(_kbOn ? 'pin' : ((_fcB && _fcB.e2eBrowser && _fcB.safeBottom) ? _fcB.safeBottom : 'env'));
if (_next === _aSafeB) return;
_aSafeB = _next;
if (_next) d.style.setProperty('--mochi-safe-bottom', _next);
else d.style.removeProperty('--mochi-safe-bottom');
} catch (e) {}
}
window.__mochiSyncScreenVars = function () {
try { _aSyncCoverTop(); } catch (e) {}
try { syncSafeBottomA(); } catch (e) {}
};
var _aZoomFixCnt = 0, _aZoomFixAt = 0;
var _aZoomMetaA = 'width=device-width, initial-scale=1.0, minimum-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover, interactive-widget=resizes-visual';
var _aZoomMetaB = _aZoomMetaA.replace('initial-scale=1.0', 'initial-scale=1').replace('minimum-scale=1.0', 'minimum-scale=1').replace('maximum-scale=1.0', 'maximum-scale=1');
function syncAndroidKb() {
if (!_aVV || !_aPhone) return;
try { syncSafeBottomA(); } catch (eSB) {}
var h = _aVV.height;
if (_aVV.scale && _aVV.scale < 0.95 && (_aKb || _aProv || _aIsText(_aTextFocused) || _aIsText(document.activeElement))) {
var _zn = Date.now();
if (_aZoomFixCnt < 3 && _zn - _aZoomFixAt > 4000) {
_aZoomFixCnt++; _aZoomFixAt = _zn;
try {
document.querySelectorAll('meta[name="viewport"]').forEach(function (m) {
m.setAttribute('content', (_aZoomFixCnt % 2) ? _aZoomMetaB : _aZoomMetaA);
});
} catch (eZM) {}
window.__mochiKbZoomFix = { n: _aZoomFixCnt, at: _zn, scale: +_aVV.scale.toFixed(2) };
}
}
if (h >= _aH - 60) _aVvStale = false; // #236：vv 回基准=读数诚实，解除残留闩
if (h !== _aPrevH || h >= _aH - 60) _aKbMute = false;
if (h !== _aPrevH) _aVvChgAt = Date.now();
var _ihN = window.innerHeight || 0;
var _focNow = _aIsText(_aTextFocused) || _aIsText(document.activeElement);
if (!_focNow && !_aKb && !_aProv && _ihN > 0 && h > 0
&& Math.abs(_ihN - h) <= 12
&& (h < _aH - 60 || _ihN < _aIH - 60)) {
_aShrinkHadFoc = false;
_aH = h; _aIH = _ihN;
if (_ihN < _aFullIH) _aFullIH = _ihN;
if (_aVpPin) { _aVpPin = false; _aPhone.style.height = ''; _aPhone.style.alignSelf = ''; }
} else if (_focNow && (h < _aH - 60 || _ihN < _aIH - 60)) {
_aShrinkHadFoc = true;
}
if (_aKb && h > _aPrevH && _aPrevH > 0) {
_aClosing = true;
}
_aPrevH = h;
if (_aH > (window.innerHeight || 0) + 12) _aH = window.innerHeight || _aH; // #1531：基线每拍钳进布局视口（在 open 计算之前）——现场快照环实锤 _aH 卡在 816（地址栏隐）而 innerHeight 恒 690，#1516 的钳制带 !open 前提、会话开着的那几拍恰好被跳过 ⇒ 地址栏显隐被当成键盘弹出/收起，页面在 400px（保底）与 690px（全高）之间翻转＝弹跳闪屏＋空隙
if (!_aKb && !_aProv && _aPhone && !_aPhone.style.height && _aPhone.getBoundingClientRect().bottom > (window.innerHeight || 0) + 2) _aPhone.style.height = Math.round(window.innerHeight || 0) + 'px'; // #1537：CSS 高度超出视口（地址栏显隐后 dvh 脏值）才钉，正常贴合不碰
var open = (!_aVvStale && !_aKbMute && h < _aH - 60 && _focNow); // 可视高度明显变小 = 键盘弹出（#236：残留读数闩抑制纯 vv 信号；真键盘不受影响——inner 同缩走原判/交互与回基准解锁；#479：必然伴随文本聚焦）
if (!open && h > _aH) _aH = Math.min(h, window.innerHeight || h); // #1516：基线钳进布局视口——Edge 工具栏切换会报比 inner 还高的假 vv（实测 690 基线下闯入 816），不钳则正常高度被误判成键盘收缩、会话劫持钉全高
if (open && !_aKb) { _aClosing = false; _aKb = true; _aVvShrunkSeen = true; _aKbAt = Date.now(); _aKbStableH = 0; _aFullSince = 0; _aHonestSession = 0; _aLowSince = 0; _aVkSeen = 0; _aLowRuns = 0; _aFullReads = 0; _aDockFix = 0; _aLastDockSig = 0; _aHoldSuppressUntil = 0; _aPhone.style.alignSelf = 'flex-start'; kbDockPanels(); _aProvClear(); } _aKbSnapOpen = true; // #1463：本拍钉高落定后留证
if (_aKb) { if (h < _aH - 60) { if (!_aLowSince) _aLowSince = Date.now(); _aLowRuns++; _aFullReads = 0; } else { if (_aLowRuns >= 2 && _aLowSince && (Date.now() - _aLowSince) > 120) _aHonestSession = 1; _aLowRuns = 0; _aLowSince = 0; } } // #1524：诚实判位＝收缩持续存在（连续≥2拍且跨度>400ms，回全高那拍结算）；单拍瞬时收缩永不判诚实
if (!open && _aKb) {
if (h < _aH - 12) {
_aClosing = true;
if (_aPhone.style.height !== h + 'px') _aPhone.style.height = h + 'px';
if (!_focNow && Date.now() - _aVvChgAt > 1200) { _aKbCloseNow('blur-stale'); return; } // #1524：失焦＋视口读数冻结 1.2s＝键盘确已不在场，别再跟陈旧读数（B 型「失焦回位」；诚实内核上 vv 持续回升故不触发）
return;
}
if (!_aFullSince) _aFullSince = Date.now();
if (_focNow && _aHoldNow()) { if (!_aVkHonest) { _aFullReads++; if (_aFullReads >= 3 && !_aHonestSession) _aKbVkArm(); } /* #1510 连续3拍全高才武装 */ var _hHold = Math.round(_aKbStableH) + _aKbGap() || Math.round(_aVV.height || 0); if (_hHold > 0 && _aPhone.style.height !== _hHold + 'px') _aPhone.style.height = _hHold + 'px'; return; } // #1492：打字中才顶住＋顶住含轴值（无vk翻毛内核靠 800ms；vk 在场＝打字窗口 1.2s；停手＞1.2s 或失焦＝放行回底 // #1481：毛刺顶住（#1484：实测尺在场时 _aKbStableH 由实测持续更新，实测归零走 _aFullSince=1 即时复原） // #1481：全高毛刺未持续 800ms＝顶住会话稳态高度，不缩会话不写全高
_aKbCloseNow('gate'); // #1506：收口公共体（含取证；恢复动作全在里面＝单一写入者）
return;
} // #1524：原挂在 return 之后的恢复块（基线钳/残差清账/现场快照/面板摘停靠）是死代码，已搬进 _aKbCloseNow
if (_aKb) {
_aPinHeight(); // #1463：钉高＝vv.height＋键盘间隙轴＋对账残差账（三项全 0＝与原「钉 vv.height」逐字一致）；值不变不写的早退在 _aPinHeight 内
if (!_aClosing) _aPinPan();
if (_aKbSnapOpen) { _aKbSnapOpen = false; _aKbSnap("open"); } // #1463：弹起首拍留证（不依赖看门狗在跑）
}
}
var _aWatch = null;
function startAWatch() {
if (_aWatch) return;
_aWatch = setInterval(function () {
try {
if (_aTextFocused && !_aIsText(document.activeElement)) { _aStaleFoc++; if (_aStaleFoc >= 2) { _aTextFocused = null; _aStaleFoc = 0; } }
else _aStaleFoc = 0;
var foc = _aIsText(_aTextFocused) || _aIsText(document.activeElement);
if (foc) {
_aBurstUntil = Date.now() + 850;
try { // #1532：聚焦期无条件采样（本机键盘链路从不启动，现有快照环永远空）——
var _fr = window.__mochiFocRing = window.__mochiFocRing || [];
var _frRow = document.querySelector('#page-chat > .chat-input-row, #page-group-chat > .chat-input-row');
var _frR = _frRow ? _frRow.getBoundingClientRect() : null;
_fr.unshift({ t: Date.now(), ih: window.innerHeight || 0,
vvH: Math.round(_aVV.height || 0), off: Math.round(_aVV.offsetTop || 0),
ph: _aPhone ? (_aPhone.style.height || '') : '',
rowT: _frR ? Math.round(_frR.top) : -1, rowB: _frR ? Math.round(_frR.bottom) : -1,
kb: _aKb ? 1 : 0, prov: _aProv ? 1 : 0 });
if (_fr.length > 24) _fr.length = 24;
} catch (eFR) {}
syncAndroidKb();
nudgeInputVisible();
_aProvCheck();
_aProvDeepen();
_aDockRecon(); _aKbSnap(); // #1463：停靠对账＋现场快照（钉高没贴住可视底边的残差在这里记账）
_aPinPan();
var _hNow = _aVV.height;
if (_aKb && !_aClosing && _aLastVVH && _aLastVVH < _hNow) {
_aClosing = true;
}
if (_aProv && _aLastVVH && _aLastVVH < _aH - 60 && _hNow >= _aH - 60) {
_aProvClear();
}
_aLastVVH = _hNow;
if (_aProv && _aVvShrunkSeen && _aVV.height >= _aH - 60 && Date.now() - _aLastAct > 2200) {
_aProvClear();
}
} else if (_aKb) {
if (_aVV.height >= _aH - 12) {
if (!_aFullSince) _aFullSince = Date.now();
if (_focNow && _aHoldNow()) return; // #1492：打字中才顶住；停手＞1.2s 或失焦＝放行回底（收起空白数秒回归根除）
_aKbCloseNow('watch'); return;
_aKb = false;
_aKbStableH = 0; _aFullSince = 0;
_aClosing = false;
_aPhone.style.height = '';
_aPhone.style.alignSelf = '';
_aPanComp();
kbUndockPanels();
} else if (Date.now() - _aVvChgAt > 1200) {
_aKbCloseNow('watch-stale'); return;
}
} else {
_aProvCheck();
stopAWatch();
}
} catch (e) {}
}, 250);
}
function stopAWatch() {
if (_aWatch) { clearInterval(_aWatch); _aWatch = null; }
}
function _aProvDock() {
var base = Math.min(_aH, _aIH);
var _realH = 0;
try { // #1538：本会话若观测到过真实收缩读数（内核诚实报了键盘高度），按实测停靠，绝不猜
if (_aKbStableH > 0 && _aKbStableH < base - 60) _realH = Math.round(_aKbStableH);
else if (_aVkHonest && _aVkH >= 80) _realH = Math.round(base - _aVkH);
} catch (eRH) {}
var ph = _realH > 0 ? Math.max(240, Math.min(_realH, base - 40)) : Math.max(240, Math.round(base * 0.58));
if (_aPanSeen >= 80 && Date.now() - _aPanSeenAt < 1500) {
var _meas = Math.round(base - _aPanSeen);
if (_meas >= 240 && _meas <= base - 40) ph = _meas;
}
_aProv = true;
try { syncSafeBottomA(); } catch (eSBP) {} // FIX 2026-09-15 #530：推定停靠同样按键盘在场归零
_aPhone.style.alignSelf = 'flex-start';
ph = Math.max(240, Math.min(ph + _aKbGap(), base - 40)); // #1472：保底停靠同样叠加键盘间隙轴（默认 0＝逐位不变）
if (_aPhone.style.height !== ph + 'px') _aPhone.style.height = ph + 'px';
kbDockPanels();
try { window.scrollTo(0, 0); } catch (e) {}
_aPinPan(); // v3.15.x：推顶后残留的 vv 平移同样归零（K80 同症状）
_aProvVkRuler(base); // #337：Chromium 悬浮键盘改用 VirtualKeyboard 实测几何精停
_aKbSnap("prov"); // #1463：盲猜停靠也留现场（后续实测尺/对账读数进诊断）
}
var _aDockFix = 0;
function _aHoldNow() { return _aVkHonest ? (_aVkH >= 80 || !_aVkSeen) : !_aHonestSession; } // #1524：实测尺三态——≥80 在场顶住／<80 且本会话实测过＝键盘真收口放行／还没实测到过＝它还没报，等它报（武装当场读到 0 不是收口信号）；非实测尺内核＝诚实判位说了算
function _aKbGap() { var a = window.__mochiScreenAdj; return a ? Math.max(-240, Math.min(240, Math.round(+a.kbgap || 0))) : 0; } // #1527：与面板量程统一到 ±240（原 ±80，对「键盘完全不报信号、只能按固定比例猜高度」的机型够不着）
function _aKbFeedH() {
var cur = Math.round(_aVV.height || 0);
if (!_aKb || _aClosing) return cur;
if (_aVkHonest && _aVkH >= 80) { var _mv = Math.round(Math.max(240, Math.min(_aH, window.innerHeight || _aH) - _aVkH)); _aKbStableH = _mv; _aFullSince = 0; return _mv; } // #1484：overlay 会话用 VirtualKeyboard 实测高度
if (cur < _aH - 60) { _aKbStableH = cur; _aFullSince = 0; _aFullReads = 0; return cur; }
if (!_aFullSince) _aFullSince = Date.now();
return Math.round(_aKbStableH) || cur;
}
function _aKbVkArm() {
try {
var vk = navigator.virtualKeyboard;
if (!vk || _aVkHonest) return;
if (_aVkListener) { try { vk.removeEventListener('geometrychange', _aVkListener); } catch (eRL) {} _aVkListener = null; } // #1524：重武装前先摘旧监听（否则旧监听在本会话继续按陈旧实测钉高）
_aVkHonest = true;
try { vk.overlaysContent = true; } catch (eOC) {}
var _applyVk = function () {
try {
if (!_aKb) return;
_aVkH = Math.round((vk.boundingRect && vk.boundingRect.height) || 0);
if (_aVkH >= 80) { _aVkSeen = 1; _aKbStableH = Math.round(Math.max(240, Math.min(_aH, window.innerHeight || _aH) - _aVkH)); _aFullSince = 0; _aPinHeight(); }
else if (_aVkH < 80 && _aVkSeen && !_aFullSince) _aFullSince = 1;
} catch (eG) {}
};
vk.addEventListener('geometrychange', _applyVk);
_aVkListener = _applyVk; // #1524：记住句柄，收口时真正摘掉
try { _applyVk(); } catch (eA) {} // #1524：武装当场读一次实测高度（geometrychange 只在高度变化时发，武装后不再变则永远读不到）
} catch (eV) {}
}
function _aPinHeight() {
try {
if (!_aKb || _aClosing || !_aVV || !_aPhone) return;
if (Date.now() < _aHoldSuppressUntil) return; // #1524：抑制窗内不推顶
var _hv = _aKbFeedH(); // #1481：会话内不信瞬时全高读数
var want = Math.round(_hv + _aKbGap()); // #1535：残差账退出高度（采样环实锤：钉高 251 = 可视 411 + 脏账 -160，输入栏悬在键盘上沿 160px 之上＝主诉空隙；9/28 无此账时是直写、正常）
var _cur = parseInt(_aPhone.style.height, 10) || 0;
if (want > 0 && Math.abs(want - _cur) > 2) _aPhone.style.height = want + 'px'; // #1524：出口取整＋2px 死区
} catch (ePH) {}
}
function _aDockRecon() {
try {
if (!_aKb || _aClosing || !_aVV || !_aPhone) return '';
if (Date.now() < _aHoldSuppressUntil) return ''; // #1524：抑制窗内不记账不推顶
var o = Math.round(_aVV.offsetTop || 0);
var _hv = _aKbFeedH();
var visB = o + _hv;
var pb = Math.round(_aPhone.getBoundingClientRect().bottom);
var want = _hv + _aKbGap() + Math.round(_aDockFix);
var cur = parseInt(_aPhone.style.height, 10) || 0;
if (Math.abs(cur - want) > 2) { _aPinHeight(); return 'repin'; } // 钉高未落到当前目标（轴刚改/上一拍刚记账）：先落笔，下一拍再量真残差
var _sig = _hv + '|' + _aKbGap();
if (_sig === _aLastDockSig) return ''; // #1524：读数与轴值都没变＝不写＝会话内高度恒定
if (Date.now() - _aVvChgAt < 400) return ''; // #1533：视口 400ms 内变过＝弹出/收起动画进行中，此刻的「视口底边−页面底边」差的是一帧动画距离而非真实残差，记了就是假账（采样环实锤：钉高 328 vs 可视 411）
if (!(_aKbStableH > 0 && _aKbStableH < _aH - 60)) { _aDockFix = 0; return ''; }
_aLastDockSig = _sig;
var err = (visB + _aKbGap()) - pb;
if (err > 12 && err <= Math.round((window.innerHeight || 844) * 0.6)) {
_aDockFix += err; _aPinHeight(); return 'grow+' + err;
} else if (err < -12) {
_aDockFix = Math.max(_aDockFix + err, -Math.round((window.innerHeight || 844) * 0.5));
_aPinHeight(); return 'shrink' + err;
}
} catch (eR) {}
return '';
}
try { window.__mochiKbReconNow = function () { try { if (_aProv && !_aKb && !_aClosing) { _aProvDock(); return; } _aDockRecon(); } catch (eRN) {} }; } catch (eRNE) {} // #1472：保底态拖轴当场重停靠（会话中边拖边看）
var _aSnapPre = '';
function _aKbCloseNow(path) {
try {
window.__mochiKbClose = { path: path, sinceKey: Date.now() - _aUserTypos, at: Date.now() }; _aLastKbCloseAt = Date.now(); // #1512b：近期收口戳（纯 overlay 救援的防误触发守卫）
_aKb = false; _aClosing = false;
_aKbStableH = 0; _aFullSince = 0; _aLastDockSig = 0; _aHonestSession = 0; _aLowSince = 0; _aVkSeen = 0; _aLowRuns = 0; _aFullReads = 0;
_aHoldSuppressUntil = Date.now() + 1200; // #1540：封锁窗归零——它防的「收口与保底互踢」燃料是残差账，#1535 已把账从高度拿掉；墙留着只会让「关了马上再开」时输入栏被键盘盖住 1.2s // #1524：收口后 1.2s 内禁止重新推顶（收口与保底救援同拍互踢）
try { if (_aVkHonest || _aVkListener) { if (_aVkListener && navigator.virtualKeyboard) navigator.virtualKeyboard.removeEventListener('geometrychange', _aVkListener); _aVkListener = null; _aVkHonest = false; _aVkH = -1; _aVkSeen = 0; var _vkC = navigator.virtualKeyboard; if (_vkC) _vkC.overlaysContent = false; } } catch (eVC) {} // #1524：解除武装必须摘监听器（旧监听留在下一会话里会拿陈旧实测把输入栏钉在半高）
_aPhone.style.height = ''; // #1539：清空必须先做（#1537 曾把它整行替换掉＝Chrome 收键盘后 489px 内联高停留 1s＝不能秒收＋输入栏消失）
_aPhone.style.alignSelf = '';
try { var _pbC = _aPhone.getBoundingClientRect().bottom; if (_pbC > (window.innerHeight || 0) + 2) _aPhone.style.height = Math.round(window.innerHeight || 0) + 'px'; } catch (ePC2) {} // #1539：先清后量 // #1537：清空后若 CSS 高度超出视口（本机 dvh 脏值：渲染 942 vs 视口 816，输入栏沉到视口外＝「消失几秒」）才钉 innerHeight；正常内核清空后贴合＝保持清空契约
if (_aH < window.innerHeight - 12) _aH = window.innerHeight; else if (_aH > window.innerHeight + 12) _aH = window.innerHeight; // #1517：高值基线必须回落（#1524：从死代码搬进收口唯一入口）
_aDockFix = 0; _aKbSnapOpen = false; _aKbSnap("close"); // #1463：收起清对账残差账＋现场留档（#1524：残差账跨会话不清会把上一轮的钉高带进下一轮）
_aPanComp();
kbUndockPanels();
} catch (eCN) {}
}
try {
document.addEventListener('touchstart', function (e) {
try {
if (!_aKb) return;
if (!_aVkHonest && _aVV && _aVV.height < _aH - 60) return; // #1524：点一下回位不该依赖「尺子已武装」——B 型会话（无尺可用）同样要点得动；但诚实内核读数仍在收缩位＝键盘确实在场，此时不收口（否则输入栏被丢到键盘下）
var t = e.target;
if (!t || !t.closest) return;
if (t.closest('.chat-input-row') || t.closest('#screen-adj-panel') || t.closest('.modal-mask') || t.closest('.kb-dock')) return;
if (t.closest('#chat-body') || t.closest('#gc-body')) _aKbCloseNow('tap-out');
} catch (eTO) {}
}, { passive: true, capture: true });
} catch (eTO2) {}
var _aKbSnapOpen = false;
function _aKbSnap(ev) {
try {
if (!_aVV || !_aPhone) return null;
var pre = [(_aKb ? 1 : 0), (_aProv ? 1 : 0), Math.round(_aVV.height || 0), Math.round(_aVV.offsetTop || 0), _aPhone.style.height || ""].join("|");
if (pre === _aSnapPre && !ev) return window.__mochiKbSnap || null;
_aSnapPre = pre;
var pr = _aPhone.getBoundingClientRect();
var o = Math.round(_aVV.offsetTop || 0);
var s = { ts: Date.now(), ev: ev || "", kb: _aKb ? 1 : 0, prov: _aProv ? 1 : 0, tsk: Date.now() - _aUserTypos,
inner: window.innerHeight || 0, vvH: Math.round(_aVV.height || 0), offTop: o,
scale: +(+( _aVV.scale || 1)).toFixed(2), ph: _aPhone.style.height || "",
phB: Math.round(pr.bottom), visB: o + Math.round(_aVV.height || 0),
gap: Math.round((o + (_aVV.height || 0)) - pr.bottom) };
window.__mochiKbSnap = s;
var q = window.__mochiKbSnaps = window.__mochiKbSnaps || [];
q.unshift(s); if (q.length > 24) q.length = 24; // #1537：4 条存不下开键盘那一刻的样本（56 秒即被挤出）
return s;
} catch (eS) { return null; }
}
var _aVkOn = false;
function _aProvVkRuler(base) {
try {
var vk = navigator.virtualKeyboard;
if (!vk) return;
if (!_aVkOn) {
_aVkOn = true;
vk.overlaysContent = true;
vk.addEventListener('geometrychange', function () {
try {
if (!_aProv || _aKb || !_aPhone) return;
var kbH = Math.round((vk.boundingRect && vk.boundingRect.height) || 0);
if (kbH < 80) return;
var b2 = Math.min(_aH, _aIH);
var ph2 = Math.max(240, Math.min(b2 - Math.max(kbH, 40) + _aKbGap(), b2 - 40)); // #1472：实测尺停靠同样叠加键盘间隙轴（默认 0＝逐位不变）
if (_aPhone.style.height !== ph2 + 'px') _aPhone.style.height = ph2 + 'px';
} catch (eG) {}
});
}
} catch (eVk) {}
}
function _aCoverBottom(el) {
try {
var b = el.getBoundingClientRect().bottom;
var row = el.closest ? el.closest('.chat-input-row') : null;
if (row) b = Math.max(b, row.getBoundingClientRect().bottom);
return b;
} catch (eCB) { return el.getBoundingClientRect().bottom; }
}
function _aProvDeepen() {
try {
if (!_aProv || _aKb) return;
var tgt = (_aIsText(_aTextFocused) ? _aTextFocused : null) ||
(_aIsText(document.activeElement) ? document.activeElement : null);
if (!tgt || !tgt.getBoundingClientRect) return;
var visBottom = (_aVV.offsetTop || 0) + _aVV.height;
var r = tgt.getBoundingClientRect();
if (!(r.height > 0 && _aCoverBottom(tgt) > visBottom + 12)) return; // 已露出
var base = Math.min(_aH, _aIH);
var cur = parseInt(_aPhone.style.height, 10) || Math.round(base * 0.58);
var ph = Math.max(Math.round(base * 0.34), cur - Math.round(base * 0.08));
if (ph < cur && _aPhone.style.height !== ph + 'px') _aPhone.style.height = ph + 'px';
} catch (eD) {}
}
function _aProvUserConfirm() {
try {
if (!_aProv || _aKb) return;
var tgt = (_aIsText(_aTextFocused) ? _aTextFocused : null) ||
(_aIsText(document.activeElement) ? document.activeElement : null);
if (!tgt || Date.now() - _aUserTypos > 1200) return;
_aProvClear();
startAWatch();
} catch (e) {}
}
try {
document.addEventListener('input', function () { _aProvUserConfirm(); }, true);
document.addEventListener('compositionstart', function () { _aUserTypos = Date.now(); _aProvUserConfirm(); }, true);
} catch (eProvUser) {}
function _aProvClear() {
if (!_aProv) return;
_aProv = false;
try { syncSafeBottomA(); } catch (eSBC) {} // FIX 2026-09-15 #530：退出推定停靠时重算（_aKb 仍真则不摘）
try { if (_aVkOn && navigator.virtualKeyboard) { navigator.virtualKeyboard.overlaysContent = false; _aVkOn = false; } } catch (eVkOff) {}
if (_aKb) return; // 正常机制已接管 .phone 高度，交回原逻辑管理
_aPhone.style.height = '';
_aPhone.style.alignSelf = '';
_aPanComp();
kbUndockPanels();
}
function _aProvCheck() {
try {
if (!_aVV || !_aPhone) return;
var tgt = (_aIsText(_aTextFocused) ? _aTextFocused : null) ||
(_aIsText(document.activeElement) ? document.activeElement : null);
var ih = window.innerHeight;
if (!tgt) {
if (!_aKb && !_aProv && (ih >= _aIH - 12 || _aIH - ih < Math.round(Math.min(_aIH || ih, _aH || ih) * 0.22))) _aIH = ih;
if (_aProv && _aVV.height >= _aH - 60) _aProvClear();
return;
}
var _kbCovered = false;
try {
var _rC = tgt.getBoundingClientRect ? tgt.getBoundingClientRect() : null;
var _visBottomC = (_aVV.offsetTop || 0) + _aVV.height;
_kbCovered = !!(_rC && _rC.height > 0 && _aCoverBottom(tgt) > _visBottomC + 12);
} catch (eCov) {}
if (!_aKb && !_aProv && !_aKbMute &&
Date.now() - _aFocusAt > 900 &&
Date.now() - kbLastTouchAt < 1500 &&
kbTouchArmed(tgt) &&
Date.now() > kbHardKeyUntil &&
Math.abs(_aVV.height - _aH) <= 2 &&
Math.abs(ih - _aIH) <= 2 && (_kbCovered || (navigator.virtualKeyboard && Date.now() - _aFocusAt > 700 && Date.now() - _aLastKbCloseAt > 800))) { // #1512：被盖实测 OR 触摸聚焦后 700ms 零视口响应且内核有 vk＝纯 overlay 键盘（vv 全程撒谎，被盖闸永假；桌面鼠标聚焦无 touch 不误伤）
_aProvDock();
} else if (!_aKb && !_aProv && !_aKbMute &&
Date.now() - _aFocusAt > 900 &&
kbTouchArmed(tgt) &&
Date.now() > kbHardKeyUntil) {
if (_kbCovered) _aProvDock();
}
} catch (e) {}
}
try {
document.addEventListener('touchstart', _aBump, { passive: true, capture: true });
} catch (e) {}
var _aProofT = null;
try {
document.addEventListener('touchstart', function (e) {
try {
if (!_aKb || _aProv || _aClosing) return;       // 只管 vv 收缩的键盘会话
if (Date.now() - _aKbAt < 1200) return;         // 会话刚开始（弹起/首帧定位）不判
if (Date.now() - _aVvChgAt < 400) return;       // 读数刚变＝动画中途，不判
var t = e.touches && e.touches[0];
if (!t || _aIsText(e.target)) return;           // 触摸落在输入框上＝用户去点输入框，不判
if (!(t.clientY > Math.round((_aVV.offsetTop || 0) + _aVV.height) + 24)) return;
clearTimeout(_aProofT);
_aProofT = setTimeout(function () {
try {
if (!_aKb || _aProv || _aClosing) return;
if (Date.now() - _aVvChgAt < 400) return;
_aKbMute = true; _aVvStale = true;
_aKb = false; _aClosing = false;
_aPhone.style.height = '';
_aPhone.style.alignSelf = '';
_aPanComp();
kbUndockPanels();
} catch (e2) {}
}, 60);
} catch (e1) {}
}, { passive: true, capture: true });
} catch (ePT) {}
try {
document.addEventListener('keydown', _aBump, true);
} catch (e) {}
_aVV.addEventListener('resize', syncAndroidKb);
try { window.addEventListener('resize', function () { try { syncAndroidKb(); } catch (eWR) {} }); } catch (eWR2) {}
_aVV.addEventListener('resize', _aSchedCe);
window.addEventListener('resize', _aSchedCe);
document.addEventListener('focusin', function (e) {
try {
_aClosing = false; _aVvStale = false; // v3.28.x：聚焦=弹键盘（或保持），退出收起态；#236 解除 vv 残留闩
if (_aIsText(e.target)) { _aTextFocused = e.target; _aFocusAt = Date.now(); _aBump(); try { _aUserTypos = Date.now(); } catch (eUT) {} _aPanSeen = 0; } // #1504：聚焦＝打字窗口起点 // #267：新键盘会话重新量平移
if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) {
try { syncAndroidKb(); } catch (e3) {}
setTimeout(syncAndroidKb, 120);
setTimeout(syncAndroidKb, 350);
_aBurstUntil = Date.now() + 850;
var _burstCnt = 0;
function _burstTick() {
try { syncAndroidKb(); _aPinPan(); nudgeInputVisible(); } catch (ee) {}
if (++_burstCnt < 10) setTimeout(_burstTick, 80);
}
setTimeout(_burstTick, 40);
setTimeout(_aProvCheck, 950);
setTimeout(_aProvCheck, 1700);
try { startAWatch(); } catch (e4) {}
}
} catch (e2) {}
});
document.addEventListener('focusout', function (e) {
var _lostText = false;
try {
_lostText = _aIsText(e.target);
if (e.target === _aTextFocused) _aTextFocused = null;
} catch (e2) {}
if (_aKb) _aClosing = true; // v3.28.x：键盘开着时失焦=正在收起，标记以跳过逐帧 _aPinPan
setTimeout(syncAndroidKb, 120);
setTimeout(syncAndroidKb, 350);
setTimeout(_aProvCheck, 250);
setTimeout(_aProvCheck, 900);
setTimeout(function () {
if (!_aKb) return;
if (_aVV.height >= _aH - 60) {
_aKbCloseNow('blur'); return;
}
if (!_lostText) return;
if (_aIsText(document.activeElement)) return;
if (!_aVV.height || Date.now() - _aVvChgAt < 350) return;
_aVvStale = true;
_aKb = false;
_aClosing = false;
_aPhone.style.height = '';
_aPhone.style.alignSelf = '';
_aPanComp();
kbUndockPanels();
}, 400);
});
document.addEventListener('visibilitychange', function () {
if (document.visibilityState !== 'visible') {
try {
_aProvClear();
if (_aKb) {
_aKb = false;
_aClosing = false;
_aPhone.style.height = '';
_aPhone.style.alignSelf = '';
_aPanComp();
kbUndockPanels();
}
_aLastVVH = 0;
} catch (e2) {}
}
});
var _aDismissAt = 0, _aDismissTimer = 0, _aDismissTries = 0;
function _aDismissCheck() {
try {
_aDismissTimer = 0;
if (!_aDismissAt) return;                                            // 无在途请求
var _dAge = Date.now() - _aDismissAt;
if (_dAge < 750) return;                                             // 更晚的请求会另起计时
if (_dAge > 3000) { _aDismissAt = 0; _aDismissTries = 0; return; }    // 有界窗口到点＝交回正常链路
var _dRetry = function () {
_aDismissTries++;
if (_aDismissTries <= 6 && !_aDismissTimer) _aDismissTimer = setTimeout(_aDismissCheck, 400);
};
if (!_aPhone.style.height) { _aDismissAt = 0; _aDismissTries = 0; return; } // 主链路已复原＝收工
if (_aIsText(document.activeElement)) return _dRetry();              // 有活焦点＝键盘可能真在场
if (Date.now() - _aFocusAt < 750) return _dRetry();                  // 请求后又有文本聚焦
if (_aVV && _aVV.height > 0 && _aVV.height < _aH - 60 && Date.now() - _aVvChgAt < 500) return _dRetry(); // 读数仍在变＝动画中
var _dStillSaysKb = !!(_aVV && _aVV.height > 0 && _aVV.height < _aH - 60);
_aKb = false; _aClosing = false; _aProvClear();
if (_dStillSaysKb) _aVvStale = true;
_aPhone.style.height = '';
_aPhone.style.alignSelf = '';
_aPanComp();
kbUndockPanels();
window.__mochiKbDismissHealAt = Date.now(); // 诊断留痕（device.js 读）
_aDismissAt = 0; _aDismissTries = 0;
} catch (eD) {}
}
window.mochiKbDismiss = function () {
try {
_aDismissAt = Date.now();
_aDismissTries = 0;
if (_aDismissTimer) clearTimeout(_aDismissTimer);
_aDismissTimer = setTimeout(_aDismissCheck, 800);
} catch (e) {}
};
}
var _aCoverEnvCache = -1;
function _aSyncCoverTop() {
try {
var _d = document.documentElement;
var _ih = window.innerHeight || 0;
var _sh = (window.screen && window.screen.height) || 0;
if (!_ih || !_sh) return;
if (_aCoverEnvCache < 0) {
try {
var _p = document.createElement('div');
_p.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);';
document.body.appendChild(_p);
_aCoverEnvCache = parseFloat(getComputedStyle(_p).paddingTop) || 0;
document.body.removeChild(_p);
} catch (e4) { _aCoverEnvCache = 0; }
}
var _fc = window.mochiViewportForm({ standalone: false, envTop: _aCoverEnvCache, innerH: _ih, screenH: _sh, innerW: window.innerWidth || 0, screenW: (window.screen && window.screen.width) || 0, iosMajor: 0, safMajor: 0, andr: true, safeTopForce: false, e2eLatch: !!window.__mochiE2eLatch });
if (_fc.e2eBrowser && !window.__mochiE2eLatch) window.__mochiE2eLatch = true;
var _st = _fc.safeTop || 0;
var _px = _st ? screenVarPx('--mochi-safe-top', _st) : safeTopCss('env'); // #1463：常规安卓 env=0 时 0 偏移仍摘除（逐字一致），偏移≠0 落 calc(env+偏移)＝顶部轴在安卓活了
if (_d.style.getPropertyValue('--mochi-safe-top') !== _px) {
if (_px) _d.style.setProperty('--mochi-safe-top', _px);
else _d.style.removeProperty('--mochi-safe-top');
}
if (!!_st !== _d.classList.contains('mochi-cover-top')) _d.classList.toggle('mochi-cover-top', !!_st);
} catch (e) {}
}
try { _aSyncCoverTop(); } catch (e) {}
try {
window.addEventListener('resize', _aSyncCoverTop);
window.addEventListener('orientationchange', function () { _aCoverEnvCache = -1; window.__mochiE2eLatch = false; _aSyncCoverTop(); });
} catch (e) {}
} catch (e) {}
}
const FLOAT_SELECTORS = ['#tc-mask', '#cc-export-mask', '#cc-scope-mask', '#call-mask', '#feed-notice-panel', '#feed-comment-panel', '#poke-card', '#gc-poke-card', '#emoji-panel', '#chat-ask-panel', '#qa-mask', '#chat-more-panel', '#gc-more-panel', '#chat-search', '#chat-decision-panel', '#chat-gdecision-panel', '#chat-divine-panel', '#chat-rps-panel', '#chat-call-panel', '#chat-pong-panel', '#chat-snake-panel', '#chat-brick-panel', '#chat-c4-panel', '#chat-ms-panel', '#chat-fish-panel', '#chat-memory-panel', '#chat-gift-panel', '#chat-gomoku-panel', '#chat-linkup-panel', '#chat-match3-panel', '#chat-auction-panel', '#chat-arcade-panel', '#avlib-card', '#ck-panel', '#loc-panel', '.mg-mask', '#modal-mask', '#dl-picker-mask', '#msg-actions', '#gc-msg-actions', '#desk-image-viewer', '.desk-lib', '#gc-members-panel', '#gc-at-panel', '#gc-settings-panel', '#img-view-mask', '#chat-rp-panel', '#batch-panel', '#eat-switch-overlay', '#voice-panel', '#applock-mask', '#cs-bg-panel', '#phone-bg-gallery-panel', '#feed-sticker-card',
'#pc-sheet-mask',
'#io-order-drawer',
'#screen-adj-panel',
'#chat-beauty-drawer',
'#beauty-drawer', '#icon-fit-panel'];
let kbPanelDocked = false;
function kbDockPanels() {
if (kbPanelDocked) return;
kbPanelDocked = true;
try {
var _rowH = 96;
try {
var _row = document.querySelector('#page-chat > .chat-input-row, #page-group-chat > .chat-input-row');
var _phb = document.querySelector('.phone');
if (_row && _phb) { var _rr = _row.getBoundingClientRect(), _prb = _phb.getBoundingClientRect(); var _mm = Math.round(_prb.bottom - _rr.top); if (_mm > 20 && _mm < 400) _rowH = _mm; }
} catch (eRowH) {}
document.querySelectorAll(FLOAT_PANEL_SELECTORS.join(',')).forEach(function (el) {
if (el.hidden || el.getClientRects().length === 0) return;
if (el.style.position !== 'absolute') el.dataset.kbPrevPos = el.style.position || '';
el.style.position = 'absolute';
el.style.left = '18px'; el.style.right = '18px';
el.style.top = 'auto';
el.style.bottom = 'calc(' + _rowH + 'px + var(--mochi-safe-bottom,env(safe-area-inset-bottom,0px)))';
el.style.maxHeight = 'calc(100% - ' + (_rowH + 8) + 'px)';
});
_aSchedCe(); // v3.16.x：面板被 absolute 停靠后，内部 ce-box 合成层需刷新跟随
} catch (e) {}
}
function kbUndockPanels() {
if (!kbPanelDocked) return;
kbPanelDocked = false;
try {
document.querySelectorAll(FLOAT_PANEL_SELECTORS.join(',')).forEach(function (el) {
if (el.dataset.kbPrevPos !== undefined) {
if (el.dataset.kbPrevPos) el.style.position = el.dataset.kbPrevPos;
else el.style.removeProperty('position');
delete el.dataset.kbPrevPos;
}
el.style.removeProperty('bottom');
el.style.removeProperty('left');
el.style.removeProperty('right');
el.style.removeProperty('top');
el.style.removeProperty('max-height');
});
} catch (e) {}
}
try {
document.addEventListener('transitionstart', function () { if (kbPanelDocked) kbDockPanels(); }, true);
} catch (e) {}
let locked = false;
const MANUAL_LOCK_IDS = ['period-day-pop', 'period-care-pop', 'period-report-pop', 'period-settings-pop', 'period-notify-pop', 'period-record-pop'];
function floatIsOpen(el) {
try {
if (!el || el.hidden) return false;
return el.getClientRects().length > 0;
} catch (e) { return false; }
}
function applyLock() {
let anyOpen = false;
try {
anyOpen = FLOAT_SELECTORS.some(function (sel) { return floatIsOpen(document.querySelector(sel)); }) ||
MANUAL_LOCK_IDS.some(function (id) { return !!document.getElementById(id); });
} catch (e) { anyOpen = false; }
if (anyOpen && !locked) {
document.body.classList.add('scroll-lock');
locked = true;
} else if (!anyOpen && locked) {
document.body.classList.remove('scroll-lock');
locked = false;
}
}
try {
const mo = new MutationObserver(applyLock);
FLOAT_SELECTORS.forEach(function (sel) {
try {
const el = document.querySelector(sel);
if (el) mo.observe(el, { attributes: true, attributeFilter: ['hidden'] });
} catch (e) {}
});
const bodyMo = new MutationObserver(function (muts) {
let changed = false;
muts.forEach(function (m) {
if (!m.addedNodes) return;
m.addedNodes.forEach(function (n) {
if (!n || n.nodeType !== 1 || !n.classList) return;
const isMg = n.classList.contains('mg-mask');
const inList = !isMg && n.id && FLOAT_SELECTORS.indexOf('#' + n.id) >= 0;
if (isMg || inList) {
try { mo.observe(n, { attributes: true, attributeFilter: ['hidden'] }); } catch (e) {}
changed = true;
}
});
});
if (changed) applyLock();
});
bodyMo.observe(document.body, { childList: true });
} catch (e) {}
applyLock();
document.addEventListener('touchstart', function () {
if (!locked) return;
try { applyLock(); } catch (e) {}
}, { passive: true });
setInterval(function () {
if (document.visibilityState !== 'visible') return;
try { applyLock(); } catch (e) {}
}, 1000);
window.scrollLockInfo = function () {
try {
const open = [];
FLOAT_SELECTORS.forEach(function (sel) {
const el = document.querySelector(sel);
if (floatIsOpen(el)) open.push(sel);
});
MANUAL_LOCK_IDS.forEach(function (id) { if (document.getElementById(id)) open.push('#' + id); });
return { lock: document.body.classList.contains('scroll-lock'), open: open };
} catch (e) { return null; }
};
var _escState = { streak: 0, key: '', firstAt: 0, lastAt: 0 };
var _escLastClickAt = 0;
var _escTap = null;
var _escHealing = false;
function _escKbOpen() {
try {
if (isIOS) { var f = window.__mochiIosKb && window.__mochiIosKb(); return !!(f && f.kbActive); }
var a = window.__mochiAndroidKb && window.__mochiAndroidKb();
return !!(a && (a.kbActive || a.prov));
} catch (e) { return false; }
}
function _escAnyFloatOpen() {
try {
for (var i = 0; i < FLOAT_SELECTORS.length; i++) {
if (floatIsOpen(document.querySelector(FLOAT_SELECTORS[i]))) return true;
}
for (var j = 0; j < MANUAL_LOCK_IDS.length; j++) {
if (document.getElementById(MANUAL_LOCK_IDS[j])) return true;
}
} catch (e) {}
return false;
}
function _escTouchDesc(el) {
try {
var seg = el && el.tagName ? String(el.tagName).toLowerCase() : '?';
if (el && el.id) seg += '#' + el.id;
else if (el && typeof el.className === 'string' && el.className) seg += '.' + el.className.split(/\s+/)[0];
return seg.slice(0, 40);
} catch (e) { return '?'; }
}
function _escHeal() {
var tag = [];
try {
if (locked || document.body.classList.contains('scroll-lock')) {
locked = false;
document.body.classList.remove('scroll-lock');
tag.push('scroll-lock');
}
if (!isIOS) {
var ph = document.querySelector('.phone');
if (ph) {
if (ph.style.height) { ph.style.height = ''; tag.push('phone.height'); }
if (ph.style.alignSelf) { ph.style.alignSelf = ''; tag.push('phone.alignSelf'); }
if (ph.style.top) { ph.style.removeProperty('top'); tag.push('phone.top'); }
}
}
var ae = document.activeElement;
if (ae && ae !== document.body && ae.blur) { try { ae.blur(); tag.push('blur'); } catch (e) {} }
} catch (e) {}
try { applyLock(); } catch (e) {}
return tag;
}
function _escRecord(streak, tag) {
try {
var arr = [];
try { arr = JSON.parse(localStorage.getItem('xy-home-v2:__diag-stuck') || '[]') || []; } catch (e) { arr = []; }
if (!Array.isArray(arr)) arr = [];
arr.push({ t: Date.now(), n: streak, tag: tag.length ? tag.join('+') : '(无残留可清=指向合成层/输入管线)' });
if (arr.length > 3) arr = arr.slice(-3);
localStorage.setItem('xy-home-v2:__diag-stuck', JSON.stringify(arr));
} catch (e) {}
}
function _escToast(msg) {
try {
var t = document.getElementById('cc-toast');
if (!t) {
t = document.createElement('div');
t.id = 'cc-toast';
document.body.appendChild(t);
}
t.textContent = msg;
t.className = 'cc-toast';
void t.offsetWidth;
t.className = 'cc-toast show';
clearTimeout(t._escT);
t._escT = setTimeout(function () { t.className = 'cc-toast'; }, 3200);
} catch (e) {}
}
function _escJudge(streak, deadline, tapEndAt) {
if (streak < 3) return;
setTimeout(function () {
try {
if (_escLastClickAt >= tapEndAt) { _escState.streak = 0; return; } // 点击活着=误报退出
if (_escState.streak < 3 || _escHealing) return;
_escHealing = true;
var tag = _escHeal();
_escState.streak = 0;
_escRecord(3, tag);
setTimeout(function () {
_escToast('检测到页面触控异常，已尝试恢复（' + (tag.length ? tag.join('+') : '无残留') + '）；若仍点不动请重启后在设置-诊断反馈');
_escHealing = false;
}, 60);
} catch (e) {}
}, Math.max(10, deadline - Date.now()));
}
document.addEventListener('touchstart', function (e) {
try {
var t = e.touches && e.touches[0];
if (!t) return;
_escTap = { x: t.clientX, y: t.clientY, t0: Date.now(), el: e.target };
} catch (e) {}
}, { passive: true, capture: true });
document.addEventListener('touchend', function (e) {
try {
if (document.visibilityState !== 'visible') { _escState.streak = 0; return; }
var tap = _escTap; _escTap = null;
if (!tap) return;
var te = e.changedTouches && e.changedTouches[0];
if (!te) return;
if (Date.now() - tap.t0 >= 350) return; // 长按（≥350ms=气泡菜单路径）不算轻点
var dx = te.clientX - tap.x, dy = te.clientY - tap.y;
if (dx * dx + dy * dy > 144) return;    // 位移 >12px=滚动手势不算
if (_escAnyFloatOpen()) { _escState.streak = 0; return; } // 弹层操作期不计数
if (_escKbOpen()) { _escState.streak = 0; return; }       // 键盘会话期不计数
var now = Date.now();
var key = _escTouchDesc(tap.el) + '@' + Math.round(te.clientX / 24) + ',' + Math.round(te.clientY / 24);
if (key !== _escState.key || now - _escState.lastAt > 650) {
_escState = { streak: 1, key: key, firstAt: now, lastAt: now };
_escJudge(1, now + 700, now);
return;
}
_escState.streak++;
_escState.lastAt = now;
_escJudge(_escState.streak, now + 700, now);
} catch (e) {}
}, { passive: true, capture: true });
document.addEventListener('click', function () {
_escLastClickAt = Date.now();
if (_escState.streak > 0) _escState.streak = 0; // 点击正常派发=页面活着，重新计数
}, { capture: true });
window.__mochiStuckProbe = function () {
try {
var open = [];
FLOAT_SELECTORS.forEach(function (sel) {
if (floatIsOpen(document.querySelector(sel))) open.push(sel);
});
var his = null;
try { his = JSON.parse(localStorage.getItem('xy-home-v2:__diag-stuck') || 'null'); } catch (e) {}
return {
streak: _escState.streak,
lock: document.body.classList.contains('scroll-lock'),
openFloats: open,
kb: _escKbOpen(),
lastHeal: his
};
} catch (e) { return null; }
};
})();
(function () {
var PFX = 'xy-home-v2:';
var GROOT = 'xy-home-v2';
var KEYS = { top: 'screen-adj-top', bottom: 'screen-adj-bottom', h: 'screen-adj-h', desk: 'screen-adj-desk', shift: 'screen-adj-shift', text: 'screen-adj-text', side: 'screen-adj-side', kbgap: 'screen-adj-kbgap' };
var RANGE = { top: [-80, 80], bottom: [-80, 80], h: [-80, 80], desk: [-60, 60], shift: [-60, 60], text: [0, 12], side: [0, 12], kbgap: [-240, 240] };
function loadAdj(k) {
var raw = null;
try { if (window.xyStore) raw = window.xyStore(GROOT).get(KEYS[k]); } catch (e) {}
if (raw === null || raw === undefined) { try { raw = localStorage.getItem(PFX + KEYS[k]); } catch (e2) {} }
var v = parseInt(raw, 10); var rg = RANGE[k] || [-80, 80];
return (!isNaN(v) && v >= rg[0] && v <= rg[1]) ? v : 0;
}
var adj = window.__mochiScreenAdj || (window.__mochiScreenAdj = { top: 0, bottom: 0, h: 0, desk: 0, shift: 0, text: 0, side: 0, kbgap: 0 });
adj.top = loadAdj('top'); adj.bottom = loadAdj('bottom'); adj.h = loadAdj('h');
adj.desk = loadAdj('desk'); adj.shift = loadAdj('shift'); adj.text = loadAdj('text'); adj.side = loadAdj('side'); adj.kbgap = loadAdj('kbgap');
var el = document.documentElement;
var st = el.style;
var origSet = st.setProperty.bind(st);
var origRemove = st.removeProperty.bind(st);
var origGet = st.getPropertyValue.bind(st);
function lsSet(k, v) {
try {
if (window.xyStore) {
var s = window.xyStore(GROOT);
if (v) s.set(KEYS[k], String(v)); else s.remove(KEYS[k]);
return;
}
if (v) localStorage.setItem(PFX + KEYS[k], String(v)); else localStorage.removeItem(PFX + KEYS[k]);
} catch (e) {}
}
function applyDesk() {
try {
if (adj.desk) origSet('--mochi-desk-adj', adj.desk + 'px');
else if (origGet('--mochi-desk-adj')) origRemove('--mochi-desk-adj');
} catch (e) {}
}
function applyShift() {
try {
if (adj.shift) origSet('--mochi-shift-adj', adj.shift + 'px');
else if (origGet('--mochi-shift-adj')) origRemove('--mochi-shift-adj');
} catch (e) {}
}
function applyText() {
try {
if (adj.text) origSet('--mochi-text-adj', adj.text + 'px');
else if (origGet('--mochi-text-adj')) origRemove('--mochi-text-adj');
} catch (e) {}
}
function applySide() {
try {
if (adj.side) origSet('--mochi-side-adj', adj.side + 'px');
else if (origGet('--mochi-side-adj')) origRemove('--mochi-side-adj');
} catch (e) {}
}
function syncScreenVars() {
applyDesk();
applyShift();
applyText();
applySide();
try { if (window.__mochiSyncScreenVars) window.__mochiSyncScreenVars(); } catch (e) {}
try { if (window.__mochiKbReconNow) window.__mochiKbReconNow(); } catch (eKG0) {} // #1463：键盘间隙轴改动在会话中即时对账
}
syncScreenVars();
window.mochiScreenAdj = {
all: function () { return { top: adj.top, bottom: adj.bottom, h: adj.h, desk: adj.desk, shift: adj.shift, text: adj.text, side: adj.side, kbgap: adj.kbgap }; },
set: function (k, v) {
if (!(k in adj)) return false;
v = parseInt(v, 10);
var rg = RANGE[k] || [-80, 80];
if (isNaN(v) || v < rg[0] || v > rg[1]) return false;
adj[k] = v;
lsSet(k, v || '');
syncScreenVars(); // #1318：偏移改了请写入方按新偏移重算（旧写法是重放包装层缓存的基准）
return true;
}
};
function adoptStored() {
var changed = false;
for (var k in adj) { var v = loadAdj(k); if (v !== adj[k]) { adj[k] = v; changed = true; } }
if (changed) syncScreenVars();
return changed;
}
document.addEventListener('mochi-restore-done', function () { try { adoptStored(); } catch (e) {} });
})();
/* FIX 2026-09-20 #913 手机发烫收口①：页面切后台（document.hidden）全局暂停 CSS 动画——「后台保活」
用户把页面挂在后台/锁屏过夜时，进行中的无限动画（花园摇曳、房间流星/雨、漂流瓶波浪、音频可视化
条等）仍按合成器节奏推进＝后台发热/耗电的纯浪费源；音频播放、定时器、保活锚点都不是 CSS 动画，
不受影响；回前台移除类名即刻恢复，前台观感零变化。CSS 落点在 base.css（body.mochi-bg-pause）。 */
(function () {
var apply = function () {
if (!document.body) return;
document.body.classList.toggle('mochi-bg-pause', !!document.hidden); // #911
};
document.addEventListener("visibilitychange", apply);
if (document.body) apply(); else document.addEventListener("DOMContentLoaded", apply);
})();
if (window.__mochiLoaded) window.__mochiLoaded.push("mobile-adapt.js");
} catch (__e) { if (window.__mochiErrLoaded) window.__mochiErrLoaded.push("mobile-adapt.js"); try { console.error("[JS] mobile-adapt.js", __e && __e.message || __e); } catch (x) {} if (window.__jsErrors) window.__jsErrors.push("[mobile-adapt.js] " + String(__e && __e.message || __e)); } })();

/* ===== js/chuanxun-today.js ===== */
/* ============================================================
   传讯 · 今日字卡（milk 开屏卡公告的那套默认字卡）
   - 从 milk 原站 js/features.js 的 daily-greeting 里原样搬过来：
     47 个节日表、28 种天气、30 条状态、四句正文、标题池与早/午/傍晚/晚问候
   - 按「日期 + 本机 salt」定种子，同一天同一句，跨天换一句（milk 的做法）
   - 对外只有 window.cxToday()：开场动画、开屏卡公告都读它，
     所以两处显示的一定是同一句，进站前后不会串
   ============================================================ */
(function () {
  'use strict';

  var MILK_NOTES = [
    '今天也要元气满满，我在这里陪着你 ✦',
    '每一天都因为有你而特别 ✦',
    '想到你就觉得很安心 ✦',
    '你是我最喜欢的人 ✦'
  ];

  var MILK_STATUS = [
    '正在想你 💭', '忙碌中，但心里有你', '好好的，别担心 ✨', '期待见到你', '有点想你了',
    '在努力变更好', '今天挺安静的', '心情不错哦 🌱', '一切都好，你呢？', '看月亮，想到你 🌙',
    '今天有点想你', '刚刚看到一朵云像你 ☁️', '工作再忙也会想你的', '今天你开心吗？', '梦里见 💤',
    '好好吃饭了吗？', '记得多喝水哦 💧', '今天有没有照顾好自己', '想你，但不说 🤫', '全世界你最可爱',
    '今天天气不错，适合想你', '吃饱喝足，开始想你', '今天也想牵你的手', '你有没有想我', '今天比昨天更想你',
    '看到好吃的想分享给你 🍜', '听到一首歌想到你 🎵', '今天也要加油鸭', '晚安，我的全世界 🌙', '早安，又是想你的一天'
  ];

  var MILK_WEATHERS = [
    '晴空万里', '多云转晴', '阴天有云', '细雨蒙蒙', '春风和煦', '微微寒冷', '清风徐徐',
    '雨后初晴', '夜色宁静', '月光皎洁', '晴间多云', '大雨滂沱', '雷雨交加', '小雪纷飞',
    '微风拂面', '多云天气', '雾气朦胧', '星光璀璨', '朝霞满天', '夕阳西下', '海风轻拂',
    '山间清爽', '秋叶飘落', '花香四溢', '绿意盎然', '雨后清新', '雪花飞舞', '阳光明媚'
  ];

  var MILK_FESTIVALS = [
    { m: 1, d: 1, name: '元旦', emoji: '🎆', label: 'NEW YEAR', note: '新年快乐！愿新的一年里，你们的爱情越来越甜蜜，每一天都充满幸福与惊喜～' },
    { m: 1, d: 5, name: '小寒', emoji: '❄️', label: 'MINOR COLD', note: '小寒至，春不远。有你在身边，心里总是暖暖的。' },
    { m: 1, d: 20, name: '大寒', emoji: '🧊', label: 'MAJOR COLD', note: '大寒快乐，记得添衣保暖。你的拥抱就是最暖的炉火。' },
    { m: 2, d: 4, name: '立春', emoji: '🌱', label: 'START OF SPRING', note: '立春快乐！春天来了，我们的爱也像新芽一样蓬勃生长。' },
    { m: 2, d: 14, name: '情人节', emoji: '💝', label: 'VALENTINES DAY', note: '情人节快乐，亲爱的！你是我最美好的礼物，爱你哦～' },
    { m: 2, d: 16, name: '除夕', emoji: '🧧', label: 'CHINESE NEW YEAR EVE', note: '除夕快乐！辞旧迎新，愿你们携手跨入幸福的新一年，万事如意！' },
    { m: 2, d: 17, name: '春节', emoji: '🎊', label: 'SPRING FESTIVAL', note: '新年快乐！新的一年，愿你们相爱如初，甜蜜长久。' },
    { m: 2, d: 18, name: '雨水', emoji: '☔', label: 'RAIN WATER', note: '雨水节气，愿幸福像春雨一样滋润你的每一天。' },
    { m: 3, d: 3, name: '元宵节', emoji: '🏮', label: 'LANTERN FESTIVAL', note: '元宵节快乐！花灯映月，你是我心里最亮的那盏灯。' },
    { m: 3, d: 5, name: '惊蛰', emoji: '⚡', label: 'AWAKENING OF INSECTS', note: '惊蛰春雷响，万物复苏，你是我最美的春天。' },
    { m: 3, d: 8, name: '妇女节', emoji: '🌹', label: 'WOMENS DAY', note: '今天是属于你的节日，愿你永远被温柔相待，被爱守护。' },
    { m: 3, d: 12, name: '植树节', emoji: '🌳', label: 'TREE PLANTING DAY', note: '今天种下一棵树，也在心里种下对你不变的爱。' },
    { m: 3, d: 20, name: '春分', emoji: '🌸', label: 'SPRING EQUINOX', note: '春分昼夜平分，我的爱对你从不偏心——永远满分。' },
    { m: 4, d: 1, name: '愚人节', emoji: '🤡', label: 'APRIL FOOLS', note: '今天可以骗你说“我不爱你了”，但我的心骗不了自己～' },
    { m: 4, d: 5, name: '清明节', emoji: '🌧', label: 'QINGMING FESTIVAL', note: '慎终追远，珍惜眼前。有你在，每一天都格外温暖。' },
    { m: 4, d: 20, name: '谷雨', emoji: '🌾', label: 'GRAIN RAIN', note: '谷雨生百谷，你是我生命里最饱满的那颗。' },
    { m: 5, d: 1, name: '劳动节', emoji: '🛠️', label: 'LABOR DAY', note: '劳动最光荣，但我更光荣的是能拥有你。' },
    { m: 5, d: 4, name: '青年节', emoji: '✨', label: 'YOUTH DAY', note: '青春正好，与你共度。愿我们永远年轻，永远热泪盈眶。' },
    { m: 5, d: 5, name: '立夏', emoji: '☀️', label: 'START OF SUMMER', note: '立夏快乐！愿我们的爱像夏天一样热情。' },
    { m: 5, d: 20, name: '520', emoji: '💕', label: 'I LOVE YOU', note: '520，我爱你！感谢你出现在我的生命里，你是我最好的选择。' },
    { m: 5, d: 21, name: '小满', emoji: '🌾', label: 'GRAIN BUDS', note: '小满未满，万物可期。我对你的爱永远在增长的季节。' },
    { m: 6, d: 1, name: '儿童节', emoji: '🎈', label: 'CHILDRENS DAY', note: '愿你永远保持那颗童心，和我一起做个快乐的大小孩。' },
    { m: 6, d: 5, name: '芒种', emoji: '🌽', label: 'GRAIN IN EAR', note: '芒种忙种，有你在的日子，每天都是收获。' },
    { m: 6, d: 19, name: '端午节', emoji: '🛶', label: 'DRAGON BOAT FESTIVAL', note: '粽子软糯，你更甜～端午安康！' },
    { m: 6, d: 21, name: '夏至', emoji: '🍉', label: 'SUMMER SOLSTICE', note: '夏至最长的一天，我的思念比它还长。' },
    { m: 7, d: 6, name: '小暑', emoji: '🌡️', label: 'MINOR HEAT', note: '小暑入伏天，你的怀抱是最清凉的风。' },
    { m: 7, d: 23, name: '大暑', emoji: '🔥', label: 'MAJOR HEAT', note: '大暑炎炎，你是我心里的冰镇西瓜。' },
    { m: 8, d: 7, name: '立秋', emoji: '🍁', label: 'START OF AUTUMN', note: '立秋快乐，愿与你共赏每一片秋叶。' },
    { m: 8, d: 19, name: '七夕节', emoji: '🌌', label: 'QIXI FESTIVAL', note: '七夕快乐！牛郎织女一年只见一次，而我们每天都在一起，真幸运。' },
    { m: 8, d: 23, name: '处暑', emoji: '🌬️', label: 'END OF HEAT', note: '处暑出暑，炎热渐消，爱意不减。' },
    { m: 9, d: 7, name: '白露', emoji: '💧', label: 'WHITE DEW', note: '白露为霜，所谓伊人，在我身旁。' },
    { m: 9, d: 10, name: '教师节', emoji: '📚', label: 'TEACHERS DAY', note: '你是我人生中最特别的老师，教会了我什么是爱。' },
    { m: 9, d: 23, name: '秋分', emoji: '🍂', label: 'AUTUMN EQUINOX', note: '秋分昼夜均，你是我心里的天平。' },
    { m: 9, d: 25, name: '中秋节', emoji: '🌕', label: 'MID AUTUMN FESTIVAL', note: '月圆人团圆，有你才叫团圆。中秋快乐！' },
    { m: 10, d: 1, name: '国庆节', emoji: '🎑', label: 'NATIONAL DAY', note: '国庆快乐！和你在一起的每一天都像节日，爱你。' },
    { m: 10, d: 8, name: '寒露', emoji: '🍃', label: 'COLD DEW', note: '寒露凝霜，有你在心里总是暖的。' },
    { m: 10, d: 23, name: '霜降', emoji: '❄️', label: 'FROST DESCENT', note: '霜降叶落，我的爱却常青。' },
    { m: 10, d: 31, name: '万圣夜', emoji: '🎃', label: 'HALLOWEEN', note: '不给糖就捣蛋，但你给了我全世界最甜的糖——你的爱。' },
    { m: 11, d: 7, name: '立冬', emoji: '🧣', label: 'START OF WINTER', note: '立冬快乐，你的拥抱是冬天里最暖的阳光。' },
    { m: 11, d: 11, name: '光棍节', emoji: '👫', label: 'SINGLES DAY', note: '幸好我们不用过这个节，因为我有你。' },
    { m: 11, d: 22, name: '小雪', emoji: '⛄', label: 'MINOR SNOW', note: '小雪飘飘，你是我心里最暖的那团火。' },
    { m: 11, d: 26, name: '感恩节', emoji: '🙏', label: 'THANKSGIVING', note: '感谢生命中有你，每一天都是恩赐。' },
    { m: 12, d: 7, name: '大雪', emoji: '☃️', label: 'MAJOR SNOW', note: '大雪封门，封不住我对你的想念。' },
    { m: 12, d: 22, name: '冬至', emoji: '🥟', label: 'WINTER SOLSTICE', note: '冬至快乐，记得吃饺子，但记得想我。' },
    { m: 12, d: 24, name: '平安夜', emoji: '🎄', label: 'CHRISTMAS EVE', note: '平安夜快乐！愿你平平安安，我们的爱情也岁岁常安。' },
    { m: 12, d: 25, name: '圣诞节', emoji: '🎅', label: 'MERRY CHRISTMAS', note: '圣诞快乐！你就是我收到的最好的礼物，永远爱你。' },
    { m: 12, d: 31, name: '跨年夜', emoji: '🎆', label: 'NEW YEAR EVE', note: '再见这一年，你是我最好的收获。新的一年，继续爱你。' }
  ];

  var cache = null, cacheKey = '';

  function seeded(s) { return (Math.abs(Math.sin(s * 9301 + 49297) * 233280) % 233280) / 233280; }
  function pick(arr, seed) {
    if (!arr || !arr.length) return '';
    var i = Math.floor(seeded(seed) * arr.length);
    return String(arr[Math.min(arr.length - 1, Math.max(0, i))]);
  }
  function userSalt() {
    try {
      var s = localStorage.getItem('_cxDgSalt');
      if (!s) { s = String(Math.floor(Math.random() * 999983) + 1); localStorage.setItem('_cxDgSalt', s); }
      return s;
    } catch (e) { return '1'; }
  }

  function compute() {
    var d = new Date();
    var mo = d.getMonth() + 1, da = d.getDate(), h = d.getHours();
    var key = d.getFullYear() + '-' + mo + '-' + da + '-' + h;
    if (cache && cacheKey === key) return cache;

    var fest = null;
    for (var i = 0; i < MILK_FESTIVALS.length; i++) {
      if (MILK_FESTIVALS[i].m === mo && MILK_FESTIVALS[i].d === da) { fest = MILK_FESTIVALS[i]; break; }
    }

    /* milk 的问候：早上好 / 下午好 / 傍晚好 / 晚上好 */
    var timeLabel = '早上好', timeEmoji = '🌅';
    if (h >= 12 && h < 18) { timeLabel = '下午好'; timeEmoji = '☀️'; }
    else if (h >= 18 && h < 22) { timeLabel = '傍晚好'; timeEmoji = '🌇'; }
    else if (h >= 22 || h < 6) { timeLabel = '晚上好'; timeEmoji = '🌙'; }

    var seedBase = 0;
    var s = String(d.getFullYear()) + mo + da + userSalt();
    for (var k = 0; k < s.length; k++) seedBase += s.charCodeAt(k) * (k + 1);

    var titles = [timeLabel, '今天也要开心哦', '你在我心里呀', '想你'];
    var label = h < 12 ? 'GOOD MORNING' : h < 18 ? 'GOOD AFTERNOON' : 'GOOD EVENING';
    if (fest) { label = fest.label; }

    cache = {
      fest: fest,
      timeLabel: timeLabel,
      timeEmoji: timeEmoji,
      label: label,
      emoji: fest ? fest.emoji : '✦',
      title: fest ? (fest.name + '快乐') : pick(titles, seedBase),
      note: fest ? String(fest.note || '') : pick(MILK_NOTES, seedBase + 1),
      status: pick(MILK_STATUS, seedBase + 2),
      weather: pick(MILK_WEATHERS, seedBase + 3)
    };
    cacheKey = key;
    return cache;
  }

  window.cxToday = compute;
  window.cxTodayPools = {
    notes: MILK_NOTES, status: MILK_STATUS, weathers: MILK_WEATHERS, festivals: MILK_FESTIVALS
  };
})();


/* ===== js/chuanxun-welcome.js ===== */
/* ===========================================================
   传讯 · 开场动画字卡（milk 的 WELCOME_ANIMATIONS 原样搬过来）
   - 和开屏卡公告是两套独立的字：这里是进场动画自己的默认字卡
   - 每次进站随机挑一句，和 milk 一样
   - window.cxWelcome()        → {t: 标题, s: 标语}
   - window.cxWelcomePool      → 整个字卡池（编辑器「恢复默认」也取它）
   =========================================================== */
(function () {
  'use strict';
  if (window.cxWelcomePool) return;

  var POOL = [
    ['♡ 爱 ♡', '✧ 正在连接我们的思绪 ✧'],
    ['𝑳𝒐𝒗𝒆', '若要由我来谈论爱的话'],
    ['𝕰𝖈𝖍𝖔', '听见我的回音了吗？'],
    ['𝚂𝚘𝚞𝚕𝚖𝚊𝚝𝚎', '灵魂正在共振'],
    ['Akashic Eye', '链接已建立'],
    ['✦ 相遇 ✦', '在万千人海中遇见你'],
    ['詩篇', '为你写下的每一行诗'],
    ['Melody', '心跳的旋律为你奏响'],
    ['Destiny', '命运的红线将我们相连'],
    ['Memory', '创造属于我们的回忆'],
    ['言葉', '想传达给你的话语'],
    ['絆', '看不见的羁绊'],
    ['未来', '一起走向的未来'],
    ['希望', '你就是我的希望'],
    ['光', '你是我生命中的光'],
    ['Amore', '心跳漏拍的那一秒'],
    ['共振', '频率相同的两个灵魂'],
    ['∞', '无限循环的思念'],
    ['Serendipity', '最美丽的意外'],
    ['浮世', '沉浮人世间的温柔'],
    ['量子纠缠', '超越距离的默契'],
    ['Elysian', '与你共度的理想乡'],
    ['星轨', '交汇时互放的光亮'],
    ['虹色', '折射出所有的可能'],
    ['Paracosm', '共同构建的私宇宙'],
    ['潮汐', '因你而起的律动'],
    ['Æther', '弥漫在空气中的悸动'],
    ['双星', '彼此环绕的永恒舞蹈'],
    ['绯色', '染上脸颊的温度'],
    ['Symphony', '生命交织的乐章'],
    ['经纬', '注定相遇的坐标'],
    ['Nebula', '朦胧而璀璨的心事'],
    ['时雨', '恰到好处的温柔'],
    ['Event Horizon', '再也无法逃离的引力'],
    ['花火', '刹那即永恒的光芒'],
    ['ℰ𝓉𝑒𝓇𝓃𝒶𝓁', '时间停驻的此刻'],
    ['韶光', '与你共度的每寸光阴'],
    ['𝒮𝓊𝓂𝓂𝑒𝓇', '永不结束的盛夏'],
    ['星霜', '共同经历的岁月'],
    ['𝓚𝓲𝓼𝓼', '未说出口的告白'],
    ['月下', '两人独处的夜晚'],
    ['𝓕𝓸𝓻𝓮𝓿varepsilon𝓻', '想要延续的永远'],
    ['朝露', '晶莹剔透的真心'],
    ['𝓜𝓲𝓻𝓪𝓬𝓵𝓮', '你就是奇迹本身'],
    ['春风', '轻轻拂过的温柔'],
    ['𝓛𝓾𝓬𝓴𝔂', '此生最大的幸运'],
    ['萤火', '黑暗中指引的光'],
    ['𝓗𝓮𝓪𝓻𝓽', '为你跳动的心脏'],
    ['初雪', '纯洁无瑕的爱意'],
    ['𝓒𝓸𝓶𝓮𝓽', '划过天际的相遇'],
    ['潮鸣', '内心澎湃的声音'],
    ['𝓢𝓽𝓪𝓻𝓭𝓾𝓼𝓽', '散落在身的星尘'],
    ['梧桐', '等待凤凰的执着'],
    ['𝓟𝓻𝓮𝓬𝓲𝓸𝓾𝓼', '视若珍宝的你我'],
    ['青空', '澄澈如你的眼眸'],
    ['𝒜𝓂𝒶𝓇𝓃𝓉𝒽', '永不凋零的心意'],
    ['Étoile', '你是我唯一的星辰'],
    ['𝑩𝒍ü𝒕𝒆', '悄然绽放的恋慕'],
    ['運命', '避无可避的相遇'],
    ['𝑪𝒆𝒍𝒆𝒔𝒕𝒆', '来自天际的馈赠'],
    ['恋心', '藏不住的悸动'],
    ['𝑺𝒆𝒓𝒂𝒑𝒉', '守护你的六翼天使'],
    ['一期一会', '一生一次的邂逅'],
    ['𝑬𝒑𝒐𝒏𝒂', '穿越时空的眷恋'],
    ['月の雫', '月光凝成的泪滴'],
    ['𝑽𝒆𝒓𝒔𝒂𝒊𝒍𝒍𝒆𝒔', '为你建造的宫殿'],
    ['千夜一夜', '诉不尽的夜话'],
    ['𝑴𝒂𝒓é𝒆', '温柔席卷的浪潮'],
    ['桃源郷', '只属于两人的乐土'],
    ['𝑺𝒐𝒖𝒇𝒇𝒍𝒆𝒓', '甜蜜的折磨'],
    ['桜吹雪', '纷飞如雪的思念'],
    ['𝑨𝒖𝒓𝒐𝒓𝒆', '黎明前的极光'],
    ['十六夜', '最圆满的夜晚'],
    ['𝑪𝒚𝒂𝒏𝒐𝒑𝒉𝒚𝒍𝒍𝒆', '青涩的恋之叶'],
    ['金木犀', '秋日里暗香浮动']
  ];

  window.cxWelcomePool = POOL;
  window.cxWelcome = function () {
    var p = POOL[Math.floor(Math.random() * POOL.length)];
    return { t: p[0], s: p[1] };   /* t = line1（大字），s = line2（标语） */
  };
})();


/* ===== js/chuanxun-entry.js ===== */
/* ===========================================================
   传讯 · 开场动画（照搬 milk 的 welcome-animation 逻辑）
   - 星光 / 花瓣 / 流星 / logo 环 / ✦ LOADING ✦ / 故障标题 /
     副标题乱码浮现 / 进度线（对应 milk 的 welcome-animation 全套）
   - 文案、图标、时长、开关存在 localStorage：cx-welcome-cfg
   - 右下角 ⚙ 打开「开场动画」编辑面板（也可调 window.cxWelcomeEditor.open()）
   - 动画播完后自动进入应用：同步年龄确认 → 点 #splash-enter → 等 #splash 隐藏
   =========================================================== */
(function () {
  'use strict';
  if (window.__cxWelcomeReady) return;
  window.__cxWelcomeReady = true;

  var CFG_KEY = 'cx-welcome-cfg';
  var DEFAULT_CFG = {
    on: true,
    title: 'SELENE 0311',
    sub: '一纸一字，都替你送到',
    icon: '✉',
    dur: 2600
  };
  var ICONS = ['✉', '✦', '❦', '☾', '❀', '✎', '♡', '☼', '✧', '⌘'];
  var STEPS = [
    ['正在铺开信纸…', 8],
    ['正在取今日的字卡…', 26],
    ['正在把你的话装进信封…', 52],
    ['正在盖戳、封口…', 78],
    ['连接成功，欢迎回来。', 100]
  ];
  var SCRAMBLE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()';

  function loadCfg() {
    var cfg = {};
    for (var k in DEFAULT_CFG) cfg[k] = DEFAULT_CFG[k];
    try {
      var raw = localStorage.getItem(CFG_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        for (var k2 in p) if (p[k2] !== undefined && p[k2] !== null) cfg[k2] = p[k2];
      }
    } catch (e) {}
    return cfg;
  }
  function saveCfg(cfg) {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) {}
  }
  function toastLine(t) {
    try { if (window.toast) { window.toast(t); return; } } catch (e) {}
    try {
      var el = document.getElementById('cc-toast');
      if (el) { el.textContent = t; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('show'); }, 2000); }
    } catch (e) {}
  }

  /* ---------- 进入应用 ---------- */
  function enterApp(after) {
    var ageCheck = document.getElementById('splash-age-check');
    if (ageCheck && !ageCheck.checked) {
      ageCheck.checked = true;
      try { ageCheck.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
    }
    var tries = 0;
    function done() {
      /* 进站完成 → 通知其它模块（开屏公告卡等） */
      try { document.dispatchEvent(new CustomEvent('cx-entered')); } catch (e) {}
      if (after) after();
    }
    (function tick() {
      var sp = document.getElementById('splash');
      if (sp && sp.classList.contains('hide')) { done(); return; }
      var btn = document.getElementById('splash-enter');
      if (btn && !btn.hidden && !btn.classList.contains('is-disabled')) {
        try { btn.click(); } catch (e) {}
      }
      if (tries++ > 26) { done(); return; }
      setTimeout(tick, 200);
    })();
  }

  /* ---------- 开场动画本体 ---------- */
  var root = null;
  var timers = [];

  function clearTimers() {
    for (var i = 0; i < timers.length; i++) { clearTimeout(timers[i]); clearInterval(timers[i]); }
    timers = [];
  }

  function build(cfg) {
    clearTimers();
    if (root && root.parentNode) root.parentNode.removeChild(root);

    root = document.createElement('div');
    root.id = 'cx-entry';
    root.innerHTML =
      '<div class="cx-bg"></div>' +
      '<div class="cx-stars" id="cx-stars"></div>' +
      '<div class="cx-particles" id="cx-particles"></div>' +
      '<div class="cx-meteors" id="cx-meteors"></div>' +
      '<div class="cx-wrapper">' +
        '<div class="cx-logo">' +
          '<span class="cx-ring-outer"></span>' +
          '<span class="cx-ring-inner"></span>' +
          '<span class="cx-orbit"></span>' +
          '<span class="cx-orbit2"></span>' +
          '<span class="cx-orbit3"></span>' +
          '<span class="cx-glyph" id="cx-glyph"></span>' +
        '</div>' +
        '<div class="cx-texts">' +
          '<div class="cx-title" id="cx-title"></div>' +
          '<div class="cx-sub" id="cx-sub"></div>' +
        '</div>' +
        '<div class="cx-loader"><i id="cx-loader-bar"></i></div>' +
      '</div>' +
      '<button type="button" class="cx-edit-btn" id="cx-edit-btn" title="编辑开场动画">⚙</button>';
    document.body.appendChild(root);

    /* 默认用 milk 自己的进场字卡（window.cxWelcome，每次随机一句）；
       这一套和开屏卡公告是两份独立的字，互不覆盖。
       自己改过 → cfg.custom 为真，就用自己写的那套 */
    var w = null;
    try { if (!cfg.custom && window.cxWelcome) w = window.cxWelcome(); } catch (e) { w = null; }
    var effTitle = w ? w.t : (cfg.title || 'SELENE 0311');
    var effSub = w ? w.s : (cfg.sub || '');
    var effIcon = cfg.custom ? (cfg.icon || '✉') : '✉';   // 默认态固定一枚素色信封，不塞彩色 emoji

    root.querySelector('#cx-glyph').textContent = effIcon;
    var titleEl = root.querySelector('#cx-title');
    var subEl = root.querySelector('#cx-sub');
    var barEl = root.querySelector('#cx-loader-bar');

    titleEl.textContent = effTitle;
    titleEl.classList.remove('cx-playing');
    void titleEl.offsetWidth;      // 重启入场动画
    titleEl.classList.add('cx-playing');

    /* 星光 */
    var starsBox = root.querySelector('#cx-stars');
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 80; i++) {
      var st = document.createElement('div');
      st.className = 'cx-star';
      var sz = Math.random() * 2.5 + 0.5;
      st.style.left = (Math.random() * 100) + '%';
      st.style.top = (Math.random() * 100) + '%';
      st.style.width = sz + 'px';
      st.style.height = sz + 'px';
      st.style.setProperty('--d', (Math.random() * 4 + 2) + 's');
      st.style.animationDelay = (Math.random() * 6) + 's';
      frag.appendChild(st);
    }
    starsBox.appendChild(frag);

    /* 花瓣与光点 */
    var pBox = root.querySelector('#cx-particles');
    var types = ['petal', 'petal', 'petal', 'sparkle', 'sparkle'];
    for (var j = 0; j < 22; j++) {
      var p = document.createElement('div');
      var type = types[j % types.length];
      p.className = 'cx-wp ' + type;
      var psz = type === 'petal' ? (Math.random() * 6 + 5) : (Math.random() * 4 + 2);
      p.style.setProperty('--pSz', psz + 'px');
      p.style.left = (Math.random() * 100) + '%';
      p.style.setProperty('--pDur', (Math.random() * 10 + 9) + 's');
      p.style.setProperty('--pDel', (Math.random() * 8) + 's');
      p.style.setProperty('--pX1', (Math.random() * 50 - 25) + 'px');
      p.style.setProperty('--pX2', (Math.random() * 80 - 40) + 'px');
      p.style.setProperty('--pX3', (Math.random() * 50 - 25) + 'px');
      pBox.appendChild(p);
    }

    /* 流星 */
    var mBox = root.querySelector('#cx-meteors');
    var meteorCount = 0;
    function meteor() {
      if (meteorCount >= 12) return;
      meteorCount++;
      var m = document.createElement('div');
      m.className = 'cx-meteor';
      m.style.left = (Math.random() * 100) + '%';
      m.style.top = (Math.random() * 35) + '%';
      var dur = Math.random() * 0.8 + 0.7;
      m.style.setProperty('--mDur', dur + 's');
      m.style.setProperty('--mRot', (25 + Math.random() * 20) + 'deg');
      mBox.appendChild(m);
      timers.push(setTimeout(function () {
        if (m.parentNode) m.parentNode.removeChild(m);
        meteorCount = Math.max(0, meteorCount - 1);
      }, (dur + 0.1) * 1000));
    }
    for (var k = 0; k < 6; k++) timers.push(setTimeout(meteor, k * 320));
    timers.push(setInterval(meteor, 620));

    /* 进度 */
    var stepMs = Math.max(220, Math.round((cfg.dur || 2600) / STEPS.length));
    var idx = 0;
    var run = function () {
      if (idx >= STEPS.length) {
        timers.push(setTimeout(afterLoad, 260));
        return;
      }
      var s = STEPS[idx++];
      subEl.textContent = s[0];
      barEl.style.width = s[1] + '%';
      timers.push(setTimeout(run, stepMs));
    };
    timers.push(setTimeout(function () { barEl.classList.add('cx-pulsing'); }, 300));
    timers.push(setTimeout(run, 120));

    /* 副标题乱码浮现（milk 的 scrambleText，最后落回真正的标语） */
    function scramble(el, finalText, duration) {
      var start = Date.now();
      var iv = setInterval(function () {
        var prog = (Date.now() - start) / duration;
        if (prog >= 1) { el.textContent = finalText; clearInterval(iv); return; }
        var reveal = Math.floor(prog * finalText.length);
        var out = '';
        for (var i2 = 0; i2 < finalText.length; i2++) {
          out += i2 <= reveal ? finalText[i2] : SCRAMBLE[Math.floor(Math.random() * SCRAMBLE.length)];
        }
        el.textContent = out;
      }, 40);
      timers.push(iv);
    }

    /* 播完 → 进入应用 */
    function afterLoad() {
      if (effSub) scramble(subEl, effSub, 900);
      timers.push(setTimeout(function () {
        root.classList.add('cx-hide');
        enterApp(function () {
          timers.push(setTimeout(function () {
            if (root && root.parentNode) root.parentNode.removeChild(root);
          }, 200));
        });
        timers.push(setTimeout(function () {
          if (root && root.parentNode) root.parentNode.removeChild(root);
        }, 2200));
      }, 560));
    }

    /* 编辑入口 */
    root.querySelector('#cx-edit-btn').addEventListener('click', function () { openEditor(); });
  }

  /* ---------- 编辑器 ---------- */
  function openEditor() {
    var cfg = loadCfg();
    var old = document.getElementById('cx-welcome-editor');
    if (old) old.parentNode.removeChild(old);

    /* 编辑框里先显示「现在实际用的」那套：没自己改过就是 milk 的进场字卡（随机取一句当示例） */
    var w0 = null;
    try { if (!cfg.custom && window.cxWelcome) w0 = window.cxWelcome(); } catch (e) { w0 = null; }
    var effT = w0 ? w0.t : (cfg.title || 'SELENE 0311');
    var effS = w0 ? w0.s : (cfg.sub || '');
    var effI = cfg.custom ? (cfg.icon || '✉') : '✉';

    var box = document.createElement('div');
    box.id = 'cx-welcome-editor';
    box.innerHTML =
      '<div class="cx-ed-card">' +
        '<div class="cx-ed-title">开场动画</div>' +
        '<div class="cx-ed-desc">开场动画的编辑区：文案、图标、时长、开关都在这里。' +
          '默认用 milk 那套进场字卡（一共 ' + ((window.cxWelcomePool || []).length || '几十') + ' 句，每次进站随机挑一句），' +
          '和开屏卡公告是两份独立的字，改这里不会动公告，改公告也不会动这里。' +
          '自己写过就存你自己那套，点「恢复默认」回到随机取句。</div>' +
        '<div class="cx-ed-row cx-ed-switch">' +
          '<div class="cx-ed-label" style="margin:0">打开时播放开场动画</div>' +
          '<input type="checkbox" id="cx-ed-on"' + (cfg.on ? ' checked' : '') + '>' +
        '</div>' +
        '<div class="cx-ed-row">' +
          '<div class="cx-ed-label">标题（建议 2–4 个字）</div>' +
          '<input type="text" id="cx-ed-title" maxlength="12" value="' + String(effT || '').replace(/"/g, '&quot;') + '">' +
        '</div>' +
        '<div class="cx-ed-row">' +
          '<div class="cx-ed-label">标语（副标题，一句短话）</div>' +
          '<textarea id="cx-ed-sub" maxlength="40">' + (effS || '') + '</textarea>' +
        '</div>' +
        '<div class="cx-ed-row">' +
          '<div class="cx-ed-label">中心图标</div>' +
          '<div class="cx-ed-icons" id="cx-ed-icons">' +
            ICONS.map(function (g) {
              return '<button type="button" data-g="' + g + '" class="' + (g === effI ? 'on' : '') + '">' + g + '</button>';
            }).join('') +
          '</div>' +
        '</div>' +
        '<div class="cx-ed-row">' +
          '<div class="cx-ed-label">时长（毫秒，建议 1800–4000）</div>' +
          '<input type="number" id="cx-ed-dur" min="1200" max="8000" step="100" value="' + (cfg.dur || 2600) + '">' +
        '</div>' +
        '<div class="cx-ed-actions">' +
          '<button type="button" id="cx-ed-cancel">取消</button>' +
          '<button type="button" id="cx-ed-reset">恢复默认</button>' +
          '<button type="button" class="primary" id="cx-ed-save">保存</button>' +
        '</div>' +
        '<div class="cx-ed-actions">' +
          '<button type="button" id="cx-ed-preview">预览一遍</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(box);

    var pickIcon = effI;
    box.querySelector('#cx-ed-icons').addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      pickIcon = b.getAttribute('data-g');
      Array.prototype.forEach.call(box.querySelectorAll('#cx-ed-icons button'), function (el) {
        el.classList.toggle('on', el === b);
      });
    });

    function close() { if (box.parentNode) box.parentNode.removeChild(box); }

    function readForm(keepDefault) {
      return {
        on: box.querySelector('#cx-ed-on').checked,
        custom: !keepDefault,
        title: keepDefault ? '' : (box.querySelector('#cx-ed-title').value.trim() || 'SELENE 0311'),
        sub: keepDefault ? '' : box.querySelector('#cx-ed-sub').value.trim(),
        icon: keepDefault ? '' : pickIcon,
        dur: Math.min(8000, Math.max(1200, parseInt(box.querySelector('#cx-ed-dur').value, 10) || 2600))
      };
    }

    box.querySelector('#cx-ed-cancel').addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    box.querySelector('#cx-ed-save').addEventListener('click', function () {
      var next = readForm(false);
      saveCfg(next);
      close();
      build(next);
    });
    box.querySelector('#cx-ed-reset').addEventListener('click', function () {
      /* 恢复默认 = 回到 milk 进场字卡库里随机取句 */
      box.querySelector('#cx-ed-on').checked = DEFAULT_CFG.on;
      var wp = null;
      try { if (window.cxWelcome) wp = window.cxWelcome(); } catch (e) { wp = null; }
      box.querySelector('#cx-ed-title').value = wp ? wp.t : DEFAULT_CFG.title;
      box.querySelector('#cx-ed-sub').value = wp ? wp.s : DEFAULT_CFG.sub;
      box.querySelector('#cx-ed-dur').value = DEFAULT_CFG.dur;
      pickIcon = DEFAULT_CFG.icon;
      Array.prototype.forEach.call(box.querySelectorAll('#cx-ed-icons button'), function (el) {
        el.classList.toggle('on', el.getAttribute('data-g') === pickIcon);
      });
      saveCfg(readForm(true));
      toastLine('已恢复默认：进场字卡随机取句');
    });
    box.querySelector('#cx-ed-preview').addEventListener('click', function () {
      var next = readForm(false);
      next.on = true;
      close();
      build(next);
    });
  }

  window.cxWelcomeEditor = { open: openEditor, load: loadCfg, save: saveCfg, defaults: DEFAULT_CFG };

  /* ---------- 启动 ---------- */
  function start() {
    var splash = document.getElementById('splash');
    if (splash && splash.classList.contains('hide')) return;   // 今天已进过，不盖
    var cfg = loadCfg();
    if (cfg.on === false) { enterApp(null); return; }
    build(cfg);
    // 兜底：万一卡住，8 秒后强制进入
    timers.push(setTimeout(function () {
      if (root && root.parentNode && !root.classList.contains('cx-hide')) {
        root.classList.add('cx-hide');
        enterApp(null);
      }
    }, 8000));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
})();



/* ===== js/chuanxun-announce.js ===== */
/* ============================================================
   传讯 · 开屏卡公告
   - 每天第一次进站（开场动画结束后）弹一次，样式照 milk 的
     daily-greeting 卡，配色换成传讯的纸墨
   - 文案三处可编辑：标题 / 一句正文 / 今日状态（都可多行，按日期随机挑）
   - 头部可放一张自己的图；聊天页头部留一个「📰」随时重看
   存储：cx-dg-cfg（配置）、cx-dg-shown（今天已看过）
   ============================================================ */
(function () {
  'use strict';
  var CFG_KEY = 'cx-dg-cfg';
  var SHOWN_KEY = 'cx-dg-shown';

  var DEF_VER = 3;

  /* milk 的今日公告字卡默认池（标题 / 正文 / 天气 / 状态 / 节日）原样搬过来，
     后面再接上传讯自己那几句，一起轮着用 */
  var MILK_TITLES = ['今天也要开心哦', '你在我心里呀', '想你'];
  var MILK_NOTES = [
    '今天也要元气满满，我在这里陪着你 ✦',
    '每一天都因为有你而特别 ✦',
    '想到你就觉得很安心 ✦',
    '你是我最喜欢的人 ✦'
  ];
  var MILK_STATUS = [
    '正在想你 💭',
    '忙碌中，但心里有你',
    '好好的，别担心 ✨',
    '期待见到你',
    '有点想你了',
    '在努力变更好',
    '今天挺安静的',
    '心情不错哦 🌱',
    '一切都好，你呢？',
    '看月亮，想到你 🌙',
    '今天有点想你',
    '刚刚看到一朵云像你 ☁️',
    '工作再忙也会想你的',
    '今天你开心吗？',
    '梦里见 💤',
    '好好吃饭了吗？',
    '记得多喝水哦 💧',
    '今天有没有照顾好自己',
    '想你，但不说 🤫',
    '全世界你最可爱',
    '今天天气不错，适合想你',
    '吃饱喝足，开始想你',
    '今天也想牵你的手',
    '你有没有想我',
    '今天比昨天更想你',
    '看到好吃的想分享给你 🍜',
    '听到一首歌想到你 🎵',
    '今天也要加油鸭',
    '晚安，我的全世界 🌙',
    '早安，又是想你的一天'
  ];
  var MILK_WEATHERS = [
    '晴空万里', '多云转晴', '阴天有云', '细雨蒙蒙', '春风和煦', '微微寒冷', '清风徐徐',
    '雨后初晴', '夜色宁静', '月光皎洁', '晴间多云', '大雨滂沱', '雷雨交加', '小雪纷飞',
    '微风拂面', '多云天气', '雾气朦胧', '星光璀璨', '朝霞满天', '夕阳西下', '海风轻拂',
    '山间清爽', '秋叶飘落', '花香四溢', '绿意盎然', '雨后清新', '雪花飞舞', '阳光明媚'
  ];
  var MILK_FESTIVALS = [
    { m: 1, d: 1, name: '元旦', emoji: '🎆', label: 'NEW YEAR', note: '新年快乐！愿新的一年里，你们的爱情越来越甜蜜，每一天都充满幸福与惊喜～' },
    { m: 1, d: 5, name: '小寒', emoji: '❄️', label: 'MINOR COLD', note: '小寒至，春不远。有你在身边，心里总是暖暖的。' },
    { m: 1, d: 20, name: '大寒', emoji: '🧊', label: 'MAJOR COLD', note: '大寒快乐，记得添衣保暖。你的拥抱就是最暖的炉火。' },
    { m: 2, d: 4, name: '立春', emoji: '🌱', label: 'START OF SPRING', note: '立春快乐！春天来了，我们的爱也像新芽一样蓬勃生长。' },
    { m: 2, d: 14, name: '情人节', emoji: '💝', label: 'VALENTINES DAY', note: '情人节快乐，亲爱的！你是我最美好的礼物，爱你哦～' },
    { m: 2, d: 16, name: '除夕', emoji: '🧧', label: 'CHINESE NEW YEAR EVE', note: '除夕快乐！辞旧迎新，愿你们携手跨入幸福的新一年，万事如意！' },
    { m: 2, d: 17, name: '春节', emoji: '🎊', label: 'SPRING FESTIVAL', note: '新年快乐！新的一年，愿你们相爱如初，甜蜜长久。' },
    { m: 2, d: 18, name: '雨水', emoji: '☔', label: 'RAIN WATER', note: '雨水节气，愿幸福像春雨一样滋润你的每一天。' },
    { m: 3, d: 3, name: '元宵节', emoji: '🏮', label: 'LANTERN FESTIVAL', note: '元宵节快乐！花灯映月，你是我心里最亮的那盏灯。' },
    { m: 3, d: 5, name: '惊蛰', emoji: '⚡', label: 'AWAKENING OF INSECTS', note: '惊蛰春雷响，万物复苏，你是我最美的春天。' },
    { m: 3, d: 8, name: '妇女节', emoji: '🌹', label: 'WOMENS DAY', note: '今天是属于你的节日，愿你永远被温柔相待，被爱守护。' },
    { m: 3, d: 12, name: '植树节', emoji: '🌳', label: 'TREE PLANTING DAY', note: '今天种下一棵树，也在心里种下对你不变的爱。' },
    { m: 3, d: 20, name: '春分', emoji: '🌸', label: 'SPRING EQUINOX', note: '春分昼夜平分，我的爱对你从不偏心——永远满分。' },
    { m: 4, d: 1, name: '愚人节', emoji: '🤡', label: 'APRIL FOOLS', note: '今天可以骗你说“我不爱你了”，但我的心骗不了自己～' },
    { m: 4, d: 5, name: '清明节', emoji: '🌧', label: 'QINGMING FESTIVAL', note: '慎终追远，珍惜眼前。有你在，每一天都格外温暖。' },
    { m: 4, d: 20, name: '谷雨', emoji: '🌾', label: 'GRAIN RAIN', note: '谷雨生百谷，你是我生命里最饱满的那颗。' },
    { m: 5, d: 1, name: '劳动节', emoji: '🛠️', label: 'LABOR DAY', note: '劳动最光荣，但我更光荣的是能拥有你。' },
    { m: 5, d: 4, name: '青年节', emoji: '✨', label: 'YOUTH DAY', note: '青春正好，与你共度。愿我们永远年轻，永远热泪盈眶。' },
    { m: 5, d: 5, name: '立夏', emoji: '☀️', label: 'START OF SUMMER', note: '立夏快乐！愿我们的爱像夏天一样热情。' },
    { m: 5, d: 20, name: '520', emoji: '💕', label: 'I LOVE YOU', note: '520，我爱你！感谢你出现在我的生命里，你是我最好的选择。' },
    { m: 5, d: 21, name: '小满', emoji: '🌾', label: 'GRAIN BUDS', note: '小满未满，万物可期。我对你的爱永远在增长的季节。' },
    { m: 6, d: 1, name: '儿童节', emoji: '🎈', label: 'CHILDRENS DAY', note: '愿你永远保持那颗童心，和我一起做个快乐的大小孩。' },
    { m: 6, d: 5, name: '芒种', emoji: '🌽', label: 'GRAIN IN EAR', note: '芒种忙种，有你在的日子，每天都是收获。' },
    { m: 6, d: 19, name: '端午节', emoji: '🛶', label: 'DRAGON BOAT FESTIVAL', note: '粽子软糯，你更甜～端午安康！' },
    { m: 6, d: 21, name: '夏至', emoji: '🍉', label: 'SUMMER SOLSTICE', note: '夏至最长的一天，我的思念比它还长。' },
    { m: 7, d: 6, name: '小暑', emoji: '🌡️', label: 'MINOR HEAT', note: '小暑入伏天，你的怀抱是最清凉的风。' },
    { m: 7, d: 23, name: '大暑', emoji: '🔥', label: 'MAJOR HEAT', note: '大暑炎炎，你是我心里的冰镇西瓜。' },
    { m: 8, d: 7, name: '立秋', emoji: '🍁', label: 'START OF AUTUMN', note: '立秋快乐，愿与你共赏每一片秋叶。' },
    { m: 8, d: 19, name: '七夕节', emoji: '🌌', label: 'QIXI FESTIVAL', note: '七夕快乐！牛郎织女一年只见一次，而我们每天都在一起，真幸运。' },
    { m: 8, d: 23, name: '处暑', emoji: '🌬️', label: 'END OF HEAT', note: '处暑出暑，炎热渐消，爱意不减。' },
    { m: 9, d: 7, name: '白露', emoji: '💧', label: 'WHITE DEW', note: '白露为霜，所谓伊人，在我身旁。' },
    { m: 9, d: 10, name: '教师节', emoji: '📚', label: 'TEACHERS DAY', note: '你是我人生中最特别的老师，教会了我什么是爱。' },
    { m: 9, d: 23, name: '秋分', emoji: '🍂', label: 'AUTUMN EQUINOX', note: '秋分昼夜均，你是我心里的天平。' },
    { m: 9, d: 25, name: '中秋节', emoji: '🌕', label: 'MID AUTUMN FESTIVAL', note: '月圆人团圆，有你才叫团圆。中秋快乐！' },
    { m: 10, d: 1, name: '国庆节', emoji: '🎑', label: 'NATIONAL DAY', note: '国庆快乐！和你在一起的每一天都像节日，爱你。' },
    { m: 10, d: 8, name: '寒露', emoji: '🍃', label: 'COLD DEW', note: '寒露凝霜，有你在心里总是暖的。' },
    { m: 10, d: 23, name: '霜降', emoji: '❄️', label: 'FROST DESCENT', note: '霜降叶落，我的爱却常青。' },
    { m: 10, d: 31, name: '万圣夜', emoji: '🎃', label: 'HALLOWEEN', note: '不给糖就捣蛋，但你给了我全世界最甜的糖——你的爱。' },
    { m: 11, d: 7, name: '立冬', emoji: '🧣', label: 'START OF WINTER', note: '立冬快乐，你的拥抱是冬天里最暖的阳光。' },
    { m: 11, d: 11, name: '光棍节', emoji: '👫', label: 'SINGLES DAY', note: '幸好我们不用过这个节，因为我有你。' },
    { m: 11, d: 22, name: '小雪', emoji: '⛄', label: 'MINOR SNOW', note: '小雪飘飘，你是我心里最暖的那团火。' },
    { m: 11, d: 26, name: '感恩节', emoji: '🙏', label: 'THANKSGIVING', note: '感谢生命中有你，每一天都是恩赐。' },
    { m: 12, d: 7, name: '大雪', emoji: '☃️', label: 'MAJOR SNOW', note: '大雪封门，封不住我对你的想念。' },
    { m: 12, d: 22, name: '冬至', emoji: '🥟', label: 'WINTER SOLSTICE', note: '冬至快乐，记得吃饺子，但记得想我。' },
    { m: 12, d: 24, name: '平安夜', emoji: '🎄', label: 'CHRISTMAS EVE', note: '平安夜快乐！愿你平平安安，我们的爱情也岁岁常安。' },
    { m: 12, d: 25, name: '圣诞节', emoji: '🎅', label: 'MERRY CHRISTMAS', note: '圣诞快乐！你就是我收到的最好的礼物，永远爱你。' },
    { m: 12, d: 31, name: '跨年夜', emoji: '🎆', label: 'NEW YEAR EVE', note: '再见这一年，你是我最好的收获。新的一年，继续爱你。' }
  ];

  var DEF = {
    ver: DEF_VER,
    /* 时段问候（早上好 / 下午好 / 傍晚好 / 晚上好）运行时按当前时间补进去 */
    titles: MILK_TITLES.concat(['来了就好', '先坐一会儿', '慢慢来，不着急', '今天也在这里']),
    notes: MILK_NOTES.concat([
      '我把今天的纸铺好了，等你写第一句。',
      '窗外的光刚好，适合什么都不做。',
      '有些话不用急着说，先放在这里。',
      '今天的这一页，还是留给你。'
    ]),
    statusPool: MILK_STATUS.concat([
      '一切都好，只是有点想你',
      '在等你说今天发生了什么',
      '心情平平，见到你就好了',
      '有点困，但还撑得住'
    ]),
    weathers: MILK_WEATHERS,
    festivals: MILK_FESTIVALS,
    weather: '',
    status: '一切都好',
    emoji: '✦',
    headerImg: '',
    decoImg: ''
  };

  function loadCfg() {
    try {
      var o = JSON.parse(localStorage.getItem(CFG_KEY) || 'null');
      if (!o || typeof o !== 'object') return JSON.parse(JSON.stringify(DEF));
      var out = JSON.parse(JSON.stringify(DEF));
      if (o.ver !== DEF_VER) {
        /* 老版本只存过传讯自己那几句：文字整体换成新默认（含 milk 的字卡池），
           只保留用户自己换过的背景图与小符号，免得把她调过的东西一起冲掉 */
        out.headerImg = o.headerImg || '';
        out.decoImg = o.decoImg || '';
        if (o.emoji) out.emoji = o.emoji;
        try { localStorage.setItem(CFG_KEY, JSON.stringify(out)); } catch (e) {}
        return out;
      }
      Object.keys(o).forEach(function (k) { if (o[k] !== undefined && o[k] !== null) out[k] = o[k]; });
      return out;
    } catch (e) { return JSON.parse(JSON.stringify(DEF)); }
  }
  function saveCfg(cfg) {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (e) {}
  }
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function partner() {
    try {
      if (window.chatPartnerName) {
        var n = window.chatPartnerName();
        if (n && n !== '默认' && n !== '未命名') return n;
      }
    } catch (e) {}
    return 'TA';
  }
  /* 同一天同一句，跨天换一句 */
  function seeded(seed) { return (Math.abs(Math.sin(seed * 9301 + 49297) * 233280) % 233280) / 233280; }
  function pick(arr, seed) {
    if (!arr || !arr.length) return '';
    var i = Math.floor(seeded(seed) * arr.length);
    return String(arr[Math.min(arr.length - 1, Math.max(0, i))] || '');
  }
  function splitLines(txt) {
    return String(txt || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function toast(t) {
    try {
      var el = document.getElementById('cc-toast');
      if (el) { el.textContent = t; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('show'); }, 2000); return; }
    } catch (e) {}
    try { if (window.toast) window.toast(t); } catch (e) {}
  }

  var mask = null, built = false;

  function ensure() {
    if (built && mask && mask.parentNode) return mask;
    mask = document.getElementById('cx-dg-mask');
    if (!mask) {
      mask = document.createElement('div');
      mask.className = 'cx-dg-mask';
      mask.id = 'cx-dg-mask';
      document.body.appendChild(mask);
    }
    mask.innerHTML =
      '<div class="cx-dg-card" id="cx-dg-card">' +
        '<button type="button" class="cx-dg-x" id="cx-dg-x" title="先不看">✕</button>' +
        '<div class="cx-dg-band" id="cx-dg-band">' +
          '<div class="cx-dg-band-img" id="cx-dg-band-img"></div>' +
          '<div class="cx-dg-top">' +
            '<div class="cx-dg-emoji" id="cx-dg-emoji">✦</div>' +
            '<div class="cx-dg-head">' +
              '<div class="cx-dg-label" id="cx-dg-label">GOOD DAY</div>' +
              '<div class="cx-dg-title" id="cx-dg-title">今天也在这里</div>' +
            '</div>' +
          '</div>' +
          '<div class="cx-dg-stamp" id="cx-dg-stamp"></div>' +
        '</div>' +
        '<div class="cx-dg-body">' +
          '<div class="cx-dg-sec" id="cx-dg-sec">今日状态</div>' +
          '<div class="cx-dg-mood">' +
            '<div class="cx-dg-mood-icon" id="cx-dg-mood-icon">🌤</div>' +
            '<div class="cx-dg-mood-main">' +
              '<div class="cx-dg-mood-name" id="cx-dg-mood-name">还没有记录今天的心情</div>' +
              '<div class="cx-dg-mood-sub" id="cx-dg-mood-sub">今天也可以慢慢来</div>' +
            '</div>' +
          '</div>' +
          '<div class="cx-dg-grid">' +
            '<div class="cx-dg-cell"><div class="cx-dg-cell-k" id="cx-dg-weather-k">TA 的天气</div><div class="cx-dg-cell-v" id="cx-dg-weather">晴朗</div></div>' +
            '<div class="cx-dg-cell"><div class="cx-dg-cell-k" id="cx-dg-status-k">TA 的状态</div><div class="cx-dg-cell-v" id="cx-dg-status">一切都好</div></div>' +
          '</div>' +
          '<div class="cx-dg-deco" id="cx-dg-deco"><img id="cx-dg-deco-img" alt=""></div>' +
          '<div class="cx-dg-note"><div class="cx-dg-note-text" id="cx-dg-note-text"></div></div>' +
          '<div class="cx-dg-foot">' +
            '<button type="button" class="cx-dg-edit" id="cx-dg-edit" title="改公告">✎</button>' +
            '<button type="button" class="cx-dg-ok" id="cx-dg-ok">知道了，开始今天</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    built = true;

    mask.querySelector('#cx-dg-ok').addEventListener('click', function () { close(true); });
    mask.querySelector('#cx-dg-x').addEventListener('click', function () { close(true); });
    mask.querySelector('#cx-dg-edit').addEventListener('click', function () { openEditor(); });
    mask.addEventListener('click', function (ev) { if (ev.target === mask) close(true); });
    return mask;
  }

  function render() {
    var cfg = loadCfg();
    var m = ensure();
    var d = new Date();
    var seedBase = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    var p = partner();
    var h = d.getHours();
    var mo = d.getMonth() + 1, da = d.getDate();

    /* 当天的节日（milk 那套节日表）：命中就标题「XX 快乐」、角标换节日英文、正文用节日祝词 */
    var fest = null;
    var fs = (cfg.festivals && cfg.festivals.length ? cfg.festivals : DEF.festivals);
    for (var fi = 0; fi < fs.length; fi++) {
      if (fs[fi] && Number(fs[fi].m) === mo && Number(fs[fi].d) === da) { fest = fs[fi]; break; }
    }
    /* 时段问候也进标题池（早/午/傍晚/晚），跟 milk 一样 */
    var timeTitle = h < 5 ? '还没睡吗' : h < 11 ? '早上好' : h < 14 ? '中午好' : h < 18 ? '下午好' : h < 22 ? '傍晚好' : '晚上好';
    var titlePool = (cfg.titles && cfg.titles.length ? cfg.titles : DEF.titles).concat([timeTitle]);

    var title = fest ? (fest.name + '快乐') : pick(titlePool, seedBase);
    var note = fest ? String(fest.note || '') : pick(cfg.notes && cfg.notes.length ? cfg.notes : DEF.notes, seedBase + 1);
    var status = pick(cfg.statusPool && cfg.statusPool.length ? cfg.statusPool : DEF.statusPool, seedBase + 2);
    var weatherPool = (cfg.weathers && cfg.weathers.length ? cfg.weathers : DEF.weathers);
    var weather = cfg.weather || pick(weatherPool, seedBase + 3);

    var label = h < 5 ? 'LATE NIGHT' : h < 12 ? 'GOOD MORNING' : h < 18 ? 'GOOD AFTERNOON' : 'GOOD EVENING';
    if (fest && fest.label) label = String(fest.label);
    var emoji = (fest && fest.emoji) ? fest.emoji : (cfg.emoji || '✦');

    /* 默认字卡跟开场动画共用一套（window.cxToday，milk 的默认字卡 + 节日表）：
       没自己改过文案时，卡片与动画显示的一定是同一句；改过就用自己的 */
    var deal = null;
    try { if (!cfg.custom && window.cxToday) deal = window.cxToday(); } catch (e) { deal = null; }
    if (deal) {
      label = deal.label;
      title = deal.title;
      note = deal.note;
      status = deal.status;
      weather = deal.weather;
      emoji = deal.emoji;
    }
    var months = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];

    m.querySelector('#cx-dg-label').textContent = label;
    m.querySelector('#cx-dg-title').textContent = title || '今天也在这里';
    m.querySelector('#cx-dg-emoji').textContent = emoji;
    m.querySelector('#cx-dg-stamp').textContent = d.getFullYear() + ' · ' + months[d.getMonth()] + '月' + d.getDate() + '日';
    m.querySelector('#cx-dg-sec').textContent = p + ' 今日状态';
    m.querySelector('#cx-dg-weather-k').textContent = p + ' 的天气';
    m.querySelector('#cx-dg-status-k').textContent = p + ' 的状态';
    m.querySelector('#cx-dg-weather').textContent = weather || '晴朗';
    /* 两格里放短句，随机长句留给上面那块「今日状态」 */
    m.querySelector('#cx-dg-status').textContent = cfg.status || '一切都好';
    m.querySelector('#cx-dg-note-text').textContent = note || '今天也可以慢慢来。';
    m.querySelector('#cx-dg-mood-name').textContent = status || '一切都好';
    m.querySelector('#cx-dg-mood-sub').textContent = note || '今天也可以慢慢来。';

    var band = m.querySelector('#cx-dg-band');
    var bimg = m.querySelector('#cx-dg-band-img');
    if (cfg.headerImg) {
      band.classList.add('has-img');
      bimg.style.backgroundImage = 'url(' + cfg.headerImg + ')';
    } else {
      band.classList.remove('has-img');
      bimg.style.backgroundImage = '';
    }
    var deco = m.querySelector('#cx-dg-deco');
    var decoImg = m.querySelector('#cx-dg-deco-img');
    if (cfg.decoImg) { deco.style.display = 'block'; decoImg.src = cfg.decoImg; }
    else { deco.style.display = 'none'; decoImg.removeAttribute('src'); }
  }

  function show(force) {
    if (!force) {
      try { if (localStorage.getItem(SHOWN_KEY) === todayKey()) return; } catch (e) {}
    }
    render();
    var m = ensure();
    m.classList.add('is-open');
  }

  function close(markShown) {
    if (!mask) return;
    mask.classList.remove('is-open');
    if (markShown) {
      try { localStorage.setItem(SHOWN_KEY, todayKey()); } catch (e) {}
    }
  }

  /* ---------- 编辑 ---------- */
  var ed = null;
  function openEditor() {
    var cfg = loadCfg();
    if (!ed) {
      ed = document.createElement('div');
      ed.className = 'cx-dg-ed';
      ed.id = 'cx-dg-ed';
      document.body.appendChild(ed);
      ed.addEventListener('click', function (ev) { if (ev.target === ed) ed.classList.remove('is-open'); });
    }
    ed.innerHTML =
      '<div class="cx-dg-ed-box">' +
        '<div class="cx-dg-ed-h"><span>改今天的公告</span><button type="button" id="cx-dg-ed-x">✕</button></div>' +
        '<div class="cx-dg-f"><label>标题（一行一条，按日期随机挑）</label>' +
          '<textarea id="cx-dg-ed-titles"></textarea>' +
          '<div class="hint">留空就用默认的几句（含 milk 的「今天也要开心哦 / 你在我心里呀 / 想你」与早晚问候）。</div></div>' +
        '<div class="cx-dg-f"><label>一句正文（一行一条，随机挑）</label>' +
          '<textarea id="cx-dg-ed-notes"></textarea>' +
          '<div class="hint">当天是节日时，这里改用节日祝词（元旦、情人节、七夕、中秋、跨年……共 47 个）。</div></div>' +
        '<div class="cx-dg-f"><label>TA 今日状态（一行一条，随机挑）</label>' +
          '<textarea id="cx-dg-ed-status"></textarea>' +
          '<div class="hint">默认是 milk 那 30 条状态，后面接着传讯自己的四句。</div></div>' +
        '<div class="cx-dg-f"><label>天气（留空就按日期从 28 种里挑）</label><input type="text" id="cx-dg-ed-weather" maxlength="12" placeholder="晴空万里 / 月光皎洁 / 细雨蒙蒙…"></div>' +
        '<div class="cx-dg-f"><label>状态（两格里的短句）</label><input type="text" id="cx-dg-ed-statusline" maxlength="16" placeholder="一切都好"></div>' +
        '<div class="cx-dg-f"><label>左上角的小符号</label><input type="text" id="cx-dg-ed-emoji" maxlength="4" placeholder="✦ 或一个 emoji"></div>' +
        '<div class="cx-dg-f"><label>顶部背景图（可空，会淡淡透出来）</label>' +
          '<div class="cx-dg-ed-row">' +
            '<button type="button" id="cx-dg-ed-img">选一张图</button>' +
            '<button type="button" id="cx-dg-ed-imgclr">去掉图</button>' +
          '</div>' +
          '<input type="file" id="cx-dg-ed-file" accept="image/*" hidden>' +
          '<div class="cx-dg-thumb" id="cx-dg-ed-thumb"><img id="cx-dg-ed-thumb-img" alt=""></div>' +
        '</div>' +
        '<div class="cx-dg-ed-row">' +
          '<button type="button" id="cx-dg-ed-reset">恢复默认</button>' +
          '<button type="button" class="is-main" id="cx-dg-ed-save">保存并看效果</button>' +
        '</div>' +
      '</div>';
    var $ = function (id) { return ed.querySelector('#' + id); };
    $('cx-dg-ed-titles').value = (cfg.titles || []).join('\n');
    $('cx-dg-ed-notes').value = (cfg.notes || []).join('\n');
    $('cx-dg-ed-status').value = (cfg.statusPool || []).join('\n');
    $('cx-dg-ed-weather').value = cfg.weather || '';
    $('cx-dg-ed-statusline').value = cfg.status || '';
    $('cx-dg-ed-emoji').value = cfg.emoji || '';

    var tempImg = cfg.headerImg || '';
    var paintThumb = function () {
      var th = $('cx-dg-ed-thumb');
      if (tempImg) { $('cx-dg-ed-thumb-img').src = tempImg; th.style.display = 'block'; }
      else { th.style.display = 'none'; }
    };
    paintThumb();

    $('cx-dg-ed-x').addEventListener('click', function () { ed.classList.remove('is-open'); });
    $('cx-dg-ed-img').addEventListener('click', function () { $('cx-dg-ed-file').click(); });
    $('cx-dg-ed-file').addEventListener('change', function () {
      var f = this.files && this.files[0];
      if (!f) return;
      if (f.size > 1.6 * 1024 * 1024) { toast('图太大，换一张小一点的'); return; }
      var fr = new FileReader();
      fr.onload = function () { tempImg = String(fr.result || ''); paintThumb(); };
      fr.readAsDataURL(f);
      this.value = '';
    });
    $('cx-dg-ed-imgclr').addEventListener('click', function () { tempImg = ''; paintThumb(); });
    var willReset = false;
    $('cx-dg-ed-reset').addEventListener('click', function () {
      $('cx-dg-ed-titles').value = DEF.titles.join('\n');
      $('cx-dg-ed-notes').value = DEF.notes.join('\n');
      $('cx-dg-ed-status').value = DEF.statusPool.join('\n');
      $('cx-dg-ed-weather').value = '';
      $('cx-dg-ed-statusline').value = DEF.status;
      $('cx-dg-ed-emoji').value = DEF.emoji;
      tempImg = '';
      paintThumb();
      willReset = true;
      toast('已填回默认文案（milk 的字卡 + 节日表），记得保存');
    });
    $('cx-dg-ed-save').addEventListener('click', function () {
      var cfg2 = loadCfg();
      var t = splitLines($('cx-dg-ed-titles').value);
      var n = splitLines($('cx-dg-ed-notes').value);
      var s = splitLines($('cx-dg-ed-status').value);
      cfg2.ver = DEF_VER;
      /* willReset = 用默认那套（跟着 cxToday 走，节日自动换）；否则记成自定义 */
      cfg2.custom = !willReset;
      cfg2.titles = t.length ? t.slice(0, 20) : DEF.titles.slice();
      cfg2.notes = n.length ? n.slice(0, 20) : DEF.notes.slice();
      cfg2.statusPool = s.length ? s.slice(0, 60) : DEF.statusPool.slice();
      cfg2.weather = $('cx-dg-ed-weather').value.trim();
      cfg2.weathers = DEF.weathers.slice();
      cfg2.festivals = DEF.festivals.slice();
      cfg2.status = $('cx-dg-ed-statusline').value.trim() || DEF.status;
      cfg2.emoji = $('cx-dg-ed-emoji').value.trim() || DEF.emoji;
      cfg2.headerImg = tempImg;
      saveCfg(cfg2);
      ed.classList.remove('is-open');
      render();
      mask.classList.add('is-open');
      toast('公告改好了');
    });

    ed.classList.add('is-open');
  }

  /* ---------- 入口按钮（放在聊天设置齿轮的左边） ---------- */
  function mountEntry() {
    var head = document.querySelector('#page-chat .chat-head');
    if (!head || document.getElementById('cx-dg-entry')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'cx-dg-entry';
    b.className = 'cx-dg-btn';
    b.title = '今日公告';
    b.textContent = '📰';
    b.addEventListener('click', function (ev) { ev.stopPropagation(); show(true); });
    var gear = head.querySelector('#chat-settings-btn') ||
      head.querySelector('.ch-settings') ||
      head.querySelector('.chat-more') || null;
    if (gear && gear.parentNode === head) head.insertBefore(b, gear);
    else head.appendChild(b);
  }

  /* ---------- 启动 ---------- */
  function boot() {
    mountEntry();
    setTimeout(mountEntry, 2000);
    setInterval(mountEntry, 4000);
    document.addEventListener('cx-entered', function () {
      setTimeout(function () { show(false); }, 900);
    });
    /* 开场动画今天已经放过了（直接进站），也要弹一次 */
    setTimeout(function () {
      try {
        var sp = document.getElementById('splash');
        if (sp && !sp.classList.contains('hide')) return;
        show(false);
      } catch (e) {}
    }, 2200);
    window.cxAnnounce = { show: function () { show(true); }, close: close, edit: openEditor, cfg: loadCfg };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();


/* ===== js/chuanxun-music.js ===== */
/* 传讯 · 音乐卡补丁
   1) 把「正在播放」的封面改成黑胶唱片（封面当中心标签，外圈黑胶纹），播放时转、暂停时停；
   2) 在歌手名下面补一行「TA 就在你身边 · 一起听了 N 分钟」，随播放累计。
   不改 music-player.js，只用 DOM 与 <audio> 事件叠加。 */
(function () {
  if (window.__cxMusicPatch) return;
  window.__cxMusicPatch = 1;

  var SEC_KEY = 'cx-listen-sec';     // 累计秒数（跨天不清，跟着备份走）
  var DAY_KEY = 'cx-listen-day';     // 今天听了多久，给「一起听了」用当日视角
  var acc = 0;                       // 本轮尚未落盘的秒
  var tick = null;
  var audio = null;

  function num(v) { var n = parseInt(v, 10); return isFinite(n) && n > 0 ? n : 0; }
  function readSec() { try { return num(localStorage.getItem(SEC_KEY)); } catch (e) { return 0; } }
  function writeSec(v) { try { localStorage.setItem(SEC_KEY, String(v)); } catch (e) {} }

  function partnerName() {
    try { if (typeof window.chatPartnerName === 'function') return window.chatPartnerName() || 'TA'; } catch (e) {}
    return 'TA';
  }

  function fmtMin(sec) {
    var m = Math.floor(sec / 60);
    if (m <= 0) return '0 分钟';
    if (m < 60) return m + ' 分钟';
    var h = Math.floor(m / 60), r = m % 60;
    return h + ' 小时' + (r ? ' ' + r + ' 分' : '');
  }

  /* ---------- 黑胶盘 ---------- */
  function buildDisc() {
    var cover = document.getElementById('mw-cover');
    if (!cover) return false;
    cover.classList.add('cx-disc');
    if (!cover.querySelector('.cx-groove')) {
      var g = document.createElement('div'); g.className = 'cx-groove';
      var s = document.createElement('div'); s.className = 'cx-shine';
      var h = document.createElement('div'); h.className = 'cx-hole';
      cover.appendChild(g); cover.appendChild(s); cover.appendChild(h);
    }
    return true;
  }

  /* ---------- 一起听了 N 分钟 ---------- */
  function buildTogether() {
    var info = document.querySelector('#music-widget .mw-info');
    if (!info) return false;
    var el = document.getElementById('cx-mw-together');
    if (!el) {
      el = document.createElement('div');
      el.className = 'mw-together';
      el.id = 'cx-mw-together';
      el.innerHTML = '<i class="cx-mt-dot"></i><span id="cx-mw-together-tx"></span>';
      var artist = document.getElementById('mw-artist');
      if (artist && artist.parentNode === info) artist.insertAdjacentElement('afterend', el);
      else info.appendChild(el);
    }
    renderTogether();
    return true;
  }

  function renderTogether() {
    var tx = document.getElementById('cx-mw-together-tx');
    var box = document.getElementById('cx-mw-together');
    if (!tx) return;
    var live = !!(audio && !audio.paused && !audio.ended);
    tx.textContent = partnerName() + ' 就在你身边 · 一起听了 ' + fmtMin(readSec() + acc);
    if (box) box.classList.toggle('is-live', live);
  }

  function flush() {
    if (acc <= 0) return;
    writeSec(readSec() + acc);
    acc = 0;
  }

  function startTick() {
    if (tick) return;
    tick = setInterval(function () {
      if (audio && !audio.paused && !audio.ended && audio.currentTime > 0) {
        acc++;
        if (acc % 5 === 0) { flush(); renderTogether(); }
        else renderTogether();
      }
    }, 1000);
  }
  function stopTick() { if (tick) { clearInterval(tick); tick = null; } flush(); renderTogether(); }

  function setPlaying(on) {
    var w = document.getElementById('music-widget');
    if (w) w.classList.toggle('is-playing', !!on);
    if (on) startTick(); else stopTick();
  }

  function bindAudio() {
    if (audio) return true;
    audio = document.getElementById('m-audio');
    if (!audio) return false;
    audio.addEventListener('play', function () { setPlaying(true); });
    audio.addEventListener('playing', function () { setPlaying(true); });
    audio.addEventListener('pause', function () { setPlaying(false); });
    audio.addEventListener('ended', function () { setPlaying(false); });
    // 首帧若已经在放（比如刷新后自动续播）也要接上
    if (!audio.paused) setPlaying(true);
    return true;
  }

  var tries = 0;
  function boot() {
    tries++;
    var okA = bindAudio();
    var okB = buildDisc();
    var okC = buildTogether();
    if (tries > 60) return;                        // 最多试 60 次（约 30 秒）
    if (!(okA && okB && okC)) setTimeout(boot, 500);
    startTick();                                   // 计时器常驻，靠 audio 状态判定
  }

  // 播放状态可能被 music-player.js 自己改写图标，这里再对一次账
  function syncFromAudio() {
    var on = !!(audio && !audio.paused);
    var w = document.getElementById('music-widget');
    if (w && w.classList.contains('is-playing') !== on) w.classList.toggle('is-playing', on);
    renderTogether();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 300); });
  } else {
    setTimeout(boot, 300);
  }
  window.addEventListener('beforeunload', flush);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) flush(); else setTimeout(syncFromAudio, 200);
  });
  setInterval(syncFromAudio, 3000);

  // 甘特：别的模块可能整块重绘音乐卡（切页/换歌），这里补回
  var mo = new MutationObserver(function () {
    if (!document.getElementById('cx-mw-together')) buildTogether();
    var cover = document.getElementById('mw-cover');
    if (cover && !cover.classList.contains('cx-disc')) buildDisc();
  });
  setTimeout(function () {
    var w = document.getElementById('music-widget');
    if (w) mo.observe(w, { childList: true, subtree: true });
  }, 800);
  setInterval(function () {
    if (!document.getElementById('cx-mw-together')) buildTogether();
    var cover = document.getElementById('mw-cover');
    if (cover && !cover.classList.contains('cx-disc')) buildDisc();
  }, 4000);
})();


/* ===== js/chuanxun-share.js ===== */
/* 传讯 · 聊天分享模块
   一句话流程：输入栏「分享」→ 粘链接 → 自动认平台 → 可选一句备注 → 发给 TA；
   消息本身仍是普通的文字消息（存得下、备份得走、刷新不丢），
   渲染时把气泡改写成一张「链接名片」；TA 几秒后回来评一句，也可手动求评价。
   不破解任何平台的加密内容，也不抓取正文：标题来自你自己写的那句话。 */
(function () {
  if (window.__cxShare) return;
  window.__cxShare = 1;

  var META_KEY = 'cx-share-meta';
  var MAX_META = 120;

  var PLATFORMS = [
    { key: 'xhs', name: '小红书', hosts: ['xiaohongshu.com', 'xhslink.com'] },
    { key: 'douyin', name: '抖音', hosts: ['douyin.com', 'iesdouyin.com', 'v.douyin.com'] },
    { key: 'bili', name: 'B站', hosts: ['bilibili.com', 'b23.tv', 'bili2233.cn'] },
    { key: 'weibo', name: '微博', hosts: ['weibo.com', 'weibo.cn', 't.cn'] },
    { key: 'ks', name: '快手', hosts: ['kuaishou.com', 'v.kuaishou.com'] },
    { key: 'wx', name: '公众号', hosts: ['mp.weixin.qq.com'] },
    { key: 'music', name: '音乐', hosts: ['y.qq.com', 'music.163.com', 'kugou.com', 'kuwo.cn', 'music.migu.cn', '5sing.kugou.com'] },
    { key: 'yt', name: 'YouTube', hosts: ['youtube.com', 'youtu.be'] },
    { key: 'zhihu', name: '知乎', hosts: ['zhihu.com'] },
    { key: 'x', name: 'X', hosts: ['x.com', 'twitter.com'] }
  ];

  var REVIEWS = {
    xhs: ['这篇我也刷到过，你眼光可以', '好，我点开看，看完跟你唠', '收藏了，等下慢慢读', '这段好像我们俩', '截图存下来了，别删啊'],
    douyin: ['哈哈这个我看过，笑出声了', '刷到过同款，原来你也喜欢', '这视频有点东西，等下我们一起看', '别光给我看，你演一遍'],
    bili: ['我看看，等下跟你说感想', '这个 UP 我追很久了', 'B站的东西就是耐看，一起看吧', '标题一看就不正经，点进去了'],
    weibo: ['微博上还有这种，头回见', '看完了，评论区更精彩', '你说的这条我也有印象'],
    ks: ['快手这个太接地气了', '看完心情挺好，谢谢你'],
    wx: ['公众号的长文我慢慢看', '这篇写得好，值得存'],
    music: ['这首我听了一遍，副歌还行', '放歌单里了，路上听', '你放什么我听什么'],
    yt: ['YouTube 的我得翻一下，等我', '这个频道有点东西'],
    zhihu: ['知乎的答案我看得慢，别催', '看完给你个结论'],
    x: ['外面的东西看看就好', '这个我也关注了'],
    other: ['发来了？我看看', '先存着，睡前看', '你分享的我都看', '这个我得慢慢品']
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function normUrl(u) {
    u = String(u || '').trim();
    u = u.replace(/[)\]}>,。，、；;"'”’]+$/, '');
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u.replace(/^\/+/, '');
    return u;
  }

  function detect(url) {
    var host = '';
    try { host = new URL(normUrl(url)).hostname.toLowerCase(); } catch (e) { host = String(url || '').toLowerCase(); }
    for (var i = 0; i < PLATFORMS.length; i++) {
      var p = PLATFORMS[i];
      for (var j = 0; j < p.hosts.length; j++) {
        if (host === p.hosts[j] || host.slice(-(p.hosts[j].length + 1)) === '.' + p.hosts[j]) return p;
      }
    }
    return { key: 'other', name: '链接', hosts: [] };
  }

  function hostOf(url) {
    try { return new URL(normUrl(url)).hostname.replace(/^www\./, ''); } catch (e) { return ''; }
  }

  /* ---------- 元数据 ---------- */
  function readMeta() {
    try { var o = JSON.parse(localStorage.getItem(META_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
  }
  function saveMeta(u, m) {
    var all = readMeta();
    all[normUrl(u)] = m;
    var keys = Object.keys(all);
    if (keys.length > MAX_META) {
      keys.sort(function (a, b) { return (all[a].ts || 0) - (all[b].ts || 0); });
      keys.slice(0, keys.length - MAX_META).forEach(function (k) { delete all[k]; });
    }
    try { localStorage.setItem(META_KEY, JSON.stringify(all)); } catch (e) {}
  }

  /* ---------- 面板 ---------- */
  var mask = null, urlInput = null, noteInput = null, platBox = null, sendBtn = null, tipBox = null;
  var currentPlat = null;

  function buildSheet() {
    if (mask) return;
    mask = document.createElement('div');
    mask.className = 'cx-share-mask';
    mask.id = 'cx-share-mask';
    mask.hidden = true;
    mask.innerHTML =
      '<div class="cx-share-sheet" role="dialog" aria-label="分享链接">' +
        '<div class="cx-share-head"><h3>分享给 TA</h3><button class="cx-share-x" id="cx-share-x" aria-label="关闭">✕</button></div>' +
        '<div class="cx-share-field"><label>链接</label>' +
          '<input id="cx-share-url" type="url" inputmode="url" autocomplete="off" spellcheck="false" placeholder="粘贴小红书 / 抖音 / B站 / 微博 / 音乐…的链接">' +
        '</div>' +
        '<div class="cx-share-hint">平台：<span class="cx-share-plat is-empty" id="cx-share-plat">待识别</span></div>' +
        '<div class="cx-share-field"><label>想对 TA 说点什么（可留空）</label>' +
          '<input id="cx-share-note" type="text" autocomplete="off" placeholder="比如：这个好像你 / 一起看？">' +
        '</div>' +
        '<div class="cx-share-quick"><span>小红书</span><span>抖音</span><span>B站</span><span>微博</span><span>快手</span><span>公众号</span><span>QQ音乐·网易云·酷狗</span></div>' +
        '<button class="cx-share-send" id="cx-share-do">发给 TA</button>' +
        '<p class="cx-share-tip" id="cx-share-tip">只发送链接与你自己写的一句话，不抓取对方页面的正文，也不处理加密音视频。</p>' +
      '</div>';
    document.body.appendChild(mask);

    urlInput = mask.querySelector('#cx-share-url');
    noteInput = mask.querySelector('#cx-share-note');
    platBox = mask.querySelector('#cx-share-plat');
    sendBtn = mask.querySelector('#cx-share-do');
    tipBox = mask.querySelector('#cx-share-tip');

    mask.querySelector('#cx-share-x').addEventListener('click', close);
    mask.addEventListener('click', function (e) { if (e.target === mask) close(); });
    urlInput.addEventListener('input', function () { refreshPlat(); });
    urlInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); noteInput && noteInput.focus(); } });
    noteInput.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doSend(); } });
    sendBtn.addEventListener('click', doSend);
  }

  function refreshPlat() {
    var v = (urlInput && urlInput.value || '').trim();
    if (!v) { currentPlat = null; platBox.textContent = '待识别'; platBox.classList.add('is-empty'); return; }
    currentPlat = detect(v);
    platBox.textContent = currentPlat.name;
    platBox.classList.remove('is-empty');
  }

  function open(prefill) {
    buildSheet();
    mask.hidden = false;
    if (prefill) urlInput.value = prefill;
    refreshPlat();
    if (tipBox) tipBox.textContent = '只发送链接与你自己写的一句话，不抓取对方页面的正文，也不处理加密音视频。';
    setTimeout(function () { try { urlInput.focus(); } catch (e) {} }, 120);
  }
  function close() { if (mask) mask.hidden = true; }

  function meetImUI() {
    // 见面就带一个链接进来（比如用户从别的 App 复制过来），直接预填
    try {
      var pre = sessionStorage.getItem('cx-share-pre');
      if (pre) { sessionStorage.removeItem('cx-share-pre'); setTimeout(function () { open(pre); }, 600); }
    } catch (e) {}
  }

  /* ---------- 发送 ---------- */
  function doSend() {
    var raw = (urlInput && urlInput.value || '').trim();
    if (!raw) { urlInput && urlInput.focus(); if (tipBox) tipBox.textContent = '先贴一个链接吧。'; return; }
    var url = normUrl(raw);
    var plat = detect(url);
    var note = (noteInput && noteInput.value || '').trim().slice(0, 80);
    var text = note
      ? '分享给你一个' + plat.name + '的链接：' + note + '\n' + url
      : '分享给你一个' + plat.name + '的链接\n' + url;

    saveMeta(url, { plat: plat.name, platKey: plat.key, note: note, ts: Date.now() });
    close();
    if (noteInput) noteInput.value = '';
    if (urlInput) urlInput.value = '';

    sendText(text);
    setTimeout(decorateAll, 400);
    scheduleReview(plat, note);
  }

  function sendText(text) {
    try {
      if (typeof window.chatSendMsg === 'function') { window.chatSendMsg(text); return true; }
    } catch (e) {}
    // 兜底：走输入框 + 发送按钮（真实事件）
    var input = document.getElementById('chat-input');
    var send = document.getElementById('chat-send');
    if (input && send) {
      input.textContent = text;
      try { input.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
      send.click();
      return true;
    }
    return false;
  }

  /* ---------- TA 的评价 ---------- */
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function reviewLine(plat, note) {
    var pool = REVIEWS[plat.key] || REVIEWS.other;
    var line = pick(pool);
    if (note) {
      if (Math.random() < .45) line = '「' + note + '」——' + line;
    }
    return line;
  }

  function sayReview(plat, note) {
    var text = reviewLine(plat, note);
    try {
      if (typeof window.chatAddIn === 'function') {
        window.chatAddIn(text, { follow: true, nightAllow: true });
        return true;
      }
    } catch (e) {}
    return false;
  }

  function scheduleReview(plat, note) {
    var delay = 1500 + Math.floor(Math.random() * 1600);
    setTimeout(function () { sayReview(plat, note); }, delay);
  }

  /* ---------- 把气泡改写成名片 ---------- */
  function cardHtml(meta, url) {
    var note = (meta && meta.note) || '';
    var platName = (meta && meta.plat) || '链接';
    var title = note || ('分享了一个' + platName + '的链接');
    return '<div class="cx-sc">' +
      '<div class="cx-sc-top"><span class="cx-sc-badge">' + esc(platName) + '</span>' +
      '<span class="cx-sc-title">' + esc(title) + '</span></div>' +
      '<div class="cx-sc-foot">' +
        '<span class="cx-sc-host">' + esc(hostOf(url) || '链接') + '</span>' +
        '<span class="cx-sc-act">' +
          '<button class="cx-sc-ask" type="button">让 TA 评一句</button>' +
          '<a class="cx-sc-open" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">打开原帖 ›</a>' +
        '</span>' +
      '</div>' +
    '</div>';
  }

  function decorateOne(b, url, meta) {
    var raw = document.createElement('div');
    raw.className = 'cx-sc-raw';
    while (b.firstChild) raw.appendChild(b.firstChild);
    b.appendChild(raw);
    b.insertAdjacentHTML('afterbegin', cardHtml(meta, url));
    b.classList.add('cx-share-bubble');
    b.dataset.cxShare = url;
    var ask = b.querySelector('.cx-sc-ask');
    if (ask) {
      ask.addEventListener('click', function (e) {
        e.stopPropagation();
        var plat = detect(url);
        sayReview(plat, (meta && meta.note) || '');
      });
    }
  }

  var URL_RE = /https?:\/\/[^\s<>"']+/i;

  function decorateAll() {
    var body = document.getElementById('chat-body');
    if (!body) return;
    var metas = readMeta();
    var bubbles = body.querySelectorAll('.msg-bubble');
    for (var i = 0; i < bubbles.length; i++) {
      var b = bubbles[i];
      if (b.classList.contains('cx-share-bubble')) continue;
      var t = b.textContent || '';
      if (t.indexOf('http') < 0) continue;
      var m = t.match(URL_RE);
      if (!m) continue;
      var url = normUrl(m[0]);
      var plat = detect(url);
      if (plat.key === 'other' && t.indexOf('分享给你一个') < 0) continue; // 只认自家分享，别把普通链接都改掉
      var meta = metas[url] || { plat: plat.name, platKey: plat.key, note: '', ts: 0 };
      decorateOne(b, url, meta);
    }
  }

  var dTimer = null;
  function scheduleDecorate() {
    if (dTimer) return;
    dTimer = setTimeout(function () { dTimer = null; try { decorateAll(); } catch (e) {} }, 140);
  }

  /* ---------- 装按钮 ---------- */
  var SHARE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.7 15.7 6.3M8.3 13.3l7.4 4.4"/></svg>';

  function installButton() {
    var row = document.querySelector('#page-chat .chat-input-row');
    if (!row || document.getElementById('cx-share-btn')) return !!row;
    var btn = document.createElement('button');
    btn.className = 'ch-input-btn';
    btn.id = 'cx-share-btn';
    btn.setAttribute('data-io', 'share');
    btn.title = '分享链接';
    btn.innerHTML = SHARE_ICON;
    btn.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); open(); });
    var more = document.getElementById('chat-more-btn');
    if (more && more.parentNode === row) row.insertBefore(btn, more); else row.appendChild(btn);
    return true;
  }

  function watchChatBody() {
    var body = document.getElementById('chat-body');
    if (!body) return;
    if (body.__cxShareWatch) return;
    body.__cxShareWatch = 1;
    var mo = new MutationObserver(scheduleDecorate);
    mo.observe(body, { childList: true, subtree: true });
    decorateAll();
  }

  var booted = 0;
  function boot() {
    booted++;
    installButton();
    watchChatBody();
    if (booted < 80) setTimeout(boot, 500);
    meetImUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 400); });
  } else {
    setTimeout(boot, 400);
  }

  // 对外：别处也能唤起分享面板（例如市集/朋友圈「分享到聊天」以后接这里）
  window.cxShare = {
    open: open,
    send: function (url, note) {
      open(url);
      if (note && noteInput) noteInput.value = note;
    },
    decorate: decorateAll
  };
})();


/* ===== js/chuanxun-feed.js ===== */
/* 传讯 · 朋友圈微信式改造（结构层）
   把每条 .feed-post 重排成微信朋友圈的样子：
     头像 + 昵称 / 正文 / 九宫格 / 时间行（左时间 + 右「···」）/
     「···」弹出的深色小条（赞·评论·贴纸·收藏）/ 浅灰块（点赞 + 评论）
   原来那四个按钮是 feed.js 渲染时绑好事件的，这里只是把它们搬进弹层，
   节点不重建，所以点击照旧生效；重绘（发布/点赞/评论）后由 MutationObserver 再排一遍。 */
(function () {
  if (window.__cxFeed) return;
  window.__cxFeed = 1;

  function upgrade(post) {
    if (!post || post.dataset.cxFeed) return false;
    var head = post.querySelector('.feed-head');
    var content = post.querySelector('.feed-content');
    if (!head || !content) return false;

    post.dataset.cxFeed = '1';

    /* 时间行：左时间、右「···」 */
    var meta = document.createElement('div');
    meta.className = 'cx-feed-meta';
    var timeEl = post.querySelector('.feed-time');
    if (timeEl && timeEl.parentNode && !timeEl.closest('.cx-feed-meta')) {
      timeEl.parentNode.removeChild(timeEl);
    }
    meta.appendChild(timeEl || (function () { var s = document.createElement('span'); s.className = 'feed-time'; return s; })());
    var dots = document.createElement('button');
    dots.className = 'cx-feed-dots';
    dots.type = 'button';
    dots.setAttribute('aria-label', '更多操作');
    dots.innerHTML = '<i></i><i></i><i></i>';
    meta.appendChild(dots);

    /* 弹层：把原来那排按钮搬进来 */
    var pop = document.createElement('div');
    pop.className = 'cx-feed-pop';
    var acts = post.querySelector('.feed-actions');
    if (acts) {
      while (acts.firstChild) pop.appendChild(acts.firstChild);
      acts.parentNode.removeChild(acts);
    }
    // 删除按钮原来在头像右边，也收进弹层（补一个「删除」字样，别只剩一个图标）
    var del = post.querySelector('.feed-head .feed-del');
    if (del) {
      if (!del.querySelector('.cx-del-tx')) {
        var dt = document.createElement('span');
        dt.className = 'cx-del-tx';
        dt.textContent = '删除';
        del.appendChild(dt);
      }
      pop.appendChild(del);
    }
    meta.appendChild(pop);
    // 弹层挂在 meta 里定位，避免被 .feed-content 的裁切影响
    meta.style.position = 'relative';

    // 插到正文后面（正文含九宫格与「展开全文」）
    if (content.parentNode === post) post.insertBefore(meta, content.nextSibling);
    else post.appendChild(meta);

    dots.addEventListener('click', function (e) {
      e.stopPropagation();
      var willOpen = !pop.classList.contains('open');
      closeAllPops();
      if (willOpen) { pop.classList.add('open'); dots.classList.add('on'); }
    });

    /* 点赞 + 评论合并成一块浅灰 */
    var likes = post.querySelector('.feed-likes');
    var comments = post.querySelector('.feed-comments');
    if ((likes || comments) && !post.querySelector('.cx-feed-block')) {
      var block = document.createElement('div');
      block.className = 'cx-feed-block';
      meta.parentNode.insertBefore(block, meta.nextSibling);
      if (likes) block.appendChild(likes);
      if (comments) block.appendChild(comments);
    }
    return true;
  }

  function closeAllPops(except) {
    var pops = document.querySelectorAll('.cx-feed-pop.open');
    for (var i = 0; i < pops.length; i++) {
      var p = pops[i];
      if (except && p === except) continue;
      p.classList.remove('open');
      var m = p.closest('.cx-feed-meta');
      var d = m && m.querySelector('.cx-feed-dots');
      if (d) d.classList.remove('on');
    }
  }

  function sweep() {
    var posts = document.querySelectorAll('#page-feed .feed-post, #page-feed-all .feed-post');
    for (var i = 0; i < posts.length; i++) {
      try { upgrade(posts[i]); } catch (e) {}
    }
  }

  var t = null;
  function schedule() {
    if (t) return;
    t = setTimeout(function () { t = null; sweep(); }, 120);
  }

  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest('.cx-feed-pop')) closeAllPops();
  }, true);

  function boot() {
    sweep();
    ['feed-list'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && !el.__cxFeedMo) {
        el.__cxFeedMo = 1;
        new MutationObserver(schedule).observe(el, { childList: true, subtree: true });
      }
    });
    var all = document.getElementById('page-feed-all');
    if (all && !all.__cxFeedMo) {
      all.__cxFeedMo = 1;
      new MutationObserver(schedule).observe(all, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 500); });
  } else {
    setTimeout(boot, 500);
  }
  setInterval(sweep, 2500);

  window.cxFeedSkin = { sweep: sweep };
})();


/* ===== js/chuanxun-market.js ===== */
/* 传讯 · 市集与账本打通
   心意市集每下单一笔（我送出去的），就在「记账」里自动落一条支出：
     分类「心意」/「购物」· 备注「心意市集 · 商品名」· 金额＝商品价
   只记我花钱的那一侧；TA 送我的、免费的心意（价格 0）不记。
   账本页若正开着，会就地重画一次，不用退出重进。
   商品本身由 gift-shop.js 的 DEF_GIFTS 提供（新增「书籍」分类与情侣/日常用品若干）。 */
(function () {
  if (window.__cxMarket) return;
  window.__cxMarket = 1;

  var KEY_REC = 'accounting-records';
  var KEY_CAT = 'accounting-categories';
  var DEF_EXPENSE = ['餐饮', '交通', '购物', '娱乐', '医疗', '居住', '通讯', '其他'];

  function store() { try { return window.activeStore ? window.activeStore() : null; } catch (e) { return null; } }
  function prefix() { try { return window.activePrefix ? (window.activePrefix() || '') : ''; } catch (e) { return ''; } }
  function pad(n) { return n < 10 ? '0' + n : String(n); }
  function todayStr() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function newId() { return 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function readJSON(s, k, dft) {
    try { var v = s.get(k); if (!v) return dft; var o = JSON.parse(v); return o == null ? dft : o; } catch (e) { return dft; }
  }

  function ensureCat(s) {
    // 只在本地已有分类表时追加，绝不凭空写一份默认表（避免盖掉用户自定的分类）
    try {
      var raw = s.get(KEY_CAT);
      if (!raw) return '购物';
      var c = JSON.parse(raw);
      if (!c || !Array.isArray(c.expense)) return '购物';
      if (c.expense.indexOf('心意') < 0) {
        c.expense.push('心意');
        s.set(KEY_CAT, JSON.stringify(c));
        try { if (window.idbSet) window.idbSet(prefix() + ':' + KEY_CAT, JSON.stringify(c)); } catch (e1) {}
      }
      return '心意';
    } catch (e) { return '购物'; }
  }

  function toast(msg) {
    try {
      var t = document.createElement('div');
      t.textContent = msg;
      t.className = 'cc-toast';
      document.body.appendChild(t);
      void t.offsetWidth;
      t.className = 'cc-toast show';
      setTimeout(function () { t.className = 'cc-toast'; }, 2000);
      setTimeout(function () { try { t.remove(); } catch (e) {} }, 2600);
    } catch (e) {}
  }

  function repaintAccounting() {
    try {
      var page = document.getElementById('page-accounting');
      if (!page || page.hidden) return;
      var app = document.querySelector('.app[data-app="accounting"]');
      if (app) app.click();   // 原站的记账入口本身就是「重开＋重画」，借它刷新一次
    } catch (e) {}
  }

  window.cxAccountHook = function (gift, side, wish) {
    try {
      if (side !== 'out') return;                       // TA 送我的不记我的账
      var price = Number(gift && gift.price) || 0;
      if (price <= 0) return;                           // 免费的心意（拥抱、晚安等）不记
      var s = store();
      if (!s) return;

      var recs = readJSON(s, KEY_REC, []);
      if (!Array.isArray(recs)) recs = [];

      var last = recs[recs.length - 1];
      if (last && last.src === 'market' && last.note === '心意市集 · ' + (gift.name || '') &&
          Math.abs((Date.now() - (Number(last.time) || 0))) < 3000) return;  // 双击/重入去重

      var cat = ensureCat(s);
      var rec = {
        id: newId(),
        type: 'expense',
        amount: price,
        category: cat,
        note: '心意市集 · ' + (gift.name || '礼物') + (wish ? '｜' + String(wish).slice(0, 24) : ''),
        date: todayStr(),
        time: Date.now(),
        src: 'market'
      };
      recs.push(rec);
      if (recs.length > 5000) recs = recs.slice(-5000);
      var json = JSON.stringify(recs);
      s.set(KEY_REC, json);
      try { if (window.idbSet) window.idbSet(prefix() + ':' + KEY_REC, json); } catch (e1) {}

      toast('已记一笔账：' + (gift.name || '礼物') + ' ' + price.toFixed(2));
      repaintAccounting();
    } catch (e) {}
  };
})();


/* ===== js/chuanxun-calendar.js ===== */
/* ============================================================
   传讯 · 日程与纪念日（叠在 Mochi 的日历页上）
   - 在 #page-calendar 的月历卡下面插一张「日程 · 纪念日」卡
   - 给有安排的日期格加小点 / 纪念日红框
   - 纪念日支持每年重复，日历上自动出现「第 N 年」
   只读原站的 .cal-cell[data-date] 与 #cal-grid，不改 calendar.js
   ============================================================ */
(function () {
  'use strict';
  var KEY = 'cx-schedules';
  var load = function () {
    try {
      var s = window.activeStore ? window.activeStore() : null;
      var raw = s ? s.get(KEY) : null;
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  };
  var save = function (arr) {
    try {
      var s = window.activeStore ? window.activeStore() : null;
      var raw = JSON.stringify(arr);
      if (s) s.set(KEY, raw);
      try { if (window.idbSet && window.activePrefix) window.idbSet(window.activePrefix() + ':' + KEY, raw); } catch (e) {}
    } catch (e) {}
  };
  var pad = function (n) { return n < 10 ? '0' + n : '' + n; };
  var ds = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var todayStr = function () { return ds(new Date()); };
  var parse = function (s) { var p = String(s || '').split('-'); return new Date(+p[0], (+p[1] || 1) - 1, +p[2] || 1); };
  var toast = function (t) {
    try {
      var el = document.getElementById('cc-toast');
      if (el) { el.textContent = t; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('show'); }, 2000); return; }
    } catch (e) {}
    try { if (window.toast) window.toast(t); } catch (e) {}
  };

  /* 某条安排是否落在 ds 这一天 */
  function hits(it, day) {
    if (!it || !it.date) return false;
    /* 纪念日一律按「每年」重复看待，免得存的时候没选重复就再也不出现 */
    if (it.repeat === 'year' || it.type === 'ann') {
      if (day < it.date) return false;
      return it.date.slice(5) === day.slice(5);
    }
    if (it.repeat === 'month') {
      if (day < it.date) return false;
      return it.date.slice(8) === day.slice(8);
    }
    return it.date === day;
  }
  /* 纪念日第几年（每年重复才有） */
  function annYear(it, day) {
    if (!it || (it.repeat !== 'year' && it.type !== 'ann')) return 0;
    var a = parse(it.date), b = parse(day);
    var n = b.getFullYear() - a.getFullYear();
    return n > 0 ? n : 0;
  }

  /* ---------- 装饰月历格 ---------- */
  function decorate() {
    var grid = document.getElementById('cal-grid');
    if (!grid) return;
    var list = load();
    var cells = grid.querySelectorAll('.cal-cell[data-date]');
    Array.prototype.forEach.call(cells, function (c) {
      var day = c.getAttribute('data-date');
      var on = list.filter(function (it) { return hits(it, day); });
      var hasAnn = on.some(function (it) { return it.type === 'ann'; });
      /* 先算这一格该长什么样；跟上次一样就不动 DOM——否则 MutationObserver 会自己喂自己 */
      var sig = on.length + '|' + (hasAnn ? 'a' : 'd') + '|' + on.map(function (it) { return it.type; }).join('');
      if (c._cxSig === sig) return;
      c._cxSig = sig;
      var old = c.querySelector('.cx-cal-mark');
      if (old) old.parentNode.removeChild(old);
      c.classList.remove('has-cx-sch');
      c.classList.remove('has-cx-ann');
      if (!on.length) return;
      if (hasAnn) c.classList.add('has-cx-ann');
      c.classList.add('has-cx-sch');
      var mark = document.createElement('div');
      mark.className = 'cx-cal-mark';
      on.slice(0, 3).forEach(function (it) {
        var m = document.createElement('i');
        m.className = it.type === 'ann' ? 'cx-cal-heart' : 'cx-cal-dot';
        mark.appendChild(m);
      });
      c.appendChild(mark);
    });
  }

  /* ---------- 卡片 ---------- */
  function ensureCard() {
    if (document.getElementById('cx-sch-card')) return document.getElementById('cx-sch-card');
    var anchor = document.getElementById('cal-grid-card');
    if (!anchor) return null;
    var card = document.createElement('div');
    card.className = 'cal-card glass cx-sch-card';
    card.id = 'cx-sch-card';
    card.innerHTML =
      '<div class="cx-sch-head">' +
        '<span class="cx-sch-title">日程 · 纪念日</span>' +
        '<button type="button" class="cx-sch-add" id="cx-sch-add">＋ 添加</button>' +
      '</div>' +
      '<div class="cx-sch-sub" id="cx-sch-sub">写下来的日子，到那天会在月历上亮一下</div>' +
      '<div class="cx-sch-list" id="cx-sch-list"></div>';
    anchor.parentNode.insertBefore(card, anchor.nextSibling);
    card.querySelector('#cx-sch-add').addEventListener('click', function () { openSheet(null); });
    return card;
  }

  function fmtDay(it, day) {
    var d = parse(day);
    var w = '日一二三四五六'.charAt(d.getDay());
    return { md: (d.getMonth() + 1) + '月' + d.getDate() + '日', wd: '周' + w };
  }

  function renderList() {
    var box = document.getElementById('cx-sch-list');
    var sub = document.getElementById('cx-sch-sub');
    if (!box) return;
    var list = load();
    var t = todayStr();
    if (sub) sub.textContent = list.length ? '共 ' + list.length + ' 条 · 纪念日每年自动回到日历上' : '写下来的日子，到那天会在月历上亮一下';
    box.innerHTML = '';

    var todayOn = list.filter(function (it) { return hits(it, t); });
    if (todayOn.length) {
      var td = document.createElement('div');
      td.className = 'cx-sch-today';
      td.textContent = '今天：' + todayOn.map(function (it) {
        return (it.type === 'ann' ? '纪念日 · ' : '') + it.title + (it.time ? ' ' + it.time : '');
      }).join('　·　');
      box.appendChild(td);
    }

    /* 未来 60 天的日程 */
    var rows = [];
    for (var i = 0; i < 60; i++) {
      var d = new Date(); d.setDate(d.getDate() + i);
      var day = ds(d);
      list.forEach(function (it) {
        if (it.type === 'ann') return;
        if (!hits(it, day)) return;
        rows.push({ it: it, day: day });
      });
    }
    /* 纪念日：按 MM-DD 狙击未来一年内的下一次 */
    list.forEach(function (it) {
      if (it.type !== 'ann') return;
      for (var k = 0; k < 400; k++) {
        var d = new Date(); d.setDate(d.getDate() + k);
        var day = ds(d);
        if (hits(it, day)) { rows.push({ it: it, day: day, ann: true }); break; }
      }
    });
    rows.sort(function (a, b) { return a.day < b.day ? -1 : a.day > b.day ? 1 : 0; });

    /* 已经过去的日程也留一条在列表里，别让人以为记录丢了 */
    var pastRows = [];
    list.forEach(function (it) {
      if (it.type === 'ann' || it.repeat === 'year' || it.repeat === 'month') return;
      if (it.date >= t) return;
      pastRows.push({ it: it, day: it.date, past: true });
    });
    pastRows.sort(function (a, b) { return a.day < b.day ? 1 : -1; });
    pastRows.slice(0, 4).forEach(function (r) { rows.push(r); });

    if (!rows.length) {
      var e = document.createElement('div');
      e.className = 'cx-sch-empty';
      e.textContent = '还没有安排。点右上「＋ 添加」，可以记一次见面、一个约定，也可以存一个每年都要过的日子。';
      box.appendChild(e);
      return;
    }
    rows.slice(0, 24).forEach(function (r) {
      var it = r.it;
      var f = fmtDay(it, r.day);
      var row = document.createElement('div');
      row.className = 'cx-sch-row';
      var yr = r.ann ? annYear(it, r.day) : 0;
      row.innerHTML =
        '<div class="cx-sch-date"><b>' + f.md + '</b><span>' + f.wd + '</span></div>' +
        '<div class="cx-sch-main">' +
          '<div class="cx-sch-name">' + esc(it.title) +
            '<span class="cx-sch-tag' + (it.type === 'ann' ? ' is-ann' : '') + '">' +
              (it.type === 'ann' ? (yr > 0 ? '第 ' + yr + ' 年' : '纪念日') : (r.past ? '已过' : '日程')) +
            '</span>' +
            (it.repeat === 'year' && it.type !== 'ann' ? '<span class="cx-sch-tag">每年</span>' : '') +
            (it.repeat === 'month' ? '<span class="cx-sch-tag">每月</span>' : '') +
          '</div>' +
          (it.note ? '<div class="cx-sch-note">' + esc(it.note) + '</div>' : '') +
        '</div>' +
        '<button type="button" class="cx-sch-del" data-id="' + esc(it.id) + '" title="删除">✕</button>';
      row.querySelector('.cx-sch-del').addEventListener('click', function (ev) {
        ev.stopPropagation();
        var id = this.getAttribute('data-id');
        var next = load().filter(function (x) { return x.id !== id; });
        save(next); renderAll(); toast('已删除');
      });
      row.addEventListener('click', function () { openSheet(it); });
      box.appendChild(row);
    });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- 添加/编辑面板 ---------- */
  function openSheet(edit) {
    var it = edit || { id: '', date: todayStr(), time: '', title: '', note: '', type: 'day', repeat: 'none' };
    var mask = document.getElementById('cx-sch-mask');
    if (!mask) {
      mask = document.createElement('div');
      mask.className = 'cx-sch-mask';
      mask.id = 'cx-sch-mask';
      mask.hidden = true;
      document.body.appendChild(mask);
    }
    mask.innerHTML =
      '<div class="cx-sch-sheet">' +
        '<div class="cx-sch-sheet-h">' + (edit ? '改一条安排' : '记一条安排') + '<button type="button" class="x" id="cx-sch-x">✕</button></div>' +
        '<div class="cx-sch-f"><label>哪一天</label><div class="cx-sch-dayrow"><input type="date" id="cx-sch-date"><input type="time" id="cx-sch-time"></div></div>' +
        '<div class="cx-sch-f"><label>写什么</label><input type="text" id="cx-sch-title" maxlength="26" placeholder="比如：一起去看海"></div>' +
        '<div class="cx-sch-f"><label>备注（可空）</label><textarea id="cx-sch-note" maxlength="90" placeholder="想说的话，或者要准备的东西"></textarea></div>' +
        '<div class="cx-sch-f"><label>类型</label><div class="cx-sch-chips" id="cx-sch-type">' +
          '<button type="button" class="cx-sch-chip" data-v="day">日程</button>' +
          '<button type="button" class="cx-sch-chip" data-v="ann">纪念日</button>' +
        '</div></div>' +
        '<div class="cx-sch-f"><label>重复</label><div class="cx-sch-chips" id="cx-sch-rep">' +
          '<button type="button" class="cx-sch-chip" data-v="none">不重复</button>' +
          '<button type="button" class="cx-sch-chip" data-v="year">每年</button>' +
          '<button type="button" class="cx-sch-chip" data-v="month">每月</button>' +
        '</div></div>' +
        '<button type="button" class="cx-sch-save" id="cx-sch-save">' + (edit ? '保存修改' : '记下来') + '</button>' +
      '</div>';
    mask.hidden = false;
    var $ = function (id) { return mask.querySelector('#' + id); };
    $('cx-sch-date').value = it.date || todayStr();
    $('cx-sch-time').value = it.time || '';
    $('cx-sch-title').value = it.title || '';
    $('cx-sch-note').value = it.note || '';
    var state = { type: it.type || 'day', repeat: it.repeat || (it.type === 'ann' ? 'year' : 'none') };
    var paintChips = function () {
      Array.prototype.forEach.call(mask.querySelectorAll('#cx-sch-type .cx-sch-chip'), function (b) {
        b.classList.toggle('sel', b.getAttribute('data-v') === state.type);
      });
      Array.prototype.forEach.call(mask.querySelectorAll('#cx-sch-rep .cx-sch-chip'), function (b) {
        b.classList.toggle('sel', b.getAttribute('data-v') === state.repeat);
      });
    };
    paintChips();
    Array.prototype.forEach.call(mask.querySelectorAll('.cx-sch-chip'), function (b) {
      b.addEventListener('click', function () {
        var grp = b.parentNode.id;
        var v = b.getAttribute('data-v');
        if (grp === 'cx-sch-type') { state.type = v; if (v === 'ann' && state.repeat === 'none') state.repeat = 'year'; }
        else state.repeat = v;
        paintChips();
      });
    });
    $('cx-sch-x').addEventListener('click', function () { mask.hidden = true; });
    mask.addEventListener('click', function (ev) { if (ev.target === mask) mask.hidden = true; });
    $('cx-sch-save').addEventListener('click', function () {
      var title = $('cx-sch-title').value.trim();
      var date = $('cx-sch-date').value || todayStr();
      if (!title) { try { $('cx-sch-title').focus(); } catch (e) {} toast('先写一句想记的事'); return; }
      var list = load();
      var rec = {
        id: it.id || ('cx' + Date.now().toString(36)),
        date: date,
        time: $('cx-sch-time').value || '',
        title: title,
        note: $('cx-sch-note').value.trim(),
        type: state.type,
        repeat: state.type === 'ann' ? 'year' : state.repeat
      };
      if (it.id) {
        list = list.map(function (x) { return x.id === it.id ? rec : x; });
      } else {
        list.push(rec);
      }
      save(list);
      mask.hidden = true;
      renderAll();
      toast(it.id ? '改好了' : '记下了');
      if (!it.id && window.chatAddIn && rec.type === 'ann') {
        setTimeout(function () {
          try { window.chatAddIn('你把「' + rec.title + '」记在日历上了。我也记住了，到那天会提醒你。', { follow: true, nightAllow: true }); } catch (e) {}
        }, 2600);
      }
    });
  }

  function renderAll() { try { decorate(); } catch (e) {} try { renderList(); } catch (e) {} }

  /* ---------- 挂载 ---------- */
  function mount() {
    if (!document.getElementById('page-calendar')) return;
    var ok = ensureCard();
    if (!ok) return;
    renderAll();
    var grid = document.getElementById('cal-grid');
    if (grid && !grid._cxObs) {
      var mo = new MutationObserver(function () { try { decorate(); } catch (e) {} });
      mo.observe(grid, { childList: true, subtree: true });
      grid._cxObs = mo;
    }
    var prev = document.getElementById('cal-prev'), next = document.getElementById('cal-next');
    if (prev && !prev._cxHooked) { prev.addEventListener('click', function () { setTimeout(decorate, 30); }); prev._cxHooked = 1; }
    if (next && !next._cxHooked) { next.addEventListener('click', function () { setTimeout(decorate, 30); }); next._cxHooked = 1; }
  }

  function boot() {
    try { mount(); } catch (e) {}
    document.addEventListener('contact-switched', function () { setTimeout(function () { try { mount(); renderAll(); } catch (e) {} }, 200); });
    setTimeout(function () { try { mount(); } catch (e) {} }, 1200);
    setTimeout(function () { try { mount(); renderAll(); } catch (e) {} }, 3000);
    window.cxSchedules = { list: load, reload: renderAll, open: openSheet };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();


/* ===== js/chuanxun-garden-pet.js ===== */
/* ============================================================
   传讯 · 萌宠进花园（v2：把 ZY 萌宠屋的玩法并进来）
   - 花园花圃上层放一隻宠物：黑猫是手绘 SVG，另五种用像素 emoji
   - 可换宠物（猫 / 狗 / 兔 / 狐 / 仓鼠 / 鸟）、可改名、可选性格
   - 互动：喂食 / 陪玩 / 摸摸头 / 带它走走，各自有冷却与飘心特效
   - 成长：经验到 10 / 30 进「成长期 / 成年期」，亲密度另算关系等级
   - 状态存 cx-pet（含老版本迁移），按小时自然回落
   存储：cx-pet
   ============================================================ */
(function () {
  'use strict';
  var KEY = 'cx-pet';

  var SPECIES = {
    cat:     { label: '黑猫', emoji: '🐱', desc: '安静又记仇，喜欢蹲在花旁边' },
    dog:     { label: '小狗', emoji: '🐶', desc: '你一出现它就摇尾巴' },
    rabbit:  { label: '兔子', emoji: '🐰', desc: '耳朵一动一动，怕吵' },
    fox:     { label: '小狐', emoji: '🦊', desc: '聪明，喜欢藏东西' },
    hamster: { label: '仓鼠', emoji: '🐹', desc: '腮帮子总是鼓的' },
    bird:    { label: '小鸟', emoji: '🐦', desc: '落在最高的那一格上' }
  };
  var PERSON = {
    tsundere: { label: '傲娇', lines: ['哼，刚好路过。', '才不是特意等你。', '……你来了就说一声。'] },
    clingy:   { label: '黏人', lines: ['你去哪儿我跟到哪儿。', '再待一会儿好不好。', '你一走我就数格子。'] },
    quiet:    { label: '安静', lines: ['（它只是看着你）', '……', '这里很静，很好。'] },
    foodie:   { label: '贪吃', lines: ['有没有一点点吃的。', '刚才那口太香了。', '我可以再吃一点点吗。'] }
  };
  var DEFAULT_PERSON = { cat: 'tsundere', dog: 'clingy', rabbit: 'quiet', fox: 'tsundere', hamster: 'foodie', bird: 'quiet' };

  var DEF = {
    v: 2, name: '团子', species: 'cat', person: 'tsundere',
    hunger: 72, mood: 70, love: 0, exp: 0,
    at: Date.now(), lastFed: 0, lastPlay: 0, lastWalk: 0, walks: 0
  };
  var SAYS = [
    '这畦土有点干，我替你看过了。',
    '刚才有只蝴蝶停在最上面那格。',
    '你今天来得比昨天早。',
    '我在这儿睡一会儿，别关灯。',
    '花开的时候，我想第一个告诉你。',
    '风从左边吹过来，叶子在响。',
    '我数过了，一共这么多格，一格都没荒。',
    '你要是忙，我就自己走走。'
  ];
  var SAY_HUNGRY = ['肚子有点空……', '有没有一点点吃的。', '我不吵，就是有点饿。'];
  var SAY_HAPPY = ['今天心情很好，尾巴都翘起来了。', '被你摸过的地方还暖着。'];
  var LV_NAME = ['刚认识', '有点熟了', '会跟着你走', '认你了', '黏人', '离不开了'];

  function load() {
    try {
      var s = window.activeStore ? window.activeStore() : null;
      var raw = s ? s.get(KEY) : null;
      var o = raw ? JSON.parse(raw) : null;
      if (!o || typeof o !== 'object') return Object.assign({}, DEF);
      var out = Object.assign({}, DEF, o);
      if (!SPECIES[out.species]) out.species = 'cat';
      if (!PERSON[out.person]) out.person = DEFAULT_PERSON[out.species] || 'tsundere';
      return out;
    } catch (e) { return Object.assign({}, DEF); }
  }
  function save(o) {
    try {
      var s = window.activeStore ? window.activeStore() : null;
      var raw = JSON.stringify(o);
      if (s) s.set(KEY, raw);
      try { if (window.idbSet && window.activePrefix) window.idbSet(window.activePrefix() + ':' + KEY, raw); } catch (e) {}
    } catch (e) {}
  }
  function decay(o) {
    var h = Math.max(0, (Date.now() - (o.at || Date.now())) / 3600000);
    var slow = o.person === 'quiet' ? 0.8 : 1;
    o.hunger = Math.max(0, Math.round((o.hunger == null ? 72 : o.hunger) - h * 4 * slow));
    o.mood = Math.max(0, Math.round((o.mood == null ? 70 : o.mood) - h * 2.2 * slow));
    o.at = Date.now();
    return o;
  }
  function lvOf(love) {
    if (love >= 120) return 5;
    if (love >= 80) return 4;
    if (love >= 45) return 3;
    if (love >= 20) return 2;
    if (love >= 6) return 1;
    return 0;
  }
  function stageOf(exp) {
    if (exp >= 30) return { name: '成年期', next: 0 };
    if (exp >= 10) return { name: '成长期', next: 30 - exp };
    return { name: '幼年期', next: 10 - exp };
  }
  function toast(t) {
    try {
      var el = document.getElementById('cc-toast');
      if (el) { el.textContent = t; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('show'); }, 2000); return; }
    } catch (e) {}
    try { if (window.toast) window.toast(t); } catch (e) {}
  }

  var petEl = null, bubEl = null, timer = null;

  function spriteHTML(sp) {
    if (sp === 'cat') {
      return '<svg viewBox="0 0 64 60" fill="none">' +
        '<ellipse cx="30" cy="40" rx="15" ry="12" fill="#111"/>' +
        '<path class="cx-tail" d="M44 42c7-1 11-6 10-12" stroke="#111" stroke-width="3.4" stroke-linecap="round"/>' +
        '<circle cx="26" cy="24" r="11.5" fill="#111"/>' +
        '<path d="M16 16l-2-9 9 5z" fill="#111"/><path d="M36 16l3-9-9 5z" fill="#111"/>' +
        '<circle cx="22" cy="23" r="1.7" fill="#fff"/><circle cx="31" cy="23" r="1.7" fill="#fff"/>' +
        '<path d="M26 28c1.2 1 2.4 1 3.6 0" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>' +
        '<path d="M11 24h-8M12 27l-7 2M41 24h8M40 27l7 2" stroke="#111" stroke-width="1.4" stroke-linecap="round" opacity=".55"/>' +
      '</svg>';
    }
    var sp2 = SPECIES[sp] || SPECIES.cat;
    return '<span class="cx-pet-emo">' + sp2.emoji + '</span>';
  }

  function ensurePet() {
    var grid = document.getElementById('garden-grid');
    if (!grid) return null;
    var o = load();
    if (petEl && grid.contains(petEl)) {
      var holder = petEl.querySelector('.cx-pet-body');
      if (holder && holder.getAttribute('data-sp') !== o.species) {
        holder.innerHTML = spriteHTML(o.species);
        holder.setAttribute('data-sp', o.species);
        petEl.setAttribute('data-sp', o.species);
      }
      return petEl;
    }
    petEl = document.createElement('div');
    petEl.className = 'cx-pet';
    petEl.setAttribute('data-sp', o.species);
    petEl.innerHTML =
      '<div class="cx-pet-body" data-sp="' + o.species + '">' + spriteHTML(o.species) + '</div>' +
      '<div class="cx-pet-bub"></div>';
    grid.appendChild(petEl);
    bubEl = petEl.querySelector('.cx-pet-bub');
    return petEl;
  }

  function say(t, ms) {
    if (!bubEl) { var pe = document.querySelector('.cx-pet'); if (pe) bubEl = pe.querySelector('.cx-pet-bub'); }
    if (!bubEl) return;
    bubEl.textContent = t;
    bubEl.classList.add('show');
    clearTimeout(bubEl._t);
    bubEl._t = setTimeout(function () { bubEl.classList.remove('show'); }, ms || 2600);
  }

  /* 飘一颗心 / 星 / 食物 */
  function effect(sym) {
    var pe = document.querySelector('.cx-pet');
    if (!pe) return;
    var s = document.createElement('span');
    s.className = 'cx-pet-fx';
    s.textContent = sym || '❤';
    s.style.left = (36 + Math.random() * 28) + '%';
    pe.appendChild(s);
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 1500);
  }

  var pos = { x: 50, y: 46 };
  function walk(forced) {
    if (!petEl) return;
    var r = function (a, b) { return a + Math.random() * (b - a); };
    pos = { x: r(16, 84), y: r(24, 82) };
    petEl.style.left = pos.x + '%';
    petEl.style.top = pos.y + '%';
    petEl.classList.add('is-walk');
    petEl.classList.remove('is-sit');
    setTimeout(function () {
      if (!petEl) return;
      petEl.classList.remove('is-walk');
      petEl.classList.add('is-sit');
      var o = decay(load());
      o.walks = (o.walks || 0) + 1;
      if (forced) o.exp = (o.exp || 0) + 1;
      save(o);
      if (o.hunger < 30 && Math.random() < 0.55) say(SAY_HUNGRY[Math.floor(Math.random() * SAY_HUNGRY.length)]);
      else if (o.mood > 82 && Math.random() < 0.4) say(SAY_HAPPY[0]);
      else if (forced) say((PERSON[o.person] || PERSON.tsundere).lines[0]);
      else if (Math.random() < 0.34) say(SAYS[Math.floor(Math.random() * SAYS.length)]);
      refreshCard();
    }, 3500);
  }
  function startWalk() {
    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      var page = document.getElementById('page-garden');
      if (page && page.hidden) return;
      if (!petEl) return;
      walk(false);
    }, 8200 + Math.random() * 3000);
    walk(false);
  }

  /* ---------- 卡片 ---------- */
  function paint(o) {
    var lv = lvOf(o.love);
    var st = stageOf(o.exp || 0);
    var sp = SPECIES[o.species] || SPECIES.cat;
    var pn = (PERSON[o.person] || PERSON.tsundere).label;
    var h = document.getElementById('cx-pet-hunger');
    var m = document.getElementById('cx-pet-mood');
    if (h) h.style.width = o.hunger + '%';
    if (m) m.style.width = o.mood + '%';
    var hn = document.getElementById('cx-pet-hunger-n');
    var mn = document.getElementById('cx-pet-mood-n');
    if (hn) hn.textContent = o.hunger + '%';
    if (mn) mn.textContent = o.mood + '%';
    var lvEl = document.getElementById('cx-pet-lv');
    if (lvEl) lvEl.textContent = LV_NAME[lv];
    var stEl = document.getElementById('cx-pet-stage');
    if (stEl) stEl.textContent = st.name;
    var spEl = document.getElementById('cx-pet-kind');
    if (spEl) spEl.textContent = sp.emoji + ' ' + sp.label + ' · ' + pn;
    var nm = document.getElementById('cx-pet-name');
    if (nm && nm.value !== o.name) nm.value = o.name;
    var sp2 = document.getElementById('cx-pet-say');
    if (sp2) sp2.textContent = o.hunger < 30 ? '它有点饿了' : o.mood < 30 ? '它今天蔫蔫的' : '它在园子里';
    var tip = document.getElementById('cx-pet-tip');
    if (tip) {
      tip.textContent = '亲密度 ' + o.love + ' · 经验 ' + (o.exp || 0) +
        (st.next ? '（再攒 ' + st.next + ' 点进下一段）' : '（已经是成年期）') +
        ' · 在花园里走过 ' + (o.walks || 0) + ' 趟';
    }
  }
  function refreshCard() {
    var o = decay(load()); paint(o);
  }

  function ensureCard() {
    if (document.getElementById('cx-pet-card')) return;
    var page = document.getElementById('page-garden');
    var stats = document.getElementById('garden-stats');
    var grid = document.getElementById('garden-grid');
    var host = (page && page.querySelector('.garden-scroll')) ||
      (stats && stats.parentNode) || (grid && grid.parentNode) || null;
    if (!host) return;
    var card = document.createElement('div');
    card.className = 'cx-pet-card';
    card.id = 'cx-pet-card';
    card.innerHTML =
      '<div class="cx-pet-head">' +
        '<input class="cx-pet-name" id="cx-pet-name" maxlength="8" value="团子" title="改名">' +
        '<span class="cx-pet-stage" id="cx-pet-stage">幼年期</span>' +
        '<span class="cx-pet-lv" id="cx-pet-lv">刚认识</span>' +
        '<span class="cx-pet-say" id="cx-pet-say">它在园子里</span>' +
      '</div>' +
      '<div class="cx-pet-kind" id="cx-pet-kind">🐱 黑猫 · 傲娇</div>' +
      '<div class="cx-pet-bars">' +
        '<div class="cx-pet-bar"><div class="k"><span>饱食</span><span id="cx-pet-hunger-n">72%</span></div><div class="t"><div class="f" id="cx-pet-hunger" style="width:72%"></div></div></div>' +
        '<div class="cx-pet-bar is-mood"><div class="k"><span>心情</span><span id="cx-pet-mood-n">70%</span></div><div class="t"><div class="f" id="cx-pet-mood" style="width:70%"></div></div></div>' +
      '</div>' +
      '<div class="cx-pet-btns">' +
        '<button type="button" class="cx-pet-btn is-main" id="cx-pet-feed">喂它吃点</button>' +
        '<button type="button" class="cx-pet-btn" id="cx-pet-play">陪它玩</button>' +
        '<button type="button" class="cx-pet-btn" id="cx-pet-pat">摸摸头</button>' +
        '<button type="button" class="cx-pet-btn" id="cx-pet-walkout">带它走走</button>' +
      '</div>' +
      '<div class="cx-pet-tip" id="cx-pet-tip"></div>' +
      '<div class="cx-pet-more"><button type="button" class="cx-pet-link" id="cx-pet-switch">换一只 / 改性格</button></div>';
    var anchor = stats || grid;
    if (anchor && anchor.parentNode === host && anchor.nextSibling) host.insertBefore(card, anchor.nextSibling);
    else host.appendChild(card);

    card.querySelector('#cx-pet-name').addEventListener('change', function () {
      var o = decay(load()); o.name = (this.value || '团子').trim().slice(0, 8) || '团子'; save(o); paint(o); toast('以后就叫它「' + o.name + '」');
    });
    card.querySelector('#cx-pet-feed').addEventListener('click', function () {
      var o = decay(load());
      if (Date.now() - (o.lastFed || 0) < 20000) { say('刚吃过，等我歇一会儿。'); toast('它 20 秒前才吃过'); return; }
      o.lastFed = Date.now();
      var gain = o.person === 'foodie' ? 30 : 26;
      o.hunger = Math.min(100, o.hunger + gain);
      o.mood = Math.min(100, o.mood + 6);
      o.love += 3; o.exp = (o.exp || 0) + 2;
      save(o); paint(o); effect('🍖');
      say('好吃。谢谢你。'); toast('饱食 +' + gain + ' · 经验 +2');
      if (petEl) petEl.classList.add('is-sit');
    });
    card.querySelector('#cx-pet-play').addEventListener('click', function () {
      var o = decay(load());
      if (Date.now() - (o.lastPlay || 0) < 15000) { toast('它还想再喘口气'); return; }
      o.lastPlay = Date.now();
      o.mood = Math.min(100, o.mood + 22);
      o.hunger = Math.max(0, o.hunger - 4);
      o.love += 4; o.exp = (o.exp || 0) + 3;
      save(o); paint(o); effect('✨');
      say('追着线头跑了两圈。'); toast('心情 +22 · 经验 +3');
      walk(true);
    });
    card.querySelector('#cx-pet-pat').addEventListener('click', function () {
      var o = decay(load());
      var extra = o.person === 'clingy' ? 2 : 1;
      o.mood = Math.min(100, o.mood + 8);
      o.love += extra; o.exp = (o.exp || 0) + 1;
      save(o); paint(o); effect('❤');
      say(o.species === 'cat' ? '呼噜。' : '唔……好舒服。'); toast('亲密度 +' + extra);
    });
    card.querySelector('#cx-pet-walkout').addEventListener('click', function () {
      var o = decay(load());
      if (Date.now() - (o.lastWalk || 0) < 12000) { toast('刚走过一圈，让它歇会儿'); return; }
      if (o.mood < 30) { say('今天不太想动，可以改天吗。'); toast('它心情太低，先陪它玩一会儿'); return; }
      o.lastWalk = Date.now();
      o.mood = Math.min(100, o.mood + 5);
      o.hunger = Math.max(0, o.hunger - 3);
      o.love += 2; o.exp = (o.exp || 0) + 4;
      save(o); paint(o);
      toast('带它绕了一圈花圃 · 经验 +4');
      walk(true);
    });
    card.querySelector('#cx-pet-switch').addEventListener('click', openSwitch);
  }

  /* ---------- 换一只 / 改性格 ---------- */
  var sw = null;
  function openSwitch() {
    var o = decay(load());
    if (!sw) {
      sw = document.createElement('div');
      sw.className = 'cx-pet-sheet';
      sw.id = 'cx-pet-sheet';
      document.body.appendChild(sw);
      sw.addEventListener('click', function (ev) { if (ev.target === sw) sw.classList.remove('is-open'); });
    }
    var keys = Object.keys(SPECIES);
    sw.innerHTML =
      '<div class="cx-pet-sheet-box">' +
        '<div class="cx-pet-sheet-h"><span>换一只 / 改性格</span><button type="button" id="cx-ps-x">✕</button></div>' +
        '<div class="cx-ps-label">养哪一只</div>' +
        '<div class="cx-ps-grid" id="cx-ps-grid">' +
          keys.map(function (k) {
            return '<button type="button" class="cx-ps-item' + (o.species === k ? ' on' : '') + '" data-sp="' + k + '">' +
              '<span class="e">' + SPECIES[k].emoji + '</span><span class="n">' + SPECIES[k].label + '</span>' +
              '<span class="d">' + SPECIES[k].desc + '</span></button>';
          }).join('') +
        '</div>' +
        '<div class="cx-ps-label">什么性格</div>' +
        '<div class="cx-ps-chips" id="cx-ps-person">' +
          Object.keys(PERSON).map(function (k) {
            return '<button type="button" class="cx-ps-chip' + (o.person === k ? ' on' : '') + '" data-p="' + k + '">' + PERSON[k].label + '</button>';
          }).join('') +
        '</div>' +
        '<div class="cx-ps-label">叫什么</div>' +
        '<input type="text" class="cx-ps-name" id="cx-ps-name" maxlength="8" value="' + (o.name || '团子') + '">' +
        '<div class="cx-pet-tip" style="margin:8px 0 12px">换种类会把亲密度留在新的它身上；想重新养一只，就在下面重置。</div>' +
        '<div class="cx-ps-row">' +
          '<button type="button" id="cx-ps-reset">重新养一只</button>' +
          '<button type="button" class="is-main" id="cx-ps-save">就这样</button>' +
        '</div>' +
      '</div>';
    var pickSp = o.species, pickP = o.person;
    var $ = function (id) { return sw.querySelector('#' + id); };
    $('cx-ps-grid').addEventListener('click', function (ev) {
      var b = ev.target.closest('.cx-ps-item'); if (!b) return;
      pickSp = b.getAttribute('data-sp');
      Array.prototype.forEach.call(sw.querySelectorAll('.cx-ps-item'), function (el) { el.classList.toggle('on', el === b); });
      pickP = DEFAULT_PERSON[pickSp] || 'tsundere';
      Array.prototype.forEach.call(sw.querySelectorAll('.cx-ps-chip'), function (el) { el.classList.toggle('on', el.getAttribute('data-p') === pickP); });
      if (!$('cx-ps-name').value || $('cx-ps-name').value === (o.name || '')) $('cx-ps-name').value = o.name || '团子';
    });
    $('cx-ps-person').addEventListener('click', function (ev) {
      var b = ev.target.closest('.cx-ps-chip'); if (!b) return;
      pickP = b.getAttribute('data-p');
      Array.prototype.forEach.call(sw.querySelectorAll('.cx-ps-chip'), function (el) { el.classList.toggle('on', el === b); });
    });
    $('cx-ps-x').addEventListener('click', function () { sw.classList.remove('is-open'); });
    $('cx-ps-reset').addEventListener('click', function () {
      var fresh = Object.assign({}, DEF, { species: pickSp, person: pickP, name: ($('cx-ps-name').value || '团子').trim().slice(0, 8) || '团子' });
      save(fresh); sw.classList.remove('is-open');
      petEl = null;
      var old = document.querySelector('.cx-pet'); if (old && old.parentNode) old.parentNode.removeChild(old);
      mount(); toast('从今天开始，重新养一只');
    });
    $('cx-ps-save').addEventListener('click', function () {
      var st = decay(load());
      st.species = pickSp; st.person = pickP;
      st.name = ($('cx-ps-name').value || st.name || '团子').trim().slice(0, 8) || '团子';
      save(st); sw.classList.remove('is-open');
      ensurePet(); paint(st); toast('它记住了：' + SPECIES[pickSp].label + ' · ' + PERSON[pickP].label);
    });
    sw.classList.add('is-open');
  }

  function mount() {
    var page = document.getElementById('page-garden');
    if (!page) return;
    var p = ensurePet();
    ensureCard();
    if (p) { refreshCard(); if (!timer) startWalk(); }
  }

  function boot() {
    try { mount(); } catch (e) {}
    document.addEventListener('contact-switched', function () { setTimeout(function () { try { mount(); } catch (e) {} }, 300); });
    setTimeout(function () { try { mount(); } catch (e) {} }, 1500);
    setTimeout(function () { try { mount(); } catch (e) {} }, 3600);
    document.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('.app[data-app="garden"]') : null;
      if (a) setTimeout(function () { try { mount(); } catch (e) {} }, 260);
    }, true);
    setInterval(function () {
      try {
        var page = document.getElementById('page-garden');
        if (!page || page.hidden) return;
        if (!document.querySelector('.cx-pet') || !document.getElementById('cx-pet-card')) mount();
      } catch (e) {}
    }, 2000);
    window.cxPet = { state: load, refresh: refreshCard, say: say, switchPet: openSwitch, species: SPECIES };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();


/* ===== js/chuanxun-memocard.js ===== */
/* ============================================================
   传讯 · 纪念卡
   open({title, kind, lines[], note, date, cards[]}) → 浮层：预览 + 存图片 + 收进纪念册 + 发给 TA
   卡片画在 canvas 上：米色纸、双线框、宋体标题、底部署名与印章
   纪念册存 localStorage: cx-memo-cards
   ============================================================ */
(function () {
  'use strict';
  var ALBUM = 'cx-memo-cards';
  var KINDS = ['纪念卡', '分享卡', '珍藏卡', '塔罗牌', '意象'];
  var box = null, cfg = null, canvas = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(t) {
    try {
      var el = document.getElementById('cc-toast');
      if (el) { el.textContent = t; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('show'); }, 2000); return; }
    } catch (e) {}
    try { if (window.toast) window.toast(t); } catch (e) {}
  }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function today() { var d = new Date(); return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate()); }

  /* ---------- 画卡 ---------- */
  function wrap(ctx, text, maxW) {
    var out = [], line = '';
    var chars = String(text || '').split('');
    for (var i = 0; i < chars.length; i++) {
      var test = line + chars[i];
      if (ctx.measureText(test).width > maxW && line) { out.push(line); line = chars[i]; }
      else line = test;
    }
    if (line) out.push(line);
    return out;
  }

  function draw(c) {
    var W = 760, H = 1040;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');

    /* 纸底 */
    var paper = g.createLinearGradient(0, 0, W, H);
    paper.addColorStop(0, '#fdfaf2');
    paper.addColorStop(0.55, '#f8f2e4');
    paper.addColorStop(1, '#f2ead8');
    g.fillStyle = paper;
    g.fillRect(0, 0, W, H);

    /* 纸纹：极轻的点点 */
    g.fillStyle = 'rgba(140,120,90,.05)';
    for (var i = 0; i < 1400; i++) {
      var x = Math.random() * W, y = Math.random() * H;
      g.fillRect(x, y, 1, 1);
    }

    /* 双线框 */
    g.strokeStyle = 'rgba(72,62,46,.55)';
    g.lineWidth = 2;
    g.strokeRect(34, 34, W - 68, H - 68);
    g.strokeStyle = 'rgba(72,62,46,.24)';
    g.lineWidth = 1;
    g.strokeRect(46, 46, W - 92, H - 92);

    /* 顶部小字 */
    g.textAlign = 'center';
    g.fillStyle = 'rgba(90,78,58,.62)';
    g.font = '400 15px "Songti SC","Noto Serif SC",serif';
    var top = '传　讯　·　' + (c.kind || '纪念卡');
    g.fillText(spaced(top), W / 2, 108);

    /* 小装饰 */
    g.fillStyle = 'rgba(90,78,58,.5)';
    g.font = '400 20px serif';
    g.fillText('✦', W / 2, 148);

    /* 标题 */
    g.fillStyle = '#2b2419';
    g.font = '600 40px "Songti SC","Noto Serif SC",serif';
    var titleLines = wrap(g, c.title || '无题', W - 170).slice(0, 2);
    var ty = 214;
    titleLines.forEach(function (t) { g.fillText(t, W / 2, ty); ty += 54; });

    /* 分隔线 */
    var ly = ty + 6;
    g.strokeStyle = 'rgba(72,62,46,.35)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(W / 2 - 150, ly);
    g.lineTo(W / 2 - 18, ly);
    g.moveTo(W / 2 + 18, ly);
    g.lineTo(W / 2 + 150, ly);
    g.stroke();
    g.fillStyle = 'rgba(90,78,58,.6)';
    g.font = '400 13px serif';
    g.fillText('❖', W / 2, ly + 5);

    /* 正文（每行一条） */
    var y = ly + 60;
    g.textAlign = 'left';
    (c.lines || []).slice(0, 8).forEach(function (ln) {
      g.fillStyle = '#3b3327';
      g.font = '400 22px "Songti SC","Noto Serif SC",serif';
      var ls = wrap(g, '· ' + ln, W - 190).slice(0, 2);
      ls.forEach(function (t) { g.fillText(t, 96, y); y += 34; });
      y += 10;
      if (y > H - 340) return;
    });

    /* 心得 / 总述 */
    if (c.note) {
      y += 8;
      g.fillStyle = 'rgba(70,60,45,.72)';
      g.font = 'italic 400 21px "Songti SC","Noto Serif SC",serif';
      wrap(g, c.note, W - 210).slice(0, 6).forEach(function (t) { g.fillText(t, 104, y); y += 34; });
    }

    /* 底部日期 */
    g.textAlign = 'right';
    g.fillStyle = 'rgba(80,68,50,.6)';
    g.font = '400 18px "Songti SC",serif';
    g.fillText(c.date || today(), W - 96, H - 104);

    /* 印章 */
    var sx = 132, sy = H - 138, r = 34;
    g.beginPath();
    g.arc(sx, sy, r, 0, Math.PI * 2);
    g.strokeStyle = 'rgba(150,52,44,.62)';
    g.lineWidth = 3;
    g.stroke();
    g.fillStyle = 'rgba(150,52,44,.82)';
    g.textAlign = 'center';
    g.font = '500 30px "Songti SC","Noto Serif SC",serif';
    g.fillText('传', sx, sy + 11);

    /* 牌名 / 意象（左下角小字） */
    if (c.cards && c.cards.length) {
      g.textAlign = 'left';
      g.fillStyle = 'rgba(80,68,50,.5)';
      g.font = '400 15px "Songti SC",serif';
      g.fillText(c.cards.join(' · '), 96, H - 96);
    }
    return cv;
  }
  function spaced(s) { return s.split('').join(' '); }

  /* ---------- 面板 ---------- */
  function ensureBox() {
    if (box) return box;
    box = document.createElement('div');
    box.className = 'cx-mc';
    box.id = 'cx-mc';
    box.hidden = true;
    box.innerHTML =
      '<div class="cx-mc-box">' +
        '<div class="cx-mc-h">纪念卡<button type="button" class="x" id="cx-mc-x">✕</button></div>' +
        '<img class="cx-mc-prev" id="cx-mc-prev" alt="纪念卡预览">' +
        '<div class="cx-mc-chips" id="cx-mc-chips"></div>' +
        '<div class="cx-mc-f"><label>标题</label><input id="cx-mc-title" maxlength="22"></div>' +
        '<div class="cx-mc-f"><label>写在卡上的话（一行一条）</label><textarea id="cx-mc-lines" rows="3"></textarea></div>' +
        '<div class="cx-mc-f"><label>心得</label><textarea id="cx-mc-note" rows="2"></textarea></div>' +
        '<div class="cx-mc-f"><label>日期</label><input id="cx-mc-date" maxlength="14"></div>' +
        '<div class="cx-mc-btns">' +
          '<button type="button" class="is-main" id="cx-mc-save">保存图片</button>' +
          '<button type="button" id="cx-mc-album">收进纪念册</button>' +
          '<button type="button" id="cx-mc-send">发给 TA</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(box);

    box.querySelector('#cx-mc-x').addEventListener('click', function () { box.hidden = true; });
    box.addEventListener('click', function (ev) { if (ev.target === box) box.hidden = true; });
    ['#cx-mc-title', '#cx-mc-lines', '#cx-mc-note', '#cx-mc-date'].forEach(function (sel) {
      box.querySelector(sel).addEventListener('input', function () { refresh(); });
    });
    box.querySelector('#cx-mc-chips').addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('.cx-mc-chip') : null;
      if (!b) return;
      cfg.kind = b.getAttribute('data-k');
      paintChips();
      refresh();
    });
    box.querySelector('#cx-mc-save').addEventListener('click', function () { saveImage(); });
    box.querySelector('#cx-mc-album').addEventListener('click', function () { saveAlbum(); });
    box.querySelector('#cx-mc-send').addEventListener('click', function () { sendToChat(); });
    return box;
  }

  function paintChips() {
    var host = box.querySelector('#cx-mc-chips');
    host.innerHTML = KINDS.map(function (k) {
      return '<button type="button" class="cx-mc-chip' + (k === cfg.kind ? ' sel' : '') + '" data-k="' + k + '">' + k + '</button>';
    }).join('');
  }

  function readForm() {
    cfg.title = box.querySelector('#cx-mc-title').value.trim() || '无题';
    cfg.lines = box.querySelector('#cx-mc-lines').value.split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
    cfg.note = box.querySelector('#cx-mc-note').value.trim();
    cfg.date = box.querySelector('#cx-mc-date').value.trim() || today();
  }

  function refresh() {
    readForm();
    canvas = draw(cfg);
    box.querySelector('#cx-mc-prev').src = canvas.toDataURL('image/png');
  }

  function saveImage() {
    try {
      var cv = draw(cfg);
      var a = document.createElement('a');
      a.download = '纪念卡-' + (cfg.title || '无题').replace(/[\\/:*?"<>|]/g, '') + '.png';
      a.href = cv.toDataURL('image/png');
      document.body.appendChild(a); a.click(); a.remove();
      toast('图片已保存');
    } catch (e) { toast('保存失败：' + ((e && e.message) || '')); }
  }

  function saveAlbum() {
    try {
      var arr = JSON.parse(localStorage.getItem(ALBUM) || '[]');
      arr.unshift({ id: 'm' + Date.now().toString(36), title: cfg.title, kind: cfg.kind, note: cfg.note, lines: cfg.lines, cards: cfg.cards || [], date: cfg.date, time: Date.now() });
      localStorage.setItem(ALBUM, JSON.stringify(arr.slice(0, 80)));
      toast('已收进纪念册（第 ' + arr.length + ' 张）');
    } catch (e) { toast('纪念册写不进去，可能空间不足'); }
  }

  function sendToChat() {
    var t = '『' + cfg.title + '』\n' + cfg.lines.join('\n') + (cfg.note ? '\n\n' + cfg.note : '') + '\n-- ' + cfg.date;
    try { if (window.chatSendMsg) window.chatSendMsg(t); toast('已发到聊天'); box.hidden = true; }
    catch (e) { toast('没发出去'); }
  }

  function open(c) {
    ensureBox();
    cfg = {
      title: (c && c.title) || '无题',
      kind: (c && c.kind) || '纪念卡',
      lines: (c && c.lines) || [],
      note: (c && c.note) || '',
      date: (c && c.date) || today(),
      cards: (c && c.cards) || []
    };
    if (KINDS.indexOf(cfg.kind) < 0) cfg.kind = '纪念卡';
    box.hidden = false;
    box.querySelector('#cx-mc-title').value = cfg.title;
    box.querySelector('#cx-mc-lines').value = cfg.lines.join('\n');
    box.querySelector('#cx-mc-note').value = cfg.note;
    box.querySelector('#cx-mc-date').value = cfg.date;
    paintChips();
    refresh();
  }

  window.cxMemoCard = { open: open, draw: draw, album: function () { try { return JSON.parse(localStorage.getItem(ALBUM) || '[]'); } catch (e) { return []; } } };
})();


/* ===== js/chuanxun-tarot.js ===== */
/* ============================================================
   传讯 · 电子抽牌（塔罗）
   1) 一叠牌背朝上摊在淡紫牌阵里，指尖点哪张翻哪张（图二那种）
   2) 也可以「让 TA 替我抽」——TA 一张一张地替你拿，抽完给你一句
   3) 抽完出解读：每张的位置、牌名、正逆、关键词、一句话；末尾给一段总述
   4) 解读可以发给 TA，也可以做成纪念卡（交给 chuanxun-memocard.js）
   牌面是 CSS 画的，不依赖任何图片；22 张大阿卡纳
   ============================================================ */
(function () {
  'use strict';
  var MEMO_ALBUM = 'cx-memo-cards';

  /* num, 名, 英, 字, 正位[关键词, 一句话], 逆位[关键词, 一句话] */
  var DECK = [
    [0, '愚者', 'The Fool', '✦', ['开始', '什么都可以从头来一次，先抬脚再说。'], ['犹疑', '不是不敢走，是还没想好要去哪，所以先别急着走。']],
    [1, '魔术师', 'The Magician', '✧', ['动手', '手上其实已经有东西了，缺的只是开始用它。'], ['空转', '想得比做得多，力气花在准备上，迟迟没落到地上。']],
    [2, '女祭司', 'The High Priestess', '☾', ['直觉', '心里那个没说出口的答案，往往比推理更准。'], ['自我怀疑', '你听见了，但不肯信；再问一次自己就好。']],
    [3, '皇后', 'The Empress', '❀', ['滋养', '这段关系现在是活的，浇水就长，别停。'], ['耗损', '一直在给，忘了自己也要吃一口饭。']],
    [4, '皇帝', 'The Emperor', '⚑', ['秩序', '把话说清楚，把边界立起来，反而更稳。'], ['僵持', '太想控制结果，两个人都绷着。']],
    [5, '教皇', 'The Hierophant', '✚', ['承诺', '有些事需要一个明确的说法，而不是默契。'], ['拘束', '被「应该怎样」绑住了，真实的感受被排在后面。']],
    [6, '恋人', 'The Lovers', '♡', ['选择', '这是一次心甘情愿的靠近，不是被推着走。'], ['摇摆', '两边都想要，所以两边都没抓住。']],
    [7, '战车', 'The Chariot', '➹', ['向前', '只要方向一致，这段路能推得很快。'], ['散劲', '两个人朝两个方向用力，越使劲越原地。']],
    [8, '力量', 'Strength', '❦', ['温柔的力量', '不用赢，慢慢来，反而是你在主导。'], ['硬撑', '把委屈咽下去了，但身体知道。']],
    [9, '隐者', 'The Hermit', '☼', ['独处', '需要一点只属于自己的安静，这不是疏远。'], ['封闭', '躲得太久了，灯该往外照一点。']],
    [10, '命运之轮', 'Wheel of Fortune', '◎', ['转动', '局面正在变，不用你推，它自己会转。'], ['卡住', '同一个循环又转回来了，这次要换个动作。']],
    [11, '正义', 'Justice', '⚖', ['对等', '把秤摆平：你给多少，也要拿到多少。'], ['失衡', '一直在心里算账，说明有句话还没说。']],
    [12, '倒吊人', 'The Hanged Man', '⌛', ['换个角度', '停一下不是浪费，倒过来看会清楚很多。'], ['白等', '这份等待里，有些是自己不肯放手。']],
    [13, '死神', 'Death', '✜', ['结束与新生', '有一段落要收尾了，收好才好往前走。'], ['拖着', '该结束的一直没结束，所以新的进不来。']],
    [14, '节制', 'Temperance', '≈', ['调和', '两种节奏兑在一起，刚好是可以长久的速度。'], ['过与不及', '一边太满一边太空，需要往中间挪一点。']],
    [15, '恶魔', 'The Devil', '⛓', ['束缚', '有个习惯或念头把你拴住了，先看清绳子的样子。'], ['松绑', '绳结已经在松，你比想象中自由。']],
    [16, '塔', 'The Tower', '⚡', ['崩塌', '有些东西碎了，碎的其实是本来就不稳的部分。'], ['余震', '最响的那一下过去了，现在在收拾。']],
    [17, '星星', 'The Star', '✩', ['希望', '很轻但很真的好消息，正在慢慢靠近。'], ['失望', '期待落空了一次，不等于以后都落空。']],
    [18, '月亮', 'The Moon', '☽', ['不安', '看不清的时候，先别做决定，等雾散。'], ['雾散', '担心的事有一半不会发生，天亮就知道了。']],
    [19, '太阳', 'The Sun', '☀', ['明朗', '可以大大方方地高兴，这份好是真的。'], ['迟到的晴', '光还在，只是被云挡了一会儿。']],
    [20, '审判', 'Judgement', '✉', ['回应', '有个声音在叫你，值得认真答一次。'], ['回避', '听见了却装没听见，心里会一直响。']],
    [21, '世界', 'The World', '❖', ['完成', '这一圈走完了，可以好好庆祝一下。'], ['差一步', '只差最后一点收尾，别停在这儿。']]
  ];
  var SPREAD = {
    1: ['此刻'],
    3: ['过去', '现在', '未来'],
    5: ['现况', '阻碍', '根源', '建议', '结果']
  };

  var state = { n: 3, picked: [], cards: [], by: 'me', q: '' };
  var root = null, fanEl = null, rowEl = null, hintEl = null, mainBtn = null, readEl = null;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function toast(t) {
    try {
      var el = document.getElementById('cc-toast');
      if (el) { el.textContent = t; el.classList.add('show'); clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('show'); }, 2000); return; }
    } catch (e) {}
    try { if (window.toast) window.toast(t); } catch (e) {}
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function taName() {
    try { return (window.chatPartnerName && window.chatPartnerName()) || 'TA'; } catch (e) { return 'TA'; }
  }

  /* ---------- 建 DOM ---------- */
  function build() {
    if (root) return root;
    root = document.createElement('div');
    root.className = 'cx-tarot';
    root.id = 'cx-tarot';
    root.hidden = true;
    root.innerHTML =
      '<div class="cx-t-head">' +
        '<div class="cx-t-title">指尖抽牌<small>TAROT · 电子牌阵</small></div>' +
        '<button type="button" class="cx-t-x" id="cx-t-close">✕</button>' +
      '</div>' +
      '<div class="cx-t-modes" id="cx-t-modes">' +
        '<button type="button" class="cx-t-mode" data-n="1">一张</button>' +
        '<button type="button" class="cx-t-mode sel" data-n="3">三张</button>' +
        '<button type="button" class="cx-t-mode" data-n="5">五张</button>' +
        '<button type="button" class="cx-t-mode" id="cx-t-album-btn" style="margin-left:auto">纪念册</button>' +
      '</div>' +
      '<div class="cx-t-stage">' +
        '<div class="cx-t-fan" id="cx-t-fan"></div>' +
        '<div class="cx-t-read" id="cx-t-read" hidden></div>' +
        '<div class="cx-t-album" id="cx-t-album" hidden></div>' +
      '</div>' +
      '<div class="cx-t-row" id="cx-t-row"></div>' +
      '<div class="cx-t-foot">' +
        '<input class="cx-t-q" id="cx-t-q" maxlength="40" placeholder="想问的事（可以不写，写一句更容易落定）">' +
        '<div class="cx-t-btns">' +
          '<button type="button" class="cx-t-btn is-main" id="cx-t-main">请先抽 3 张</button>' +
          '<button type="button" class="cx-t-btn" id="cx-t-ta">让 ' + esc(taName()) + ' 替我抽</button>' +
        '</div>' +
        '<div class="cx-t-hint" id="cx-t-hint">牌背朝上，点哪张翻哪张 · 也可以让 ' + esc(taName()) + ' 替你选</div>' +
      '</div>';
    document.body.appendChild(root);
    fanEl = root.querySelector('#cx-t-fan');
    rowEl = root.querySelector('#cx-t-row');
    hintEl = root.querySelector('#cx-t-hint');
    mainBtn = root.querySelector('#cx-t-main');
    readEl = root.querySelector('#cx-t-read');

    root.querySelector('#cx-t-close').addEventListener('click', function () {
      root.hidden = true;
      state = { n: 3, picked: [], cards: [], by: 'me', q: '' };
    });
    Array.prototype.forEach.call(root.querySelectorAll('#cx-t-modes .cx-t-mode[data-n]'), function (b) {
      b.addEventListener('click', function () {
        var n = +b.getAttribute('data-n');
        if (n === state.n) return;
        setMode(n);
      });
    });
    root.querySelector('#cx-t-album-btn').addEventListener('click', function () { showAlbum(); });
    mainBtn.addEventListener('click', function () {
      if (state.picked.length < state.n) {
        hint('还差 ' + (state.n - state.picked.length) + ' 张，点牌背翻一张');
        return;
      }
      showReading();
    });
    root.querySelector('#cx-t-ta').addEventListener('click', function () { taPick(); });
    return root;
  }

  function hint(t) { if (hintEl) hintEl.textContent = t; }
  function setMode(n) {
    state.n = n;
    Array.prototype.forEach.call(root.querySelectorAll('#cx-t-modes .cx-t-mode[data-n]'), function (b) {
      b.classList.toggle('sel', +b.getAttribute('data-n') === n);
    });
    resetFan();
  }

  function faceHTML(c, rev) {
    return '<div class="cx-t-face">' +
      '<div class="num">' + (c[0] < 10 ? '0' + c[0] : c[0]) + '</div>' +
      '<div class="gl">' + c[3] + '</div>' +
      '<div class="nm">' + c[1] + '</div>' +
      '<div class="og">' + c[2] + '</div>' +
    '</div>';
  }

  function resetFan() {
    state.picked = [];
    state.cards = [];
    if (readEl) readEl.hidden = true;
    if (mainBtn) mainBtn.textContent = '请先抽 ' + state.n + ' 张';
    hint('牌背朝上，点哪张翻哪张 · 也可以让 ' + taName() + ' 替你选');
    /* 洗牌：每次开牌都重新洗 */
    var pool = DECK.slice();
    for (var i = pool.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
    state.cards = pool;
    var total = 7;
    fanEl.innerHTML = '';
    for (var k = 0; k < total; k++) {
      var c = pool[k];
      var rev = Math.random() < 0.42;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cx-t-card';
      btn.setAttribute('data-i', k);
      btn.style.transform = 'translateX(' + ((k - (total - 1) / 2) * 58) + 'px) rotate(' + ((k - (total - 1) / 2) * 5) + 'deg) translateY(' + (Math.abs(k - (total - 1) / 2) * 9) + 'px)';
      btn.style.zIndex = String(10 + k);
      btn.innerHTML = '<div class="cx-t-back"></div>' + faceHTML(c, rev) + (rev ? '<div class="cx-t-revflag" hidden></div>' : '');
      btn._card = c; btn._rev = rev;
      btn.addEventListener('click', function () { onTap(this); });
      fanEl.appendChild(btn);
    }
    renderSlots();
  }

  function renderSlots() {
    var pos = SPREAD[state.n] || SPREAD[3];
    rowEl.innerHTML = '';
    pos.forEach(function (p, i) {
      var slot = document.createElement('div');
      slot.className = 'cx-t-slot';
      var drawn = state.picked[i];
      slot.innerHTML = '<div class="mini' + (drawn ? ' filled' : '') + '">' +
        (drawn ? '<div class="cx-t-face">' +
            '<div class="num">' + (drawn.card[0] < 10 ? '0' + drawn.card[0] : drawn.card[0]) + '</div>' +
            '<div class="gl">' + drawn.card[3] + '</div>' +
            '<div class="nm">' + drawn.card[1] + (drawn.rev ? ' · 逆' : '') + '</div>' +
          '</div>' : esc(p)) +
        '</div><div class="lbl">' + esc(p) + '</div>';
      rowEl.appendChild(slot);
    });
  }

  function onTap(btn) {
    if (state.by === 'ta') { hint('这一把由 ' + taName() + ' 在替你抽，等它抽完'); return; }
    if (state.picked.length >= state.n) { hint('这一局已经抽满了，点「开始解读」或换个张数'); return; }
    take(btn, false);
  }
  function take(btn, byTa) {
    if (!btn || btn.classList.contains('is-picked')) return;
    if (state.picked.length >= state.n) return;
    var card = btn._card, rev = btn._rev;
    btn.classList.add('is-flip');
    if (rev) btn.classList.add('is-rev');
    setTimeout(function () {
      btn.classList.add('is-picked');
      state.picked.push({ card: card, rev: rev });
      renderSlots();
      var left = state.n - state.picked.length;
      if (left > 0) {
        hint(byTa ? taName() + ' 抽走了「' + card[1] + '」，还差 ' + left + ' 张' : '翻开「' + card[1] + '」，还差 ' + left + ' 张');
      } else {
        if (mainBtn) mainBtn.textContent = '开始解读';
        hint(byTa ? taName() + ' 抽满了 ' + state.n + ' 张，点「开始解读」' : '牌已抽满，点「开始解读」');
      }
    }, 460);
  }

  function taPick() {
    if (state.by === 'ta') return;
    if (state.picked.length >= state.n) { hint('已经满了，直接点「开始解读」'); return; }
    state.by = 'ta';
    hint(taName() + ' 正在洗牌，替你挑…');
    var step = function () {
      if (state.picked.length >= state.n) {
        state.by = 'me';
        var names = state.picked.map(function (p) { return p.card[1] + (p.rev ? '（逆）' : ''); }).join('、');
        if (window.chatAddIn) {
          try { window.chatAddIn('我替你抽了：' + names + '。你先看看，回头我把话说清楚。', { follow: true, nightAllow: true }); } catch (e) {}
        }
        return;
      }
      var remain = Array.prototype.slice.call(fanEl.querySelectorAll('.cx-t-card:not(.is-picked):not(.is-flip)'));
      if (!remain.length) { state.by = 'me'; return; }
      var b = pick(remain);
      take(b, true);
      setTimeout(step, 1150);
    };
    setTimeout(step, 700);
  }

  function posName(i) { var p = SPREAD[state.n] || SPREAD[3]; return p[i] || ('第 ' + (i + 1) + ' 张'); }

  function buildReading() {
    var lines = state.picked.map(function (p, i) {
      var c = p.card;
      var m = p.rev ? c[5] : c[4];
      return { pos: posName(i), name: c[1], rev: p.rev, kw: m[0], line: m[1] };
    });
    var revN = lines.filter(function (l) { return l.rev; }).length;
    var upN = lines.length - revN;
    var sum = '';
    if (state.n === 1) {
      sum = '只有一张牌，它说的就是此刻最要紧的那件事：' + lines[0].kw + '。' + (lines[0].rev ? '逆位提醒你，别把它反过来用。' : '正位，顺着它走就行。');
    } else {
      sum = '这组牌里正位 ' + upN + ' 张、逆位 ' + revN + ' 张。';
      if (revN === 0) sum += '全是正位，事情正在顺着你的意思往前，别自己给自己加阻力。';
      else if (upN === 0) sum += '全是逆位，不是坏，是提醒：现在推不动，先把自己理顺。';
      else sum += '有顺有涩，重点不在好坏，在「哪一步该等、哪一步该说」。';
      if (state.n >= 3) sum += ' ' + lines[lines.length - 1].pos + '落在「' + lines[lines.length - 1].name + '」，' + lines[lines.length - 1].line;
      if (state.n === 5) sum += ' 建议那张是「' + lines[3].name + '」——' + lines[3].line;
    }
    return { lines: lines, sum: sum };
  }

  function readingText(r) {
    var t = '「' + (state.q || '此刻想问的事') + '」\n';
    r.lines.forEach(function (l) {
      t += l.pos + '｜' + l.name + (l.rev ? '（逆位）' : '（正位）') + '：' + l.kw + '。' + l.line + '\n';
    });
    t += '\n' + r.sum;
    return t;
  }

  function showReading() {
    var r = buildReading();
    state.reading = r;
    var byTxt = state.by === 'ta' ? '这一局是 ' + taName() + ' 替你抽的' : '这一局是你自己抽的';
    readEl.innerHTML =
      '<h3>' + esc(state.q || '此刻的牌面') + '</h3>' +
      '<div class="who">' + esc(state.n + ' 张牌 · ' + byTxt) + ' · ' + new Date().toLocaleDateString('zh-CN') + '</div>' +
      r.lines.map(function (l) {
        return '<div class="cx-t-line"><span class="pos">' + esc(l.pos) + '</span><b>' + esc(l.name) +
          (l.rev ? '（逆）' : '（正）') + '</b> · ' + esc(l.kw) + '<br>' + esc(l.line) + '</div>';
      }).join('') +
      '<div class="cx-t-sum">' + esc(r.sum) + '</div>' +
      '<div class="cx-t-acts">' +
        '<button type="button" class="is-main" id="cx-t-send">发给 ' + esc(taName()) + '</button>' +
        '<button type="button" id="cx-t-memo">存成纪念卡</button>' +
        '<button type="button" id="cx-t-again">再抽一次</button>' +
      '</div>';
    readEl.hidden = false;
    if (fanEl) fanEl.style.opacity = '.12';
    readEl.querySelector('#cx-t-send').addEventListener('click', function () {
      try {
        if (window.chatSendMsg) window.chatSendMsg(readingText(r));
      } catch (e) { toast('没能发出去'); }
      setTimeout(function () {
        try { if (window.chatAddIn) window.chatAddIn('牌我看了。' + r.lines[0].line, { follow: true, nightAllow: true }); } catch (e) {}
      }, 2200);
      var ov = root; ov.hidden = true;
    });
    readEl.querySelector('#cx-t-memo').addEventListener('click', function () {
      if (window.cxMemoCard && window.cxMemoCard.open) {
        window.cxMemoCard.open({
          title: state.q || '此刻的牌面',
          kind: '塔罗',
          lines: r.lines.map(function (l) { return l.pos + ' · ' + l.name + (l.rev ? '（逆）' : '（正）') + ' — ' + l.kw; }),
          note: r.sum,
          cards: state.picked.map(function (p) { return p.card[1] + (p.rev ? '逆' : '正'); })
        });
      } else { toast('纪念卡模块还没载入'); }
    });
    readEl.querySelector('#cx-t-again').addEventListener('click', function () {
      readEl.hidden = true;
      if (fanEl) fanEl.style.opacity = '1';
      state.picked = [];
      state.cards = [];
      resetFan();
    });
  }

  /* ---------- 纪念册 ---------- */
  function albumLoad() {
    try { return JSON.parse(localStorage.getItem(MEMO_ALBUM) || '[]'); } catch (e) { return []; }
  }
  function showAlbum() {
    var box = root.querySelector('#cx-t-album');
    var list = albumLoad();
    box.innerHTML = '<h3>纪念册 · ' + list.length + ' 张</h3>' +
      (list.length ? '<div class="grid">' + list.map(function (c, i) {
        return '<button type="button" class="item" data-i="' + i + '"><b>' + esc(c.title || '无题') + '</b>' +
          '<i>' + esc(c.date || '') + ' · ' + esc(c.kind || '纪念') + '</i><br>' + esc((c.note || '').slice(0, 46)) + '</button>';
      }).join('') + '</div>' : '<div style="font-size:12.5px;color:#8f86a6;line-height:1.9">还没有纪念卡。抽完牌点「存成纪念卡」，或者在聊天里把某句话做成卡，都会收在这里。</div>');
    box.hidden = false;
    Array.prototype.forEach.call(box.querySelectorAll('.item'), function (b) {
      b.addEventListener('click', function () {
        var c = list[+b.getAttribute('data-i')];
        if (window.cxMemoCard && window.cxMemoCard.open) window.cxMemoCard.open(c);
      });
    });
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'cx-t-btn';
    close.style.marginTop = '14px';
    close.textContent = '收起';
    close.addEventListener('click', function () { box.hidden = true; });
    box.appendChild(close);
  }

  function open() {
    build();
    resetFan();
    root.hidden = false;
  }

  /* ---------- 入口：占卜页头部 ---------- */
  function mountEntry() {
    var head = document.querySelector('#page-divine .chat-head');
    if (!head || document.getElementById('cx-t-entry')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'cx-t-entry';
    b.className = 'cx-t-entry';
    b.textContent = '🎴 电子抽牌';
    b.addEventListener('click', function (ev) { ev.stopPropagation(); open(); });
    head.appendChild(b);
    /* 顺手留一个「纪念卡」入口：不抽牌也能把某句话做成卡 */
    var mb = document.createElement('button');
    mb.type = 'button';
    mb.className = 'cx-t-entry';
    mb.style.marginLeft = '6px';
    mb.textContent = '✉ 纪念卡';
    mb.addEventListener('click', function (ev) {
      ev.stopPropagation();
      if (window.cxMemoCard && window.cxMemoCard.open) {
        window.cxMemoCard.open({ title: '这一页，留给你', kind: '纪念卡', lines: [], note: '' });
      }
    });
    head.appendChild(mb);
  }

  function boot() {
    try { mountEntry(); } catch (e) {}
    setTimeout(function () { try { mountEntry(); } catch (e) {} }, 1500);
    setTimeout(function () { try { mountEntry(); } catch (e) {} }, 3200);
    document.addEventListener('click', function (ev) {
      var a = ev.target && ev.target.closest ? ev.target.closest('.app[data-app="divination"]') : null;
      if (a) setTimeout(function () { try { mountEntry(); } catch (e) {} }, 300);
    }, true);
    window.cxTarot = { open: open, album: albumLoad };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
