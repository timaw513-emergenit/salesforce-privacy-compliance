import { LightningElement, api, track, wire } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { refreshApex } from '@salesforce/apex';
import { getRecord } from 'lightning/uiRecordApi';
import getIndividualConsent from '@salesforce/apex/ConsentManagementController.getIndividualConsent';
import updateIndividualConsent from '@salesforce/apex/ConsentManagementController.updateIndividualConsent';
import getAuditHistory from '@salesforce/apex/ConsentManagementController.getAuditHistory';
import getDashboardMetrics from '@salesforce/apex/ConsentManagementController.getDashboardMetrics';
import testIndividualExists from '@salesforce/apex/ConsentManagementController.testIndividualExists';

// Import Individual fields for record context
import INDIVIDUAL_ID_FIELD from '@salesforce/schema/Individual.Id';
import INDIVIDUAL_NAME_FIELD from '@salesforce/schema/Individual.Name';

export default class PrivacyConsentManagement extends LightningElement {
    // Public property to accept record ID from record page
    @api recordId;
    
    @track individualId = '';
    @track consentData = {};
    @track auditHistory = [];
    @track dashboardMetrics = {};
    @track isLoading = false;
    @track activeTab = 'consent';
    @track hasLoadedIndividual = false;
    @track expandedAuditRecords = new Set();
    @track selectedAuditRecord = null;
    @track showAuditModal = false;
    @track isRecordPage = false;
    
    // Store the wired result for refresh
    wiredConsentResult;
    wiredDashboardResult;

    // Wire to get Individual record data when on record page
    @wire(getRecord, { 
        recordId: '$recordId', 
        fields: [INDIVIDUAL_ID_FIELD, INDIVIDUAL_NAME_FIELD] 
    })
    wiredIndividualRecord({ error, data }) {
        if (this.recordId && data) {
            this.individualId = data.id;
            this.isRecordPage = true;
            this.hasLoadedIndividual = true;
            console.log('Loaded from record context:', this.individualId);
        } else if (error) {
            console.error('Error loading Individual record:', error);
        }
    }

    connectedCallback() {
        // If we have a recordId, this is a record page context
        if (this.recordId) {
            this.isRecordPage = true;
            this.individualId = this.recordId;
            this.hasLoadedIndividual = true;
        }
    }

    // Wire methods for reactive data
    @wire(getIndividualConsent, { individualId: '$individualId' })
    wiredConsentData(result) {
        this.wiredConsentResult = result;
        const { error, data } = result;
        
        // Only process if we have an ID and user has loaded (or we're on record page)
        if (!this.hasValidIndividualId || (!this.hasLoadedIndividual && !this.isRecordPage)) {
            return;
        }
        
        if (data) {
            console.log('Consent data loaded:', data);
            this.consentData = { ...data };
        } else if (error) {
            console.error('Wire error:', error);
            this.showErrorToast('Error loading consent data', error.body?.message || error.message);
        }
    }

    @wire(getDashboardMetrics)
    wiredDashboardMetrics(result) {
        this.wiredDashboardResult = result;
        const { error, data } = result;
        
        if (data) {
            console.log('Dashboard metrics loaded:', data);
            this.dashboardMetrics = { ...data };
        } else if (error) {
            console.error('Dashboard metrics error:', error);
        }
    }

    // Computed properties
    get hasValidIndividualId() {
        return this.individualId && this.individualId.length >= 15;
    }

    get hasIndividualId() {
        return this.hasValidIndividualId && (this.hasLoadedIndividual || this.isRecordPage);
    }

    get showIndividualIdInput() {
        // Hide input field when on record page
        return !this.isRecordPage;
    }

    get pageTitle() {
        if (this.isRecordPage) {
            return `Privacy Audit - ${this.individualName}`;
        }
        return 'Privacy Compliance Management';
    }

