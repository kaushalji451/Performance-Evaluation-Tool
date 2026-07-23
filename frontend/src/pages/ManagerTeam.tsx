import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { managerApi, feedbackApi } from '../services/api';
import { PageLoader } from '../components/LoadingSpinner';
import { ErrorDisplay, EmptyState } from '../components/ErrorDisplay';
import { User, Feedback } from '../types';

const ManagerTeam: React.FC = () => {
  const {
    data: team,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['managerTeam'],
    queryFn: async () => {
      const response = await managerApi.getTeam();
      return response.data || [];
    },
  });

  const { data: feedbacks } = useQuery({
    queryKey: ['managerFeedbacks'],
    queryFn: async () => {
      const response = await feedbackApi.getTeamFeedbacks();
      return response.data || [];
    },
  });

  if (isLoading) return <PageLoader />;
  if (error) return <ErrorDisplay message="Failed to load team" onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Team</h1>
          <p className="text-gray-500 mt-1">Manage and view your direct reports</p>
        </div>
        <Link
          to="/manager/feedback"
          className="px-4 py-2 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition-colors text-sm"
        >
          Submit Feedback
        </Link>
      </div>

      {!team || team.length === 0 ? (
        <EmptyState message="No team members assigned to you" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {team.map((member: User) => {
            const memberFeedbacks = feedbacks?.filter(
              (f: Feedback) =>
                ((f.employeeId as { _id: string })?._id || (f.employeeId as string)) === member._id
            );
            const latestFeedback = memberFeedbacks?.[0];
            const avgScore = latestFeedback
              ? latestFeedback.feedbackItems.reduce((sum, item) => sum + item.score, 0) /
                latestFeedback.feedbackItems.length
              : null;

            return (
              <div
                key={member._id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center">
                      <span className="text-primary-700 font-semibold text-sm">
                        {member.name.charAt(0)}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{member.name}</h3>
                      <p className="text-sm text-gray-500">{member.email}</p>
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      member.isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {member.isActive ? 'Active' : 'Inactive'}
                  </span>
                </div>

                <div className="border-t border-gray-100 pt-4">
                  {avgScore !== null ? (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-500">Last Avg Score</span>
                      <span
                        className={`text-lg font-bold ${
                          avgScore >= 4
                            ? 'text-green-600'
                            : avgScore >= 3
                            ? 'text-yellow-600'
                            : 'text-red-600'
                        }`}
                      >
                        {avgScore.toFixed(1)}/5
                      </span>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400 text-center">No feedback yet</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ManagerTeam;
