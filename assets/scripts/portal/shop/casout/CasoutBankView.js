
var BrowserUtil = require('BrowserUtil');
var helper = require('Helper');
// vn1102 coder
cc.Class({
    extends: cc.Component,

    properties: {
        animationMenuBank: cc.Animation,
        moreHinhThuc: cc.Node,
        labelHinhthuc: cc.Label,
        hinhThuc: '',
        // editBank:   cc.EditBox,
        editNumber: cc.EditBox,
        editName: cc.EditBox,
        editOtp: cc.EditBox,
        // editBranch: cc.EditBox,
        editRut: cc.EditBox,
        CoinCasout: cc.Label,
        ghichu: cc.Label,
        sotienview: cc.Label,
        nodedangky: cc.Node,
        nodexacnhan: cc.Node,
        btnConfirm: cc.Button,
        lbConfirms: [cc.Label],
        audioClick: cc.AudioSource,
        audioClickRut: cc.AudioSource,
    },
    init() {
        var self = this;
        this.editboxs = [this.editNumber, this.editName, this.editRut];
        this.keyHandle = function (t) {
            return t.keyCode === cc.macro.KEY.tab ? (self.isTop() && self.changeNextFocusEditBox(),
                t.preventDefault && t.preventDefault(),
                !1) : t.keyCode === cc.macro.KEY.enter ? (BrowserUtil.focusGame(), self.onNapClick(),
                    t.preventDefault && t.preventDefault(),
                    !1) : void 0
        }
        
        // ✅ FIX: Validate input để không cho nhập ký tự đặc biệt
        if (this.editNumber) {
            this.editNumber.node.on('text-changed', this.onEditNumberChanged, this);
        }
        if (this.editName) {
            this.editName.node.on('text-changed', this.onEditNameChanged, this);
        }
    },
    
    // ✅ FIX: Filter ký tự đặc biệt cho Số tài khoản (chỉ cho phép số)
    onEditNumberChanged: function(editBox) {
        var text = editBox.string || '';
        // Chỉ cho phép số (0-9)
        var filtered = text.replace(/[^0-9]/g, '');
        if (filtered !== text) {
            editBox.string = filtered;
            cc.PopupController.getInstance().showMessage('Số tài khoản chỉ được nhập số');
        }
    },
    
    // ✅ FIX: Filter ký tự đặc biệt cho Tên tài khoản (chỉ cho phép chữ, số, dấu cách, dấu tiếng Việt)
    onEditNameChanged: function(editBox) {
        var text = editBox.string || '';
        // Cho phép: chữ cái (a-z, A-Z, tiếng Việt), số (0-9), dấu cách, dấu gạch ngang (-)
        // Không cho phép: &, <, >, |, \, /, *, ?, ", ', %, $, #, @, !, ~, `, ^, [, ], {, }, (, ), =, +, _, ., ,, ;, :, etc.
        var filtered = text.replace(/[^a-zA-Z0-9\s\-ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂưăạảấầẩẫậắằẳẵặẹẻẽềềểỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵýỷỹ]/g, '');
        if (filtered !== text) {
            editBox.string = filtered;
            cc.PopupController.getInstance().showMessage('Tên tài khoản không được chứa ký tự đặc biệt');
        }
    },
    onEnable: function () {
        cc.sys.isBrowser && this.addEvent();
        this.bankSelect = [];
        this.nodedangky.active = true;
        this.nodexacnhan.active = false;
        this.isTimerConfirm = false;
        this.timerConfirm = 0;
        this.timePerConfirm = 60;
        this.processTimeConfirm();
    },
    activeTimeConfirm: function () {
        this.isTimerConfirm = true;
        this.timerConfirm = this.timePerConfirm;
    },
    update: function (dt) {
        if (this.isTimerConfirm) {
            this.timerConfirm -= dt;

            this.processTimeConfirm();
        }
    },
    processTimeConfirm: function () {
        if (this.timerConfirm <= 0) {
            this.isTimerConfirm = false;
            this.btnConfirm.interactable = true;

            this.lbConfirms.forEach(function (lbConfirm) {
                lbConfirm.string = 'Lấy OTP';
            });
        } else {
            var self = this;
            var time = Math.round(self.timerConfirm);
            this.isTimerConfirm = true;
            this.btnConfirm.interactable = false;
            this.lbConfirms.forEach(function (lbConfirm) {
                lbConfirm.string = time;
            });
        }
    },
    onDisable: function () {
        cc.sys.isBrowser && this.removeEvent();
        this.moreHinhThuc.active = false;
        this.clean();
        
        // ✅ FIX: Remove text-changed event listeners
        if (this.editNumber) {
            this.editNumber.node.off('text-changed', this.onEditNumberChanged, this);
        }
        if (this.editName) {
            this.editName.node.off('text-changed', this.onEditNameChanged, this);
        }
    },
    toggleHinhThuc: function () {
        this.moreHinhThuc.active = !this.moreHinhThuc.active;
        this.audioClick.loop = false;
        this.audioClick.play();
    },
    hinhThucSelect: function (event, select) {
        // ✅ FIX: Check event.target và parent trước khi sử dụng
        if (!event || !event.target || !event.target.parent) {
            cc.error('[CasoutBankView] hinhThucSelect: Invalid event or target');
            return;
        }
        
        var parent = event.target.parent;
        if (!parent || !parent.children) {
            cc.error('[CasoutBankView] hinhThucSelect: Invalid parent or children');
            return;
        }
        
        parent.children.forEach(function (obj) {
            if (!obj || !obj.children || obj.children.length < 2) {
                return; // Skip invalid children
            }
            
            if (obj.name === select) {
                if (obj.children[0]) obj.children[0].active = true;
                if (obj.children[1]) {
                    var label = obj.children[1].getComponent(cc.Label);
                    if (label && this.labelHinhthuc) {
                        this.labelHinhthuc.string = label.string;
                    }
                }
                this.bankSelect = select;
            } else {
                if (obj.children[0]) obj.children[0].active = false;
            }
        }.bind(this));
        
        if (this.moreHinhThuc) {
            this.moreHinhThuc.active = false;
        }
    },
    clickruttien: function () {
        if (this.bankSelect.length == 0) {
            cc.PopupController.getInstance().showMessage('Vui lòng nhập chọn ngân hàng');
            return;
        }
        if (this.editNumber.string === '') {
            cc.PopupController.getInstance().showMessage('Vui lòng nhập Số tài khoản');
            return;
        }
        if (this.editName.string === '') {
            cc.PopupController.getInstance().showMessage('Vui lòng nhập Tên tài khoản');
            return;
        }

        if (this.editRut.string === '') {
            cc.PopupController.getInstance().showMessage('Vui lòng nhập số tiền cần rút');
            return;
        }
        this.ghichu.string = this.labelHinhthuc.string + " STK " + this.editNumber.string + " Tên TK " + this.editName.string;
        this.sotienview.string = " Số tiền rút " + helper.numberWithCommas(this.editRut.string);
        // this.nodedangky.active = false;
        // this.nodexacnhan.active = true;

        this.onSubmit()

    },
    addEvent: function () {
        cc.systemEvent.on(cc.SystemEvent.EventType.KEY_DOWN, this.onKeyDown, this);
        for (var t in this.editboxs) {
            BrowserUtil.getHTMLElementByEditBox(this.editboxs[t]).addEventListener("keydown", this.keyHandle, !1)
        }
    },
    chatbot: function () {
        cc.sys.openURL("https://t.me/CSKHBAY789FIT");
    },
    removeEvent: function () {
        for (var t in this.editboxs) {
            BrowserUtil.getHTMLElementByEditBox(this.editboxs[t]).removeEventListener("keydown", this.keyHandle, !1)
        }
        cc.systemEvent.off(cc.SystemEvent.EventType.KEY_DOWN, this.onKeyDown, this);
    },
    onKeyDown: function (event) {
        switch (event.keyCode) {
            case cc.macro.KEY.tab:
                this.isTop() && this.changeNextFocusEditBox();
                break;
            case cc.macro.KEY.enter:
                this.isTop() && this.onNapClick();
                break;
        }
    },
    changeNextFocusEditBox: function () {
        for (var t = !1, e = 0, i = this.editboxs.length; e < i; e++) {
            if (BrowserUtil.checkEditBoxFocus(this.editboxs[e])) {
                BrowserUtil.focusEditBox(this.editboxs[e]);
                t = !0;
                break
            }
        }
        !t && 0 < this.editboxs.length && BrowserUtil.focusEditBox(this.editboxs[0]);
    },
    isTop: function () {
        return !cc.RedT.inGame.notice.node.active && !cc.RedT.inGame.loading.active;
    },
    clean: function () {
        this.editRut.string = '';
    },
    onChangermoney: function (value = 0) {
        value = helper.numberWithCommas(this.editRut.string);
        this.editRut.string = value == 0 ? "" : value;
    },
    getOTPClicked: function () {
        // this.activeTimeOTPButton();
        var getOTPCommand = new cc.GetOTPCommand;
        getOTPCommand.execute(this, '', this.otpType);
        this.activeTimeConfirm();
    },
    onGetOTPResponse: function (response) {
        if (response.Message) {
            cc.PopupController.getInstance().showMessage(response.Message);
        } else {
            cc.PopupController.getInstance().showMessage('Lấy OTP thành công');
        }
    },

    onGetOTPResponseError: function (response) {
        cc.PopupController.getInstance().showMessageError(response.Message, response.ResponseCode);
    },

    onSubmit: function () {
        if (this.bankSelect.length == 0) {
            cc.PopupController.getInstance().showMessage('Vui lòng nhập chọn ngân hàng');
            return;
        }
        if (this.editNumber.string === '') {
            cc.PopupController.getInstance().showMessage('Vui lòng nhập Số tài khoản');
            return;
        }
        if (this.editName.string === '') {
            cc.PopupController.getInstance().showMessage('Vui lòng nhập Tên tài khoản');
            return;
        }
        //  if (this.editOtp.string === '') {
        //     cc.PopupController.getInstance().showMessage('Vui lòng nhập mã OTP');
        //     return;
        // }if (this.editOtp.length =! 6) {
        //     cc.PopupController.getInstance().showMessage('Vui lòng nhập chính xác mã OTP');
        //     return;
        // }

        if (this.editRut.string === '') {
            cc.PopupController.getInstance().showMessage('Vui lòng nhập số tiền cần rút');
            return;
        }
        
        // ✅ FIX: Validate và sanitize input trước khi gửi
        var soTk = (this.editNumber.string || '').trim();
        var nameTk = (this.editName.string || '').trim();
        
        // Validate Số tài khoản: chỉ số
        if (!/^[0-9]+$/.test(soTk)) {
            cc.PopupController.getInstance().showMessage('Số tài khoản chỉ được nhập số');
            return;
        }
        
        // Validate Tên tài khoản: không có ký tự đặc biệt
        if (!/^[a-zA-Z0-9\s\-ÀÁÂÃÈÉÊÌÍÒÓÔÕÙÚĂĐĨŨƠàáâãèéêìíòóôõùúăđĩũơƯĂẠẢẤẦẨẪẬẮẰẲẴẶẸẺẼỀỀỂưăạảấầẩẫậắằẳẵặẹẻẽềềểỄỆỈỊỌỎỐỒỔỖỘỚỜỞỠỢỤỦỨỪễệỉịọỏốồổỗộớờởỡợụủứừỬỮỰỲỴÝỶỸửữựỳỵýỷỹ]+$/.test(nameTk)) {
            cc.PopupController.getInstance().showMessage('Tên tài khoản không được chứa ký tự đặc biệt');
            return;
        }
        
        var magd = helper.randomString(7);
        this.VarSoTk = soTk;
        this.VarNameTk = nameTk;
        this.VarAmount = helper.getOnlyNumberInString(this.editRut.string);
        this.VarCodeValue = "RK_" + magd;
        this.VarOtp = this.editOtp.string;
        this.VarBankCode = this.VarBankName = this.labelHinhthuc.string;
        var CastoutBankChargeOut = new cc.CastoutBankChargeOut();
        CastoutBankChargeOut.execute(this);
        this.audioClickRut.loop = false;
        this.audioClickRut.play();
    },
    onCastoutBankChargeOutResponse: function (data) {
        cc.PopupController.getInstance().showMessage(data.Message);
    },
    onCastoutBankChargeOutResponseError: function (data) {
        cc.PopupController.getInstance().showMessageError(data.Message);
    },

    onTotalAmount: function () {
        let coin = this.editRut.string;
        coin = parseFloat(coin);
        this.CoinCasout.string = helper.numberWithCommas(coin);
    }
});
