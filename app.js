/* Naengsu Studio · Micro web tool 08
 * 2027 Deep Work & Pomodoro Session Log (A4)
 * 100% client-side: no network requests, no cookies, no tracking.
 */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var LS_KEY = 'naengsu-deep-work-08-v1';
  var MAX_TAGS = 8;
  var MAX_SESSIONS = 120;
  var MAX_DISTRACTIONS = 300;
  var MAX_NOTE = 48;
  var TAG_COLORS = ['#4f6248', '#9a7434', '#984a53', '#4a6a7a', '#6a5a8a', '#3f7a6a', '#8a5a3a', '#5a6a8a'];
  var PRESETS = {
    pomodoro: { f: 25, r: 5 },
    deep: { f: 50, r: 10 },
    ultradian: { f: 90, r: 20 }
  };
  var MODES = ['pomodoro', 'deep', 'ultradian', 'custom'];
  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WEEKDAYS = {
    en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    ko: ['월', '화', '수', '목', '금', '토', '일']
  };

  var uidSeq = 0;
  function makeId() {
    uidSeq += 1;
    return 'd' + uidSeq.toString(36) + Math.random().toString(36).slice(2, 6);
  }

  /* ============================================================
   *  Small helpers
   * ============================================================ */
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function trimStr(v) { return (v == null ? '' : String(v)).trim(); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function fill(tpl, map) {
    return String(tpl == null ? '' : tpl).replace(/\{(\w+)\}/g, function (m, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? String(map[k]) : m;
    });
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function localDateStr(d) {
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function todayStr() { return localDateStr(new Date()); }
  function parseDateStr(s) {
    var p = String(s || '').split('-');
    var y = parseInt(p[0], 10), m = parseInt(p[1], 10), d = parseInt(p[2], 10);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  }
  function addDays(dateStr, delta) {
    var d = parseDateStr(dateStr) || new Date();
    return localDateStr(new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta));
  }
  function weekDates() {
    var now = new Date();
    var diffToMon = (now.getDay() + 6) % 7;
    var mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMon);
    var out = [];
    for (var i = 0; i < 7; i++) out.push(localDateStr(new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i)));
    return out;
  }
  function fmtToday(lang) {
    var d = new Date();
    if (lang === 'ko') return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
    return MONTHS_EN[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
  }
  function fmtShortDate(dateStr, lang) {
    var d = parseDateStr(dateStr);
    if (!d) return dateStr || '';
    if (lang === 'ko') return (d.getMonth() + 1) + '/' + d.getDate();
    return MONTHS_EN[d.getMonth()] + ' ' + d.getDate();
  }
  function fmtHHMM(d) { return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function fmtClock(sec) {
    var s = Math.max(0, Math.ceil(num(sec)));
    var m = Math.floor(s / 60);
    return pad2(m) + ':' + pad2(s % 60);
  }
  function fmtDur(min, lang) {
    var m = Math.max(0, Math.round(num(min)));
    if (lang === 'ko') {
      if (m < 60) return m + '분';
      var h = Math.floor(m / 60), r = m % 60;
      return h + '시간' + (r ? ' ' + r + '분' : '');
    }
    if (m < 60) return m + ' min';
    var h2 = Math.floor(m / 60), r2 = m % 60;
    return h2 + 'h' + (r2 ? ' ' + r2 + 'm' : '');
  }
  function fmtStreak(n, lang) {
    var k = Math.max(0, Math.round(num(n)));
    if (lang === 'ko') return k + '일';
    return k + ' d';
  }

  /* ============================================================
   *  i18n dictionary
   * ============================================================ */
  var DICT = {
    /* ---------------------------------------------------------- EN */
    en: {
      ui: {
        'meta.title': '2027 Deep Work & Pomodoro Timer — Free A4 Session Log — Naengsu Studio',
        'meta.desc': 'Free in-browser Pomodoro and deep-work timer: 25/5, 50/10, 90/20 or custom presets, a Web Audio chime, session tags with automatic focus totals per project, a today and weekly bar chart, and a distraction Top 3 — print one A4 sheet, export JSON & CSV. EN / 한국어. No sign-up.',

        'band.text': 'Launch Special — 50% Off Naengsu Studio Guides',
        'band.codePrefix': 'Code',
        'band.auto': 'auto-applied',

        'nav.build': 'Timer & log',
        'nav.resources': 'More',
        'nav.hub': 'Hub ↗',
        'nav.langAria': 'Language',

        'hero.eyebrow': 'Naengsu Studio · Free micro tool 08',
        'hero.title': 'Protect the hour. <em>Log every session.</em>',
        'hero.lede': 'A calm Pomodoro and deep-work timer that runs entirely in your browser: pick 25/5, 50/10, 90/20 or your own lengths, tag the session, and the page logs the minutes by project, draws your week, and tallies what keeps pulling you away. The chime is generated with the Web Audio API — no audio files, no accounts, no network. Print one clean A4 sheet or export JSON and CSV.',
        'hero.pill1': '25/5 · 50/10 · 90/20 · custom',
        'hero.pill2': 'Chime ON/OFF — Web Audio API',
        'hero.pill3': 'Tags, focus totals & weekly bar chart',
        'hero.pill4': 'Distraction Top 3',
        'hero.pill5': 'EN / 한 toggle',
        'hero.pill6': 'A4 print · JSON · CSV',
        'hero.cta1': 'Open the timer',

        'ed.kicker': '01 — Deep work timer',
        'ed.title': 'One block of focus. <em>A week you can see.</em>',
        'ed.sub': 'Pick a timer preset or type your own lengths, tag the next session and type a focus goal. Press Start: the countdown chimes when the focus block ends and logs its minutes under the tag; then the break starts on its own. Every session feeds the weekly chart, the per-tag totals and the distraction Top 3 on the A4 sheet.',

        'step.profile': '1 · Session profile',
        'f.goalLabel': 'Focus goal',
        'f.optional': 'optional',
        'f.goalPh': 'e.g., Write the 2027 Q1 plan',
        'f.targetLabel': 'Daily focus target (minutes)',
        'f.targetNote': 'Used for the “today vs target” progress on the timer and on the sheet.',

        'step.presets': '2 · Timer preset',
        'pre.pomoName': '25 / 5 · Classic Pomodoro',
        'pre.pomoBlurb': '25 min focus · 5 min break',
        'pre.deepName': '50 / 10 · Deep work',
        'pre.deepBlurb': '50 min focus · 10 min break',
        'pre.ultraName': '90 / 20 · Ultradian',
        'pre.ultraBlurb': '90 min focus · 20 min break',
        'pre.customName': 'Custom',
        'pre.customBlurb': 'Your own focus & break length',
        'ed.focusLabel': 'Focus (minutes)',
        'ed.breakLabel': 'Break (minutes)',
        'ed.lengthHint': 'Pick a preset or type your own lengths. Changing the lengths resets the timer to the start of a focus block.',

        'step.tags': '3 · Session tag & project',
        'ed.addTag': '+ Add tag',
        'ed.tagHint': 'Pick one tag for the next session. Focus minutes are summed per tag on the sheet.',
        'tag.namePh': 'Tag name',
        'tag.selectAria': 'Use tag {name} for the next session',
        'tag.delAria': 'Delete tag {name}',
        'tag.delTitle': 'Delete',

        'step.sessions': '4 · Session log',
        'ed.sessionCount': '{n} sessions',
        'ed.addSession': '+ Log a session',
        'ed.sampleDay': 'Load sample day',
        'ed.sessionsHint': 'A finished focus timer logs its minutes automatically. Add one by hand if you focused offline.',
        'ed.sessionEmpty': 'No sessions yet. Start the timer or log one by hand.',
        'session.delAria': 'Delete session at {time}',
        'session.delTitle': 'Delete',

        'step.distractions': '5 · Distraction log',
        'ed.distractionPh': 'e.g., Phone ping',
        'ed.addDistraction': '+ Log',
        'ed.distractionHint': 'Log what pulled your attention. The top 3 are tallied automatically on the sheet.',
        'ed.distractionEmpty': 'No distractions logged yet.',
        'dist.removeAria': 'Remove one “{label}”',
        'dist.removeTitle': 'Remove one',

        'ed.reset': 'Reset',
        'ed.resetAsk': 'Clear every session, tag and distraction and start again?',
        'ed.resetToast': 'Cleared.',
        'ed.saved': 'Saved automatically',
        'ed.savedAt': 'Saved · {time}',

        'prev.kicker': 'Live preview',
        'prev.meta': '{n} sessions today · {t} · week {w}',
        'prev.exportJson': 'Export JSON',
        'prev.exportCsv': 'Export CSV',
        'prev.print': '🖨️ Print / Save as PDF',

        'timer.kicker': 'Pomodoro timer',
        'timer.start': '▶ Start',
        'timer.pause': '⏸ Pause',
        'timer.reset': '↺ Reset',
        'timer.soundOn': '🔔 Sound ON',
        'timer.soundOff': '🔕 Sound OFF',
        'timer.statusReady': 'Ready',
        'timer.statusRunning': 'Running',
        'timer.statusPaused': 'Paused',
        'timer.phaseFocus': 'Focus',
        'timer.phaseBreak': 'Break',
        'timer.todayLabel': 'Today’s focus',
        'timer.todaySub': 'of {t} target · {p}%',
        'timer.meta': '{f} / {b} · Tag: {tag} · {n} sessions today',
        'timer.statSessions': 'today',
        'timer.statWeek': 'this week',
        'timer.statStreak': 'streak',
        'timer.nowLabel': 'Now',
        'timer.nextBreak': 'Next: break · {m} min',
        'timer.nextFocus': 'Next: focus · {m} min',
        'timer.nowNoGoal': 'No focus goal yet — type one above.',
        'timer.breakNow': 'Break time — stand up and look far away.',

        'stats.title': 'At a glance',
        'stats.today': 'Today',
        'stats.week': 'This week',
        'stats.streak': 'Streak',
        'stats.note': 'Focus minutes counted by local date. Your target and every session are saved only in this browser.',

        'how.title': 'How to use it',
        'how.step1': 'Pick a preset (25/5, 50/10, 90/20 or custom) and type a focus goal, a daily target and the tag for this session.',
        'how.step2': 'Press ▶ Start. The countdown runs in this tab; Pause, Reset and the 🔔 Sound switch are always one click away.',
        'how.step3': 'When focus ends the chime rings and the minutes are logged under the tag; the break starts on its own.',
        'how.step4': 'Log what pulled you away, watch the Top 3 fill in, then print one A4 sheet or export JSON / CSV.',
        'how.tip': 'Keep this tab open while the timer runs. The chime is generated with the Web Audio API — no audio file, no network call. Everything is saved only in this browser.',

        'done.title': 'Session done. Now protect the week.',
        'done.sub': 'The 2027 All-in-One Productivity & AI Master Bundle collects six calm systems in one ZIP — $39 → $19.50 with LAUNCH50 — and the free Monday Reset pack pairs nicely with this timer: a 20-minute reset, weekly timeblock and 3-line meeting wrap.',
        'done.cta1': 'All-in-One Bundle · $19.50 →',
        'done.cta2': 'Free Monday Reset pack →',

        'toast.preset': 'Timer preset: {name}',
        'toast.tagMax': 'Up to 8 tags.',
        'toast.tagDeleted': 'Tag deleted.',
        'toast.sessionAdded': 'Session logged · {m}',
        'toast.sessionDeleted': 'Session deleted.',
        'toast.distAdded': 'Distraction logged.',
        'toast.distDeleted': 'Removed one.',
        'toast.sampleLoaded': 'Sample day loaded — edit anything.',
        'toast.sessionLogged': 'Focus session logged · {m}',
        'toast.breakOver': 'Break over — ready for the next focus.',
        'toast.soundOn': 'Sound on — chime tested.',
        'toast.soundOff': 'Sound off.',

        'sheet.title': '2027 Deep Work & Session Log',
        'sheet.tool': 'TOOL 08 · NAENGSU STUDIO',
        'sheet.goalLabel': 'Focus goal',
        'sheet.goalPh': 'No focus goal set',
        'sheet.dateLabel': 'Date',
        'sheet.targetLabel': 'Daily target',
        'sheet.kpiToday': 'Today',
        'sheet.kpiWeek': 'This week',
        'sheet.kpiSessions': 'Sessions today',
        'sheet.kpiStreak': 'Streak',
        'sheet.subline': 'Daily target {target} · {today} logged ({pct}%) · {count} sessions today · average session {avg}',
        'sheet.weekTitle': 'This week',
        'sheet.weekNote': '{start} – {end} · minutes',
        'sheet.weekAria': 'Weekly focus minutes bar chart',
        'sheet.weekTarget': 'target {t}',
        'sheet.tagTitle': 'Focus by tag',
        'sheet.tagNote': 'cumulative',
        'sheet.distTitle': 'Top distractions',
        'sheet.distNote': '{n} logged',
        'sheet.distNone': 'No distractions logged yet — nice.',
        'sheet.logTitle': 'Session log',
        'sheet.logNoteLatest': 'latest {n} of {total}',
        'sheet.logNoteAll': '{n} sessions',
        'sheet.logEmpty': 'No sessions yet — start the timer or add one by hand.',
        'sheet.colTag': 'Tag',
        'sheet.colSessions': 'Sessions',
        'sheet.colFocus': 'Focus',
        'sheet.colShare': 'Share',
        'sheet.colNo': '#',
        'sheet.colDate': 'Date',
        'sheet.colStart': 'Start',
        'sheet.colMin': 'Min',
        'sheet.colNote': 'Focus goal / note',
        'sheet.total': 'Total',
        'sheet.untagged': 'No tag',
        'sheet.foot': 'Free Deep Work & Pomodoro Session Log · stays in this browser',
        'sheet.swipe': 'Swipe the table sideways →',
        'sheet.none': 'No sessions yet — run the timer to fill this in.',

        'res.kicker': '02 — Keep going',
        'res.title': 'Free to use. <em>Quiet extras</em> if you want more.',
        'res.sub': 'Everything below is a real, live Naengsu Studio item: the other free browser tools 01–07, two free Gumroad starters ($0+), the 2027 Meeting & Decision OS guide and the All-in-One bundle at 50% off with LAUNCH50, the Etsy 7th listing at USD 8.90, two live books on Amazon, and the NaengsuStudio Etsy shop.',
        'res.freeTitle': 'Free tools & starters',
        'res.paidTitle': 'Guides · 50% off',
        'res.paidPill': '50% off',
        'res.booksTitle': 'Books & shop',
        'res.amazonHead': 'Live · 2',
        'res.amazonSub': 'Kindle eBook · Paperback',
        'res.viewAmazon': 'View on Amazon',
        'res.etsyHead': 'Live · 7',
        'res.etsySub': 'printable PDF planners & digital packs',
        'res.etsyNote': 'Printable 2027 planners, digital sticker packs and wallpaper sets live in the same shop — one Share & Save link, no middlemen.',
        'res.viewEtsy': 'View on Etsy',
        'res.viewEtsyShop': 'Visit the Etsy shop',
        'book.am1meta': '50 prompts for reports, proposals, strategy & meetings',
        'book.am2meta': '134 pages · US Letter 8.5 × 11 · ASIN B0HX4LBDPH',
        'book.et7meta': '14 pages · A4 · PDF + 3 CSV templates',
        'cta.tool': 'Open the free tool',
        'cta.pack': 'Get the free pack',

        'free1.badge': 'Hub · All in one',
        'free1.title': 'Naengsu Studio 2027 Hub',
        'free1.desc': 'Every free tool, guide, planner and store link on one calm page.',
        'free1.cta': 'Open the hub',
        'free2.badge': 'Free tool 01 · EN / 한',
        'free2.title': '2027 AI Prompt Builder & Weekly Checklist',
        'free2.desc': 'Build work prompts and print a one-page weekly focus sheet.',
        'free3.badge': 'Free tool 02 · EN / 한',
        'free3.title': '2027 Habit & Goal Tracker — A4 PDF',
        'free3.desc': 'Weekly, monthly and 12-week habit sheets with a live A4 preview and JSON / CSV export.',
        'free4.badge': 'Free tool 03 · EN / 한',
        'free4.title': '2027 Weekly Timeblock & Meeting 3-Line Summary',
        'free4.desc': 'Block the week 08:00–20:00 and wrap any meeting in three lines — one-page A4 PDF.',
        'free5.badge': 'Free tool 04 · EN / 한',
        'free5.title': 'Work Email & Polite Decline Generator',
        'free5.desc': 'Six work situations and four tones — a ready-to-send subject and body in 10 seconds, printed as a clean A4 letter.',
        'free6.badge': 'Free tool 05 · EN / 한',
        'free6.title': '90-Day Goal & OKR Roadmap',
        'free6.desc': 'A 90-day quarter, 3 objectives × 3 key results, a 12-week Gantt matrix and one-page A4 print.',
        'free7.badge': 'Free tool 06 · EN / 한',
        'free7.title': '2027 Subscription Audit & Savings Calculator',
        'free7.desc': 'List every subscription, see monthly and annual spend, savings and category share on one A4 page.',
        'free8.badge': 'Free tool 07 · EN / 한',
        'free8.title': '2027 Meeting Cost & Agenda Timer',
        'free8.desc': 'Price the hour: cost per meeting, per month and per year, a live per-second timer and a timeboxed agenda.',
        'free9.badge': 'Gumroad · $0+ · Free starter',
        'free9.title': '2027 Monday Reset & 3-Line Meeting Summary Pack',
        'free9.desc': 'A 12-page A4 printable: a 20-minute Monday reset, weekly timeblock, 3-line meeting summary and 5 AI prompts.',
        'free10.badge': 'Gumroad · $0+ · Free starter',
        'free10.title': '2027 90-Day OKR & Quarterly Review Pack',
        'free10.desc': 'A 10-page A4 printable: 90-day OKR setup, 12-week Gantt matrix, weekly check-in log and Day 90 retrospective.',

        'paid.osFlag': 'Featured guide · 50% OFF',
        'paid.osSub': '16-page A4 PDF + 3 CSV templates + 5 AI prompts · English',
        'paid.osDesc': 'A 16-page A4 meeting system: a 30-day meeting audit, meeting cost calculator, timeboxed agendas, a decision log, 3-line summaries and 3 CSV templates — the paper half of the habit this timer starts.',
        'paid.osCta': 'Get the Meeting OS',
        'paid.bundleSub': '6 systems in one ZIP · $63 value · English',
        'paid.bundleDesc': 'The whole shelf in one download: the 2027 planner, 30 AI prompts, Second Brain life OS, Executive AI Prompt Bible, the AI writing guide and the planner sticker pack — $39 → $19.50.',
        'paid.bundleCta': 'Get the bundle',
        'paid.etsyFlag': 'Etsy listing · 7th',
        'paid.etsySub': '14-page A4 PDF + 3 CSV templates · USD 8.90 · instant download',
        'paid.etsyDesc': 'The Etsy edition of the 2027 budget system: an annual dashboard, a monthly budget, a subscription audit with Keep · Downgrade · Cancel verdicts, a side-hustle income log and 3 CSV templates.',
        'paid.etsyCta': 'View on Etsy',
        'paid.etsyOff': 'Etsy',
        'paid.etsyNote': 'Etsy listing · printable PDF + CSV zip · USD 8.90',
        'paid.autoShort': 'applied automatically at checkout',

        'band2.title': 'Everything above is free. The guides keep the lights on.',
        'band2.sub': 'One-time purchases, instant download — 50% off with LAUNCH50, applied automatically through these links.',
        'band2.cta': 'See all products on the hub →',

        'quiet.title': 'A quiet corner — more from Naengsu Studio',
        'quiet.hub': 'Free web tool hub · aniag8043-debug.github.io',
        'quiet.etsy': 'Etsy shop · naengsustudio.etsy.com',
        'quiet.amazon1': 'Amazon · Executive AI Prompt Bible',
        'quiet.amazon2': 'Amazon · 2027 Minimalist Daily & Weekly Planner',
        'quiet.bundle': 'Gumroad · All-in-One 2027 Bundle ($19.50 with LAUNCH50)',

        'footer.tagline': 'Calm 2027 systems & practical AI workflows — made in South Korea. Free micro tools, Notion templates and calm planners from one shelf.',
        'footer.ai': '<strong>AI disclosure.</strong> Naengsu Studio tools, templates, articles and this page were drafted and edited with the help of an AI assistant (Pickle AI assistant), and directed and reviewed by the publisher.',
        'footer.privacy': "Private by design: your sessions, tags and distractions stay in this browser's local storage. No account, no server, no tracking.",
        'footer.made': 'Made with care — and a little AI.'
      }
    },

    /* ---------------------------------------------------------- KO */
    ko: {
      ui: {
        'meta.title': '2027 딥워크·포모도로 타이머 — 무료 A4 세션 로그 — 냉수 스튜디오',
        'meta.desc': '무료 브라우저 포모도로·딥워크 타이머: 25/5, 50/10, 90/20 또는 커스텀 프리셋, Web Audio API 알림음, 세션 태그별 누적 집중 시간 자동 합산, 오늘·주간 막대 차트 SVG, 방해 요소 TOP 3 — A4 1페이지 인쇄, JSON·CSV 내보내기. 가입 없음. EN / 한국어.',

        'band.text': '런칭 특가 — 냉수 스튜디오 가이드 50% 할인',
        'band.codePrefix': '코드',
        'band.auto': '자동 적용',

        'nav.build': '타이머·기록',
        'nav.resources': '더 보기',
        'nav.hub': '허브 ↗',
        'nav.langAria': '언어',

        'hero.eyebrow': '냉수 스튜디오 · 무료 마이크로 툴 08',
        'hero.title': '한 시간을 지키세요. <em>세션은 자동으로 기록됩니다.</em>',
        'hero.lede': '브라우저 안에서만 도는 차분한 포모도로·딥워크 타이머입니다. 25/5, 50/10, 90/20 또는 직접 정한 길이를 고르고 세션에 태그를 붙이면, 이 페이지가 프로젝트별 분을 기록하고 한 주를 차트로 그리며 무엇이 집중을 방해했는지 집계합니다. 알림음은 Web Audio API로 직접 만들어 외부 오디오 파일·계정·네트워크가 없습니다. A4 한 장으로 인쇄하거나 JSON·CSV로 내보내세요.',
        'hero.pill1': '25/5 · 50/10 · 90/20 · 커스텀',
        'hero.pill2': '알림음 ON/OFF — Web Audio API',
        'hero.pill3': '태그·집중 합산·주간 막대 차트',
        'hero.pill4': '방해 요소 TOP 3',
        'hero.pill5': 'EN / 한 실시간 토글',
        'hero.pill6': 'A4 인쇄 · JSON · CSV',
        'hero.cta1': '타이머 열기',

        'ed.kicker': '01 — 딥워크 타이머',
        'ed.title': '한 블록의 집중, <em>눈에 보이는 한 주.</em>',
        'ed.sub': '타이머 프리셋을 고르거나 직접 길이를 입력하고, 다음 세션의 태그와 집중 목표를 적으세요. 시작을 누르면 집중 블록이 끝날 때 알림음이 울리며 그 분이 태그 아래 자동 기록되고, 이어서 휴식이 스스로 시작됩니다. 모든 세션은 주간 차트, 태그별 누적, 방해 요소 TOP 3로 A4 시트에 쌓입니다.',

        'step.profile': '1 · 세션 프로필',
        'f.goalLabel': '집중 목표',
        'f.optional': '선택',
        'f.goalPh': '예: 2027 Q1 기획안 초안',
        'f.targetLabel': '하루 집중 목표(분)',
        'f.targetNote': '타이머와 시트의 “오늘 목표 대비 진행률”에 쓰입니다.',

        'step.presets': '2 · 타이머 프리셋',
        'pre.pomoName': '25 / 5 · 클래식 포모도로',
        'pre.pomoBlurb': '집중 25분 · 휴식 5분',
        'pre.deepName': '50 / 10 · 딥워크',
        'pre.deepBlurb': '집중 50분 · 휴식 10분',
        'pre.ultraName': '90 / 20 · 울트라디안',
        'pre.ultraBlurb': '집중 90분 · 휴식 20분',
        'pre.customName': '커스텀',
        'pre.customBlurb': '원하는 집중·휴식 길이',
        'ed.focusLabel': '집중(분)',
        'ed.breakLabel': '휴식(분)',
        'ed.lengthHint': '프리셋을 고르거나 직접 길이를 입력하세요. 길이를 바꾸면 타이머가 집중 블록 처음으로 돌아갑니다.',

        'step.tags': '3 · 세션 태그·프로젝트',
        'ed.addTag': '+ 태그 추가',
        'ed.tagHint': '다음 세션에 쓸 태그 하나를 고르세요. 집중 분은 시트에서 태그별로 자동 합산됩니다.',
        'tag.namePh': '태그 이름',
        'tag.selectAria': '다음 세션 태그로 {name} 선택',
        'tag.delAria': '태그 {name} 삭제',
        'tag.delTitle': '삭제',

        'step.sessions': '4 · 세션 기록',
        'ed.sessionCount': '{n}개 세션',
        'ed.addSession': '+ 세션 기록',
        'ed.sampleDay': '예시 하루 불러오기',
        'ed.sessionsHint': '집중 타이머가 끝나면 분이 자동으로 기록됩니다. 오프라인에서 집중했다면 직접 추가하세요.',
        'ed.sessionEmpty': '아직 세션이 없습니다. 타이머를 시작하거나 직접 기록해 보세요.',
        'session.delAria': '{time} 세션 삭제',
        'session.delTitle': '삭제',

        'step.distractions': '5 · 방해 요소 기록',
        'ed.distractionPh': '예: 휴대폰 알림',
        'ed.addDistraction': '+ 기록',
        'ed.distractionHint': '집중을 끊은 것을 적어 두세요. 상위 3개가 시트에 자동 집계됩니다.',
        'ed.distractionEmpty': '아직 기록된 방해 요소가 없습니다.',
        'dist.removeAria': '‘{label}’ 1개 지우기',
        'dist.removeTitle': '1개 지우기',

        'ed.reset': '초기화',
        'ed.resetAsk': '세션·태그·방해 기록을 모두 지우고 처음부터 다시 시작할까요?',
        'ed.resetToast': '초기화했습니다.',
        'ed.saved': '자동 저장됨',
        'ed.savedAt': '저장됨 · {time}',

        'prev.kicker': '실시간 미리보기',
        'prev.meta': '오늘 {n}세션 · {t} · 이번 주 {w}',
        'prev.exportJson': 'JSON 내보내기',
        'prev.exportCsv': 'CSV 내보내기',
        'prev.print': '🖨️ 인쇄 / PDF로 저장',

        'timer.kicker': '포모도로 타이머',
        'timer.start': '▶ 시작',
        'timer.pause': '⏸ 일시정지',
        'timer.reset': '↺ 리셋',
        'timer.soundOn': '🔔 알림음 켜짐',
        'timer.soundOff': '🔕 알림음 꺼짐',
        'timer.statusReady': '준비',
        'timer.statusRunning': '진행 중',
        'timer.statusPaused': '일시정지',
        'timer.phaseFocus': '집중',
        'timer.phaseBreak': '휴식',
        'timer.todayLabel': '오늘 집중',
        'timer.todaySub': '목표 {t} 중 · {p}%',
        'timer.meta': '{f} / {b} · 태그: {tag} · 오늘 {n}세션',
        'timer.statSessions': '오늘',
        'timer.statWeek': '이번 주',
        'timer.statStreak': '연속',
        'timer.nowLabel': '지금',
        'timer.nextBreak': '다음: 휴식 · {m}분',
        'timer.nextFocus': '다음: 집중 · {m}분',
        'timer.nowNoGoal': '집중 목표가 아직 없습니다. 위에서 입력해 보세요.',
        'timer.breakNow': '휴식 시간 — 일어나서 먼 곳을 보세요.',

        'stats.title': '한눈에',
        'stats.today': '오늘',
        'stats.week': '이번 주',
        'stats.streak': '연속',
        'stats.note': '집중 분은 기기 현지 날짜 기준입니다. 목표와 모든 세션은 이 브라우저에만 저장됩니다.',

        'how.title': '사용법',
        'how.step1': '프리셋(25/5, 50/10, 90/20, 커스텀)을 고르고 집중 목표·하루 목표·이번 세션 태그를 입력하세요.',
        'how.step2': '▶ 시작을 누르면 이 탭에서 카운트다운이 돕니다. 일시정지·리셋·🔔 알림음은 언제나 한 번에 누를 수 있습니다.',
        'how.step3': '집중이 끝나면 알림음이 울리고 그 분이 태그 아래 기록되며, 휴식은 스스로 시작됩니다.',
        'how.step4': '집중을 끊은 방해를 기록해 TOP 3를 채운 뒤, A4 한 장으로 인쇄하거나 JSON·CSV로 내보내세요.',
        'how.tip': '타이머가 도는 동안 이 탭을 열어 두세요. 알림음은 Web Audio API로 만들어 오디오 파일도 네트워크 호출도 없습니다. 모든 내용은 이 브라우저에만 저장됩니다.',

        'done.title': '세션 완료. 이제 한 주를 지킬 차례입니다.',
        'done.sub': '2027 올인원 프로덕티비티 & AI 마스터 번들은 차분한 6개 시스템을 ZIP 하나에 담았습니다 — LAUNCH50으로 $39 → $19.50. 무료 Monday Reset 팩은 이 타이머와 잘 어울립니다: 20분 리셋, 주간 타임블록, 3줄 회의 정리.',
        'done.cta1': '올인원 번들 · $19.50 →',
        'done.cta2': '무료 Monday Reset 팩 →',

        'toast.preset': '타이머 프리셋: {name}',
        'toast.tagMax': '태그는 최대 8개까지입니다.',
        'toast.tagDeleted': '태그를 삭제했습니다.',
        'toast.sessionAdded': '세션 기록 · {m}',
        'toast.sessionDeleted': '세션을 삭제했습니다.',
        'toast.distAdded': '방해 요소를 기록했습니다.',
        'toast.distDeleted': '1개 지웠습니다.',
        'toast.sampleLoaded': '예시 하루를 불러왔습니다. 자유롭게 수정하세요.',
        'toast.sessionLogged': '집중 세션 기록 · {m}',
        'toast.breakOver': '휴식 끝 — 다음 집중을 시작할 준비가 됐습니다.',
        'toast.soundOn': '알림음 켜짐 — 알림음을 재생했습니다.',
        'toast.soundOff': '알림음을 껐습니다.',

        'sheet.title': '2027 딥워크·세션 로그',
        'sheet.tool': 'TOOL 08 · NAENGSU STUDIO',
        'sheet.goalLabel': '집중 목표',
        'sheet.goalPh': '집중 목표 없음',
        'sheet.dateLabel': '날짜',
        'sheet.targetLabel': '하루 목표',
        'sheet.kpiToday': '오늘',
        'sheet.kpiWeek': '이번 주',
        'sheet.kpiSessions': '오늘 세션',
        'sheet.kpiStreak': '연속',
        'sheet.subline': '하루 목표 {target} · 오늘 {today} ({pct}%) · 오늘 {count}세션 · 평균 세션 {avg}',
        'sheet.weekTitle': '이번 주',
        'sheet.weekNote': '{start} – {end} · 분',
        'sheet.weekAria': '주간 집중 시간 막대 차트',
        'sheet.weekTarget': '목표 {t}',
        'sheet.tagTitle': '태그별 집중 시간',
        'sheet.tagNote': '누적',
        'sheet.distTitle': '방해 요소 TOP 3',
        'sheet.distNote': '총 {n}건',
        'sheet.distNone': '아직 기록된 방해 요소가 없습니다.',
        'sheet.logTitle': '세션 기록',
        'sheet.logNoteLatest': '최근 {n} / 전체 {total}',
        'sheet.logNoteAll': '{n}개 세션',
        'sheet.logEmpty': '아직 세션이 없습니다. 타이머를 시작하거나 직접 추가해 보세요.',
        'sheet.colTag': '태그',
        'sheet.colSessions': '세션',
        'sheet.colFocus': '집중',
        'sheet.colShare': '비중',
        'sheet.colNo': '#',
        'sheet.colDate': '날짜',
        'sheet.colStart': '시작',
        'sheet.colMin': '분',
        'sheet.colNote': '집중 목표·메모',
        'sheet.total': '합계',
        'sheet.untagged': '태그 없음',
        'sheet.foot': '무료 딥워크·포모도로 세션 로그 · 브라우저에만 저장',
        'sheet.swipe': '표를 옆으로 밀어서 보세요 →',
        'sheet.none': '아직 세션이 없습니다. 타이머를 실행해 채워 보세요.',

        'res.kicker': '02 — 이어서',
        'res.title': '무료로 쓰세요. <em>조용한 추가 자료</em>도 있어요.',
        'res.sub': '아래는 모두 실제로 판매·공개 중인 냉수 스튜디오 아이템입니다: 무료 브라우저 툴 01~07, 무료 Gumroad 스타터 2종($0+), LAUNCH50 50% 할인의 2027 회의·의사결정 OS 가이드와 올인원 번들, USD 8.90 Etsy 7호 리스팅, Amazon 판매 중인 책 2종, NaengsuStudio Etsy 상점.',
        'res.freeTitle': '무료 툴과 스타터',
        'res.paidTitle': '가이드 · 50% 할인',
        'res.paidPill': '50% 할인',
        'res.booksTitle': '책과 상점',
        'res.amazonHead': '판매 중 · 2',
        'res.amazonSub': 'Kindle 전자책 · 종이책',
        'res.viewAmazon': 'Amazon에서 보기',
        'res.etsyHead': '판매 중 · 7',
        'res.etsySub': '출력용 PDF 플래너·디지털 팩',
        'res.etsyNote': '출력용 2027 플래너, 디지털 스티커 팩, 배경팩이 같은 상점에 있습니다 — Share & Save 링크 하나, 중간 수수료 없음.',
        'res.viewEtsy': 'Etsy에서 보기',
        'res.viewEtsyShop': 'Etsy 상점 방문',
        'book.am1meta': '보고서·제안서·전략·회의를 위한 프롬프트 50개',
        'book.am2meta': '134쪽 · US Letter 8.5 × 11 · ASIN B0HX4LBDPH',
        'book.et7meta': '14쪽 · A4 · PDF + CSV 템플릿 3종',
        'cta.tool': '무료 툴 열기',
        'cta.pack': '무료 팩 받기',

        'free1.badge': '허브 · 한곳에',
        'free1.title': '냉수 스튜디오 2027 허브',
        'free1.desc': '모든 무료 툴, 가이드, 플래너, 상점 링크를 차분한 한 페이지에.',
        'free1.cta': '허브 열기',
        'free2.badge': '무료 툴 01 · EN / 한',
        'free2.title': '2027 AI 프롬프트 빌더 & 주간 체크리스트',
        'free2.desc': '업무 프롬프트를 만들고 1페이지 주간 집중 시트를 인쇄하세요.',
        'free3.badge': '무료 툴 02 · EN / 한',
        'free3.title': '2027 습관·목표 트래커 — A4 PDF',
        'free3.desc': '주간·월간·12주 습관 시트를 실시간 A4 미리보기와 JSON·CSV 내보내기로.',
        'free4.badge': '무료 툴 03 · EN / 한',
        'free4.title': '2027 주간 타임블록 & 회의 3줄 요약',
        'free4.desc': '한 주를 08:00–20:00으로 블록하고 어떤 회의든 세 줄로 정리 — A4 1페이지 PDF.',
        'free5.badge': '무료 툴 04 · EN / 한',
        'free5.title': '업무 메일 & 정중한 거절문 생성기',
        'free5.desc': '업무 상황 6가지 × 말투 4가지 — 10초 만에 보낼 수 있는 제목과 본문, A4 편지로 인쇄.',
        'free6.badge': '무료 툴 05 · EN / 한',
        'free6.title': '90일 목표 & OKR 로드맵',
        'free6.desc': '90일 분기, 목표 3개 × 핵심 결과 3개, 12주 간트 매트릭스, A4 1페이지 인쇄.',
        'free7.badge': '무료 툴 06 · EN / 한',
        'free7.title': '2027 구독 감사 & 절약액 계산기',
        'free7.desc': '모든 구독을 나열해 월·연 지출, 절약액, 카테고리 비중을 A4 한 장으로.',
        'free8.badge': '무료 툴 07 · EN / 한',
        'free8.title': '2027 회의 비용 & 아젠다 타이머',
        'free8.desc': '한 시간의 값을 매기세요: 1회·월·연 환산 비용, 초당 라이브 타이머, 타임박스 아젠다.',
        'free9.badge': 'Gumroad · $0+ · 무료 스타터',
        'free9.title': '2027 Monday Reset & 3줄 회의 요약 팩',
        'free9.desc': '12쪽 A4 출력물: 20분 월요일 리셋, 주간 타임블록, 3줄 회의 요약, AI 프롬프트 5개.',
        'free10.badge': 'Gumroad · $0+ · 무료 스타터',
        'free10.title': '2027 90일 OKR & 분기 리뷰 팩',
        'free10.desc': '10쪽 A4 출력물: 90일 OKR 세팅, 12주 간트 매트릭스, 주간 체크인 로그, 90일 회고.',

        'paid.osFlag': '추천 가이드 · 50% OFF',
        'paid.osSub': '16쪽 A4 PDF + CSV 템플릿 3종 + AI 프롬프트 5개 · 영문',
        'paid.osDesc': '16쪽 A4 회의 시스템: 30일 회의 감사, 회의 비용 계산기, 타임박스 아젠다, 의사결정 로그, 3줄 요약, CSV 템플릿 3종 — 이 타이머가 시작하는 습관의 종이 절반.',
        'paid.osCta': '회의 OS 받기',
        'paid.bundleSub': 'ZIP 하나에 6개 시스템 · $63 상당 · 영문',
        'paid.bundleDesc': '선반 전체를 한 번에: 2027 플래너, AI 프롬프트 30선, Second Brain 라이프 OS, Executive AI Prompt Bible, AI 글쓰기 가이드, 플래너 스티커 팩 — $39 → $19.50.',
        'paid.bundleCta': '번들 받기',
        'paid.etsyFlag': 'Etsy 리스팅 · 7호',
        'paid.etsySub': '14쪽 A4 PDF + CSV 템플릿 3종 · USD 8.90 · 즉시 다운로드',
        'paid.etsyDesc': '2027 예산 시스템의 Etsy 에디션: 연간 대시보드, 월간 예산, Keep · Downgrade · Cancel 판정이 있는 구독 감사, 부업 수입 로그, CSV 템플릿 3종.',
        'paid.etsyCta': 'Etsy에서 보기',
        'paid.etsyOff': 'Etsy',
        'paid.etsyNote': 'Etsy 리스팅 · 출력용 PDF + CSV ZIP · USD 8.90',
        'paid.autoShort': '결제 시 자동 적용',

        'band2.title': '위의 모든 것은 무료입니다. 가이드가 불을 켜 둡니다.',
        'band2.sub': '한 번 구매, 즉시 다운로드 — LAUNCH50으로 50% 할인, 이 링크들에서 자동 적용됩니다.',
        'band2.cta': '허브에서 전체 상품 보기 →',

        'quiet.title': '조용한 모퉁이 — 냉수 스튜디오의 다른 것들',
        'quiet.hub': '무료 웹툴 허브 · aniag8043-debug.github.io',
        'quiet.etsy': 'Etsy 상점 · naengsustudio.etsy.com',
        'quiet.amazon1': 'Amazon · Executive AI Prompt Bible',
        'quiet.amazon2': 'Amazon · 2027 Minimalist Daily & Weekly Planner',
        'quiet.bundle': 'Gumroad · 올인원 2027 번들 (LAUNCH50 적용 $19.50)',

        'footer.tagline': '차분한 2027 시스템과 실전 AI 워크플로 — 한국에서 만듭니다. 무료 마이크로 툴, 노션 템플릿, 차분한 플래너가 한 선반에.',
        'footer.ai': '<strong>AI 활용 고지.</strong> 냉수 스튜디오의 툴·템플릿·글·이 페이지는 AI 비서(Pickle AI assistant)의 도움으로 초안을 잡고 다듬었으며, 발행자가 방향을 정하고 검토했습니다.',
        'footer.privacy': '설계부터 비공개: 세션·태그·방해 기록은 이 브라우저의 로컬 저장소에만 남습니다. 계정도, 서버도, 추적도 없습니다.',
        'footer.made': '정성껏 — 그리고 약간의 AI로 만들었습니다.'
      }
    }
  };

  /* ============================================================
   *  State
   * ============================================================ */
  var state = null;
  var timer = { running: false, phase: 'focus', remainingMs: 25 * 60000, endAt: 0, tickId: null, sessionStart: null, lastSaveBucket: -1 };
  var audioCtx = null;
  var toastTimer = null;
  var saveTimer = null;

  function defaultTagNames(lang) {
    return lang === 'ko'
      ? ['글쓰기', '딥워크', '학습', '기획', '행정']
      : ['Writing', 'Deep work', 'Learning', 'Planning', 'Admin'];
  }
  function blankTags(lang) {
    return defaultTagNames(lang).map(function (n) { return { id: makeId(), name: n }; });
  }
  function blankState(lang) {
    var tags = blankTags(lang || 'en');
    return {
      lang: lang || 'en',
      goal: '',
      targetMin: 120,
      mode: 'pomodoro',
      focusMin: 25,
      breakMin: 5,
      soundOn: true,
      tags: tags,
      activeTagId: tags[0].id,
      sessions: [],
      distractions: [],
      timer: { phase: 'focus', remainingMs: 25 * 60000 }
    };
  }
  function detectLang() {
    try {
      var q = new URLSearchParams(window.location.search).get('lang');
      if (q === 'ko' || q === 'en') return q;
    } catch (e) { /* ignore */ }
    var nav = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
    return nav.indexOf('ko') === 0 ? 'ko' : 'en';
  }
  function sanitizeSession(o) {
    if (!o || typeof o !== 'object') return null;
    var date = /^\d{4}-\d{2}-\d{2}$/.test(String(o.date || '')) ? o.date : todayStr();
    var minutes = clamp(Math.round(num(o.minutes)), 1, 600);
    var start = /^\d{2}:\d{2}$/.test(String(o.start || '')) ? o.start : '00:00';
    return {
      id: String(o.id || makeId()),
      date: date,
      start: start,
      minutes: minutes,
      tag: String(o.tag == null ? '' : o.tag),
      note: trimStr(o.note).slice(0, MAX_NOTE)
    };
  }
  function loadState() {
    var lang = detectLang();
    try {
      var raw = window.localStorage.getItem(LS_KEY);
      if (!raw) return blankState(lang);
      var o = JSON.parse(raw);
      if (!o || typeof o !== 'object') return blankState(lang);
      var st = blankState(lang);
      st.lang = (o.lang === 'ko' || o.lang === 'en') ? o.lang : lang;
      st.goal = trimStr(o.goal).slice(0, MAX_NOTE);
      st.targetMin = clamp(Math.round(num(o.targetMin)) || 120, 15, 720);
      st.mode = MODES.indexOf(o.mode) >= 0 ? o.mode : 'pomodoro';
      st.focusMin = clamp(Math.round(num(o.focusMin)) || 25, 1, 180);
      st.breakMin = clamp(Math.round(num(o.breakMin)) || 5, 1, 60);
      st.soundOn = o.soundOn !== false;
      if (Array.isArray(o.tags)) {
        st.tags = o.tags.slice(0, MAX_TAGS).map(function (t) {
          return { id: String(t.id || makeId()), name: trimStr(t.name).slice(0, 30) };
        });
      }
      if (!st.tags.length) st.tags = blankTags(st.lang);
      st.activeTagId = st.tags.some(function (t) { return t.id === o.activeTagId; }) ? o.activeTagId : st.tags[0].id;
      st.sessions = (Array.isArray(o.sessions) ? o.sessions : []).map(sanitizeSession).filter(Boolean).slice(-MAX_SESSIONS);
      st.distractions = (Array.isArray(o.distractions) ? o.distractions : []).map(function (d) {
        var label = trimStr(d && d.label).slice(0, 40);
        if (!label) return null;
        return { id: String(d.id || makeId()), label: label, date: /^\d{4}-\d{2}-\d{2}$/.test(String(d.date || '')) ? d.date : todayStr() };
      }).filter(Boolean).slice(-MAX_DISTRACTIONS);
      if (o.timer && typeof o.timer === 'object') {
        var ph = o.timer.phase === 'break' ? 'break' : 'focus';
        var dur = (ph === 'focus' ? st.focusMin : st.breakMin) * 60000;
        var rem = clamp(num(o.timer.remainingMs), 0, dur);
        if (rem > 0) { st.timer = { phase: ph, remainingMs: rem }; }
        else { st.timer = { phase: 'focus', remainingMs: st.focusMin * 60000 }; }
      }
      return st;
    } catch (e) {
      return blankState(lang);
    }
  }
  function persistTimer() {
    if (!state) return;
    state.timer = { phase: timer.phase, remainingMs: Math.max(0, Math.round(timer.remainingMs)) };
  }
  function saveState() {
    if (!state) return;
    persistTimer();
    try { window.localStorage.setItem(LS_KEY, JSON.stringify(state)); } catch (e) { /* ignore quota / private mode */ }
    markSaved();
  }
  function scheduleSave() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { saveTimer = null; saveState(); }, 350);
  }
  function markSaved() {
    var el = $('#saveText');
    if (!el) return;
    var ui = DICT[state.lang].ui;
    var d = new Date();
    el.textContent = fill(ui['ed.savedAt'], { time: fmtHHMM(d) });
  }

  /* ============================================================
   *  Stats
   * ============================================================ */
  function computeStats() {
    var lang = state.lang;
    var today = todayStr();
    var week = weekDates();
    var weekMap = {};
    week.forEach(function (d) { weekMap[d] = true; });
    var byDate = {};
    var byTag = {};
    var total = 0, todayMin = 0, todayCount = 0, weekMin = 0;
    state.sessions.forEach(function (s) {
      var m = num(s.minutes);
      total += m;
      byDate[s.date] = (byDate[s.date] || 0) + m;
      if (s.date === today) { todayMin += m; todayCount += 1; }
      if (weekMap[s.date]) weekMin += m;
      var k = s.tag || '';
      if (!byTag[k]) byTag[k] = { min: 0, count: 0 };
      byTag[k].min += m;
      byTag[k].count += 1;
    });
    var streak = 0;
    var cur = (byDate[today] || 0) > 0 ? today : addDays(today, -1);
    while ((byDate[cur] || 0) > 0) { streak += 1; cur = addDays(cur, -1); }
    var days = week.map(function (ds, i) {
      return { date: ds, label: WEEKDAYS[lang][i], min: byDate[ds] || 0, isToday: ds === today };
    });
    var map = {};
    state.distractions.forEach(function (d) {
      var label = trimStr(d.label);
      if (!label) return;
      var key = label.toLowerCase();
      if (!map[key]) map[key] = { key: key, label: label, count: 0 };
      map[key].count += 1;
    });
    var topDist = Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) {
      return b.count - a.count || (a.label < b.label ? -1 : a.label > b.label ? 1 : 0);
    });
    var avg = state.sessions.length ? Math.round(total / state.sessions.length) : 0;
    return {
      today: today, todayMin: todayMin, todayCount: todayCount, weekMin: weekMin,
      total: total, avg: avg, streak: streak, days: days, byTag: byTag,
      topDist: topDist, distTotal: state.distractions.length,
      weekStart: week[0], weekEnd: week[6]
    };
  }
  function tagById(id) {
    for (var i = 0; i < state.tags.length; i++) if (state.tags[i].id === id) return state.tags[i];
    return null;
  }
  function tagColor(id) {
    for (var i = 0; i < state.tags.length; i++) if (state.tags[i].id === id) return TAG_COLORS[i % TAG_COLORS.length];
    return '#b8ad97';
  }
  function activeTagName() {
    var t = tagById(state.activeTagId);
    var name = t ? trimStr(t.name) : '';
    return name || DICT[state.lang].ui['sheet.untagged'];
  }

  /* ============================================================
   *  Language
   * ============================================================ */
  function applyLang() {
    var ui = DICT[state.lang].ui;
    document.documentElement.lang = state.lang;
    document.title = ui['meta.title'];
    var md = $('#metaDesc');
    if (md) md.setAttribute('content', ui['meta.desc']);
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (Object.prototype.hasOwnProperty.call(ui, k)) el.textContent = ui[k];
    });
    $$('[data-i18n-html]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-html');
      if (Object.prototype.hasOwnProperty.call(ui, k)) el.innerHTML = ui[k];
    });
    $$('[data-i18n-ph]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-ph');
      if (Object.prototype.hasOwnProperty.call(ui, k)) el.setAttribute('placeholder', ui[k]);
    });
    $$('[data-i18n-aria]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-aria');
      if (Object.prototype.hasOwnProperty.call(ui, k)) el.setAttribute('aria-label', ui[k]);
    });
    $$('.lang-toggle button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === state.lang ? 'true' : 'false');
    });
  }
  function setLang(l) {
    if (l !== 'en' && l !== 'ko') return;
    state.lang = l;
    applyLang();
    rebuildControls();
    renderAll();
    saveState();
  }

  /* ============================================================
   *  Dynamic controls rendering
   * ============================================================ */
  function rebuildControls() {
    var ui = DICT[state.lang].ui;
    var lang = state.lang;

    // --- tags ---
    var tagWrap = $('#tagList');
    if (tagWrap) {
      var th = '';
      state.tags.forEach(function (t) {
        var name = trimStr(t.name);
        var display = name || ui['tag.namePh'];
        var active = t.id === state.activeTagId;
        th += '<div class="tag-row' + (active ? ' is-active' : '') + '" data-tag-id="' + esc(t.id) + '">'
          + '<input class="tag-radio" type="radio" name="activeTag" data-act="pickTag" ' + (active ? 'checked' : '')
          + ' aria-label="' + esc(fill(ui['tag.selectAria'], { name: display })) + '">'
          + '<input class="text-input" type="text" maxlength="30" autocomplete="off" data-f="tagName" value="' + esc(name)
          + '" placeholder="' + esc(ui['tag.namePh']) + '" aria-label="' + esc(ui['tag.namePh']) + '">'
          + '<button class="icon-btn" type="button" data-act="delTag" title="' + esc(ui['tag.delTitle'])
          + '" aria-label="' + esc(fill(ui['tag.delAria'], { name: display })) + '">×</button>'
          + '</div>';
      });
      tagWrap.innerHTML = th;
    }
    var tagCount = $('#tagCount');
    if (tagCount) tagCount.textContent = state.tags.length + ' / ' + MAX_TAGS;
    var addTagBtn = $('#addTagBtn');
    if (addTagBtn) addTagBtn.disabled = state.tags.length >= MAX_TAGS;

    // --- sessions ---
    var list = $('#sessionList');
    if (list) {
      var sorted = sortSessions();
      if (!sorted.length) {
        list.innerHTML = '<p class="log-empty">' + esc(ui['ed.sessionEmpty']) + '</p>';
      } else {
        var sh = '';
        sorted.forEach(function (s) {
          var t = tagById(s.tag);
          var tn = t && trimStr(t.name) ? trimStr(t.name) : ui['sheet.untagged'];
          var color = tagColor(s.tag);
          var time = fmtShortDate(s.date, lang) + ' ' + (s.start || '--:--');
          sh += '<div class="log-row" data-sid="' + esc(s.id) + '">'
            + '<div class="log-main"><div class="log-line1">'
            + '<span class="log-time">' + esc(time) + '</span>'
            + '<span class="log-min">' + esc(fmtDur(s.minutes, lang)) + '</span>'
            + '<span class="log-tag"><span class="tag-dot" style="background:' + color + '"></span>' + esc(tn) + '</span>'
            + '</div>' + (s.note ? '<span class="log-note">' + esc(s.note) + '</span>' : '') + '</div>'
            + '<button class="icon-btn" type="button" data-act="delSession" title="' + esc(ui['session.delTitle'])
            + '" aria-label="' + esc(fill(ui['session.delAria'], { time: time })) + '">×</button>'
            + '</div>';
        });
        list.innerHTML = sh;
      }
    }
    var sc = $('#sessionCount');
    if (sc) sc.textContent = fill(ui['ed.sessionCount'], { n: state.sessions.length });

    // --- distractions (aggregated, top 6 in the controls) ---
    var dl = $('#distractionList');
    if (dl) {
      var st = computeStats();
      if (!st.topDist.length) {
        dl.innerHTML = '<p class="dist-empty">' + esc(ui['ed.distractionEmpty']) + '</p>';
      } else {
        var dh = '';
        st.topDist.slice(0, 6).forEach(function (g, i) {
          dh += '<div class="dist-row" data-idx="' + i + '" data-dkey="' + esc(g.key) + '">'
            + '<span class="dist-label">' + esc(g.label) + '</span>'
            + '<span class="dist-count">' + g.count + '×</span>'
            + '<button class="icon-btn" type="button" data-act="delDist" title="' + esc(ui['dist.removeTitle'])
            + '" aria-label="' + esc(fill(ui['dist.removeAria'], { label: g.label })) + '">×</button>'
            + '</div>';
        });
        dl.innerHTML = dh;
      }
    }
  }

  function sortSessions() {
    return state.sessions.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      var as = a.start || '', bs = b.start || '';
      if (as !== bs) return as < bs ? 1 : -1;
      return 0;
    });
  }

  function syncPresetButtons() {
    $$('.preset-btn[data-preset]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-preset') === state.mode ? 'true' : 'false');
    });
  }
  function syncStaticInputs() {
    var g = $('#goalInput'); if (g && document.activeElement !== g) g.value = state.goal;
    var t = $('#targetInput'); if (t && document.activeElement !== t) t.value = state.targetMin;
    var f = $('#focusMinInput'); if (f && document.activeElement !== f) f.value = state.focusMin;
    var b = $('#breakMinInput'); if (b && document.activeElement !== b) b.value = state.breakMin;
    syncPresetButtons();
  }

  /* ============================================================
   *  The sheet renderer (also the A4 print page)
   * ============================================================ */
  function kpiHtml(label, value, cls) {
    return '<div class="kpi' + (cls ? ' ' + cls : '') + '"><span class="kpi-label">' + esc(label) + '</span>'
      + '<span class="kpi-num">' + esc(value) + '</span></div>';
  }

  function weekChartSvg(st) {
    var ui = DICT[state.lang].ui;
    var lang = state.lang;
    var W = 560, H = 134, padX = 8, baseY = 110, chartH = 72;
    var target = num(state.targetMin) || 0;
    var rawMax = Math.max.apply(null, [60, target].concat(st.days.map(function (d) { return d.min; })));
    var maxV = Math.ceil(rawMax / 30) * 30;
    var slot = (W - padX * 2) / 7;
    var barW = 32;
    var s = '<svg class="week-chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(ui['sheet.weekAria']) + '">';
    if (target > 0) {
      var ty = baseY - (target / maxV) * chartH;
      s += '<line x1="' + padX + '" y1="' + ty.toFixed(1) + '" x2="' + (W - padX) + '" y2="' + ty.toFixed(1) + '" stroke="#c9a45c" stroke-width="1" stroke-dasharray="4 4"/>';
      s += '<text x="' + (W - padX) + '" y="' + Math.max(9, ty - 3).toFixed(1) + '" text-anchor="end" font-family="Inter, sans-serif" font-size="9" fill="#9a7434">' + esc(fill(ui['sheet.weekTarget'], { t: fmtDur(target, lang) })) + '</text>';
    }
    s += '<line x1="' + padX + '" y1="' + baseY + '" x2="' + (W - padX) + '" y2="' + baseY + '" stroke="#d3c8b3" stroke-width="1"/>';
    st.days.forEach(function (d, i) {
      var cx = padX + slot * i + slot / 2;
      var bh = d.min > 0 ? Math.max(2, (d.min / maxV) * chartH) : 0;
      if (bh > 0) {
        s += '<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + (baseY - bh).toFixed(1) + '" width="' + barW + '" height="' + bh.toFixed(1) + '" rx="4" fill="' + (d.isToday ? '#3c4c37' : '#c5d1bd') + '"/>';
        s += '<text x="' + cx.toFixed(1) + '" y="' + (baseY - bh - 5).toFixed(1) + '" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10" fill="' + (d.isToday ? '#3c4c37' : '#6d665a') + '">' + d.min + '</text>';
      } else {
        s += '<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + (baseY - 2) + '" width="' + barW + '" height="2" rx="1" fill="#e4dccd"/>';
      }
      s += '<text x="' + cx.toFixed(1) + '" y="' + (baseY + 17) + '" text-anchor="middle" font-family="Inter, sans-serif" font-size="10.5" font-weight="' + (d.isToday ? '700' : '500') + '" fill="' + (d.isToday ? '#1d1b18' : '#6d665a') + '">' + esc(d.label) + '</text>';
    });
    s += '</svg>';
    return s;
  }

  function renderSheet() {
    var ui = DICT[state.lang].ui;
    var lang = state.lang;
    var st = computeStats();
    var h = '';
    var goal = trimStr(state.goal);

    h += '<div class="sheet-top">'
      + '<div class="sheet-brand"><span class="sheet-kicker">' + esc(ui['sheet.title']) + '</span>'
      + '<span class="sheet-tool">' + esc(ui['sheet.tool']) + '</span></div>'
      + '<div class="sheet-tags"><span class="sheet-tag">2027</span>'
      + '<span class="sheet-tag gold">' + esc(lang === 'ko' ? '한국어' : 'English') + '</span></div>'
      + '</div>';

    h += '<div class="sheet-by">'
      + '<span class="sb-item"><span class="k">' + esc(ui['sheet.goalLabel']) + '</span>'
      + '<span class="v' + (goal ? '' : ' is-empty') + '">' + esc(goal || ui['sheet.goalPh']) + '</span></span>'
      + '<span class="sb-item"><span class="k">' + esc(ui['sheet.dateLabel']) + '</span><span class="v">' + esc(fmtToday(lang)) + '</span></span>'
      + '<span class="sb-item"><span class="k">' + esc(ui['sheet.targetLabel']) + '</span><span class="v">' + esc(fmtDur(state.targetMin, lang)) + '</span></span>'
      + '</div>';

    var pct = state.targetMin > 0 ? Math.round(st.todayMin / state.targetMin * 100) : 0;
    h += '<div class="sheet-kpis">'
      + kpiHtml(ui['sheet.kpiToday'], fmtDur(st.todayMin, lang), 'kpi-save')
      + kpiHtml(ui['sheet.kpiWeek'], fmtDur(st.weekMin, lang), '')
      + kpiHtml(ui['sheet.kpiSessions'], String(st.todayCount), '')
      + kpiHtml(ui['sheet.kpiStreak'], fmtStreak(st.streak, lang), '')
      + '</div>';

    h += '<p class="sheet-subline">' + esc(fill(ui['sheet.subline'], {
      target: fmtDur(state.targetMin, lang),
      today: fmtDur(st.todayMin, lang),
      pct: pct,
      count: st.todayCount,
      avg: state.sessions.length ? fmtDur(st.avg, lang) : '—'
    })) + '</p>';

    // --- weekly chart ---
    h += '<section class="sheet-sec">'
      + '<div class="sec-head"><h3 class="sec-title">' + esc(ui['sheet.weekTitle']) + '</h3>'
      + '<span class="sec-note">' + esc(fill(ui['sheet.weekNote'], { start: fmtShortDate(st.weekStart, lang), end: fmtShortDate(st.weekEnd, lang) })) + '</span></div>'
      + weekChartSvg(st)
      + '</section>';

    // --- tags + distractions, two columns ---
    var known = {};
    state.tags.forEach(function (t) { known[t.id] = true; });
    var unt = { min: 0, count: 0 };
    Object.keys(st.byTag).forEach(function (k) {
      if (!known[k]) { unt.min += st.byTag[k].min; unt.count += st.byTag[k].count; }
    });
    var rows = state.tags.map(function (t) {
      var b = st.byTag[t.id] || { min: 0, count: 0 };
      return { name: trimStr(t.name) || ui['tag.namePh'], color: tagColor(t.id), min: b.min, count: b.count };
    }).filter(function (r) { return r.min > 0; })
      .sort(function (a, b) { return b.min - a.min || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0); });
    if (unt.min > 0) rows.push({ name: ui['sheet.untagged'], color: '#b8ad97', min: unt.min, count: unt.count });

    var tagHtml;
    if (!rows.length) {
      tagHtml = '<p class="sheet-none">' + esc(ui['sheet.none']) + '</p>';
    } else {
      tagHtml = '<table class="cat-table"><thead><tr>'
        + '<th class="c-no">' + esc(ui['sheet.colNo']) + '</th>'
        + '<th>' + esc(ui['sheet.colTag']) + '</th>'
        + '<th class="c-num">' + esc(ui['sheet.colSessions']) + '</th>'
        + '<th class="c-num">' + esc(ui['sheet.colFocus']) + '</th>'
        + '<th class="c-num">' + esc(ui['sheet.colShare']) + '</th>'
        + '</tr></thead><tbody>';
      rows.slice(0, MAX_TAGS).forEach(function (r, i) {
        var share = st.total > 0 ? Math.round(r.min / st.total * 100) : 0;
        tagHtml += '<tr>'
          + '<td class="c-no">' + pad2(i + 1) + '</td>'
          + '<td class="c-tag"><span class="tag-dot" style="background:' + r.color + '"></span>' + esc(r.name) + '</td>'
          + '<td class="c-num c-sessions">' + r.count + '</td>'
          + '<td class="c-num">' + esc(fmtDur(r.min, lang)) + '</td>'
          + '<td class="c-num"><span class="share-cell"><span class="share-bar"><i style="width:' + share + '%;background:' + r.color + '"></i></span>' + share + '%</span></td>'
          + '</tr>';
      });
      tagHtml += '</tbody></table>';
    }

    var top3 = st.topDist.slice(0, 3);
    var distHtml;
    if (!top3.length) {
      distHtml = '<p class="sheet-none">' + esc(ui['sheet.distNone']) + '</p>';
    } else {
      distHtml = '';
      top3.forEach(function (d, i) {
        var share = st.distTotal > 0 ? Math.round(d.count / st.distTotal * 100) : 0;
        distHtml += '<div class="dist-top-row"><span class="dist-rank">' + (i + 1) + '</span>'
          + '<span class="dist-top-label">' + esc(d.label) + '</span>'
          + '<span class="dist-top-count">' + d.count + '×</span>'
          + '<span class="dist-top-share">' + share + '%</span></div>';
      });
    }

    h += '<div class="sheet-cols">'
      + '<section class="sheet-sec"><div class="sec-head"><h3 class="sec-title">' + esc(ui['sheet.tagTitle']) + '</h3>'
      + '<span class="sec-note">' + esc(ui['sheet.tagNote']) + '</span></div>' + tagHtml + '</section>'
      + '<section class="sheet-sec"><div class="sec-head"><h3 class="sec-title">' + esc(ui['sheet.distTitle']) + '</h3>'
      + '<span class="sec-note">' + esc(fill(ui['sheet.distNote'], { n: st.distTotal })) + '</span></div>' + distHtml + '</section>'
      + '</div>';

    // --- session log table ---
    var sorted = sortSessions();
    var shown = sorted.slice(0, 10);
    h += '<section class="sheet-sec">'
      + '<div class="sec-head"><h3 class="sec-title">' + esc(ui['sheet.logTitle']) + '</h3>'
      + '<span class="sec-note">' + esc(sorted.length > 10
        ? fill(ui['sheet.logNoteLatest'], { n: 10, total: sorted.length })
        : fill(ui['sheet.logNoteAll'], { n: sorted.length })) + '</span></div>';
    if (!shown.length) {
      h += '<p class="sheet-none">' + esc(ui['sheet.logEmpty']) + '</p>';
    } else {
      h += '<div class="table-scroll"><table class="subtable session-table"><thead><tr>'
        + '<th class="c-no">' + esc(ui['sheet.colNo']) + '</th>'
        + '<th>' + esc(ui['sheet.colDate']) + '</th>'
        + '<th>' + esc(ui['sheet.colStart']) + '</th>'
        + '<th>' + esc(ui['sheet.colTag']) + '</th>'
        + '<th class="c-num">' + esc(ui['sheet.colMin']) + '</th>'
        + '<th>' + esc(ui['sheet.colNote']) + '</th>'
        + '</tr></thead><tbody>';
      shown.forEach(function (s, i) {
        var t = tagById(s.tag);
        var tn = t && trimStr(t.name) ? trimStr(t.name) : ui['sheet.untagged'];
        h += '<tr>'
          + '<td class="c-no">' + pad2(i + 1) + '</td>'
          + '<td class="c-date">' + esc(fmtShortDate(s.date, lang)) + '</td>'
          + '<td class="c-start">' + esc(s.start || '--:--') + '</td>'
          + '<td class="c-tagcell"><span class="tag-dot" style="background:' + tagColor(s.tag) + '"></span>' + esc(tn) + '</td>'
          + '<td class="c-num">' + esc(String(s.minutes)) + '</td>'
          + '<td class="c-note">' + esc(s.note || '—') + '</td>'
          + '</tr>';
      });
      h += '</tbody><tfoot><tr><td></td><td colspan="3" class="t-label">' + esc(ui['sheet.total']) + '</td>'
        + '<td class="c-num">' + esc(String(st.total)) + '</td><td></td></tr></tfoot></table></div>'
        + '<p class="table-hint">' + esc(ui['sheet.swipe']) + '</p>';
    }
    h += '</section>';

    h += '<footer class="sheet-foot"><span>Naengsu Studio · ' + esc(ui['sheet.foot']) + '</span><span>aniag8043-debug.github.io/deep-work-timer</span></footer>';

    var inner = $('#sheetInner');
    if (inner) inner.innerHTML = h;
  }

  /* ============================================================
   *  Timer + Web Audio chime
   * ============================================================ */
  function phaseDurMs() {
    return (timer.phase === 'focus' ? state.focusMin : state.breakMin) * 60000;
  }
  function ensureAudio() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended' && audioCtx.resume) audioCtx.resume();
      return audioCtx;
    } catch (e) { return null; }
  }
  function playChime(kind) {
    if (!state.soundOn) return false;
    var ac = ensureAudio();
    if (!ac) return false;
    try {
      var now = ac.currentTime;
      var seq = kind === 'breakEnd' ? [783.99, 587.33] : [587.33, 783.99, 1046.5];
      for (var i = 0; i < seq.length; i++) {
        var t0 = now + i * 0.17;
        var osc = ac.createOscillator();
        var g = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(seq[i], t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.2, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42);
        osc.connect(g);
        g.connect(ac.destination);
        osc.start(t0);
        osc.stop(t0 + 0.45);
      }
      return true;
    } catch (e) { return false; }
  }
  function stopTicking() {
    if (timer.tickId) { clearInterval(timer.tickId); timer.tickId = null; }
  }
  function timerResetState() {
    stopTicking();
    timer.running = false;
    timer.phase = 'focus';
    timer.remainingMs = state.focusMin * 60000;
    timer.endAt = 0;
    timer.sessionStart = null;
    timer.lastSaveBucket = -1;
  }
  function timerReset() {
    timerResetState();
    persistTimer();
    updateTimerUI();
    saveState();
  }
  function timerStart() {
    if (timer.running) return;
    if (timer.remainingMs <= 0) timer.remainingMs = phaseDurMs();
    ensureAudio();
    timer.endAt = Date.now() + timer.remainingMs;
    timer.running = true;
    if (timer.phase === 'focus' && !timer.sessionStart) timer.sessionStart = new Date();
    stopTicking();
    timer.lastSaveBucket = Math.floor(timer.remainingMs / 5000);
    timer.tickId = setInterval(timerTick, 200);
    updateTimerUI();
  }
  function timerPause() {
    if (!timer.running) return;
    timer.remainingMs = Math.max(0, timer.endAt - Date.now());
    timer.running = false;
    stopTicking();
    persistTimer();
    updateTimerUI();
    saveState();
  }
  function timerTick() {
    if (!timer.running) return;
    var rem = timer.endAt - Date.now();
    if (rem <= 0) {
      timer.remainingMs = 0;
      updateTimerUI();
      completePhase();
      return;
    }
    timer.remainingMs = rem;
    updateTimerUI();
    var bucket = Math.floor(rem / 5000);
    if (bucket !== timer.lastSaveBucket) {
      timer.lastSaveBucket = bucket;
      persistTimer();
      scheduleSave();
    }
  }
  function logSession(s) {
    var item = sanitizeSession(s);
    if (!item) return;
    state.sessions.push(item);
    if (state.sessions.length > MAX_SESSIONS) state.sessions = state.sessions.slice(-MAX_SESSIONS);
  }
  function completePhase() {
    stopTicking();
    timer.running = false;
    var ui = DICT[state.lang].ui;
    if (timer.phase === 'focus') {
      logSession({
        date: todayStr(),
        start: fmtHHMM(timer.sessionStart || new Date()),
        minutes: state.focusMin,
        tag: state.activeTagId,
        note: trimStr(state.goal)
      });
      timer.phase = 'break';
      timer.remainingMs = state.breakMin * 60000;
      timer.sessionStart = null;
      persistTimer();
      playChime('focusEnd');
      toast(fill(ui['toast.sessionLogged'], { m: fmtDur(state.focusMin, state.lang) }));
      timer.endAt = Date.now() + timer.remainingMs;
      timer.running = true;
      timer.lastSaveBucket = Math.floor(timer.remainingMs / 5000);
      timer.tickId = setInterval(timerTick, 200);
      rebuildControls();
      renderAll();
      saveState();
    } else {
      timer.phase = 'focus';
      timer.remainingMs = state.focusMin * 60000;
      timer.sessionStart = null;
      timer.lastSaveBucket = -1;
      persistTimer();
      playChime('breakEnd');
      toast(ui['toast.breakOver']);
      renderAll();
      saveState();
    }
  }

  function updateTimerUI() {
    var ui = DICT[state.lang].ui;
    var lang = state.lang;
    var st = computeStats();

    var remSec = Math.max(0, Math.ceil(timer.remainingMs / 1000));
    var clock = $('#timerClock');
    if (clock) clock.textContent = fmtClock(remSec);

    var phaseChip = $('#timerPhase');
    if (phaseChip) {
      phaseChip.textContent = timer.phase === 'focus' ? ui['timer.phaseFocus'] : ui['timer.phaseBreak'];
      phaseChip.className = 'timer-phase' + (timer.phase === 'break' ? ' is-break' : '');
    }
    var dur = phaseDurMs();
    var status = $('#timerStatus');
    if (status) {
      var pausedLike = !timer.running && timer.remainingMs < dur - 500;
      var sk = timer.running ? ui['timer.statusRunning'] : (pausedLike ? ui['timer.statusPaused'] : ui['timer.statusReady']);
      var scls = timer.running ? ' is-running' : (pausedLike ? ' is-paused' : '');
      status.textContent = sk;
      status.className = 'timer-status' + scls;
    }

    var pctElapsed = dur > 0 ? clamp(Math.round((1 - timer.remainingMs / dur) * 100), 0, 100) : 0;
    var fillEl = $('#timerFill');
    if (fillEl) {
      fillEl.style.width = pctElapsed + '%';
      fillEl.className = 'timer-fill' + (timer.phase === 'break' ? ' is-break' : '');
    }
    var barLabel = $('#timerBarLabel');
    if (barLabel) barLabel.textContent = pctElapsed + '%';

    var todayEl = $('#timerToday'); if (todayEl) todayEl.textContent = fmtDur(st.todayMin, lang);
    var todaySub = $('#timerTodaySub');
    if (todaySub) {
      var tpct = state.targetMin > 0 ? Math.round(st.todayMin / state.targetMin * 100) : 0;
      todaySub.textContent = fill(ui['timer.todaySub'], { t: fmtDur(state.targetMin, lang), p: tpct });
    }
    var ts = $('#tmSessions'); if (ts) ts.textContent = String(st.todayCount);
    var tw = $('#tmWeek'); if (tw) tw.textContent = fmtDur(st.weekMin, lang);
    var tk = $('#tmStreak'); if (tk) tk.textContent = fmtStreak(st.streak, lang);

    var meta = $('#timerMeta');
    if (meta) meta.textContent = fill(ui['timer.meta'], { f: state.focusMin, b: state.breakMin, tag: activeTagName(), n: st.todayCount });

    var snd = $('#soundBtn');
    if (snd) {
      snd.setAttribute('aria-pressed', state.soundOn ? 'true' : 'false');
      snd.textContent = state.soundOn ? ui['timer.soundOn'] : ui['timer.soundOff'];
    }
    var startBtn = $('#timerStartBtn'); if (startBtn) startBtn.disabled = timer.running;
    var pauseBtn = $('#timerPauseBtn'); if (pauseBtn) pauseBtn.disabled = !timer.running;

    var now = $('#timerNow');
    if (now) {
      var goalTxt = timer.phase === 'break'
        ? ui['timer.breakNow']
        : (trimStr(state.goal) || ui['timer.nowNoGoal']);
      var nextTxt = timer.phase === 'focus'
        ? fill(ui['timer.nextBreak'], { m: state.breakMin })
        : fill(ui['timer.nextFocus'], { m: state.focusMin });
      now.className = 'timer-now';
      now.innerHTML = '<span class="now-chip">' + esc(ui['timer.nowLabel']) + '</span>'
        + '<span class="now-title">' + esc(goalTxt) + '</span>'
        + '<span class="now-time">' + esc(nextTxt) + '</span>';
    }
  }

  function updateStats() {
    var st = computeStats();
    var lang = state.lang;
    var a = $('#statToday'); if (a) a.textContent = fmtDur(st.todayMin, lang);
    var b = $('#statWeek'); if (b) b.textContent = fmtDur(st.weekMin, lang);
    var c = $('#statStreak'); if (c) c.textContent = fmtStreak(st.streak, lang);
  }
  function updatePreviewMeta() {
    var el = $('#previewMeta');
    if (!el) return;
    var ui = DICT[state.lang].ui;
    var st = computeStats();
    el.textContent = fill(ui['prev.meta'], { n: st.todayCount, t: fmtDur(st.todayMin, state.lang), w: fmtDur(st.weekMin, state.lang) });
  }

  function renderAll() {
    renderSheet();
    updateStats();
    updatePreviewMeta();
    updateTimerUI();
    syncPresetButtons();
  }

  /* ============================================================
   *  Actions
   * ============================================================ */
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }
  function syncInputsFromState() {
    var f = $('#focusMinInput'); if (f) f.value = state.focusMin;
    var b = $('#breakMinInput'); if (b) b.value = state.breakMin;
    var t = $('#targetInput'); if (t) t.value = state.targetMin;
    var g = $('#goalInput'); if (g) g.value = state.goal;
  }
  function applyPreset(id) {
    var ui = DICT[state.lang].ui;
    if (MODES.indexOf(id) < 0) return;
    state.mode = id;
    if (PRESETS[id]) {
      state.focusMin = PRESETS[id].f;
      state.breakMin = PRESETS[id].r;
      timerResetState();
      persistTimer();
    }
    syncStaticInputs();
    updateTimerUI();
    saveState();
    if (PRESETS[id]) toast(fill(ui['toast.preset'], { name: ui['pre.' + (id === 'pomodoro' ? 'pomo' : id === 'deep' ? 'deep' : 'ultra') + 'Name'] }));
  }
  function setLengths(focusVal, breakVal, opts) {
    var f = clamp(Math.round(num(focusVal)) || 1, 1, 180);
    var b = clamp(Math.round(num(breakVal)) || 1, 1, 60);
    state.focusMin = f;
    state.breakMin = b;
    state.mode = 'custom';
    timerResetState();
    persistTimer();
    if (!opts || !opts.noSync) syncStaticInputs();
    renderAll();
    saveState();
  }
  function addTag() {
    var ui = DICT[state.lang].ui;
    if (state.tags.length >= MAX_TAGS) { toast(ui['toast.tagMax']); return; }
    var t = { id: makeId(), name: '' };
    state.tags.push(t);
    if (!state.activeTagId) state.activeTagId = t.id;
    rebuildControls();
    renderAll();
    saveState();
    var rows = $$('#tagList .tag-row');
    var last = rows[rows.length - 1];
    if (last) { var inp = last.querySelector('[data-f="tagName"]'); if (inp) inp.focus(); }
  }
  function removeTag(id) {
    var i = -1;
    for (var k = 0; k < state.tags.length; k++) if (state.tags[k].id === id) { i = k; break; }
    if (i < 0) return;
    state.tags.splice(i, 1);
    if (state.activeTagId === id) state.activeTagId = state.tags.length ? state.tags[0].id : null;
    rebuildControls();
    renderAll();
    saveState();
    toast(DICT[state.lang].ui['toast.tagDeleted']);
  }
  function addManualSession() {
    var ui = DICT[state.lang].ui;
    var now = new Date();
    logSession({
      date: todayStr(),
      start: fmtHHMM(now),
      minutes: state.focusMin,
      tag: state.activeTagId || '',
      note: trimStr(state.goal)
    });
    rebuildControls();
    renderAll();
    saveState();
    toast(fill(ui['toast.sessionAdded'], { m: fmtDur(state.focusMin, state.lang) }));
  }
  function removeSession(sid) {
    var i = -1;
    for (var k = 0; k < state.sessions.length; k++) if (state.sessions[k].id === sid) { i = k; break; }
    if (i < 0) return;
    state.sessions.splice(i, 1);
    rebuildControls();
    renderAll();
    saveState();
    toast(DICT[state.lang].ui['toast.sessionDeleted']);
  }
  function addDistraction() {
    var inp = $('#distractionInput');
    if (!inp) return;
    var label = trimStr(inp.value).slice(0, 40);
    if (!label) { inp.focus(); return; }
    state.distractions.push({ id: makeId(), label: label, date: todayStr() });
    if (state.distractions.length > MAX_DISTRACTIONS) state.distractions = state.distractions.slice(-MAX_DISTRACTIONS);
    inp.value = '';
    rebuildControls();
    renderAll();
    saveState();
    toast(DICT[state.lang].ui['toast.distAdded']);
    inp.focus();
  }
  function removeOneDistraction(key) {
    var target = String(key || '').toLowerCase();
    for (var i = state.distractions.length - 1; i >= 0; i--) {
      if (trimStr(state.distractions[i].label).toLowerCase() === target) {
        state.distractions.splice(i, 1);
        break;
      }
    }
    rebuildControls();
    renderAll();
    saveState();
    toast(DICT[state.lang].ui['toast.distDeleted']);
  }
  function loadSample() {
    var lang = state.lang;
    var ui = DICT[state.lang].ui;
    var names = defaultTagNames(lang);
    var notes = lang === 'ko'
      ? ['2027 Q1 계획 초안', '2장 개요 잡기', '리서치 메모 읽기', '주간 리뷰', '메일 정리', '발표 자료 다듬기']
      : ['Draft the 2027 Q1 plan', 'Outline section 2', 'Read research notes', 'Weekly review', 'Inbox zero', 'Polish the slide deck'];
    var dists = lang === 'ko'
      ? ['휴대폰 알림', '휴대폰 알림', '휴대폰 알림', '슬랙 메시지', '슬랙 메시지', '커피 한 잔']
      : ['Phone ping', 'Phone ping', 'Phone ping', 'Slack message', 'Slack message', 'Quick coffee'];
    state.tags = names.map(function (n) { return { id: makeId(), name: n }; });
    state.activeTagId = state.tags[0].id;
    state.goal = notes[0];
    state.targetMin = 120;
    state.mode = 'pomodoro';
    state.focusMin = 25;
    state.breakMin = 5;
    state.sessions = [];
    state.distractions = [];
    var week = weekDates();
    var today = todayStr();
    var todayIdx = 0;
    for (var i = 0; i < 7; i++) if (week[i] === today) todayIdx = i;
    var plan = [
      { tag: 0, mins: 50, start: '09:00', note: notes[0] },
      { tag: 1, mins: 25, start: '10:20', note: notes[1] },
      { tag: 2, mins: 25, start: '14:00', note: notes[2] }
    ];
    for (var d = 0; d <= todayIdx; d++) {
      if (d === todayIdx) {
        state.sessions.push({ id: makeId(), date: week[d], start: '09:00', minutes: 50, tag: state.tags[0].id, note: notes[0] });
        state.sessions.push({ id: makeId(), date: week[d], start: '10:20', minutes: 25, tag: state.tags[1].id, note: notes[1] });
        state.sessions.push({ id: makeId(), date: week[d], start: '14:00', minutes: 25, tag: state.tags[2].id, note: notes[2] });
      } else {
        var p1 = plan[d % plan.length];
        state.sessions.push({ id: makeId(), date: week[d], start: p1.start, minutes: p1.mins, tag: state.tags[p1.tag].id, note: p1.note });
        if (d % 2 === 0) {
          var p2 = plan[(d + 2) % plan.length];
          state.sessions.push({ id: makeId(), date: week[d], start: '15:30', minutes: 25, tag: state.tags[p2.tag].id, note: p2.note });
        }
      }
    }
    dists.forEach(function (lbl) { state.distractions.push({ id: makeId(), label: lbl, date: today }); });
    timerResetState();
    persistTimer();
    syncInputsFromState();
    rebuildControls();
    renderAll();
    saveState();
    toast(ui['toast.sampleLoaded']);
  }
  function resetAll() {
    var lang = state.lang;
    var sound = state.soundOn;
    state = blankState(lang);
    state.soundOn = sound;
    timerResetState();
    persistTimer();
    syncInputsFromState();
    rebuildControls();
    renderAll();
    saveState();
    toast(DICT[lang].ui['ed.resetToast']);
  }
  function toggleSound() {
    var ui = DICT[state.lang].ui;
    state.soundOn = !state.soundOn;
    if (state.soundOn) {
      playChime('focusEnd');
      toast(ui['toast.soundOn']);
    } else {
      toast(ui['toast.soundOff']);
    }
    updateTimerUI();
    saveState();
  }

  /* ============================================================
   *  Exports
   * ============================================================ */
  function download(name, text, mime) {
    try {
      var blob = new Blob([text], { type: mime });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    } catch (e) { /* ignore */ }
  }
  function exportBaseName() {
    return 'deep-work-log-' + todayStr();
  }
  function sharePct(part, total) {
    return total > 0 ? Math.round(part / total * 100) : 0;
  }
  function exportJson() {
    var st = computeStats();
    var known = {};
    state.tags.forEach(function (t) { known[t.id] = true; });
    var focusByTag = state.tags.map(function (t) {
      var b = st.byTag[t.id] || { min: 0, count: 0 };
      return { tag: trimStr(t.name) || DICT[state.lang].ui['tag.namePh'], sessions: b.count, minutes: b.min, sharePct: sharePct(b.min, st.total) };
    });
    var untMin = 0, untCount = 0;
    Object.keys(st.byTag).forEach(function (k) {
      if (!known[k]) { untMin += st.byTag[k].min; untCount += st.byTag[k].count; }
    });
    if (untMin > 0) focusByTag.push({ tag: DICT[state.lang].ui['sheet.untagged'], sessions: untCount, minutes: untMin, sharePct: sharePct(untMin, st.total) });
    var data = {
      tool: 'naengsu-deep-work-timer-08',
      exportedAt: new Date().toISOString(),
      lang: state.lang,
      date: todayStr(),
      focusGoal: state.goal,
      dailyTargetMin: state.targetMin,
      timer: {
        mode: state.mode,
        focusMin: state.focusMin,
        breakMin: state.breakMin,
        phase: timer.phase,
        remainingSec: Math.round(timer.remainingMs / 1000),
        soundOn: state.soundOn
      },
      stats: {
        todayMin: st.todayMin,
        todaySessions: st.todayCount,
        weekMin: st.weekMin,
        totalMin: st.total,
        avgSessionMin: st.avg,
        streakDays: st.streak
      },
      week: st.days.map(function (d) { return { date: d.date, weekday: d.label, minutes: d.min, isToday: d.isToday }; }),
      tags: state.tags.map(function (t) { return { id: t.id, name: t.name, active: t.id === state.activeTagId }; }),
      focusByTag: focusByTag,
      sessions: sortSessions(),
      distractionTop3: st.topDist.slice(0, 3).map(function (d, i) { return { rank: i + 1, label: d.label, count: d.count, sharePct: sharePct(d.count, st.distTotal) }; }),
      distractions: state.distractions
    };
    download(exportBaseName() + '.json', JSON.stringify(data, null, 2) + '\n', 'application/json');
    toast(DICT[state.lang].ui['prev.exportJson']);
  }
  function csvCell(v) {
    var s = String(v == null ? '' : v);
    if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }
  function buildCsv() {
    var st = computeStats();
    var ui = DICT[state.lang].ui;
    var rows = [];
    var add = function (arr) { rows.push(arr.map(csvCell).join(',')); };
    add(['section', 'metric', 'value']);
    add(['summary', 'date', todayStr()]);
    add(['summary', 'focus_goal', state.goal]);
    add(['summary', 'daily_target_min', state.targetMin]);
    add(['summary', 'today_focus_min', st.todayMin]);
    add(['summary', 'today_sessions', st.todayCount]);
    add(['summary', 'week_focus_min', st.weekMin]);
    add(['summary', 'total_focus_min', st.total]);
    add(['summary', 'avg_session_min', st.avg]);
    add(['summary', 'streak_days', st.streak]);
    add(['summary', 'timer_preset', state.mode]);
    add(['summary', 'focus_min', state.focusMin]);
    add(['summary', 'break_min', state.breakMin]);
    add(['summary', 'sound_on', state.soundOn ? 'yes' : 'no']);
    rows.push('');
    add(['week', 'date', 'weekday', 'minutes', 'is_today']);
    st.days.forEach(function (d) { add(['week', d.date, d.label, d.min, d.isToday ? 'yes' : 'no']); });
    rows.push('');
    add(['focus_by_tag', 'tag', 'sessions', 'minutes', 'share_pct']);
    var known = {};
    state.tags.forEach(function (t) { known[t.id] = true; });
    state.tags.forEach(function (t) {
      var b = st.byTag[t.id] || { min: 0, count: 0 };
      add(['focus_by_tag', trimStr(t.name) || ui['tag.namePh'], b.count, b.min, sharePct(b.min, st.total)]);
    });
    var untMin = 0, untCount = 0;
    Object.keys(st.byTag).forEach(function (k) { if (!known[k]) { untMin += st.byTag[k].min; untCount += st.byTag[k].count; } });
    if (untMin > 0) add(['focus_by_tag', ui['sheet.untagged'], untCount, untMin, sharePct(untMin, st.total)]);
    rows.push('');
    add(['sessions', 'date', 'start', 'minutes', 'tag', 'note']);
    sortSessions().forEach(function (s) {
      var t = tagById(s.tag);
      var tn = t && trimStr(t.name) ? trimStr(t.name) : ui['sheet.untagged'];
      add(['sessions', s.date, s.start, s.minutes, tn, s.note]);
    });
    rows.push('');
    add(['distractions_top3', 'rank', 'label', 'count', 'share_pct']);
    st.topDist.slice(0, 3).forEach(function (d, i) { add(['distractions_top3', i + 1, d.label, d.count, sharePct(d.count, st.distTotal)]); });
    rows.push('');
    add(['distractions_all', 'date', 'label']);
    state.distractions.forEach(function (d) { add(['distractions_all', d.date, d.label]); });
    return '\uFEFF' + rows.join('\r\n') + '\r\n';
  }
  function exportCsv() {
    download(exportBaseName() + '.csv', buildCsv(), 'text/csv;charset=utf-8');
    toast(DICT[state.lang].ui['prev.exportCsv']);
  }

  /* ============================================================
   *  Events
   * ============================================================ */
  function bindEvents() {
    var goalInput = $('#goalInput');
    if (goalInput) goalInput.addEventListener('input', function () {
      state.goal = goalInput.value.slice(0, MAX_NOTE);
      scheduleSave();
      renderSheet();
      updateTimerUI();
    });
    var targetInput = $('#targetInput');
    if (targetInput) {
      targetInput.addEventListener('input', function () {
        var v = num(targetInput.value);
        if (targetInput.value === '') return;
        state.targetMin = clamp(Math.round(v), 15, 720);
        scheduleSave();
        renderAll();
      });
      targetInput.addEventListener('change', function () {
        state.targetMin = clamp(Math.round(num(targetInput.value)) || 120, 15, 720);
        targetInput.value = state.targetMin;
        renderAll();
        saveState();
      });
    }
    var focusInput = $('#focusMinInput');
    if (focusInput) {
      focusInput.addEventListener('input', function () {
        if (focusInput.value === '') return;
        setLengths(focusInput.value, state.breakMin, { noSync: true });
        focusInput.value = state.focusMin;
      });
      focusInput.addEventListener('change', function () { syncStaticInputs(); });
    }
    var breakInput = $('#breakMinInput');
    if (breakInput) {
      breakInput.addEventListener('input', function () {
        if (breakInput.value === '') return;
        setLengths(state.focusMin, breakInput.value, { noSync: true });
        breakInput.value = state.breakMin;
      });
      breakInput.addEventListener('change', function () { syncStaticInputs(); });
    }

    $$('.preset-btn[data-preset]').forEach(function (b) {
      b.addEventListener('click', function () { applyPreset(b.getAttribute('data-preset')); });
    });

    var tagList = $('#tagList');
    if (tagList) {
      tagList.addEventListener('change', function (e) {
        var el = e.target;
        if (el && el.getAttribute('data-act') === 'pickTag') {
          var row = el.closest('.tag-row');
          if (row) {
            state.activeTagId = row.getAttribute('data-tag-id');
            rebuildControls();
            updateTimerUI();
            saveState();
          }
        }
      });
      tagList.addEventListener('input', function (e) {
        var el = e.target;
        if (el && el.getAttribute('data-f') === 'tagName') {
          var row = el.closest('.tag-row');
          var t = row ? tagById(row.getAttribute('data-tag-id')) : null;
          if (t) {
            t.name = el.value.slice(0, 30);
            scheduleSave();
            renderSheet();
            updateTimerUI();
          }
        }
      });
      tagList.addEventListener('click', function (e) {
        var el = e.target.closest ? e.target.closest('[data-act="delTag"]') : null;
        if (el) {
          var row = el.closest('.tag-row');
          if (row) removeTag(row.getAttribute('data-tag-id'));
        }
      });
    }
    var addTagBtn = $('#addTagBtn');
    if (addTagBtn) addTagBtn.addEventListener('click', addTag);

    var sessionList = $('#sessionList');
    if (sessionList) {
      sessionList.addEventListener('click', function (e) {
        var el = e.target.closest ? e.target.closest('[data-act="delSession"]') : null;
        if (el) {
          var row = el.closest('.log-row');
          if (row) removeSession(row.getAttribute('data-sid'));
        }
      });
    }
    var addSessionBtn = $('#addSessionBtn');
    if (addSessionBtn) addSessionBtn.addEventListener('click', addManualSession);
    var sampleBtn = $('#sampleBtn');
    if (sampleBtn) sampleBtn.addEventListener('click', loadSample);

    var distInput = $('#distractionInput');
    if (distInput) distInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); addDistraction(); }
    });
    var addDistBtn = $('#addDistractionBtn');
    if (addDistBtn) addDistBtn.addEventListener('click', addDistraction);
    var distList = $('#distractionList');
    if (distList) {
      distList.addEventListener('click', function (e) {
        var el = e.target.closest ? e.target.closest('[data-act="delDist"]') : null;
        if (el) {
          var row = el.closest('.dist-row');
          if (row) removeOneDistraction(row.getAttribute('data-dkey'));
        }
      });
    }

    var resetBtn = $('#resetBtn');
    if (resetBtn) resetBtn.addEventListener('click', function () {
      if (window.confirm(DICT[state.lang].ui['ed.resetAsk'])) resetAll();
    });

    var startBtn = $('#timerStartBtn');
    if (startBtn) startBtn.addEventListener('click', timerStart);
    var pauseBtn = $('#timerPauseBtn');
    if (pauseBtn) pauseBtn.addEventListener('click', timerPause);
    var resetTimerBtn = $('#timerResetBtn');
    if (resetTimerBtn) resetTimerBtn.addEventListener('click', function () {
      timerReset();
      toast(DICT[state.lang].ui['timer.reset']);
    });
    var soundBtn = $('#soundBtn');
    if (soundBtn) soundBtn.addEventListener('click', toggleSound);

    var exportJsonBtn = $('#exportJsonBtn');
    if (exportJsonBtn) exportJsonBtn.addEventListener('click', exportJson);
    var exportCsvBtn = $('#exportCsvBtn');
    if (exportCsvBtn) exportCsvBtn.addEventListener('click', exportCsv);
    var printBtn = $('#printBtn');
    if (printBtn) printBtn.addEventListener('click', function () { window.print(); });
    var heroPrintBtn = $('#heroPrintBtn');
    if (heroPrintBtn) heroPrintBtn.addEventListener('click', function () { window.print(); });

    $$('.lang-toggle button').forEach(function (b) {
      b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
    });
  }

  /* ============================================================
   *  Init
   * ============================================================ */
  function init() {
    state = loadState();
    if (!state.lang) state.lang = detectLang();
    // restore the paused countdown (never auto-runs after a reload)
    timer.phase = state.timer && state.timer.phase === 'break' ? 'break' : 'focus';
    var dur = (timer.phase === 'focus' ? state.focusMin : state.breakMin) * 60000;
    timer.remainingMs = clamp(num(state.timer && state.timer.remainingMs), 0, dur) || state.focusMin * 60000;
    if (timer.phase === 'break' && timer.remainingMs <= 0) { timer.phase = 'focus'; timer.remainingMs = state.focusMin * 60000; }
    timer.running = false;
    timer.sessionStart = null;

    applyLang();
    syncInputsFromState();
    syncPresetButtons();
    rebuildControls();
    renderAll();
    markSaved();
    bindEvents();

    var live = $('#liveNote');
    if (live) live.textContent = DICT[state.lang].ui['timer.kicker'];
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* Expose a tiny read-only QA handle (no side effects). */
  window.__naengsuDeepWork = {
    stats: function () { return computeStats(); },
    state: function () { return JSON.parse(JSON.stringify(state)); },
    timer: function () { return { running: timer.running, phase: timer.phase, remainingMs: timer.remainingMs }; },
    exportCsv: buildCsv
  };
})();
