/**
 * 心语日记 — 信纸背景配置
 * 共享模块，避免 home / detail 重复定义
 */

// 历史兼容映射：旧版系统信纸仅使用渐变色，已从编辑页移除，保留此处仅为阅读旧日记时正确显示背景
const PAPER_BG_MAP = {
    default: '',
    warm: 'background: linear-gradient(180deg, #FFF8E7, #FFECB3);',
    mint: 'background: linear-gradient(180deg, #E8F5E9, #C8E6C9);',
    sky: 'background: linear-gradient(180deg, #E3F2FD, #BBDEFB);',
    lavender: 'background: linear-gradient(180deg, #F3E5F5, #E1BEE7);',
    peach: 'background: linear-gradient(180deg, #FCE4EC, #F8BBD0);',
    night: 'background: linear-gradient(180deg, #263238, #37474F);',
};

// 当前内置图片信纸的路径映射
const PAPER_IMG_MAP = {
    bear: '/images/papers/bear_grass.png',
    cherry: '/images/papers/cherry_blossom.png',
    dune: '/images/papers/pastel_dunes.png',
    bunny: '/images/papers/peek_bunny.png',
    starry: '/images/papers/starry_night.png',
    rain: '/images/papers/raindrop.png',
    autumn: '/images/papers/autumn_leaves.png',
    snow: '/images/papers/snowman.png'
};

/**
 * 根据信纸 ID 获取对应的内联样式字符串
 * @param {string} paperId
 * @returns {string}
 */
function getPaperStyle(paperId) {
    return PAPER_BG_MAP[paperId] || '';
}

/**
 * 根据信纸 ID 获取内置图片路径
 * @param {string} paperId
 * @returns {string}
 */
function getPaperImage(paperId) {
    return PAPER_IMG_MAP[paperId] || '';
}

module.exports = {
    PAPER_BG_MAP,
    PAPER_IMG_MAP,
    getPaperStyle,
    getPaperImage,
};
