import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { getDirectorProfile } from '../../services/directorDashboardService';
import CompactRoleProfile from '../../components/profile/CompactRoleProfile';

const CDCDirectorProfile = () => {
  const { user } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ['cdc-director-profile', user?.email],
    queryFn: getDirectorProfile,
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });

  const profile = data?.data || data || {};

  return (
    <CompactRoleProfile
      roleLabel="cdc_director"
      roleTitle="My Profile"
      roleSubtitle="Your director identity and placement-team mapping from Google OAuth + passkey onboarding."
      profile={profile}
      user={user}
      error={error?.message}
      isLoading={isLoading}
    />
  );
};

export default CDCDirectorProfile;
