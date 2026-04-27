/**
 * BankingView - Nạp tiền Bank Tay (Manual Bank)
 * CHỈ dùng cho Bank Tay - KHÔNG phải Bank API
 * 
 * FIX: Undefined error trong onNaptienbankingResponse
 */

var helper = require('Helper');
(function () {
    cc.BankingView = cc.Class({
        "extends": cc.Component,
        properties: {
            nodeStep1: cc.Node,

            //step1
            toggleChooseValue: cc.ToggleChooseValue,
            lbSelectedBank: cc.Label,
            animationMenuBank: cc.Animation,
            editBoxValue: cc.EditBox,
            editBoxtentk: cc.EditBox,
            editBoxnoidung: cc.EditBox,
            lbMoney: cc.Label,
            btnConfirm: cc.Button,

            //step2
            lbInfoBankAccountNumber: cc.Label,
            lbInfoBankAccountName: cc.Label,
            lbInfoBankDesc: cc.Label,
            lbInfoBankBranch: cc.Label,

            audioClick: cc.AudioSource,
            audioClickNap: cc.AudioSource,
            audioErorr: cc.AudioSource,
            abcdSprite: cc.Sprite,
            QRCODE: cc.Sprite
        },

        onLoad: function () {
            this.animOpenName = 'showDropdownMenu';
            this.animCloseName = 'hideDropdownMenu';
            this.contentChuyen = "dantri " + cc.LoginController.getInstance().getLoginResponse().AccountName;

            cc.PopupController.getInstance().showBusy();
            this.getListTopupBank();

            this.abcdSprite.node.active = false;
        },

        onEnable: function () {
            this.animationMenuBank.node.scaleY = 0;
            this.resetInput();

            //3s click confirm 1 lan
            this.isTimerConfirm = false;
            this.timerConfirm = 0;
            this.timePerConfirm = 3;
            this.processTimeConfirm();

            this.nodeStep1.active = true;
        },

        update: function (dt) {
            if (this.isTimerConfirm) {
                this.timerConfirm -= dt;
                this.processTimeConfirm();
            }
        },

        getListTopupBank: function () {
            var getListTopupBankCommand = new cc.GetListTopupBankCommand;
            getListTopupBankCommand.execute(this);
        },

        onGetListTopupBankResponse: function (response) {
            cc.BankController.getInstance().setResponseTopupBanks(response);
            this.min = response.Min;

            if (response.Type) {
                this.type = response.Type;
            }

            var list = response.Banks;

            this.toggleChooseValue.resetListChooseValue();

            var self = this;
            var posY = -35;
            list.forEach(function (bank) {
                self.toggleChooseValue.initializeToggleChooseValue(
                    self,
                    "BankingView",
                    "selectBankEvent",
                    bank,
                    bank.OperatorName,
                    posY
                );
                posY -= 50;
            });
            
            cc.PopupController.getInstance().hideBusy();
        },

        activeTimeConfirm: function () {
            this.isTimerConfirm = true;
            this.timerConfirm = this.timePerConfirm;
        },

        processTimeConfirm: function () {
            if (this.timerConfirm <= 0) {
                this.isTimerConfirm = false;
                this.btnConfirm.interactable = true;
            } else {
                this.isTimerConfirm = true;
                this.btnConfirm.interactable = false;
            }
        },

        resetInput: function () {
            if (this.editBoxValue) {
                this.editBoxValue.string = '';
                this.lbMoney.string = 'Số tiền nhận được: ' + '0';
            }
        },

        randomCharacter(num_character) {
            let characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
            let randomString = 'S86';
            for (let i = 0; i < num_character; i++) {
                randomString += characters.charAt(Math.floor(Math.random() * characters.length));
            }
            return randomString;
        },

        getRandomContent: function () {
            let contents = [
                "Tien nha-",
                "Tien dien-",
                "Tien nuoc-",
                "Tien tro-",
                "Di cho-",
                "Mua thit-",
                "Mua ca-",
                "Sua xe-",
                "Tra no-",
                "Cho muon-",
                "Mua thuoc-",
                "Dau tu-"
            ];
            let randomIndex = Math.floor(Math.random() * contents.length);
            return contents[randomIndex];
        },

        CheckBanker(codebank) {
            let Banker = 'BIDV';
            if (codebank === 'Techcombank') {
                Banker = 'TCB'
            } else if (codebank === 'MSB') {
                Banker = 'MSB'
            } else if (codebank === 'MB BANK') {
                Banker = 'MB'
            } else if (codebank === 'MB BANK (1)') {
                Banker = 'MB'
            } else if (codebank === 'SHB SAHA') {
                Banker = 'SHB'
            } else if (codebank === 'VIETCOMBANK') {
                Banker = 'VCB'
            } else if (codebank === 'Vietcombank') {
                Banker = 'VCB'
            } else if (codebank === 'Agribank') {
                Banker = 'VBA'
            } else if (codebank === 'ACB Á Châu') {
                Banker = 'ACB'
            } else if (codebank === 'VP BANK Việt Nam Thịnh Vượng') {
                Banker = 'VPB'
            } else if (codebank === 'TP BANK') {
                Banker = 'TPB'
            } else if (codebank === 'OCB Phương Đông') {
                Banker = 'OCB'
            } else if (codebank === 'HDBANK') {
                Banker = 'HDB'
            } else if (codebank === 'Sacombank') {
                Banker = 'STB'
            } else if (codebank === 'Đông Á Bank') {
                Banker = 'DOB'
            } else if (codebank === 'CB BANK') {
                Banker = 'CBB'
            } else if (codebank === 'AB BANK') {
                Banker = 'ABB'
            } else if (codebank === 'VIỆT Á BANK') {
                Banker = 'VAB'
            } else if (codebank === 'Nam Á Bank') {
                Banker = 'NAB'
            } else if (codebank === 'VIB BANK Quốc Tế') {
                Banker = 'VIB'
            }

            return Banker
        },

        setLBSelectedBank: function (bank) {
            this.lbSelectedBank.string = bank.OperatorName;
            var banks = bank.BankItems;
            if (banks !== null && banks !== undefined) {
                this.lbInfoBankAccountNumber.string = banks[0].BankNumber;
                this.lbInfoBankAccountName.string = banks[0].BankName;
                if (this.lbInfoBankBranch) {
                    this.lbInfoBankBranch.string = 'Hồ Chí Minh';
                }
            } else {
                this.lbInfoBankAccountNumber.string = "Vui lòng chọn ngân hàng!";
                this.lbInfoBankAccountName.string = "Vui lòng chọn ngân hàng!";
                if (this.lbInfoBankBranch) {
                    this.lbInfoBankBranch.string = '';
                }
            }
            
            this.bankCode = bank.OperatorName;
            this.BankNumber = banks[0].BankNumber;
            this.BankAccName = banks[0].BankName;
            this.lbInfoBankDesc.string = this.getRandomContent() + this.randomCharacter(6);
            
            this.Bankers = this.CheckBanker(this.bankCode);
        },

        onEditingValueChanged: function () {
            var val = cc.Tool.getInstance().removeDot(this.editBoxValue.string);
            this.editBoxValue.string = cc.Tool.getInstance().formatNumberkvn1102(val);
            var receive = Math.round(val * (this.rate || 1));

            this.lbMoney.string = 'Số ' + cc.Config.getInstance().currency() + ' nhận được: ' + cc.Tool.getInstance().formatNumber(receive);
        },

        onEditingValueDidEnd: function () {
            var val = cc.Tool.getInstance().removeDot(this.editBoxValue.string);
            this.editBoxValue.string = cc.Tool.getInstance().formatNumberkvn1102(val);
            var receive = Math.round(val * (this.rate || 1));

            this.lbMoney.string = 'Số ' + cc.Config.getInstance().currency() + ' nhận được: ' + cc.Tool.getInstance().formatNumber(receive);
        },

        openMenuBankClicked: function () {
            this.animationMenuBank.play(this.animOpenName);
            this.audioClick.loop = false;
            this.audioClick.play();
        },

        hideMenuBankClicked: function () {
            this.animationMenuBank.play(this.animCloseName);
        },

        selectBankEvent: function (event, data) {
            this.bankCode = data.bankCode;
            this.selectBank(data.BankName);
            this.setLBSelectedBank(data);
            this.animationMenuBank.play(this.animCloseName);
            this.audioClick.loop = false;
            this.audioClick.play();
        },

        selectBank: function (value) {
            this.bankType = value;
        },

        historyClicked: function () {
            cc.LobbyController.getInstance().createHistoryView(cc.HistoryTab.BANK);
        },

        topupClicked: function () {
            this.VarAmount = helper.getOnlyNumberInString(this.editBoxValue.string);
            this.amount = cc.Tool.getInstance().removeDot(this.editBoxValue.string);
            
            if (this.lbSelectedBank.string === 'CHỌN NGÂN HÀNG') {
                cc.PopupController.getInstance().showMessage('Vui lòng chọn ngân hàng.');
                this.audioErorr.loop = false;
                this.audioErorr.play();
                return;
            }
            
            if (this.editBoxValue.string === '') {
                cc.PopupController.getInstance().showMessage('Vui lòng nhập số tiền muốn nạp.');
                this.audioErorr.loop = false;
                this.audioErorr.play();
                return;
            }

            if (!this.editBoxtentk || this.editBoxtentk.string === '') {
                cc.PopupController.getInstance().showMessage('Vui lòng nhập tên người gửi.');
                this.audioErorr.loop = false;
                this.audioErorr.play();
                return;
            }
            
            if (!this.editBoxnoidung || this.editBoxnoidung.string === '') {
                cc.PopupController.getInstance().showMessage('Vui lòng nhập nội dung chuyển tiền.');
                this.audioErorr.loop = false;
                this.audioErorr.play();
                return;
            }

            if (this.amount > 300000000) {
                cc.PopupController.getInstance().showMessage('Số tiền nạp tối đa là 300.000.000 đ');
                this.audioErorr.loop = false;
                this.audioErorr.play();
                return;
            }

            if (this.amount < this.min) {
                cc.PopupController.getInstance().showMessage('Số tiền nạp tối thiểu là ' + cc.Tool.getInstance().formatNumber(this.min) + ' đ');
                this.audioErorr.loop = false;
                this.audioErorr.play();
                return;
            }
            
            if (this.amount < 200000) {
                cc.PopupController.getInstance().showMessage('Số tiền nạp tối thiểu là 200.000 đ');
                this.audioErorr.loop = false;
                this.audioErorr.play();
                return;
            }

            // Load QR Code
            const self = this;
            var codeValue = this.editBoxnoidung.string;
            var urlPay = `https://img.vietqr.io/image/${this.Bankers}-${this.BankNumber}-qr_only.jpg?amount=${this.VarAmount}&addInfo=${encodeURIComponent(codeValue)}`;

            cc.loader.load({ url: urlPay, type: 'jpg' }, function (err, tex) {
                if (err) {
                    cc.error('[BankTay] Failed to load QR:', err);
                    return;
                }

                var qrSpriteNode = new cc.Node('QRSprite');
                var qrSprite = qrSpriteNode.addComponent(cc.Sprite);
                qrSprite.spriteFrame = new cc.SpriteFrame(tex);
                
                var targetSize = 200;
                var originalSize = qrSprite.spriteFrame.getOriginalSize();
                var scale = targetSize / Math.max(originalSize.width, originalSize.height);
                qrSpriteNode.setScale(scale);
                qrSpriteNode.setPosition(0, 0);

                self.QRCODE.node.addChild(qrSpriteNode);
                qrSpriteNode.zIndex = 0;

                var abcdSpriteNode = new cc.Node('ABCD');
                var abcdSprite = abcdSpriteNode.addComponent(cc.Sprite);
                abcdSpriteNode.setPosition(0, 0);
                abcdSpriteNode.setScale(scale);
                self.QRCODE.node.addChild(abcdSpriteNode);
                abcdSpriteNode.zIndex = 1;

                self.abcdSprite.node.active = true;
                self.QRCODE.node.active = true;
            });

            // Prepare data cho API
            this.VarNganHang = this.lbSelectedBank.string;
            this.VarSoTk = this.lbInfoBankAccountNumber.string;
            this.VarNameTk = this.lbInfoBankAccountName.string;
            this.VarNguoigui = this.editBoxtentk.string;
            this.VarAmount = helper.getOnlyNumberInString(this.editBoxValue.string);
            this.VarCodeValue = this.editBoxnoidung.string;
            this.VarBankName = this.lbSelectedBank.string;
            
            // Set BankType = 1 (Bank Tay)
            this.VarBankType = 1;

            // Gọi API
            var Naptienbanking = new cc.Naptienbanking;
            Naptienbanking.execute(this);
            this.activeTimeConfirm();
            this.audioClickNap.loop = false;
            this.audioClickNap.play();
        },

        /**
         * FIX: Response handler cho format mới
         * 
         * Response format MỚI:
         * {
         *   ResponseCode: 1,
         *   BankType: 1,
         *   Orders: {
         *     Amount: 100000,
         *     AmountReceived: 100000,
         *     Content: "username_100000_abc12",
         *     Banks: {
         *       BankName: "Vietcombank",
         *       MasterBankAccount: "1234567890",
         *       MasterBankName: "NGUYEN VAN A"
         *     }
         *   },
         *   Message: "Success"
         * }
         */
        onNaptienbankingResponse: function (data) {
            cc.log('[BankTay] Response:', JSON.stringify(data));
            
            // Check ResponseCode
            if (!data || data.ResponseCode !== 1) {
                var errorMsg = data && data.Message ? data.Message : 'Đã có lỗi xảy ra';
                cc.PopupController.getInstance().showMessageError(errorMsg);
                return;
            }

            // Check Orders
            if (!data.Orders) {
                cc.PopupController.getInstance().showMessageError('Không nhận được thông tin giao dịch');
                return;
            }

            var orders = data.Orders;

            // Format mới: Orders.Banks
            if (orders.Banks) {
                cc.log('[BankTay] Using new format (Orders.Banks)');
                // Do BankingView đã load thông tin bank từ setLBSelectedBank,
                // nên không cần update lại
                // Nhưng vẫn log để confirm
                cc.log('[BankTay] Bank Account:', orders.Banks.MasterBankAccount);
                cc.log('[BankTay] Bank Name:', orders.Banks.MasterBankName);
                cc.log('[BankTay] Content:', orders.Content);
            } else if (orders.List) {
                // Format cũ (fallback)
                cc.log('[BankTay] Using old format (Orders.List)');
                this.lbInfoBankAccountNumber.string = orders.List.BankNumber;
                this.lbInfoBankAccountName.string = orders.List.BankName;
            }

            // Show success message
            var successMsg = data.Message || 'Tạo yêu cầu nạp tiền thành công!';
            cc.PopupController.getInstance().showMessage(successMsg);
            
            // Reset input
            this.resetInput();
        },

        onNaptienbankingResponseError: function (data) {
            cc.log('[BankTay] Error:', JSON.stringify(data));
            var errorMsg = data && data.Message ? data.Message : 'Đã có lỗi xảy ra';
            cc.PopupController.getInstance().showMessageError(errorMsg);
        },
    });
}).call(this);

