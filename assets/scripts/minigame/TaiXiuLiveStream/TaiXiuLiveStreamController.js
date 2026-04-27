/**
 * Created by Nofear on 6/21/2017.
 */

(function () {
    var TaiXiuLiveStreamController;

    TaiXiuLiveStreamController = (function () {
        var instance;

        function TaiXiuLiveStreamController() {

        }

        instance = void 0;

        TaiXiuLiveStreamController.getInstance = function () {
            if (instance === void 0) {
                instance = this;
            }
            return instance.prototype;
        };

        TaiXiuLiveStreamController.prototype.setTaiXiuLiveStreamView = function (taiXiuLiveStreamView) {
            return this.taiXiuLiveStreamView = taiXiuLiveStreamView;
        };

        TaiXiuLiveStreamController.prototype.setTaiXiuLiveStreamInfoView = function (taiXiuLiveStreamInfoView) {
            return this.taiXiuLiveStreamInfoView = taiXiuLiveStreamInfoView;
        };

        TaiXiuLiveStreamController.prototype.setTaiXiuLiveStreamResultView = function (taiXiuLiveStreamResultView) {
            return this.taiXiuLiveStreamResultView = taiXiuLiveStreamResultView;
        };

        TaiXiuLiveStreamController.prototype.setTaiXiuLiveStreamResultEffectView = function (taiXiuLiveStreamResultEffectView) {
            return this.taiXiuLiveStreamResultEffectView = taiXiuLiveStreamResultEffectView;
        };

        TaiXiuLiveStreamController.prototype.setTaiXiuLiveStreamInputBetView = function (taiXiuLiveStreamInputBetView) {
            return this.taiXiuLiveStreamInputBetView = taiXiuLiveStreamInputBetView;
        };

        TaiXiuLiveStreamController.prototype.setTaiXiuLiveStreamButtonView = function (taiXiuLiveStreamButtonView) {
            return this.taiXiuLiveStreamButtonView = taiXiuLiveStreamButtonView;
        };

        TaiXiuLiveStreamController.prototype.setTaiXiuLiveStreamBetView = function (taiXiuLiveStreamBetView) {
            return this.taiXiuLiveStreamBetView = taiXiuLiveStreamBetView;
        };

        TaiXiuLiveStreamController.prototype.setTaiXiuLiveStreamSessionHistoryView = function (taiXiuLiveStreamSessionHistoryView) {
            return this.taiXiuLiveStreamSessionHistoryView = taiXiuLiveStreamSessionHistoryView;
        };

        TaiXiuLiveStreamController.prototype.setIsOpen = function (isOpen) {
            return this.isOpen = isOpen;
        };

        TaiXiuLiveStreamController.prototype.getIsOpen = function () {
            return this.isOpen;
        };

        TaiXiuLiveStreamController.prototype.setSID = function (sID) {
            return this.sID = sID;
        };

        TaiXiuLiveStreamController.prototype.getSID = function () {
            return this.sID;
        };

        //RESET
        TaiXiuLiveStreamController.prototype.reset = function () {
            if (this.taiXiuLiveStreamInfoView)
                this.taiXiuLiveStreamInfoView.reset();

            if (this.taiXiuLiveStreamResultView)
                this.taiXiuLiveStreamResultView.reset();

            if (this.taiXiuLiveStreamBetView)
                this.taiXiuLiveStreamBetView.reset();

            if (this.taiXiuLiveStreamInputBetView)
                this.taiXiuLiveStreamInputBetView.reset();

            if (this.taiXiuLiveStreamResultEffectView)
                this.taiXiuLiveStreamResultEffectView.reset();
        };

        TaiXiuLiveStreamController.prototype.resetBetAndResultInfo = function () {
            if (this.taiXiuLiveStreamResultEffectView)
                this.taiXiuLiveStreamResultEffectView.reset();

            if (this.taiXiuLiveStreamResultView)
                this.taiXiuLiveStreamResultView.reset();

            if (this.taiXiuLiveStreamBetView)
                this.taiXiuLiveStreamBetView.reset();

            if (this.taiXiuLiveStreamInputBetView)
                this.taiXiuLiveStreamInputBetView.reset();
        };

        TaiXiuLiveStreamController.prototype.resetBetInfo = function () {
            if (this.taiXiuLiveStreamBetView)
                this.taiXiuLiveStreamBetView.reset();

            if (this.taiXiuLiveStreamInputBetView)
                this.taiXiuLiveStreamInputBetView.reset();
        };

        //ket noi sau khi da Login
        TaiXiuLiveStreamController.prototype.connectHubTxAuthorize = function () {
            if (this.taiXiuLiveStreamView)
                return this.taiXiuLiveStreamView.connectHubTxAuthorize();
        };

        TaiXiuLiveStreamController.prototype.disconnectAndLogout = function () {
            if (this.taiXiuLiveStreamView)
                return this.taiXiuLiveStreamView.disconnectAndLogout();
        };

        TaiXiuLiveStreamController.prototype.sendRequestOnHub = function (method, data1, data2) {
            if (this.taiXiuLiveStreamView)
                return this.taiXiuLiveStreamView.sendRequestOnHub(method, data1, data2);
        };

        //INFO VIEW
        TaiXiuLiveStreamController.prototype.updateInfoView = function (sessionInfo) {
            if (this.taiXiuLiveStreamInfoView)
                return this.taiXiuLiveStreamInfoView.updateInfo(sessionInfo);
        };

        TaiXiuLiveStreamController.prototype.updateTimerInfoView = function (time) {
            if (this.taiXiuLiveStreamInfoView)
                return this.taiXiuLiveStreamInfoView.updateTimerInfo(time);
        };

        //SESSION HISTORY VIEW
        TaiXiuLiveStreamController.prototype.updateSessionHistory = function (gameHistory) {
            if (this.taiXiuLiveStreamSessionHistoryView)
                return this.taiXiuLiveStreamSessionHistoryView.updateSessionHistory(gameHistory);
        };

        //BUTTON VIEW
        TaiXiuLiveStreamController.prototype.lightOnEvent = function () {
            if (this.taiXiuLiveStreamButtonView)
                return this.taiXiuLiveStreamButtonView.lightOnEvent();
        };

        //RESULT EFFECT VIEW
        TaiXiuLiveStreamController.prototype.playEffectWin = function (amount) {
            if (this.taiXiuLiveStreamResultEffectView)
                return this.taiXiuLiveStreamResultEffectView.playEffectWin(amount);
        };

        //BET VIEW
        TaiXiuLiveStreamController.prototype.updateBetInfoView = function (betInfo) {
            if (this.taiXiuLiveStreamBetView)
                return this.taiXiuLiveStreamBetView.updateBetInfo(betInfo);
        };

        TaiXiuLiveStreamController.prototype.getBetSide = function () {
            if (this.taiXiuLiveStreamBetView)
                return this.taiXiuLiveStreamBetView.getBetSide();
        };

        //TAI XIU LIVE STREAM VIEW
        TaiXiuLiveStreamController.prototype.resetPositionTX = function () {
            if (this.taiXiuLiveStreamView)
                return this.taiXiuLiveStreamView.resetPositionTX();
        };

        //RESULT VIEW
        TaiXiuLiveStreamController.prototype.getIsBowl = function () {
            if (this.taiXiuLiveStreamResultView)
                return this.taiXiuLiveStreamResultView.getIsBowl();
        };

        TaiXiuLiveStreamController.prototype.diceAnimFinish = function () {
            if (this.taiXiuLiveStreamResultView)
                return this.taiXiuLiveStreamResultView.diceAnimFinish();
        };

        TaiXiuLiveStreamController.prototype.updateResultView = function (sessionInfo) {
            if (this.taiXiuLiveStreamResultView)
                return this.taiXiuLiveStreamResultView.updateResult(sessionInfo);
        };

        //PROPERTY
        TaiXiuLiveStreamController.prototype.setIsNan = function (isNan) {
            return this.isNan = isNan;
        };

        TaiXiuLiveStreamController.prototype.getIsNan = function () {
            return this.isNan;
        };

        TaiXiuLiveStreamController.prototype.getSessionId = function () {
            return this.sessionId;
        };

        TaiXiuLiveStreamController.prototype.setDetailIndex = function (detailIndex) {
            return this.detailIndex = detailIndex;
        };

        TaiXiuLiveStreamController.prototype.getDetailIndex = function () {
            return this.detailIndex;
        };

        TaiXiuLiveStreamController.prototype.setGameHistory = function (gameHistory) {
            return this.gameHistory = gameHistory;
        };

        TaiXiuLiveStreamController.prototype.getGameHistory = function () {
            return this.gameHistory;
        };

        return TaiXiuLiveStreamController;

    })();

    cc.TaiXiuLiveStreamController = TaiXiuLiveStreamController;

}).call(this);
