import { useQuery } from '@tanstack/react-query';
import { useAuth } from '../../context/AuthContext';
import { getCDCProfile } from '../../services/cdcService';
import CompactRoleProfile from '../../components/profile/CompactRoleProfile';

const CDCMemberProfile = () => {
  const { user } = useAuth();

  const { data, isLoading, error } = useQuery({
    queryKey: ['cdc-profile', user?.email],
    queryFn: getCDCProfile,
    enabled: !!user,
    staleTime: 5 * 60 * 1000,
  });

  const profile = data?.data || data || {};

  return (
    <CompactRoleProfile
      roleLabel="cdc_member"
      roleTitle="My Profile"
      roleSubtitle="Your CDS identity and placement-team mapping from Google OAuth + passkey onboarding."
      profile={profile}
      user={user}
      error={error?.message}
      isLoading={isLoading}
    />
  );
};

export default CDCMemberProfile;
