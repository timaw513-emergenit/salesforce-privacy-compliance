# 🚀 GitHub Deployment Guide

This guide walks you through securely deploying your Salesforce Privacy Compliance Dashboard to GitHub while protecting your sensitive credentials.

## 🔒 Pre-Deployment Security Checklist

Before deploying, verify these critical security measures:

- [ ] ✅ `.env` file is NOT committed to git
- [ ] ✅ `.sfdx/` directory is ignored
- [ ] ✅ `.sf/` directory is ignored  
- [ ] ✅ Private keys (`*.key`, `*.pem`) are ignored
- [ ] ✅ No hardcoded credentials in source files
- [ ] ✅ `.env.template` provides example configuration

## 🎯 Quick Deployment (Recommended)

### Option 1: Automated Script
```bash
# Make the deployment script executable
chmod +x deploy-to-github.sh

# Run the secure deployment script
./deploy-to-github.sh
```

This script will:
- ✅ Perform comprehensive security checks
- ✅ Verify no sensitive files are included
- ✅ Show you exactly what will be committed
- ✅ Ask for confirmation before proceeding
- ✅ Push to your GitHub repository safely

### Option 2: Manual Deployment
If you prefer manual control:

```bash
# 1. Initialize git (if not already done)
git init

# 2. Add the GitHub remote
git remote add origin https://github.com/timaw513-emergenit/salesforce-privacy-compliance.git

# 3. Verify .gitignore is protecting sensitive files
git status
# Make sure .env, .sfdx/, .sf/ are NOT listed

# 4. Stage all files
git add .

# 5. Review what will be committed
git status

# 6. Create initial commit
git commit -m "Initial commit: Salesforce Privacy Compliance Dashboard

Features:
- Complete web-based privacy compliance dashboard
- SFDX CLI integration for real Salesforce data
- PII discovery and risk assessment
- Consent management system
- Data subject rights automation (GDPR/CCPA)
- Comprehensive audit logging
- Real-time compliance metrics

Security:
- Environment variables properly configured
- Sensitive credentials excluded via .gitignore
- SFDX authentication files protected"

# 7. Push to GitHub
git branch -M main
git push -u origin main
```

## 🛡️ Security Verification

After deployment, verify security:

### Check Repository Contents
1. Visit: https://github.com/timaw513-emergenit/salesforce-privacy-compliance
2. Verify these files are **NOT** present:
   - ❌ `.env`
   - ❌ `.sfdx/` directory
   - ❌ `.sf/` directory
   - ❌ Any `.key` files
   - ❌ Any files with credentials

### Verify Protected Files
These files **SHOULD** be present:
- ✅ `README.md`
- ✅ `package.json`
- ✅ `.env.template`
- ✅ `.gitignore`
- ✅ `SECURITY.md`
- ✅ Source code files
- ✅ Force-app Salesforce metadata

## 🔧 Post-Deployment Setup

### For New Contributors
When someone clones your repository:

```bash
# 1. Clone the repository
git clone https://github.com/timaw513-emergenit/salesforce-privacy-compliance.git
cd salesforce-privacy-compliance

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.template .env
# Edit .env with actual Salesforce credentials

# 4. Authenticate with Salesforce CLI
sf org login web --alias privacy-compliance-org

# 5. Start the application
npm start
```

### Repository Settings
Consider configuring these GitHub repository settings:

1. **Branch Protection Rules**
   - Require pull request reviews
   - Require status checks to pass
   - Restrict pushes to main branch

2. **Security Settings**
   - Enable vulnerability alerts
   - Enable automatic security updates
   - Configure secret scanning

3. **Repository Topics**
   - Add relevant topics: `salesforce`, `privacy`, `gdpr`, `ccpa`, `compliance`

## 🚨 Emergency Procedures

### If Credentials Were Accidentally Committed

**STOP** - Do not just delete and recommit. Git history preserves everything.

1. **Immediately revoke exposed credentials:**
   ```bash
   # Change Salesforce password immediately
   # Regenerate security token
   # Deactivate connected apps if using JWT
   ```

2. **Clean git history:**
   ```bash
   # Install git-filter-repo
   pip install git-filter-repo
   
   # Remove sensitive file from entire history
   git filter-repo --invert-paths --path .env
   
   # Force push (this rewrites history)
   git push origin --force --all
   ```

3. **Notify team members:**
   - All team members must re-clone the repository
   - Old local clones contain the sensitive data

### Credential Rotation Schedule

Set up regular credential rotation:
- **Development**: Monthly
- **Staging**: Quarterly  
- **Production**: Quarterly (or immediately if compromised)

## 📊 Monitoring and Maintenance

### GitHub Actions Monitoring
The repository includes automated CI/CD that checks:
- ✅ Security scanning for committed secrets
- ✅ Code quality checks
- ✅ Application health tests
- ✅ Documentation validation

### Regular Security Reviews
Monthly checklist:
- [ ] Review repository access permissions
- [ ] Check for new security alerts
- [ ] Verify all contributors have proper access levels
- [ ] Update dependencies with security patches
- [ ] Review audit logs for unusual activity

## 🔗 Related Documentation

- [SECURITY.md](./SECURITY.md) - Comprehensive security guidelines
- [README.md](./README.md) - Application documentation
- [.env.template](./.env.template) - Environment configuration template

## 🆘 Troubleshooting

### Common Issues

**"remote: Support for password authentication was removed"**
```bash
# Use SSH instead of HTTPS
git remote set-url origin git@github.com:timaw513-emergenit/salesforce-privacy-compliance.git
```

**"Permission denied (publickey)"**
```bash
# Set up SSH key authentication
ssh-keygen -t ed25519 -C "your-email@example.com"
# Add the public key to GitHub Settings > SSH Keys
```

**"Repository not found"**
- Verify the repository URL is correct
- Ensure you have push access to the repository

### Getting Help

If you encounter issues:
1. Check the GitHub Actions logs for automated feedback
2. Review the SECURITY.md file for detailed guidelines
3. Verify all scripts have executable permissions: `chmod +x *.sh`

## ✅ Deployment Checklist

Final verification before considering deployment complete:

- [ ] Repository is accessible at: https://github.com/timaw513-emergenit/salesforce-privacy-compliance
- [ ] README displays correctly with proper formatting
- [ ] No sensitive files are visible in the repository
- [ ] `.env.template` provides clear setup instructions
- [ ] GitHub Actions are running successfully (if configured)
- [ ] Repository topics and description are set appropriately
- [ ] Team members can successfully clone and set up locally

---

**🎉 Congratulations!** Your Salesforce Privacy Compliance Dashboard is now securely deployed to GitHub while keeping your credentials safe.
