const jsforce = require('jsforce');

class SalesforceConnection {
    constructor() {
        this.conn = null;
        this.isConnected = false;
    }

    async connect() {
        if (this.isConnected && this.conn) {
            return this.conn;
        }

        try {
            this.conn = new jsforce.Connection({
                loginUrl: process.env.SF_LOGIN_URL || 'https://login.salesforce.com'
            });

            const username = process.env.SF_USERNAME;
            const password = process.env.SF_PASSWORD;
            const securityToken = process.env.SF_SECURITY_TOKEN || '';
            
            await this.conn.login(username, password + securityToken);
            this.isConnected = true;
            
            console.log('Connected to Salesforce successfully');
            return this.conn;
        } catch (error) {
            console.error('Salesforce connection error:', error.message);
            throw new Error(`Failed to connect to Salesforce: ${error.message}`);
        }
    }

    async query(soql) {
        const conn = await this.connect();
        return await conn.query(soql);
    }

    async sobject(objectName) {
        const conn = await this.connect();
        return conn.sobject(objectName);
    }
}

module.exports = new SalesforceConnection();
