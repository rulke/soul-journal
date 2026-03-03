/**
 * 心语日记 — 信纸背景配置
 * 共享模块，避免 home / detail 重复定义
 */

const PAPER_BG_MAP = {
    default: '',
    warm: 'background: linear-gradient(180deg, #FFF8E7, #FFECB3);',
    mint: 'background: linear-gradient(180deg, #E8F5E9, #C8E6C9);',
    sky: 'background: linear-gradient(180deg, #E3F2FD, #BBDEFB);',
    lavender: 'background: linear-gradient(180deg, #F3E5F5, #E1BEE7);',
    peach: 'background: linear-gradient(180deg, #FCE4EC, #F8BBD0);',
    night: 'background: linear-gradient(180deg, #263238, #37474F);',
};

/**
 * 根据信纸 ID 获取对应的内联样式字符串
 * @param {string} paperId
 * @returns {string}
 */
function getPaperStyle(paperId) {
    return PAPER_BG_MAP[paperId] || '';
}

module.exports = {
    PAPER_BG_MAP,
    getPaperStyle,
};
