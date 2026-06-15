# E-Namjari Downloader - Google Sheets Tracking Setup Guide

## Step 1: Create a Google Sheet

1. Go to [Google Sheets](https://sheets.google.com)
2. Click **"+ New"** to create a new spreadsheet
3. Name it "E-Namjari Tracking" (or any name you prefer)
4. You'll see a URL like: `https://docs.google.com/spreadsheets/d/YOUR_SHEET_ID/edit`
   - Copy the **SHEET_ID** from the URL (long string after `/d/`)

## Step 2: Create Google Apps Script

1. Go to [Google Apps Script](https://script.google.com)
2. Click **"+ New project"**
3. Delete the default code and copy the code from `GoogleAppsScript.gs`
4. Update the script:
   - Replace `YOUR_SHEET_ID_HERE` with your Google Sheet ID from Step 1
5. Click **Save**

## Step 3: Deploy the Script

1. Click **"Deploy"** > **"New Deployment"**
2. Select **Type: Web app**
3. Set:
   - **Execute as:** Your Google Account
   - **Who has access:** Anyone
4. Click **Deploy**
5. A dialog will show your **Deployment URL** - Copy this!

## Step 4: Update Extension

1. Open `content_tracking.js` in the extension folder
2. Find this line:
   ```javascript
   const GOOGLE_SCRIPT_URL = 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE';
   ```
3. Replace it with your copied URL:
   ```javascript
   const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/d/YOUR_DEPLOYMENT_ID/useweb';
   ```

## Step 5: Reload Extension

1. Go to `chrome://extensions/`
2. Find **E-Namjari Khatian Downloader**
3. Click **Reload** (circular arrow icon)

## How to Use

1. Visit the land office website
2. A box will appear with:
   - **Name input field** - Type the person's name
   - **Open All Dekhun button**
3. Type the person's name
4. Click **"Open All Dekhun"** button
5. **Only successful button clicks** will be logged to your Google Sheet with:
   - ✅ Button Number
   - ✅ Timestamp
   - ✅ Details
6. Each user will have their **own tab/sheet** in the Google Sheet with their data

## Data Organization

- **One tab per user** - If "সহান" downloads, a tab named "সহান" is created
- **Only Success logs** - Failed/Error attempts are not recorded
- **Easy tracking** - See at a glance how many downloads each person made

## Keyboard Shortcut

- **Alt+Shift+D** - Toggle button visibility

## View Your Logs

1. Access your Google Apps Script deployment URL in a browser
2. It will show a **dashboard with each user's tab as a separate section**
3. Each section shows:
   - **User name** as heading (👤 সহান)
   - **Button #, Timestamp, Details** for each successful download

Example:
```
👤 সহান
| Serial | Button # | Timestamp | Details |
|--------|----------|-----------|---------|
| 1      | 1        | ১৫/৬/২০২৬ | Print button clicked... |
| 2      | 2        | ১৫/৬/२०२६ | Print button clicked... |

👤 রফিকুল
| Serial | Button # | Timestamp | Details |
|--------|----------|-----------|---------|
| 1      | 3        | ১৫/६/२०२६ | Print button clicked... |
```

## Troubleshooting

**Button not showing?**
- Press Alt+Shift+D to toggle visibility
- Reload the page

**Data not logging?**
- Check if Google Apps Script URL is correctly set
- Open browser Developer Console (F12) to see error messages
- Make sure Google Sheet ID is correct

**Permission Issues?**
- Make sure you deployed the script with "Anyone" access
- The script must execute as your Google Account
