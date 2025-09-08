'use client';

import { useState, useEffect } from 'react';
import type { Scenario } from '@/types';
import { paymentBreakdown } from '@/ai/flows/payment-breakdown';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';

interface PaymentBreakdownDialogProps {
  scenario: Scenario | null;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export function PaymentBreakdownDialog({
  scenario,
  isOpen,
  setIsOpen,
}: PaymentBreakdownDialogProps) {
  const [breakdown, setBreakdown] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && scenario) {
      const fetchBreakdown = async () => {
        setIsLoading(true);
        setError(null);
        setBreakdown(null);
        try {
          const input = {
            loanAmount: scenario.loanAmount,
            interestRate: scenario.interestRate / 100, // Convert percentage to decimal
            loanTermMonths: scenario.loanTerm * 12,
          };
          const response = await paymentBreakdown(input);
          setBreakdown(response.paymentBreakdown);
        } catch (e) {
          console.error('AI Error:', e);
          setError('Could not generate the payment breakdown at this time. Please try again later.');
        } finally {
          setIsLoading(false);
        }
      };
      fetchBreakdown();
    }
  }, [isOpen, scenario]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-2xl">
            Payment Breakdown for "{scenario?.name}"
          </DialogTitle>
          <DialogDescription>
            An AI-generated breakdown of how much of each payment goes toward interest and principal.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <ScrollArea className="h-96 w-full rounded-md border p-4 bg-muted/50">
            {isLoading && (
              <div className="space-y-2">
                <Skeleton className="h-4 w-[80%]" />
                <Skeleton className="h-4 w-[90%]" />
                <Skeleton className="h-4 w-[85%]" />
                <Skeleton className="h-4 w-[95%]" />
              </div>
            )}
            {error && <p className="text-destructive text-sm">{error}</p>}
            {breakdown && (
              <pre className="text-sm whitespace-pre-wrap font-body">{breakdown}</pre>
            )}
          </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
