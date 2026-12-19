import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './screens/Login';
import DashboardLayout from './components/DashboardLayout';
import Dashboard from './screens/Dashboard';
import Users from './screens/Users';
import Settings from './screens/Settings';
import Trucks from './screens/Trucks';
import TruckDetails from './screens/TruckDetails';
import Drivers from './screens/Drivers';
import DriverAccounting from './screens/DriverAccounting';
import Missions from './screens/Missions';
import WeeklyMissions from './screens/WeeklyMissions';
import WeeklyMissionDetail from './screens/WeeklyMissionDetail';
import Expanses from './screens/Expanses';
import Trailers from './screens/Trailers';
import OperatingExpenses from './screens/OperatingExpenses';
import FuelExpenses from './screens/FuelExpenses';
import TireStatus from './screens/TireStatus';
import { AuthContext } from './utils/AuthContext';
import TrialInfoModal from './components/TrialInfoModal';
import { getStoredAuth, setStoredAuth, clearStoredAuth } from './utils/storage';
import CloseConfirmationModal from './components/CloseConfirmationModal';
import WeeklyTaskTrackingReportModal from './components/WeeklyTaskTrackingReportModal';
import ShipmentOverviewReportModal from './components/ShipmentOverviewReportModal';
import ShipmentTrackingReportModal from './components/ShipmentTrackingReportModal';
import DriverPaymentsReportModal from './components/DriverPaymentsReportModal';
import MissionExpensesReportModal from './components/MissionExpensesReportModal';
import ExpenseSummaryReportModal from './components/ExpenseSummaryReportModal';

