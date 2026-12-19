import React, { useEffect, useState } from 'react';
import { getDrivers } from '../models/Driver';
import { getTrucks } from '../models/Truck';
import { getTrailers } from '../models/Trailer';
import { getWeeklyMissions } from '../models/WeeklyMission';
import DashboardOverview from './DashboardOverview';

function Dashboard() {
  const [loading, setLoading] = useState(true);
  
  // Overview stats
  const [overviewStats, setOverviewStats] = useState({
    totalDrivers: 0,
    totalTrucks: 0,
    activeTrucks: 0,
    totalTrailers: 0,
    activeMissions: 0,
    completedMissions: 0,
    totalRevenue: 0,
    totalExpenses: 0,
    totalDriverPayments: 0,
  });

  // Tab-specific data
  const [driversData, setDriversData] = useState([]);
  const [trucksData, setTrucksData] = useState([]);
  const [missionsData, setMissionsData] = useState([]);
  const [missions, setMissions] = useState([]);
  const [taskTrackings, setTaskTrackings] = useState([]);
  const [driverPayments, setDriverPayments] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [operatingExpenses, setOperatingExpenses] = useState([]);
  const [expenseTypes, setExpenseTypes] = useState([]);
  const [financialData, setFinancialData] = useState({
    revenue: [],
    expenses: [],
    payments: [],
    paymentDetails: [],
    summary: {}
  });
  const [otherData, setOtherData] = useState({
    trailers: [],
    tasks: []
  });

  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    setLoading(true);
    try {
      // Load all data in parallel
      const [
        drivers,
        trucks,
        trailers,
        missions,
        expensesResult,
        paymentsResult,
        tasksResult,
        taskTrackingsResult,
        operatingExpensesResult,
        expenseTypesResult
      ] = await Promise.all([
        getDrivers(),
        getTrucks(),
        getTrailers(),
        getWeeklyMissions(),
        window.electronAPI.getTransportExpenses(),
        window.electronAPI.getAllDriverPayments(),
        window.electronAPI.getTasks(),
        window.electronAPI.getAllTaskTrackings(),
        window.electronAPI.getOperatingExpenses(),
        window.electronAPI.getExpenseTypes()
      ]);

      // Store missions in state for use in child components
      setMissions(missions);

      // Calculate overview stats
      const activeTrucks = trucks.filter(t => t.status === 'active').length;
      const activeMissions = missions.filter(m => m.status === 'Active').length;
      const completedMissions = missions.filter(m => m.status === 'Completed').length;

      // Calculate financial data
      const expenses = expensesResult.success ? expensesResult.data : [];
      const payments = paymentsResult.success ? paymentsResult.data : [];
      const tasks = tasksResult.success ? tasksResult.data : [];
      const taskTrackings = taskTrackingsResult.success ? taskTrackingsResult.data : [];
      const opExpenses = operatingExpensesResult.success ? operatingExpensesResult.data : [];
      const expTypes = expenseTypesResult.success ? expenseTypesResult.data : [];
      
      // Store task trackings, payments, and expenses in state for use in child components
      setTaskTrackings(taskTrackings);
      setDriverPayments(payments);
      setExpenses(expenses);
      setOperatingExpenses(opExpenses);
      setExpenseTypes(expTypes);

      // Calculate driver availability
      const availableDrivers = drivers.filter(driver => {
        const driverMissions = missions.filter(m => m.driver_id === driver.id);
        return !driverMissions.some(m => m.status === 'Active');
      }).length;
      const unavailableDrivers = drivers.length - availableDrivers;

      // Calculate truck availability
      const availableTrucks = trucks.filter(truck => {
        const truckMissions = missions.filter(m => m.truck_id === truck.id);
        return !truckMissions.some(m => m.status === 'Active');
      }).length;
      const unavailableTrucks = trucks.length - availableTrucks;

      // Calculate trailer counts by model
      const trailersByModel = {};
      trailers.forEach(trailer => {
        const model = trailer.model || 'Unknown';
        trailersByModel[model] = (trailersByModel[model] || 0) + 1;
      });
      const trailersByModelData = Object.entries(trailersByModel).map(([name, value]) => ({
        name,
        value
      }));

      // Calculate revenue from task trackings (task_price is per ton, so multiply by weight)
      const totalRevenue = taskTrackings.reduce((sum, tracking) => {
        return sum + ((tracking.task_price || 0) * (tracking.weight || 0));
      }, 0);

      const totalExpenses = expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
      const totalDriverPayments = payments.reduce((sum, pay) => sum + (pay.amount || 0), 0);
      const netProfit = totalRevenue - totalExpenses - totalDriverPayments;

      setOverviewStats({
        totalDrivers: drivers.length,
        availableDrivers,
        unavailableDrivers,
        totalTrucks: trucks.length,
        activeTrucks,
        availableTrucks,
        unavailableTrucks,
        totalTrailers: trailers.length,
        trailersByModel: trailersByModelData,
        activeMissions,
        completedMissions,
        totalRevenue,
        totalExpenses,
        totalDriverPayments,
        netProfit
      });

      // Prepare drivers tab data
      const driversWithPayments = await Promise.all(
        drivers.map(async (driver) => {
          const driverPayments = payments.filter(p => p.driver_id === driver.id);
          const totalPayments = driverPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
          const driverMissions = missions.filter(m => m.driver_id === driver.id);
          const completedDriverMissions = driverMissions.filter(m => m.status === 'Completed').length;
          const isAvailable = !driverMissions.some(m => m.status === 'Active');
          
          // Calculate driver revenue from task trackings
          const driverTrackings = taskTrackings.filter(t => t.driver_id === driver.id);
          const driverRevenue = driverTrackings.reduce((sum, t) => {
            return sum + ((t.task_price || 0) * (t.weight || 0));
          }, 0);

          return {
            id: driver.id,
            name: driver.driver_name,
            license: driver.license_number,
            phone: driver.phone_number,
            balance: totalPayments,
            missionsCompleted: completedDriverMissions,
            revenue: driverRevenue,
            available: isAvailable,
            truck: trucks.find(t => t.id === driver.truck_id)?.truck_number || 'N/A'
          };
        })
      );

      setDriversData(driversWithPayments.sort((a, b) => b.revenue - a.revenue));

      // Prepare trucks tab data
      const trucksWithStats = trucks.map(truck => {
        const truckMissions = missions.filter(m => m.truck_id === truck.id);
        const truckTrackings = taskTrackings.filter(t => t.truck_id === truck.id);
        const truckRevenue = truckTrackings.reduce((sum, t) => {
          return sum + ((t.task_price || 0) * (t.weight || 0));
        }, 0);
        
        // Check for expiring documents
        const today = new Date();
        const scannerExp = truck.scanner_expiration_date ? new Date(truck.scanner_expiration_date) : null;
        const firstAidExp = truck.first_aid_kit_expiration_date ? new Date(truck.first_aid_kit_expiration_date) : null;
        const fireExtExp = truck.fire_extinguisher_expiration_date ? new Date(truck.fire_extinguisher_expiration_date) : null;
        
        const daysUntilScanner = scannerExp ? Math.ceil((scannerExp - today) / (1000 * 60 * 60 * 24)) : null;
        const daysUntilFirstAid = firstAidExp ? Math.ceil((firstAidExp - today) / (1000 * 60 * 60 * 24)) : null;
        const daysUntilFireExt = fireExtExp ? Math.ceil((fireExtExp - today) / (1000 * 60 * 60 * 24)) : null;
        
        const hasExpiringDocs = (daysUntilScanner !== null && daysUntilScanner <= 30 && daysUntilScanner >= 0) ||
                                (daysUntilFirstAid !== null && daysUntilFirstAid <= 30 && daysUntilFirstAid >= 0) ||
                                (daysUntilFireExt !== null && daysUntilFireExt <= 30 && daysUntilFireExt >= 0);

        return {
          id: truck.id,
          number: truck.truck_number,
          model: truck.model,
          status: truck.status,
          missionsCount: truckMissions.length,
          revenue: truckRevenue,
          hasExpiringDocs,
          scannerDays: daysUntilScanner,
          firstAidDays: daysUntilFirstAid,
          fireExtDays: daysUntilFireExt
        };
      });

      setTrucksData(trucksWithStats.sort((a, b) => b.revenue - a.revenue));

      // Prepare missions tab data
      const missionsWithStats = missions.map(mission => {
        const missionTrackings = taskTrackings.filter(t => t.weeklymission_id === mission.id);
        const missionRevenue = missionTrackings.reduce((sum, t) => {
          return sum + ((t.task_price || 0) * (t.weight || 0));
        }, 0);
        const totalWeight = missionTrackings.reduce((sum, t) => sum + (t.weight || 0), 0);
        
        const startDate = mission.start_date ? new Date(mission.start_date) : null;
        const endDate = mission.end_date ? new Date(mission.end_date) : null;
        const duration = startDate && endDate ? Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) : null;

        return {
          id: mission.id,
          driver: mission.driver_name || 'N/A',
          truck: mission.truck_number || 'N/A',
          startDate: mission.start_date,
          endDate: mission.end_date,
          status: mission.status,
          meillage: mission.meillage || 0,
          revenue: missionRevenue,
          weight: totalWeight,
          duration: duration !== null ? `${duration} days` : 'Ongoing',
          tasksCount: missionTrackings.length
        };
      });

      setMissionsData(missionsWithStats.sort((a, b) => {
        if (a.status === 'Active' && b.status !== 'Active') return -1;
        if (a.status !== 'Active' && b.status === 'Active') return 1;
        return new Date(b.startDate || 0) - new Date(a.startDate || 0);
      }));


      // Prepare financial tab data
      const monthlyRevenue = {};
      const monthlyExpenses = {};
      const monthlyPayments = {};
      const monthlyExpensesByOwnership = {}; // Track company vs rented expenses

      // Calculate monthly revenue from driver payments (exclude advances and unused balances)
      const excludedPaymentTypes = ['advance', 'supplementary advance', 'unused balance'];
      payments.forEach(pay => {
        if (pay.date) {
          const paymentType = (pay.payment_type || '').toLowerCase();
          if (excludedPaymentTypes.includes(paymentType)) return; // skip excluded types
          const month = pay.date.substring(0, 7); // YYYY-MM
          monthlyRevenue[month] = (monthlyRevenue[month] || 0) + (pay.amount || 0);
        }
      });

      expenses.forEach(exp => {
        if (exp.date) {
          const month = exp.date.substring(0, 7);
          monthlyExpenses[month] = (monthlyExpenses[month] || 0) + (exp.amount || 0);
          
          // Track expenses by ownership type
          if (!monthlyExpensesByOwnership[month]) {
            monthlyExpensesByOwnership[month] = { company: 0, rented: 0 };
          }
          const ownership = (exp.ownership || 'Company').toLowerCase();
          if (ownership === 'company') {
            monthlyExpensesByOwnership[month].company += (exp.amount || 0);
          } else if (ownership === 'rented') {
            monthlyExpensesByOwnership[month].rented += (exp.amount || 0);
          }
          
        
        }
      });

      payments.forEach(pay => {
        if (pay.date) {
          const month = pay.date.substring(0, 7);
          monthlyPayments[month] = (monthlyPayments[month] || 0) + (pay.amount || 0);
        }
      });

      setFinancialData({
        revenue: Object.entries(monthlyRevenue).map(([month, amount]) => ({ month, amount })),
        expenses: Object.entries(monthlyExpenses).map(([month, amount]) => ({ month, amount })),
        payments: Object.entries(monthlyPayments).map(([month, amount]) => ({ month, amount })),
        paymentDetails: payments,
        expensesByOwnership: Object.entries(monthlyExpensesByOwnership).map(([month, data]) => ({
          month,
          company: data.company,
          rented: data.rented
        })),
        summary: {
          totalRevenue,
          totalExpenses,
          totalDriverPayments,
          netProfit
        }
      });

      // Prepare other tab data
      const trailersWithStatus = trailers.map(trailer => {
        const scannerExp = trailer.scanner_expiration_date ? new Date(trailer.scanner_expiration_date) : null;
        const today = new Date();
        const daysUntilScanner = scannerExp ? Math.ceil((scannerExp - today) / (1000 * 60 * 60 * 24)) : null;
        const hasExpiringDocs = daysUntilScanner !== null && daysUntilScanner <= 30 && daysUntilScanner >= 0;

        return {
          id: trailer.id,
          plate: trailer.plate,
          model: trailer.model,
          hasExpiringDocs,
          scannerDays: daysUntilScanner
        };
      });

      const topTasks = tasks.map(task => {
        const taskTrackingsForTask = taskTrackings.filter(t => t.task_id === task.id);
        const taskRevenue = taskTrackingsForTask.reduce((sum, t) => {
          return sum + ((t.task_price || 0) * (t.weight || 0));
        }, 0);
        const taskWeight = taskTrackingsForTask.reduce((sum, t) => sum + (t.weight || 0), 0);

        return {
          id: task.id,
          code: task.task_code,
          name: task.task_name,
          revenue: taskRevenue,
          weight: taskWeight,
          count: taskTrackingsForTask.length
        };
      }).sort((a, b) => b.revenue - a.revenue).slice(0, 10);

      setOtherData({
        trailers: trailersWithStatus,
        tasks: topTasks
      });

    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-600 text-xl">Loading dashboard data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-2 h-[calc(100vh-120px)] flex flex-col">
      <div className="flex-1 overflow-hidden">
        <DashboardOverview overviewStats={overviewStats} financialData={financialData} />
      </div>
    </div>
  );
}

export default Dashboard;
