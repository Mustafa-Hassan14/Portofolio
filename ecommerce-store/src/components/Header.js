import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const Header = () => {
  const { user, logout, getCartCount } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [showUserMenu, setShowUserMenu] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchQuery('');
    }
  };

  return (
    <header className="bg-secondary text-white sticky top-0 z-50 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          <Link to="/" className="text-2xl font-bold text-primary hover:text-primary/80 transition">
            ShopHub
          </Link>

          <form onSubmit={handleSearch} className="flex-1 max-w-2xl mx-8">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for products..."
                className="w-full px-4 py-2 rounded-lg text-gray-900 focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-white px-4 py-1 rounded hover:bg-primary/80 transition"
              >
                Search
              </button>
            </div>
          </form>

          <div className="flex items-center space-x-6">
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 hover:text-primary transition"
                >
                  <span className="text-2xl">👤</span>
                  <span className="hidden md:inline">{user.name}</span>
                </button>
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white text-gray-900 rounded-lg shadow-xl py-2">
                    <Link
                      to="/profile"
                      className="block px-4 py-2 hover:bg-gray-100"
                      onClick={() => setShowUserMenu(false)}
                    >
                      My Profile
                    </Link>
                    <Link
                      to="/orders"
                      className="block px-4 py-2 hover:bg-gray-100"
                      onClick={() => setShowUserMenu(false)}
                    >
                      My Orders
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        setShowUserMenu(false);
                        navigate('/');
                      }}
                      className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-red-600"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="hover:text-primary transition">
                <span className="text-2xl">👤</span>
                <span className="hidden md:inline ml-2">Login</span>
              </Link>
            )}

            <Link to="/cart" className="relative hover:text-primary transition">
              <span className="text-2xl">🛒</span>
              {getCartCount() > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {getCartCount()}
                </span>
              )}
            </Link>
          </div>
        </div>

        <nav className="border-t border-gray-700 py-3">
          <ul className="flex space-x-6 text-sm">
            <li>
              <Link to="/products" className="hover:text-primary transition">
                All Products
              </Link>
            </li>
            <li>
              <Link to="/products?category=Electronics" className="hover:text-primary transition">
                Electronics
              </Link>
            </li>
            <li>
              <Link to="/products?category=Fashion" className="hover:text-primary transition">
                Fashion
              </Link>
            </li>
            <li>
              <Link to="/products?category=Home & Kitchen" className="hover:text-primary transition">
                Home & Kitchen
              </Link>
            </li>
            <li>
              <Link to="/products?category=Sports" className="hover:text-primary transition">
                Sports
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;
