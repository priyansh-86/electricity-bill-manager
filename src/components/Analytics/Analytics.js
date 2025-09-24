import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import billService from '../../services/billService';
import analyticsService from '../../services/analyticsService';
import { formatCurrency } from '../../utils/calculations';
import { 
  ChartBarIcon, 
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  CalendarIcon,
  CurrencyRupeeIcon,
  BoltIcon,
  DocumentChartBarIcon
} from '@heroicons/react/24/outline';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';
import toast from 'react-hot-toast';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  Filler
);

const Analytics = () => {
  const { user } = useAuth();
  const [bills, setBills] = useState([]);
  const [analytics, setAnalytics] = useState({});
  const [selectedPeriod, setSelectedPeriod] = useState(6);
  const [loading, setLoading] = useState(true);
  const [chartType, setChartType] = useState('monthly');

  const fetchAnalyticsData = useCallback(async () => {
    try {
      setLoading(true);
      const allBills = await billService.getAllBills(user.uid);
      setBills(allBills);
      
      // Calculate analytics for different periods
      const analytics3M = analyticsService.calculateAnalytics(allBills, 3);
      const analytics6M = analyticsService.calculateAnalytics(allBills, 6);
      const analytics12M = analyticsService.calculateAnalytics(allBills, 12);
      
      setAnalytics({
        '3': analytics3M,
        '6': analytics6M,
        '12': analytics12M
      });
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  }, [user.uid]);

  useEffect(() => {
    if (user) {
      fetchAnalyticsData();
    }
  }, [user, selectedPeriod, fetchAnalyticsData]);

  const currentAnalytics = analytics[selectedPeriod] || {};
  
  // Chart.js responsive options
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top',
      },
    },
    scales: {
      x: {
        display: true,
        grid: {
          display: false,
        },
      },
      y: {
        display: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.1)',
        },
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        grid: {
          drawOnChartArea: false,
        },
      },
    },
  };

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          usePointStyle: true,
        },
      },
    },
  };

  // Get chart data based on selected type
  const getChartData = () => {
    return analyticsService.getChartData(bills, chartType, selectedPeriod);
  };

  const chartData = getChartData();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white p-6 rounded-xl shadow-sm h-32">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
            <div className="bg-white rounded-xl shadow-sm h-96"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center">
              <ChartBarIcon className="h-8 w-8 mr-3 text-blue-600" />
              Analytics Dashboard 📊
            </h1>
            <p className="text-gray-600 mt-2">
              Detailed insights into your electricity consumption patterns
            </p>
          </div>

          {/* Period Selector */}
          <div className="mt-4 sm:mt-0 flex items-center space-x-2">
            <CalendarIcon className="h-5 w-5 text-gray-400" />
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(Number(e.target.value))}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            >
              <option value={3}>Last 3 Months</option>
              <option value={6}>Last 6 Months</option>
              <option value={12}>Last 12 Months</option>
            </select>
          </div>
        </div>

        {/* Key Metrics */}
        {currentAnalytics.totalBills > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* Total Amount */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Amount</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(currentAnalytics.totalAmount || 0)}
                  </p>
                </div>
                <div className="p-3 bg-blue-100 rounded-lg">
                  <CurrencyRupeeIcon className="h-6 w-6 text-blue-600" />
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-500">
                {selectedPeriod} month{selectedPeriod > 1 ? 's' : ''} total
              </div>
            </div>

            {/* Total Units */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Units</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {(currentAnalytics.totalUnits || 0).toLocaleString()} kWh
                  </p>
                </div>
                <div className="p-3 bg-green-100 rounded-lg">
                  <BoltIcon className="h-6 w-6 text-green-600" />
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-500">
                Energy consumed
              </div>
            </div>

            {/* Average Monthly Cost */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Avg Monthly</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(currentAnalytics.averageMonthlyCost || 0)}
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-lg">
                  <ArrowTrendingUpIcon className="h-6 w-6 text-purple-600" />
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-500">
                Monthly average cost
              </div>
            </div>

            {/* Payment Performance */}
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">On-Time Payments</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {currentAnalytics.paymentPatterns?.onTimePercentage || 0}%
                  </p>
                </div>
                <div className="p-3 bg-orange-100 rounded-lg">
                  <DocumentChartBarIcon className="h-6 w-6 text-orange-600" />
                </div>
              </div>
              <div className="mt-2 text-sm text-gray-500">
                Payment reliability
              </div>
            </div>
          </div>
        )}

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Main Chart */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Consumption Trends</h2>
              
              {/* Chart Type Selector */}
              <div className="mt-4 sm:mt-0 flex items-center space-x-2">
                <select
                  value={chartType}
                  onChange={(e) => setChartType(e.target.value)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  <option value="monthly">Monthly Overview</option>
                  <option value="consumption-trend">Consumption Trend</option>
                </select>
              </div>
            </div>

            {/* Chart Container */}
            <div className="h-80 w-full">
              {chartData && chartData.labels && chartData.labels.length > 0 ? (
                chartType === 'monthly' ? (
                  <Line data={chartData} options={chartOptions} />
                ) : (
                  <Bar data={chartData} options={chartOptions} />
                )
              ) : (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center">
                    <ChartBarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No data available for charts</p>
                    <p className="text-sm text-gray-400 mt-2">Add some bills to see analytics</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Cost Breakdown */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Cost Breakdown</h2>
            
            <div className="h-64 w-full">
              {(() => {
                const breakdownData = analyticsService.getCostBreakdownData(bills);
                return breakdownData && breakdownData.labels && breakdownData.labels.length > 0 ? (
                  <Doughnut data={breakdownData} options={pieChartOptions} />
                ) : (
                  <div className="h-full flex items-center justify-center">
                    <div className="text-center">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ChartBarIcon className="h-8 w-8 text-gray-400" />
                      </div>
                      <p className="text-gray-500 text-sm">No recent bills</p>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>

        {/* Peak Usage & Trends */}
        {currentAnalytics.peakUsageMonths && currentAnalytics.peakUsageMonths.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Peak Usage Months */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <ArrowTrendingUpIcon className="h-6 w-6 mr-2 text-red-600" />
                Peak Usage Months
              </h2>
              
              <div className="space-y-4">
                {currentAnalytics.peakUsageMonths.slice(0, 3).map((month, index) => (
                  <div key={month.month} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                        index === 0 ? 'bg-red-500' : index === 1 ? 'bg-orange-500' : 'bg-yellow-500'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="ml-3">
                        <p className="font-medium text-gray-900">{month.month}</p>
                        <p className="text-sm text-gray-500">{month.units} kWh</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gray-900">{formatCurrency(month.amount)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Cost Trends */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <ArrowTrendingUpIcon className="h-6 w-6 mr-2 text-blue-600" />
                Recent Trends
              </h2>
              
              <div className="space-y-4">
                {currentAnalytics.costTrends && currentAnalytics.costTrends.slice(-3).map((trend) => (
                  <div key={trend.month} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{trend.month}</p>
                      <p className="text-sm text-gray-500">{formatCurrency(trend.amount)}</p>
                    </div>
                    <div className="flex items-center">
                      {trend.trend === 'increase' ? (
                        <ArrowTrendingUpIcon className="h-5 w-5 text-red-500 mr-2" />
                      ) : trend.trend === 'decrease' ? (
                        <ArrowTrendingDownIcon className="h-5 w-5 text-green-500 mr-2" />
                      ) : (
                        <div className="h-5 w-5 bg-gray-400 rounded-full mr-2"></div>
                      )}
                      <span className={`text-sm font-medium ${
                        trend.trend === 'increase' ? 'text-red-600' : 
                        trend.trend === 'decrease' ? 'text-green-600' : 
                        'text-gray-600'
                      }`}>
                        {trend.percentageChange > 0 ? '+' : ''}{trend.percentageChange.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Seasonal Patterns (12 months only) */}
        {selectedPeriod === 12 && currentAnalytics.seasonalPatterns && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Seasonal Consumption Patterns</h2>
            
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {Object.entries(currentAnalytics.seasonalPatterns).map(([season, data]) => (
                <div key={season} className="text-center p-4 rounded-lg bg-gradient-to-br from-blue-50 to-indigo-50">
                  <h3 className="font-semibold text-gray-900 capitalize mb-2">{season}</h3>
                  <p className="text-2xl font-bold text-blue-600 mb-1">
                    {Math.round(data.averageUnits)} kWh
                  </p>
                  <p className="text-sm text-gray-600">{formatCurrency(data.averageAmount)}</p>
                  <p className="text-xs text-gray-500 mt-1">{data.billCount} bills</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Payment Pattern Summary */}
        {currentAnalytics.paymentPatterns && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Payment Analysis</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <p className="text-3xl font-bold text-green-600">
                  {currentAnalytics.paymentPatterns.onTimePayments}
                </p>
                <p className="text-sm text-gray-600 mt-1">On-Time Payments</p>
              </div>
              
              <div className="text-center p-4 bg-yellow-50 rounded-lg">
                <p className="text-3xl font-bold text-yellow-600">
                  {currentAnalytics.paymentPatterns.latePayments}
                </p>
                <p className="text-sm text-gray-600 mt-1">Late Payments</p>
              </div>
              
              <div className="text-center p-4 bg-red-50 rounded-lg">
                <p className="text-3xl font-bold text-red-600">
                  {currentAnalytics.paymentPatterns.unpaidBills}
                </p>
                <p className="text-sm text-gray-600 mt-1">Unpaid Bills</p>
              </div>
              
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <p className="text-3xl font-bold text-blue-600">
                  {currentAnalytics.paymentPatterns.onTimePercentage}%
                </p>
                <p className="text-sm text-gray-600 mt-1">Success Rate</p>
              </div>
            </div>
          </div>
        )}

        {/* No Data State */}
        {currentAnalytics.totalBills === 0 && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <ChartBarIcon className="h-16 w-16 text-gray-400 mx-auto mb-6" />
            <h3 className="text-xl font-semibold text-gray-900 mb-4">No Analytics Data Available</h3>
            <p className="text-gray-600 mb-6">
              Add some electricity bills to see detailed analytics and insights.
            </p>
            <a
              href="/add-bill"
              className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Add Your First Bill
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
