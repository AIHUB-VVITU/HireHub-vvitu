export const getRoleRedirectPath = (role) => {
  const redirectPaths = {
    student: '/student/drives',
    cdc_member: '/cdc/jobs',
    cdc_director: '/director/drives',
    hod: '/hod/dashboard',
    counselor: '/counselor/approvals',
    parent: '/parent/dashboard',
    alumni: '/alumni/dashboard'
  };

  return redirectPaths[role] || '/';
};