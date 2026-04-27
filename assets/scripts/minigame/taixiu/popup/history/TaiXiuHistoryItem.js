/**
 * Created by Nofear on 3/15/2019.
 */

(function () {
    cc.TaiXiuHistoryItem = cc.Class({
        "extends": cc.Component,
        properties: {
            // nodeBG: cc.Node,
            lbSession: cc.Label,
            lbTime: cc.Label,
            lbSide: cc.Label,
            lbResult: cc.Label,
            lbBet: cc.Label,
            lbRefund: cc.Label,
            lbWin: cc.Label,
            lbchitiet: cc.Label,
        },

        updateItem: function(item, itemID) {
            // LOG START: Kiểm tra dữ liệu đầu vào
            cc.log("-----------------------------------------");
            cc.log("TaiXiuHistoryItem - ItemID: " + itemID);
            cc.log("Data Item:", item);

            // this.nodeBG.active = itemID % 2 !== 0;
            if(!item){
                cc.log("Error: Item data is null or undefined");
                return;
            }

            this.lbSession.string = item.SessionID;
            this.lbTime.string = cc.Tool.getInstance().convertUTCTime(item.CreateTime);
            this.lbSide.string = item.BetSide === cc.TaiXiuBetSide.TAI ? 'Tài' : 'Xỉu';
            this.lbBet.string = cc.Tool.getInstance().formatNumber(item.Bet);
            
            // this.lbResult.string = item.Result;
            this.lbRefund.string = cc.Tool.getInstance().formatNumber(item.Refund);
            var tiennhancuoc = (item.Bet-item.Refund);
            
            // Khai báo biến tongtiennhan ở ngoài để log cho dễ
            var tongtiennhan = 0; 

            // LOG LOGIC: Kiểm tra lọt vào case nào
            if (item.Award > 0){
                // TRƯỜNG HỢP THẮNG
                cc.log("-> Logic: WIN (Award > 0)");
                this.lbWin.node.color = cc.color(0, 255, 0, 255);
                tongtiennhan = cc.Tool.getInstance().formatNumber(item.Award + item.Refund);
                this.lbWin.string = '+' + cc.Tool.getInstance().formatNumber(item.Award);
                this.lbResult.string = item.Result;

            } else if (item.Bet === item.Refund){
                // TRƯỜNG HỢP HÒA / HOÀN TIỀN 100%
                cc.log("-> Logic: DRAW/REFUND (Bet == Refund)");
                this.lbWin.string = 'HÒA';
                tongtiennhan = cc.Tool.getInstance().formatNumber(0 + item.Refund);
                this.lbWin.node.color = cc.color(255, 255, 255, 255);
                this.lbResult.string = item.Result;

            } else if (item.Result === ''){
                // TRƯỜNG HỢP CHƯA CÓ KẾT QUẢ
                cc.log("-> Logic: PENDING (Result is empty)");
                tongtiennhan = '-';
                this.lbWin.string = '-';
                this.lbResult.string = 'chờ kq';

            } else {
                // TRƯỜNG HỢP THUA
                cc.log("-> Logic: LOSE");
                this.lbResult.string = item.Result;
                this.lbWin.string = cc.Tool.getInstance().formatNumber(item.Award - item.Bet + item.Refund);
                tongtiennhan = cc.Tool.getInstance().formatNumber(0 + item.Refund);
                this.lbWin.node.color = cc.color(255, 0, 0, 255);
            }
            
            // Set chuỗi chi tiết
            this.lbchitiet.string = 'Đặt ' + this.lbSide.string + ' Kết quả ' + this.lbResult.string + ', Tổng đặt ' + this.lbBet.string + ' Hoàn trả ' + this.lbRefund.string + ', Nhận ' + tongtiennhan;

            // LOG RESULT: Kiểm tra chuỗi hiển thị cuối cùng
            cc.log("-> Chi tiet String: " + this.lbchitiet.string);

            this.item = item;
            this.itemID = itemID;
        },
    });
}).call(this);