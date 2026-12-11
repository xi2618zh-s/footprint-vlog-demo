/* 足迹成片 · 交互原型
 * 单页状态机：S 保存全部状态，go(screen) 切换页面，所有点击通过 data-act 统一分发。
 * v2：素材以视频和实况为主；故事线页可以切换四种"讲法"，每种讲法有自己的排法、文字层和转场。
 */
(function () {
  'use strict';
  const T = window.TRIP;
  const { photo: P, routeMap, DAY_COLORS, fmtLen } = window.Scenes;
  const MODES = Object.fromEntries(T.modes.map(m => [m.id, m]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- 图标 ---------- */
  const ICONS = {
    chevL: '<path d="M15 18l-6-6 6-6"/>',
    chevR: '<path d="M9 18l6-6-6-6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 4v5h-5"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    play: '<path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
    sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    scissors: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
    route: '<circle cx="6" cy="19" r="2.5"/><path d="M8.5 19h7a3.5 3.5 0 0 0 0-7h-7a3.5 3.5 0 0 1 0-7H14"/><path d="M18 2.5a3 3 0 0 0-3 3c0 2.2 3 5 3 5s3-2.8 3-5a3 3 0 0 0-3-3z"/>',
    cc: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 15h4M14 15h3M7 11h2M12 11h5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    smile: '<circle cx="12" cy="12" r="9"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
    more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    film: '<rect x="2" y="3" width="20" height="18" rx="2"/><path d="M7 3v18M17 3v18M2 8h5M2 16h5M17 8h5M17 16h5"/>',
    wand: '<path d="M15 4V2M15 16v-2M8 9h2M20 9h2M17.8 11.8 19 13M17.8 6.2 19 5M3 21l9-9M12.2 6.2 11 5"/>',
    alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    wifiOff: '<path d="M2 2l20 20"/><path d="M8.5 16.5a5 5 0 0 1 7 0"/><path d="M5 12.9a10 10 0 0 1 5.2-2.8M19 12.9a10 10 0 0 0-2.3-1.7"/><path d="M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 11 4.9"/><path d="M12 20h.01"/>',
    mapPin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    layers: '<path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',
    bolt: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    volume: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
  };
  const FILLED = new Set(['play', 'pause']);
  function icon(name, size = 20, sw = 2) {
    const f = FILLED.has(name);
    return `<svg class="ic" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${f ? 'currentColor' : 'none'}" stroke="${f ? 'none' : 'currentColor'}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;
  }

  /* ---------- 演示场景、流程、设计说明 ---------- */
  const SCENARIOS = {
    normal: ['正常流程', '首页入口 → 整理 → 故事线 → 成片 → 分享'],
    notrip: ['没检测到旅行', '首页不打扰，从工具栏手动选时间'],
    nogps: ['照片没有定位', '改为按时间分段，请用户命名'],
    clock: ['相机时间不准', '用同一个画面算出偏差，确认后再校准'],
    few: ['素材太少', '开始之前就提示，给出替代方案'],
    fail: ['生成失败', '中断后保留所有调整，一键续传'],
    storage: ['存储空间不足', '导出前就提示，改用 720P 导出'],
  };
  // 演示场景分两组：素材本身有问题 / 操作过程中出问题
  const SCN_GROUPS = [[null, ['normal']], ['素材有问题', ['notrip', 'nogps', 'clock', 'few']], ['操作中出问题', ['fail', 'storage']]];
  const STEPS = [
    ['home', '入口 · 首页'],
    ['confirm', '确认旅行范围'],
    ['analyze', 'AI 整理素材'],
    ['story', '故事线与讲法（核心）'],
    ['style', '时长与风格'],
    ['generate', '生成成片'],
    ['preview', '预览与调整'],
    ['share', '导出与分享'],
  ];
  const NOTES = {
    home: ['入口', '首页的旅行卡片', [
      '只在用户<b>主动打开 App</b>时出现，不发系统推送打扰。检测完全在本地，依据照片和视频自带的拍摄时间和地点。',
      '卡片直接说「我们发现了什么」（重庆 · 440 个素材，其中 118 段视频），而不是泛泛的「试试 AI 成片」。',
      '「以后再说」只隐藏卡片；工具栏里的「足迹成片」是常驻的第二入口。',
    ]],
    'home.nogps': ['入口', '没有定位时，只说确定的事', [
      '素材没有地点信息，就识别不出城市。这时退而看「拍摄数量突增」，判断这几天比较特别。',
      '卡片只写日期和数量，<b>不乱猜地点</b>。',
    ]],
    'home.notrip': ['入口', '没检测到旅行：首页保持安静', [
      '没有把握时首页不出现卡片，避免把通勤、加班误认成旅行。',
      '用户从工具栏「足迹成片」进入，可以手动选择时间范围。',
    ]],
    notrip: ['异常', '没检测到旅行', [
      '说清楚判定规则（离开常住城市超过 1 天），用户就知道为什么没识别到。',
      '提供快捷时间范围，最常见的<b>节假日</b>排在第一个，减少手动选日期。',
    ]],
    confirm: ['开始操作', '先确认范围，再开始整理', [
      'AI 动手之前先让用户确认「是这次旅行吗」，避免范围错了白等 30 秒。',
      '素材以视频和实况为主：运动相机、云台相机拍的视频<b>大多没有定位</b>，按拍摄时间和手机里同一时刻的照片对齐，就知道是在哪一站拍的。只依赖拍摄时间，所以不挑相机型号。',
      '默认排除截图、录屏和隐藏相册；明确告知<b>只在本地分析、不上传</b>。',
    ]],
    'confirm.clock': ['异常', '相机时间不准：先校准，再整理', [
      '相机视频没有定位，全靠拍摄时间对齐到路线。相机时区没设对，视频就会被放错站，甚至算到另一天。',
      'AI 用<b>同一个画面</b>算出偏差（相机 12:06 和手机 20:06 拍的是同一处夜景），把证据摆出来，<b>请用户确认后再校准</b>，不悄悄改。',
      '算不出偏差时，让用户自己拖动对齐。',
    ]],
    'confirm.few': ['异常', '素材太少：在等待之前就说', [
      '9 张照片撑不起 1 分钟 vlog。在用户点「开始」<b>之前</b>提示，而不是等 30 秒后告诉他失败了。',
      '给出能走通的替代方案：15 秒照片卡点；或者回相册补充素材。',
    ]],
    analyze: ['加载', '把等待拆成看得懂的步骤', [
      '30 秒的等待拆成 4 步，并实时显示数字（剔除了多少、选出多少），让等待本身建立信任。',
      '第 4 步也处理视频：从几分钟的长视频里<b>截出最好的几秒</b>，而不是整段塞进成片。',
      '高铁上信号和注意力都是碎片化的：可以<b>放到后台</b>，整理好再通知。',
    ]],
    'analyze.nogps': ['异常', '照片没有定位信息', [
      '只有 8% 的素材带位置信息，就不硬画地图，改为<b>按拍摄时间分段</b>，并如实告诉用户原因。',
      '其余步骤（去重、截取视频高光）不受影响，照常进行。',
    ]],
    story: ['核心功能', '同一堆素材，换一种讲法', [
      '顶部先选<b>讲法</b>：四种结构，素材不用重新整理。默认「路线记录」，不想选的人一步也不用多走。',
      '用户调整的是「故事」而不是时间轴：按站排列，每站 3 个精选，照片、实况、视频混在一起。',
      '视频缩略图底部的细条表示<b>从原片里截了哪一段</b>；点开能看原因，也能换一段。',
      '「侧重」先统一设置，<b>每一站也可以单独改</b>；单独改过的站会标出来，统一设置不会覆盖它。主动不做拖动排序：路线本身就是时间顺序。',
    ]],
    stopPref: ['灵活度', '每一站单独设置侧重', [
      '大多数人只用顶部的统一设置；需要时再单独改某一站，比如南山多些风景、火锅多些人物。',
      '粒度选「站」而不是「天」：一天里常常有两个很不一样的地方，按天设置反而不准。',
      '单独改过的站在卡片上高亮显示，统一设置变化时不会覆盖它。',
    ]],
    'story.nogps': ['异常', '按时间分段，由用户命名', [
      '没有地点就没有地图开场和地名字幕。请用户给每段起名（选填），名字会直接用在字幕里。',
      '「主题讲述」需要知道每段在哪里拍的，没有定位时不可用；情绪短片和节奏混剪不受影响。',
    ]],
    'story.mood': ['讲法', '情绪短片：观点来自你', [
      '素材里没有「感受」。AI 如果替用户编一句「这次旅行让我想通了」，既不真实，也容易变成鸡汤。',
      '所以分工是：<b>用户写一句真实的话，AI 按起承转合搭结构</b>，按情绪选片（远景、黄昏、水面、背影），并起草描述画面的字幕。',
      '每句字幕都标出来源：「你的原话」还是「AI · 描述画面」，都可以直接改。',
      '不按时间排，按情绪排：第 2 天早上的轻轨，可以放在开头的「出发前」。',
    ]],
    'story.beat': ['讲法', '节奏混剪：剪辑技法说了算', [
      '不需要观点和事实，适合「不想多想、只想好看」的用户，也最依赖视频素材。',
      '按配乐节拍和画面的动作强度排：铺垫 → 爆点 → 高潮 → 收尾。',
      '转场按镜头关系自动选：段落开头闪白；<b>两个镜头运动方向一致就用甩镜</b>；其余卡点硬切。',
      '全片统一调色，几乎不加字，只在爆点放一次标题。',
    ]],
    'story.topic': ['讲法', '主题讲述：事实要有来源', [
      'AI 根据去过的地方和拍到的画面推荐题目，每个要点配上画面证据。',
      '事实准确是硬要求：每条都标来源；有争议的说法（比如火锅起源）提示改成「一种说法」；<b>用户确认过的才进字幕</b>。',
      '素材不够时如实提示「缺镜头」，用地图动画代替或跳过，<b>不用 AI 生成假画面</b>。',
      '需要先有选题再去拍的内容（例如商业观察），更适合以后的「出发前拍摄清单」，这次不做。',
    ]],
    why: ['可解释', '为什么选这个', [
      'AI 选片最大的问题是「黑箱」。这里列出入选的具体原因：画面质量、是否有人物、在这个讲法里起什么作用。',
      '视频会显示<b>从原片里截了哪几秒、为什么</b>；点波形上别的位置可以换一段，画面晃的地方会提醒。',
      '有原声的片段会标出来；不满意就在同一站的备选里点一下替换。',
    ]],
    rejected: ['可撤回', 'AI 剔除了什么', [
      '被剔除的 202 个素材分三类展示，每类都能一键恢复。',
      '明确说明<b>不会删除或修改相册原文件</b>，因为用户最怕 AI 动自己的照片。',
    ]],
    style: ['少问问题', '只问 3 个问题', [
      '只让用户选时长、风格和配乐，其余用默认值。<b>默认值跟着讲法变</b>：情绪短片默认电影感 + 钢琴，节奏混剪默认 30 秒 + 电子乐。',
      '风格用缩略图展示差异，不用文字描述。',
      '配乐来自可商用曲库，避免发布后因版权被限流。',
    ]],
    export: ['导出', '导出前说清楚大小和画质', [
      '先显示分辨率、时长和预计大小，用户知道要等多久、占多大空间。',
      '导出的视频直接存进相册，不需要登录或上传。',
    ]],
    'export.storage': ['异常', '存储空间不足：导出之前就说', [
      '在点「导出」<b>之前</b>就检查剩余空间，而不是导出到 90% 才失败。',
      '给出能直接走通的办法：改用 720P（大小不到一半，发社交平台基本看不出差别）；也可以先清理空间，成片已经保存在草稿箱里，不会丢。',
    ]],
    generate: ['加载', '可以离开的等待', [
      '显示正在做的具体步骤和已经拼进去的片段。',
      '锁屏或切到别的 App 都不影响，生成好了会通知。',
    ]],
    'generate.fail': ['异常', '生成中断', [
      '失败后先告诉用户<b>「你做的调整都还在」</b>，并逐条列出保留了什么，包括讲法和写下的字幕。',
      '支持从断点续传，不用从 0% 重来；也可以存进草稿箱稍后继续。',
    ]],
    preview: ['输出结果', '一支按路线讲述的 vlog', [
      '结构：路线地图开场 → 按站推进（字幕自动用地名和日期）→ 全程回顾结尾。',
      '<b>转场看镜头之间的关系</b>：同一站内跟着节拍硬切；换地点时在地图上走一段；跨天时背景换成目的地的天色。画面下方实时显示每一刀为什么这样剪。',
      '有原声的片段（列车进站、火锅沸腾、江上汽笛）会自动压低配乐，让原声露出来。',
      '不满意时有三层出口：换讲法、风格、配乐（整体）→ 调整某一站（局部）→ 专业剪辑（完全手动）。',
    ]],
    'preview.mood': ['输出结果', '情绪短片：四段，一句话', [
      '起承转合四段，段落之间叠化；镜头更长，配乐更慢。',
      '字幕只用用户确认过的句子。<b>不做 AI 配音</b>：想要旁白可以自己录，声音是自己的才可信。',
      '江上汽笛这类原声保留，配乐让一让。',
    ]],
    'preview.beat': ['输出结果', '节奏混剪：剪辑点都在拍子上', [
      '每个剪辑点对齐配乐节拍；段落开头闪白，运动方向一致的两个镜头用甩镜接起来。',
      '全片统一调色，只在爆点出现一次标题、露一下原声，其余镜头以配乐为主。',
      '这种讲法离不开视频：轻轨进楼、缆车过江、红油翻滚，都是动起来才好看。',
    ]],
    'preview.topic': ['输出结果', '主题讲述：要点 + 画面证据', [
      '每个要点先出标题，再用拍到的画面当证据，底部是讲解字幕和来源。',
      '只有确认过的事实才进字幕；缺镜头的要点用地图动画代替。',
    ]],
    share: ['完成之后', '降低「发出去」的门槛', [
      '很多人剪完了却卡在「配什么文案」。AI 按讲法写好文案和话题，可以直接改。',
      '还能<b>换个讲法再出一版</b>：素材和选片都整理好了，换讲法只要几秒。也可以出 15 秒精华版和路线海报。',
      '主动不做：站内社区、AI 配音、AI 生成画面，保证视频里都是真实的旅行。',
    ]],
  };

  /* ---------- 状态 ---------- */
  let S;
  const copySlots = arr => arr.map(s => [...s]);
  function initState(scenario) {
    S = {
      scenario, screen: 'home', sheet: null,
      mode: 'route', pref: 'balanced', duration: '1min', style: 'light', music: 0, opening: true, tone: 'simple', grade: 'teal',
      moodText: '', moodLines: null, topic: 'city', facts: {}, factFix: {}, fills: {}, cuts: {},
      clock: null, res: '1080P', prefStop: null,
      dismissed: false, bgTask: false, analyzed: false, manualRange: false, range: 0,
      draft: false, finished: false, genRetried: false, resumeFrom: 0, failShown: false,
      swapAll: null, swapOne: null,
      stops: T.stops.map(st => ({ ...st, deleted: false, offset: 0, named: '', pref: null, sel: [] })),
      mood: T.mood.chapters.map(c => copySlots(c.slots)),
      beat: T.beat.sections.map(c => copySlots(c.slots)),
      topics: Object.fromEntries(T.topics.map(t => [t.id, t.points.map(p => copySlots(p.slots))])),
    };
    S.stops.forEach(st => { st.sel = pick(st); });
  }
  const isNoGps = () => S.scenario === 'nogps';
  const isFew = () => S.scenario === 'few';
  const alive = () => S.stops.filter(s => !s.deleted);
  const getStop = id => S.stops.find(s => s.id === id);
  const stopLabel = st => (isNoGps() ? (st.named || st.timeLabel) : st.name);
  const dayDate = st => st.timeLabel.split(' · ')[0];
  const liveSlots = arr => arr.filter(s => !getStop(s[0]).deleted);
  const curTopic = () => T.topics.find(t => t.id === S.topic);
  const modeName = () => (isNoGps() && S.mode === 'route' ? '按时间记录' : MODES[S.mode].name);
  const cutOf = (st, ci) => S.cuts[`${st.id}:${ci}`] || st.cands[ci].cut;

  // 每一站可以单独设置侧重（st.pref），没设置时跟随统一设置（S.pref）
  const PREF_NAMES = { balanced: '平衡', people: '多些人物', scenery: '多些风景' };
  const PREF_SHORT = { balanced: '平衡', people: '人物', scenery: '风景' };
  const prefOf = st => st.pref || S.pref;
  function ranked(st) {
    const pref = prefOf(st);
    const bonus = c => (pref === 'people' ? (c.people ? 14 : 0) : pref === 'scenery' ? (c.people ? 0 : 14) : 0);
    return st.cands.map((c, i) => ({ i, sc: c.q + bonus(c) })).sort((a, b) => b.sc - a.sc).map(o => o.i);
  }
  function pick(st) {
    const r = ranked(st);
    return [0, 1, 2].map(k => r[(st.offset + k) % r.length]);
  }

  function tripInfo() {
    if (isFew()) return { h1: '磁器口 · 半日', title: '磁器口半日游', range: '5月2日 · 下午', stats: [[9, '张照片'], [0, '段视频'], [1, '个地点']], meta: '9 张照片 · 1 个地点 · 5月2日', count: 9 };
    const stats = [[T.photos, '张照片'], [T.lives, '个实况'], [T.videos, '段视频']];
    if (isNoGps()) return { h1: '4 天的旅行', title: '4月30日 – 5月3日', range: '4月30日 – 5月3日 · 未识别到地点', stats, meta: '这 4 天拍了 440 个照片和视频，是平时的 6 倍', count: 440 };
    return { h1: T.title, title: T.title, range: T.range, stats, meta: `440 个素材，其中 ${T.videos} 段视频 · 6 个地点`, count: 440 };
  }
  const NOMINAL = { '15s': 15, '30s': 30, '1min': 60, '3min': 180 };
  const fmtT = sec => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
  const STYLE_NAMES = { light: '轻快', film: '电影感', diary: '手帐' };
  const GRADES = { teal: '青橙', film: '胶片', none: '原色' };
  const SKY = {
    morning: 'linear-gradient(180deg,#7fb6e6,#d4ebf5)',
    afternoon: 'linear-gradient(180deg,#e6b77e,#f6e2c4)',
    dusk: 'linear-gradient(180deg,#ff9a6b,#7b4a8e)',
    night: 'linear-gradient(180deg,#0f1440,#2b2466)',
  };
  const TOD = { morning: '早上的天色', afternoon: '下午的天色', dusk: '傍晚的天色', night: '夜色' };

  /* ---------- 情绪短片的字幕：感受只用用户原话，AI 只写描述画面的句子 ---------- */
  function sentences(t) {
    return (t.match(/[^。！？!?；;\n]+[。！？!?；;]?/g) || []).map(s => s.trim()).filter(Boolean);
  }
  function makeMoodLines(text) {
    const parts = sentences(text);
    const first = parts[0] || '';
    const last = parts.length > 1 ? parts[parts.length - 1] : '';
    return T.mood.chapters.map(ch => {
      if (ch.ai) return { text: ch.ai, src: 'ai' };
      if (ch.from === 'first') return { text: last ? first : '', src: 'you', ph: '再写一句出发前的状态（选填）' };
      return { text: last || first, src: 'you' };
    });
  }
  function ensureMoodLines() {
    if (S.mode === 'mood' && !S.moodLines) {
      S.moodText = T.mood.sample;
      S.moodLines = makeMoodLines(S.moodText);
    }
  }

  /* ---------- 主题讲述：事实状态 ---------- */
  const factKey = i => `${S.topic}:${i}`;
  const factState = i => S.facts[factKey(i)] || curTopic().points[i].st;
  const factText = i => { const p = curTopic().points[i]; return S.factFix[factKey(i)] ? p.fix : p.fact; };
  const pendingFacts = () => curTopic().points.filter((p, i) => factState(i) !== 'ok').length;

  /* ---------- 槽位：每种讲法里的一个镜头位置，统一用 ref 字符串定位 ----------
   * r:站:序号（路线）  m:段:序号（情绪）  b:段:序号（节奏）  t:要点:序号（主题）
   */
  function slotAt(ref) {
    const [m, a, b] = ref.split(':');
    if (m === 'r') {
      const st = getStop(a), k = +b;
      return { st, ci: st.sel[k], set: ci => { st.sel[k] = ci; }, used: st.sel };
    }
    const arr = m === 'm' ? S.mood[+a] : m === 'b' ? S.beat[+a] : S.topics[S.topic][+a];
    const slot = arr[+b], st = getStop(slot[0]);
    return { st, ci: slot[1], set: ci => { slot[1] = ci; }, used: arr.filter(s => s[0] === st.id).map(s => s[1]) };
  }
  function slotContext(ref) {
    const [m, a] = ref.split(':');
    if (m === 'm') { const ch = T.mood.chapters[+a]; return `放在「${ch.n} · ${ch.t}」：${ch.why}`; }
    if (m === 'b') { const sec = T.beat.sections[+a]; return `放在「${sec.n}」：${sec.d}`; }
    if (m === 't') return `当作「${curTopic().points[+a].t}」的画面证据`;
    return '';
  }
  // 当前讲法下，按播放顺序排好的全部镜头
  function flatShots() {
    if (S.duration === '15s') return T.fewCands.map(c => ({ c }));
    const out = [];
    const add = s => { const st = getStop(s[0]); out.push({ st, c: st.cands[s[1]] }); };
    if (S.mode === 'mood') S.mood.forEach(a => liveSlots(a).forEach(add));
    else if (S.mode === 'beat') S.beat.forEach(a => liveSlots(a).forEach(add));
    else if (S.mode === 'topic') S.topics[S.topic].forEach((a, i) => { if (S.fills[factKey(i)] !== 'skip' || a.length) liveSlots(a).forEach(add); });
    else {
      const per = S.duration === '30s' ? 2 : 3;
      alive().forEach(st => st.sel.slice(0, per).forEach(ci => out.push({ st, c: st.cands[ci] })));
    }
    return out;
  }

  /* ---------- 定时器（切页时统一清理）---------- */
  const timers = new Set();
  function later(fn, ms) {
    const id = setTimeout(() => { timers.delete(id); fn(); }, ms);
    timers.add(id);
    return id;
  }
  function clearTimers() {
    timers.forEach(clearTimeout);
    timers.clear();
    cancelAnimationFrame(PL.raf);
  }
  function count(el, from, to, dur, fmt) {
    const t0 = performance.now();
    (function f(now) {
      if (!el.isConnected) return;
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = fmt(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 2))));
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }

  /* ---------- 公共片段 ---------- */
  function nav(title, backAct, right = '') {
    return `<div class="nav"><button class="nav-btn" data-act="${backAct}" aria-label="返回">${icon('chevL', 24)}</button><div class="nav-title">${title}</div>${right}</div>`;
  }
  // 故事线里的一个镜头缩略图：左上角写理由，视频底部的细条表示截取了原片的哪一段
  function thumb(ref, st, ci, tag, warn, cls = '') {
    const c = st.cands[ci];
    let clip = '';
    if (c.k === 'v') {
      const [a, b] = cutOf(st, ci);
      clip = `<span class="mini-clip"><i style="left:${(a / c.len * 100).toFixed(1)}%;width:${((b - a) / c.len * 100).toFixed(1)}%"></i></span>`;
    }
    const sw = S.swapOne === ref || (S.swapAll === st.id && ref[0] === 'r');
    return `<button class="thumb ${clip ? 'has-clip' : ''} ${sw ? 'swapped' : ''} ${cls}" data-act="why" data-ref="${ref}" aria-label="查看选择理由">${P(c.s, c)}<span class="why-tag ${warn ? 'warn' : ''}">${esc(tag)}</span>${clip}</button>`;
  }

  /* ================= 页面 ================= */
  const SCREENS = {};
  const AFTER = {};
  const DARK = new Set(['analyze', 'generate', 'preview']);

  /* ---------- 首页 ---------- */
  SCREENS.home = () => {
    const info = tripInfo();
    const strip = isFew()
      ? T.fewCands.slice(0, 4).map(c => P(c.s, c)).join('')
      : [T.stops[0].cands[0], T.stops[1].cands[0], T.stops[2].cands[0], T.stops[3].cands[1]].map(c => P(c.s, { ...c, badge: false })).join('');
    let card = '';
    if (S.bgTask) {
      card = `<div class="trip-card">
        <div class="trip-eyebrow"><span class="spinner" style="width:12px;height:12px;border-width:2px"></span>正在后台整理</div>
        <div class="trip-title">「${info.title}」</div>
        <div class="bg-progress"><i></i></div>
        <div class="trip-meta">整理好了会通知你，可以先去做别的</div></div>`;
    } else if (S.finished || S.draft) {
      card = '';
    } else if (S.analyzed && !isFew()) {
      card = `<div class="trip-card">
        <div class="map-bg">${isNoGps() ? '' : routeMap(alive(), { dark: true, labels: false, bare: true })}</div>
        <div class="trip-eyebrow"><span class="pulse"></span>整理好了</div>
        <div class="trip-title">「${info.title}」<br>${alive().length} ${isNoGps() ? '段' : '站'} · ${alive().length * 3} 个精选片段</div>
        <div class="trip-actions" style="margin-top:16px"><button class="btn white sm" data-act="toStory">查看故事线 →</button></div></div>`;
    } else if (S.scenario !== 'notrip' && !S.dismissed) {
      card = `<div class="trip-card">
        <div class="map-bg">${isNoGps() || isFew() ? '' : routeMap(T.stops, { dark: true, labels: false, bare: true })}</div>
        <div class="trip-eyebrow"><span class="pulse"></span>旅行回来啦？</div>
        <div class="trip-title">把「${info.title}」<br>做成一支 vlog</div>
        <div class="trip-meta">${info.meta}</div>
        <div class="trip-strip">${strip}<div class="more">+${info.count - 4}</div></div>
        <div class="trip-actions"><button class="btn white sm" data-act="toConfirm">去做成 vlog →</button><button class="later" data-act="dismissCard">以后再说</button></div></div>`;
    }
    const tools = [
      ['剪辑', 'scissors', 'linear-gradient(135deg,#5B8CFF,#3D5BFF)'],
      ['模板', 'grid', 'linear-gradient(135deg,#FFB13D,#FF7A3D)'],
      ['AI 特效', 'sparkles', 'linear-gradient(135deg,#B05CFF,#7A3DFF)'],
      ['足迹成片', 'route', 'var(--grad)', true],
      ['字幕识别', 'cc', 'linear-gradient(135deg,#2ED3A0,#18A874)'],
      ['智能抠像', 'user', 'linear-gradient(135deg,#4FC3F7,#2F8FE0)'],
      ['美颜', 'smile', 'linear-gradient(135deg,#FF8FB1,#FF5C8A)'],
      ['更多', 'more', 'linear-gradient(135deg,#A0A0B4,#7A7A90)'],
    ].map(([n, ic, bg, hot]) => `<button class="tool ${hot && (S.scenario === 'notrip' || S.dismissed) ? 'hl' : ''}" data-act="${hot ? 'toolEntry' : 'toolOther'}"><span class="ti" style="background:${bg}">${icon(ic, 24)}</span>${n}${hot ? '<span class="new">NEW</span>' : ''}</button>`).join('');

    let drafts = '';
    if (S.finished) drafts += `<div class="draft">${P('hongya', { v: 0 })}<div><div class="dt">${shareTitle()}</div><div class="dm">刚刚 · ${fmtT(NOMINAL[S.duration])} · ${S.duration === '15s' ? '照片卡点' : modeName()} · 已导出</div></div></div>`;
    if (S.draft) drafts += `<div class="draft pending">${P('hongya', { v: 0 })}<div><div class="dt">${tripInfo().title}<span class="badge">待生成</span></div><div class="dm">讲法、选片和设置已保存</div></div><button class="btn primary sm" data-act="resumeDraft">继续</button></div>`;
    drafts += `<div class="draft">${P('liziba', { v: 3 })}<div><div class="dt">周末骑行</div><div class="dm">3 天前 · 0:42</div></div></div>`;
    drafts += `<div class="draft">${P('cheers', { v: 0 })}<div><div class="dt">小周生日</div><div class="dm">上周 · 1:15</div></div></div>`;

    return `<div class="screen-body home">
      <header class="home-head"><div class="logo">Vlog Studio<span class="tag">概念演示</span></div><div class="avatar">林</div></header>
      ${card}
      <div class="tools">${tools}</div>
      <div class="sec-title">我的草稿 <small>全部</small></div>
      ${drafts}
    </div>
    <nav class="tabbar">
      <span class="tab on">${icon('home', 22)}首页</span><span class="tab">${icon('grid', 22)}模板</span>
      <span class="tab"><span class="tab-plus">${icon('plus', 20, 2.6)}</span></span>
      <span class="tab">${icon('bell', 22)}消息</span><span class="tab">${icon('user', 22)}我的</span>
    </nav>`;
  };
  AFTER.home = () => {
    if (!S.bgTask) return;
    later(() => {
      S.bgTask = false;
      S.analyzed = true;
      render(true);
      showBanner();
    }, 2800);
  };

  /* ---------- 没检测到旅行 ---------- */
  const RANGES = ['五一假期 4.30–5.3', '最近 7 天', '最近 30 天', '自定义…'];
  SCREENS.notrip = () => `${nav('足迹成片', 'toHome')}
    <div class="screen-body"><div class="empty">
      <div class="empty-ill">${icon('mapPin', 52, 1.5)}</div>
      <h2>最近 30 天没有发现旅行</h2>
      <p>当照片显示你<b>离开常住城市超过 1 天</b>，<br>我们会把它识别为一次旅行。<br>你也可以直接选一段时间：</p>
      <div class="range-chips">${RANGES.map((r, i) => `<button class="chip ${S.range === i ? 'on' : ''}" data-act="pickRange" data-i="${i}">${r}</button>`).join('')}</div>
    </div></div>
    <div class="footer-bar"><button class="btn primary block" data-act="manualNext">下一步</button></div>`;

  /* ---------- 确认旅行范围 ---------- */
  SCREENS.confirm = () => {
    const info = tripInfo();
    let cells;
    if (isFew()) {
      cells = T.fewCands.slice(0, 8).map((c, i) => `<div class="cell">${P(c.s, c)}${i === 7 ? '<div class="more">+1</div>' : ''}</div>`).join('');
    } else {
      const pool = [];
      [0, 1].forEach(k => T.stops.forEach(st => pool.push(st.cands[k])));
      cells = pool.map((c, i) => `<div class="cell">${P(c.s, c)}${i === 11 ? `<div class="more">+${info.count - 12}</div>` : ''}</div>`).join('');
    }
    const warn = isFew() ? `<div class="warn-card"><div class="wt">${icon('alert', 18)}素材有点少</div>
      <p>1 分钟的 vlog 一般需要 15 个以上的素材，这次只有 9 张照片，硬凑会让同一张图反复出现。</p></div>` : '';
    const foot = isFew()
      ? `<button class="btn primary block" data-act="fewQuick">${icon('bolt', 18)}做一支 15 秒照片卡点</button><button class="btn ghost block" data-act="fewAdd">从相册再补充一些</button>`
      : `<button class="btn primary block" data-act="startAnalyze">开始整理 · 约 30 秒</button>`;
    const camRow = isFew() ? '' : `<div class="row"><div>包含相机拍的视频<div class="rd">${T.camVideos} 段来自运动相机、云台相机等，${isNoGps() ? '按拍摄时间放进对应的时段' : '没有定位的按拍摄时间对齐到路线上'}</div></div><button class="toggle on" data-act="toggle" aria-label="包含相机拍的视频"></button></div>`;
    // 相机时间不准：用同一个画面算出偏差，请用户确认后再校准
    let clock = '';
    if (S.scenario === 'clock' && S.clock !== 'fix') {
      clock = `<div class="warn-card clock-card" id="clockCard"><div class="wt">${icon('alert', 18)}相机时间和手机差了 8 小时</div>
        <p>有 ${T.camVideos} 段相机视频的时间比手机慢 8 小时，可能是相机的时区没设置。我们找到了同一个画面：</p>
        <div class="clock-pair"><div>${P('hongya', { v: 0, k: 'v', len: 134 })}<span>相机记录 4月30日 12:06</span></div><div>${P('hongya', { v: 4 })}<span>手机拍摄 4月30日 20:06</span></div></div>
        <div class="clock-btns"><button class="btn primary sm" data-act="clockFix">按手机时间校准</button><button class="btn ghost sm" data-act="clockManual">我自己调整</button></div></div>`;
    } else if (S.scenario === 'clock') {
      clock = `<div class="ok-line">${icon('check', 15, 2.6)}已把 ${T.camVideos} 段相机视频的时间加 8 小时，和手机对齐<button class="mini" data-act="clockUndo">撤销</button></div>`;
    }
    return `${nav('足迹成片', 'toHome')}
    <div class="screen-body pad">
      <div class="eyebrow">${S.manualRange ? '你选择的时间范围' : '检测到的旅行'}</div>
      <h1 class="h1">${info.h1}</h1>
      <div class="sub">${info.range}</div>
      <div class="stats">${info.stats.map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join('')}</div>
      <div class="mosaic">${cells}</div>
      ${warn}${clock}
      <div class="list-card">
        <button class="row" style="width:100%" data-act="rangeTip">时间范围<span class="rv">${isFew() ? '5月2日' : '4月30日 – 5月3日'}${icon('chevR', 16)}</span></button>
        ${camRow}
        <div class="row"><div>排除截图和录屏<div class="rd">车票、导航截图不会进入成片</div></div><button class="toggle on" data-act="toggle" aria-label="排除截图和录屏"></button></div>
        <div class="row"><div>排除隐藏相册</div><button class="toggle on" data-act="toggle" aria-label="排除隐藏相册"></button></div>
      </div>
      <div class="privacy">${icon('lock', 14)}素材只在手机本地分析，不会上传到服务器</div>
    </div>
    <div class="footer-bar">${foot}</div>`;
  };

  /* ---------- AI 整理中 ---------- */
  SCREENS.analyze = () => {
    const ng = isNoGps();
    const labels = ng
      ? ['读取拍摄时间和地点', '按拍摄时间分段', '剔除重复、模糊和截图', '挑高光，视频里截最好的几秒']
      : ['读取拍摄时间和地点', '按路线分站，对齐相机视频', '剔除重复、模糊和截图', '挑高光，视频里截最好的几秒'];
    const max = Math.max(...T.stops.map(s => s.total));
    const visual = ng
      ? `<div class="time-strip" id="tstrip" hidden>${T.stops.map((s, i) => `<div class="ts-seg"><div class="bar" style="height:${Math.round(s.total / max * 130)}px;--d:${i * 0.12}s"></div><div class="lb">${s.date.replace('.0', '.')} ${s.timeLabel.split(' · ')[1]}</div></div>`).join('')}</div>`
      : routeMap(T.stops, { dark: true, cls: 'pre' });
    return `<div class="nav"><button class="nav-btn" data-act="cancelAnalyze" aria-label="取消">${icon('x', 22)}</button><div class="nav-title">${tripInfo().title}</div></div>
    <div class="an-wrap">
      <div class="an-visual" id="anVisual">${visual}</div>
      <div class="an-title">正在整理你的旅行</div>
      <div class="an-sub">素材只在手机本地处理 · 约 30 秒</div>
      <ul class="an-steps">${labels.map((l, i) => `<li class="an-step" id="as${i}"><span class="st"></span><span>${l}</span><span class="cnt ${ng && i === 0 ? 'warn' : ''}" id="ac${i}"></span></li>`).join('')}</ul>
      <div class="an-bar"><i id="anBar"></i></div>
    </div>
    <div class="footer-bar"><button class="btn ghost block" data-act="toBackground">放到后台，好了通知我</button></div>`;
  };
  AFTER.analyze = () => {
    const ng = isNoGps();
    const bar = $('#anBar');
    const seq = [
      { dur: 1300, run: el => count(el, 0, 440, 1100, v => `${v}/440`), done: ng ? '仅 8% 有位置' : '440/440' },
      {
        dur: 1700, run: el => {
          if (ng) $('#tstrip').hidden = false;
          else $('#anVisual .route-map').classList.replace('pre', 'is-anim');
          count(el, 1, 6, 1400, v => (ng ? `${v} 段` : `${v} 站`));
        },
      },
      { dur: 1200, run: el => count(el, 0, 202, 1000, v => `−${v}`) },
      { dur: 1100, run: el => count(el, 0, 18, 900, v => `${v} 个`) },
    ];
    let t = 200;
    seq.forEach((s, i) => {
      later(() => {
        const li = $('#as' + i);
        li.classList.add('active');
        li.querySelector('.st').innerHTML = '<i class="spinner" style="width:16px;height:16px"></i>';
        s.run($('#ac' + i));
        bar.style.width = (i * 25 + 10) + '%';
      }, t);
      t += s.dur;
      later(() => {
        const li = $('#as' + i);
        li.classList.remove('active');
        li.classList.add('done');
        li.querySelector('.st').innerHTML = icon('check', 13, 3);
        if (s.done) $('#ac' + i).textContent = s.done;
        bar.style.width = ((i + 1) * 25) + '%';
      }, t);
    });
    later(() => { S.analyzed = true; go('story'); }, t + 600);
  };

  /* ---------- 故事线 ---------- */
  function stopCard(st, i) {
    const c = DAY_COLORS[st.day];
    const meta = `<div class="stop-meta">${isNoGps() ? '' : st.timeLabel + ' · '}${st.total} 个素材 → 选了 3 个</div>`;
    const ttl = isNoGps()
      ? `<input class="name-input" data-id="${st.id}" maxlength="12" placeholder="${st.timeLabel}（点击命名）" value="${esc(st.named)}">${meta}`
      : `<button class="stop-name" data-act="rename" data-id="${st.id}">${esc(st.name)}${icon('edit', 14)}</button>${meta}`;
    const thumbs = st.sel.map((ci, k) => {
      const cd = st.cands[ci];
      return thumb(`r:${st.id}:${k}`, st, ci, cd.flaw || cd.tags[0], !!cd.flaw);
    }).join('');
    return `<div class="stop" id="stop-${st.id}" style="--c:${c}">
      <div class="stop-h"><span class="stop-n">${i + 1}</span><div class="stop-ttl">${ttl}</div></div>
      <div class="thumbs" id="th-${st.id}">${thumbs}</div>
      <div class="stop-act">
        <button class="mini" data-act="shuffle" data-id="${st.id}">${icon('refresh', 15)}换一批</button>
        <button class="mini" data-act="openAll" data-id="${st.id}">${icon('image', 15)}全部 ${st.total} 个</button>
        <button class="mini pref-mini ${st.pref ? 'own' : ''}" data-act="stopPref" data-id="${st.id}">${icon('sliders', 15)}侧重：${st.pref ? PREF_SHORT[st.pref] : '统一'}</button>
        <button class="mini danger" data-act="delStop" data-id="${st.id}">${icon('trash', 15)}删除</button>
      </div></div>`;
  }
  function storyRoute() {
    const ng = isNoGps();
    const list = alive();
    const head = ng
      ? `<div class="nogps-note">${icon('info', 20)}<div><b>照片没有拍摄地点</b>只有 8% 的素材带位置信息（拍摄时可能关闭了相机定位），已按拍摄时间分成 ${list.length} 段。给每段起个名字，字幕会用到，不填也可以。</div></div>`
      : `<div class="map-card">${routeMap(list, { clickable: true })}<div class="map-foot"><span>共 ${list.length} 站 · 点击站点可定位</span><span>${T.range}</span></div></div>`;
    let body = '', lastDay = 0;
    list.forEach((st, i) => {
      if (st.day !== lastDay) {
        lastDay = st.day;
        body += `<div class="day-h"><i style="background:${DAY_COLORS[st.day]}"></i>${ng ? `第 ${st.day} 天` : `DAY ${st.day}`} · ${dayDate(st)}</div>`;
      }
      body += stopCard(st, i);
    });
    const prefs = [['balanced', '平衡'], ['people', '多些人物'], ['scenery', '多些风景']]
      .map(([k, l]) => `<button class="chip ${S.pref === k ? 'on' : ''}" data-act="setPref" data-v="${k}">${l}</button>`).join('');
    return `${head}
      <button class="ai-sum" data-act="openRejected"><span class="spark">${icon('sparkles', 16)}</span><span>从 <b>440</b> 个素材里选出 <b>${list.length * 3}</b> 个，剔除了 <b>202</b> 个</span><span class="go">查看${icon('chevR', 14)}</span></button>
      <div class="pref"><span class="lbl">统一侧重</span>${prefs}</div>
      <div class="pref-tip">每一站也可以单独设置：点每站下方的「侧重」</div>
      ${body}`;
  }
  function stopPrefSheet(id) {
    const st = getStop(id);
    const opts = [
      [null, `跟随统一设置`, `现在是「${PREF_NAMES[S.pref]}」，统一设置改了它也跟着改`],
      ['people', '多些人物', '合影、有朋友入镜的画面优先'],
      ['scenery', '多些风景', '地标、远景、空镜优先'],
      ['balanced', '平衡', '只看画面质量'],
    ];
    S.sheet = 'stopPref';
    S.prefStop = id;
    openSheet(`<div class="sheet-head"><b>「${esc(stopLabel(st))}」侧重什么</b><button class="x" data-act="closeSheet" aria-label="关闭">${icon('x', 16)}</button></div>
      <div class="pref-opts">${opts.map(([v, t, d]) => `<button class="pref-opt ${st.pref === v ? 'on' : ''}" data-act="setStopPref" data-v="${v || ''}"><span class="radio"></span><span><b>${t}</b><small>${d}</small></span></button>`).join('')}</div>
      <div class="sheet-note">只影响这一站的 3 个精选，其他站不变。</div>`);
  }
  function storyMood() {
    const lines = S.moodLines;
    const input = `<div class="mood-in">
      <div class="mi-h">${icon('heart', 16)}这次想说点什么？</div>
      <textarea id="moodText" rows="3" maxlength="80" placeholder="${esc(S.moodPh || '写一句你的真实想法：出发前的状态，或者路上想明白的事')}">${esc(S.moodText)}</textarea>
      <div class="mi-q">${T.mood.prompts.map((q, i) => `<button class="chip" data-act="moodQ" data-i="${i}">${q}</button>`).join('')}</div>
      <div class="mi-foot"><button class="link-mini" data-act="moodSample">填入示例（演示用）</button><button class="btn primary sm" data-act="moodGen">${lines ? '重新生成字幕' : '生成字幕草稿'}</button></div>
      <div class="mi-note">${icon('lock', 12)}<span>AI 不替你写感受：表达感受的句子只用你的原话，AI 只写描述画面的句子。</span></div>
    </div>`;
    const chaps = T.mood.chapters.map((ch, i) => {
      const th = liveSlots(S.mood[i]).map(s => {
        const st = getStop(s[0]), c = st.cands[s[1]];
        return thumb(`m:${i}:${S.mood[i].indexOf(s)}`, st, s[1], c.tags[0]);
      }).join('');
      const ln = lines && lines[i];
      const line = ln
        ? `<div class="line"><span class="src ${ln.src}">${ln.src === 'you' ? '你的原话' : 'AI · 描述画面'}</span><input class="line-input" data-i="${i}" value="${esc(ln.text)}" placeholder="${esc(ln.ph || '')}" maxlength="40" aria-label="第 ${i + 1} 段字幕"></div>`
        : `<div class="line empty">写下想说的话后，这里会生成字幕草稿</div>`;
      return `<div class="chap"><div class="chap-h"><span class="chap-n">${ch.n}</span><b>${ch.t}</b><span class="chap-why">${ch.why}</span></div><div class="thumbs wide">${th}</div>${line}</div>`;
    }).join('');
    return `${input}<div class="sec-label">按情绪排，不按时间排 · 4 段</div>${chaps}`;
  }
  function beatWave() {
    const counts = S.beat.map(a => liveSlots(a).length);
    const total = counts.reduce((a, b) => a + b, 0) || 1;
    const N = 56;
    const lift = [0.45, 1, 0.9, 0.4];
    let bars = '', acc = 0, sec = 0;
    for (let i = 0; i < N; i++) {
      while (sec < counts.length - 1 && i / N >= (acc + counts[sec]) / total) { acc += counts[sec]; sec++; }
      const h = 18 + lift[sec] * 70 * (0.45 + 0.55 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.37)));
      bars += `<i class="${i % 4 === 0 ? 'k' : ''}" style="height:${h.toFixed(0)}%"></i>`;
    }
    const lb = T.beat.sections.map((s, i) => `<span style="flex:${counts[i] || 0.01}">${s.n}</span>`).join('');
    return `<div class="wave">${bars}</div><div class="wave-lb">${lb}</div>`;
  }
  function storyBeat() {
    const m = T.music[S.music];
    const grades = Object.entries(GRADES).map(([k, l]) => `<button class="chip ${S.grade === k ? 'on' : ''}" data-act="setGrade" data-v="${k}">${l}</button>`).join('');
    const secs = T.beat.sections.map((sec, i) => {
      let prev = null, strip = '';
      liveSlots(S.beat[i]).forEach((s, j) => {
        const st = getStop(s[0]), c = st.cands[s[1]];
        const tr = j === 0 ? '闪白' : (prev && prev.mv && prev.mv === c.mv ? '甩镜' : '硬切');
        strip += `<span class="tr ${tr === '甩镜' ? 'hot' : ''}">${tr}</span>` + thumb(`b:${i}:${S.beat[i].indexOf(s)}`, st, s[1], `动作 ${c.en}/5`, false, 'sm');
        prev = c;
      });
      return `<div class="bsec"><div class="bsec-h"><b>${sec.n}</b><span>${sec.d}</span><span class="cnt">${liveSlots(S.beat[i]).length} 个镜头</span></div><div class="bstrip">${strip}</div></div>`;
    }).join('');
    return `<div class="beat-card">
        <div class="bc-h"><span class="mi">${icon('music', 18)}</span><div><div class="mn">${m.name}</div><div class="md">${m.desc} · 剪辑点对齐节拍</div></div><button class="mini" data-act="beatMusic">换一首</button></div>
        ${beatWave()}
      </div>
      <div class="pref"><span class="lbl">调色</span>${grades}</div>
      <div class="sec-label">按节拍和动作强度排 · 镜头之间写着转场方式</div>
      ${secs}`;
  }
  function storyTopic() {
    const tp = curTopic();
    const picks = T.topics.map(t => `<button class="topic ${S.topic === t.id ? 'on' : ''}" data-act="setTopic" data-v="${t.id}"><span class="tk">${t.kind}</span><b>${t.title}</b><span class="tm">${t.points.length} 个要点 · 现有画面能覆盖 ${t.points.filter(p => p.slots.length).length} 个</span></button>`).join('');
    const points = tp.points.map((p, i) => {
      const st = factState(i);
      const stl = { ok: '来源一致', check: '待你确认', disputed: '说法不一' }[st];
      const act = st === 'check' ? `<button class="mini" data-act="factOk" data-i="${i}">我核对过了</button>`
        : st === 'disputed' ? `<button class="mini" data-act="factFix" data-i="${i}">改成「一种说法」</button>` : '';
      const fact = `<div class="fact st-${st}"><p>${esc(factText(i))}</p><div class="fact-f"><span class="src">来源：${p.src}</span><span class="stl">${st === 'ok' ? icon('check', 11, 3) : icon('alert', 11, 2.4)}${stl}</span>${act}</div></div>`;
      const slots = liveSlots(S.topics[tp.id][i]);
      const fill = S.fills[factKey(i)] || 'map';
      const media = slots.length
        ? `<div class="thumbs wide">${slots.map(s => thumb(`t:${i}:${S.topics[tp.id][i].indexOf(s)}`, getStop(s[0]), s[1], getStop(s[0]).name)).join('')}</div>`
        : `<div class="missing">${icon('image', 18)}<div><b>缺镜头：${p.missing || '对应的站已被删除'}</b>
            <div class="chips"><button class="chip ${fill === 'map' ? 'on' : ''}" data-act="setFill" data-i="${i}" data-v="map">用地图动画代替</button><button class="chip ${fill === 'skip' ? 'on' : ''}" data-act="setFill" data-i="${i}" data-v="skip">跳过这个要点</button></div>
            <div class="ms">不会用 AI 生成假画面</div></div></div>`;
      return `<div class="point ${!slots.length && fill === 'skip' ? 'skipped' : ''}"><div class="pt-h"><span class="pt-n">${String(i + 1).padStart(2, '0')}</span><b>${p.t}</b></div>${fact}${media}</div>`;
    }).join('');
    return `<div class="tp-h">AI 根据你去过的地方和拍到的画面，推荐两个能讲的题目</div>
      <div class="topics">${picks}</div>
      <button class="mini topic-custom" data-act="topicCustom">${icon('edit', 14)}自己写一个题目</button>
      <div class="sec-label">${tp.points.length} 个要点 · 每条事实都标来源，确认过的才进字幕</div>
      ${points}`;
  }
  function footMeta() {
    const n = flatShots().length;
    if (S.mode === 'mood') return `<b>4</b> 段 · ${n} 个片段<br>${S.moodLines ? '字幕草稿已生成，可以直接改' : '写一句话后生成字幕'}`;
    if (S.mode === 'beat') return `<b>${n}</b> 个片段 · ${T.music[S.music].desc.split(' · ')[1] || ''}<br>默认 30 秒，下一步可改`;
    if (S.mode === 'topic') {
      const pend = pendingFacts();
      return `<b>${curTopic().points.length}</b> 个要点 · ${n} 个片段<br>${pend ? `${pend} 条待确认，确认后才进字幕` : '事实都已确认'}`;
    }
    return `<b>${alive().length * 3}</b> 个片段<br>默认 1 分钟，下一步可改`;
  }
  SCREENS.story = () => {
    const modes = T.modes.map(m => {
      const off = m.id === 'topic' && isNoGps();
      const name = m.id === 'route' && isNoGps() ? '按时间记录' : m.name;
      return `<button class="mode ${S.mode === m.id ? 'on' : ''} ${off ? 'off' : ''}" data-act="setMode" data-v="${m.id}">${icon(m.ic, 18)}<span>${name}</span></button>`;
    }).join('');
    const desc = S.mode === 'route' && isNoGps() ? '没有地点信息，按拍摄时间一段一段讲。' : MODES[S.mode].desc;
    const body = { route: storyRoute, mood: storyMood, beat: storyBeat, topic: storyTopic }[S.mode]();
    return `${nav('故事线', 'storyBack')}
    <div class="mode-bar"><div class="modes" role="tablist" aria-label="讲法">${modes}</div><div class="mode-desc">${desc}</div></div>
    <div class="screen-body story" id="storyMain">${body}</div>
    <div class="footer-bar story-foot"><div class="foot-meta">${footMeta()}</div><button class="btn primary" data-act="openStyle">下一步：选风格</button></div>`;
  };
  AFTER.story = () => {
    S.swapAll = S.swapOne = null;
  };

  /* ---------- 为什么选这个（所有讲法共用）---------- */
  function stability(c, t) {
    const [a, b] = c.cut;
    if (t >= a && t <= b) return 0.9 + 0.08 * Math.abs(Math.sin(t * 3.1));
    const near = Math.max(0, 1 - Math.min(Math.abs(t - a), Math.abs(t - b)) / (c.len * 0.12));
    return 0.22 + 0.4 * Math.abs(Math.sin(t * 0.37 + c.len)) * Math.abs(Math.cos(t * 0.11)) + 0.3 * near;
  }
  function clipBox(ref, st, ci) {
    const c = st.cands[ci];
    const [a, b] = cutOf(st, ci);
    const N = 44;
    let bars = '';
    for (let j = 0; j < N; j++) bars += `<i style="height:${Math.round(stability(c, (j + 0.5) / N * c.len) * 100)}%"></i>`;
    const mine = !!S.cuts[`${st.id}:${ci}`];
    return `<div class="clip">
      <div class="clip-h"><b>从 ${fmtLen(c.len)} 的视频里截了 ${fmtLen(a)}–${fmtLen(b)}</b>${c.cam ? '<span>相机</span>' : ''}</div>
      <div class="clip-bar" data-act="moveCut" data-ref="${ref}">${bars}<div class="clip-win" style="left:${(a / c.len * 100).toFixed(1)}%;width:${((b - a) / c.len * 100).toFixed(1)}%"></div></div>
      <div class="clip-axis"><span>0:00</span><span>柱子越高，画面越稳、主体越完整 · 点别处换一段</span><span>${fmtLen(c.len)}</span></div>
      <div class="clip-why">${mine ? '这是你选的一段。' : 'AI 选这一段：' + c.cutWhy}</div>
    </div>`;
  }
  function openWhy(ref) {
    const { st, ci, used } = slotAt(ref);
    const c = st.cands[ci];
    const rank = [...st.cands].sort((a, b) => b.q - a.q).indexOf(c) + 1;
    const ok = t => `<li>${icon('check', 16, 2.6)}<span>${t}</span></li>`;
    const ctx = slotContext(ref);
    let items = ctx ? `<li class="ctx">${icon('layers', 16)}<span>${ctx}</span></li>` : '';
    items += ok(`画面质量 ${c.q} 分（本站第 ${rank}）`) + c.tags.map(ok).join('');
    if (c.k === 'l') items += ok('实况照片：用它自带的约 3 秒动态，不是一张静止的图');
    if (c.k === 'p') items += ok('照片：成片里加缓慢推拉');
    if (c.cam) items += ok(isNoGps() ? '相机拍的视频，按拍摄时间放进了这一段' : `相机拍的视频，本身没有定位：按拍摄时间和手机里同一时刻的照片，对上了「${stopLabel(st)}」`);
    if (c.people && !c.flaw) items += ok(`${c.people} 人入镜，没有闭眼和遮挡`);
    if (c.au) items += `<li class="au">${icon('volume', 16)}<span>保留原声「${c.au}」：这几秒配乐会自动压低</span></li>`;
    if (c.flaw) items += `<li class="warn">${icon('alert', 16)}<span>${c.flaw}</span></li>`;
    const alts = st.cands.map((x, i) => i).filter(i => !used.includes(i)).map(i => {
      const a = st.cands[i];
      return `<button class="alt" data-act="swap" data-ref="${ref}" data-ci="${i}">${P(a.s, a)}<span class="${a.flaw ? 'w' : ''}">${a.flaw || a.tags.join(' · ')}</span></button>`;
    }).join('');
    S.sheet = 'why';
    openSheet(`<div class="sheet-head"><b>为什么选这个</b><button class="x" data-act="closeSheet" aria-label="关闭">${icon('x', 16)}</button></div>
      <div class="why"><div class="why-ph kb">${P(c.s, { ...c, badge: false })}</div><div style="flex:1"><ul class="why-list">${items}</ul><div class="why-src" style="margin-top:10px">拍摄于 ${stopLabel(st)} · ${st.timeLabel}</div></div></div>
      ${c.k === 'v' ? clipBox(ref, st, ci) : ''}
      <div class="sheet-sub">换成这一站的其他素材</div>
      <div class="alt-row">${alts}</div>
      <div class="sheet-note">也可以 <a data-act="openAll" data-id="${st.id}">从这一站的全部 ${st.total} 个素材里挑</a></div>`);
  }

  function openRejected() {
    const groups = [
      ['连拍和重复', 142, '同一个画面只保留最清楚的一张', [P('hongya', { v: 0 }), P('hongya', { v: 4 }), P('hongya', { v: 1 })]],
      ['模糊和误触', 37, '手抖、对焦失败、口袋里误录的视频', [P('ciqikou', { v: 2, blur: 1 }), P('cable', { v: 1, blur: 1 }), P('nanshan', { v: 2, blur: 1 })]],
      ['截图和录屏', 23, '车票、导航、聊天记录截图', [P('screenshot', { v: 0 }), P('screenshot', { v: 1 }), P('screenshot', { v: 2 })]],
    ];
    S.sheet = 'rejected';
    openSheet(`<div class="sheet-head"><b>AI 帮你剔除了 202 个素材</b><button class="x" data-act="closeSheet" aria-label="关闭">${icon('x', 16)}</button></div>
      ${groups.map(([t, n, d, th]) => `<div class="rej-group"><div class="rej-thumbs">${th.join('')}</div><div><div class="rej-t">${t} · ${n}</div><div class="rej-d">${d}</div></div><button class="mini" data-act="restore" data-n="${n}" data-t="${t}">恢复</button></div>`).join('')}
      <div class="sheet-note">${icon('lock', 13)} 剔除只是不放进这次的成片，<b>相册里的原文件不会被删除或修改</b>。</div>`);
  }

  function styleSheet() {
    const ng = isNoGps();
    const m = T.music[S.music];
    const md = MODES[S.mode];
    const routeTips = { '30s': '每站保留最好的 2 个，适合抖音、视频号', '1min': '每站 3 个，适合朋友圈和小红书', '3min': '每站最多 8 个，适合 B 站或完整记录' };
    const tips = { '30s': '适合抖音、视频号', '1min': '适合朋友圈和小红书', '3min': '适合 B 站或完整记录' };
    const tip = (S.mode === 'route' ? routeTips : tips)[S.duration];
    const styles = [
      ['light', `<div class="sp sp-light">${P('cable', { v: 0 })}<div class="lbl"><i>DAY 2</i>长江索道</div></div>`],
      ['film', `<div class="sp sp-film">${P('hongya', { v: 2 })}<div class="lbl">洪 崖 洞</div></div>`],
      ['diary', `<div class="sp sp-diary">${P('ciqikou', { v: 3, people: 2 })}<div class="lbl">5.2 磁器口</div></div>`],
    ].map(([k, html]) => `<button class="style-opt ${S.style === k ? 'on' : ''}" data-act="setStyle" data-v="${k}">${html}${STYLE_NAMES[k]}</button>`).join('');
    const showOpening = S.mode === 'route' || S.mode === 'topic';
    return `<div class="sheet-head"><b>时长与风格</b><button class="x" data-act="closeSheet" aria-label="关闭">${icon('x', 16)}</button></div>
      <div class="mode-row">${icon(md.ic, 16)}讲法：<b>${modeName()}</b><span>下面的默认值已按讲法调好</span></div>
      <div class="sheet-sub">时长</div>
      <div class="seg">${[['30s', '30 秒'], ['1min', '1 分钟'], ['3min', '3 分钟']].map(([k, l]) => `<button class="${S.duration === k ? 'on' : ''}" data-act="setDur" data-v="${k}">${l}${k === md.duration ? '<small>推荐</small>' : ''}</button>`).join('')}</div>
      <div class="seg-tip">${tip}</div>
      <div class="sheet-sub">风格</div>
      <div class="styles">${styles}</div>
      <div class="sheet-sub">配乐</div>
      <div class="music-row"><span class="mi">${icon('music', 18)}</span><div><div class="mn">${m.name}</div><div class="md">${m.desc} · 按讲法匹配</div></div><button class="mini" data-act="nextMusic">换一首</button></div>
      ${showOpening ? `<div class="opt-row"><div><div>路线地图开场</div><div class="rd">${ng ? '没有位置信息，改用日期开场' : '用 3 秒动画走一遍你的路线'}</div></div><button class="toggle ${S.opening && !ng ? 'on' : ''}" data-act="toggleOpening" ${ng ? 'disabled' : ''} aria-label="路线地图开场"></button></div>` : ''}
      <button class="btn primary block" style="margin-top:22px" data-act="startGen">开始生成</button>
      <div class="sheet-note" style="text-align:center">配乐来自可商用曲库，发布到各平台不会因版权被限流</div>`;
  }

  /* ---------- 生成中 ---------- */
  function genSteps() {
    if (S.duration === '15s') return ['按节拍排列 9 张照片', '添加卡点转场', '匹配配乐', '导出预览'];
    const shots = flatShots();
    const vids = shots.filter(o => o.c.k === 'v').length;
    const music = `匹配配乐「${T.music[S.music].name}」`;
    if (S.mode === 'mood') return ['按起承转合排列 4 段', '写入你确认过的字幕', '段落之间叠化，镜头放慢', music];
    if (S.mode === 'beat') return [`识别配乐节拍 · ${T.music[S.music].desc.split(' · ')[1] || ''}`, `按动作强度排列 ${shots.length} 个片段`, '卡点、甩镜、闪白', `统一调色 · ${GRADES[S.grade]}`];
    if (S.mode === 'topic') return [`按 ${curTopic().points.length} 个要点排列`, '添加讲解字幕和来源', '用地图动画补上缺的镜头', music];
    const open = isNoGps() || !S.opening ? '制作日期开场' : '合成路线开场动画';
    return [open, `拼接 ${shots.length} 个片段，其中 ${vids} 段视频已截取`, '按镜头关系选转场', isNoGps() ? '添加段落字幕' : '添加地名字幕，保留原声'];
  }
  SCREENS.generate = () => `<div class="nav"><button class="nav-btn" data-act="${S.duration === '15s' ? 'toConfirm' : 'toStory'}" aria-label="返回">${icon('chevL', 24)}</button></div>
    <div class="gen" id="gen">
      <div class="ring"><svg viewBox="0 0 120 120"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF6A3D"/><stop offset="1" stop-color="#FF2E7E"/></linearGradient></defs>
        <circle cx="60" cy="60" r="52" fill="none" stroke="#2C2C3D" stroke-width="8"/>
        <circle id="ringFg" cx="60" cy="60" r="52" fill="none" stroke="url(#rg)" stroke-width="8" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="326.7"/></svg>
        <div class="pct"><span><span id="pct">${S.resumeFrom}</span><small>%</small></span></div></div>
      <div class="gen-step" id="genStep">${genSteps()[0]}</div>
      <div class="gen-sub">${S.duration === '15s' ? '' : `讲法：${modeName()} · `}可以锁屏或切到别的 App<br>生成好了会通知你</div>
      <div class="gen-thumbs">${flatShots().slice(0, 8).map(o => P(o.c.s, { ...o.c, badge: false })).join('')}</div>
    </div>`;
  AFTER.generate = () => {
    const fail = S.scenario === 'fail' && !S.genRetried;
    const start = S.resumeFrom || 0;
    const dur = 3800 * (100 - start) / 100;
    const t0 = performance.now();
    const ring = $('#ringFg'), pct = $('#pct'), stepEl = $('#genStep'), thumbs = $$('.gen-thumbs .ph');
    const steps = genSteps();
    const C = 326.7;
    function f(now) {
      if (S.screen !== 'generate' || !ring.isConnected) return;
      const p = Math.min(100, start + (now - t0) / dur * (100 - start));
      if (fail && p >= 62) { S.resumeFrom = 62; showFail(); return; }
      ring.setAttribute('stroke-dashoffset', (C * (1 - p / 100)).toFixed(1));
      pct.textContent = Math.floor(p);
      stepEl.textContent = steps[Math.min(steps.length - 1, Math.floor(p / 100 * steps.length))];
      thumbs.forEach((t, i) => t.classList.toggle('on', i < Math.ceil(p / 100 * thumbs.length)));
      if (p < 100) PL.raf = requestAnimationFrame(f);
      else later(() => { S.resumeFrom = 0; go('preview'); }, 450);
    }
    PL.raf = requestAnimationFrame(f);
  };
  function showFail() {
    const m = T.music[S.music];
    const renamed = S.stops.some(s => s.name !== T.stops.find(o => o.id === s.id).name || s.named);
    const modeLine = {
      route: renamed ? '你修改过的地名' : '每站的地名和日期',
      mood: '你写的那句话和 4 段字幕',
      beat: `调色「${GRADES[S.grade]}」和节拍对齐`,
      topic: `题目「${curTopic().short}」和你确认过的事实`,
    }[S.mode];
    $('#gen').innerHTML = `<div class="fail">
      <div class="fail-ic">${icon('wifiOff', 34)}</div>
      <h2>生成中断了</h2>
      <p>网络不稳定，渲染在 62% 时断开。<br>别担心，你做的调整都还在：</p>
      <div class="kept">
        <div>${icon('check', 16, 2.6)}讲法「${modeName()}」· ${flatShots().length} 个片段${S.stops.some(s => s.offset) || Object.keys(S.cuts).length ? '（含你换过的素材）' : ''}</div>
        <div>${icon('check', 16, 2.6)}${modeLine}</div>
        <div>${icon('check', 16, 2.6)}${STYLE_NAMES[S.style]} · ${fmtT(NOMINAL[S.duration])} · 配乐「${m.name}」</div>
      </div>
      <button class="btn primary block" data-act="retryGen">重试，从 62% 继续</button>
      <button class="btn ghost block" data-act="saveDraft">稍后在草稿箱继续</button>
    </div>`;
    S.failShown = true;
    renderPanel();
  }

  /* ---------- 预览播放器 ----------
   * 每个片段（seg）带上：tr 进入它时用的转场、why 这一刀的剪辑思路、cap/sub/lt 文字层、au 原声
   */
  const PL = { segs: [], starts: [], total: 0, t: 0, playing: false, cur: -1, raf: 0, last: 0, keys: {} };
  const auWhy = c => (c.au ? ` · 保留原声「${c.au}」` : '');
  function segsRoute() {
    const ng = isNoGps();
    const list = alive();
    const per = S.duration === '30s' ? 2 : 3;
    const shotD = { '30s': 850, '1min': 1000, '3min': 1400 }[S.duration];
    const segs = [];
    const map = S.opening && !ng;
    segs.push(map
      ? { type: 'map', d: 3000, why: '开场 · 地图上把路线走一遍' }
      : { type: 'title', t1: ng ? '4 天的旅行' : T.city, t2: '4.30 – 5.03', d: 2400, why: '开场 · 日期' });
    list.forEach((st, i) => {
      if (i > 0 && !ng) {
        const prev = list[i - 1], dayCh = prev.day !== st.day;
        segs.push({ type: 'move', from: prev, st, idx: i, dayCh, d: 1300, tr: 'fade', why: dayCh ? `换地点又跨天 → 地图上走到「${st.name}」，背景换成${TOD[st.tod]}` : `换地点 → 地图上走到「${st.name}」` });
      }
      let prevC = null;
      st.sel.slice(0, per).forEach((ci, k) => {
        const c = st.cands[ci];
        let tr = 'cut', why = '同一站内 → 跟着节拍硬切';
        if (k === 0) { tr = 'fade'; why = ng ? '换一段 → 叠化' : '到站 → 叠化进入，出现地名'; }
        else if (prevC.mv && prevC.mv === c.mv) { tr = 'whip'; why = '两个镜头运动方向一致 → 甩镜'; }
        segs.push({ type: 'shot', st, c, d: shotD, tr, why: why + auWhy(c), au: c.au, cap: st, tick: k === 0 ? DAY_COLORS[st.day] : null });
        prevC = c;
      });
    });
    segs.push({ type: 'end', t1: ng ? '下次见' : '下次见，' + T.city, t2: `${list.length} ${ng ? '段' : '站'} · 4 天 · ${list.length * per} 个瞬间`, route: !ng, d: 2600, tr: 'fade', why: '结尾 · 全程回顾' });
    return segs;
  }
  function segsMood() {
    const segs = [{ type: 'title', t1: '这 四 天', t2: '重庆 · 4.30 – 5.03', d: 2400, why: '开场 · 安静的标题' }];
    T.mood.chapters.forEach((ch, i) => {
      const ln = S.moodLines && S.moodLines[i];
      segs.push({ type: 'chap', n: ch.n, t: ch.t, d: 1300, tr: 'fade', why: `第 ${i + 1} 段「${ch.n} · ${ch.t}」→ 段落标题，叠化`, tick: '#fff' });
      liveSlots(S.mood[i]).forEach(s => {
        const st = getStop(s[0]), c = st.cands[s[1]];
        segs.push({ type: 'shot', st, c, d: 1800, tr: 'fade', why: `「${ch.n}」选${ch.why}的画面 → 长镜头，叠化` + auWhy(c), au: c.au, sub: ln && ln.text ? ln.text : '', subKey: 'm' + i });
      });
    });
    segs.push({ type: 'end', t1: '重庆', t2: '4.30 – 5.03', d: 2400, tr: 'fade', why: '结尾 · 留白' });
    return segs;
  }
  function segsBeat() {
    const segs = [];
    const dur = [480, 700, 620, 1300];
    T.beat.sections.forEach((sec, i) => {
      if (sec.title) segs.push({ type: 'drop', t1: sec.title, t2: '4 DAYS · 6 SPOTS', d: 1000, tr: 'flash', why: '爆点 → 标题卡，闪白', tick: '#fff' });
      let prev = null;
      liveSlots(S.beat[i]).forEach((s, j) => {
        const st = getStop(s[0]), c = st.cands[s[1]];
        let tr = prev && prev.mv && prev.mv === c.mv ? 'whip' : 'cut';
        if (j === 0 && !sec.title) tr = 'flash';
        const why = tr === 'flash' ? `「${sec.n}」开始 → 闪白` : tr === 'whip' ? '运动方向一致 → 甩镜' : '对齐节拍 → 硬切';
        // 节奏混剪以配乐为主，只在爆点后的第一个镜头露一下原声
        const au = sec.title && j === 0 ? c.au : null;
        segs.push({ type: 'shot', st, c, d: dur[i], tr, why: why + (au ? ` · 爆点露一下原声「${au}」，其余镜头配乐为主` : ''), au, tick: j === 0 && !sec.title ? '#fff' : null });
        prev = c;
      });
    });
    segs.push({ type: 'end', t1: 'CHONGQING', t2: '4.30 – 5.03', d: 1800, tr: 'flash', why: '结尾 · 闪白收住' });
    return segs;
  }
  function segsTopic() {
    const tp = curTopic();
    const segs = [{ type: 'title', t1: tp.short, t2: `${tp.kind} · ${tp.points.length} 个要点`, d: 2400, why: '开场 · 题目' }];
    tp.points.forEach((p, i) => {
      const slots = liveSlots(S.topics[tp.id][i]);
      if (!slots.length && S.fills[factKey(i)] === 'skip') return;
      const lt = factState(i) === 'ok' ? { text: factText(i), src: p.src } : null;
      const noLt = lt ? '' : ' · 这条事实还没确认，不显示字幕';
      segs.push({ type: 'point', n: i + 1, t: p.t, d: 1300, tr: 'fade', why: `要点 ${i + 1} → 标题卡`, tick: '#fff' });
      if (!slots.length) segs.push({ type: 'mapfill', d: 1900, tr: 'fade', lt, ltKey: 't' + i, why: '缺镜头 → 用地图动画代替，不生成假画面' + noLt });
      slots.forEach((s, j) => {
        const st = getStop(s[0]), c = st.cands[s[1]];
        segs.push({ type: 'shot', st, c, d: 1600, tr: j ? 'cut' : 'fade', lt, ltKey: 't' + i, au: c.au, why: `「${p.t}」的画面证据` + noLt + auWhy(c) });
      });
    });
    segs.push({ type: 'end', t1: tp.short, t2: `${tp.kind} · 资料来源见简介`, d: 2400, tr: 'fade', why: '结尾 · 来源放进发布简介' });
    return segs;
  }
  function buildSegs() {
    if (S.duration === '15s') {
      const segs = [{ type: 'title', t1: '磁器口', t2: '5.02 · 半日', d: 1500, why: '开场' }];
      T.fewCands.forEach(c => segs.push({ type: 'shot', c, d: 620, tr: 'cut', why: '照片卡点 → 每拍一张' }));
      segs.push({ type: 'end', t1: '下次再来', t2: '9 个瞬间', d: 1800, tr: 'fade', why: '结尾' });
      return segs;
    }
    return { route: segsRoute, mood: segsMood, beat: segsBeat, topic: segsTopic }[S.mode]();
  }
  function layerHTML(g, i) {
    const list = alive();
    switch (g.type) {
      case 'map': return `<div class="layer l-map"><div class="map-title"><div class="t1">${T.city}</div><div class="t2">4天3晚 · 4.30 – 5.03</div></div>${routeMap(list, { dark: true })}</div>`;
      case 'title': return `<div class="layer l-title"><div class="t1">${g.t1}</div><div class="t2">${g.t2}</div></div>`;
      case 'move': {
        // 白天的天色配浅色江面，夜里配深色江面
        const dark = g.st.tod === 'night' || g.st.tod === 'dusk';
        return `<div class="layer l-move" style="background:${SKY[g.st.tod]}"><div class="sky-from" style="background:${SKY[g.from.tod]}"></div>${routeMap(list, { dark, labels: false, bare: true, faint: true, seg: g.idx })}<div class="mv-lb">${g.dayCh ? `<i>DAY ${g.st.day} · ${g.st.date}</i>` : ''}→ ${esc(g.st.name)}</div></div>`;
      }
      case 'chap': return `<div class="layer l-chap"><div class="cn">${g.n}</div><div class="ct">${g.t}</div></div>`;
      case 'drop': return `<div class="layer l-drop"><div class="t1">${g.t1}</div><div class="t2">${g.t2}</div></div>`;
      case 'point': return `<div class="layer l-point"><div class="pn">${String(g.n).padStart(2, '0')}</div><div class="pt">${g.t}</div></div>`;
      case 'mapfill': return `<div class="layer l-map l-mapfill">${routeMap(list, { dark: true })}</div>`;
      case 'end': return `<div class="layer l-end"><div class="t1">${g.t1}</div><div class="t2">${g.t2}</div>${g.route ? `<div class="mini-route">${routeMap(list, { dark: true, labels: false })}</div>` : ''}<div class="wm">足迹成片</div></div>`;
      default: return `<div class="layer l-shot ${i % 2 ? 'alt' : ''}" style="--kbd:${g.d + 500}ms;--rot:${i % 2 ? 2 : -2}deg"><div class="shot-inner">${P(g.c.s, { ...g.c, badge: false })}</div></div>`;
    }
  }
  SCREENS.preview = () => {
    PL.segs = buildSegs();
    let acc = 0;
    PL.starts = PL.segs.map(s => { const a = acc; acc += s.d; return a; });
    PL.total = acc;
    const few = S.duration === '15s';
    const layers = PL.segs.map(layerHTML).join('');
    const ticks = PL.segs.map((g, i) => (g.tick ? `<span class="tick" style="left:${(PL.starts[i] / PL.total * 100).toFixed(2)}%;background:${g.tick}"></span>` : '')).join('');
    const nominal = NOMINAL[S.duration];
    const m = T.music[S.music];
    const grade = S.mode === 'beat' && !few ? S.grade : 'none';
    return `<div class="nav"><button class="nav-btn" data-act="${few ? 'toConfirm' : 'toStory'}" aria-label="返回">${icon('chevL', 24)}</button><div class="nav-title">预览${few ? '' : ` · ${modeName()}`}</div><button class="btn primary sm nav-right" data-act="openExport">导出</button></div>
    <div class="pv">
      <div class="pv-stage"><div class="player style-${S.style} grade-${grade}" id="player" data-act="togglePlay" data-tr="fade">
        ${layers}
        <div class="flash-ov"></div>
        <div class="cap" id="cap"><div class="cap-day" id="capDay"></div><div class="cap-name" id="capName"></div></div>
        <div class="sub" id="sub"></div>
        <div class="lt" id="lt"><span id="ltText"></span><span class="lt-src" id="ltSrc"></span></div>
        <div class="letterbox top"></div><div class="letterbox bot"></div>
        <div class="music-tag" id="musicTag"><span class="eq"><i></i><i></i><i></i></span><span id="musicName">${m.name}</span></div>
        <div class="au" id="au">${icon('volume', 12)}<span id="auTx"></span></div>
        <div class="pause-ov"><span id="ovIc">${icon('play', 30)}</span></div>
      </div></div>
      <div class="pv-ctl">
        <div class="pv-time"><button class="pp" data-act="togglePlay" id="ppBtn" aria-label="播放/暂停">${icon('pause', 15)}</button>
          <div class="pbar" id="pbar" data-act="seek"><div class="track"></div><div class="fill" id="pfill"></div>${ticks}</div>
          <span class="tm" id="ptime">0:00 / ${fmtT(nominal)}</span></div>
        <div class="pv-why" id="pvWhy"></div>
        <div class="pv-hint">演示：${fmtT(nominal)} 的成片压缩为约 ${Math.round(PL.total / 1000)} 秒播放</div>
      </div>
      <div class="tweak"><div class="tl">不太满意？</div><div class="chips">
        ${few ? '' : `<button class="chip" data-act="toStory">${icon('layers', 15)}换讲法</button>`}
        <button class="chip" data-act="cycleStyle">${icon('wand', 15)}换风格 · ${STYLE_NAMES[S.style]}</button>
        <button class="chip" data-act="cycleMusic">${icon('music', 15)}换配乐</button>
        ${few ? '' : `<button class="chip" data-act="toStory">${icon('edit', 15)}调整镜头</button>`}
        <button class="chip" data-act="proEdit">${icon('film', 15)}专业剪辑</button>
      </div></div>
    </div>`;
  };
  AFTER.preview = () => {
    PL.t = 0; PL.cur = -1; PL.keys = {}; PL.playing = true; PL.last = performance.now();
    PL.raf = requestAnimationFrame(loop);
  };
  function loop(now) {
    const player = $('#player');
    if (!player || S.screen !== 'preview') return;
    if (PL.playing) PL.t += now - PL.last;
    PL.last = now;
    if (PL.t >= PL.total) {
      PL.t = PL.total;
      if (PL.playing) { PL.playing = false; player.classList.add('ended'); syncPlayIcons(); }
    }
    let i = PL.starts.length - 1;
    while (i > 0 && PL.starts[i] > Math.min(PL.t, PL.total - 1)) i--;
    if (i !== PL.cur) activate(i);
    const fr = PL.t / PL.total;
    $('#pfill').style.width = (fr * 100).toFixed(2) + '%';
    const nominal = NOMINAL[S.duration];
    $('#ptime').textContent = `${fmtT(fr * nominal)} / ${fmtT(nominal)}`;
    PL.raf = requestAnimationFrame(loop);
  }
  // 文字层只在内容变化时重新淡入，同一站 / 同一段之间保持不动
  function textLayer(el, key, fill) {
    const k = el.id;
    if (PL.keys[k] === key) return;
    PL.keys[k] = key;
    el.classList.remove('show');
    if (!key) return;
    fill();
    void el.offsetWidth;
    el.classList.add('show');
  }
  function activate(i) {
    const prev = PL.cur;
    PL.cur = i;
    const player = $('#player');
    const g = PL.segs[i];
    player.dataset.tr = g.tr || 'fade';
    const layers = $$('#player .layer');
    layers.forEach((l, j) => { l.classList.toggle('on', j === i); l.classList.toggle('out', j === prev && j !== i); });
    const l = layers[i];
    l.classList.remove('kb');
    void l.offsetWidth;
    l.classList.add('kb');
    if (g.tr === 'flash') { player.classList.remove('flash'); void player.offsetWidth; player.classList.add('flash'); }

    textLayer($('#cap'), g.cap ? g.cap.id : null, () => {
      const st = g.cap;
      $('#cap').style.setProperty('--cc', DAY_COLORS[st.day]);
      $('#capDay').textContent = isNoGps() ? `第 ${st.day} 天 · ${st.date}` : `DAY ${st.day} · ${st.date}`;
      $('#capName').textContent = isNoGps() ? (st.named || st.timeLabel.split(' · ')[1]) : st.name;
    });
    textLayer($('#sub'), g.sub ? g.subKey : null, () => { $('#sub').textContent = g.sub; });
    textLayer($('#lt'), g.lt ? g.ltKey : null, () => { $('#ltText').textContent = g.lt.text; $('#ltSrc').textContent = '来源：' + g.lt.src; });

    $('#au').classList.toggle('show', !!g.au);
    if (g.au) $('#auTx').textContent = '原声 · ' + g.au;
    $('#musicTag').classList.toggle('duck', !!g.au);
    $('#pvWhy').innerHTML = g.why ? `<b>剪辑思路</b>${esc(g.why)}` : '';
  }
  function syncPlayIcons() {
    const player = $('#player');
    if (!player) return;
    const ended = player.classList.contains('ended');
    player.classList.toggle('paused', !PL.playing && !ended);
    $('#ppBtn').innerHTML = icon(PL.playing ? 'pause' : 'play', 15);
    $('#ovIc').innerHTML = ended ? icon('refresh', 28, 2.4) : icon('play', 30);
  }
  function restartPlayer() {
    $('#player').classList.remove('ended');
    PL.t = 0; PL.cur = -1; PL.keys = {}; PL.playing = true;
    syncPlayIcons();
  }

  /* ---------- 完成与分享 ---------- */
  function shareTitle() {
    if (S.duration === '15s') return '磁器口半日';
    if (S.mode === 'mood') return '重庆 · 这四天';
    if (S.mode === 'beat') return 'CHONGQING';
    if (S.mode === 'topic') return curTopic().short;
    return isNoGps() ? '4 天的旅行' : T.title;
  }
  function captionText() {
    if (S.duration === '15s') return '磁器口半日｜15 秒看完一个下午 🏮\n老街、灯笼、火锅，一个都没落下';
    if (S.mode === 'mood') {
      const you = (S.moodLines || []).filter(l => l.src === 'you' && l.text).map(l => l.text);
      return `${you.join('\n')}\n—— 重庆，4.30 – 5.03`;
    }
    if (S.mode === 'beat') return T.captions.beat;
    if (S.mode === 'topic') return curTopic().caption;
    const list = alive();
    if (isNoGps()) {
      const names = list.map(s => s.named).filter(Boolean);
      return `4 天 3 晚，攒下 440 个瞬间，剪成 ${fmtT(NOMINAL[S.duration])} ✨` + (names.length ? `\n${names.join(' → ')}` : '');
    }
    if (S.tone === 'simple') return `重庆 4 天 3 晚｜${list.length} 个地方，一条路线走完 🌶️\n${list.map(s => s.name).join(' → ')}`;
    if (S.tone === 'guide') {
      const days = {};
      list.forEach(s => { (days[s.day] = days[s.day] || []).push(s.name); });
      return `重庆 4 天 3 晚路线，照着走不踩雷👇\n` + Object.keys(days).map(d => `D${d} ${days[d].join(' → ')}`).join('\n');
    }
    return T.captions.poetic;
  }
  SCREENS.share = () => {
    const few = S.duration === '15s', ng = isNoGps();
    const cover = flatShots()[0].c;
    const title = shareTitle();
    const tags = few ? ['#重庆', '#磁器口', '#照片卡点', '#周末去哪儿']
      : S.mode === 'mood' ? T.moodTags : S.mode === 'beat' ? T.beatTags : S.mode === 'topic' ? curTopic().tags
        : ng ? ['#旅行vlog', '#五一去哪玩', '#旅行记录'] : T.hashtags;
    const tones = few || ng || S.mode !== 'route' ? '' : `<div class="tones">${[['simple', '简洁'], ['poetic', '文艺'], ['guide', '攻略向']].map(([k, l]) => `<button class="chip ${S.tone === k ? 'on' : ''}" data-act="setTone" data-v="${k}">${l}</button>`).join('')}</div>`;
    const targets = [['小红书', '#FF2442', '小'], ['抖音', '#16161D', '抖'], ['微信', '#07C160', '微'], ['朋友圈', '#3B82F6', '圈'], ['更多', '#A0A0B4', '···']]
      .map(([n, c, s]) => `<button class="target" data-act="shareTo" data-n="${n}"><i style="background:${c}">${s}</i>${n}</button>`).join('');
    const nextMode = { route: 'mood', mood: 'beat', beat: isNoGps() ? 'route' : 'topic', topic: 'route' }[S.mode];
    const nextRows = [
      ['remix', 'layers', '换个讲法再出一版', `素材都整理好了，试试「${MODES[nextMode].name}」`, !few],
      ['short', 'bolt', '生成 15 秒精华版', '适合抖音、视频号，每站只留最精彩的 1 个', !few && S.mode !== 'beat'],
      ['poster', 'mapPin', '生成路线海报', `一张图记下你走过的 ${alive().length} 站`, !few && !ng],
      ['proEdit', 'film', '在专业剪辑中继续修改', '时间轴已经按段落分好', true],
      ['toHomeDone', 'home', '回到首页', '', true],
    ].filter(r => r[4]).map(([a, ic, t, d]) => `<div class="row" data-act="${a}" ${a === 'remix' ? `data-v="${nextMode}"` : ''}><span class="ni">${icon(ic, 18)}</span><div><div>${t}</div>${d ? `<div class="rd">${d}</div>` : ''}</div><span class="rv">${icon('chevR', 16)}</span></div>`).join('');
    return `${nav('完成', 'toHomeDone')}
    <div class="screen-body share">
      <div class="done-head">
        <div class="cover">${P(cover.s, { ...cover, badge: false })}<div class="ct">${esc(title)}</div></div>
        <div><div class="done-ok"><i>${icon('check', 12, 3.2)}</i>已保存到相册</div>
          <div class="done-t">${esc(title)}</div>
          <div class="done-m">${fmtT(NOMINAL[S.duration])} · ${S.res} · ${few ? '照片卡点' : modeName()} · ${STYLE_NAMES[S.style]}</div>
          <button class="mini" data-act="changeCover">更换封面</button></div>
      </div>
      <div class="cap-card">
        <div class="cap-top"><b>发布文案<span class="ai">AI 生成</span></b><button class="mini" data-act="regenCap">${icon('refresh', 14)}换一条</button></div>
        ${tones}
        <textarea class="cap-text" id="capText" aria-label="发布文案">${esc(captionText())}</textarea>
        <div class="tags">${tags.map(t => `<span>${t}</span>`).join('')}</div>
        <div class="cap-act"><button class="mini" data-act="copyCap">${icon('copy', 14)}复制文案</button></div>
        <div class="targets">${targets}</div>
      </div>
      <div class="sec-title" style="margin:20px 0 10px;font-size:15px">还可以</div>
      <div class="next-list">${nextRows}</div>
    </div>`;
  };

  /* ---------- 导出：先检查剩余空间，不够时在导出之前就说 ---------- */
  const SPACE_FREE = 31;
  const sizeOf = res => Math.round(NOMINAL[S.duration] * (res === '720P' ? 0.35 : 0.78));
  function exportSheet() {
    const low = S.scenario === 'storage' && sizeOf(S.res) > SPACE_FREE;
    const warn = low ? `<div class="warn-card" style="margin:0 0 12px"><div class="wt">${icon('alert', 18)}手机存储空间不够</div>
        <p>${S.res} 大约需要 ${sizeOf(S.res)} MB，手机只剩 ${SPACE_FREE} MB。改用 720P 只要 ${sizeOf('720P')} MB，发到社交平台基本看不出差别。成片已经存在草稿箱，不会丢。</p></div>` : '';
    const resRow = S.scenario === 'storage'
      ? `<div class="row">分辨率<span class="rv res-seg">${['720P', '1080P'].map(r => `<button class="${S.res === r ? 'on' : ''}" data-act="useRes" data-v="${r}">${r}</button>`).join('')}</span></div>`
      : `<div class="row">分辨率<span class="rv">${S.res}</span></div>`;
    const btns = low
      ? `<button class="btn primary block" style="margin-top:18px" data-act="exportAt" data-v="720P">改用 720P 导出 · 约 ${sizeOf('720P')} MB</button><button class="btn ghost block" style="margin-top:10px" data-act="cleanSpace">先去清理空间</button>`
      : `<button class="btn primary block" style="margin-top:18px" data-act="doExport">导出到相册</button>`;
    return `<div class="sheet-head"><b>导出</b><button class="x" data-act="closeSheet" aria-label="关闭">${icon('x', 16)}</button></div>
      ${warn}
      <div class="list-card exp-rows" style="background:var(--bg);margin:0">
        <div class="row">讲法<span class="rv">${S.duration === '15s' ? '照片卡点' : modeName()}</span></div>
        ${resRow}
        <div class="row">画幅<span class="rv">9:16 竖屏</span></div>
        <div class="row">时长<span class="rv">${fmtT(NOMINAL[S.duration])}</span></div>
        <div class="row">预计大小<span class="rv">约 ${sizeOf(S.res)} MB${S.scenario === 'storage' ? ` · 剩余 ${SPACE_FREE} MB` : ''}</span></div>
      </div>
      ${btns}`;
  }

  function openPoster() {
    const list = alive();
    const m = $('#modal');
    m.innerHTML = `<div class="poster">
        <div class="poster-h"><div class="pe">MY FOOTPRINT</div><div class="pt">${T.title}</div><div class="pd">4.30 – 5.03 · ${list.length} 站 · ${list.length * 3} 个瞬间</div></div>
        ${routeMap(list, {})}
        <div class="poster-list">${list.map((s, i) => `<div><i style="background:${DAY_COLORS[s.day]}">${i + 1}</i>${esc(s.name)}</div>`).join('')}</div>
        <div class="poster-f"><span>足迹成片 · Vlog Studio</span><span>扫码看 vlog</span></div>
      </div>
      <div class="modal-btns"><button class="btn ghost on-dark" data-act="closeModal">关闭</button><button class="btn primary" data-act="savePoster">保存图片</button></div>`;
    m.classList.add('open');
  }

  /* ================= 渲染与浮层 ================= */
  function go(screen) {
    clearTimers();
    closeSheet(true);
    closeModal();
    S.screen = screen;
    if (screen === 'generate') S.failShown = false;
    render(false);
  }
  function render(keep) {
    const host = $('#screen');
    const old = $('.screen-body', host);
    const top = keep && old ? old.scrollTop : 0;
    const dark = DARK.has(S.screen);
    host.innerHTML = `<section class="screen ${dark ? 'dark' : ''} ${keep ? '' : 'enter'}">${SCREENS[S.screen]()}</section>`;
    $('#phone').classList.toggle('is-dark', dark);
    if (keep) {
      const nb = $('.screen-body', host);
      if (nb) nb.scrollTop = top;
      S.swapAll = S.swapOne = null;
    } else if (AFTER[S.screen]) {
      AFTER[S.screen]();
    }
    renderPanel();
  }

  function openSheet(html) {
    $('#sheet').innerHTML = html;
    $('#sheet').scrollTop = 0;
    $('#sheetLayer').classList.add('open');
    renderPanel();
  }
  function closeSheet(silent) {
    $('#sheetLayer').classList.remove('open');
    S.sheet = null;
    if (!silent) renderPanel();
  }
  function closeModal() { $('#modal').classList.remove('open'); }

  let toastTimer, toastFn;
  function toast(msg, action) {
    const t = $('#toast');
    toastFn = action ? action.fn : null;
    t.innerHTML = `<span>${msg}</span>${action ? `<button data-act="toastAction">${action.label}</button>` : ''}`;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), action ? 4000 : 2400);
  }
  let bannerTimer;
  function showBanner() {
    const b = $('#banner');
    const n = alive().length;
    b.innerHTML = `<span class="app-ic">${icon('route', 20)}</span><div><div class="bt">Vlog Studio · 足迹成片<span>现在</span></div><div class="bd">「${tripInfo().title}」整理好了：${n} ${isNoGps() ? '段' : '站'}、${n * 3} 个精选片段，点击查看 →</div></div>`;
    b.dataset.act = 'openBgResult';
    b.classList.add('show');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(hideBanner, 6000);
  }
  function hideBanner() { $('#banner').classList.remove('show'); }

  // 切换讲法：套用这种讲法的默认风格、配乐和时长
  function applyMode(v) {
    const m = MODES[v];
    S.mode = v;
    S.style = m.style;
    S.music = m.music;
    S.duration = m.duration;
    S.opening = v === 'route' || v === 'topic';
  }

  /* ================= 交互 ================= */
  const ACT = {
    noop() {},
    toHome() { go('home'); },
    toConfirm() { go('confirm'); },
    toStory() { go('story'); },
    storyBack() { go('home'); toast('故事线已自动保存'); },
    toolEntry() {
      if (S.analyzed && !isFew()) return go('story');
      go(S.scenario === 'notrip' && !S.manualRange ? 'notrip' : 'confirm');
    },
    toolOther() { toast('演示中只开放「足迹成片」'); },
    dismissCard() { S.dismissed = true; render(true); toast('好的，之后可以从工具栏「足迹成片」进入'); },
    pickRange(el) {
      const i = +el.dataset.i;
      if (i === 3) return toast('演示：这里会打开日期选择器');
      S.range = i;
      render(true);
    },
    manualNext() {
      if (S.range !== 0) return toast('演示数据只准备了「五一假期」这段时间');
      S.manualRange = true;
      go('confirm');
    },
    rangeTip() { toast('演示：可以拖动调整开始和结束日期'); },
    toggle(el) { el.classList.toggle('on'); },
    startAnalyze() {
      if (S.scenario === 'clock' && S.clock !== 'fix') {
        $('#clockCard').scrollIntoView({ behavior: 'smooth', block: 'center' });
        return toast('先确认相机时间怎么处理，否则相机视频会被放错站');
      }
      go('analyze');
    },
    clockFix() { S.clock = 'fix'; render(true); toast(`已校准 ${T.camVideos} 段相机视频，整理时会放进正确的站`); },
    clockManual() { toast('演示：这里会出现一条时间轴，拖动让相机视频和手机照片对齐'); },
    clockUndo() { S.clock = null; render(true); },
    cancelAnalyze() { go('confirm'); toast('已停止整理'); },
    toBackground() { S.bgTask = true; go('home'); },
    openBgResult() { hideBanner(); S.bgTask = false; S.analyzed = true; go('story'); },
    fewQuick() { S.duration = '15s'; S.style = 'light'; S.genRetried = false; S.resumeFrom = 0; go('generate'); },
    fewAdd() { toast('演示：这里会打开相册多选，补充后重新检测'); },

    setMode(el) {
      const v = el.dataset.v;
      if (v === S.mode) return;
      if (v === 'topic' && isNoGps()) return toast('主题讲述需要知道每段在哪里拍的，这些素材没有定位');
      $$('.mode').forEach(b => b.classList.toggle('on', b.dataset.v === v));
      $('#storyMain').classList.add('relayout');
      later(() => {
        applyMode(v);
        render(true);
        $('#storyMain').scrollTop = 0;
        toast(`已按「${MODES[v].name}」重新排列，素材还是这一批`);
      }, 520);
    },
    rename(el) {
      const st = getStop(el.dataset.id);
      const inp = document.createElement('input');
      inp.className = 'rename-input';
      inp.value = st.name;
      inp.maxLength = 12;
      el.replaceWith(inp);
      inp.focus();
      inp.select();
      let done = false;
      const commit = () => {
        if (done) return;
        done = true;
        const v = inp.value.trim();
        if (v && v !== st.name) { st.name = v; toast('已改名，地图和字幕会同步更新'); }
        render(true);
      };
      inp.addEventListener('blur', commit);
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') inp.blur();
        if (e.key === 'Escape') { inp.value = st.name; inp.blur(); }
      });
    },
    pin(el) {
      const card = $('#stop-' + el.dataset.id);
      const body = $('#storyMain');
      if (!card || !body) return;
      body.scrollTo({ top: card.offsetTop - body.offsetTop - 16, behavior: 'smooth' });
      card.classList.add('flash');
      setTimeout(() => card.classList.remove('flash'), 1400);
    },
    why(el) { openWhy(el.dataset.ref); },
    swap(el) {
      const ref = el.dataset.ref;
      slotAt(ref).set(+el.dataset.ci);
      closeSheet();
      S.swapOne = ref;
      render(true);
      toast('已替换，成片会用这个素材');
    },
    moveCut(el, e) {
      const ref = el.dataset.ref;
      const { st, ci } = slotAt(ref);
      const c = st.cands[ci];
      const r = el.getBoundingClientRect();
      const fr = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      const len = c.cut[1] - c.cut[0];
      const s = Math.max(0, Math.min(c.len - len, Math.round(fr * c.len - len / 2)));
      const key = `${st.id}:${ci}`;
      if (s === c.cut[0]) delete S.cuts[key];
      else S.cuts[key] = [s, s + len];
      let avg = 0;
      for (let t = s; t <= s + len; t++) avg += stability(c, t);
      avg /= len + 1;
      openWhy(ref);
      const shaky = avg < 0.6 && S.cuts[key];
      toast(`改为截取 ${fmtLen(s)}–${fmtLen(s + len)}${shaky ? '，这一段画面有点晃' : '，成片会用这一段'}`, S.cuts[key] ? { label: '恢复 AI 的选择', fn: () => { delete S.cuts[key]; if (S.sheet === 'why') openWhy(ref); } } : null);
    },
    shuffle(el) {
      const st = getStop(el.dataset.id);
      $('#th-' + st.id).classList.add('loading');
      later(() => {
        st.offset = (st.offset + 2) % st.cands.length;
        st.sel = pick(st);
        S.swapAll = st.id;
        render(true);
      }, 650);
    },
    openAll(el) {
      const st = getStop(el.dataset.id);
      toast(`演示：这里会展开这一站全部 ${st.total} 个素材，可以手动勾选`);
    },
    delStop(el) {
      if (alive().length <= 2) return toast('至少保留 2 站，才能连成一条路线');
      const st = getStop(el.dataset.id);
      st.deleted = true;
      render(true);
      toast(`已删除「${esc(stopLabel(st))}」，其他讲法里也不再用它`, { label: '撤销', fn: () => { st.deleted = false; render(true); } });
    },
    setPref(el) {
      const v = el.dataset.v;
      if (S.pref === v) return;
      S.pref = v;
      $$('.pref .chip').forEach(c => c.classList.toggle('on', c.dataset.v === v));
      $$('.thumbs').forEach(t => t.classList.add('loading'));
      later(() => {
        S.stops.forEach(st => { if (!st.pref) { st.offset = 0; st.sel = pick(st); } });
        S.swapAll = null;
        render(true);
        $$('.stop').forEach(card => { if (!card.querySelector('.pref-mini.own')) $$('.thumb', card).forEach(t => t.classList.add('swapped')); });
        const own = alive().filter(st => st.pref).length;
        const msg = v === 'people' ? '已重新挑选：优先保留有人物的画面' : v === 'scenery' ? '已重新挑选：优先保留风景和地标' : '已恢复平衡挑选';
        toast(own ? `${msg}（单独设置过的 ${own} 站不变）` : msg);
      }, 800);
    },
    stopPref(el) { stopPrefSheet(el.dataset.id); },
    setStopPref(el) {
      const st = getStop(S.prefStop);
      st.pref = el.dataset.v || null;
      st.offset = 0;
      st.sel = pick(st);
      closeSheet();
      S.swapAll = st.id;
      render(true);
      toast(st.pref ? `「${esc(stopLabel(st))}」改为${PREF_NAMES[st.pref]}，其他站不变` : `「${esc(stopLabel(st))}」恢复跟随统一设置`);
    },

    moodQ(el) {
      const ta = $('#moodText');
      S.moodPh = T.mood.prompts[+el.dataset.i] + '（写一句就好）';
      ta.placeholder = S.moodPh;
      ta.focus();
    },
    moodSample() {
      S.moodText = T.mood.sample;
      S.moodLines = makeMoodLines(S.moodText);
      render(true);
      toast('已填入示例并生成：2 句是原话，2 句描述画面，都可以直接改');
    },
    moodGen() {
      const text = $('#moodText').value.trim();
      if (!text) { $('#moodText').focus(); return toast('先写一句想说的话，也可以点「填入示例」'); }
      S.moodText = text;
      S.moodLines = makeMoodLines(text);
      render(true);
      toast(S.moodLines[0].text ? '已生成：开头和结尾用你的原话，中间两句描述画面' : '已生成：你的话放在结尾；开头可以再补一句出发前的状态');
    },
    setGrade(el) { S.grade = el.dataset.v; render(true); toast(`全片统一调色：${GRADES[S.grade]}`); },
    beatMusic() { S.music = S.music === 3 ? 1 : 3; render(true); toast(`已换成「${T.music[S.music].name}」，剪辑点按新节拍重新对齐`); },
    setTopic(el) {
      if (S.topic === el.dataset.v) return;
      S.topic = el.dataset.v;
      render(true);
      toast(`已按「${curTopic().short}」重新挑选画面证据`);
    },
    topicCustom() { toast('演示：输入一个题目，AI 会检查现有画面能覆盖几个要点'); },
    factOk(el) { S.facts[factKey(+el.dataset.i)] = 'ok'; render(true); toast('已确认，这条会出现在字幕里'); },
    factFix(el) {
      const k = factKey(+el.dataset.i);
      S.factFix[k] = true;
      S.facts[k] = 'ok';
      render(true);
      toast('已改成「一种说法」，不把有争议的说法当成定论');
    },
    setFill(el) {
      S.fills[factKey(+el.dataset.i)] = el.dataset.v;
      render(true);
      toast(el.dataset.v === 'map' ? '这一点会用地图动画代替画面' : '已跳过这个要点');
    },

    openRejected() { openRejected(); },
    restore(el) { toast(`已把 ${el.dataset.n} 个「${el.dataset.t}」放回候选，可在各站「全部」里找到`); },
    openStyle() {
      if (S.mode === 'mood' && !S.moodLines) {
        const ta = $('#moodText');
        if (ta) ta.focus();
        return toast('先写一句话并生成字幕草稿（不想写可以换「路线记录」）');
      }
      S.sheet = 'style';
      openSheet(styleSheet());
    },
    setDur(el) { S.duration = el.dataset.v; $('#sheet').innerHTML = styleSheet(); },
    setStyle(el) { S.style = el.dataset.v; $('#sheet').innerHTML = styleSheet(); },
    nextMusic() { S.music = (S.music + 1) % T.music.length; $('#sheet').innerHTML = styleSheet(); },
    toggleOpening() { S.opening = !S.opening; $('#sheet').innerHTML = styleSheet(); },
    startGen() { S.genRetried = false; S.resumeFrom = 0; go('generate'); },
    retryGen() { S.genRetried = true; go('generate'); },
    saveDraft() { S.draft = true; S.genRetried = true; go('home'); toast('已存入草稿箱，随时可以继续'); },
    resumeDraft() { S.draft = false; go('generate'); },

    togglePlay() {
      const player = $('#player');
      if (player.classList.contains('ended')) return restartPlayer();
      PL.playing = !PL.playing;
      syncPlayIcons();
    },
    seek(el, e) {
      e.stopPropagation();
      const r = el.getBoundingClientRect();
      const fr = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      $('#player').classList.remove('ended');
      PL.t = fr * PL.total;
      PL.cur = -1;
      PL.keys = {};
      PL.playing = true;
      syncPlayIcons();
    },
    cycleStyle() {
      const order = ['light', 'film', 'diary'];
      S.style = order[(order.indexOf(S.style) + 1) % 3];
      go('preview');
      toast(`已换成「${STYLE_NAMES[S.style]}」风格`);
    },
    cycleMusic() {
      S.music = (S.music + 1) % T.music.length;
      $('#musicName').textContent = T.music[S.music].name;
      toast(`已换成「${T.music[S.music].name}」，剪辑点已按新节拍重新对齐`);
    },
    proEdit() { toast('演示：进入完整剪辑器，时间轴已按段落分好'); },
    openExport() {
      PL.playing = false;
      syncPlayIcons();
      S.sheet = 'export';
      openSheet(exportSheet());
    },
    useRes(el) { S.res = el.dataset.v; $('#sheet').innerHTML = exportSheet(); },
    exportAt(el) { S.res = el.dataset.v; ACT.doExport(); },
    cleanSpace() { toast('演示：这里会打开系统的存储空间设置；成片已在草稿箱，不会丢'); },
    doExport() {
      $('#sheet').innerHTML = `<div class="sheet-head"><b>正在导出</b></div><div class="exp-prog"><i id="expBar"></i></div><div class="exp-txt" id="expTxt">0%</div>`;
      let p = 0;
      const tick = () => {
        p = Math.min(100, p + 7 + Math.random() * 6);
        const bar = $('#expBar');
        if (!bar) return;
        bar.style.width = p + '%';
        $('#expTxt').textContent = Math.floor(p) + '%';
        if (p < 100) later(tick, 90);
        else later(() => go('share'), 300);
      };
      later(tick, 120);
    },
    setTone(el) { S.tone = el.dataset.v; render(true); },
    regenCap() {
      if (isNoGps() || S.duration === '15s' || S.mode !== 'route') return toast('演示：会按同样的讲法再写一条');
      const order = ['simple', 'poetic', 'guide'];
      S.tone = order[(order.indexOf(S.tone) + 1) % 3];
      render(true);
    },
    copyCap() { toast('文案和话题已复制'); },
    shareTo(el) { toast(`已复制文案，正在打开「${el.dataset.n}」（演示）`); },
    changeCover() { toast(`演示：从 ${flatShots().length} 个片段里选一帧做封面`); },
    short() { toast('正在生成 15 秒精华版，完成后保存到相册（演示）'); },
    remix(el) {
      applyMode(el.dataset.v);
      ensureMoodLines();
      go('story');
      toast(`已切到「${MODES[S.mode].name}」，素材不用重新整理`);
    },
    poster() { openPoster(); },
    savePoster() { closeModal(); toast('路线海报已保存到相册（演示）'); },
    closeModal() { closeModal(); },
    toHomeDone() { S.finished = true; go('home'); },
    closeSheet() { closeSheet(); },
    toastAction() { const fn = toastFn; $('#toast').classList.remove('show'); if (fn) fn(); },
  };

  const phone = $('#phone');
  phone.addEventListener('click', e => {
    if (e.target === $('#sheetLayer')) return closeSheet();
    if (e.target === $('#modal')) return closeModal();
    const el = e.target.closest('[data-act]');
    if (!el || !phone.contains(el)) return;
    const fn = ACT[el.dataset.act];
    if (fn) fn(el, e);
  });
  phone.addEventListener('input', e => {
    const t = e.target;
    if (t.matches('.name-input')) getStop(t.dataset.id).named = t.value.trim();
    if (t.id === 'moodText') S.moodText = t.value;
    if (t.matches('.line-input') && S.moodLines) S.moodLines[+t.dataset.i].text = t.value.trim();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeSheet(); closeModal(); }
    if (e.key === ' ' && S.screen === 'preview' && !e.target.matches('input, textarea, button')) { e.preventDefault(); ACT.togglePlay(); }
  });

  /* ================= 说明面板 ================= */
  function stepOf() {
    if (S.sheet === 'style') return 'style';
    return { home: 'home', notrip: 'home', confirm: 'confirm', analyze: 'analyze', story: 'story', generate: 'generate', preview: 'preview', share: 'share' }[S.screen];
  }
  function noteKey() {
    const base = ['why', 'rejected', 'style', 'stopPref', 'export'].includes(S.sheet) ? S.sheet : S.screen;
    if (base === 'generate') return S.failShown ? 'generate.fail' : 'generate';
    if ((base === 'story' || base === 'preview') && S.mode !== 'route' && S.duration !== '15s') return base + '.' + S.mode;
    const k = base + '.' + S.scenario;
    return NOTES[k] ? k : base;
  }
  const FEW_SKIP = new Set(['analyze', 'story', 'style']);
  function renderPanel() {
    $('#scenarioList').innerHTML = SCN_GROUPS.map(([g, keys]) => (g ? `<div class="scn-group">${g}</div>` : '') + keys.map(k => {
      const [t, d] = SCENARIOS[k];
      return `<button class="scn ${S.scenario === k ? 'on' : ''}" data-scn="${k}"><span class="dot"></span><span><div class="scn-t">${t}</div><div class="scn-d">${d}</div></span></button>`;
    }).join('')).join('');
    const cur = stepOf();
    $('#stepList').innerHTML = STEPS.map(([id, label], i) => {
      const skip = isFew() && FEW_SKIP.has(id);
      return `<li class="${cur === id ? 'on' : ''}"><button data-step="${id}" ${skip ? 'disabled' : ''}><span class="n">${i + 1}</span>${label}${skip ? '<span class="skip">此场景跳过</span>' : ''}</button></li>`;
    }).join('');
    const [k, title, items] = NOTES[noteKey()] || NOTES.home;
    $('#notes').innerHTML = `<div class="k">设计说明 · ${k}</div><h3>${title}</h3><ul>${items.map(x => `<li>${x}</li>`).join('')}</ul>`;
  }
  function setScenario(k) {
    initState(k);
    hideBanner();
    $('#toast').classList.remove('show');
    try { history.replaceState(null, '', k === 'normal' ? location.pathname : '#' + k); } catch (e) { /* 本地文件打开时忽略 */ }
    go('home');
  }
  function jump(id) {
    hideBanner();
    S.bgTask = false;
    if (isFew() && ['generate', 'preview', 'share'].includes(id)) S.duration = '15s';
    if (['style', 'generate', 'preview', 'share'].includes(id)) ensureMoodLines();
    if (id === 'style') { S.analyzed = true; go('story'); return ACT.openStyle(); }
    if (id === 'generate') { S.genRetried = false; S.resumeFrom = 0; }
    if (['story', 'generate', 'preview', 'share'].includes(id)) S.analyzed = true;
    go(id);
  }
  $('#panel').addEventListener('click', e => {
    const scn = e.target.closest('[data-scn]');
    if (scn) { setScenario(scn.dataset.scn); closePanelOnMobile(); return; }
    const st = e.target.closest('[data-step]');
    if (st && !st.disabled) { jump(st.dataset.step); closePanelOnMobile(); }
  });
  $('#resetBtn').addEventListener('click', () => { setScenario(S.scenario); closePanelOnMobile(); });
  $('#panelFab').addEventListener('click', () => $('#panel').classList.add('open'));
  $('#panelClose').addEventListener('click', () => $('#panel').classList.remove('open'));
  function closePanelOnMobile() { if (innerWidth <= 860) $('#panel').classList.remove('open'); }

  /* ================= 手机外框缩放 ================= */
  function fit() {
    const wrap = $('#deviceWrap'), dev = $('#device');
    if (innerWidth <= 860) { dev.style.transform = ''; wrap.style.width = wrap.style.height = ''; return; }
    const s = Math.min(1, (innerHeight - 40) / 870);
    dev.style.transform = `scale(${s})`;
    wrap.style.width = 416 * s + 'px';
    wrap.style.height = 870 * s + 'px';
  }
  addEventListener('resize', fit);
  fit();

  const start = location.hash.slice(1);
  initState(SCENARIOS[start] ? start : 'normal');
  go('home');
})();
