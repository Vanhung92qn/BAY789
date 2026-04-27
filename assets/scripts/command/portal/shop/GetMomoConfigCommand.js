/**
 * Command to get Momo configuration (Min/Max amounts)
 */

(function () {
    var GetMomoConfigCommand = cc.Class({
        extends: cc.Command,

        execute: function (controller) {
            var url = 'api/Momo/GetConfig';

            return cc.ServerConnector.getInstance().sendRequest(cc.SubdomainName.PORTAL, url, function (response) {
                var obj = JSON.parse(response);
                
                if (obj && obj.ResponseCode === 1) {
                    return controller.onGetMomoConfigResponse(obj);
                } else {
                    cc.log('[MOMO] Failed to load config from API, using default');
                    return controller.onGetMomoConfigError(obj);
                }
            });
        },
    });

    cc.GetMomoConfigCommand = GetMomoConfigCommand;
}).call(this);

