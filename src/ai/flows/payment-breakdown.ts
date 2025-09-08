// Payment breakdown AI agent.

'use server';

/**
 * @fileOverview Provides a detailed breakdown of mortgage payments, showing the principal and interest portions.
 *
 * - paymentBreakdown - Function to generate the payment breakdown.
 * - PaymentBreakdownInput - Input type for the function, including loan details.
 * - PaymentBreakdownOutput - Output type providing a payment breakdown.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PaymentBreakdownInputSchema = z.object({
  loanAmount: z.number().describe('The total amount of the loan.'),
  interestRate: z.number().describe('The annual interest rate as a decimal (e.g., 0.05 for 5%).'),
  loanTermMonths: z.number().describe('The term of the loan in months.'),
});
export type PaymentBreakdownInput = z.infer<typeof PaymentBreakdownInputSchema>;

const PaymentBreakdownOutputSchema = z.object({
  paymentBreakdown: z.string().describe('A detailed breakdown of each monthly payment, showing the principal and interest amounts.'),
});
export type PaymentBreakdownOutput = z.infer<typeof PaymentBreakdownOutputSchema>;

export async function paymentBreakdown(input: PaymentBreakdownInput): Promise<PaymentBreakdownOutput> {
  return paymentBreakdownFlow(input);
}

const prompt = ai.definePrompt({
  name: 'paymentBreakdownPrompt',
  input: {schema: PaymentBreakdownInputSchema},
  output: {schema: PaymentBreakdownOutputSchema},
  prompt: `You are a mortgage expert who can provide a detailed breakdown of each monthly payment, showing how much goes toward interest and how much goes toward principal.

  Loan Amount: {{{loanAmount}}}
  Interest Rate: {{{interestRate}}}
  Loan Term (Months): {{{loanTermMonths}}}

  Provide a breakdown of each monthly payment, detailing the principal and interest amounts. Format your response clearly and concisely.
  `,
});

const paymentBreakdownFlow = ai.defineFlow({
  name: 'paymentBreakdownFlow',
  inputSchema: PaymentBreakdownInputSchema,
  outputSchema: PaymentBreakdownOutputSchema,
},
async input => {
  const {output} = await prompt(input);
  return output!;
});
