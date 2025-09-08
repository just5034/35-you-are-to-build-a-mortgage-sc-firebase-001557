'use client';

import { useState } from 'react';
import type { Scenario } from '@/types';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trash2, Eye } from 'lucide-react';
import { PaymentBreakdownDialog } from './payment-breakdown-dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

interface ScenariosTableProps {
  scenarios: Scenario[];
  onDelete: (id: string) => void;
}

export function ScenariosTable({ scenarios, onDelete }: ScenariosTableProps) {
  const [selectedScenario, setSelectedScenario] = useState<Scenario | null>(null);
  const [isBreakdownOpen, setIsBreakdownOpen] = useState(false);

  const handleViewBreakdown = (scenario: Scenario) => {
    setSelectedScenario(scenario);
    setIsBreakdownOpen(true);
  };
  
  const formatCurrency = (value: number) => {
    return value.toLocaleString('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0,
    });
  };

  return (
    <>
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Saved Scenarios</CardTitle>
          <CardDescription>
            Compare your saved mortgage calculations.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {scenarios.length === 0 ? (
            <div className="text-center py-10 border-2 border-dashed rounded-lg">
              <p className="text-muted-foreground">No scenarios saved yet.</p>
              <p className="text-sm text-muted-foreground">Use the calculator to create one.</p>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead className="text-right">Loan Amount</TableHead>
                    <TableHead className="text-right">Interest Rate</TableHead>
                    <TableHead className="text-right">Term</TableHead>
                    <TableHead className="text-right font-semibold">Monthly Payment</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {scenarios.map((scenario) => (
                    <TableRow key={scenario.id} className="transition-colors hover:bg-muted/50">
                      <TableCell className="font-medium">{scenario.name}</TableCell>
                      <TableCell className="text-right">{formatCurrency(scenario.loanAmount)}</TableCell>
                      <TableCell className="text-right">{scenario.interestRate.toFixed(2)}%</TableCell>
                      <TableCell className="text-right">{scenario.loanTerm} yrs</TableCell>
                      <TableCell className="text-right font-semibold text-primary">
                        {scenario.monthlyPayment.toLocaleString('en-US', {
                          style: 'currency',
                          currency: 'USD',
                        })}
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex justify-center items-center gap-2">
                          <Button variant="ghost" size="icon" onClick={() => handleViewBreakdown(scenario)} title="View Payment Breakdown">
                            <Eye className="h-4 w-4 text-accent" />
                          </Button>
                           <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon" title="Delete Scenario">
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action cannot be undone. This will permanently delete the "{scenario.name}" scenario.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => onDelete(scenario.id)} className="bg-destructive hover:bg-destructive/90">
                                  Delete
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
      {selectedScenario && (
        <PaymentBreakdownDialog
          scenario={selectedScenario}
          isOpen={isBreakdownOpen}
          setIsOpen={setIsBreakdownOpen}
        />
      )}
    </>
  );
}
