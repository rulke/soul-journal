# 更新日志

## [v3.3.5] - 2026-03-03

### 🐛 终极修复由于高度计算导致原生软键盘重绘失效的焦点 BUG
- **原因追溯**：在微信小程序底层，无论是在 `scroll-view` 内联 `style` 里写变量，还是在它的兄弟同级节点上绑动态高度，都会触发周边 Flex 的重新渲染（Re-render）。只要牵扯到处在这个树结构中的原生 `textarea` 就会发生“销毁再获取焦点”的情况，导致弹出瞬间消失。
- **解决方案**：抛弃了通过外部 `padding / sibling` 控制高度的方式，转为 **`scroll-view` 限定 Flex 1 的 100% 到底部。在内容最下放加入一个毫无任何变量绑定的静态 `<view height: 800rpx>`**。键盘弹起时，DOM 节点无任何几何与属性抖波，只通过 `_trackCaret` 修改自身的 `scrollTop`，使得光标追随键盘且原生输入框永不失焦。

## [v3.3.4] - 2026-03-03
- **顶部固定不移动**：保持原有 `nav-bar` 位置大小不变，通过 `.page` 设置 `flex-direction: column` 及固定 `100vh` 高度实现。
- **内容区自动伸缩**：将原有 `.editor` 容器替换为 `scroll-view`，使其占据 Flex 剩余空间（`flex: 1`），防止被键盘挤压导致页面溢出。
- **光标自动追踪**：当输入文本增加导致光标超出可见区域时，`_trackCaret` 方法自动计算光标的视觉行数，动态增加文本容器的 `ScrollTop` 以保持光标可见。
- 文本框属性保持 `adjust-position="{{false}}"` 防止原生强制推页行为。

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
