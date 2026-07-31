const { v4: uuidv4 } = require('uuid');
const { getSheetsClient, SPREADSHEET_ID } = require('../config/googleSheets');
const logger = require('../config/logger');

/**
 * SheetModel
 * A generic ORM-like wrapper that treats a single Google Sheet tab
 * as a relational table. Row 1 = column headers, "id" is the primary key.
 *
 * All models (User, Post, Campaign, ...) extend / instantiate this class
 * with their own sheetName + columns definition.
 */
class SheetModel {
  /**
   * @param {string} sheetName - Tab name in the spreadsheet (e.g. "Users")
   * @param {string[]} columns - Ordered list of column headers
   */
  constructor(sheetName, columns) {
    this.sheetName = sheetName;
    this.columns = columns; // e.g. ['id','name','email',...]
  }

  async _sheets() {
    return getSheetsClient();
  }

  /** Ensure the sheet/tab exists with a header row. Call once on bootstrap. */
  async ensureSheetExists() {
    const sheets = await this._sheets();
    const meta = await sheets.spreadsheets.get({ spreadsheetId: SPREADSHEET_ID });
    const exists = meta.data.sheets.some((s) => s.properties.title === this.sheetName);

    if (!exists) {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId: SPREADSHEET_ID,
        requestBody: { requests: [{ addSheet: { properties: { title: this.sheetName } } }] },
      });
      await sheets.spreadsheets.values.update({
        spreadsheetId: SPREADSHEET_ID,
        range: `${this.sheetName}!A1`,
        valueInputOption: 'RAW',
        requestBody: { values: [this.columns] },
      });
      logger.info(`Created sheet tab: ${this.sheetName}`);
    }
  }

  /** Read all rows and map them into JS objects keyed by column header */
  async findAll(filterFn = null) {
    const sheets = await this._sheets();
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: `${this.sheetName}!A1:ZZ`,
    });
    const rows = res.data.values || [];
    if (rows.length === 0) return [];
    const headers = rows[0];
    const records = rows.slice(1).map((row, idx) => {
      const obj = { _rowIndex: idx + 2 }; // actual sheet row number (1-based, +1 for header)
      headers.forEach((h, i) => (obj[h] = row[i] !== undefined ? row[i] : ''));
      return obj;
    });
    return filterFn ? records.filter(filterFn) : records;
  }

  async findById(id) {
    const all = await this.findAll();
    return all.find((r) => r.id === id) || null;
  }

  async findOne(filterFn) {
    const all = await this.findAll();
    return all.find(filterFn) || null;
  }

  /** Insert a new row. Auto-generates UUID id + createdAt/updatedAt if columns exist */
  async create(data) {
    const sheets = await this._sheets();
    const now = new Date().toISOString();
    const record = {
      id: data.id || uuidv4(),
      ...data,
    };
    if (this.columns.includes('createdAt') && !record.createdAt) record.createdAt = now;
    if (this.columns.includes('updatedAt')) record.updatedAt = now;

    const row = this.columns.map((c) => (record[c] !== undefined ? record[c] : ''));
    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: `${this.sheetName}!A1`,
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      requestBody: { values: [row] },
    });
    return record;
  }

  /** Update a row by id (partial update) */
  async update(id, data) {
    const all = await this.findAll();
    const target = all.find((r) => r.id === id);
    if (!target) return null;

    if (this.columns.includes('updatedAt')) data.updatedAt = new Date().toISOString();
    const merged = { ...target, ...data };
    const row = this.columns.map((c) => (merged[c] !== undefined ? merged[c] : ''));

    const sheets = await this._sheets();
    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `${this.sheetName}!A${target._rowIndex}:${this._colLetter(this.columns.length)}${target._rowIndex}`,
      valueInputOption: 'RAW',
      requestBody: { values: [row] },
    });
    return merged;
  }

  /** Delete a row by id (clears the row content) */
  async delete(id) {
    const all = await this.findAll();
    const target = all.find((r) => r.id === id);
    if (!target) return false;

    const sheets = await this._sheets();
    const sheetMeta = await sheets.spreadsheets.get({ spreadsheetId: SPREADSHEET_ID });
    const sheetId = sheetMeta.data.sheets.find((s) => s.properties.title === this.sheetName).properties.sheetId;

    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SPREADSHEET_ID,
      requestBody: {
        requests: [
          {
            deleteDimension: {
              range: {
                sheetId,
                dimension: 'ROWS',
                startIndex: target._rowIndex - 1,
                endIndex: target._rowIndex,
              },
            },
          },
        ],
      },
    });
    return true;
  }

  _colLetter(n) {
    let letter = '';
    while (n > 0) {
      const rem = (n - 1) % 26;
      letter = String.fromCharCode(65 + rem) + letter;
      n = Math.floor((n - 1) / 26);
    }
    return letter;
  }
}

module.exports = SheetModel;
