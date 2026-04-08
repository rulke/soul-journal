/**
 * 心羽日记 — 本地存储服务
 * 升级版：架构重构，支持主副表分离，防止单层破 1MB 限制及全量解析崩溃
 */

const { removeLocalImage } = require('./util');

const INDEX_KEY = 'soul_journal_index';
const CONTENT_KEY_PREFIX = 'soul_journal_content_';
const OLD_ENTRIES_KEY = 'soul_journal_entries';

// 内存缓存层：避免每次 getEntries 都执行全量 JSON.parse
let _entriesCache = null;
let _cacheValid = false;

/**
 * 数据迁移逻辑：如果存在旧格式数据，平滑拆分为索引和内容
 */
function _migrateDataIfNeeded() {
    try {
        const oldDataStr = wx.getStorageSync(OLD_ENTRIES_KEY);
        if (oldDataStr) {
            const oldEntries = JSON.parse(oldDataStr);
            const index = [];
            oldEntries.forEach(entry => {
                const fullContent = entry.content || '';
                wx.setStorageSync(CONTENT_KEY_PREFIX + entry.id, fullContent);
                
                const newEntry = { ...entry };
                if (fullContent.length > 200) {
                    newEntry.content = fullContent.substring(0, 200);
                }
                index.push(newEntry);
            });
            wx.setStorageSync(INDEX_KEY, JSON.stringify(index));
            wx.removeStorageSync(OLD_ENTRIES_KEY);
            console.log('数据架构升级成功，平滑拆分日记：', oldEntries.length);
        }
    } catch (e) {
        console.warn('数据迁移失败:', e);
    }
}

/**
 * 生成唯一 ID
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substring(2, 11);
}

/**
 * 获取全部日记索引列表（按日期倒序）
 */
function getEntries() {
    if (_cacheValid && _entriesCache) {
        return _entriesCache;
    }
    
    // 执行潜在的迁移升级
    _migrateDataIfNeeded();
    
    try {
        const data = wx.getStorageSync(INDEX_KEY);
        const entries = data ? JSON.parse(data) : [];
        _entriesCache = entries.sort((a, b) => {
            const timeA = a.createdAt ? new Date(a.createdAt).getTime() : new Date(a.date).getTime();
            const timeB = b.createdAt ? new Date(b.createdAt).getTime() : new Date(b.date).getTime();
            return timeB - timeA;
        });
        _cacheValid = true;
        return _entriesCache;
    } catch (e) {
        console.error('读取日记失败:', e);
        return [];
    }
}

/**
 * 根据 ID 获取单条日记的完整结构（含全量长文本）
 */
function getEntryById(id) {
    const entries = getEntries();
    const entry = entries.find(e => e.id === id);
    if (!entry) return null;
    
    try {
        const fullContent = wx.getStorageSync(CONTENT_KEY_PREFIX + id);
        return { ...entry, content: fullContent || entry.content };
    } catch (e) {
        return entry;
    }
}

/**
 * 获取指定日期的日记列表
 * @param {string} dateStr - 格式 'YYYY-MM-DD'
 */
function getEntriesByDate(dateStr) {
    const entries = getEntries();
    return entries.filter(entry => entry.date === dateStr);
}

/**
 * 获取指定月份中有日记的日期集合
 * @param {number} year
 * @param {number} month - 1-12
 * @returns {Set<string>} 日期字符串集合
 */
function getEntryDatesInMonth(year, month) {
    const entries = getEntries();
    const prefix = `${year}-${String(month).padStart(2, '0')}`;
    const dates = new Set();
    entries.forEach(entry => {
        if (entry.date.startsWith(prefix)) {
            dates.add(entry.date);
        }
    });
    return dates;
}

/**
 * 新增日记
 * @param {Object} entry - { title, content, mood, imagePath? }
 * @returns {Object} 完整的日记对象
 */
