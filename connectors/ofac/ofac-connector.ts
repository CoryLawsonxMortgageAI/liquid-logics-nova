import axios from 'axios';
import { logger } from '../../server/lib/logger.js';
// import { config } from '../../server/config/index.js';

export interface OfacScreeningRequest {
  name: string;
  dateOfBirth?: Date;
  address?: string;
  city?: string;
  country?: string;
  idNumber?: string;
  idType?: string;
}

export interface OfacScreeningResult {
  status: 'CLEAR' | 'POTENTIAL_MATCH' | 'CONFIRMED_MATCH';
  matches: OfacMatch[];
  searchedAt: Date;
  searchCriteria: OfacScreeningRequest;
}

export interface OfacMatch {
  entityName: string;
  entityType: string;
  matchScore: number;
  programs: string[];
  addresses: string[];
  aliases: string[];
 sdnType?: string;
}

export class OfacConnector {
  private baseUrl = 'https://api.treasury.gov/ofac/v1';
  // private apiKey: string;
  
  constructor() {
    // this.apiKey = config.OFAC_API_KEY;
  }
  
  public async healthCheck(): Promise<boolean> {
    try {
      const response = await axios.get(`${this.baseUrl}/status`, {
        timeout: 5000,
      });
      return response.status === 200;
    } catch (error) {
      logger.warn('OFAC API health check failed');
      return false;
    }
  }
  
  public async screen(request: OfacScreeningRequest): Promise<OfacScreeningResult> {
    logger.info(`Screening name against OFAC: ${request.name}`);
    
    try {
      // Mock implementation - would call actual OFAC API
      // const response = await axios.post(`${this.baseUrl}/screen`, request, {
      //   headers: { 'X-API-Key': this.apiKey },
      // });
      
      // Return mock clear result for most cases
      return {
        status: 'CLEAR',
        matches: [],
        searchedAt: new Date(),
        searchCriteria: request,
      };
    } catch (error) {
      logger.error(`Failed to screen against OFAC: ${error instanceof Error ? error.message : 'Unknown error'}`);
      throw new Error('Failed to perform OFAC sanctions screening');
    }
  }
  
  public async batchScreen(requests: OfacScreeningRequest[]): Promise<OfacScreeningResult[]> {
    logger.info(`Batch screening ${requests.length} names against OFAC`);
    
    const results: OfacScreeningResult[] = [];
    
    for (const request of requests) {
      const result = await this.screen(request);
      results.push(result);
    }
    
    return results;
  }
  
  public async getSdnList(): Promise<any[]> {
    logger.info('Fetching OFAC SDN list');
    
    // Mock implementation
    return [];
  }
}
