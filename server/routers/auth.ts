import { z } from 'zod';
import { router, publicProcedure, protectedProcedure } from '../trpc.js';
import { hashPassword, comparePassword } from '../plugins/auth.js';
import { generateToken } from '../lib/jwt.js';
import { prisma } from '../../database/prisma.js';
import { TRPCError } from '@trpc/server';

export const authRouter = router({
  // Register new user
  register: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string().min(8),
      firstName: z.string(),
      lastName: z.string(),
      role: z.enum(['ANALYST', 'INVESTIGATOR', 'ADMIN']).default('ANALYST'),
    }))
    .mutation(async ({ input }) => {
      const existingUser = await prisma.user.findUnique({
        where: { email: input.email },
      });
      
      if (existingUser) {
        throw new TRPCError({
          code: 'CONFLICT',
          message: 'User already exists',
        });
      }
      
      const hashedPassword = await hashPassword(input.password);
      
      const user = await prisma.user.create({
        data: {
          email: input.email,
          password: hashedPassword,
          firstName: input.firstName,
          lastName: input.lastName,
          role: input.role,
        },
      });
      
      const token = generateToken({
        sub: user.id,
        email: user.email,
        role: user.role,
        permissions: [],
      });
      
      return {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        },
        token,
      };
    }),
  
  // Login
  login: publicProcedure
    .input(z.object({
      email: z.string().email(),
      password: z.string(),
    }))
    .mutation(async ({ input }) => {
      const user = await prisma.user.findUnique({
        where: { email: input.email },
      });
      
      if (!user) {
        throw new TRPCError({
          code: 'NOT_FOUND',
          message: 'Invalid credentials',
        });
      }
      
      const validPassword = await comparePassword(input.password, user.password);
      
      if (!validPassword) {
        throw new TRPCError({
          code: 'UNAUTHORIZED',
          message: 'Invalid credentials',
        });
      }
      
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });
      
      const token = generateToken({
        sub: user.id,
        email: user.email,
        role: user.role,
        permissions: [],
      });
      
      return {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
        },
        token,
      };
    }),
  
  // Get current user
  me: protectedProcedure
    .query(async ({ ctx }) => {
      const user = await prisma.user.findUnique({
        where: { id: ctx.user.id },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          createdAt: true,
          lastLoginAt: true,
        },
      });
      
      return user;
    }),
});
