import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { feedbackApi, cycleApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { PageLoader } from '../components/LoadingSpinner';
import { ErrorDisplay, EmptyState } from '../components/ErrorDisplay';
import { FeedbackParameter } from '../types';

const EmployeeDashboard: React.FC = () => {
  const { user } = useAuth();

  const {
    data: feedbacks,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['myFeedback'],
    queryFn: async () => {
      const response = await feedbackApi.getMyHistory();
      return response.data || [];
    },
  });

  if (isLoading) return <PageLoader />;
  if (error) return <ErrorDisplay message="Failed to load feedback" onRetry={refetch} />;

  const latestFeedback = feedbacks && feedbacks.length > 0 ? feedbacks[0] : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.name}</h1>
          <p className="text-gray-500 mt-1">View your performance feedback</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm text-gray-500">Total Feedback</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{feedbacks?.length || 0}</div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm text-gray-500">Latest Month</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {latestFeedback
              ? `${getMonthName((latestFeedback.cycleId as { month: number })?.month || new Date().getMonth() + 1)} ${(latestFeedback.cycleId as { year: number })?.year || new Date().getFullYear()}`
              : 'N/A'}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="text-sm text-gray-500">Average Score</div>
          <div className="text-2xl font-bold text-gray-900 mt-1">
            {feedbacks && feedbacks.length > 0
              ? calculateAverageScore(feedbacks[0].feedbackItems).toFixed(1)
              : 'N/A'}
          </div>
        </div>
      </div>

      {latestFeedback && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Latest Feedback</h2>
          <div className="space-y-4">
            {latestFeedback.feedbackItems.map((item) => (
              <div key={item.parameter} className="border border-gray-100 rounded-lg p-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-gray-900">{item.parameter}</h3>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(
                      item.score
                    )}`}
                  >
                    {item.score}/5
                  </span>
                </div>
                <p className="text-sm text-gray-600">{item.comment}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {!feedbacks || feedbacks.length === 0 ? (
        <EmptyState message="No feedback available yet" />
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Feedback History</h2>
            <Link
              to="/employee/history"
              className="text-primary-600 hover:text-primary-700 text-sm font-medium"
            >
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {feedbacks.slice(0, 3).map((feedback) => (
              <div key={feedback._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">
                    {getMonthName((feedback.cycleId as { month: number })?.month || new Date().getMonth() + 1)}{' '}
                    {(feedback.cycleId as { year: number })?.year || new Date().getFullYear()}
                  </p>
                  <p className="text-sm text-gray-500">
                    By: {(feedback.managerId as { name: string })?.name || 'Manager'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">
                    Avg: {calculateAverageScore(feedback.feedbackItems).toFixed(1)}/5
                  </p>
                  <p className="text-sm text-gray-500">
                    {feedback.submitted ? 'Submitted' : 'Draft'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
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

function calculateAverageScore(
  items: Array<{ parameter: string; score: number; comment: string }>
): number {
  if (!items || items.length === 0) return 0;
  const total = items.reduce((sum, item) => sum + item.score, 0);
  return total / items.length;
}

function getScoreColor(score: number): string {
  if (score >= 4) return 'bg-green-100 text-green-800';
  if (score >= 3) return 'bg-yellow-100 text-yellow-800';
  return 'bg-red-100 text-red-800';
}

export default EmployeeDashboard;
