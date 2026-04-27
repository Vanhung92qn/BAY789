(function () {
    cc.X2ThongBao = cc.Class({
        "extends": cc.Component,
        properties: {
            // Nếu bạn muốn, có thể khai báo các thuộc tính ở đây
        },

        onLoad: function () {
            this.node.zIndex =  cc.NoteDepth.POPUP_PORTAL;
            this.animation = this.node.getComponent(cc.Animation);
        },

        onEnable: function () {
            this.animation.play('openPopup');
        },

        // Hàm để mở Telegram
        TelegramCSKH: function () {
            window.open("https://t.me/S86CLUB", "_blank");
        },

        // Hàm đóng Popup
        closePopup: function () {
            // Chạy animation đóng popup
            this.animation.play('closePopup');

            // Lập lịch hủy node sau khi animation kết thúc (để không bị nhìn thấy)
            var self = this;
            var delay = 0.12; // Độ trễ của animation đóng
            cc.director.getScheduler().schedule(function () {
                self.node.destroy();  // Hủy hoặc ẩn node của popup
            }, this, 1, 0, delay, false); // Chạy sau delay (0.12 giây)
        },
    });
}).call(this);
