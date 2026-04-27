/**
 * Created by Nofear on 3/15/2019.
 */

(function () {
    cc.TaiXiuMd5Graph100View = cc.Class({
        "extends": cc.Component,
        properties: {
            nodeParent: cc.Node,
            nodeTaiTemp: cc.Node,
            nodeXiuTemp: cc.Node,
            spacingX: 25.5, // Khoảng cách ngang giữa các cột
            spacingY: 22, // Khoảng cách dọc giữa các node
        },

        draw: function (list) {
            var countTai = 0;
            var self = this;
            var columnCount = 20; // Số cột
            var nodesPerColumn = 5; // Số node mỗi cột

            // Tính toán kích thước tổng thể của layout
            var totalWidth = (columnCount - 1) * (this.nodeTaiTemp.width + this.spacingX);
            var totalHeight = (nodesPerColumn - 1) * (this.nodeTaiTemp.height + this.spacingY);

            // Tính toán offset để căn giữa
            var offsetX = -totalWidth / 2;
            var offsetY = -totalHeight / 2;

            // Xử lý từng item trong danh sách
            list.forEach(function (item, index) {
                if (item.BetSide === cc.TaiXiuMd5BetSide.TAI) {
                    countTai++;
                    self.createNode(self.nodeTaiTemp, index, columnCount, nodesPerColumn, offsetX, offsetY);
                } else {
                    self.createNode(self.nodeXiuTemp, index, columnCount, nodesPerColumn, offsetX, offsetY);
                }
            });

            return countTai;
        },

        createNode: function (nodeTemp, index, columnCount, nodesPerColumn, offsetX, offsetY) {
            var nodeView = cc.instantiate(nodeTemp);
            nodeView.parent = this.nodeParent;

            // Tính toán vị trí cột và hàng
            var columnIndex = Math.floor(index / nodesPerColumn);
            var rowIndex = index % nodesPerColumn;

            // Đảo ngược thứ tự cột (cột 1 là cũ nhất, cột 20 là mới nhất)
            var reversedColumnIndex = columnCount - 1 - columnIndex;

            // Tính toán vị trí X (khoảng cách ngang)
            var posX = reversedColumnIndex * (nodeTemp.width + this.spacingX) + offsetX;

            // Tính toán vị trí Y dựa trên cột chẵn/lẻ
            var posY;
            if (reversedColumnIndex % 2 === 0) {
                // Cột chẵn: từ dưới lên trên
                posY = rowIndex * (nodeTemp.height + this.spacingY) + offsetY;
            } else {
                // Cột lẻ: từ trên xuống dưới
                posY = (nodesPerColumn - rowIndex - 1) * (nodeTemp.height + this.spacingY) + offsetY;
            }

            // Đặt vị trí cho node
            nodeView.setPosition(posX, posY);
        },

        resetDraw: function () {
            // Xóa tất cả các node con
            var children = this.nodeParent.children;
            for (var i = children.length - 1; i >= 0; i--) {
                this.nodeParent.removeChild(children[i]);
            }
        },
    });
}).call(this);
