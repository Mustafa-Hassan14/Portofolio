import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const ProfilePage = () => {
  const { user, logout } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">My Profile</h1>

        <div className="max-w-2xl">
          <div className="bg-white rounded-lg shadow-md p-8 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Account Information
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Full Name
                </label>
                <p className="text-lg text-gray-900">{user.name}</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Email Address
                </label>
                <p className="text-lg text-gray-900">{user.email}</p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  User ID
                </label>
                <p className="text-sm text-gray-600 font-mono">{user.id}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Quick Actions
            </h2>

            <div className="space-y-3">
              <button
                onClick={() => navigate('/orders')}
                className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition"
              >
                <span className="text-lg">📦</span>
                <span className="ml-3 font-semibold text-gray-900">
                  View My Orders
                </span>
              </button>

              <button
                onClick={() => navigate('/products')}
                className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition"
              >
                <span className="text-lg">🛍️</span>
                <span className="ml-3 font-semibold text-gray-900">
                  Continue Shopping
                </span>
              </button>

              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="w-full text-left px-4 py-3 bg-red-50 hover:bg-red-100 rounded-lg transition"
              >
                <span className="text-lg">🚪</span>
                <span className="ml-3 font-semibold text-red-600">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
