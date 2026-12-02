# no-more-ai

给 Claude Code 和 Codex 用的中文界面去 AI 味技能。

主页和在线演示：[l0k1ngg.github.io/no-more-ai](https://l0k1ngg.github.io/no-more-ai/)

![一个 AI 味的记账 App 官网，分五步改成像样的中文界面](assets/ledger.webp)

让 AI 写一个中文页面，十次有八次长这样：紫到粉的渐变背景，900 字重的渐变大标题「AI 赋能，开启 XX 新时代！」，标题上面一个发光胶囊「✨ 全新 2.0 震撼上线 🚀」，下面四个按钮并排，再下面四张一模一样的卡片，每张一个 emoji 加四个字「高效便捷」「安全可靠」。

这个技能把这种页面改成有设计感、看得出是哪家产品的界面。产品的功能、内容和区块顺序都不动，改的是字体、文案、颜色、图标、布局，每一处都要有理由。

## 和英文的去 AI 味有什么不一样

英文界面的 AI 味主要在颜色和组件上。中文界面多了一层排版问题，而且往往是最先暴露的：

- 页面没写 `lang="zh-CN"`，中文落到系统随便挑的字体上，同一行里粗细不一
- 标题用 800、900 的字重，汉字笔画糊成一团
- 中文小标签加了宽字距，在模仿英文的全大写标签
- 中英文粘在一起，或者一半有空格一半没有
- 半角逗号和「...」混在中文句子里
- 依赖 Google Fonts 加载中文字体，在国内打不开

文案也有中文自己的套路：「赋能」「一站式」「全链路」「开启 XX 之旅」「不仅……更……」，问候式标题「Hi，欢迎回来！👋 今天也要加油哦～」，还有「已服务 10000+ 企业」这种没法核实的数字。

组件库也会露馅。Element Plus 默认的 `#409EFF`、Ant Design 默认的 `#1677FF` 原样没动，表格还是默认的斑马纹，一看就知道没人设计过。

no-more-ai 把这些都写成了规则，每条附带改法和具体数值。

## 三个演示

每个演示都是同一个页面分五步改：排版、文案、颜色、图标组件、布局。每一步的改动会用红色标签标出来。

| 演示 | 原版的问题 | 改完 |
| --- | --- | --- |
| [记账 App 官网](demo/ledger.html) | 紫色光斑、渐变字、「开启财富自由新时代！」、四个按钮 | 左文右图，一张真实小票加本月账单，红色「已记」印章 |
| [生鲜店后台](demo/admin.html) | 问候语标题、发光统计卡、彩虹柱状图、内容缩成窄栏 | 铺满内容区，柱子全灰只亮今天，旁边是待备货订单 |
| [编程课程页](demo/course.html) | 「逆袭之旅」、限时 1 折、98% 就业率、emoji 卡片 | 说清学完能做出什么，放一节真实课的代码，荧光笔划重点 |

在线打开：[记账](https://l0k1ngg.github.io/no-more-ai/demo/ledger.html)、[后台](https://l0k1ngg.github.io/no-more-ai/demo/admin.html)、[课程](https://l0k1ngg.github.io/no-more-ai/demo/course.html)。下载后用浏览器打开也能看，可以逐步点，也可以自动播放。地址后面加 `#video` 会隐藏外框，方便录屏。三段录屏的合集在 [demo/all-demos.mp4](demo/all-demos.mp4)。

## 安装

Claude Code 里按插件安装，所有项目都能用：

```bash
claude plugin marketplace add l0K1ngg/no-more-ai
claude plugin install no-more-ai@l0K1ngg
```

只想在一个项目里用，就在项目根目录运行，并在第二条命令后面加 `--scope local`。装好后新开一个会话，或者在已打开的会话里运行 `/reload-plugins`。

Codex 可以直接从仓库安装：

```
$skill-installer install https://github.com/l0K1ngg/no-more-ai/tree/main/skills/no-more-ai
```

也可以手动复制：

```bash
git clone https://github.com/l0K1ngg/no-more-ai
mkdir -p ~/.agents/skills && cp -r no-more-ai/skills/no-more-ai ~/.agents/skills/
```

## 怎么用

在 Claude Code 里输入 `/no-more-ai` 加上你的要求，Codex 里输入 `$no-more-ai`。也可以直接说「把这个页面的 AI 味去掉」，它会自己用上这个技能。

```
/no-more-ai 首页
/no-more-ai 这个后台的仪表盘，用的是 Element Plus
/no-more-ai 照着这张截图改
```

动手之前，它会先列出查到的问题，再给出一个方向，等你确认。如果页面本来就没什么问题，它会直说，最多提两三条小建议。

也可以只做其中一件事：

| 你说 | 它做什么 |
| --- | --- |
| `/no-more-ai 检查首页` | 只出报告和分数，不改文件 |
| `/no-more-ai 改文案` | 只改文字：删空话词和套路句式，标题写清给谁、做什么 |
| `/no-more-ai 改中文排版` | 只改字体、字重、行高、中英混排、标点 |
| `/no-more-ai 后台太 Element 了` | 用主题变量改组件库的默认主色、圆角和表格 |
| `/no-more-ai 给我三个方向` | 做三版放在一个对比页里，三版的版式、字体、配色、主画面最多一项相同 |
| `/no-more-ai 做个对比视频` | 改完生成一段改前改后擦除过渡的 mp4，直接拿去发帖 |

## 不用 AI 也能跑的检测脚本

```bash
node skills/no-more-ai/scripts/lint.mjs src/
```

不装任何包，Node 18 以上就能跑。它会数出中文界面里能被机器数出来的 AI 味，给一个 0 到 100 的分数：

```
examples/slop-ledger.html
AI 味分数 4 / 100，程度：很重

  文案
  [严重] 空话词：第 25 行「赋能」，第 26 行「一站式」，第 26 行「全方位」 等 7 处
         改法：换成产品具体做的事，比如「识别小票上的金额和日期」
  [严重] 套路句式：第 25 行「开启财富自由新时代」，第 26 行「释放您的财富潜力」
  [注意] 半角标点：第 25 行「账,」，第 26 行「台,」 等 8 处
  [注意] 你和您混用：「你」1 处，「您」4 处
  ...
  颜色
  [注意] 组件库默认主色：第 36 行「#409EFF（Element Plus）」
  ...
```

一共 40 多条规则，分六组：

- 文案：空话词、套路句式、感叹号、问候式标题、语气词和波浪号、半角标点、无法核实的数字、四字套话、假数据、「你」「您」混用
- 排版：没写 `lang`、特粗字重、中文加宽字距、行高过紧、`break-all`、用 Google Fonts 加载中文字体
- 颜色：渐变字、彩色发光、模糊光斑、紫蓝粉渐变，以及 Element Plus、Ant Design、Naive UI、Arco、TDesign、Vant 的默认主色
- 图标：emoji 当图标、AI 功能配星星
- 组件：「全新上线」徽章、`transition: all`、悬停放大、无限循环动画、表格默认斑马纹、到处是胶囊
- 第二代：中点串元信息、按钮后加箭头、套话小标签、数字条、假编号、近黑底和奶油纸底

[examples](examples) 里有两个故意做成 AI 味的文件（一个落地页、一个 Element Plus 后台），可以拿来试。改好的落地页 `after-ledger.html` 跑出来是 100 分。分数只管能数的部分，版式好不好看还得看截图，所以技能里检测脚本和截图检查是一起用的。

页面里故意放的反例（比如对比表里的「AI 常写成」一栏），用 `<!-- no-more-ai-ignore-start -->` 和 `<!-- no-more-ai-ignore-end -->` 包起来就不算分。项目主页 `index.html` 就是这么写的，跑出来 100 分。

## 它怎么改

1. **查问题。** 按清单逐条检查排版、文案、颜色、图标、组件、布局、配图、动效，每发现一处记下位置。
2. **定调。** 回答四个问题：给谁用、什么性格、在什么场景里、哪里是重点。性格不许写「简约」「高级」「现代」「大气」，这几个词哪个模板都能用。
3. **按顺序改。** 排版地基、文案、颜色、间距、图标、布局、细节、配图和动效，一共八步。中文排版放在第一步，因为字体和行高定了，后面的尺寸才有依据。
4. **截图检查。** 对照清单再看一遍，最后做一次换名测试：把产品名换成别家的，页面要是还说得通，说明改得还不够具体。

规则都在 [skills/no-more-ai](skills/no-more-ai) 里：

- [SKILL.md](skills/no-more-ai/SKILL.md)：流程和八步
- [typography.md](skills/no-more-ai/references/typography.md)：中文排版，包括字体选择、中英混排、标点、断行、数字格式和繁体
- [signs.md](skills/no-more-ai/references/signs.md)：AI 味清单，每条附改法
- [tokens.md](skills/no-more-ai/references/tokens.md)：间距、中性色、字号、圆角、动效的起步数值
- [defaults.md](skills/no-more-ai/references/defaults.md)：第二代 AI 味，去掉紫色渐变以后最容易落进去的「干净模板」
- [libraries.md](skills/no-more-ai/references/libraries.md)：Element Plus、Ant Design、Naive UI、Arco、TDesign、Vant 改主题的写法
- [scripts/lint.mjs](skills/no-more-ai/scripts/lint.mjs)：检测脚本
- [scripts/compare-video.mjs](skills/no-more-ai/scripts/compare-video.mjs)：前后对比视频

## 和其他设计 skill 有什么不同

英文圈已经有不少好用的设计 skill，no-more-ai 借了它们的一些做法，专心做中文界面这一块：

| | no-more-ai 的做法 |
| --- | --- |
| 中文排版 | 单独一页规则：字体栈、字重、中英混排、全角标点、断行、万和亿的数字格式、繁体 |
| 中文文案 | 中文 AI 腔的清单和检测：「赋能」「开启新时代」「不仅……更……」「哦～」 |
| 国内组件库 | Element Plus、Ant Design 等六个库的默认样式识别和主题改法 |
| 检测脚本 | 中文规则，不需要 AI、不需要 API key |
| 国内网络 | 不依赖 Google Fonts，中文字体自托管 |

## 致谢

no-more-ai 的规则是照着中文界面的问题写的，没有翻译任何一个项目的原文。下面这些项目给了思路：

| 项目 | 借鉴了什么 |
| --- | --- |
| [unslop](https://github.com/heydamir/unslop)（Damir Sokolovsky） | 先查问题、再定调、按顺序改的整体流程，前后对比视频 |
| [frontend-design](https://github.com/anthropics/skills)（Anthropic） | 「干净模板」也是 AI 默认值这个观察 |
| [impeccable](https://github.com/pbakaus/impeccable) | 不靠 AI 的确定性检测，按用途拆成几种用法 |
| [taste-skill](https://github.com/Leonxlnx/taste-skill) | 文案的第二代套路，用脚本数文案问题 |
| [oil-ui](https://github.com/oil-oil/oil-ui) | 多个方向必须真的不一样，以及图标库也会趋同 |

## 许可证

[CC BY 4.0](LICENSE)。可以使用、修改和分享，商用也可以，注明作者 l0K1ngg 并链接回本仓库即可。

`assets/fonts` 里的字体子集来自 Noto Sans SC、Noto Serif SC、站酷快乐体、Inter 和 JetBrains Mono，按 [SIL OFL 1.1](assets/fonts/OFL.txt) 许可分发。
