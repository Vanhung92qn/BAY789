/**
 * Get MPAY247 Config (Min/Max amounts)
 */

(function () {
    var GetMPay247ConfigCommand;

    GetMPay247ConfigCommand = (function () {
        function GetMPay247ConfigCommand() {
        }

        GetMPay247ConfigCommand.prototype.execute = function (controller) {
            var url = 'api/MPay247/GetConfig';

            // FIX: sendRequest (không phải sendRequestGET)
            return cc.ServerConnector.getInstance().sendRequest(cc.SubdomainName.PORTAL, url, function (response) {
                var obj = JSON.parse(response);
                
                if (obj && obj.ResponseCode === 1) {
                    // Response format: { ResponseCode: 1, Data: { MinAmount, MaxAmount, Rate }, Message: "Success" }
                    return controller.onGetMPay247ConfigResponse(obj);
                } else {
                    // Fallback to default values
                    cc.log('[MPAY247] Failed to load config from API, using default');
                    return controller.onGetMPay247ConfigError(obj);
                }
            });
        };

        return GetMPay247ConfigCommand;
    })();

    cc.GetMPay247ConfigCommand = GetMPay247ConfigCommand;

}).call(this);

