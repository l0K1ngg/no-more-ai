# 国内组件库改主题

后台和应用多半用组件库。组件库本身没问题，问题是主色、圆角、字体、表格样式都没动，一看就是「装好就上线」。改法是保留组件，只用组件库自己的主题变量改成定调的样子，不去覆盖一个个组件的内部类名。

先认出用的是哪个库：

| 组件库 | 默认主色 | 常见的默认痕迹 |
| --- | --- | --- |
| Element Plus | #409EFF | 表格 `stripe` 斑马纹，4px 圆角，按钮 `type="primary"` 的亮蓝 |
| Ant Design 5 | #1677FF | 6px 圆角，卡片带灰色标题栏，统计数字 `Statistic` 默认蓝 |
| Ant Design 4 | #1890FF | 同上，2px 圆角 |
| Naive UI | #18A058 | 绿色主按钮，3px 圆角 |
| Arco Design | #165DFF | 蓝色主按钮，2px 圆角 |
| TDesign | #0052D9 | 深蓝主按钮，3px 圆角 |
| Vant | #1989FA | 移动端蓝色按钮，满宽胶囊 |

`scripts/lint.mjs` 会把这些默认主色找出来。

下面的数值是示例：主色换成定调时选的强调色，中性色和圆角按 [tokens.md](tokens.md) 来。改完检查一次主按钮上的文字对比度，至少 4.5:1。

## Element Plus

在全局样式里覆盖 CSS 变量。悬停和按下的浅色、深色要一起给，不然会退回默认蓝：

```css
:root {
  --el-color-primary: #1f6f5c;
  --el-color-primary-light-3: #4f8f7f;
  --el-color-primary-light-5: #7faea2;
  --el-color-primary-light-7: #afcdc5;
  --el-color-primary-light-8: #c7dcd6;
  --el-color-primary-light-9: #e0ece9;
  --el-color-primary-dark-2: #195a4a;
  --el-border-radius-base: 8px;
  --el-border-radius-small: 6px;
  --el-font-family: "Inter", "PingFang SC", "Microsoft YaHei", sans-serif;
  --el-text-color-primary: #18181b;
  --el-text-color-regular: #52525b;
  --el-border-color-lighter: rgba(24, 24, 27, .08);
}
```

浅色梯度可以用 Sass 的 `mix()` 生成，或者在 [Element Plus 主题页](https://element-plus.org/zh-CN/guide/theming.html) 按官方的 SCSS 变量方式改 `$colors`。表格去掉 `stripe`，用细分隔线加悬停底色。

## Ant Design 5

用 `ConfigProvider` 的 `theme.token`，组件级的再放 `components`：

```jsx
<ConfigProvider
  theme={{
    token: {
      colorPrimary: '#1f6f5c',
      borderRadius: 8,
      fontFamily: 'Inter, "PingFang SC", "Microsoft YaHei", sans-serif',
      colorText: '#18181b',
      colorTextSecondary: '#52525b',
      colorBorderSecondary: 'rgba(24,24,27,.08)',
    },
    components: {
      Card: { headerBg: 'transparent' },
      Table: { headerBg: '#f7f7f8' },
    },
  }}
>
  <App />
</ConfigProvider>
```

Ant Design 4 用的是 Less 变量 `@primary-color` 和 `@border-radius-base`。

## Naive UI

```js
const themeOverrides = {
  common: {
    primaryColor: '#1f6f5c',
    primaryColorHover: '#2a8570',
    primaryColorPressed: '#195a4a',
    borderRadius: '8px',
    fontFamily: 'Inter, "PingFang SC", "Microsoft YaHei", sans-serif',
  },
}
// <n-config-provider :theme-overrides="themeOverrides">
```

## Arco Design

Arco 的颜色变量是 RGB 三元组，不带 `#`：

```css
body {
  --primary-6: 31, 111, 92;
  --primary-5: 42, 133, 112;
  --primary-7: 25, 90, 74;
  --border-radius-medium: 8px;
}
```

也可以在 Arco 的风格配置平台导出整套主题包。

## TDesign

```css
:root {
  --td-brand-color: #1f6f5c;
  --td-brand-color-hover: #2a8570;
  --td-brand-color-active: #195a4a;
  --td-brand-color-light: #e0ece9;
  --td-radius-default: 8px;
}
```

## Vant

```css
:root {
  --van-primary-color: #1f6f5c;
  --van-button-radius: 8px;
  --van-button-round-radius: 8px;
}
```

或者用 `<van-config-provider :theme-vars="{ primaryColor: '#1f6f5c' }">`。移动端满宽胶囊按钮改成 8 到 12px 圆角。

## 改完对照

- [ ] 页面上没有组件库默认主色（跑一遍 `scripts/lint.mjs`）
- [ ] 悬停、按下、聚焦、禁用状态都跟着新主色走，没有残留的默认蓝
- [ ] 圆角按尺寸分级，表格、卡片、弹窗不是一个圆角
- [ ] 表格去掉斑马纹或者改得很淡，数字列右对齐、等宽数字
- [ ] 字体栈和页面其他部分一致

---

本页属于 no-more-ai，作者 l0K1ngg。
