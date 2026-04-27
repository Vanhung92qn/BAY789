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
        webview: cc.WebView,
    },

    // LIFE-CYCLE CALLBACKS:

    onLoad: function () {
        this.animation = this.node.getComponent(cc.Animation);

        //set zIndex
        this.node.zIndex = cc.Config.getInstance().getZINDEX();

        cc.VoltaController.getInstance().setVoltaView(this);

        // Ẩn webview khi bắt đầu loading
        if (this.webview) {
            this.webview.node.active = false;
        }

        this.loading.active = true;
        this.progressBar.progress = 0;
        this.loadingProgressBar();
    },

    onEnable: function () {
        cc.VoltaController.getInstance().setIsOpen(true);
        var self = this;
        
        this.animation.play('openPopup');        
    },

    onDestroy: function () {
        cc.VoltaController.getInstance().setVoltaView(null);

        if (cc.sys.isNative) {
            cc.loader.releaseResDir('volta/prefabs');
            cc.loader.releaseResDir('volta/images');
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
        cc.VoltaController.getInstance().setIsOpen(false);
        // Reset controller
        cc.VoltaController.getInstance().reset();
        // Reset view reference trong controller
        cc.VoltaController.getInstance().setVoltaView(null);
    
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
            
            // Ẩn webview trước khi destroy node
            if (self.webview) {
                self.webview.node.active = false;
            }
            
            // Thay vì destroy node, chúng ta sẽ ẩn nó
            self.node.active = false;
            
            // Reset reference trong LobbyController
            if (cc.LobbyController.getInstance().nodeVolta) {
                cc.LobbyController.getInstance().nodeVolta = null;
            }
            
        }, this, 1, 0, delay, false);
    },

    loadingProgressBar: function() {
        cc.tween(this.progressBar)
            .to(5, { progress: 1 })
            .call(() => { 
                this.loading.active = false;
                // Hiện webview sau khi loading hoàn thành
                if (this.webview) {
                    this.webview.node.active = true;
                }
                // Khởi tạo webview sau khi loading hoàn thành
                this.initializeWebView();
            })
            .start()
    },

    // Thêm phương thức khởi tạo webview
    initializeWebView: function() {
        // Khởi tạo webview ở đây
        if (cc.VoltaController.getInstance().connectHubVoltaAuthorize()) {
            cc.VoltaController.getInstance().sendRequestOnHub(cc.MethodHubName.ENTER_LOBBY);
        }
    },

    ThoatGame: function() {
        // Set trạng thái đóng
        cc.VoltaController.getInstance().setIsOpen(false);
        // Reset controller
        cc.VoltaController.getInstance().reset();
        // Reset view reference trong controller
        cc.VoltaController.getInstance().setVoltaView(null);
        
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
        
        // Thay vì destroy node, chúng ta sẽ ẩn nó
        this.node.active = false;
        
        // Reset reference trong LobbyController
        if (cc.LobbyController.getInstance().nodeVolta) {
            cc.LobbyController.getInstance().nodeVolta = null;
        }
    },

    // Thêm phương thức để khởi tạo lại game
    reinitialize: function() {
        // Reset các giá trị
        this.loading.active = true;
        this.progressBar.progress = 0;
        
        // Khởi tạo lại controller
        cc.VoltaController.getInstance().setVoltaView(this);
        cc.VoltaController.getInstance().setIsOpen(true);
        
        // Kết nối lại hub
        if (cc.VoltaController.getInstance().connectHubVoltaAuthorize()) {
            cc.VoltaController.getInstance().sendRequestOnHub(cc.MethodHubName.ENTER_LOBBY);
        }
        
        // Chạy lại loading
        this.loadingProgressBar();
        
        // Chạy animation mở
        this.animation.play('openPopup');
    }
});
