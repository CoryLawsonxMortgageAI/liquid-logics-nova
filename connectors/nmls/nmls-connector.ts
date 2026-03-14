import axios from 'axios';
import { logger } from '../../server/lib/logger.js';
// import { config } from '../../server/config/index.js';

export interface NmlsLicenseVerificationRequest {
  licenseNumber: string;
  state: string;
  firstName?: string;
  lastName?: string;
}

export interface NmlsLicenseVerificationResult {
  status: 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'REVOKED' | 'NOT_FOUND';
  licenseNumber: string;
  state: string;
  licenseType: string;
  firstName: string;
  lastName: string;
  companyName: string;
  issueDate: string;
  expirationDate: string;
  disciplinaryActions: DisciplinaryAction[];
  verifiedAt: Date;
}

export interface DisciplinaryAction {
  date: string;
  action: string;
  reason: string;
  state: string;
}

export class NmlsConnector {
  // private baseUrl = 'https://www.nmlsconsumeraccess.org/api/v1';
  
  constructor() {
    // NMLS doesn't require API key for basic lookups
  }
  
  public async healthCheck(): Promise<boolean> {
    try {
      const response = await axios.get('https://www.nmlsconsumeraccess.org', {
        timeout: 5000,
      });
      return response.status === 200;
    } catch (error) {
      logger.warn('NMLS health check failed');
      return false;
    }
  }
  
  public async verifyLicense(request: NmlsLicenseVerificationRequest): Promise<NmlsLicenseVerificationResult> {
    logger.info(`Verifying NMLS license: ${request.licenseNumber} in ${request.state}`);
    
    try {
      // Mock implementation
      return {
        status: 'ACTIVE',
        licenseNumber: request.licenseNumber,
        state: request.state,
        licenseType: 'Mortgage Broker',
        firstName: request.firstName || 'John',
        lastName: request.lastName || 'Smith',
        companyName: 'ABC Mortgage LLC',
        issueDate: '2020-01-15',
        expirationDate: '2024-12-31',
        disciplinaryActions: [],
        verifiedAt: new Date(),
      };
    } catch (error) {
      logger.error(`Failed to verify NMLS license: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new Error('Failed to verify NMLS license');
    }
  }
  
  public async searchLicensees(params: {
    firstName?: string;
    lastName?: string;
    companyName?: string;
    state?: string;
  }): Promise<Array<{ licenseNumber: string; name: string; company: string }>> {
    logger.info('Searching NMLS licensees', params);
    
    // Mock implementation
    return [
      { licenseNumber: '123456', name: 'John Smith', company: 'ABC Mortgage LLC' },
      { licenseNumber: '789012', name: 'Jane Doe', company: 'XYZ Lending' },
    ];
  }
}
