import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { aiApi } from '../api/ai.api.js';

export function useAi() {
  const client = useQueryClient();
  const run = (mutation, success = 'AI suggestion ready.') => ({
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
    generateGig: run(useMutation({ mutationFn: aiApi.generateGig }), 'Your service draft is ready.'),
    generateJobBrief: run(useMutation({ mutationFn: aiApi.generateJobBrief }), 'Your project brief is ready.'),
    match: run(useMutation({ mutationFn: aiApi.match })),
    summarizeReviews: run(useMutation({
      mutationFn: aiApi.summarizeReviews,
      onSuccess: () => client.invalidateQueries({ queryKey: ['public-profile'] }),
    }), 'Review summary refreshed.'),
  };
}
