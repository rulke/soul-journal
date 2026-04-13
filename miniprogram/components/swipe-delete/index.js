/**
 * 心羽日记 — 左滑删除通用组件
 * 封装滑动手势与删除按钮，通过 slot 接收内容，事件通知父组件执行删除
 */

Component({
    options: {
        addGlobalClass: true,
        multipleSlots: false
    },

    properties: {
        /** 关联的数据项 ID，删除事件中会携带此值 */
        itemId: {
            type: String,
            value: ''
        },
        /** 外层容器圆角（rpx），默认 32 */
        radius: {
            type: Number,
            value: 32
        }
    },

    data: {
        swipeX: 0
    },

    methods: {
        onSwipeStart(e) {
            this._touchStartX = e.changedTouches[0].clientX;
            this._touchStartY = e.changedTouches[0].clientY;
        },

        onSwipeMove(e) {
            const dx = e.changedTouches[0].clientX - this._touchStartX;
            const dy = e.changedTouches[0].clientY - this._touchStartY;
            // 只在水平滑动距离大于垂直时才触发
            if (Math.abs(dx) < Math.abs(dy)) return;
            const swipeX = Math.max(Math.min(dx, 0), -80);
            this.setData({ swipeX });
        },

        onSwipeEnd(e) {
            const dx = e.changedTouches[0].clientX - this._touchStartX;
            // 滑动超过 40px 则卡在删除位置，否则弹回
            this.setData({ swipeX: dx < -40 ? -80 : 0 });
        },

        onDelete() {
            this.triggerEvent('delete', { id: this.properties.itemId });
        },

        /** 供外部调用：重置滑动状态 */
        resetSwipe() {
            this.setData({ swipeX: 0 });
        }
    }
});
