import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { jobApi } from '../api/job.api.js';
import { proposalApi } from '../api/proposal.api.js';

export const jobKeys = {
  all: ['jobs'],
  list: (params) => [...jobKeys.all, 'list', params],
  detail: (id) => [...jobKeys.all, 'detail', id],
  proposals: (id) => [...jobKeys.all, 'proposals', id],
};

export function useJobs(params) {
  return useQuery({ queryKey: jobKeys.list(params), queryFn: () => jobApi.list(params) });
}

export function useJob(id) {
  return useQuery({ queryKey: jobKeys.detail(id), queryFn: () => jobApi.get(id), enabled: Boolean(id) });
}

export function useJobProposals(id, enabled = true) {
  return useQuery({ queryKey: jobKeys.proposals(id), queryFn: () => proposalApi.forJob(id), enabled: Boolean(id) && enabled });
}

export function useJobMutations() {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: jobKeys.all });
  const withToast = (mutation, success) => ({
    ...mutation,
    mutateAsync: async (...args) => {
      try {
        const result = await mutation.mutateAsync(...args);
        toast.success(success);
        return result;
      } catch (error) {
        toast.error(error.message);
        throw error;
      }
    },
  });
  return {
    createJob: withToast(useMutation({ mutationFn: jobApi.create, onSuccess: refresh }), 'Project posted.'),
    updateJob: withToast(useMutation({ mutationFn: ({ id, payload }) => jobApi.update(id, payload), onSuccess: refresh }), 'Project updated.'),
    deleteJob: withToast(useMutation({ mutationFn: jobApi.remove, onSuccess: refresh }), 'Project deleted.'),
    submitProposal: withToast(useMutation({ mutationFn: ({ jobId, payload }) => proposalApi.submit(jobId, payload), onSuccess: refresh }), 'Proposal sent.'),
    acceptProposal: withToast(useMutation({ mutationFn: proposalApi.accept, onSuccess: refresh }), 'Proposal accepted. Your order is ready.'),
    rejectProposal: withToast(useMutation({ mutationFn: proposalApi.reject, onSuccess: refresh }), 'Proposal declined.'),
  };
}
