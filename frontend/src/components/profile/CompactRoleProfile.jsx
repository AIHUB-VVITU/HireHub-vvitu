import { useMemo } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Chip,
  Divider,
  Grid,
  Paper,
  Stack,
  Typography,
  CircularProgress,
  useTheme,
} from '@mui/material';
import {
  Badge as BadgeIcon,
  Email as EmailIcon,
  EventAvailable as EventAvailableIcon,
  Groups as GroupsIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  School as SchoolIcon,
  VerifiedUser as VerifiedUserIcon,
  Work as WorkIcon,
  BusinessCenter as BusinessCenterIcon,
} from '@mui/icons-material';
import {
  elevatedSurfaceStyle,
  heroSectionStyle,
  pageBackgroundStyle,
  pageShellSx,
  interactiveLiftStyle,
} from '../../theme/designSystem';

const displayOrDash = (value, fallback = 'Not added') => {
  if (value === null || value === undefined) return fallback;
  const text = String(value).trim();
  if (!text || text.toLowerCase() === 'not set' || text.toLowerCase() === 'not assigned' || text.toLowerCase() === 'not added') {
    return fallback;
  }
  return text;
};

const InfoRow = ({ icon: Icon, label, value, emptyLabel = 'Not added' }) => {
  const shown = displayOrDash(value, emptyLabel);
  const isEmpty = shown === emptyLabel;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.5,
        py: 1.1,
        borderBottom: '1px solid',
        borderColor: 'divider',
        '&:last-of-type': { borderBottom: 0, pb: 0 },
        '&:first-of-type': { pt: 0 },
      }}
    >
      <Avatar
        sx={{
          width: 34,
          height: 34,
          bgcolor: isEmpty ? 'action.hover' : 'primary.light',
          color: isEmpty ? 'text.secondary' : 'primary.main',
          flexShrink: 0,
        }}
      >
        <Icon fontSize="small" />
      </Avatar>
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Typography variant="caption" color="text.secondary" display="block" sx={{ fontWeight: 700, letterSpacing: 0.3 }}>
          {label}
        </Typography>
        <Typography
          variant="body2"
          sx={{
            fontWeight: isEmpty ? 500 : 700,
            wordBreak: 'break-word',
            color: isEmpty ? 'text.secondary' : 'text.primary',
            fontStyle: isEmpty ? 'italic' : 'normal',
          }}
        >
          {shown}
        </Typography>
      </Box>
    </Box>
  );
};

const SectionCard = ({ title, subtitle, children, theme, action }) => (
  <Paper
    elevation={0}
    sx={{
      ...elevatedSurfaceStyle(theme),
      ...interactiveLiftStyle(theme),
      p: { xs: 2, md: 2.5 },
      borderRadius: 3,
      height: '100%',
    }}
  >
    <Stack direction="row" spacing={1} alignItems="flex-start" justifyContent="space-between" sx={{ mb: 0.75 }}>
      <Box>
        <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.2 }}>
          {title}
        </Typography>
        {subtitle ? (
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>
            {subtitle}
          </Typography>
        ) : null}
      </Box>
      {action}
    </Stack>
    <Divider sx={{ mb: 1.5 }} />
    {children}
  </Paper>
);

const StatusPill = ({ ok, label, detail }) => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 2,
      py: 1,
      borderBottom: '1px solid',
      borderColor: 'divider',
      '&:last-of-type': { borderBottom: 0, pb: 0 },
    }}
  >
    <Box>
      <Typography variant="body2" sx={{ fontWeight: 700 }}>
        {label}
      </Typography>
      {detail ? (
        <Typography variant="caption" color="text.secondary">
          {detail}
        </Typography>
      ) : null}
    </Box>
    <Chip
      size="small"
      label={ok ? 'Ready' : 'Pending'}
      color={ok ? 'success' : 'warning'}
      variant={ok ? 'filled' : 'outlined'}
      sx={{ fontWeight: 700 }}
    />
  </Box>
);

