// Learn cc.Class:
//  - https://docs.cocos.com/creator/manual/en/scripting/class.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

(function () {
    var VoltaController;

    VoltaController = (function () {
        var instance;

        function VoltaController() {}

        instance = void 0;

        VoltaController.getInstance = function () {
            if (instance === void 0) {
                instance = this;
            }
            return instance.prototype;
        };

        VoltaController.prototype.setVoltaView = function (voltaView) {
            return (this.voltaView = voltaView);
        };

        VoltaController.prototype.setVoltaInputBetView = function (voltaInputBetView) {
            return (this.voltaInputBetView = voltaInputBetView);
        };

        VoltaController.prototype.getVoltaInputBetView = function () {
            return this.voltaInputBetView;
        };

        VoltaController.prototype.setIsOpen = function (isOpen) {
            return (this.isOpen = isOpen);
        };

        VoltaController.prototype.getIsOpen = function () {
            return this.isOpen;
        };

        //RESET
        VoltaController.prototype.reset = function () {
            if (this.voltaInputBetView) this.voltaInputBetView.reset();
        };

        //PORTAL VIEW
        //ket noi sau khi da Login
        VoltaController.prototype.connectHubVoltaAuthorize = function () {
            // TODO: Implement hub connection logic
            return true;
        };

        VoltaController.prototype.sendRequestOnHub = function (method, data1, data2) {
            // TODO: Implement hub request logic
            return true;
        };

        return VoltaController;
    })();

    cc.VoltaController = VoltaController;
}).call(this);
