// LoadingTransitionController.js
cc.Class({
    extends: cc.Component,

    properties: {
        bgMask: cc.Node,
        contentNode: cc.Node,
        loadingAnimation: sp.Skeleton,
        loadingLabel: cc.Label,
        progressBar: cc.ProgressBar,
        duration: {
            default: 1.5,
            type: cc.Float
        }
    },

    onLoad() {
        // Init properties
        this.bgMask.opacity = 0;
        this.contentNode.opacity = 0;
        this.node.active = false;
        this.isShowing = false;
    },

    show() {
        if (this.isShowing) return;
        this.isShowing = true;

        // Reset state
        this.progressBar.progress = 0;
        this.node.active = true;

        // Set opacity immediately without animation
        this.bgMask.opacity = 255;
        this.contentNode.opacity = 255;

        // Start spine animation if exists
        if (this.loadingAnimation) {
            this.loadingAnimation.setAnimation(0, "animation", true);
        }
        
        // Start loading process
        this._startFakeProgress();
    },

    _startFakeProgress() {
        let time = 0;
        this.unscheduleAllCallbacks();
        
        this.schedule(() => {
            time += 0.1;
            let progress = Math.min(time / this.duration, 1);
            
            // Sử dụng hàm easing đơn giản
            this.progressBar.progress = this._easeOut(progress);
            
            if (progress >= 1) {
                this.hide();
            }
        }, 0.05);
    },

    // Hàm easing tự implement
    _easeOut(t) {
        return 1 - Math.pow(1 - t, 2);
    },

    hide() {
        if (!this.isShowing) return;

        // Fade out animation
        cc.tween(this.contentNode)
            .to(0.2, { opacity: 0 })
            .start();

        cc.tween(this.bgMask)
            .to(0.2, { opacity: 0 })
            .call(() => {
                this.node.active = false;
                this.isShowing = false;
                this.unscheduleAllCallbacks();
                
                // Emit complete event
                this.node.emit('LOADING_COMPLETE');
            })
            .start();
    },

    forceHide() {
        this.unscheduleAllCallbacks();
        this.node.active = false;
        this.isShowing = false;
    }
});