    get consentFields() {
        return [
            {
                key: 'HasOptedOutProcessing',
                label: 'Opted Out of Processing',
                value: this.consentData.HasOptedOutProcessing || false,
                type: 'checkbox',
                description: 'Individual has opted out of data processing'
            },
            {
                key: 'HasOptedOutProfiling',
                label: 'Opted Out of Profiling',
                value: this.consentData.HasOptedOutProfiling || false,
                type: 'checkbox',
                description: 'Individual has opted out of profiling activities'
            },
            {
                key: 'HasOptedOutSolicit',
                label: 'Opted Out of Solicitation',
                value: this.consentData.HasOptedOutSolicit || false,
                type: 'checkbox',
                description: 'Individual has opted out of marketing solicitation'
            },
            {
                key: 'HasOptedOutTracking',
                label: 'Opted Out of Tracking',
                value: this.consentData.HasOptedOutTracking || false,
                type: 'checkbox',
                description: 'Individual has opted out of tracking activities'
            },
            {
                key: 'HasOptedOutGeoTracking',
                label: 'Opted Out of Geo Tracking',
                value: this.consentData.HasOptedOutGeoTracking || false,
                type: 'checkbox',
                description: 'Individual has opted out of geo location tracking'
            },
            {
                key: 'ShouldForget',
                label: 'Should Forget',
                value: this.consentData.ShouldForget || false,
                type: 'checkbox',
                description: 'Individual has requested to be forgotten'
            },
            {
                key: 'SendIndividualData',
                label: 'Send Individual Data',
                value: this.consentData.SendIndividualData || false,
                type: 'checkbox',
                description: 'Individual has requested data export'
            },
            {
                key: 'CanStorePiiElsewhere',
                label: 'Can Store PII Elsewhere',
                value: this.consentData.CanStorePiiElsewhere || false,
                type: 'checkbox',
                description: 'Consent to store PII in external systems'
            }
        ];
    }

    get tabClasses() {
        return {
            consent: `slds-tabs_default__item ${this.activeTab === 'consent' ? 'slds-is-active' : ''}`,
            audit: `slds-tabs_default__item ${this.activeTab === 'audit' ? 'slds-is-active' : ''}`,
            dashboard: `slds-tabs_default__item ${this.activeTab === 'dashboard' ? 'slds-is-active' : ''}`
        };
    }

    get tabContentClasses() {
        return {
            consent: `slds-tabs_default__content ${this.activeTab === 'consent' ? 'slds-show' : 'slds-hide'}`,
            audit: `slds-tabs_default__content ${this.activeTab === 'audit' ? 'slds-show' : 'slds-hide'}`,
            dashboard: `slds-tabs_default__content ${this.activeTab === 'dashboard' ? 'slds-show' : 'slds-hide'}`
        };
    }

    get individualName() {
        if (this.consentData.FirstName && this.consentData.LastName) {
            return `${this.consentData.FirstName} ${this.consentData.LastName}`;
        } else if (this.consentData.LastName) {
            return this.consentData.LastName;
        } else if (this.consentData.FirstName) {
            return this.consentData.FirstName;
        }
        return 'Unknown Individual';
    }

    get hasAuditHistory() {
        return this.auditHistory && this.auditHistory.length > 0;
    }

    // Event handlers
    handleIndividualIdChange(event) {
        this.individualId = event.target.value;
        console.log('Individual ID changed to:', this.individualId);
    }

    handleConsentChange(event) {
        const fieldName = event.target.dataset.field;
        const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
        
        this.consentData = {
            ...this.consentData,
            [fieldName]: value
        };
        
        console.log(`Consent field ${fieldName} changed to:`, value);
    }

    handleTabClick(event) {
        event.preventDefault();
        const tabName = event.target.dataset.tab;
        this.activeTab = tabName;
        console.log('Tab changed to:', tabName);

        // Load data when switching to specific tabs
        if (tabName === 'audit' && this.hasIndividualId) {
            this.loadAuditHistory();
        } else if (tabName === 'dashboard') {
            this.refreshDashboard();
        }
    }

    handleAuditRecordClick(event) {
        event.preventDefault();
        const recordId = event.currentTarget.dataset.recordId;
        const record = this.auditHistory.find(r => r.Id === recordId);
        
        if (record) {
            this.selectedAuditRecord = record;
            this.showAuditModal = true;
            console.log('Audit record selected:', record);
        }
    }

    handleCloseAuditModal() {
        this.showAuditModal = false;
        this.selectedAuditRecord = null;
    }

    handleToggleAuditDetails(event) {
        event.preventDefault();
        const recordId = event.currentTarget.dataset.recordId;
        
        if (this.expandedAuditRecords.has(recordId)) {
            this.expandedAuditRecords.delete(recordId);
        } else {
            this.expandedAuditRecords.add(recordId);
        }
        
        // Trigger reactivity
        this.expandedAuditRecords = new Set(this.expandedAuditRecords);
        console.log('Expanded records:', Array.from(this.expandedAuditRecords));
    }

