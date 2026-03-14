import { router } from '../trpc.js';
import { authRouter } from './auth.js';
import { fraudRouter } from './fraud.js';
import { entityRouter } from './entity.js';
import { investigationRouter } from './investigation.js';
import { agentRouter } from './agent.js';
import { loanRouter } from './loan.js';
import { dashboardRouter } from './dashboard.js';
import { integrationRouter } from './integration.js';

export const appRouter = router({
  auth: authRouter,
  fraud: fraudRouter,
  entity: entityRouter,
  investigation: investigationRouter,
  agent: agentRouter,
  loan: loanRouter,
  dashboard: dashboardRouter,
  integration: integrationRouter,
});

export type AppRouter = typeof appRouter;
