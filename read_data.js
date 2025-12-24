const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

const DATA_FILE = path.join(__dirname, 'data.xlsx');
if (!fs.existsSync(DATA_FILE)) {
  console.error('data.xlsx not found');
  process.exit(1);
}

const wb = XLSX.readFile(DATA_FILE);
const sheetName = wb.SheetNames[0];
const ws = wb.Sheets[sheetName];
const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });
console.log(JSON.stringify(rows, null, 2));
