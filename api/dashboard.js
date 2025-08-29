const express = require('express');
const router = express.Router();
const sf = require('./salesforce');

// GET /api/audit/dashboard - Dashboard metrics
router.get('/dashboard', async (req, res) => {
    try {
        // Query basic metrics from Salesforce
        const accountQuery = "SELECT COUNT() FROM Account";
        const contactQuery = "SELECT COUNT() FROM Contact";  
        const leadQuery = "SELECT COUNT() FROM Lead";
        
        const [accounts, contacts, leads] = await Promise.all([
            sf.query(accountQuery),
            sf.query(contactQuery),
            sf.query(leadQuery)
        ]);

        const totalRecords = accounts.totalSize + contacts.totalSize + leads.totalSize;
        
        // For now, calculate mock compliance ratios based on real record counts
        const compliantRecords = Math.floor(totalRecords * 0.78);
        const pendingRecords = Math.floor(totalRecords * 0.12); 
        const nonCompliantRecords = totalRecords - compliantRecords - pendingRecords;

        const dashboardData = {
            totalRecords,
            compliantRecords,
            pendingRecords,
            nonCompliantRecords,
            piiFields: 45 // This will be calculated from metadata later
        };

        res.json({
            success: true,
            data: dashboardData
        });
        
    } catch (error) {
        console.error('Dashboard API error:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to fetch dashboard metrics'
        });
    }
});

module.exports = router;
