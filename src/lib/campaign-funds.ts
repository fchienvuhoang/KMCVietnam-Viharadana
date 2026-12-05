// Transfers change custody, not the amount donated or spent on the campaign.
export function calculateCampaignFunds(grossIncome: number, expenses: number, refunds: number, treasuryTransfers: number, smsFees = 0) {
  const income = grossIncome - refunds;
  const balance = income - expenses - smsFees;
  return { smsFees, income, expenses, refunds, treasuryTransfers, balance, heldBalance: balance - treasuryTransfers };
}
