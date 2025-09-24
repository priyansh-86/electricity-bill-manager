import { subMonths, format, parseISO, isAfter } from 'date-fns';

class AnalyticsService {
  calculateAnalytics(bills, months = 3) {
    const cutoffDate = subMonths(new Date(), months);
    const filteredBills = bills.filter(bill => 
      isAfter(parseISO(bill.createdAt), cutoffDate)
    );

    return {
      totalBills: filteredBills.length,
      totalAmount: this.calculateTotalAmount(filteredBills),
      totalUnits: this.calculateTotalUnits(filteredBills),
      averageMonthlyConsumption: this.calculateAverageConsumption(filteredBills, months),
      averageMonthlyCost: this.calculateAverageCost(filteredBills, months),
      costTrends: this.calculateCostTrends(filteredBills),
      peakUsageMonths: this.findPeakUsageMonths(filteredBills),
      paymentPatterns: this.analyzePaymentPatterns(filteredBills),
      seasonalPatterns: months >= 12 ? this.analyzeSeasonalPatterns(filteredBills) : null
    };
  }

  calculateTotalAmount(bills) {
    return bills.reduce((sum, bill) => sum + (bill.billAmount || 0), 0);
  }

  calculateTotalUnits(bills) {
    return bills.reduce((sum, bill) => sum + (bill.unitsConsumed || 0), 0);
  }

  calculateAverageConsumption(bills, months) {
    const totalUnits = this.calculateTotalUnits(bills);
    return months > 0 ? totalUnits / months : 0;
  }

  calculateAverageCost(bills, months) {
    const totalAmount = this.calculateTotalAmount(bills);
    return months > 0 ? totalAmount / months : 0;
  }

  calculateCostTrends(bills) {
    const monthlyData = this.groupBillsByMonth(bills);
    const trends = [];

    Object.keys(monthlyData).sort().forEach((month, index, array) => {
      const currentAmount = monthlyData[month].totalAmount;
      const previousMonth = index > 0 ? array[index - 1] : null;
      
      if (previousMonth) {
        const previousAmount = monthlyData[previousMonth].totalAmount;
        const trend = currentAmount > previousAmount ? 'increase' : 
                     currentAmount < previousAmount ? 'decrease' : 'stable';
        const percentageChange = previousAmount > 0 
          ? ((currentAmount - previousAmount) / previousAmount) * 100 
          : 0;

        trends.push({
          month,
          amount: currentAmount,
          trend,
          percentageChange: Math.round(percentageChange * 100) / 100
        });
      } else {
        trends.push({
          month,
          amount: currentAmount,
          trend: 'stable',
          percentageChange: 0
        });
      }
    });

    return trends;
  }

  findPeakUsageMonths(bills) {
    const monthlyData = this.groupBillsByMonth(bills);
    const sortedMonths = Object.entries(monthlyData)
      .sort(([,a], [,b]) => b.totalUnits - a.totalUnits)
      .slice(0, 3);

    return sortedMonths.map(([month, data]) => ({
      month,
      units: data.totalUnits,
      amount: data.totalAmount
    }));
  }

  analyzePaymentPatterns(bills) {
    let onTimePayments = 0;
    let latePayments = 0;
    let unpaidBills = 0;

    bills.forEach(bill => {
      if (bill.paymentStatus === 'paid') {
        const dueDate = new Date(bill.dueDate);
        const paidDate = new Date(bill.paidDate);
        
        if (paidDate <= dueDate) {
          onTimePayments++;
        } else {
          latePayments++;
        }
      } else {
        unpaidBills++;
      }
    });

    return {
      onTimePayments,
      latePayments,
      unpaidBills,
      onTimePercentage: bills.length > 0 ? Math.round((onTimePayments / bills.length) * 100) : 0
    };
  }

