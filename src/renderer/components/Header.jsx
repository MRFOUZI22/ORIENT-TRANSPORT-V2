import React, { useContext, useState, useEffect, useRef, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { NavLink, useLocation } from 'react-router-dom';
import { FaBell, FaExclamationTriangle, FaSync, FaTimesCircle, FaSearch, FaUserCircle } from 'react-icons/fa';
import { AuthContext } from '../utils/AuthContext';
import { useAlerts } from '../utils/AlertsContext';
import TrialInfoModal from './TrialInfoModal';
import logo from '../assets/styles/Orient-logo.png';

function Header() {
  const { auth, logout } = useContext(AuthContext);
  const { alerts, loading, refreshAlerts } = useAlerts();
  const location = useLocation();
  const [refreshing, setRefreshing] = useState(false);
  const [open, setOpen] = useState(false);
  const [showAlertsDropdown, setShowAlertsDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const alertsRef = useRef(null);
  const buttonRef = useRef(null);
  const searchInputRef = useRef(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, right: 0 });

  // Separate alerts into expired and soon-to-expire
  const { expiredAlerts, soonAlerts } = useMemo(() => {
    const expired = alerts.filter(alert => alert.status === 'expired');
    const soon = alerts.filter(alert => alert.status === 'soon');
    return { expiredAlerts: expired, soonAlerts: soon };
  }, [alerts]);

  // Check if we're on the expenses page
  const isExpensesPage = location.pathname === '/expanses';
  const isOperatingExpensesPage = location.pathname === '/operating-expenses';
  const isFuelExpensesPage = location.pathname === '/fuel-expenses';
  const isTireStatusPage = location.pathname === '/tire-status';
  const isWeeklyMissionsPage = location.pathname === '/weekly-missions';
  const isMissionsPage = location.pathname === '/missions';
  const isDriversPage = location.pathname === '/drivers';
  const isTrucksPage = location.pathname === '/trucks';
  const isTrailersPage = location.pathname === '/trailers';

  // Handle search functionality
  const handleSearch = (query) => {
    setSearchQuery(query);
    
    // If on expenses page, trigger search event for expenses component
    if (isExpensesPage) {
      console.log('Dispatching expenses search event:', query); // Debug log
      const searchEvent = new CustomEvent('expensesSearch', { 
        detail: { searchTerm: query } 
      });
      window.dispatchEvent(searchEvent);
    }
    
    // If on operating expenses page, trigger search event for operating expenses component
    if (isOperatingExpensesPage) {
      console.log('Dispatching operating expenses search event:', query); // Debug log
      const searchEvent = new CustomEvent('operatingExpensesSearch', { 
        detail: { searchTerm: query } 
      });
      window.dispatchEvent(searchEvent);
    }

    // If on fuel expenses page, trigger search event for fuel expenses component
    if (isFuelExpensesPage) {
      console.log('Dispatching fuel expenses search event:', query); // Debug log
      const searchEvent = new CustomEvent('fuelExpensesSearch', {
        detail: { searchTerm: query }
      });
      window.dispatchEvent(searchEvent);
    }

    // If on tire status page, trigger search event for tire status component
    if (isTireStatusPage) {
      console.log('Dispatching tire status search event:', query); // Debug log
      const searchEvent = new CustomEvent('tireStatusSearch', {
        detail: { searchTerm: query }
      });
      window.dispatchEvent(searchEvent);
    }
    
    // If on weekly missions page, trigger search event for weekly missions component
    if (isWeeklyMissionsPage) {
      console.log('Dispatching weekly missions search event:', query); // Debug log
      const searchEvent = new CustomEvent('weeklyMissionsSearch', { 
        detail: { searchTerm: query } 
      });
      window.dispatchEvent(searchEvent);
    }
    
    // If on missions page, trigger search event for missions component
    if (isMissionsPage) {
      console.log('Dispatching missions search event:', query); // Debug log
      const searchEvent = new CustomEvent('missionsSearch', { 
        detail: { searchTerm: query } 
      });
      window.dispatchEvent(searchEvent);
    }
    
    // If on drivers page, trigger search event for drivers component
    if (isDriversPage) {
      console.log('Dispatching drivers search event:', query); // Debug log
      const searchEvent = new CustomEvent('driversSearch', { 
        detail: { searchTerm: query } 
      });
      window.dispatchEvent(searchEvent);
    }
    
    // If on trucks page, trigger search event for trucks component
    if (isTrucksPage) {
      console.log('Dispatching trucks search event:', query); // Debug log
      const searchEvent = new CustomEvent('trucksSearch', { 
        detail: { searchTerm: query } 
      });
      window.dispatchEvent(searchEvent);
    }
    
    // If on trailers page, trigger search event for trailers component
    if (isTrailersPage) {
      console.log('Dispatching trailers search event:', query); // Debug log
      const searchEvent = new CustomEvent('trailersSearch', { 
        detail: { searchTerm: query } 
      });
      window.dispatchEvent(searchEvent);
    }
  };

  // Clear search function that doesn't trigger events
  const clearSearch = () => {
    setSearchQuery('');
  };

  // Handle search key press
  const handleSearchKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch(searchQuery);
    }
  };

  // Reset search when changing pages
  useEffect(() => {
    // Clear search on every page change
    clearSearch();
  }, [location.pathname]);

  // Calculate dropdown position and close when clicking outside
  useEffect(() => {
    const updatePosition = () => {
      // Center the modal on screen
      setDropdownPosition({
        top: window.innerHeight / 2 - 250, // Center vertically (approximate half of modal height)
        left: window.innerWidth / 2 - 300 // Center horizontally (half of 600px width)
      });
    };

    if (showAlertsDropdown) {
      updatePosition();
      window.addEventListener('resize', updatePosition);
    }

    const handleClickOutside = (event) => {
      if (alertsRef.current && !alertsRef.current.contains(event.target) && 
          buttonRef.current && !buttonRef.current.contains(event.target)) {
        setShowAlertsDropdown(false);
      }
    };

    if (showAlertsDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      window.removeEventListener('resize', updatePosition);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showAlertsDropdown]);

  return (
    <div className="flex justify-between items-center px-6 py-2 bg-[#545863] shadow-lg border-b border-gray-200/50 backdrop-blur-sm">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm">
          <img 
            src={logo} 
            alt="Orient Transport Logo" 
            className="w-12 h-12 object-contain"
          />
        </div>
        <h3 className="text-white text-2xl font-bold">ORIENT TRANSPORT</h3>
      </div>

      {/* Search Zone */}
      <div className="flex-1 max-w-md mx-8">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FaSearch className="text-gray-400 text-sm" />
          </div>
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              handleSearch(e.target.value);
            }}
            onKeyPress={handleSearchKeyPress}
            placeholder={
      isExpensesPage ? "Search by task name..." : 
      isOperatingExpensesPage ? "Search by expense type..." : 
      isFuelExpensesPage ? "Search by payment type or truck..." :
      isTireStatusPage ? "Search by tire, truck or note..." :
      isWeeklyMissionsPage ? "Search by driver or truck..." :
      isMissionsPage ? "Search by task code or name..." :
      isDriversPage ? "Search by driver name or license..." :
      isTrucksPage ? "Search by truck number, plate, or model..." :
      isTrailersPage ? "Search by trailer plate or model..." :
      "Search ..."
    }
            className="w-full pl-10 pr-4 py-2.5 bg-white/90 border border-gray-300 rounded-xl text-sm text-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 shadow-sm hover:bg-white hover:shadow-md"
          />
          {searchQuery && (
            <button
              onClick={() => {
                clearSearch();
                handleSearch('');
              }}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600 transition-colors"
            >
              <FaTimesCircle className="text-sm" />
            </button>
          )}
        </div>
      </div>

      <div className="flex gap-3 items-center">
        {/* User Info */}
        <div className="flex items-center gap-2 px-3 py-2 bg-white/80 rounded-xl">
          <FaUserCircle className="text-gray-600 text-xl" />
          <span className="text-gray-700 font-medium text-sm">
            {auth?.username || 'User'}
          </span>
        </div>

      
        
        {/* Alerts Bell Icon */}
        <div className="relative">
          <button
            ref={buttonRef}
            onClick={() => setShowAlertsDropdown(!showAlertsDropdown)}
            className="relative w-10 h-10 flex items-center justify-center bg-white/80 text-gray-700 rounded-xl text-xl transition-all hover:bg-white hover:shadow-md hover:-translate-y-0.5"
            title="Alerts & Warnings"
          >
            <FaBell className="text-lg" />
            {alerts.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold">
                {alerts.length > 9 ? '9+' : alerts.length}
              </span>
            )}
          </button>
        </div>

        {/* Alerts Dropdown - Rendered via Portal */}
        {showAlertsDropdown && createPortal(
          <>
            {/* Backdrop overlay */}
            <div 
              className="fixed inset-0 bg-black/50 z-[9998] backdrop-blur-sm"
              onClick={() => setShowAlertsDropdown(false)}
            />
            {/* Modal */}
            <div 
              ref={alertsRef}
              className="fixed w-[600px] bg-white rounded-lg shadow-xl border border-gray-200 z-[9999] max-h-96 overflow-hidden flex flex-col top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            >
            <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-red-50 to-orange-50">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                <FaBell className="text-gray-600" />
                Alerts & Warnings
              </h3>
              <div className="flex items-center gap-2">
                {alerts.length > 0 && (
                  <div className="flex items-center gap-1">
                    {expiredAlerts.length > 0 && (
                      <span className="px-2 py-1 bg-red-100 text-red-700 text-sm rounded-full font-semibold">
                        {expiredAlerts.length}
                      </span>
                    )}
                    {soonAlerts.length > 0 && (
                      <span className="px-2 py-1 bg-orange-100 text-orange-700 text-sm rounded-full font-semibold">
                        {soonAlerts.length}
                      </span>
                    )}
                  </div>
                )}
                <button
                  onClick={async () => {
                    setRefreshing(true);
                    await refreshAlerts();
                    setRefreshing(false);
                  }}
                  disabled={refreshing || loading}
                  className="p-1.5 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Refresh alerts"
                >
                  <FaSync className={`text-sm ${refreshing ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>
            
            <div className="overflow-y-auto max-h-80">
              {loading ? (
                <div className="p-6 text-center text-gray-500">Loading alerts...</div>
              ) : alerts.length === 0 ? (
                <div className="p-6 text-center text-gray-500">
                  <FaBell className="mx-auto text-4xl text-gray-300 mb-2" />
                  <p>No alerts at this time</p>
                </div>
              ) : (
                <div className="p-2">
                  {/* Expired Alerts Section */}
                  {expiredAlerts.length > 0 && (
                    <div className="mb-4">
                      <h4 className="text-sm font-semibold text-red-700 mb-2 px-2 flex items-center gap-2">
                        <FaTimesCircle className="text-red-500" />
                        Expired ({expiredAlerts.length})
                      </h4>
                      {expiredAlerts.map((alert) => (
                        <div
                          key={alert.id}
                          className="flex items-start gap-3 p-3 mb-2 bg-red-50 rounded-lg border border-red-200 hover:bg-red-100 transition-colors"
                        >
                          <FaTimesCircle className="text-red-500 mt-1 flex-shrink-0" />
                          <span className="text-gray-700 text-sm">{alert.message}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* Soon to Expire Alerts Section */}
                  {soonAlerts.length > 0 && (
                    <div>
                      <h4 className="text-sm font-semibold text-orange-700 mb-2 px-2 flex items-center gap-2">
                        <FaExclamationTriangle className="text-orange-500" />
                        Soon to Expire ({soonAlerts.length})
                      </h4>
                      {soonAlerts.map((alert) => (
                        <div
                          key={alert.id}
                          className="flex items-start gap-3 p-3 mb-2 bg-orange-50 rounded-lg border border-orange-200 hover:bg-orange-100 transition-colors"
                        >
                          <FaExclamationTriangle className="text-orange-500 mt-1 flex-shrink-0" />
                          <span className="text-gray-700 text-sm">{alert.message}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          </>,
          document.body
        )}

        <button
          onClick={() => setOpen(true)}
          className="px-3 py-2 rounded-md bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
          title="Trial and Activation"
        >
          ⏳/🔐
        </button>
        <NavLink 
          to="/settings" 
          className="w-10 h-10 flex items-center justify-center bg-white/80 text-gray-700 rounded-xl text-xl transition-all hover:bg-white hover:shadow-md hover:-translate-y-0.5"
          title="Settings"
        >
          ⚙️
        </NavLink>
        <button 
          onClick={logout} 
          className="bg-red-500 text-white px-6 py-2 rounded-xl font-medium transition-all hover:bg-red-600 hover:shadow-md hover:-translate-y-0.5"
        >
          Logout
        </button>
      </div>
      <TrialInfoModal open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

export default Header;


