/**
 * Created by Nofear on 3/15/2019.
 */

(function () {
    cc.TaiXiuGraphDice3View = cc.Class({
        "extends": cc.Component,
        properties: {
            nodeGraphics1: cc.Node,
            nodeGraphics2: cc.Node,
            nodeGraphics3: cc.Node,
            nodeDice1Temp: cc.Node,
            nodeDice2Temp: cc.Node,
            nodeDice3Temp: cc.Node,
            toggleDice1: cc.Toggle,
            toggleDice2: cc.Toggle,
            toggleDice3: cc.Toggle,

            colorDice1: cc.Color,
            colorDice2: cc.Color,
            colorDice3: cc.Color,
            spriteDice: [cc.SpriteFrame], // 0: DICE 1, 1: DICE 2, 2: DICE 3
        },

        onLoad: function () {
            this.rootPosX = 0; //toa do goc
            this.rootPosY = -90; //toa do goc
            this.spaceX = 47;
            this.spaceY = 37;

            this.maxItemPerCol = 5;
            this.maxGames = 21; // Giới hạn số lượng ván hiển thị

            this.minSum = 1;
            this.maxSum = 6;

            this.circleRadian = 8;// Bán kính của hình tròn là 8

            var lineWidth = 3;// Độ dày của đường kẻ

            this.spacePoint = (this.spaceY * this.maxItemPerCol) / (this.maxSum - this.minSum);

            this.drawing1 = this.nodeGraphics1.getComponent(cc.Graphics);
            this.drawing1.lineWidth = lineWidth;
            this.drawing1.strokeColor = this.colorDice1;
            this.drawing1.fillColor = this.colorDice1;

            this.drawing2 = this.nodeGraphics2.getComponent(cc.Graphics);
            this.drawing2.lineWidth = lineWidth;
            this.drawing2.strokeColor = this.colorDice2;
            this.drawing2.fillColor = this.colorDice2;

            this.drawing3 = this.nodeGraphics3.getComponent(cc.Graphics);
            this.drawing3.lineWidth = lineWidth;
            this.drawing3.strokeColor = this.colorDice3;
            this.drawing3.fillColor = this.colorDice3;

            // Create sprite nodes for each dice
            this.dice1Sprites = [];
            this.dice2Sprites = [];
            this.dice3Sprites = [];
        },

        draw: function (list) {
            // Giới hạn số lượng ván hiển thị
            var limitedList = list.slice(0, this.maxGames);
            this.cacheList = limitedList;

            this.drawDice1(limitedList);
            this.drawDice2(limitedList);
            this.drawDice3(limitedList);
        },

        drawDice1: function (list) {
            var self = this;
            self.drawPoints = [];
            var index = 0;

            // Clear existing sprites
            this.dice1Sprites.forEach(sprite => sprite.node.destroy());
            this.dice1Sprites = [];

            list.forEach(function (item) {
                self.createNode(self.drawing1, item.FirstDice, index);
                self.createSpriteDice(item.FirstDice, index, 1);
                index++;
            });	
            this.strokeLine(self.drawing1);
        },

        drawDice2: function (list) {
            var self = this;
            self.drawPoints = [];
            var index = 0;

            // Clear existing sprites
            this.dice2Sprites.forEach(sprite => sprite.node.destroy());
            this.dice2Sprites = [];

            list.forEach(function (item) {
                self.createNode(self.drawing2, item.SecondDice, index);
                self.createSpriteDice(item.SecondDice, index, 2);
                index++;
            });

            self.strokeLine(self.drawing2);
        },

        drawDice3: function (list) {
            var self = this;
            self.drawPoints = [];
            var index = 0;

            // Clear existing sprites
            this.dice3Sprites.forEach(sprite => sprite.node.destroy());
            this.dice3Sprites = [];

            list.forEach(function (item) {
                self.createNode(self.drawing3, item.ThirdDice, index);
                self.createSpriteDice(item.ThirdDice, index, 3);
                index++;
            });

            self.strokeLine(self.drawing3);
        },

        createNode: function (drawing, dice, colIndex) {
            //toa do X
            var posX = this.rootPosX - (colIndex * this.spaceX);
            //toa do Y
            var posY = this.rootPosY + (dice - this.minSum) * this.spacePoint;

            //di chuyen den doan goc
            if (colIndex === 0) {
                drawing.moveTo(posX, posY);
            }

            this.drawPoints.push(cc.v2(posX, posY));
        },

        createSpriteDice: function (dice, colIndex, diceNumber) {
            var posX = this.rootPosX - (colIndex * this.spaceX);
            var posY = this.rootPosY + (dice - this.minSum) * this.spacePoint;

            // Create new sprite node
            var spriteNode = new cc.Node();
            var sprite = spriteNode.addComponent(cc.Sprite);
            
            // Set sprite frame based on dice number (0: DICE 1, 1: DICE 2, 2: DICE 3)
            sprite.spriteFrame = this.spriteDice[diceNumber - 1];
            
            // Set position
            spriteNode.setPosition(posX, posY);
            
            // Add to appropriate parent node
            if (diceNumber === 1) {
                this.nodeGraphics1.addChild(spriteNode);
                this.dice1Sprites.push(sprite);
            } else if (diceNumber === 2) {
                this.nodeGraphics2.addChild(spriteNode);
                this.dice2Sprites.push(sprite);
            } else if (diceNumber === 3) {
                this.nodeGraphics3.addChild(spriteNode);
                this.dice3Sprites.push(sprite);
            }
        },

        strokeLine: function (drawing) {
            var self = this;
            var index = 0;
            this.drawPoints.forEach(function (point) {
                drawing.lineTo(point.x, point.y);
                drawing.stroke();
                drawing.moveTo(point.x, point.y);
                index++;
            });
        },

        resetDraw: function () {
            this.drawing1.clear();
            this.drawing2.clear();
            this.drawing3.clear();
            
            // Clear all sprite nodes
            this.dice1Sprites.forEach(sprite => sprite.node.destroy());
            this.dice2Sprites.forEach(sprite => sprite.node.destroy());
            this.dice3Sprites.forEach(sprite => sprite.node.destroy());
            
            this.dice1Sprites = [];
            this.dice2Sprites = [];
            this.dice3Sprites = [];
        },

        toggleDrawDice1Clicked: function () {
            if (!this.toggleDice1.isChecked) {
                this.drawing1.clear();
                this.dice1Sprites.forEach(sprite => sprite.node.active = false);
            } else {
                this.drawDice1(this.cacheList);
                this.dice1Sprites.forEach(sprite => sprite.node.active = true);
            }
        },

        toggleDrawDice2Clicked: function () {
            if (!this.toggleDice2.isChecked) {
                this.drawing2.clear();
                this.dice2Sprites.forEach(sprite => sprite.node.active = false);
            } else {
                this.drawDice2(this.cacheList);
                this.dice2Sprites.forEach(sprite => sprite.node.active = true);
            }
        },

        toggleDrawDice3Clicked: function () {
            if (!this.toggleDice3.isChecked) {
                this.drawing3.clear();
                this.dice3Sprites.forEach(sprite => sprite.node.active = false);
            } else {
                this.drawDice3(this.cacheList);
                this.dice3Sprites.forEach(sprite => sprite.node.active = true);
            }
        },
    });
}).call(this);
