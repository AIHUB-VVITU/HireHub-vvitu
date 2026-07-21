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
      roleTitle="Counselor Profile"
      roleSubtitle="Your identity, branch assignment, onboarding status, and student-counseling access at a glance."
      profile={profile}
      user={user}
      error={error?.message}
      isLoading={isLoading}
    />
  );
};

export default CounselorProfile;
