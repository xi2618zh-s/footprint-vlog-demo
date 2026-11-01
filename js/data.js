/* 演示数据：一次真实感的"五一重庆 4 日游"
 * 手机照片 168 + 实况 154 + 视频 118（其中相机拍的 58 段）= 440 个素材
 * 剔除 202（连拍重复 142 / 模糊误触 37 / 截图录屏 23）→ 候选 238，正好等于 6 站候选数之和
 *
 * 候选素材字段：
 *   s 场景  v 构图变体  people 人数  q 质量分
 *   k 类型：v 视频 / l 实况 / p 照片
 *   len 视频原长（秒）  cut 截取的片段 [开始, 结束]（秒）  cutWhy 为什么截这一段
 *   cam 相机拍摄（运动相机、云台相机的视频大多没有定位，按拍摄时间对齐到手机照片的位置；只依赖时间，不挑相机型号）
 *   mv 镜头运动方向（R 向右 / L 向左），两个相邻镜头方向一致时可以甩镜转场
 *   en 动作强度 1–5（节奏混剪用）  au 值得保留的原声
 *   tags 被选中的理由  flaw 不被优先选的原因  blur 画面模糊
 */
window.TRIP = {
  city: '重庆',
  title: '重庆 · 4天3晚',
  range: '4月30日 – 5月3日',
  photos: 168,
  lives: 154,
  videos: 118,
  camVideos: 58,
  rejected: { dup: 142, blur: 37, shot: 23 },
  stops: [
    {
      id: 'hy', name: '洪崖洞', day: 1, date: '4.30', timeLabel: '4月30日 · 晚上', tod: 'night', x: 218, y: 86, total: 46,
      cands: [
        { s: 'hongya', v: 0, k: 'v', len: 134, cut: [48, 51], cam: 1, mv: 'R', en: 3, q: 95, tags: ['夜景全景', '运镜稳定'], cutWhy: '这 3 秒镜头最稳，楼上的灯刚好全亮' },
        { s: 'hongya', v: 1, k: 'l', people: 3, en: 2, q: 92, tags: ['三人合影', '笑容自然'], au: '朋友的笑声' },
        { s: 'hongya', v: 2, k: 'p', en: 1, q: 88, tags: ['吊脚楼特写', '灯光层次丰富'] },
        { s: 'hongya', v: 3, k: 'v', people: 2, len: 22, cut: [9, 12], mv: 'L', en: 3, q: 84, tags: ['人物 + 夜景'], cutWhy: '两个人同时回头的那一下' },
        { s: 'hongya', v: 4, k: 'p', en: 1, q: 74, tags: ['夜景'], flaw: '和第 1 条构图相似' },
        { s: 'hongya', v: 5, k: 'l', people: 1, en: 1, q: 66, tags: ['单人'], flaw: '轻微手抖', blur: 1 },
      ],
    },
    {
      id: 'lzb', name: '李子坝', day: 2, date: '5.01', timeLabel: '5月1日 · 上午', tod: 'morning', x: 152, y: 84, total: 31,
      cands: [
        { s: 'liziba', v: 0, k: 'v', len: 96, cut: [31, 35], cam: 1, mv: 'R', en: 5, q: 96, tags: ['轻轨穿楼的瞬间', '完整进出画面'], au: '列车进站声', cutWhy: '列车从楼里钻出来到车头露全，正好 4 秒' },
        { s: 'liziba', v: 1, k: 'p', people: 2, en: 1, q: 90, tags: ['人物 + 地标', '光线均匀'] },
        { s: 'liziba', v: 2, k: 'l', en: 3, q: 86, tags: ['车厢特写'] },
        { s: 'liziba', v: 3, k: 'v', people: 3, len: 14, cut: [2, 5], en: 3, q: 80, tags: ['三人比耶'], cutWhy: '三个人都看镜头的 3 秒' },
        { s: 'liziba', v: 4, k: 'p', en: 1, q: 72, tags: ['地标'], flaw: '列车还没进楼' },
        { s: 'liziba', v: 5, k: 'p', en: 1, q: 64, tags: ['地标'], flaw: '画面倾斜' },
      ],
    },
    {
      id: 'sd', name: '长江索道', day: 2, date: '5.01', timeLabel: '5月1日 · 傍晚', tod: 'dusk', x: 208, y: 122, total: 52,
      cands: [
        { s: 'cable', v: 0, k: 'v', len: 212, cut: [127, 131], cam: 1, mv: 'R', en: 4, q: 94, tags: ['日落时分', '缆车完整入画'], cutWhy: '缆车完整穿过画面，太阳还没落下去' },
        { s: 'cable', v: 1, k: 'l', people: 2, en: 2, q: 90, tags: ['逆光剪影合影'] },
        { s: 'cable', v: 2, k: 'p', en: 1, q: 87, tags: ['缆车特写', '色彩饱满'] },
        { s: 'cable', v: 3, k: 'v', len: 41, cut: [18, 22], en: 1, q: 82, tags: ['江面倒影'], au: '江上的汽笛', cutWhy: '水面最平的一段，汽笛刚好响起' },
        { s: 'cable', v: 4, k: 'p', people: 1, en: 1, q: 70, tags: ['单人'], flaw: '人脸太暗' },
        { s: 'cable', v: 5, k: 'v', len: 30, cut: [3, 6], en: 2, q: 68, tags: ['江景'], flaw: '和第 1 条重复度高' },
      ],
    },
    {
      id: 'cqk', name: '磁器口', day: 3, date: '5.02', timeLabel: '5月2日 · 下午', tod: 'afternoon', x: 62, y: 58, total: 64,
      cands: [
        { s: 'ciqikou', v: 0, k: 'p', en: 1, q: 93, tags: ['老街纵深', '灯笼氛围'] },
        { s: 'ciqikou', v: 1, k: 'v', people: 3, len: 178, cut: [62, 66], cam: 1, mv: 'L', en: 4, q: 91, tags: ['边走边拍', '三人入镜'], au: '街边的吆喝声', cutWhy: '三个人都走进画面、没有路人挡住的 4 秒' },
        { s: 'ciqikou', v: 2, k: 'l', en: 2, q: 86, tags: ['屋檐与灯笼特写'] },
        { s: 'ciqikou', v: 3, k: 'p', people: 2, en: 1, q: 83, tags: ['街头合影'] },
        { s: 'ciqikou', v: 4, k: 'v', len: 25, cut: [8, 11], en: 2, q: 71, tags: ['街景'], flaw: '路人遮挡' },
        { s: 'ciqikou', v: 5, k: 'l', people: 1, en: 1, q: 65, tags: ['单人'], flaw: '对焦在背景上', blur: 1 },
      ],
    },
    {
      id: 'hg', name: '观音桥 · 火锅', day: 3, date: '5.02', timeLabel: '5月2日 · 晚上', tod: 'night', x: 196, y: 50, total: 27,
      cands: [
        { s: 'hotpot', v: 0, k: 'v', len: 63, cut: [20, 23], en: 4, q: 95, tags: ['九宫格俯拍', '红油沸腾'], au: '火锅沸腾声', cutWhy: '红油翻得最厉害、筷子刚伸进来' },
        { s: 'cheers', v: 0, k: 'l', en: 5, q: 91, tags: ['碰杯瞬间', '氛围感强'], au: '碰杯声和笑声' },
        { s: 'hotpot', v: 2, k: 'p', people: 3, en: 1, q: 85, tags: ['围坐合影'] },
        { s: 'hotpot', v: 1, k: 'v', len: 18, cut: [5, 8], en: 3, q: 80, tags: ['锅底特写'], cutWhy: '镜头没有起雾的 3 秒' },
        { s: 'cheers', v: 3, k: 'p', en: 2, q: 70, tags: ['碰杯'], flaw: '杯子出画' },
        { s: 'hotpot', v: 5, k: 'l', en: 1, q: 62, tags: ['火锅'], flaw: '镜头起雾', blur: 1 },
      ],
    },
    {
      id: 'ns', name: '南山一棵树', day: 4, date: '5.03', timeLabel: '5月3日 · 晚上', tod: 'night', x: 262, y: 150, total: 18,
      cands: [
        { s: 'nanshan', v: 0, k: 'v', len: 245, cut: [201, 206], cam: 1, mv: 'R', en: 2, q: 93, tags: ['全城夜景', '收尾镜头'], cutWhy: '镜头横摇到底、整座城都亮着的 5 秒' },
        { s: 'nanshan', v: 1, k: 'l', people: 3, en: 1, q: 88, tags: ['背影合影', '适合做结尾'] },
        { s: 'nanshan', v: 2, k: 'p', en: 1, q: 84, tags: ['城市灯光特写'] },
        { s: 'nanshan', v: 3, k: 'v', people: 2, len: 33, cut: [12, 15], en: 2, q: 78, tags: ['人物 + 夜景'], cutWhy: '风把头发吹起来的那一下' },
        { s: 'nanshan', v: 4, k: 'l', en: 1, q: 76, tags: ['江面灯光', '构图干净'] },
        { s: 'nanshan', v: 5, k: 'p', en: 1, q: 61, tags: ['夜景'], flaw: '曝光过度' },
      ],
    },
  ],

  // "素材太少"场景：一天的零散照片
  fewCands: [
    { s: 'ciqikou', v: 0 }, { s: 'ciqikou', v: 2, people: 2 }, { s: 'hotpot', v: 0 },
    { s: 'cheers', v: 0 }, { s: 'ciqikou', v: 3 }, { s: 'hotpot', v: 1, people: 3 },
    { s: 'ciqikou', v: 1 }, { s: 'cheers', v: 3 }, { s: 'hotpot', v: 2 },
  ],

  music: [
    { name: '夏日骑行', desc: '轻快吉他 · 104 BPM' },
    { name: '山城夜色', desc: 'City Pop · 96 BPM' },
    { name: '慢慢走', desc: '原声钢琴 · 72 BPM' },
    { name: '霓虹', desc: '电子 · 128 BPM' },
  ],

  /* ---------- 四种讲法 ----------
   * 同一堆素材，换一种结构讲。每种讲法定义：素材怎么排、挑什么镜头、文字层写什么、配乐转场、需要用户提供什么。
   */
  modes: [
    { id: 'route', name: '路线记录', ic: 'route', desc: '按时间和地点，一站一站讲。适合留作记录，什么都不用填。', style: 'light', music: 0, duration: '1min' },
    { id: 'mood', name: '情绪短片', ic: 'heart', desc: '你写一句想说的话，AI 按起承转合排画面、起草字幕。', style: 'film', music: 2, duration: '1min' },
    { id: 'beat', name: '节奏混剪', ic: 'bolt', desc: '跟着节拍剪，几乎不加字，转场和调色统一。', style: 'light', music: 3, duration: '30s' },
    { id: 'topic', name: '主题讲述', ic: 'book', desc: '挑一个题目，用你拍到的画面讲清楚，事实标出来源。', style: 'light', music: 1, duration: '1min' },
  ],

  // 情绪短片：观点只来自用户；AI 只写描述画面的句子
  mood: {
    sample: '秋招投了 40 份简历，出发前天天失眠。爬了四天坡才想明白：路本来就不是平的。',
    prompts: ['出发前你在忙什么？', '哪一刻你松了口气？', '回来以后想对谁说点什么？'],
    chapters: [
      { n: '起', t: '出发前', why: '夜景、人多、节奏快', slots: [['hy', 0], ['lzb', 0]], from: 'first' },
      { n: '承', t: '走起来', why: '边走边拍、朋友入镜', slots: [['cqk', 1], ['hy', 3]], ai: '重庆没有一条路是平的，上坡、下坡、再上坡。' },
      { n: '转', t: '慢下来', why: '黄昏、水面、空镜', slots: [['sd', 3], ['sd', 1]], ai: '缆车慢慢过江，江面很平。' },
      { n: '合', t: '再出发', why: '高处、远景、背影', slots: [['ns', 0], ['ns', 1]], from: 'last' },
    ],
  },

  // 节奏混剪：按节拍和动作强度排列
  beat: {
    sections: [
      { n: '铺垫', d: '每拍一切，先给细节', slots: [['cqk', 0], ['hy', 2], ['lzb', 2], ['sd', 2]] },
      { n: '爆点', d: '标题 + 动作最强的镜头', title: 'CHONGQING', slots: [['lzb', 0], ['sd', 0]] },
      { n: '高潮', d: '人物和原声', slots: [['cqk', 1], ['hg', 0], ['hg', 1], ['hy', 3]] },
      { n: '收尾', d: '放慢，落在远景', slots: [['ns', 0], ['ns', 1]] },
    ],
  },

  // 主题讲述：事实要有来源；有争议的说法改成"一种说法"；缺镜头时如实提示
  topics: [
    {
      id: 'city', title: '立体的城市：重庆人怎么出门', short: '立体的城市', kind: '城市观察',
      points: [
        { t: '轻轨从居民楼里穿过', fact: '轨道交通 2 号线在李子坝站穿过一栋居民楼，车站就设在楼里。', src: '百科词条', st: 'ok', slots: [['lzb', 0], ['lzb', 2]] },
        { t: '过江可以坐索道', fact: '长江索道横跨长江，连接渝中区和南岸区，曾是两岸居民日常过江的交通方式。', src: '百科词条', st: 'ok', slots: [['sd', 0], ['sd', 2]] },
        { t: '房子顺着山坡往下长', fact: '洪崖洞依山而建，最高一层和最低一层分别连着不同的马路。', src: '旅游攻略', st: 'check', slots: [['hy', 0], ['hy', 2]] },
        { t: '出门就是爬坡', fact: '重庆城区建在山地和江岸之间，很多路要靠台阶和坡道连接。', src: '百科词条', st: 'ok', slots: [], missing: '上下坡的台阶或步道' },
      ],
      caption: '为什么说重庆是一座立体的城市？\n轻轨穿楼、索道过江、房子顺着山长，这次走了一遍。\n（文中事实已标注来源）',
      tags: ['#重庆', '#城市观察', '#立体城市', '#旅行vlog'],
    },
    {
      id: 'dock', title: '码头往事：从磁器口到一锅火锅', short: '码头往事', kind: '历史',
      points: [
        { t: '磁器口曾是码头', fact: '磁器口曾是嘉陵江边的水运码头，名字和这里转运的瓷器有关。', src: '百科词条', st: 'check', slots: [['cqk', 0], ['cqk', 2]] },
        { t: '火锅和船工', fact: '重庆火锅起源于江边码头的船工和纤夫。', fix: '一种常见说法是，重庆火锅起源于江边码头的船工和纤夫。', src: '多个来源说法不一', st: 'disputed', slots: [['hg', 0], ['hg', 3]] },
        { t: '江边的吊脚楼', fact: '吊脚楼是山地临水的传统民居，洪崖洞按这种形式修建。', src: '百科词条', st: 'ok', slots: [['hy', 2], ['hy', 0]] },
        { t: '今天的码头', fact: '老码头大多已经改成了江边步道和观景台。', src: '旅游攻略', st: 'check', slots: [], missing: '江边码头或朝天门' },
      ],
      caption: '从磁器口到一锅火锅：重庆的码头往事\n（火锅起源用的是「一种说法」，文中事实已标注来源）',
      tags: ['#重庆', '#城市历史', '#磁器口', '#重庆火锅'],
    },
  ],

  captions: {
    simple: '重庆 4 天 3 晚｜6 个地方，一条路线走完 🌶️\n洪崖洞 → 李子坝 → 长江索道 → 磁器口 → 观音桥 → 南山一棵树',
    poetic: '在山城，路是立体的，夜是滚烫的。\n四天，六站，三个人，一锅红油，一整座城的灯。',
    guide: '重庆 4 天 3 晚路线，照着走不踩雷👇\nD1 洪崖洞夜景（建议 20:00 后）\nD2 李子坝轻轨 → 长江索道（傍晚排队少）\nD3 磁器口 → 观音桥吃火锅\nD4 南山一棵树看全城夜景',
    beat: '重庆 4 天，压成 30 秒 ⚡\n轻轨穿楼 / 长江索道 / 磁器口 / 九宫格火锅 / 南山夜景',
  },
  hashtags: ['#重庆旅行', '#五一去哪玩', '#旅行vlog', '#山城夜景', '#重庆攻略'],
  moodTags: ['#重庆旅行', '#治愈vlog', '#给自己放个假'],
  beatTags: ['#重庆', '#卡点', '#旅行混剪', '#城市漫游'],
};
