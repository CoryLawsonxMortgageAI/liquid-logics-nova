import { prisma } from './prisma.js';
import { logger } from '../server/lib/logger.js';

async function seed() {
  logger.info('Starting database seed...');

  try {
    // Create test user
    const user = await prisma.user.upsert({
      where: { email: 'admin@liquidlogics.com' },
      update: {},
      create: {
        email: 'admin@liquidlogics.com',
        password: '$2b$12$ hashed_password_here',
        firstName: 'Admin',
        lastName: 'User',
        role: 'ADMIN',
      },
    });
    logger.info(`Created user: ${user.email}`);

    // Create sample entities
    const entities = await Promise.all([
      prisma.entity.upsert({
        where: { id: 'entity-1' },
        update: {},
        create: {
          id: 'entity-1',
          entityType: 'PERSON',
          displayName: 'John Smith',
          identifiers: { ssn: '123-45-6789' },
          riskScore: 25,
        },
      }),
      prisma.entity.upsert({
        where: { id: 'entity-2' },
        update: {},
        create: {
          id: 'entity-2',
          entityType: 'LLC',
          displayName: 'Smith Properties LLC',
          identifiers: { ein: '12-3456789' },
          riskScore: 75,
        },
      }),
    ]);
    logger.info(`Created ${entities.length} entities`);

    // Create sample property
    const property = await prisma.property.upsert({
      where: { id: 'prop-1' },
      update: {},
      create: {
        id: 'prop-1',
        address: '123 Main Street',
        city: 'Los Angeles',
        state: 'CA',
        zipCode: '90210',
        propertyType: 'SINGLE_FAMILY',
      },
    });
    logger.info(`Created property: ${property.address}`);

    // Create sample loan application
    const loan = await prisma.loanApplication.upsert({
      where: { id: 'loan-1' },
      update: {},
      create: {
        id: 'loan-1',
        loanNumber: 'L-2024-0001',
        borrowerName: 'John Smith',
        borrowerEmail: 'john.smith@email.com',
        borrowerPhone: '555-123-4567',
        loanAmount: 750000,
        loanType: 'NON_QM',
        status: 'UNDER_REVIEW',
        propertyId: property.id,
        createdBy: user.id,
      },
    });
    logger.info(`Created loan: ${loan.loanNumber}`);

    logger.info('Database seed completed successfully');
  } catch (error) {
    logger.error(`Database seed failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seed();
