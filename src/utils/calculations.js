// Bill calculation utilities
export const calculateBillAmount = (unitsConsumed, costPerUnit, fixedCharges = 0, otherCharges = []) => {
  const unitCost = unitsConsumed * costPerUnit;
  const totalOtherCharges = otherCharges.reduce((sum, charge) => sum + charge.amount, 0);
  return unitCost + fixedCharges + totalOtherCharges;
};

export const calculateCostPerUnit = (totalAmount, unitsConsumed, fixedCharges = 0, otherCharges = []) => {
  const totalOtherCharges = otherCharges.reduce((sum, charge) => sum + charge.amount, 0);
  const unitCost = totalAmount - fixedCharges - totalOtherCharges;
  return unitsConsumed > 0 ? unitCost / unitsConsumed : 0;
};

export const calculateLateFee = (dueDate, paidDate, billAmount, lateFeePercentage = 2) => {
  if (!paidDate || new Date(paidDate) <= new Date(dueDate)) {
    return 0;
  }
  
  const daysLate = Math.ceil((new Date(paidDate) - new Date(dueDate)) / (1000 * 60 * 60 * 24));
  return daysLate > 0 ? (billAmount * lateFeePercentage) / 100 : 0;
};

export const getPaymentStatus = (dueDate, paidDate) => {
  if (paidDate) return 'paid';
  if (new Date() > new Date(dueDate)) return 'overdue';
  return 'unpaid';
};

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(amount);
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const getMonthYear = (date) => {
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long'
  });
};
