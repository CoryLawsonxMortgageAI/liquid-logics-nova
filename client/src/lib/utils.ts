import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatRiskScore(score: number): { text: string; color: string } {
  if (score >= 80) return { text: 'Critical', color: 'text-red-600 bg-red-50' };
  if (score >= 60) return { text: 'High', color: 'text-orange-600 bg-orange-50' };
  if (score >= 30) return { text: 'Medium', color: 'text-yellow-600 bg-yellow-50' };
  return { text: 'Low', color: 'text-green-600 bg-green-50' };
}
