public with sharing class ConsentManagementController {
    
    /**
     * Get Individual consent data by ID
     */
    @AuraEnabled(cacheable=true)
    public static Individual getIndividualConsent(String individualId) {
        System.debug('getIndividualConsent called with ID: ' + individualId);
        
        if (String.isBlank(individualId)) {
            throw new AuraHandledException('Individual ID is required');
        }
        
        try {
            List<Individual> individuals = [
                SELECT Id, FirstName, LastName, 
                       HasOptedOutProcessing, HasOptedOutProfiling, 
                       HasOptedOutSolicit, HasOptedOutTracking, HasOptedOutGeoTracking,
                       ShouldForget, SendIndividualData, 
                       CanStorePiiElsewhere
                FROM Individual 
                WHERE Id = :individualId 
                LIMIT 1
            ];
            
            if (individuals.isEmpty()) {
                throw new AuraHandledException('No Individual found with ID: ' + individualId);
            }
            
            System.debug('Found Individual: ' + individuals[0]);
            return individuals[0];
            
        } catch (Exception e) {
            System.debug('Error in getIndividualConsent: ' + e.getMessage());
            throw new AuraHandledException('Error retrieving Individual: ' + e.getMessage());
        }
    }
    
    /**
     * Update Individual consent data and create audit log
     */
    @AuraEnabled
    public static ConsentUpdateResult updateIndividualConsent(String individualId, Map<String, Object> consentData) {
        System.debug('updateIndividualConsent called with ID: ' + individualId);
        System.debug('Consent data: ' + consentData);
        
        try {
            // Get current Individual record
            List<Individual> individuals = [
                SELECT Id, FirstName, LastName,
                       HasOptedOutProcessing, HasOptedOutProfiling, 
                       HasOptedOutSolicit, HasOptedOutTracking, HasOptedOutGeoTracking,
                       ShouldForget, SendIndividualData, 
                       CanStorePiiElsewhere
                FROM Individual 
                WHERE Id = :individualId 
                LIMIT 1
            ];
            
            if (individuals.isEmpty()) {
                throw new AuraHandledException('No Individual found with ID: ' + individualId);
            }
            
            Individual currentIndividual = individuals[0];
            Individual originalIndividual = currentIndividual.clone(true, false, false, false);
            
            List<String> changes = new List<String>();
            
            // Update fields from consentData map and track changes
            if (consentData.containsKey('HasOptedOutProcessing')) {
                Boolean newValue = (Boolean) consentData.get('HasOptedOutProcessing');
                if (currentIndividual.HasOptedOutProcessing != newValue) {
                    changes.add('Processing: ' + currentIndividual.HasOptedOutProcessing + ' → ' + newValue);
                    currentIndividual.HasOptedOutProcessing = newValue;
                }
            }
            if (consentData.containsKey('HasOptedOutProfiling')) {
                Boolean newValue = (Boolean) consentData.get('HasOptedOutProfiling');
                if (currentIndividual.HasOptedOutProfiling != newValue) {
                    changes.add('Profiling: ' + currentIndividual.HasOptedOutProfiling + ' → ' + newValue);
                    currentIndividual.HasOptedOutProfiling = newValue;
                }
            }
            if (consentData.containsKey('HasOptedOutSolicit')) {
                Boolean newValue = (Boolean) consentData.get('HasOptedOutSolicit');
                if (currentIndividual.HasOptedOutSolicit != newValue) {
                    changes.add('Solicitation: ' + currentIndividual.HasOptedOutSolicit + ' → ' + newValue);
                    currentIndividual.HasOptedOutSolicit = newValue;
                }
            }
            if (consentData.containsKey('HasOptedOutTracking')) {
                Boolean newValue = (Boolean) consentData.get('HasOptedOutTracking');
                if (currentIndividual.HasOptedOutTracking != newValue) {
                    changes.add('Tracking: ' + currentIndividual.HasOptedOutTracking + ' → ' + newValue);
                    currentIndividual.HasOptedOutTracking = newValue;
                }
            }
            if (consentData.containsKey('HasOptedOutGeoTracking')) {
                Boolean newValue = (Boolean) consentData.get('HasOptedOutGeoTracking');
                if (currentIndividual.HasOptedOutGeoTracking != newValue) {
                    changes.add('Geo Tracking: ' + currentIndividual.HasOptedOutGeoTracking + ' → ' + newValue);
                    currentIndividual.HasOptedOutGeoTracking = newValue;
                }
            }
            if (consentData.containsKey('ShouldForget')) {
                Boolean newValue = (Boolean) consentData.get('ShouldForget');
                if (currentIndividual.ShouldForget != newValue) {
                    changes.add('Should Forget: ' + currentIndividual.ShouldForget + ' → ' + newValue);
                    currentIndividual.ShouldForget = newValue;
                }
            }
            if (consentData.containsKey('SendIndividualData')) {
                Boolean newValue = (Boolean) consentData.get('SendIndividualData');
                if (currentIndividual.SendIndividualData != newValue) {
                    changes.add('Send Data: ' + currentIndividual.SendIndividualData + ' → ' + newValue);
                    currentIndividual.SendIndividualData = newValue;
                }
            }
            if (consentData.containsKey('CanStorePiiElsewhere')) {
                Boolean newValue = (Boolean) consentData.get('CanStorePiiElsewhere');
                if (currentIndividual.CanStorePiiElsewhere != newValue) {
                    changes.add('Store PII Elsewhere: ' + currentIndividual.CanStorePiiElsewhere + ' → ' + newValue);
                    currentIndividual.CanStorePiiElsewhere = newValue;
                }
            }
            
            // Only update if there are changes
            if (!changes.isEmpty()) {
                // Update the Individual record
                update currentIndividual;
                
                // Create audit log entry using the existing EmergenitDev1 object
                EmergenitDev1__Privacy_Audit_Log__c auditLog = new EmergenitDev1__Privacy_Audit_Log__c(
                    EmergenitDev1__Action_Type__c = 'Consent Change',
                    EmergenitDev1__Change_Source__c = 'Manual Update',
                    EmergenitDev1__Individual_ID__c = individualId
                );
                
                insert auditLog;
                
                return new ConsentUpdateResult(true, 'Consent updated successfully.', auditLog.Name);
            } else {
                return new ConsentUpdateResult(true, 'No changes detected.', null);
            }
            
        } catch (Exception e) {
            System.debug('Error in updateIndividualConsent: ' + e.getMessage());
            return new ConsentUpdateResult(false, 'Error updating consent: ' + e.getMessage(), null);
        }
    }
    
    /**
     * Get audit history for an Individual
     */
    @AuraEnabled(cacheable=true)
    public static List<EmergenitDev1__Privacy_Audit_Log__c> getAuditHistory(String individualId) {
        System.debug('getAuditHistory called with ID: ' + individualId);
        
        try {
            List<EmergenitDev1__Privacy_Audit_Log__c> auditLogs = [
                SELECT Id, Name, EmergenitDev1__Action_Type__c, EmergenitDev1__Change_Source__c, 
                       EmergenitDev1__Individual_ID__c, CreatedDate, CreatedBy.Name
                FROM EmergenitDev1__Privacy_Audit_Log__c 
                WHERE EmergenitDev1__Individual_ID__c = :individualId 
                ORDER BY CreatedDate DESC 
                LIMIT 50
            ];
            
            System.debug('Found ' + auditLogs.size() + ' audit records');
            return auditLogs;
            
        } catch (Exception e) {
            System.debug('Error in getAuditHistory: ' + e.getMessage());
            throw new AuraHandledException('Error retrieving audit history: ' + e.getMessage());
        }
    }
    
    /**
     * Get all recent audit logs for dashboard
     */
    @AuraEnabled(cacheable=true)
    public static List<EmergenitDev1__Privacy_Audit_Log__c> getRecentAuditLogs(Integer limitCount) {
        if (limitCount == null || limitCount <= 0) {
            limitCount = 20;
        }
        
        try {
            List<EmergenitDev1__Privacy_Audit_Log__c> auditLogs = [
                SELECT Id, Name, EmergenitDev1__Action_Type__c, EmergenitDev1__Change_Source__c,
                       EmergenitDev1__Individual_ID__c, CreatedDate, CreatedBy.Name
                FROM EmergenitDev1__Privacy_Audit_Log__c 
                ORDER BY CreatedDate DESC 
                LIMIT :limitCount
            ];
            
            return auditLogs;
            
        } catch (Exception e) {
            System.debug('Error in getRecentAuditLogs: ' + e.getMessage());
            throw new AuraHandledException('Error retrieving recent audit logs: ' + e.getMessage());
        }
    }
    
    /**
     * Get dashboard metrics for privacy compliance
     */
    @AuraEnabled(cacheable=true)
    public static DashboardMetrics getDashboardMetrics() {
        System.debug('getDashboardMetrics called');
        
        try {
            // Get total individuals count
            Integer totalIndividuals = [SELECT COUNT() FROM Individual];
            
            // Get opted out processing count
            Integer optedOutProcessing = [
                SELECT COUNT() FROM Individual 
                WHERE HasOptedOutProcessing = true
            ];
            
            // Get forget requests count
            Integer forgetRequests = [
                SELECT COUNT() FROM Individual 
                WHERE ShouldForget = true
            ];
            
            // Get total audit logs count
            Integer auditLogCount = [SELECT COUNT() FROM EmergenitDev1__Privacy_Audit_Log__c];
            
            // Get recent audit activity (last 7 days)
            Integer recentAuditActivity = [
                SELECT COUNT() FROM EmergenitDev1__Privacy_Audit_Log__c 
                WHERE CreatedDate = LAST_N_DAYS:7
            ];
            
            System.debug('Dashboard metrics - Total: ' + totalIndividuals + ', OptedOut: ' + optedOutProcessing + ', Forget: ' + forgetRequests + ', Audit: ' + auditLogCount);
            
            return new DashboardMetrics(totalIndividuals, optedOutProcessing, forgetRequests, auditLogCount, recentAuditActivity);
            
        } catch (Exception e) {
            System.debug('Error in getDashboardMetrics: ' + e.getMessage());
            throw new AuraHandledException('Error retrieving dashboard metrics: ' + e.getMessage());
        }
    }
    
    /**
     * Test method to verify Individual exists
     */
    @AuraEnabled(cacheable=false)
    public static String testIndividualExists(String individualId) {
        try {
            List<Individual> individuals = [SELECT Id, Name FROM Individual WHERE Id = :individualId];
            if (individuals.isEmpty()) {
                return 'Individual not found with ID: ' + individualId;
            }
            return 'Individual found: ' + individuals[0].Name + ' (ID: ' + individuals[0].Id + ')';
        } catch (Exception e) {
            return 'Error: ' + e.getMessage();
        }
    }
    
    /**
     * Result wrapper class for consent updates
     */
    public class ConsentUpdateResult {
        @AuraEnabled public Boolean success;
        @AuraEnabled public String message;
        @AuraEnabled public String auditLogNumber;
        
        public ConsentUpdateResult(Boolean success, String message, String auditLogNumber) {
            this.success = success;
            this.message = message;
            this.auditLogNumber = auditLogNumber;
        }
    }
    
    /**
     * Dashboard metrics wrapper class
     */
    public class DashboardMetrics {
        @AuraEnabled public Integer totalIndividuals;
        @AuraEnabled public Integer optedOutProcessing;
        @AuraEnabled public Integer forgetRequests;
        @AuraEnabled public Integer auditLogCount;
        @AuraEnabled public Integer recentAuditActivity;
        
        public DashboardMetrics(Integer totalIndividuals, Integer optedOutProcessing, 
                               Integer forgetRequests, Integer auditLogCount, Integer recentAuditActivity) {
            this.totalIndividuals = totalIndividuals;
            this.optedOutProcessing = optedOutProcessing;
            this.forgetRequests = forgetRequests;
            this.auditLogCount = auditLogCount;
            this.recentAuditActivity = recentAuditActivity;
        }
    }
}