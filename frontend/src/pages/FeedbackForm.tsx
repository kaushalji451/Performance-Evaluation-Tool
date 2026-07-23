import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { managerApi, feedbackApi, cycleApi } from '../services/api';
import { PageLoader } from '../components/LoadingSpinner';
import { ErrorDisplay } from '../components/ErrorDisplay';
import { FeedbackParameter, User, FeedbackCycle, Feedback } from '../types';

interface FeedbackItem {
  parameter: FeedbackParameter;
  score: number;
  comment: string;
}

const parameters = [
  FeedbackParameter.OWNERSHIP,
  FeedbackParameter.COMMUNICATION,
  FeedbackParameter.QUALITY_OF_WORK,
  FeedbackParameter.COLLABORATION,
  FeedbackParameter.INITIATIVE,
];

const FeedbackForm: React.FC = () => {
  const queryClient = useQueryClient();
  const [selectedEmployee, setSelectedEmployee] = useState<string>('');
  const [selectedCycle, setSelectedCycle] = useState<string>('');
  const [feedbackItems, setFeedbackItems] = useState<FeedbackItem[]>(
    parameters.map((p) => ({ parameter: p, score: 3, comment: '' }))
  );
  const [existingFeedbackId, setExistingFeedbackId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string>('');

  const { data: team, isLoading: teamLoading, error: teamError, refetch: refetchTeam } = useQuery({
    queryKey: ['managerTeam'],
    queryFn: async () => {
      const response = await managerApi.getTeam();
      return response.data || [];
    },
  });

  const { data: cycles, isLoading: cyclesLoading } = useQuery({
    queryKey: ['feedbackCycles'],
    queryFn: async () => {
      const response = await cycleApi.getCycles();
      return response.data || [];
    },
  });

  const { data: existingFeedbacks } = useQuery({
    queryKey: ['managerFeedbacks'],
    queryFn: async () => {
      const response = await feedbackApi.getTeamFeedbacks();
      return response.data || [];
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: {
      employeeId: string;
      cycleId: string;
      feedbackItems: Array<{ parameter: string; score: number; comment: string }>;
    }) => {
      const response = await feedbackApi.create(data);
      return response;
    },
    onSuccess: (response) => {
      if (response.success && response.data) {
        setExistingFeedbackId(response.data._id);
        setSuccessMessage('Feedback created as draft. You can edit before submitting.');
        queryClient.invalidateQueries({ queryKey: ['managerFeedbacks'] });
      }
    },
  });

  const submitMutation = useMutation({
    mutationFn: async (feedbackId: string) => {
      const response = await feedbackApi.submit(feedbackId);
      return response;
    },
    onSuccess: () => {
      setSuccessMessage('Feedback submitted successfully!');
      setSelectedEmployee('');
      setSelectedCycle('');
      setFeedbackItems(parameters.map((p) => ({ parameter: p, score: 3, comment: '' })));
      setExistingFeedbackId(null);
      queryClient.invalidateQueries({ queryKey: ['managerFeedbacks'] });
      setTimeout(() => setSuccessMessage(''), 3000);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: {
      id: string;
      feedbackItems: Array<{ parameter: string; score: number; comment: string }>;
    }) => {
      const response = await feedbackApi.update(data.id, data.feedbackItems);
      return response;
    },
    onSuccess: () => {
      setSuccessMessage('Feedback updated successfully!');
    },
  });

  const handleEmployeeChange = (employeeId: string) => {
    setSelectedEmployee(employeeId);
    setExistingFeedbackId(null);
    if (employeeId && selectedCycle) {
      const existing = existingFeedbacks?.find(
        (f: Feedback) =>
          ((f.employeeId as { _id: string })?._id || (f.employeeId as string)) === employeeId &&
          ((f.cycleId as { _id: string })?._id || (f.cycleId as string)) === selectedCycle
      );
      if (existing) {
        setExistingFeedbackId(existing._id);
        setFeedbackItems(
          existing.feedbackItems.map((item) => ({
            parameter: item.parameter as FeedbackParameter,
            score: item.score,
            comment: item.comment,
          }))
        );
      } else {
        setFeedbackItems(parameters.map((p) => ({ parameter: p, score: 3, comment: '' })));
      }
    }
  };

  const handleCycleChange = (cycleId: string) => {
    setSelectedCycle(cycleId);
    setExistingFeedbackId(null);
    if (selectedEmployee && cycleId) {
      const existing = existingFeedbacks?.find(
        (f: Feedback) =>
          ((f.employeeId as { _id: string })?._id || (f.employeeId as string)) === selectedEmployee &&
          ((f.cycleId as { _id: string })?._id || (f.cycleId as string)) === cycleId
      );
      if (existing) {
        setExistingFeedbackId(existing._id);
        setFeedbackItems(
          existing.feedbackItems.map((item) => ({
            parameter: item.parameter as FeedbackParameter,
            score: item.score,
            comment: item.comment,
          }))
        );
      } else {
        setFeedbackItems(parameters.map((p) => ({ parameter: p, score: 3, comment: '' })));
      }
    }
  };

  const updateScore = (index: number, score: number) => {
    setFeedbackItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, score } : item))
    );
  };

  const updateComment = (index: number, comment: string) => {
    setFeedbackItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, comment } : item))
    );
  };

  const handleSubmit = async () => {
    if (!selectedEmployee || !selectedCycle) return;

    const allFilled = feedbackItems.every((item) => item.comment.trim() !== '');
    if (!allFilled) return;

    if (existingFeedbackId) {
      updateMutation.mutate({
        id: existingFeedbackId,
        feedbackItems: feedbackItems.map((item) => ({
          parameter: item.parameter,
          score: item.score,
          comment: item.comment,
        })),
      });
      setTimeout(() => {
        submitMutation.mutate(existingFeedbackId);
      }, 500);
    } else {
      createMutation.mutate({
        employeeId: selectedEmployee,
        cycleId: selectedCycle,
        feedbackItems: feedbackItems.map((item) => ({
          parameter: item.parameter,
          score: item.score,
          comment: item.comment,
        })),
      });
    }
  };

  if (teamLoading || cyclesLoading) return <PageLoader />;
  if (teamError) return <ErrorDisplay message="Failed to load data" onRetry={refetchTeam} />;

  const openCycles = cycles?.filter((c) => c.status === 'OPEN') || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Submit Feedback</h1>
        <p className="text-gray-500 mt-1">Provide feedback for your team members</p>
      </div>

      {successMessage && (
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          {successMessage}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Select Employee</label>
          <select
            value={selectedEmployee}
            onChange={(e) => handleEmployeeChange(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          >
            <option value="">Choose an employee</option>
            {team?.map((member: User) => (
              <option key={member._id} value={member._id}>
                {member.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Select Cycle</label>
          <select
            value={selectedCycle}
            onChange={(e) => handleCycleChange(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          >
            <option value="">Choose a feedback cycle</option>
            {openCycles.map((cycle: FeedbackCycle) => (
              <option key={cycle._id} value={cycle._id}>
                {getMonthName(cycle.month)} {cycle.year}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedEmployee && selectedCycle && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-6">
          <h2 className="text-lg font-semibold text-gray-900">Feedback Parameters</h2>

          {feedbackItems.map((item, index) => (
            <div key={item.parameter} className="border border-gray-100 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-gray-900">{item.parameter}</h3>
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((score) => (
                    <button
                      key={score}
                      onClick={() => updateScore(index, score)}
                      className={`w-10 h-10 rounded-lg font-medium text-sm transition-colors ${
                        item.score === score
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {score}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                value={item.comment}
                onChange={(e) => updateComment(index, e.target.value)}
                placeholder={`Enter comment for ${item.parameter}...`}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none text-sm resize-none"
                rows={2}
              />
            </div>
          ))}

          <div className="flex items-center justify-end space-x-3 pt-4">
            {existingFeedbackId && (
              <button
                onClick={() =>
                  updateMutation.mutate({
                    id: existingFeedbackId,
                    feedbackItems: feedbackItems.map((item) => ({
                      parameter: item.parameter,
                      score: item.score,
                      comment: item.comment,
                    })),
                  })
                }
                disabled={updateMutation.isPending}
                className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 disabled:opacity-50 transition-colors"
              >
                {updateMutation.isPending ? 'Saving...' : 'Save Draft'}
              </button>
            )}
            <button
              onClick={handleSubmit}
              disabled={
                createMutation.isPending ||
                submitMutation.isPending ||
                updateMutation.isPending ||
                feedbackItems.some((item) => item.comment.trim() === '')
              }
              className="px-6 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 transition-colors"
            >
              {createMutation.isPending || submitMutation.isPending
                ? 'Submitting...'
                : existingFeedbackId
                ? 'Submit Feedback'
                : 'Create & Submit'}
            </button>
          </div>
        </div>
      )}

      {!selectedEmployee && !selectedCycle && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center text-gray-500">
          Select an employee and feedback cycle to begin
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

export default FeedbackForm;
