/**
 * KANAKA FINANCE - GOOGLE APPS SCRIPT BACKEND
 * 
 * INSTRUCTIONS:
 * 1. Open a Google Sheet.
 * 2. Go to Extensions > Apps Script.
 * 3. Delete any existing code and paste this script.
 * 4. Click "Deploy" > "New Deployment".
 * 5. Select "Web App".
 * 6. Set "Execute as" to "Me" and "Who has access" to "Anyone".
 * 7. Copy the Web App URL.
 * 8. In AI Studio, go to Settings > Secrets.
 * 9. Add a secret named VITE_GAS_WEBAPP_URL and paste the URL.
 */

function getSS() {
  try {
    return SpreadsheetApp.getActiveSpreadsheet();
  } catch (e) {
    // If not bound, you might need to provide a specific ID here
    // return SpreadsheetApp.openById("YOUR_SPREADSHEET_ID_HERE");
    throw new Error("Could not find active spreadsheet. Please ensure the script is bound to a Google Sheet.");
  }
}

function doGet(e) {
  const ss = getSS();
  
  // 1. Fetch Transactions
  const dataSheet = getOrCreateSheet(ss, "Data", ["ID", "Date", "Type", "Category", "Sub-Category", "Amount", "Description"]);
  const transactions = getRowsAsObjects(dataSheet);

  // 2. Fetch Budgets & OB
  const budgetSheet = getOrCreateSheet(ss, "Budget", ["Category", "Sub-Category", "Allocated", "Month"]);
  const budgetRows = getRowsAsObjects(budgetSheet);
  
  const budgets = budgetRows.filter(r => r.Category !== "__OB__");
  const obRow = budgetRows.find(r => r.Category === "__OB__");
  
  const response = {
    transactions: transactions.map(t => ({
      ...t,
      amount: parseFloat(t.Amount || 0),
      subCategory: t["Sub-Category"] || undefined
    })),
    budgets: budgets.map(b => ({
      category: b.Category,
      subCategory: b["Sub-Category"] || undefined,
      allocated: parseFloat(b.Allocated || 0),
      month: b.Month
    })),
    openingBalance: obRow ? parseFloat(obRow.Allocated || 0) : 0
  };

  return ContentService.createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const ss = getSS();
    const postData = JSON.parse(e.postData.contents);
    const action = postData.action;
    const data = postData.data;

    if (action === "addTransaction") {
      const sheet = getOrCreateSheet(ss, "Data", ["ID", "Date", "Type", "Category", "Sub-Category", "Amount", "Description"]);
      sheet.appendRow([
        Math.random().toString(36).substring(2, 9),
        data.date,
        data.type,
        data.category,
        data.subCategory || "",
        data.amount,
        data.description
      ]);
    } 
    else if (action === "updateBudget") {
      const sheet = getOrCreateSheet(ss, "Budget", ["Category", "Sub-Category", "Allocated", "Month"]);
      const rows = sheet.getDataRange().getValues();
      let found = false;
      
      for (let i = 1; i < rows.length; i++) {
        if (rows[i][0] === data.category && rows[i][1] === (data.subCategory || "") && rows[i][3] === data.month) {
          sheet.getRange(i + 1, 3).setValue(data.allocated);
          found = true;
          break;
        }
      }
      if (!found) {
        sheet.appendRow([data.category, data.subCategory || "", data.allocated, data.month]);
      }
    } 
    else if (action === "setOB") {
      const sheet = getOrCreateSheet(ss, "Budget", ["Category", "Sub-Category", "Allocated", "Month"]);
      const rows = sheet.getDataRange().getValues();
      let found = false;
      
      for (let i = 1; i < rows.length; i++) {
        if (rows[i][0] === "__OB__" && rows[i][3] === data.month) {
          sheet.getRange(i + 1, 3).setValue(data.amount);
          found = true;
          break;
        }
      }
      if (!found) {
        sheet.appendRow(["__OB__", "", data.amount, data.month]);
      }
    }

    return ContentService.createTextOutput(JSON.stringify({ status: "success" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

// HELPER FUNCTIONS
function getOrCreateSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
  }
  return sheet;
}

function getRowsAsObjects(sheet) {
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const rows = data.slice(1);
  return rows.map(row => {
    const obj = {};
    headers.forEach((header, i) => obj[header] = row[i]);
    return obj;
  });
}
