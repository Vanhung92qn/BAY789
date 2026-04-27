/**
 * Created by Nofear on 3/15/2019.
 * ✅ REFACTORED: 2026-01-02 - Clean structure, state management, countdown timer
 */

var helper = require('Helper');

(function () {
    cc.MomoView = cc.Class({
        "extends": cc.Component,
        properties: {
            // ========================================
            // ✅ TRANG 1 - FORM TẠO LỆNH
            // ========================================
            node1: cc.Node,                 // Form nhập số tiền (LUÔN HIỂN THỊ)
            editBoxValue: cc.EditBox,       // Input số tiền
            btnOpenAppMomo: cc.Node,        // ⚠️ Nút "Tạo lệnh nạp" (TÁCH RA KHỎI node1, ẨN khi node2 active)
            
            // ========================================
            // ✅ TRANG 2 - THÔNG TIN CHUYỂN TIỀN
            // ========================================
            node2: cc.Node,                 // Thông tin Momo + QR
            lbMoMoName: cc.Label,           // Tên chủ ví (Momo không cung cấp, hiển thị "Ví Momo")
            lbMoMoPhone: cc.Label,          // Số Momo nhận tiền
            lbMoMoContent: cc.Label,        // Nội dung chuyển khoản
            QRCODEMOMO: cc.Node,            // QR Code container
            lbCountdown: cc.Label,          // Countdown 30 phút
            // ✅ btnCreateNewOrder: KHÔNG khai báo trong properties
            //    User sẽ add Button component trong Cocos Creator và kéo thả function onCreateNewOrder
            
            // ========================================
            // ✅ ÂM THANH
            // ========================================
            audioClick: cc.AudioSource,
            audioClickNap: cc.AudioSource,
            audioErorr: cc.AudioSource
        },

        onLoad: function () {
            // ✅ Init state
            this.currentDepositOrder = null;
            this.fixTime = 0;
            this.interval = null;
            this.isProcessing = false;  // ✅ FIX: Flag để prevent duplicate requests
            
            // ✅ LocalStorage key
            this.PAYMENT_STATE_KEY = 'momo_payment_state_' + cc.LoginController.getInstance().getLoginResponse().UserID;
            
            // ✅ DEBUG: Check properties
            cc.log('[MOMO] onLoad - Checking properties...');
            cc.log('[MOMO] - btnOpenAppMomo:', this.btnOpenAppMomo ? 'OK' : 'NULL');
            cc.log('[MOMO] - node1:', this.node1 ? 'OK' : 'NULL');
            cc.log('[MOMO] - node2:', this.node2 ? 'OK' : 'NULL');
            
            // ✅ FIX: Remove event listener trước khi bind (prevent duplicate listeners)
            if (this.btnOpenAppMomo) {
                this.btnOpenAppMomo.off('click', this.openAppMomo, this);
            }
            
            // ✅ Bind button events
            if (this.btnOpenAppMomo) {
                // btnOpenAppMomo là NODE chứa button, tìm button component
                var btn = this.btnOpenAppMomo.getComponent(cc.Button);
                if (btn) {
                    this.btnOpenAppMomo.on('click', this.openAppMomo, this);
                    cc.log('[MOMO] btnOpenAppMomo event bound ✅');
                } else {
                    cc.error('[MOMO] btnOpenAppMomo không có cc.Button component! ❌');
                }
            } else {
                cc.error('[MOMO] btnOpenAppMomo property is NULL! ❌');
            }
            
            // ✅ btnCreateNewOrder: KHÔNG bind ở đây
            //    User sẽ add Button component trong Cocos Creator và kéo thả function onCreateNewOrder
            
            // ✅ Init page states - ALWAYS set node1 active first
            if (this.node1) this.node1.active = true;
            if (this.node2) this.node2.active = false;
            
            // ✅ Check localStorage NGAY từ đầu để đồng bộ UI
            var savedState = this.loadPaymentState();
            if (savedState && savedState.status === 'CREATED' && savedState.fixTime > 0) {
                // ✅ Có lệnh đang chờ → ẨN nút ngay
                cc.log('[MOMO] onLoad: Found active order, hiding btnOpenAppMomo');
                if (this.btnOpenAppMomo) this.btnOpenAppMomo.active = false;
                // Restore sẽ chạy trong onEnable()
            } else {
                // ✅ Không có lệnh → HIỆN nút
                if (this.btnOpenAppMomo) this.btnOpenAppMomo.active = true;
            }
            
            // ✅ Load config - USE HARDCODED CONFIG (API không tồn tại)
            this.min = 50000;  // 50,000 VND
            this.max = 50000000; // 50M VND
            this.rate = 1;
            cc.log('[MOMO] Using hardcoded config - Min:', this.min, 'Max:', this.max);
            
            // ✅ Removed API call to avoid 404
            // cc.PopupController.getInstance().showBusy();
            // this.getMomoConfig();
        },

        onEnable: function () {
            // ✅ node1 LUÔN active
            if (this.node1) this.node1.active = true;
            
            // ✅ Check localStorage để restore state (nếu có)
            if (!this.currentDepositOrder) {
                var savedState = this.loadPaymentState();
                if (savedState && savedState.status === 'CREATED' && savedState.fixTime > 0) {
                    cc.log('[MOMO] onEnable: Found saved state, restoring...');
                    this.restoreFromSavedState(savedState);
                    return;
                }
            }
            
            // ✅ Chưa có lệnh → Hiện btnOpenAppMomo, ẩn node2
            if (!this.currentDepositOrder) {
                this.resetInput();
                if (this.btnOpenAppMomo) this.btnOpenAppMomo.active = true;
                if (this.node2) this.node2.active = false;
                cc.log('[MOMO] onEnable: No current order, showing btnOpenAppMomo');
            } else {
                // ✅ Đã có lệnh → Giữ node2, ẨN btnOpenAppMomo
                cc.log('[MOMO] onEnable: Restoring state:', this.currentDepositOrder);
                if (this.btnOpenAppMomo) this.btnOpenAppMomo.active = false;
                this.renderNode2WithState(this.currentDepositOrder);
            }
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

        // ========================================
        // ✅ CONFIG
        // ========================================
        getMomoConfig: function () {
            var command = new cc.GetMomoConfigCommand();
            command.execute(this);
        },

        onGetMomoConfigResponse: function (response) {
            if (response && response.Data) {
                this.min = response.Data.MinAmount || 50000;  // ✅ Momo min = 50,000 VND
                this.max = response.Data.MaxAmount || 50000000;
                this.rate = response.Data.Rate || 1;
                cc.log('[MOMO] Config loaded - Min:', this.min, 'Max:', this.max, 'Rate:', this.rate);
            } else {
                this.min = 50000;  // ✅ Momo min = 50,000 VND
                this.max = 50000000;
                this.rate = 1;
                cc.log('[MOMO] Using default config');
            }
            cc.PopupController.getInstance().hideBusy();
        },

        onGetMomoConfigError: function (response) {
            cc.log('[MOMO] Config error:', response);
            this.min = 50000;  // ✅ Momo min = 50,000 VND
            this.max = 50000000;
            this.rate = 1;
            cc.PopupController.getInstance().hideBusy();
        },

        // ========================================
        // ✅ TẠO LỆNH NẠP
        // ========================================
        openAppMomo: function () {
            // ✅ FIX: Prevent duplicate requests
            if (this.isProcessing) {
                cc.log('[MOMO] Request already in progress, ignoring duplicate click');
                return;
            }
            
            // Lấy số tiền từ input
            var amountStr = cc.Tool.getInstance().removeDot(this.editBoxValue.string);
            this.VarAmount = parseInt(amountStr) || 0;
            
            cc.log('[MOMO] Validating - Amount:', this.VarAmount, 'Min:', this.min, 'Max:', this.max);
        
            // Validation
            if (this.VarAmount === 0 || this.editBoxValue.string === '') {
                cc.PopupController.getInstance().showMessage('Vui lòng nhập số tiền muốn nạp.');
                if (this.audioErorr) {
                    this.audioErorr.loop = false;
                    this.audioErorr.play();
                }
                return;
            }
            
            if (this.min && this.VarAmount < this.min) {
                cc.PopupController.getInstance().showMessage('Số tiền nạp tối thiểu là ' + cc.Tool.getInstance().formatNumber(this.min) + ' đ');
                if (this.audioErorr) {
                    this.audioErorr.loop = false;
                    this.audioErorr.play();
                }
                return;
            }
            
            if (this.max && this.VarAmount > this.max) {
                cc.PopupController.getInstance().showMessage('Số tiền nạp tối đa là ' + cc.Tool.getInstance().formatNumber(this.max) + ' đ');
                if (this.audioErorr) {
                    this.audioErorr.loop = false;
                    this.audioErorr.play();
                }
                return;
            }
        
            // ✅ FIX: Set processing flag và disable button
            this.isProcessing = true;
            this.setButtonEnabled(false);
            
            // ✅ Gọi API tạo order Momo
            this.VarOperatorID = 0;
            this.VarBankType = 3; // 3 = Momo API
            
            cc.log('[MOMO] Sending request - Amount:', this.VarAmount, 'BankType:', this.VarBankType);
            
            var Naptienbanking = new cc.Naptienbanking;
            Naptienbanking.execute(this);
            
            if (this.audioClickNap) {
                this.audioClickNap.loop = false;
                this.audioClickNap.play();
            }
        },
        
        // ✅ FIX: Helper function để enable/disable button
        setButtonEnabled: function(enabled) {
            if (this.btnOpenAppMomo) {
                var btn = this.btnOpenAppMomo.getComponent(cc.Button);
                if (btn) {
                    btn.interactable = enabled;
                    cc.log('[MOMO] Button enabled:', enabled);
                }
            }
        },

        // ========================================
        // ✅ RESPONSE TỪ API
        // ========================================
        onNaptienbankingResponse: function (data) {
            cc.log('[MOMO] Response:', JSON.stringify(data));
            
            // ✅ FIX: Reset processing flag và enable button khi có response
            this.isProcessing = false;
            this.setButtonEnabled(true);
            
            if (!data || data.ResponseCode !== 1) {
                var errorMsg = data && data.Message ? data.Message : 'Không nhận được phản hồi từ server';
                cc.PopupController.getInstance().showMessageError(errorMsg);
                return;
            }
            
            if (!data.Orders) {
                cc.PopupController.getInstance().showMessageError('Không nhận được thông tin Momo từ server');
                return;
            }

            var orders = data.Orders;
            
            // ✅ DEBUG: Log full response
            cc.log('[MOMO] Full Orders object:', JSON.stringify(orders));
            cc.log('[MOMO] orders.Banks:', orders.Banks ? JSON.stringify(orders.Banks) : 'NULL');
            
            // ✅ Validate QRData
            if (!orders.QRData || orders.QRData === '') {
                cc.PopupController.getInstance().showMessageError('Không nhận được mã QR từ server. Vui lòng thử lại.');
                cc.error('[MOMO] QRData missing from API response');
                return;
            }
            
            // ✅ PARSE QRData để lấy thông tin Momo
            // Format: 2|99|0993100249|0993100249|0993100249|0|0|50000|content|transfer_myqr
            // Index:  0| 1|    2     |    3     |    4     |5|6|  7  |   8   |      9
            var parsedMomoInfo = this.parseQRData(orders.QRData);
            cc.log('[MOMO] Parsed QRData:', parsedMomoInfo);
            
            // ✅ Hiển thị thông tin Momo
            var momoPhone = parsedMomoInfo.phone || 'N/A';
            
            if (this.lbMoMoName) {
                // ✅ Momo không cung cấp tên chủ ví, hiển thị "Ví Momo - SĐT"
                var momoName = 'Ví Momo';
                if (momoPhone && momoPhone !== 'N/A') {
                    momoName = 'Ví Momo - ' + momoPhone;
                }
                this.lbMoMoName.string = momoName;
                cc.log('[MOMO] Setting lbMoMoName:', momoName);
                if (this.lbMoMoName.node) {
                    this.lbMoMoName.node.active = true;
                }
            }
            
            if (this.lbMoMoPhone) {
                // ✅ Lấy từ parsed QRData
                this.lbMoMoPhone.string = momoPhone;
                cc.log('[MOMO] Setting lbMoMoPhone:', momoPhone);
                if (this.lbMoMoPhone.node) {
                    this.lbMoMoPhone.node.active = true;
                }
            }
            
            if (this.lbMoMoContent) {
                // ✅ Lấy từ parsed QRData hoặc orders.Content
                var content = parsedMomoInfo.content || orders.Content || orders.Message || '';
                this.lbMoMoContent.string = content;
                cc.log('[MOMO] Setting lbMoMoContent:', content);
                if (this.lbMoMoContent.node) {
                    this.lbMoMoContent.node.active = true;
                }
            }

            // ✅ Load QR Code
            const self = this;
            this.loadQRCode(orders.QRData, function() {
                // ✅ Lưu trạng thái lệnh nạp
                self.currentDepositOrder = {
                    orders: orders,
                    qrData: orders.QRData,
                    timestamp: Date.now(),
                    requestId: orders.RequestID || null,
                    status: 'CREATED'
                };

                // ✅ Start countdown timer (30 phút = 1800 giây)
                self.fixTime = 1800; // 30 minutes for Momo
                self.startCountdown();
                
                // ✅ Lưu vào localStorage
                self.savePaymentState();

                // ✅ Hiện node2, ẨN btnOpenAppMomo (node1 vẫn active)
                if (self.btnOpenAppMomo) self.btnOpenAppMomo.active = false;  // ✅ Ẩn nút
                if (self.node2) self.node2.active = true;
                
                cc.PopupController.getInstance().showMessage('Đã tạo yêu cầu nạp tiền Momo thành công!');
            });
        },

        onNaptienbankingResponseError: function (data) {
            // ✅ FIX: Reset processing flag và enable button khi có lỗi
            this.isProcessing = false;
            this.setButtonEnabled(true);
            
            cc.PopupController.getInstance().showMessageError(data.Message);
        },

        // ========================================
        // ✅ PARSE QRDATA
        // ========================================
        parseQRData: function(qrData) {
            // ✅ Format: 2|99|0993100249|0993100249|0993100249|0|0|50000|content|transfer_myqr
            // Index:    0| 1|    2     |    3     |    4     |5|6|  7  |   8   |      9
            try {
                var parts = qrData.split('|');
                if (parts.length < 9) {
                    cc.error('[MOMO] QRData format invalid, expected at least 9 parts, got:', parts.length);
                    return { phone: null, amount: null, content: null };
                }
                
                return {
                    phone: parts[2] || null,      // Số điện thoại Momo (index 2, 3, 4 đều giống nhau)
                    amount: parts[7] || null,     // Số tiền
                    content: parts[8] || null     // Nội dung chuyển
                };
            } catch (e) {
                cc.error('[MOMO] Failed to parse QRData:', e);
                return { phone: null, amount: null, content: null };
            }
        },

        // ========================================
        // ✅ QR CODE
        // ========================================
        loadQRCode: function(qrData, callback) {
            const self = this;
            
            // Check định dạng QRData
            if (qrData.indexOf('data:image') === 0 || qrData.indexOf('http') === 0 || qrData.indexOf('https') === 0) {
                // ✅ QRData là URL hoặc base64 image
                cc.log('[MOMO] QRData is image URL/base64');
                cc.loader.load({ url: qrData, type: 'png' }, function (err, tex) {
                    if (err) {
                        cc.error('[MOMO] Failed to load QR image:', err);
                        cc.PopupController.getInstance().showMessageError('Không thể tải mã QR. Vui lòng thử lại.');
                        return;
                    }
                    self.displayQRCode(tex);
                    if (callback) callback();
                });
            } else if (qrData.length > 20) {
                // ✅ QRData là raw QR string
                cc.log('[MOMO] QRData is QR string, generating image...');
                
                var qrImageUrl = 'https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=' + encodeURIComponent(qrData);
                
                cc.loader.load({ url: qrImageUrl, type: 'png' }, function (err, tex) {
                    if (err) {
                        cc.error('[MOMO] Failed to generate QR from string:', err);
                        // Fallback
                        var fallbackUrl = 'https://quickchart.io/qr?text=' + encodeURIComponent(qrData) + '&size=300';
                        cc.loader.load({ url: fallbackUrl, type: 'png' }, function (err2, tex2) {
                            if (err2) {
                                cc.error('[MOMO] Fallback QR API also failed:', err2);
                                cc.PopupController.getInstance().showMessageError('Không thể tạo mã QR. Vui lòng thử lại.');
                                return;
                            }
                            self.displayQRCode(tex2);
                            if (callback) callback();
                        });
                        return;
                    }
                    self.displayQRCode(tex);
                    if (callback) callback();
                });
            } else {
                cc.error('[MOMO] Invalid QRData format:', qrData);
                cc.PopupController.getInstance().showMessageError('Định dạng mã QR không hợp lệ. Vui lòng thử lại.');
            }
        },

        displayQRCode: function(tex) {
            if (!this.QRCODEMOMO) {
                cc.error('QRCODEMOMO node not found');
                return;
            }

            // Clear old QR
            this.QRCODEMOMO.removeAllChildren();

            var qrSpriteNode = new cc.Node('QRSprite');
            var qrSprite = qrSpriteNode.addComponent(cc.Sprite);
            qrSprite.spriteFrame = new cc.SpriteFrame(tex);
            var targetSize = 200;
            var originalSize = qrSprite.spriteFrame.getOriginalSize();
            var scale = targetSize / Math.max(originalSize.width, originalSize.height);
            qrSpriteNode.setScale(scale);
            qrSpriteNode.setPosition(0, 0);
            
            this.QRCODEMOMO.addChild(qrSpriteNode);
            qrSpriteNode.zIndex = 0;
            
            this.QRCODEMOMO.active = true;
        },

        clearQRCode: function() {
            if (this.QRCODEMOMO) {
                this.QRCODEMOMO.removeAllChildren();
                this.QRCODEMOMO.active = false;
            }
        },

        // ========================================
        // ✅ COUNTDOWN TIMER (30 PHÚT)
        // ========================================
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
                // ✅ Hết thời gian → TỰ ĐỘNG RESET VỀ NODE1
                if (this.lbCountdown) {
                    this.lbCountdown.string = '⏰ HẾT THỜI GIAN';
                }
                
                cc.log('[MOMO] Countdown expired, auto-resetting to node1');
                this.autoResetToNode1();
                return;
            }

            this.fixTime--;
            if (this.fixTime <= 0) {
                this.fixTime = 0;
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
            
            // ✅ Update countdown label
            if (this.lbCountdown) {
                this.lbCountdown.string = `⏱️ ${hh}:${mm}:${ss}`;
            }
            
            // ✅ Save state mỗi 10s
            if (this.fixTime % 10 === 0) {
                this.savePaymentState();
            }
        },

        // ========================================
        // ✅ TẠO LỆNH MỚI
        // ========================================
        onCreateNewOrder: function () {
            cc.log('[MOMO] ========================================');
            cc.log('[MOMO] onCreateNewOrder() CALLED!');
            cc.log('[MOMO] ========================================');
            
            // ✅ FIX: Reset processing flag
            this.isProcessing = false;
            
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
            
            // ✅ Hiện btnOpenAppMomo, ẩn node2 (node1 vẫn active)
            if (this.btnOpenAppMomo) {
                this.btnOpenAppMomo.active = true;
                this.setButtonEnabled(true);  // ✅ FIX: Enable button
            }
            if (this.node2) this.node2.active = false;
            
            if (this.audioClick) {
                this.audioClick.loop = false;
                this.audioClick.play();
            }
            
            cc.log('[MOMO] Reset completed: btnOpenAppMomo active, node2 hidden');
            cc.PopupController.getInstance().showMessage('Đã hủy lệnh cũ. Vui lòng tạo lệnh mới.');
        },

        autoResetToNode1: function () {
            cc.log('[MOMO] Auto-resetting to node1...');
            
            // ✅ FIX: Reset processing flag
            this.isProcessing = false;
            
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
            
            // ✅ Hiện btnOpenAppMomo, ẩn node2 (node1 vẫn active)
            if (this.btnOpenAppMomo) {
                this.btnOpenAppMomo.active = true;
                this.setButtonEnabled(true);  // ✅ FIX: Enable button
            }
            if (this.node2) this.node2.active = false;
            
            // Hiển thị thông báo
            cc.PopupController.getInstance().showMessage('Lệnh nạp tiền đã hết hạn. Vui lòng tạo lệnh mới.');
        },

        resetInput: function () {
            if (this.editBoxValue) {
                this.editBoxValue.string = '';
            }
        },

        // ========================================
        // ✅ LOCALSTORAGE STATE MANAGEMENT
        // ========================================
        savePaymentState: function () {
            if (!this.currentDepositOrder) return;
            
            var state = {
                orders: this.currentDepositOrder.orders,
                qrData: this.currentDepositOrder.qrData,
                timestamp: this.currentDepositOrder.timestamp,
                requestId: this.currentDepositOrder.requestId,
                status: this.currentDepositOrder.status,
                fixTime: this.fixTime,
                expiryTime: Date.now() + (this.fixTime * 1000)
            };
            
            try {
                cc.sys.localStorage.setItem(this.PAYMENT_STATE_KEY, JSON.stringify(state));
                cc.log('[MOMO] Payment state saved to localStorage');
            } catch (e) {
                cc.error('[MOMO] Failed to save payment state:', e);
            }
        },
        
        loadPaymentState: function () {
            try {
                var stateStr = cc.sys.localStorage.getItem(this.PAYMENT_STATE_KEY);
                if (!stateStr) return null;
                
                var state = JSON.parse(stateStr);
                
                // ✅ Check nếu đã hết hạn (30 phút)
                if (state.expiryTime && Date.now() > state.expiryTime) {
                    cc.log('[MOMO] Saved state expired, clearing...');
                    this.clearPaymentState();
                    return null;
                }
                
                // ✅ Tính lại fixTime còn lại
                if (state.expiryTime) {
                    var remainingMs = state.expiryTime - Date.now();
                    state.fixTime = Math.max(0, Math.floor(remainingMs / 1000));
                }
                
                cc.log('[MOMO] Payment state loaded from localStorage, remaining time:', state.fixTime);
                return state;
            } catch (e) {
                cc.error('[MOMO] Failed to load payment state:', e);
                return null;
            }
        },
        
        clearPaymentState: function () {
            try {
                cc.sys.localStorage.removeItem(this.PAYMENT_STATE_KEY);
                cc.log('[MOMO] Payment state cleared from localStorage');
            } catch (e) {
                cc.error('[MOMO] Failed to clear payment state:', e);
            }
        },
        
        restoreFromSavedState: function (savedState) {
            cc.log('[MOMO] Restoring from saved state...');
            
            // ✅ Restore currentDepositOrder
            this.currentDepositOrder = {
                orders: savedState.orders,
                qrData: savedState.qrData,
                timestamp: savedState.timestamp,
                requestId: savedState.requestId,
                status: savedState.status
            };
            
            // ✅ Restore fixTime
            this.fixTime = savedState.fixTime || 0;
            
            if (this.fixTime > 0) {
                // ✅ Còn time → Render node2
                this.renderNode2WithState(this.currentDepositOrder);
            } else {
                // ✅ Hết time → Reset về node1
                cc.log('[MOMO] Saved state expired, resetting to node1');
                this.autoResetToNode1();
            }
        },
        
        renderNode2WithState: function (orderState) {
            // ✅ Hiện node2, ẨN btnOpenAppMomo (node1 vẫn active)
            if (this.btnOpenAppMomo) this.btnOpenAppMomo.active = false;
            if (this.node2) this.node2.active = true;
            
            var orders = orderState.orders;
            
            if (orders) {
                // ✅ PARSE QRData để lấy thông tin Momo
                var parsedMomoInfo = { phone: null, amount: null, content: null };
                if (orderState.qrData) {
                    parsedMomoInfo = this.parseQRData(orderState.qrData);
                    cc.log('[MOMO] Restore: Parsed QRData:', parsedMomoInfo);
                }
                
                // ✅ Hiển thị thông tin Momo
                var momoPhone = parsedMomoInfo.phone || 'N/A';
                
                if (this.lbMoMoName) {
                    // ✅ Momo không cung cấp tên chủ ví, hiển thị "Ví Momo - SĐT"
                    var momoName = 'Ví Momo';
                    if (momoPhone && momoPhone !== 'N/A') {
                        momoName = 'Ví Momo - ' + momoPhone;
                    }
                    this.lbMoMoName.string = momoName;
                    if (this.lbMoMoName.node) this.lbMoMoName.node.active = true;
                }
                
                if (this.lbMoMoPhone) {
                    // ✅ Lấy từ parsed QRData
                    this.lbMoMoPhone.string = momoPhone;
                    if (this.lbMoMoPhone.node) this.lbMoMoPhone.node.active = true;
                }
                
                if (this.lbMoMoContent) {
                    // ✅ Lấy từ parsed QRData hoặc orders.Content
                    var content = parsedMomoInfo.content || orders.Content || orders.Message || '';
                    this.lbMoMoContent.string = content;
                    if (this.lbMoMoContent.node) this.lbMoMoContent.node.active = true;
                }
                
                // ✅ Restore QR Code
                if (orderState.qrData) {
                    this.loadQRCode(orderState.qrData, null);
                }
            }
            
            // ✅ Resume countdown nếu còn time
            if (this.fixTime > 0 && !this.interval) {
                this.startCountdown();
            }
            
            cc.log('[MOMO] node2 rendered with saved state');
        },

        // ========================================
        // ✅ COPY FUNCTIONS
        // ========================================
        copyMoMoAccountClicked: function () {
            if (this.audioClick) {
                this.audioClick.loop = false;
                this.audioClick.play();
            }
            if (this.lbMoMoPhone && cc.Tool.getInstance().copyToClipboard(this.lbMoMoPhone.string)) {
                cc.PopupController.getInstance().showMessage('Đã sao chép số Momo.');
            }
        },

        copyMoMoContentClicked: function () {
            if (this.audioClick) {
                this.audioClick.loop = false;
                this.audioClick.play();
            }
            if (this.lbMoMoContent && cc.Tool.getInstance().copyToClipboard(this.lbMoMoContent.string)) {
                cc.PopupController.getInstance().showMessage('Đã sao chép nội dung chuyển khoản.');
            }
        }
    });
}).call(this);
