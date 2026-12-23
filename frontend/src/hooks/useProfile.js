import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { authApi } from '../api/auth.api.js';
import { gigApi } from '../api/gig.api.js';
import { reviewApi } from '../api/review.api.js';
import { useAuth } from '../context/AuthContext.jsx';

export function usePublicProfile(id) {
  return useQuery({ queryKey: ['public-profile', id], queryFn: () => authApi.publicProfile(id), enabled: Boolean(id) });
}

export function useFreelancerReviews(id, page = 1) {
  return useQuery({ queryKey: ['freelancer-reviews', id, page], queryFn: () => reviewApi.forFreelancer(id, { page, limit: 6 }), enabled: Boolean(id) });
}

export function useFreelancerGigs(id) {
  return useQuery({ queryKey: ['gigs', 'freelancer', id], queryFn: () => gigApi.list({ freelancerId: id, isActive: true, limit: 6, sortBy: 'newest' }), enabled: Boolean(id) });
}

export function useProfileMutations() {
  const { updateUser } = useAuth();
  const client = useQueryClient();
  const update = useMutation({ mutationFn: authApi.updateProfile, onSuccess: (profile) => updateUser(profile) });
  const avatar = useMutation({ mutationFn: authApi.uploadAvatar, onSuccess: (profile) => updateUser(profile) });
  const wrap = (mutation, successText) => ({
    ...mutation,
    mutateAsync: async (...args) => {
      try {
        const result = await mutation.mutateAsync(...args);
        client.invalidateQueries({ queryKey: ['public-profile'] });
        toast.success(successText);
        return result;
      } catch (error) {
        toast.error(error.message);
        throw error;
      }
    },
  });
  return {
    updateProfile: wrap(update, 'Your profile has been updated.'),
    uploadAvatar: wrap(avatar, 'Profile photo updated.'),
  };
}
