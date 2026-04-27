/**
 * Created by Nofear on 3/14/2019.
 */

var netConfig = require('NetConfig');

(function () {
    cc.RegisterView = cc.Class({
        "extends": cc.Component,
        properties: {
            nodeRegister: cc.Node,
            editBoxUsername: cc.EditBox,
            editBoxPassword: cc.EditBox,
            editBoxRePassword: cc.EditBox,

            editBoxPhoneNumber: cc.EditBox, //#KingViet

            editBoxCode: cc.EditBox,

           // lbError: cc.Label,
            imageUrlCaptcha: cc.ImageUrl,

            // Hint mau ky tu can nhap (response[2] tu server: "Hay nhap ky tu mau den/do/xanh")
            lbCaptchaInstruction: {
                default: null,
                type: cc.Label,
            },

            animationMenuNation: cc.Animation, //#KingViet
            lbNation: cc.Label, //#KingViet
            spriteNation: cc.Sprite,
        },

        // use this for initialization
        onLoad: function () {
            cc.LoginController.getInstance().setRegisterView(this);
        },

        onEnable: function () {
           // this.lbError.string = '';
            this.editBoxUsername.string = '';

         

            this.editBoxPassword.string = '';
            this.editBoxRePassword.string = '';

           
            this.IsLanding = false;
        },

        getCaptcha: function () {
            var getCaptchaCommand = new cc.GetCaptchaCommand;
            getCaptchaCommand.execute(this);
        },

        showRegister: function (enable) {
            this.nodeRegister.active = enable;
            if (enable) {
                this.getCaptcha();
                var tool = cc.Tool.getInstance();
                if (tool.getItem('@isLanding') !== null) {
                    if (tool.getItem('@isLanding') === 'true') {
                        this.editBoxUsername.string = tool.getItem('@usernameRegis').toString();
                        this.editBoxPassword.string = tool.getItem('@passwordRegis').toString();
                        this.editBoxRePassword.string = tool.getItem('@rePasswordRegis').toString();
                        this.IsLanding = true;
                    }
                }
            }
        },

        backClicked: function () {
            this.showRegister(false);
            cc.LoginController.getInstance().showLogin(true);
        },

        //Response
        onGetCaptchaResponse: function (response) {
            this.imageUrlCaptcha.get('data:image/png;base64,' + cc.Tool.getInstance().removeStr(response[1], '\r\n'));
            if (this.lbCaptchaInstruction) {
                this.lbCaptchaInstruction.string = (response[2] && response[2].length > 0) ? response[2] : '';
            }
        },

        onRegisterResponse: function (response) {
            //se set Access Token o day -> de update duoc nick name luon
            if (response.Token) {
                cc.ServerConnector.getInstance().setToken(response.Token);
            }

            cc.LoginController.getInstance().setUserId(response.AccountInfo.AccountID);

            // Ẩn giao diện login và đăng ký
            cc.LoginController.getInstance().showLogin(false);
            cc.LoginController.getInstance().showRegister(false);

            // Hiển thị loading transition trước khi hiện màn hình đặt nickname
            let lobbyView = cc.LobbyController.getInstance().lobbyView;
            if (lobbyView) {
                console.log("[DEBUG] Đang hiển thị loading transition sau đăng ký");
                lobbyView.showLoadingTransition();
                
                // Đợi loading hoàn thành rồi mới hiện màn hình đặt nickname
                lobbyView.loadingTransition.once('LOADING_COMPLETE', function() {
                    console.log("[DEBUG] Loading hoàn thành, đang hiển thị màn hình đặt nickname");
                    cc.LoginController.getInstance().showNickname(true);
                });
            } else {
                console.error("[DEBUG] Không tìm thấy LobbyView");
                cc.LoginController.getInstance().showNickname(true);
            }
        },

        selectNationEvent: function(event, data) {
            var index = cc.Config.getInstance().getIndexByNation(data.toString());

            if (this.gameAssets === undefined) {
                this.gameAssets = cc.LobbyController.getInstance().getGameAssets();
            }

            this.spriteNation.spriteFrame = this.gameAssets.sfNations[index];

            this.nationCode = data.toString();
            this.lbNation.string = '+' + data.toString();
            this.animationMenuNation.play('hideDropdownMenu');
        },

        //Click
        openMenuNationClicked: function () {
            this.animationMenuNation.play('showDropdownMenu');
        },

        hideMenuNationClicked: function () {
            this.animationMenuNation.play('hideDropdownMenu');
        },

        createAccountClicked: function () {
            //this.lbError.string = '';
            this.username = this.editBoxUsername.string;
            this.password = this.editBoxPassword.string;
            this.rePassword = this.editBoxRePassword.string;
            this.captcha = this.editBoxCode.string;

            if (this.username === '') {
               // this.lbError.string = 'Vui lòng nhập tên tài khoản';
			   cc.PopupController.getInstance().showMessage('Vui lòng nhập tên tài khoản');
                return;
            }

            if (this.password === '') {
				cc.PopupController.getInstance().showMessage('Vui lòng nhập mật khẩu');
               // this.lbError.string = 'Vui lòng nhập mật khẩu';
                return;
            }

            if (this.rePassword === '') {
				cc.PopupController.getInstance().showMessage('Vui lòng nhập lại mật khẩu');
               // this.lbError.string = 'Nhập lại mật khẩu không khớp';
                return;
            }
			 if (this.rePassword !== this.password) {
				cc.PopupController.getInstance().showMessage('Nhập lại mật khẩu không chính xác');
               // this.lbError.string = 'Nhập lại mật khẩu không khớp';
                return;
            }
            if (this.captcha === '') {
				cc.PopupController.getInstance().showMessage('Vui lòng nhập mã Captcha');
               // this.lbError.string = 'Vui lòng nhập mã xác nhận';
                return;
            }

            cc.Tool.getInstance().setItem('@isLanding', false);

            var registerCommand = new cc.RegisterCommand;
            registerCommand.execute(this);
        },

        refreshCaptchaClicked: function () {
            this.getCaptcha();
        },

       
    });
}).call(this);
