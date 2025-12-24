const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();
const XLSX = require('xlsx');
const fs = require('fs');

const app = express();

app.use(cors());
app.use(express.json());

// Basic HTTP auth for admin
function basicAuth(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) {
    res.set('WWW-Authenticate', 'Basic realm="Admin Area"');
    return res.status(401).send('Authentication required');
  }

  const parts = auth.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Basic') {
    res.set('WWW-Authenticate', 'Basic realm="Admin Area"');
    return res.status(401).send('Authentication required');
  }

  const creds = Buffer.from(parts[1], 'base64').toString();
  const idx = creds.indexOf(':');
  if (idx === -1) {
    res.set('WWW-Authenticate', 'Basic realm="Admin Area"');
    return res.status(401).send('Authentication required');
  }

  const user = creds.slice(0, idx);
  const pass = creds.slice(idx + 1);
  const ADMIN_USER = process.env.ADMIN_USER || 'admin';
  const ADMIN_PASS = process.env.ADMIN_PASS || 'password';

  if (user === ADMIN_USER && pass === ADMIN_PASS) return next();

  res.set('WWW-Authenticate', 'Basic realm="Admin Area"');
  return res.status(401).send('Access denied');
}

// Local Excel file used as datastore
const DATA_FILE = path.join(__dirname, 'data.xlsx');
const SHEET_NAME = 'Sheet1';

function ensureWorkbook() {
  if (!fs.existsSync(DATA_FILE)) {
    const header = [['name', 'level', 'residence', 'email', 'school']];
    const ws = XLSX.utils.aoa_to_sheet(header);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, SHEET_NAME);
    XLSX.writeFile(wb, DATA_FILE);
    console.log('✓ Created data.xlsx with header row');
  }
}

// POST /api/register - Add new user to sheet
app.post('/api/register', (req, res) => {
  const { name, level, residence, email, school } = req.body;

  if (!name || !level || !residence || !email) {
    return res.status(400).json({ success: false, error: 'Missing required fields' });
  }

  try {
    ensureWorkbook();
    const wb = XLSX.readFile(DATA_FILE);
    const sheetName = wb.SheetNames.includes(SHEET_NAME) ? SHEET_NAME : wb.SheetNames[0];
    const ws = wb.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });

    rows.push([name, level, residence, email, school || '']);

    const newWs = XLSX.utils.aoa_to_sheet(rows);
    wb.Sheets[sheetName] = newWs;
    XLSX.writeFile(wb, DATA_FILE);

    res.json({ success: true });
  } catch (err) {
    console.error('Excel append error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/users - Fetch all users from sheet
app.get('/api/users', basicAuth, (req, res) => {
  try {
    if (!fs.existsSync(DATA_FILE)) return res.json({ success: true, data: [] });

    const wb = XLSX.readFile(DATA_FILE);
    const sheetName = wb.SheetNames.includes(SHEET_NAME) ? SHEET_NAME : wb.SheetNames[0];
    const ws = wb.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });

    const dataRows = rows.slice(1); // Skip header
    const users = dataRows.map((row, index) => ({
      id: index,
      name: row[0] || '',
      level: row[1] || '',
      residence: row[2] || '',
      email: row[3] || '',
      school: row[4] || '',
    }));

    res.json({ success: true, data: users });
  } catch (err) {
    console.error('Excel fetch error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// GET /api/users/download/excel - Download users as Excel file (MUST come before :id route)
app.get('/api/users/download/excel', basicAuth, (req, res) => {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      const header = [['name', 'level', 'residence', 'email', 'school']];
      const ws = XLSX.utils.aoa_to_sheet(header);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, SHEET_NAME);
      const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'buffer' });
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename=registrations.xlsx');
      return res.send(buffer);
    }

    const wb = XLSX.readFile(DATA_FILE);
    const buffer = XLSX.write(wb, { bookType: 'xlsx', type: 'buffer' });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=registrations.xlsx');
    res.send(buffer);
  } catch (err) {
    console.error('Excel download error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// DELETE /api/users/:id - Delete a user by index
app.delete('/api/users/:id', basicAuth, (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ success: false, error: 'Invalid ID' });

    ensureWorkbook();
    const wb = XLSX.readFile(DATA_FILE);
    const sheetName = wb.SheetNames.includes(SHEET_NAME) ? SHEET_NAME : wb.SheetNames[0];
    const ws = wb.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1 });

    if (id < 0 || id >= rows.length - 1) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    // Remove the row (id + 1 because row 0 is header)
    rows.splice(id + 1, 1);

    const newWs = XLSX.utils.aoa_to_sheet(rows);
    wb.Sheets[sheetName] = newWs;
    XLSX.writeFile(wb, DATA_FILE);

    res.json({ success: true });
  } catch (err) {
    console.error('Excel delete error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// Protect admin page
app.get('/admin.html', basicAuth, (req, res) => {
  res.sendFile(path.join(__dirname, 'admin.html'));
});

// Serve static files (after protected routes)
app.use(express.static(__dirname));

const PORT = process.env.PORT || 3000;

// Ensure workbook then start server
ensureWorkbook();
app.listen(PORT, () => {
  console.log(`✓ Server running on http://localhost:${PORT}`);
  console.log(`  Register: http://localhost:${PORT}/register.html`);
  console.log(`  Admin:    http://localhost:${PORT}/admin.html`);
});
