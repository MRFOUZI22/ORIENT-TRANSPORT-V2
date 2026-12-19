import React, { useContext, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../utils/AuthContext';

function Sidebar({ onToggle }) {
  const { auth } = useContext(AuthContext);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const toggleSidebar = () => {
    const newState = !isCollapsed;
    setIsCollapsed(newState);
    if (onToggle) {
      onToggle(newState);
    }
  };

  return (
    <>
      <div className={`bg-[#F4F4F4] shadow-xl flex flex-col border-r border-gray-200/60 transition-all duration-300 overflow-hidden ${isCollapsed ? 'w-18' : 'w-56'} rounded-r-2xl mr-2`} role="navigation" aria-label="Main navigation">
        <div className={`px-4 py-5 flex items-center gap-3 ${isCollapsed ? 'justify-center' : ''}`}>
          <button 
            onClick={toggleSidebar}
            className="w-11 h-11 flex items-center justify-center rounded-2xl transition-all hover:bg-gray-100 hover:shadow-md active:scale-95"
            aria-pressed={isCollapsed} 
            aria-label="Toggle sidebar"
          >
            <div className="w-5 h-4 flex flex-col justify-between">
              <span className={`block h-0.5 w-full bg-gray-700 rounded-full transition-all ${isCollapsed ? 'rotate-45 translate-y-1.5' : ''}`}></span>
              <span className={`block h-0.5 w-full bg-gray-700 rounded-full transition-all ${isCollapsed ? 'opacity-0' : ''}`}></span>
              <span className={`block h-0.5 w-full bg-gray-700 rounded-full transition-all ${isCollapsed ? '-rotate-45 -translate-y-1.5' : ''}`}></span>
            </div>
          </button>

          {!isCollapsed && (
            <p className="bg-gradient-to-r from-blue-50 to-indigo-50 px-3 py-2 rounded-2xl text-xs font-bold text-blue-700 shadow-sm border border-blue-100">
              {auth?.role?.toUpperCase()}
            </p>
          )}
        </div>

        <nav className="flex-1 px-3 py-3 flex flex-col gap-2">
          <NavLink 
            to="/" 
            end 
            className={({ isActive }) => 
              `flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-200 hover:bg-gray-100 hover:shadow-sm active:scale-95 ${
                isActive ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 shadow-sm border border-blue-200' : 'text-gray-700 hover:text-gray-900'
              }`
            }
            title="Dashboard" 
            aria-label="Dashboard"
          >
            <span className="flex items-center justify-center" aria-hidden>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="3" y="3" width="8" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" />
                <rect x="13" y="3" width="8" height="5" rx="1" stroke="currentColor" strokeWidth="1.5" />
                <rect x="13" y="10" width="8" height="11" rx="1" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </span>
            <span className={`text-sm font-medium ${isCollapsed ? 'hidden' : ''}`}>Dashboard</span>
          </NavLink>

          {auth?.role === 'admin' && (
            <NavLink 
              to="/users" 
              className={({ isActive }) => 
                `flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-200 hover:bg-gray-100 hover:shadow-sm active:scale-95 ${
                  isActive ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 shadow-sm border border-blue-200' : 'text-gray-700 hover:text-gray-900'
                }`
              }
              title="Users" 
              aria-label="Users"
            >
              <span className="flex items-center justify-center" aria-hidden>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M16 11C17.6569 11 19 9.65685 19 8C19 6.34315 17.6569 5 16 5C14.3431 5 13 6.34315 13 8C13 9.65685 14.3431 11 16 11Z" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M8 11C9.65685 11 11 9.65685 11 8C11 6.34315 9.65685 5 8 5C6.34315 5 5 6.34315 5 8C5 9.65685 6.34315 11 8 11Z" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M2 20C2 16 6 14 8 14H16C18 14 22 16 22 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </span>
              <span className={`text-sm font-medium ${isCollapsed ? 'hidden' : ''}`}>Users</span>
            </NavLink>
          )}

          <NavLink 
            to="/trailers" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-200 hover:bg-gray-100 hover:shadow-sm active:scale-95 ${
                isActive ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 shadow-sm border border-blue-200' : 'text-gray-700 hover:text-gray-900'
              }`
            }
            title="Trailers" 
            aria-label="Trailers"
          >
            <span className="flex items-center justify-center" aria-hidden>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2 5H22V13H2V5Z" stroke="currentColor" strokeWidth="1.5" />
                <path d="M5 13V19H19V13" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="7" cy="17" r="1.5" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="17" cy="17" r="1.5" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </span>
            <span className={`text-sm font-medium ${isCollapsed ? 'hidden' : ''}`}>Trailers</span>
          </NavLink>

          <NavLink 
            to="/trucks" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-200 hover:bg-gray-100 hover:shadow-sm active:scale-95 ${
                isActive ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 shadow-sm border border-blue-200' : 'text-gray-700 hover:text-gray-900'
              }`
            }
            title="Trucks" 
            aria-label="Trucks"
          >
            <span className="flex items-center justify-center" aria-hidden>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 3H16V13H1V3Z" stroke="currentColor" strokeWidth="1.5" />
                <path d="M16 8H20L23 11V13H16V8Z" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="7" cy="18" r="2" stroke="currentColor" strokeWidth="1.5" />
                <circle cx="18" cy="18" r="2" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </span>
            <span className={`text-sm font-medium ${isCollapsed ? 'hidden' : ''}`}>Trucks</span>
          </NavLink>

          <NavLink 
            to="/drivers" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-200 hover:bg-gray-100 hover:shadow-sm active:scale-95 ${
                isActive ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 shadow-sm border border-blue-200' : 'text-gray-700 hover:text-gray-900'
              }`
            }
            title="Drivers" 
            aria-label="Drivers"
          >
            <span className="flex items-center justify-center" aria-hidden>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 12C14.2091 12 16 10.2091 16 8C16 5.79086 14.2091 4 12 4C9.79086 4 8 5.79086 8 8C8 10.2091 9.79086 12 12 12Z" stroke="currentColor" strokeWidth="1.5" />
                <path d="M3 20C3 16 7 14 12 14C17 14 21 16 21 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </span>
            <span className={`text-sm font-medium ${isCollapsed ? 'hidden' : ''}`}>Drivers</span>
          </NavLink>

          <NavLink 
            to="/missions" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-200 hover:bg-gray-100 hover:shadow-sm active:scale-95 ${
                isActive ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 shadow-sm border border-blue-200' : 'text-gray-700 hover:text-gray-900'
              }`
            }
            title="Missions" 
            aria-label="Missions"
          >
            <span className="flex items-center justify-center" aria-hidden>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8L12 2Z" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </span>
            <span className={`text-sm font-medium ${isCollapsed ? 'hidden' : ''}`}>Missions</span>
          </NavLink>

          <NavLink 
            to="/weekly-missions" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-200 hover:bg-gray-100 hover:shadow-sm active:scale-95 ${
                isActive ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 shadow-sm border border-blue-200' : 'text-gray-700 hover:text-gray-900'
              }`
            }
            title="Weekly Missions" 
            aria-label="Weekly Missions"
          >
            <span className="flex items-center justify-center" aria-hidden>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
                <path d="M16 2V6" stroke="currentColor" strokeWidth="1.5" />
                <path d="M8 2V6" stroke="currentColor" strokeWidth="1.5" />
                <path d="M3 10H21" stroke="currentColor" strokeWidth="1.2" />
              </svg>
            </span>
            <span className={`text-sm font-medium ${isCollapsed ? 'hidden' : ''}`}>Weekly Missions</span>
          </NavLink>

          <NavLink 
            to="/expanses" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-200 hover:bg-gray-100 hover:shadow-sm active:scale-95 ${
                isActive ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 shadow-sm border border-blue-200' : 'text-gray-700 hover:text-gray-900'
              }`
            }
            title="Shipment Tracking" 
            aria-label="Shipment Tracking"
          >
            <span className="flex items-center justify-center" aria-hidden>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M8 12L12 8L16 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M16 12L12 16L8 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.5"/>
              </svg>
            </span>
            <span className={`text-sm font-medium ${isCollapsed ? 'hidden' : ''}`}>Shipment Tracking</span>
          </NavLink>
          
          <NavLink 
            to="/operating-expenses" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-200 hover:bg-gray-100 hover:shadow-sm active:scale-95 ${
                isActive ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 shadow-sm border border-blue-200' : 'text-gray-700 hover:text-gray-900'
              }`
            }
            title="Operating Expenses" 
            aria-label="Operating Expenses"
          >
            <span className="flex items-center justify-center" aria-hidden>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M8 12H16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M12 8V16" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M9 9L12 6L15 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9 15L12 18L15 15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            <span className={`text-sm font-medium ${isCollapsed ? 'hidden' : ''}`}>Operating Expenses</span>
          </NavLink>

          <NavLink 
            to="/fuel-expenses" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-200 hover:bg-gray-100 hover:shadow-sm active:scale-95 ${
                isActive ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 shadow-sm border border-blue-200' : 'text-gray-700 hover:text-gray-900'
              }`
            }
            title="Fuel Expenses" 
            aria-label="Fuel Expenses"
          >
            <span className="flex items-center justify-center" aria-hidden>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 22V4C4 3.44772 4.44772 3 5 3H14C14.5523 3 15 3.44772 15 4V22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M2 22H22" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M8 9H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M15 11H17C18.1046 11 19 11.8954 19 13V18C19 19.1046 19.8954 20 21 20" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M19 8L21 10V13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            <span className={`text-sm font-medium ${isCollapsed ? 'hidden' : ''}`}>Fuel Expenses</span>
          </NavLink>

          <NavLink 
            to="/tire-status" 
            className={({ isActive }) => 
              `flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-200 hover:bg-gray-100 hover:shadow-sm active:scale-95 ${
                isActive ? 'bg-gradient-to-r from-blue-50 to-blue-100 text-blue-700 shadow-sm border border-blue-200' : 'text-gray-700 hover:text-gray-900'
              }`
            }
            title="Tire Status" 
            aria-label="Tire Status"
          >
            <span className="flex items-center justify-center" aria-hidden>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5"/>
                <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.5"/>
                <circle cx="12" cy="12" r="0.8" fill="currentColor"/>
                <path d="M12 3V6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M12 17.5V21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M3 12H6.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                <path d="M17.5 12H21" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </span>
            <span className={`text-sm font-medium ${isCollapsed ? 'hidden' : ''}`}>Tire Status</span>
          </NavLink>
        </nav>

      </div>
    </>
  );
}

export default Sidebar;


