import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { employeeApi, cycleApi } from '../services/api';
import { PageLoader } from '../components/LoadingSpinner';
import { ErrorDisplay, EmptyState } from '../components/ErrorDisplay';
import { User, ManagerCompletionStatus } from '../types';

const HRManagers: React.FC = () => {
  const {
    data: managers,
    isLoading,
    error,
    refetch,
  } = useQuery({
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

  const currentCycle = cycles?.find((c) => c.status === 'OPEN');

  const { data: completionStatus } = useQuery({
    queryKey: ['completionStatus', currentCycle?._id],
    queryFn: async () => {
      if (!currentCycle) return [];
      const response = await cycleApi.getCompletionStatus(currentCycle._id);
      return response.data || [];
    },
    enabled: !!currentCycle,
  });

  if (isLoading) return <PageLoader />;
  if (error) return <ErrorDisplay message="Failed to load managers" onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Managers</h1>
        <p className="text-gray-500 mt-1">View all managers in your organization</p>
      </div>

      {!managers || managers.length === 0 ? (
        <EmptyState message="No managers found" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {managers.map((manager: User) => {
            const managerStatus = completionStatus?.find(
              (s: ManagerCompletionStatus) => s.managerId === manager._id
            );

            return (
              <div
                key={manager._id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6"
              >
                <div className="flex items-center space-x-3 mb-4">
                  <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                    <span className="text-primary-700 font-semibold text-sm">
                      {manager.name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{manager.name}</h3>
                    <p className="text-sm text-gray-500">{manager.email}</p>
                  </div>
                </div>

                {managerStatus ? (
                  <div className="border-t border-gray-100 pt-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-500">Completion</span>
                      <span className="font-medium text-gray-900">
                        {managerStatus.completed}/{managerStatus.totalAssigned}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-500 h-2 rounded-full"
                        style={{
                          width: `${
                            managerStatus.totalAssigned > 0
                              ? (managerStatus.completed / managerStatus.totalAssigned) * 100
                              : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                    <div className="mt-3 space-y-1">
                      {managerStatus.employees.map((emp) => (
                        <div key={emp.employeeId} className="flex items-center justify-between text-xs">
                          <span className="text-gray-600">{emp.employeeName}</span>
                          <span
                            className={
                              emp.submitted ? 'text-green-600' : 'text-orange-600'
                            }
                          >
                            {emp.submitted ? 'Done' : 'Pending'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="border-t border-gray-100 pt-4 text-center text-sm text-gray-400">
                    No active cycle
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default HRManagers;
