/**
 * Created by Nofear on 6/21/2017.
 */

(function () {
    var AviatorController;

    AviatorController = (function () {
        var instance;

        function AviatorController() {}

        instance = void 0;

        AviatorController.getInstance = function () {
            if (instance === void 0) {
                instance = this;
            }
            return instance.prototype;
        };

        AviatorController.prototype.setAviatorView = function (aviatorView) {
            return (this.aviatorView = aviatorView);
        };

        AviatorController.prototype.setAviatorInputBetView = function (aviatorInputBetView) {
            return (this.aviatorInputBetView = aviatorInputBetView);
        };

        AviatorController.prototype.getAviatorInputBetView = function () {
            return this.aviatorInputBetView;
        };

        AviatorController.prototype.setIsOpen = function (isOpen) {
            return (this.isOpen = isOpen);
        };

        AviatorController.prototype.getIsOpen = function () {
            return this.isOpen;
        };

        //RESET
        AviatorController.prototype.reset = function () {
            if (this.aviatorInputBetView) this.aviatorInputBetView.reset();
        };

        //PORTAL VIEW
        //ket noi sau khi da Login
        AviatorController.prototype.connectHubAviatorAuthorize = function () {
            // TODO: Implement hub connection logic
            return true;
        };

        AviatorController.prototype.sendRequestOnHub = function (method, data1, data2) {
            // TODO: Implement hub request logic
            return true;
        };

        return AviatorController;
    })();

    cc.AviatorController = AviatorController;
}).call(this); 