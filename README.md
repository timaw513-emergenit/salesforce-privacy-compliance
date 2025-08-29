# Salesforce Privacy Compliance App

A comprehensive web application for managing privacy compliance in Salesforce, including GDPR, CCPA, and other data protection regulations. Features a modern web UI and RESTful API built with Node.js and Express.

## 🚀 Quick Start

1. **Setup the application:**
   ```bash
   chmod +x setup.sh
   ./setup.sh
   ```

2. **Configure your Salesforce credentials:**
   ```bash
   cp .env.template .env
   # Edit .env with your Salesforce username, password, and security token
   ```

3. **Start the application:**
   ```bash
   npm start
   ```

4. **Open the web interface:**
   - Navigate to: http://localhost:3000
   - The web UI provides a dashboard for all privacy compliance activities

## 📋 Features

### 🔍 Data Discovery
- Automatically scan Salesforce objects for personal data
- Identify PII fields and assess compliance risk
- Risk scoring based on data sensitivity and volume
- Visual dashboard showing data distribution

### 👤 Consent Management
- Record and track user consents
- Support for multiple consent types (Marketing, Analytics, etc.)
- Automatic consent expiration handling
- Real-time consent status tracking

### ⚖️ Data Subject Rights
- Handle GDPR/CCPA data subject access requests (DSAR)
- Automated data export and deletion
- Request tracking and status updates
- Compliance with 30-day response requirements

### 📊 Compliance Dashboard
- Real-time compliance metrics and KPIs
- Interactive charts and visualizations
- Recent activity tracking
- Compliance score calculation

### 🔒 Audit & Reporting
- Complete audit trail of all privacy activities
- Compliance reporting with risk assessment
- Export capabilities for regulatory reporting
- Advanced filtering and search

## 🏗️ Architecture

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Web Browser   │    │    Node.js App   │    │   Salesforce    │
│                 │◄──►│                  │◄──►│                 │
│  - Dashboard    │    │  - Express.js    │    │  - Standard     │
│  - Forms        │    │  - REST API      │    │    Objects      │
│  - Charts       │    │  - SF CLI        │    │  - Custom       │
└─────────────────┘    └──────────────────┘    │    Objects      │
                                               └─────────────────┘
```

## 📁 Project Structure

```
├── src/
│   ├── index.js                      # Main application entry
│   ├── utils/
│   │   └── salesforce-connector.js   # Salesforce CLI wrapper
│   └── privacy-compliance/
│       ├── data-discovery.js         # Data discovery module
│       ├── consent-manager.js        # Consent management
│       ├── subject-rights.js         # DSAR handling
│       └── audit-reporter.js         # Compliance reporting
├── public/
│   └── index.html                    # Web UI dashboard
├── package.json                      # Dependencies and scripts
├── .env.template                     # Environment configuration
└── setup.sh                         # Quick setup script
```

## 🔧 API Endpoints

### Data Discovery
- `GET /api/data-discovery/scan` - Start data discovery scan
- `GET /api/data-discovery/personal-data` - Get PII mapping

### Consent Management
- `POST /api/consent/record` - Record new consent
- `GET /api/consent/:contactId` - Get consent status

### Subject Rights
- `POST /api/subject-rights/request` - Create DSAR
- `GET /api/subject-rights/export/:contactId` - Export personal data

### Audit & Reporting
- `GET /api/audit/compliance-report` - Generate compliance report
- `GET /health` - Application health check

## ⚙️ Configuration

### Salesforce Authentication

The app supports two authentication methods:

#### Method 1: Username/Password (Development)
```env
SF_USERNAME=your-username@company.com
SF_PASSWORD=your-password
SF_SECURITY_TOKEN=your-security-token
```

#### Method 2: JWT (Production - Recommended)
```env
SF_USERNAME=your-username@company.com
SF_JWT_KEY_FILE=./config/server.key
SF_CLIENT_ID=your-connected-app-client-id
```

### Application Settings
```env
NODE_ENV=development
PORT=3000
LOG_LEVEL=info
```

## 🚀 Running the Application

### Development Mode
```bash
npm run dev
```
- Starts with nodemon for auto-restart
- Detailed logging enabled
- Hot reload for code changes

### Production Mode
```bash
npm start
```
- Optimized for production
- Error handling and logging
- Process management ready

## 📱 Web Interface

The web UI provides:

1. **Overview Dashboard**
   - KPI cards showing compliance metrics
   - Charts for risk distribution and consent trends
   - Recent activity feed

2. **Data Discovery Tab**
   - Start/monitor data scans
   - View discovered PII by object
   - Risk assessment results

3. **Consent Management Tab**
   - Record new consents
   - Search consent history
   - View consent status by contact

4. **Subject Rights Tab**
   - Create new DSAR requests
   - Track request status
   - Process data exports/deletions

5. **Audit Logs Tab**
   - View complete audit trail
   - Filter by date, action, user
   - Export audit reports

## 🛡️ Security Features

- All personal data exports are logged
- Audit trail for all privacy activities
- Field-level encryption recommendations
- IP address tracking for consent changes
- Secure API endpoints with validation

## 📊 Compliance Standards

The app helps with compliance for:

- **GDPR** (General Data Protection Regulation)
- **CCPA** (California Consumer Privacy Act)
- **PIPEDA** (Personal Information Protection and Electronic Documents Act)
- **Other regional privacy laws**

## 🔧 Development

### Adding New Features
1. Create new modules in `src/privacy-compliance/`
2. Add API routes in `src/index.js`
3. Update web UI in `public/index.html`

### Testing
```bash
npm test
```

### Linting
```bash
npm run lint
```

## 🚨 Troubleshooting

### Common Issues

**"Failed to connect to Salesforce"**
- Check your credentials in `.env`
- Verify Salesforce CLI is installed: `sf --version`
- Test connection: `sf org list`

**"Permission denied"**
- Ensure user has API access
- Check field-level security permissions
- Verify custom object access

**"Port already in use"**
- Change PORT in `.env` file
- Kill existing process: `lsof -ti:3000 | xargs kill`

### Logs
Application logs are stored in:
- `logs/combined.log` - All application logs
- `logs/error.log` - Error logs only

View real-time logs:
```bash
tail -f logs/combined.log
```

## 📚 Documentation

- [Salesforce CLI Reference](https://developer.salesforce.com/docs/atlas.en-us.sfdx_cli_reference.meta/sfdx_cli_reference/)
- [GDPR Compliance Guide](https://gdpr.eu/compliance/)
- [Express.js Documentation](https://expressjs.com/)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues or questions:
- Check the troubleshooting section above
- Review application logs
- Create an issue in the repository

---

**⚠️ Important Security Note:**
This application handles sensitive personal data. Ensure proper security measures are in place before deploying to production, including secure credential storage, network security, and access controls.