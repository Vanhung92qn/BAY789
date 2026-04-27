/**
 * CodePayView - Nạp tiền Bank API (MPAY247)
 * CHỈ dùng cho Bank API - KHÔNG phải Bank Tay
 */

var helper = require('Helper');
(function () {
    cc.CodePayView = cc.Class({
        "extends": cc.Component,
        properties: {
            // ========== UI NODES ==========
            Trang1: cc.Node,  // Trang nhập thông tin
            Trang2: cc.Node,  // Trang hiển thị thông tin chuyển khoản
            NotificationPopup: cc.Node,  // Popup xác nhận quay lại
            PopupHelp: cc.Node,  // Popup help
            btnAccept: cc.Button,  // Nút chấp nhận quay lại
            btnCancel: cc.Button,  // Nút hủy quay lại

            // ========== STEP 1: Nhập thông tin ==========
            toggleChooseValue: cc.ToggleChooseValue,  // Dropdown chọn bank
            lbSelectedBank: cc.Label,  // Label hiển thị bank đã chọn
            animationMenuBank: cc.Animation,  // Animation dropdown
            editBoxValue: cc.EditBox,  // Input số tiền
            lbMoney: cc.Label,  // Label hiển thị số tiền nhận được
            btnConfirm: cc.Button,  // Nút lấy thông tin
            btnXoaTienNhap: cc.Button,  // Nút xóa số tiền đã nhập
            defaultImage: cc.SpriteFrame,  // Hình nút xóa mặc định
            pressedImage: cc.SpriteFrame,  // Hình nút xóa khi nhấn

            // ========== STEP 2: Hiển thị thông tin bank ==========
            lbInfoBankAccountNumber: cc.Label,  // Số tài khoản
            lbInfoBankAccountName: cc.Label,  // Tên tài khoản
            lbChiNhanhBankDesc: cc.Label,  // Chi nhánh
            lbInfoBankDesc: cc.Label,  // Nội dung chuyển khoản
            lbInfoAmount: cc.Label,  // Số tiền (hiển thị ở Trang 2)
            lbInfoSelectedBank: cc.Label,  // Ngân hàng đã chọn (hiển thị ở Trang 2)
            QRCODE: cc.Sprite,  // QR Code
            abcdSprite: cc.Sprite,  // ABCD sprite overlay
            btnCopyAmount: cc.Button,  // Nút copy số tiền

            // ========== AUDIO ==========
            audioClick: cc.AudioSource,
            audioClickNap: cc.AudioSource,
            audioErorr: cc.AudioSource,
        },

        onLoad: function () {
            // Animation names
            this.animOpenName = 'showDropdownMenu';
            this.animCloseName = 'hideDropdownMenu';
            
            // Khởi tạo biến
            this.selectedBank = null;  // Bank đã chọn (optional)
            this.selectedOperatorID = 0;
            this.bankCode = null;
            this.rate = 1;  // Tỷ lệ quy đổi
            this.min = 50000;  // Số tiền tối thiểu
            this.amount = 0;  // Số tiền nạp
            
            // Set default text
            if (this.lbSelectedBank) {
                this.lbSelectedBank.string = 'CHỌN NGÂN HÀNG (Tùy chọn)';
            }
           
            // Event handlers
            this.btnXoaTienNhap.node.on('click', this.xoaTienNhap, this);
            this.btnXoaTienNhap.node.on('mousedown', this.onButtonPressed, this);
            this.btnXoaTienNhap.node.on('mouseup', this.onButtonReleased, this);
            this.btnXoaTienNhap.node.on('touchend', this.onButtonReleased, this);
            this.btnCopyAmount.node.on('click', this.copyAmountClicked, this);
            
            // Initial UI state
            this.Trang1.active = true;
            this.Trang2.active = false;
            this.NotificationPopup.active = false;
            this.PopupHelp.active = false;
            this.abcdSprite.node.active = false;
            this.QRCODE.node.active = false;
            
            // Load config và bank list
            cc.PopupController.getInstance().showBusy();
            this.getRateAndMinForAPI();
            this.loadBankListFromAPI();
        },

        onEnable: function () {
            this.animationMenuBank.node.scaleY = 0;
            this.resetInput();

            // 3s cooldown cho nút confirm
            this.isTimerConfirm = false;
            this.timerConfirm = 0;
            this.timePerConfirm = 3;
            this.processTimeConfirm();
        },

        update: function (dt) {
            if (this.isTimerConfirm) {
                this.timerConfirm -= dt;
                this.processTimeConfirm();
            }
        },

        // ========== BANK LIST ==========
        
        /**
         * Load bank list từ MPAY247 API
         */
        loadBankListFromAPI: function () {
            var command = new cc.GetMPay247BankListCommand();
            command.execute(this);
        },

        /**
         * Callback khi load bank list thành công từ API
         */
        onGetMPay247BankListResponse: function (response) {
            try {
                // Response format: { ResponseCode: 1, Data: { banks: [...] }, Message: "Success" }
                if (response && response.Data && response.Data.banks) {
                    this.initBankListFromAPI(response.Data.banks);
                } else {
                    // Fallback to hardcoded list
                    this.initBankListHardcoded();
                }
            } catch (error) {
                cc.error('[MPAY247] Error parsing bank list:', error);
                this.initBankListHardcoded();
            }
        },

        /**
         * Callback khi load bank list thất bại
         */
        onGetMPay247BankListError: function (response) {
            cc.log('[MPAY247] Load bank list error:', response);
            this.initBankListHardcoded();
        },

        /**
         * Khởi tạo bank list từ API response
         */
        initBankListFromAPI: function (banksFromAPI) {
            this.toggleChooseValue.resetListChooseValue();

            var self = this;
            var posY = -35;
            banksFromAPI.forEach(function (bank) {
                // Bank từ API có format: { name: "Vietcombank", code: "VCB", logo: "..." }
                var bankData = {
                    OperatorName: bank.name,
                    OperatorCode: bank.code,
                    BankOperatorsSecondaryID: 0
                };
                
                self.toggleChooseValue.initializeToggleChooseValue(
                    self,
                    "CodePayView",
                    "selectBankEvent",
                    bankData,
                    bank.name,
                    posY
                );
                posY -= 50;
            });
            
            cc.log('[MPAY247] Loaded', banksFromAPI.length, 'banks from API');
        },

        /**
         * Hardcoded bank list (fallback khi API lỗi)
         */
        initBankListHardcoded: function () {
            var bankListHardcoded = [
                { OperatorName: 'Vietcombank', OperatorCode: 'VCB', BankOperatorsSecondaryID: 0 },
                { OperatorName: 'Techcombank', OperatorCode: 'TCB', BankOperatorsSecondaryID: 0 },
                { OperatorName: 'MB BANK', OperatorCode: 'MB', BankOperatorsSecondaryID: 0 },
                { OperatorName: 'BIDV', OperatorCode: 'BIDV', BankOperatorsSecondaryID: 0 },
                { OperatorName: 'ACB Á Châu', OperatorCode: 'ACB', BankOperatorsSecondaryID: 0 },
                { OperatorName: 'VP BANK Việt Nam Thịnh Vượng', OperatorCode: 'VPB', BankOperatorsSecondaryID: 0 },
                { OperatorName: 'TP BANK', OperatorCode: 'TPB', BankOperatorsSecondaryID: 0 },
                { OperatorName: 'MSB', OperatorCode: 'MSB', BankOperatorsSecondaryID: 0 },
                { OperatorName: 'HDBANK', OperatorCode: 'HDB', BankOperatorsSecondaryID: 0 },
                { OperatorName: 'Sacombank', OperatorCode: 'STB', BankOperatorsSecondaryID: 0 },
                { OperatorName: 'Agribank', OperatorCode: 'VBA', BankOperatorsSecondaryID: 0 },
                { OperatorName: 'SHB SAHA', OperatorCode: 'SHB', BankOperatorsSecondaryID: 0 }
            ];

            this.toggleChooseValue.resetListChooseValue();

            var self = this;
            var posY = -35;
            bankListHardcoded.forEach(function (bank) {
                self.toggleChooseValue.initializeToggleChooseValue(
                    self,
                    "CodePayView",
                    "selectBankEvent",
                    bank,
                    bank.OperatorName,
                    posY
                );
                posY -= 50;
            });
            
            cc.log('[MPAY247] Using hardcoded bank list (12 banks)');
        },

        // ========== RATE & MIN ==========
        
        /**
         * Lấy Rate và Min từ API GetChargeConfigs
         * (KHÔNG dùng Banks từ API này vì đó là banks của Bank Tay)
         */
        getRateAndMinForAPI: function () {
            var getListTopupBankCommand = new cc.GetListTopupBankCommand;
            getListTopupBankCommand.execute(this);
        },

        onGetListTopupBankResponse: function (response) {
            // Chỉ lấy Rate và Min, KHÔNG dùng Banks
            this.rate = response.Rate || 1;
            this.min = response.Min || 50000;
            this.type = response.Type;
            
            cc.PopupController.getInstance().hideBusy();
            cc.log('[MPAY247] Rate:', this.rate, 'Min:', this.min);
        },

        // ========== TIMER ==========
        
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

        // ========== INPUT HANDLERS ==========
        
        resetInput: function () {
            if (this.editBoxValue) {
                this.editBoxValue.string = '';
                this.lbMoney.string = 'Số tiền nhận được: 0';
            }
        },

        xoaTienNhap: function () {
            this.audioClick.loop = false;
            this.audioClick.play();
            if (this.editBoxValue) {
                this.editBoxValue.string = '';
                this.lbMoney.string = 'Số tiền nhận được: 0';
            }
        },

        onButtonPressed: function () {
            this.btnXoaTienNhap.node.getComponent(cc.Sprite).spriteFrame = this.pressedImage;
        },

        onButtonReleased: function () {
            this.btnXoaTienNhap.node.getComponent(cc.Sprite).spriteFrame = this.defaultImage;
        },

        onEditingValueChanged: function () {
            var val = cc.Tool.getInstance().removeDot(this.editBoxValue.string);
            this.editBoxValue.string = cc.Tool.getInstance().formatNumberkvn1102(val);
            var receive = Math.round(val * this.rate);

            if (this.lbMoney) {
                this.lbMoney.string = 'Số ' + cc.Config.getInstance().currency() + ' nhận được: ' + cc.Tool.getInstance().formatNumber(receive);
            }
        },

        onEditingValueDidEnd: function () {
            var val = cc.Tool.getInstance().removeDot(this.editBoxValue.string);
            this.editBoxValue.string = cc.Tool.getInstance().formatNumberkvn1102(val);
            var receive = Math.round(val * this.rate);

            if (this.lbMoney) {
                this.lbMoney.string = 'Số ' + cc.Config.getInstance().currency() + ' nhận được: ' + cc.Tool.getInstance().formatNumber(receive);
            }
        },

        // ========== BANK SELECTION ==========
        
        openMenuBankClicked: function () {
            this.animationMenuBank.play(this.animOpenName);
            this.audioClick.loop = false;
            this.audioClick.play();
        },

        hideMenuBankClicked: function () {
            this.animationMenuBank.play(this.animCloseName);
        },

        selectBankEvent: function(event, data) {
            cc.log('[MPAY247] Bank selected:', data);
            
            this.selectedBank = data;
            this.bankCode = data.OperatorCode || data.OperatorName;
            
            if (data.OperatorName) {
                this.lbSelectedBank.string = data.OperatorName;
            } else {
                this.lbSelectedBank.string = 'Đã chọn ngân hàng';
            }
            
            this.selectedOperatorID = data.BankOperatorsSecondaryID || 0;
            
            // Reset thông tin hiển thị
            this.lbInfoBankAccountNumber.string = "Nhập số tiền và nhấn 'Lấy thông tin'";
            this.lbInfoBankAccountName.string = "Nhập số tiền và nhấn 'Lấy thông tin'";
            this.lbInfoBankDesc.string = "";
            
            this.animationMenuBank.play(this.animCloseName);
            this.audioClick.loop = false;
            this.audioClick.play();
        },

        // ========== TOPUP (NAP TIEN) ==========
        
        topupClicked: function () {
            // Lấy số tiền
            this.amount = cc.Tool.getInstance().removeDot(this.editBoxValue.string);
            this.VarAmount = helper.getOnlyNumberInString(this.editBoxValue.string);
            
            // Validation - Kiểm tra số tiền
            if (this.editBoxValue.string === '' || this.amount === '' || this.amount === 0) {
                cc.PopupController.getInstance().showMessage('Vui lòng nhập số tiền muốn nạp.');
                this.audioErorr.loop = false;
                this.audioErorr.play();
                return;
            }

            // Convert amount to number
            this.amount = parseInt(this.amount) || 0;
            
            if (this.amount > 300000000) {
                cc.PopupController.getInstance().showMessage('Số tiền nạp tối đa là 300.000.000 đ');
                this.audioErorr.loop = false;
                this.audioErorr.play();
                return;
            }

            if (this.min && this.amount < this.min) {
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

            // Gọi API tạo order (Bank API MPAY247)
            this.VarOperatorID = 0;  // Bank API không cần OperatorID
            this.VarBankType = 2;    // 2 = Bank API (MPAY247)

            var Naptienbanking = new cc.Naptienbanking;
            Naptienbanking.execute(this);
            this.activeTimeConfirm();
            this.audioClickNap.loop = false;
            this.audioClickNap.play();
        },

        // ========== RESPONSE HANDLERS ==========
        
        onNaptienbankingResponse: function(data) {
            // Response từ MPAY247 API
            if (!data || data.ResponseCode !== 1) {
                var errorMsg = data && data.Message ? data.Message : 'Không nhận được phản hồi từ server';
                cc.PopupController.getInstance().showMessageError(errorMsg);
                return;
            }
            
            if (!data.Orders || !data.Orders.Banks) {
                cc.PopupController.getInstance().showMessageError('Không nhận được thông tin ngân hàng từ server');
                return;
            }

            var orders = data.Orders;
            var banks = orders.Banks;

            if (!banks.MasterBankAccount || !banks.MasterBankName) {
                cc.PopupController.getInstance().showMessageError('Thông tin ngân hàng không đầy đủ');
                return;
            }

            // Clear QR code cũ
            this.clearQRCode();

            // Hiển thị thông tin ngân hàng
            this.lbInfoBankAccountNumber.string = banks.MasterBankAccount || '';
            this.lbInfoBankAccountName.string = banks.MasterBankName || '';
            this.lbInfoBankDesc.string = orders.Content || '';
            this.lbChiNhanhBankDesc.string = "Hồ Chí Minh";

            if (this.lbInfoAmount) {
                this.lbInfoAmount.node.active = true;
                this.lbInfoAmount.string = cc.Tool.getInstance().formatNumber(orders.Amount) + ' đ';
            }
            if (this.lbInfoSelectedBank) {
                this.lbInfoSelectedBank.node.active = true;
                this.lbInfoSelectedBank.string = banks.BankName || 'Bank API';
            }

            // Load QR Code
            this.loadQRCode(orders, banks);

            // Chuyển sang Trang 2
            this.Trang1.active = false;
            this.Trang2.active = true;

            cc.PopupController.getInstance().showMessage('Đã tạo yêu cầu nạp tiền thành công!');
        },

        onNaptienbankingResponseError: function(data) {
            cc.PopupController.getInstance().showMessageError(data.Message);
        },

        // ========== QR CODE ==========
        
        loadQRCode: function(orders, banks) {
            const self = this;
            
            if (orders.QRData && orders.QRData !== '') {
                // Có QR từ MPAY247
                var qrUrl = orders.QRData;
                
                if (qrUrl.indexOf('data:image') === 0 || qrUrl.indexOf('http') === 0) {
                    cc.loader.load({ url: qrUrl, type: 'png' }, function (err, tex) {
                        if (err) {
                            cc.error('[MPAY247] Failed to load QR from API:', err);
                            self.loadVietQR(banks, orders);
                            return;
                        }
                        self.displayQRCode(tex);
                    });
                } else {
                    self.loadVietQR(banks, orders);
                }
            } else {
                // Không có QR từ MPAY247 → tạo QR từ VietQR
                self.loadVietQR(banks, orders);
            }
        },

        loadVietQR: function(banks, orders) {
            var bankCode = this.CheckBanker(banks.BankName);
            var urlPay = `https://img.vietqr.io/image/${bankCode}-${banks.MasterBankAccount}-qr_only.jpg?amount=${orders.Amount}&addInfo=${encodeURIComponent(orders.Content)}`;
            
            const self = this;
            cc.loader.load({ url: urlPay, type: 'jpg' }, function (err, tex) {
                if (err) {
                    cc.error('[MPAY247] Failed to load VietQR:', err);
                    return;
                }
                self.displayQRCode(tex);
            });
        },

        clearQRCode: function() {
            if (this.QRCODE && this.QRCODE.node) {
                this.QRCODE.node.removeAllChildren();
            }
        },

        displayQRCode: function(tex) {
            if (!this.QRCODE || !this.QRCODE.node) {
                cc.error('[MPAY247] QRCODE node not found');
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
            
            this.QRCODE.node.addChild(qrSpriteNode);
            qrSpriteNode.zIndex = 0;
            
            if (this.abcdSprite && this.abcdSprite.node) {
                var abcdSpriteNode = new cc.Node('ABCD');
                var abcdSprite = abcdSpriteNode.addComponent(cc.Sprite);
                abcdSpriteNode.setPosition(0, 0);
                abcdSpriteNode.setScale(scale);
                this.QRCODE.node.addChild(abcdSpriteNode);
                abcdSpriteNode.zIndex = 1;
                this.abcdSprite.node.active = true;
            }
            
            this.QRCODE.node.active = true;
        },

        CheckBanker: function(bankName) {
            var mapping = {
                'Techcombank': 'TCB',
                'MSB': 'MSB',
                'MB BANK': 'MB',
                'SHB SAHA': 'SHB',
                'VIETCOMBANK': 'VCB',
                'Vietcombank': 'VCB',
                'Agribank': 'VBA',
                'ACB Á Châu': 'ACB',
                'VP BANK Việt Nam Thịnh Vượng': 'VPB',
                'TP BANK': 'TPB',
                'OCB Phương Đông': 'OCB',
                'HDBANK': 'HDB',
                'Sacombank': 'STB',
                'Đông Á Bank': 'DOB',
                'CB BANK': 'CBB',
                'AB BANK': 'ABB',
                'VIỆT Á BANK': 'VAB',
                'Nam Á Bank': 'NAB',
                'VIB BANK Quốc Tế': 'VIB'
            };
            
            return mapping[bankName] || 'BIDV';
        },

        // ========== COPY FUNCTIONS ==========
        
        copyBankAccountNumberClicked: function () {
            if(cc.Tool.getInstance().copyToClipboard(this.lbInfoBankAccountNumber.string)) {
                cc.PopupController.getInstance().showMessage('Đã sao chép số tài khoản.');
                this.audioClick.loop = false;
                this.audioClick.play();
            }
        },

        copyBankAccountNameClicked: function () {
            if(cc.Tool.getInstance().copyToClipboard(this.lbInfoBankAccountName.string)) {
                cc.PopupController.getInstance().showMessage('Đã sao chép tên tài khoản.');
                this.audioClick.loop = false;
                this.audioClick.play();
            }
        },

        copylbInfoBankDesc: function () {
            if(cc.Tool.getInstance().copyToClipboard(this.lbInfoBankDesc.string)) {
                cc.PopupController.getInstance().showMessage('Đã sao chép nội dung chuyển khoản.');
                this.audioClick.loop = false;
                this.audioClick.play();
            }
        },

        copyAmountClicked: function () {
            this.audioClick.loop = false;
            this.audioClick.play();
            
            var amountToCopy = this.amount;
            
            if (cc.Tool.getInstance().copyToClipboard(amountToCopy)) {
                cc.PopupController.getInstance().showMessage('Đã sao chép số tiền: ' + cc.Tool.getInstance().formatNumber(amountToCopy) + ' đ');
            }
        },

        // ========== NAVIGATION ==========
        
        historyClicked: function () {
            cc.LobbyController.getInstance().createHistoryView(cc.HistoryTab.BANK);
            this.audioClick.loop = false;
            this.audioClick.play();
        },

        HelpButtonClicked: function () {
            this.PopupHelp.active = true;
        },
    
        closeHelpPopup: function () {
            this.PopupHelp.active = false;
        },

        backToTrang1: function () {
            this.NotificationPopup.active = true;
        },

        onAcceptBack: function () {
            this.NotificationPopup.active = false;
            this.Trang1.active = true;
            this.Trang2.active = false;
        },
        
        onCancelBack: function () {
            this.NotificationPopup.active = false;
        },
    });
}).call(this);

