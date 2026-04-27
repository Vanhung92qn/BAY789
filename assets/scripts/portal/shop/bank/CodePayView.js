/**
 * Created by Nofear on 3/15/2019.
 */

var helper = require('Helper');
(function () {
    cc.CodePayView = cc.Class({
        "extends": cc.Component,
        properties: {

            Trang1: cc.Node,  // Thêm thuộc tính cho Trang1
            Trang2: cc.Node,  // Thêm thuộc tính cho Trang2
            NotificationPopup: cc.Node,  // Thêm bảng thông báo
            PopupHelp: cc.Node,      // Node cho popup help
            btnAccept: cc.Button,         // Nút chấp nhận
            btnCancel: cc.Button,         // Nút hủy bỏ


           // nodeLogoUSDTs: [cc.Node],

            //step1
            toggleChooseValue: cc.ToggleChooseValue,
            lbSelectedBank: cc.Label,
            animationMenuBank: cc.Animation,
            editBoxValue: cc.EditBox,
            // editBoxtentk: cc.EditBox,  // ĐÃ XÓA - Không cần cho Bank API
            // editBoxnoidung: cc.EditBox, // ĐÃ XÓA - Không cần cho Bank API
          //  editBoxCaptcha: cc.EditBox,
            lbMoney: cc.Label,
           // imageUrlCaptcha: cc.ImageUrl,
            btnConfirm: cc.Button,
           // lbConfirms: [cc.Label],

            //step2
            lbInfoBankAccountNumber: cc.Label,
            lbInfoBankAccountName: cc.Label,
            lbChiNhanhBankDesc: cc.Label,
            lbInfoBankDesc: cc.Label,

            // ========================================
            // ✅ COUNTDOWN & QR CONTROLS
            // ========================================
            // Kéo thả Label countdown vào đây (VD: "00:14:59")
            lbCountdown: cc.Label,
            
            // Kéo thả Node chứa QR code + ABCD sprite vào đây
            nodeQrContainer: cc.Node,
            
            // Kéo thả Button toggle QR (Button có Label con, text tự động đổi)
            btnToggleQr: cc.Button,
            // ========================================
            
            audioClick: cc.AudioSource,
            audioClickNap: cc.AudioSource,
            audioErorr: cc.AudioSource,
            abcdSprite: cc.Sprite,// Tạo thuộc tính cho sprite ABCD
            QRCODE: cc.Sprite,

            // BTN BUTON THÊM MỚI 2024 S86 DEV 
            btnXoaTienNhap: cc.Button, // Thêm thuộc tính cho nút xóa
            defaultImage: cc.SpriteFrame, // Hình ảnh mặc định
            pressedImage: cc.SpriteFrame, // Hình ảnh khi nhấn
            
            lbInfoAmount: cc.Label, //  hiển thị số tiền nạp
            lbInfoSelectedBank: cc.Label, //  hiển thị ngân hàng đã chọn

            btnCopyAmount: cc.Button, // Thêm thuộc tính cho nút copy số tiền





        },

        onLoad: function () {
            this.animOpenName = 'showDropdownMenu';
            this.animCloseName = 'hideDropdownMenu';
            this.contentChuyen = "dantri " + cc.LoginController.getInstance().getLoginResponse().AccountName;

            // cc.TopupController.getInstance().setTopupView(this);

            // this.editBoxValue.placeholder = 'Số ' + cc.Config.getInstance().currency() + ' muốn nạp';
           
            // Khởi tạo biến
            this.selectedBank = null;
            this.selectedOperatorID = 0;
            this.bankCode = null;
            
            // ✅ Anti-spam: Lưu trạng thái lệnh nạp hiện tại
            this.currentDepositOrder = null;
            
            // ✅ Countdown timer
            this.fixTime = 0;
            this.interval = null;
            
            // ✅ LocalStorage key cho payment state
            this.PAYMENT_STATE_KEY = 'qipay_payment_state_' + cc.LoginController.getInstance().getLoginResponse().UserID;
            
            // ✅ QIPAY TỰ ĐỘNG CHỌN BANK - TẮT HOÀN TOÀN BANK SELECTION
            if (this.lbSelectedBank) {
                this.lbSelectedBank.string = 'QIPAY TỰ ĐỘNG';
            }
            
            // ✅ Ẩn dropdown menu bank (QiPay tự động chọn)
            if (this.animationMenuBank && this.animationMenuBank.node) {
                this.animationMenuBank.node.active = false;
            }
            
            // ✅ Ẩn toggle bank button (nếu có)
            if (this.toggleChooseValue && this.toggleChooseValue.node) {
                this.toggleChooseValue.node.active = false;
            }
            
            // ✅ Init QR container and toggle button
            if (this.nodeQrContainer) this.nodeQrContainer.active = false; // Ẩn QR ban đầu
            if (this.btnToggleQr) this.btnToggleQr.node.active = false; // Ẩn button ban đầu
            if (this.abcdSprite && this.abcdSprite.node) this.abcdSprite.node.active = false;
            if (this.QRCODE && this.QRCODE.node) this.QRCODE.node.active = false;
            
            // ✅ Track QR visibility state
            this.isQrVisible = true; // Mặc định QR hiển thị (khi có order)
           
            // ✅ QiPay min/max hardcode tren client (server validate cuoi cung)
            this.min = 10000;
            this.max = 50000000;
            this.rate = 1;

            // btnXoaTienNhap
            this.btnXoaTienNhap.node.on('click', this.xoaTienNhap, this);
            this.btnXoaTienNhap.node.on('mousedown', this.onButtonPressed, this);
            this.btnXoaTienNhap.node.on('mouseup', this.onButtonReleased, this);
            this.btnXoaTienNhap.node.on('touchend', this.onButtonReleased, this); // Đảm bảo hỗ trợ cảm ứng
            //btnCopyAmount
            this.btnCopyAmount.node.on('click', this.copyAmountClicked, this);
            
            // ✅ btnToggleQr - Bind click event
            if (this.btnToggleQr) {
                this.btnToggleQr.node.on('click', this.onToggleQrClicked, this);
            }
            // ✅ Init page states với null checks
            if (this.Trang1) this.Trang1.active = true;
            if (this.Trang2) this.Trang2.active = false;
            if (this.NotificationPopup) this.NotificationPopup.active = false;
            if (this.PopupHelp) this.PopupHelp.active = false;
            
            // ✅ Check localStorage để restore state (nếu có)
            this.checkAndRestorePaymentState();
        },
        onEnable: function () {
            if (this.animationMenuBank && this.animationMenuBank.node) {
                this.animationMenuBank.node.scaleY = 0;
            }
            
            // ✅ Check localStorage trước để restore state (nếu chưa có trong memory)
            if (!this.currentDepositOrder) {
                var savedState = this.loadPaymentState();
                if (savedState && savedState.status === 'CREATED') {
                    // ✅ Có state trong localStorage → Restore từ server để đồng bộ
                    cc.log('[QiPay] Found saved state, checking with server...');
                    this.checkPaymentStatusFromServer(savedState);
                    return; // Exit early, sẽ render UI sau khi có response từ server
                }
            }
            
            // ✅ Anti-spam: Giữ trạng thái lệnh nạp khi popup được mở lại
            if (!this.currentDepositOrder) {
                // ✅ Chưa có lệnh → Reset về Trang1
                this.resetInput();
                if (this.Trang1) this.Trang1.active = true;
                if (this.Trang2) this.Trang2.active = false;
                
                cc.log('[QiPay] No current order, showing Trang1');
            } else {
                // ✅ Đã có lệnh → Restore Trang2 và countdown
                cc.log('[QiPay] Restoring state:', this.currentDepositOrder);
                this.renderTrang2WithState(this.currentDepositOrder);
            }

            //3s click confirm 1 lan
            this.isTimerConfirm = false;
            this.timerConfirm = 0;
            this.timePerConfirm = 3;
            this.processTimeConfirm();
        },
        
        onDisable: function () {
            // ✅ Clear interval khi popup ẩn (nhưng giữ fixTime để resume sau)
            if (this.interval) {
                clearInterval(this.interval);
                this.interval = null;
            }
        },

        onDestroy: function () {
            // ✅ Clear tất cả khi destroy
            if (this.interval) {
                clearInterval(this.interval);
                this.interval = null;
            }
            this.fixTime = 0;
            this.currentDepositOrder = null;
        },

        update: function (dt) {
            if (this.isTimerConfirm) {
                this.timerConfirm -= dt;

                this.processTimeConfirm();
            }
        },



        xoaTienNhap: function () {
            this.audioClick.loop = false;
            this.audioClick.play();
            if (this.editBoxValue) {
                this.editBoxValue.string = ''; // Xóa giá trị trong ô nhập tiền
                this.lbMoney.string = 'Số tiền nhận được: 0'; // Cập nhật lại nhãn hiển thị
            }
        },
        // Hàm xử lý khi nhấn nút
        onButtonPressed: function () {
        this.btnXoaTienNhap.node.getComponent(cc.Sprite).spriteFrame = this.pressedImage; // Đổi sang hình ảnh nhấn
        },

        // Hàm xử lý khi nhả nút
        onButtonReleased: function () {
         this.btnXoaTienNhap.node.getComponent(cc.Sprite).spriteFrame = this.defaultImage; // Quay lại hình ảnh mặc định
        },





        // ========== QIPAY (KHONG CAN GET CONFIG/BANK LIST - SERVER TU CHON) ==========




        activeTimeConfirm: function () {
            this.isTimerConfirm = true;
            this.timerConfirm = this.timePerConfirm;
        },

        processTimeConfirm: function () {
            if (this.timerConfirm <= 0) {
                this.isTimerConfirm = false;
                this.btnConfirm.interactable = true;

               // this.lbConfirms.forEach(function (lbConfirm) {
                   // lbConfirm.string = 'Lấy thông tin';
               // });
            } else {
                var self = this;
                var time = Math.round(self.timerConfirm);
                this.isTimerConfirm = true;
                this.btnConfirm.interactable = false;
             //   this.lbConfirms.forEach(function (lbConfirm) {
                  //  lbConfirm.string = time;
               // });
            }
        },

        resetScale: function () {
            this.animationMenuBank.node.scaleY = 0;
            this.animationMenuBank.node.opacity = 255;
        },

        restoreScale: function () {
            this.animationMenuBank.node.scaleY = 1;
            this.animationMenuBank.node.opacity = 0;
        },

        resetInput: function () {
            if (this.editBoxValue) {
                this.editBoxValue.string = '';
                this.lbMoney.string = 'Số tiền nhận được: ' + '0';
            }
        },
         setLBSelectedBank: function (bank) {
            // ✅ FIX: Lưu thông tin bank CHÍNH XÁC
            cc.log('[QiPay] setLBSelectedBank - bank:', JSON.stringify(bank));
            
            this.selectedBank = bank;
            this.selectedBankName = bank.OperatorName || bank.BankName || bank;
            this.selectedBankCode = bank.OperatorCode || bank.bankCode || bank;
            
            this.lbSelectedBank.string = this.selectedBankName;
            
            cc.log('[QiPay] After setLBSelectedBank - Name:', this.selectedBankName, 'Code:', this.selectedBankCode);
            
            // Reset thông tin hiển thị
            this.lbInfoBankAccountNumber.string = "Nhập số tiền và nhấn 'Lấy thông tin'";
            this.lbInfoBankAccountName.string = "Nhập số tiền và nhấn 'Lấy thông tin'";
            this.lbInfoBankDesc.string = "";
            this.lbChiNhanhBankDesc.string = "Hồ Chí Minh";
        },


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


        onEditingValueChanged: function () {
            var val = cc.Tool.getInstance().removeDot(this.editBoxValue.string);
            this.editBoxValue.string = cc.Tool.getInstance().formatNumberkvn1102(val);
            var rate = this.rate || 1; // Default rate = 1 nếu chưa có
            var receive = Math.round(val * rate);

            if (this.lbMoney) {
                this.lbMoney.string = 'Số ' + cc.Config.getInstance().currency() + ' nhận được: ' + cc.Tool.getInstance().formatNumber(receive);
            }
        },

        onEditingValueDidEnd: function () {
            var val = cc.Tool.getInstance().removeDot(this.editBoxValue.string);
            this.editBoxValue.string = cc.Tool.getInstance().formatNumberkvn1102(val);
            var rate = this.rate || 1; // Default rate = 1 nếu chưa có
            var receive = Math.round(val * rate);

            if (this.lbMoney) {
                this.lbMoney.string = 'Số ' + cc.Config.getInstance().currency() + ' nhận được: ' + cc.Tool.getInstance().formatNumber(receive);
            }
        },

        openMenuBankClicked: function () {
            // ✅ QiPay TỰ ĐỘNG CHỌN BANK - TẮT HOÀN TOÀN
            cc.log('[QiPay] Bank selection disabled - QiPay auto-selects bank');
            cc.PopupController.getInstance().showMessage('QiPay sẽ tự động chọn ngân hàng khả dụng cho bạn');
            return;
        },

        hideMenuBankClicked: function () {
            this.animationMenuBank.play(this.animCloseName);
        },

        selectBankEvent: function(event, data) {
            // data là object bank từ toggleChooseValue
            // Có thể có: OperatorName, BankName, OperatorCode, BankOperatorsSecondaryID, etc.
            cc.log('[QiPay] selectBankEvent - data:', JSON.stringify(data));
            
            // ✅ FIX: Lưu thông tin bank đã chọn CHÍNH XÁC
            this.selectedBank = data;
            this.selectedBankName = data.OperatorName || data.BankName || '';
            this.selectedBankCode = data.OperatorCode || data.bankCode || '';
            this.bankCode = this.selectedBankCode; // ✅ Lưu bankCode để gửi lên server
            
            cc.log('[QiPay] Selected Bank:', this.selectedBankName, 'Code:', this.selectedBankCode);
            
            // Set label hiển thị tên bank
            if (data.OperatorName) {
                this.lbSelectedBank.string = data.OperatorName;
            } else if (data.BankName) {
                this.lbSelectedBank.string = data.BankName;
            } else {
                this.lbSelectedBank.string = 'Đã chọn ngân hàng';
            }
            
            // Lưu OperatorID nếu có (có thể cần cho Bank API)
            this.selectedOperatorID = data.BankOperatorsSecondaryID || data.OperatorID || 0;
            
            // Reset thông tin hiển thị (sẽ được fill từ API response)
            this.lbInfoBankAccountNumber.string = "Nhập số tiền và nhấn 'Lấy thông tin'";
            this.lbInfoBankAccountName.string = "Nhập số tiền và nhấn 'Lấy thông tin'";
            this.lbInfoBankDesc.string = "";
            
            // Đóng menu
            this.animationMenuBank.play(this.animCloseName);
            this.audioClick.loop = false;
            this.audioClick.play();
        },



        historyClicked: function () {
            cc.LobbyController.getInstance().createHistoryView(cc.HistoryTab.BANK);
            this.audioClick.loop = false;
            this.audioClick.play();
        },
        HelpButtonClicked: function () {
            // Chuyển đổi trạng thái hiển thị của popup help
            this.PopupHelp.active = true //= !this.PopupHelp.active; 
        },
    
        closeHelpPopup: function () {
            // Ẩn popup help
            this.PopupHelp.active = false; 
        },


        topupClicked: function () {
            // Lấy số tiền từ input
            this.amount = cc.Tool.getInstance().removeDot(this.editBoxValue.string);
            this.VarAmount = helper.getOnlyNumberInString(this.editBoxValue.string);
            
            // Bank API (QiPay) không bắt buộc chọn bank - QiPay sẽ tự động chọn bank account
            // Validation - Check bank đã chọn (optional cho Bank API)
            // Note: Bank API không cần chọn bank, nhưng có thể chọn để biết loại bank sẽ nhận
            var selectedBankText = this.lbSelectedBank ? this.lbSelectedBank.string : '';
            var defaultText = 'CHỌN NGÂN HÀNG';
            
            // Bank API không bắt buộc chọn bank - bỏ qua validation này
            // if (!selectedBankText || 
            //     selectedBankText === defaultText || 
            //     selectedBankText.trim() === '' ||
            //     !this.selectedBank) {
            //     cc.PopupController.getInstance().showMessage('Vui lòng chọn ngân hàng.');
            //     this.audioErorr.loop = false;
            //     this.audioErorr.play();
            //     return;
            // }
            
            if (this.editBoxValue.string === '' || this.amount === '' || this.amount === 0) {
                cc.PopupController.getInstance().showMessage('Vui lòng nhập số tiền muốn nạp.');
                this.audioErorr.loop = false;
                this.audioErorr.play();
                return;
            }

            // FIX: Convert amount từ string sang number
            // editBoxValue.string có dấu phân cách (vd: "20.000")
            var amountStr = cc.Tool.getInstance().removeDot(this.editBoxValue.string);
            this.amount = parseInt(amountStr) || 0;
            
            cc.log('[QiPay] Validating - Amount:', this.amount, 'Min:', this.min, 'Max:', this.max);
            
            // Validation với min/max riêng cho QiPay (từ Web.config)
            if (this.max && this.amount > this.max) {
                cc.PopupController.getInstance().showMessage('Số tiền nạp tối đa là ' + cc.Tool.getInstance().formatNumber(this.max) + ' đ');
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

            // ✅ Chuẩn bị gọi API nạp tiền QiPay - server tự chọn bank
            this.VarAmount = this.amount;

            cc.log('[QiPay] Sending RequestDeposit - Amount:', this.VarAmount);

            cc.PopupController.getInstance().showBusy();
            var napTienQiPayCommand = new cc.NapTienQiPayCommand();
            napTienQiPayCommand.execute(this);
            this.activeTimeConfirm();
            this.audioClickNap.loop = false;
            this.audioClickNap.play();
        },

    onNapTienQiPayResponse: function (data) {
        // Response tu Portal /api/QiPay/RequestDeposit
        // data: { ResponseCode:1, Orders: { Data: { errorCode, depositId, requestId, qrUrl, chargeCode, bankAccount, bankAccountName, bankProvider, amount, timeToExpired } } }
        cc.log('[QiPay] Response:', JSON.stringify(data));

        if (!data || data.ResponseCode !== 1) {
            var errMsg = data && data.Message ? data.Message : 'Không nhận được phản hồi từ server';
            cc.PopupController.getInstance().showMessageError(errMsg);
            return;
        }

        if (!data.Orders || !data.Orders.Data) {
            cc.PopupController.getInstance().showMessageError('Không nhận được thông tin nạp từ server');
            return;
        }

        var d = data.Orders.Data;

        // Build "orders" + "banks" theo cau truc cu de tai su dung renderTrang2WithState/savePaymentState
        var orders = {
            Amount: d.amount,
            Content: d.chargeCode,        // noi dung CK
            QRData: d.qrUrl,              // URL anh QR
            RequestID: d.requestId,
            DepositID: d.depositId,
            TimeToExpired: d.timeToExpired || 900
        };
        var banks = {
            BankName: d.bankProvider || 'QiPay',
            MasterBankAccount: d.bankAccount || '',
            MasterBankName: d.bankAccountName || ''
        };

        if (!banks.MasterBankAccount || !banks.MasterBankName) {
            cc.PopupController.getInstance().showMessageError('Thông tin ngân hàng không đầy đủ');
            return;
        }

        if (!orders.QRData || orders.QRData === '') {
            cc.PopupController.getInstance().showMessageError('Không nhận được mã QR từ QiPay. Vui lòng thử lại.');
            cc.error('[QiPay] qrUrl missing from API response');
            return;
        }

        // ✅ Show toggle button
        if (this.btnToggleQr) this.btnToggleQr.node.active = true;
        this.isQrVisible = true;
        this.updateToggleQrButtonText();

        // Clear QR cu
        this.clearQRCode();

        // Hien thi thong tin ngan hang
        this.lbInfoBankAccountNumber.string = banks.MasterBankAccount;
        this.lbInfoBankAccountName.string = banks.MasterBankName;
        this.lbInfoBankDesc.string = orders.Content || '';
        this.lbChiNhanhBankDesc.string = 'Toàn Quốc';

        if (this.lbInfoAmount) {
            this.lbInfoAmount.node.active = true;
            this.lbInfoAmount.string = cc.Tool.getInstance().formatNumber(orders.Amount) + ' đ';
        }
        if (this.lbInfoSelectedBank) {
            this.lbInfoSelectedBank.node.active = true;
            this.lbInfoSelectedBank.string = banks.BankName;
        }

        // QR code - QiPay tra qrUrl la URL anh PNG sang
        var self = this;
        var qrData = orders.QRData;

        if (qrData.indexOf('data:image') === 0 || qrData.indexOf('http') === 0 || qrData.indexOf('https') === 0) {
            cc.log('[QiPay] qrUrl is image URL');
            cc.loader.load({ url: qrData, type: 'png' }, function (err, tex) {
                if (err) {
                    cc.error('[QiPay] Failed to load QR image:', err);
                    cc.PopupController.getInstance().showMessageError('Không thể tải mã QR. Vui lòng thử lại.');
                    return;
                }
                self.displayQRCode(tex);
            });
        } else if (qrData.length > 20 && qrData.indexOf('0002010102') === 0) {
            // QR string EMVCo format (Vietnam QR Pay) - render qua external service
            cc.log('[QiPay] qrUrl is EMVCo string, generating image...');
            var qrImageUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(qrData);
            cc.loader.load({ url: qrImageUrl, type: 'png' }, function (err, tex) {
                if (err) {
                    var fallbackUrl = 'https://quickchart.io/qr?text=' + encodeURIComponent(qrData) + '&size=300';
                    cc.loader.load({ url: fallbackUrl, type: 'png' }, function (err2, tex2) {
                        if (err2) {
                            cc.PopupController.getInstance().showMessageError('Không thể tạo mã QR. Vui lòng thử lại.');
                            return;
                        }
                        self.displayQRCode(tex2);
                    });
                    return;
                }
                self.displayQRCode(tex);
            });
        } else {
            cc.error('[QiPay] Invalid qrUrl format:', qrData);
            cc.PopupController.getInstance().showMessageError('Định dạng mã QR không hợp lệ.');
            return;
        }

        // Luu state de restore khi popup an/hien
        this.currentDepositOrder = {
            orders: orders,
            banks: banks,
            qrData: qrData,
            timestamp: Date.now(),
            requestId: orders.RequestID || null,
            status: 'CREATED'
        };

        // Countdown - su dung timeToExpired tu server (mac dinh 900s = 15 phut)
        this.fixTime = orders.TimeToExpired || 900;
        this.startCountdown();
        this.savePaymentState();

        this.Trang1.active = false;
        this.Trang2.active = true;

        cc.PopupController.getInstance().showMessage('Đã tạo yêu cầu nạp tiền thành công!');
    },

    onNapTienQiPayResponseError: function (data) {
        cc.PopupController.getInstance().hideBusy();
        var msg = (data && data.Message) ? data.Message : 'Có lỗi xảy ra, vui lòng thử lại';
        cc.PopupController.getInstance().showMessageError(msg);
    },
    
    // ✅ Countdown timer functions
    startCountdown: function() {
        if (this.interval) {
            clearInterval(this.interval);
        }
        
        var self = this;
        this.updateTimeCount();
        this.interval = setInterval(function () {
            self.updateTimeCount();
        }, 1000);
    },
    
    updateTimeCount: function () {
        if (!this.fixTime) {
            if (this.interval) {
                clearInterval(this.interval);
                this.interval = null;
            }
            // ✅ Hết thời gian → TỰ ĐỘNG RESET VỀ TRANG1
            if (this.lbCountdown) {
                this.lbCountdown.string = '⏰ HẾT THỜI GIAN';
            }
            
            cc.log('[QiPay] Countdown expired, auto-resetting to Trang1');
            
            // ✅ Gọi server để đánh dấu lệnh FAILED (nếu chưa thanh toán)
            this.markPaymentAsFailed();
            
            // ✅ Tự động reset về Trang1
            this.autoResetToTrang1();
            return;
        }

        this.fixTime--;
        if (this.fixTime <= 0) {
            this.fixTime = 0;
            // ✅ Recursive call để trigger auto-reset
            this.updateTimeCount();
            return;
        }
        
        // ✅ Format countdown: HH:MM:SS
        let msec = this.fixTime * 1000;
        let hh = Math.floor(msec / 1000 / 60 / 60);
        msec -= hh * 1000 * 60 * 60;
        let mm = Math.floor(msec / 1000 / 60);
        msec -= mm * 1000 * 60;
        let ss = Math.floor(msec / 1000);
        msec -= ss * 1000;
        hh = hh < 10 ? "0" + hh : hh;
        mm = mm < 10 ? "0" + mm : mm;
        ss = ss < 10 ? "0" + ss : ss;
        
        // ✅ Update countdown label (riêng biệt)
        if (this.lbCountdown) {
            this.lbCountdown.string = `⏱️ ${hh}:${mm}:${ss}`;
        }
        
        // ✅ Lưu lại fixTime vào localStorage mỗi 10s để sync
        if (this.fixTime % 10 === 0) {
            this.savePaymentState();
        }
    },

    // ✅ loadVietQR đã bị XÓA - không dùng fallback VietQR nữa
    // QiPay phải trả về QRData, không có thì báo lỗi

    clearQRCode: function() {
        // Xóa tất cả QR code cũ trước khi load mới
        if (this.QRCODE && this.QRCODE.node) {
            this.QRCODE.node.removeAllChildren();
            this.QRCODE.node.active = false;
        }
        if (this.abcdSprite && this.abcdSprite.node) {
            this.abcdSprite.node.active = false;
        }
        
        // ✅ Hide QR container and toggle button
        if (this.nodeQrContainer) {
            this.nodeQrContainer.active = false;
        }
        if (this.btnToggleQr) {
            this.btnToggleQr.node.active = false;
        }
        this.isQrVisible = true; // Reset state
        
        cc.log('[QiPay] QR code cleared and container hidden');
    },

    displayQRCode: function(tex) {
        // Hiển thị QR code
        if (!this.QRCODE || !this.QRCODE.node) {
            cc.error('QRCODE node not found');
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
        
        // Thêm ABCD sprite nếu có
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
        
        // ✅ Show QR container
        if (this.nodeQrContainer) {
            this.nodeQrContainer.active = true;
        }
        this.isQrVisible = true;
        this.updateToggleQrButtonText();
        
        cc.log('[QiPay] QR code displayed and container shown');
    },

    backToTrang1: function () {
        this.NotificationPopup.active = true; // Hiện bảng thông báo
    },
    onAcceptBack: function () {
        this.NotificationPopup.active = false; // Ẩn bảng thông báo
        this.Trang1.active = true;             // Hiện Trang1
        this.Trang2.active = false;            // Ẩn Trang2
        
        // ✅ Clear trạng thái lệnh nạp khi user quay về Trang1
        this.currentDepositOrder = null;
        this.clearQRCode();
        this.resetInput();
        
        // ✅ Stop countdown
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
        this.fixTime = 0;
        
        // ✅ Clear localStorage
        this.clearPaymentState();
    },
    
    onCancelBack: function () {
        this.NotificationPopup.active = false; // Ẩn bảng thông báo
    },
    copyAmountClicked: function () {
        if (this.audioClick) {
            this.audioClick.loop = false;
            this.audioClick.play();
        }
        
        // Lấy số tiền từ thuộc tính amount mà không có dấu phẩy
        var amountToCopy = this.amount; // Sử dụng giá trị gốc (không có dấu phẩy)
        
        if (cc.Tool.getInstance().copyToClipboard(amountToCopy)) {
            cc.PopupController.getInstance().showMessage('Đã sao chép số tiền: ' + cc.Tool.getInstance().formatNumber(amountToCopy) + ' đ');
        }
    },
    
    // ✅ Toggle QR Code (1 button, text tự động đổi)
    onToggleQrClicked: function () {
        if (this.audioClick) {
            this.audioClick.loop = false;
            this.audioClick.play();
        }
        
        // Toggle visibility
        this.isQrVisible = !this.isQrVisible;
        
        // Update QR container
        if (this.nodeQrContainer) {
            this.nodeQrContainer.active = this.isQrVisible;
        }
        
        // Update button text
        this.updateToggleQrButtonText();
        
        cc.log('[QiPay] QR toggled:', this.isQrVisible ? 'Visible' : 'Hidden');
    },
    
    // ✅ Update button text based on QR state
    updateToggleQrButtonText: function () {
        if (this.btnToggleQr && this.btnToggleQr.node) {
            // Tìm Label con của button (thường là child đầu tiên hoặc tên "Label")
            var label = this.btnToggleQr.node.getChildByName('Label');
            if (!label) {
                // Fallback: lấy child đầu tiên có component Label
                for (var i = 0; i < this.btnToggleQr.node.children.length; i++) {
                    var child = this.btnToggleQr.node.children[i];
                    var labelComp = child.getComponent(cc.Label);
                    if (labelComp) {
                        labelComp.string = this.isQrVisible ? 'Ẩn QR Code' : 'Hiện QR Code';
                        return;
                    }
                }
            } else {
                var labelComp = label.getComponent(cc.Label);
                if (labelComp) {
                    labelComp.string = this.isQrVisible ? 'Ẩn QR Code' : 'Hiện QR Code';
                }
            }
        }
    },
    
    // ========================================
    // ✅ PAYMENT STATE MANAGEMENT (LOCALSTORAGE)
    // ========================================
    
    savePaymentState: function () {
        if (!this.currentDepositOrder) return;
        
        var state = {
            orders: this.currentDepositOrder.orders,
            banks: this.currentDepositOrder.banks,
            qrData: this.currentDepositOrder.qrData,
            timestamp: this.currentDepositOrder.timestamp,
            requestId: this.currentDepositOrder.requestId,
            status: this.currentDepositOrder.status,
            fixTime: this.fixTime,
            expiryTime: Date.now() + (this.fixTime * 1000)
        };
        
        try {
            cc.sys.localStorage.setItem(this.PAYMENT_STATE_KEY, JSON.stringify(state));
            cc.log('[QiPay] Payment state saved to localStorage');
        } catch (e) {
            cc.error('[QiPay] Failed to save payment state:', e);
        }
    },
    
    loadPaymentState: function () {
        try {
            var stateStr = cc.sys.localStorage.getItem(this.PAYMENT_STATE_KEY);
            if (!stateStr) return null;
            
            var state = JSON.parse(stateStr);
            
            // ✅ Check nếu đã hết hạn (15 phút)
            if (state.expiryTime && Date.now() > state.expiryTime) {
                cc.log('[QiPay] Saved state expired, clearing...');
                this.clearPaymentState();
                return null;
            }
            
            // ✅ Tính lại fixTime còn lại
            if (state.expiryTime) {
                var remainingMs = state.expiryTime - Date.now();
                state.fixTime = Math.max(0, Math.floor(remainingMs / 1000));
            }
            
            cc.log('[QiPay] Payment state loaded from localStorage, remaining time:', state.fixTime);
            return state;
        } catch (e) {
            cc.error('[QiPay] Failed to load payment state:', e);
            return null;
        }
    },
    
    clearPaymentState: function () {
        try {
            cc.sys.localStorage.removeItem(this.PAYMENT_STATE_KEY);
            cc.log('[QiPay] Payment state cleared from localStorage');
        } catch (e) {
            cc.error('[QiPay] Failed to clear payment state:', e);
        }
    },
    
    // ✅ Check localStorage và restore state khi onLoad
    checkAndRestorePaymentState: function () {
        var savedState = this.loadPaymentState();
        if (!savedState || savedState.status !== 'CREATED') {
            cc.log('[QiPay] No valid saved state found');
            return;
        }
        
        // ✅ Có state → Check với server để đồng bộ
        cc.log('[QiPay] Found saved state, will check with server on onEnable');
        // Note: Không restore ngay ở onLoad, chờ onEnable để render UI
    },
    
    // ✅ Check payment status từ server
    checkPaymentStatusFromServer: function (savedState) {
        // TODO: Gọi API check status từ server
        // Tạm thời restore trực tiếp từ localStorage
        cc.log('[QiPay] Restoring from saved state (server check not implemented yet)');
        
        // ✅ Restore currentDepositOrder từ savedState
        this.currentDepositOrder = {
            orders: savedState.orders,
            banks: savedState.banks,
            qrData: savedState.qrData,
            timestamp: savedState.timestamp,
            requestId: savedState.requestId,
            status: savedState.status
        };
        
        // ✅ Restore fixTime
        this.fixTime = savedState.fixTime || 0;
        
        if (this.fixTime > 0) {
            // ✅ Còn time → Render Trang2
            this.renderTrang2WithState(this.currentDepositOrder);
        } else {
            // ✅ Hết time → Reset về Trang1
            cc.log('[QiPay] Saved state expired, resetting to Trang1');
            this.autoResetToTrang1();
        }
    },
    
    // ✅ Render Trang2 với state đã có
    renderTrang2WithState: function (orderState) {
        if (this.Trang1) this.Trang1.active = false;
        if (this.Trang2) this.Trang2.active = true;
        
        var orders = orderState.orders;
        var banks = orderState.banks;
        
        if (orders && banks) {
            // ✅ Hiển thị thông tin ngân hàng
            if (this.lbInfoBankAccountNumber) this.lbInfoBankAccountNumber.string = banks.MasterBankAccount || '';
            if (this.lbInfoBankAccountName) this.lbInfoBankAccountName.string = banks.MasterBankName || '';
            if (this.lbInfoBankDesc) this.lbInfoBankDesc.string = orders.Content || '';
            if (this.lbChiNhanhBankDesc) this.lbChiNhanhBankDesc.string = "Toàn Quốc";
            
            if (this.lbInfoAmount) {
                this.lbInfoAmount.node.active = true;
                this.lbInfoAmount.string = cc.Tool.getInstance().formatNumber(orders.Amount) + ' đ';
            }
            if (this.lbInfoSelectedBank) {
                this.lbInfoSelectedBank.node.active = true;
                this.lbInfoSelectedBank.string = banks.BankName || 'Bank API';
            }
            
            // ✅ Restore QR Code
            if (orderState.qrData) {
                this.restoreQRCode(orderState.qrData);
            }
        }
        
        // ✅ Resume countdown nếu còn time
        if (this.fixTime > 0 && !this.interval) {
            this.startCountdown();
        }
        
        cc.log('[QiPay] Trang2 rendered with saved state');
    },
    
    // ✅ Restore QR Code từ qrData đã lưu
    restoreQRCode: function (qrData) {
        const self = this;
        
        // Show toggle button
        if (this.btnToggleQr) {
            this.btnToggleQr.node.active = true;
        }
        this.isQrVisible = true;
        this.updateToggleQrButtonText();
        
        // Check định dạng QRData
        if (qrData.indexOf('data:image') === 0 || qrData.indexOf('http') === 0 || qrData.indexOf('https') === 0) {
            // QRData là URL hoặc base64 image
            cc.loader.load({ url: qrData, type: 'png' }, function (err, tex) {
                if (err) {
                    cc.error('[QiPay] Failed to restore QR image:', err);
                    return;
                }
                self.displayQRCode(tex);
            });
        } else if (qrData.length > 20 && qrData.indexOf('0002010102') === 0) {
            // QRData là raw QR string (EMVCo format)
            var qrImageUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(qrData);
            
            cc.loader.load({ url: qrImageUrl, type: 'png' }, function (err, tex) {
                if (err) {
                    var fallbackUrl = 'https://quickchart.io/qr?text=' + encodeURIComponent(qrData) + '&size=300';
                    cc.loader.load({ url: fallbackUrl, type: 'png' }, function (err2, tex2) {
                        if (err2) {
                            cc.error('[QiPay] Failed to restore QR from string:', err2);
                            return;
                        }
                        self.displayQRCode(tex2);
                    });
                    return;
                }
                self.displayQRCode(tex);
            });
        }
    },
    
    // ✅ Tự động reset về Trang1 khi hết countdown
    autoResetToTrang1: function () {
        cc.log('[QiPay] Auto-resetting to Trang1...');
        
        // Clear state
        this.currentDepositOrder = null;
        this.clearQRCode();
        this.resetInput();
        
        // Stop countdown
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
        this.fixTime = 0;
        
        // Clear localStorage
        this.clearPaymentState();
        
        // Chuyển về Trang1
        if (this.Trang1) this.Trang1.active = true;
        if (this.Trang2) this.Trang2.active = false;
        
        // Hiển thị thông báo
        cc.PopupController.getInstance().showMessage('Lệnh nạp tiền đã hết hạn. Vui lòng tạo lệnh mới.');
    },
    
    // ✅ Đánh dấu payment FAILED khi hết countdown
    markPaymentAsFailed: function () {
        if (!this.currentDepositOrder || !this.currentDepositOrder.requestId) {
            return;
        }
        
        // TODO: Gọi API để server đánh dấu lệnh này là FAILED
        // Ví dụ: POST /api/MPay247/MarkPaymentFailed
        // Body: { RequestID: this.currentDepositOrder.requestId }
        
        cc.log('[QiPay] Marking payment as FAILED (server call not implemented yet)');
        
        // Update local state
        if (this.currentDepositOrder) {
            this.currentDepositOrder.status = 'FAILED';
        }
    },
    });
}).call(this);
