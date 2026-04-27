// Learn cc.Class:
//  - https://docs.cocos.com/creator/manual/en/scripting/class.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

cc.Class({
    extends: cc.Component,

    properties: {
        imageNode: {
            default: null,
            type: cc.Sprite,
            tooltip: "Node to display uploaded image"
        },
        Text: {
            default: null,
            type: cc.Label,
            tooltip: "Label to display wallet address"
        },
        copyButton: {
            default: null,
            type: cc.Button,
            tooltip: "Button to copy wallet address"
        },
        // Allow setting the image ID directly in the editor
        imageID: {
            default: '2Yp5jxTg',
            tooltip: "ImgBB image ID (from the URL)"
        },
        walletAddress: {
            default: "0xB0c22C10E9AEd65F4bf1fbC6c45C7610c6F1673C",
            tooltip: "Full wallet address"
        }
    },

    // LIFE-CYCLE CALLBACKS:
    onLoad() {
        // Initialize component
        this.loadImageFromImgBB(this.imageID);
        
        // Set truncated wallet address text
        if (this.Text) {
            this.Text.string = this.getTruncatedAddress(this.walletAddress);
        } else {
            cc.warn("Text label is not assigned!");
        }
        
        // Setup copy button if exists
        if (this.copyButton && this.copyButton.node) {
            this.copyButton.node.on('click', this.copyWalletAddress, this);
        }
    },

    start() {
    },
    
    // Truncate wallet address to show only first part
    getTruncatedAddress(address) {
        if (!address) return "";
        if (address.length <= 20) return address;
        
        return address.substring(0, 20) + "...";
    },
    
    // Copy full wallet address to clipboard
    copyWalletAddress() {
        try {
            // Create temporary textarea element for copying
            var textArea = document.createElement("textarea");
            textArea.value = this.walletAddress;
            
            // Append textarea to the document
            document.body.appendChild(textArea);
            
            // Select text
            textArea.select();
            textArea.setSelectionRange(0, 99999); // For mobile devices
            
            // Copy the text
            document.execCommand("copy");
            
            // Remove textarea from the document
            document.body.removeChild(textArea);
            
            // Show success message (optional)
            cc.log("Wallet address copied: " + this.walletAddress);
            
            // Removed the UI message that showed "Đã sao chép!"
        } catch (err) {
            cc.error("Could not copy text: ", err);
        }
    },

    loadImageFromImgBB(imageID) {
        if (!this.imageNode) {
            cc.warn("Image node is not assigned!");
            return;
        }

        // Convert ImgBB sharing link to direct image URL
        // For ImgBB, direct links typically use i.ibb.co domain with format:
        // https://i.ibb.co/{randomID}/{filename}.{extension}
        // Since we don't know the exact filename and extension, we'll use a default format
        const directImageUrl = `https://i.ibb.co/${imageID}/image.jpg`;

        cc.log("Attempting to load image from: " + directImageUrl);

        // Load remote image
        cc.assetManager.loadRemote(directImageUrl, {ext: '.jpg'}, (err, texture) => {
            if (err) {
                cc.error("Failed to load image:", err);
                // Try alternative formats if jpg fails
                this.tryAlternativeFormats(imageID);
                return;
            }
            
            // Create new sprite frame from texture
            const spriteFrame = new cc.SpriteFrame(texture);
            
            // Set sprite frame to image node
            this.imageNode.spriteFrame = spriteFrame;
        });
    },

    tryAlternativeFormats(imageID) {
        // Try png format
        const pngUrl = `https://i.ibb.co/${imageID}/image.png`;
        cc.log("Trying alternative format: " + pngUrl);
        
        cc.assetManager.loadRemote(pngUrl, {ext: '.png'}, (err, texture) => {
            if (err) {
                cc.error("Failed to load PNG image:", err);
                return;
            }
            
            const spriteFrame = new cc.SpriteFrame(texture);
            this.imageNode.spriteFrame = spriteFrame;
        });
    },

    // Call this method to update the image with a new ImgBB ID
    updateImage(imgbbID) {
        this.imageID = imgbbID;
        this.loadImageFromImgBB(imgbbID);
    },
    DANGKY: function () {
        cc.sys.openURL("https://coin12.com/faqs?tab=tai-khoan&detail=cach-dang-ky-tai-khoan&utm_source=BC114103&lang=vi");
      },
    NAPTIEN: function () {
        cc.sys.openURL("https://coin12.com/faqs?tab=transaction&detail=cach-mua-usdt-tren-he-thong&utm_source=BC114103&lang=vi");
      },
    RUTTIEN: function () {
        cc.sys.openURL("https://coin12.com/faqs?tab=transaction&detail=cach-ban-usdt-tren-he-thong&utm_source=BC114103&lang=vi");
      },
      
});
