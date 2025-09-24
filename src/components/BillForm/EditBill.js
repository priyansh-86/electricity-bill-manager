import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import billService from '../../services/billService';
import BillForm from './BillForm';
import toast from 'react-hot-toast';

const EditBill = () => {
  const { billId } = useParams();
  const { user } = useAuth();
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBill = async () => {
      try {
        const bills = await billService.getAllBills(user.uid);
        const foundBill = bills.find(b => b.id === billId);
        
        if (foundBill) {
          setBill(foundBill);
        } else {
          toast.error('Bill not found');
        }
      } catch (error) {
        console.error('Error fetching bill:', error);
        toast.error('Failed to load bill');
      } finally {
        setLoading(false);
      }
    };

    if (user && billId) {
      fetchBill();
    }
  }, [user, billId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading bill...</p>
        </div>
      </div>
    );
  }

  if (!bill) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Bill Not Found</h2>
          <p className="text-gray-600 mb-8">The requested bill could not be found.</p>
          <a href="/dashboard" className="text-blue-600 hover:text-blue-500">
            ← Back to Dashboard
          </a>
        </div>
      </div>
    );
  }

  return <BillForm existingBill={bill} isEditing={true} />;
};

export default EditBill;
