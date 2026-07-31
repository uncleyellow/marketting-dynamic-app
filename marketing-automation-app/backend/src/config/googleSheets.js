const { google } = require('googleapis');
const env = require('./env');
const logger = require('./logger');

let sheetsClient = null;

/**
 * Returns a singleton, authenticated Google Sheets API client.
 * Auth is done via a Service Account (JWT), no OAuth popup needed.
 */
async function getSheetsClient() {
  if (sheetsClient) return sheetsClient;

  const auth = new google.auth.JWT({
    email: env.GOOGLE_CLIENT_EMAIL,
    key: env.GOOGLE_PRIVATE_KEY,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  await auth.authorize().catch((err) => {
    logger.error(`Google Sheets auth failed: ${err.message}`);
    throw err;
  });

  sheetsClient = google.sheets({ version: 'v4', auth });
  return sheetsClient;
}

module.exports = { getSheetsClient, SPREADSHEET_ID: env.GOOGLE_SHEET_ID };
