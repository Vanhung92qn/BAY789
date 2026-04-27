/**
 * Command to get MPAY247 Bank List from server
 */

(function () {
    var GetMPay247BankListCommand = cc.Class({
        extends: cc.Command,

        execute: function (controller) {
            var url = 'api/MPay247/GetBankList';

            return cc.ServerConnector.getInstance().sendRequest(cc.SubdomainName.PORTAL, url, function (response) {
                var obj = JSON.parse(response);
                
                if (obj && obj.ResponseCode === 1) {
                    return controller.onGetMPay247BankListResponse(obj);
                } else {
                    cc.log('[MPAY247] Failed to load bank list from API, using fallback');
                    return controller.onGetMPay247BankListError(obj);
                }
            });
        },
    });

    cc.GetMPay247BankListCommand = GetMPay247BankListCommand;
}).call(this);
