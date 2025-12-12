import { Injectable, Logger } from '@nestjs/common';

/**
 * Eligibility Check Result Interface
 */
export interface EligibilityResult {
  isEligible: boolean;
  score: number; // 0-100
  reasons: string[];
  maxLoanAmount: number;
  recommendedInterestRate: number;
  details: {
    ageCheck: boolean;
    incomeCheck: boolean;
    creditCheck: boolean;
    debtToIncomeCheck: boolean;
    employmentCheck: boolean;
  };
}

/**
 * Loan Eligibility Service
 * Implements business logic for determining loan eligibility
 */
@Injectable()
export class LoanEligibilityService {
  private readonly logger = new Logger(LoanEligibilityService.name);

  // Eligibility criteria constants
  private readonly MIN_AGE = 18;
  private readonly MAX_AGE = 65;
  private readonly MIN_MONTHLY_INCOME = 1500; // USD
  private readonly MIN_CREDIT_SCORE = 550;
  private readonly MAX_DEBT_TO_INCOME_RATIO = 0.43; // 43%
  private readonly BASE_INTEREST_RATE = 8.5; // Base annual interest rate

  /**
   * Check loan eligibility for an applicant
   * @param applicationData - Loan application data
   * @returns Eligibility result with details
   */
  checkEligibility(applicationData: {
    dateOfBirth: Date;
    monthlyIncome: number;
    creditScore?: number;
    employmentStatus: string;
    hasExistingLoans: boolean;
    existingLoanAmount: number;
    requestedAmount: number;
    loanTenureMonths: number;
  }): EligibilityResult {
    this.logger.log('Performing eligibility check');

    const age = this.calculateAge(applicationData.dateOfBirth);
    const reasons: string[] = [];
    let score = 100;

    // Age check
    const ageCheck = age >= this.MIN_AGE && age <= this.MAX_AGE;
    if (!ageCheck) {
      reasons.push(
        `Age must be between ${this.MIN_AGE} and ${this.MAX_AGE} years`,
      );
      score -= 30;
    }

    // Income check
    const incomeCheck = applicationData.monthlyIncome >= this.MIN_MONTHLY_INCOME;
    if (!incomeCheck) {
      reasons.push(
        `Monthly income must be at least $${this.MIN_MONTHLY_INCOME}`,
      );
      score -= 25;
    }

    // Credit score check
    const creditScore = applicationData.creditScore || 600; // Default if not provided
    const creditCheck = creditScore >= this.MIN_CREDIT_SCORE;
    if (!creditCheck) {
      reasons.push(`Credit score must be at least ${this.MIN_CREDIT_SCORE}`);
      score -= 20;
    }

    // Debt-to-income ratio check
    const monthlyLoanPayment = this.calculateMonthlyPayment(
      applicationData.requestedAmount,
      this.BASE_INTEREST_RATE,
      applicationData.loanTenureMonths,
    );

    const totalMonthlyDebt =
      monthlyLoanPayment +
      (applicationData.hasExistingLoans
        ? applicationData.existingLoanAmount / 12
        : 0);

    const debtToIncomeRatio =
      totalMonthlyDebt / applicationData.monthlyIncome;
    const debtToIncomeCheck =
      debtToIncomeRatio <= this.MAX_DEBT_TO_INCOME_RATIO;

    if (!debtToIncomeCheck) {
      reasons.push(
        `Debt-to-income ratio (${(debtToIncomeRatio * 100).toFixed(1)}%) exceeds maximum allowed (${this.MAX_DEBT_TO_INCOME_RATIO * 100}%)`,
      );
      score -= 15;
    }

    // Employment check
    const employmentCheck = ['Employed', 'Self-Employed'].includes(
      applicationData.employmentStatus,
    );
    if (!employmentCheck) {
      reasons.push('Applicant must be employed or self-employed');
      score -= 10;
    }

    // Calculate maximum loan amount based on income
    const maxLoanAmount = this.calculateMaxLoanAmount(
      applicationData.monthlyIncome,
      applicationData.existingLoanAmount,
      applicationData.loanTenureMonths,
    );

    // Check if requested amount exceeds maximum
    if (applicationData.requestedAmount > maxLoanAmount) {
      reasons.push(
        `Requested amount ($${applicationData.requestedAmount}) exceeds maximum eligible amount ($${maxLoanAmount.toFixed(2)})`,
      );
      score -= 10;
    }

    // Calculate recommended interest rate based on credit score
    const recommendedInterestRate =
      this.calculateInterestRate(creditScore);

    const isEligible =
      ageCheck &&
      incomeCheck &&
      creditCheck &&
      debtToIncomeCheck &&
      employmentCheck &&
      applicationData.requestedAmount <= maxLoanAmount;

    if (isEligible) {
      reasons.push('All eligibility criteria met');
    }

    return {
      isEligible,
      score: Math.max(0, score),
      reasons,
      maxLoanAmount,
      recommendedInterestRate,
      details: {
        ageCheck,
        incomeCheck,
        creditCheck,
        debtToIncomeCheck,
        employmentCheck,
      },
    };
  }

  /**
   * Calculate age from date of birth
   */
  private calculateAge(dateOfBirth: Date): number {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }

    return age;
  }

  /**
   * Calculate monthly payment using loan amortization formula
   */
  private calculateMonthlyPayment(
    principal: number,
    annualRate: number,
    months: number,
  ): number {
    const monthlyRate = annualRate / 100 / 12;
    const payment =
      (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
      (Math.pow(1 + monthlyRate, months) - 1);
    return payment;
  }

  /**
   * Calculate maximum loan amount based on income and existing debts
   */
  private calculateMaxLoanAmount(
    monthlyIncome: number,
    existingLoanAmount: number,
    tenureMonths: number,
  ): number {
    const maxMonthlyPayment =
      monthlyIncome * this.MAX_DEBT_TO_INCOME_RATIO -
      existingLoanAmount / 12;

    // Calculate max principal using reverse amortization
    const monthlyRate = this.BASE_INTEREST_RATE / 100 / 12;
    const maxPrincipal =
      (maxMonthlyPayment * (Math.pow(1 + monthlyRate, tenureMonths) - 1)) /
      (monthlyRate * Math.pow(1 + monthlyRate, tenureMonths));

    return Math.max(0, maxPrincipal);
  }

  /**
   * Calculate interest rate based on credit score
   */
  private calculateInterestRate(creditScore: number): number {
    if (creditScore >= 750) return 6.5; // Excellent credit
    if (creditScore >= 700) return 7.5; // Good credit
    if (creditScore >= 650) return 8.5; // Fair credit
    if (creditScore >= 600) return 10.0; // Below average
    return 12.5; // Poor credit
  }
}