function App() {
  const [auth, setAuth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [showWeeklyTaskTrackingReportModal, setShowWeeklyTaskTrackingReportModal] = useState(false);
  const [showShipmentOverviewReportModal, setShowShipmentOverviewReportModal] = useState(false);
  const [showShipmentTrackingReportModal, setShowShipmentTrackingReportModal] = useState(false);
  const [showDriverPaymentsReportModal, setShowDriverPaymentsReportModal] = useState(false);
  const [showMissionExpensesReportModal, setShowMissionExpensesReportModal] = useState(false);
  const [showExpenseSummaryReportModal, setShowExpenseSummaryReportModal] = useState(false);
  const [reportType, setReportType] = useState('global'); // 'global' or 'reward'

  const [trialExpired, setTrialExpired] = useState(false);

  useEffect(() => {
    // Check for stored authentication
    const storedAuth = getStoredAuth();
    if (storedAuth) {
      setAuth(storedAuth);
    }
    setLoading(false);
    
    // Poll for license expiration globally
    const checkLicense = async () => {
      try {
        const s = await window.electronAPI.getLicenseStatus();
        if ((!s.trialOk || s.deviceMismatch) && !s.activated) {
          setTrialExpired(true);
        } else {
          setTrialExpired(false);
        }
      } catch (e) {
        console.error('Failed to check license:', e);
      }
    };
    checkLicense();
    const interval = setInterval(checkLicense, 5000);
    return () => clearInterval(interval);
  }, []);

  const login = (username, role) => {
    const authData = { username, role };
    setAuth(authData);
    setStoredAuth(authData);
  };

  const logout = () => {
    setAuth(null);
    clearStoredAuth();
  };

  // Handle close confirmation
  const handleCloseConfirm = async () => {
    // Log out the user first
    logout();
    
    // Then close the application
    try {
      await window.electronAPI.onCloseConfirmed();
    } catch (error) {
      console.error('Error closing application:', error);
    }
  };

  const handleCloseCancel = () => {
    setShowCloseModal(false);
  };

  // Listen for close request from main process
  useEffect(() => {
    const handleCloseRequest = () => {
      setShowCloseModal(true);
    };

    window.electronAPI.onCloseRequest(handleCloseRequest);

    return () => {
      window.electronAPI.removeCloseListener(handleCloseRequest);
    };
  }, []);

  useEffect(() => {
    const handleOpenReportModal = () => {
      setReportType('global');
      setShowWeeklyTaskTrackingReportModal(true);
    };

    window.electronAPI.onOpenWeeklyTaskTrackingReport(handleOpenReportModal);

    return () => {
      window.electronAPI.removeOpenWeeklyTaskTrackingReportListener(handleOpenReportModal);
    };
  }, []);

  useEffect(() => {
    const handleOpenRewardReportModal = () => {
      setReportType('reward');
      setShowWeeklyTaskTrackingReportModal(true);
    };

    window.electronAPI.onOpenWeeklyMissionRewardReport(handleOpenRewardReportModal);

    return () => {
      window.electronAPI.removeOpenWeeklyMissionRewardReportListener(handleOpenRewardReportModal);
    };
  }, []);

  useEffect(() => {
    const handleOpenShipmentOverviewReportModal = () => {
      setShowShipmentOverviewReportModal(true);
    };

    if (window.electronAPI.onOpenShipmentOverviewReport) {
      window.electronAPI.onOpenShipmentOverviewReport(handleOpenShipmentOverviewReportModal);
    }

    return () => {
      if (window.electronAPI.removeOpenShipmentOverviewReportListener) {
        window.electronAPI.removeOpenShipmentOverviewReportListener(handleOpenShipmentOverviewReportModal);
      }
    };
  }, []);

  useEffect(() => {
    const handleOpenShipmentTrackingReportModal = () => {
      setShowShipmentTrackingReportModal(true);
    };

    if (window.electronAPI.onOpenShipmentTrackingReport) {
      window.electronAPI.onOpenShipmentTrackingReport(handleOpenShipmentTrackingReportModal);
    }

    return () => {
      if (window.electronAPI.removeOpenShipmentTrackingReportListener) {
        window.electronAPI.removeOpenShipmentTrackingReportListener(handleOpenShipmentTrackingReportModal);
      }
    };
  }, []);

  useEffect(() => {
    const handleOpenDriverPaymentsReportModal = () => {
      setShowDriverPaymentsReportModal(true);
    };

    if (window.electronAPI.onOpenDriverPaymentsReport) {
      window.electronAPI.onOpenDriverPaymentsReport(handleOpenDriverPaymentsReportModal);
    }

    return () => {
      if (window.electronAPI.removeOpenDriverPaymentsReportListener) {
        window.electronAPI.removeOpenDriverPaymentsReportListener(handleOpenDriverPaymentsReportModal);
      }
    };
  }, []);

  useEffect(() => {
    const handleOpenMissionExpensesReportModal = () => {
      setShowMissionExpensesReportModal(true);
    };

    if (window.electronAPI.onOpenMissionExpensesReport) {
      window.electronAPI.onOpenMissionExpensesReport(handleOpenMissionExpensesReportModal);
    }

    return () => {
      if (window.electronAPI.removeOpenMissionExpensesReportListener) {
        window.electronAPI.removeOpenMissionExpensesReportListener(handleOpenMissionExpensesReportModal);
      }
    };
  }, []);

  useEffect(() => {
    const handleOpenExpenseSummaryReportModal = () => {
      setShowExpenseSummaryReportModal(true);
    };

    if (window.electronAPI.onOpenExpenseSummaryReport) {
      window.electronAPI.onOpenExpenseSummaryReport(handleOpenExpenseSummaryReportModal);
    }

    return () => {
      if (window.electronAPI.removeOpenExpenseSummaryReportListener) {
        window.electronAPI.removeOpenExpenseSummaryReportListener(handleOpenExpenseSummaryReportModal);
      }
    };
  }, []);

  // Don't show loading screen - render immediately
  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-100">
        <div className="text-2xl text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ auth, login, logout }}>
      <Router>
        <Routes>
          <Route
            path="/login"
            element={auth ? <Navigate to="/" replace /> : <Login />}
          />
          <Route
            path="/"
            element={auth ? <DashboardLayout /> : <Navigate to="/login" replace />}
          >
            <Route index element={<Dashboard />} />
            <Route path="users" element={<Users />} />
            <Route path="settings" element={<Settings />} />
            <Route path="trucks">
              <Route index element={<Trucks />} />
              <Route path=":id" element={<TruckDetails />} />
            </Route>
            <Route path="drivers" element={<Drivers />} />
            <Route path="driver-accounting/:driverId" element={<DriverAccounting />} />
            <Route path="missions" element={<Missions />} />
            <Route path="weekly-missions">
              <Route index element={<WeeklyMissions />} />
              <Route path=":id" element={<WeeklyMissionDetail />} />
            </Route>
            <Route path="expanses" element={<Expanses />} />
            <Route path="trailers" element={<Trailers />} />
            <Route path="operating-expenses" element={<OperatingExpenses />} />
            <Route path="fuel-expenses" element={<FuelExpenses />} />
            <Route path="tire-status" element={<TireStatus />} />
          </Route>
        </Routes>
      </Router>
      
      {/* Close Confirmation Modal */}
      <CloseConfirmationModal
        isOpen={showCloseModal}
        onConfirm={handleCloseConfirm}
        onCancel={handleCloseCancel}
      />
      <WeeklyTaskTrackingReportModal
        isOpen={showWeeklyTaskTrackingReportModal}
        onClose={() => setShowWeeklyTaskTrackingReportModal(false)}
        reportType={reportType}
      />
      <ShipmentOverviewReportModal
        isOpen={showShipmentOverviewReportModal}
        onClose={() => setShowShipmentOverviewReportModal(false)}
      />
      <ShipmentTrackingReportModal
        isOpen={showShipmentTrackingReportModal}
        onClose={() => setShowShipmentTrackingReportModal(false)}
      />
      <DriverPaymentsReportModal
        isOpen={showDriverPaymentsReportModal}
        onClose={() => setShowDriverPaymentsReportModal(false)}
      />
      <MissionExpensesReportModal
        isOpen={showMissionExpensesReportModal}
        onClose={() => setShowMissionExpensesReportModal(false)}
      />
      <ExpenseSummaryReportModal
        isOpen={showExpenseSummaryReportModal}
        onClose={() => setShowExpenseSummaryReportModal(false)}
      />
      
      {/* Forced Trial Modal when expired */}
      {trialExpired && (
        <TrialInfoModal open={true} forced={true} onClose={() => {}} />
      )}
    </AuthContext.Provider>
  );
}

export default App;

