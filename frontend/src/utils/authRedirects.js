export const getRoleRedirectPath = (role) => {
  const redirectPaths = {
    student: '/student/drives',
    cdc_member: '/cdc/jobs',
    cdc_director: '/director/dashboard',
    hod: '/hod/dashboard',
    counselor: '/counselor/dashboard',
    parent: '/parent/dashboard',
    alumni: '/alumni/dashboard'
  };

  return redirectPaths[role] || '/';
};