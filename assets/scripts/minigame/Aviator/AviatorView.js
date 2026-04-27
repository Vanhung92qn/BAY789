// Learn cc.Class:
//  - https://docs.cocos.com/creator/manual/en/scripting/class.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

cc.Class({
    extends: cc.Component,

    properties: {
        loading: cc.Node,
        progressBar: cc.ProgressBar,
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad: function () {
        this.animation = this.node.getComponent(cc.Animation);

        //set zIndex
        this.node.zIndex = cc.Config.getInstance().getZINDEX();

        cc.AviatorController.getInstance().setAviatorView(this);

        // Initialize hub connection
        if (cc.AviatorController.getInstance().connectHubAviatorAuthorize()) {
            cc.AviatorController.getInstance().sendRequestOnHub(cc.MethodHubName.ENTER_LOBBY);
        }

        this.loading.active = true;
        this.progressBar.progress = 0;
        this.loadingProgressBar();
    },

    onEnable: function () {
        cc.AviatorController.getInstance().setIsOpen(true);
        var self = this;
        
        this.animation.play('openPopup');        
    },

    onDestroy: function () {
        cc.AviatorController.getInstance().setAviatorView(null);

        if (cc.sys.isNative) {
            cc.loader.releaseResDir('aviator/prefabs');
            cc.loader.releaseResDir('aviator/images');
        }
        cc.PopupController.getInstance().hideBusy();
    },

    resetPosition: function () {
        if (this.node.y < 40) {
            this.node.y = 50;
        }        
    },


    closeClicked: function() {
        // Set trạng thái đóng
        cc.AviatorController.getInstance().setIsOpen(false);
        // Reset controller
        cc.AviatorController.getInstance().reset();
        // Reset view reference trong controller
        cc.AviatorController.getInstance().setAviatorView(null);
    
        // Chạy animation đóng
        this.animation.play('closePopup');
        
        var self = this;
        var delay = 0.12;
        
        cc.director.getScheduler().schedule(function() {
            // Dừng animation
            self.animation.stop();
            
            // Hiển thị lobby trước
            if (cc.LoginController.getInstance().checkLogin()) {
                let lobbyView = cc.LobbyController.getInstance().lobbyView;
                if (lobbyView) {
                    lobbyView.nodeguest.active = false;
                    lobbyView.nodemanutab.active = true;
                    lobbyView.nodeLobbys.forEach(function(nodeLobby) {
                        nodeLobby.active = true;
                    });
                }
            }
            
            // Xóa node game trực tiếp
            self.node.destroy();
            
            // Reset reference trong LobbyController
            if (cc.LobbyController.getInstance().nodeAviator) {
                cc.LobbyController.getInstance().nodeAviator = null;
            }
            
        }, this, 1, 0, delay, false);
    },


    loadingProgressBar: function() {
        cc.tween(this.progressBar)
            .to(5, { progress: 1 })
            .call(() => { this.loading.active = false; })
            .start()
    },

    ThoatGame: function() {
        // Set trạng thái đóng
        cc.AviatorController.getInstance().setIsOpen(false);
        // Reset controller
        cc.AviatorController.getInstance().reset();
        // Reset view reference trong controller
        cc.AviatorController.getInstance().setAviatorView(null);
        
        // Hiển thị lobby
        if (cc.LoginController.getInstance().checkLogin()) {
            let lobbyView = cc.LobbyController.getInstance().lobbyView;
            if (lobbyView) {
                lobbyView.nodeguest.active = false;
                lobbyView.nodemanutab.active = true;
                lobbyView.nodeLobbys.forEach(function(nodeLobby) {
                    nodeLobby.active = true;
                });
            }
        }
        
        // Xóa node game trực tiếp
        this.node.destroy();
        
        // Reset reference trong LobbyController
        if (cc.LobbyController.getInstance().nodeAviator) {
            cc.LobbyController.getInstance().nodeAviator = null;
        }
    },

    // update (dt) {},
});
