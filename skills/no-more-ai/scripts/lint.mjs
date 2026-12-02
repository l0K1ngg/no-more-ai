#!/usr/bin/env node
/*
  no-more-ai lint.mjs：检查中文界面里能被机器数出来的 AI 味。Node 18+，不装任何包。

    node lint.mjs <文件或文件夹> [更多路径] [--json] [--all]

  支持 .html .htm .vue .jsx .tsx .js .ts .css .scss .less .svelte .astro .md。
  文件夹会递归查找，跳过 node_modules、dist、build、.git 等目录。

  等级：
    严重  一处就说明问题，先改
    注意  多半是问题，改掉或者说清楚为什么保留
    提示  单看不一定有问题，凑多了就是模板

  分数从 100 往下扣：每条命中的规则，严重扣 8，注意扣 3，提示扣 1（同一条规则只扣一次）。
  85 分以上算「没有」，60 到 85 算「较轻」，60 以下算「很重」，对应 SKILL.md 里的「判断改多少」。
  默认每条规则只列前 3 处，--all 列出全部。--json 只输出 JSON。
  退出码：0 没有严重问题，1 有严重问题，2 用法错误。

  故意展示的反例可以用注释包起来跳过检查：<!-- no-more-ai-ignore-start --> …… <!-- no-more-ai-ignore-end -->
  （CSS 和 JS 里放在块注释里也行，只认这两个词。）

  规则说明见 references/signs.md 和 references/defaults.md。
*/
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const showAll = args.includes('--all');
const targets = args.filter(a => !a.startsWith('--'));
if (!targets.length) {
  console.error('用法：node lint.mjs <文件或文件夹> [--json] [--all]');
  process.exit(2);
}

const EXT = new Set(['.html', '.htm', '.vue', '.jsx', '.tsx', '.js', '.ts', '.css', '.scss', '.less', '.svelte', '.astro', '.md']);
const SKIP_DIR = new Set(['node_modules', 'dist', 'build', '.git', '.next', '.nuxt', 'out', 'coverage', '.output']);
const files = [];
function walk(p) {
  let st;
  try { st = fs.statSync(p); } catch { console.error('读不到：' + p); process.exit(2); }
  if (st.isDirectory()) {
    for (const n of fs.readdirSync(p)) if (!SKIP_DIR.has(n)) walk(path.join(p, n));
  } else if (EXT.has(path.extname(p).toLowerCase())) files.push(p);
}
targets.forEach(walk);

const CJK = /[一-鿿]/;
const LV = { fail: '严重', warn: '注意', info: '提示' };
const COST = { fail: 8, warn: 3, info: 1 };

// 默认主色：组件库没改主题时最常见的露馅
const LIB_COLORS = {
  '#409eff': 'Element Plus', '#1677ff': 'Ant Design 5', '#1890ff': 'Ant Design 4', '#18a058': 'Naive UI',
  '#165dff': 'Arco Design', '#0052d9': 'TDesign', '#1989fa': 'Vant'
};

function hexHue(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  if (h.length < 6) return null;
  const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (d < 0.15) return null; // 接近灰色，不算色相
  let hue;
  if (mx === r) hue = ((g - b) / d) % 6; else if (mx === g) hue = (b - r) / d + 2; else hue = (r - g) / d + 4;
  return (hue * 60 + 360) % 360;
}

