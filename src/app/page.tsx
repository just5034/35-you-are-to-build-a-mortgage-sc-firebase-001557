'use client';

import { useState, useEffect } from 'react';
import type { Scenario } from '@/types';
import { MortgageCalculatorForm } from '@/components/mortgage-calculator-form';
import { ScenariosTable } from '@/components/scenarios-table';
import { Wallet } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

const LOCAL_STORAGE_KEY = 'loanLookScenarios';

export default function Home() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    try {
      const savedScenarios = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (savedScenarios) {
        setScenarios(JSON.parse(savedScenarios));
      }
    } catch (error) {
      console.error('Failed to parse scenarios from localStorage', error);
      setScenarios([]);
    }
  }, []);

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(scenarios));
    }
  }, [scenarios, isMounted]);

  const handleSaveScenario = (
    scenarioData: Omit<Scenario, 'id'>
  ) => {
    const newScenario: Scenario = {
      ...scenarioData,
      id: uuidv4(),
    };
    setScenarios((prevScenarios) => [newScenario, ...prevScenarios]);
  };

  const handleDeleteScenario = (id: string) => {
    setScenarios((prevScenarios) =>
      prevScenarios.filter((scenario) => scenario.id !== id)
    );
  };
  
  // This prevents hydration mismatch by ensuring localStorage is only accessed on the client.
  if (!isMounted) {
    return null; 
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="p-4 border-b">
        <div className="container mx-auto flex items-center gap-3">
          <Wallet className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-headline font-bold text-foreground">
            LoanLook
          </h1>
        </div>
      </header>

      <main className="container mx-auto p-4 md:p-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-headline font-bold tracking-tighter mb-4">
            Mortgage Scenario Planner
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Compare different loan options side-by-side. Calculate a monthly payment and save it as a named scenario to review later.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          <div className="lg:col-span-2">
            <MortgageCalculatorForm onSave={handleSaveScenario} />
          </div>
          <div className="lg:col-span-3">
            <ScenariosTable
              scenarios={scenarios}
              onDelete={handleDeleteScenario}
            />
          </div>
        </div>
      </main>
      <footer className="py-8 text-center text-muted-foreground mt-12 border-t">
        <p>Built with Next.js and ❤️</p>
      </footer>
    </div>
  );
}
