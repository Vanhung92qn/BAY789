
(function () {
    cc.SizeBg = cc.Class({
        "extends": cc.Component,
        properties: {

        },

        start: function () {
let visibleSize = cc.view.getVisibleSize();
let baseWidth = 1561;
let baseHeight = 732;
let baseRatio = baseWidth / baseHeight;
let currentRatio = visibleSize.width / visibleSize.height;

if (currentRatio >= baseRatio) {
    // Nếu màn hình hiện tại rộng hơn: giữ nguyên chiều rộng, tính lại chiều cao
    this.node.width = visibleSize.width;
    this.node.height = visibleSize.width / baseRatio;
} else {
    // Nếu màn hình hiện tại cao hơn: giữ nguyên chiều cao, tính lại chiều rộng
    this.node.height = visibleSize.height;
    this.node.width = visibleSize.height * baseRatio;
}
},

});
}).call(this);