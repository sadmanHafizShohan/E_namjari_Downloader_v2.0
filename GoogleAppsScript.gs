/**
 * Google Apps Script for E-Namjari Tracking
 * Setup Instructions:
 * 
 * 1. Go to https://script.google.com
 * 2. Create a new project
 * 3. Copy and paste this code
 * 4. Deploy as "New Deployment" > "Web app"
 * 5. Select "Execute as: Your account"
 * 6. Select "Who has access: Anyone"
 * 7. Copy the deployment URL
 * 8. Replace YOUR_GOOGLE_APPS_SCRIPT_URL_HERE in content_tracking.js
 */

// Google Sheet Setup
const SHEET_ID = 'YOUR_SHEET_ID_HERE'; // Replace with your Google Sheet ID

// Function to handle POST requests
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    
    // Only log "Success" status entries
    if (data.status !== 'Success') {
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        message: 'Data not logged (non-success status)'
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // Get the active spreadsheet
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const userName = data.name || 'Unknown';
    
    // Create or get sheet with user's name
    let sheet = ss.getSheetByName(userName);
    
    if (!sheet) {
      // Create new sheet for this user
      sheet = ss.insertSheet(userName);
      // Add headers
      sheet.appendRow([
        'Serial',
        'বাটন নম্বর (Button #)',
        'সময় (Timestamp)',
        'বিস্তারিত (Details)'
      ]);
    }
    
    // Get the last row to get serial number
    const lastRow = sheet.getLastRow();
    const serial = lastRow; // Serial number = row number - 1 (since header is row 1)
    
    // Append the new data
    sheet.appendRow([
      serial,
      data.buttonNumber || '',
      data.timestamp || '',
      data.details || ''
    ]);
    
    // Return success response
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      message: 'Data logged successfully in user sheet'
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    // Return error response
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Optional: Function to view logs
function doGet(e) {
  try {
    const ss = SpreadsheetApp.openById(SHEET_ID);
    const sheets = ss.getSheets();
    
    if (sheets.length === 0) {
      return ContentService.createTextOutput('কোনো ডেটা নেই').setMimeType(ContentService.MimeType.TEXT);
    }
    
    let html = '<h1 style="text-align: center;">E-Namjari ট্র্যাকিং ড্যাশবোর্ড</h1>';
    html += '<style>';
    html += 'body { font-family: Arial, sans-serif; margin: 20px; background-color: #f5f5f5; }';
    html += 'h2 { color: #0DB14B; border-bottom: 2px solid #0DB14B; padding-bottom: 10px; }';
    html += 'table { border-collapse: collapse; width: 100%; margin-bottom: 30px; background: white; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }';
    html += 'th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }';
    html += 'th { background-color: #0DB14B; color: white; font-weight: bold; }';
    html += 'tr:nth-child(even) { background-color: #f9f9f9; }';
    html += 'tr:hover { background-color: #f0f0f0; }';
    html += '.user-section { margin-bottom: 30px; }';
    html += '</style>';
    
    // Loop through all sheets (except first one if it's a default sheet)
    for (let i = 0; i < sheets.length; i++) {
      const sheet = sheets[i];
      const sheetName = sheet.getName();
      
      // Skip "Tracking" sheet if it exists
      if (sheetName === 'Tracking') continue;
      
      const data = sheet.getDataRange().getValues();
      
      if (data.length <= 1) continue; // Skip empty sheets
      
      html += '<div class="user-section">';
      html += '<h2>👤 ' + sheetName + '</h2>';
      html += '<table>';
      
      // Add headers
      html += '<tr>';
      for (let j = 0; j < data[0].length; j++) {
        html += '<th>' + data[0][j] + '</th>';
      }
      html += '</tr>';
      
      // Add data rows
      for (let j = 1; j < data.length; j++) {
        html += '<tr>';
        for (let k = 0; k < data[j].length; k++) {
          html += '<td>' + data[j][k] + '</td>';
        }
        html += '</tr>';
      }
      
      html += '</table>';
      html += '</div>';
    }
    
    return ContentService.createTextOutput(html).setMimeType(ContentService.MimeType.HTML);
    
  } catch (error) {
    return ContentService.createTextOutput('ত্রুটি: ' + error.toString()).setMimeType(ContentService.MimeType.TEXT);
  }
}
