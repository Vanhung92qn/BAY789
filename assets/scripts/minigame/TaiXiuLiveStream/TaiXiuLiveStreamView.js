/**
 * Created by Nofear on 6/7/2017.
 */

(function () {
    cc.TaiXiuLiveStreamView = cc.Class({
        "extends": cc.Component,
        properties: {
            nodeWebview: {
                default: null,
                type: cc.Node
            }
        },

        onLoad: function () {
            this.animation = this.node.getComponent(cc.Animation);

            //set zIndex
            this.node.zIndex = cc.Config.getInstance().getZINDEX();

            cc.TaiXiuLiveStreamController.getInstance().setTaiXiuLiveStreamView(this);

            if (cc.TaiXiuLiveStreamController.getInstance().connectHubTxAuthorize()) {
                cc.TaiXiuLiveStreamController.getInstance().sendRequestOnHub(cc.MethodHubName.ENTER_LOBBY);
            }

            // Initialize webview state
            if (this.nodeWebview) {
                this.nodeWebview.active = true;
            }
        },

        onEnable: function () {
            cc.TaiXiuLiveStreamController.getInstance().setIsOpen(true);
            var self = this;
            
            this.animation.play('openPopup');        
        },

        onDestroy: function () {
            cc.TaiXiuLiveStreamController.getInstance().setTaiXiuLiveStreamView(null);

            if (cc.sys.isNative) {
                cc.loader.releaseResDir('TaiXiuLiveStream/prefabs');
                cc.loader.releaseResDir('TaiXiuLiveStream/images');
            }
            cc.PopupController.getInstance().hideBusy();
        },

        resetPositionTX: function () {
            if (this.node.y < 40) {
                this.node.y = 50;
            }        
        },

        closeClicked: function () {
            cc.TaiXiuLiveStreamController.getInstance().setIsOpen(false);
            cc.TaiXiuLiveStreamController.getInstance().reset();

            this.animation.play('closePopup');
            var self = this;
            var delay = 0.12;
            cc.director.getScheduler().schedule(function () {
                self.animation.stop();
                cc.LobbyController.getInstance().destroyDynamicView(cc.GameId.TAIXIULIVE);
            }, this, 1, 0, delay, false);
        },

        // Toggle webview visibility
        toggleWebview: function() {
            if (this.nodeWebview) {
                this.nodeWebview.active = !this.nodeWebview.active;
            }
        },

        // Hub connection methods
        connectHubTxAuthorize: function () {
            if (cc.sys.isNative) {
                return cc.SocketController.getInstance().connectHubTxAuthorize();
            }
            return false;
        },

        disconnectAndLogout: function () {
            if (cc.sys.isNative) {
                return cc.SocketController.getInstance().disconnectAndLogout();
            }
            return false;
        },

        sendRequestOnHub: function (method, data1, data2) {
            if (cc.sys.isNative) {
                return cc.SocketController.getInstance().sendRequestOnHub(method, data1, data2);
            }
            return false;
        }
    });
}).call(this);