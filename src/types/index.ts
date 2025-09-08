export interface Scenario {
  id: string;
  name: string;
  loanAmount: number;
  interestRate: number; // Stored as percentage, e.g., 3.5 for 3.5%
  loanTerm: number; // In years
  monthlyPayment: number;
}
