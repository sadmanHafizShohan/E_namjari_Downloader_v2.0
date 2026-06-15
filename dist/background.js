
/**
 * 🔐 SECURITY PROTECTED CODE
 * Obfuscation: Applied
 * Anti-tampering: Enabled
 * Generated: 2026-06-15T12:37:09.230Z
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "download") {
        chrome.downloads.download({
            url: message.url,
            filename: message.filename,
            saveAs: false
        }, (downloadId) => {
            if (downloadId) {
                console.log("Download started: " + message.filename);
                // ডাউনলোড শুরু হলে ১ সেকেন্ড পর ট্যাব বন্ধ করে দিবে
                setTimeout(() => {
                    if (sender.tab && sender.tab.id) {
                        chrome.tabs.remove(sender.tab.id);
                    }
                }, 1000);
            }
        });
    }
});
