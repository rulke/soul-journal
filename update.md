# 更新日志

## [v3.3.0] - 2026-03-03

### 🔧 代码质量优化
- `PAPER_BG_MAP` 从 `home/index.js` 和 `detail/index.js` 提取到共享模块 `utils/paper.js`，消除重复定义
- `storage.js` 的 `getEntries()` 新增内存缓存层，写操作后自动失效，避免每次全量 JSON.parse

### 🎨 Canvas 心情图表修复
- 数据点描边颜色从硬编码 `#FF8CB3` 改为 `currentTheme.primary`，跟随主题色变化

### 📄 信纸自定义上传持久化
- 上传的自定义信纸图片持久化到 `USER_DATA_PATH`
- 信纸路径列表保存到 `storage`（key: `soul_journal_custom_papers`）
- 页面 `onLoad` 时自动加载已保存的自定义信纸

### ✨ 首页过渡动画
- 空状态和有日记状态添加 `fade-in-up` 入场动画

### 🧠 分词算法改进
- `_findMostUsedWord` 新增 50+ 常见中文停用词过滤
- 长词优先：短词被长词完全包含时扣减频次
- 最低出现 3 次才纳入统计

## [v3.2.0] - 2026-03-02

### 🎨 工具栏图标美化
- 工具栏 emoji（😊📄🖼️📷）替换为统一 SVG 线性图标
- `icons.wxss` 新增 `icon-palette`/`icon-file`/`icon-camera`/`icon-type`

### 🖋 字体颜色面板重构
- 颜色调色板改为柔和自然色系（22色），两行横向滚动
- 选中颜色显示 ✓ 勾选标记（深色底白勾/浅色底深勾）
- 移除字体选择功能

### 📝 样式保存与展示
- `storage.js` 的 `addEntry` 新增 `fontSize`/`fontColor`/`paper` 持久化
- 详情页加载日记时映射字体大小、颜色、信纸背景
- 信纸背景提升至 `.page` 全屏显示（compose + detail）

### 📅 日记列表时间线布局
- 首页日记列表重构为时间线布局：左侧日期 → 竖线圆点 → 右侧内容卡片
- 卡片保持 glass 圆角样式 + 左滑删除
- 日记倒序排列（最新在上），显示全部日记
- 首页卡片文字保持默认大小（24rpx），内容限1行
