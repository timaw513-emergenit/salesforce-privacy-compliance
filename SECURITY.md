# Security Policy for Salesforce Privacy Compliance Dashboard

## 🔒 Security Overview

This application handles sensitive personal data and requires robust security measures. This document outlines the security considerations and best practices for deploying and maintaining the application.

## 🚨 Critical Security Files

**NEVER commit these files to version control:**

- `.env` - Contains Salesforce credentials and API keys
- `.sfdx/` - Salesforce CLI authentication data
- `.sf/` - Salesforce CLI authentication data (newer format)
- `*.key` - Private keys and certificates
- `server.key`, `jwt-private-key.pem` - JWT authentication keys
- Any files containing passwords, tokens, or API keys

## 🛡️ Environment Variables Security

### Production Deployment

For production deployments, use secure environment variable management:

```bash
# Use your platform's secure environment variable system
# Examples:
# - Heroku: heroku config:set SF_USERNAME=your-username
# - AWS: AWS Systems Manager Parameter Store
# - Azure: Azure Key Vault
# - Google Cloud: Secret Manager
```

### Development Setup

1. Copy `.env.template` to `.env`
2. Fill in your credentials
3. **Never commit `.env` to git**
4. Use different credentials for development/staging/production

## 🔐 Authentication Methods

### Method 1: Username/Password (Development Only)
```env
SF_USERNAME=your-username@company.com
SF_PASSWORD=your-password
SF_SECURITY_TOKEN=your-security-token
```

⚠️ **Warning**: Less secure, use only for development

### Method 2: JWT (Recommended for Production)
```env
SF_USERNAME=your-username@company.com
SF_JWT_KEY_FILE=/secure/path/server.key
SF_CLIENT_ID=your-connected-app-client-id
```

✅ **Recommended**: More secure for automated/production environments

## 🔍 Security Checklist

### Pre-Deployment
- [ ] Verify `.gitignore` includes all sensitive files
- [ ] Confirm no credentials are hard-coded in source files
- [ ] Test with environment variables only
- [ ] Run security scan: `./scripts/security-check.sh`

### Production Deployment
- [ ] Use JWT authentication
- [ ] Store private keys outside web directory
- [ ] Enable HTTPS/SSL
- [ ] Configure firewall rules
- [ ] Set up monitoring and alerting
- [ ] Regular security updates

### Ongoing Maintenance
- [ ] Rotate credentials regularly (quarterly)
- [ ] Monitor access logs
- [ ] Review user permissions
- [ ] Keep dependencies updated
- [ ] Conduct security audits

## 🔗 Salesforce Security

### Connected App Configuration
When setting up JWT authentication:

1. Create a Connected App in Salesforce
2. Enable OAuth Settings
3. Use Certificate for JWT
4. Set appropriate OAuth scopes:
   - `api` - Access and manage data
   - `refresh_token` - Maintain access
   - `offline_access` - Access at any time

### User Permissions
The Salesforce user should have:
- API Enabled permission
- Access to privacy-related objects
- Appropriate profile/permission sets
- IP restrictions (if needed)

## 🛠️ Security Tools and Scripts

### Automated Security Checks
```bash
# Run before any deployment
./scripts/security-check.sh
```

### Environment Validation
```bash
# Validate environment setup
./scripts/validate-env.sh
```

### Credential Rotation
```bash
# Rotate Salesforce credentials
./scripts/rotate-credentials.sh
```

## 📊 Data Protection

### Personal Data Handling
- All personal data exports are logged
- Data retention policies enforced
- Automatic data anonymization after retention period
- Encryption at rest and in transit

### Audit Trail
- Complete audit trail of all privacy activities
- Immutable log entries
- Regular backup of audit data
- Compliance reporting capabilities

## 🚨 Incident Response

### Security Breach Protocol
1. Immediately revoke affected credentials
2. Assess scope of potential data exposure
3. Document the incident
4. Notify relevant stakeholders
5. Implement corrective measures
6. Conduct post-incident review

### Emergency Contacts
- **Security Team**: security@yourcompany.com
- **Salesforce Admin**: sf-admin@yourcompany.com
- **Compliance Officer**: compliance@yourcompany.com

## 📝 Compliance Requirements

### GDPR Compliance
- Right to access, rectify, delete personal data
- Data minimization and purpose limitation
- Consent management and withdrawal
- Data protection by design and default

### CCPA Compliance
- Consumer rights to know, delete, opt-out
- Non-discrimination for privacy choices
- Service provider agreements
- Privacy policy requirements

## 🔄 Regular Security Reviews

### Monthly
- Review access logs
- Check for security updates
- Validate credential rotation schedule

### Quarterly
- Security audit
- Penetration testing
- Compliance assessment
- Documentation updates

### Annually
- Full security review
- Third-party security assessment
- Disaster recovery testing
- Security training for team

## 📞 Reporting Security Issues

If you discover a security vulnerability:

1. **DO NOT** create a public GitHub issue
2. Email security details to: security@yourcompany.com
3. Include steps to reproduce
4. Allow reasonable time for response
5. Follow responsible disclosure practices

## 📚 Additional Resources

- [Salesforce Security Guide](https://developer.salesforce.com/docs/atlas.en-us.securityImplGuide.meta/securityImplGuide/)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [GDPR Compliance Guide](https://gdpr.eu/compliance/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)

---

**Last Updated**: August 2025  
**Version**: 1.0  
**Classification**: Internal Use Only