// kind: copy 只查给人看的文字；style 只查样式和类名；any 都查
const RULES = [
  // ---------- 文案 ----------
  { id: '空话词', group: '文案', lv: 'fail', kind: 'copy',
    re: /赋能|助力|加持|一站式|全方位|全链路|闭环|抓手|颠覆|革命性|黑科技|重新定义|极致|无缝|海量|秒级|轻松搞定|不止于此|降本增效|全场景|多维度|深度融合/g,
    fix: '换成产品具体做的事，比如「识别小票上的金额和日期」' },
  { id: '套路句式', group: '文案', lv: 'fail', kind: 'copy',
    re: /开启.{0,10}(新时代|之旅|新篇章|新纪元)|释放.{0,8}潜力|不仅.{1,24}更|无论.{1,20}还是.{1,20}都|让.{1,12}更(简单|轻松|高效|美好)|解锁.{0,6}(全新|新)?体验|赋予.{0,8}能力|打造.{0,8}(极致|全新|一流)/g,
    fix: '一句直说：谁、用它做什么、得到什么' },
  { id: '连用感叹号', group: '文案', lv: 'fail', kind: 'copy', re: /[！!]{2,}/g, fix: '删掉感叹号' },
  { id: '感叹号', group: '文案', lv: 'warn', kind: 'copy', re: /[一-鿿][！!](?![！!=])/g, fix: '界面文字不用感叹号，用句号或不加标点' },
  { id: '问候式标题', group: '文案', lv: 'warn', kind: 'copy',
    re: /(Hi|Hello|嗨|哈喽|Hey)[，,！!\s].{0,8}(欢迎|回来)|早上好|下午好|晚上好|今天也要|元气满满|欢迎回来/g,
    fix: '换成页面名或时间段，比如「12 月概览」' },
  { id: '语气词和波浪号', group: '文案', lv: 'warn', kind: 'copy', re: /[哦啦呢呀哟]\s*[～~]|[～~]\s*$|[～~](?=[<"'])|亲[，,]/g, fix: '平实陈述，去掉「哦～」「亲」' },
  { id: '半角标点', group: '文案', lv: 'warn', kind: 'copy', re: /[一-鿿][,;:?](?![\w/])|[一-鿿]\.{3}|\.{3}[一-鿿]/g, fix: '中文句子里用全角：，；：？……' },
  { id: '无法核实的数字', group: '文案', lv: 'warn', kind: 'copy',
    re: /\d[\d,.]*\s*万?\+\s*(位)?(用户|企业|客户|学员|商家|家|人)|好评率|满意度\s*\d|\d{2,3}(\.\d+)?%\s*(就业率|好评|满意)|行业(第一|领先)|效率提升\s*\d+%|全网(最|第一)/g,
    fix: '先问用户是否属实，属实就写具体、写低调，不属实就删' },
  { id: '变化没写和谁比', group: '文案', lv: 'info', kind: 'copy', re: /(?<!(较|比|同比|环比|相比|上月|上周|去年).{0,6})[+＋]\s?\d+(\.\d+)?%/g, fix: '写成「较上月 +12%」' },
  { id: '四字套话', group: '文案', lv: 'warn', kind: 'copy',
    re: /高效便捷|安全可靠|智能分析|贴心服务|简单易用|稳定可靠|专业可靠|快速高效|省心省力|智能高效|安心无忧/g,
    fix: '写这个产品才有的说法' },
  { id: '假数据', group: '文案', lv: 'warn', kind: 'copy', re: /张三|李四|王五|XXX|xxx公司|示例公司|¥\s?123,456|12345678/g, fix: '换成看起来真实的名字和数字' },
  { id: '冗长占位提示', group: '文案', lv: 'info', kind: 'any', re: /placeholder=["'][^"']*请输入您[^"']{6,}["']/g, fix: '占位提示写短，比如「搜索」' },
  { id: '空泛按钮', group: '文案', lv: 'info', kind: 'copy', re: /了解更多|立即体验|立即开始|马上开始|免费试用/g, fix: '按钮写按下去会发生什么，比如「下载 iOS 版」「看 2 分钟演示」' },

  // ---------- 排版 ----------
  { id: '特粗字重', group: '排版', lv: 'warn', kind: 'style', re: /font-weight\s*:\s*(800|900|bolder)|\bfont-(extrabold|black)\b|fontWeight\s*:\s*['"]?(800|900)/g, fix: '中文标题 500 到 600 就够' },
  { id: '加宽字距', group: '排版', lv: 'warn', kind: 'style', re: /letter-spacing\s*:\s*(0?\.(1|2|3|4|5|6|7|8|9)\d*|[1-9]\d*(\.\d+)?)em|letter-spacing\s*:\s*[2-9]px|\btracking-(wider|widest)\b|tracking-\[0?\.[1-9]/g, fix: '中文字距为 0，层级靠字号和颜色' },
  { id: '行高过紧', group: '排版', lv: 'info', kind: 'style', re: /line-height\s*:\s*(1(\.0\d*|\.1\d*)?|0?\.\d+)\s*[;}"'!]|\bleading-(none|tight)\b/g, fix: '中文标题 1.3 到 1.4，正文 1.6 到 1.8' },
  { id: '劈开英文单词', group: '排版', lv: 'fail', kind: 'style', re: /word-break\s*:\s*break-all|\bbreak-all\b/g, fix: '改成 word-break: normal 加 overflow-wrap: anywhere' },
  { id: '中文斜体', group: '排版', lv: 'info', kind: 'style', re: /font-style\s*:\s*italic|\bitalic\b(?=[^<]*[一-鿿])/g, fix: '中文没有斜体，用字重或颜色' },
  { id: 'Google Fonts 加载中文字体', group: '排版', lv: 'warn', kind: 'any', re: /fonts\.googleapis\.com[^"')\s]*(Noto\+Sans\+(SC|TC|HK)|Noto\+Serif\+(SC|TC)|ZCOOL|Ma\+Shan|LXGW|Zhi\+Mang|Long\+Cang)/g, fix: '国内加载不稳定：系统字体优先，Web 字体自托管并做子集' },

  // ---------- 颜色和质感 ----------
  { id: '渐变字', group: '颜色', lv: 'fail', kind: 'style', re: /background-clip\s*:\s*text|\bbg-clip-text\b/g, fix: '纯色字' },
  { id: '彩色发光', group: '颜色', lv: 'warn', kind: 'style', re: /box-shadow\s*:[^;"]*\b0\s+0\s+\d{2,}px[^;"]*(rgba?\(\s*(?!0\s*,\s*0\s*,\s*0)\d|#(?!000)[0-9a-f]{3,8})|\bshadow-(purple|violet|indigo|fuchsia|pink|blue|cyan)-\d{3}/gi, fix: '删掉，层次靠表面明暗和细边框' },
  { id: '模糊光斑', group: '颜色', lv: 'warn', kind: 'style', re: /filter\s*:\s*blur\(\s*([4-9]\d|\d{3,})px\)|\bblur-3xl\b|blur-\[\d{2,}px\]/g, fix: '删掉背景光斑' },
  { id: '紫蓝粉渐变', group: '颜色', lv: 'warn', kind: 'style', test: (line) => {
      const out = [];
      if (/\bfrom-(purple|violet|indigo|fuchsia)-\d+\b.*\bto-(pink|blue|cyan|fuchsia|purple)-\d+\b/.test(line)) out.push(line.match(/from-\w+-\d+/)[0]);
      for (const m of line.matchAll(/(linear|radial|conic)-gradient\(([^;]*)/g)) {
        const hues = [...m[2].matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map(h => hexHue(h[0])).filter(h => h !== null);
        const cool = hues.filter(h => h >= 190 && h <= 340);
        if (cool.length >= 2 && Math.max(...cool) - Math.min(...cool) >= 25) out.push(m[0].slice(0, 60));
      }
      return out;
    }, fix: '一层中性色背景，强调色只用在关键处' },
  { id: '组件库默认主色', group: '颜色', lv: 'warn', kind: 'any', test: (line) => {
      const out = [];
      for (const m of line.matchAll(/#[0-9a-fA-F]{6}\b/g)) { const lib = LIB_COLORS[m[0].toLowerCase()]; if (lib) out.push(`${m[0]}（${lib}）`); }
      return out;
    }, fix: '组件库保留，用主题变量改主色、圆角和字体，见 references/libraries.md' },

  // ---------- 图标 ----------
  { id: 'emoji 当图标', group: '图标', lv: 'warn', kind: 'copy', re: /(?![©®™])\p{Extended_Pictographic}/gu, fix: '换成同一套线条图标，或者删掉' },
  { id: 'AI 功能配星星', group: '图标', lv: 'warn', kind: 'copy', re: /✨/g, fix: '删掉，或者换成说明用途的普通图标' },

  // ---------- 组件和动效 ----------
  { id: '全新上线徽章', group: '组件', lv: 'warn', kind: 'copy', re: /(全新|震撼|重磅|隆重).{0,8}(上线|发布|来袭|登场)|AI\s?驱动/g, fix: '删掉；真有新版本就写一行安静的文字链接' },
  { id: '表格默认斑马纹', group: '组件', lv: 'info', kind: 'any', re: /<el-table[^>]*\sstripe\b|<n-data-table[^>]*\sstriped\b|<a-table[^>]*\sstripe\b/g, fix: '斑马纹是组件库默认样式，改用细分隔线或悬停底色' },
  { id: 'transition all', group: '组件', lv: 'warn', kind: 'style', re: /transition\s*:\s*all\b|\btransition-all\b/g, fix: '只给颜色、透明度、位移做过渡' },
  { id: '悬停放大', group: '组件', lv: 'warn', kind: 'style', re: /:hover[^{]*\{[^}]*scale\(1\.\d+|\bhover:scale-1\d\d\b/g, fix: '悬停只变颜色或底色' },
  { id: '无限循环动画', group: '组件', lv: 'info', kind: 'style', re: /animation\s*:[^;]*\binfinite\b|\banimate-(pulse|bounce|ping|spin)\b/g, fix: '只有实时状态才动，其余静止' },

  // ---------- 第二代 ----------
  { id: '中点串元信息', group: '第二代', lv: 'info', kind: 'copy', re: /\S\s?·\s?\S[^·<]{0,30}\s?·\s?\S/g, fix: '分行或用空格隔开' },
  { id: '按钮后加箭头', group: '第二代', lv: 'info', kind: 'copy', re: /(了解|查看|看看|开始|立即|进入|探索|阅读)[^<>\n]{0,8}\s?[→›»]/g, fix: '箭头只在真的跳到别处时用' },
  { id: '套话小标签', group: '第二代', lv: 'warn', kind: 'copy', re: />\s*(核心功能|产品亮点|为什么选择我们|我们的优势|功能特色|解决方案|核心优势|产品特色|FEATURES|WHY US)\s*</g, fix: '删掉小标签，让标题自己说清楚' },
  { id: '近黑底色', group: '第二代', lv: 'info', kind: 'style', re: /background(-color)?\s*:\s*#(0a0a0a|0b0b0b|0c0c0c|111|111111|0f0f0f)\b/gi, fix: '深色主题按场景选色，不用默认的近黑' },
  { id: '奶油纸底色', group: '第二代', lv: 'info', kind: 'style', re: /background(-color)?\s*:\s*#(f4f1ea|f5f0e8|faf7f2|f6f3ee|f7f3ec|fbf8f1)\b/gi, fix: '米黄底加衬线是现在最常见的 AI 长相，确认它来自产品场景' },
];

// 文件级规则
function fileRules(text, lines, file) {
  const hits = [];
  const isHtml = /\.html?$/i.test(file);
  const hasCjk = CJK.test(text);
  if (isHtml && hasCjk) {
    const m = text.match(/<html[^>]*>/i);
    const lang = m && m[0].match(/lang\s*=\s*["']?([\w-]+)/i);
    if (!lang) hits.push({ id: '没写 lang', group: '排版', lv: 'fail', where: [{ line: 1, text: m ? m[0] : '（没有 <html> 标签）' }], fix: '<html lang="zh-CN">，繁体写 zh-TW 或 zh-HK' });
    else if (!/^zh/i.test(lang[1])) hits.push({ id: 'lang 写错', group: '排版', lv: 'fail', where: [{ line: lines.findIndex(l => /<html/i.test(l)) + 1, text: m[0] }], fix: '改成 zh-CN、zh-TW 或 zh-HK' });
  }
  const ni = (text.match(/你/g) || []).length, nin = (text.match(/您/g) || []).length;
  if (ni && nin) hits.push({ id: '你和您混用', group: '文案', lv: 'warn', where: [{ line: 0, text: `「你」${ni} 处，「您」${nin} 处` }], fix: '全站统一一种' });
  const stats = text.match(/\d[\d,.]*\s*(万|亿|k|K|M)?\+/g) || [];
  if (stats.length >= 3) hits.push({ id: '数字条', group: '第二代', lv: 'info', where: [{ line: 0, text: stats.slice(0, 4).join('、') }], fix: '数字放回它要证明的那句话里' });
  const nums = text.match(/>\s*0[1-6]\s*</g) || [];
  if (nums.length >= 3) hits.push({ id: '01/02/03 编号', group: '第二代', lv: 'info', where: [{ line: 0, text: `${nums.length} 处` }], fix: '编号只给真有顺序的步骤' });
  const pills = (text.match(/border-radius\s*:\s*(9{3,4}px|50px|100px)|\brounded-full\b/g) || []).length;
  if (pills >= 6) hits.push({ id: '到处是胶囊', group: '组件', lv: 'info', where: [{ line: 0, text: `${pills} 处胶囊圆角` }], fix: '按尺寸给圆角，嵌套圆角算对' });
  return hits;
}

function lintFile(file) {
  const text = fs.readFileSync(file, 'utf8');
  const lines = text.split(/\r?\n/);
  const ext = path.extname(file).toLowerCase();
  const styleOnlyFile = ['.css', '.scss', '.less'].includes(ext);
  const found = new Map();
  let inStyle = false, inScript = false, ignoring = false;
  lines.forEach((raw, i) => {
    // 故意保留的反例：夹在 no-more-ai-ignore-start 和 no-more-ai-ignore-end 之间的行不检查
    if (/no-more-ai-ignore-start/.test(raw)) ignoring = true;
    if (ignoring) { if (/no-more-ai-ignore-end/.test(raw)) ignoring = false; return; }
    if (/<style[\s>]/i.test(raw)) inStyle = true;
    if (/<script[\s>]/i.test(raw) && !/<script[^>]*src=/i.test(raw)) inScript = true;
    const styleCtx = styleOnlyFile || inStyle;
    // 给人看的文字：去掉标签、属性和注释
    const copy = styleCtx ? '' : raw.replace(/<!--.*?-->/g, '').replace(/\/\/.*$/, '').replace(/<[^>]*>/g, ' ');
    const style = raw;
    for (const r of RULES) {
      const src = r.kind === 'copy' ? copy : r.kind === 'style' ? style : raw;
      if (!src) continue;
      if (r.kind === 'copy' && !CJK.test(src) && !['emoji 当图标', 'AI 功能配星星'].includes(r.id)) continue;
      let ms = [];
      if (r.test) ms = r.test(src);
      else { r.re.lastIndex = 0; ms = [...src.matchAll(r.re)].map(m => m[0]); }
      if (!ms.length) continue;
      if (!found.has(r.id)) found.set(r.id, { id: r.id, group: r.group, lv: r.lv, fix: r.fix, where: [] });
      for (const m of ms) found.get(r.id).where.push({ line: i + 1, text: m.trim().slice(0, 40) });
    }
    if (/<\/style>/i.test(raw)) inStyle = false;
    if (/<\/script>/i.test(raw)) inScript = false;
  });
  const hits = [...found.values(), ...fileRules(text, lines, file)];
  const order = { fail: 0, warn: 1, info: 2 };
  hits.sort((a, b) => order[a.lv] - order[b.lv] || b.where.length - a.where.length);
  const score = Math.max(0, 100 - hits.reduce((s, h) => s + COST[h.lv], 0));
  const level = score >= 85 ? '没有' : score >= 60 ? '较轻' : '很重';
  return { file, score, level, hits };
}

const results = files.map(lintFile);
if (asJson) {
  console.log(JSON.stringify({ files: results }, null, 2));
} else {
  if (!results.length) console.log('没有找到可检查的文件。');
  for (const r of results) {
    console.log(`\n${r.file}`);
    console.log(`AI 味分数 ${r.score} / 100，程度：${r.level}`);
    if (!r.hits.length) { console.log('  没查出可数的问题。机器只能数出一部分，版式和整体感觉还要看截图。'); continue; }
    const groups = {};
    for (const h of r.hits) (groups[h.group] ||= []).push(h);
    for (const [g, hs] of Object.entries(groups)) {
      console.log(`\n  ${g}`);
      for (const h of hs) {
        const where = (showAll ? h.where : h.where.slice(0, 3)).map(w => (w.line ? `第 ${w.line} 行 ` : '') + `「${w.text}」`).join('，');
        const more = !showAll && h.where.length > 3 ? ` 等 ${h.where.length} 处` : '';
        console.log(`  [${LV[h.lv]}] ${h.id}：${where}${more}`);
        console.log(`         改法：${h.fix}`);
      }
    }
  }
  const total = results.reduce((s, r) => s + r.hits.length, 0);
  if (results.length > 1) console.log(`\n共 ${results.length} 个文件，${total} 类问题。`);
}
process.exit(results.some(r => r.hits.some(h => h.lv === 'fail')) ? 1 : 0);