    isAuditRecordExpanded(recordId) {
        return this.expandedAuditRecords.has(recordId);
    }

    async handleLoadIndividual() {
        if (!this.hasValidIndividualId) {
            this.showErrorToast('Invalid Individual ID', 'Please enter a valid 15 or 18 character Individual ID.');
            return;
        }

        this.isLoading = true;
        this.hasLoadedIndividual = true;
        
        try {
            const testResult = await testIndividualExists({ individualId: this.individualId });
            console.log('Test result:', testResult);
            
            if (testResult.startsWith('Individual found:')) {
                await refreshApex(this.wiredConsentResult);
                this.showSuccessToast('Individual Loaded', `Successfully loaded: ${this.individualName}`);
                
                if (this.activeTab === 'audit') {
                    await this.loadAuditHistory();
                }
            } else {
                this.showErrorToast('Individual Not Found', testResult);
                this.hasLoadedIndividual = false;
            }
        } catch (error) {
            console.error('Error loading individual:', error);
            this.showErrorToast('Error Loading Individual', error.body?.message || error.message);
            this.hasLoadedIndividual = false;
        } finally {
            this.isLoading = false;
        }
    }

    async handleSaveConsent() {
        if (!this.hasIndividualId) {
            this.showErrorToast('Missing Individual ID', 'Please load an individual before saving consent changes.');
            return;
        }

        this.isLoading = true;
        
        try {
            const result = await updateIndividualConsent({
                individualId: this.individualId,
                consentData: this.consentData
            });

            if (result.success) {
                this.showSuccessToast('Consent Updated', `${result.message} Audit log: ${result.auditLogNumber}`);
                
                await refreshApex(this.wiredConsentResult);
                
                if (this.activeTab === 'audit') {
                    await this.loadAuditHistory();
                }
                
                await refreshApex(this.wiredDashboardResult);
            } else {
                this.showErrorToast('Update Failed', result.message);
            }
        } catch (error) {
            console.error('Error saving consent:', error);
            this.showErrorToast('Unexpected Error', error.body?.message || error.message);
        } finally {
            this.isLoading = false;
        }
    }

    async loadAuditHistory() {
        if (!this.hasValidIndividualId) return;

        this.isLoading = true;
        
        try {
            const auditData = await getAuditHistory({ individualId: this.individualId });
            this.auditHistory = auditData.map(record => ({
                ...record,
                formattedDate: new Date(record.CreatedDate).toLocaleString(),
                hasSource: record.EmergenitDev1__Change_Source__c && record.EmergenitDev1__Change_Source__c.length > 0,
                isExpanded: this.isAuditRecordExpanded(record.Id)
            }));
            console.log('Loaded audit history:', this.auditHistory);
            
            if (this.auditHistory.length === 0) {
                this.showWarningToast('No Audit History', 'No consent changes have been recorded for this individual yet.');
            }
        } catch (error) {
            console.error('Error loading audit history:', error);
            this.showErrorToast('Error Loading Audit History', error.body?.message || error.message);
        } finally {
            this.isLoading = false;
        }
    }

    async refreshDashboard() {
        try {
            await refreshApex(this.wiredDashboardResult);
            this.showSuccessToast('Dashboard Refreshed', 'Metrics have been updated with the latest data.');
        } catch (error) {
            console.error('Error refreshing dashboard:', error);
            this.showErrorToast('Error Refreshing Dashboard', error.body?.message || error.message);
        }
    }

    handleRefreshDashboard() {
        this.refreshDashboard();
    }

    // Utility methods
    showSuccessToast(title, message) {
        const event = new ShowToastEvent({
            title: title,
            message: message,
            variant: 'success',
            mode: 'pester'
        });
        this.dispatchEvent(event);
    }

    showErrorToast(title, message) {
        const event = new ShowToastEvent({
            title: title,
            message: message,
            variant: 'error',
            mode: 'sticky'
        });
        this.dispatchEvent(event);
    }

    showWarningToast(title, message) {
        const event = new ShowToastEvent({
            title: title,
            message: message,
            variant: 'warning',
            mode: 'dismissable'
        });
        this.dispatchEvent(event);
    }
}