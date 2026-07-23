import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { managerApi, feedbackApi, cycleApi } from '../services/api';
import { PageLoader } from '../components/LoadingSpinner';
import { ErrorDisplay } from '../components/ErrorDisplay';
import { useAuth } from '../contexts/AuthContext';
import { Feedback, User } from '../types';

const ManagerDashboard: React.FC = () => {
  const { user } = useAuth();

  const { data: team, isLoading: teamLoading, error: teamError, refetch: refetchTeam } = useQuery({
    queryKey: ['managerTeam'],
    queryFn: async () => {
      const response = await managerApi.getTeam();
      return response.data || [];
    },
  });

  const { data: feedbacks, isLoading: fbLoading, error: fbError, refetch: refetchFb } = useQuery({
    queryKey: ['managerFeedbacks'],
    queryFn: async () => {
      const response = await feedbackApi.getTeamFeedbacks();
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

  if (teamLoading || fbLoading) return <PageLoader />;
  if (teamError) return <ErrorDisplay message="Failed to load team data" onRetry={refetchTeam} />;
  if (fbError) return <ErrorDisplay message="Failed to load feedbacks" onRetry={refetchFb} />;

  const currentCycle = cycles?.find((c) => c.status === 'OPEN');
  const teamIds = (team || []).map((m: User) => m._id);
  const submittedCount = (feedbacks || []).filter(
    (f: Feedback) => f.submitted && teamIds.includes((f.employeeId as { _id: string })?._id || (f.employeeId as string))
  ).length;
  const pendingCount = (team?.length || 0) - submittedCount;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Manager Dashboard</h1>
          <p className="text-gray-500 mt-1">Welcome back, {user?.name}</p>
        </div>
        {currentCycle && (
          <Link
            to="/manager/feedback"
            className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors text-sm"
          >
            Submit Feedback
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm text-gray-500">Team Size</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{team?.length || 0}</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm text-gray-500">Feedback Submitted</div>
          <div className="text-2xl font-bold text-green-600 mt-1">{submittedCount}</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm text-gray-500">Pending</div>
          <div className="text-2xl font-bold text-orange-600 mt-1">{pendingCount}</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm text-gray-500">Active Cycle</div>
          <div className="text-lg font-bold text-gray-900 mt-1">
            {currentCycle
              ? `${getMonthName(currentCycle.month)} ${currentCycle.year}`
              : 'None'}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Team Members</h2>
        {!team || team.length === 0 ? (
          <p className="text-gray-500">No team members assigned</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {team?.map((member) => {
                  const hasSubmitted = feedbacks?.some(
                    (f: Feedback) =>
                      ((f.employeeId as { _id: string })?._id || (f.employeeId as string)) === member._id
                  );
                  return (
                    <tr key={member._id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium text-gray-900">{member.name}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {member.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            hasSubmitted
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}
                        >
                          {hasSubmitted ? 'Feedback Given' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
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

export default ManagerDashboard;
