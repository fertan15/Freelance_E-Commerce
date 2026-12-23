import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { gigApi } from '../api/gig.api.js';

export const gigKeys = {
  all: ['gigs'],
  lists: () => [...gigKeys.all, 'list'],
  list: (params) => [...gigKeys.lists(), params],
  detail: (id) => [...gigKeys.all, 'detail', id],
};

export function useGigs(params) {
  return useQuery({ queryKey: gigKeys.list(params), queryFn: () => gigApi.list(params) });
}

export function useGig(id) {
  return useQuery({ queryKey: gigKeys.detail(id), queryFn: () => gigApi.get(id), enabled: Boolean(id) });
}

export function useGigMutations() {
  const client = useQueryClient();
  const refresh = () => client.invalidateQueries({ queryKey: gigKeys.all });
  const created = useMutation({ mutationFn: gigApi.create, onSuccess: refresh });
  const updated = useMutation({ mutationFn: ({ id, payload }) => gigApi.update(id, payload), onSuccess: refresh });
  const thumbnail = useMutation({ mutationFn: ({ id, file }) => gigApi.uploadThumbnail(id, file), onSuccess: refresh });
  const removed = useMutation({ mutationFn: gigApi.remove, onSuccess: refresh });
  const announce = (mutation, successText) => ({
    ...mutation,
    mutateAsync: async (...args) => {
      try {
        const result = await mutation.mutateAsync(...args);
        toast.success(successText);
        return result;
      } catch (error) {
        toast.error(error.message);
        throw error;
      }
    },
  });
  return {
    createGig: announce(created, 'Your service is live.'),
    updateGig: announce(updated, 'Your changes have been saved.'),
    uploadThumbnail: announce(thumbnail, 'Cover image uploaded.'),
    deleteGig: announce(removed, 'Service listing deleted.'),
  };
}
