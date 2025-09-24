import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import billService from '../../services/billService';
import analyticsService from '../../services/analyticsService';
import { formatCurrency, formatDate } from '../../utils/calculations';
import { 
  BoltIcon, 
  CurrencyRupeeIcon, 
  DocumentTextIcon,
  ExclamationTriangleIcon,
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ArrowDownTrayIcon,
  DocumentIcon,
  PhotoIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user } = useAuth();
  const [, setBills] = useState([]);
  const [recentBills, setRecentBills] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [viewingFile, setViewingFile] = useState(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [allBills, recent] = await Promise.all([
        billService.getAllBills(user.uid),
        billService.getRecentBills(user.uid, 5)
      ]);
      
      setBills(allBills);
      setRecentBills(recent);
      
      // Calculate analytics for 3 months
      const analyticsData = analyticsService.calculateAnalytics(allBills, 3);
      setAnalytics(analyticsData);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [user.uid]);

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user, fetchDashboardData]);

  const handleDeleteBill = async (billId) => {
    if (!window.confirm('Are you sure you want to delete this bill?')) {
      return;
    }

    try {
      setDeleteLoading(billId);
      await billService.deleteBill(user.uid, billId);
      await fetchDashboardData(); // Refresh data
    } catch (error) {
      console.error('Error deleting bill:', error);
    } finally {
      setDeleteLoading(null);
    }
  };

  // View file in modal
  const handleViewFile = (bill) => {
    const fileUrl = billService.getFileUrl(bill);
    if (fileUrl) {
      setViewingFile({
        url: fileUrl,
        info: billService.getFileInfo(bill),
        billMonth: bill.month
      });
    } else {
      toast.error('No file available to view');
    }
  };

  // Download file
  const handleDownloadFile = (bill) => {
    try {
      billService.downloadFile(bill);
    } catch (error) {
      console.error('Download error:', error);
      toast.error('Failed to download file');
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'paid': return 'bg-green-100 text-green-800';
      case 'unpaid': return 'bg-yellow-100 text-yellow-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'paid': return '✓';
      case 'unpaid': return '⏳';
      case 'overdue': return '⚠️';
      default: return '?';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-white p-6 rounded-xl shadow-sm">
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
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-8">
          <div className="mb-4 sm:mb-0">
            <h1 className="text-3xl font-bold text-gray-900">
              Welcome back, {user?.displayName || 'User'}! 👋
            </h1>
            <p className="text-gray-600 mt-2">
              Here's your electricity bill overview
            </p>
          </div>
          <Link
            to="/add-bill"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 shadow-sm"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Add New Bill
          </Link>
        </div>

        {/* Stats Cards */}
        {analytics && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <CurrencyRupeeIcon className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Amount (3M)</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(analytics.totalAmount)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <BoltIcon className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Units (3M)</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {analytics.totalUnits.toLocaleString()} kWh
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <DocumentTextIcon className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Total Bills</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {analytics.totalBills}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-200">
              <div className="flex items-center">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <ExclamationTriangleIcon className="h-6 w-6 text-orange-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Avg Monthly</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(analytics.averageMonthlyCost)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Recent Bills */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold text-gray-900">Recent Bills</h2>
              <Link
                to="/analytics"
                className="text-blue-600 hover:text-blue-500 text-sm font-medium"
              >
                View Analytics
              </Link>
            </div>
          </div>

          <div className="p-6">
            {recentBills.length === 0 ? (
              <div className="text-center py-12">
                <DocumentTextIcon className="h-16 w-16 text-gray-400 mx-auto mb-6" />
                <h3 className="text-xl font-semibold text-gray-900 mb-4">No bills found</h3>
                <p className="text-gray-600 mb-6">
                  Add your first electricity bill to get started with tracking your usage and costs.
                </p>
                <Link
                  to="/add-bill"
                  className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  <PlusIcon className="h-5 w-5 mr-2" />
                  Add Your First Bill
                </Link>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Month
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Units
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Due Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        File
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {recentBills.map((bill) => (
                      <tr key={bill.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                          {bill.month}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(bill.billAmount)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {bill.unitsConsumed} kWh
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(bill.paymentStatus)}`}>
                            <span className="mr-1">{getStatusIcon(bill.paymentStatus)}</span>
                            {bill.paymentStatus.charAt(0).toUpperCase() + bill.paymentStatus.slice(1)}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(bill.dueDate)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {bill.billFile ? (
                            <div className="flex items-center space-x-2">
                              {bill.billFile.type?.startsWith('image/') ? (
                                <PhotoIcon className="h-4 w-4 text-green-600" />
                              ) : (
                                <DocumentIcon className="h-4 w-4 text-red-600" />
                              )}
                              <span className="text-xs text-gray-500">
                                {bill.billFile.type?.startsWith('image/') ? 'Image' : 'PDF'}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-gray-400">No file</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            {/* View File Button */}
                            {bill.billFile && (
                              <button
                                onClick={() => handleViewFile(bill)}
                                className="text-blue-600 hover:text-blue-500 p-1 rounded transition-colors"
                                title="View File"
                              >
                                <EyeIcon className="h-4 w-4" />
                              </button>
                            )}
                            
                            {/* Download File Button */}
                            {bill.billFile && (
                              <button
                                onClick={() => handleDownloadFile(bill)}
                                className="text-green-600 hover:text-green-500 p-1 rounded transition-colors"
                                title="Download File"
                              >
                                <ArrowDownTrayIcon className="h-4 w-4" />
                              </button>
                            )}
                            
                            {/* Edit Button */}
                            <Link
                              to={`/edit-bill/${bill.id}`}
                              className="text-indigo-600 hover:text-indigo-500 p-1 rounded transition-colors"
                              title="Edit Bill"
                            >
                              <PencilIcon className="h-4 w-4" />
                            </Link>
                            
                            {/* Delete Button */}
                            <button
                              onClick={() => handleDeleteBill(bill.id)}
                              disabled={deleteLoading === bill.id}
                              className="text-red-600 hover:text-red-500 disabled:opacity-50 p-1 rounded transition-colors"
                              title="Delete Bill"
                            >
                              {deleteLoading === bill.id ? (
                                <div className="animate-spin h-4 w-4 border-2 border-red-600 border-t-transparent rounded-full"></div>
                              ) : (
                                <TrashIcon className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* File View Modal */}
        {viewingFile && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-4xl max-h-[90vh] w-full overflow-hidden">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-6 border-b border-gray-200">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Bill Document - {viewingFile.billMonth}
                  </h3>
                  {viewingFile.info && (
                    <p className="text-sm text-gray-500 mt-1">
                      {viewingFile.info.name} ({(viewingFile.info.compressedSize / 1024 / 1024).toFixed(2)} MB)
                    </p>
                  )}
                </div>
                <button
                  onClick={() => setViewingFile(null)}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <XMarkIcon className="h-5 w-5 text-gray-500" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-6 overflow-auto max-h-[70vh]">
                {viewingFile.info?.type?.startsWith('image/') ? (
                  <img
                    src={viewingFile.url}
                    alt="Bill document"
                    className="max-w-full h-auto mx-auto rounded-lg shadow-lg"
                  />
                ) : (
                  <div className="text-center py-12">
                    <DocumentIcon className="h-16 w-16 text-red-600 mx-auto mb-4" />
                    <p className="text-gray-900 font-medium mb-2">PDF Document</p>
                    <p className="text-gray-600 mb-4">PDF preview not available in browser. Download to view.</p>
                    <button
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = viewingFile.url;
                        link.download = viewingFile.info?.name || 'bill.pdf';
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                      className="inline-flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                      <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
                      Download PDF
                    </button>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50">
                <button
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = viewingFile.url;
                    link.download = viewingFile.info?.name || `bill-${viewingFile.billMonth}`;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                  }}
                  className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <ArrowDownTrayIcon className="h-4 w-4 mr-2" />
                  Download
                </button>
                <button
                  onClick={() => setViewingFile(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
