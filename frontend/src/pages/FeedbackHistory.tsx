import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { feedbackApi } from '../services/api';
import { PageLoader } from '../components/LoadingSpinner';
import { ErrorDisplay, EmptyState } from '../components/ErrorDisplay';
import { Feedback } from '../types';

const FeedbackHistory: React.FC = () => {
  const {
    data: feedbacks,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['myFeedbackHistory'],
    queryFn: async () => {
      const response = await feedbackApi.getMyHistory();
      return response.data || [];
    },
  });

  if (isLoading) return <PageLoader />;
  if (error) return <ErrorDisplay message="Failed to load feedback history" onRetry={refetch} />;

  if (!feedbacks || feedbacks.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Feedback History</h1>
        <EmptyState message="No feedback history available" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Feedback History</h1>
      <p className="text-gray-500">Track your performance across all feedback cycles</p>

      <div className="space-y-6">
        {feedbacks.map((feedback) => (
          <div key={feedback._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {getMonthName((feedback.cycleId as { month: number })?.month || new Date().getMonth() + 1)}{' '}
                  {(feedback.cycleId as { year: number })?.year || new Date().getFullYear()}
                </h2>
                <p className="text-sm text-gray-500">
                  Manager: {(feedback.managerId as { name: string })?.name || 'N/A'}
                </p>
              </div>
              <div className="text-right">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                    feedback.submitted ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}
                >
                  {feedback.submitted ? 'Completed' : 'Draft'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {feedback.feedbackItems.map((item) => (
                <div key={item.parameter} className="bg-gray-50 rounded-lg p-4">
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                    {item.parameter}
                  </div>
                  <div className="text-xl font-bold text-gray-900">{item.score}/5</div>
                  <div className="text-xs text-gray-600 mt-1 line-clamp-2">{item.comment}</div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
              <p className="text-sm text-gray-500">
                Average:{' '}
                <span className="font-medium text-gray-900">
                  {calculateAverage(feedback.feedbackItems).toFixed(1)}/5
                </span>
              </p>
              {feedback.submittedAt && (
                <p className="text-xs text-gray-400">
                  Submitted on {new Date(feedback.submittedAt).toLocaleDateString()}
                </p>
              )}
            </div>
          </div>
        ))}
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

function calculateAverage(items: Array<{ score: number }>): number {
  if (!items || items.length === 0) return 0;
  return items.reduce((sum, item) => sum + item.score, 0) / items.length;
}

export default FeedbackHistory;
