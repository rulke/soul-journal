# 心语日记 更新日志

## v1.1.0 — 代码质量与稳定性修复（2026-03-09）

本次更新修复了 14 个问题，涉及 12 个文件，覆盖数据一致性、资源管理、安全性和代码规范。

### 🔴 严重问题修复

#### 1. 自定义信纸使用唯一 ID 替代数组索引
- **文件**: `compose/index.js`, `compose/index.wxml`, `detail/index.js`
- **问题**: 自定义信纸使用 `custom-{index}` 作为 ID，删除信纸后旧日记展示错乱
- **修复**: 上传信纸时生成唯一 ID（`cp_` 前缀 + 时间戳），存储结构从字符串数组 `[path]` 改为对象数组 `[{id, src}]`，并向后兼容旧格式

#### 2. 日记删除时清理本地图片文件
- **文件**: `utils/storage.js`
- **问题**: `deleteEntry` 未调用 `removeLocalImage` 清理图片，导致孤儿文件堆积
- **修复**: 删除日记前先查找关联图片，调用 `removeLocalImage` 清理本地文件

#### 3. 导出 HTML 转义完善
- **文件**: `pages/stats/index.js`
- **问题**: 仅转义 `<` `>`，缺少 `&` 和引号
- **修复**: 增加 `&` → `&amp;` 和 `"` → `&quot;` 转义

### 🟠 中等问题修复

#### 4. 修复 app.wxss 未定义 CSS 变量
- **文件**: `app.wxss`
- **修复**: `page::after` 的 `--chart-gradient-start` 替换为已定义的 `--primary-light`

#### 5. 修复 home 样式重复定义
- **文件**: `pages/home/index.wxss`
- **修复**: 合并两处 `.entries-state` 定义，保留 flex 布局和 padding 属性

#### 6. 用 CSS flex 替代硬编码 scrollHeight
- **文件**: `pages/home/index.js`, `pages/home/index.wxml`, `pages/home/index.wxss`
- **修复**: 移除魔法数字计算 `scrollHeight`，改用 CSS `flex: 1` 自适应高度

#### 7. 引入本地默认图片替代外部 URL
- **文件**: `pages/calendar/index.wxml`, `images/default_cover.png`（新增）
- **修复**: 将 `picsum.photos` 外部 URL 替换为本地默认封面图片

#### 8. 移除 theme.js 未使用的 storage 依赖
- **文件**: `utils/theme.js`
- **修复**: 删除 `const storage = require('./storage')` 无用引入

#### 9. 修复 compose 键盘/面板冲突
- **文件**: `pages/compose/index.js`
- **问题**: 键盘收起时自动关闭面板，导致切换面板时面板意外消失
- **修复**: 移除 `onKeyboardHeightChange` 中自动关闭面板的逻辑

#### 10. 移除 detail/index.json 冗余配置
- **文件**: `pages/detail/index.json`
- **修复**: 删除与全局配置重复的 `navigationStyle: "custom"`

### 🟡 代码质量优化

#### 11. 统一心情图标映射
- **文件**: `pages/home/index.js`
- **修复**: 删除重复的 `_moodIcon` 方法，统一使用 `util.moodToIcon`

#### 13. 替换废弃 API
- **文件**: `utils/storage.js`
- **修复**: `Math.random().toString(36).substr(2, 9)` → `.substring(2, 11)`

#### 15. 为 home 页面补充 weekday 字段
- **文件**: `pages/home/index.js`
- **修复**: 在 `_refreshData` 中计算并填充 weekday 字段，修复时间线星期显示为空

#### 16. 初始化 stats 页面 currentThemeId
- **文件**: `pages/stats/index.js`
- **修复**: 在 data 初始化时设置 `currentThemeId`，修复首次渲染主题选中状态不显示

### 保持不变

- **#12**: `onContentInput` 直接赋值 `this.data.content`（性能优化，有意为之）
- **#14**: 连续打卡计算包含"已放飞"日记（用户确认保持当前行为）
