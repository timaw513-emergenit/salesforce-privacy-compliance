const express = require('express');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Basic middleware
app.use(express.json());
app.use(express.static('public'));

// Enable CORS
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    next();
});

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'clean-index.html'));
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Dashboard endpoint - mock data for now
app.get('/api/audit/dashboard', (req, res) => {
    console.log('Dashboard endpoint called');
    res.json({
        success: true,
        data: {
            totalRecords: 1250,
            compliantRecords: 980,
            pendingRecords: 150,
            nonCompliantRecords: 120,
            piiFields: 45
        }
    });
});

// Other API endpoints - placeholders
app.post('/api/discovery/scan', (req, res) => {
    res.json({
        success: true,
        data: { message: 'PII scan initiated', scanId: Date.now().toString() }
    });
});

app.post('/api/consent/record', (req, res) => {
    res.json({
        success: true,
        data: { message: 'Consent recorded', consentId: Date.now().toString() }
    });
});

app.get('/api/audit/events', (req, res) => {
    res.json({
        success: true,
        data: { events: [], totalEvents: 0 }
    });
});

app.get('/api/individual/lookup', (req, res) => {
    res.json({
        success: true,
        data: { individuals: [], totalFound: 0 }
    });
});

app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`🌐 Frontend: http://localhost:${PORT}`);
    console.log(`⚡ API Health: http://localhost:${PORT}/api/health`);
    console.log(`📊 Dashboard: http://localhost:${PORT}/api/audit/dashboard`);
});
