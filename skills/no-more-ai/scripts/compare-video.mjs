#!/usr/bin/env node
/*
  no-more-ai compare-video.mjs：把改前、改后两个页面做成一段前后对比视频，方便发帖。

    node compare-video.mjs <改前.html 或网址> <改后.html 或网址> [输出.mp4]
         [--size 1280x720] [--hold 2] [--wipe 1.2] [--labels]

  默认 1280x720，横版。发小红书用 --size 1080x1440，发 B 站竖屏用 --size 1080x1920。
  --hold 是改前、改后各停几秒，--wipe 是擦除过渡的秒数。--labels 在左上角标「改前」「改后」。

  需要：playwright（npm i -D playwright，然后 npx playwright install chromium）和 PATH 里的 ffmpeg。
*/
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : dflt; };
const flags = new Set(args.filter(a => a.startsWith('--')));
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && ['--size', '--hold', '--wipe'].includes(args[i - 1])));
if (pos.length < 2) {
  console.error('用法：node compare-video.mjs <改前> <改后> [输出.mp4] [--size 1280x720] [--hold 2] [--wipe 1.2] [--labels]');
  process.exit(2);
}
const [before, after, out = 'compare.mp4'] = pos;
const [W, H] = opt('size', '1280x720').split('x').map(Number);
const hold = Number(opt('hold', 2));
const wipe = Number(opt('wipe', 1.2));
const toUrl = (p) => /^https?:\/\//.test(p) ? p : pathToFileURL(path.resolve(p)).href;

// 先按项目目录找 playwright，再找全局安装的
let chromium;
try { ({ chromium } = await import('playwright')); }
catch {
  try { ({ chromium } = createRequire(path.join(process.cwd(), 'x.js'))('playwright')); }
  catch { console.error('缺少 playwright：npm i -D playwright && npx playwright install chromium'); process.exit(2); }
}
try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); }
catch { console.error('缺少 ffmpeg：请先安装，并确认在 PATH 里'); process.exit(2); }

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nma-'));
const shots = [];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
for (const [i, src] of [before, after].entries()) {
  await page.goto(toUrl(src), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts && document.fonts.ready);
  if (flags.has('--labels')) {
    await page.evaluate((t) => {
      const d = document.createElement('div');
      d.textContent = t;
      d.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:2147483647;padding:4px 12px;border-radius:6px;background:#18181b;color:#fff;font:500 16px/1.5 "PingFang SC","Microsoft YaHei",sans-serif';
      document.body.appendChild(d);
    }, i ? '改后' : '改前');
  }
  await page.waitForTimeout(400);
  const f = path.join(tmp, `${i}.png`);
  await page.screenshot({ path: f });
  shots.push(f);
}
await browser.close();

const total = hold * 2 + wipe;
execFileSync('ffmpeg', [
  '-y', '-loglevel', 'error',
  '-loop', '1', '-t', String(hold + wipe), '-i', shots[0],
  '-loop', '1', '-t', String(hold + wipe), '-i', shots[1],
  '-filter_complex', `[0:v][1:v]xfade=transition=wipeleft:duration=${wipe}:offset=${hold},fps=30,format=yuv420p[v]`,
  '-map', '[v]', '-t', String(total), '-c:v', 'libx264', '-crf', '18', '-movflags', '+faststart', out
], { stdio: 'inherit' });
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`已生成 ${out}，${W}x${H}，${total} 秒`);