function addEntry(entry) {
    const entries = getEntries();
    const now = new Date();
    const newId = generateId();
    const fullContent = entry.content || '';
    const excerpt = fullContent.length > 200 ? fullContent.substring(0, 200) : fullContent;

    const newEntry = {
        id: newId,
        date: formatDateStr(now),
        time: String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0'),
        weekday: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'][now.getDay()],
        title: entry.title,
        content: excerpt, // 仅在索引保留超短内容
        mood: entry.mood || 3,
        imagePath: entry.imagePath || '',
        fontSize: entry.fontSize || 32,
        fontColor: entry.fontColor || '#333333',
        fontFamily: entry.fontFamily || 'default',
        paper: entry.paper || 'default',
        createdAt: now.toISOString(),
    };
    entries.push(newEntry);
    
    // 独立冷表存储超长内容文本
    try {
        wx.setStorageSync(CONTENT_KEY_PREFIX + newId, fullContent);
    } catch(e) { 
        console.warn('存储完整日记内容抛出异常', e); 
    }
    
    _saveEntries(entries);
    return newEntry;
}

/**
 * 更新日记
 */
function updateEntry(id, data) {
    const entries = getEntries();
    const index = entries.findIndex(entry => entry.id === id);
    if (index === -1) return null;
    
    // 如果修改了长文本内容
    if (data.content !== undefined) {
        const fullContent = data.content;
        try {
            wx.setStorageSync(CONTENT_KEY_PREFIX + id, fullContent);
        } catch(e) {
            console.warn('更新完整日记内容失败', e);
        }
        // 反向截断作为索引摘要
        data.content = fullContent.length > 200 ? fullContent.substring(0, 200) : fullContent;
    }

    entries[index] = { ...entries[index], ...data, updatedAt: new Date().toISOString() };
    _saveEntries(entries);
    return entries[index];
}

/**
 * 放飞（逻辑删除）日记
 */
function flyEntry(id) {
    return updateEntry(id, { isFlown: true });
}

/**
 * 物理删除日记（同步清理本地图片和冗余内容键）
 */
function deleteEntry(id) {
    const entries = getEntries();
    const target = entries.find(entry => entry.id === id);
    if (!target) return false;

    // 清理关联的本地图片文件
    if (target.imagePath) {
        removeLocalImage(target.imagePath);
    }
    
    // 清理独立全文键
    try {
        wx.removeStorageSync(CONTENT_KEY_PREFIX + id);
    } catch(e) {}

    const filtered = entries.filter(entry => entry.id !== id);
    _saveEntries(filtered);
    return true;
}

/**
 * 获取统计数据
 */
function getStats() {
    const entries = getEntries();

    // 总日记数
    const totalEntries = entries.length;

    // 连续天数
    const streak = _calculateStreak(entries);

    // 最常使用的词
    const mostUsedWord = _findMostUsedWord(entries);

    // 最近 7 天心情数据
    const moodData = _getRecentMoodData(entries, 7);

    return { totalEntries, streak, mostUsedWord, moodData };
}

/**
 * 计算连续打卡天数
 */
function _calculateStreak(entries) {
    if (entries.length === 0) return 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 收集所有不重复日期
    const dateSet = new Set(entries.map(e => e.date));
    const sortedDates = Array.from(dateSet).sort().reverse();

    // 从今天或最近的日期开始计算
    const todayStr = formatDateStr(today);
    let streak = 0;
    let checkDate = new Date(today);

    // 如果今天没有日记，检查昨天
    if (!dateSet.has(todayStr)) {
        checkDate.setDate(checkDate.getDate() - 1);
        if (!dateSet.has(formatDateStr(checkDate))) {
            return 0;
        }
    }

    while (dateSet.has(formatDateStr(checkDate))) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
    }

    return streak;
}

/**
 * 统计最常使用的词（工业级无损本地实现：标点截断算法 + 词频极速收敛 + 强拦截停用词典）
 */
