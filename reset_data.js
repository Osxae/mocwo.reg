const fs = require('fs');
const path = require('path');
const XLSX = require('xlsx');

const DATA_FILE = path.join(__dirname, 'data.xlsx');
const BACKUP_DIR = path.join(__dirname, 'backups');
const SHEET_NAME = 'Sheet1';

if (!fs.existsSync(BACKUP_DIR)) fs.mkdirSync(BACKUP_DIR);

if (fs.existsSync(DATA_FILE)) {
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const backupPath = path.join(BACKUP_DIR, `data.${ts}.xlsx`);
  fs.copyFileSync(DATA_FILE, backupPath);
  console.log('Backed up existing data.xlsx to', backupPath);
} else {
  console.log('No existing data.xlsx found — creating a new one');
}

const header = [['name', 'level', 'residence', 'email', 'message']];
const ws = XLSX.utils.aoa_to_sheet(header);
const wb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(wb, ws, SHEET_NAME);
XLSX.writeFile(wb, DATA_FILE);

console.log('Created fresh data.xlsx with header row');
