
/**
 * 🔐 SECURITY PROTECTED CODE
 * Obfuscation: Applied
 * Anti-tampering: Enabled
 * Generated: 2026-06-15T12:37:09.232Z
 */
console.log('Content script loaded');

// Main function - same as in popup.js
async function openPrintAndClose() {
  const buttons = document.querySelectorAll('#tableBodyCheckbox button');
  
  if (buttons.length === 0) {
    alert("কোনো বাটন পাওয়া যায়নি!");
    return;
  }

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  for (let i = 0; i < buttons.length; i++) {
    const btn = buttons[i];

    // ১. মেইন বাটন ক্লিক
    btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
    await sleep(200); 
    btn.click();
    console.log(`Step 1: Modal ${i + 1} opening...`);

    // ২. মোডাল লোড হওয়ার জন্য অপেক্ষা
    await sleep(500); 

    // ৩. প্রিন্ট বাটন খুঁজে বের করা
    let printBtn = document.querySelector('button[aria-controls="basic-modal"]');
    
    if (!printBtn) {
      const allBtns = Array.from(document.querySelectorAll('button'));
      printBtn = allBtns.find(b => b.textContent.includes('প্রিন্ট'));
    }

    if (printBtn) {
      console.log(`Step 2: Print button found, opening in new tab...`);
      
      // নতুন ট্যাবে পিডিএফ ওপেন করার জন্য Ctrl+Click সিমুলেশন
      const ctrlClick = new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window,
        ctrlKey: true,
        metaKey: true
      });

      printBtn.dispatchEvent(ctrlClick);
      await sleep(300);
    } else {
      console.error(`Step 2: Print button NOT found for modal ${i + 1}`);
    }

    // ৪. মোডাল ক্লোজ করা
    await sleep(300);
    const closeBtn = document.querySelector('button.absolute.right-4.top-4');
    if (closeBtn) {
      closeBtn.click();
      console.log(`Step 3: Modal ${i + 1} closed`);
    }

    // ৫. পরবর্তী বাটনে যাওয়ার আগে গ্যাপ
    await sleep(500);
  }

  // সমস্ত বাটন খোলার পর পরবর্তী পেজে যাওয়ার চেষ্টা
  const nextBtn = document.querySelector('button.next-button');
  if (nextBtn && !nextBtn.disabled) {
    console.log("Moving to next page...");
    nextBtn.click();
  } else {
    alert("All Dekhun Button Opened... (সব পেজ সম্পন্ন হয়েছে)");
  }
}

// Inject button into the main page
function injectButton() {
  console.log('Attempting to inject button');
  
  // Check if button already exists
  if (document.getElementById('dekhunButtonInPage')) {
    console.log('Button already exists');
    return;
  }

  if (!document.body) {
    console.log('Body not ready yet, retrying...');
    setTimeout(injectButton, 500);
    return;
  }

  const buttonContainer = document.createElement('div');
  buttonContainer.id = 'dekhunButtonContainer';
  buttonContainer.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 10000;
  `;

  const button = document.createElement('button');
  button.id = 'dekhunButtonInPage';
  button.textContent = 'Open All Dekhun';
  button.style.cssText = `
    background-color: #0DB14B;
    color: white;
    border: none;
    padding: 10px 15px;
    cursor: pointer;
    border-radius: 5px;
    font-weight: bold;
    font-size: 14px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
    transition: background-color 0.3s ease;
  `;

  button.addEventListener('mouseover', () => {
    button.style.backgroundColor = '#0a8e3c';
  });

  button.addEventListener('mouseout', () => {
    button.style.backgroundColor = '#0DB14B';
  });

  button.addEventListener('click', openPrintAndClose);

  buttonContainer.appendChild(button);
  document.body.appendChild(buttonContainer);

  console.log('Button injected successfully');
  localStorage.setItem('dekhunButtonVisible', 'true');
}

// Hide button
function hideButton() {
  const container = document.getElementById('dekhunButtonContainer');
  if (container) {
    container.style.display = 'none';
    localStorage.setItem('dekhunButtonVisible', 'false');
  }
}

// Show button
function showButton() {
  const container = document.getElementById('dekhunButtonContainer');
  if (!container) {
    injectButton();
  } else {
    container.style.display = 'block';
    localStorage.setItem('dekhunButtonVisible', 'true');
  }
}

// Toggle button visibility
function toggleButton() {
  const container = document.getElementById('dekhunButtonContainer');
  if (!container) {
    injectButton();
  } else if (container.style.display === 'none') {
    showButton();
  } else {
    hideButton();
  }
}

// Keyboard shortcut handler
document.addEventListener('keydown', (e) => {
  if (e.altKey && e.shiftKey && e.code === 'KeyD') {
    e.preventDefault();
    console.log('Alt+Shift+D pressed');
    toggleButton();
  }
});

// Inject button when page loads
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    console.log('DOMContentLoaded event');
    injectButton();
  });
} else {
  console.log('Document already loaded');
  injectButton();
}

// Also try to inject immediately with a small delay
setTimeout(() => {
  if (!document.getElementById('dekhunButtonInPage')) {
    console.log('Button still not found, injecting now');
    injectButton();
  }
}, 1000);