function _findMostUsedWord(entries) {
    if (entries.length === 0) return '—';

    // 保护机制：最多只抓取最新 30 侧的摘要用于分析
    const recentEntries = entries.slice(0, 30);

    // 扩充的专业生活类与助词停用词白名单，严防高频“胶水废话”霸榜
    const stopWords = new Set([
        '的', '了', '是', '在', '我', '有', '和', '就', '不', '人', '都', '一', '一个', '上', '也', '很', '到', '说', '要', '去', '你', '会', '着', '没有', '看', '好', '自己', '这', '他', '她', '它', '们', '那', '把', '被', '从', '什么', '没', '这个', '那个', '还', '能', '但是', '因为', '所以', '如果', '可以', '已经', '而且', '或者', '今天', '明天', '昨天', '时候', '知道', '觉得', '然后', '虽然', '可是', '其实', '特别', '还是', '怎么', '这么', '那么', '此时', '此刻', '正在', '发现', '一样', '有些', '开始', '现在', '真的', '感觉', '一直', '只是', '就是', '一下', '一点', '起来', '为了', '不用', '那些', '这些', '一些', '一次', '一起', '出来', '进去', '过去', '过来', '不仅', '只有', '只要'
    ]);

    // 步骤一：标点截断清洗。将文本按所有【非汉字字符】直接劈开成纯净短句碎片
    const chunks = [];
    recentEntries.forEach(e => {
        const text = e.content || '';
        // 正则劈开：有效杜绝逗号、换行和跨日记拼接引发的【缝合怪伪词】
        const parts = text.split(/[^\u4e00-\u9fa5]+/);
        parts.forEach(p => {
            if (p.length >= 2) chunks.push(p);
        });
    });

    const words = {};
    // 步骤二：微短句内高速 N-Gram（仅切分常用的 2-3 字）
    chunks.forEach(chunk => {
        const lenLimit = Math.min(3, chunk.length);
        for (let len = 2; len <= lenLimit; len++) {
            for (let i = 0; i <= chunk.length - len; i++) {
                const word = chunk.substr(i, len);
                if (!stopWords.has(word)) {
                    words[word] = (words[word] || 0) + 1;
                }
            }
        }
    });

    // 步骤三：精准三元子词抑制（无需多层耗时嵌套）
    Object.keys(words).forEach(w => {
        if (w.length === 3) {
            // 三字词词频合法后，直接削减体内包含的双字组合，防止寄生词霸榜
            // 例："不开心(5次)" -> "不开(-5)"、"开心(-5)"
            const sub1 = w.substr(0, 2);
            const sub2 = w.substr(1, 2);
            if (words[sub1]) words[sub1] = Math.max(0, words[sub1] - words[w]);
            if (words[sub2]) words[sub2] = Math.max(0, words[sub2] - words[w]);
        }
    });

    // 步骤四：高优选拔
    let maxWord = '—';
    let maxCount = 2; // 起步阈值：某特殊特征组合至少出现 3 次才可当选
    Object.keys(words).forEach(word => {
        if (words[word] > maxCount) {
            maxCount = words[word];
            maxWord = word;
        }
    });
    
    return maxWord;
}

/**
 * 获取最近 N 天的心情数据
 */
function _getRecentMoodData(entries, days) {
    const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
    const result = [];
    const today = new Date();

    for (let i = days - 1; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        const dateStr = formatDateStr(d);
        const dayEntries = entries.filter(e => e.date === dateStr);
        const avgMood = dayEntries.length > 0
            ? dayEntries.reduce((sum, e) => sum + e.mood, 0) / dayEntries.length
            : 0;
        result.push({
            day: weekdays[d.getDay()],
            date: dateStr,
            value: Math.round(avgMood * 10) / 10,
        });
    }

    return result;
}

/**
 * 格式化日期为 'YYYY-MM-DD' 字符串
 */
function formatDateStr(date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

/**
 * 内部方法：保存日记列表
 */
function _saveEntries(entries) {
    try {
        wx.setStorageSync(INDEX_KEY, JSON.stringify(entries));
        // 写操作后使缓存失效
        _cacheValid = false;
        _entriesCache = null;
    } catch (e) {
        console.error('保存日记索引失败:', e);
        wx.showToast({ title: '保存失败', icon: 'error' });
    }
}

module.exports = {
    getEntries,
    getEntryById,
    getEntriesByDate,
    getEntryDatesInMonth,
    addEntry,
    updateEntry,
    flyEntry,
    deleteEntry,
    getStats,
    formatDateStr,
};
