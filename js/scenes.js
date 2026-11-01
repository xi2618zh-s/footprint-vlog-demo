/* 插画素材库
 * 用 SVG 模拟旅行照片：没有版权问题，也不依赖外链（国内访问 GitHub Pages 时外链图片常常加载很慢）。
 * 画布统一为竖屏 90×160；方形缩略图只露出中间 y∈[35,125]，所以主体都放在这一段。
 * 视频和实况里会动的部分包在 .mv-* 分组里，只有放在 .kb（正在播放）的容器里才会动起来。
 */
(function () {
  function rng(seed) {
    let s = seed * 9973 + 17;
    return () => (s = (s * 9301 + 49297) % 233280) / 233280;
  }

  // 前景人物剪影（头 + 肩），表示"有人物/合影"的素材
  function people(n, fill) {
    const xs = n === 1 ? [45] : n === 2 ? [34, 57] : [23, 45, 67];
    return '<g class="mv-ppl">' + xs.map((x, i) => {
      const h = i % 2 ? 3 : 0;
      return `<circle cx="${x}" cy="${100 + h}" r="8.5" fill="${fill}"/>` +
        `<path d="M${x - 16} 160 L${x - 16} ${124 + h} Q${x - 15} ${111 + h} ${x} ${110 + h} Q${x + 15} ${111 + h} ${x + 16} ${124 + h} L${x + 16} 160 Z" fill="${fill}"/>`;
    }).join('') + '</g>';
  }
  // 夜景里闪烁的灯点
  function glints(r, n, y0, y1) {
    let s = '<g class="mv-tw">';
    for (let i = 0; i < n; i++) s += `<circle cx="${(8 + r() * 74).toFixed(1)}" cy="${(y0 + r() * (y1 - y0)).toFixed(1)}" r="${(0.9 + r() * 0.8).toFixed(2)}" fill="#fff4c8" style="animation-delay:${(i * 0.17).toFixed(2)}s"/>`;
    return s + '</g>';
  }

  const VARIANTS = [
    { s: 1, dx: 0, dy: 0 },
    { s: 1.18, dx: -5, dy: 3 },
    { s: 1.45, dx: 6, dy: -4 },
    { s: 1.08, dx: 4, dy: 2 },
    { s: 1.02, dx: -2, dy: 1 },
    { s: 1.3, dx: -8, dy: 0 },
  ];
  function wrap(v, inner) {
    const t = VARIANTS[v % VARIANTS.length];
    return `<g transform="translate(${45 + t.dx} ${80 + t.dy}) scale(${t.s}) translate(-45 -80)">${inner}</g>`;
  }

  const SCENES = {
    // 洪崖洞：层叠吊脚楼夜景
    hongya(v) {
      const r = rng(11 + v);
      let s = '';
      for (let i = 0; i < 14; i++) s += `<circle cx="${r() * 90}" cy="${r() * 40}" r="${0.3 + r() * 0.4}" fill="#fff" opacity="${0.3 + r() * 0.5}"/>`;
      s += `<path d="M0 72 Q18 56 38 63 T90 57 L90 122 L0 122Z" fill="#17133a"/>`;
      s += `<circle cx="45" cy="82" r="34" fill="#ffb347" opacity="0.09"/>`;
      for (let i = 0; i < 7; i++) {
        const y = 46 + i * 10, half = 13 + i * 3.4, x0 = 45 - half, w = half * 2;
        s += `<polygon points="${x0 - 2},${y} ${x0 + w + 2},${y} ${x0 + w - 2},${y - 4} ${x0 + 2},${y - 4}" fill="#2b1637"/>`;
        s += `<rect x="${x0}" y="${y}" width="${w}" height="6" fill="#3d203f"/>`;
        s += `<rect x="${x0}" y="${y}" width="${w}" height="0.8" fill="#ffb347"/>`;
        for (let x = x0 + 1.5; x < x0 + w - 2; x += 3.6) {
          s += `<rect x="${x.toFixed(1)}" y="${y + 1.6}" width="2.2" height="3" fill="#ffcf66" opacity="${(0.45 + r() * 0.55).toFixed(2)}"/>`;
        }
      }
      s += `<rect x="18" y="116" width="54" height="5" fill="#1e1029"/>`;
      s += `<rect x="0" y="121" width="90" height="39" fill="#0b1132"/>`;
      s += '<g class="mv-drift">';
      for (let i = 0; i < 16; i++) s += `<rect x="${20 + r() * 50}" y="${124 + r() * 30}" width="${4 + r() * 10}" height="0.8" fill="#ffbf5a" opacity="${0.2 + r() * 0.4}"/>`;
      s += '</g>' + glints(r, 7, 50, 110);
      return { bg: 'linear-gradient(180deg,#0f1440 0%,#2b2466 45%,#4a2a5e 70%,#0b0d26 100%)', body: wrap(v, s), fg: '#05060f' };
    },

    // 李子坝：轻轨穿楼
    liziba(v) {
      let s = `<path d="M0 70 Q25 52 50 62 T90 55 L90 160 L0 160Z" fill="#b9d6c2"/>`;
      s += `<rect x="26" y="20" width="38" height="140" fill="#e6dac7"/>`;
      for (let y = 24; y < 156; y += 7) {
        if (y > 76 && y < 99) continue;
        for (let x = 29; x < 62; x += 6) s += `<rect x="${x}" y="${y}" width="3.6" height="4" fill="#8ea6bc"/>`;
      }
      s += `<rect x="26" y="79" width="38" height="17" fill="#383c44"/>`;
      s += `<rect x="0" y="95" width="90" height="2.2" fill="#6b6f76"/>`;
      s += `<rect x="8" y="97" width="3" height="63" fill="#8b8f96"/><rect x="78" y="97" width="3" height="63" fill="#8b8f96"/>`;
      const tx = [0, -14, 10, -6, 4, -20][v % 6];
      let train = `<g class="mv-train"><rect x="${-6 + tx}" y="83" width="84" height="11.5" rx="2.5" fill="#f4f6f8"/>`;
      train += `<path d="M${78 + tx} 83 q8 0 9 6 l0 5.5 l-9 0 z" fill="#f4f6f8"/>`;
      train += `<rect x="${-6 + tx}" y="90.5" width="93" height="1.6" fill="#2f7de1"/>`;
      for (let x = -3 + tx; x < 76 + tx; x += 6.5) train += `<rect x="${x}" y="85" width="4.2" height="3.6" rx="0.6" fill="#33414f"/>`;
      s += train + '</g>';
      // 列车钻出楼体后再把楼的左右两侧盖上，看起来像从楼里穿过
      s += `<rect x="26" y="79" width="2.5" height="17" fill="#e6dac7"/><rect x="61.5" y="79" width="2.5" height="17" fill="#e6dac7"/>`;
      s += `<circle cx="6" cy="150" r="12" fill="#4f9a5f"/><circle cx="18" cy="156" r="10" fill="#6bb36f"/><circle cx="84" cy="148" r="13" fill="#4f9a5f"/><circle cx="72" cy="158" r="9" fill="#6bb36f"/>`;
      return { bg: 'linear-gradient(180deg,#9fd0f0 0%,#d4ecf7 60%,#eaf3ea 100%)', body: wrap(v, s), fg: '#2a3540' };
    },

    // 长江索道：日落江面
    cable(v) {
      const r = rng(31 + v);
      let s = `<circle cx="60" cy="74" r="12" fill="#ffe2a8" opacity="0.92"/>`;
      let x = 0;
      while (x < 90) {
        const w = 4 + r() * 6, h = 6 + r() * 16;
        s += `<rect x="${x}" y="${112 - h}" width="${w}" height="${h}" fill="#6a3f6e"/>`;
        x += w + 0.6;
      }
      s += `<rect x="0" y="112" width="90" height="48" fill="#4b3570"/>`;
      for (let i = 0; i < 10; i++) s += `<rect x="${52 + r() * 16}" y="${115 + i * 3.2}" width="${3 + r() * 9}" height="0.9" fill="#ffc48a" opacity="${0.4 + r() * 0.4}"/>`;
      s += `<line x1="0" y1="38" x2="90" y2="62" stroke="#2a1a2e" stroke-width="0.6"/><line x1="0" y1="41" x2="90" y2="65" stroke="#2a1a2e" stroke-width="0.4"/>`;
      const cx = [44, 32, 52, 40, 48, 28][v % 6], cy = 38 + cx * 24 / 90;
      s += '<g class="mv-cable">';
      s += `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy + 7}" stroke="#2a1a2e" stroke-width="0.8"/>`;
      s += `<rect x="${cx - 9}" y="${cy + 7}" width="18" height="13" rx="1.6" fill="#d23c3c"/>`;
      s += `<rect x="${cx - 9}" y="${cy + 15.5}" width="18" height="1.2" fill="#ffe0b0"/>`;
      for (let i = 0; i < 3; i++) s += `<rect x="${cx - 7.4 + i * 5.2}" y="${cy + 9}" width="4" height="5" rx="0.6" fill="#ffd9a0" opacity="0.85"/>`;
      s += '</g>';
      return { bg: 'linear-gradient(180deg,#ffb36b 0%,#ff7e6b 35%,#c8577e 65%,#5b3a7a 100%)', body: wrap(v, s), fg: '#2a1730' };
    },

    // 磁器口：老街、灯笼
    ciqikou(v) {
      const r = rng(51 + v);
      let s = `<polygon points="0,40 33,72 33,130 0,152" fill="#efe4d2"/>`;
      s += `<polygon points="90,40 57,72 57,130 90,152" fill="#e9dcc6"/>`;
      s += `<polygon points="0,28 37,66 33,74 0,42" fill="#3a3a42"/><polygon points="90,28 53,66 57,74 90,42" fill="#3a3a42"/>`;
      s += `<rect x="33" y="74" width="24" height="56" fill="#e3d2b6"/><polygon points="31,74 59,74 55,69 35,69" fill="#3a3a42"/>`;
      for (let i = 0; i < 4; i++) {
        s += `<line x1="${4 + i * 8}" y1="${46 + i * 8}" x2="${4 + i * 8}" y2="${149 - i * 5}" stroke="#7a5a3a" stroke-width="0.8"/>`;
        s += `<line x1="${86 - i * 8}" y1="${46 + i * 8}" x2="${86 - i * 8}" y2="${149 - i * 5}" stroke="#7a5a3a" stroke-width="0.8"/>`;
      }
      s += `<polygon points="33,130 57,130 90,160 0,160" fill="#b9ab98"/>`;
      for (let i = 0; i < 6; i++) s += `<line x1="${30 - i * 5}" y1="${132 + i * 5}" x2="${60 + i * 5}" y2="${132 + i * 5}" stroke="#a39581" stroke-width="0.5"/>`;
      const lanterns = [[10, 58], [20, 66], [28, 73], [80, 58], [70, 66], [62, 73]];
      lanterns.forEach(([lx, ly], i) => {
        const k = 1 - (ly - 58) / 40;
        s += `<g class="mv-sway" style="animation-delay:${(i * 0.23).toFixed(2)}s">`;
        s += `<rect x="${lx - 1.4 * k}" y="${ly - 4 * k}" width="${2.8 * k}" height="${1.2 * k}" fill="#2a2a2a"/>`;
        s += `<ellipse cx="${lx}" cy="${ly}" rx="${3.4 * k}" ry="${3 * k}" fill="#d8342c"/>`;
        s += `<line x1="${lx}" y1="${ly + 3 * k}" x2="${lx}" y2="${ly + 6 * k}" stroke="#f2c14e" stroke-width="${0.8 * k}"/>`;
        s += '</g>';
      });
      s += '<g class="mv-walk">';
      for (let i = 0; i < 7; i++) {
        const px = 36 + r() * 18, py = 112 + r() * 14, k = (py - 100) / 30;
        s += `<circle cx="${px}" cy="${py - 6 * k}" r="${1.6 * k}" fill="#5b4a5a"/><rect x="${px - 1.6 * k}" y="${py - 4.6 * k}" width="${3.2 * k}" height="${6 * k}" rx="${1 * k}" fill="${['#5b4a5a', '#8a5a4a', '#3f5a7a'][i % 3]}"/>`;
      }
      s += '</g>';
      return { bg: 'linear-gradient(180deg,#f7e3c4 0%,#f3d3a8 100%)', body: wrap(v, s), fg: '#3a2a2a' };
    },

    // 火锅：俯拍九宫格
    hotpot(v) {
      const r = rng(71 + v);
      let s = '';
      const plates = [[14, 42, '#5aa05a'], [76, 44, '#e89a9a'], [14, 120, '#f3e7c0'], [76, 118, '#e8b86a']];
      plates.forEach(([px, py, c]) => {
        s += `<circle cx="${px}" cy="${py}" r="11" fill="#efe7dc"/><circle cx="${px}" cy="${py}" r="7.5" fill="${c}"/>`;
      });
      s += `<circle cx="45" cy="80" r="30" fill="#9a9a9a"/><circle cx="45" cy="80" r="27" fill="#b3241b"/>`;
      [-9, 9].forEach(d => {
        const h = Math.sqrt(27 * 27 - d * d).toFixed(1);
        s += `<line x1="${45 + d}" y1="${80 - h}" x2="${45 + d}" y2="${80 + +h}" stroke="#8a8a8a" stroke-width="1.3"/>`;
        s += `<line x1="${45 - h}" y1="${80 + d}" x2="${45 + +h}" y2="${80 + d}" stroke="#8a8a8a" stroke-width="1.3"/>`;
      });
      for (let i = 0; i < 40; i++) {
        const a = r() * Math.PI * 2, d = r() * 24;
        const x = 45 + Math.cos(a) * d, y = 80 + Math.sin(a) * d;
        const c = ['#e04a2a', '#ffb02e', '#3a1a10', '#ff6a3d'][i % 4];
        s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${0.8 + r() * 1.4}" ry="${0.6 + r()}" fill="${c}" opacity="0.9"/>`;
      }
      s += '<g class="mv-bub">';
      for (let i = 0; i < 9; i++) s += `<circle cx="${(30 + r() * 30).toFixed(1)}" cy="${(66 + r() * 28).toFixed(1)}" r="${(1.5 + r() * 2).toFixed(1)}" fill="#ffb08a" opacity="0.4" style="animation-delay:${(i * 0.13).toFixed(2)}s"/>`;
      s += '</g>';
      s += `<g class="mv-chop"><line x1="72" y1="30" x2="54" y2="70" stroke="#d9b27a" stroke-width="1.6" stroke-linecap="round"/><line x1="76" y1="32" x2="57" y2="71" stroke="#d9b27a" stroke-width="1.6" stroke-linecap="round"/></g>`;
      return { bg: 'radial-gradient(circle at 50% 50%,#5a3424 0%,#2c1810 75%)', body: wrap(v, s), fg: '#1a0d08' };
    },

    // 碰杯
    cheers(v) {
      let s = `<circle cx="45" cy="70" r="40" fill="#ffcf8a" opacity="0.12"/>`;
      const glasses = [[30, -12], [45, 0], [60, 12]];
      glasses.forEach(([gx, rot], i) => {
        s += `<g transform="rotate(${rot} ${gx} 100)"><g class="mv-clink c${i}">`;
        s += `<rect x="${gx - 7}" y="58" width="14" height="40" rx="2" fill="#f6c453" opacity="0.92"/>`;
        s += `<rect x="${gx - 7}" y="54" width="14" height="7" rx="2" fill="#fff8e8"/>`;
        s += `<rect x="${gx - 7}" y="58" width="3" height="40" fill="#fff" opacity="0.35"/>`;
        s += `<path d="M${gx - 10} 160 L${gx - 9} 92 Q${gx} 86 ${gx + 9} 92 L${gx + 10} 160Z" fill="${['#c98b6b', '#d9a184', '#b77a5c'][i]}"/>`;
        s += `</g></g>`;
      });
      for (let i = 0; i < 8; i++) s += `<circle cx="${32 + i * 3.5}" cy="${48 - (i % 3) * 3}" r="0.9" fill="#fff" opacity="0.8"/>`;
      return { bg: 'radial-gradient(circle at 50% 40%,#6b3b2a 0%,#24120c 80%)', body: wrap(v, s), fg: '#140906' };
    },

    // 南山一棵树：夜景观景台
    nanshan(v) {
      const r = rng(91 + v);
      let s = '';
      let x = 0;
      while (x < 90) {
        const w = 2.5 + r() * 5, h = 8 + r() * (x > 30 && x < 60 ? 34 : 20);
        s += `<rect x="${x}" y="${104 - h}" width="${w}" height="${h}" fill="#141a35"/>`;
        for (let i = 0; i < h / 3; i++) if (r() > 0.55) s += `<rect x="${x + r() * (w - 1)}" y="${104 - h + 1 + i * 3}" width="0.8" height="0.9" fill="#ffd27a" opacity="${0.5 + r() * 0.5}"/>`;
        x += w + 0.4;
      }
      s += `<path d="M0 108 Q45 98 90 110 L90 117 Q45 106 0 117Z" fill="#e8908a" opacity="0.45"/>`;
      s += `<rect x="0" y="104" width="90" height="4" fill="#141a35"/>`;
      s += `<path d="M0 124 Q30 116 90 122 L90 160 L0 160Z" fill="#090b18"/>`;
      s += `<line x1="0" y1="128" x2="90" y2="126" stroke="#2a2f4a" stroke-width="0.8"/>`;
      s += `<rect x="12" y="52" width="2.4" height="74" fill="#06070f"/>`;
      s += `<circle cx="13" cy="50" r="12" fill="#06070f"/><circle cx="4" cy="58" r="9" fill="#06070f"/><circle cx="22" cy="60" r="8" fill="#06070f"/>`;
      s += glints(r, 8, 66, 102);
      return { bg: 'linear-gradient(180deg,#0b1a3d 0%,#28356e 40%,#7b4f8e 58%,#e8908a 66%,#1a1430 72%)', body: wrap(v, s), fg: '#04050c' };
    },

    // 被剔除的截图（车票、导航截图等）
    screenshot(v) {
      let s = `<rect x="0" y="0" width="90" height="10" fill="#e3e5ea"/>`;
      s += `<rect x="10" y="30" width="70" height="${v % 2 ? 40 : 60}" rx="4" fill="#fff"/>`;
      for (let i = 0; i < 5; i++) s += `<rect x="16" y="${38 + i * 7}" width="${30 + (i * 13) % 30}" height="2.6" rx="1" fill="#cfd3da"/>`;
      if (!(v % 2)) for (let i = 0; i < 25; i++) if ((i * 7 + v) % 3) s += `<rect x="${58 + (i % 5) * 3}" y="${72 + Math.floor(i / 5) * 3}" width="2.6" height="2.6" fill="#2a2d33"/>`;
      s += `<rect x="10" y="${v % 2 ? 78 : 100}" width="70" height="20" rx="4" fill="#fff"/>`;
      return { bg: '#f2f3f5', body: s, fg: '#999' };
    },
  };

  const fmtLen = sec => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  /* 生成一张"照片"
   * opts: { v 变体, people 人数, blur 是否模糊, k 类型(v 视频 / l 实况 / p 照片), len 视频原长(秒), badge 是否显示角标, cls 额外类名 }
   * 视频和实况带 is-v / is-l 类：放进 .kb 容器时，画面里的 .mv-* 分组会动起来
   */
  function photo(scene, opts = {}) {
    const def = SCENES[scene](opts.v || 0);
    const ppl = opts.people ? people(opts.people, def.fg) : '';
    const k = opts.k || 'p';
    const cls = ['ph', 'is-' + k, opts.blur ? 'is-blur' : '', opts.cls || ''].join(' ');
    let badge = '';
    if (opts.badge !== false && k === 'v') badge = `<span class="ph-badge"><i class="tri"></i>${fmtLen(opts.len || 0)}</span>`;
    if (opts.badge !== false && k === 'l') badge = `<span class="ph-badge live"><i class="lv"></i>实况</span>`;
    return `<div class="${cls}" style="background:${def.bg}"><svg viewBox="0 0 90 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g class="mv-pan">${def.body}${ppl}</g></svg>${badge}</div>`;
  }

  /* 路线地图（示意，非真实比例）
   * stops: [{id,name,x,y,day}]  opts: { dark, labels, animate, id }
   */
  const DAY_COLORS = { 1: '#FF8A3D', 2: '#3D8BFF', 3: '#18A874', 4: '#9B5CFF' };
  // 第 i 段（从 stops[i-1] 到 stops[i]）的二次曲线；奇偶段向两侧弯，路线看起来更自然
  function segQ(stops, i) {
    const a = stops[i - 1], b = stops[i];
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
    const k = 0.18 * len * (i % 2 ? 1 : -1);
    return ` Q${(mx - dy / len * k).toFixed(1)} ${(my + dx / len * k).toFixed(1)} ${b.x} ${b.y}`;
  }
  function routePath(stops) {
    if (!stops.length) return '';
    let d = `M${stops[0].x} ${stops[0].y}`;
    for (let i = 1; i < stops.length; i++) d += segQ(stops, i);
    return d;
  }
  // 单独一段路线，用于"换地点"转场里高亮正在走的那一段
  function routeSeg(stops, i) {
    return `M${stops[i - 1].x} ${stops[i - 1].y}${segQ(stops, i)}`;
  }
  function routeMap(stops, opts = {}) {
    const dark = !!opts.dark;
    const land = dark ? '#141833' : '#F3F1EA';
    const hill = dark ? '#1a1f40' : '#E4ECDA';
    const river = dark ? '#26335f' : '#BCD8EC';
    const label = dark ? '#7f8bb8' : '#7d93a6';
    const text = dark ? '#fff' : '#1A1A1F';
    const halo = dark ? '#141833' : '#F3F1EA';
    let s = `<svg class="route-map ${opts.animate ? 'is-anim' : ''} ${opts.cls || ''}" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid meet" role="img" aria-label="旅行路线示意图">`;
    if (!opts.bare) {
      s += `<rect width="320" height="200" fill="${land}"/>`;
      s += `<path d="M40 150 Q80 120 120 150 T190 170 L150 200 L30 200Z" fill="${hill}"/><path d="M240 130 Q280 115 320 140 L320 200 L230 200Z" fill="${hill}"/><path d="M20 10 Q70 25 110 10 L110 0 L20 0Z" fill="${hill}"/>`;
    }
    s += `<path d="M-10 38 C30 50 50 70 90 72 S160 70 185 74 S225 80 240 98" fill="none" stroke="${river}" stroke-width="8" stroke-linecap="round"/>`;
    s += `<path d="M-10 160 C40 150 90 140 140 132 S200 120 240 102 S290 84 330 80" fill="none" stroke="${river}" stroke-width="11" stroke-linecap="round"/>`;
    s += `<text x="96" y="64" font-size="8" fill="${label}" font-style="italic" transform="rotate(4 96 64)">嘉陵江</text>`;
    s += `<text x="112" y="150" font-size="8" fill="${label}" font-style="italic" transform="rotate(-10 112 150)">长江</text>`;
    s += `<text x="176" y="104" font-size="7" fill="${label}" opacity="0.8">渝中半岛</text>`;
    const d = routePath(stops);
    if (d && opts.faint) {
      s += `<path d="${d}" fill="none" stroke="#fff" stroke-width="1.4" stroke-dasharray="2 4" opacity="0.3"/>`;
    } else if (d) {
      s += `<path class="route-line" d="${d}" pathLength="1" fill="none" stroke="#FF5A36" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += `<path d="${d}" fill="none" stroke="#fff" stroke-width="0.8" stroke-dasharray="2 4" opacity="${dark ? 0.35 : 0.8}"/>`;
    }
    if (opts.seg) s += `<path class="seg-line" d="${routeSeg(stops, opts.seg)}" pathLength="1" fill="none" stroke="#FF5A36" stroke-width="3" stroke-linecap="round"/>`;
    stops.forEach((p, i) => {
      const c = DAY_COLORS[p.day] || '#FF5A36';
      const lx = p.x > 250 ? p.x - 10 : p.x + 10;
      const anchor = p.x > 250 ? 'end' : 'start';
      const dim = opts.seg && i !== opts.seg && i !== opts.seg - 1;
      s += `<g class="pin ${dim ? 'dim' : ''} ${opts.seg === i ? 'dest' : ''}" style="--d:${0.35 + i * 0.28}s" ${opts.clickable ? `data-act="pin" data-id="${p.id}"` : ''}>`;
      s += `<circle cx="${p.x}" cy="${p.y}" r="7.5" fill="${c}" stroke="#fff" stroke-width="2"/>`;
      s += `<text x="${p.x}" y="${p.y + 2.8}" font-size="8" font-weight="700" fill="#fff" text-anchor="middle">${i + 1}</text>`;
      if (opts.labels !== false) s += `<text x="${lx}" y="${p.y + 3}" font-size="8.5" font-weight="600" fill="${text}" text-anchor="${anchor}" stroke="${halo}" stroke-width="3" paint-order="stroke">${p.name}</text>`;
      s += `</g>`;
    });
    s += `</svg>`;
    return s;
  }

  window.Scenes = { photo, routeMap, DAY_COLORS, fmtLen };
})();
