import React, { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import billService from '../../services/billService';
import { calculateBillAmount, calculateCostPerUnit, getPaymentStatus } from '../../utils/calculations';
import { 
  CloudArrowUpIcon, 
  DocumentTextIcon, 
  XMarkIcon,
  DocumentIcon,
  CalendarIcon,
  CurrencyRupeeIcon,
  BoltIcon,
  PlusIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

const BillForm = ({ existingBill = null, isEditing = false }) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  
  const [loading, setLoading] = useState(false);
  const [filePreview, setFilePreview] = useState(existingBill?.billFile?.data || null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [otherCharges, setOtherCharges] = useState(existingBill?.otherCharges || []);
  const [calculationMode, setCalculationMode] = useState('auto');

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    getValues
  } = useForm({
    defaultValues: existingBill || {
      month: '',
      billAmount: '',
      unitsConsumed: '',
      costPerUnit: '',
      fixedCharges: 0,
      dueDate: '',
      paidDate: '',
      paymentStatus: 'unpaid'
    }
  });

  // Watch form values for calculations
  const watchedUnits = watch('unitsConsumed');
  const watchedCostPerUnit = watch('costPerUnit');
  const watchedFixedCharges = watch('fixedCharges');
  const watchedBillAmount = watch('billAmount');
  const watchedDueDate = watch('dueDate');
  const watchedPaidDate = watch('paidDate');

  // Auto calculate bill amount from units and cost per unit
  useEffect(() => {
    if (calculationMode === 'auto' && watchedUnits && watchedCostPerUnit) {
      const units = parseFloat(watchedUnits) || 0;
      const costPerUnit = parseFloat(watchedCostPerUnit) || 0;
      const fixedCharges = parseFloat(watchedFixedCharges) || 0;
      
      
      const calculatedAmount = calculateBillAmount(units, costPerUnit, fixedCharges, otherCharges);
      
      setValue('billAmount', calculatedAmount.toFixed(2));
    }
  }, [watchedUnits, watchedCostPerUnit, watchedFixedCharges, otherCharges, calculationMode, setValue]);

  // Auto calculate cost per unit from bill amount and units
  useEffect(() => {
    if (calculationMode === 'auto' && watchedBillAmount && watchedUnits && !watchedCostPerUnit) {
      const billAmount = parseFloat(watchedBillAmount) || 0;
      const units = parseFloat(watchedUnits) || 0;
      const fixedCharges = parseFloat(watchedFixedCharges) || 0;
      
      if (units > 0) {
        const calculatedCostPerUnit = calculateCostPerUnit(billAmount, units, fixedCharges, otherCharges);
        setValue('costPerUnit', calculatedCostPerUnit.toFixed(4));
      }
    }
  }, [watchedBillAmount, watchedUnits, watchedFixedCharges, otherCharges, calculationMode, setValue, watchedCostPerUnit]);

  // Auto payment status calculation
  useEffect(() => {
    if (watchedDueDate) {
      const status = getPaymentStatus(watchedDueDate, watchedPaidDate);
      setValue('paymentStatus', status);
    }
  }, [watchedDueDate, watchedPaidDate, setValue]);

  // Handle file selection
  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // File size validation (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size should be less than 5MB');
        return;
      }

      // File type validation
      const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        toast.error('Only JPEG, PNG, and PDF files are allowed');
        return;
      }

      setSelectedFile(file);

      // Create preview for images
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => setFilePreview(e.target.result);
        reader.readAsDataURL(file);
      } else {
        setFilePreview('pdf');
      }
    }
  };

  // Remove file
  const handleFileRemove = () => {
    setSelectedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Add other charges
  const addOtherCharge = () => {
    setOtherCharges([...otherCharges, { name: '', amount: 0 }]);
  };

  // Remove other charges
  const removeOtherCharge = (index) => {
    const newCharges = otherCharges.filter((_, i) => i !== index);
    setOtherCharges(newCharges);
  };

  // Update other charges
  const updateOtherCharge = (index, field, value) => {
    const newCharges = [...otherCharges];
    newCharges[index][field] = field === 'amount' ? parseFloat(value) || 0 : value;
    setOtherCharges(newCharges);
  };

  // Manual calculation buttons
  const calculateCostPerUnitManually = () => {
    const values = getValues();
    const billAmount = parseFloat(values.billAmount) || 0;
    const units = parseFloat(values.unitsConsumed) || 0;
    const fixedCharges = parseFloat(values.fixedCharges) || 0;
    
    if (billAmount > 0 && units > 0) {
      const costPerUnit = calculateCostPerUnit(billAmount, units, fixedCharges, otherCharges);
      setValue('costPerUnit', costPerUnit.toFixed(4));
      toast.success('Cost per unit calculated!');
    } else {
      toast.error('Please enter bill amount and units consumed');
    }
  };

  const calculateBillAmountManually = () => {
    const values = getValues();
    const units = parseFloat(values.unitsConsumed) || 0;
    const costPerUnit = parseFloat(values.costPerUnit) || 0;
    const fixedCharges = parseFloat(values.fixedCharges) || 0;
    
    if (units > 0 && costPerUnit > 0) {
      const billAmount = calculateBillAmount(units, costPerUnit, fixedCharges, otherCharges);
      setValue('billAmount', billAmount.toFixed(2));
      toast.success('Bill amount calculated!');
    } else {
      toast.error('Please enter units consumed and cost per unit');
    }
  };

  // Form submission - FIXED VERSION
  const onSubmit = async (data) => {
    try {
      setLoading(true);

      // Prepare bill data
      const billData = {
        ...data,
        billAmount: parseFloat(data.billAmount) || 0,
        unitsConsumed: parseFloat(data.unitsConsumed) || 0,
        costPerUnit: parseFloat(data.costPerUnit) || 0,
        fixedCharges: parseFloat(data.fixedCharges) || 0,
        otherCharges: otherCharges.filter(charge => charge.name && charge.amount > 0),
        paymentStatus: getPaymentStatus(data.dueDate, data.paidDate)
      };

      if (isEditing) {
        // Update existing bill - pass file as third parameter
        await billService.updateBill(user.uid, existingBill.id, billData, selectedFile);
        toast.success('Bill updated successfully!');
      } else {
        // Add new bill - pass file as third parameter
        await billService.addBill(user.uid, billData, selectedFile);
        toast.success('Bill added successfully!');
      }

      navigate('/dashboard');
    } catch (error) {
      console.error('Error saving bill:', error);
      toast.error('Failed to save bill');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditing ? 'Edit Bill' : 'Add New Bill'} ⚡
          </h1>
          <p className="text-gray-600 mt-2">
            {isEditing ? 'Update your electricity bill details' : 'Enter your electricity bill details'}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            {/* Basic Information */}
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <DocumentTextIcon className="h-6 w-6 mr-2 text-blue-600" />
                Basic Information
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Month */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Month *
                  </label>
                  <input
                    type="text"
                    {...register('month', { required: 'Month is required' })}
                    placeholder="January 2024"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  />
                  {errors.month && (
                    <p className="text-red-500 text-sm mt-1">{errors.month.message}</p>
                  )}
                </div>

                {/* Due Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <CalendarIcon className="h-4 w-4 inline mr-1" />
                    Due Date *
                  </label>
                  <input
                    type="date"
                    {...register('dueDate', { required: 'Due date is required' })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  />
                  {errors.dueDate && (
                    <p className="text-red-500 text-sm mt-1">{errors.dueDate.message}</p>
                  )}
                </div>

                {/* Paid Date */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <CalendarIcon className="h-4 w-4 inline mr-1" />
                    Paid Date
                  </label>
                  <input
                    type="date"
                    {...register('paidDate')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  />
                </div>

                {/* Payment Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Status
                  </label>
                  <select
                    {...register('paymentStatus')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  >
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                    <option value="overdue">Overdue</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Bill Details */}
            <div className="mb-8 border-t border-gray-200 pt-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900 flex items-center">
                  <CurrencyRupeeIcon className="h-6 w-6 mr-2 text-green-600" />
                  Bill Details
                </h2>
                
                {/* Calculation Mode Toggle */}
                <div className="flex items-center space-x-3">
                  <span className="text-sm text-gray-600">Manual</span>
                  <button
                    type="button"
                    onClick={() => setCalculationMode(calculationMode === 'manual' ? 'auto' : 'manual')}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      calculationMode === 'auto' ? 'bg-blue-600' : 'bg-gray-200'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        calculationMode === 'auto' ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span className="text-sm text-gray-600">Auto Calculate</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Units Consumed */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <BoltIcon className="h-4 w-4 inline mr-1" />
                    Units Consumed (kWh) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('unitsConsumed', { 
                      required: 'Units consumed is required',
                      min: { value: 0, message: 'Units must be positive' }
                    })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    placeholder="180"
                  />
                  {errors.unitsConsumed && (
                    <p className="text-red-500 text-sm mt-1">{errors.unitsConsumed.message}</p>
                  )}
                </div>

                {/* Cost Per Unit */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cost Per Unit (₹) *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.0001"
                      {...register('costPerUnit', { 
                        required: 'Cost per unit is required',
                        min: { value: 0, message: 'Cost must be positive' }
                      })}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors pr-16"
                      placeholder="13.89"
                      readOnly={calculationMode === 'auto'}
                    />
                    {calculationMode === 'manual' && (
                      <button
                        type="button"
                        onClick={calculateCostPerUnitManually}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded hover:bg-blue-200 transition-colors"
                      >
                        Calc
                      </button>
                    )}
                  </div>
                  {errors.costPerUnit && (
                    <p className="text-red-500 text-sm mt-1">{errors.costPerUnit.message}</p>
                  )}
                </div>

                {/* Bill Amount */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <CurrencyRupeeIcon className="h-4 w-4 inline mr-1" />
                    Bill Amount (₹) *
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      {...register('billAmount', { 
                        required: 'Bill amount is required',
                        min: { value: 0, message: 'Amount must be positive' }
                      })}
                      className={`w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors ${
                        calculationMode === 'auto' ? 'bg-gray-100 pr-4' : 'pr-16'
                      }`}
                      placeholder="2500"
                      readOnly={calculationMode === 'auto'}
                    />
                    {calculationMode === 'manual' && (
<button
  type="button"
  onClick={calculateBillAmountManually}  // Fixed typo here
  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs bg-green-100 text-green-600 px-2 py-1 rounded hover:bg-green-200 transition-colors"
>
  Calc
</button>
                    )}
                  </div>
                  {errors.billAmount && (
                    <p className="text-red-500 text-sm mt-1">{errors.billAmount.message}</p>
                  )}
                </div>

                {/* Fixed Charges */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fixed Charges (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('fixedCharges')}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    placeholder="50"
                  />
                </div>
              </div>

              {/* Calculation Info */}
              {calculationMode === 'auto' && (
                <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-700">
                    <strong>Auto Calculation Enabled:</strong> Bill amount will be calculated automatically based on units consumed and cost per unit.
                  </p>
                </div>
              )}
            </div>

            {/* Other Charges */}
            <div className="mb-8 border-t border-gray-200 pt-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Other Charges</h2>
                <button
                  type="button"
                  onClick={addOtherCharge}
                  className="inline-flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                  <PlusIcon className="h-4 w-4 mr-2" />
                  Add Charge
                </button>
              </div>

              {otherCharges.map((charge, index) => (
                <div key={index} className="flex items-center space-x-4 mb-4">
                  <div className="flex-1">
                    <input
                      type="text"
                      value={charge.name}
                      onChange={(e) => updateOtherCharge(index, 'name', e.target.value)}
                      placeholder="Service Charge"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    />
                  </div>
                  <div className="w-32">
                    <input
                      type="number"
                      step="0.01"
                      value={charge.amount}
                      onChange={(e) => updateOtherCharge(index, 'amount', e.target.value)}
                      placeholder="25"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeOtherCharge(index)}
                    className="p-2 text-red-600 hover:text-red-700 transition-colors"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>
              ))}

              {otherCharges.length === 0 && (
                <p className="text-gray-500 text-sm italic text-center py-4">
                  No additional charges. Click "Add Charge" to include service charges, taxes, etc.
                </p>
              )}
            </div>

            {/* File Upload */}
            <div className="border-t border-gray-200 pt-8">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <CloudArrowUpIcon className="h-6 w-6 mr-2 text-purple-600" />
                Bill Document (Optional)
              </h2>

              <div className="space-y-4">
                {/* Upload Area */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 hover:bg-blue-50 transition-colors cursor-pointer"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                  
                  {!filePreview ? (
                    <div>
                      <CloudArrowUpIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-lg font-medium text-gray-900 mb-2">
                        Upload Bill Document
                      </p>
                      <p className="text-gray-600 mb-4">
                        Drag and drop or click to select
                      </p>
                      <p className="text-sm text-gray-500">
                        Supports: JPEG, PNG, PDF (Max 5MB)
                      </p>
                    </div>
                  ) : (
                    <div className="relative">
                      {/* File Preview */}
                      {filePreview === 'pdf' ? (
                        <div className="flex items-center justify-center">
                          <DocumentIcon className="h-16 w-16 text-red-600" />
                          <span className="ml-2 text-lg font-medium">PDF Document</span>
                        </div>
                      ) : (
                        <img
                          src={filePreview}
                          alt="Bill preview"
                          className="max-h-64 mx-auto rounded-lg shadow-md"
                        />
                      )}
                      
                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleFileRemove();
                        }}
                        className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                      >
                        <XMarkIcon className="h-5 w-5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* File Info */}
                {selectedFile && (
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-900">
                          {selectedFile.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleFileRemove}
                        className="text-red-600 hover:text-red-700 transition-colors"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex items-center justify-end space-x-4 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center"
            >
              {loading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {isEditing ? 'Updating...' : 'Adding...'}
                </>
              ) : (
                <>
                  <DocumentTextIcon className="h-5 w-5 mr-2" />
                  {isEditing ? 'Update Bill' : 'Add Bill'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BillForm;
