import { z } from 'zod';
import { router, protectedProcedure, analystProcedure } from '../trpc.js';
import { IceMortgageConnector } from '../../connectors/ice/ice-connector.js';
import { RedfinConnector } from '../../connectors/redfin/redfin-connector.js';
import { OfacConnector } from '../../connectors/ofac/ofac-connector.js';
import { NmlsConnector } from '../../connectors/nmls/nmls-connector.js';

const iceConnector = new IceMortgageConnector();
const redfinConnector = new RedfinConnector();
const ofacConnector = new OfacConnector();
const nmlsConnector = new NmlsConnector();

export const integrationRouter = router({
  // ICE Mortgage API
  getIceLoanData: analystProcedure
    .input(z.object({
      loanNumber: z.string(),
    }))
    .query(async ({ input }) => {
      const data = await iceConnector.getLoanData(input.loanNumber);
      return data;
    }),
  
  // Redfin Property Data
  getPropertyData: analystProcedure
    .input(z.object({
      address: z.string(),
      city: z.string(),
      state: z.string(),
      zipCode: z.string(),
    }))
    .query(async ({ input }) => {
      const data = await redfinConnector.getPropertyData({
        address: input.address,
        city: input.city,
        state: input.state,
        zipCode: input.zipCode,
      });
      return data;
    }),
  
  // OFAC Sanctions Screening
  screenSanctions: analystProcedure
    .input(z.object({
      name: z.string(),
      dateOfBirth: z.date().optional(),
      address: z.string().optional(),
    }))
    .query(async ({ input }) => {
      const result = await ofacConnector.screen({
        name: input.name,
        dateOfBirth: input.dateOfBirth,
        address: input.address,
      });
      return result;
    }),
  
  // NMLS License Verification
  verifyLicense: analystProcedure
    .input(z.object({
      licenseNumber: z.string(),
      state: z.string(),
    }))
    .query(async ({ input }) => {
      const result = await nmlsConnector.verifyLicense({
        licenseNumber: input.licenseNumber,
        state: input.state,
      });
      return result;
    }),
  
  // Get integration status
  getStatus: protectedProcedure
    .query(async () => {
      const [iceStatus, redfinStatus, ofacStatus, nmlsStatus] = await Promise.allSettled([
        iceConnector.healthCheck(),
        redfinConnector.healthCheck(),
        ofacConnector.healthCheck(),
        nmlsConnector.healthCheck(),
      ]);
      
      return {
        ice: { status: iceStatus.status === 'fulfilled' ? 'connected' : 'error' },
        redfin: { status: redfinStatus.status === 'fulfilled' ? 'connected' : 'error' },
        ofac: { status: ofacStatus.status === 'fulfilled' ? 'connected' : 'error' },
        nmls: { status: nmlsStatus.status === 'fulfilled' ? 'connected' : 'error' },
      };
    }),
});
