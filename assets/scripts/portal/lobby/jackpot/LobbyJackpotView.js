/**
 * Created by Nofear on 6/7/2017.
 */

var portalConfig = require('PortalConfig');

(function () {
    cc.LobbyJackpotView = cc.Class({
        "extends": cc.Component,
        properties: {
            lbiEgypts: [cc.LabelIncrement],
            lbiThreeKingdoms: [cc.LabelIncrement],
            lbiAquariums: [cc.LabelIncrement],
            lbiDragonBalls: [cc.LabelIncrement],
            lbiBumBums: [cc.LabelIncrement],
            lbiCowboys: [cc.LabelIncrement],

            lbiMiniPokers: [cc.LabelIncrement],
            lbi777s: [cc.LabelIncrement],
            lbiBlockBusters: [cc.LabelIncrement],

            lbiShootFishs: [cc.LabelIncrement],

            // New games with fake jackpot
            lbiLinhChauAtTy: [cc.LabelIncrement],
            lbiHoatThoaiNgoKhong: [cc.LabelIncrement],
            lbiMeoTaiLoc: [cc.LabelIncrement],
            lbiSacXuanChotet: [cc.LabelIncrement],
            lbiAnKheTraVang: [cc.LabelIncrement],
            lbiKhoTangLongNgu: [cc.LabelIncrement],
            lbiCungHuyPhatTai: [cc.LabelIncrement],
            lbiPharaong: [cc.LabelIncrement],
            
            // Single jackpot games
            lbiTaixiuLIVE: cc.LabelIncrement,
            lbiAviator: cc.LabelIncrement,
        },

        onLoad: function () {
            this.mount = 0;
            cc.LobbyJackpotController.getInstance().setLobbyJackpotView(this);

            // Khởi tạo giá trị ban đầu cho các Label
            this.initializeJackpotLabels();

            this.getJackpot();
            this.isPauseUpdateJackpot = false;
            cc.director.getScheduler().schedule(this.getJackpot, this, portalConfig.TIME_GET_JACKPOT, cc.macro.REPEAT_FOREVER, 0, this.isPauseUpdateJackpot);

            // Bắt đầu animation fake jackpot
            this.startFakeJackpotAnimation();
        },

        // Thêm hàm khởi tạo giá trị ban đầu
        initializeJackpotLabels: function() {
            // Khởi tạo giá trị cho LinhChauAtTy
            if (this.lbiLinhChauAtTy && this.lbiLinhChauAtTy.length > 0) {
                this.lbiLinhChauAtTy[0].setValue(1500000);
                this.lbiLinhChauAtTy[1].setValue(7500000);
                this.lbiLinhChauAtTy[2].setValue(15000000);
            }

            // Khởi tạo giá trị cho HoatThoaiNgoKhong
            if (this.lbiHoatThoaiNgoKhong && this.lbiHoatThoaiNgoKhong.length > 0) {
                this.lbiHoatThoaiNgoKhong[0].setValue(2000000);
                this.lbiHoatThoaiNgoKhong[1].setValue(10000000);
                this.lbiHoatThoaiNgoKhong[2].setValue(20000000);
            }

            // Khởi tạo giá trị cho MeoTaiLoc
            if (this.lbiMeoTaiLoc && this.lbiMeoTaiLoc.length > 0) {
                this.lbiMeoTaiLoc[0].setValue(1800000);
                this.lbiMeoTaiLoc[1].setValue(9000000);
                this.lbiMeoTaiLoc[2].setValue(18000000);
            }

            // Khởi tạo giá trị cho SacXuanChotet
            if (this.lbiSacXuanChotet && this.lbiSacXuanChotet.length > 0) {
                this.lbiSacXuanChotet[0].setValue(2500000);
                this.lbiSacXuanChotet[1].setValue(12500000);
                this.lbiSacXuanChotet[2].setValue(25000000);
            }

            // Khởi tạo giá trị cho AnKheTraVang
            if (this.lbiAnKheTraVang && this.lbiAnKheTraVang.length > 0) {
                this.lbiAnKheTraVang[0].setValue(2200000);
                this.lbiAnKheTraVang[1].setValue(11000000);
                this.lbiAnKheTraVang[2].setValue(22000000);
            }

            // Khởi tạo giá trị cho KhoTangLongNgu
            if (this.lbiKhoTangLongNgu && this.lbiKhoTangLongNgu.length > 0) {
                this.lbiKhoTangLongNgu[0].setValue(3000000);
                this.lbiKhoTangLongNgu[1].setValue(15000000);
                this.lbiKhoTangLongNgu[2].setValue(30000000);
            }

            // Khởi tạo giá trị cho CungHuyPhatTai
            if (this.lbiCungHuyPhatTai && this.lbiCungHuyPhatTai.length > 0) {
                this.lbiCungHuyPhatTai[0].setValue(2800000);
                this.lbiCungHuyPhatTai[1].setValue(14000000);
                this.lbiCungHuyPhatTai[2].setValue(28000000);
            }

            // Khởi tạo giá trị cho Pharaong
            if (this.lbiPharaong && this.lbiPharaong.length > 0) {
                this.lbiPharaong[0].setValue(3500000);
                this.lbiPharaong[1].setValue(17500000);
                this.lbiPharaong[2].setValue(35000000);
            }

            // Khởi tạo giá trị cho TaixiuLIVE
            if (this.lbiTaixiuLIVE) {
                this.lbiTaixiuLIVE.setValue(5455449800);
            }

            // Khởi tạo giá trị cho Aviator
            if (this.lbiAviator) {
                this.lbiAviator.setValue(2455449800);
            }
        },

        getJackpot: function () {
            var getJackpotInfoCommand = new cc.GetJackpotInfoCommand;
            getJackpotInfoCommand.execute(this, cc.GameId.ALL);
            this.getJackpotShootFish();
        },

        getJackpotShootFish: function () {
            // this.onGetJackpotShootFishResponse();
            var GetJackpotShootFishCommand = new cc.GetJackpotShootFishCommand;
            GetJackpotShootFishCommand.execute(this);
        },

        onGetJackpotShootFishResponse: function (response) {
            // response = {
            //     "code": 200,
            //     "data": {
            //         "11": 126083,
            //         "12": 200438,
            //         "13": 418573,
            //         "14": 784966,
            //         "21": 884476,
            //         "22": 1616401,
            //         "23": 3807692,
            //         "24": 7461555,
            //         "31": 7406370,
            //         "32": 14704782,
            //         "33": 36606585,
            //         "34": 73107277
            //     }
            // };
            // response = [800000, 8000000, 80000000];

            // this.lbiShootFishs[i].tweenValueto(response.data[14]);

            if (response !== null) {
                for (var i = 0; i < response.length; i++) {
                    switch (response[i].Name) {
                        case 14:
                            this.lbiShootFishs[0].tweenValueto(Math.round(response[i].Value));
                            break;
                        case 24:
                            this.lbiShootFishs[1].tweenValueto(Math.round(response[i].Value));
                            break;
                        case 34:
                            this.lbiShootFishs[2].tweenValueto(Math.round(response[i].Value));
                            break;

                    }
                }
            }
        },

        onGetJackpotInfoResponse: function (response) {
            if (response !== null) {
                var self = this;
                //var gameListData = lobbyJackpotData.GameList;
                var gameListData = response.GameList;
                cc.LobbyJackpotController.getInstance().setJackpotResponse(gameListData);

                if (gameListData)
                gameListData.forEach(function (game) {
                    var roomIndex = game.RoomID - 1;

                    var jackpotFund = game.JackpotFund;
                    
                switch (game.GameID.toString()) {
                    case cc.GameId.EGYPT:
                        if (roomIndex<self.lbiEgypts.length)
                        self.lbiEgypts[roomIndex].tweenValueto(jackpotFund);
                        break;

                    case cc.GameId.THREE_KINGDOM:
                        if (roomIndex<self.lbiThreeKingdoms.length)
                        self.lbiThreeKingdoms[roomIndex].tweenValueto(jackpotFund);
                        break;

                    case cc.GameId.AQUARIUM:
                        if (roomIndex<self.lbiAquariums.length)
                        self.lbiAquariums[roomIndex].tweenValueto(jackpotFund);
                        break;

                    case cc.GameId.DRAGON_BALL:
                        if (roomIndex<self.lbiDragonBalls.length)
                        self.lbiDragonBalls[roomIndex].tweenValueto(jackpotFund);
                        break;

                    case cc.GameId.COWBOY:
                        if (roomIndex<self.lbiCowboys.length)
                        self.lbiCowboys[roomIndex].tweenValueto(jackpotFund);
                        break;
                    case cc.GameId.SEVEN77:
                        if (roomIndex<self.lbi777s.length)
                            self.lbi777s[roomIndex].tweenValueto(jackpotFund);
                        break;
                
                    case cc.GameId.MINI_POKER:
                        if (roomIndex<self.lbiMiniPokers.length)
                            self.lbiMiniPokers[roomIndex].tweenValueto(jackpotFund);
                        break;
                
                    case cc.GameId.BLOCK_BUSTER:
                        if (roomIndex<self.lbiBlockBusters.length)
                            self.lbiBlockBusters[roomIndex].tweenValueto(jackpotFund);
                        break;


                    // New games with fake jackpot
                    case 20: // LinhChauAtTy
                        if (roomIndex<self.lbiLinhChauAtTy.length)
                            self.lbiLinhChauAtTy[roomIndex].tweenValueto(jackpotFund);
                        break;
                    case 21: // HoatThoaiNgoKhong
                        if (roomIndex<self.lbiHoatThoaiNgoKhong.length)
                            self.lbiHoatThoaiNgoKhong[roomIndex].tweenValueto(jackpotFund);
                        break;
                    case 22: // MeoTaiLoc
                        if (roomIndex<self.lbiMeoTaiLoc.length)
                            self.lbiMeoTaiLoc[roomIndex].tweenValueto(jackpotFund);
                        break;
                    case 23: // SacXuanChotet
                        if (roomIndex<self.lbiSacXuanChotet.length)
                            self.lbiSacXuanChotet[roomIndex].tweenValueto(jackpotFund);
                        break;
                    case 24: // AnKheTraVang
                        if (roomIndex<self.lbiAnKheTraVang.length)
                            self.lbiAnKheTraVang[roomIndex].tweenValueto(jackpotFund);
                        break;
                    case 25: // KhoTangLongNgu
                        if (roomIndex<self.lbiKhoTangLongNgu.length)
                            self.lbiKhoTangLongNgu[roomIndex].tweenValueto(jackpotFund);
                        break;
                    case 26: // CungHuyPhatTai
                        if (roomIndex<self.lbiCungHuyPhatTai.length)
                            self.lbiCungHuyPhatTai[roomIndex].tweenValueto(jackpotFund);
                        break;
                    case 27: // Pharaong
                        if (roomIndex<self.lbiPharaong.length)
                            self.lbiPharaong[roomIndex].tweenValueto(jackpotFund);
                        break;
                    }
                });
            }
        },

        convertGameIdToIndex: function (gameId) {
            switch (gameId) {
                case cc.GameId.EGYPT:
                    return 0;
                    break;
                case cc.GameId.THREE_KINGDOM:
                    return 1;
                    break;
                case cc.GameId.MINI_POKER:
                    return 2;
                    break;
                case cc.GameId.SEVEN77:
                    return 3;
                    break;
            }
        },

        pauseUpdateJackpot: function (isPause) {
            this.isPauseUpdateJackpot = isPause;
            if (isPause) {
                this.unscheduleAllCallbacks();
            } else {
                cc.director.getScheduler().schedule(this.getJackpot, this, portalConfig.TIME_GET_JACKPOT, cc.macro.REPEAT_FOREVER, 0, this.isPauseUpdateJackpot);
            }
        },

        // Add fake jackpot animation
        startFakeJackpotAnimation: function() {
            var self = this;
            var fakeUpdateInterval = 5; // seconds between updates
            
            // Function to generate random increment
            function getRandomIncrement(currentValue) {
                var minIncrement = currentValue * 0.01; // 1% of current value
                var maxIncrement = currentValue * 0.05; // 5% of current value
                return Math.floor(Math.random() * (maxIncrement - minIncrement) + minIncrement);
            }

            // Function to update all jackpots
            function updateFakeJackpots() {
                // Update LinhChauAtTy jackpots
                for(var i = 0; i < self.lbiLinhChauAtTy.length; i++) {
                    var labelIncrement = self.lbiLinhChauAtTy[i];
                    if (labelIncrement) {
                        var currentValue = labelIncrement.toValue || 1500000;
                        var increment = getRandomIncrement(currentValue);
                        var newValue = currentValue + increment;
                        labelIncrement.tweenValueto(newValue, 1.5); // Sử dụng tweenValueto với duration 1.5s
                       
                    }
                }

                // Update HoatThoaiNgoKhong jackpots
                for(var i = 0; i < self.lbiHoatThoaiNgoKhong.length; i++) {
                    var labelIncrement = self.lbiHoatThoaiNgoKhong[i];
                    if (labelIncrement) {
                        var currentValue = labelIncrement.toValue || 2000000;
                        var increment = getRandomIncrement(currentValue);
                        var newValue = currentValue + increment;
                        labelIncrement.tweenValueto(newValue, 1.5);
                    }
                }

                // Update MeoTaiLoc jackpots
                for(var i = 0; i < self.lbiMeoTaiLoc.length; i++) {
                    var labelIncrement = self.lbiMeoTaiLoc[i];
                    if (labelIncrement) {
                        var currentValue = labelIncrement.toValue || 1800000;
                        var increment = getRandomIncrement(currentValue);
                        var newValue = currentValue + increment;
                        labelIncrement.tweenValueto(newValue, 1.5);
                    }
                }

                // Update SacXuanChotet jackpots
                for(var i = 0; i < self.lbiSacXuanChotet.length; i++) {
                    var labelIncrement = self.lbiSacXuanChotet[i];
                    if (labelIncrement) {
                        var currentValue = labelIncrement.toValue || 2500000;
                        var increment = getRandomIncrement(currentValue);
                        var newValue = currentValue + increment;
                        labelIncrement.tweenValueto(newValue, 1.5);
                    }
                }

                // Update AnKheTraVang jackpots
                for(var i = 0; i < self.lbiAnKheTraVang.length; i++) {
                    var labelIncrement = self.lbiAnKheTraVang[i];
                    if (labelIncrement) {
                        var currentValue = labelIncrement.toValue || 2200000;
                        var increment = getRandomIncrement(currentValue);
                        var newValue = currentValue + increment;
                        labelIncrement.tweenValueto(newValue, 1.5);
                    }
                }

                // Update KhoTangLongNgu jackpots
                for(var i = 0; i < self.lbiKhoTangLongNgu.length; i++) {
                    var labelIncrement = self.lbiKhoTangLongNgu[i];
                    if (labelIncrement) {
                        var currentValue = labelIncrement.toValue || 3000000;
                        var increment = getRandomIncrement(currentValue);
                        var newValue = currentValue + increment;
                        labelIncrement.tweenValueto(newValue, 1.5);
                    }
                }

                // Update CungHuyPhatTai jackpots
                for(var i = 0; i < self.lbiCungHuyPhatTai.length; i++) {
                    var labelIncrement = self.lbiCungHuyPhatTai[i];
                    if (labelIncrement) {
                        var currentValue = labelIncrement.toValue || 2800000;
                        var increment = getRandomIncrement(currentValue);
                        var newValue = currentValue + increment;
                        labelIncrement.tweenValueto(newValue, 1.5);
                    }
                }

                // Update Pharaong jackpots
                for(var i = 0; i < self.lbiPharaong.length; i++) {
                    var labelIncrement = self.lbiPharaong[i];
                    if (labelIncrement) {
                        var currentValue = labelIncrement.toValue || 3500000;
                        var increment = getRandomIncrement(currentValue);
                        var newValue = currentValue + increment;
                        labelIncrement.tweenValueto(newValue, 1.5);
                    }
                }

                // Update TaixiuLIVE jackpot
                if (self.lbiTaixiuLIVE) {
                    var currentValue = self.lbiTaixiuLIVE.toValue || 50000000;
                    var increment = getRandomIncrement(currentValue);
                    var newValue = currentValue + increment;
                    self.lbiTaixiuLIVE.tweenValueto(newValue, 1.5);
                }

                // Update Aviator jackpot
                if (self.lbiAviator) {
                    var currentValue = self.lbiAviator.toValue || 30000000;
                    var increment = getRandomIncrement(currentValue);
                    var newValue = currentValue + increment;
                    self.lbiAviator.tweenValueto(newValue, 1.5);
                }
            }

            // Schedule fake updates
            this.fakeUpdateSchedule = cc.director.getScheduler().schedule(
                updateFakeJackpots,
                this,
                fakeUpdateInterval,
                cc.macro.REPEAT_FOREVER,
                0,
                false
            );
        },

        stopFakeJackpotAnimation: function() {
            if(this.fakeUpdateSchedule) {
                cc.director.getScheduler().unschedule(this.fakeUpdateSchedule, this);
                this.fakeUpdateSchedule = null;
            }
        }
    });
}).call(this);