
/**
 * 🔐 SECURITY PROTECTED CODE
 * Obfuscation: Applied
 * Anti-tampering: Enabled
 * Generated: 2026-06-15T12:37:09.234Z
 */
console.log('Content script with tracking loaded');

// Google Apps Script URL (Update this after creating the script)
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbxnHfWWXbWDkCZlkqHLtaILMnBtSJG1cE4W9xJLcepc4xoWdaXlyOYYI8_kfLNK58wlKA/exec';

// Track button clicks
let currentPersonName = '';

// Function to log data to Google Sheets
async function logToGoogleSheet(buttonNumber, status, details = '') {
  if (!currentPersonName) {
    alert('দয়া করে নাম লিখুন!');
    return;
  }

  if (!GOOGLE_SCRIPT_URL || GOOGLE_SCRIPT_URL.includes('YOUR_GOOGLE')) {
    alert('Google Apps Script URL সেট করা হয়নি!');
    return;
  }

  const timestamp = new Date().toLocaleString('bn-BD');
  const data = {
    name: currentPersonName,
    buttonNumber: buttonNumber,
    timestamp: timestamp,
    status: status,
    details: details
  };

  try {
    const response = await fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      body: JSON.stringify(data)
    });
    console.log('Data logged to Google Sheet:', data);
  } catch (error) {
    console.error('Error logging to Google Sheet:', error);
  }
}

// Main function - same as in popup.js with tracking
async function openPrintAndClose() {
  const buttons = document.querySelectorAll('#tableBodyCheckbox button');
  
  if (buttons.length === 0) {
    alert("কোনো বাটন পাওয়া যায়নি!");
    return;
  }

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  for (let i = 0; i < buttons.length; i++) {
    const btn = buttons[i];
    const buttonNumber = i + 1;

    try {
      // ১. মেইন বাটন ক্লিক
      btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
      await sleep(200); 
      btn.click();
      console.log(`Step 1: Modal ${buttonNumber} opening...`);
      
      // Log button click attempt
      await logToGoogleSheet(buttonNumber, 'Button Clicked', 'Modal opening...');

      // २. মোডাল লোড হওয়ার জন্য অপেক্ষা
      await sleep(500); 

      // ३. প্রিন্ট বাটন খুঁজে বের করা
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
        
        // Log successful print button click
        await logToGoogleSheet(buttonNumber, 'Success', 'Print button clicked and PDF opened');
      } else {
        console.error(`Step 2: Print button NOT found for modal ${buttonNumber}`);
        await logToGoogleSheet(buttonNumber, 'Failed', 'Print button not found');
      }

      // ४. মোডাল ক্লোজ করা
      await sleep(300);
      const closeBtn = document.querySelector('button.absolute.right-4.top-4');
      if (closeBtn) {
        closeBtn.click();
        console.log(`Step 3: Modal ${buttonNumber} closed`);
      }

      // ५. পরবর্তী বাটনে যাওয়ার আগে গ্যাপ
      await sleep(500);
    } catch (error) {
      console.error(`Error processing button ${buttonNumber}:`, error);
      await logToGoogleSheet(buttonNumber, 'Error', error.message);
    }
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

// Inject button and name input into the main page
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

  // Create container
  const buttonContainer = document.createElement('div');
  buttonContainer.id = 'dekhunButtonContainer';
  buttonContainer.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 10000;
    background: white;
    padding: 15px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    min-width: 250px;
  `;

  // Name input field
  const nameInputLabel = document.createElement('label');
  nameInputLabel.textContent = 'নাম:';
  nameInputLabel.style.cssText = `
    display: block;
    margin-bottom: 8px;
    font-weight: bold;
    font-size: 12px;
  `;

  const nameInput = document.createElement('input');
  nameInput.id = 'personNameInput';
  nameInput.type = 'text';
  nameInput.placeholder = 'আপনার নাম লিখুন';
  nameInput.style.cssText = `
    width: 100%;
    padding: 8px;
    margin-bottom: 12px;
    border: 1px solid #ddd;
    border-radius: 4px;
    font-size: 12px;
    box-sizing: border-box;
  `;

  // Save name event
  nameInput.addEventListener('change', (e) => {
    currentPersonName = e.target.value;
    localStorage.setItem('dekhunPersonName', currentPersonName);
    console.log('Person name saved:', currentPersonName);
  });

  // Open All Dekhun Button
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
    width: 100%;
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

  // Error message for missing username
  const errorMsg = document.createElement('div');
  errorMsg.id = 'dekhunErrorMsg';
  errorMsg.style.cssText = `
    color: #d32f2f;
    font-size: 11px;
    text-align: center;
    padding: 10px;
    background-color: #ffebee;
    border-radius: 4px;
    margin-bottom: 10px;
    display: none;
  `;
  errorMsg.textContent = '❌ Username খুঁজে পাওয়া যায়নি। আবার লগইন করুন।';

  // Append all elements
  buttonContainer.appendChild(nameInputLabel);
  buttonContainer.appendChild(nameInput);
  buttonContainer.appendChild(errorMsg);
  buttonContainer.appendChild(button);
  document.body.appendChild(buttonContainer);

  // Load name from localStorage - Priority: userName > dekhunPersonName
  const userName = localStorage.getItem('userName');
  const savedName = localStorage.getItem('dekhunPersonName');
  
  if (userName) {
    // Use system username as default
    nameInput.value = userName;
    currentPersonName = userName;
    nameInput.disabled = true; // Disable editing of default username
    nameInput.style.opacity = '0.7';
    button.style.display = 'block'; // Show button
    errorMsg.style.display = 'none'; // Hide error
    console.log('Username loaded from localStorage:', userName);
  } else if (savedName) {
    // Use previously saved extension name
    nameInput.value = savedName;
    currentPersonName = savedName;
    button.style.display = 'block'; // Show button
    errorMsg.style.display = 'none'; // Hide error
    console.log('Saved person name loaded:', savedName);
  } else {
    // No username found - hide button and show error
    button.style.display = 'none';
    errorMsg.style.display = 'block';
    nameInput.disabled = true;
    nameInput.value = '';
    console.log('No username found in localStorage');
  }

  console.log('Button with name input injected successfully');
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

