import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import CompactRoleProfile from '../../components/profile/CompactRoleProfile';

const CounselorProfile = () => {
  const { user } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ['counselor-profile', user?.email],
    queryFn: authService.getCounselorProfile,
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });

  const profile = data?.data || data || {};

  return (
    <CompactRoleProfile
      roleLabel="counselor"
      roleTitle="My Profile"
      roleSubtitle="Your counseling identity and branch mapping from Google OAuth + onboarding."
      profile={profile}
      user={user}
      error={error?.message}
      isLoading={isLoading}
    />
  );
};

export default CounselorProfile;
