const { execSync } = require('child_process');

class SalesforceConnection {
    constructor() {
        this.orgAlias = process.env.SF_ORG_ALIAS || 'privacy-compliance-org';
    }

    async query(soql) {
        try {
            // Use SFDX CLI to query Salesforce
            const command = `sfdx force:data:soql:query -q "${soql}" -u ${this.orgAlias} --json`;
            const result = execSync(command, { encoding: 'utf8' });
            const data = JSON.parse(result);
            
            if (data.status === 0) {
                return {
                    totalSize: data.result.totalSize,
                    records: data.result.records
                };
            } else {
                throw new Error(data.message || 'SFDX query failed');
            }
        } catch (error) {
            console.error('SFDX query error:', error.message);
            throw error;
        }
    }

    async testConnection() {
        try {
            const result = await this.query("SELECT COUNT() FROM User LIMIT 1");
            console.log('SFDX connection test successful');
            return true;
        } catch (error) {
            console.error('SFDX connection test failed:', error.message);
            return false;
        }
    }
}

module.exports = new SalesforceConnection();
