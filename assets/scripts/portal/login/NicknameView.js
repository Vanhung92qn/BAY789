/**
 * Created by Nofear on 3/14/2019.
 */

var netConfig = require('NetConfig');

(function () {
    cc.NicknameView = cc.Class({
        "extends": cc.Component,
        properties: {
            nodeNickname: cc.Node,
            editBoxNickname: cc.EditBox,
            animation: cc.Animation,

          // lbError: cc.Label,

            //KingViet
            animationMenuNation: cc.Animation,
            lbNation: cc.Label,
            spriteNation: cc.Sprite,
        },

        // use this for initialization
        onLoad: function () {
            cc.LoginController.getInstance().setNicknameView(this);
        },

        onEnable: function () {
            this.editBoxNickname.string = '';
           // this.lbError.string = '';

            if (cc.Config.getInstance().getDomainVK().includes(netConfig.HOST)) {
                var index = cc.Config.getInstance().getIndexByNation(0);

                if (this.gameAssets === undefined) {
                    this.gameAssets = cc.LobbyController.getInstance().getGameAssets();
                }

                this.spriteNation.spriteFrame = this.gameAssets.sfNations[index];
                this.lbNation.string = 'Chọn quốc gia';
            }
        },

        showNickname: function (enable) {
            this.nodeNickname.active = enable;
            if (enable) {
                // Lấy LobbyView instance
                var lobbyView = cc.LobbyController.getInstance().lobbyView;
                
                // Debug để kiểm tra
                console.log("LobbyView:", lobbyView);
                if (lobbyView) {
                    console.log("NodeGuest from Lobby:", lobbyView.nodeguest);
                    
                    // Ẩn nodeguest của LobbyView
                    if (lobbyView.nodeguest) {
                        lobbyView.nodeguest.active = false;
                        console.log("Đã ẩn nodeguest từ LobbyView");
                    }
                }
                
                // Ẩn các view khác
                cc.LoginController.getInstance().showLogin(false);
                cc.LoginController.getInstance().showRegister(false);
                
                this.animation.play('openPopup');
            } else {
                // Khi tắt nickname view, khôi phục lại nodeguest
                var lobbyView = cc.LobbyController.getInstance().lobbyView;
                if (lobbyView && lobbyView.nodeguest) {
                    lobbyView.nodeguest.active = true;
                }
            }
        },

        backClicked: function () {
            this.animation.play('closePopup');
            var self = this;
            var delay = 0.12;
            cc.director.getScheduler().schedule(function () {
                self.animation.stop();
                self.showNickname(false);
            }, this, 1, 0, delay, false);
        },

        //Response
        // onLoginResponse: function (response) {
        //     console.log("[DEBUG] Starting onLoginResponse");
        //     this._loginResponse = response;
            
        //     let lobbyView = cc.LobbyController.getInstance().lobbyView;
        //     console.log("[DEBUG] LobbyView instance:", lobbyView ? "Found" : "Not found");
            
        //     if (lobbyView) {
        //         console.log("[DEBUG] LoadingTransition exists:", !!lobbyView.loadingTransition);
                
        //         if (!lobbyView.loadingTransition) {
        //             console.log("[DEBUG] Initializing LoadingTransition");
        //             lobbyView._initLoadingTransition();
        //         }
                
        //         console.log("[DEBUG] Showing MainGame with Loading");
        //         lobbyView.showMainGameWithLoading();
                
        //         console.log("[DEBUG] Setting up LOADING_COMPLETE listener");
        //         lobbyView.loadingTransition.once('LOADING_COMPLETE', function() {
        //             console.log("[DEBUG] LOADING_COMPLETE event received");
                    
        //             if (this._loginResponse.Token) {
        //                 console.log("[DEBUG] Setting token");
        //                 cc.ServerConnector.getInstance().setToken(this._loginResponse.Token);
        //             }
                    
        //             console.log("[DEBUG] Setting account info");
        //             cc.LoginController.getInstance().setLoginResponse(this._loginResponse.AccountInfo);
        //             cc.LoginController.getInstance().setNextVPResponse(this._loginResponse.NextVIP);
        //             cc.LoginController.getInstance().setNickname(this._loginResponse.AccountInfo.AccountName);
        //             cc.LoginController.getInstance().setUserId(this._loginResponse.AccountInfo.AccountID);
        //             cc.LoginController.getInstance().setTopVPResponse(this._loginResponse.TopVP);

        //             if (this._loginResponse.AccountInfo.AccountName === null) {
        //                 console.log("[DEBUG] Account name is null, showing nickname screen");
        //                 cc.LoginController.getInstance().showNickname(true);
        //             } else if (this._loginResponse.AccountInfo.AuthenType === 1) {
        //                 console.log("[DEBUG] Showing OTP screen");
        //                 cc.LoginController.getInstance().showOTP(true);
        //             } else {
        //                 console.log("[DEBUG] Proceeding to main game");
        //                 var getAccountInfoCommand = new cc.GetAccountInfoCommand;
        //                 getAccountInfoCommand.execute(this);
        //                 cc.LobbyController.getInstance().destroyLoginView();
        //             }
        //         }.bind(this));
        //     } else {
        //         console.error("[DEBUG] LobbyView not found, cannot show loading transition");
        //     }
        // },

        onUpdateNicknameResponse: function(response) {
            //set token lai sau khi update NickName
            if (response.Token) {
                // console.log('onUpdateNicknameResponse zoo: '  + response.Token);
                cc.ServerConnector.getInstance().setToken(response.Token);
            }

            cc.LoginController.getInstance().setLoginResponse(response.AccountInfo);
            cc.LoginController.getInstance().setNextVPResponse(response.NextVIP);
            cc.LobbyController.getInstance().loginSuccess();
            cc.LobbyController.getInstance().destroyLoginView();
            cc.PopupController.getInstance().showMessage(response.Message, response.ResponseCode);
            //========
            cc.DDNA.getInstance().updateAccountName();
        },

        onUpdateNicknameResponseError: function(response) {
           // this.lbError.string = response.Message;
		    cc.PopupController.getInstance().showMessage(response.Message);
        },

        selectNationEvent: function(event, data) {
            var index = cc.Config.getInstance().getIndexByNation(data.toString());

            if (this.gameAssets === undefined) {
                this.gameAssets = cc.LobbyController.getInstance().getGameAssets();
            }

            this.spriteNation.spriteFrame = this.gameAssets.sfNations[index];

            this.nationCode = data.toString();

            var nationStr = cc.Config.getInstance().getNationByNationCode(data.toString());

            this.lbNation.string = nationStr;
            this.animationMenuNation.play('hideDropdownMenu');
        },

        //Click
        openMenuNationClicked: function () {
            this.animationMenuNation.play('showDropdownMenu');
        },

        hideMenuNationClicked: function () {
            this.animationMenuNation.play('hideDropdownMenu');
        },

        //Click
        updateClicked: function () {
           // this.lbError.string = '';
            this.nickname = this.editBoxNickname.string;

            if (cc.Config.getInstance().getDomainVK().includes(netConfig.HOST)) {
                if (this.lbNation.string === 'Chọn quốc gia') {
                    //this.lbError.string = 'Vui lòng chọn quốc gia';
					 cc.PopupController.getInstance().showMessage('Chọn quốc gia');
                    return;
                }
            }

            if (this.nickname === '') {
                //this.lbError.string = 'Vui lòng nhập tên nhân vật';
				 cc.PopupController.getInstance().showMessage('Vui lòng nhập tên nhân vật');
                return;
            }

            var updateNicknameCommand = new cc.UpdateNicknameCommand;
            updateNicknameCommand.execute(this);
        },
    });
}).call(this);
