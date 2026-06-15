
/**
 * 🔐 SECURITY PROTECTED CODE
 * Obfuscation: Applied
 * Anti-tampering: Enabled
 * Generated: 2026-06-15T12:37:09.237Z
 */
async function init() {
    console.log("PDF Processor: Reading PDF content...");
    const url = window.location.href;

    try {
        const response = await fetch(url);
        const arrayBuffer = await response.arrayBuffer();

        // PDF.js ব্যবহার করে টেক্সট পড়া
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;
        const page = await pdf.getPage(1);
        const textContent = await page.getTextContent();
        const fullText = textContent.items.map(item => item.str).join(' ');
        
        console.log("Extracted Text:", fullText);

        let k_no = "";
        // খতিয়ান নম্বর খোঁজার Regex
        const regex = /(?:খতিয়ান|খতিয়ান|খিতয়ান|খিতয়ান|খিতয়ানিট)\s*(?:নং|নম্বর)?\s*[:\-]?\s*([০-৯0-9]+(?:[\-\/][০-৯0-9]+)*)/;
        const match = fullText.match(regex);

        if (match && match[1]) {
            k_no = match[1];
        } else {
            const numbers = fullText.match(/[০-৯0-9]+(?:[\-\/][০-৯0-9]+)*/g);
            if (numbers) {
                const filtered = numbers.filter(n => n !== '১৬১২২');
                k_no = filtered[filtered.length - 1] || "Unknown";
            }
        }

        const safeKNo = k_no.replace(/\//g, '-');
        const fileName = `খতিয়ান নং_${safeKNo}.pdf`;
        
        // ব্যাকগ্রাউন্ডে ডাউনলোডের জন্য মেসেজ পাঠানো
        chrome.runtime.sendMessage({
            action: "download",
            url: url,
            filename: fileName
        });

    } catch (error) {
        console.error("Error processing PDF:", error);
    }
}

// PDF.js লাইব্রেরি লোড হওয়া নিশ্চিত করা
if (typeof pdfjsLib !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    init();
}
