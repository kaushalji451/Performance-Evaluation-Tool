import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { employeeApi, cycleApi } from '../services/api';
import { PageLoader } from '../components/LoadingSpinner';
import { ErrorDisplay } from '../components/ErrorDisplay';
import { useAuth } from '../contexts/AuthContext';
import { User, FeedbackCycle, ManagerCompletionStatus } from '../types';

const HRDashboard: React.FC = () => {
  const { user } = useAuth();

  const { data: employees, isLoading: empLoading, error: empError, refetch: refetchEmp } = useQuery({
    queryKey: ['hrEmployees'],
    queryFn: async () => {
      const response = await employeeApi.getEmployees();
      return response.data || [];
    },
  });

  const { data: managers, isLoading: mgrLoading } = useQuery({
    queryKey: ['hrManagers'],
    queryFn: async () => {
      const response = await employeeApi.getManagers();
      return response.data || [];
    },
  });

  const { data: cycles } = useQuery({
    queryKey: ['feedbackCycles'],
    queryFn: async () => {
      const response = await cycleApi.getCycles();
      return response.data || [];
    },
  });

  const currentCycle = cycles?.find((c: FeedbackCycle) => c.status === 'OPEN');

  const { data: completionStatus, isLoading: compLoading } = useQuery({
    queryKey: ['completionStatus', currentCycle?._id],
    queryFn: async () => {
      if (!currentCycle) return [];
      const response = await cycleApi.getCompletionStatus(currentCycle._id);
      return response.data || [];
    },
    enabled: !!currentCycle,
  });

  if (empLoading || mgrLoading || compLoading) return <PageLoader />;
  if (empError) return <ErrorDisplay message="Failed to load data" onRetry={refetchEmp} />;

  const totalAssigned = completionStatus?.reduce(
    (sum: number, s: ManagerCompletionStatus) => sum + s.totalAssigned,
    0
  ) || 0;
  const totalCompleted = completionStatus?.reduce(
    (sum: number, s: ManagerCompletionStatus) => sum + s.completed,
    0
  ) || 0;
  const totalPending = totalAssigned - totalCompleted;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">HR Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back, {user?.name}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm text-gray-500">Total Employees</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{employees?.length || 0}</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm text-gray-500">Total Managers</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{managers?.length || 0}</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm text-gray-500">Completed</div>
          <div className="text-2xl font-bold text-green-600 mt-1">{totalCompleted}</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm text-gray-500">Pending</div>
          <div className="text-2xl font-bold text-orange-600 mt-1">{totalPending}</div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Feedback Completion Status</h2>
          {currentCycle && (
            <span className="text-sm text-gray-500">
              Cycle: {getMonthName(currentCycle.month)} {currentCycle.year}
            </span>
          )}
        </div>

        {!currentCycle ? (
          <p className="text-gray-500">No open feedback cycle</p>
        ) : !completionStatus || completionStatus.length === 0 ? (
          <p className="text-gray-500">No feedback assignments for this cycle</p>
        ) : (
          <div className="space-y-6">
            {completionStatus.map((manager: ManagerCompletionStatus) => (
              <div key={manager.managerId} className="border border-gray-100 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center">
                      <span className="text-primary-700 font-semibold text-sm">
                        {manager.managerName.charAt(0)}
                      </span>
                    </div>
                    <h3 className="font-medium text-gray-900">{manager.managerName}</h3>
                  </div>
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="text-green-600">
                      Completed: {manager.completed}
                    </span>
                    <span className="text-orange-600">
                      Pending: {manager.pending}
                    </span>
                  </div>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                  <div
                    className="bg-green-500 h-2 rounded-full transition-all"
                    style={{
                      width: `${
                        manager.totalAssigned > 0
                          ? (manager.completed / manager.totalAssigned) * 100
                          : 0
                      }%`,
                    }}
                  ></div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {manager.employees.map((emp) => (
                    <span
                      key={emp.employeeId}
                      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                        emp.submitted
                          ? 'bg-green-100 text-green-800'
                          : 'bg-orange-100 text-orange-800'
                      }`}
                    >
                      {emp.employeeName}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Feedback Cycles</h2>
        {!cycles || cycles.length === 0 ? (
          <p className="text-gray-500">No feedback cycles created</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Month
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Year
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {cycles.map((cycle: FeedbackCycle) => (
                  <tr key={cycle._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {getMonthName(cycle.month)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {cycle.year}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          cycle.status === 'OPEN'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}
                      >
                        {cycle.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

function getMonthName(month: number): string {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];
  return months[month - 1] || 'Unknown';
}

export default HRDashboard;