const CompactRoleProfile = ({
  roleLabel,
  roleTitle,
  roleSubtitle,
  profile,
  user,
  error,
  isLoading,
}) => {
  const theme = useTheme();

  const resolvedProfile = profile || {};
  const displayName = useMemo(
    () =>
      resolvedProfile?.name ||
      user?.name ||
      `${user?.firstName || ''} ${user?.lastName || ''}`.trim() ||
      roleLabel,
    [resolvedProfile?.name, roleLabel, user]
  );

  const initials = useMemo(() => {
    const parts = String(displayName || '').split(' ').filter(Boolean);
    if (!parts.length) return roleLabel?.[0]?.toUpperCase() || 'U';
    return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() || '').join('');
  }, [displayName, roleLabel]);

  if (isLoading) {
    return (
      <Box sx={{ minHeight: '60vh', display: 'grid', placeItems: 'center', ...pageBackgroundStyle(theme) }}>
        <Stack spacing={2} alignItems="center">
          <CircularProgress />
          <Typography variant="body1" sx={{ fontWeight: 600 }}>
            Loading profile...
          </Typography>
        </Stack>
      </Box>
    );
  }

  const profilePicture =
    resolvedProfile?.profilePicture ||
    resolvedProfile?.profilePictureUrl ||
    resolvedProfile?.profilePhoto ||
    user?.profilePicture ||
    user?.photoUrl ||
    '';

  const email = resolvedProfile?.email || user?.email || '';
  const collegeEmail = resolvedProfile?.collegeEmail || user?.collegeEmail || '';
  const title = resolvedProfile?.title || user?.title || '';
  const designation = resolvedProfile?.designation || user?.designation || '';
  const department =
    resolvedProfile?.department ||
    resolvedProfile?.branch ||
    user?.department ||
    user?.branch ||
    '';
  const phone = resolvedProfile?.phone || user?.phone || '';
  const specialization = resolvedProfile?.specialization || user?.specialization || '';
  const employeeId = resolvedProfile?.employeeId || user?.employeeId || '';
  const assignedStudentsCount = resolvedProfile?.assignedStudentsCount ?? user?.assignedStudentsCount;
  const yearBreakdown = resolvedProfile?.yearBreakdown || user?.yearBreakdown || {};
  const branchBreakdown = resolvedProfile?.branchBreakdown || user?.branchBreakdown || {};
  const batchBreakdown = resolvedProfile?.batchBreakdown || user?.batchBreakdown || {};
  const teamMembersCount = resolvedProfile?.teamMembersCount ?? user?.teamMembersCount;
  const onboardingStatusRaw = resolvedProfile?.onboardingStatus || user?.onboardingStatus || 'active';
  const onboardingStatus = String(onboardingStatusRaw).replace(/_/g, ' ');
  const isActive = Boolean(resolvedProfile?.isActive ?? user?.isActive ?? false);
  const isOnboardingComplete = Boolean(
    resolvedProfile?.isOnboardingComplete ?? user?.isOnboardingComplete ?? false
  );
  const normalizedRole = String(roleLabel || '').toLowerCase();
  const isCounselor = normalizedRole === 'counselor';
  const isDirector = normalizedRole === 'cdc_director' || normalizedRole.includes('director');
  const isCdc = normalizedRole === 'cdc_member' || normalizedRole.includes('cdc');
  const roleDisplay = isCounselor
    ? 'Counselor'
    : isDirector
      ? 'CDS Director'
      : isCdc
        ? 'CDS Member'
        : roleLabel;

  const departmentLabel = isCounselor ? 'Branch / Department' : 'Team / Department';
  const hasDistinctCollegeEmail = Boolean(collegeEmail && collegeEmail !== email);
  const createdAt = resolvedProfile?.createdAt || user?.createdAt;
  const createdLabel = createdAt
    ? new Date(createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
    : '';

  const yearOfStudyLabels = {
    1: 'First Year',
    2: 'Second Year',
    3: 'Third Year',
    4: 'Final Year',
  };
  const branchEntries = Object.entries(branchBreakdown || {})
    .filter(([, count]) => Number(count) > 0)
    .sort((a, b) => Number(b[1]) - Number(a[1]));
  const batchEntries = Object.entries(batchBreakdown || {})
    .filter(([key, count]) => Number(count) > 0 && key !== 'Unknown')
    .sort((a, b) => {
      const aStart = Number(String(a[0]).split('-')[0]) || 0;
      const bStart = Number(String(b[0]).split('-')[0]) || 0;
      return bStart - aStart;
    });
  const unknownBatchCount = Number(batchBreakdown?.Unknown || 0);

  const metricChips = [];
  if (Number.isFinite(Number(assignedStudentsCount))) {
    metricChips.push(`${assignedStudentsCount} assigned students`);
  }
  if (isCounselor && batchEntries.length > 0) {
    metricChips.push(
      batchEntries
        .slice(0, 3)
        .map(([batch, count]) => `${batch}: ${count}`)
        .join(' · ')
    );
  }
  if (Number.isFinite(Number(teamMembersCount))) {
    metricChips.push(`${teamMembersCount} team members`);
  }

  return (
    <Box sx={{ ...pageBackgroundStyle(theme), ...pageShellSx }}>
      {/* Hero — same family as student profile */}
      <Box
        sx={{
          ...heroSectionStyle(theme),
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1, width: '100%' }}>
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2.25}
            alignItems={{ xs: 'flex-start', sm: 'center' }}
            justifyContent="space-between"
          >
            <Stack direction="row" spacing={2} alignItems="center" flexWrap="wrap">
              <Avatar
                src={profilePicture}
                alt={displayName}
                sx={{
                  width: 84,
                  height: 84,
                  fontSize: 30,
                  border: '2px solid rgba(255,255,255,0.45)',
                  bgcolor: 'rgba(255,255,255,0.2)',
                }}
              >
                {!profilePicture ? initials : null}
              </Avatar>
              <Box>
                <Typography variant="overline" sx={{ color: 'rgba(255,255,255,0.8)', letterSpacing: 1.1 }}>
                  {roleTitle}
                </Typography>
                <Typography variant="h4" sx={{ color: '#fff', fontWeight: 800, lineHeight: 1.1, mb: 0.4 }}>
                  {displayName}
                </Typography>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.9)', maxWidth: 640 }}>
                  {roleSubtitle}
                </Typography>
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1.25 }}>
                  <Chip
                    label={roleDisplay}
                    size="small"
                    sx={{ bgcolor: 'rgba(255,255,255,0.18)', color: '#fff', fontWeight: 700 }}
                  />
                  <Chip
                    label={isActive ? 'Active account' : 'Pending activation'}
                    size="small"
                    sx={{ bgcolor: 'rgba(255,255,255,0.14)', color: '#fff', fontWeight: 700 }}
                  />
                  <Chip
                    label={`Onboarding: ${onboardingStatus}`}
                    size="small"
                    sx={{ bgcolor: 'rgba(255,255,255,0.12)', color: '#fff', fontWeight: 700 }}
                  />
                  {metricChips.map((label) => (
                    <Chip
                      key={label}
                      label={label}
                      size="small"
                      sx={{ bgcolor: 'rgba(255,255,255,0.12)', color: '#fff', fontWeight: 700 }}
                    />
                  ))}
                </Stack>
              </Box>
            </Stack>
          </Stack>
        </Box>
      </Box>

      <Box sx={{ width: '100%', pb: 5, pt: 0.5 }}>
        {error && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Grid container spacing={2}>
          {/* Contact */}
          <Grid size={{ xs: 12, md: 5 }}>
            <SectionCard
              theme={theme}
              title="Contact"
              subtitle="How placement systems and teammates reach you."
            >
              <InfoRow icon={EmailIcon} label="Work email" value={email} emptyLabel="No email on file" />
              {hasDistinctCollegeEmail ? (
                <InfoRow icon={EmailIcon} label="College email" value={collegeEmail} />
              ) : null}
              <InfoRow icon={PhoneIcon} label="Phone" value={phone} />
              {createdLabel ? (
                <InfoRow icon={EventAvailableIcon} label="Joined HireHub" value={createdLabel} />
              ) : null}
            </SectionCard>
          </Grid>

          {/* Role identity */}
          <Grid size={{ xs: 12, md: 7 }}>
            <SectionCard
              theme={theme}
              title="Role identity"
              subtitle={
                isCounselor
                  ? 'Branch mapping and designation used for student counseling.'
                  : 'Placement-team identity confirmed during onboarding.'
              }
            >
              <Grid container spacing={0}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ pr: { sm: 2 } }}>
                    <InfoRow icon={BadgeIcon} label="Title" value={title} />
                    <InfoRow icon={PersonIcon} label="Designation" value={designation} />
                  </Box>
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <Box sx={{ pl: { sm: 2 }, borderLeft: { sm: '1px solid' }, borderColor: { sm: 'divider' } }}>
                    <InfoRow
                      icon={isCounselor ? SchoolIcon : BusinessCenterIcon}
                      label={departmentLabel}
                      value={department}
                    />
                    <InfoRow icon={WorkIcon} label="Role" value={roleDisplay} />
                  </Box>
                </Grid>
              </Grid>
              {(specialization || employeeId) && (
                <>
                  <Divider sx={{ my: 1.5 }} />
                  {specialization ? (
                    <InfoRow icon={BadgeIcon} label="Specialization" value={specialization} />
                  ) : null}
                  {employeeId ? (
                    <InfoRow icon={BadgeIcon} label="Employee ID" value={employeeId} />
                  ) : null}
                </>
              )}
            </SectionCard>
          </Grid>

          {/* Account readiness */}
          <Grid size={{ xs: 12, md: 5 }}>
            <SectionCard
              theme={theme}
              title="Account readiness"
              subtitle="Onboarding and access state for this role."
            >
              <StatusPill
                ok={isOnboardingComplete}
                label="Onboarding complete"
                detail={isOnboardingComplete ? 'Passkey / branch confirmation done' : `Status: ${onboardingStatus}`}
              />
              <StatusPill
                ok={isActive}
                label="Account active"
                detail={isActive ? 'Full role access enabled' : 'Waiting for activation after onboarding'}
              />
              <StatusPill
                ok={Boolean(phone)}
                label="Phone on file"
                detail={phone ? 'Reachable for placement coordination' : 'Add phone during onboarding if missing'}
              />
              <StatusPill
                ok={Boolean(department)}
                label={isCounselor ? 'Branch mapped' : 'Team mapped'}
                detail={department || 'Resolved from onboarding passkey'}
              />
            </SectionCard>
          </Grid>

          {/* Role snapshot */}
          <Grid size={{ xs: 12, md: 7 }}>
            <SectionCard
              theme={theme}
              title="Role snapshot"
              subtitle="Numbers and mappings already available for your account."
            >
              <Grid container spacing={1.5}>
                {isCounselor && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Paper
                      variant="outlined"
                      sx={{ p: 1.75, borderRadius: 2, height: '100%', bgcolor: 'background.paper' }}
                    >
                      <Stack direction="row" spacing={1.25} alignItems="center">
                        <Avatar sx={{ bgcolor: 'primary.main', color: '#fff' }}>
                          <GroupsIcon fontSize="small" />
                        </Avatar>
                        <Box>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                            Assigned students
                          </Typography>
                          <Typography variant="h5" sx={{ fontWeight: 900, lineHeight: 1.1 }}>
                            {Number.isFinite(Number(assignedStudentsCount)) ? assignedStudentsCount : '—'}
                          </Typography>
                        </Box>
                      </Stack>
                    </Paper>
                  </Grid>
                )}

                {isCounselor && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Paper
                      variant="outlined"
                      sx={{ p: 1.75, borderRadius: 2, height: '100%', bgcolor: 'background.paper' }}
                    >
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: 'block', mb: 1 }}>
                        By year of study
                      </Typography>
                      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                        {[1, 2, 3, 4].map((n) => (
                          <Chip
                            key={n}
                            size="small"
                            label={`${yearOfStudyLabels[n]}: ${Number(yearBreakdown?.[String(n)] ?? 0)}`}
                            variant="outlined"
                          />
                        ))}
                        {Number(yearBreakdown?.unknown || 0) > 0 ? (
                          <Chip
                            size="small"
                            label={`Unknown: ${Number(yearBreakdown.unknown)}`}
                            variant="outlined"
                          />
                        ) : null}
                      </Stack>
                    </Paper>
                  </Grid>
                )}

                {isCounselor && (batchEntries.length > 0 || unknownBatchCount > 0) && (
                  <Grid size={{ xs: 12 }}>
                    <Paper
                      variant="outlined"
                      sx={{ p: 1.75, borderRadius: 2, height: '100%', bgcolor: 'background.paper' }}
                    >
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: 'block', mb: 1 }}>
                        By academic batch
                      </Typography>
                      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                        {batchEntries.map(([batch, count]) => (
                          <Chip
                            key={batch}
                            size="small"
                            label={`${batch} batch: ${count}`}
                            variant="outlined"
                          />
                        ))}
                        {unknownBatchCount > 0 ? (
                          <Chip
                            size="small"
                            label={`Unknown batch: ${unknownBatchCount}`}
                            variant="outlined"
                          />
                        ) : null}
                      </Stack>
                    </Paper>
                  </Grid>
                )}

                {isCounselor && branchEntries.length > 0 && (
                  <Grid size={{ xs: 12 }}>
                    <Paper
                      variant="outlined"
                      sx={{ p: 1.75, borderRadius: 2, height: '100%', bgcolor: 'background.paper' }}
                    >
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, display: 'block', mb: 1 }}>
                        By branch / program
                      </Typography>
                      <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                        {branchEntries.map(([branch, count]) => (
                          <Chip
                            key={branch}
                            size="small"
                            label={`${branch}: ${count}`}
                            variant="outlined"
                          />
                        ))}
                      </Stack>
                    </Paper>
                  </Grid>
                )}

                {(isCdc || isDirector) && Number.isFinite(Number(teamMembersCount)) && (
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Paper
                      variant="outlined"
                      sx={{ p: 1.75, borderRadius: 2, height: '100%', bgcolor: 'background.paper' }}
                    >
                      <Stack direction="row" spacing={1.25} alignItems="center">
                        <Avatar sx={{ bgcolor: 'primary.main', color: '#fff' }}>
                          <GroupsIcon fontSize="small" />
                        </Avatar>
                        <Box>
                          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                            Team members
                          </Typography>
                          <Typography variant="h5" sx={{ fontWeight: 900, lineHeight: 1.1 }}>
                            {teamMembersCount}
                          </Typography>
                        </Box>
                      </Stack>
                    </Paper>
                  </Grid>
                )}

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Paper
                    variant="outlined"
                    sx={{ p: 1.75, borderRadius: 2, height: '100%', bgcolor: 'background.paper' }}
                  >
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.main' }}>
                        <VerifiedUserIcon fontSize="small" />
                      </Avatar>
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                          Current status
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 800, textTransform: 'capitalize' }}>
                          {onboardingStatus}
                        </Typography>
                      </Box>
                    </Stack>
                  </Paper>
                </Grid>

                <Grid size={{ xs: 12, sm: 6 }}>
                  <Paper
                    variant="outlined"
                    sx={{ p: 1.75, borderRadius: 2, height: '100%', bgcolor: 'background.paper' }}
                  >
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <Avatar sx={{ bgcolor: 'primary.light', color: 'primary.main' }}>
                        {isCounselor ? <SchoolIcon fontSize="small" /> : <BusinessCenterIcon fontSize="small" />}
                      </Avatar>
                      <Box>
                        <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700 }}>
                          {departmentLabel}
                        </Typography>
                        <Typography variant="body1" sx={{ fontWeight: 800 }}>
                          {displayOrDash(department, 'Pending mapping')}
                        </Typography>
                      </Box>
                    </Stack>
                  </Paper>
                </Grid>
              </Grid>

              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.75 }}>
                This page shows identity collected from Google OAuth and onboarding. Placement workspaces
                (approvals, drives, jobs) stay in their own menus.
              </Typography>
            </SectionCard>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default CompactRoleProfile;
