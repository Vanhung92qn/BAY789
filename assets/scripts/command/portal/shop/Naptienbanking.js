/**
 * Created by Nofear on 3/19/2019.
 */

(function () {
    var Naptienbanking;

    Naptienbanking = (function () {
        function Naptienbanking() {
        }

        Naptienbanking.prototype.execute = function (controller) {
            var url = 'api/BankCharge/CreateBuyOrders';
           
            var params = JSON.stringify({
                Amount: controller.VarAmount,           // Số tiền nạp
                OperatorID: controller.VarOperatorID || 0,  // ID ngân hàng (chỉ dùng cho Bank Tay)
                BankType: controller.VarBankType || 1    // 1 = Bank Tay, 2 = Bank API (MPAY247)
                // ✅ MPAY247 tự động chọn ngân hàng - không cần BankCode
            });

            cc.log('[Naptienbanking] Request:', params);

            cc.PopupController.getInstance().showBusy();
            return cc.ServerConnector.getInstance().sendRequestPOST(cc.SubdomainName.PORTAL, url, params, function (response) {
                var obj = JSON.parse(response);
                cc.log('[Naptienbanking] Response:', JSON.stringify(obj));
                cc.PopupController.getInstance().hideBusy();
                if (obj.ResponseCode === 1) {
                    return controller.onNaptienbankingResponse(obj);
                } else {
                    return controller.onNaptienbankingResponseError(obj);
                }
            });
        };
        return Naptienbanking;

    })();
    cc.Naptienbanking = Naptienbanking;

}).call(this);
