// import axios from 'axios';
import { logger } from '../../server/lib/logger.js';

export interface BusinessEntitySearchRequest {
  businessName: string;
  state: string;
  city?: string;
}

export interface BusinessEntity {
  entityName: string;
  entityType: string;
  entityNumber: string;
  status: string;
  formationDate: string;
  agentName: string;
  agentAddress: string;
  officers: string[];
}

export class SosConnector {
  // private baseUrls: Record<string, string> = {
  //   'CA': 'https://businesssearch.sos.ca.gov/DocumentSearch',
  //   'DE': 'https://icis.corp.delaware.gov/Ecorp/EntitySearch',
  //   'NV': 'https://esos.nv.gov/EntitySearch',
  // };

  public async searchBusiness(request: BusinessEntitySearchRequest): Promise<BusinessEntity[]> {
    logger.info(`Searching Secretary of State for: ${request.businessName} in ${request.state}`);
    
    try {
      // Mock implementation - would call actual SOS APIs
      return [
        {
          entityName: request.businessName + ' LLC',
          entityType: 'Limited Liability Company',
          entityNumber: '2024123456',
          status: 'Active',
          formationDate: '2024-01-15',
          agentName: 'Registered Agent Inc',
          agentAddress: '123 Business St, ' + request.state,
          officers: ['John Doe - Manager'],
        },
      ];
    } catch (error) {
      logger.error(`Failed to search business entity: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new Error('Failed to search Secretary of State records');
    }
  }

  public async getEntityDetails(entityNumber: string, state: string): Promise<BusinessEntity | null> {
    logger.info(`Fetching entity details: ${entityNumber} in ${state}`);
    
    try {
      // Mock implementation
      return {
        entityName: 'Sample LLC',
        entityType: 'Limited Liability Company',
        entityNumber,
        status: 'Active',
        formationDate: '2024-01-15',
        agentName: 'Registered Agent Inc',
        agentAddress: '123 Business St, ' + state,
        officers: ['John Doe - Manager'],
      };
    } catch (error) {
      logger.error(`Failed to get entity details: ${error instanceof Error ? error.message : 'Unknown error'} - Entity: ${entityNumber}`);
      return null;
    }
  }
}
