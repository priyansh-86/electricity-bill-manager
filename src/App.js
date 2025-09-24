import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import Dashboard from './components/Dashboard/Dashboard';
import AddBill from './components/BillForm/AddBill';
import EditBill from './components/BillForm/EditBill';
import Analytics from './components/Analytics/Analytics';
import './App.css';

function App() {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <AuthProvider>
        <div className="App min-h-screen flex flex-col bg-gray-50">
          {/* Toast Notifications */}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
                borderRadius: '12px',
                padding: '16px',
                fontSize: '14px',
                fontWeight: '500',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
              },
              success: {
                duration: 3000,
                style: {
                  background: 'linear-gradient(45deg, #10b981, #34d399)',
                  color: '#fff',
                },
                iconTheme: {
                  primary: '#ffffff',
                  secondary: '#10b981',
                },
              },
              error: {
                duration: 4000,
                style: {
                  background: 'linear-gradient(45deg, #ef4444, #f87171)',
                  color: '#fff',
                },
                iconTheme: {
                  primary: '#ffffff',
                  secondary: '#ef4444',
                },
              },
              loading: {
                duration: Infinity,
                style: {
                  background: 'linear-gradient(45deg, #3b82f6, #60a5fa)',
                  color: '#fff',
                },
                iconTheme: {
                  primary: '#ffffff',
                  secondary: '#3b82f6',
                },
              },
            }}
          />
          
          {/* Main Content */}
          <div className="flex-grow">
            <Routes>
              {/* Public Routes */}
              <Route 
                path="/login" 
                element={
                  <div className="min-h-screen flex flex-col">
                    <div className="flex-grow">
                      <Login />
                    </div>
                    <Footer />
                  </div>
                } 
              />
              
              <Route 
                path="/signup" 
                element={
                  <div className="min-h-screen flex flex-col">
                    <div className="flex-grow">
                      <Signup />
                    </div>
                    <Footer />
                  </div>
                } 
              />
              
              {/* Protected Routes */}
              <Route 
                path="/dashboard" 
                element={
                  <ProtectedRoute>
                    <div className="min-h-screen flex flex-col">
                      <Navbar />
                      <div className="flex-grow">
                        <Dashboard />
                      </div>
                      <Footer />
                    </div>
                  </ProtectedRoute>
                } 
              />
              
              <Route 
                path="/add-bill" 
                element={
                  <ProtectedRoute>
                    <div className="min-h-screen flex flex-col">
                      <Navbar />
                      <div className="flex-grow">
                        <AddBill />
                      </div>
                      <Footer />
                    </div>
                  </ProtectedRoute>
                } 
              />
              
              <Route 
                path="/edit-bill/:billId" 
                element={
                  <ProtectedRoute>
                    <div className="min-h-screen flex flex-col">
                      <Navbar />
                      <div className="flex-grow">
                        <EditBill />
                      </div>
                      <Footer />
                    </div>
                  </ProtectedRoute>
                } 
              />
              
              <Route 
                path="/analytics" 
                element={
                  <ProtectedRoute>
                    <div className="min-h-screen flex flex-col">
                      <Navbar />
                      <div className="flex-grow">
                        <Analytics />
                      </div>
                      <Footer />
                    </div>
                  </ProtectedRoute>
                } 
              />
              
              {/* Redirect root to dashboard */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              
              {/* 404 Page */}
              <Route 
                path="*" 
                element={
                  <div className="min-h-screen flex flex-col">
                    <div className="flex-grow flex items-center justify-center bg-gray-50">
                      <div className="text-center">
                        <div className="mb-8">
                          <h1 className="text-9xl font-bold text-gray-300">404</h1>
                        </div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Page Not Found</h2>
                        <p className="text-gray-600 mb-8 max-w-md mx-auto">
                          The page you're looking for doesn't exist. It might have been moved, deleted, or you entered the wrong URL.
                        </p>
                        <div className="space-x-4">
                          <button
                            onClick={() => window.history.back()}
                            className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors duration-200"
                          >
                            Go Back
                          </button>
                          <Navigate to="/dashboard" replace />
                          <button
                            onClick={() => window.location.href = '/dashboard'}
                            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
                          >
                            Go to Dashboard
                          </button>
                        </div>
                      </div>
                    </div>
                    <Footer />
                  </div>
                } 
              />
            </Routes>
          </div>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
