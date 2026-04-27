/**
 * Created by Nofear on 3/14/2019.
 */

(function () {
  cc.TabView = cc.Class({
    extends: cc.Component,
    properties: {
      AudioClick: cc.AudioSource,
      nodeContent: cc.Node,
      nodeAlls: [cc.Node],
      nodeHOT: [cc.Node],
      nodeMinis: [cc.Node],
      nodeCards: [cc.Node],
      nodeSlots: [cc.Node],
      khac: [cc.Node],
      btnAll: cc.Button,
      btnHOT: cc.Button,
      btnSlots: cc.Button,
      btnMini: cc.Button,
      btnCard: cc.Button,
      btnKhac: cc.Button,
    },
    onLoad: function () {
      cc.log('[TabView] onLoad');
      cc.log('[TabView] nodeAlls:', this.nodeAlls ? this.nodeAlls.length : 0);
      cc.log('[TabView] nodeHOT:', this.nodeHOT ? this.nodeHOT.length : 0);
      cc.log('[TabView] nodeMinis:', this.nodeMinis ? this.nodeMinis.length : 0);
      cc.log('[TabView] nodeCards:', this.nodeCards ? this.nodeCards.length : 0);
      cc.log('[TabView] nodeSlots:', this.nodeSlots ? this.nodeSlots.length : 0);
      cc.log('[TabView] khac:', this.khac ? this.khac.length : 0);
      this.nodeAlls.forEach(function (node) {
        if (node) node.active = true;
      });
      if (this.btnAll) {
        this.btnAll.interactable = false;
      } else {
        cc.warn('[TabView] onLoad: btnAll is null');
      }
    },
    selectTabClicked: function (event, data) {
      cc.log('[TabView] selectTabClicked ->', data);
      cc.log('[TabView] buttons presence', {
        btnAll: !!this.btnAll,
        btnSlots: !!this.btnSlots,
        btnMini: !!this.btnMini,
        btnCard: !!this.btnCard,
        btnHOT: !!this.btnHOT,
        btnKhac: !!this.btnKhac,
      });
      if (this.btnAll) this.btnAll.interactable = true; else cc.warn('[TabView] btnAll is null');
      if (this.btnSlots) this.btnSlots.interactable = true; else cc.warn('[TabView] btnSlots is null');
      if (this.btnMini) this.btnMini.interactable = true; else cc.warn('[TabView] btnMini is null');
      if (this.btnCard) this.btnCard.interactable = true; else cc.warn('[TabView] btnCard is null');
      if (this.btnHOT) this.btnHOT.interactable = true; else cc.warn('[TabView] btnHOT is null');
      if (this.btnKhac) this.btnKhac.interactable = true; else cc.warn('[TabView] btnKhac is null');
      this.AudioClick.loop = false;
      this.AudioClick.play();
      // Deactivate all groups first so the first click on HOT visibly filters
      var self = this;
      var deactivate = function (nodes) {
        if (!nodes || !nodes.forEach) return;
        nodes.forEach(function (node) { if (node) node.active = false; });
      };
      deactivate(this.nodeAlls);
      deactivate(this.nodeHOT);
      deactivate(this.nodeMinis);
      deactivate(this.nodeCards);
      deactivate(this.nodeSlots);
      deactivate(this.khac);
      switch (data.toString()) {
        case "all":
          [this.nodeAlls, this.nodeHOT, this.nodeMinis, this.nodeCards, this.nodeSlots, this.khac].forEach(function (group) {
            if (!group || !group.forEach) return;
            group.forEach(function (node) { if (node) node.active = true; });
          });
          cc.log('[TabView] Activated ALL:', this.nodeAlls ? this.nodeAlls.length : 0);
          if (this.btnAll) this.btnAll.interactable = false;
          break;
        case "card":
          this.nodeCards.forEach(function (node) {
            if (node) node.active = true;
          });
          cc.log('[TabView] Activated CARD:', this.nodeCards ? this.nodeCards.length : 0);
          if (this.btnCard) this.btnCard.interactable = false;
          break;
        case "slots":
          this.nodeSlots.forEach(function (node) {
            if (node) node.active = true;
          });
          cc.log('[TabView] Activated SLOTS:', this.nodeSlots ? this.nodeSlots.length : 0);
          if (this.btnSlots) this.btnSlots.interactable = false;
          break;
        case "mini":
          this.nodeMinis.forEach(function (node) {
            if (node) node.active = true;
          });
          cc.log('[TabView] Activated MINI:', this.nodeMinis ? this.nodeMinis.length : 0);
          if (this.btnMini) this.btnMini.interactable = false;
          break;
        case "hot":
          cc.log('[TabView] HOT before activate - length:', this.nodeHOT ? this.nodeHOT.length : 0);
          var activatedCountHOT = 0;
          this.nodeHOT.forEach(function (node) {
            if (node) {
              cc.log('[TabView] HOT node ->', node.name || '(unnamed)', 'active before:', node.active);
              node.active = true;
              activatedCountHOT++;
            }
          });
          cc.log('[TabView] Activated HOT count:', activatedCountHOT);
          cc.log('[TabView] Activated HOT:', this.nodeHOT ? this.nodeHOT.length : 0);
          if (this.btnHOT) this.btnHOT.interactable = false;
          break;
        case "khac":
          this.khac.forEach(function (node) {
            if (node) node.active = true;
          });
          cc.log('[TabView] Activated KHAC:', this.khac ? this.khac.length : 0);
          if (this.btnKhac) this.btnKhac.interactable = false;
          break;
      }
      // var self = this;
      // setTimeout(function () {
      //     self.nodeLayoutEvent.x = (-self.nodeContent.width) + 35;
      //     self.nodeLayoutJackpot.x = (-self.nodeContent.width);
      // }, 15);
    },
  });
}.call(this));
