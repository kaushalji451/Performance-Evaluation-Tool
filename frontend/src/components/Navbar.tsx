import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Role } from '../types';

const Navbar: React.FC = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!isAuthenticated || !user) return null;

  const getNavLinks = () => {
    switch (user.role) {
      case Role.EMPLOYEE:
        return [
          { to: '/employee', label: 'Dashboard' },
          { to: '/employee/history', label: 'My Feedback' },
        ];
      case Role.MANAGER:
        return [
          { to: '/manager', label: 'Dashboard' },
          { to: '/manager/team', label: 'Team' },
          { to: '/manager/feedback', label: 'Submit Feedback' },
        ];
      case Role.HR:
        return [
          { to: '/hr', label: 'Dashboard' },
          { to: '/hr/employees', label: 'Employees' },
          { to: '/hr/managers', label: 'Managers' },
          { to: '/hr/cycles', label: 'Feedback Cycles' },
        ];
      default:
        return [];
    }
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="text-xl font-bold text-primary-600">
              PerfEval
            </Link>
            <div className="hidden sm:ml-8 sm:flex sm:space-x-4">
              {getNavLinks().map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium rounded-md hover:bg-gray-50 transition-colors"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600">
              <span className="font-medium text-gray-900">{user.name}</span>
              <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </span>
            </div>
            <button
              onClick={handleLogout}
              className="text-gray-600 hover:text-gray-900 text-sm font-medium px-3 py-2 rounded-md hover:bg-gray-50 transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
