/**
 * Created for managing nickname state
 */

(function () {
    cc.NicknameStateController = cc.Class({
        "extends": cc.Component,
        properties: {
            hasNickname: false,
            pendingUpdate: false
        },

        statics: {
            instance: null
        },

        onLoad: function() {
            cc.NicknameStateController.instance = this;
        },

        setHasNickname: function(value) {
            this.hasNickname = value;
        },

        setPendingUpdate: function(value) {
            this.pendingUpdate = value;
        },

        checkNicknameStatus: function() {
            return {
                hasNickname: this.hasNickname,
                pendingUpdate: this.pendingUpdate
            };
        }
    });
}).call(this); 