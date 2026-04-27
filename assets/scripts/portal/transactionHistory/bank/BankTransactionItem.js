/**
 * Created by Nofear on 3/15/2019.
 */


(function () {
    cc.BankTransactionItem = cc.Class({
        "extends": cc.Component,
        properties: {
            lbTime: cc.Label,
            lbType: cc.Label, //Loai giao dich (NAP, RUT)
            lbRequestID: cc.Label, //Ma giao dich
            lbTranID: cc.Label, //Ma giao dich
            lbValue: cc.Label, //Gia tri
            lbStatus: cc.Label, //Trang thai
			tennganhang: cc.Label,
        },

        onLoad: function () {
            // this.sprite = this.node.getComponent(cc.Sprite);

           // this.lbValue.node.color = cc.Color.YELLOW;
        },

        updateItem: function(item, itemID) {
            // {
            //     "RequestID": 52,
            //     "StatusStr": "Chờ xử lý",
            //     "RequestType": 2,
            //     "Type": "Rút tiền ",
            //     "Code": null,
            //     "RequestDate": "2019-09-06T15:46:30.317",
            //     "AmountGame": 1000000
            // }

            // this.sprite.enabled = itemID % 2 === 0;
            this.lbTime.string = cc.Tool.getInstance().convertUTCTime99(item.RequestDate); //UpdateDate

            // ✅ Phân biệt loại giao dịch: Bank tay, CodePay, Momo
            var bankOperatorSecondaryID = item.BankOperatorSecondaryID || 0;
            var partnerID = item.PartnerID || 0;
            var bankname = (item.Bankname || '').toLowerCase();
            
            if (item.RequestType === 1) {
                // Nạp tiền
                // ✅ Check Momo trước (dựa trên Bankname)
                if (bankname.indexOf('momo') !== -1) {
                    this.lbType.string = 'Ví Điện Tử';
                }
                // ✅ BankOperatorSecondaryID > 0 → Bank tay (Manual)
                else if (bankOperatorSecondaryID > 0) {
                    this.lbType.string = 'Nạp Internet Banking';
                }
                // ✅ BankOperatorSecondaryID = 0 or NULL → Bank API MPAY247 (CodePay)
                else {
                    this.lbType.string = 'CODEPAY';
                }
            }
            else if (item.RequestType === 2) {
                // Rút tiền
                this.lbType.string = 'Rút Internet Banking';
            }
            else if (item.RequestType === 3) {
                // RequestType = 3 (nếu có)
                this.lbType.string = 'CODEPAY';
            }
            else {
                // Default
                this.lbType.string = 'Nạp Internet Banking';
            }

            this.lbRequestID.string = '#' + item.RequestID;
            if (item.Code !== null) {

                switch (item.Code.toLowerCase()) {
                    case 'N/A'.toLowerCase():
                        this.lbTranID.string = cc.LoginController.getInstance().getNickname();
                        break;
                    case 'VIEW INBOX'.toLowerCase():
                        this.lbTranID.string = 'THẤT BẠI liên hệ CSKH để được hỗ trợ\n Xin Cảm Ơn ! ';
                        break;
                    case 'ok'.toLowerCase():
                        this.lbTranID.string = 'Thông qua';
                        break;
                    default:
                        this.lbTranID.string = item.Code;
                        break;
                }
            } else {
                this.lbTranID.string = '';
            }

            // ✅ FIX: AmountGame có thể null, fallback sang Amount, ReceivedMoney, RealReceivedMoney
            var amount = item.AmountGame || item.RealReceivedMoney || item.ReceivedMoney || item.Amount || 0;
            this.lbValue.string = cc.Tool.getInstance().formatNumber(amount);
            this.lbStatus.string = item.StatusStr;
            this.tennganhang.string = item.Bankname;

            // FAILED2: '-2', //Thất bại
            //     FAILED: '-1', //Thất bại
            //     PENDING: '0', //Chờ xử lý
            //     SUCCESS: '1', //Thành công
            //     PENDING_BANK: '3', //Chờ duyệt từ ngân hàng
            //     ADMIN_CANCEL: '4', //Admin huỷ giao dịch
            //     BANK_CANCEL: '5', //Ngân hàng từ chối giao dịch
            //Còn lại là thất bại

            switch (item.Status.toString()) {
                //Thành công
                case cc.BankState.SUCCESS:
				this.lbStatus.string = "Thành công";
                    this.lbStatus.node.color = cc.Color.YELLOW;
                    break;

                //Chờ xử lý
                case cc.BankState.PENDING:
                case cc.BankState.PENDING_BANK:
				this.lbStatus.string = "Đang xử lý";
                    this.lbStatus.node.color = cc.Color.WHITE;
                    break;

                //Thất bại
                case cc.BankState.FAILED:
                case cc.BankState.FAILED2:
                case cc.BankState.ADMIN_CANCEL:
                case cc.BankState.BANK_CANCEL:
				this.lbStatus.string = "Từ chối";
                    this.lbStatus.node.color = cc.Color.RED;
                    break;

                //Thất bại
                default:
                   // this.lbStatus.node.color = cc.Color.RED;
                    break;
            }

            this.item = item;
            this.itemID = itemID;
        },

    });
}).call(this);
