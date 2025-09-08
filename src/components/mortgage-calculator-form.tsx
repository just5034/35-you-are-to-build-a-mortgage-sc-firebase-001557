'use client';

import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Scenario } from '@/types';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Landmark, Percent, CalendarClock, Save } from 'lucide-react';

const formSchema = z.object({
  loanAmount: z.number().min(1000, 'Must be at least $1,000').max(100000000, "That's a bit high!"),
  interestRate: z.number().min(0.1, 'Must be at least 0.1%').max(25, 'Must be 25% or less'),
  loanTerm: z.number().min(1, 'Must be at least 1 year').max(50, 'Must be 50 years or less'),
  name: z.string().min(2, 'Name must be at least 2 characters').max(50, 'Name is too long'),
});

type FormValues = z.infer<typeof formSchema>;

interface MortgageCalculatorFormProps {
  onSave: (scenarioData: Omit<Scenario, 'id'>) => void;
}

export function MortgageCalculatorForm({ onSave }: MortgageCalculatorFormProps) {
  const [monthlyPayment, setMonthlyPayment] = useState<number | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      loanAmount: 300000,
      interestRate: 6.5,
      loanTerm: 30,
    },
  });

  const calculateMonthlyPayment = (
    loanAmount: number,
    annualInterestRate: number,
    loanTermYears: number
  ): number => {
    if (loanAmount <= 0 || annualInterestRate <= 0 || loanTermYears <= 0) return 0;
    const monthlyInterestRate = annualInterestRate / 100 / 12;
    const numberOfPayments = loanTermYears * 12;
    if (monthlyInterestRate === 0) return loanAmount / numberOfPayments;
    const numerator = monthlyInterestRate * Math.pow(1 + monthlyInterestRate, numberOfPayments);
    const denominator = Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1;
    return loanAmount * (numerator / denominator);
  };

  const onSubmit: SubmitHandler<FormValues> = (data) => {
    const payment = calculateMonthlyPayment(data.loanAmount, data.interestRate, data.loanTerm);
    setMonthlyPayment(payment);

    onSave({
      name: data.name,
      loanAmount: data.loanAmount,
      interestRate: data.interestRate,
      loanTerm: data.loanTerm,
      monthlyPayment: payment,
    });
    form.reset({ ...form.getValues(), name: '' });
  };
  
  const handleCalculate = () => {
    const values = form.getValues();
    const result = formSchema.safeParse(values);
    if(result.success) {
      const payment = calculateMonthlyPayment(values.loanAmount, values.interestRate, values.loanTerm);
      setMonthlyPayment(payment);
    } else {
      form.trigger();
    }
  }

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">New Scenario</CardTitle>
        <CardDescription>Enter loan details to calculate your payment.</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent className="space-y-6">
            <FormField
              control={form.control}
              name="loanAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2"><Landmark className="w-4 h-4 text-muted-foreground" /> Loan Amount ($)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 300000" {...field} onChange={e => field.onChange(Number(e.target.value))} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="interestRate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2"><Percent className="w-4 h-4 text-muted-foreground" /> Interest Rate (%)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" placeholder="e.g., 6.5" {...field} onChange={e => field.onChange(Number(e.target.value))}/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="loanTerm"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2"><CalendarClock className="w-4 h-4 text-muted-foreground" /> Loan Term (Years)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 30" {...field} onChange={e => field.onChange(Number(e.target.value))}/>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {monthlyPayment !== null && (
              <div className="p-4 bg-secondary rounded-lg text-center transition-all duration-300">
                <p className="text-sm text-secondary-foreground">Monthly Payment</p>
                <p className="text-3xl font-bold text-primary">
                  {monthlyPayment.toLocaleString('en-US', {
                    style: 'currency',
                    currency: 'USD',
                  })}
                </p>
              </div>
            )}
            
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Scenario Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., '30-Year Fixed'" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter className="flex flex-col sm:flex-row gap-2">
            <Button type="button" variant="outline" onClick={handleCalculate} className="w-full sm:w-auto">
              Calculate
            </Button>
            <Button type="submit" className="w-full sm:w-auto flex-grow bg-accent hover:bg-accent/90">
              <Save className="mr-2 h-4 w-4" /> Save Scenario
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}
