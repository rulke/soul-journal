/**
 * 心语日记 — 通用工具函数
 */

/**
 * 图片压缩
 * @param {string} src - 原始图片临时路径
 * @param {number} quality - 压缩质量 0-100，默认 60
 * @returns {Promise<string>} 压缩后的临时路径
 */
function compressImage(src, quality = 60) {
    return new Promise((resolve, reject) => {
        wx.compressImage({
            src,
            quality,
            success: (res) => resolve(res.tempFilePath),
            fail: (err) => {
                console.warn('图片压缩失败，使用原图:', err);
                resolve(src); // 压缩失败时降级使用原图
            },
        });
    });
}

/**
 * 将临时图片保存到用户文件目录（持久化）
 * @param {string} tempPath - 临时文件路径
 * @returns {Promise<string>} 持久化文件路径
 */
function saveImageToLocal(tempPath) {
    return new Promise((resolve, reject) => {
        const fs = wx.getFileSystemManager();
        const ext = tempPath.split('.').pop() || 'jpg';
        const fileName = `journal_${Date.now()}.${ext}`;
        const destPath = `${wx.env.USER_DATA_PATH}/${fileName}`;

        fs.copyFile({
            srcPath: tempPath,
            destPath,
            success: () => resolve(destPath),
            fail: (err) => reject(err),
        });
    });
}

/**
 * 删除本地图片文件 (异步)
 * @param {string} filePath - 文件路径
 */
function removeLocalImage(filePath) {
    if (!filePath || !filePath.startsWith(wx.env.USER_DATA_PATH)) return;
    const fs = wx.getFileSystemManager();
    fs.unlink({
        filePath,
        fail: (e) => {
            console.warn('删除图片失败:', e);
        }
    });
}

/**
 * 心情值转 Icon 类名
 */
function moodToIcon(mood) {
    const map = { 1: 'icon-frown', 2: 'icon-annoyed', 3: 'icon-meh', 4: 'icon-smile', 5: 'icon-laugh' };
    return map[mood] || 'icon-meh';
}

/**
 * 心情值转文字描述
 */
function moodToText(mood) {
    const map = { 1: '很差', 2: '不好', 3: '一般', 4: '不错', 5: '很好' };
    return map[mood] || '一般';
}

module.exports = {
    compressImage,
    saveImageToLocal,
    removeLocalImage,
    moodToIcon,
    moodToText,
};