  analyzeSeasonalPatterns(bills) {
    const seasons = {
      winter: { months: [11, 0, 1], totalUnits: 0, totalAmount: 0, billCount: 0 },
      spring: { months: [2, 3, 4], totalUnits: 0, totalAmount: 0, billCount: 0 },
      summer: { months: [5, 6, 7], totalUnits: 0, totalAmount: 0, billCount: 0 },
      autumn: { months: [8, 9, 10], totalUnits: 0, totalAmount: 0, billCount: 0 }
    };

    bills.forEach(bill => {
      const month = new Date(bill.createdAt).getMonth();
      
      Object.keys(seasons).forEach(season => {
        if (seasons[season].months.includes(month)) {
          seasons[season].totalUnits += bill.unitsConsumed || 0;
          seasons[season].totalAmount += bill.billAmount || 0;
          seasons[season].billCount++;
        }
      });
    });

    Object.keys(seasons).forEach(season => {
      const data = seasons[season];
      data.averageUnits = data.billCount > 0 ? data.totalUnits / data.billCount : 0;
      data.averageAmount = data.billCount > 0 ? data.totalAmount / data.billCount : 0;
    });

    return seasons;
  }

  groupBillsByMonth(bills) {
    const monthlyData = {};

    bills.forEach(bill => {
      const monthKey = format(parseISO(bill.createdAt), 'yyyy-MM');
      
      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          totalAmount: 0,
          totalUnits: 0,
          billCount: 0
        };
      }

      monthlyData[monthKey].totalAmount += bill.billAmount || 0;
      monthlyData[monthKey].totalUnits += bill.unitsConsumed || 0;
      monthlyData[monthKey].billCount++;
    });

    return monthlyData;
  }

  getChartData(bills, type = 'monthly', months = 6) {
    const cutoffDate = subMonths(new Date(), months);
    const filteredBills = bills.filter(bill => 
      isAfter(parseISO(bill.createdAt), cutoffDate)
    );

    switch (type) {
      case 'monthly':
        return this.getMonthlyChartData(filteredBills);
      case 'cost-breakdown':
        return this.getCostBreakdownData(filteredBills);
      case 'consumption-trend':
        return this.getConsumptionTrendData(filteredBills);
      default:
        return this.getMonthlyChartData(filteredBills);
    }
  }

  getMonthlyChartData(bills) {
    if (!bills.length) return null;

    const monthlyData = this.groupBillsByMonth(bills);
    const labels = Object.keys(monthlyData).sort().map(month => 
      format(parseISO(month + '-01'), 'MMM yyyy')
    );
    
    return {
      labels,
      datasets: [
        {
          label: 'Monthly Amount (₹)',
          data: Object.keys(monthlyData).sort().map(month => monthlyData[month].totalAmount),
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          fill: false
        },
        {
          label: 'Units Consumed',
          data: Object.keys(monthlyData).sort().map(month => monthlyData[month].totalUnits),
          borderColor: 'rgb(16, 185, 129)',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          tension: 0.4,
          yAxisID: 'y1',
          fill: false
        }
      ]
    };
  }

  getCostBreakdownData(bills) {
    if (!bills.length) return null;

    const latestBill = bills[0];
    if (!latestBill) return null;

    const unitCost = (latestBill.unitsConsumed || 0) * (latestBill.costPerUnit || 0);
    const fixedCharges = latestBill.fixedCharges || 0;
    const otherCharges = (latestBill.otherCharges || []).reduce((sum, charge) => sum + (charge.amount || 0), 0);

    if (unitCost === 0 && fixedCharges === 0 && otherCharges === 0) return null;

    return {
      labels: ['Unit Cost', 'Fixed Charges', 'Other Charges'],
      datasets: [{
        data: [unitCost, fixedCharges, otherCharges],
        backgroundColor: [
          'rgba(59, 130, 246, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)'
        ],
        borderColor: [
          'rgb(59, 130, 246)',
          'rgb(16, 185, 129)',
          'rgb(245, 158, 11)'
        ],
        borderWidth: 2
      }]
    };
  }

  getConsumptionTrendData(bills) {
    if (!bills.length) return null;

    const monthlyData = this.groupBillsByMonth(bills);
    const labels = Object.keys(monthlyData).sort().map(month => 
      format(parseISO(month + '-01'), 'MMM yyyy')
    );
    
    return {
      labels,
      datasets: [{
        label: 'Units Consumed',
        data: Object.keys(monthlyData).sort().map(month => monthlyData[month].totalUnits),
        borderColor: 'rgb(16, 185, 129)',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4
      }]
    };
  }
}

const analyticsService = new AnalyticsService();
export default analyticsService;
